import * as THREE from 'three';
import type { CharacterType } from '../PlaygroundCharacter';

export type SkinToneId = 'peach' | 'fair' | 'tan' | 'bronze' | 'snow';
export type HairStyleId = 'short' | 'parted' | 'bob' | 'none';
export type HairColorId = 'brown' | 'black' | 'blonde' | 'ginger' | 'silver';
export type HatSlotId = 'santa_hat' | 'beanie' | 'reindeer_antlers' | 'none';
export type TopSlotId = 'christmas_sweater' | 'winter_coat';
export type BottomSlotId = 'pants' | 'voxel_skirt';
export type HeldItemId = 'candy_cane' | 'snowball' | 'sparkler' | 'gift_box' | null;

export interface CharacterAppearance {
  skinTone: SkinToneId;
  hairStyle: HairStyleId;
  hairColor: HairColorId;
  hat: HatSlotId;
  top: TopSlotId;
  bottom: BottomSlotId;
  scarf: boolean;
  heldItem: HeldItemId;
}

export const DEFAULT_CHARACTER_APPEARANCE: CharacterAppearance = {
  skinTone: 'peach',
  hairStyle: 'short',
  hairColor: 'brown',
  hat: 'santa_hat',
  top: 'christmas_sweater',
  bottom: 'pants',
  scarf: true,
  heldItem: 'candy_cane',
};

export const APPEARANCE_PRESETS_BY_TYPE: Record<CharacterType, CharacterAppearance> = {
  santa: {
    skinTone: 'peach',
    hairStyle: 'short',
    hairColor: 'silver',
    hat: 'santa_hat',
    top: 'winter_coat',
    bottom: 'pants',
    scarf: false,
    heldItem: 'candy_cane',
  },
  snowman: {
    skinTone: 'snow',
    hairStyle: 'none',
    hairColor: 'silver',
    hat: 'beanie',
    top: 'christmas_sweater',
    bottom: 'pants',
    scarf: true,
    heldItem: 'snowball',
  },
  reindeer: {
    skinTone: 'bronze',
    hairStyle: 'none',
    hairColor: 'brown',
    hat: 'reindeer_antlers',
    top: 'christmas_sweater',
    bottom: 'pants',
    scarf: true,
    heldItem: 'candy_cane',
  },
  elf: {
    skinTone: 'fair',
    hairStyle: 'parted',
    hairColor: 'blonde',
    hat: 'santa_hat',
    top: 'christmas_sweater',
    bottom: 'voxel_skirt',
    scarf: true,
    heldItem: 'gift_box',
  },
  penguin: {
    skinTone: 'snow',
    hairStyle: 'none',
    hairColor: 'black',
    hat: 'beanie',
    top: 'winter_coat',
    bottom: 'pants',
    scarf: true,
    heldItem: 'snowball',
  },
  minecraft: {
    skinTone: 'tan',
    hairStyle: 'short',
    hairColor: 'brown',
    hat: 'santa_hat',
    top: 'christmas_sweater',
    bottom: 'pants',
    scarf: false,
    heldItem: 'candy_cane',
  },
};

export const SKIN_TONE_COLORS: Record<SkinToneId, string> = {
  peach: '#fed7aa',
  fair: '#ffedd5',
  tan: '#d79a6d',
  bronze: '#a16207',
  snow: '#f8fafc',
};

export const HAIR_COLORS: Record<HairColorId, string> = {
  brown: '#4a2e18',
  black: '#111827',
  blonde: '#eab308',
  ginger: '#c2410c',
  silver: '#e2e8f0',
};

export const SKIN_TONE_OPTIONS: { id: SkinToneId; label: string; swatch: string }[] = [
  { id: 'peach', label: 'Hồng hào', swatch: SKIN_TONE_COLORS.peach },
  { id: 'fair', label: 'Sáng mịn', swatch: SKIN_TONE_COLORS.fair },
  { id: 'tan', label: 'Nâu ấm', swatch: SKIN_TONE_COLORS.tan },
  { id: 'bronze', label: 'Mật ong', swatch: SKIN_TONE_COLORS.bronze },
  { id: 'snow', label: 'Trắng tuyết', swatch: SKIN_TONE_COLORS.snow },
];

export const HAIR_STYLE_OPTIONS: { id: HairStyleId; label: string }[] = [
  { id: 'short', label: 'Tóc ngắn' },
  { id: 'parted', label: 'Rẽ ngôi' },
  { id: 'bob', label: 'Tóc bob' },
  { id: 'none', label: 'Ẩn tóc' },
];

export const HAIR_COLOR_OPTIONS: { id: HairColorId; label: string; swatch: string }[] = [
  { id: 'brown', label: 'Nâu', swatch: HAIR_COLORS.brown },
  { id: 'black', label: 'Đen', swatch: HAIR_COLORS.black },
  { id: 'blonde', label: 'Vàng', swatch: HAIR_COLORS.blonde },
  { id: 'ginger', label: 'Đỏ cam', swatch: HAIR_COLORS.ginger },
  { id: 'silver', label: 'Bạc', swatch: HAIR_COLORS.silver },
];

