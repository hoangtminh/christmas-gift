'use client';

import React, { Suspense, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { getSnowGroundElevation } from './snowTerrain';
import { PlaygroundDecorationData } from '@/hooks/useMultiplayer';
import {
  PLAYGROUND_DECORATIONS,
  PlaygroundDecorationType,
  getPlaygroundDecorationConfig,
} from '@/lib/playgroundDecorations';
import { ForwardDecorPlacementState } from '@/context/PlaygroundContext';

const BRICK_STONE_SLOTS = [
  { zOffset: -0.56, rotY: 0.014, width: 0.88, depth: 0.4, color: '#6b6058' },
  { zOffset: 0.0, rotY: -0.012, width: 0.86, depth: 0.4, color: '#73675f' },
  { zOffset: 0.56, rotY: 0.01, width: 0.88, depth: 0.4, color: '#665c54' },
] as const;

const BRICK_UNIT_BOX_GEO = new THREE.BoxGeometry(1, 1, 1);
const BRICK_BASE_MATERIAL = new THREE.MeshStandardMaterial({
  color: '#524841',
  roughness: 0.9,
  metalness: 0.04,
});
const BRICK_TOP_MATERIALS = BRICK_STONE_SLOTS.map(
  (s) =>
    new THREE.MeshStandardMaterial({
      color: s.color,
      roughness: 0.85,
      metalness: 0.05,
    }),
);

/**
 * Block 3 viên gạch chữ nhật phẳng xếp nối tiếp nhau dọc lối đi,
 * cạnh dài song song nhau và cách nhau khoảng ngắn 0.16m giống đường đá lát.
 */
export const BrickPathBlockMesh = React.memo(function BrickPathBlockMesh({
  worldX,
  worldZ,
  rotationY = 0,
  scale = 1,
}: {
  worldX?: number;
  worldZ?: number;
  rotationY?: number;
  scale?: number;
  showContactShadow?: boolean;
}) {
  const hasWorldPos = typeof worldX === 'number' && typeof worldZ === 'number';
  const centerY = hasWorldPos ? getSnowGroundElevation(worldX, worldZ) : 0;
  const cosR = Math.cos(rotationY);
  const sinR = Math.sin(rotationY);

  return (
    <group name="brick-path-block">
      {BRICK_STONE_SLOTS.map((brick, idx) => {
        let localY = 0;
        if (hasWorldPos) {
          const bz = brick.zOffset * scale;
          const sampleX = worldX + bz * sinR;
          const sampleZ = worldZ + bz * cosR;
          localY = (getSnowGroundElevation(sampleX, sampleZ) - centerY) / Math.max(0.01, scale);
        }

        return (
          <group
            key={`brick-${idx}`}
            position={[0, localY, brick.zOffset]}
            rotation={[0, brick.rotY, 0]}
          >
            {/* Viền chân gạch tối hơn nhẹ giúp khối gạch nổi khối & đổ bóng thật xuống nền tuyết */}
            <mesh
              position={[0, 0.014, 0]}
              scale={[brick.width, 0.036, brick.depth]}
              geometry={BRICK_UNIT_BOX_GEO}
              material={BRICK_BASE_MATERIAL}
              castShadow
              receiveShadow
            />
            {/* Mặt gạch phẳng trên cùng hơi vát nhỏ tạo cảm giác bo cạnh */}
            <mesh
              position={[0, 0.036, 0]}
              scale={[brick.width - 0.035, 0.026, brick.depth - 0.03]}
              geometry={BRICK_UNIT_BOX_GEO}
              material={BRICK_TOP_MATERIALS[idx]}
              castShadow
              receiveShadow
            />
          </group>
        );
      })}
    </group>
  );
});

function NormalizedGltfDecor({
  modelUrl,
  targetHeight,
  warmLightColor,
  warmLightY,
}: {
  modelUrl: string;
  targetHeight: number;
  warmLightColor?: string;
  warmLightY?: number;
  showContactShadow?: boolean;
}) {
  const gltf = useGLTF(modelUrl, '/draco/gltf/');

  const { clonedScene, scale, offset } = useMemo(() => {
    const clone = gltf.scene.clone(true);
    clone.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const h = Math.max(size.y, 0.01);
    const s = targetHeight / h;

    clone.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });

    return {
      clonedScene: clone,
      scale: s,
      offset: [-center.x * s, -box.min.y * s, -center.z * s] as [number, number, number],
    };
  }, [gltf.scene, targetHeight]);

  return (
    <group>
      <group position={offset} scale={[scale, scale, scale]}>
        <primitive object={clonedScene} />
      </group>
      {warmLightColor && (
        <pointLight
          position={[0, warmLightY ?? targetHeight * 0.78, 0]}
          intensity={1.35}
          color={warmLightColor}
          distance={4.0}
          decay={2.0}
        />
      )}
    </group>
  );
}

export function DecorationModel({
  type,
  worldX,
  worldZ,
  rotationY = 0,
  scale = 1,
  showContactShadow = true,
  allowDynamicLight = true,
}: {
  type: PlaygroundDecorationType | string;
  worldX?: number;
  worldZ?: number;
  rotationY?: number;
  scale?: number;
  showContactShadow?: boolean;
  allowDynamicLight?: boolean;
}) {
  const cfg = getPlaygroundDecorationConfig(type);
  if (cfg.id === 'path_block') {
    return (
      <BrickPathBlockMesh
        worldX={worldX}
        worldZ={worldZ}
        rotationY={rotationY}
        scale={scale}
        showContactShadow={showContactShadow}
      />
    );
  }

  const warmLightColor = allowDynamicLight
    ? cfg.id === 'street_lamp'
      ? '#fde047'
      : cfg.id === 'fireplace'
        ? '#fb923c'
        : undefined
    : undefined;
  const warmLightY =
    cfg.id === 'street_lamp' ? cfg.targetHeight * 0.85 : cfg.targetHeight * 0.35;

  return (
    <Suspense fallback={null}>
      <NormalizedGltfDecor
        modelUrl={cfg.modelUrl}
        targetHeight={cfg.targetHeight}
        warmLightColor={warmLightColor}
        warmLightY={warmLightY}
        showContactShadow={showContactShadow}
      />
    </Suspense>
  );
}

