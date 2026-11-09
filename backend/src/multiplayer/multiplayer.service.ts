import { Injectable, Logger } from '@nestjs/common';
import { Socket, Server } from 'socket.io';
import * as crypto from 'crypto';
import * as fs from 'fs';
import * as path from 'path';
import { SupabaseService } from '../storage/supabase.service';

export interface PlayerState {
  socketId: string;
  userId: string;
  email: string;
  displayName: string;
  avatarUrl?: string | null;
  characterType: string;
  isHost: boolean;
  canDecorate?: boolean;
  position: [number, number, number];
  rotationY: number;
  flags: number;
}

export interface PlaygroundDecorationItem {
  id: string;
  type: string;
  x: number;
  y: number;
  z: number;
  rotationY: number;
  scale: number;
  placedByUserId: string;
  placedByName: string;
  createdAt: string;
}

export interface SnowballRollState {
  id: string;
  ownerSocketId: string;
  ownerUserId: string;
  x: number;
  y: number;
  z: number;
  radius: number;
  expiresAt: number;
}

export const ALLOWED_DECORATION_TYPES = new Set([
  'mini_tree',
  'santa',
  'elf_helper',
  'reindeer',
  'snowman',
  'gift_stack',
  'street_lamp',
  'gingerbread_house',
  'snow_bench',
  'igloo',
  'sled',
  'fireplace',
  'candy_cane_set',
  'snowball_cannon',
  'train_locomotive',
  'path_block',
]);

export const MAX_DECORATIONS_PER_TREE = 64;
export const MAX_SNOWBALLS_PER_ROOM = 20;
export const SNOWBALL_TTL_MS = 12_500;

interface DefaultPlaygroundPresetItem {
  decorId: string;
  x: number;
  z: number;
  rotationY: number;
  scale: number;
  zone: string;
}

const DEFAULT_PLAYGROUND_PRESET: DefaultPlaygroundPresetItem[] = [
  // 0. Hệ thống đường đi block gạch (3 viên/block) kết nối 4 phân khu & nhánh Bắc (13 block)
  { decorId: 'path_block', x: 0.0, z: 3.25, rotationY: 0.0, scale: 1.0, zone: 'perimeter' },
  { decorId: 'path_block', x: 0.0, z: 5.15, rotationY: 0.0, scale: 1.0, zone: 'perimeter' },
  { decorId: 'path_block', x: 0.0, z: 7.05, rotationY: 0.0, scale: 1.0, zone: 'perimeter' },
  { decorId: 'path_block', x: 2.75, z: -0.96, rotationY: 1.984, scale: 1.0, zone: 'perimeter' },
  { decorId: 'path_block', x: 4.5, z: -1.73, rotationY: 1.984, scale: 1.0, zone: 'perimeter' },
  { decorId: 'path_block', x: 6.25, z: -2.49, rotationY: 1.984, scale: 1.0, zone: 'perimeter' },
  { decorId: 'path_block', x: -2.75, z: -1.16, rotationY: -2.013, scale: 1.0, zone: 'perimeter' },
  { decorId: 'path_block', x: -4.45, z: -1.97, rotationY: -2.013, scale: 1.0, zone: 'perimeter' },
  { decorId: 'path_block', x: -6.15, z: -2.77, rotationY: -2.013, scale: 1.0, zone: 'perimeter' },
  { decorId: 'path_block', x: -2.75, z: 1.62, rotationY: -0.915, scale: 1.0, zone: 'perimeter' },
  { decorId: 'path_block', x: -4.25, z: 2.78, rotationY: -0.915, scale: 1.0, zone: 'perimeter' },
  { decorId: 'path_block', x: 0.0, z: -3.6, rotationY: 3.1416, scale: 1.0, zone: 'perimeter' },
  { decorId: 'path_block', x: 0.0, z: -5.55, rotationY: 3.1416, scale: 1.0, zone: 'perimeter' },
  // 1. Khu Quảng Trường & Cổng Nam (4 món)
  { decorId: 'santa', x: 2.4, z: 2.4, rotationY: -0.55, scale: 1.0, zone: 'plaza' },
  { decorId: 'elf_helper', x: -2.4, z: 4.5, rotationY: 0.5, scale: 1.0, zone: 'plaza' },
  { decorId: 'gift_stack', x: -1.6, z: 2.5, rotationY: 0.3, scale: 1.0, zone: 'plaza' },
  { decorId: 'gift_stack', x: 1.8, z: -2.3, rotationY: -0.8, scale: 1.05, zone: 'plaza' },

  // 2. Khu Nhà Bánh Quy Phía Đông (3 món — đảm bảo hành lang 360° >= 4.41m)
  { decorId: 'candy_cane_set', x: 12.3, z: -6.4, rotationY: -0.6, scale: 1.05, zone: 'gingerbread' },
  { decorId: 'street_lamp', x: 4.4, z: -3.3, rotationY: 0.0, scale: 1.0, zone: 'gingerbread' },
  { decorId: 'mini_tree', x: 13.1, z: -2.2, rotationY: 0.2, scale: 1.1, zone: 'gingerbread' },

  // 3. Khu Làng Igloo & Đấu Tuyết Tây Bắc (3 món — thông thoáng lối đi NW)
  { decorId: 'snowball_cannon', x: -4.6, z: -4.4, rotationY: 2.35, scale: 1.0, zone: 'igloo' },
  { decorId: 'sled', x: -10.8, z: -6.2, rotationY: 0.7, scale: 1.0, zone: 'igloo' },
  { decorId: 'snowman', x: -4.8, z: -6.5, rotationY: 0.3, scale: 1.0, zone: 'igloo' },

  // 4. Góc Lò Sưởi & Nghỉ Chân Tây Nam (3 món — tạo cụm ghế chữ L)
  { decorId: 'snow_bench', x: -8.4, z: 1.5, rotationY: 1.57, scale: 1.0, zone: 'fireplace' },
  { decorId: 'mini_tree', x: -9.8, z: 2.8, rotationY: 0.4, scale: 1.05, zone: 'fireplace' },
  { decorId: 'gift_stack', x: -5.5, z: 6.2, rotationY: -0.2, scale: 1.0, zone: 'fireplace' },

  // 5. Vành Đai & Tiểu Cảnh Kết Nối (5 món)
  { decorId: 'train_locomotive', x: 4.2, z: 6.8, rotationY: -0.75, scale: 1.05, zone: 'perimeter' },
  { decorId: 'street_lamp', x: 0.8, z: -7.8, rotationY: 0.0, scale: 1.0, zone: 'perimeter' },
  { decorId: 'mini_tree', x: -3.2, z: -9.5, rotationY: 0.1, scale: 1.1, zone: 'perimeter' },
  { decorId: 'mini_tree', x: 6.2, z: -8.8, rotationY: -0.5, scale: 1.1, zone: 'perimeter' },
  { decorId: 'mini_tree', x: 7.8, z: 4.5, rotationY: 0.9, scale: 1.15, zone: 'perimeter' },
];