export const HAT_OPTIONS: { id: HatSlotId; label: string; icon: string }[] = [
  { id: 'santa_hat', label: 'Mũ Noel', icon: '🎅' },
  { id: 'beanie', label: 'Mũ len', icon: '🧶' },
  { id: 'reindeer_antlers', label: 'Tai tuần lộc', icon: '🦌' },
  { id: 'none', label: 'Không đội', icon: '✖' },
];

export const TOP_OPTIONS: { id: TopSlotId; label: string }[] = [
  { id: 'christmas_sweater', label: 'Áo len Noel' },
  { id: 'winter_coat', label: 'Áo khoác đông' },
];

export const BOTTOM_OPTIONS: { id: BottomSlotId; label: string }[] = [
  { id: 'pants', label: 'Quần dài' },
  { id: 'voxel_skirt', label: 'Váy voxel' },
];

export const HELD_ITEM_OPTIONS: { id: Exclude<HeldItemId, null>; label: string; icon: string }[] = [
  { id: 'candy_cane', label: 'Gậy kẹo kim cương', icon: '🍬' },
  { id: 'snowball', label: 'Quả cầu tuyết', icon: '❄️' },
  { id: 'sparkler', label: 'Pháo sáng', icon: '🎇' },
  { id: 'gift_box', label: 'Hộp quà', icon: '🎁' },
];

export interface ItemGripConfig {
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
  gripAnchor: 'bottom' | 'center';
  twoHanded: boolean;
}

export const ITEM_GRIP_CONFIG: Record<Exclude<HeldItemId, null>, ItemGripConfig> = {
  candy_cane: {
    position: [0, 0, -0.04],
    rotation: [Math.PI / 2 - 0.14, 0, 0],
    scale: 1.0,
    gripAnchor: 'bottom',
    twoHanded: false,
  },
  snowball: {
    position: [0, -0.05, 0.05],
    rotation: [0, 0, 0],
    scale: 1.0,
    gripAnchor: 'center',
    twoHanded: false,
  },
  sparkler: {
    position: [0, 0, -0.04],
    rotation: [Math.PI / 2 - 0.14, 0, 0],
    scale: 1.0,
    gripAnchor: 'bottom',
    twoHanded: false,
  },
  gift_box: {
    position: [-0.18, -0.02, 0.14],
    rotation: [0.55, 0, 0],
    scale: 1.0,
    gripAnchor: 'center',
    twoHanded: true,
  },
};

/**
 * Chuẩn hóa tâm cầm của mesh hoặc .glb về (0, 0, 0) tại RightHandSocket dựa trên Box3.
 */
export function computeBox3GripOffset(
  object: THREE.Object3D,
  anchor: 'bottom' | 'center' = 'bottom',
): [number, number, number] {
  object.updateWorldMatrix(true, true);
  const invRoot = object.matrixWorld.clone().invert();
  const localBox = new THREE.Box3();
  const tempMat = new THREE.Matrix4();
  const meshBox = new THREE.Box3();

  object.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.isMesh && mesh.geometry) {
      if (!mesh.geometry.boundingBox) {
        mesh.geometry.computeBoundingBox();
      }
      if (mesh.geometry.boundingBox) {
        tempMat.multiplyMatrices(invRoot, mesh.matrixWorld);
        meshBox.copy(mesh.geometry.boundingBox).applyMatrix4(tempMat);
        localBox.union(meshBox);
      }
    }
  });

  if (localBox.isEmpty()) return [0, 0, 0];

  const center = new THREE.Vector3();
  localBox.getCenter(center);
  const anchorY = anchor === 'bottom' ? localBox.min.y : center.y;
  const anchorZ = anchor === 'bottom' ? 0 : center.z;
  return [-center.x, -anchorY, -anchorZ];
}

// Bộ nhớ đệm CanvasTexture theo key cấu hình để chuyển trang phục thời gian thực không giật lag
const textureCache = new Map<string, THREE.CanvasTexture>();

function buildPixelCanvasTexture(
  cacheKey: string,
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const existing = textureCache.get(cacheKey);
  if (existing) return existing;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.imageSmoothingEnabled = false;
  draw(ctx, width, height);

  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;

  textureCache.set(cacheKey, tex);
  return tex;
}

