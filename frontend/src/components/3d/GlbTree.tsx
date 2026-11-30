'use client';

import React, { useMemo, useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

interface GlbTreeProps {
  modelUrl: string;
  targetHeight?: number;
  yOffset?: number;
  onTreeClick?: (point: THREE.Vector3) => void;
  starColor?: string;
  isHighPoly?: boolean;
  shadowRadius?: number;
  enableShadowProxy?: boolean;
  castShadow?: boolean;
  hideBuiltinStand?: boolean;
}

export function GlbTree({
  modelUrl,
  targetHeight = 5.1,
  yOffset = 0,
  onTreeClick,
  starColor = '#FFD700',
  isHighPoly = false,
  shadowRadius = 1.45,
  enableShadowProxy = false,
  castShadow,
  hideBuiltinStand = false,
}: GlbTreeProps) {
  const gltf = useGLTF(modelUrl, '/draco/gltf/');
  const groupRef = useRef<THREE.Group>(null);

  // Compute exact bounding box, uniform scaling to targetHeight, and optimized material batching
  const { clonedScene, transform } = useMemo(() => {
    const clone = gltf.scene.clone(true);

    // 1. Ẩn và loại bỏ phần đĩa đế phụ (stand/mound) nếu được cấu hình hideBuiltinStand
    // (Xóa bỏ hoàn toàn Sphere_Wood và Sphere_001_Snow khỏi scene graph để không cắt ngang
    // người tuyết hay che đè hộp quà, giúp thân cây tiếp xúc phẳng lì tự nhiên với nền tuyết)
    if (hideBuiltinStand) {
      const toRemove: THREE.Object3D[] = [];
      clone.traverse((child) => {
        const name = child.name || '';
        const mesh = child as THREE.Mesh;
        const mat = mesh.material;
        const matNames = Array.isArray(mat) ? mat.map((m) => m?.name) : [mat?.name];
        const isSnowMat = matNames.includes('Snow');
        const isWoodStand = matNames.includes('Wood') && !name.toLowerCase().includes('cylinder');
        const isStandName =
          name.includes('Sphere_Wood') ||
          name.includes('Sphere.001') ||
          name.includes('Sphere_001') ||
          name.toLowerCase() === 'sphere' ||
          name.toLowerCase() === 'sphere.001' ||
          name.toLowerCase() === 'sphere_001';

        if (isSnowMat || isWoodStand || isStandName) {
          child.visible = false;
          toRemove.push(child);
        }
      });
      toRemove.forEach((obj) => {
        if (obj.parent) {
          obj.parent.remove(obj);
        }
      });
    }

    // Compute bounding box accurately
    const box = new THREE.Box3().setFromObject(clone);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());

    // Uniform height scale so ALL models have the exact same height
    const scale = targetHeight / Math.max(size.y, 0.01);

    // Center in X, Z and ground in Y (y = 0) with configured yOffset
    const posX = -center.x * scale;
    const posY = -box.min.y * scale + yOffset;
    const posZ = -center.z * scale;

    // Material cache: share prepared materials by UUID/name to allow WebGL draw call batching
    const materialCache = new Map<string, THREE.Material>();

    // Quyết định đổ bóng: Nếu có cấu hình castShadow thì theo cấu hình, ngược lại tự động tắt cho Ultra HD
    const shouldCast = castShadow !== undefined ? castShadow : !isHighPoly;

    // Traverse and ensure materials preserve 100% original authentic colors & textures
    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = shouldCast;
        mesh.receiveShadow = true;

        if (mesh.material) {
          const prepareMaterial = (m: THREE.Material): THREE.Material => {
            const cacheKey = m.uuid || m.name || 'default';
            if (materialCache.has(cacheKey)) {
              return materialCache.get(cacheKey)!;
            }

            const mat = m.clone() as THREE.MeshStandardMaterial;
            if (mat.map) mat.map.colorSpace = THREE.SRGBColorSpace;
            if (mat.emissiveMap) mat.emissiveMap.colorSpace = THREE.SRGBColorSpace;

            // Boost warm emissive glow & PBR response on star, golden garlands and red ornaments
            const col = mat.color;
            if (col) {
              const isWarmGoldOrYellow = col.r > 0.72 && col.g > 0.52 && col.b < 0.45;
              const isFestiveRed = col.r > 0.68 && col.g < 0.28 && col.b < 0.28;
              if (isWarmGoldOrYellow) {
                mat.emissive = new THREE.Color('#f59e0b');
                mat.emissiveIntensity = 0.75;
                mat.roughness = 0.25;
                mat.metalness = 0.65;
              } else if (isFestiveRed) {
                mat.emissive = new THREE.Color('#dc2626');
                mat.emissiveIntensity = 0.45;
                mat.roughness = 0.22;
                mat.metalness = 0.45;
              } else {
                mat.envMapIntensity = 0.85;
              }
            }
            materialCache.set(cacheKey, mat);
            return mat;
          };

          if (Array.isArray(mesh.material)) {
            mesh.material = mesh.material.map(prepareMaterial);
          } else {
            mesh.material = prepareMaterial(mesh.material);
          }
        }
      }
    });

    return {
      clonedScene: clone,
      transform: {
        scale: [scale, scale, scale] as [number, number, number],
        position: [posX, posY, posZ] as [number, number, number],
      },
    };
  }, [gltf.scene, targetHeight, yOffset, isHighPoly, castShadow, hideBuiltinStand]);

  const pointerDownPos = useRef<{ x: number; y: number } | null>(null);

  const handlePointerDown = (e: any) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    pointerDownPos.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = (e: any) => {
    if (e.button !== 0) {
      pointerDownPos.current = null;
      return;
    }
    e.stopPropagation();
    if (pointerDownPos.current) {
      const dist = Math.hypot(e.clientX - pointerDownPos.current.x, e.clientY - pointerDownPos.current.y);
      if (dist <= 8 && onTreeClick) {
        const surfacePoint = e.point.clone();
        const radial = new THREE.Vector3(surfacePoint.x, 0, surfacePoint.z);
        if (radial.lengthSq() > 0.0001) {
          radial.normalize();
          surfacePoint.addScaledVector(radial, 0.075);
        }
        onTreeClick(surfacePoint);
      }
    }
    pointerDownPos.current = null;
  };

  return (
    <group ref={groupRef}>
      {/* Scaled 3D GLB Tree */}
      <primitive
        object={clonedScene}
        scale={transform.scale}
        position={transform.position}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
      />

      {/* Shadow Proxy Cone: Chỉ kích hoạt khi enableShadowProxy = true.
          Gán depthWrite={false} tuyệt đối để không bao giờ che khuất hộp quà và các vật thể */}
      {enableShadowProxy && (
        <mesh
          position={[0, targetHeight * 0.52 + yOffset, 0]}
          castShadow
        >
          <coneGeometry args={[shadowRadius, targetHeight * 0.55, 24]} />
          <meshBasicMaterial colorWrite={false} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
}
