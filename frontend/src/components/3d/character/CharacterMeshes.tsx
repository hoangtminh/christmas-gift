"use client";

import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { CharacterType } from "../PlaygroundCharacter";
import {
  CharacterAppearance,
  HAIR_COLORS,
  HairColorId,
  HairStyleId,
  HatSlotId,
  HeldItemId,
  ITEM_GRIP_CONFIG,
  SKIN_TONE_COLORS,
  computeBox3GripOffset,
  getArmCanvasTexture,
  getHeadFaceCanvasTexture,
  getLegCanvasTexture,
  getTorsoCanvasTexture,
} from "./characterWardrobe";

export function SantaBody() {
  return (
    <group>
      {/* Áo đỏ Noel */}
      <mesh position={[0, 0.08, 0]} castShadow>
        <cylinderGeometry args={[0.22, 0.26, 0.42, 16]} />
        <meshStandardMaterial color="#dc2626" roughness={0.7} />
      </mesh>
      {/* Thắt lưng da đen */}
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.265, 0.265, 0.07, 16]} />
        <meshStandardMaterial color="#0f172a" roughness={0.5} />
      </mesh>
      {/* Khóa thắt lưng vàng */}
      <mesh position={[0, 0.02, 0.27]}>
        <boxGeometry args={[0.09, 0.08, 0.02]} />
        <meshStandardMaterial color="#f59e0b" metalness={0.8} roughness={0.2} />
      </mesh>
      {/* Viền lông trắng áo */}
      <mesh position={[0, -0.12, 0]}>
        <torusGeometry args={[0.26, 0.035, 8, 16]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.1, 0.24]}>
        <boxGeometry args={[0.04, 0.26, 0.02]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.9} />
      </mesh>
    </group>
  );
}

export function SantaHead({ hatTipRef }: { hatTipRef: React.RefObject<THREE.Group> }) {
  return (
    <group>
      {/* Khuôn mặt hồng hào */}
      <mesh position={[0, 0, 0]} castShadow>
        <sphereGeometry args={[0.18, 16, 16]} />
        <meshStandardMaterial color="#fed7aa" roughness={0.6} />
      </mesh>
      {/* Đôi mắt đen lấp lánh */}
      <mesh position={[-0.06, 0.03, 0.16]}>
        <sphereGeometry args={[0.025, 8, 8]} />
        <meshStandardMaterial color="#0f172a" roughness={0.2} />
      </mesh>
      <mesh position={[0.06, 0.03, 0.16]}>
        <sphereGeometry args={[0.025, 8, 8]} />
        <meshStandardMaterial color="#0f172a" roughness={0.2} />
      </mesh>
      {/* Mũi tròn đỏ */}
      <mesh position={[0, 0, 0.185]}>
        <sphereGeometry args={[0.032, 8, 8]} />
        <meshStandardMaterial color="#ef4444" roughness={0.5} />
      </mesh>
      {/* Râu bạc trắng phồng dày */}
      <mesh position={[0, -0.06, 0.12]} castShadow>
        <sphereGeometry args={[0.14, 12, 12]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.9} />
      </mesh>
      <mesh position={[0, -0.14, 0.08]}>
        <sphereGeometry args={[0.11, 12, 12]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.9} />
      </mesh>
      {/* Mũ Noel đỏ */}
      <mesh position={[0, 0.12, -0.02]} rotation={[-0.1, 0, 0]} castShadow>
        <coneGeometry args={[0.2, 0.26, 16]} />
        <meshStandardMaterial color="#dc2626" roughness={0.7} />
      </mesh>
      {/* Viền bông trắng quanh mũ */}
      <mesh position={[0, 0.1, -0.02]} rotation={[-0.1, 0, 0]} castShadow>
        <torusGeometry args={[0.19, 0.04, 8, 16]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.9} />
      </mesh>
      {/* Quả bông chóp mũ lắc lư */}
      <group ref={hatTipRef} position={[0, 0.26, -0.05]}>
        <mesh>
          <sphereGeometry args={[0.05, 8, 8]} />
          <meshStandardMaterial color="#ffffff" roughness={0.9} />
        </mesh>
      </group>
    </group>
  );
}

export function SnowmanBody() {
  return (
    <group>
      {/* Quả cầu tuyết dưới */}
      <mesh position={[0, -0.08, 0]} castShadow>
        <sphereGeometry args={[0.28, 16, 16]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.8} />
      </mesh>
      {/* Quả cầu tuyết giữa */}
      <mesh position={[0, 0.16, 0]} castShadow>
        <sphereGeometry args={[0.22, 16, 16]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.8} />
      </mesh>
      {/* Khăn quàng đỏ xanh */}
      <mesh position={[0, 0.28, 0]}>
        <torusGeometry args={[0.17, 0.045, 8, 16]} />
        <meshStandardMaterial color="#ef4444" roughness={0.6} />
      </mesh>
      {/* Đuôi khăn quàng rủ xuống ngực */}
      <mesh position={[0.1, 0.18, 0.18]} rotation={[0.2, 0, 0.3]}>
        <boxGeometry args={[0.06, 0.16, 0.02]} />
        <meshStandardMaterial color="#16a34a" roughness={0.6} />
      </mesh>
      {/* Nút áo than đen */}
      <mesh position={[0, 0.2, 0.21]}>
        <sphereGeometry args={[0.022, 6, 6]} />
        <meshStandardMaterial color="#0f172a" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.11, 0.22]}>
        <sphereGeometry args={[0.022, 6, 6]} />
        <meshStandardMaterial color="#0f172a" roughness={0.9} />
      </mesh>
      <mesh position={[0, -0.02, 0.27]}>
        <sphereGeometry args={[0.024, 6, 6]} />
        <meshStandardMaterial color="#0f172a" roughness={0.9} />
      </mesh>
    </group>
  );
}

