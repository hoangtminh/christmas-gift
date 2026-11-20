'use client';

import React, { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { getSnowGroundElevation, CollisionObstacle } from './snowTerrain';

const KAYKIT_BASE = '/models/kaykit-holiday';
const BLOCKY_BASE = '/models/blocky-winter';

const VILLAGE_MODELS = {
  // KayKit Holiday Bits
  house: `${KAYKIT_BASE}/gingerbread_house_decorated.gltf`,
  snowmanA: `${KAYKIT_BASE}/snowman_A.gltf`,
  snowmanB: `${KAYKIT_BASE}/snowman_B.gltf`,
  candycane: `${KAYKIT_BASE}/candycane_small.gltf`,
  gingerbreadMan: `${KAYKIT_BASE}/gingerbread_man.gltf`,
  cookie: `${KAYKIT_BASE}/cookie.gltf`,
  lantern: `${KAYKIT_BASE}/lantern_decorated.gltf`,
  snowballPile: `${KAYKIT_BASE}/snowball_pile.gltf`,
  presentRed: `${KAYKIT_BASE}/present_A_red.gltf`,
  presentGreen: `${KAYKIT_BASE}/present_B_green.gltf`,
  presentYellow: `${KAYKIT_BASE}/present_D_yellow.gltf`,
  tracksStraight: `${KAYKIT_BASE}/tracks_straight.gltf`,
  trainWagon: `${KAYKIT_BASE}/train_wagon.gltf`,
  // Blocky-Winter Sample Space Props & Perimeter Snow Pines
  igloo: `${BLOCKY_BASE}/prop_igloo.glb`,
  fireplace: `${BLOCKY_BASE}/prop_fireplace.glb`,
  benchSnow: `${BLOCKY_BASE}/prop_bench_snow.glb`,
  sled: `${BLOCKY_BASE}/prop_sled.glb`,
  lanternPost: `${BLOCKY_BASE}/prop_lantern_post.glb`,
  fencePost: `${BLOCKY_BASE}/prop_fence_snow_post.glb`,
  signWelcome: `${BLOCKY_BASE}/prop_sign_welcome.glb`,
  candyCaneSet: `${BLOCKY_BASE}/prop_candy_cane_set.glb`,
  pineLarge: `${BLOCKY_BASE}/prop_pine_snow_large.glb`,
  pineMedium: `${BLOCKY_BASE}/prop_pine_snow_medium.glb`,
  pineSmall: `${BLOCKY_BASE}/prop_pine_snow_small.glb`,
} as const;

interface GlbInstanceTransform {
  x: number;
  y: number;
  z: number;
  rotX?: number;
  rotY?: number;
  rotZ?: number;
  scale?: number;
}

interface ExtractedSubmesh {
  geometry: THREE.BufferGeometry;
  material: THREE.Material | THREE.Material[];
  localMatrix: THREE.Matrix4;
}

function extractGlbSubmeshes(scene: THREE.Group): ExtractedSubmesh[] {
  scene.updateMatrixWorld(true);
  const rootInv = new THREE.Matrix4().copy(scene.matrixWorld).invert();
  const submeshes: ExtractedSubmesh[] = [];
  scene.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh || !mesh.geometry || !mesh.material) return;
    const localMatrix = new THREE.Matrix4().multiplyMatrices(rootInv, mesh.matrixWorld);
    submeshes.push({
      geometry: mesh.geometry,
      material: mesh.material,
      localMatrix,
    });
  });
  return submeshes;
}

const InstancedGlbGroup = React.memo(function InstancedGlbGroup({
  url,
  items,
  castShadow = true,
  receiveShadow = true,
}: {
  url: string;
  items: readonly GlbInstanceTransform[];
  castShadow?: boolean;
  receiveShadow?: boolean;
}) {
  const { scene } = useGLTF(url, '/draco/gltf/');
  const meshRefs = useRef<Array<THREE.InstancedMesh | null>>([]);
  const submeshes = useMemo(() => extractGlbSubmeshes(scene), [scene]);

  useLayoutEffect(() => {
    if (items.length === 0 || submeshes.length === 0) return;
    const rootDummy = new THREE.Object3D();
    const instanceMatrix = new THREE.Matrix4();

    submeshes.forEach((sub, sIdx) => {
      const inst = meshRefs.current[sIdx];
      if (!inst) return;
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        rootDummy.position.set(item.x, item.y, item.z);
        rootDummy.rotation.set(item.rotX ?? 0, item.rotY ?? 0, item.rotZ ?? 0);
        rootDummy.scale.setScalar(item.scale ?? 1);
        rootDummy.updateMatrix();
        instanceMatrix.multiplyMatrices(rootDummy.matrix, sub.localMatrix);
        inst.setMatrixAt(i, instanceMatrix);
      }
      inst.instanceMatrix.needsUpdate = true;
    });
  }, [items, submeshes]);

  if (items.length === 0 || submeshes.length === 0) return null;

  return (
    <group>
      {submeshes.map((sub, sIdx) => (
        <instancedMesh
          key={`${url}-${sIdx}-${items.length}`}
          ref={(el) => {
            meshRefs.current[sIdx] = el;
          }}
          args={[sub.geometry, sub.material, items.length]}
          castShadow={castShadow}
          receiveShadow={receiveShadow}
          frustumCulled={false}
        />
      ))}
    </group>
  );
});

interface PropPlacement {
  id: string;
  url: string;
  x: number;
  z: number;
  yOffset?: number;
  rotY?: number;
  rotX?: number;
  rotZ?: number;
  scale?: number;
  collisionRadius?: number;
}

