'use client';

import React, { Suspense, useMemo, useRef, useEffect, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Stars, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { ChristmasTree } from './ChristmasTree';
import { SnowParticles } from './SnowParticles';
import { GiftBoxes } from './GiftBoxes';
import { WishOrnaments, WishItem, PlaygroundTreeTierAccents } from './WishOrnaments';
import { WoodenTreeSign } from './WoodenTreeSign';
import { getTreeConfig } from '@/config/trees.config';
import {
  WideTreeSnowGround,
  WarmTreeFairyLights,
  SceneHDRIEnvironment,
  NightSkyCelestial,
} from './Scene3D';
import {
  PlaygroundController,
  CameraViewMode,
  TouchMoveInput,
} from './PlaygroundController';
import { CharacterType } from './PlaygroundCharacter';
import { RemotePlayersList } from './RemotePlayers';
import {
  RemotePlayerMeta,
  MutableTransform,
  PlaygroundDecorationData,
  RolledSnowballData,
  ThrownSnowballData,
} from '../../hooks/useMultiplayer';
import { PlaygroundDecorations } from './PlaygroundDecorations';
import { SnowballSystem, SnowballHitReaction } from './SnowballSystem';
import { PlaygroundDecorationType, getPlaygroundDecorationConfig } from '@/lib/playgroundDecorations';
import { CollisionObstacle } from './snowTerrain';
import { KayKitHolidayVillage, VILLAGE_COLLISION_OBSTACLES } from './KayKitHolidayVillage';
import { useOptionalPlayground, ForwardDecorPlacementState } from '@/context/PlaygroundContext';

export type GraphicsQuality = 'low' | 'medium' | 'high';

export interface PlaygroundSceneProps {
  treeTitle?: string;
  treeStyle?: string;
  starColor?: string;
  lightColor?: string;
  wishes?: WishItem[];
  onSelectWish?: (wish: WishItem) => void;
  onTreeClick?: (point: THREE.Vector3) => void;
  activeSpot?: THREE.Vector3 | null;
  onConfirmSpot?: () => void;
  onCancelSpot?: () => void;
  characterType?: CharacterType;
  displayName?: string;
  characterScale?: number; // Tỉ lệ kích thước nhân vật (1.0 - 1.5)
  cameraMode?: CameraViewMode;
  onCameraModeChange?: (mode: CameraViewMode) => void;
  onPointerLockChange?: (locked: boolean) => void;
  inputPaused?: boolean;
  modalPaused?: boolean;
  showTouchControls?: boolean;
  touchInput?: TouchMoveInput;
  isTouchRunning?: boolean;
  isTouchJumping?: boolean;
  isTouchWaving?: boolean;
  isTouchRolling?: boolean;
  isTouchCharging?: boolean;
  snowDensity?: 'off' | 'light' | 'medium' | 'blizzard';
  graphicsQuality?: GraphicsQuality;
  playersMeta?: RemotePlayerMeta[];
  transformsRef?: React.MutableRefObject<Map<string, MutableTransform>>;
  onMovementUpdate?: (pos: [number, number, number], rotY: number, flags: number) => void;
  spawnPosition?: [number, number, number];
  spawnRotationY?: number;
  // Playground Decorations
  decorations?: PlaygroundDecorationData[];
  canDecorate?: boolean;
  isDecorateMode?: boolean;
  isDeleteDecorMode?: boolean;
  heldDecorType?: PlaygroundDecorationType | null;
  forwardPlacementRef?: React.MutableRefObject<ForwardDecorPlacementState | null>;
  onRotateDecor?: () => void;
  onStowHeldDecor?: () => void;
  selectedDecorType?: PlaygroundDecorationType;
  selectedDecorRotationY?: number;
  onPlaceDecoration?: (x: number, y: number, z: number) => void;
  onRemoveDecoration?: (id: string) => void;
  // Snowball Mode
  snowballModeEnabled?: boolean;
  onThrowSnowball?: (
    origin: [number, number, number],
    velocity: [number, number, number],
    power: number,
    radius: number,
  ) => void;
  onSnowballChargeChange?: (charge: number, isCharging: boolean) => void;
  onHitStatusChange?: (status: 'stun' | 'knockback' | 'fall' | null) => void;
  rolledSnowballs?: RolledSnowballData[];
  localRolledBalls?: RolledSnowballData[];
  activeRollingBall?: { id: string; x: number; y: number; z: number; radius: number } | null;
  onRollingSnowballUpdate?: (
    ball: { id: string; x: number; y: number; z: number; radius: number } | null,
    finalized?: boolean,
  ) => void;
  projectilesQueueRef?: React.MutableRefObject<ThrownSnowballData[]>;
}

// Nhóm Cây Thông Noel tự động quay đều nhẹ nhàng trong Playground
function RotatingTreeGroup({
  children,
  isPaused,
  reducedMotion,
  groupRef,
}: {
  children: React.ReactNode;
  isPaused?: boolean;
  reducedMotion?: boolean;
  groupRef: React.RefObject<THREE.Group | null>;
}) {
  useFrame((_, delta) => {
    if (groupRef.current && !isPaused && !reducedMotion) {
      groupRef.current.rotation.y += delta * 0.22;
    }
  });

  return <group ref={groupRef}>{children}</group>;
}

// Điểm chọn vị trí treo thiệp dạng 3D phát sáng trên bề mặt cây
function TreeSpotMarker({ spot, reducedMotion }: { spot: THREE.Vector3; reducedMotion?: boolean }) {
  const markerRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (markerRef.current && !reducedMotion) {
      const t = state.clock.getElapsedTime();
      const s = 1 + Math.sin(t * 6) * 0.12;
      markerRef.current.scale.set(s, s, s);
    }
  });

  return (
    <group position={[spot.x, spot.y, spot.z]}>
      <group ref={markerRef}>
        <mesh position={[0, 0, 0]}>
          <sphereGeometry args={[0.08, 20, 20]} />
          <meshStandardMaterial
            color="#f59e0b"
            emissive="#fbbf24"
            emissiveIntensity={3}
            roughness={0.2}
            metalness={0.8}
          />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.11, 0.16, 32]} />
          <meshBasicMaterial
            color="#fbbf24"
            transparent
            opacity={0.85}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
      <pointLight color="#fbbf24" intensity={1.6} distance={1.2} />
    </group>
  );
}