export function SnowmanHead() {
  return (
    <group position={[0, 0.06, 0]}>
      {/* Đầu quả cầu tuyết */}
      <mesh position={[0, 0, 0]} castShadow>
        <sphereGeometry args={[0.18, 16, 16]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.8} />
      </mesh>
      {/* Mắt than */}
      <mesh position={[-0.06, 0.04, 0.16]}>
        <sphereGeometry args={[0.022, 6, 6]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
      <mesh position={[0.06, 0.04, 0.16]}>
        <sphereGeometry args={[0.022, 6, 6]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
      {/* Mũi cà rốt cam nhọn */}
      <mesh position={[0, 0, 0.24]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.035, 0.14, 8]} />
        <meshStandardMaterial color="#ea580c" roughness={0.5} />
      </mesh>
      {/* Nụ cười than */}
      {[-0.07, -0.035, 0, 0.035, 0.07].map((offset, idx) => (
        <mesh key={idx} position={[offset, -0.05 + Math.abs(offset) * 0.2, 0.165]}>
          <sphereGeometry args={[0.012, 6, 6]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
      ))}
      {/* Mũ chóp đen quý phái */}
      <mesh position={[0, 0.18, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.14, 0.16, 16]} />
        <meshStandardMaterial color="#1e293b" roughness={0.4} />
      </mesh>
      {/* Vành mũ tròn */}
      <mesh position={[0, 0.12, 0]} castShadow>
        <cylinderGeometry args={[0.22, 0.22, 0.02, 16]} />
        <meshStandardMaterial color="#1e293b" roughness={0.4} />
      </mesh>
      {/* Dải nơ đỏ trên mũ */}
      <mesh position={[0, 0.14, 0]}>
        <cylinderGeometry args={[0.145, 0.145, 0.03, 16]} />
        <meshStandardMaterial color="#dc2626" roughness={0.5} />
      </mesh>
    </group>
  );
}

export function ReindeerBody() {
  return (
    <group>
      {/* Thân nâu tuần lộc */}
      <mesh position={[0, 0.08, 0]} castShadow>
        <cylinderGeometry args={[0.2, 0.24, 0.42, 16]} />
        <meshStandardMaterial color="#854d0e" roughness={0.7} />
      </mesh>
      {/* Yếm lông vàng kem trước ngực */}
      <mesh position={[0, 0.12, 0.16]}>
        <sphereGeometry args={[0.13, 12, 12]} />
        <meshStandardMaterial color="#fef08a" roughness={0.9} />
      </mesh>
      {/* Khăn quàng xanh thông có chuông vàng */}
      <mesh position={[0, 0.28, 0]}>
        <torusGeometry args={[0.18, 0.035, 8, 16]} />
        <meshStandardMaterial color="#15803d" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.24, 0.21]}>
        <sphereGeometry args={[0.032, 8, 8]} />
        <meshStandardMaterial color="#f59e0b" metalness={0.8} roughness={0.2} />
      </mesh>
    </group>
  );
}

export function ReindeerHead() {
  return (
    <group position={[0, 0.04, 0]}>
      {/* Đầu tuần lộc */}
      <mesh position={[0, 0, 0.02]} castShadow>
        <sphereGeometry args={[0.19, 16, 16]} />
        <meshStandardMaterial color="#854d0e" roughness={0.7} />
      </mesh>
      {/* Mõm nhô ra */}
      <mesh position={[0, -0.04, 0.16]}>
        <sphereGeometry args={[0.11, 12, 12]} />
        <meshStandardMaterial color="#a16207" roughness={0.7} />
      </mesh>
      {/* Mũi đỏ Rudolph phát sáng */}
      <mesh position={[0, -0.02, 0.25]}>
        <sphereGeometry args={[0.042, 8, 8]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.6} roughness={0.3} />
      </mesh>
      {/* Mắt to tròn */}
      <mesh position={[-0.08, 0.06, 0.14]}>
        <sphereGeometry args={[0.028, 8, 8]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
      <mesh position={[0.08, 0.06, 0.14]}>
        <sphereGeometry args={[0.028, 8, 8]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
      {/* Tai tuần lộc nhọn sang 2 bên */}
      <mesh position={[-0.18, 0.08, -0.02]} rotation={[0, 0, -0.6]}>
        <coneGeometry args={[0.045, 0.14, 8]} />
        <meshStandardMaterial color="#854d0e" />
      </mesh>
      <mesh position={[0.18, 0.08, -0.02]} rotation={[0, 0, 0.6]}>
        <coneGeometry args={[0.045, 0.14, 8]} />
        <meshStandardMaterial color="#854d0e" />
      </mesh>
      {/* Cặp sừng hươu phân nhánh */}
      <group position={[-0.1, 0.2, -0.04]} rotation={[-0.2, 0, -0.2]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.015, 0.02, 0.22, 8]} />
          <meshStandardMaterial color="#713f12" roughness={0.8} />
        </mesh>
        <mesh position={[-0.04, 0.04, 0]} rotation={[0, 0, -0.7]} castShadow>
          <cylinderGeometry args={[0.01, 0.015, 0.1, 8]} />
          <meshStandardMaterial color="#713f12" />
        </mesh>
      </group>
      <group position={[0.1, 0.2, -0.04]} rotation={[-0.2, 0, 0.2]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.015, 0.02, 0.22, 8]} />
          <meshStandardMaterial color="#713f12" roughness={0.8} />
        </mesh>
        <mesh position={[0.04, 0.04, 0]} rotation={[0, 0, 0.7]} castShadow>
          <cylinderGeometry args={[0.01, 0.015, 0.1, 8]} />
          <meshStandardMaterial color="#713f12" />
        </mesh>
      </group>
    </group>
  );
}

