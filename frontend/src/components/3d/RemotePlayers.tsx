'use client';

import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Billboard, Text } from '@react-three/drei';
import { PlaygroundCharacter, CharacterType } from './PlaygroundCharacter';
import { RemotePlayerMeta, MutableTransform } from '../../hooks/useMultiplayer';
import { decodeHeldDecorFromFlags } from '@/lib/playgroundDecorations';

/**
 * Nội suy góc ngắn nhất trên vòng tròn lượng giác [-PI, PI]
 * Khắc phục hoàn toàn lỗi nhân vật xoay vòng 360 độ khi vượt qua mốc PI / -PI
 */
function lerpAngleShortest(current: number, target: number, factor: number): number {
  const delta = ((((target - current) % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
  return current + delta * Math.min(1, factor);
}

interface RemotePlayerItemProps {
  meta: RemotePlayerMeta;
  transformsRef: React.MutableRefObject<Map<string, MutableTransform>>;
}

const tempTargetVec = new THREE.Vector3();

export const RemotePlayerInstance = React.memo(function RemotePlayerInstance({
  meta,
  transformsRef,
}: RemotePlayerItemProps) {
  const groupRef = useRef<THREE.Group>(null);
  const initialized = useRef(false);
  const currentRotY = useRef(Math.PI);

  // Chỉ re-render PlaygroundCharacter khi bitmask hành động thay đổi
  const [animFlags, setAnimFlags] = useState(0);
  const lastFlagsRef = useRef(0);

  useFrame((_, delta) => {
    const data = transformsRef.current.get(meta.socketId);
    if (!data || !groupRef.current) return;

    tempTargetVec.set(data.targetPos[0], data.targetPos[1], data.targetPos[2]);

    if (!initialized.current) {
      groupRef.current.position.copy(tempTargetVec);
      currentRotY.current = data.targetRotY;
      groupRef.current.rotation.y = data.targetRotY;
      initialized.current = true;
    } else {
      // Làm mượt độc lập với frame rate (Exponential decay)
      const smoothing = 1 - Math.exp(-15 * delta);
      groupRef.current.position.lerp(tempTargetVec, smoothing);
      currentRotY.current = lerpAngleShortest(currentRotY.current, data.targetRotY, smoothing);
      groupRef.current.rotation.y = currentRotY.current;
    }

    // Nếu quá 600ms không có gói tin mới mà cờ đang chạy -> tự động về Idle
    const isStale = performance.now() - data.lastUpdated > 600;
    const effectiveFlags = isStale ? 0 : data.flags;

    if (effectiveFlags !== lastFlagsRef.current) {
      lastFlagsRef.current = effectiveFlags;
      setAnimFlags(effectiveFlags);
    }
  });

  return (
    <group ref={groupRef}>
      <PlaygroundCharacter
        type={meta.characterType as CharacterType}
        displayName={meta.displayName}
        isMoving={Boolean(animFlags & 1)}
        isRunning={Boolean(animFlags & 2)}
        isJumping={Boolean(animFlags & 4)}
        isWaving={Boolean(animFlags & 8)}
        isPunching={Boolean(animFlags & 16)}
        isStunned={Boolean(animFlags & 32)}
        isKnockedDown={Boolean(animFlags & 64)}
        isChargingSnowball={Boolean(animFlags & 128)}
        snowballCharge={animFlags & 128 ? 0.7 : 0}
        heldDecorType={decodeHeldDecorFromFlags(animFlags)}
      />

      {/* Bảng tên SDF Text chạy bằng WebGL Shader - Không tạo thẻ HTML DOM gây tụt FPS */}
      <Billboard position={[0, 2.45, 0]} follow={true}>
        <Text
          fontSize={0.22}
          color={meta.isHost ? '#FFD700' : '#FFFFFF'}
          outlineWidth={0.025}
          outlineColor="#000000"
          anchorX="center"
          anchorY="middle"
        >
          {meta.isHost ? `👑 ${meta.displayName}` : `🎅 ${meta.displayName}`}
        </Text>
      </Billboard>
    </group>
  );
});

export function RemotePlayersList({
  playersMeta,
  transformsRef,
}: {
  playersMeta: RemotePlayerMeta[];
  transformsRef: React.MutableRefObject<Map<string, MutableTransform>>;
}) {
  return (
    <group name="remote-players-layer">
      {playersMeta.map((meta) => (
        <RemotePlayerInstance
          key={meta.socketId}
          meta={meta}
          transformsRef={transformsRef}
        />
      ))}
    </group>
  );
}