/**
 * Bố cục chuẩn hóa 4 phân khu & vành đai từ đo bounding-box 3D thực tế:
 * - Khu 1 (Trung tâm & Cổng Nam): Cây chính [0,0], Biển tên [0,1.45], Biển Welcome [2.15,4.3] (scale 0.8), Đèn Nam [1.35,7.2], Tuyết [2.3,6.2], Trụ rào [-1.35,6.8]
 * - Khu 2 (Đông Bắc): Nhà Bánh Quy Khổng Lồ [8.8,-3.6] (scale 3.1, 4.84×5.12×4.84m, r=2.55) + hành lang chạy vòng 360° >= 4.05m
 * - Khu 3 (Tây Bắc): Lều Tuyết Igloo [-9.2,-3.8] (scale 0.85, 3.30×1.80×3.96m, r=1.75)
 * - Khu 4 (Tây Nam): Lò Sưởi [-6.8,3.8] (scale 0.85, r=0.85) + Đèn lồng [-5.3,2.6] (scale 0.75, r=0.28)
 * - Hệ thống lối đi 26 phiến đá lát (Nam 7, Đông 6, Tây Bắc 5, Tây Nam 5, Bắc 3) + 7 cây thông vành đai cân tỉ lệ (4.0m–5.3m)
 */