export function ElfBody() {
  return (
    <group>
      {/* Áo xanh lá cây */}
      <mesh position={[0, 0.08, 0]} castShadow>
        <cylinderGeometry args={[0.2, 0.24, 0.42, 16]} />
        <meshStandardMaterial color="#166138" roughness={0.7} />
      </mesh>
      {/* Cổ áo hoa răng cưa đỏ */}
      <mesh position={[0, 0.26, 0]}>
        <torusGeometry args={[0.18, 0.035, 8, 16]} />
        <meshStandardMaterial color="#b11e31" roughness={0.7} />
      </mesh>
      {/* Thắt lưng nâu có khóa vàng */}
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.245, 0.245, 0.06, 16]} />
        <meshStandardMaterial color="#78350f" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.02, 0.25]}>
        <boxGeometry args={[0.08, 0.07, 0.02]} />
        <meshStandardMaterial color="#f8ad1e" metalness={0.7} roughness={0.2} />
      </mesh>
    </group>
  );
}

export function ElfHead({ hatTipRef }: { hatTipRef: React.RefObject<THREE.Group> }) {
  return (
    <group>
      {/* Mặt bé yêu tinh */}
      <mesh position={[0, 0, 0]} castShadow>
        <sphereGeometry args={[0.17, 16, 16]} />
        <meshStandardMaterial color="#fed7aa" roughness={0.6} />
      </mesh>
      {/* Mắt to tinh nghịch */}
      <mesh position={[-0.06, 0.03, 0.15]}>
        <sphereGeometry args={[0.024, 8, 8]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
      <mesh position={[0.06, 0.03, 0.15]}>
        <sphereGeometry args={[0.024, 8, 8]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
      {/* Má hồng */}
      <mesh position={[-0.1, -0.03, 0.13]}>
        <sphereGeometry args={[0.025, 6, 6]} />
        <meshStandardMaterial color="#f87171" transparent opacity={0.6} />
      </mesh>
      <mesh position={[0.1, -0.03, 0.13]}>
        <sphereGeometry args={[0.025, 6, 6]} />
        <meshStandardMaterial color="#f87171" transparent opacity={0.6} />
      </mesh>
      {/* Đôi tai nhọn yêu tinh đặc trưng */}
      <mesh position={[-0.18, 0.02, 0]} rotation={[0, -0.4, -0.4]}>
        <coneGeometry args={[0.045, 0.14, 8]} />
        <meshStandardMaterial color="#fed7aa" />
      </mesh>
      <mesh position={[0.18, 0.02, 0]} rotation={[0, 0.4, 0.4]}>
        <coneGeometry args={[0.045, 0.14, 8]} />
        <meshStandardMaterial color="#fed7aa" />
      </mesh>
      {/* Mũ nhọn xanh viền đỏ */}
      <mesh position={[0, 0.14, -0.04]} rotation={[-0.2, 0, 0]} castShadow>
        <coneGeometry args={[0.19, 0.35, 16]} />
        <meshStandardMaterial color="#166138" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.09, -0.03]} rotation={[-0.2, 0, 0]} castShadow>
        <torusGeometry args={[0.18, 0.035, 8, 16]} />
        <meshStandardMaterial color="#b11e31" roughness={0.7} />
      </mesh>
      {/* Quả chuông vàng trên chóp mũ */}
      <group ref={hatTipRef} position={[0, 0.32, -0.1]}>
        <mesh>
          <sphereGeometry args={[0.04, 8, 8]} />
          <meshStandardMaterial color="#f8ad1e" metalness={0.8} roughness={0.2} />
        </mesh>
      </group>
    </group>
  );
}

export function PenguinBody() {
  return (
    <group>
      {/* Lưng & thân đen tuyền */}
      <mesh position={[0, 0.08, 0]} castShadow>
        <cylinderGeometry args={[0.22, 0.25, 0.44, 16]} />
        <meshStandardMaterial color="#0f172a" roughness={0.5} />
      </mesh>
      {/* Bụng trắng tuyết */}
      <mesh position={[0, 0.06, 0.11]}>
        <sphereGeometry args={[0.18, 16, 16]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.8} />
      </mesh>
      {/* Khăn quàng ấm áp */}
      <mesh position={[0, 0.28, 0]}>
        <torusGeometry args={[0.18, 0.04, 8, 16]} />
        <meshStandardMaterial color="#3b82f6" roughness={0.7} />
      </mesh>
      <mesh position={[0.1, 0.18, 0.18]} rotation={[0.1, 0, 0.2]}>
        <boxGeometry args={[0.06, 0.16, 0.02]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.7} />
      </mesh>
    </group>
  );
}

