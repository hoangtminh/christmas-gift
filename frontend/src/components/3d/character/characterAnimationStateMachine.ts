import * as THREE from 'three';
import { HeldItemId, ITEM_GRIP_CONFIG } from './characterWardrobe';

export interface CharacterAnimationState {
  elapsedTime: number;
  isMoving: boolean;
  isRunning: boolean;
  isJumping: boolean;
  isWaving: boolean;
  isRollingSnow: boolean;
  isChargingSnowball: boolean;
  snowballCharge: number;
  throwAnimElapsed: number | null;
  activePunchProgress: number | null;
  heldItem: HeldItemId;
  hasHeldDecor: boolean;
  isStunned: boolean;
  isKnockedDown: boolean;
}

export interface CharacterRigRefs {
  pelvisRef: React.RefObject<THREE.Group | null>;
  bodyRef: React.RefObject<THREE.Group | null>;
  headRef: React.RefObject<THREE.Group | null>;
  leftArmRef: React.RefObject<THREE.Group | null>;
  rightArmRef: React.RefObject<THREE.Group | null>;
  leftLegRef: React.RefObject<THREE.Group | null>;
  rightLegRef: React.RefObject<THREE.Group | null>;
  hatTipRef: React.RefObject<THREE.Group | null>;
}

export interface CharacterAnimationRuntime {
  wasJumping: boolean;
  landingSquash: number;
  waveTimer: number;
  wasWaving: boolean;
}

export function createInitialAnimationRuntime(): CharacterAnimationRuntime {
  return {
    wasJumping: false,
    landingSquash: 0,
    waveTimer: 0,
    wasWaving: false,
  };
}

/**
 * Bộ điều khiển chuyển động nội suy mượt (Procedural Animation State Machine)
 * sử dụng THREE.MathUtils.lerp đồng bộ giữa mọi hành động nhân vật.
 */
