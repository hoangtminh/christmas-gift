'use client';

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Billboard } from '@react-three/drei';
import * as THREE from 'three';
import {
  SantaBody,
  SantaHead,
  SnowmanBody,
  SnowmanHead,
  ReindeerBody,
  ReindeerHead,
  ElfBody,
  ElfHead,
  PenguinBody,
  PenguinHead,
  ArmMesh,
  LegMesh,
  TorsoMesh,
  ModularHeadMesh,
  NeckScarfSocketMesh,
  CalibratedHeldItem,
  CandyCaneItemMesh,
} from './character/CharacterMeshes';
import {
  CharacterAppearance,
  DEFAULT_CHARACTER_APPEARANCE,
  HeldItemId,
} from './character/characterWardrobe';
import {
  createInitialAnimationRuntime,
  updateCharacterAnimation,
} from './character/characterAnimationStateMachine';
import { DecorationModel } from './PlaygroundDecorations';
import { PlaygroundDecorationType, HELD_DECOR_SCALE } from '@/lib/playgroundDecorations';

export type CharacterType = 'santa' | 'snowman' | 'reindeer' | 'elf' | 'penguin' | 'minecraft';

export const CHARACTER_LIST: { id: CharacterType; name: string; icon: string; desc: string }[] = [
  { id: 'santa', name: 'Ông Già Noel', icon: '🎅', desc: 'Trang phục đỏ rực, chóp mũ bông lắc lư và râu bạc ấm áp' },
  { id: 'snowman', name: 'Người Tuyết Noel', icon: '⛄', desc: 'Thân tuyết trắng, khăn len đỏ và mũi cà rốt cam xinh' },
  { id: 'reindeer', name: 'Tuần Lộc Mũi Đỏ', icon: '🦌', desc: 'Đôi sừng nhánh oai vệ, mũi đỏ phát sáng dẫn đường' },
  { id: 'elf', name: 'Yêu Tinh Giáng Sinh', icon: '🧝', desc: 'Áo xanh rừng thông, mũ chuông vàng và đôi tai nhọn đáng yêu' },
  { id: 'penguin', name: 'Chim Cánh Cụt Noel', icon: '🐧', desc: 'Áo măng tô cánh cụt, mũ len ấm áp và đôi cánh vẫy chào' },
  { id: 'minecraft', name: 'Steve Minecraft Noel', icon: '⛏️', desc: 'Thân hình khối hộp tùy biến trang phục & chuyển động chuẩn Minecraft' },
];

export function CandyCaneMesh({ scale = 1 }: { scale?: number }) {
  return (
    <group scale={[scale, scale, scale]} rotation={[-Math.PI / 6, 0, 0]}>
      <CandyCaneItemMesh />
    </group>
  );
}

export interface PlaygroundCharacterProps {
  type?: CharacterType;
  appearance?: CharacterAppearance;
  useModularWardrobe?: boolean;
  position?: [number, number, number];
  rotationY?: number;
  scale?: number;
  isMoving?: boolean;
  isRunning?: boolean;
  isJumping?: boolean;
  isWaving?: boolean;
  isRollingSnow?: boolean;
  isPunching?: boolean;
  punchProgress?: number;
  punchTrigger?: number;
  throwAnimElapsed?: number | null;
  hideHeldSnowball?: boolean;
  hideHead?: boolean;
  displayName?: string;
  holdingSnowball?: boolean;
  holdingCandyCane?: boolean;
  heldItem?: HeldItemId;
  heldDecorType?: PlaygroundDecorationType | null;
  isChargingSnowball?: boolean;
  snowballCharge?: number;
  isStunned?: boolean;
  isKnockedDown?: boolean;
}