const VILLAGE_PROPS: PropPlacement[] = [
  // =========================================================================
  // KHU 1: CỔNG CHÀO NAM & QUẢNG TRƯỜNG TRUNG TÂM
  // =========================================================================
  {
    id: 'welcome-sign-plaza',
    url: VILLAGE_MODELS.signWelcome,
    x: 2.15,
    z: 4.3,
    rotY: -0.35,
    scale: 0.8,
    collisionRadius: 0.65,
  },
  {
    id: 'snowball-pile-south',
    url: VILLAGE_MODELS.snowballPile,
    x: 2.45,
    z: 6.1,
    rotY: -0.5,
    scale: 0.95,
  },
  {
    id: 'fence-post-south',
    url: VILLAGE_MODELS.fencePost,
    x: -1.45,
    z: 7.0,
    rotY: 0.1,
    scale: 0.92,
  },

  // =========================================================================
  // KHU 2 (ĐÔNG BẮC): NGÔI NHÀ BÁNH QUY KHỔNG LỒ [8.8, -3.6]
  // =========================================================================
  {
    id: 'gingerbread-house-main',
    url: VILLAGE_MODELS.house,
    x: 8.8,
    z: -3.6,
    rotY: -0.62,
    scale: 3.1,
    collisionRadius: 2.55,
  },
  {
    id: 'house-snowman-b',
    url: VILLAGE_MODELS.snowmanB,
    x: 11.4,
    z: -1.1,
    rotY: -0.95,
    scale: 1.0,
    collisionRadius: 0.45,
  },
  // Dựng đứng Người Bánh Gừng (raw model cao 0.11m, dài 0.73m nên xoay rotX = -PI/2 và nâng yOffset = 0.36m)
  {
    id: 'house-gingerbread-man',
    url: VILLAGE_MODELS.gingerbreadMan,
    x: 6.6,
    z: -1.1,
    yOffset: 0.36,
    rotX: -Math.PI / 2,
    rotZ: -0.55,
    scale: 1.0,
    collisionRadius: 0.32,
  },
  {
    id: 'house-cookie-1',
    url: VILLAGE_MODELS.cookie,
    x: 7.4,
    z: -0.7,
    yOffset: 0.02,
    rotY: 0.35,
    scale: 0.85,
  },
  {
    id: 'candy-house-1',
    url: VILLAGE_MODELS.candycane,
    x: 5.2,
    z: -4.3,
    rotY: -0.4,
    rotZ: 0.06,
    scale: 1.35,
  },
  {
    id: 'candy-house-2',
    url: VILLAGE_MODELS.candycane,
    x: 10.4,
    z: -0.1,
    rotY: -0.95,
    rotZ: -0.06,
    scale: 1.35,
  },
  {
    id: 'house-present-red',
    url: VILLAGE_MODELS.presentRed,
    x: 11.4,
    z: -2.1,
    rotY: 0.4,
    scale: 0.95,
  },
  {
    id: 'house-present-green',
    url: VILLAGE_MODELS.presentGreen,
    x: 5.5,
    z: -5.5,
    rotY: -0.3,
    scale: 0.95,
  },
  {
    id: 'house-present-yellow',
    url: VILLAGE_MODELS.presentYellow,
    x: 9.2,
    z: -7.4,
    rotY: 0.85,
    scale: 1.0,
  },
  {
    id: 'house-bench-photo',
    url: VILLAGE_MODELS.benchSnow,
    x: 4.8,
    z: 0.4,
    rotY: 0.88,
    scale: 0.88,
    collisionRadius: 0.48,
  },

  // =========================================================================
  // KHU 3 (TÂY BẮC & BÊN TRÁI SÂN TUYẾT): LỀU TUYẾT IGLOO & NGƯỜI TUYẾT ĐƯỢC DỊCH SANG TRÁI
  // =========================================================================
  {
    id: 'cozy-igloo',
    url: VILLAGE_MODELS.igloo,
    x: -9.2,
    z: -3.8,
    rotY: 0.78,
    scale: 0.85,
    collisionRadius: 1.75,
  },
  {
    id: 'igloo-sled',
    url: VILLAGE_MODELS.sled,
    x: -6.8,
    z: -5.2,
    rotY: 0.48,
    scale: 1.05,
    collisionRadius: 0.46,
  },
  {
    id: 'igloo-snowman',
    url: VILLAGE_MODELS.snowmanA,
    x: -11.6,
    z: -1.6,
    rotY: 1.1,
    scale: 0.92,
    collisionRadius: 0.42,
  },
  {
    id: 'left-nw-snowman',
    url: VILLAGE_MODELS.snowmanA,
    x: -5.4,
    z: -7.6,
    rotY: 0.55,
    scale: 1.0,
    collisionRadius: 0.45,
  },
  {
    id: 'left-sw-snowman',
    url: VILLAGE_MODELS.snowmanB,
    x: -6.4,
    z: 7.8,
    rotY: 2.35,
    scale: 0.96,
    collisionRadius: 0.45,
  },
  {
    id: 'igloo-snowball',
    url: VILLAGE_MODELS.snowballPile,
    x: -6.9,
    z: -1.9,
    rotY: 0.4,
    scale: 0.95,
  },

  // =========================================================================
  // KHU 4 (TÂY NAM): GÓC LÒ SƯỞI & GHẾ NGHỈ [-6.8, 3.8]
  // =========================================================================
  {
    id: 'cozy-fireplace',
    url: VILLAGE_MODELS.fireplace,
    x: -6.8,
    z: 3.8,
    rotY: 0.68,
    scale: 0.85,
    collisionRadius: 0.85,
  },
  {
    id: 'cozy-bench-1',
    url: VILLAGE_MODELS.benchSnow,
    x: -4.9,
    z: 4.8,
    rotY: -0.62,
    scale: 0.88,
    collisionRadius: 0.48,
  },
  {
    id: 'cozy-candy-set',
    url: VILLAGE_MODELS.candyCaneSet,
    x: -8.6,
    z: 4.6,
    rotY: 0.55,
    scale: 1.0,
    collisionRadius: 0.36,
  },
  {
    id: 'cozy-present-green',
    url: VILLAGE_MODELS.presentGreen,
    x: -7.5,
    z: 2.4,
    rotY: 0.3,
    scale: 0.85,
  },
  {
    id: 'cozy-lantern',
    url: VILLAGE_MODELS.lantern,
    x: -5.3,
    z: 2.6,
    rotY: 0.45,
    scale: 0.75,
    collisionRadius: 0.28,
  },

  // =========================================================================
  // 6 CỘT ĐÈN PHÂN BỐ ĐỀU 360° QUANH VÒNG QUẢNG TRƯỜNG (r ≈ 7.3m .. 8.1m)
  // =========================================================================
  {
    id: 'lantern-south-entrance',
    url: VILLAGE_MODELS.lanternPost,
    x: 1.55,
    z: 7.5,
    rotY: -0.25,
    scale: 1.0,
    collisionRadius: 0.26,
  },
  {
    id: 'lantern-se-train',
    url: VILLAGE_MODELS.lanternPost,
    x: 6.4,
    z: 4.4,
    rotY: -2.2,
    scale: 1.0,
    collisionRadius: 0.26,
  },
  {
    id: 'lantern-ne-house',
    url: VILLAGE_MODELS.lanternPost,
    x: 5.8,
    z: -4.4,
    rotY: -0.9,
    scale: 1.0,
    collisionRadius: 0.26,
  },
  {
    id: 'lantern-north-plaza',
    url: VILLAGE_MODELS.lanternPost,
    x: -1.4,
    z: -7.6,
    rotY: 0.18,
    scale: 1.0,
    collisionRadius: 0.26,
  },
  {
    id: 'igloo-lantern',
    url: VILLAGE_MODELS.lanternPost,
    x: -7.0,
    z: -3.2,
    rotY: 1.15,
    scale: 1.0,
    collisionRadius: 0.26,
  },
  {
    id: 'lantern-sw-meadow',
    url: VILLAGE_MODELS.lanternPost,
    x: -5.4,
    z: 6.0,
    rotY: 2.35,
    scale: 1.0,
    collisionRadius: 0.26,
  },

  // =========================================================================
  // QUE KẸO CẮM RẢI RÁC KHẮP NỀN TUYẾT (tái sử dụng InstancedMesh, 0 request thêm)
  // =========================================================================
  {
    id: 'candy-scatter-nw-1',
    url: VILLAGE_MODELS.candycane,
    x: -3.2,
    z: -5.6,
    rotY: 0.4,
    rotZ: 0.05,
    scale: 1.25,
  },
  {
    id: 'candy-scatter-nw-2',
    url: VILLAGE_MODELS.candycane,
    x: -7.9,
    z: -7.8,
    rotY: -0.6,
    rotZ: -0.05,
    scale: 1.3,
  },
  {
    id: 'candy-scatter-nw-3',
    url: VILLAGE_MODELS.candycane,
    x: -11.6,
    z: -6.2,
    rotY: 0.85,
    rotZ: 0.04,
    scale: 1.25,
  },
  {
    id: 'candy-scatter-n-set',
    url: VILLAGE_MODELS.candyCaneSet,
    x: 2.8,
    z: -8.6,
    rotY: -0.35,
    scale: 0.9,
    collisionRadius: 0.34,
  },
  {
    id: 'candy-scatter-w-1',
    url: VILLAGE_MODELS.candycane,
    x: -11.2,
    z: 2.2,
    rotY: 0.9,
    rotZ: 0.04,
    scale: 1.25,
  },
  {
    id: 'candy-scatter-sw-set',
    url: VILLAGE_MODELS.candyCaneSet,
    x: -3.6,
    z: 8.2,
    rotY: 0.35,
    scale: 0.92,
    collisionRadius: 0.34,
  },
  {
    id: 'candy-scatter-sw-2',
    url: VILLAGE_MODELS.candycane,
    x: -9.8,
    z: 7.4,
    rotY: -0.5,
    rotZ: -0.05,
    scale: 1.28,
  },
  {
    id: 'candy-scatter-se-1',
    url: VILLAGE_MODELS.candycane,
    x: 7.6,
    z: 2.6,
    rotY: -0.8,
    rotZ: -0.05,
    scale: 1.25,
  },
  {
    id: 'candy-scatter-se-2',
    url: VILLAGE_MODELS.candycane,
    x: 10.2,
    z: 6.4,
    rotY: 1.1,
    rotZ: 0.05,
    scale: 1.3,
  },
  {
    id: 'candy-scatter-ne-1',
    url: VILLAGE_MODELS.candycane,
    x: 12.2,
    z: -6.2,
    rotY: 0.7,
    rotZ: -0.04,
    scale: 1.25,
  },

  // =========================================================================
  // ĐƯỜNG RAY GA TÀU MINI ĐÔNG NAM & NGƯỜI TUYẾT PHÍA BẮC-TÂY
  // =========================================================================
  {
    id: 'train-track-se-1',
    url: VILLAGE_MODELS.tracksStraight,
    x: 4.2,
    z: 6.8,
    yOffset: 0.005,
    rotY: -0.75,
    scale: 1.86,
  },
  {
    id: 'train-track-se-2',
    url: VILLAGE_MODELS.tracksStraight,
    x: 5.45,
    z: 5.45,
    yOffset: 0.005,
    rotY: -0.75,
    scale: 1.86,
  },
  {
    id: 'train-wagon-se',
    url: VILLAGE_MODELS.trainWagon,
    x: 5.45,
    z: 5.45,
    yOffset: 0.09,
    rotY: -0.75,
    scale: 1.86,
    collisionRadius: 0.48,
  },
  {
    id: 'outer-snowman-north',
    url: VILLAGE_MODELS.snowmanB,
    x: -1.1,
    z: -10.2,
    rotY: 0.25,
    scale: 0.95,
    collisionRadius: 0.45,
  },
];

