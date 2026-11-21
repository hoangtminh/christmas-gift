/**
 * Thư viện danh mục đồ trang trí sân chơi 3D (Playground Decorations).
 * Sử dụng trực tiếp các mô hình 3D thật từ Blocky-Winter & KayKit Holiday Bits.
 */

export type PlaygroundDecorationType =
  | 'mini_tree'
  | 'santa'
  | 'elf_helper'
  | 'snowman'
  | 'gift_stack'
  | 'street_lamp'
  | 'gingerbread_house'
  | 'snow_bench'
  | 'igloo'
  | 'sled'
  | 'fireplace'
  | 'candy_cane_set'
  | 'snowball_cannon'
  | 'train_locomotive'
  | 'path_block';

export interface PlaygroundDecorationCatalogItem {
  id: PlaygroundDecorationType;
  name: string;
  icon: string;
  modelUrl: string;
  targetHeight: number;
  footprintRadius: number;
  ghostRadius?: number;
  isWalkable?: boolean;
  defaultScale: number;
  minScale: number;
  maxScale: number;
  description: string;
}

export const PLAYGROUND_DECORATIONS: PlaygroundDecorationCatalogItem[] = [
  {
    id: 'mini_tree',
    name: 'Cây thông tuyết nhỏ',
    icon: '🎄',
    modelUrl: '/models/blocky-winter/prop_pine_snow_small.glb',
    targetHeight: 1.55,
    footprintRadius: 0.42,
    defaultScale: 1.0,
    minScale: 0.7,
    maxScale: 1.6,
    description: 'Cây thông Noel nhỏ phủ tuyết Blocky-Winter',
  },
  {
    id: 'santa',
    name: 'Ông già Noel',
    icon: '🎅',
    modelUrl: '/models/blocky-winter/char_03_gift_giver.glb',
    targetHeight: 1.25,
    footprintRadius: 0.36,
    defaultScale: 1.0,
    minScale: 0.8,
    maxScale: 1.5,
    description: 'Mô hình Ông già Noel mang quà Giáng Sinh',
  },
  {
    id: 'elf_helper',
    name: 'Yêu tinh Giáng Sinh',
    icon: '🧝',
    modelUrl: '/models/blocky-winter/char_02_elf_helper.glb',
    targetHeight: 1.15,
    footprintRadius: 0.35,
    defaultScale: 1.0,
    minScale: 0.8,
    maxScale: 1.5,
    description: 'Chú yêu tinh phụ giúp Ông già Noel gói quà',
  },
  {
    id: 'snowman',
    name: 'Người tuyết',
    icon: '⛄',
    modelUrl: '/models/blocky-winter/prop_snowman_classic.glb',
    targetHeight: 1.2,
    footprintRadius: 0.38,
    defaultScale: 1.0,
    minScale: 0.7,
    maxScale: 1.6,
    description: 'Người tuyết đội mũ và khăn choàng ấm áp',
  },
  {
    id: 'gift_stack',
    name: 'Chồng hộp quà',
    icon: '🎁',
    modelUrl: '/models/blocky-winter/prop_present_stack.glb',
    targetHeight: 0.95,
    footprintRadius: 0.4,
    defaultScale: 1.0,
    minScale: 0.7,
    maxScale: 1.5,
    description: 'Tháp quà Giáng Sinh thắt nơ rực rỡ',
  },
  {
    id: 'street_lamp',
    name: 'Đèn đường Noel',
    icon: '🏮',
    modelUrl: '/models/blocky-winter/prop_lantern_post.glb',
    targetHeight: 1.85,
    footprintRadius: 0.28,
    defaultScale: 1.0,
    minScale: 0.8,
    maxScale: 1.4,
    description: 'Đèn đường cổ điển tỏa ánh sáng vàng ấm áp',
  },
  {
    id: 'gingerbread_house',
    name: 'Nhà bánh gừng',
    icon: '🏠',
    modelUrl: '/models/blocky-winter/prop_gingerbread_house.glb',
    targetHeight: 1.45,
    footprintRadius: 0.58,
    defaultScale: 1.0,
    minScale: 0.7,
    maxScale: 1.4,
    description: 'Ngôi nhà bánh gừng mái tuyết trắng',
  },
  {
    id: 'snow_bench',
    name: 'Ghế gỗ tuyết',
    icon: '🪑',
    modelUrl: '/models/blocky-winter/prop_bench_snow.glb',
    targetHeight: 0.8,
    footprintRadius: 0.48,
    defaultScale: 1.0,
    minScale: 0.8,
    maxScale: 1.3,
    description: 'Ghế gỗ công viên phủ lớp tuyết mỏng',
  },
  {
    id: 'igloo',
    name: 'Lều tuyết Igloo',
    icon: '🏔️',
    modelUrl: '/models/blocky-winter/prop_igloo.glb',
    targetHeight: 1.35,
    footprintRadius: 0.65,
    defaultScale: 1.0,
    minScale: 0.7,
    maxScale: 1.4,
    description: 'Lều tuyết vòm trắng giữ ấm giữa mùa đông',
  },
  {
    id: 'sled',
    name: 'Xe trượt tuyết',
    icon: '🛷',
    modelUrl: '/models/blocky-winter/prop_sled.glb',
    targetHeight: 0.32,
    footprintRadius: 0.46,
    defaultScale: 1.0,
    minScale: 0.8,
    maxScale: 1.4,
    description: 'Xe trượt tuyết bằng gỗ cổ điển',
  },
  {
    id: 'fireplace',
    name: 'Lò sưởi ấm áp',
    icon: '🔥',
    modelUrl: '/models/blocky-winter/prop_fireplace.glb',
    targetHeight: 1.35,
    footprintRadius: 0.5,
    defaultScale: 1.0,
    minScale: 0.8,
    maxScale: 1.4,
    description: 'Lò sưởi gạch đỏ rực lửa sưởi ấm sân tuyết',
  },
  {
    id: 'candy_cane_set',
    name: 'Cụm kẹo gậy',
    icon: '🍭',
    modelUrl: '/models/blocky-winter/prop_candy_cane_set.glb',
    targetHeight: 1.05,
    footprintRadius: 0.34,
    defaultScale: 1.0,
    minScale: 0.7,
    maxScale: 1.5,
    description: 'Cụm kẹo gậy bạc hà đỏ trắng cỡ lớn',
  },
  {
    id: 'snowball_cannon',
    name: 'Pháo bắn tuyết',
    icon: '❄️',
    modelUrl: '/models/kaykit-holiday/snowball_cannon.gltf',
    targetHeight: 0.95,
    footprintRadius: 0.45,
    defaultScale: 1.0,
    minScale: 0.75,
    maxScale: 1.4,
    description: 'Pháo bắn bóng tuyết KayKit vui nhộn',
  },
  {
    id: 'train_locomotive',
    name: 'Đầu tàu hỏa Noel',
    icon: '🚂',
    modelUrl: '/models/kaykit-holiday/train_locomotive.gltf',
    targetHeight: 1.15,
    footprintRadius: 0.56,
    defaultScale: 1.0,
    minScale: 0.75,
    maxScale: 1.4,
    description: 'Đầu tàu hỏa Giáng Sinh KayKit cổ điển',
  },
  {
    id: 'path_block',
    name: 'Lối đi block gạch',
    icon: '🧱',
    modelUrl: '',
    targetHeight: 0.06,
    footprintRadius: 0,
    ghostRadius: 0.78,
    isWalkable: true,
    defaultScale: 1.0,
    minScale: 0.75,
    maxScale: 1.5,
    description: 'Block 3 viên gạch xếp nối tiếp tạo đường đi trên tuyết',
  },
];