export function PenguinHead({ hatTipRef }: { hatTipRef: React.RefObject<THREE.Group> }) {
  return (
    <group>
      {/* Đầu cánh cụt đen */}
      <mesh position={[0, 0, 0]} castShadow>
        <sphereGeometry args={[0.18, 16, 16]} />
        <meshStandardMaterial color="#0f172a" roughness={0.5} />
      </mesh>
      {/* Má trắng mặt trước */}
      <mesh position={[-0.06, 0.01, 0.1]}>
        <sphereGeometry args={[0.08, 12, 12]} />
        <meshStandardMaterial color="#f8fafc" />
      </mesh>
      <mesh position={[0.06, 0.01, 0.1]}>
        <sphereGeometry args={[0.08, 12, 12]} />
        <meshStandardMaterial color="#f8fafc" />
      </mesh>
      {/* Đôi mắt tròn */}
      <mesh position={[-0.06, 0.03, 0.165]}>
        <sphereGeometry args={[0.022, 8, 8]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
      <mesh position={[0.06, 0.03, 0.165]}>
        <sphereGeometry args={[0.022, 8, 8]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
      {/* Mỏ vàng cam hình nón */}
      <mesh position={[0, -0.02, 0.22]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.042, 0.11, 8]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.4} />
      </mesh>
      {/* Mũ len mùa đông đỏ */}
      <mesh position={[0, 0.12, 0]} castShadow>
        <sphereGeometry args={[0.17, 16, 16]} />
        <meshStandardMaterial color="#dc2626" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.1, 0]}>
        <torusGeometry args={[0.17, 0.03, 8, 16]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.9} />
      </mesh>
      {/* Quả bông mũ len */}
      <group ref={hatTipRef} position={[0, 0.28, 0]}>
        <mesh>
          <sphereGeometry args={[0.045, 8, 8]} />
          <meshStandardMaterial color="#f8fafc" />
        </mesh>
      </group>
    </group>
  );
}

// Cánh tay tương ứng theo từng nhân vật (cập nhật CanvasTexture thời gian thực khi có appearance)
export function ArmMesh({
  type,
  side,
  appearance,
}: {
  type: CharacterType;
  side: 'left' | 'right';
  appearance?: CharacterAppearance;
}) {
  const dir = side === 'left' ? -1 : 1;
  const matRef = useRef<THREE.MeshStandardMaterial>(null);

  const armTex = useMemo(
    () => (appearance ? getArmCanvasTexture(appearance.top, appearance.skinTone) : null),
    [appearance?.top, appearance?.skinTone],
  );

  useEffect(() => {
    if (!matRef.current) return;
    matRef.current.map = armTex;
    matRef.current.needsUpdate = true;
  }, [armTex]);

  if (type === 'minecraft' || appearance) {
    return (
      <group position={[0, -0.21, 0]}>
        <mesh position={[0, 0.04, 0]} castShadow>
          <boxGeometry args={[0.125, 0.42, 0.125]} />
          <meshStandardMaterial
            ref={matRef}
            map={armTex ?? undefined}
            color={armTex ? '#ffffff' : '#00a8aa'}
            roughness={0.8}
          />
        </mesh>
      </group>
    );
  }

  if (type === 'snowman') {
    // Cành cây khô cong queo
    return (
      <group position={[dir * 0.08, -0.06, 0]} rotation={[0, 0, dir * 0.4]}>
        <mesh>
          <cylinderGeometry args={[0.012, 0.016, 0.26, 6]} />
          <meshStandardMaterial color="#78350f" roughness={0.9} />
        </mesh>
        <mesh position={[dir * 0.04, 0.06, 0]} rotation={[0, 0, dir * 0.6]}>
          <cylinderGeometry args={[0.008, 0.012, 0.1, 6]} />
          <meshStandardMaterial color="#78350f" />
        </mesh>
      </group>
    );
  }

  if (type === 'penguin') {
    // Đôi cánh vây đen bụng trắng
    return (
      <mesh position={[dir * 0.05, -0.1, 0]} rotation={[0, 0, dir * 0.25]} castShadow>
        <boxGeometry args={[0.05, 0.26, 0.12]} />
        <meshStandardMaterial color="#0f172a" roughness={0.5} />
      </mesh>
    );
  }

  const armColor =
    type === 'santa' ? '#dc2626' : type === 'reindeer' ? '#854d0e' : '#166138';

  return (
    <group position={[0, -0.1, 0]}>
      {/* Ống tay áo */}
      <mesh castShadow>
        <cylinderGeometry args={[0.05, 0.06, 0.24, 8]} />
        <meshStandardMaterial color={armColor} roughness={0.7} />
      </mesh>
      {/* Găng tay bao ấm */}
      <mesh position={[0, -0.14, 0]} castShadow>
        <sphereGeometry args={[0.062, 8, 8]} />
        <meshStandardMaterial
          color={type === 'santa' ? '#1e293b' : '#f8ad1e'}
          roughness={0.6}
        />
      </mesh>
    </group>
  );
}