export interface CachedTreeMeta {
  id: string;
  userId: string | null;
  slug: string;
  title: string;
  accessCode: string;
  isPrivate: boolean;
  privacyMode: 'open' | 'approval_required';
  maxPlayers: number;
  snowballModeEnabled: boolean;
  decoratorUserIds: string[];
  bannedUserIds: string[];
  expiresAt: number;
}

interface LocalMultiplayerStore {
  treeSettings: Record<
    string,
    {
      accessCode?: string;
      isPrivate?: boolean;
      privacyMode?: 'open' | 'approval_required';
      maxPlayers?: number;
      snowballModeEnabled?: boolean;
      decoratorUserIds?: string[];
      bannedUserIds?: string[];
    }
  >;
  consents: Record<string, { status: 'pending' | 'approved' | 'rejected'; updatedAt: string }>;
  decorations?: Record<string, PlaygroundDecorationItem[]>;
}

@Injectable()
export class MultiplayerService {
  private readonly logger = new Logger(MultiplayerService.name);

  // In-memory Room State: Map<treeId, Map<socketId, PlayerState>>
  private rooms = new Map<string, Map<string, PlayerState>>();

  // In-memory Snowball State: Map<treeId, Map<snowballId, SnowballRollState>>
  private roomSnowballs = new Map<string, Map<string, SnowballRollState>>();

  // Cache thông tin cây trong 60 giây (Zero-DB lookup)
  private treeCache = new Map<string, CachedTreeMeta>();

  // File lưu trữ dự phòng (Local persistent fallback store)
  private storeFilePath: string;
  private localStore: LocalMultiplayerStore = {
    treeSettings: {},
    consents: {},
    decorations: {},
  };

  constructor(private readonly supabaseService: SupabaseService) {
    const dataDir = path.resolve(process.cwd(), 'data');
    if (!fs.existsSync(dataDir)) {
      try {
        fs.mkdirSync(dataDir, { recursive: true });
      } catch {}
    }
    this.storeFilePath = path.join(dataDir, 'multiplayer_store.json');
    this.loadLocalStore();
  }

  private loadLocalStore() {
    try {
      if (fs.existsSync(this.storeFilePath)) {
        const raw = fs.readFileSync(this.storeFilePath, 'utf-8');
        this.localStore = JSON.parse(raw);
      }
    } catch (e: any) {
      this.logger.warn(`Could not load local multiplayer store: ${e.message}`);
    }
  }

  private saveLocalStore() {
    try {
      fs.writeFileSync(this.storeFilePath, JSON.stringify(this.localStore, null, 2), 'utf-8');
    } catch (e: any) {
      this.logger.warn(`Could not save local multiplayer store: ${e.message}`);
    }
  }

  /**
   * Tra cứu Socket từ @WebSocketServer() hỗ trợ cả Socket.IO Namespace (/multiplayer) và root Server
   */
  private getSocketFromServer(server: Server, socketId: string): Socket | undefined {
    const anyServer = server as any;
    const socketMap: Map<string, Socket> | undefined =
      anyServer?.sockets instanceof Map ? anyServer.sockets : anyServer?.sockets?.sockets;
    return socketMap?.get(socketId);
  }