// Bộ xử lý Raycast từ tâm ngắm dấu '+' (khi khóa chuột) hoặc vị trí con trỏ tới mặt phẳng cây thông
function TreeClickRaycaster({
  treeGroupRef,
  cameraMode,
  inputPaused,
  allowUnlockedClick = false,
  suppressPointerLockRef,
  onTreeClick,
  onSelectWish,
}: {
  treeGroupRef: React.RefObject<THREE.Group | null>;
  cameraMode: CameraViewMode;
  inputPaused?: boolean;
  allowUnlockedClick?: boolean;
  suppressPointerLockRef?: React.MutableRefObject<boolean>;
  onTreeClick?: (point: THREE.Vector3) => void;
  onSelectWish?: (wish: WishItem) => void;
}) {
  const { camera, gl } = useThree();
  const pointerDownPos = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const dom = gl.domElement;

    const handlePointerDown = (e: PointerEvent) => {
      if (suppressPointerLockRef) suppressPointerLockRef.current = false;
      if (e.button !== 0 || inputPaused) {
        pointerDownPos.current = null;
        return;
      }
      if (document.pointerLockElement !== dom && !allowUnlockedClick) {
        pointerDownPos.current = null;
        return;
      }
      const target = e.target as HTMLElement | null;
      if (target && target.closest('button, a, input, textarea, select, [role="dialog"], [data-hud="true"]')) {
        pointerDownPos.current = null;
        return;
      }
      pointerDownPos.current = { x: e.clientX, y: e.clientY };
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (e.button !== 0 || inputPaused || !treeGroupRef.current || !pointerDownPos.current) {
        pointerDownPos.current = null;
        return;
      }
      const target = e.target as HTMLElement | null;
      if (target && target.closest('button, a, input, textarea, select, [role="dialog"], [data-hud="true"]')) {
        pointerDownPos.current = null;
        return;
      }

      const isLocked = document.pointerLockElement === dom;
      // Nếu kéo chuột xa (khi không khóa chuột) thì bỏ qua vì đó là thao tác xoay góc nhìn
      if (!isLocked) {
        const dist = Math.hypot(e.clientX - pointerDownPos.current.x, e.clientY - pointerDownPos.current.y);
        if (dist > 10) {
          pointerDownPos.current = null;
          return;
        }
      }
      pointerDownPos.current = null;

      // Khi khóa chuột ở TPS/FPS/Selfie: dùng tâm ngắm chính giữa (0, 0). Khi chưa khóa chuột hoặc ở Orbit: dùng vị trí con trỏ.
      const ndc = new THREE.Vector2(0, 0);
      if (cameraMode === 'orbit' || !isLocked) {
        const rect = dom.getBoundingClientRect();
        ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      }

      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(ndc, camera);

      // Raycast vào toàn bộ cây thông & quả châu
      const intersects = raycaster.intersectObjects(treeGroupRef.current.children, true);
      if (!intersects || intersects.length === 0) return;

      // 1. Kiểm tra xem tia nhìn có trúng quả châu ước nguyện không
      for (const hit of intersects) {
        if (!hit.object.visible) continue;
        let curr: THREE.Object3D | null = hit.object;
        let foundWish: WishItem | null = null;
        while (curr && curr !== treeGroupRef.current) {
          if (curr.userData?.isWishOrnament && curr.userData?.wish) {
            foundWish = curr.userData.wish;
            break;
          }
          curr = curr.parent;
        }

        if (foundWish) {
          if (suppressPointerLockRef) suppressPointerLockRef.current = true;
          e.preventDefault();
          if (typeof document !== 'undefined' && document.pointerLockElement) {
            try {
              document.exitPointerLock?.();
            } catch (err) {}
          }
          onSelectWish?.(foundWish);
          return;
        }
      }

      // 2. Nếu không bấm vào quả châu, tìm điểm giao giữa mặt phẳng cây và dấu '+'
      const treeHit = intersects.find((i) => {
        const obj = i.object as THREE.Mesh;
        if (!obj.isMesh || !obj.visible) return false;
        const name = (obj.name || '').toLowerCase();
        if (name.includes('proxy') || name.includes('shadow') || name.includes('fairy')) return false;
        return true;
      });

      if (treeHit && treeHit.distance <= 35 && onTreeClick) {
        if (suppressPointerLockRef) suppressPointerLockRef.current = true;
        e.preventDefault();
        // Chuyển hit.point sang local space của treeGroup để điểm ghim quay đồng bộ cùng cây
        const localPoint = treeGroupRef.current.worldToLocal(treeHit.point.clone());

        // Thoát khỏi góc nhìn chuột để hiện con trỏ cho người dùng click vào modal / card
        if (typeof document !== 'undefined' && document.pointerLockElement) {
          try {
            document.exitPointerLock?.();
          } catch (err) {}
          setTimeout(() => {
            if (document.pointerLockElement) {
              try {
                document.exitPointerLock?.();
              } catch (err) {}
            }
          }, 50);
        }

        onTreeClick(localPoint);
      }
    };

    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [camera, gl, treeGroupRef, cameraMode, inputPaused, allowUnlockedClick, suppressPointerLockRef, onTreeClick, onSelectWish]);

  return null;
}