// Đôi chân theo từng nhân vật (cập nhật CanvasTexture thời gian thực khi có appearance)
export function LegMesh({
  type,
  side: _side,
  appearance,
}: {
  type: CharacterType;
  side: 'left' | 'right';
  appearance?: CharacterAppearance;
}) {
  const matRef = useRef<THREE.MeshStandardMaterial>(null);
  const legTex = useMemo(
    () => (appearance ? getLegCanvasTexture(appearance.bottom, appearance.skinTone) : null),
    [appearance?.bottom, appearance?.skinTone],
  );

  useEffect(() => {
    if (!matRef.current) return;
    matRef.current.map = legTex;
    matRef.current.needsUpdate = true;
  }, [legTex]);

  if (type === 'minecraft' || appearance) {
    return (
      <group position={[0, -0.21, 0]}>
        <mesh position={[0, 0, 0]} castShadow>
          <boxGeometry args={[0.13, 0.42, 0.13]} />
          <meshStandardMaterial
            ref={matRef}
            map={legTex ?? undefined}
            color={legTex ? '#ffffff' : '#1d4ed8'}
            roughness={0.8}
          />
        </mesh>
      </group>
    );
  }

  if (type === 'snowman') {
    // Người tuyết không có chân, đặt trụ ẩn nhẹ
    return null;
  }

  if (type === 'penguin') {
    // Bàn chân màng màu cam
    return (
      <group position={[0, -0.14, 0]}>
        <mesh position={[0, 0, 0.05]} castShadow>
          <boxGeometry args={[0.1, 0.03, 0.16]} />
          <meshStandardMaterial color="#ea580c" roughness={0.6} />
        </mesh>
      </group>
    );
  }

  const legColor =
    type === 'santa' ? '#dc2626' : type === 'reindeer' ? '#854d0e' : '#b11e31';
  const bootColor =
    type === 'santa' ? '#0f172a' : type === 'reindeer' ? '#713f12' : '#78350f';

  return (
    <group position={[0, -0.06, 0]}>
      {/* Ống quần */}
      <mesh position={[0, 0, 0]} castShadow>
        <cylinderGeometry args={[0.055, 0.06, 0.22, 8]} />
        <meshStandardMaterial color={legColor} roughness={0.7} />
      </mesh>
      {/* Đôi ủng / móng guốc */}
      <mesh position={[0, -0.12, 0.03]} castShadow>
        <boxGeometry args={[0.11, 0.07, 0.16]} />
        <meshStandardMaterial color={bootColor} roughness={0.4} />
      </mesh>
    </group>
  );
}

// ==========================================
// MÔ HÌNH VÀ VẬT PHẨM MINECRAFT (STEVE NOEL)
// ==========================================

export function MinecraftBody() {
  return (
    <group position={[0, 0, 0]}>
      {/* 1. Thân áo Steve Cyan (#00a8aa) chuẩn tỷ lệ 8x12x4 voxel */}
      <mesh position={[0, 0, 0]} castShadow>
        <boxGeometry args={[0.26, 0.42, 0.14]} />
        <meshStandardMaterial color="#00a8aa" roughness={0.8} />
      </mesh>

      {/* 2. Cổ áo chữ V màu da Steve */}
      <mesh position={[0, 0.16, 0.071]}>
        <planeGeometry args={[0.09, 0.09]} />
        <meshStandardMaterial color="#d79a6d" roughness={0.9} />
      </mesh>

      {/* 3. Thắt lưng Giáng Sinh pixel da đen */}
      <mesh position={[0, -0.15, 0.072]}>
        <planeGeometry args={[0.26, 0.06]} />
        <meshStandardMaterial color="#1e293b" roughness={0.7} />
      </mesh>
      {/* Mặt khóa thắt lưng vàng kim */}
      <mesh position={[0, -0.15, 0.073]}>
        <planeGeometry args={[0.07, 0.05]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.4} metalness={0.7} />
      </mesh>
    </group>
  );
}

export function MinecraftHead() {
  return (
    <group position={[0, 0, 0]}>
      {/* 1. Khối đầu vuông da Steve (8x8x8 voxel proportion) */}
      <mesh castShadow>
        <boxGeometry args={[0.28, 0.28, 0.28]} />
        <meshStandardMaterial color="#d79a6d" roughness={0.8} />
      </mesh>

      {/* 2. Tóc nâu khối hộp Minecraft (#4a2e18) */}
      {/* Đỉnh đầu và tóc mái */}
      <mesh position={[0, 0.11, 0]}>
        <boxGeometry args={[0.285, 0.08, 0.285]} />
        <meshStandardMaterial color="#4a2e18" roughness={0.9} />
      </mesh>
      {/* Tóc mai và gáy */}
      <mesh position={[0, 0.02, -0.01]}>
        <boxGeometry args={[0.285, 0.16, 0.27]} />
        <meshStandardMaterial color="#4a2e18" roughness={0.9} />
      </mesh>

      {/* 3. Chi tiết khuôn mặt Steve pixel art */}
      {/* Mắt trái: Nền trắng + con ngươi tím xanh */}
      <mesh position={[-0.065, -0.01, 0.141]}>
        <planeGeometry args={[0.045, 0.03]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh position={[-0.052, -0.01, 0.142]}>
        <planeGeometry args={[0.025, 0.03]} />
        <meshBasicMaterial color="#3b4b8a" />
      </mesh>

      {/* Mắt phải: Nền trắng + con ngươi tím xanh */}
      <mesh position={[0.065, -0.01, 0.141]}>
        <planeGeometry args={[0.045, 0.03]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0.052, -0.01, 0.142]}>
        <planeGeometry args={[0.025, 0.03]} />
        <meshBasicMaterial color="#3b4b8a" />
      </mesh>

      {/* Mũi pixel */}
      <mesh position={[0, -0.03, 0.141]}>
        <planeGeometry args={[0.045, 0.03]} />
        <meshBasicMaterial color="#b8754b" />
      </mesh>

      {/* Miệng / Ria mép Steve */}
      <mesh position={[0, -0.075, 0.141]}>
        <planeGeometry args={[0.09, 0.025]} />
        <meshBasicMaterial color="#4a2e18" />
      </mesh>

      {/* 4. Mũ Noel phong cách Voxel Giáng Sinh (Blocky Santa Hat) */}
      {/* Vành lông trắng khối hộp */}
      <mesh position={[0, 0.15, 0]}>
        <boxGeometry args={[0.31, 0.065, 0.31]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.9} />
      </mesh>
      {/* Thân mũ đỏ lập phương */}
      <mesh position={[0, 0.22, -0.02]}>
        <boxGeometry args={[0.24, 0.09, 0.24]} />
        <meshStandardMaterial color="#dc2626" roughness={0.7} />
      </mesh>
      {/* Chóp mũ đỏ rủ về sau */}
      <mesh position={[0, 0.22, -0.14]} rotation={[0.4, 0, 0]}>
        <boxGeometry args={[0.14, 0.09, 0.14]} />
        <meshStandardMaterial color="#b91c1c" roughness={0.7} />
      </mesh>
      {/* Quả cầu bông chóp mũ lập phương */}
      <mesh position={[0, 0.17, -0.22]}>
        <boxGeometry args={[0.075, 0.075, 0.075]} />
        <meshStandardMaterial color="#ffffff" roughness={0.8} />
      </mesh>
    </group>
  );
}

