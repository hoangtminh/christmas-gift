'use client';

import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { RefreshCw, Trees, AlertTriangle } from 'lucide-react';
import { api } from '@/lib/api';
import { sound } from '@/lib/sound';
import { releasePointerLock } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { useFestiveCelebration } from '@/hooks/useFestiveCelebration';
import {
  PlaygroundProvider,
  PlaygroundContextType,
  ForwardDecorPlacementState,
  HotbarSlot,
} from '@/context/PlaygroundContext';
import { CardStudioModal } from '@/components/festive/CardStudioModal';
import { WishDetailModal } from '@/components/festive/WishDetailModal';
import { ShareTreeModal } from '@/components/festive/ShareTreeModal';
import { AuthModal } from '@/components/festive/AuthModal';
import { TreeAccessConsentModal } from '@/components/festive/TreeAccessConsentModal';
import { HostApprovalHUD } from '@/components/festive/HostApprovalHUD';
import { TreePrivacySettingsModal } from '@/components/festive/TreePrivacySettingsModal';
import { PlaygroundHUD } from '@/components/ui/PlaygroundHUD';
import { CameraViewMode, TouchMoveInput } from '@/components/3d/PlaygroundController';
import { GraphicsQuality } from '@/components/3d/PlaygroundScene';
import { preloadPlaygroundDecorCatalog } from '@/components/3d/PlaygroundDecorations';
import { CharacterType, CHARACTER_LIST } from '@/components/3d/PlaygroundCharacter';
import {
  CharacterAppearance,
  DEFAULT_CHARACTER_APPEARANCE,
  APPEARANCE_PRESETS_BY_TYPE,
} from '@/components/3d/character/characterWardrobe';
import { WishItem } from '@/components/3d/WishOrnaments';
import { useMultiplayer, RolledSnowballData, ThrownSnowballData } from '@/hooks/useMultiplayer';
import {
  PLAYGROUND_DECORATIONS,
  PlaygroundDecorationType,
  getPlaygroundDecorationConfig,
  validateDecorPlacement,
} from '@/lib/playgroundDecorations';
import { VILLAGE_COLLISION_OBSTACLES } from '@/components/3d/KayKitHolidayVillage';
import { toast } from 'sonner';
import * as THREE from 'three';

const PlaygroundScene = dynamic(
  () => import('@/components/3d/PlaygroundScene').then((mod) => mod.PlaygroundScene),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex flex-col items-center justify-center text-center p-6 bg-[#040A16] text-[#EED6BB]">
        <div className="w-14 h-14 rounded-xl bg-[#B11E31]/20 border border-[#F8AD1E]/45 flex items-center justify-center text-2xl mb-4 shadow-xl animate-pulse">
          🎅
        </div>
        <h3 className="text-lg sm:text-xl font-bold text-[#EED6BB] mb-1.5">Đang tải Sân Chơi 3D Giáng Sinh...</h3>
        <p className="text-xs text-[#EED6BB]/75">Đang chuẩn bị cây thông và kết nối không gian</p>
      </div>
    ),
  }
);