type PineSizeKind = 'large' | 'medium' | 'small';

interface PerimeterPineSpec {
  id: string;
  kind: PineSizeKind;
  url: string;
  x: number;
  z: number;
  yOffset: number;
  rotY: number;
  scale: number;
  collisionRadius?: number;
  castShadow: boolean;
  hasStarTopper: boolean;
  hasBaseGift?: boolean;
}

const PINE_LOCAL_DIMENSIONS: Record<
  PineSizeKind,
  {
    height: number;
    tiers: Array<{ hFrac: number; radius: number }>;
  }
> = {
  large: {
    height: 6.318,
    tiers: [
      { hFrac: 0.22, radius: 1.18 },
      { hFrac: 0.45, radius: 0.80 },
      { hFrac: 0.68, radius: 0.46 },
    ],
  },
  medium: {
    height: 3.617,
    tiers: [
      { hFrac: 0.17, radius: 0.96 },
      { hFrac: 0.37, radius: 0.74 },
      { hFrac: 0.61, radius: 0.41 },
    ],
  },
  small: {
    height: 2.007,
    tiers: [
      { hFrac: 0.17, radius: 0.63 },
      { hFrac: 0.38, radius: 0.48 },
      { hFrac: 0.65, radius: 0.26 },
    ],
  },
};