export function MinecraftDiamondPickaxe() {
  return (
    <group position={[0, -0.18, 0.14]} rotation={[0.85, -0.3, 0.2]}>
      {/* Cán cúp bằng gỗ sồi pixel (#78350f) */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[0.03, 0.36, 0.03]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} />
      </mesh>

      {/* Đầu cúp kim cương cong hình mỏ neo */}
      <group position={[0, 0.16, 0]}>
        {/* Khối chốt ở đỉnh cán */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[0.07, 0.045, 0.038]} />
          <meshStandardMaterial color="#0284c7" roughness={0.3} metalness={0.5} />
        </mesh>
        {/* Mỏ cuốc trái (voxel bậc thang) */}
        <mesh position={[-0.05, 0.02, 0]}>
          <boxGeometry args={[0.05, 0.04, 0.035]} />
          <meshStandardMaterial color="#06b6d4" roughness={0.2} metalness={0.6} />
        </mesh>
        <mesh position={[-0.09, -0.01, 0]}>
          <boxGeometry args={[0.05, 0.04, 0.035]} />
          <meshStandardMaterial color="#22d3ee" emissive="#0891b2" emissiveIntensity={0.2} roughness={0.2} metalness={0.7} />
        </mesh>
        <mesh position={[-0.12, -0.05, 0]}>
          <boxGeometry args={[0.04, 0.05, 0.035]} />
          <meshStandardMaterial color="#38bdf8" roughness={0.2} metalness={0.7} />
        </mesh>

        {/* Mỏ cuốc phải (voxel bậc thang) */}
        <mesh position={[0.05, 0.02, 0]}>
          <boxGeometry args={[0.05, 0.04, 0.035]} />
          <meshStandardMaterial color="#06b6d4" roughness={0.2} metalness={0.6} />
        </mesh>
        <mesh position={[0.09, -0.01, 0]}>
          <boxGeometry args={[0.05, 0.04, 0.035]} />
          <meshStandardMaterial color="#22d3ee" emissive="#0891b2" emissiveIntensity={0.2} roughness={0.2} metalness={0.7} />
        </mesh>
        <mesh position={[0.12, -0.05, 0]}>
          <boxGeometry args={[0.04, 0.05, 0.035]} />
          <meshStandardMaterial color="#38bdf8" roughness={0.2} metalness={0.7} />
        </mesh>
      </group>
    </group>
  );
}

// ==========================================
// MODULAR WARDROBE SOCKETS & CALIBRATED ITEMS
// ==========================================

export function TorsoMesh({ appearance }: { appearance: CharacterAppearance }) {
  const matRef = useRef<THREE.MeshStandardMaterial>(null);
  const torsoTex = useMemo(
    () => getTorsoCanvasTexture(appearance.top, appearance.skinTone),
    [appearance.top, appearance.skinTone],
  );

  useEffect(() => {
    if (!matRef.current) return;
    matRef.current.map = torsoTex;
    matRef.current.needsUpdate = true;
  }, [torsoTex]);

  return (
    <group>
      <mesh position={[0, 0, 0]} castShadow>
        <boxGeometry args={[0.26, 0.42, 0.14]} />
        <meshStandardMaterial
          ref={matRef}
          map={torsoTex ?? undefined}
          color={torsoTex ? '#ffffff' : '#b11e31'}
          roughness={0.82}
        />
      </mesh>
      {appearance.bottom === 'voxel_skirt' && <VoxelSkirtSubMesh />}
    </group>
  );
}

export function VoxelSkirtSubMesh() {
  return (
    <group position={[0, -0.22, 0]}>
      <mesh castShadow>
        <boxGeometry args={[0.31, 0.14, 0.21]} />
        <meshStandardMaterial color="#991b1b" roughness={0.8} />
      </mesh>
      <mesh position={[0, -0.06, 0]}>
        <boxGeometry args={[0.32, 0.035, 0.22]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.9} />
      </mesh>
    </group>
  );
}