export default function PlaygroundPage() {
  const params = useParams();
  const router = useRouter();
  const slug = (params?.slug as string) || '';
  const isBlockedCommunity = !slug || slug.toLowerCase() === 'community';
  const { user } = useAuth();
  const { triggerCelebration } = useFestiveCelebration();

  const [tree, setTree] = useState<any>(null);
  const [wishes, setWishes] = useState<WishItem[]>([]);
  const [loadingTree, setLoadingTree] = useState(true);
  const [fetchError, setFetchError] = useState<'not-found' | 'network' | null>(null);

  // Trạng thái nhân vật & góc nhìn
  const [characterType, setCharacterType] = useState<CharacterType>('santa');
  const [characterAppearance, setCharacterAppearance] = useState<CharacterAppearance>(DEFAULT_CHARACTER_APPEARANCE);
  const [useModularWardrobe, setUseModularWardrobe] = useState<boolean>(false);
  const [characterScale, setCharacterScale] = useState<number>(1.0);
  const [cameraMode, setCameraMode] = useState<CameraViewMode>('third-person');
  const [cameraNotice, setCameraNotice] = useState<string | null>(null);
  const cameraNoticeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isWaving, setIsWaving] = useState(false);
  const [isPointerLocked, setIsPointerLocked] = useState(false);
  const [showTouchControls, setShowTouchControls] = useState(false);
  const [activeHotbarSlot, setActiveHotbarSlot] = useState<HotbarSlot>(1);
  const [hotbarNotice, setHotbarNotice] = useState<string | null>(null);
  const hotbarNoticeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [rollCooldown, setRollCooldown] = useState(0);
  const rollCooldownTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const rollActiveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isCapturingPhoto, setIsCapturingPhoto] = useState(false);
  const [isFlashingPhoto, setIsFlashingPhoto] = useState(false);
  const isCapturingPhotoRef = useRef(false);
  const [skinPickerOpen, setSkinPickerOpen] = useState(false);
  const [settingsMenuOpen, setSettingsMenuOpen] = useState(false);
  const [showKeyHints, setShowKeyHints] = useState(true);

  // Trạng thái phím ảo / cảm ứng di động
  const [touchInput, setTouchInput] = useState<TouchMoveInput>({ x: 0, y: 0 });
  const [isTouchRunning, setIsTouchRunning] = useState(false);
  const [isTouchJumping, setIsTouchJumping] = useState(false);
  const [isTouchRolling, setIsTouchRolling] = useState(false);
  const [isTouchCharging, setIsTouchCharging] = useState(false);

  // Chất lượng 3D, Trang trí sân chơi & Chế độ Tuyết
  const [graphicsQuality, setGraphicsQuality] = useState<GraphicsQuality>('medium');
  const [isDecorMenuOpen, setIsDecorMenuOpen] = useState(false);
  const [heldDecorType, setHeldDecorType] = useState<PlaygroundDecorationType | null>(null);
  const [isDeleteDecorMode, setIsDeleteDecorMode] = useState(false);
  const [selectedDecorType, setSelectedDecorType] = useState<PlaygroundDecorationType>('mini_tree');
  const [selectedDecorRotationY, setSelectedDecorRotationY] = useState(0);
  const forwardPlacementRef = useRef<ForwardDecorPlacementState | null>(null);

  const [isChargingSnowball, setIsChargingSnowball] = useState(false);
  const [snowballCharge, setSnowballCharge] = useState(0);
  const [hitStatus, setHitStatus] = useState<'stun' | 'knockback' | 'fall' | null>(null);
  const [localRolledBalls, setLocalRolledBalls] = useState<RolledSnowballData[]>([]);
  const [activeRollingBall, setActiveRollingBall] = useState<{
    id: string;
    x: number;
    y: number;
    z: number;
    radius: number;
  } | null>(null);
  const projectilesQueueRef = useRef<ThrownSnowballData[]>([]);

  // Trạng thái viết & xem thiệp
  const [activeSpot, setActiveSpot] = useState<THREE.Vector3 | null>(null);
  const [treeClickCoords, setTreeClickCoords] = useState<{
    x: number;
    y: number;
    z: number;
  } | null>(null);
  const [cardStudioOpen, setCardStudioOpen] = useState(false);
  const [selectedWish, setSelectedWish] = useState<WishItem | null>(null);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [privacySettingsOpen, setPrivacySettingsOpen] = useState(false);

  // Vị trí spawn do Server chỉ định (hình vòng cung)
  const [spawnPosition, setSpawnPosition] = useState<[number, number, number] | undefined>(undefined);
  const [spawnRotationY, setSpawnRotationY] = useState<number | undefined>(undefined);

  // Token JWT
  const [accessToken, setAccessToken] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('access_token') || undefined;
      setAccessToken(token);
    }
  }, [user]);

  // Hook Multiplayer Realtime
  const {
    playersMeta,
    transformsRef,
    pendingRequests,
    status: multiplayerStatus,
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
    requestEntry,
    respondApproval,
    sendMovement,
    sendAction,
    setDecoratorPermission,
    kickPlayer,
    toggleSnowballMode,
    addDecoration,
    removeDecoration,
    emitSnowballRoll,
    emitSnowballThrow,
  } = useMultiplayer({
    tree,
    accessToken,
    currentUserId: user?.id,
    onJoinApproved: (pos, rotY) => {
      setSpawnPosition(pos);
      setSpawnRotationY(rotY);
    },
    onRemoteSnowballThrown: (data) => {
      projectilesQueueRef.current.push(data);
    },
  });

  // Nạp song song chunk 3D Playground ngay khi vào route & kiểm tra tham số ?edit=1
  const pendingEditModeRef = useRef(false);
  useEffect(() => {
    void import('@/components/3d/PlaygroundScene');
    if (typeof window !== 'undefined') {
      const search = new URLSearchParams(window.location.search);
      if (search.get('edit') === '1' || search.get('mode') === 'edit') {
        pendingEditModeRef.current = true;
      }
    }
  }, []);

  // Tự động bật phím ảo trên thiết bị cảm ứng & dọn timer thông báo
  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches) {
      setShowTouchControls(true);
    }
    return () => {
      if (cameraNoticeTimerRef.current) clearTimeout(cameraNoticeTimerRef.current);
      if (hotbarNoticeTimerRef.current) clearTimeout(hotbarNoticeTimerRef.current);
      if (rollCooldownTimerRef.current) clearInterval(rollCooldownTimerRef.current);
      if (rollActiveTimerRef.current) clearTimeout(rollActiveTimerRef.current);
    };
  }, []);

  // Đọc nhân vật & góc nhìn từ URL hoặc localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const viewParam = urlParams.get('view') as CameraViewMode;
      if (viewParam && ['third-person', 'first-person', 'selfie'].includes(viewParam)) {
        setCameraMode(viewParam);
      }

      const charParam = urlParams.get('char') as CharacterType;
      if (charParam && CHARACTER_LIST.some((c) => c.id === charParam)) {
        setCharacterType(charParam);
        return;
      }

      const savedChar = localStorage.getItem('noel_playground_char') as CharacterType;
      if (savedChar && CHARACTER_LIST.some((c) => c.id === savedChar)) {
        setCharacterType(savedChar);
      }

      const savedScale = localStorage.getItem('noel_playground_scale');
      if (savedScale) {
        const val = parseFloat(savedScale);
        if (!isNaN(val) && val >= 1.0 && val <= 1.5) {
          setCharacterScale(val);
        }
      }

      try {
        const savedAppearance = localStorage.getItem('noel_playground_appearance');
        if (savedAppearance) {
          setCharacterAppearance((prev) => ({ ...prev, ...JSON.parse(savedAppearance) }));
        }
        const savedModular = localStorage.getItem('noel_playground_modular');
        if (savedModular === 'true') {
          setUseModularWardrobe(true);
        }
      } catch {}
    }
  }, []);

  const handleSelectCharacter = useCallback((type: CharacterType) => {
    setCharacterType(type);
    const isMc = type === 'minecraft';
    setUseModularWardrobe(isMc);
    setCharacterAppearance((prev) => ({
      ...APPEARANCE_PRESETS_BY_TYPE[type],
      heldItem: prev.heldItem,
    }));
    if (typeof window !== 'undefined') {
      localStorage.setItem('noel_playground_char', type);
      localStorage.setItem('noel_playground_modular', isMc ? 'true' : 'false');
    }
    toast.success(`Đã đổi nhân vật: ${type.toUpperCase()}`, { icon: '🎭', duration: 1500 });
  }, []);

  const handleUpdateAppearance = useCallback((patch: Partial<CharacterAppearance>) => {
    const customOutfitEdited =
      patch.skinTone !== undefined ||
      patch.hairStyle !== undefined ||
      patch.hairColor !== undefined ||
      patch.hat !== undefined ||
      patch.top !== undefined ||
      patch.bottom !== undefined ||
      patch.scarf !== undefined;

    if (customOutfitEdited) {
      setUseModularWardrobe(true);
      if (typeof window !== 'undefined') {
        localStorage.setItem('noel_playground_modular', 'true');
      }
    }

    if (patch.heldItem !== undefined) {
      setHeldDecorType(null);
      if (patch.heldItem === 'snowball') {
        setActiveHotbarSlot(2);
      } else if (patch.heldItem) {
        setActiveHotbarSlot(1);
      }
    }

    setCharacterAppearance((prev) => {
      const next = { ...prev, ...patch };
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem('noel_playground_appearance', JSON.stringify(next));
        } catch {}
      }
      return next;
    });
  }, []);

  const handleScaleChange = (scale: number) => {
    const clamped = Math.max(1.0, Math.min(1.5, scale));
    setCharacterScale(clamped);
    if (typeof window !== 'undefined') {
      localStorage.setItem('noel_playground_scale', clamped.toString());
    }
  };

  // Nạp dữ liệu cây và thiệp từ API backend
  const loadData = useCallback(async () => {
    if (isBlockedCommunity) {
      setLoadingTree(false);
      return;
    }
    setLoadingTree(true);
    setFetchError(null);
    try {
      const treeData = await api.getTreeBySlug(slug);
      setTree(treeData);

      if (treeData?.id) {
        const [wishesData, decorData, accessMeta] = await Promise.all([
          api.getWishes(treeData.id),
          api.getTreeDecorations(treeData.id).catch(() => []),
          api.getTreeAccessMeta(treeData.id).catch(() => null),
        ]);
        setWishes(wishesData || []);
        if (Array.isArray(decorData)) setDecorations(decorData);
        if (accessMeta) {
          setSnowballModeEnabled(Boolean(accessMeta.snowballModeEnabled));
        }
      }
    } catch (err: any) {
      const msg = String(err?.message || '').toLowerCase();
      const isNotFound = err?.status === 404 || msg.includes('not found') || msg.includes('không tìm thấy');
      setFetchError(isNotFound ? 'not-found' : 'network');
    } finally {
      setLoadingTree(false);
    }
  }, [slug, isBlockedCommunity]);

  useEffect(() => {
    if (isBlockedCommunity) {
      router.replace('/');
      return;
    }
    loadData();
  }, [isBlockedCommunity, router, loadData]);

  const isOwner = Boolean(user && tree && user.id === tree.userId);
  const isCommunity = false;
  const effectiveCanDecorate = isOwner || canDecorate;
  const isDecorateMode = Boolean(heldDecorType) || isDeleteDecorMode;

  const handleToggleSnowballMode = async () => {
    const next = !snowballModeEnabled;
    if (multiplayerStatus === 'joined') {
      await toggleSnowballMode(next);
    } else if (isOwner && tree?.id) {
      await api.updateTreeMultiplayerSettings(tree.id, { snowballModeEnabled: next });
      setSnowballModeEnabled(next);
      toast.info(next ? '❄️ Đã BẬT chế độ Ném & Lăn Tuyết!' : '❄️ Đã TẮT chế độ Ném & Lăn Tuyết.');
    }
    if (!next) {
      setIsChargingSnowball(false);
      setSnowballCharge(0);
      setActiveRollingBall(null);
      setLocalRolledBalls([]);
    }
  };

  // Tự động dọn dẹp các quả cầu tuyết local sau 10-15s khi tan biến
  useEffect(() => {
    if (!snowballModeEnabled) return;
    const timer = setInterval(() => {
      const now = Date.now();
      setLocalRolledBalls((prev) => {
        if (!prev.some((b) => b.expiresAt <= now)) return prev;
        return prev.filter((b) => b.expiresAt > now);
      });
    }, 500);
    return () => clearInterval(timer);
  }, [snowballModeEnabled]);

  const handleSnowballChargeChange = useCallback((charge: number, charging: boolean) => {
    setSnowballCharge(charge);
    setIsChargingSnowball(charging);
  }, []);

  const handleThrowSnowball = useCallback(
    (
      origin: [number, number, number],
      velocity: [number, number, number],
      power: number,
      radius: number,
    ) => {
      if (!snowballModeEnabled) return;
      projectilesQueueRef.current.push({
        id: `local_sb_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        throwerSocketId: 'local',
        origin,
        velocity,
        power,
        radius,
      });
      emitSnowballThrow(origin, velocity, power, radius);
    },
    [snowballModeEnabled, emitSnowballThrow],
  );

  const exitPointerLockSafe = useCallback(() => {
    releasePointerLock();
  }, []);

  const showHotbarLabel = useCallback((slot: HotbarSlot) => {
    const labels: Record<HotbarSlot, string> = {
      1: 'Gậy Kẹo • Tương tác cây thông',
      2: 'Quả Cầu Tuyết • Nhấn Chuột trái để ném',
      3: 'Lăn Tuyết (R)',
      4: 'Vẫy Tay (F)',
      5: 'Chụp Ảnh (P)',
    };
    setHotbarNotice(labels[slot]);
    if (hotbarNoticeTimerRef.current) clearTimeout(hotbarNoticeTimerRef.current);
    hotbarNoticeTimerRef.current = setTimeout(() => {
      setHotbarNotice(null);
    }, 1500);
  }, []);

  const startRollCooldown = useCallback(() => {
    const durationMs = 3000;
    const startAt = performance.now();
    setRollCooldown(1);
    if (rollCooldownTimerRef.current) clearInterval(rollCooldownTimerRef.current);
    rollCooldownTimerRef.current = setInterval(() => {
      const elapsed = performance.now() - startAt;
      const remaining = Math.max(0, 1 - elapsed / durationMs);
      setRollCooldown(remaining);
      if (remaining <= 0 && rollCooldownTimerRef.current) {
        clearInterval(rollCooldownTimerRef.current);
        rollCooldownTimerRef.current = null;
      }
    }, 50);
  }, []);

  const handleTriggerRollSkill = useCallback(() => {
    if (rollCooldown > 0) {
      toast.info('Kỹ năng Lăn Tuyết đang hồi chiêu...', { duration: 1000 });
      return;
    }
    setIsTouchRolling(true);
    if (rollActiveTimerRef.current) clearTimeout(rollActiveTimerRef.current);
    rollActiveTimerRef.current = setTimeout(() => {
      setIsTouchRolling(false);
    }, 2000);
    startRollCooldown();
  }, [rollCooldown, startRollCooldown]);

  const handleRollingSnowballUpdate = useCallback(
    (ball: { id: string; x: number; y: number; z: number; radius: number } | null, finalized?: boolean) => {
      if (!ball) {
        setActiveRollingBall(null);
        return;
      }
      if (finalized) {
        setActiveRollingBall(null);
        const now = Date.now();
        setLocalRolledBalls((prev) => [
          ...prev.filter((b) => b.id !== ball.id).slice(-14),
          {
            ...ball,
            ownerSocketId: 'local',
            ownerUserId: user?.id || 'local',
            expiresAt: now + 12_500, // Tự động tan biến sau ~12.5s (10-15s)
            graceUntil: now + 950,
          } as RolledSnowballData,
        ]);
        emitSnowballRoll(ball);
        startRollCooldown();
      } else {
        setActiveRollingBall(ball);
        emitSnowballRoll(ball);
      }
    },
    [emitSnowballRoll, user?.id, startRollCooldown],
  );

  const handlePlaceDecoration = useCallback(
    async (x: number, y: number, z: number) => {
      if (!effectiveCanDecorate) return;
      const typeToPlace = heldDecorType || selectedDecorType;
      const cfg = getPlaygroundDecorationConfig(typeToPlace);
      const activeObstacles = [
        ...VILLAGE_COLLISION_OBSTACLES,
        ...decorations.map((d) => ({
          x: d.x,
          z: d.z,
          radius: getPlaygroundDecorationConfig(d.type).footprintRadius * d.scale,
        })),
      ];
      const check = validateDecorPlacement(
        x,
        z,
        cfg.footprintRadius,
        activeObstacles,
        Boolean(cfg.isWalkable),
      );
      if (!check.valid) {
        if (check.reason === 'house_corridor') {
          toast.warning('Vui lòng chừa hành lang chạy vòng 360° quanh Nhà Bánh Quy.', { duration: 1800 });
        } else if (check.reason === 'collision') {
          toast.warning('Vị trí quá sát công trình hoặc đồ trang trí khác.', { duration: 1600 });
        } else {
          toast.warning('Vui lòng đặt đồ bên trong phạm vi sân chơi (<= 16.5m).', { duration: 1600 });
        }
        return;
      }
      if (check.warningShadowEdge) {
        toast.info('Đồ trang trí đặt sát rìa ngoài (R > 15.5m) có thể giảm bóng đổ.', { duration: 1800 });
      }
      const res = await addDecoration({
        type: typeToPlace,
        x,
        y,
        z,
        rotationY: selectedDecorRotationY,
        scale: 1.0,
      });
      if (res.success) {
        sound.playBellChime();
      }
    },
    [
      effectiveCanDecorate,
      heldDecorType,
      selectedDecorType,
      selectedDecorRotationY,
      decorations,
      addDecoration,
    ],
  );

  const handleRemoveDecoration = async (id: string) => {
    if (!effectiveCanDecorate) return;
    const res = await removeDecoration(id);
    if (res.success) {
      toast.success('Đã xóa món đồ trang trí!', { duration: 1200 });
    }
  };

  // Tự động kết nối phòng nếu là Chủ cây hoặc nếu là Cây cộng đồng (khi đã có token)
  useEffect(() => {
    if (!tree?.id || !accessToken || multiplayerStatus !== 'idle') return;

    if (isOwner) {
      // Chủ cây luôn vào thẳng phòng
      requestEntry('', true, characterType);
    } else if (isCommunity) {
      // Cây cộng đồng mở tự do
      requestEntry('COMMUNITY', true, characterType);
    }
  }, [tree?.id, accessToken, isOwner, isCommunity, multiplayerStatus, characterType, requestEntry]);

  // Click lên tán cây để chọn điểm treo thiệp
  const handleTreeClick = useCallback(
    (point: THREE.Vector3) => {
      if (cardStudioOpen || selectedWish) return;

      sound.playBellChime();
      setActiveSpot(point.clone());

      setTreeClickCoords({
        x: Number(point.x.toFixed(3)),
        y: Number(point.y.toFixed(3)),
        z: Number(point.z.toFixed(3)),
      });
    },
    [cardStudioOpen, selectedWish],
  );

  const handleConfirmSpot = useCallback(() => {
    setCardStudioOpen(true);
    setActiveSpot(null);
  }, []);

  const lockCanvasPointer = useCallback(() => {
    if (typeof document === 'undefined' || showTouchControls || cameraMode === 'orbit') return;
    const canvas = document.querySelector('canvas');
    if (canvas && document.pointerLockElement !== canvas) {
      try {
        Promise.resolve(canvas.requestPointerLock?.()).catch(() => {});
      } catch {}
    }
  }, [showTouchControls, cameraMode]);

  const handleCancelSpot = useCallback(() => {
    setActiveSpot(null);
    setTreeClickCoords(null);
    lockCanvasPointer();
  }, [lockCanvasPointer]);

  const handleCameraModeChange = useCallback((mode: CameraViewMode) => {
    setCameraMode(mode);
    const modeNames: Record<CameraViewMode, string> = {
      'third-person': 'góc nhìn thứ 3',
      'first-person': 'góc nhìn thứ 1',
      selfie: 'góc nhìn tự sướng',
      orbit: 'góc nhìn toàn cảnh',
    };
    setCameraNotice(`Đã chuyển sang ${modeNames[mode]}`);
    if (cameraNoticeTimerRef.current) clearTimeout(cameraNoticeTimerRef.current);
    cameraNoticeTimerRef.current = setTimeout(() => {
      setCameraNotice(null);
    }, 1600);
  }, []);

  // Động tác vẫy tay
  const handleWave = useCallback(() => {
    setIsWaving(true);
    sound.playBellChime();
    sendAction('wave');
    toast('👋 Bạn vừa vẫy tay chào mọi người!', { icon: '✨', duration: 1500 });
    setTimeout(() => setIsWaving(false), 2400);
  }, [sendAction]);

  // Chụp ảnh màn hình WebGL Canvas: ẩn HUD 0.2s -> flash nhẹ -> tải ảnh PNG về máy
  const handleTakeSelfie = useCallback(() => {
    if (isCapturingPhotoRef.current) return;
    isCapturingPhotoRef.current = true;
    setIsCapturingPhoto(true);

    setTimeout(() => {
      try {
        const canvas = document.querySelector('canvas') as HTMLCanvasElement | null;
        if (canvas) {
          const dataUrl = canvas.toDataURL('image/png');
          const link = document.createElement('a');
          link.download = `wishfultree-${slug}-${Date.now()}.png`;
          link.href = dataUrl;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        }
      } catch (err) {
        console.error('Screenshot error:', err);
      }
      setIsFlashingPhoto(true);
      setIsCapturingPhoto(false);
      isCapturingPhotoRef.current = false;
      triggerCelebration('📸 Đã chụp và lưu ảnh vào thư mục Tải xuống!');
      setTimeout(() => setIsFlashingPhoto(false), 240);
    }, 200);
  }, [slug, triggerCelebration]);

  const handleToggleSkinPicker = useCallback(
    (open?: boolean) => {
      setSkinPickerOpen((prev) => {
        const next = typeof open === 'boolean' ? open : !prev;
        if (next) {
          setSettingsMenuOpen(false);
          exitPointerLockSafe();
        } else {
          lockCanvasPointer();
        }
        return next;
      });
    },
    [exitPointerLockSafe, lockCanvasPointer],
  );

  const handleToggleSettingsMenu = useCallback(
    (open?: boolean) => {
      setSettingsMenuOpen((prev) => {
        const next = typeof open === 'boolean' ? open : !prev;
        if (next) {
          setSkinPickerOpen(false);
          exitPointerLockSafe();
        } else {
          lockCanvasPointer();
        }
        return next;
      });
    },
    [exitPointerLockSafe, lockCanvasPointer],
  );

  const handleToggleKeyHints = useCallback(() => {
    setShowKeyHints((v) => !v);
  }, []);

  const handleSelectHotbarSlot = useCallback(
    (slot: HotbarSlot, activateAction = true) => {
      setActiveHotbarSlot(slot);
      showHotbarLabel(slot);
      if (heldDecorType) {
        setHeldDecorType(null);
      }
      if (slot === 1) {
        setCharacterAppearance((prev) => ({
          ...prev,
          heldItem:
            prev.heldItem === 'sparkler' || prev.heldItem === 'gift_box'
              ? prev.heldItem
              : 'candy_cane',
        }));
      } else if (slot === 2) {
        setCharacterAppearance((prev) => ({ ...prev, heldItem: 'snowball' }));
      }
      if (!activateAction) return;
      if (slot === 3) {
        handleTriggerRollSkill();
      } else if (slot === 4) {
        handleWave();
      } else if (slot === 5) {
        handleTakeSelfie();
      }
    },
    [
      heldDecorType,
      showHotbarLabel,
      handleTriggerRollSkill,
      handleWave,
      handleTakeSelfie,
    ],
  );

  const handleCycleHotbarSlot = useCallback(
    (direction: 1 | -1) => {
      setActiveHotbarSlot((prev) => {
        const next = (((prev - 1 + direction + 5) % 5) + 1) as HotbarSlot;
        showHotbarLabel(next);
        return next;
      });
    },
    [showHotbarLabel],
  );

  const displayName = user?.displayName || user?.username || 'Khách dạo chơi';

  // Tạm dừng khi đang mở các modal
  const isConsentModalRequired = Boolean(tree) && !isOwner && !isCommunity && multiplayerStatus !== 'joined';
  const modalPaused =
    cardStudioOpen ||
    !!selectedWish ||
    shareModalOpen ||
    !!activeSpot ||
    authModalOpen ||
    privacySettingsOpen ||
    isConsentModalRequired ||
    isDecorMenuOpen ||
    skinPickerOpen ||
    settingsMenuOpen;
  const inputPaused = modalPaused;

  useEffect(() => {
    if (modalPaused) {
      exitPointerLockSafe();
    }
  }, [modalPaused, exitPointerLockSafe]);

  useEffect(() => {
    if (!pendingEditModeRef.current || loadingTree || !tree || isConsentModalRequired) return;
    if (accessToken && !isOwner && multiplayerStatus !== 'joined') return;

    pendingEditModeRef.current = false;
    if (effectiveCanDecorate) {
      preloadPlaygroundDecorCatalog();
      setIsDecorMenuOpen(true);
      exitPointerLockSafe();
      return;
    }
    toast.info('Chế độ chỉnh sửa Playground dành cho Chủ cây hoặc bạn bè được cấp quyền trang trí.');
  }, [
    loadingTree,
    tree,
    isConsentModalRequired,
    accessToken,
    isOwner,
    multiplayerStatus,
    effectiveCanDecorate,
    exitPointerLockSafe,
  ]);

  const handleToggleDecorMenu = useCallback(() => {
    if (!effectiveCanDecorate) {
      toast.info('Chỉ chủ cây hoặc bạn bè được cấp quyền mới có thể trang trí sân chơi.');
      return;
    }
    setIsDecorMenuOpen((prev) => {
      const next = !prev;
      if (next) {
        preloadPlaygroundDecorCatalog();
        if (typeof document !== 'undefined' && document.pointerLockElement) {
          try {
            document.exitPointerLock?.();
          } catch {}
        }
      } else {
        lockCanvasPointer();
      }
      return next;
    });
  }, [effectiveCanDecorate, lockCanvasPointer]);

  const handleCloseDecorMenu = useCallback(() => {
    setIsDecorMenuOpen(false);
    lockCanvasPointer();
  }, [lockCanvasPointer]);

  const handleSelectHeldDecor = useCallback(
    (t: PlaygroundDecorationType) => {
      setSelectedDecorType(t);
      setHeldDecorType(t);
      setIsDeleteDecorMode(false);
      setIsDecorMenuOpen(false);
      lockCanvasPointer();
    },
    [lockCanvasPointer],
  );

  const handleStowHeldDecor = useCallback(() => {
    setHeldDecorType(null);
    setIsDeleteDecorMode(false);
    setIsDecorMenuOpen(false);
  }, []);

  // Phím tắt tổng hợp chuẩn Minecraft trong Playground
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('input, textarea, select, [contenteditable="true"]')) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const blockingModalOpen =
        cardStudioOpen ||
        !!selectedWish ||
        shareModalOpen ||
        authModalOpen ||
        privacySettingsOpen ||
        isConsentModalRequired;

      const key = e.key.toLowerCase();

      if (key === 'escape') {
        if (blockingModalOpen) return;
        if (skinPickerOpen) {
          setSkinPickerOpen(false);
          lockCanvasPointer();
          return;
        }
        if (settingsMenuOpen) {
          setSettingsMenuOpen(false);
          lockCanvasPointer();
          return;
        }
        if (isDecorMenuOpen) {
          setIsDecorMenuOpen(false);
          lockCanvasPointer();
          return;
        }
        if (activeSpot) {
          handleCancelSpot();
          return;
        }
        if (heldDecorType || isDeleteDecorMode) {
          setHeldDecorType(null);
          setIsDeleteDecorMode(false);
        }
        return;
      }

      if (blockingModalOpen || activeSpot) return;

      // Bật/tắt menu Cài đặt bằng phím Tab
      if (e.key === 'Tab' && !e.repeat) {
        e.preventDefault();
        handleToggleSettingsMenu();
        return;
      }

      // Mở/đóng bảng Nhân vật & Trang phục (góc trên bên phải) bằng phím C
      if (key === 'c' && !e.repeat) {
        e.preventDefault();
        handleToggleSkinPicker();
        return;
      }

      // Mở/đóng Kho Đồ Trang Trí bằng phím E
      if (key === 'e' && !e.repeat) {
        e.preventDefault();
        handleToggleDecorMenu();
        return;
      }

      // Ẩn/hiện khung hướng dẫn góc dưới bên trái bằng phím H
      if (key === 'h' && !e.repeat) {
        e.preventDefault();
        setShowKeyHints((v) => !v);
        return;
      }

      if (skinPickerOpen || settingsMenuOpen) return;

      // Khi Kho Đồ Trang Trí đang mở: bấm phím 1-8 để chọn nhanh món đồ
      if (isDecorMenuOpen && !e.repeat) {
        const idx = Number(key) - 1;
        if (idx >= 0 && idx < PLAYGROUND_DECORATIONS.length) {
          e.preventDefault();
          handleSelectHeldDecor(PLAYGROUND_DECORATIONS[idx].id);
        }
        return;
      }

      // Phím số 1-5 chọn nhanh 5 ô Minecraft Hotbar
      if (['1', '2', '3', '4', '5'].includes(key) && !e.repeat) {
        e.preventDefault();
        handleSelectHotbarSlot(Number(key) as HotbarSlot, true);
        return;
      }

      // Cất đồ đang cầm bằng phím Q
      if (key === 'q' && !e.repeat && (heldDecorType || isDeleteDecorMode)) {
        e.preventDefault();
        handleStowHeldDecor();
        return;
      }

      // Highlight Ô [3] Lăn Tuyết khi giữ phím R (không cầm decor)
      if (key === 'r' && !heldDecorType && !e.repeat) {
        setActiveHotbarSlot(3);
        showHotbarLabel(3);
        return;
      }

      // Chụp ảnh màn hình bằng phím P hoặc F2 (Ô [5])
      if ((key === 'p' || e.key === 'F2') && !e.repeat) {
        e.preventDefault();
        handleSelectHotbarSlot(5, true);
        return;
      }

      // Vẫy tay bằng phím F (Ô [4])
      if (key === 'f' && !e.repeat && !inputPaused) {
        e.preventDefault();
        handleSelectHotbarSlot(4, true);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [
    cardStudioOpen,
    selectedWish,
    shareModalOpen,
    authModalOpen,
    privacySettingsOpen,
    isConsentModalRequired,
    isDecorMenuOpen,
    skinPickerOpen,
    settingsMenuOpen,
    activeSpot,
    heldDecorType,
    isDeleteDecorMode,
    inputPaused,
    handleToggleDecorMenu,
    handleToggleSettingsMenu,
    handleToggleSkinPicker,
    handleSelectHeldDecor,
    handleStowHeldDecor,
    handleSelectHotbarSlot,
    showHotbarLabel,
    lockCanvasPointer,
    handleCancelSpot,
  ]);

  const ownerName = tree?.user?.displayName || tree?.user?.username || 'Cộng đồng';

  const handleToggleDecorateMode = useCallback(() => {
    handleToggleDecorMenu();
  }, [handleToggleDecorMenu]);

  const handleToggleDeleteDecorMode = useCallback(() => {
    setHeldDecorType(null);
    setIsDecorMenuOpen(false);
    setIsDeleteDecorMode((prev) => !prev);
  }, []);

  const handleSelectDecorType = useCallback(
    (t: PlaygroundDecorationType) => {
      handleSelectHeldDecor(t);
    },
    [handleSelectHeldDecor],
  );

  const handleRotateDecor = useCallback(() => {
    setSelectedDecorRotationY((r) => (r + Math.PI / 4) % (Math.PI * 2));
  }, []);

  const handleTouchJump = useCallback(() => {
    setIsTouchJumping(true);
    setTimeout(() => setIsTouchJumping(false), 300);
  }, []);

  const playgroundContextValue = useMemo<PlaygroundContextType>(
    () => ({
      slug,
      tree,
      treeTitle: tree?.title || 'Cây Thông Noel',
      ownerName,
      isOwner,
      displayName,
      wishes,
      selectedWish,
      setSelectedWish,
      onSelectWish: setSelectedWish,
      activeSpot,
      onTreeClick: handleTreeClick,
      onConfirmSpot: handleConfirmSpot,
      onCancelSpot: handleCancelSpot,
      characterType,
      onCharacterTypeChange: handleSelectCharacter,
      characterAppearance,
      useModularWardrobe,
      onUpdateAppearance: handleUpdateAppearance,
      characterScale,
      onCharacterScaleChange: handleScaleChange,
      cameraMode,
      onCameraModeChange: handleCameraModeChange,
      cameraNotice,
      isPointerLocked,
      onPointerLockChange: setIsPointerLocked,
      graphicsQuality,
      onGraphicsQualityChange: setGraphicsQuality,
      inputPaused,
      modalPaused,
      showTouchControls,
      onToggleTouchControls: () => setShowTouchControls((v) => !v),
      touchInput,
      onTouchMove: setTouchInput,
      isTouchRunning,
      onTouchRunningChange: setIsTouchRunning,
      isTouchJumping,
      onTouchJump: handleTouchJump,
      isTouchWaving: isWaving,
      onWave: handleWave,
      isTouchRolling,
      onTouchRollingChange: setIsTouchRolling,
      isTouchCharging,
      onTouchChargingChange: setIsTouchCharging,
      onTakeSelfie: handleTakeSelfie,
      playersMeta,
      transformsRef,
      onMovementUpdate: sendMovement,
      spawnPosition,
      spawnRotationY,
      decorations,
      canDecorate: effectiveCanDecorate,
      isDecorateMode,
      onToggleDecorateMode: handleToggleDecorateMode,
      isDecorMenuOpen,
      onToggleDecorMenu: handleToggleDecorMenu,
      onCloseDecorMenu: handleCloseDecorMenu,
      heldDecorType,
      onSelectHeldDecor: handleSelectHeldDecor,
      onStowHeldDecor: handleStowHeldDecor,
      isDeleteDecorMode,
      onToggleDeleteDecorMode: handleToggleDeleteDecorMode,
      selectedDecorType,
      onSelectDecorType: handleSelectDecorType,
      selectedDecorRotationY,
      onRotateDecor: handleRotateDecor,
      forwardPlacementRef,
      onPlaceDecoration: handlePlaceDecoration,
      onRemoveDecoration: handleRemoveDecoration,
      snowballModeEnabled,
      onToggleSnowballMode: handleToggleSnowballMode,
      onThrowSnowball: handleThrowSnowball,
      onSnowballChargeChange: handleSnowballChargeChange,
      isChargingSnowball,
      snowballCharge,
      hitStatus,
      onHitStatusChange: setHitStatus,
      rolledSnowballs,
      localRolledBalls,
      activeRollingBall,
      onRollingSnowballUpdate: handleRollingSnowballUpdate,
      projectilesQueueRef,
      activeHotbarSlot,
      onSelectHotbarSlot: (slot) => handleSelectHotbarSlot(slot, true),
      onCycleHotbarSlot: handleCycleHotbarSlot,
      onTriggerRollSkill: handleTriggerRollSkill,
      hotbarNotice,
      rollCooldown,
      isCapturingPhoto,
      isFlashingPhoto,
      skinPickerOpen,
      onToggleSkinPicker: handleToggleSkinPicker,
      settingsMenuOpen,
      onToggleSettingsMenu: handleToggleSettingsMenu,
      showKeyHints,
      onToggleKeyHints: handleToggleKeyHints,
      onShare: () => setShareModalOpen(true),
      onOpenSettings: () => setPrivacySettingsOpen(true),
    }),
    [
      slug,
      tree,
      ownerName,
      isOwner,
      displayName,
      wishes,
      selectedWish,
      activeSpot,
      handleTreeClick,
      handleConfirmSpot,
      handleCancelSpot,
      characterType,
      characterAppearance,
      useModularWardrobe,
      handleUpdateAppearance,
      characterScale,
      cameraMode,
      cameraNotice,
      isPointerLocked,
      graphicsQuality,
      inputPaused,
      modalPaused,
      showTouchControls,
      touchInput,
      isTouchRunning,
      isTouchJumping,
      handleTouchJump,
      isWaving,
      isTouchRolling,
      isTouchCharging,
      handleCameraModeChange,
      handleSelectCharacter,
      handleWave,
      handleTakeSelfie,
      playersMeta,
      transformsRef,
      sendMovement,
      spawnPosition,
      spawnRotationY,
      decorations,
      effectiveCanDecorate,
      isDecorateMode,
      handleToggleDecorateMode,
      isDecorMenuOpen,
      handleToggleDecorMenu,
      handleCloseDecorMenu,
      heldDecorType,
      handleSelectHeldDecor,
      handleStowHeldDecor,
      isDeleteDecorMode,
      handleToggleDeleteDecorMode,
      selectedDecorType,
      handleSelectDecorType,
      selectedDecorRotationY,
      handleRotateDecor,
      handlePlaceDecoration,
      handleRemoveDecoration,
      snowballModeEnabled,
      handleToggleSnowballMode,
      handleThrowSnowball,
      handleSnowballChargeChange,
      isChargingSnowball,
      snowballCharge,
      hitStatus,
      rolledSnowballs,
      localRolledBalls,
      activeRollingBall,
      handleRollingSnowballUpdate,
      activeHotbarSlot,
      handleSelectHotbarSlot,
      handleCycleHotbarSlot,
      handleTriggerRollSkill,
      hotbarNotice,
      rollCooldown,
      isCapturingPhoto,
      isFlashingPhoto,
      skinPickerOpen,
      handleToggleSkinPicker,
      settingsMenuOpen,
      handleToggleSettingsMenu,
      showKeyHints,
      handleToggleKeyHints,
    ],
  );

  if (isBlockedCommunity) {
    return null;
  }

  return (
    <PlaygroundProvider value={playgroundContextValue}>
      <div className="relative w-full h-dvh overflow-hidden flex flex-col bg-[#040A16] text-[#EED6BB]">
        {fetchError ? (
          <div className="flex-1 flex items-center justify-center p-4 bg-[#040A16]">
            <div className="max-w-md w-full bg-[#0E2240] border border-[#F8AD1E]/45 rounded-xl p-6 text-center shadow-2xl">
              <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-[#B11E31]/20 border border-[#B11E31]/50 flex items-center justify-center text-[#F8AD1E]">
                <AlertTriangle className="w-6 h-6" aria-hidden="true" />
              </div>
              <h2 className="text-lg font-bold text-[#EED6BB] mb-1.5">
                {fetchError === 'not-found'
                  ? 'Không tìm thấy cây thông này'
                  : 'Không thể kết nối tới sân chơi'}
              </h2>
              <p className="text-xs text-[#EED6BB]/75 mb-5 leading-relaxed">
                {fetchError === 'not-found'
                  ? 'Liên kết có thể đã thay đổi hoặc cây thông chưa được chia sẻ công khai.'
                  : 'Vui lòng kiểm tra kết nối mạng và thử tải lại không gian Giáng Sinh.'}
              </p>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={loadData}
                  className="flex-1 min-h-[42px] py-2.5 px-4 rounded-lg bg-[#F8AD1E] hover:bg-[#ffc043] text-[#091810] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EED6BB]"
                >
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Thử lại</span>
                </button>
                <Link
                  href="/"
                  className="flex-1 min-h-[42px] py-2.5 px-4 rounded-lg bg-[#166138] hover:bg-[#1b7443] border border-[#EED6BB]/20 text-[#EED6BB] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
                >
                  <Trees className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Về Trang Chủ</span>
                </Link>
              </div>
            </div>
          </div>
        ) : loadingTree && !tree ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-6 bg-[#040A16]">
            <div className="w-14 h-14 rounded-xl bg-[#B11E31]/20 border border-[#F8AD1E]/45 flex items-center justify-center text-2xl mb-4 shadow-xl animate-pulse">
              🎄
            </div>
            <h2 className="text-lg font-bold text-[#EED6BB] mb-1">Đang mở Sân Chơi 3D...</h2>
            <p className="text-xs text-[#EED6BB]/75">Đang tải dữ liệu cây thông và những lời chúc</p>
          </div>
        ) : (
          <>
            {/* 1. KHÔNG GIAN 3D SÂN CHƠI GAME */}
            <main className="flex-1 w-full h-full relative">
              <PlaygroundScene />

              {/* 2. GIAO DIỆN HUD ĐIỀU KHIỂN GAME */}
              <PlaygroundHUD />

              {/* 3. HUD DUYỆT NGƯỜI CHƠI (DÀNH CHO CHỦ CÂY) */}
              {isOwner && (
                <HostApprovalHUD
                  requests={pendingRequests}
                  onApprove={(guestUserId) => respondApproval(guestUserId, true)}
                  onReject={(guestUserId) => respondApproval(guestUserId, false)}
                />
              )}
            </main>

            {/* 4. MODAL NHẬP MÃ CÂY & XÁC NHẬN CHIA SẺ THÔNG TIN (CHO KHÁCH) */}
            <TreeAccessConsentModal
              isOpen={isConsentModalRequired}
              tree={tree}
              status={multiplayerStatus}
              entryError={entryError}
              onCancelWaiting={resetEntryState}
              onRequestEntry={(code, consent) => requestEntry(code, consent, characterType)}
              onOpenAuthModal={() => setAuthModalOpen(true)}
            />

            {/* 5. MODAL CÀI ĐẶT QUYỀN RIÊNG TƯ CỦA CÂY (CHO CHỦ CÂY) */}
            {isOwner && tree && (
              <TreePrivacySettingsModal
                isOpen={privacySettingsOpen}
                onClose={() => {
                  setPrivacySettingsOpen(false);
                  lockCanvasPointer();
                }}
                tree={tree}
                currentAccessCode={treeAccessCode}
                currentPrivacyMode={privacyMode}
                snowballModeEnabled={snowballModeEnabled}
                onToggleSnowballMode={() => handleToggleSnowballMode()}
                playersMeta={playersMeta}
                onSetDecoratorPermission={(uid, allowed) => setDecoratorPermission(uid, allowed)}
                onKickPlayer={(uid, ban) => kickPlayer(uid, ban)}
                onSettingsUpdated={(newCode, newMode) => {
                  setTreeAccessCode(newCode);
                  setPrivacyMode(newMode);
                }}
              />
            )}

            {/* 6. MODALS VIẾT THIỆP & ĐỌC THIỆP */}
            {tree && (
              <CardStudioModal
                isOpen={cardStudioOpen}
                onClose={() => {
                  setCardStudioOpen(false);
                  lockCanvasPointer();
                }}
                treeId={tree.id}
                treeTitle={tree.title}
                onWishCreated={loadData}
                clickCoordinates={treeClickCoords}
              />
            )}

            <WishDetailModal
              wish={selectedWish}
              onClose={() => {
                setSelectedWish(null);
                lockCanvasPointer();
              }}
              onLikeUpdate={(wishId, newLikes) => {
                setWishes((prev) =>
                  prev.map((w) => (w.id === wishId ? { ...w, likes: newLikes } : w))
                );
              }}
            />

            <ShareTreeModal
              isOpen={shareModalOpen}
              onClose={() => {
                setShareModalOpen(false);
                lockCanvasPointer();
              }}
              treeTitle={tree?.title || 'Cây Thông Noel'}
              shareUrl={
                typeof window !== 'undefined'
                  ? `${window.location.origin}/playground/${slug}${treeAccessCode ? `?code=${treeAccessCode}` : ''}`
                  : ''
              }
            />

            {/* 7. MODAL ĐĂNG NHẬP / TẠO TÀI KHOẢN (NẾU KHÁCH CHƯA ĐĂNG NHẬP) */}
            <AuthModal
              isOpen={authModalOpen}
              onClose={() => {
                setAuthModalOpen(false);
                lockCanvasPointer();
              }}
            />
          </>
        )}
      </div>
    </PlaygroundProvider>
  );
}