export interface PlaygroundDecorationsProps {
  decorations: PlaygroundDecorationData[];
  canDecorate: boolean;
  isDecorateMode: boolean;
  isDeleteMode: boolean;
  heldDecorType?: PlaygroundDecorationType | null;
  forwardPlacementRef?: React.MutableRefObject<ForwardDecorPlacementState | null>;
  selectedType: PlaygroundDecorationType;
  selectedRotationY: number;
  onPlaceDecoration?: (x: number, y: number, z: number) => void;
  onRemoveDecoration: (id: string) => void;
}

function ForwardDecorGhostPreview({
  heldDecorType,
  selectedRotationY,
  forwardPlacementRef,
}: {
  heldDecorType: PlaygroundDecorationType;
  selectedRotationY: number;
  forwardPlacementRef: React.MutableRefObject<ForwardDecorPlacementState | null>;
}) {
  const ghostGroupRef = useRef<THREE.Group>(null);
  const ringMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const cfg = useMemo(() => getPlaygroundDecorationConfig(heldDecorType), [heldDecorType]);
  const ringInner = Math.max(0.28, (cfg.ghostRadius ?? cfg.footprintRadius) * 0.85);
  const ringOuter = ringInner + 0.11;

  useFrame((state) => {
    const spot = forwardPlacementRef.current;
    if (!ghostGroupRef.current) return;
    if (!spot) {
      ghostGroupRef.current.visible = false;
      return;
    }
    ghostGroupRef.current.visible = true;
    ghostGroupRef.current.position.set(spot.x, spot.y, spot.z);
    if (ringMatRef.current) {
      ringMatRef.current.color.set(spot.valid ? '#22c55e' : '#ef4444');
      ringMatRef.current.opacity = 0.65 + Math.sin(state.clock.getElapsedTime() * 5) * 0.2;
    }
  });

  return (
    <group ref={ghostGroupRef} rotation={[0, selectedRotationY, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.032, 0]}>
        <ringGeometry args={[ringInner, ringOuter, 28]} />
        <meshBasicMaterial
          ref={ringMatRef}
          color="#22c55e"
          transparent
          opacity={0.8}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <DecorationModel type={heldDecorType} rotationY={selectedRotationY} showContactShadow={false} />
    </group>
  );
}

export const PlaygroundDecorations = React.memo(function PlaygroundDecorations({
  decorations,
  canDecorate,
  isDecorateMode,
  isDeleteMode,
  heldDecorType = null,
  forwardPlacementRef,
  selectedRotationY,
  onRemoveDecoration,
}: PlaygroundDecorationsProps) {
  let dynamicLightCount = 0;
  return (
    <group>
      {/* Danh sách đồ trang trí & block gạch lối đi đã đặt trên sân tuyết */}
      {decorations.map((item) => {
        const y = getSnowGroundElevation(item.x, item.z);
        const cfg = getPlaygroundDecorationConfig(item.type);
        const isLightSource = cfg.id === 'street_lamp' || cfg.id === 'fireplace';
        const allowDynamicLight = isLightSource && dynamicLightCount < 4;
        if (allowDynamicLight) dynamicLightCount++;
        const baseRadius = cfg.ghostRadius ?? cfg.footprintRadius;
        const deleteInner = Math.max(0.35, baseRadius * 0.72);
        return (
          <group
            key={item.id}
            position={[item.x, y, item.z]}
            rotation={[0, item.rotationY, 0]}
            scale={[item.scale, item.scale, item.scale]}
            onClick={(e) => {
              if (canDecorate && isDecorateMode && isDeleteMode) {
                e.stopPropagation();
                onRemoveDecoration(item.id);
              }
            }}
          >
            <DecorationModel
              type={item.type}
              worldX={item.x}
              worldZ={item.z}
              rotationY={item.rotationY}
              scale={item.scale}
              showContactShadow
              allowDynamicLight={allowDynamicLight}
            />
            {canDecorate && isDecorateMode && isDeleteMode && (
              <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[deleteInner, deleteInner + 0.11, 24]} />
                <meshBasicMaterial color="#ef4444" transparent opacity={0.78} side={THREE.DoubleSide} />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Ghost Preview đặt ngay phía trước mặt nhân vật khi đang cầm đồ trang trí */}
      {canDecorate && heldDecorType && !isDeleteMode && forwardPlacementRef && (
        <ForwardDecorGhostPreview
          heldDecorType={heldDecorType}
          selectedRotationY={selectedRotationY}
          forwardPlacementRef={forwardPlacementRef}
        />
      )}
    </group>
  );
});

let decorCatalogPreloaded = false;

/**
 * Tải trước các GLB trong kho đồ trang trí theo nhu cầu khi người dùng mở chế độ chỉnh sửa
 * thay vì tải ồ ạt ngay lúc khởi tạo trang.
 */
export function preloadPlaygroundDecorCatalog() {
  if (decorCatalogPreloaded) return;
  decorCatalogPreloaded = true;
  PLAYGROUND_DECORATIONS.forEach((item) => {
    if (item.modelUrl) {
      useGLTF.preload(item.modelUrl, '/draco/gltf/');
    }
  });
}
