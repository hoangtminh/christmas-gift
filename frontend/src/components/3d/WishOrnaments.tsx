'use client';

import React, { Suspense, useRef, useState, useMemo, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { sound } from '@/lib/sound';
import { getDecorationById } from '@/lib/treeDecorations';

export interface WishItem {
  id: string;
  author: string;
  isAnonymous: boolean;
  message: string;
  cardImageUrl?: string;
  theme: string;
  icon: string;
  positionX: number;
  positionY: number;
  positionZ: number;
  likes: number;
  createdAt: string;
}

interface WishOrnamentProps {
  wish: WishItem;
  onSelect: (wish: WishItem) => void;
  treeGroupRef?: React.RefObject<THREE.Group>;
  treeStyle?: string;
  reducedMotion?: boolean;
}

const SHARED_CAP_GEO = new THREE.CylinderGeometry(0.03, 0.04, 0.04, 10);
const SHARED_RING_GEO = new THREE.TorusGeometry(0.02, 0.005, 6, 12);
const SHARED_CAP_MAT = new THREE.MeshStandardMaterial({
  color: '#fbbf24',
  metalness: 0.9,
  roughness: 0.2,
});

const treeSurfaceCache = new WeakMap<
  THREE.Group,
  { childCount: number; styleKey: string; meshes: THREE.Object3D[] }
>();

const _tmpOrnWorldPos = new THREE.Vector3();
const _tmpOrigin = new THREE.Vector3();
const _tmpDir = new THREE.Vector3();

function collectTreeSurfaceMeshes(treeGroup: THREE.Group, styleKey = ''): THREE.Object3D[] {
  const cached = treeSurfaceCache.get(treeGroup);
  if (
    cached &&
    cached.styleKey === styleKey &&
    cached.childCount === treeGroup.children.length
  ) {
    return cached.meshes;
  }

  const treeMeshes: THREE.Object3D[] = [];
  treeGroup.traverse((obj) => {
    if (!(obj as THREE.Mesh).isMesh || !obj.visible) return;
    let curr: THREE.Object3D | null = obj;
    while (curr && curr !== treeGroup) {
      const n = (curr.name || '').toLowerCase();
      if (
        n === 'wish-ornament-group' ||
        n === 'tree-tier-accent-group' ||
        n.includes('fairy') ||
        n.includes('sparkle') ||
        n.includes('bloom') ||
        n.includes('aura') ||
        n.includes('shadow') ||
        n.includes('spot')
      ) {
        return;
      }
      curr = curr.parent;
    }
    treeMeshes.push(obj);
  });

  if (treeMeshes.length > 0) {
    treeSurfaceCache.set(treeGroup, {
      childCount: treeGroup.children.length,
      styleKey,
      meshes: treeMeshes,
    });
  }
  return treeMeshes;
}

/**
 * Kiểm tra xem đồ trang trí có đang bị che khuất không:
 * 1. Nằm ở nửa mặt bên kia của cây (góc > ~83 độ).
 * 2. Bị che chắn bởi tán lá/thân cây chính (chỉ raycast vào treeMeshes thay vì toàn bộ scene).
 */
function isOrnamentOccluded(
  ornamentGroup: THREE.Group,
  camera: THREE.Camera,
  treeGroup: THREE.Group | null | undefined,
  treeStyle: string,
  raycaster: THREE.Raycaster,
  cursorRay?: THREE.Ray
): boolean {
  ornamentGroup.getWorldPosition(_tmpOrnWorldPos);

  const toOrnamentX = _tmpOrnWorldPos.x;
  const toOrnamentZ = _tmpOrnWorldPos.z;
  const toCamX = camera.position.x;
  const toCamZ = camera.position.z;

  const ornamentDist = Math.hypot(toOrnamentX, toOrnamentZ);
  const camDist = Math.hypot(toCamX, toCamZ);

  if (ornamentDist > 0.05 && camDist > 0.1) {
    const cosAngle = (toOrnamentX * toCamX + toOrnamentZ * toCamZ) / (ornamentDist * camDist);
    if (cosAngle <= 0.12) {
      return true;
    }
  }

  if (!treeGroup) return false;
  const treeMeshes = collectTreeSurfaceMeshes(treeGroup, treeStyle);
  if (treeMeshes.length === 0) return false;

  _tmpOrigin.copy(camera.position);
  const targetDistance = _tmpOrigin.distanceTo(_tmpOrnWorldPos);

  if (cursorRay) {
    _tmpDir.copy(cursorRay.direction).normalize();
  } else {
    _tmpDir.subVectors(_tmpOrnWorldPos, _tmpOrigin).normalize();
  }

  raycaster.set(_tmpOrigin, _tmpDir);
  raycaster.near = 0.1;
  raycaster.far = targetDistance;

  const intersects = raycaster.intersectObjects(treeMeshes, false);
  for (let i = 0; i < intersects.length; i++) {
    if (intersects[i].distance < targetDistance - 0.08) {
      return true;
    }
  }

  return false;
}

function snapPointOntoTreeSurface(
  treeGroup: THREE.Group,
  dirX: number,
  y: number,
  dirZ: number,
  raycaster: THREE.Raycaster,
  treeStyle = '',
): THREE.Vector3 | null {
  const treeMeshes = collectTreeSurfaceMeshes(treeGroup, treeStyle);
  if (treeMeshes.length === 0) return null;

  const localDir = new THREE.Vector3(dirX, 0, dirZ);
  if (localDir.lengthSq() < 0.0001) {
    localDir.set(0, 0, 1);
  } else {
    localDir.normalize();
  }
  const localY = THREE.MathUtils.clamp(y, 0.75, 4.35);
  const localOrigin = new THREE.Vector3(localDir.x * 4.0, localY, localDir.z * 4.0);
  const localTarget = new THREE.Vector3(0, localY, 0);

  treeGroup.updateMatrixWorld(true);
  const worldOrigin = treeGroup.localToWorld(localOrigin.clone());
  const worldTarget = treeGroup.localToWorld(localTarget.clone());
  const worldDir = worldTarget.sub(worldOrigin).normalize();

  raycaster.set(worldOrigin, worldDir);
  raycaster.near = 0.05;
  raycaster.far = 4.2;

  const hits = raycaster.intersectObjects(treeMeshes, false);
  if (hits.length === 0) return null;

  const localHit = treeGroup.worldToLocal(hits[0].point.clone());
  localHit.addScaledVector(localDir, 0.085);
  return localHit;
}

function OrnamentModel3D({
  modelUrl,
  targetSize,
  hovered,
  glowColor,
  interactive = true,
}: {
  modelUrl: string;
  targetSize: number;
  hovered: boolean;
  glowColor: string;
  interactive?: boolean;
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

    const maxDim = Math.max(size.x, size.y, size.z, 0.01);
    const s = targetSize / maxDim;

    clone.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      if (interactive && mesh.material) {
        const clonedMat = Array.isArray(mesh.material)
          ? mesh.material.map((m) => m.clone())
          : mesh.material.clone();
        mesh.material = clonedMat;
      }
    });

    return {
      clonedScene: clone,
      scale: s,
      offset: [-center.x * s, -center.y * s, -center.z * s] as [number, number, number],
    };
  }, [gltf.scene, targetSize, interactive]);

  useEffect(() => {
    if (!interactive) return;
    clonedScene.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (!mesh.isMesh || !mesh.material) return;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      mats.forEach((mat) => {
        if ('emissive' in mat && mat instanceof THREE.MeshStandardMaterial) {
          mat.emissive.set(hovered ? glowColor : '#000000');
          mat.emissiveIntensity = hovered ? 0.38 : 0;
        }
      });
    });
  }, [clonedScene, hovered, glowColor, interactive]);

  return (
    <group position={offset} scale={[scale, scale, scale]}>
      <primitive object={clonedScene} />
    </group>
  );
}

