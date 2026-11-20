'use client';

import React from 'react';
import * as THREE from 'three';

const SHARED_UNIT_BOX_GEO = new THREE.BoxGeometry(1, 1, 1);
const SHARED_BOW_KNOT_GEO = new THREE.SphereGeometry(0.04, 12, 12);
const SHARED_BOW_LOOP_MAIN_GEO = new THREE.TorusGeometry(0.045, 0.016, 10, 20);
const SHARED_BOW_LOOP_CROSS_GEO = new THREE.TorusGeometry(0.038, 0.014, 8, 16);
const ribbonMaterialCache = new Map<string, THREE.MeshStandardMaterial>();
const boxMaterialCache = new Map<string, THREE.MeshStandardMaterial>();

function getRibbonMaterial(color: string): THREE.MeshStandardMaterial {
  let mat = ribbonMaterialCache.get(color);
  if (!mat) {
    mat = new THREE.MeshStandardMaterial({ color, roughness: 0.24, metalness: 0.48 });
    ribbonMaterialCache.set(color, mat);
  }
  return mat;
}

function getBoxMaterial(color: string, roughness = 0.32, metalness = 0.12): THREE.MeshStandardMaterial {
  const key = `${color}-${roughness}-${metalness}`;
  let mat = boxMaterialCache.get(key);
  if (!mat) {
    mat = new THREE.MeshStandardMaterial({ color, roughness, metalness });
    boxMaterialCache.set(key, mat);
  }
  return mat;
}

interface FancyBoxProps {
  position: [number, number, number];
  size: [number, number, number];
  rotationY?: number;
  tilt?: [number, number, number];
  boxColor: string;
  lidColor?: string;
  ribbonColor: string;
}

/**
 * 3D Ribbon Bow with twin loops and center knot (dùng chung GPU geometry & material)
 */
function RibbonBow({ color, scale = 1 }: { color: string; scale?: number }) {
  const mat = getRibbonMaterial(color);
  return (
    <group scale={[scale, scale, scale]}>
      <mesh position={[0, 0.025, 0]} geometry={SHARED_BOW_KNOT_GEO} material={mat} castShadow />
      <mesh position={[-0.055, 0.045, 0]} rotation={[0, 0, Math.PI / 5]} geometry={SHARED_BOW_LOOP_MAIN_GEO} material={mat} castShadow />
      <mesh position={[0.055, 0.045, 0]} rotation={[0, 0, -Math.PI / 5]} geometry={SHARED_BOW_LOOP_MAIN_GEO} material={mat} castShadow />
      <mesh position={[0, 0.04, -0.045]} rotation={[Math.PI / 5, Math.PI / 2, 0]} geometry={SHARED_BOW_LOOP_CROSS_GEO} material={mat} castShadow />
      <mesh position={[0, 0.04, 0.045]} rotation={[-Math.PI / 5, Math.PI / 2, 0]} geometry={SHARED_BOW_LOOP_CROSS_GEO} material={mat} castShadow />
    </group>
  );
}

/**
 * Detailed Gift Box with separate overhanging lid & 3D bow
 */
function FancyGiftBox({
  position,
  size,
  rotationY = 0,
  tilt = [0, 0, 0],
  boxColor,
  lidColor,
  ribbonColor,
}: FancyBoxProps) {
  const [w, h, d] = size;
  const lidH = Math.max(0.06, h * 0.22);
  const bodyH = h - lidH * 0.5;
  const ribbonW = Math.min(w, d) * 0.16;
  const actualLidColor = lidColor || boxColor;

  const bodyMat = getBoxMaterial(boxColor, 0.32, 0.12);
  const lidMat = getBoxMaterial(actualLidColor, 0.28, 0.15);
  const strapMat = getRibbonMaterial(ribbonColor);

  return (
    <group position={position} rotation={[tilt[0], rotationY + tilt[1], tilt[2]]}>
      {/* Main Box Body */}
      <mesh position={[0, bodyH / 2, 0]} scale={[w, bodyH, d]} geometry={SHARED_UNIT_BOX_GEO} material={bodyMat} castShadow receiveShadow />

      {/* Overhanging Box Lid */}
      <mesh position={[0, h - lidH / 2, 0]} scale={[w * 1.06, lidH, d * 1.06]} geometry={SHARED_UNIT_BOX_GEO} material={lidMat} castShadow receiveShadow />

      {/* Ribbon Strap Z */}
      <mesh position={[0, h / 2, 0]} scale={[w * 1.075, h + 0.006, ribbonW]} geometry={SHARED_UNIT_BOX_GEO} material={strapMat} castShadow />

      {/* Ribbon Strap X */}
      <mesh position={[0, h / 2, 0]} scale={[ribbonW, h + 0.006, d * 1.075]} geometry={SHARED_UNIT_BOX_GEO} material={strapMat} castShadow />

      {/* 3D Ribbon Bow on Top */}
      <group position={[0, h, 0]}>
        <RibbonBow color={ribbonColor} scale={Math.min(w, d) * 2.1} />
      </group>
    </group>
  );
}