export function getPlaygroundDecorationConfig(
  type: string,
): PlaygroundDecorationCatalogItem {
  if (type === 'reindeer') {
    return PLAYGROUND_DECORATIONS.find((d) => d.id === 'elf_helper') || PLAYGROUND_DECORATIONS[0];
  }
  return (
    PLAYGROUND_DECORATIONS.find((d) => d.id === type) ||
    PLAYGROUND_DECORATIONS[0]
  );
}

/** Tỉ lệ thu gọn chuẩn khi nhân vật 3D cầm đồ trang trí trên tay */
export const HELD_DECOR_SCALE: Record<PlaygroundDecorationType, number> = {
  mini_tree: 0.34,
  santa: 0.36,
  elf_helper: 0.38,
  snowman: 0.36,
  gift_stack: 0.42,
  street_lamp: 0.26,
  gingerbread_house: 0.34,
  snow_bench: 0.36,
  igloo: 0.32,
  sled: 0.38,
  fireplace: 0.34,
  candy_cane_set: 0.38,
  snowball_cannon: 0.38,
  train_locomotive: 0.34,
  path_block: 0.34,
};

/** Mã hóa loại đồ trang trí đang cầm vào các bit 8..11 của bitmask di chuyển `flags` */
export function encodeHeldDecorFlags(
  heldDecorType?: PlaygroundDecorationType | null,
): number {
  if (!heldDecorType) return 0;
  const idx = PLAYGROUND_DECORATIONS.findIndex((d) => d.id === heldDecorType);
  if (idx < 0) return 0;
  return ((idx + 1) & 0x0f) << 8;
}