export function PlaygroundScene(props: PlaygroundSceneProps) {
  const ctx = useOptionalPlayground();
  const treeTitle = props.treeTitle ?? ctx?.treeTitle ?? 'Cây Thông Noel';
  const treeStyle = props.treeStyle ?? ctx?.tree?.treeStyle ?? 'glb-decorated-snow';
  const starColor = props.starColor ?? ctx?.tree?.starColor ?? '#FFD700';
  const lightColor = props.lightColor ?? ctx?.tree?.lightColor ?? '#EF4444';
  const wishes = props.wishes ?? ctx?.wishes ?? [];
  const onSelectWish = props.onSelectWish ?? ctx?.onSelectWish;
  const onTreeClick = props.onTreeClick ?? ctx?.onTreeClick;
  const activeSpot = props.activeSpot !== undefined ? props.activeSpot : (ctx?.activeSpot ?? null);
  const characterType = props.characterType ?? ctx?.characterType ?? 'santa';
  const characterAppearance = ctx?.characterAppearance;
  const useModularWardrobe = ctx?.useModularWardrobe ?? false;
  const displayName = props.displayName ?? ctx?.displayName ?? 'Khách Giáng Sinh';
  const characterScale = props.characterScale ?? ctx?.characterScale ?? 1.0;
  const cameraMode = props.cameraMode ?? ctx?.cameraMode ?? 'third-person';
  const onCameraModeChange = props.onCameraModeChange ?? ctx?.onCameraModeChange;
  const onPointerLockChange = props.onPointerLockChange ?? ctx?.onPointerLockChange;
  const inputPaused = props.inputPaused ?? ctx?.inputPaused ?? false;
  const modalPaused = props.modalPaused ?? ctx?.modalPaused ?? false;
  const showTouchControls = props.showTouchControls ?? ctx?.showTouchControls ?? false;
  const touchInput = props.touchInput ?? ctx?.touchInput;
  const isTouchRunning = props.isTouchRunning ?? ctx?.isTouchRunning ?? false;
  const isTouchJumping = props.isTouchJumping ?? ctx?.isTouchJumping ?? false;
  const isTouchWaving = props.isTouchWaving ?? ctx?.isTouchWaving ?? false;
  const isTouchRolling = props.isTouchRolling ?? ctx?.isTouchRolling ?? false;
  const isTouchCharging = props.isTouchCharging ?? ctx?.isTouchCharging ?? false;
  const snowDensity = props.snowDensity ?? 'medium';
  const graphicsQuality = props.graphicsQuality ?? ctx?.graphicsQuality ?? 'medium';
  const playersMeta = props.playersMeta ?? ctx?.playersMeta ?? [];
  const transformsRef = props.transformsRef ?? ctx?.transformsRef;
  const onMovementUpdate = props.onMovementUpdate ?? ctx?.onMovementUpdate;
  const spawnPosition = props.spawnPosition ?? ctx?.spawnPosition;
  const spawnRotationY = props.spawnRotationY ?? ctx?.spawnRotationY;
  const decorations = props.decorations ?? ctx?.decorations ?? [];
  const canDecorate = props.canDecorate ?? ctx?.canDecorate ?? false;
  const isDecorateMode = props.isDecorateMode ?? ctx?.isDecorateMode ?? false;
  const isDeleteDecorMode = props.isDeleteDecorMode ?? ctx?.isDeleteDecorMode ?? false;
  const heldDecorType = props.heldDecorType !== undefined ? props.heldDecorType : (ctx?.heldDecorType ?? null);
  const selectedDecorType = props.selectedDecorType ?? ctx?.selectedDecorType ?? 'mini_tree';
  const selectedDecorRotationY = props.selectedDecorRotationY ?? ctx?.selectedDecorRotationY ?? 0;
  const onRotateDecor = props.onRotateDecor ?? ctx?.onRotateDecor;
  const onStowHeldDecor = props.onStowHeldDecor ?? ctx?.onStowHeldDecor;
  const onPlaceDecoration = props.onPlaceDecoration ?? ctx?.onPlaceDecoration;
  const onRemoveDecoration = props.onRemoveDecoration ?? ctx?.onRemoveDecoration;
  const activeHotbarSlot = ctx?.activeHotbarSlot ?? 1;
  const onCycleHotbarSlot = ctx?.onCycleHotbarSlot;
  const onWave = ctx?.onWave;
  const onTakeSelfie = ctx?.onTakeSelfie;
  const onOpenSkinPicker = ctx ? () => ctx.onToggleSkinPicker(true) : undefined;
  const onTriggerRollSkill = ctx?.onTriggerRollSkill;
  const fallbackForwardPlacementRef = useRef<ForwardDecorPlacementState | null>(null);
  const forwardPlacementRef = props.forwardPlacementRef ?? ctx?.forwardPlacementRef ?? fallbackForwardPlacementRef;
  const snowballModeEnabled = props.snowballModeEnabled ?? ctx?.snowballModeEnabled ?? true;
  const onThrowSnowball = props.onThrowSnowball ?? ctx?.onThrowSnowball;
  const onSnowballChargeChange = props.onSnowballChargeChange ?? ctx?.onSnowballChargeChange;
  const onHitStatusChange = props.onHitStatusChange ?? ctx?.onHitStatusChange;
  const rolledSnowballs = props.rolledSnowballs ?? ctx?.rolledSnowballs ?? [];
  const localRolledBalls = props.localRolledBalls ?? ctx?.localRolledBalls ?? [];
  const activeRollingBall = props.activeRollingBall !== undefined ? props.activeRollingBall : (ctx?.activeRollingBall ?? null);
  const onRollingSnowballUpdate = props.onRollingSnowballUpdate ?? ctx?.onRollingSnowballUpdate;
  const projectilesQueueRef = props.projectilesQueueRef ?? ctx?.projectilesQueueRef;
  const treeGroupRef = useRef<THREE.Group>(null);
  const suppressPointerLockRef = useRef<boolean>(false);
  const fallbackProjectilesRef = useRef<ThrownSnowballData[]>([]);
  const localPlayerPosRef = useRef<[number, number, number]>(spawnPosition || [0, 0, 3.4]);
  const hitReactionRef = useRef<((reaction: SnowballHitReaction) => void) | null>(null);
  const treeConfig = useMemo(() => getTreeConfig(treeStyle), [treeStyle]);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [staticVillageReady, setStaticVillageReady] = useState(false);

  useEffect(() => {
    const timerId = window.setTimeout(() => setStaticVillageReady(true), 300);
    return () => window.clearTimeout(timerId);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const collisionObstacles = useMemo<CollisionObstacle[]>(() => {
    const now = Date.now();
    const decorObs: CollisionObstacle[] = decorations
      .filter((d) => {
        const cfg = getPlaygroundDecorationConfig(d.type);
        return !cfg.isWalkable && cfg.footprintRadius > 0;
      })
      .map((d) => ({
        id: d.id,
        x: d.x,
        z: d.z,
        radius: getPlaygroundDecorationConfig(d.type).footprintRadius * d.scale,
      }));
    if (!snowballModeEnabled) return [...VILLAGE_COLLISION_OBSTACLES, ...decorObs];

    const ballMap = new Map<string, RolledSnowballData>();
    for (const b of rolledSnowballs) {
      if (b.expiresAt > now) ballMap.set(b.id, b);
    }
    for (const b of localRolledBalls) {
      if (b.expiresAt > now) ballMap.set(b.id, b);
    }

    const ballObs: CollisionObstacle[] = Array.from(ballMap.values()).map((b) => ({
      id: b.id,
      x: b.x,
      z: b.z,
      radius: b.radius * 0.92,
      isSnowball: true,
      snowballRadius: b.radius,
      graceUntil: (b as any).graceUntil,
    }));

    return [...VILLAGE_COLLISION_OBSTACLES, ...decorObs, ...ballObs];
  }, [decorations, snowballModeEnabled, rolledSnowballs, localRolledBalls]);

  const qualityConfig = useMemo(() => {
    if (graphicsQuality === 'low') {
      return {
        dpr: 1 as number | [number, number],
        shadowSize: [512, 512] as [number, number],
        starsCount: 800,
        sparklesCount: 25,
        snowMult: 0.45,
        shadows: false as boolean | 'soft',
      };
    }
    if (graphicsQuality === 'high') {
      return {
        dpr: [1, 1.5] as [number, number],
        shadowSize: [2048, 2048] as [number, number],
        starsCount: 2400,
        sparklesCount: 85,
        snowMult: 1.0,
        shadows: 'soft' as boolean | 'soft',
      };
    }
    return {
      dpr: [1, 1.25] as [number, number],
      shadowSize: [1024, 1024] as [number, number],
      starsCount: 1500,
      sparklesCount: 55,
      snowMult: 0.75,
      shadows: 'soft' as boolean | 'soft',
    };
  }, [graphicsQuality]);

  const actualStarY = useMemo(
    () =>
      (treeConfig.bloomHeight ??
        treeConfig.targetHeight + (treeConfig.starOffsetY ?? -0.18)) +
      treeConfig.yOffset,
    [treeConfig]
  );
  const sparklesCenterY = treeConfig.targetHeight * 0.44 + treeConfig.yOffset;
  const hearthFillY = treeConfig.targetHeight * 0.28 + treeConfig.yOffset;
  const interiorUpperY = treeConfig.targetHeight * 0.46 + treeConfig.yOffset;
  const interiorLowerY = treeConfig.targetHeight * 0.30 + treeConfig.yOffset;

  const snowCount = useMemo(() => {
    let base = 1400;
    switch (snowDensity) {
      case 'off':
        return 0;
      case 'light':
        base = 600;
        break;
      case 'blizzard':
        base = 2800;
        break;
      case 'medium':
      default:
        base = 1200;
        break;
    }
    return prefersReducedMotion ? 0 : Math.round(base * qualityConfig.snowMult);
  }, [snowDensity, qualityConfig.snowMult, prefersReducedMotion]);

  return (
    <div className="w-full h-full relative select-none overflow-hidden pointer-events-auto">
      {/* 1. Bầu trời đêm mùa đông sâu thẳm */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_42%,#050C1C_0%,#020611_48%,#010308_82%,#000104_100%)] pointer-events-none" />

      {/* 2. Hào quang lò sưởi ấm áp sau cây thông */}
      <div
        className="absolute pointer-events-none rounded-full blur-3xl opacity-55"
        style={{
          width: '560px',
          height: '560px',
          left: '50%',
          top: '46%',
          transform: 'translate(-50%, -50%)',
          background:
            'radial-gradient(circle, rgba(251,191,36,0.32) 0%, rgba(234,88,12,0.16) 36%, rgba(177,30,49,0.10) 60%, transparent 78%)',
        }}
      />

      <Canvas
        dpr={qualityConfig.dpr}
        shadows={qualityConfig.shadows}
        camera={{ position: [0, 2.0, 5.5], fov: 50 }}
        gl={{
          antialias: graphicsQuality !== 'low',
          alpha: true,
          preserveDrawingBuffer: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 0.94,
        }}
        className="w-full h-full cursor-grab active:cursor-grabbing"
      >
        <SceneHDRIEnvironment />
        <fog attach="fog" args={['#010308', 24, 78]} />
        <NightSkyCelestial moonPosition={[-12, 13.5, -36]} moonScale={3.4} reducedMotion={prefersReducedMotion} />
        <Stars radius={85} depth={55} count={Math.round(qualityConfig.starsCount * 0.9)} factor={5.0} saturation={0.85} fade speed={prefersReducedMotion ? 0 : 1.2} />
        <Sparkles
          count={prefersReducedMotion ? 0 : qualityConfig.sparklesCount}
          scale={[treeConfig.targetHeight * 1.2, treeConfig.targetHeight, treeConfig.targetHeight * 1.2]}
          position={[0, sparklesCenterY, 0]}
          size={3.6}
          speed={prefersReducedMotion ? 0 : 0.55}
          color="#fde047"
          opacity={0.95}
        />

        <ambientLight intensity={0.18} color="#cbd5e1" />
        <hemisphereLight groundColor="#091122" color="#fde68a" intensity={0.22} />

        <spotLight
          position={[0, 16, 0.01]}
          angle={1.06}
          penumbra={0.92}
          intensity={72}
          distance={42}
          decay={1.25}
          color="#fff7ed"
          castShadow={Boolean(qualityConfig.shadows)}
          shadow-mapSize={qualityConfig.shadowSize}
          shadow-radius={1.4}
          shadow-bias={-0.00025}
          shadow-normalBias={0.014}
          shadow-camera-near={2.5}
        />

        <pointLight position={[0, (interiorUpperY + interiorLowerY) * 0.5, 0.38]} intensity={2.8} color="#f59e0b" distance={2.8} decay={2.0} />
        <pointLight position={[-1.8, hearthFillY, 1.6]} intensity={0.85} color="#ef4444" distance={2.2} decay={2.0} />
        <directionalLight position={[-3.5, 5.0, -4.5]} intensity={0.18} color="#38bdf8" />

        {snowCount > 0 && <SnowParticles key={`snow-particles-${snowCount}`} count={snowCount} spreadScale={1.65} />}
        <GiftBoxes />
        <WoodenTreeSign title={treeTitle} position={[0, 0, 1.45]} />
        <WideTreeSnowGround />

        {/* Ưu tiên 1: Cây thông chính */}
        <Suspense fallback={null}>
          <RotatingTreeGroup isPaused={!!activeSpot} reducedMotion={prefersReducedMotion} groupRef={treeGroupRef}>
            <ChristmasTree
              treeStyle={treeStyle}
              starColor={starColor}
              lightColor={lightColor}
            />
            <WarmTreeFairyLights
              height={treeConfig.targetHeight}
              yOffset={treeConfig.yOffset}
              starY={actualStarY}
              reducedMotion={prefersReducedMotion}
            />
            <PlaygroundTreeTierAccents treeGroupRef={treeGroupRef} treeStyle={treeStyle} />
            {wishes && onSelectWish && (
              <WishOrnaments
                wishes={wishes}
                onSelectWish={onSelectWish}
                treeGroupRef={treeGroupRef}
                treeStyle={treeStyle}
              />
            )}
            {activeSpot && <TreeSpotMarker spot={activeSpot} reducedMotion={prefersReducedMotion} />}
          </RotatingTreeGroup>

          <TreeClickRaycaster
            treeGroupRef={treeGroupRef}
            cameraMode={cameraMode}
            inputPaused={
              inputPaused || !!activeSpot || Boolean(heldDecorType) || isDeleteDecorMode || activeHotbarSlot !== 1
            }
            allowUnlockedClick={showTouchControls}
            suppressPointerLockRef={suppressPointerLockRef}
            onTreeClick={onTreeClick}
            onSelectWish={onSelectWish}
          />
        </Suspense>

        {/* Ưu tiên 2: Nhân vật & hệ thống tương tác */}
        <Suspense fallback={null}>
          <SnowballSystem
            enabled={snowballModeEnabled}
            rolledSnowballs={rolledSnowballs}
            localRolledBalls={localRolledBalls}
            activeRollingBall={activeRollingBall}
            projectilesQueueRef={projectilesQueueRef || fallbackProjectilesRef}
            decorations={decorations}
            transformsRef={transformsRef}
            localPlayerPosRef={localPlayerPosRef}
            onLocalPlayerHit={(reaction) => hitReactionRef.current?.(reaction)}
          />

          {playersMeta && transformsRef && (
            <RemotePlayersList
              playersMeta={playersMeta}
              transformsRef={transformsRef}
            />
          )}

          <PlaygroundController
            characterType={characterType}
            appearance={characterAppearance}
            useModularWardrobe={useModularWardrobe}
            displayName={displayName}
            characterScale={characterScale}
            cameraMode={cameraMode}
            onCameraModeChange={onCameraModeChange}
            onPointerLockChange={onPointerLockChange}
            inputPaused={inputPaused || !!activeSpot}
            modalPaused={modalPaused || !!activeSpot}
            isDeleteDecorMode={isDeleteDecorMode}
            allowUnlockedClick={showTouchControls}
            touchInput={touchInput}
            isTouchRunning={isTouchRunning}
            isTouchJumping={isTouchJumping}
            isTouchWaving={isTouchWaving}
            isTouchRolling={isTouchRolling}
            isTouchCharging={isTouchCharging}
            onMovementUpdate={onMovementUpdate}
            initialPosition={spawnPosition}
            initialRotationY={spawnRotationY}
            collisionObstacles={collisionObstacles}
            snowballModeEnabled={snowballModeEnabled}
            onThrowSnowball={onThrowSnowball}
            onSnowballChargeChange={onSnowballChargeChange}
            onHitStatusChange={onHitStatusChange}
            onRollingSnowballUpdate={onRollingSnowballUpdate}
            playerPosRef={localPlayerPosRef}
            hitReactionRef={hitReactionRef}
            isDecorateMode={isDecorateMode}
            heldDecorType={heldDecorType}
            forwardPlacementRef={forwardPlacementRef}
            onRotateHeldDecor={onRotateDecor}
            onPlaceHeldDecor={onPlaceDecoration}
            onCancelHeldDecor={onStowHeldDecor}
            suppressPointerLockRef={suppressPointerLockRef}
            activeHotbarSlot={activeHotbarSlot}
            onCycleHotbarSlot={onCycleHotbarSlot}
            onWave={onWave}
            onTakeSelfie={onTakeSelfie}
            onOpenSkinPicker={onOpenSkinPicker}
            onTriggerRollSkill={onTriggerRollSkill}
          />
        </Suspense>

        {/* Ưu tiên 3: Vật thể trang trí đặt bởi người chơi */}
        <Suspense fallback={null}>
          <PlaygroundDecorations
            decorations={decorations}
            canDecorate={canDecorate}
            isDecorateMode={isDecorateMode}
            isDeleteMode={isDeleteDecorMode}
            heldDecorType={heldDecorType}
            forwardPlacementRef={forwardPlacementRef}
            selectedType={selectedDecorType}
            selectedRotationY={selectedDecorRotationY}
            onPlaceDecoration={(x, y, z) => onPlaceDecoration?.(x, y, z)}
            onRemoveDecoration={(id) => onRemoveDecoration?.(id)}
          />
        </Suspense>

        {/* Ưu tiên 4: Làng Giáng Sinh & rừng thông rìa ngoài tải nối tiếp sau cây chính */}
        {staticVillageReady && (
          <Suspense fallback={null}>
            <KayKitHolidayVillage showDefaultPathways={false} />
          </Suspense>
        )}
      </Canvas>
    </div>
  );
}