export function getTorsoCanvasTexture(
  top: TopSlotId,
  skinTone: SkinToneId,
): THREE.CanvasTexture | null {
  return buildPixelCanvasTexture(`torso:${top}:${skinTone}`, 16, 20, (ctx, w, h) => {
    const baseColor = top === 'christmas_sweater' ? '#b11e31' : '#166138';
    const trimColor = top === 'christmas_sweater' ? '#f8fafc' : '#e2e8f0';
    const accentColor = top === 'christmas_sweater' ? '#166138' : '#b11e31';
    const skin = SKIN_TONE_COLORS[skinTone];

    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, w, h);

    // Cổ chữ V để lộ nhẹ tông da
    ctx.fillStyle = skin;
    ctx.fillRect(6, 0, 4, 2);
    ctx.fillRect(7, 2, 2, 1);

    if (top === 'christmas_sweater') {
      // Hoa văn áo len Giáng sinh (bông tuyết & sọc ngang pixel)
      ctx.fillStyle = accentColor;
      ctx.fillRect(0, 5, w, 2);
      ctx.fillRect(0, 12, w, 2);
      ctx.fillStyle = trimColor;
      for (let x = 1; x < w; x += 4) {
        ctx.fillRect(x, 7, 2, 2);
        ctx.fillRect(x + 1, 9, 1, 2);
      }
      // Viền gấu áo len
      ctx.fillStyle = trimColor;
      ctx.fillRect(0, h - 2, w, 2);
    } else {
      // Áo khoác mùa đông có hàng cúc vàng & đường nẹp trắng ở giữa
      ctx.fillStyle = trimColor;
      ctx.fillRect(7, 2, 2, h - 4);
      ctx.fillRect(0, h - 2, w, 2);
      ctx.fillStyle = '#f8ad1e';
      ctx.fillRect(7, 4, 2, 1);
      ctx.fillRect(7, 8, 2, 1);
      ctx.fillRect(7, 12, 2, 1);
    }

    // Thắt lưng da tối & khóa vàng
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, h - 5, w, 2);
    ctx.fillStyle = '#f8ad1e';
    ctx.fillRect(6, h - 5, 4, 2);
  });
}

export function getArmCanvasTexture(
  top: TopSlotId,
  skinTone: SkinToneId,
): THREE.CanvasTexture | null {
  return buildPixelCanvasTexture(`arm:${top}:${skinTone}`, 8, 16, (ctx, w, h) => {
    const sleeveColor = top === 'christmas_sweater' ? '#b11e31' : '#166138';
    const cuffColor = '#f8fafc';
    const skin = SKIN_TONE_COLORS[skinTone];

    // Tay áo dài tới cổ tay
    ctx.fillStyle = sleeveColor;
    ctx.fillRect(0, 0, w, 10);

    // Bo tay áo len trắng
    ctx.fillStyle = cuffColor;
    ctx.fillRect(0, 10, w, 2);

    // Bàn tay pixel theo skinTone
    ctx.fillStyle = skin;
    ctx.fillRect(0, 12, w, h - 12);
  });
}

export function getLegCanvasTexture(
  bottom: BottomSlotId,
  skinTone: SkinToneId,
): THREE.CanvasTexture | null {
  return buildPixelCanvasTexture(`leg:${bottom}:${skinTone}`, 8, 16, (ctx, w, h) => {
    const pantsColor = bottom === 'pants' ? '#1e3a8a' : SKIN_TONE_COLORS[skinTone];
    const sockColor = '#f8fafc';
    const bootColor = '#3b2314';

    ctx.fillStyle = pantsColor;
    ctx.fillRect(0, 0, w, 9);

    if (bottom === 'voxel_skirt') {
      // Tất dài ấm áp khi mặc váy voxel
      ctx.fillStyle = sockColor;
      ctx.fillRect(0, 7, w, 4);
      ctx.fillStyle = '#b11e31';
      ctx.fillRect(0, 8, w, 1);
    }

    // Giày bốt mùa đông pixel
    ctx.fillStyle = bootColor;
    ctx.fillRect(0, 11, w, h - 11);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(0, 11, w, 1);
  });
}

export function getHeadFaceCanvasTexture(
  skinTone: SkinToneId,
  hairColor: HairColorId,
): THREE.CanvasTexture | null {
  return buildPixelCanvasTexture(`head:${skinTone}:${hairColor}`, 16, 16, (ctx, w, h) => {
    ctx.fillStyle = SKIN_TONE_COLORS[skinTone];
    ctx.fillRect(0, 0, w, h);

    // Mái tóc nhẹ phía trán
    ctx.fillStyle = HAIR_COLORS[hairColor];
    ctx.fillRect(0, 0, w, 3);

    // Đôi mắt pixel
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(3, 6, 3, 2);
    ctx.fillRect(10, 6, 3, 2);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(4, 6, 2, 2);
    ctx.fillRect(10, 6, 2, 2);

    // Má hồng nhẹ
    ctx.fillStyle = '#fca5a5';
    ctx.fillRect(2, 9, 2, 1);
    ctx.fillRect(12, 9, 2, 1);

    // Mũi & nụ cười
    ctx.fillStyle = '#b45309';
    ctx.fillRect(7, 8, 2, 2);
    ctx.fillStyle = '#7c2d12';
    ctx.fillRect(6, 12, 4, 1);
  });
}