/** Giải mã loại đồ trang trí đang cầm từ `flags` nhận được qua socket */
export function decodeHeldDecorFromFlags(
  flags: number,
): PlaygroundDecorationType | null {
  const code = (flags >> 8) & 0x0f;
  if (code <= 0 || code > PLAYGROUND_DECORATIONS.length) return null;
  return PLAYGROUND_DECORATIONS[code - 1]?.id ?? null;
}

/** Kiểm tra ranh giới & va chạm khi đặt đồ trang trí sân chơi (Section 5 Quy Tắc Toán Học) */
export interface DecorObstacleRef {
  x: number;
  z: number;
  radius: number;
}

export interface DecorPlacementValidation {
  valid: boolean;
  reason?: 'boundary' | 'house_corridor' | 'collision';
  warningShadowEdge?: boolean;
}

export interface PlacedDecorPreset {
  decorId: PlaygroundDecorationType;
  x: number;
  z: number;
  rotationY: number; // Radian
  scale: number;
  zone: 'plaza' | 'gingerbread' | 'igloo' | 'fireplace' | 'perimeter';
}

export const DEFAULT_PLAYGROUND_PRESET: PlacedDecorPreset[] = [
  // 0. Hệ thống đường đi block gạch (3 viên/block) kết nối 4 phân khu & nhánh Bắc (13 block)
  // Nhánh Nam [0, 2.5] -> [0, 8.2]
  { decorId: 'path_block', x: 0.0, z: 3.25, rotationY: 0.0, scale: 1.0, zone: 'perimeter' },
  { decorId: 'path_block', x: 0.0, z: 5.15, rotationY: 0.0, scale: 1.0, zone: 'perimeter' },
  { decorId: 'path_block', x: 0.0, z: 7.05, rotationY: 0.0, scale: 1.0, zone: 'perimeter' },
  // Nhánh Đông [2.4, -0.8] -> [6.5, -2.6]
  { decorId: 'path_block', x: 2.75, z: -0.96, rotationY: 1.984, scale: 1.0, zone: 'perimeter' },
  { decorId: 'path_block', x: 4.5, z: -1.73, rotationY: 1.984, scale: 1.0, zone: 'perimeter' },
  { decorId: 'path_block', x: 6.25, z: -2.49, rotationY: 1.984, scale: 1.0, zone: 'perimeter' },
  // Nhánh Tây Bắc [-2.4, -1.0] -> [-6.2, -2.8]
  { decorId: 'path_block', x: -2.75, z: -1.16, rotationY: -2.013, scale: 1.0, zone: 'perimeter' },
  { decorId: 'path_block', x: -4.45, z: -1.97, rotationY: -2.013, scale: 1.0, zone: 'perimeter' },
  { decorId: 'path_block', x: -6.15, z: -2.77, rotationY: -2.013, scale: 1.0, zone: 'perimeter' },
  // Nhánh Tây Nam [-2.2, 1.2] -> [-4.8, 3.2]
  { decorId: 'path_block', x: -2.75, z: 1.62, rotationY: -0.915, scale: 1.0, zone: 'perimeter' },
  { decorId: 'path_block', x: -4.25, z: 2.78, rotationY: -0.915, scale: 1.0, zone: 'perimeter' },
  // Nhánh Bắc [0, -2.8] -> [0, -6.8]
  { decorId: 'path_block', x: 0.0, z: -3.6, rotationY: 3.1416, scale: 1.0, zone: 'perimeter' },
  { decorId: 'path_block', x: 0.0, z: -5.55, rotationY: 3.1416, scale: 1.0, zone: 'perimeter' },

  // 1. Khu Quảng Trường & Cổng Nam (4 món)
  { decorId: 'santa', x: 2.4, z: 2.4, rotationY: -0.55, scale: 1.0, zone: 'plaza' },
  { decorId: 'elf_helper', x: -2.4, z: 4.5, rotationY: 0.5, scale: 1.0, zone: 'plaza' },
  { decorId: 'gift_stack', x: -1.6, z: 2.5, rotationY: 0.3, scale: 1.0, zone: 'plaza' },
  { decorId: 'gift_stack', x: 1.8, z: -2.3, rotationY: -0.8, scale: 1.05, zone: 'plaza' },

  // 2. Khu Nhà Bánh Quy Phía Đông (3 món — đảm bảo hành lang 360° >= 4.41m)
  { decorId: 'candy_cane_set', x: 12.3, z: -6.4, rotationY: -0.6, scale: 1.05, zone: 'gingerbread' },
  { decorId: 'street_lamp', x: 4.4, z: -3.3, rotationY: 0.0, scale: 1.0, zone: 'gingerbread' },
  { decorId: 'mini_tree', x: 13.1, z: -2.2, rotationY: 0.2, scale: 1.1, zone: 'gingerbread' },

  // 3. Khu Làng Igloo & Đấu Tuyết Tây Bắc (3 món — thông thoáng lối đi NW)
  { decorId: 'snowball_cannon', x: -4.6, z: -4.4, rotationY: 2.35, scale: 1.0, zone: 'igloo' },
  { decorId: 'sled', x: -10.8, z: -6.2, rotationY: 0.7, scale: 1.0, zone: 'igloo' },
  { decorId: 'snowman', x: -4.8, z: -6.5, rotationY: 0.3, scale: 1.0, zone: 'igloo' },

  // 4. Góc Lò Sưởi & Nghỉ Chân Tây Nam (3 món — tạo cụm ghế chữ L)
  { decorId: 'snow_bench', x: -8.4, z: 1.5, rotationY: 1.57, scale: 1.0, zone: 'fireplace' },
  { decorId: 'mini_tree', x: -9.8, z: 2.8, rotationY: 0.4, scale: 1.05, zone: 'fireplace' },
  { decorId: 'gift_stack', x: -5.5, z: 6.2, rotationY: -0.2, scale: 1.0, zone: 'fireplace' },

  // 5. Vành Đai & Tiểu Cảnh Kết Nối (5 món)
  { decorId: 'train_locomotive', x: 4.2, z: 6.8, rotationY: -0.75, scale: 1.05, zone: 'perimeter' },
  { decorId: 'street_lamp', x: 0.8, z: -7.8, rotationY: 0.0, scale: 1.0, zone: 'perimeter' },
  { decorId: 'mini_tree', x: -3.2, z: -9.5, rotationY: 0.1, scale: 1.1, zone: 'perimeter' },
  { decorId: 'mini_tree', x: 6.2, z: -8.8, rotationY: -0.5, scale: 1.1, zone: 'perimeter' },
  { decorId: 'mini_tree', x: 7.8, z: 4.5, rotationY: 0.9, scale: 1.15, zone: 'perimeter' },
];