export function updateCharacterAnimation(
  deltaTime: number,
  state: CharacterAnimationState,
  refs: CharacterRigRefs,
  runtime: CharacterAnimationRuntime,
) {
  const dt = Math.min(deltaTime, 0.05);
  const lerpFactor = Math.min(1, dt * 16);
  const t = state.elapsedTime;

  // Theo dõi khoảnh khắc chạm đất sau khi nhảy để nén PelvisGroup (scale.y = 0.92 -> 1.0)
  if (runtime.wasJumping && !state.isJumping) {
    runtime.landingSquash = 1.0;
  }
  runtime.wasJumping = state.isJumping;

  if (runtime.landingSquash > 0) {
    runtime.landingSquash = Math.max(0, runtime.landingSquash - dt * 6.5);
  }

  // Giữ hiệu ứng Vẫy Tay trong 2 giây hoặc khi đang giữ phím F
  if (state.isWaving && !runtime.wasWaving) {
    runtime.waveTimer = 2.0;
  }
  runtime.wasWaving = state.isWaving;
  if (runtime.waveTimer > 0) {
    runtime.waveTimer = Math.max(0, runtime.waveTimer - dt);
  }
  const wavingNow = state.isWaving || runtime.waveTimer > 0;

  // 1. Trạng thái BỊ NGÃ / BỊ CHOÁNG (ưu tiên cao nhất)
  if (state.isKnockedDown) {
    if (refs.pelvisRef.current) {
      refs.pelvisRef.current.rotation.x = THREE.MathUtils.lerp(refs.pelvisRef.current.rotation.x, -Math.PI / 2, lerpFactor);
      refs.pelvisRef.current.position.y = THREE.MathUtils.lerp(refs.pelvisRef.current.position.y, 0.14, lerpFactor);
      refs.pelvisRef.current.scale.set(1, 1, 1);
    }
    if (refs.leftArmRef.current) {
      refs.leftArmRef.current.rotation.set(
        THREE.MathUtils.lerp(refs.leftArmRef.current.rotation.x, 0.25, lerpFactor),
        0,
        THREE.MathUtils.lerp(refs.leftArmRef.current.rotation.z, -0.8, lerpFactor),
      );
    }
    if (refs.rightArmRef.current) {
      refs.rightArmRef.current.rotation.set(
        THREE.MathUtils.lerp(refs.rightArmRef.current.rotation.x, 0.25, lerpFactor),
        0,
        THREE.MathUtils.lerp(refs.rightArmRef.current.rotation.z, 0.8, lerpFactor),
      );
    }
    return;
  }

  // Các thông số cơ bản cho WALK / RUN (tần số & biên độ tăng 1.6x khi giữ Shift chạy nhanh)
  const speedScale = state.isRunning ? 1.6 : 1.0;
  const gaitFreq = 8.5 * speedScale;
  const legAmp = 0.45 * speedScale;
  const armAmp = 0.40 * speedScale;
  const swing = state.isMoving && !state.isJumping ? Math.sin(t * gaitFreq) : 0;

  // Mục tiêu PelvisGroup (nghiêng khi lăn tuyết, nhún scale.y = 0.92 khi tiếp đất)
  let targetPelvisRotX = 0;
  let targetPelvisPosY = 0;
  if (state.isRollingSnow) {
    targetPelvisRotX = 0.45;
  } else if (state.isMoving && !state.isJumping) {
    targetPelvisPosY = Math.abs(Math.sin(t * gaitFreq)) * 0.035;
  } else if (state.isStunned) {
    targetPelvisPosY = Math.sin(t * 20) * 0.015;
  }

  const squashY = 1 - runtime.landingSquash * 0.08; // 0.92 tại đỉnh nén khi tiếp đất
  const squashXZ = 1 + runtime.landingSquash * 0.04;

  if (refs.pelvisRef.current) {
    refs.pelvisRef.current.rotation.x = THREE.MathUtils.lerp(refs.pelvisRef.current.rotation.x, targetPelvisRotX, lerpFactor);
    refs.pelvisRef.current.rotation.z = THREE.MathUtils.lerp(
      refs.pelvisRef.current.rotation.z,
      state.isStunned ? Math.sin(t * 14) * 0.14 : 0,
      lerpFactor,
    );
    refs.pelvisRef.current.position.y = THREE.MathUtils.lerp(refs.pelvisRef.current.position.y, targetPelvisPosY, lerpFactor);
    refs.pelvisRef.current.scale.set(
      THREE.MathUtils.lerp(refs.pelvisRef.current.scale.x, squashXZ, lerpFactor),
      THREE.MathUtils.lerp(refs.pelvisRef.current.scale.y, squashY, lerpFactor),
      THREE.MathUtils.lerp(refs.pelvisRef.current.scale.z, squashXZ, lerpFactor),
    );
  }

  // Giữ vị trí chuẩn của TorsoGroup bên trong PelvisGroup
  if (refs.bodyRef.current) {
    const breath = !state.isMoving && !state.isJumping ? Math.sin(t * 2.5) * 0.012 : 0;
    refs.bodyRef.current.position.y = THREE.MathUtils.lerp(refs.bodyRef.current.position.y, 0.42 + breath, lerpFactor);
    refs.bodyRef.current.rotation.z = THREE.MathUtils.lerp(refs.bodyRef.current.rotation.z, 0, lerpFactor);
  }

  // Chuyển động Đầu (HeadPivot)
  if (refs.headRef.current) {
    const idleYaw = !state.isMoving ? Math.sin(t * 0.6) * 0.06 : 0;
    refs.headRef.current.rotation.y = THREE.MathUtils.lerp(
      refs.headRef.current.rotation.y,
      state.isStunned ? Math.sin(t * 16) * 0.28 : idleYaw,
      lerpFactor,
    );
    refs.headRef.current.rotation.x = THREE.MathUtils.lerp(
      refs.headRef.current.rotation.x,
      state.isRollingSnow ? -0.25 : 0,
      lerpFactor,
    );
  }

  // Chuyển động Hai Chân (LeftHipPivot & RightHipPivot)
  let targetLeftLegX = swing * legAmp;
  let targetRightLegX = -swing * legAmp;
  if (state.isJumping) {
    targetLeftLegX = -0.35;
    targetRightLegX = 0.25;
  }

  if (refs.leftLegRef.current) {
    refs.leftLegRef.current.rotation.x = THREE.MathUtils.lerp(refs.leftLegRef.current.rotation.x, targetLeftLegX, lerpFactor);
  }
  if (refs.rightLegRef.current) {
    refs.rightLegRef.current.rotation.x = THREE.MathUtils.lerp(refs.rightLegRef.current.rotation.x, targetRightLegX, lerpFactor);
  }

  // Kiểm tra chế độ cầm 2 tay (Hộp quà gift_box hoặc đồ trang trí đang ôm)
  const itemTwoHanded = Boolean(state.heldItem && ITEM_GRIP_CONFIG[state.heldItem]?.twoHanded);
  const twoHandedHold = state.hasHeldDecor || itemTwoHanded;

  // 2. Tính góc mục tiêu cho Tay Trái (LeftShoulderPivot)
  let targetLeftArmX = -swing * armAmp;
  let targetLeftArmY = 0;
  let targetLeftArmZ = -0.06;

  if (state.isRollingSnow) {
    // ROLL_SNOW: Duỗi cả hai tay xuống thấp phía trước (-0.9 rad) và đẩy luân phiên
    const pushAlt = state.isMoving ? Math.sin(t * 10) * 0.18 : 0;
    targetLeftArmX = -0.9 + pushAlt;
    targetLeftArmY = -0.14;
    targetLeftArmZ = -0.08;
  } else if (twoHandedHold && !state.isChargingSnowball && state.throwAnimElapsed === null) {
    // GIFT_BOX / Ôm đồ 2 tay: đưa cả 2 vai ra trước (x = -0.6 rad)
    const carryBob = state.isMoving && !state.isJumping ? Math.sin(t * gaitFreq * 2) * 0.035 : Math.sin(t * 2.5) * 0.012;
    targetLeftArmX = (state.hasHeldDecor ? -1.05 : -0.6) + carryBob;
    targetLeftArmY = 0.24;
    targetLeftArmZ = 0.06;
  } else if (state.isJumping) {
    targetLeftArmX = 0.2;
    targetLeftArmZ = -0.35;
  }

  if (refs.leftArmRef.current) {
    refs.leftArmRef.current.rotation.x = THREE.MathUtils.lerp(refs.leftArmRef.current.rotation.x, targetLeftArmX, lerpFactor);
    refs.leftArmRef.current.rotation.y = THREE.MathUtils.lerp(refs.leftArmRef.current.rotation.y, targetLeftArmY, lerpFactor);
    refs.leftArmRef.current.rotation.z = THREE.MathUtils.lerp(refs.leftArmRef.current.rotation.z, targetLeftArmZ, lerpFactor);
  }

  // 3. Tính góc mục tiêu cho Tay Phải (RightShoulderPivot)
  let targetRightArmX = swing * armAmp;
  let targetRightArmY = 0;
  let targetRightArmZ = 0.06;
  let rightArmLerp = lerpFactor;

  // Quy tắc cầm đồ: nếu tay phải đang cầm vật phẩm -> giảm 70% biên độ vung tay và gập nhẹ -0.35 rad về trước
  if (state.heldItem && !twoHandedHold) {
    targetRightArmX = -0.35 + swing * armAmp * 0.3;
    targetRightArmY = -0.06;
    targetRightArmZ = 0.04;
  }

  if (state.isRollingSnow) {
    // ROLL_SNOW (R): Cả hai tay duỗi thấp đẩy tuyết (rotation.x = -0.9 rad)
    const pushAlt = state.isMoving ? -Math.sin(t * 10) * 0.18 : 0;
    targetRightArmX = -0.9 + pushAlt;
    targetRightArmY = 0.14;
    targetRightArmZ = 0.08;
  } else if (state.throwAnimElapsed !== null) {
    // THROW_SNOWBALL: 0->0.15s kéo ra sau lấy đà -> 0.15->0.25s vung mạnh về phía trước
    const e = state.throwAnimElapsed;
    rightArmLerp = Math.min(1, dt * 26);
    if (e < 0.15) {
      const k = e / 0.15;
      targetRightArmX = 0.85 * k;
      targetRightArmY = -0.2 * k;
      targetRightArmZ = 0.18 * k;
    } else if (e < 0.25) {
      const k = (e - 0.15) / 0.1;
      targetRightArmX = THREE.MathUtils.lerp(0.85, -1.55, k);
      targetRightArmY = THREE.MathUtils.lerp(-0.2, 0.15, k);
      targetRightArmZ = THREE.MathUtils.lerp(0.18, -0.1, k);
    } else {
      const k = Math.min(1, (e - 0.25) / 0.12);
      targetRightArmX = THREE.MathUtils.lerp(-1.55, state.heldItem ? -0.35 : 0, k);
      targetRightArmY = 0;
      targetRightArmZ = 0.06;
    }
  } else if (state.isChargingSnowball) {
    const tremble = Math.sin(t * 28) * 0.04 * state.snowballCharge;
    targetRightArmX = -2.1 - state.snowballCharge * 0.45 + tremble;
    targetRightArmY = -0.15;
    targetRightArmZ = 0.18;
  } else if (state.activePunchProgress !== null) {
    const p = Math.max(0, Math.min(1, state.activePunchProgress));
    const punchSwing = Math.sin(p * Math.PI);
    targetRightArmX = -0.25 - punchSwing * 1.45;
    targetRightArmY = -punchSwing * 0.3;
    targetRightArmZ = -punchSwing * 0.15;
    rightArmLerp = Math.min(1, dt * 28);
  } else if (wavingNow) {
    // WAVE (F): Góc Z dương quay cánh tay phải ra phía ngoài (+X) và lên cao quá đầu, không bị vướng vào đầu
    targetRightArmX = -0.18;
    targetRightArmY = 0.12;
    targetRightArmZ = 2.45 + Math.sin(t * 10) * 0.28;
  } else if (twoHandedHold) {
    const carryBob = state.isMoving && !state.isJumping ? Math.sin(t * gaitFreq * 2) * 0.035 : Math.sin(t * 2.5) * 0.012;
    targetRightArmX = (state.hasHeldDecor ? -1.05 : -0.6) + carryBob;
    targetRightArmY = -0.24;
    targetRightArmZ = -0.06;
  } else if (state.isJumping) {
    targetRightArmX = state.heldItem ? -0.35 : 0.2;
    targetRightArmZ = 0.35;
  }

  if (refs.rightArmRef.current) {
    refs.rightArmRef.current.rotation.x = THREE.MathUtils.lerp(refs.rightArmRef.current.rotation.x, targetRightArmX, rightArmLerp);
    refs.rightArmRef.current.rotation.y = THREE.MathUtils.lerp(refs.rightArmRef.current.rotation.y, targetRightArmY, rightArmLerp);
    refs.rightArmRef.current.rotation.z = THREE.MathUtils.lerp(refs.rightArmRef.current.rotation.z, targetRightArmZ, rightArmLerp);
  }

  // Chóp mũ lắc lư tự nhiên
  if (refs.hatTipRef.current) {
    refs.hatTipRef.current.rotation.z = THREE.MathUtils.lerp(refs.hatTipRef.current.rotation.z, Math.sin(t * 3.5) * 0.15, lerpFactor);
    refs.hatTipRef.current.rotation.x = THREE.MathUtils.lerp(refs.hatTipRef.current.rotation.x, Math.cos(t * 3.0) * 0.12, lerpFactor);
  }
}