export const PlaygroundCharacter = React.forwardRef<THREE.Group, PlaygroundCharacterProps>(
  function PlaygroundCharacter(
    {
      type = 'santa',
      appearance,
      useModularWardrobe = false,
      position = [0, 0, 3.2],
      rotationY = 0,
      scale = 1.0,
      isMoving = false,
      isRunning = false,
      isJumping = false,
      isWaving = false,
      isRollingSnow = false,
      holdingSnowball = false,
      holdingCandyCane = false,
      heldItem,
      heldDecorType = null,
      isChargingSnowball = false,
      snowballCharge = 0,
      isStunned = false,
      isKnockedDown = false,
      isPunching = false,
      punchProgress = 0,
      punchTrigger = 0,
      throwAnimElapsed = null,
      hideHeldSnowball = false,
      hideHead = false,
      displayName = 'Bạn',
    },
    forwardedRef,
  ) {
    const localRef = useRef<THREE.Group>(null);
    const rootRef = (forwardedRef as React.RefObject<THREE.Group>) || localRef;
    const pelvisRef = useRef<THREE.Group>(null);
    const headRef = useRef<THREE.Group>(null);
    const bodyRef = useRef<THREE.Group>(null);
    const leftArmRef = useRef<THREE.Group>(null);
    const rightArmRef = useRef<THREE.Group>(null);
    const leftLegRef = useRef<THREE.Group>(null);
    const rightLegRef = useRef<THREE.Group>(null);
    const hatTipRef = useRef<THREE.Group>(null);
    const dizzyRingRef = useRef<THREE.Group>(null);
    const chargeRingRef = useRef<THREE.Mesh>(null);
    const animRuntimeRef = useRef(createInitialAnimationRuntime());

    const lastPunchTrigger = useRef<number>(0);
    const punchStartTime = useRef<number>(0);

    if (punchTrigger !== 0 && punchTrigger !== lastPunchTrigger.current) {
      lastPunchTrigger.current = punchTrigger;
      punchStartTime.current = performance.now();
    }

    const effectiveAppearance = appearance ?? DEFAULT_CHARACTER_APPEARANCE;
    const isModular = type === 'minecraft' || useModularWardrobe;

    // Ưu tiên món đồ trang trí nếu đang ôm đồ; ngược lại lấy item đang trang bị trên RightHandSocket
    const resolvedHeldItem: HeldItemId = heldDecorType
      ? null
      : heldItem !== undefined
        ? heldItem
        : isChargingSnowball || holdingSnowball
          ? 'snowball'
          : holdingCandyCane
            ? 'candy_cane'
            : null;

    // Tạo texture thẻ tên nổi trên đầu
    const nameTexture = useMemo(() => {
      if (typeof document === 'undefined') return null;
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 96;
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
      ctx.beginPath();
      ctx.roundRect(40, 12, canvas.width - 80, 72, 36);
      ctx.fill();

      ctx.lineWidth = 4;
      ctx.strokeStyle = '#F8AD1E';
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = 'bold 36px "Segoe UI", Roboto, sans-serif';
      ctx.fillStyle = '#EED6BB';
      ctx.shadowColor = '#000000';
      ctx.shadowBlur = 6;
      ctx.fillText(displayName.slice(0, 20), canvas.width / 2, canvas.height / 2);

      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
      return tex;
    }, [displayName]);

    // Procedural Animation State Machine đồng bộ toàn bộ hành động bằng THREE.MathUtils.lerp
    useFrame((state, delta) => {
      const time = state.clock.getElapsedTime();

      const punchElapsed = performance.now() - punchStartTime.current;
      const internalPunchActive = punchStartTime.current > 0 && punchElapsed < 260;
      const activePunchProgress = isPunching
        ? punchProgress
        : internalPunchActive
          ? punchElapsed / 260
          : null;

      if (dizzyRingRef.current) {
        dizzyRingRef.current.rotation.y = time * 4.8;
      }
      if (chargeRingRef.current && isChargingSnowball) {
        chargeRingRef.current.rotation.z = time * (3.5 + snowballCharge * 6.0);
        const pulse = 1 + Math.sin(time * 16) * 0.08 * (0.4 + snowballCharge);
        chargeRingRef.current.scale.set(pulse, pulse, 1);
      }

      updateCharacterAnimation(
        delta,
        {
          elapsedTime: time,
          isMoving,
          isRunning,
          isJumping,
          isWaving,
          isRollingSnow,
          isChargingSnowball,
          snowballCharge,
          throwAnimElapsed,
          activePunchProgress,
          heldItem: resolvedHeldItem,
          hasHeldDecor: Boolean(heldDecorType),
          isStunned,
          isKnockedDown,
        },
        {
          pelvisRef,
          bodyRef,
          headRef,
          leftArmRef,
          rightArmRef,
          leftLegRef,
          rightLegRef,
          hatTipRef,
        },
        animRuntimeRef.current,
      );
    });

    const chargeColor =
      snowballCharge >= 0.8
        ? '#f43f5e'
        : snowballCharge >= 0.45
          ? '#fbbf24'
          : '#38bdf8';

    const armX = isModular ? 0.2 : 0.26;
    const legX = isModular ? 0.068 : 0.12;
    const handSocketY = isModular ? -0.36 : -0.24;

    return (
      <group ref={rootRef} position={position} rotation={[0, rotationY, 0]} scale={[scale, scale, scale]}>
        {/* 1B. Vòng hào quang vận nội lực dưới chân */}
        {isChargingSnowball && (
          <mesh ref={chargeRingRef} position={[0, 0.028, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.32, 0.38 + snowballCharge * 0.14, 28]} />
            <meshBasicMaterial
              color={chargeColor}
              transparent
              opacity={0.45 + snowballCharge * 0.45}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        )}

        {/* 1C. Vòng sao choáng quay trên đầu khi bị Choáng / Ngã */}
        {(isStunned || isKnockedDown) && (
          <group ref={dizzyRingRef} position={[0, isKnockedDown ? 0.65 : 1.08, 0]}>
            {[0, 1, 2, 3].map((idx) => {
              const angle = (idx * Math.PI) / 2;
              const r = 0.26;
              return (
                <mesh
                  key={idx}
                  position={[Math.cos(angle) * r, Math.sin(angle * 2) * 0.03, Math.sin(angle) * r]}
                  rotation={[0, angle, Math.PI / 4]}
                >
                  <octahedronGeometry args={[0.045, 0]} />
                  <meshStandardMaterial
                    color="#fde047"
                    emissive="#f59e0b"
                    emissiveIntensity={2.2}
                    roughness={0.2}
                  />
                </mesh>
              );
            })}
          </group>
        )}

        {/* 2. Thẻ tên nổi */}
        {!hideHead && nameTexture && (
          <Billboard position={[0, 1.25, 0]}>
            <mesh>
              <planeGeometry args={[0.9, 0.17]} />
              <meshBasicMaterial
                map={nameTexture}
                transparent
                depthWrite={false}
                toneMapped={false}
                side={THREE.DoubleSide}
              />
            </mesh>
          </Billboard>
        )}

        {/* 3. PELVIS GROUP (Gốc hông dùng để nhún tiếp đất & cúi người khi lăn tuyết) */}
        <group ref={pelvisRef} name="PelvisGroup" visible={!hideHead}>
          {/* TorsoGroup */}
          <group ref={bodyRef} name="TorsoGroup" position={[0, 0.42, 0]}>
            {isModular ? (
              <TorsoMesh appearance={effectiveAppearance} />
            ) : (
              <>
                {type === 'santa' && <SantaBody />}
                {type === 'snowman' && <SnowmanBody />}
                {type === 'reindeer' && <ReindeerBody />}
                {type === 'elf' && <ElfBody />}
                {type === 'penguin' && <PenguinBody />}
              </>
            )}

            {/* NeckSocket: Khăn quàng cổ */}
            {isModular && effectiveAppearance.scarf && <NeckScarfSocketMesh />}

            {/* HeadPivot & HeadSocket */}
            {!hideHead && (
              <group ref={headRef} name="HeadPivot" position={[0, isModular ? 0.35 : 0.36, 0]}>
                {isModular ? (
                  <ModularHeadMesh appearance={effectiveAppearance} hatTipRef={hatTipRef} />
                ) : (
                  <>
                    {type === 'santa' && <SantaHead hatTipRef={hatTipRef} />}
                    {type === 'snowman' && <SnowmanHead />}
                    {type === 'reindeer' && <ReindeerHead />}
                    {type === 'elf' && <ElfHead hatTipRef={hatTipRef} />}
                    {type === 'penguin' && <PenguinHead hatTipRef={hatTipRef} />}
                  </>
                )}
              </group>
            )}

            {/* LeftShoulderPivot & LeftHandSocket */}
            <group ref={leftArmRef} name="LeftShoulderPivot" position={[-armX, 0.22, 0]}>
              <ArmMesh
                type={type}
                side="left"
                appearance={isModular ? effectiveAppearance : undefined}
              />
              <group name="LeftHandSocket" position={[0, handSocketY, 0.05]} />
            </group>

            {/* RightShoulderPivot & RightHandSocket (gắn item làm con trực tiếp để không bao giờ bị lệch) */}
            <group ref={rightArmRef} name="RightShoulderPivot" position={[armX, 0.22, 0]}>
              <ArmMesh
                type={type}
                side="right"
                appearance={isModular ? effectiveAppearance : undefined}
              />
              <group name="RightHandSocket" position={[0, handSocketY, 0.05]}>
                {resolvedHeldItem && !isWaving && !(resolvedHeldItem === 'snowball' && hideHeldSnowball) && (
                  <CalibratedHeldItem
                    item={resolvedHeldItem}
                    isChargingSnowball={isChargingSnowball}
                    snowballCharge={snowballCharge}
                  />
                )}
              </group>
            </group>

            {/* Món đồ trang trí sân chơi đang ôm bằng hai tay trước ngực */}
            {heldDecorType && !isKnockedDown && (
              <group
                position={[0, -0.02, 0.4]}
                scale={[
                  HELD_DECOR_SCALE[heldDecorType] ?? 0.36,
                  HELD_DECOR_SCALE[heldDecorType] ?? 0.36,
                  HELD_DECOR_SCALE[heldDecorType] ?? 0.36,
                ]}
              >
                <DecorationModel type={heldDecorType} />
              </group>
            )}
          </group>

          {/* LeftHipPivot & RightHipPivot */}
          <group ref={leftLegRef} name="LeftHipPivot" position={[-legX, 0.22, 0]}>
            <LegMesh
              type={type}
              side="left"
              appearance={isModular ? effectiveAppearance : undefined}
            />
          </group>
          <group ref={rightLegRef} name="RightHipPivot" position={[legX, 0.22, 0]}>
            <LegMesh
              type={type}
              side="right"
              appearance={isModular ? effectiveAppearance : undefined}
            />
          </group>
        </group>
      </group>
    );
  },
);