export function NeckScarfSocketMesh() {
  return (
    <group position={[0, 0.21, 0]}>
      <mesh>
        <boxGeometry args={[0.28, 0.065, 0.18]} />
        <meshStandardMaterial color="#dc2626" roughness={0.8} />
      </mesh>
      <mesh position={[0.06, -0.1, 0.095]} rotation={[-0.08, 0, 0.06]}>
        <boxGeometry args={[0.07, 0.16, 0.03]} />
        <meshStandardMaterial color="#166138" roughness={0.8} />
      </mesh>
    </group>
  );
}

export function HairSubMesh({
  hairStyle,
  hairColor,
}: {
  hairStyle: HairStyleId;
  hairColor: HairColorId;
}) {
  if (hairStyle === 'none') return null;
  const color = HAIR_COLORS[hairColor];

  return (
    <group>
      {/* Đỉnh tóc */}
      <mesh position={[0, 0.115, 0]}>
        <boxGeometry args={[0.29, 0.075, 0.29]} />
        <meshStandardMaterial color={color} roughness={0.88} />
      </mesh>
      {/* Tóc sau gáy */}
      <mesh position={[0, 0.01, -0.025]}>
        <boxGeometry args={[0.29, 0.19, 0.25]} />
        <meshStandardMaterial color={color} roughness={0.88} />
      </mesh>
      {hairStyle === 'parted' && (
        <>
          <mesh position={[-0.075, 0.07, 0.142]}>
            <boxGeometry args={[0.12, 0.06, 0.03]} />
            <meshStandardMaterial color={color} roughness={0.88} />
          </mesh>
          <mesh position={[0.085, 0.08, 0.142]}>
            <boxGeometry args={[0.09, 0.045, 0.03]} />
            <meshStandardMaterial color={color} roughness={0.88} />
          </mesh>
        </>
      )}
      {hairStyle === 'bob' && (
        <>
          <mesh position={[-0.148, -0.04, 0.01]}>
            <boxGeometry args={[0.04, 0.24, 0.25]} />
            <meshStandardMaterial color={color} roughness={0.88} />
          </mesh>
          <mesh position={[0.148, -0.04, 0.01]}>
            <boxGeometry args={[0.04, 0.24, 0.25]} />
            <meshStandardMaterial color={color} roughness={0.88} />
          </mesh>
        </>
      )}
    </group>
  );
}

export function HeadHatSocketMesh({
  hat,
  hatTipRef,
}: {
  hat: HatSlotId;
  hatTipRef?: React.RefObject<THREE.Group | null>;
}) {
  if (hat === 'none') return null;

  if (hat === 'santa_hat') {
    return (
      <group>
        <mesh position={[0, 0.155, 0]} castShadow>
          <boxGeometry args={[0.315, 0.065, 0.315]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.225, -0.02]} castShadow>
          <boxGeometry args={[0.24, 0.09, 0.24]} />
          <meshStandardMaterial color="#dc2626" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.22, -0.14]} rotation={[0.4, 0, 0]} castShadow>
          <boxGeometry args={[0.14, 0.09, 0.14]} />
          <meshStandardMaterial color="#b91c1c" roughness={0.7} />
        </mesh>
        <group ref={hatTipRef} position={[0, 0.17, -0.22]}>
          <mesh>
            <boxGeometry args={[0.075, 0.075, 0.075]} />
            <meshStandardMaterial color="#ffffff" roughness={0.8} />
          </mesh>
        </group>
      </group>
    );
  }

  if (hat === 'beanie') {
    return (
      <group>
        <mesh position={[0, 0.15, 0]} castShadow>
          <boxGeometry args={[0.31, 0.07, 0.31]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.88} />
        </mesh>
        <mesh position={[0, 0.21, 0]} castShadow>
          <boxGeometry args={[0.27, 0.09, 0.27]} />
          <meshStandardMaterial color="#166138" roughness={0.8} />
        </mesh>
        <group ref={hatTipRef} position={[0, 0.28, 0]}>
          <mesh>
            <sphereGeometry args={[0.048, 8, 8]} />
            <meshStandardMaterial color="#f8ad1e" roughness={0.7} />
          </mesh>
        </group>
      </group>
    );
  }

  // Tai tuần lộc (reindeer_antlers)
  return (
    <group position={[0, 0.16, 0]}>
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[0.3, 0.035, 0.05]} />
        <meshStandardMaterial color="#b11e31" roughness={0.6} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.11, 0.09, 0]} rotation={[0, 0, side * 0.22]}>
          <mesh>
            <boxGeometry args={[0.035, 0.16, 0.035]} />
            <meshStandardMaterial color="#78350f" roughness={0.8} />
          </mesh>
          <mesh position={[side * 0.04, 0.03, 0]} rotation={[0, 0, side * 0.65]}>
            <boxGeometry args={[0.025, 0.09, 0.025]} />
            <meshStandardMaterial color="#78350f" roughness={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function ModularHeadMesh({
  appearance,
  hatTipRef,
}: {
  appearance: CharacterAppearance;
  hatTipRef: React.RefObject<THREE.Group | null>;
}) {
  const faceMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const faceTex = useMemo(
    () => getHeadFaceCanvasTexture(appearance.skinTone, appearance.hairColor),
    [appearance.skinTone, appearance.hairColor],
  );

  useEffect(() => {
    if (!faceMatRef.current) return;
    faceMatRef.current.map = faceTex;
    faceMatRef.current.needsUpdate = true;
  }, [faceTex]);

  return (
    <group>
      <mesh castShadow>
        <boxGeometry args={[0.28, 0.28, 0.28]} />
        <meshStandardMaterial color={SKIN_TONE_COLORS[appearance.skinTone]} roughness={0.8} />
      </mesh>
      <mesh position={[0, 0, 0.141]}>
        <planeGeometry args={[0.275, 0.275]} />
        <meshBasicMaterial ref={faceMatRef} map={faceTex ?? undefined} color="#ffffff" />
      </mesh>
      <HairSubMesh hairStyle={appearance.hairStyle} hairColor={appearance.hairColor} />
      <HeadHatSocketMesh hat={appearance.hat} hatTipRef={hatTipRef} />
    </group>
  );
}

export function CandyCaneItemMesh() {
  return (
    <group>
      {/* Gậy kẹo kim cương Giáng Sinh */}
      <mesh position={[0, 0.15, 0]} castShadow>
        <boxGeometry args={[0.035, 0.3, 0.035]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.35} />
      </mesh>
      {[0.05, 0.14, 0.23].map((y, idx) => (
        <mesh key={idx} position={[0, y, 0]} castShadow>
          <boxGeometry args={[0.038, 0.04, 0.038]} />
          <meshStandardMaterial color={idx % 2 === 0 ? '#dc2626' : '#38bdf8'} roughness={0.3} />
        </mesh>
      ))}
      <mesh position={[0, 0.31, 0.045]} rotation={[0.45, 0, 0]} castShadow>
        <boxGeometry args={[0.038, 0.04, 0.1]} />
        <meshStandardMaterial color="#dc2626" roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.28, 0.085]} castShadow>
        <boxGeometry args={[0.038, 0.05, 0.038]} />
        <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.3} roughness={0.2} />
      </mesh>
    </group>
  );
}

