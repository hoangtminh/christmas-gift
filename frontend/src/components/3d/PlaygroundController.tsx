'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { toast } from 'sonner';
import { getSnowGroundElevation, resolvePlaygroundCollisions, CollisionObstacle } from './snowTerrain';
import { PlaygroundCharacter, CharacterType } from './PlaygroundCharacter';
import { ArmMesh, CalibratedHeldItem } from './character/CharacterMeshes';
import { CharacterAppearance, HeldItemId } from './character/characterWardrobe';
import { DecorationModel } from './PlaygroundDecorations';
import { SnowballHitReaction } from './SnowballSystem';
import { sound } from '@/lib/sound';
import {
  PlaygroundDecorationType,
  encodeHeldDecorFlags,
  getPlaygroundDecorationConfig,
  isValidDecorPlacement,
} from '@/lib/playgroundDecorations';
import { ForwardDecorPlacementState, HotbarSlot } from '@/context/PlaygroundContext';

const _aimDir = new THREE.Vector3();

export type CameraViewMode = 'third-person' | 'first-person' | 'selfie' | 'orbit';

export interface TouchMoveInput {
  x: number; // -1 to 1 (left to right)
  y: number; // -1 to 1 (down to up / backward to forward)
}

export interface PlaygroundControllerProps {
  characterType?: CharacterType;
  appearance?: CharacterAppearance;
  useModularWardrobe?: boolean;
  displayName?: string;
  characterScale?: number; // Tỉ lệ kích thước nhân vật (1.0 - 1.5)
  cameraMode?: CameraViewMode;
  onCameraModeChange?: (mode: CameraViewMode) => void;
  onPointerLockChange?: (locked: boolean) => void;
  inputPaused?: boolean;
  modalPaused?: boolean;
  isDeleteDecorMode?: boolean;
  allowUnlockedClick?: boolean;
  touchInput?: TouchMoveInput;
  isTouchRunning?: boolean;
  isTouchJumping?: boolean;
  isTouchWaving?: boolean;
  isTouchRolling?: boolean;
  isTouchCharging?: boolean;
  onMovementUpdate?: (pos: [number, number, number], rotY: number, flags: number) => void;
  initialPosition?: [number, number, number];
  initialRotationY?: number;
  collisionObstacles?: CollisionObstacle[];
  snowballModeEnabled?: boolean;
  onThrowSnowball?: (
    origin: [number, number, number],
    velocity: [number, number, number],
    power: number,
    radius: number,
  ) => void;
  onSnowballChargeChange?: (charge: number, isCharging: boolean) => void;
  onHitStatusChange?: (status: 'stun' | 'knockback' | 'fall' | null) => void;
  onRollingSnowballUpdate?: (
    ball: { id: string; x: number; y: number; z: number; radius: number } | null,
    finalized?: boolean,
  ) => void;
  playerPosRef?: React.MutableRefObject<[number, number, number]>;
  hitReactionRef?: React.MutableRefObject<((reaction: SnowballHitReaction) => void) | null>;
  isDecorateMode?: boolean;
  heldDecorType?: PlaygroundDecorationType | null;
  forwardPlacementRef?: React.MutableRefObject<ForwardDecorPlacementState | null>;
  onRotateHeldDecor?: () => void;
  onPlaceHeldDecor?: (x: number, y: number, z: number) => void;
  onCancelHeldDecor?: () => void;
  suppressPointerLockRef?: React.MutableRefObject<boolean>;
  activeHotbarSlot?: HotbarSlot;
  onCycleHotbarSlot?: (direction: 1 | -1) => void;
  onWave?: () => void;
  onTakeSelfie?: () => void;
  onOpenSkinPicker?: () => void;
  onTriggerRollSkill?: () => void;
}

const MAX_CHARGE_MS = 1350;