  /**
   * Sinh mã truy cập phòng ngẫu nhiên mật mã học (entropy cao, không suy đoán được từ slug)
   */
  private generateAccessCode(_seed?: string): string {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const bytes = crypto.randomBytes(8);
    let code = '';
    for (let i = 0; i < 8; i++) {
      code += alphabet[bytes[i] % alphabet.length];
    }
    return `${code.slice(0, 4)}-${code.slice(4, 8)}`;
  }

  /**
   * Lấy metadata của Cây thông (kết hợp Supabase và Local Persistent Store)
   */
  public async getTreeMeta(treeIdOrSlug: string): Promise<CachedTreeMeta | null> {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(treeIdOrSlug);
    const cacheKey = treeIdOrSlug.toLowerCase();

    const cached = this.treeCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return cached;
    }

    let query = this.supabaseService.trees.select('*');
    if (isUuid) {
      query = query.or(`id.eq.${treeIdOrSlug},slug.eq.${treeIdOrSlug}`);
    } else {
      query = query.eq('slug', treeIdOrSlug.toLowerCase());
    }

    const { data: tree } = await query.maybeSingle();
    if (!tree) return null;

    const localConf = this.localStore.treeSettings[tree.id] || {};
    // Ưu tiên localConf.accessCode để chủ cây đổi mã phòng có hiệu lực ngay lập tức
    const accessCode =
      localConf.accessCode ||
      tree.access_code ||
      tree.accessCode ||
      (tree.slug === 'community' ? 'COMMUNITY' : this.generateAccessCode(tree.slug || tree.id));

    const isPrivate =
      localConf.isPrivate ??
      (tree.is_private ?? (tree.isPrivate ?? false));

    const privacyMode: 'open' | 'approval_required' =
      localConf.privacyMode ||
      tree.privacy_mode ||
      tree.privacyMode ||
      (isPrivate ? 'approval_required' : 'open');

    const maxPlayers =
      localConf.maxPlayers ||
      tree.max_players ||
      tree.maxPlayers ||
      (tree.slug === 'community' ? 32 : 16);

    const snowballModeEnabled = localConf.snowballModeEnabled ?? false;
    const decoratorUserIds = Array.isArray(localConf.decoratorUserIds) ? localConf.decoratorUserIds : [];
    const bannedUserIds = Array.isArray(localConf.bannedUserIds) ? localConf.bannedUserIds : [];

    // Lưu vào localStore nếu chưa có
    if (!this.localStore.treeSettings[tree.id]) {
      this.localStore.treeSettings[tree.id] = {
        accessCode,
        isPrivate: privacyMode === 'approval_required',
        privacyMode,
        maxPlayers,
        snowballModeEnabled,
        decoratorUserIds,
        bannedUserIds,
      };
      this.saveLocalStore();
    }

    const meta: CachedTreeMeta = {
      id: tree.id,
      userId: tree.userId || tree.user_id || null,
      slug: tree.slug,
      title: tree.title,
      accessCode,
      isPrivate: privacyMode === 'approval_required',
      privacyMode,
      maxPlayers,
      snowballModeEnabled,
      decoratorUserIds,
      bannedUserIds,
      expiresAt: Date.now() + 60_000, // Cache 60s
    };