export function validateDecorPlacement(
  x: number,
  z: number,
  decorRadius = 0.4,
  obstacles?: DecorObstacleRef[],
  isWalkable = false,
): DecorPlacementValidation {
  const centerDist = Math.hypot(x, z);
  const warningShadowEdge = centerDist > 15.5;
  const effectiveBound = isWalkable ? 0.78 : decorRadius;

  // 1. Giới hạn biên sân chơi: sqrt(x^2 + z^2) + r_decor <= 16.5m
  if (centerDist + effectiveBound > 16.5) {
    return { valid: false, reason: 'boundary', warningShadowEdge };
  }

  // Cho phép block đường đi đặt nối tiếp nhau & sát hiên công trình, chỉ tránh đè vào lõi công trình
  if (isWalkable) {
    if (centerDist < 1.8) {
      return { valid: false, reason: 'collision', warningShadowEdge };
    }
    if (Math.hypot(x - 8.8, z + 3.6) < 2.85) {
      return { valid: false, reason: 'collision', warningShadowEdge };
    }
    if (obstacles && obstacles.length > 0) {
      for (let i = 0; i < obstacles.length; i++) {
        const obs = obstacles[i];
        if (obs.radius > 0 && Math.hypot(x - obs.x, z - obs.z) < obs.radius + 0.12) {
          return { valid: false, reason: 'collision', warningShadowEdge };
        }
      }
    }
    return { valid: true, warningShadowEdge };
  }

  // Không chồng lên gốc cây trung tâm [0, 0] hoặc biển gỗ [0, 1.45]
  if (centerDist < 1.42 + decorRadius + 1.05) {
    return { valid: false, reason: 'collision', warningShadowEdge };
  }
  if (Math.hypot(x, z - 1.45) < 0.48 + decorRadius + 0.95) {
    return { valid: false, reason: 'collision', warningShadowEdge };
  }

  // 2. Bảo vệ hành lang chạy vòng 360° quanh Nhà Bánh Quy [8.8, -3.6]:
  // sqrt((x - 8.8)^2 + (z + 3.6)^2) >= 2.55 + 1.5 + r_decor = 4.05 + r_decor
  const houseDist = Math.hypot(x - 8.8, z + 3.6);
  if (houseDist < 4.05 + decorRadius) {
    return { valid: false, reason: 'house_corridor', warningShadowEdge };
  }

  // 3. Khoảng cách thông thủy giữa 2 vật thể: dist >= rA + rB + d_walk (1.1m)
  if (obstacles && obstacles.length > 0) {
    for (let i = 0; i < obstacles.length; i++) {
      const obs = obstacles[i];
      if (obs.radius <= 0) continue;
      if (Math.hypot(x - obs.x, z - obs.z) < obs.radius + decorRadius + 1.1) {
        return { valid: false, reason: 'collision', warningShadowEdge };
      }
    }
  }

  return { valid: true, warningShadowEdge };
}

/** Kiểm tra khoảng cách & va chạm đặt đồ hợp lệ trên toàn vùng sân chơi mở rộng (<= 16.5m) */
export function isValidDecorPlacement(
  x: number,
  z: number,
  decorRadius = 0.4,
  obstacles?: DecorObstacleRef[],
  isWalkable = false,
): boolean {
  return validateDecorPlacement(x, z, decorRadius, obstacles, isWalkable).valid;
}
