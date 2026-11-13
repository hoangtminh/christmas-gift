export interface DecorationColor {
  id: string;
  name: string;
  hex: string;
  secondaryHex?: string;
  glowHex: string;
}

export type TreeOrnamentTier = 'lower' | 'middle' | 'upper';

export interface TreeDecorationItem {
  id: string;
  name: string;
  shortName: string;
  icon: string;
  modelUrl: string;
  targetSize: number;
  tier: TreeOrnamentTier;
  category: 'ornament' | 'toy' | 'festive' | 'food';
  description: string;
  defaultColorId: string;
  colors: DecorationColor[];
}

export const TREE_DECORATIONS: TreeDecorationItem[] = [
  {
    id: 'present_sphere',
    name: 'Quả Châu Quà Tặng',
    shortName: 'Quả châu quà',
    icon: '🔮',
    modelUrl: '/models/kaykit-holiday/present_sphere_A_red.gltf',
    targetSize: 0.2,
    tier: 'lower',
    category: 'ornament',
    description: 'Quả châu thắt nơ KayKit sang trọng treo cây thông',
    defaultColorId: 'crimson',
    colors: [
      { id: 'crimson', name: 'Đỏ Nhung', hex: '#B91C1C', glowHex: '#EF4444' },
      { id: 'gold', name: 'Vàng Kim', hex: '#F59E0B', glowHex: '#FBBF24' },
      { id: 'emerald', name: 'Ngọc Lục', hex: '#047857', glowHex: '#10B981' },
      { id: 'midnight', name: 'Xanh Đêm', hex: '#1D4ED8', glowHex: '#60A5FA' },
      { id: 'rose', name: 'Hồng Đào', hex: '#E11D48', glowHex: '#FB7185' },
    ],
  },
  {
    id: 'bell',
    name: 'Chuông Lễ Hội 3D',
    shortName: 'Chuông lễ hội',
    icon: '🔔',
    modelUrl: '/models/kaykit-holiday/bell_decorated.gltf',
    targetSize: 0.2,
    tier: 'upper',
    category: 'festive',
    description: 'Chiếc chuông trang trí lá nhựa ruồi ngân vang mùa Noel',
    defaultColorId: 'gold_bell',
    colors: [
      { id: 'gold_bell', name: 'Vàng Hoàng Gia', hex: '#F59E0B', glowHex: '#FDE047' },
      { id: 'silver_bell', name: 'Bạc Ánh Trăng', hex: '#94A3B8', glowHex: '#E2E8F0' },
      { id: 'crimson_bell', name: 'Đỏ Lễ Hội', hex: '#DC2626', glowHex: '#F87171' },
    ],
  },
  {
    id: 'gift_box',
    name: 'Hộp Quà May Mắn',
    shortName: 'Hộp quà',
    icon: '🎁',
    modelUrl: '/models/kaykit-holiday/present_A_red.gltf',
    targetSize: 0.19,
    tier: 'lower',
    category: 'festive',
    description: 'Hộp quà thắt nơ chứa đựng lời chúc an lành',
    defaultColorId: 'crimson_gift',
    colors: [
      { id: 'crimson_gift', name: 'Đỏ Nơ Vàng', hex: '#DC2626', secondaryHex: '#F59E0B', glowHex: '#F87171' },
      { id: 'emerald_gift', name: 'Xanh Nơ Bạc', hex: '#059669', secondaryHex: '#E2E8F0', glowHex: '#34D399' },
      { id: 'gold_gift', name: 'Vàng Nơ Đỏ', hex: '#D97706', secondaryHex: '#DC2626', glowHex: '#FBBF24' },
      { id: 'navy_gift', name: 'Lam Nơ Vàng', hex: '#1E40AF', secondaryHex: '#F59E0B', glowHex: '#60A5FA' },
    ],
  },
  {
    id: 'gingerbread',
    name: 'Người Bánh Gừng',
    shortName: 'Bánh gừng',
    icon: '🍪',
    modelUrl: '/models/kaykit-holiday/gingerbread_man.gltf',
    targetSize: 0.21,
    tier: 'middle',
    category: 'food',
    description: 'Chú người bánh gừng thơm phức hương vị Giáng Sinh',
    defaultColorId: 'ginger_brown',
    colors: [
      { id: 'ginger_brown', name: 'Nâu Mật', hex: '#92400E', secondaryHex: '#DC2626', glowHex: '#F59E0B' },
      { id: 'vanilla_cream', name: 'Bơ Sữa', hex: '#B45309', secondaryHex: '#F59E0B', glowHex: '#FCD34D' },
    ],
  },
  {
    id: 'candy_cane',
    name: 'Kẹo Gậy Bạc Hà',
    shortName: 'Kẹo gậy',
    icon: '🦯',
    modelUrl: '/models/kaykit-holiday/candycane_small.gltf',
    targetSize: 0.22,
    tier: 'upper',
    category: 'food',
    description: 'Kẹo bạc hà sọc đỏ trắng ngọt ngào',
    defaultColorId: 'red_cane',
    colors: [
      { id: 'red_cane', name: 'Đỏ - Trắng', hex: '#DC2626', secondaryHex: '#FFFFFF', glowHex: '#F87171' },
      { id: 'green_cane', name: 'Xanh - Trắng', hex: '#059669', secondaryHex: '#FFFFFF', glowHex: '#34D399' },
    ],
  },
  {
    id: 'snowman',
    name: 'Người Tuyết Tí Hon',
    shortName: 'Người tuyết',
    icon: '⛄',
    modelUrl: '/models/kaykit-holiday/snowman_B.gltf',
    targetSize: 0.22,
    tier: 'lower',
    category: 'toy',
    description: 'Người tuyết đội mũ dễ thương treo trên tán cây',
    defaultColorId: 'red_scarf',
    colors: [
      { id: 'red_scarf', name: 'Khăn Đỏ', hex: '#F8FAFC', secondaryHex: '#DC2626', glowHex: '#FDA4AF' },
      { id: 'blue_scarf', name: 'Khăn Lam', hex: '#F8FAFC', secondaryHex: '#2563EB', glowHex: '#93C5FD' },
    ],
  },
  {
    id: 'wreath',
    name: 'Vòng Nguyệt Quế',
    shortName: 'Nguyệt quế',
    icon: '🌿',
    modelUrl: '/models/kaykit-holiday/wreath.gltf',
    targetSize: 0.2,
    tier: 'lower',
    category: 'festive',
    description: 'Vòng nguyệt quế xanh thắt nơ đỏ đón Giáng Sinh',
    defaultColorId: 'emerald',
    colors: [
      { id: 'emerald', name: 'Xanh Lá Thông', hex: '#047857', glowHex: '#10B981' },
      { id: 'gold', name: 'Ánh Kim', hex: '#F59E0B', glowHex: '#FDE047' },
    ],
  },
  {
    id: 'lantern_mini',
    name: 'Đèn Lồng Ấm Áp',
    shortName: 'Đèn lồng',
    icon: '🏮',
    modelUrl: '/models/kaykit-holiday/lantern_mini.gltf',
    targetSize: 0.2,
    tier: 'middle',
    category: 'ornament',
    description: 'Chiếc đèn lồng nhỏ tỏa ánh sáng vàng dịu nhẹ',
    defaultColorId: 'gold',
    colors: [
      { id: 'gold', name: 'Vàng Ấm', hex: '#F59E0B', glowHex: '#FDE047' },
      { id: 'crimson', name: 'Đỏ Rực', hex: '#DC2626', glowHex: '#F87171' },
    ],
  },
  {
    id: 'hot_cocoa',
    name: 'Ly Ca Cao Nóng',
    shortName: 'Ca cao nóng',
    icon: '☕',
    modelUrl: '/models/kaykit-holiday/hot_chocolate_decorated.gltf',
    targetSize: 0.19,
    tier: 'middle',
    category: 'food',
    description: 'Tách sô-cô-la nóng phủ kem kẹo dẻo ấm bụng đêm đông',
    defaultColorId: 'warm_brown',
    colors: [
      { id: 'warm_brown', name: 'Sô-cô-la', hex: '#8B4513', glowHex: '#F59E0B' },
      { id: 'crimson', name: 'Cốc Đỏ', hex: '#B91C1C', glowHex: '#F87171' },
    ],
  },
  {
    id: 'cookie',
    name: 'Bánh Quy Noel',
    shortName: 'Bánh quy',
    icon: '🥨',
    modelUrl: '/models/kaykit-holiday/cookie.gltf',
    targetSize: 0.18,
    tier: 'middle',
    category: 'food',
    description: 'Chiếc bánh quy giòn thơm dành tặng Ông già Noel',
    defaultColorId: 'caramel',
    colors: [
      { id: 'caramel', name: 'Vàng Nướng', hex: '#B45309', glowHex: '#FBBF24' },
      { id: 'frost', name: 'Phủ Kem', hex: '#CBD5E1', glowHex: '#F8FAFC' },
    ],
  },
];

const LEGACY_ORNAMENT_ALIASES: Record<string, string> = {
  bauble: 'present_sphere',
  teddy_bear: 'snowman',
  star: 'bell',
  stocking: 'wreath',
};

export function getDecorationById(id?: string): TreeDecorationItem {
  if (id && LEGACY_ORNAMENT_ALIASES[id]) {
    const mapped = TREE_DECORATIONS.find((d) => d.id === LEGACY_ORNAMENT_ALIASES[id]);
    if (mapped) return mapped;
  }
  return TREE_DECORATIONS.find((d) => d.id === id) || TREE_DECORATIONS[0];
}

export function getDefaultDecoration(): TreeDecorationItem {
  return TREE_DECORATIONS[0];
}

export function getDecorationColor(
  decor: TreeDecorationItem,
  colorId?: string,
): DecorationColor {
  if (colorId) {
    const found = decor.colors.find((c) => c.id === colorId);
    if (found) return found;
  }
  return decor.colors.find((c) => c.id === decor.defaultColorId) || decor.colors[0];
}