/**
 * Round Cylindrical Hatbox / Festive Drum Gift
 */
function RoundDrumGift({
  position,
  radius = 0.24,
  height = 0.34,
  bodyColor = '#2563eb',
  lidColor = '#1d4ed8',
  ribbonColor = '#fbbf24',
}: {
  position: [number, number, number];
  radius?: number;
  height?: number;
  bodyColor?: string;
  lidColor?: string;
  ribbonColor?: string;
}) {
  const lidH = height * 0.22;
  return (
    <group position={position}>
      {/* Cylinder Body */}
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius, height, 32]} />
        <meshStandardMaterial color={bodyColor} roughness={0.3} metalness={0.18} />
      </mesh>

      {/* Cylinder Lid */}
      <mesh position={[0, height - lidH / 2 + 0.01, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[radius * 1.06, radius * 1.06, lidH, 32]} />
        <meshStandardMaterial color={lidColor} roughness={0.25} metalness={0.2} />
      </mesh>

      {/* Gold Horizontal Trim Ring */}
      <mesh position={[0, height * 0.42, 0]}>
        <cylinderGeometry args={[radius * 1.02, radius * 1.02, 0.035, 32]} />
        <meshStandardMaterial color={ribbonColor} roughness={0.2} metalness={0.6} />
      </mesh>

      {/* Crossed Ribbon Strips on Lid */}
      <mesh position={[0, height + 0.012, 0]}>
        <boxGeometry args={[radius * 2.1, 0.015, 0.055]} />
        <meshStandardMaterial color={ribbonColor} roughness={0.2} metalness={0.5} />
      </mesh>
      <mesh position={[0, height + 0.012, 0]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[radius * 2.1, 0.015, 0.055]} />
        <meshStandardMaterial color={ribbonColor} roughness={0.2} metalness={0.5} />
      </mesh>

      {/* Top Bow */}
      <group position={[0, height + 0.015, 0]}>
        <RibbonBow color={ribbonColor} scale={radius * 3.8} />
      </group>
    </group>
  );
}

/**
 * Hexagonal Jewel Treasure Gift Box
 */
function HexagonalGift({
  position,
  radius = 0.22,
  height = 0.28,
  rotationY = 0.4,
  bodyColor = '#9333ea',
  lidColor = '#fde047',
  ribbonColor = '#f43f5e',
}: {
  position: [number, number, number];
  radius?: number;
  height?: number;
  rotationY?: number;
  bodyColor?: string;
  lidColor?: string;
  ribbonColor?: string;
}) {
  const lidH = height * 0.24;
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius, height, 6]} />
        <meshStandardMaterial color={bodyColor} roughness={0.28} metalness={0.25} />
      </mesh>
      <mesh position={[0, height - lidH / 2 + 0.01, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[radius * 1.07, radius * 1.07, lidH, 6]} />
        <meshStandardMaterial color={lidColor} roughness={0.22} metalness={0.45} />
      </mesh>
      <group position={[0, height + 0.015, 0]}>
        <RibbonBow color={ribbonColor} scale={radius * 3.6} />
      </group>
    </group>
  );
}

