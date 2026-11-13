import { useEffect, useRef, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { toast } from 'sonner';

export interface RemotePlayerMeta {
  socketId: string;
  userId: string;
  displayName: string;
  email: string;
  avatarUrl?: string;
  characterType: string;
  isHost: boolean;
  canDecorate?: boolean;
}

export interface MutableTransform {
  targetPos: [number, number, number];
  targetRotY: number;
  flags: number; // bitmask: 1=moving, 2=running, 4=jumping, 8=waving, 16=punching
  lastUpdated: number;
}

export interface PlaygroundDecorationData {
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

export interface RolledSnowballData {
  id: string;
  ownerSocketId: string;
  ownerUserId: string;
  x: number;
  y: number;
  z: number;
  radius: number;
  expiresAt: number;
}

export interface ThrownSnowballData {
  id: string;
  throwerSocketId: string;
  origin: [number, number, number];
  velocity: [number, number, number];
  power?: number;
  radius?: number;
}

export function useMultiplayer({
  tree,
  accessToken,
  currentUserId,
  onJoinApproved,
  onRemoteSnowballThrown,
}: {
  tree: any;
  accessToken?: string;
  currentUserId?: string;
  onJoinApproved?: (spawnPos: [number, number, number], spawnRotY: number) => void;
  onRemoteSnowballThrown?: (data: ThrownSnowballData) => void;
}) {
  const socketRef = useRef<Socket | null>(null);
  const onRemoteSnowballThrownRef = useRef(onRemoteSnowballThrown);
  onRemoteSnowballThrownRef.current = onRemoteSnowballThrown;

  // CHỈ lưu metadata tĩnh trong React State (chỉ thay đổi khi có người vào/ra phòng)
  const [playersMeta, setPlayersMeta] = useState<RemotePlayerMeta[]>([]);
  const [pendingRequests, setPendingRequests] = useState<any[]>([]);
  const [status, setStatus] = useState<
    'idle' | 'waiting_approval' | 'waiting_host_offline' | 'joined' | 'rejected'
  >('idle');
  const [entryError, setEntryError] = useState<string | null>(null);
  const [treeAccessCode, setTreeAccessCode] = useState<string | null>(null);
  const [privacyMode, setPrivacyMode] = useState<'open' | 'approval_required'>('open');
  const [canDecorate, setCanDecorate] = useState(false);
  const [snowballModeEnabled, setSnowballModeEnabled] = useState(false);
  const [decorations, setDecorations] = useState<PlaygroundDecorationData[]>([]);
  const [rolledSnowballs, setRolledSnowballs] = useState<RolledSnowballData[]>([]);

  // Lưu toàn bộ tọa độ di chuyển 20Hz trong Mutable Ref (KHÔNG kích hoạt React re-render)
  const transformsRef = useRef<Map<string, MutableTransform>>(new Map());

  // Biến phục vụ Throttling & Deadband phía người gửi
  const lastEmitTime = useRef<number>(0);
  const lastPos = useRef<[number, number, number]>([0, 0, 0]);
  const lastRotY = useRef<number>(0);
  const lastFlags = useRef<number>(0);

  const applyJoinSuccess = useCallback(
    (res: any) => {
      setStatus('joined');
      setEntryError(null);
      if (res.treeAccessCode) setTreeAccessCode(res.treeAccessCode);
      if (res.privacyMode) setPrivacyMode(res.privacyMode);
      if (res.canDecorate !== undefined) setCanDecorate(Boolean(res.canDecorate));
      if (res.snowballModeEnabled !== undefined) setSnowballModeEnabled(Boolean(res.snowballModeEnabled));
      if (Array.isArray(res.decorations)) setDecorations(res.decorations);
      if (Array.isArray(res.activeSnowballs)) setRolledSnowballs(res.activeSnowballs);

      const metas: RemotePlayerMeta[] = [];
      transformsRef.current.clear();

      for (const p of res.currentPlayers || []) {
        metas.push({
          socketId: p.socketId,
          userId: p.userId,
          displayName: p.displayName,
          email: p.email,
          avatarUrl: p.avatarUrl,
          characterType: p.characterType,
          isHost: p.isHost,
          canDecorate: p.canDecorate,
        });
        transformsRef.current.set(p.socketId, {
          targetPos: p.position || [0, 0, 3.5],
          targetRotY: p.rotationY ?? Math.PI,
          flags: p.flags || 0,
          lastUpdated: performance.now(),
        });
      }

      setPlayersMeta(metas);
      if (res.myPlayer) {
        onJoinApproved?.(res.myPlayer.position, res.myPlayer.rotationY);
      }
    },
    [onJoinApproved],
  );

  useEffect(() => {
    if (!tree?.id || !accessToken) return;

    const baseApi = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';
    const wsOrigin = baseApi.replace(/\/api\/?$/, '');

    const socket = io(`${wsOrigin}/multiplayer`, {
      transports: ['websocket'],
      upgrade: false,
      auth: { token: accessToken },
      reconnectionAttempts: 10,
      reconnectionDelay: 1500,
    });

    socketRef.current = socket;

    // 1. Có người chơi mới bước vào phòng
    socket.on('player:joined', (newPlayer: any) => {
      transformsRef.current.set(newPlayer.socketId, {
        targetPos: newPlayer.position || [0, 0, 3.5],
        targetRotY: newPlayer.rotationY ?? Math.PI,
        flags: newPlayer.flags || 0,
        lastUpdated: performance.now(),
      });
      setPlayersMeta((prev) => [
        ...prev.filter((p) => p.socketId !== newPlayer.socketId),
        {
          socketId: newPlayer.socketId,
          userId: newPlayer.userId,
          displayName: newPlayer.displayName,
          email: newPlayer.email,
          avatarUrl: newPlayer.avatarUrl,
          characterType: newPlayer.characterType,
          isHost: newPlayer.isHost,
        },
      ]);
      toast.info(`🎅 ${newPlayer.displayName} vừa bước vào không gian cây thông!`, { duration: 2500 });
    });

    // 2. Nhận gói tin di chuyển tốc độ cao [socketId, x, y, z, rotY, flags]
    socket.on('p:m', (packet: [string, number, number, number, number, number]) => {
      const [id, x, y, z, rotY, flags] = packet;
      const existing = transformsRef.current.get(id);
      if (existing) {
        existing.targetPos[0] = x;
        existing.targetPos[1] = y;
        existing.targetPos[2] = z;
        existing.targetRotY = rotY;
        existing.flags = flags;
        existing.lastUpdated = performance.now();
      }
    });

    // 3. Nhận hành động tức thời (Vẫy tay / Đấm)
    socket.on('player:action', ({ id, action }: { id: string; action: 'wave' | 'punch' }) => {
      const existing = transformsRef.current.get(id);
      if (existing) {
        const bit = action === 'wave' ? 8 : 16;
        existing.flags |= bit;
        setTimeout(() => {
          const cur = transformsRef.current.get(id);
          if (cur) cur.flags &= ~bit;
        }, 1500);
      }
    });

    // 4. Người chơi rời phòng
    socket.on('player:left', ({ socketId }: { socketId: string }) => {
      transformsRef.current.delete(socketId);
      setPlayersMeta((prev) => prev.filter((p) => p.socketId !== socketId));
    });

    // 5. Chủ cây nhận yêu cầu xin vào
    socket.on('host:incoming_join_request', (reqPayload: any) => {
      setPendingRequests((prev) => {
        if (prev.some((r) => r.guestUser.id === reqPayload.guestUser.id)) return prev;
        return [...prev, reqPayload];
      });
      toast.info(`🔔 ${reqPayload.guestUser?.displayName || 'Một người chơi'} đang xin vào cây của bạn!`, {
        duration: 5000,
      });
    });

    // 6. Khách nhận thông báo được chủ cây duyệt
    socket.on('tree:join_approved', (res: any) => {
      applyJoinSuccess(res);
      toast.success('✨ Chủ cây đã phê duyệt! Chào mừng bạn vào không gian Giáng Sinh.', { duration: 3500 });
    });

    socket.on('tree:join_rejected', (res: any) => {
      setStatus('rejected');
      toast.error(res.message || 'Yêu cầu vào cây đã bị từ chối.', { duration: 4000 });
    });

    // 7. Cập nhật quyền trang trí realtime
    socket.on('tree:permissions_updated', (payload: { targetUserId: string; canDecorate: boolean }) => {
      setPlayersMeta((prev) =>
        prev.map((p) =>
          p.userId === payload.targetUserId ? { ...p, canDecorate: payload.canDecorate } : p,
        ),
      );
      if (currentUserId && payload.targetUserId === currentUserId) {
        setCanDecorate(payload.canDecorate);
        toast[payload.canDecorate ? 'success' : 'info'](
          payload.canDecorate
            ? '🎨 Chủ sân chơi đã cấp quyền trang trí cho bạn!'
            : 'Chủ sân chơi đã thu hồi quyền trang trí của bạn.',
        );
      }
    });

    // 8. Bị chủ sân chơi mời ra hoặc chặn
    socket.on('player:kicked', (payload: { banned: boolean; message: string }) => {
      setStatus('rejected');
      toast.error(payload.message || 'Bạn đã bị mời rời khỏi phòng.', { duration: 5000 });
    });

    // 9. Đồng bộ đồ trang trí sân chơi realtime
    socket.on('decor:added', (item: PlaygroundDecorationData) => {
      setDecorations((prev) => (prev.some((d) => d.id === item.id) ? prev : [...prev, item]));
    });
    socket.on('decor:updated', (item: PlaygroundDecorationData) => {
      setDecorations((prev) => prev.map((d) => (d.id === item.id ? item : d)));
    });
    socket.on('decor:removed', ({ id }: { id: string }) => {
      setDecorations((prev) => prev.filter((d) => d.id !== id));
    });

    // 10. Đồng bộ chế độ Lăn & Ném Tuyết
    socket.on('tree:snowball_mode', ({ enabled }: { enabled: boolean }) => {
      setSnowballModeEnabled(Boolean(enabled));
      if (!enabled) {
        setRolledSnowballs([]);
      }
      toast.info(
        enabled
          ? '❄️ Chủ sân chơi đã BẬT chế độ Ném & Lăn Tuyết! (Giữ Chuột Phải để vận lực ném, R+W để lăn)'
          : '❄️ Chủ sân chơi đã TẮT chế độ Ném & Lăn Tuyết.',
        { duration: 3500 },
      );
    });

    socket.on('snowball:rolled', (ball: RolledSnowballData) => {
      const normalizedBall: RolledSnowballData = {
        ...ball,
        expiresAt:
          ball.expiresAt && ball.expiresAt > Date.now()
            ? Math.min(ball.expiresAt, Date.now() + 14_000)
            : Date.now() + 12_500,
      };
      setRolledSnowballs((prev) => {
        const exists = prev.some((b) => b.id === normalizedBall.id);
        if (exists) {
          return prev.map((b) => (b.id === normalizedBall.id ? normalizedBall : b));
        }
        return [...prev.slice(-19), normalizedBall];
      });
    });

    socket.on('snowball:thrown', (data: ThrownSnowballData) => {
      onRemoteSnowballThrownRef.current?.(data);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
      transformsRef.current.clear();
    };
  }, [tree?.id, accessToken, currentUserId, applyJoinSuccess]);

  // Hàm gửi vị trí nén 20Hz có xử lý gói tin chốt dừng (Stop-Packet)
  const sendMovement = useCallback((pos: [number, number, number], rotY: number, flags: number) => {
    if (!socketRef.current) return;
    const now = performance.now();
    const isFlagsChanged = flags !== lastFlags.current;

    // Nếu trạng thái phím thay đổi (VD: vừa buông phím về Idle), cho phép gửi ngay không bị chặn bởi throttle
    if (!isFlagsChanged && now - lastEmitTime.current < 50) return;

    const dx = pos[0] - lastPos.current[0];
    const dy = pos[1] - lastPos.current[1];
    const dz = pos[2] - lastPos.current[2];
    const distSq = dx * dx + dy * dy + dz * dz;
    const dRot = Math.abs(rotY - lastRotY.current);

    // Deadband: Chỉ bỏ qua khi vị trí, góc quay VÀ trạng thái cờ đều không đổi
    if (distSq < 0.0004 && dRot < 0.01 && !isFlagsChanged) return;

    lastEmitTime.current = now;
    lastPos.current = [pos[0], pos[1], pos[2]];
    lastRotY.current = rotY;
    lastFlags.current = flags;

    socketRef.current.volatile.emit('p:m', [
      +pos[0].toFixed(2),
      +pos[1].toFixed(2),
      +pos[2].toFixed(2),
      +rotY.toFixed(2),
      flags,
    ]);
  }, []);

  const sendAction = useCallback((type: 'wave' | 'punch') => {
    socketRef.current?.emit('player:action', { type });
  }, []);

  const resetEntryState = useCallback(() => {
    setStatus('idle');
    setEntryError(null);
  }, []);

  const requestEntry = useCallback(
    (accessCode: string, consent: boolean, characterType: string) => {
      if (!socketRef.current || !tree?.id) return;
      setEntryError(null);
      socketRef.current.emit(
        'tree:request_entry',
        { treeId: tree.id, accessCode, consent, characterType },
        (res: any) => {
          if (res.status === 'success') {
            applyJoinSuccess(res);
          } else if (res.status === 'waiting_approval') {
            setStatus(res.hostOnline ? 'waiting_approval' : 'waiting_host_offline');
          } else {
            const msg = res.message || 'Không thể vào cây. Vui lòng kiểm tra mã truy cập.';
            setEntryError(msg);
            toast.error(msg);
          }
        },
      );
    },
    [tree?.id, applyJoinSuccess],
  );

  const respondApproval = useCallback(
    (guestUserId: string, approved: boolean) => {
      if (!socketRef.current || !tree?.id) return;
      socketRef.current.emit(
        'host:respond_approval',
        { guestUserId, treeId: tree.id, approved },
        () => {
          setPendingRequests((prev) => prev.filter((r) => r.guestUser.id !== guestUserId));
        },
      );
    },
    [tree?.id],
  );

  const setDecoratorPermission = useCallback(
    (targetUserId: string, allowed: boolean) => {
      return new Promise<{ success: boolean; message?: string }>((resolve) => {
        if (!socketRef.current) return resolve({ success: false, message: 'Chưa kết nối.' });
        socketRef.current.emit('host:set_decorator', { targetUserId, allowed }, (res: any) => {
          resolve(res || { success: false });
        });
      });
    },
    [],
  );

  const kickPlayer = useCallback((targetUserId: string, ban = false) => {
    return new Promise<{ success: boolean; message?: string }>((resolve) => {
      if (!socketRef.current) return resolve({ success: false, message: 'Chưa kết nối.' });
      socketRef.current.emit('host:kick_player', { targetUserId, ban }, (res: any) => {
        resolve(res || { success: false });
      });
    });
  }, []);

  const toggleSnowballMode = useCallback((enabled: boolean) => {
    return new Promise<{ success: boolean; enabled?: boolean; message?: string }>((resolve) => {
      if (!socketRef.current) {
        setSnowballModeEnabled(enabled);
        return resolve({ success: true, enabled });
      }
      socketRef.current.emit('tree:toggle_snowball_mode', { enabled }, (res: any) => {
        if (res?.success) setSnowballModeEnabled(Boolean(res.enabled));
        else if (res?.message) toast.error(res.message);
        resolve(res || { success: false });
      });
    });
  }, []);

  const addDecoration = useCallback(
    (payload: { type: string; x: number; y: number; z: number; rotationY?: number; scale?: number }) => {
      return new Promise<{ success: boolean; item?: PlaygroundDecorationData; message?: string }>((resolve) => {
        if (!socketRef.current) return resolve({ success: false, message: 'Chưa kết nối.' });
        socketRef.current.emit('decor:add', payload, (res: any) => {
          if (!res?.success && res?.message) toast.error(res.message);
          resolve(res || { success: false });
        });
      });
    },
    [],
  );

  const updateDecoration = useCallback(
    (payload: { id: string; x?: number; y?: number; z?: number; rotationY?: number; scale?: number }) => {
      return new Promise<{ success: boolean; item?: PlaygroundDecorationData; message?: string }>((resolve) => {
        if (!socketRef.current) return resolve({ success: false, message: 'Chưa kết nối.' });
        socketRef.current.emit('decor:update', payload, (res: any) => {
          resolve(res || { success: false });
        });
      });
    },
    [],
  );

  const removeDecoration = useCallback((id: string) => {
    return new Promise<{ success: boolean; message?: string }>((resolve) => {
      if (!socketRef.current) return resolve({ success: false, message: 'Chưa kết nối.' });
      socketRef.current.emit('decor:remove', { id }, (res: any) => {
        if (!res?.success && res?.message) toast.error(res.message);
        resolve(res || { success: false });
      });
    });
  }, []);

  // Tự động dọn dẹp các quả cầu tuyết đã tan biến (sau 10-15s)
  useEffect(() => {
    if (!snowballModeEnabled) return;
    const timer = setInterval(() => {
      const now = Date.now();
      setRolledSnowballs((prev) => {
        if (!prev.some((b) => b.expiresAt <= now)) return prev;
        return prev.filter((b) => b.expiresAt > now);
      });
    }, 500);
    return () => clearInterval(timer);
  }, [snowballModeEnabled]);

  const emitSnowballRoll = useCallback(
    (payload: { id: string; x: number; y: number; z: number; radius: number }) => {
      socketRef.current?.volatile.emit('snowball:roll_sync', payload);
    },
    [],
  );

  const emitSnowballThrow = useCallback(
    (
      origin: [number, number, number],
      velocity: [number, number, number],
      power = 0.5,
      radius = 0.095,
    ) => {
      socketRef.current?.emit('snowball:throw', { origin, velocity, power, radius });
    },
    [],
  );

  return {
    playersMeta,
    transformsRef,
    pendingRequests,
    status,
    entryError,
    resetEntryState,
    treeAccessCode,
    setTreeAccessCode,
    privacyMode,
    setPrivacyMode,
    canDecorate,
    snowballModeEnabled,
    setSnowballModeEnabled,
    decorations,
    setDecorations,
    rolledSnowballs,
    setRolledSnowballs,
    requestEntry,
    respondApproval,
    sendMovement,
    sendAction,
    setDecoratorPermission,
    kickPlayer,
    toggleSnowballMode,
    addDecoration,
    updateDecoration,
    removeDecoration,
    emitSnowballRoll,
    emitSnowballThrow,
  };
}