export function PlaygroundController({
  characterType = 'santa',
  appearance,
  useModularWardrobe = false,
  displayName = 'Bạn',
  characterScale = 1.0,
  cameraMode = 'third-person',
  onCameraModeChange,
  onPointerLockChange,
  inputPaused = false,
  modalPaused = false,
  isDeleteDecorMode = false,
  allowUnlockedClick = false,
  touchInput,
  isTouchRunning = false,
  isTouchJumping = false,
  isTouchWaving = false,
  isTouchRolling = false,
  isTouchCharging = false,
  onMovementUpdate,
  initialPosition,
  initialRotationY,
  collisionObstacles,
  snowballModeEnabled = false,
  onThrowSnowball,
  onSnowballChargeChange,
  onHitStatusChange,
  onRollingSnowballUpdate,
  playerPosRef,
  hitReactionRef,
  isDecorateMode = false,
  heldDecorType = null,
  forwardPlacementRef,
  onRotateHeldDecor,
  onPlaceHeldDecor,
  onCancelHeldDecor,
  suppressPointerLockRef,
  activeHotbarSlot = 1,
  onCycleHotbarSlot,
  onWave,
  onTakeSelfie,
  onOpenSkinPicker,
  onTriggerRollSkill,
}: PlaygroundControllerProps) {
  const { camera, gl } = useThree();

  const firstPersonHandRef = useRef<THREE.Group>(null);
  const firstPersonItemRef = useRef<THREE.Group>(null);
  const handSwingRef = useRef<number>(0);
  const chargeButtonRef = useRef<number | null>(null);
  const activeHotbarSlotRef = useRef<HotbarSlot>(activeHotbarSlot);
  activeHotbarSlotRef.current = activeHotbarSlot;
  const onCycleHotbarSlotRef = useRef(onCycleHotbarSlot);
  onCycleHotbarSlotRef.current = onCycleHotbarSlot;
  const onWaveRef = useRef(onWave);
  onWaveRef.current = onWave;
  const onTakeSelfieRef = useRef(onTakeSelfie);
  onTakeSelfieRef.current = onTakeSelfie;
  const onTriggerRollSkillRef = useRef(onTriggerRollSkill);
  onTriggerRollSkillRef.current = onTriggerRollSkill;
  void onOpenSkinPicker;

  // Trạng thái vị trí nhân vật (bắt đầu đứng trước cây trên đồi tuyết)
  const charGroupRef = useRef<THREE.Group>(null);
  const charPos = useRef<[number, number, number]>(initialPosition || [0, 0, 3.4]);
  const charRotY = useRef<number>(initialRotationY ?? Math.PI); // Quay mặt về phía trước (hướng ra ngoài)
  const charVelocityY = useRef<number>(0);
  const isGrounded = useRef<boolean>(true);

  // Cập nhật vị trí khi được server chỉ định vị trí spawn riêng
  useEffect(() => {
    if (initialPosition) {
      charPos.current = [initialPosition[0], initialPosition[1], initialPosition[2]];
      if (playerPosRef) {
        playerPosRef.current = [initialPosition[0], initialPosition[1], initialPosition[2]];
      }
    }
    if (initialRotationY !== undefined) {
      charRotY.current = initialRotationY;
    }
  }, [initialPosition, initialRotationY, playerPosRef]);

  // Trạng thái hoạt ảnh (có ref guard để tránh React re-render 60fps)
  const [isMoving, setIsMoving] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [isJumping, setIsJumping] = useState(false);
  const [isWaving, setIsWaving] = useState(false);
  const [isRollingSnow, setIsRollingSnow] = useState(false);
  const prevAnimRef = useRef({
    moving: false,
    running: false,
    jumping: false,
    waving: false,
    rolling: false,
  });

  // Trạng thái chuỗi animation THROW_SNOWBALL (kéo tay 0.15s -> vung 0.10s -> thả đạn ngang tầm mắt)
  const throwAnimStartRef = useRef<number | null>(null);
  const pendingThrowPowerRef = useRef<number>(0.42);
  const throwProjectileFiredRef = useRef<boolean>(false);
  const [throwAnimElapsed, setThrowAnimElapsed] = useState<number | null>(null);
  const [hideHeldSnowball, setHideHeldSnowball] = useState<boolean>(false);

  const beginThrowSequence = useCallback((power: number) => {
    throwAnimStartRef.current = performance.now();
    pendingThrowPowerRef.current = power;
    throwProjectileFiredRef.current = false;
    setThrowAnimElapsed(0);
    setHideHeldSnowball(false);
  }, []);

  // Trạng thái vận nội tại ném cầu tuyết (Giữ chuột phải)
  const isChargingThrowRef = useRef<boolean>(false);
  const chargeStartTimeRef = useRef<number>(0);
  const chargeRatioRef = useRef<number>(0);
  const lastChargeUiEmitRef = useRef<number>(0);
  const [isChargingSnowball, setIsChargingSnowball] = useState(false);
  const [snowballCharge, setSnowballCharge] = useState(0);
  const prevTouchChargingRef = useRef<boolean>(false);

  // Trạng thái bị Choáng / Đẩy lùi / Ngã khi va chạm cầu tuyết
  const knockbackVelRef = useRef<[number, number]>([0, 0]);
  const statusEffectRef = useRef<{ type: 'stun' | 'knockback' | 'fall' | null; until: number }>({
    type: null,
    until: 0,
  });
  const [hitStatus, setHitStatus] = useState<'stun' | 'knockback' | 'fall' | null>(null);
  const lastReactionAtRef = useRef<number>(0);
  const ballHitCooldownRef = useRef<Map<string, number>>(new Map());

  // Trạng thái lăn cầu tuyết hiện tại
  const rollingBallRef = useRef<{ id: string; x: number; y: number; z: number; radius: number } | null>(null);
  const lastRollEmitRef = useRef<number>(0);

  // Hiệu ứng vung tay / đấm đập block chuẩn Minecraft khi click chuột
  const [punchTrigger, setPunchTrigger] = useState(0);
  const lastPunchTime = useRef<number>(0);
  const isMouseDown = useRef<boolean>(false);

  // Góc xoay camera điều khiển bằng chuột (TPS, FPS, Selfie)
  const cameraYaw = useRef<number>(0);
  const cameraPitch = useRef<number>(0.1);
  const cameraDistance = useRef<number>(3.2);
  const selfieDistance = useRef<number>(2.5);
  const lastPointer = useRef<{ x: number; y: number } | null>(null);

  // Bắt phím bàn phím
  const keys = useRef<{ [key: string]: boolean }>({});

  // Hàm áp dụng hiệu ứng Choáng / Đẩy lùi / Ngã lên nhân vật
  const applyHitReaction = useCallback(
    (reaction: SnowballHitReaction) => {
      const now = performance.now();
      if (now - lastReactionAtRef.current < 450) return;
      lastReactionAtRef.current = now;

      let dx = reaction.dirX;
      let dz = reaction.dirZ;
      const len = Math.hypot(dx, dz);
      if (len > 0.001) {
        dx /= len;
        dz /= len;
      } else {
        dx = Math.sin(charRotY.current + Math.PI);
        dz = Math.cos(charRotY.current + Math.PI);
      }

      if (reaction.type === 'fall') {
        // Cầu tuyết lăn TO hoặc cầu ném vận nội lực MẠNH -> Ngã văng ra đất
        knockbackVelRef.current = [dx * 10.5, dz * 10.5];
        charVelocityY.current = 3.5;
        isGrounded.current = false;
        setIsJumping(true);
        statusEffectRef.current = { type: 'fall', until: now + 2100 };
        setHitStatus('fall');
        onHitStatusChange?.('fall');

        // Hủy vận lực nếu đang giữ chuột phải
        if (isChargingThrowRef.current) {
          isChargingThrowRef.current = false;
          chargeStartTimeRef.current = 0;
          chargeRatioRef.current = 0;
          setIsChargingSnowball(false);
          setSnowballCharge(0);
          onSnowballChargeChange?.(0, false);
        }

        toast('💥 Cầu tuyết khổng lồ hất ngã bạn!', { duration: 2000 });
      } else if (reaction.type === 'knockback') {
        // Cầu tuyết VỪA -> Đẩy lùi mạnh + choáng nhẹ
        knockbackVelRef.current = [dx * 7.2, dz * 7.2];
        charVelocityY.current = 2.3;
        isGrounded.current = false;
        setIsJumping(true);
        statusEffectRef.current = { type: 'knockback', until: now + 1350 };
        setHitStatus('knockback');
        onHitStatusChange?.('knockback');
        toast('💨 Cầu tuyết đẩy lùi bạn!', { duration: 1600 });
      } else {
        // Cầu tuyết NHỎ -> Choáng tại chỗ + đẩy nhẹ
        knockbackVelRef.current = [dx * 3.2, dz * 3.2];
        statusEffectRef.current = { type: 'stun', until: now + 1050 };
        setHitStatus('stun');
        onHitStatusChange?.('stun');
        toast('💫 Bạn bị choáng bởi cầu tuyết!', { duration: 1400 });
      }
    },
    [onHitStatusChange, onSnowballChargeChange],
  );

  useEffect(() => {
    if (hitReactionRef) {
      hitReactionRef.current = applyHitReaction;
    }
    return () => {
      if (hitReactionRef) {
        hitReactionRef.current = null;
      }
    };
  }, [hitReactionRef, applyHitReaction]);

  // Hàm thực hiện ném cầu tuyết theo mức nội lực đã vận
  const releaseChargedSnowball = useCallback(
    (power: number) => {
      if (!snowballModeEnabled || !onThrowSnowball) return;
      const clampedPower = Math.max(0.12, Math.min(1.0, power));
      camera.getWorldDirection(_aimDir);

      // Ở góc nhìn Selfie, camera nhìn ngược vào mặt nhân vật nên đảo chiều ném ra phía trước nhân vật
      const dirSign = cameraMode === 'selfie' ? -1 : 1;
      const aimX = _aimDir.x * dirSign;
      const aimY = cameraMode === 'selfie' ? 0.15 : _aimDir.y;
      const aimZ = _aimDir.z * dirSign;

      const radius = 0.085 + clampedPower * 0.075;
      const origin: [number, number, number] = [
        charPos.current[0] + aimX * (0.48 + radius),
        charPos.current[1] + 0.84 * characterScale,
        charPos.current[2] + aimZ * (0.48 + radius),
      ];

      const speed = 8.5 + clampedPower * 14.5;
      const upwardBoost = 1.35 + clampedPower * 2.1;
      const velocity: [number, number, number] = [
        aimX * speed,
        aimY * speed + upwardBoost,
        aimZ * speed,
      ];

      onThrowSnowball(origin, velocity, clampedPower, radius);
      lastPunchTime.current = performance.now();
      setPunchTrigger((prev) => prev + 1);
      sound.playSnowballThrow();
    },
    [snowballModeEnabled, onThrowSnowball, camera, cameraMode, characterScale],
  );

  // Reset trạng thái vận lực khi tắt Chế độ Tuyết
  useEffect(() => {
    if (!snowballModeEnabled && isChargingThrowRef.current) {
      isChargingThrowRef.current = false;
      chargeStartTimeRef.current = 0;
      chargeRatioRef.current = 0;
      setIsChargingSnowball(false);
      setSnowballCharge(0);
      onSnowballChargeChange?.(0, false);
    }
  }, [snowballModeEnabled, onSnowballChargeChange]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('input, textarea, select, [contenteditable="true"]')) return;
      if (inputPaused) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const key = e.key.toLowerCase();
      keys.current[key] = true;

      // Phím tắt đổi góc nhìn (chỉ phím V, tránh đụng phím F5 reload trình duyệt):
      // Thứ tự chuẩn Minecraft: Thứ 3 sau lưng -> Thứ 3 phía trước (Selfie) -> Thứ 1 (FPS)
      if (key === 'v' && onCameraModeChange && !e.repeat) {
        e.preventDefault();
        const modes: CameraViewMode[] = ['third-person', 'selfie', 'first-person'];
        const currentIdx = Math.max(0, modes.indexOf(cameraMode));
        const nextIdx = (currentIdx + 1) % modes.length;
        onCameraModeChange(modes[nextIdx]);
      }

      // Phím tắt xoay đồ đang cầm (R) hoặc đặt đồ (Enter)
      if (heldDecorType && !e.repeat) {
        if (key === 'r' && onRotateHeldDecor) {
          e.preventDefault();
          onRotateHeldDecor();
          return;
        }
        if (key === 'enter' && forwardPlacementRef?.current && onPlaceHeldDecor) {
          e.preventDefault();
          const pt = forwardPlacementRef.current;
          onPlaceHeldDecor(pt.x, pt.y, pt.z);
          return;
        }
      }

      // Phím ESC: Thoát khóa con trỏ chuột và dừng xoay góc nhìn theo chuột
      if (key === 'escape') {
        if (typeof document !== 'undefined' && document.pointerLockElement) {
          try {
            document.exitPointerLock?.();
          } catch (err) { }
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      keys.current[key] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [
    inputPaused,
    cameraMode,
    onCameraModeChange,
    heldDecorType,
    onRotateHeldDecor,
    forwardPlacementRef,
    onPlaceHeldDecor,
  ]);

  // Lắng nghe thay đổi trạng thái Pointer Lock (khóa con trỏ chuột ở giữa màn hình)
  useEffect(() => {
    const dom = gl.domElement;
    const handleLockChange = () => {
      const isLocked = document.pointerLockElement === dom;
      if (!isLocked) {
        lastPointer.current = null;
        isMouseDown.current = false;
      }
      onPointerLockChange?.(isLocked);
    };

    document.addEventListener('pointerlockchange', handleLockChange);
    return () => {
      document.removeEventListener('pointerlockchange', handleLockChange);
    };
  }, [gl, onPointerLockChange]);

  // Xử lý chuột xoay góc nhìn & Chuột phải giữ vận nội tại ném cầu tuyết
  useEffect(() => {
    const dom = gl.domElement;
    let pointerDownPos: { x: number; y: number } | null = null;
    let placedOnDown = false;
    let suppressCanvasClick = false;

    const onContextMenu = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('input, textarea')) return;
      e.preventDefault();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (cameraMode === 'orbit' || inputPaused) return;

      const isLocked = document.pointerLockElement === dom;
      if (!isLocked) {
        if (!isMouseDown.current || !lastPointer.current) {
          return;
        }
        const dx = e.clientX - lastPointer.current.x;
        const dy = e.clientY - lastPointer.current.y;
        lastPointer.current = { x: e.clientX, y: e.clientY };

        const dragSens = 0.0045;
        cameraYaw.current -= dx * dragSens;
        if (cameraMode === 'first-person') {
          cameraPitch.current = Math.max(-1.35, Math.min(1.42, cameraPitch.current - dy * dragSens));
        } else if (cameraMode === 'selfie') {
          cameraPitch.current = Math.max(-0.85, Math.min(0.95, cameraPitch.current + dy * dragSens));
        } else {
          cameraPitch.current = Math.max(-0.85, Math.min(1.25, cameraPitch.current + dy * dragSens));
        }
        return;
      }

      const target = e.target as HTMLElement | null;
      if (target && target.closest('button, a, input, textarea, select, [role="dialog"], [data-hud="true"]')) {
        lastPointer.current = null;
        return;
      }

      const dx = e.movementX || (e as any).mozMovementX || (e as any).webkitMovementX || 0;
      const dy = e.movementY || (e as any).mozMovementY || (e as any).webkitMovementY || 0;

      if (Math.abs(dx) > 120 || Math.abs(dy) > 120) return;

      const sens = 0.003;
      cameraYaw.current -= dx * sens;

      if (cameraMode === 'first-person') {
        cameraPitch.current = Math.max(-1.35, Math.min(1.42, cameraPitch.current - dy * sens));
      } else if (cameraMode === 'selfie') {
        cameraPitch.current = Math.max(-0.85, Math.min(0.95, cameraPitch.current + dy * sens));
      } else {
        cameraPitch.current = Math.max(-0.85, Math.min(1.25, cameraPitch.current + dy * sens));
      }
    };

    const onPointerLeave = () => {
      lastPointer.current = null;
      isMouseDown.current = false;
    };

    const onWheel = (e: WheelEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('[role="dialog"], input, textarea')) return;
      if (modalPaused) return;
      if (Math.abs(e.deltaY) < 1) return;

      // Con lăn chuột chuyển đổi nhanh 6 ô Hotbar (hoạt động cả khi đang khóa con trỏ)
      onCycleHotbarSlotRef.current?.(e.deltaY > 0 ? 1 : -1);
    };

    const startSnowballCharge = (button: number) => {
      if (!snowballModeEnabled || statusEffectRef.current.type === 'fall') return;
      if (!isChargingThrowRef.current) {
        chargeButtonRef.current = button;
        isChargingThrowRef.current = true;
        chargeStartTimeRef.current = performance.now();
        chargeRatioRef.current = 0.08;
        setIsChargingSnowball(true);
        setSnowballCharge(0.08);
        onSnowballChargeChange?.(0.08, true);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (modalPaused) return;

      const target = e.target as HTMLElement | null;
      if (
        target !== dom ||
        target?.closest('button, a, input, textarea, select, [role="dialog"], [data-hud="true"], [data-sonner-toaster]')
      ) {
        return;
      }

      // Chuột trái (button 0)
      if (e.button === 0) {
        isMouseDown.current = true;
        lastPointer.current = { x: e.clientX, y: e.clientY };
        pointerDownPos = { x: e.clientX, y: e.clientY };
        placedOnDown = false;
        suppressCanvasClick = false;

        // Cho phép kéo chuột xoay camera hoặc click thẳng chọn vị trí trên cây khi chưa khóa chuột
        if (!isDeleteDecorMode && !allowUnlockedClick && document.pointerLockElement !== dom) {
          return;
        }

        if (inputPaused) return;

        if (
          heldDecorType &&
          document.pointerLockElement === dom &&
          forwardPlacementRef?.current &&
          onPlaceHeldDecor
        ) {
          handSwingRef.current = 1;
          lastPunchTime.current = performance.now();
          setPunchTrigger((prev) => prev + 1);
          sound.playMinecraftSwing();
          const pt = forwardPlacementRef.current;
          placedOnDown = true;
          onPlaceHeldDecor(pt.x, pt.y, pt.z);
          return;
        }

        const slot = activeHotbarSlotRef.current;
        if (slot === 2) {
          // Ô [2]: Ném cầu tuyết bằng chuột trái về phía tâm ngắm
          startSnowballCharge(0);
          return;
        }
        if (slot === 3) {
          handSwingRef.current = 1;
          onTriggerRollSkillRef.current?.();
          return;
        }
        if (slot === 4) {
          onWaveRef.current?.();
          return;
        }
        if (slot === 5) {
          onTakeSelfieRef.current?.();
          return;
        }

        // Ô [1] (Gậy kẹo / Tương tác): vung gậy kẹo
        handSwingRef.current = 1;
        lastPunchTime.current = performance.now();
        setPunchTrigger((prev) => prev + 1);
        sound.playMinecraftSwing();
      }

      // Chuột phải (button 2): Cất đồ nếu đang cầm; ngược lại giữ để tụ lực ném cầu tuyết
      if (e.button === 2) {
        e.preventDefault();
        if (inputPaused) return;
        if (heldDecorType) {
          onCancelHeldDecor?.();
          return;
        }
        startSnowballCharge(2);
      }
    };

    const finishSnowballThrow = (minPower: number) => {
      const elapsed = performance.now() - chargeStartTimeRef.current;
      const finalPower = Math.max(minPower, Math.min(1.0, elapsed / MAX_CHARGE_MS));
      isChargingThrowRef.current = false;
      chargeButtonRef.current = null;
      chargeStartTimeRef.current = 0;
      chargeRatioRef.current = 0;
      setIsChargingSnowball(false);
      setSnowballCharge(0);
      onSnowballChargeChange?.(0, false);

      if (!inputPaused && statusEffectRef.current.type !== 'fall') {
        handSwingRef.current = 1;
        beginThrowSequence(finalPower);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.button === 0) {
        const wasLocked = document.pointerLockElement === dom;
        const dragDist = pointerDownPos
          ? Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y)
          : 999;
        if (!wasLocked && dragDist > 6) {
          suppressCanvasClick = true;
        }
        isMouseDown.current = false;
        lastPointer.current = null;
        pointerDownPos = null;

        if (isChargingThrowRef.current && chargeButtonRef.current === 0) {
          // Cho lực tối thiểu 0.42 khi bấm nhanh chuột trái ở Ô [2]
          finishSnowballThrow(0.42);
          return;
        }

        // Hỗ trợ chạm/click nhẹ trên thiết bị cảm ứng để đặt đồ đang cầm
        const upTarget = e.target as HTMLElement | null;
        const onHud = Boolean(
          upTarget && upTarget.closest('button, a, input, textarea, select, [role="dialog"], [data-hud="true"]'),
        );
        if (
          heldDecorType &&
          !placedOnDown &&
          !wasLocked &&
          allowUnlockedClick &&
          !onHud &&
          dragDist <= 6 &&
          forwardPlacementRef?.current &&
          onPlaceHeldDecor
        ) {
          const pt = forwardPlacementRef.current;
          onPlaceHeldDecor(pt.x, pt.y, pt.z);
          placedOnDown = false;
          return;
        }
        placedOnDown = false;
      }
      if (e.button === 2 && isChargingThrowRef.current) {
        finishSnowballThrow(0.12);
      }
    };

    const onCanvasClick = (e: MouseEvent) => {
      if (e.button !== 0 || modalPaused || inputPaused || e.target !== dom) {
        suppressCanvasClick = false;
        return;
      }
      const suppressedByTree = Boolean(suppressPointerLockRef?.current);
      if (suppressPointerLockRef) suppressPointerLockRef.current = false;

      if (suppressCanvasClick || suppressedByTree) {
        suppressCanvasClick = false;
        return;
      }
      suppressCanvasClick = false;

      // Chỉ khóa chuột khi người chơi click vào vùng trống ngoài cây thông (không kéo chuột)
      if (!isDeleteDecorMode && !allowUnlockedClick && cameraMode !== 'orbit' && document.pointerLockElement !== dom) {
        try {
          Promise.resolve(dom.requestPointerLock?.()).catch(() => {});
        } catch {}
      }
    };

    window.addEventListener('contextmenu', onContextMenu);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('click', onCanvasClick);
    dom.addEventListener('wheel', onWheel, { passive: true });

    return () => {
      window.removeEventListener('contextmenu', onContextMenu);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('click', onCanvasClick);
      dom.removeEventListener('wheel', onWheel);
    };
  }, [
    gl,
    cameraMode,
    inputPaused,
    modalPaused,
    isDecorateMode,
    isDeleteDecorMode,
    allowUnlockedClick,
    heldDecorType,
    forwardPlacementRef,
    onPlaceHeldDecor,
    onCancelHeldDecor,
    suppressPointerLockRef,
    snowballModeEnabled,
    onSnowballChargeChange,
    beginThrowSequence,
  ]);

  // Vòng lặp vật lý & điều khiển camera
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const nowPerf = performance.now();
    const nowMs = Date.now();

    // 0. Kiểm tra hết hạn trạng thái Choáng / Đẩy lùi / Ngã
    if (statusEffectRef.current.type && nowPerf >= statusEffectRef.current.until) {
      statusEffectRef.current = { type: null, until: 0 };
      setHitStatus(null);
      onHitStatusChange?.(null);
    }
    const activeHitType = statusEffectRef.current.type;
    const isKnockedDown = activeHitType === 'fall';
    const isStunned = activeHitType === 'stun' || activeHitType === 'knockback';

    // 0B. Xử lý nút giữ vận lực trên mobile / HUD (isTouchCharging)
    if (snowballModeEnabled && !isKnockedDown) {
      if (isTouchCharging && !prevTouchChargingRef.current && !isChargingThrowRef.current) {
        isChargingThrowRef.current = true;
        chargeStartTimeRef.current = nowPerf;
        chargeRatioRef.current = 0.05;
        setIsChargingSnowball(true);
        setSnowballCharge(0.05);
        onSnowballChargeChange?.(0.05, true);
      } else if (!isTouchCharging && prevTouchChargingRef.current && isChargingThrowRef.current) {
        const elapsed = nowPerf - chargeStartTimeRef.current;
        const finalPower = Math.max(0.12, Math.min(1.0, elapsed / MAX_CHARGE_MS));
        isChargingThrowRef.current = false;
        chargeStartTimeRef.current = 0;
        chargeRatioRef.current = 0;
        setIsChargingSnowball(false);
        setSnowballCharge(0);
        onSnowballChargeChange?.(0, false);
        beginThrowSequence(finalPower);
      }
    }
    prevTouchChargingRef.current = isTouchCharging;

    // 0B-2. Đồng bộ chuỗi THROW_SNOWBALL: 0->0.15s kéo tay lấy đà, 0.15->0.25s vung tới -> ngang tầm mắt (0.20s) phóng cầu tuyết
    if (throwAnimStartRef.current !== null) {
      const elapsedSec = (nowPerf - throwAnimStartRef.current) / 1000;
      if (elapsedSec >= 0.2 && !throwProjectileFiredRef.current) {
        throwProjectileFiredRef.current = true;
        setHideHeldSnowball(true);
        releaseChargedSnowball(pendingThrowPowerRef.current);
      }
      if (elapsedSec >= 0.37) {
        throwAnimStartRef.current = null;
        setThrowAnimElapsed(null);
        setHideHeldSnowball(false);
      } else {
        setThrowAnimElapsed(elapsedSec);
      }
    }

    // 0C. Cập nhật thanh vận nội tại tăng lực ném (0 -> 100%)
    const chargingNow = isChargingThrowRef.current && snowballModeEnabled && !inputPaused && !isKnockedDown;
    if (chargingNow) {
      const ratio = Math.min(1.0, (nowPerf - chargeStartTimeRef.current) / MAX_CHARGE_MS);
      chargeRatioRef.current = ratio;
      if (nowPerf - lastChargeUiEmitRef.current > 40) {
        lastChargeUiEmitRef.current = nowPerf;
        setSnowballCharge(ratio);
        onSnowballChargeChange?.(ratio, true);
      }
    }

    const running = !inputPaused && !chargingNow && !isStunned && !isKnockedDown && (keys.current['shift'] || isTouchRunning);
    const waving = !inputPaused && !isKnockedDown && !heldDecorType && (keys.current['f'] || isTouchWaving);
    const jumping = !inputPaused && !isKnockedDown && (keys.current[' '] || isTouchJumping);
    const rollingNow =
      Boolean(rollingBallRef.current) ||
      (!inputPaused && !chargingNow && !heldDecorType && !isKnockedDown && (keys.current['r'] || isTouchRolling));

    if (prevAnimRef.current.waving !== waving) {
      prevAnimRef.current.waving = waving;
      setIsWaving(waving);
    }
    if (prevAnimRef.current.rolling !== rollingNow) {
      prevAnimRef.current.rolling = rollingNow;
      setIsRollingSnow(rollingNow);
    }

    if (isMouseDown.current && !inputPaused && !isKnockedDown) {
      if (nowPerf - lastPunchTime.current >= 260) {
        lastPunchTime.current = nowPerf;
        setPunchTrigger((prev) => prev + 1);
        sound.playMinecraftSwing();
      }
    }

    // Hệ số tốc độ di chuyển:
    // - Khi đang giữ chuột phải vận nội lực: giảm tốc độ xuống 42%
    // - Khi đang bị choáng / đẩy lùi: giảm tốc độ xuống 35%
    // - Khi đang bị ngã: không thể tự bước đi (0%)
    const speedMultiplier = isKnockedDown
      ? 0
      : isStunned
        ? 0.35
        : chargingNow
          ? 0.42
          : 1.0;

    // 1. Thu thập input di chuyển theo từng góc nhìn
    let isMovingNow = false;
    let collidedSnowball: CollisionObstacle | undefined;

    if (cameraMode === 'selfie') {
      let fwd = 0;
      let strafeRight = 0;

      if (!inputPaused && !isKnockedDown) {
        if (keys.current['w'] || keys.current['arrowup']) fwd += 1;
        if (keys.current['s'] || keys.current['arrowdown']) fwd -= 1;
        if (keys.current['a'] || keys.current['arrowleft']) strafeRight += 1;
        if (keys.current['d'] || keys.current['arrowright']) strafeRight -= 1;

        if (touchInput && (Math.abs(touchInput.x) > 0.08 || Math.abs(touchInput.y) > 0.08)) {
          fwd += touchInput.y;
          strafeRight += touchInput.x;
        }
      }

      const inputLen = Math.sqrt(fwd * fwd + strafeRight * strafeRight);
      const moving = inputLen > 0.08 && speedMultiplier > 0;
      isMovingNow = moving;
      if (prevAnimRef.current.moving !== moving) {
        prevAnimRef.current.moving = moving;
        setIsMoving(moving);
      }
      const runNow = moving && running;
      if (prevAnimRef.current.running !== runNow) {
        prevAnimRef.current.running = runNow;
        setIsRunning(runNow);
      }

      if (moving) {
        const normF = fwd / Math.max(1, inputLen);
        const normR = strafeRight / Math.max(1, inputLen);
        const speed = (running ? 5.2 : 2.8) * speedMultiplier;

        const towardsScreenX = Math.sin(cameraYaw.current);
        const towardsScreenZ = Math.cos(cameraYaw.current);
        const screenRightX = Math.cos(cameraYaw.current);
        const screenRightZ = -Math.sin(cameraYaw.current);

        const vx = (towardsScreenX * normF + screenRightX * normR) * speed;
        const vz = (towardsScreenZ * normF + screenRightZ * normR) * speed;

        const nextX = charPos.current[0] + vx * dt;
        const nextZ = charPos.current[2] + vz * dt;

        const resolved = resolvePlaygroundCollisions(nextX, nextZ, 0.28, collisionObstacles);
        charPos.current[0] = resolved.x;
        charPos.current[2] = resolved.z;
        if (resolved.hitSnowball) collidedSnowball = resolved.hitSnowball;
      }

      charRotY.current = cameraYaw.current;
    } else {
      let moveX = 0;
      let moveZ = 0;

      if (!inputPaused && !isKnockedDown) {
        if (keys.current['w'] || keys.current['arrowup']) moveZ += 1;
        if (keys.current['s'] || keys.current['arrowdown']) moveZ -= 1;
        if (keys.current['a'] || keys.current['arrowleft']) moveX -= 1;
        if (keys.current['d'] || keys.current['arrowright']) moveX += 1;

        if (touchInput && (Math.abs(touchInput.x) > 0.08 || Math.abs(touchInput.y) > 0.08)) {
          moveX += touchInput.x;
          moveZ += touchInput.y;
        }
      }

      const inputLen = Math.sqrt(moveX * moveX + moveZ * moveZ);
      const moving = inputLen > 0.08 && speedMultiplier > 0;
      isMovingNow = moving;
      if (prevAnimRef.current.moving !== moving) {
        prevAnimRef.current.moving = moving;
        setIsMoving(moving);
      }
      const runNow = moving && running;
      if (prevAnimRef.current.running !== runNow) {
        prevAnimRef.current.running = runNow;
        setIsRunning(runNow);
      }

      if (moving) {
        const normX = moveX / Math.max(1, inputLen);
        const normZ = moveZ / Math.max(1, inputLen);
        const speed = (running ? 5.2 : 2.8) * speedMultiplier;

        const forwardX = -Math.sin(cameraYaw.current);
        const forwardZ = -Math.cos(cameraYaw.current);
        const rightX = Math.cos(cameraYaw.current);
        const rightZ = -Math.sin(cameraYaw.current);

        const vx = (forwardX * normZ + rightX * normX) * speed;
        const vz = (forwardZ * normZ + rightZ * normX) * speed;

        const prevX = charPos.current[0];
        const prevZ = charPos.current[2];
        const nextX = prevX + vx * dt;
        const nextZ = prevZ + vz * dt;

        const isRollingInput =
          !inputPaused && !chargingNow && !heldDecorType && (keys.current['r'] || isTouchRolling) && moveZ > 0.1;

        // Lọc bỏ quả cầu mà chính người chơi đang lăn khỏi danh sách vật cản tức thời
        const activeRollId = rollingBallRef.current?.id;
        const filteredObstacles =
          activeRollId && collisionObstacles
            ? collisionObstacles.filter((o) => o.id !== activeRollId)
            : collisionObstacles;

        const resolved = resolvePlaygroundCollisions(nextX, nextZ, 0.28, filteredObstacles);
        charPos.current[0] = resolved.x;
        charPos.current[2] = resolved.z;
        if (resolved.hitSnowball) collidedSnowball = resolved.hitSnowball;

        if (cameraMode !== 'first-person') {
          const targetAngle = Math.atan2(vx, vz);
          let diff = targetAngle - charRotY.current;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          charRotY.current += diff * Math.min(1, dt * 14);
        }

        // Xử lý LĂN CẦU TUYẾT khi giữ nút R (hoặc nút Roll trên mobile) và đi tới (W)
        if (snowballModeEnabled && isRollingInput && onRollingSnowballUpdate) {
          const movedDist = Math.hypot(resolved.x - prevX, resolved.z - prevZ);
          if (!rollingBallRef.current) {
            rollingBallRef.current = {
              id: `roll_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
              x: resolved.x,
              y: charPos.current[1],
              z: resolved.z,
              radius: 0.18,
            };
          }
          const ball = rollingBallRef.current;
          ball.radius = Math.min(0.85, ball.radius + movedDist * 0.11);
          const aheadDist = 0.56 + ball.radius * 0.95;
          ball.x = resolved.x + Math.sin(charRotY.current) * aheadDist;
          ball.z = resolved.z + Math.cos(charRotY.current) * aheadDist;
          ball.y = getSnowGroundElevation(ball.x, ball.z);

          if (nowPerf - lastRollEmitRef.current > 80) {
            lastRollEmitRef.current = nowPerf;
            onRollingSnowballUpdate({ ...ball }, false);
          }
        }
      }
    }

    // Nếu người chơi thả nút R (hoặc tắt Chế độ Tuyết), chốt quả cầu tuyết vừa lăn xuống sân thành vật thể rắn
    const stillHoldingRoll = !inputPaused && !isKnockedDown && (keys.current['r'] || isTouchRolling);
    if (rollingBallRef.current && (!snowballModeEnabled || !stillHoldingRoll)) {
      const finishedBall = { ...rollingBallRef.current };
      rollingBallRef.current = null;
      if (snowballModeEnabled && onRollingSnowballUpdate) {
        // Gia hạn 0.95s cho chính người vừa lăn để không tự vấp ngay khoảnh khắc buông phím R
        ballHitCooldownRef.current.set(finishedBall.id, nowMs - 1650);
        onRollingSnowballUpdate(finishedBall, true);
      } else if (onRollingSnowballUpdate) {
        onRollingSnowballUpdate(null, false);
      }
    }

    // 1B. Xử lý va chạm vật lý với quả cầu tuyết đã lăn (kể cả khi cầu tuyết của người khác lăn trúng mình)
    if (!collidedSnowball && collisionObstacles && collisionObstacles.length > 0) {
      const checkIdle = resolvePlaygroundCollisions(
        charPos.current[0],
        charPos.current[2],
        0.28,
        collisionObstacles,
      );
      charPos.current[0] = checkIdle.x;
      charPos.current[2] = checkIdle.z;
      if (checkIdle.hitSnowball) {
        collidedSnowball = checkIdle.hitSnowball;
      }
    }

    if (collidedSnowball && snowballModeEnabled) {
      const ballId = collidedSnowball.id || 'snowball';
      const lastHit = ballHitCooldownRef.current.get(ballId) || 0;
      const pastGrace = !collidedSnowball.graceUntil || nowMs >= collidedSnowball.graceUntil;

      if (pastGrace && nowMs - lastHit > 2600) {
        ballHitCooldownRef.current.set(ballId, nowMs);
        const bRadius = collidedSnowball.snowballRadius ?? collidedSnowball.radius;
        const dirX = charPos.current[0] - collidedSnowball.x;
        const dirZ = charPos.current[2] - collidedSnowball.z;
        const reactionType: 'stun' | 'knockback' | 'fall' =
          bRadius >= 0.58 ? 'fall' : bRadius >= 0.34 ? 'knockback' : 'stun';

        applyHitReaction({
          type: reactionType,
          dirX,
          dirZ,
          power: Math.min(1, bRadius / 0.75),
          source: 'rolled',
        });
      }
    }

    // 1C. Áp dụng vận tốc đẩy lùi (Knockback impulse) mượt mà trên mặt tuyết
    if (Math.hypot(knockbackVelRef.current[0], knockbackVelRef.current[1]) > 0.05) {
      const kbNextX = charPos.current[0] + knockbackVelRef.current[0] * dt;
      const kbNextZ = charPos.current[2] + knockbackVelRef.current[1] * dt;
      const kbResolved = resolvePlaygroundCollisions(kbNextX, kbNextZ, 0.28, collisionObstacles);
      charPos.current[0] = kbResolved.x;
      charPos.current[2] = kbResolved.z;

      const damping = Math.exp(-5.8 * dt);
      knockbackVelRef.current[0] *= damping;
      knockbackVelRef.current[1] *= damping;
    } else {
      knockbackVelRef.current[0] = 0;
      knockbackVelRef.current[1] = 0;
    }

    // 2. Xử lý nhảy bật & cao độ mặt tuyết
    const groundY = getSnowGroundElevation(charPos.current[0], charPos.current[2]);

    if (jumping && isGrounded.current) {
      charVelocityY.current = 4.2;
      isGrounded.current = false;
      setIsJumping(true);
    }

    if (!isGrounded.current) {
      charVelocityY.current -= 12.5 * dt; // Trọng lực
      charPos.current[1] += charVelocityY.current * dt;

      if (charPos.current[1] <= groundY) {
        charPos.current[1] = groundY;
        charVelocityY.current = 0;
        isGrounded.current = true;
        setIsJumping(false);
      }
    } else {
      charPos.current[1] = THREE.MathUtils.lerp(charPos.current[1], groundY, 0.4);
    }

    if (playerPosRef) {
      playerPosRef.current[0] = charPos.current[0];
      playerPosRef.current[1] = charPos.current[1];
      playerPosRef.current[2] = charPos.current[2];
    }

    // 3. CẬP NHẬT CAMERA THEO TỪNG GÓC NHÌN & SPRINT +8° FOV
    const [cx, cy, cz] = charPos.current;
    const isSprinting = running && isMovingNow;

    if (camera instanceof THREE.PerspectiveCamera) {
      const targetFov = isSprinting ? 58 : 50;
      const nextFov = THREE.MathUtils.lerp(camera.fov, targetFov, Math.min(1, dt * 10));
      if (Math.abs(camera.fov - nextFov) > 0.01) {
        camera.fov = nextFov;
        camera.updateProjectionMatrix();
      }
    }

    const bobFreq = running ? 14 : 9;
    const bobPhase = state.clock.elapsedTime * bobFreq;
    const bobAmp = isMovingNow && isGrounded.current ? (running ? 0.032 : 0.02) : 0;

    if (cameraMode === 'third-person') {
      const dist = cameraDistance.current;
      const camYOffset = 0.95 * characterScale;
      const camX = cx + Math.sin(cameraYaw.current) * dist * Math.cos(cameraPitch.current);
      const camZ = cz + Math.cos(cameraYaw.current) * dist * Math.cos(cameraPitch.current);

      const groundAtCam = getSnowGroundElevation(camX, camZ);
      const minCamY = Math.max(groundAtCam + 0.35, cy + 0.25);
      const camY = Math.max(minCamY, cy + camYOffset + Math.sin(cameraPitch.current) * dist);

      const lookAtY = cy + 0.65 * characterScale - Math.sin(cameraPitch.current) * (dist * 0.28 + 0.6);

      camera.position.set(camX, camY, camZ);
      camera.lookAt(cx, lookAtY, cz);
    } else if (cameraMode === 'first-person') {
      const eyeHeight = (isKnockedDown ? 0.28 : 0.78) * characterScale + Math.sin(bobPhase * 2) * bobAmp;
      camera.position.set(cx, cy + eyeHeight, cz);

      const lookDist = 5.0;
      const lookX = cx - Math.sin(cameraYaw.current) * Math.cos(cameraPitch.current) * lookDist;
      const lookY = cy + eyeHeight + Math.sin(cameraPitch.current) * lookDist;
      const lookZ = cz - Math.cos(cameraYaw.current) * Math.cos(cameraPitch.current) * lookDist;

      camera.lookAt(lookX, lookY, lookZ);
      charRotY.current = cameraYaw.current + Math.PI;
    } else if (cameraMode === 'selfie') {
      const selfieDist = selfieDistance.current;
      const camX = cx + Math.sin(cameraYaw.current) * selfieDist * Math.cos(cameraPitch.current);
      const camZ = cz + Math.cos(cameraYaw.current) * selfieDist * Math.cos(cameraPitch.current);

      const groundAtCam = getSnowGroundElevation(camX, camZ);
      const minCamY = Math.max(groundAtCam + 0.3, cy + 0.25);
      const camY = Math.max(
        minCamY,
        cy + 0.75 * characterScale + Math.sin(cameraPitch.current) * (selfieDist * 0.65 + 0.3),
      );

      const selfieLookY = cy + 0.65 * characterScale - Math.sin(cameraPitch.current) * (selfieDist * 0.32 + 0.6);

      camera.position.set(camX, camY, camZ);
      camera.lookAt(cx, selfieLookY, cz);
    }

    // 3B. Cập nhật tay cầm vật phẩm Góc nhìn thứ 1 (First-Person Viewmodel + View Bobbing)
    if (handSwingRef.current > 0) {
      handSwingRef.current = Math.max(0, handSwingRef.current - dt * 4.8);
    }
    if (cameraMode === 'first-person' && firstPersonHandRef.current && firstPersonItemRef.current) {
      firstPersonHandRef.current.position.copy(camera.position);
      firstPersonHandRef.current.quaternion.copy(camera.quaternion);

      const swingArc = Math.sin(handSwingRef.current * Math.PI);
      const bobX = Math.cos(bobPhase) * bobAmp * 1.4;
      const bobY = Math.abs(Math.sin(bobPhase)) * bobAmp * 1.6;
      const chargePull = chargingNow ? chargeRatioRef.current * 0.08 : 0;

      firstPersonItemRef.current.position.set(
        0.31 + bobX - swingArc * 0.08,
        -0.24 + bobY + swingArc * 0.05,
        -0.46 - swingArc * 0.14 + chargePull,
      );
      firstPersonItemRef.current.rotation.set(
        -swingArc * 0.85,
        -swingArc * 0.4,
        swingArc * 0.22,
      );
    }

    // 4. Đồng bộ vị trí & góc xoay nhân vật trực tiếp vào Three.js Mesh
    if (charGroupRef.current) {
      charGroupRef.current.position.set(charPos.current[0], charPos.current[1], charPos.current[2]);
      charGroupRef.current.rotation.y = charRotY.current;
    }

    // 4B. Cập nhật vị trí Ghost Preview phía trước mặt nhân vật khi đang ôm đồ trang trí
    if (forwardPlacementRef) {
      if (heldDecorType) {
        const aheadDist = 0.95 * characterScale;
        const px = charPos.current[0] + Math.sin(charRotY.current) * aheadDist;
        const pz = charPos.current[2] + Math.cos(charRotY.current) * aheadDist;
        const py = getSnowGroundElevation(px, pz);
        const decorCfg = getPlaygroundDecorationConfig(heldDecorType);
        forwardPlacementRef.current = {
          x: px,
          y: py,
          z: pz,
          valid: isValidDecorPlacement(
            px,
            pz,
            decorCfg.footprintRadius,
            collisionObstacles,
            Boolean(decorCfg.isWalkable),
          ),
        };
      } else {
        forwardPlacementRef.current = null;
      }
    }

    // 5. Đồng bộ vị trí & trạng thái (bao gồm choáng / ngã / vận lực / món đồ đang ôm) lên server qua WebSocket
    if (onMovementUpdate) {
      const flags =
        (isMovingNow ? 1 : 0) |
        (running && isMovingNow ? 2 : 0) |
        (!isGrounded.current ? 4 : 0) |
        (waving ? 8 : 0) |
        (isMouseDown.current ? 16 : 0) |
        (isStunned ? 32 : 0) |
        (isKnockedDown ? 64 : 0) |
        (chargingNow ? 128 : 0) |
        encodeHeldDecorFlags(heldDecorType);
      onMovementUpdate(charPos.current, charRotY.current, flags);
    }
  });

  const controllerHeldItem: HeldItemId = heldDecorType
    ? null
    : activeHotbarSlot === 2 || isChargingSnowball
      ? 'snowball'
      : appearance?.heldItem !== undefined
        ? appearance.heldItem
        : activeHotbarSlot === 1
          ? 'candy_cane'
          : null;

  return (
    <>
      <PlaygroundCharacter
        ref={charGroupRef}
        type={characterType}
        appearance={appearance}
        useModularWardrobe={useModularWardrobe}
        position={charPos.current}
        rotationY={charRotY.current}
        scale={characterScale}
        isMoving={isMoving}
        isRunning={isRunning}
        isJumping={isJumping}
        isWaving={isWaving}
        isRollingSnow={isRollingSnow}
        punchTrigger={punchTrigger}
        throwAnimElapsed={throwAnimElapsed}
        hideHeldSnowball={hideHeldSnowball}
        hideHead={cameraMode === 'first-person'}
        displayName={displayName}
        heldItem={controllerHeldItem}
        holdingCandyCane={controllerHeldItem === 'candy_cane'}
        holdingSnowball={controllerHeldItem === 'snowball'}
        isChargingSnowball={snowballModeEnabled && isChargingSnowball}
        snowballCharge={snowballCharge}
        heldDecorType={heldDecorType}
        isStunned={hitStatus === 'stun' || hitStatus === 'knockback'}
        isKnockedDown={hitStatus === 'fall'}
      />

      {/* Tay & vật phẩm góc nhìn thứ 1 (Minecraft First-Person Viewmodel đồng bộ CalibratedHeldItem) */}
      <group
        ref={firstPersonHandRef}
        visible={cameraMode === 'first-person' && hitStatus !== 'fall'}
      >
        <group ref={firstPersonItemRef} position={[0.31, -0.24, -0.46]}>
          {heldDecorType ? (
            <group scale={[0.35, 0.35, 0.35]} rotation={[0.15, -0.5, 0]}>
              <DecorationModel type={heldDecorType} />
            </group>
          ) : controllerHeldItem && !(controllerHeldItem === 'snowball' && hideHeldSnowball) ? (
            <group
              rotation={
                controllerHeldItem === 'candy_cane' || controllerHeldItem === 'sparkler'
                  ? [0.5, Math.PI + 0.25, -0.08]
                  : [0.15, -0.25, 0.1]
              }
            >
              <CalibratedHeldItem
                item={controllerHeldItem}
                scale={controllerHeldItem === 'gift_box' ? 0.72 : 1.0}
                isChargingSnowball={isChargingSnowball}
                snowballCharge={snowballCharge}
              />
            </group>
          ) : (
            <group rotation={[-0.75, 0.35, -0.2]} position={[0.06, -0.08, 0.08]}>
              <ArmMesh
                type={characterType}
                side="right"
                appearance={useModularWardrobe ? appearance : undefined}
              />
            </group>
          )}
        </group>
      </group>

      {cameraMode === 'orbit' && (
        <OrbitControls
          target={[0, 1.8, 0]}
          enablePan={false}
          enableDamping
          dampingFactor={0.05}
          autoRotate={false}
          minDistance={2.5}
          maxDistance={18.0}
          minPolarAngle={0.05}
          maxPolarAngle={4 * Math.PI / 7}
        />
      )}
    </>
  );
}