export function SparklerItemMesh() {
  return (
    <group>
      <mesh position={[0, 0.14, 0]} castShadow>
        <cylinderGeometry args={[0.012, 0.014, 0.28, 8]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.28, 0]}>
        <octahedronGeometry args={[0.055, 0]} />
        <meshStandardMaterial color="#fde047" emissive="#f59e0b" emissiveIntensity={2.0} roughness={0.2} />
      </mesh>
    </group>
  );
}

export function GiftBoxItemMesh() {
  return (
    <group>
      <mesh castShadow>
        <boxGeometry args={[0.24, 0.2, 0.22]} />
        <meshStandardMaterial color="#dc2626" roughness={0.55} />
      </mesh>
      <mesh>
        <boxGeometry args={[0.25, 0.045, 0.23]} />
        <meshStandardMaterial color="#f8ad1e" metalness={0.4} roughness={0.3} />
      </mesh>
      <mesh>
        <boxGeometry args={[0.045, 0.21, 0.23]} />
        <meshStandardMaterial color="#f8ad1e" metalness={0.4} roughness={0.3} />
      </mesh>
    </group>
  );
}

export function SnowballItemMesh({
  isChargingSnowball = false,
  snowballCharge = 0,
}: {
  isChargingSnowball?: boolean;
  snowballCharge?: number;
}) {
  const chargeColor =
    snowballCharge >= 0.8 ? '#f43f5e' : snowballCharge >= 0.45 ? '#fbbf24' : '#38bdf8';
  const radius = isChargingSnowball ? 0.08 + snowballCharge * 0.07 : 0.085;

  return (
    <group>
      <mesh castShadow>
        <sphereGeometry args={[radius, 14, 14]} />
        <meshStandardMaterial
          color="#f8fafc"
          emissive={isChargingSnowball ? chargeColor : '#000000'}
          emissiveIntensity={isChargingSnowball ? snowballCharge * 0.85 : 0}
          roughness={0.75}
        />
      </mesh>
      {isChargingSnowball && (
        <mesh>
          <sphereGeometry args={[radius * (1.28 + snowballCharge * 0.35), 14, 14]} />
          <meshBasicMaterial
            color={chargeColor}
            transparent
            opacity={0.22 + snowballCharge * 0.38}
            depthWrite={false}
          />
        </mesh>
      )}
    </group>
  );
}

export function CalibratedHeldItem({
  item,
  scale = 1,
  isChargingSnowball = false,
  snowballCharge = 0,
}: {
  item: Exclude<HeldItemId, null>;
  scale?: number;
  isChargingSnowball?: boolean;
  snowballCharge?: number;
}) {
  const measureRef = useRef<THREE.Group>(null);
  const [boxOffset, setBoxOffset] = useState<[number, number, number]>([0, 0, 0]);
  const grip = ITEM_GRIP_CONFIG[item];

  useLayoutEffect(() => {
    if (!measureRef.current) return;
    const offset = computeBox3GripOffset(measureRef.current, grip.gripAnchor);
    setBoxOffset(offset);
  }, [item, grip.gripAnchor]);

  return (
    <group
      position={grip.position}
      rotation={grip.rotation}
      scale={[grip.scale * scale, grip.scale * scale, grip.scale * scale]}
    >
      <group position={boxOffset}>
        <group ref={measureRef}>
          {item === 'candy_cane' && <CandyCaneItemMesh />}
          {item === 'snowball' && (
            <SnowballItemMesh
              isChargingSnowball={isChargingSnowball}
              snowballCharge={snowballCharge}
            />
          )}
          {item === 'sparkler' && <SparklerItemMesh />}
          {item === 'gift_box' && <GiftBoxItemMesh />}
        </group>
      </group>
    </group>
  );
}