function GroundBaubles() {
  return (
    <group>
      {/* Large Golden Glowing Bauble */}
      <mesh position={[0.42, 0.09, 0.88]} castShadow>
        <sphereGeometry args={[0.09, 20, 20]} />
        <meshStandardMaterial
          color="#fbbf24"
          emissive="#f59e0b"
          emissiveIntensity={0.35}
          roughness={0.15}
          metalness={0.85}
        />
      </mesh>
      {/* Ruby Red Metallic Bauble */}
      <mesh position={[-0.38, 0.075, 0.92]} castShadow>
        <sphereGeometry args={[0.075, 20, 20]} />
        <meshStandardMaterial
          color="#ef4444"
          emissive="#dc2626"
          emissiveIntensity={0.25}
          roughness={0.15}
          metalness={0.8}
        />
      </mesh>
      {/* Cyan Ice Bauble */}
      <mesh position={[0.18, 0.065, 1.02]} castShadow>
        <sphereGeometry args={[0.065, 18, 18]} />
        <meshStandardMaterial
          color="#38bdf8"
          emissive="#0284c7"
          emissiveIntensity={0.25}
          roughness={0.18}
          metalness={0.75}
        />
      </mesh>
    </group>
  );
}

export const GiftBoxes = React.memo(function GiftBoxes() {
  return (
    <group>
      {/* 1. Stacked Double-Tier Gift Tower (Right-Front) */}
      <FancyGiftBox
        position={[0.82, 0, 0.56]}
        size={[0.48, 0.38, 0.46]}
        rotationY={0.35}
        boxColor="#dc2626"
        lidColor="#b91c1c"
        ribbonColor="#fbbf24"
      />
      <FancyGiftBox
        position={[0.82, 0.38, 0.56]}
        size={[0.3, 0.25, 0.3]}
        rotationY={0.95}
        boxColor="#fef08a"
        lidColor="#fde047"
        ribbonColor="#dc2626"
      />

      {/* 2. Emerald & White Luxury Present (Left-Front) */}
      <FancyGiftBox
        position={[-0.86, 0, 0.52]}
        size={[0.52, 0.34, 0.48]}
        rotationY={-0.42}
        boxColor="#059669"
        lidColor="#047857"
        ribbonColor="#f8fafc"
      />

      {/* 3. Round Royal Blue & Gold Hatbox / Drum Gift (Front-Left Inner) */}
      <RoundDrumGift
        position={[-0.45, 0, 0.78]}
        radius={0.21}
        height={0.3}
        bodyColor="#2563eb"
        lidColor="#1d4ed8"
        ribbonColor="#fbbf24"
      />

      {/* 4. Hexagonal Purple & Gold Jewel Gift (Front-Right Inner) */}
      <HexagonalGift
        position={[0.46, 0, 0.68]}
        radius={0.19}
        height={0.25}
        rotationY={0.5}
        bodyColor="#9333ea"
        lidColor="#fbbf24"
        ribbonColor="#f43f5e"
      />

      {/* 5. Cute Mini 3D Snowman Buddy (Right Side) */}

      {/* 6. Tall Golden & Crimson Gift Box (Back-Right) */}
      <FancyGiftBox
        position={[0.68, 0, -0.68]}
        size={[0.42, 0.5, 0.42]}
        rotationY={0.75}
        boxColor="#d97706"
        lidColor="#b45309"
        ribbonColor="#fef08a"
      />

      {/* 7. Rose Pink & Gold Gift Box (Left Side) */}
      <FancyGiftBox
        position={[-1.08, 0, -0.15]}
        size={[0.38, 0.3, 0.38]}
        rotationY={0.28}
        boxColor="#e11d48"
        lidColor="#be123c"
        ribbonColor="#fde047"
      />

      {/* 8. Midnight Navy & Gold Gift Box (Back-Left) */}
      <FancyGiftBox
        position={[-0.65, 0, -0.72]}
        size={[0.44, 0.34, 0.44]}
        rotationY={-0.6}
        boxColor="#1e293b"
        lidColor="#334155"
        ribbonColor="#fbbf24"
      />

      {/* 9. Festive Glowing Metallic Baubles on the Ground */}
      <GroundBaubles />
    </group>
  );
});