    this.treeCache.set(tree.id, meta);
    this.treeCache.set(tree.slug.toLowerCase(), meta);
    return meta;
  }

  /**
   * Cập nhật cài đặt quyền riêng tư cây
   */
  public updateTreeSettings(
    treeId: string,
    updates: {
      privacyMode?: 'open' | 'approval_required';
      isPrivate?: boolean;
      accessCode?: string;
      maxPlayers?: number;
      snowballModeEnabled?: boolean;
      decoratorUserIds?: string[];
      bannedUserIds?: string[];
    },
  ) {
    if (!this.localStore.treeSettings[treeId]) {
      this.localStore.treeSettings[treeId] = {};
    }
    const current = this.localStore.treeSettings[treeId];

    if (updates.privacyMode !== undefined) {
      current.privacyMode = updates.privacyMode;
      current.isPrivate = updates.privacyMode === 'approval_required';
    } else if (updates.isPrivate !== undefined) {
      current.isPrivate = updates.isPrivate;
      current.privacyMode = updates.isPrivate ? 'approval_required' : 'open';
    }

    if (updates.accessCode !== undefined) {
      current.accessCode = String(updates.accessCode).trim().toUpperCase().slice(0, 24);
    }
    if (updates.maxPlayers !== undefined) {
      current.maxPlayers = Math.max(2, Math.min(50, Math.trunc(Number(updates.maxPlayers) || 16)));
    }
    if (updates.snowballModeEnabled !== undefined) {
      current.snowballModeEnabled = Boolean(updates.snowballModeEnabled);
    }
    if (updates.decoratorUserIds !== undefined) {
      current.decoratorUserIds = Array.from(new Set(updates.decoratorUserIds.map((x) => String(x).slice(0, 64)))).slice(0, 100);
    }
    if (updates.bannedUserIds !== undefined) {
      current.bannedUserIds = Array.from(new Set(updates.bannedUserIds.map((x) => String(x).slice(0, 64)))).slice(0, 200);
    }

    this.saveLocalStore();
    this.invalidateTreeCache(treeId);
  }

  public invalidateTreeCache(treeId: string) {
    const existing = this.treeCache.get(treeId);
    if (existing?.slug) {
      this.treeCache.delete(existing.slug.toLowerCase());
    }
    this.treeCache.delete(treeId);
  }

  /**
   * Lấy trạng thái duyệt của user
   */
  private async getConsentStatus(treeId: string, userId: string): Promise<'pending' | 'approved' | 'rejected' | null> {
    const consentKey = `${treeId}:${userId}`;

    // 1. Thử truy vấn từ Supabase table nếu có
    try {
      const { data, error } = await this.supabaseService.client
        .from('tree_access_consents')
        .select('status')
        .eq('tree_id', treeId)
        .eq('user_id', userId)
        .maybeSingle();

      if (!error && data?.status) {
        return data.status;
      }
    } catch {}

    // 2. Tra cứu từ local store
    if (this.localStore.consents[consentKey]) {
      return this.localStore.consents[consentKey].status;
    }

    return null;
  }

  /**
   * Lưu trạng thái duyệt của user
   */
  private async setConsentStatus(treeId: string, userId: string, status: 'pending' | 'approved' | 'rejected') {
    const consentKey = `${treeId}:${userId}`;

    // Lưu local
    this.localStore.consents[consentKey] = {
      status,
      updatedAt: new Date().toISOString(),
    };
    this.saveLocalStore();

    // Thử lưu Supabase nếu bảng tồn tại
    try {
      await this.supabaseService.client.from('tree_access_consents').upsert(
        {
          tree_id: treeId,
          user_id: userId,
          status,
          consented_at: new Date().toISOString(),
          approved_at: status === 'approved' ? new Date().toISOString() : null,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'tree_id,user_id' },
      );
    } catch {}
  }

  /**
   * Khách yêu cầu tham gia không gian Cây thông
   */
  async verifyAndJoinTree(
    client: Socket,
    data: { treeId: string; accessCode?: string; consent: boolean; characterType?: string },
    server: Server,
  ) {
    const user = client.data.user;
    if (!user) return { status: 'error', message: 'Chưa xác thực danh tính.' };

    const tree = await this.getTreeMeta(data.treeId);
    if (!tree) return { status: 'error', message: 'Không tìm thấy không gian cây thông này.' };

    const isHost = tree.userId === user.id;
    const currentRoom = this.rooms.get(tree.id);

    // 0. Kiểm tra danh sách chặn (Ban list)
    if (!isHost && tree.bannedUserIds.includes(user.id)) {
      return {
        status: 'rejected',
        message: 'Bạn đã bị chủ sân chơi chặn truy cập vào không gian cây thông này.',
      };
    }

    // 1. Giới hạn số lượng người chơi (Host luôn được quyền vào)
    if (!isHost && currentRoom && currentRoom.size >= tree.maxPlayers) {
      return {
        status: 'room_full',
        message: `Không gian cây đã đạt giới hạn ${tree.maxPlayers} người chơi. Vui lòng thử lại sau ít phút!`,
      };
    }

    // 2. Kiểm tra Mã Cây nếu là khách vào cây cá nhân
    if (!isHost && tree.slug !== 'community') {
      const inputCode = data.accessCode?.trim().toUpperCase();
      const expectedCode = tree.accessCode?.trim().toUpperCase();

      if (expectedCode && inputCode !== expectedCode) {
        return {
          status: 'invalid_code',
          message: 'Mã cây không chính xác. Vui lòng kiểm tra lại mã được chủ cây chia sẻ!',
        };
      }
    }

    // 3. Kiểm tra Chế độ Phê duyệt (Private - approval_required)
    if (!isHost && tree.slug !== 'community' && tree.privacyMode === 'approval_required') {
      const consentStatus = await this.getConsentStatus(tree.id, user.id);

      if (consentStatus !== 'approved') {
        // Lưu trạng thái 'pending'
        await this.setConsentStatus(tree.id, user.id, 'pending');

        // Đưa socket của khách vào phòng chờ `wait:${tree.id}:${user.id}`
        client.data.pendingCharacterType = data.characterType || 'santa';
        client.join(`wait:${tree.id}:${user.id}`);

        // Kiểm tra xem Chủ cây có đang online trong phòng không và chỉ gửi sự kiện tới socket của Chủ cây
        const hostSockets = currentRoom
          ? Array.from(currentRoom.values()).filter((p) => p.isHost)
          : [];

        if (hostSockets.length > 0) {
          for (const hostPlayer of hostSockets) {
            server.to(hostPlayer.socketId).emit('host:incoming_join_request', {
              guestUser: {
                id: user.id,
                displayName: user.displayName,
                avatarUrl: user.avatarUrl,
              },
              treeId: tree.id,
            });
          }

          return {
            status: 'waiting_approval',
            hostOnline: true,
            message: 'Chủ cây đang trực tuyến! Đang gửi yêu cầu và chờ chủ cây phê duyệt...',
          };
        } else {
          return {
            status: 'waiting_approval',
            hostOnline: false,
            message: 'Đã gửi yêu cầu! Hiện chủ cây đang offline, bạn có thể ghé Cây Cộng Đồng trong khi chờ.',
          };
        }
      }
    }

    // 4. Cho phép vào phòng thành công
    return this.joinRoomSuccess(client, tree, isHost, data.characterType || 'santa');
  }

  /**
   * Đưa người chơi vào Room và tính toán vị trí xuất hiện vòng cung tránh đè nhau
   */
  joinRoomSuccess(
    client: Socket,
    tree: CachedTreeMeta,
    isHost: boolean,
    characterType: string,
  ) {
    const user = client.data.user;
    const roomKey = `tree:${tree.id}`;

    if (!this.rooms.has(tree.id)) {
      this.rooms.set(tree.id, new Map());
    }
    const roomPlayers = this.rooms.get(tree.id)!;

    // Vị trí xuất hiện hình vòng cung quanh cây thông
    const angle = (Math.random() - 0.5) * (Math.PI * 0.75);
    const radius = 3.3 + Math.random() * 1.0;
    const spawnX = +(Math.sin(angle) * radius).toFixed(2);
    const spawnZ = +(Math.cos(angle) * radius).toFixed(2);

    const canDecorate = isHost || tree.decoratorUserIds.includes(user.id);

    const newPlayerState: PlayerState = {
      socketId: client.id,
      userId: user.id,
      email: user.email,
      displayName: user.displayName,
      avatarUrl: user.avatarUrl,
      characterType,
      isHost,
      canDecorate,
      position: [spawnX, 0, spawnZ],
      rotationY: Math.atan2(-spawnX, -spawnZ),
      flags: 0,
    };

    // Nếu socket này đang ở một phòng cây khác, dọn dẹp phòng cũ trước khi chuyển sang phòng mới
    const prevTreeId = client.data.treeId;
    if (prevTreeId && prevTreeId !== tree.id) {
      this.removePlayer(prevTreeId, client.id);
      client.leave(`tree:${prevTreeId}`);
      client.to(`tree:${prevTreeId}`).emit('player:left', {
        socketId: client.id,
        userId: user.id,
      });
    }

    client.leave(`wait:${tree.id}:${user.id}`);
    client.join(roomKey);
    client.data.treeId = tree.id;
    roomPlayers.set(client.id, newPlayerState);

    // Broadcast tới các người chơi khác trong phòng
    client.to(roomKey).emit('player:joined', newPlayerState);

    // Danh sách các người chơi hiện tại đang có mặt
    const currentList = Array.from(roomPlayers.values()).filter((p) => p.socketId !== client.id);

    return {
      status: 'success',
      isHost,
      canDecorate,
      snowballModeEnabled: tree.snowballModeEnabled,
      decorations: this.getDecorations(tree.id),
      activeSnowballs: this.getActiveSnowballs(tree.id),
      currentPlayers: currentList,
      myPlayer: newPlayerState,
      treeAccessCode: tree.accessCode,
      privacyMode: tree.privacyMode,
    };
  }

  /**
   * Xử lý khi Chủ cây phê duyệt hoặc từ chối yêu cầu
   */
  async handleHostApproval(
    hostUser: any,
    data: { guestUserId: string; treeId: string; approved: boolean },
    server: Server,
  ) {
    const tree = await this.getTreeMeta(data.treeId);
    if (!tree || tree.userId !== hostUser.id) {
      return { success: false, message: 'Bạn không có quyền duyệt cho cây này.' };
    }

    const waitRoomKey = `wait:${tree.id}:${data.guestUserId}`;

    if (data.approved) {
      await this.setConsentStatus(tree.id, data.guestUserId, 'approved');

      // Tìm tất cả socket của khách đang trong phòng chờ (hỗ trợ cả khi khách reload tab)
      const waitingSockets = await server.in(waitRoomKey).fetchSockets();
      for (const remoteSocket of waitingSockets) {
        const realSocket = this.getSocketFromServer(server, remoteSocket.id);
        if (realSocket) {
          const charType = realSocket.data.pendingCharacterType || 'santa';
          const joinRes = this.joinRoomSuccess(realSocket, tree, false, charType);
          realSocket.emit('tree:join_approved', joinRes);
        }
      }
    } else {
      await this.setConsentStatus(tree.id, data.guestUserId, 'rejected');

      server.to(waitRoomKey).emit('tree:join_rejected', {
        message: 'Chủ cây đã từ chối yêu cầu tham gia của bạn.',
      });
    }

    return { success: true };
  }

  /**
   * Kiểm tra và giới hạn tọa độ hợp lệ (chống hack/teleport/NaN)
   */
  public sanitizeMovementTuple(
    data: [number, number, number, number, number],
  ): [number, number, number, number, number] | null {
    if (!Array.isArray(data) || data.length < 5) return null;
    const [rawX, rawY, rawZ, rawRotY, rawFlags] = data;
    if (
      !Number.isFinite(rawX) ||
      !Number.isFinite(rawY) ||
      !Number.isFinite(rawZ) ||
      !Number.isFinite(rawRotY) ||
      !Number.isFinite(rawFlags)
    ) {
      return null;
    }

    // Clamp trong bán kính sân chơi tuyết mở rộng (max 17.0m) và độ cao [-1, 6]
    const dist = Math.hypot(rawX, rawZ);
    let x = rawX;
    let z = rawZ;
    if (dist > 17.0) {
      const ratio = 17.0 / dist;
      x *= ratio;
      z *= ratio;
    }
    const y = Math.max(-1.0, Math.min(6.0, rawY));
    const flags = Math.max(0, Math.min(65535, Math.floor(rawFlags)));
    return [+x.toFixed(3), +y.toFixed(3), +z.toFixed(3), +rawRotY.toFixed(3), flags];
  }

  updatePlayerTransform(
    treeId: string,
    socketId: string,
    data: [number, number, number, number, number],
  ) {
    const room = this.rooms.get(treeId);
    const player = room?.get(socketId);
    if (player) {
      player.position = [data[0], data[1], data[2]];
      player.rotationY = data[3];
      player.flags = data[4];
    }
  }

  removePlayer(treeId: string, socketId: string) {
    const room = this.rooms.get(treeId);
    if (room) {
      room.delete(socketId);
      if (room.size === 0) {
        this.rooms.delete(treeId);
        this.roomSnowballs.delete(treeId);
      }
    }
  }

  // ===========================================================================
  // QUẢN LÝ QUYỀN TRANG TRÍ & BẢO VỆ SÂN CHƠI
  // ===========================================================================

  public async canUserDecorate(treeId: string, userId?: string | null): Promise<boolean> {
    if (!userId) return false;
    const tree = await this.getTreeMeta(treeId);
    if (!tree) return false;
    if (tree.userId === userId) return true;
    return tree.decoratorUserIds.includes(userId);
  }

  public async setDecoratorPermission(
    treeId: string,
    hostUserId: string,
    targetUserId: string,
    allowed: boolean,
    server?: Server,
  ): Promise<{ success: boolean; decoratorUserIds: string[]; message?: string }> {
    const tree = await this.getTreeMeta(treeId);
    if (!tree || tree.userId !== hostUserId) {
      return { success: false, decoratorUserIds: [], message: 'Chỉ chủ sân chơi mới có quyền phân quyền trang trí.' };
    }
    if (targetUserId === hostUserId) {
      return { success: true, decoratorUserIds: tree.decoratorUserIds };
    }

    const next = new Set(tree.decoratorUserIds);
    if (allowed) {
      next.add(targetUserId);
    } else {
      next.delete(targetUserId);
    }
    const updatedList = Array.from(next);
    this.updateTreeSettings(tree.id, { decoratorUserIds: updatedList });

    // Cập nhật realtime trạng thái trong phòng
    const room = this.rooms.get(tree.id);
    if (room) {
      for (const p of room.values()) {
        if (p.userId === targetUserId) {
          p.canDecorate = allowed;
        }
      }
    }

    if (server) {
      server.to(`tree:${tree.id}`).emit('tree:permissions_updated', {
        targetUserId,
        canDecorate: allowed,
        decoratorUserIds: updatedList,
      });
    }

    return { success: true, decoratorUserIds: updatedList };
  }

  public async kickOrBanPlayer(
    treeId: string,
    hostUserId: string,
    targetUserId: string,
    ban: boolean,
    server: Server,
  ): Promise<{ success: boolean; message?: string }> {
    const tree = await this.getTreeMeta(treeId);
    if (!tree || tree.userId !== hostUserId) {
      return { success: false, message: 'Chỉ chủ sân chơi mới có quyền mời ra hoặc chặn người chơi.' };
    }
    if (targetUserId === hostUserId) {
      return { success: false, message: 'Không thể tự chặn chính mình.' };
    }

    if (ban) {
      const nextBanned = Array.from(new Set([...tree.bannedUserIds, targetUserId]));
      // Thu hồi luôn quyền trang trí nếu có
      const nextDecorators = tree.decoratorUserIds.filter((id) => id !== targetUserId);
      this.updateTreeSettings(tree.id, {
        bannedUserIds: nextBanned,
        decoratorUserIds: nextDecorators,
      });
    }

    const room = this.rooms.get(tree.id);
    if (room) {
      for (const [sockId, p] of room.entries()) {
        if (p.userId === targetUserId) {
          const sock = this.getSocketFromServer(server, sockId);
          if (sock) {
            sock.emit('player:kicked', {
              banned: ban,
              message: ban
                ? 'Bạn đã bị chủ sân chơi chặn khỏi phòng.'
                : 'Bạn đã được chủ sân chơi mời rời khỏi phòng.',
            });
            sock.leave(`tree:${tree.id}`);
            sock.data.treeId = undefined;
          }
          room.delete(sockId);
          server.to(`tree:${tree.id}`).emit('player:left', {
            socketId: sockId,
            userId: targetUserId,
          });
        }
      }
      if (room.size === 0) {
        this.rooms.delete(tree.id);
        this.roomSnowballs.delete(tree.id);
      }
    }

    return { success: true };
  }

  // ===========================================================================
  // ĐỒ TRANG TRÍ SÂN CHƠI (PLAYGROUND DECORATIONS)
  // ===========================================================================

  public getDecorations(treeId: string): PlaygroundDecorationItem[] {
    if (!this.localStore.decorations) {
      this.localStore.decorations = {};
    }
    if (!Object.prototype.hasOwnProperty.call(this.localStore.decorations, treeId)) {
      const now = new Date().toISOString();
      const seeded: PlaygroundDecorationItem[] = DEFAULT_PLAYGROUND_PRESET.map((preset, idx) => ({
        id: `preset_${idx + 1}_${preset.zone}`,
        type: preset.decorId,
        x: preset.x,
        y: 0,
        z: preset.z,
        rotationY: preset.rotationY,
        scale: preset.scale,
        placedByUserId: 'system-preset',
        placedByName: 'Không gian mẫu',
        createdAt: now,
      }));
      this.localStore.decorations[treeId] = seeded;
      this.saveLocalStore();
    }
    return this.localStore.decorations[treeId] || [];
  }

  private saveDecorations(treeId: string, items: PlaygroundDecorationItem[]) {
    if (!this.localStore.decorations) {
      this.localStore.decorations = {};
    }
    this.localStore.decorations[treeId] = items;
    this.saveLocalStore();
  }

  public async addDecoration(
    treeId: string,
    user: { id: string; displayName: string },
    payload: { type: string; x: number; y: number; z: number; rotationY?: number; scale?: number },
  ): Promise<{ success: boolean; item?: PlaygroundDecorationItem; message?: string }> {
    const allowed = await this.canUserDecorate(treeId, user.id);
    if (!allowed) {
      return { success: false, message: 'Bạn chưa được cấp quyền trang trí sân chơi này.' };
    }

    if (!ALLOWED_DECORATION_TYPES.has(payload.type)) {
      return { success: false, message: 'Loại đồ trang trí không hợp lệ.' };
    }

    const existing = this.getDecorations(treeId);
    if (existing.length >= MAX_DECORATIONS_PER_TREE) {
      return {
        success: false,
        message: `Sân chơi đã đạt giới hạn tối đa ${MAX_DECORATIONS_PER_TREE} món đồ trang trí để đảm bảo 60 FPS.`,
      };
    }

    if (!Number.isFinite(payload.x) || !Number.isFinite(payload.z) || !Number.isFinite(payload.y)) {
      return { success: false, message: 'Tọa độ đặt đồ không hợp lệ.' };
    }

    const dist = Math.hypot(payload.x, payload.z);
    if (dist > 16.5) {
      return {
        success: false,
        message: 'Vui lòng đặt đồ trang trí bên trong phạm vi sân chơi (<= 16.5m).',
      };
    }

    const houseDist = Math.hypot(payload.x - 8.8, payload.z + 3.6);
    if (payload.type !== 'path_block' && houseDist < 4.05) {
      return {
        success: false,
        message: 'Vui lòng chừa hành lang chạy vòng 360° quanh Nhà Bánh Quy.',
      };
    }

    const scale = Number.isFinite(payload.scale)
      ? Math.max(0.5, Math.min(2.0, Number(payload.scale)))
      : 1.0;
    const rotationY = Number.isFinite(payload.rotationY) ? Number(payload.rotationY) : 0;

    const item: PlaygroundDecorationItem = {
      id: `dec_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      type: payload.type,
      x: +payload.x.toFixed(3),
      y: +Math.max(-1, Math.min(3, payload.y)).toFixed(3),
      z: +payload.z.toFixed(3),
      rotationY: +rotationY.toFixed(3),
      scale: +scale.toFixed(2),
      placedByUserId: user.id,
      placedByName: user.displayName || 'Người bạn',
      createdAt: new Date().toISOString(),
    };

    const next = [...existing, item];
    this.saveDecorations(treeId, next);
    return { success: true, item };
  }

  public async updateDecoration(
    treeId: string,
    userId: string,
    payload: { id: string; x?: number; y?: number; z?: number; rotationY?: number; scale?: number },
  ): Promise<{ success: boolean; item?: PlaygroundDecorationItem; message?: string }> {
    const allowed = await this.canUserDecorate(treeId, userId);
    if (!allowed) {
      return { success: false, message: 'Bạn không có quyền chỉnh sửa đồ trang trí.' };
    }

    const existing = this.getDecorations(treeId);
    const idx = existing.findIndex((d) => d.id === payload.id);
    if (idx === -1) {
      return { success: false, message: 'Không tìm thấy món đồ trang trí.' };
    }

    const curr = existing[idx];
    const nextX = payload.x !== undefined && Number.isFinite(payload.x) ? payload.x : curr.x;
    const nextZ = payload.z !== undefined && Number.isFinite(payload.z) ? payload.z : curr.z;
    const dist = Math.hypot(nextX, nextZ);
    if (dist < 1.55 || dist > 16.5) {
      return { success: false, message: 'Vị trí vượt ngoài phạm vi hợp lệ.' };
    }
    if (curr.type !== 'path_block' && Math.hypot(nextX - 8.8, nextZ + 3.6) < 4.05) {
      return { success: false, message: 'Vui lòng chừa hành lang chạy vòng 360° quanh Nhà Bánh Quy.' };
    }

    const updated: PlaygroundDecorationItem = {
      ...curr,
      x: +nextX.toFixed(3),
      y: payload.y !== undefined && Number.isFinite(payload.y) ? +Math.max(-1, Math.min(3, payload.y)).toFixed(3) : curr.y,
      z: +nextZ.toFixed(3),
      rotationY: payload.rotationY !== undefined && Number.isFinite(payload.rotationY) ? +payload.rotationY.toFixed(3) : curr.rotationY,
      scale: payload.scale !== undefined && Number.isFinite(payload.scale) ? +Math.max(0.5, Math.min(2.0, payload.scale)).toFixed(2) : curr.scale,
    };

    const next = [...existing];
    next[idx] = updated;
    this.saveDecorations(treeId, next);
    return { success: true, item: updated };
  }

  public async removeDecoration(
    treeId: string,
    userId: string,
    decorationId: string,
  ): Promise<{ success: boolean; message?: string }> {
    const allowed = await this.canUserDecorate(treeId, userId);
    if (!allowed) {
      return { success: false, message: 'Bạn không có quyền xóa đồ trang trí.' };
    }

    const existing = this.getDecorations(treeId);
    const next = existing.filter((d) => d.id !== decorationId);
    if (next.length === existing.length) {
      return { success: false, message: 'Không tìm thấy món đồ để xóa.' };
    }
    this.saveDecorations(treeId, next);
    return { success: true };
  }

  // ===========================================================================
  // CHẾ ĐỘ LĂN & NÉM TUYẾT (SNOWBALL MODE)
  // ===========================================================================

  public async toggleSnowballMode(
    treeId: string,
    hostUserId: string,
    enabled: boolean,
    server: Server,
  ): Promise<{ success: boolean; enabled?: boolean; message?: string }> {
    const tree = await this.getTreeMeta(treeId);
    if (!tree || tree.userId !== hostUserId) {
      return { success: false, message: 'Chỉ chủ sân chơi mới được bật/tắt chế độ ném & lăn tuyết.' };
    }

    this.updateTreeSettings(tree.id, { snowballModeEnabled: Boolean(enabled) });
    if (!enabled) {
      this.roomSnowballs.delete(tree.id);
    }

    server.to(`tree:${tree.id}`).emit('tree:snowball_mode', {
      enabled: Boolean(enabled),
    });

    return { success: true, enabled: Boolean(enabled) };
  }

  private pruneExpiredSnowballs(treeId: string) {
    const map = this.roomSnowballs.get(treeId);
    if (!map) return;
    const now = Date.now();
    for (const [id, ball] of map.entries()) {
      if (ball.expiresAt <= now) {
        map.delete(id);
      }
    }
  }

  public getActiveSnowballs(treeId: string): SnowballRollState[] {
    this.pruneExpiredSnowballs(treeId);
    const map = this.roomSnowballs.get(treeId);
    return map ? Array.from(map.values()) : [];
  }

  public upsertRolledSnowball(
    treeId: string,
    socketId: string,
    userId: string,
    payload: { id: string; x: number; y: number; z: number; radius: number },
  ): SnowballRollState | null {
    if (
      !payload?.id ||
      !Number.isFinite(payload.x) ||
      !Number.isFinite(payload.y) ||
      !Number.isFinite(payload.z) ||
      !Number.isFinite(payload.radius)
    ) {
      return null;
    }

    this.pruneExpiredSnowballs(treeId);
    if (!this.roomSnowballs.has(treeId)) {
      this.roomSnowballs.set(treeId, new Map());
    }
    const map = this.roomSnowballs.get(treeId)!;

    // Giới hạn tối đa 20 quả cầu tuyết trong phòng (xóa quả cũ nhất nếu vượt)
    if (!map.has(payload.id) && map.size >= MAX_SNOWBALLS_PER_ROOM) {
      const oldestKey = map.keys().next().value;
      if (oldestKey) map.delete(oldestKey);
    }

    const dist = Math.hypot(payload.x, payload.z);
    let x = payload.x;
    let z = payload.z;
    if (dist > 16.5) {
      x *= 16.5 / dist;
      z *= 16.5 / dist;
    }

    const state: SnowballRollState = {
      id: String(payload.id).slice(0, 48),
      ownerSocketId: socketId,
      ownerUserId: userId,
      x: +x.toFixed(3),
      y: +Math.max(-0.5, Math.min(3.0, payload.y)).toFixed(3),
      z: +z.toFixed(3),
      radius: +Math.max(0.14, Math.min(0.9, payload.radius)).toFixed(3),
      expiresAt: Date.now() + SNOWBALL_TTL_MS,
    };

    map.set(state.id, state);
    return state;
  }
}

