import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { MultiplayerService } from './multiplayer.service';
import { getJwtSecret, isJwtPayloadRevoked } from '../auth/jwt-secrets';

@WebSocketGateway({
  namespace: '/multiplayer',
  cors: {
    origin: '*',
    credentials: true,
  },
  transports: ['websocket'], // Thuần WebSocket để giảm tối đa độ trễ
  perMessageDeflate: false,  // Tắt nén zlib để giảm tải CPU và chống GC pause
  maxHttpBufferSize: 1e4,    // Giới hạn gói tin 10KB chống tràn RAM
  pingInterval: 10000,       // Ping 10s
  pingTimeout: 5000,         // Timeout 5s dọn zombie socket
})
export class MultiplayerGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(MultiplayerGateway.name);

  constructor(
    private readonly jwtService: JwtService,
    private readonly multiplayerService: MultiplayerService,
  ) {}

  async handleConnection(client: Socket) {
    try {
      const token =
        client.handshake.auth?.token ||
        client.handshake.headers?.authorization?.replace('Bearer ', '');

      if (!token) {
        client.disconnect(true);
        return;
      }

      // Xác thực JWT tức thời trên RAM - Zero-DB Handshake
      const secret = getJwtSecret();
      const payload = await this.jwtService.verifyAsync(token, { secret, algorithms: ['HS256'] });
      if (isJwtPayloadRevoked(payload)) {
        client.disconnect(true);
        return;
      }

      client.data.user = {
        id: payload.sub || payload.id,
        email: payload.email || '',
        displayName: payload.displayName || payload.username || 'Khách Noel',
        avatarUrl: payload.avatarUrl || null,
      };

      client.data.lastMoveAt = 0;
      client.data.actionCount = 0;
      client.data.actionResetAt = Date.now() + 5000;
    } catch (err: any) {
      this.logger.warn(`Socket Auth Failed (${client.id}): ${err.message}`);
      client.disconnect(true);
    }
  }

  handleDisconnect(client: Socket) {
    const user = client.data.user;
    const currentTreeId = client.data.treeId;
    if (currentTreeId && user) {
      this.multiplayerService.removePlayer(currentTreeId, client.id);
      this.server.to(`tree:${currentTreeId}`).emit('player:left', {
        socketId: client.id,
        userId: user.id,
      });
    }
  }

  @SubscribeMessage('tree:request_entry')
  async handleRequestEntry(
    @ConnectedSocket() client: Socket,
    @MessageBody()
    data: { treeId: string; accessCode?: string; consent: boolean; characterType?: string },
  ) {
    const user = client.data.user;
    if (!user) return { status: 'error', message: 'Chưa xác thực đăng nhập.' };
    if (!data?.treeId) return { status: 'error', message: 'Thiếu thông tin phòng cây thông.' };
    if (!this.checkRateLimit(client, 'entry', 8, 10000)) {
      return { status: 'error', message: 'Bạn thao tác quá nhanh, vui lòng chờ giây lát rồi thử lại.' };
    }
    if (!data.consent) {
      return { status: 'error', message: 'Bạn cần đồng ý hiển thị thông tin cá nhân để vào không gian cây.' };
    }

    return await this.multiplayerService.verifyAndJoinTree(client, data, this.server);
  }

  @SubscribeMessage('host:respond_approval')
  async handleHostApproval(
    @ConnectedSocket() client: Socket,
    @MessageBody()
    data: { guestUserId: string; treeId: string; approved: boolean },
  ) {
    const hostUser = client.data.user;
    if (!hostUser) return { success: false, message: 'Chưa xác thực.' };
    return await this.multiplayerService.handleHostApproval(hostUser, data, this.server);
  }

  /**
   * Đồng bộ toạ độ di chuyển nén [x, y, z, rotY, flags]
   * Có Rate-limiting 30ms trên RAM chống hack speed/flood packet
   */
  @SubscribeMessage('p:m')
  handlePlayerMovement(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: [number, number, number, number, number],
  ) {
    const treeId = client.data.treeId;
    if (!treeId || !Array.isArray(data) || data.length < 5) return;

    const now = Date.now();
    if (now - (client.data.lastMoveAt || 0) < 30) {
      return; // Chặn spam gói tin vượt quá 33Hz
    }
    client.data.lastMoveAt = now;

    const clean = this.multiplayerService.sanitizeMovementTuple(data);
    if (!clean) return;

    // Cập nhật vị trí mới nhất vào bộ nhớ phòng
    this.multiplayerService.updatePlayerTransform(treeId, client.id, clean);

    // Phát gói tin bằng volatile để giảm độ trễ, không xếp hàng gói cũ nếu mạng lag
    client.volatile.to(`tree:${treeId}`).emit('p:m', [
      client.id,
      clean[0],
      clean[1],
      clean[2],
      clean[3],
      clean[4],
    ]);
  }

  @SubscribeMessage('player:action')
  handlePlayerAction(
    @ConnectedSocket() client: Socket,
    @MessageBody() action: { type: 'wave' | 'punch' },
  ) {
    const treeId = client.data.treeId;
    if (!treeId || !action || (action.type !== 'wave' && action.type !== 'punch')) return;

    // Giới hạn tần suất action (tối đa 5 lần / 5s)
    const now = Date.now();
    if (now > client.data.actionResetAt) {
      client.data.actionCount = 0;
      client.data.actionResetAt = now + 5000;
    }
    if (++client.data.actionCount > 5) return;

    client.to(`tree:${treeId}`).emit('player:action', {
      id: client.id,
      action: action.type,
    });
  }

  @SubscribeMessage('host:kick_player')
  async handleHostKick(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { targetUserId: string; ban?: boolean },
  ) {
    const user = client.data.user;
    const treeId = client.data.treeId;
    if (!user || !treeId || !data?.targetUserId) {
      return { success: false, message: 'Thiếu thông tin xác thực.' };
    }
    return await this.multiplayerService.kickOrBanPlayer(
      treeId,
      user.id,
      data.targetUserId,
      Boolean(data.ban),
      this.server,
    );
  }

  @SubscribeMessage('host:set_decorator')
  async handleHostSetDecorator(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { targetUserId: string; allowed: boolean },
  ) {
    const user = client.data.user;
    const treeId = client.data.treeId;
    if (!user || !treeId || !data?.targetUserId) {
      return { success: false, message: 'Thiếu thông tin xác thực.' };
    }
    return await this.multiplayerService.setDecoratorPermission(
      treeId,
      user.id,
      data.targetUserId,
      Boolean(data.allowed),
      this.server,
    );
  }

  @SubscribeMessage('tree:toggle_snowball_mode')
  async handleToggleSnowballMode(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { enabled: boolean },
  ) {
    const user = client.data.user;
    const treeId = client.data.treeId;
    if (!user || !treeId) {
      return { success: false, message: 'Chưa kết nối phòng.' };
    }
    return await this.multiplayerService.toggleSnowballMode(
      treeId,
      user.id,
      Boolean(data?.enabled),
      this.server,
    );
  }

  private checkRateLimit(client: Socket, key: string, maxOps: number, windowMs: number): boolean {
    const now = Date.now();
    const bucketKey = `_rl_${key}`;
    if (!client.data[bucketKey] || now > client.data[bucketKey].resetAt) {
      client.data[bucketKey] = { count: 0, resetAt: now + windowMs };
    }
    client.data[bucketKey].count += 1;
    return client.data[bucketKey].count <= maxOps;
  }

  @SubscribeMessage('decor:add')
  async handleDecorAdd(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { type: string; x: number; y: number; z: number; rotationY?: number; scale?: number },
  ) {
    const user = client.data.user;
    const treeId = client.data.treeId;
    if (!user || !treeId) return { success: false, message: 'Chưa tham gia phòng.' };
    if (!this.checkRateLimit(client, 'decor', 10, 5000)) {
      return { success: false, message: 'Thao tác quá nhanh, vui lòng chờ giây lát.' };
    }

    const res = await this.multiplayerService.addDecoration(treeId, user, payload);
    if (res.success && res.item) {
      this.server.to(`tree:${treeId}`).emit('decor:added', res.item);
    }
    return res;
  }

  @SubscribeMessage('decor:update')
  async handleDecorUpdate(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { id: string; x?: number; y?: number; z?: number; rotationY?: number; scale?: number },
  ) {
    const user = client.data.user;
    const treeId = client.data.treeId;
    if (!user || !treeId) return { success: false, message: 'Chưa tham gia phòng.' };
    if (!this.checkRateLimit(client, 'decor', 15, 5000)) {
      return { success: false, message: 'Thao tác quá nhanh.' };
    }

    const res = await this.multiplayerService.updateDecoration(treeId, user.id, payload);
    if (res.success && res.item) {
      this.server.to(`tree:${treeId}`).emit('decor:updated', res.item);
    }
    return res;
  }

  @SubscribeMessage('decor:remove')
  async handleDecorRemove(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { id: string },
  ) {
    const user = client.data.user;
    const treeId = client.data.treeId;
    if (!user || !treeId || !payload?.id) return { success: false, message: 'Thiếu thông tin.' };
    if (!this.checkRateLimit(client, 'decor', 10, 5000)) {
      return { success: false, message: 'Thao tác quá nhanh.' };
    }

    const res = await this.multiplayerService.removeDecoration(treeId, user.id, payload.id);
    if (res.success) {
      this.server.to(`tree:${treeId}`).emit('decor:removed', { id: payload.id });
    }
    return res;
  }

  @SubscribeMessage('snowball:roll_sync')
  async handleSnowballRollSync(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { id: string; x: number; y: number; z: number; radius: number },
  ) {
    const user = client.data.user;
    const treeId = client.data.treeId;
    if (!user || !treeId) return;
    if (!this.checkRateLimit(client, 'snow_roll', 20, 1000)) return;

    const meta = await this.multiplayerService.getTreeMeta(treeId);
    if (!meta?.snowballModeEnabled) return;

    const state = this.multiplayerService.upsertRolledSnowball(treeId, client.id, user.id, payload);
    if (state) {
      client.volatile.to(`tree:${treeId}`).emit('snowball:rolled', state);
    }
  }

  @SubscribeMessage('snowball:throw')
  async handleSnowballThrow(
    @ConnectedSocket() client: Socket,
    @MessageBody()
    payload: {
      origin: [number, number, number];
      velocity: [number, number, number];
      power?: number;
      radius?: number;
    },
  ) {
    const user = client.data.user;
    const treeId = client.data.treeId;
    if (!user || !treeId) return;
    if (!this.checkRateLimit(client, 'snow_throw', 6, 1500)) return;

    const meta = await this.multiplayerService.getTreeMeta(treeId);
    if (!meta?.snowballModeEnabled) return;

    if (
      !Array.isArray(payload?.origin) ||
      payload.origin.length < 3 ||
      !Array.isArray(payload?.velocity) ||
      payload.velocity.length < 3
    ) {
      return;
    }

    const ox = Number(payload.origin[0]);
    const oy = Number(payload.origin[1]);
    const oz = Number(payload.origin[2]);
    const vx = Number(payload.velocity[0]);
    const vy = Number(payload.velocity[1]);
    const vz = Number(payload.velocity[2]);
    if (
      ![ox, oy, oz, vx, vy, vz].every((v) => Number.isFinite(v)) ||
      Math.hypot(vx, vy, vz) > 36
    ) {
      return;
    }

    const power = Number.isFinite(payload.power)
      ? Math.max(0.05, Math.min(1.0, Number(payload.power)))
      : 0.5;
    const radius = Number.isFinite(payload.radius)
      ? Math.max(0.07, Math.min(0.22, Number(payload.radius)))
      : 0.095;

    client.to(`tree:${treeId}`).emit('snowball:thrown', {
      id: `sb_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      throwerSocketId: client.id,
      origin: [+ox.toFixed(3), +oy.toFixed(3), +oz.toFixed(3)],
      velocity: [+vx.toFixed(3), +vy.toFixed(3), +vz.toFixed(3)],
      power: +power.toFixed(2),
      radius: +radius.toFixed(3),
    });
  }
}