function pseudoRand(seed: number): number {
  const s = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

/**
 * Sinh hệ thống rừng thông tuyết 3 lớp nằm hoàn toàn từ ranh giới đi lại của user trở ra ngoài
 * (r = 16.95m .. 18.42m), tuyệt đối không chèn vào bên trong sân chơi R = 16.5m,
 * tạo thành hàng rào rừng thông dày kín 360° che chắn khoảng không phía ngoài.
 */
function buildPerimeterForest(): PerimeterPineSpec[] {
  const pines: PerimeterPineSpec[] = [];

  const getUrl = (kind: PineSizeKind) =>
    kind === 'large'
      ? VILLAGE_MODELS.pineLarge
      : kind === 'medium'
        ? VILLAGE_MODELS.pineMedium
        : VILLAGE_MODELS.pineSmall;

  // 1. Lớp 1 (r = 16.95m .. 17.45m): Hàng rào thông sát mép ngoài ranh giới đi bộ 16.5m
  const ring1Count = 30;
  for (let i = 0; i < ring1Count; i++) {
    const jitterAng = (pseudoRand(i + 11) - 0.5) * 0.05;
    const ang = (i / ring1Count) * Math.PI * 2 + jitterAng;
    const r = 16.95 + pseudoRand(i + 41) * 0.50;
    const x = Number((Math.cos(ang) * r).toFixed(2));
    const z = Number((Math.sin(ang) * r).toFixed(2));

    const kind: PineSizeKind = i % 3 === 0 ? 'large' : 'medium';
    const scale =
      kind === 'large'
        ? 0.77 + pseudoRand(i + 71) * 0.14
        : 1.03 + pseudoRand(i + 71) * 0.24;

    pines.push({
      id: `forest-edge-${i}`,
      kind,
      url: getUrl(kind),
      x,
      z,
      yOffset: -0.08,
      rotY: Number((pseudoRand(i + 91) * Math.PI * 2).toFixed(2)),
      scale: Number(scale.toFixed(2)),
      collisionRadius: kind === 'large' ? 0.78 : 0.68,
      castShadow: true,
      hasStarTopper: i % 2 === 0,
      hasBaseGift: i % 5 === 0,
    });
  }

  // 2. Lớp 2 (r = 17.50m .. 17.95m): Tầng thông cao/vừa so le che kín mọi khe hở giữa Lớp 1
  const ring2Count = 32;
  for (let i = 0; i < ring2Count; i++) {
    const jitterAng = (pseudoRand(i + 131) - 0.5) * 0.05;
    const ang = ((i + 0.5) / ring2Count) * Math.PI * 2 + jitterAng;
    const r = 17.50 + pseudoRand(i + 161) * 0.45;
    const x = Number((Math.cos(ang) * r).toFixed(2));
    const z = Number((Math.sin(ang) * r).toFixed(2));

    const kind: PineSizeKind = i % 3 === 1 ? 'large' : 'medium';
    const scale =
      kind === 'large'
        ? 0.71 + pseudoRand(i + 191) * 0.13
        : 1.01 + pseudoRand(i + 191) * 0.22;

    pines.push({
      id: `forest-mid-${i}`,
      kind,
      url: getUrl(kind),
      x,
      z,
      yOffset: -0.12,
      rotY: Number((pseudoRand(i + 221) * Math.PI * 2).toFixed(2)),
      scale: Number(scale.toFixed(2)),
      castShadow: true,
      hasStarTopper: i % 3 === 0,
    });
  }

  // 3. Lớp 3 (r = 18.00m .. 18.42m): Tầng thông dày tầm thấp-vừa bám dốc tuyết ngoài che kín tầm nhìn ra khoảng không
  const ring3Count = 30;
  for (let i = 0; i < ring3Count; i++) {
    const jitterAng = (pseudoRand(i + 301) - 0.5) * 0.05;
    const ang = ((i + 0.25) / ring3Count) * Math.PI * 2 + jitterAng;
    const r = 18.00 + pseudoRand(i + 341) * 0.42;
    const x = Number((Math.cos(ang) * r).toFixed(2));
    const z = Number((Math.sin(ang) * r).toFixed(2));

    const kind: PineSizeKind = i % 2 === 0 ? 'small' : 'medium';
    const scale =
      kind === 'medium'
        ? 0.90 + pseudoRand(i + 381) * 0.18
        : 1.08 + pseudoRand(i + 381) * 0.30;

    pines.push({
      id: `forest-outer-${i}`,
      kind,
      url: getUrl(kind),
      x,
      z,
      yOffset: -0.22,
      rotY: Number((pseudoRand(i + 421) * Math.PI * 2).toFixed(2)),
      scale: Number(scale.toFixed(2)),
      castShadow: false,
      hasStarTopper: kind === 'medium' && i % 3 === 0,
    });
  }

  return pines;
}

const PERIMETER_FOREST_PINES: PerimeterPineSpec[] = buildPerimeterForest();

const ORNAMENT_PALETTE = [
  '#dc2626', // Đỏ Noel
  '#f59e0b', // Vàng Kim
  '#38bdf8', // Xanh Tuyết Băng
  '#10b981', // Xanh Ngọc
  '#fb7185', // Hồng Quả Mọng
];

/**
 * Trang trí nhẹ đồng bộ GPU (InstancedMesh) trên từng cây thông rừng rìa ngoài:
 * quả châu màu sắc, đốm đèn vàng ấm & ngôi sao đỉnh cây mà vẫn giữ 60 FPS mượt mà.
 */
function PerimeterForestDecorations({ pines }: { pines: PerimeterPineSpec[] }) {
  const baublesRef = useRef<THREE.InstancedMesh>(null);
  const bulbsRef = useRef<THREE.InstancedMesh>(null);
  const starsRef = useRef<THREE.InstancedMesh>(null);
  const giftsRef = useRef<THREE.InstancedMesh>(null);

  const placements = useMemo(() => {
    const baubles: Array<{ pos: THREE.Vector3; scale: number; color: string }> = [];
    const bulbs: Array<{ pos: THREE.Vector3; scale: number }> = [];
    const stars: Array<{ pos: THREE.Vector3; rotY: number; scale: number }> = [];
    const gifts: Array<{ pos: THREE.Vector3; rotY: number; scale: number; color: string }> = [];

    pines.forEach((pine, pIdx) => {
      const dims = PINE_LOCAL_DIMENSIONS[pine.kind];
      const baseGroundY = getSnowGroundElevation(pine.x, pine.z) + pine.yOffset;
      const inwardAngle = Math.atan2(-pine.z, -pine.x);

      // Quả châu trang trí phân bổ trên các tầng tán cây
      dims.tiers.forEach((tier, tIdx) => {
        const countOnTier =
          pine.kind === 'small' ? (tIdx < 2 ? 1 : 0) : tIdx === 0 ? 2 : tIdx === 1 ? 2 : 1;

        for (let k = 0; k < countOnTier; k++) {
          const spreadAngle =
            inwardAngle +
            (k - (countOnTier - 1) / 2) * 1.15 +
            (pseudoRand(pIdx * 17 + tIdx * 5 + k) - 0.5) * 0.75;
          const worldR = tier.radius * pine.scale * 0.96;
          const worldY = baseGroundY + dims.height * tier.hFrac * pine.scale + 0.04;
          baubles.push({
            pos: new THREE.Vector3(
              pine.x + Math.cos(spreadAngle) * worldR,
              worldY,
              pine.z + Math.sin(spreadAngle) * worldR,
            ),
            scale: pine.kind === 'small' ? 0.075 : 0.095,
            color: ORNAMENT_PALETTE[(pIdx + tIdx + k) % ORNAMENT_PALETTE.length],
          });
        }

        // Bóng đèn vàng ấm nhỏ xen kẽ giữa các tầng tán
        if (pine.kind !== 'small' || tIdx === 1) {
          const bulbAngle =
            inwardAngle + (tIdx - 1) * 0.95 + (pseudoRand(pIdx * 23 + tIdx) - 0.5) * 0.6;
          const worldR = tier.radius * pine.scale * 0.98;
          const worldY = baseGroundY + dims.height * (tier.hFrac + 0.06) * pine.scale;
          bulbs.push({
            pos: new THREE.Vector3(
              pine.x + Math.cos(bulbAngle) * worldR,
              worldY,
              pine.z + Math.sin(bulbAngle) * worldR,
            ),
            scale: pine.kind === 'small' ? 0.048 : 0.06,
          });
        }
      });

      // Ngôi sao vàng nhỏ trên ngọn các cây thông trang trí
      if (pine.hasStarTopper) {
        stars.push({
          pos: new THREE.Vector3(pine.x, baseGroundY + dims.height * pine.scale + 0.04, pine.z),
          rotY: pine.rotY,
          scale: pine.kind === 'large' ? 0.14 : 0.115,
        });
      }

      // Hộp quà nhỏ điểm xuyết dưới gốc một số cây hàng trong
      if (pine.hasBaseGift) {
        const gAngle = inwardAngle + (pseudoRand(pIdx + 511) - 0.5) * 0.7;
        const gx = pine.x + Math.cos(gAngle) * 0.65;
        const gz = pine.z + Math.sin(gAngle) * 0.65;
        const gy = getSnowGroundElevation(gx, gz);
        gifts.push({
          pos: new THREE.Vector3(gx, gy + 0.135, gz),
          rotY: gAngle + 0.4,
          scale: 0.32,
          color: pIdx % 2 === 0 ? '#dc2626' : '#16a34a',
        });
      }
    });

    return { baubles, bulbs, stars, gifts };
  }, [pines]);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    if (baublesRef.current) {
      placements.baubles.forEach((b, idx) => {
        dummy.position.copy(b.pos);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(b.scale);
        dummy.updateMatrix();
        baublesRef.current!.setMatrixAt(idx, dummy.matrix);
        baublesRef.current!.setColorAt(idx, color.set(b.color));
      });
      baublesRef.current.instanceMatrix.needsUpdate = true;
      if (baublesRef.current.instanceColor) baublesRef.current.instanceColor.needsUpdate = true;
    }

    if (bulbsRef.current) {
      placements.bulbs.forEach((b, idx) => {
        dummy.position.copy(b.pos);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(b.scale);
        dummy.updateMatrix();
        bulbsRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      bulbsRef.current.instanceMatrix.needsUpdate = true;
    }

    if (starsRef.current) {
      placements.stars.forEach((s, idx) => {
        dummy.position.copy(s.pos);
        dummy.rotation.set(0, s.rotY, 0);
        dummy.scale.set(s.scale, s.scale * 1.25, s.scale);
        dummy.updateMatrix();
        starsRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      starsRef.current.instanceMatrix.needsUpdate = true;
    }

    if (giftsRef.current) {
      placements.gifts.forEach((g, idx) => {
        dummy.position.copy(g.pos);
        dummy.rotation.set(0, g.rotY, 0);
        dummy.scale.set(g.scale, g.scale * 0.9, g.scale);
        dummy.updateMatrix();
        giftsRef.current!.setMatrixAt(idx, dummy.matrix);
        giftsRef.current!.setColorAt(idx, color.set(g.color));
      });
      giftsRef.current.instanceMatrix.needsUpdate = true;
      if (giftsRef.current.instanceColor) giftsRef.current.instanceColor.needsUpdate = true;
    }
  }, [placements]);

  return (
    <group name="perimeter-forest-decorations">
      {placements.baubles.length > 0 && (
        <instancedMesh ref={baublesRef} args={[undefined, undefined, placements.baubles.length]}>
          <sphereGeometry args={[1, 10, 10]} />
          <meshStandardMaterial color="#ffffff" roughness={0.22} metalness={0.55} />
        </instancedMesh>
      )}
      {placements.bulbs.length > 0 && (
        <instancedMesh ref={bulbsRef} args={[undefined, undefined, placements.bulbs.length]}>
          <sphereGeometry args={[1, 8, 8]} />
          <meshStandardMaterial
            color="#fef08a"
            emissive="#fbbf24"
            emissiveIntensity={1.6}
            roughness={0.3}
          />
        </instancedMesh>
      )}
      {placements.stars.length > 0 && (
        <instancedMesh ref={starsRef} args={[undefined, undefined, placements.stars.length]}>
          <octahedronGeometry args={[1, 0]} />
          <meshStandardMaterial
            color="#fde047"
            emissive="#f59e0b"
            emissiveIntensity={1.15}
            metalness={0.45}
            roughness={0.25}
          />
        </instancedMesh>
      )}
      {placements.gifts.length > 0 && (
        <instancedMesh ref={giftsRef} args={[undefined, undefined, placements.gifts.length]} castShadow>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#ffffff" roughness={0.5} />
        </instancedMesh>
      )}
    </group>
  );
}

/**
 * 13 block gạch mặc định (3 viên/block) dành cho Scene3D / Landing khi chưa dùng lớp decor live của Playground
 */
const DEFAULT_PATH_BLOCKS: Array<{ x: number; z: number; rotY: number }> = [
  // Nhánh Nam
  { x: 0.0, z: 3.25, rotY: 0.0 },
  { x: 0.0, z: 5.15, rotY: 0.0 },
  { x: 0.0, z: 7.05, rotY: 0.0 },
  // Nhánh Đông
  { x: 2.75, z: -0.96, rotY: 1.984 },
  { x: 4.5, z: -1.73, rotY: 1.984 },
  { x: 6.25, z: -2.49, rotY: 1.984 },
  // Nhánh Tây Bắc
  { x: -2.75, z: -1.16, rotY: -2.013 },
  { x: -4.45, z: -1.97, rotY: -2.013 },
  { x: -6.15, z: -2.77, rotY: -2.013 },
  // Nhánh Tây Nam
  { x: -2.75, z: 1.62, rotY: -0.915 },
  { x: -4.25, z: 2.78, rotY: -0.915 },
  // Nhánh Bắc
  { x: 0.0, z: -3.6, rotY: 3.1416 },
  { x: 0.0, z: -5.55, rotY: 3.1416 },
];

const STATIC_PATH_BRICK_SLOTS = [
  { zOffset: -0.56, rotY: 0.014, width: 0.88, depth: 0.4, color: '#6b6058' },
  { zOffset: 0.0, rotY: -0.012, width: 0.86, depth: 0.4, color: '#73675f' },
  { zOffset: 0.56, rotY: 0.01, width: 0.88, depth: 0.4, color: '#665c54' },
] as const;

const PATHWAY_UNIT_BOX_GEO = new THREE.BoxGeometry(1, 1, 1);

const InstancedDefaultPathways = React.memo(function InstancedDefaultPathways() {
  const baseRef = useRef<THREE.InstancedMesh>(null);
  const topRef = useRef<THREE.InstancedMesh>(null);
  const totalBricks = DEFAULT_PATH_BLOCKS.length * STATIC_PATH_BRICK_SLOTS.length;

  useLayoutEffect(() => {
    if (!baseRef.current || !topRef.current) return;
    const blockDummy = new THREE.Object3D();
    const brickDummy = new THREE.Object3D();
    const boxDummy = new THREE.Object3D();
    const worldMat = new THREE.Matrix4();
    const color = new THREE.Color();
    let idx = 0;

    for (const blk of DEFAULT_PATH_BLOCKS) {
      const centerY = getSnowGroundElevation(blk.x, blk.z);
      const cosR = Math.cos(blk.rotY);
      const sinR = Math.sin(blk.rotY);

      blockDummy.position.set(blk.x, centerY, blk.z);
      blockDummy.rotation.set(0, blk.rotY, 0);
      blockDummy.scale.setScalar(1);
      blockDummy.updateMatrix();

      for (const brick of STATIC_PATH_BRICK_SLOTS) {
        const sampleX = blk.x + brick.zOffset * sinR;
        const sampleZ = blk.z + brick.zOffset * cosR;
        const localY = getSnowGroundElevation(sampleX, sampleZ) - centerY;

        brickDummy.position.set(0, localY, brick.zOffset);
        brickDummy.rotation.set(0, brick.rotY, 0);
        brickDummy.scale.setScalar(1);
        brickDummy.updateMatrix();

        // Đế gạch tối
        boxDummy.position.set(0, 0.014, 0);
        boxDummy.rotation.set(0, 0, 0);
        boxDummy.scale.set(brick.width, 0.036, brick.depth);
        boxDummy.updateMatrix();
        worldMat.multiplyMatrices(blockDummy.matrix, brickDummy.matrix).multiply(boxDummy.matrix);
        baseRef.current.setMatrixAt(idx, worldMat);

        // Mặt gạch phẳng phía trên
        boxDummy.position.set(0, 0.036, 0);
        boxDummy.scale.set(brick.width - 0.035, 0.026, brick.depth - 0.03);
        boxDummy.updateMatrix();
        worldMat.multiplyMatrices(blockDummy.matrix, brickDummy.matrix).multiply(boxDummy.matrix);
        topRef.current.setMatrixAt(idx, worldMat);
        topRef.current.setColorAt(idx, color.set(brick.color));
        idx++;
      }
    }

    baseRef.current.instanceMatrix.needsUpdate = true;
    topRef.current.instanceMatrix.needsUpdate = true;
    if (topRef.current.instanceColor) topRef.current.instanceColor.needsUpdate = true;
  }, [totalBricks]);

  return (
    <group name="instanced-default-pathways">
      <instancedMesh
        ref={baseRef}
        args={[PATHWAY_UNIT_BOX_GEO, undefined, totalBricks]}
        castShadow
        receiveShadow
        frustumCulled={false}
      >
        <meshStandardMaterial color="#524841" roughness={0.9} metalness={0.04} />
      </instancedMesh>
      <instancedMesh
        ref={topRef}
        args={[PATHWAY_UNIT_BOX_GEO, undefined, totalBricks]}
        castShadow
        receiveShadow
        frustumCulled={false}
      >
        <meshStandardMaterial color="#ffffff" roughness={0.85} metalness={0.05} />
      </instancedMesh>
    </group>
  );
});

export const VILLAGE_COLLISION_OBSTACLES: CollisionObstacle[] = [
  ...VILLAGE_PROPS.filter((p) => p.collisionRadius && p.collisionRadius > 0).map((p) => ({
    id: p.id,
    x: p.x,
    z: p.z,
    radius: p.collisionRadius!,
  })),
  ...PERIMETER_FOREST_PINES.filter((p) => p.collisionRadius && p.collisionRadius > 0).map((p) => ({
    id: p.id,
    x: p.x,
    z: p.z,
    radius: p.collisionRadius!,
  })),
];

function groupByModelUrl<T extends GlbInstanceTransform & { url: string }>(
  items: readonly T[],
): Array<{ url: string; items: GlbInstanceTransform[] }> {
  const map = new Map<string, GlbInstanceTransform[]>();
  for (const item of items) {
    let list = map.get(item.url);
    if (!list) {
      list = [];
      map.set(item.url, list);
    }
    list.push({
      x: item.x,
      y: item.y,
      z: item.z,
      rotX: item.rotX,
      rotY: item.rotY,
      rotZ: item.rotZ,
      scale: item.scale,
    });
  }
  return Array.from(map.entries()).map(([url, list]) => ({ url, items: list }));
}

const StaticVillagePropsLayer = React.memo(function StaticVillagePropsLayer({
  showOuterPerimeter,
}: {
  showOuterPerimeter: boolean;
}) {
  const propGroups = useMemo(() => {
    const props = showOuterPerimeter
      ? VILLAGE_PROPS
      : VILLAGE_PROPS.filter((p) => Math.hypot(p.x, p.z) <= 11.2);
    const resolved = props.map((p) => ({
      ...p,
      y: getSnowGroundElevation(p.x, p.z) + (p.yOffset ?? 0),
    }));
    return groupByModelUrl(resolved);
  }, [showOuterPerimeter]);

  return (
    <group name="village-props-instanced">
      {propGroups.map((group) => (
        <InstancedGlbGroup
          key={group.url}
          url={group.url}
          items={group.items}
          castShadow
          receiveShadow
        />
      ))}
    </group>
  );
});

const PerimeterForestLayer = React.memo(function PerimeterForestLayer() {
  const pineGroups = useMemo(() => {
    const resolved = PERIMETER_FOREST_PINES.map((p) => ({
      url: p.url,
      x: p.x,
      y: getSnowGroundElevation(p.x, p.z) + p.yOffset,
      z: p.z,
      rotY: p.rotY,
      scale: p.scale,
    }));
    return groupByModelUrl(resolved);
  }, []);

  return (
    <group name="outer-perimeter-forest">
      {pineGroups.map((group) => (
        <InstancedGlbGroup
          key={group.url}
          url={group.url}
          items={group.items}
          castShadow={false}
          receiveShadow={false}
        />
      ))}
      <PerimeterForestDecorations pines={PERIMETER_FOREST_PINES} />
    </group>
  );
});

export const KayKitHolidayVillage = React.memo(function KayKitHolidayVillage({
  showOuterPerimeter = true,
  showDefaultPathways = true,
}: {
  showOuterPerimeter?: boolean;
  showDefaultPathways?: boolean;
}) {
  const [forestReady, setForestReady] = useState(false);

  useEffect(() => {
    if (!showOuterPerimeter) return;
    const timerId = window.setTimeout(() => setForestReady(true), 450);
    return () => window.clearTimeout(timerId);
  }, [showOuterPerimeter]);

  const houseGroundY = getSnowGroundElevation(8.8, -3.6);
  const iglooGroundY = getSnowGroundElevation(-9.2, -3.8);
  const fireplaceY = getSnowGroundElevation(-6.8, 3.8);
  const lanternSouthY = getSnowGroundElevation(1.35, 7.2);

  return (
    <group name="kaykit-holiday-village">
      {/* Đường đi block gạch 3 viên/block gom 2 GPU InstancedMesh */}
      {showDefaultPathways && <InstancedDefaultPathways />}

      {/* Công trình & vật phẩm trang trí quảng trường tách Suspense riêng */}
      <Suspense fallback={null}>
        <StaticVillagePropsLayer showOuterPerimeter={showOuterPerimeter} />
      </Suspense>

      {/* Rừng cây thông tuyết rìa ngoài tải nối tiếp sau quảng trường (3 GLB instanced, không shadow pass) */}
      {showOuterPerimeter && forestReady && (
        <Suspense fallback={null}>
          <PerimeterForestLayer />
        </Suspense>
      )}

      {/* 4 điểm sáng ấm trọng tâm (giảm số dynamic light trong shader mỗi pixel) */}
      <pointLight
        position={[7.0, houseGroundY + 2.1, -1.6]}
        intensity={1.35}
        color="#fde68a"
        distance={7.5}
        decay={2.0}
      />
      <pointLight
        position={[-7.6, iglooGroundY + 1.7, -2.4]}
        intensity={0.95}
        color="#fef3c7"
        distance={6.0}
        decay={2.0}
      />
      <pointLight
        position={[-6.0, fireplaceY + 1.1, 3.6]}
        intensity={1.55}
        color="#fdba74"
        distance={6.0}
        decay={2.0}
      />
      <pointLight
        position={[1.35, lanternSouthY + 1.6, 7.2]}
        intensity={0.85}
        color="#fde047"
        distance={5.0}
        decay={2.0}
      />
    </group>
  );
});