function SingleOrnament({
  wish,
  onSelect,
  treeGroupRef,
  treeStyle,
  reducedMotion = false,
}: WishOrnamentProps) {
  const meshRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const { camera, raycaster } = useThree();
  const snappedKeyRef = useRef<string>('');
  const lastOcclusionCheckRef = useRef<number>(0);
  const basePosRef = useRef<THREE.Vector3>(
    new THREE.Vector3(wish.positionX, wish.positionY, wish.positionZ)
  );
  const surfaceRaycaster = useMemo(() => new THREE.Raycaster(), []);

  const decor = useMemo(() => getDecorationById(wish.icon), [wish.icon]);

  // Chọn màu sắc dựa trên mã màu hoặc bảng màu của đồ trang trí
  const ornamentColor = useMemo(() => {
    const foundColor = decor.colors.find((c) => c.id === wish.theme);
    if (foundColor) return foundColor.hex;

    switch (wish.theme) {
      case 'gold':
      case 'gold_bell':
      case 'gold_gift':
      case 'gold_star':
      case 'gold_cane':
      case 'vanilla_cream':
        return '#fbbf24';
      case 'emerald':
      case 'emerald_gift':
      case 'green_cane':
      case 'green_scarf':
      case 'green_stocking':
        return '#10b981';
      case 'silver':
      case 'silver_bell':
      case 'silver_star':
      case 'frost':
      case 'snow_white':
        return '#e2e8f0';
      case 'midnight':
      case 'navy_gift':
      case 'blue_scarf':
        return '#3b82f6';
      case 'rose':
      case 'rose_pink':
      case 'ruby_star':
        return '#f43f5e';
      case 'warm_brown':
      case 'caramel':
      case 'ginger_brown':
      case 'dark_cacao':
      case 'cream_stocking':
        return '#8b4513';
      case 'purple_gift':
        return '#8b5cf6';
      case 'amber_star':
      case 'bronze_bell':
        return '#ea580c';
      case 'crimson':
      case 'crimson_gift':
      case 'crimson_bell':
      case 'red_cane':
      case 'red_scarf':
      case 'red_stocking':
      default:
        return '#dc2626';
    }
  }, [wish.theme, decor]);

  // Snap ornament onto the exact 3D tree surface & apply gentle bobbing
  useFrame((state) => {
    if (!meshRef.current) return;

    const currentKey = `${wish.id}:${wish.positionX}:${wish.positionY}:${wish.positionZ}:${treeStyle || ''}`;
    if (snappedKeyRef.current !== currentKey && treeGroupRef?.current) {
      const localY = THREE.MathUtils.clamp(wish.positionY, 0.75, 4.35);
      const snapped = snapPointOntoTreeSurface(
        treeGroupRef.current,
        wish.positionX,
        localY,
        wish.positionZ,
        surfaceRaycaster,
        treeStyle || '',
      );
      if (snapped) {
        basePosRef.current.copy(snapped);
        meshRef.current.position.x = snapped.x;
        meshRef.current.position.z = snapped.z;
        snappedKeyRef.current = currentKey;
      } else {
        basePosRef.current.set(wish.positionX, localY, wish.positionZ);
        snappedKeyRef.current = currentKey;
      }
    }

    const time = state.clock.getElapsedTime();
    const seed = parseFloat(wish.id.slice(0, 4)) || 1;
    meshRef.current.position.y = reducedMotion
      ? basePosRef.current.y
      : basePosRef.current.y + Math.sin(time * 2 + seed) * 0.015;

    // Throttle occlusion check (120ms/lần) & chỉ raycast lên cây chính
    if (hovered && time - lastOcclusionCheckRef.current > 0.12) {
      lastOcclusionCheckRef.current = time;
      if (isOrnamentOccluded(meshRef.current, state.camera, treeGroupRef?.current, treeStyle || '', state.raycaster)) {
        setHovered(false);
        document.body.style.cursor = 'default';
      }
    }
  });

  useEffect(() => {
    return () => {
      if (hovered) {
        document.body.style.cursor = 'default';
      }
    };
  }, [hovered]);

  return (
    <group
      ref={meshRef}
      name="wish-ornament-group"
      userData={{ isWishOrnament: true, wish }}
      position={[wish.positionX, wish.positionY, wish.positionZ]}
      onClick={(e) => {
        if (!meshRef.current) return;
        if (isOrnamentOccluded(meshRef.current, camera, treeGroupRef?.current, treeStyle || '', raycaster, e.ray)) {
          return;
        }
        e.stopPropagation();
        onSelect(wish);
      }}
      onPointerOver={(e) => {
        if (!meshRef.current) return;
        if (isOrnamentOccluded(meshRef.current, camera, treeGroupRef?.current, treeStyle || '', raycaster, e.ray)) {
          return;
        }
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
        try {
          sound.playBellChime();
        } catch {}
      }}
      onPointerMove={(e) => {
        if (!meshRef.current) return;
        const occluded = isOrnamentOccluded(meshRef.current, camera, treeGroupRef?.current, treeStyle || '', raycaster, e.ray);
        if (occluded) {
          if (hovered) {
            setHovered(false);
            document.body.style.cursor = 'default';
          }
          return;
        }
        if (!hovered) {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'default';
      }}
      scale={hovered ? 1.35 : 1}
    >
      {/* Golden Cap & Hanging Ring (shared GPU geometry & material) */}
      <mesh position={[0, 0.11, 0]} geometry={SHARED_CAP_GEO} material={SHARED_CAP_MAT} />
      <mesh position={[0, 0.14, 0]} rotation={[0, 0, Math.PI / 2]} geometry={SHARED_RING_GEO} material={SHARED_CAP_MAT} />

      {/* 3D Model thật từ KayKit Holiday Bits */}
      <Suspense
        fallback={
          <mesh castShadow receiveShadow>
            <sphereGeometry args={[0.085, 16, 16]} />
            <meshStandardMaterial color={ornamentColor} roughness={0.25} metalness={0.5} />
          </mesh>
        }
      >
        <OrnamentModel3D
          modelUrl={decor.modelUrl}
          targetSize={decor.targetSize}
          hovered={hovered}
          glowColor={ornamentColor}
        />
      </Suspense>

      {/* Hover Tooltip Pill */}
      {hovered && (
        <Html position={[0, 0.22, 0]} center distanceFactor={8}>
          <div className="bg-[#0E2240] border border-[#F8AD1E]/55 text-[#EED6BB] px-3 py-1.5 rounded-lg shadow-[0_10px_24px_rgba(4,10,22,0.85)] text-xs whitespace-nowrap flex items-center gap-1.5 pointer-events-none">
            <span aria-hidden="true" className="text-sm">{decor.icon}</span>
            <span className="font-baloo font-bold text-[#FDE68A]">
              {wish.isAnonymous ? 'Người giấu mặt' : wish.author}
            </span>
            <span className="text-[#EED6BB]/55">·</span>
            <span className="text-[#F8AD1E] font-semibold">{decor.shortName}</span>
            <span className="text-[#EED6BB]/55">·</span>
            <span className="truncate max-w-[120px] text-[#EED6BB]/90">{wish.message}</span>
          </div>
        </Html>
      )}
    </group>
  );
}

export function WishOrnaments({
  wishes,
  onSelectWish,
  treeGroupRef,
  treeStyle,
  reducedMotion = false,
}: {
  wishes: WishItem[];
  onSelectWish: (wish: WishItem) => void;
  treeGroupRef?: React.RefObject<THREE.Group>;
  treeStyle?: string;
  reducedMotion?: boolean;
}) {
  return (
    <group>
      {wishes.map((wish) => (
        <SingleOrnament
          key={wish.id}
          wish={wish}
          onSelect={onSelectWish}
          treeGroupRef={treeGroupRef}
          treeStyle={treeStyle}
          reducedMotion={reducedMotion}
        />
      ))}
    </group>
  );
}

interface TierAccentSpec {
  id: string;
  decorId: string;
  y: number;
  angle: number;
  baseRadius: number;
}

const THREE_TIER_ACCENTS: TierAccentSpec[] = [
  // Tầng dưới (ngang tầm mắt người chơi): gift_box, present_sphere, snowman, wreath
  { id: 'tier-l-1', decorId: 'gift_box', y: 1.35, angle: 0.25, baseRadius: 1.18 },
  { id: 'tier-l-2', decorId: 'present_sphere', y: 1.48, angle: 1.3, baseRadius: 1.12 },
  { id: 'tier-l-3', decorId: 'snowman', y: 1.38, angle: 2.35, baseRadius: 1.16 },
  { id: 'tier-l-4', decorId: 'wreath', y: 1.5, angle: 3.4, baseRadius: 1.1 },
  { id: 'tier-l-5', decorId: 'present_sphere', y: 1.42, angle: 4.45, baseRadius: 1.14 },
  { id: 'tier-l-6', decorId: 'gift_box', y: 1.46, angle: 5.5, baseRadius: 1.12 },

  // Tầng giữa (tạo điểm nhấn ấm áp): gingerbread, cookie, hot_cocoa, lantern_mini
  { id: 'tier-m-1', decorId: 'gingerbread', y: 2.32, angle: 0.75, baseRadius: 0.85 },
  { id: 'tier-m-2', decorId: 'lantern_mini', y: 2.48, angle: 1.8, baseRadius: 0.8 },
  { id: 'tier-m-3', decorId: 'cookie', y: 2.28, angle: 2.85, baseRadius: 0.88 },
  { id: 'tier-m-4', decorId: 'hot_cocoa', y: 2.44, angle: 3.9, baseRadius: 0.82 },
  { id: 'tier-m-5', decorId: 'lantern_mini', y: 2.36, angle: 4.95, baseRadius: 0.84 },
  { id: 'tier-m-6', decorId: 'gingerbread', y: 2.46, angle: 5.95, baseRadius: 0.8 },

  // Tầng trên & ngọn (nhẹ, mảnh, bắt sáng tốt): candy_cane, bell
  { id: 'tier-u-1', decorId: 'bell', y: 3.28, angle: 0.4, baseRadius: 0.56 },
  { id: 'tier-u-2', decorId: 'candy_cane', y: 3.45, angle: 1.97, baseRadius: 0.5 },
  { id: 'tier-u-3', decorId: 'bell', y: 3.32, angle: 3.54, baseRadius: 0.54 },
  { id: 'tier-u-4', decorId: 'candy_cane', y: 3.42, angle: 5.11, baseRadius: 0.52 },
];

function SingleTierAccent({
  spec,
  treeGroupRef,
  treeStyle,
}: {
  spec: TierAccentSpec;
  treeGroupRef?: React.RefObject<THREE.Group>;
  treeStyle?: string;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const snappedKeyRef = useRef('');
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const decor = useMemo(() => getDecorationById(spec.decorId), [spec.decorId]);
  const dirX = Math.cos(spec.angle);
  const dirZ = Math.sin(spec.angle);

  useFrame(() => {
    if (!groupRef.current || !treeGroupRef?.current) return;
    const key = `${spec.id}:${treeStyle || ''}`;
    if (snappedKeyRef.current === key) return;
    const snapped = snapPointOntoTreeSurface(treeGroupRef.current, dirX, spec.y, dirZ, raycaster, treeStyle || '');
    if (snapped) {
      groupRef.current.position.copy(snapped);
      snappedKeyRef.current = key;
    }
  });

  return (
    <group
      ref={groupRef}
      name="tree-tier-accent-group"
      position={[dirX * spec.baseRadius, spec.y, dirZ * spec.baseRadius]}
      rotation={[0, -spec.angle + Math.PI / 2, 0]}
    >
      <Suspense fallback={null}>
        <OrnamentModel3D
          modelUrl={decor.modelUrl}
          targetSize={decor.targetSize * 1.15}
          hovered={false}
          glowColor="#fde047"
          interactive={false}
        />
      </Suspense>
    </group>
  );
}

/**
 * Trang trí sẵn 10 mẫu phụ kiện KayKit chia đều theo 3 tầng tán cây thông trong Playground
 */
export function PlaygroundTreeTierAccents({
  treeGroupRef,
  treeStyle,
}: {
  treeGroupRef?: React.RefObject<THREE.Group>;
  treeStyle?: string;
}) {
  return (
    <group name="playground-tree-tier-accents">
      {THREE_TIER_ACCENTS.map((spec) => (
        <SingleTierAccent
          key={spec.id}
          spec={spec}
          treeGroupRef={treeGroupRef}
          treeStyle={treeStyle}
        />
      ))}
    </group>
  );
}

