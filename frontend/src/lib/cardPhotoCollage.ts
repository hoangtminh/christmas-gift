/**
 * Shared 1–4 photo holiday collage layout engine & export renderer.
 * Keeps live canvas preview and final composite export 100% pixel-identical.
 */

export const MAX_CARD_PHOTOS = 4;
export const MAX_CARD_PHOTO_BYTES = 2 * 1024 * 1024; // 2MB per photo
export const CARD_CANVAS_WIDTH = 960;
export const CARD_CANVAS_HEIGHT = 600;
export const MIN_FRAME_SCALE = 0.55;
export const MAX_FRAME_SCALE = 1.9;

export type CardPaperId =
  | 'cream-postcard'
  | 'velvet-crimson'
  | 'deep-pine'
  | 'frosted-blush'
  | 'kraft-botanical'
  | 'vintage-airmail'
  | 'crimson-tartan'
  | 'winter-watercolor'
  | 'gingerbread-gingham'
  | 'nordic-knit'
  | 'midnight-gold';

export type CardOverlayEffectId =
  | 'none'
  | 'snowdrift'
  | 'fairy-lights'
  | 'frosted-ice'
  | 'foil-dust';

export const CARD_OVERLAY_EFFECTS: Array<{ id: CardOverlayEffectId; name: string }> = [
  { id: 'none', name: 'Mặc định' },
  { id: 'fairy-lights', name: 'Đèn Bokeh' },
  { id: 'snowdrift', name: 'Tuyết đáy' },
  { id: 'frosted-ice', name: 'Sương giá' },
  { id: 'foil-dust', name: 'Kim tuyến' },
];

export interface CardPaperTheme {
  id: CardPaperId;
  name: string;
  desc: string;
  swatchBg: string;
  swatchBorder: string;
  textColor: string;
  isDark?: boolean;
}

export const CARD_PAPER_THEMES: CardPaperTheme[] = [
  {
    id: 'cream-postcard',
    name: 'Kem Cổ Điển',
    desc: 'Giấy kem mỹ thuật ấm áp viền chỉ khâu bưu thiếp',
    swatchBg: 'radial-gradient(circle at 50% 45%, #FAF0E2, #EAD4B8)',
    swatchBorder: '#C9A477',
    textColor: '#3D2C1D',
  },
  {
    id: 'velvet-crimson',
    name: 'Đỏ Nhung',
    desc: 'Truyền thống ấm áp sang trọng (#8B1E24) viền vàng kim',
    swatchBg: 'radial-gradient(circle at 50% 40%, #A3242C, #6E1319)',
    swatchBorder: '#D4AF37',
    textColor: '#FFF8E7',
    isDark: true,
  },
  {
    id: 'deep-pine',
    name: 'Xanh Thông Sâu',
    desc: 'Rừng thông Bắc Âu trầm ấm (#1B3B2B) viền hổ phách',
    swatchBg: 'radial-gradient(circle at 50% 40%, #244F39, #132A1E)',
    swatchBorder: '#E09F3E',
    textColor: '#F4F1EA',
    isDark: true,
  },
  {
    id: 'frosted-blush',
    name: 'Hồng Phấn Tuyết',
    desc: 'Pastel ngọt ngào dịu mắt (#F6E2E0) hợp thiệp đôi',
    swatchBg: 'radial-gradient(circle at 50% 40%, #FFF2F0, #F2D3D0)',
    swatchBorder: '#C97B84',
    textColor: '#5C2A32',
  },
  {
    id: 'kraft-botanical',
    name: 'Kraft Thông Quế',
    desc: 'Giấy kraft mộc họa tiết lá thông & quả mọng (Pinterest Rustic)',
    swatchBg: 'linear-gradient(135deg, #DFC29B, #C59968)',
    swatchBorder: '#8C5E34',
    textColor: '#2D1C10',
  },
  {
    id: 'vintage-airmail',
    name: 'Thư Vintage',
    desc: 'Bưu thiếp AirMail viền sọc đỏ xanh cổ điển',
    swatchBg: 'repeating-linear-gradient(135deg, #B11E31 0 5px, #FDF8EE 5px 10px, #1D3A5F 10px 15px, #FDF8EE 15px 20px)',
    swatchBorder: '#B11E31',
    textColor: '#2B2118',
  },
  {
    id: 'crimson-tartan',
    name: 'Kẻ Tartan Đỏ',
    desc: 'Vải caro Scotland Giáng Sinh ấm cúng (Pinterest Plaid)',
    swatchBg: 'repeating-linear-gradient(0deg, rgba(20,78,46,0.45) 0 6px, transparent 6px 18px), repeating-linear-gradient(90deg, rgba(229,161,31,0.35) 0 2px, transparent 2px 18px), #8F1927',
    swatchBorder: '#E5A11F',
    textColor: '#3D2C1D',
  },
  {
    id: 'winter-watercolor',
    name: 'Màu Nước Tuyết',
    desc: 'Nền màu nước xanh băng pastel & đồi tuyết dịu nhẹ',
    swatchBg: 'linear-gradient(180deg, #EDF6FD 0%, #CEE3F8 65%, #FFFFFF 100%)',
    swatchBorder: '#7BA7D2',
    textColor: '#1E293B',
  },
  {
    id: 'gingerbread-gingham',
    name: 'Caro Bánh Quy',
    desc: 'Nền gingham hồng kem kiểu tiệm bánh Giáng Sinh',
    swatchBg: 'repeating-linear-gradient(0deg, rgba(236,162,146,0.38) 0 6px, transparent 6px 12px), repeating-linear-gradient(90deg, rgba(236,162,146,0.38) 0 6px, transparent 6px 12px), #FFF8F2',
    swatchBorder: '#D98A7C',
    textColor: '#4A2C1D',
  },
  {
    id: 'nordic-knit',
    name: 'Len Bắc Âu',
    desc: 'Họa tiết len đan Scandinavian đỏ - xanh lá - kem',
    swatchBg: 'linear-gradient(180deg, #B11E31 0 20%, #FAF4EA 20% 80%, #166138 80% 100%)',
    swatchBorder: '#B11E31',
    textColor: '#332018',
  },
  {
    id: 'midnight-gold',
    name: 'Đêm Sao Ánh Kim',
    desc: 'Nền xanh đêm sang trọng viền nhũ vàng lấp lánh',
    swatchBg: 'radial-gradient(circle at 30% 30%, #19355E, #081429)',
    swatchBorder: '#F8AD1E',
    textColor: '#FAF0E2',
    isDark: true,
  },
];

export function getCardPaperTheme(id?: CardPaperId): CardPaperTheme {
  return CARD_PAPER_THEMES.find((t) => t.id === id) || CARD_PAPER_THEMES[0];
}

export type CardPhotoLayoutId =
  | 'polaroid-scatter'
  | 'postcard-split'
  | 'garland-hang'
  | 'scallop-album'
  | 'filmstrip-winter';

export type CardPhotoFrameStyle =
  | 'polaroid'
  | 'gold-double'
  | 'scallop'
  | 'crimson-mat'
  | 'film';

export type CardPhotoOrnament =
  | 'tape-red'
  | 'tape-green'
  | 'clothespin'
  | 'gold-pin'
  | 'holly'
  | 'candy-corner';

export interface CardPhotoSlot {
  /** Normalized center X (0..1 of canvas width) */
  cx: number;
  /** Normalized center Y (0..1 of canvas height) */
  cy: number;
  /** Normalized outer slot width (0..1) */
  w: number;
  /** Normalized outer slot height (0..1) */
  h: number;
  /** Rotation angle in degrees */
  rotationDeg: number;
  frameStyle: CardPhotoFrameStyle;
  ornament: CardPhotoOrnament;
}

export interface CardPhotoFrameTransform {
  /** Normalized offset relative to canvas width/height */
  dx: number;
  dy: number;
  /** Scale multiplier applied uniformly to slot w/h */
  scale: number;
}

export const DEFAULT_FRAME_TRANSFORM: CardPhotoFrameTransform = { dx: 0, dy: 0, scale: 1 };

export interface CardTextRegion {
  /** Normalized region within 0..1 of canvas width/height, disjoint from photo slots */
  x: number;
  y: number;
  w: number;
  h: number;
  align: 'left' | 'center';
}

export interface CardPhotoLayoutPreset {
  id: CardPhotoLayoutId;
  name: string;
  desc: string;
  textRegion: CardTextRegion;
  variants: Record<1 | 2 | 3 | 4, CardPhotoSlot[]>;
}

export interface CardPhotoItem {
  id: string;
  name: string;
  size: number;
  previewUrl: string;
  img: HTMLImageElement;
}

export const CARD_PHOTO_LAYOUTS: CardPhotoLayoutPreset[] = [
  {
    id: 'polaroid-scatter',
    name: 'Polaroid nghiêng',
    desc: 'Khung Polaroid phía trên • Lời chúc tách riêng bên dưới',
    textRegion: { x: 0.05, y: 0.77, w: 0.9, h: 0.185, align: 'center' },
    variants: {
      1: [
        { cx: 0.5, cy: 0.39, w: 0.48, h: 0.62, rotationDeg: -2.5, frameStyle: 'polaroid', ornament: 'tape-red' },
      ],
      2: [
        { cx: 0.295, cy: 0.39, w: 0.37, h: 0.54, rotationDeg: -4.5, frameStyle: 'polaroid', ornament: 'tape-red' },
        { cx: 0.705, cy: 0.39, w: 0.37, h: 0.54, rotationDeg: 4.5, frameStyle: 'polaroid', ornament: 'tape-green' },
      ],
      3: [
        { cx: 0.205, cy: 0.385, w: 0.27, h: 0.49, rotationDeg: -5.0, frameStyle: 'polaroid', ornament: 'tape-red' },
        { cx: 0.5, cy: 0.36, w: 0.28, h: 0.51, rotationDeg: 2.0, frameStyle: 'polaroid', ornament: 'gold-pin' },
        { cx: 0.795, cy: 0.4, w: 0.27, h: 0.49, rotationDeg: 5.5, frameStyle: 'polaroid', ornament: 'holly' },
      ],
      4: [
        { cx: 0.255, cy: 0.205, w: 0.27, h: 0.305, rotationDeg: -5.5, frameStyle: 'polaroid', ornament: 'tape-red' },
        { cx: 0.715, cy: 0.205, w: 0.27, h: 0.305, rotationDeg: 5.0, frameStyle: 'polaroid', ornament: 'tape-green' },
        { cx: 0.285, cy: 0.555, w: 0.27, h: 0.305, rotationDeg: 4.5, frameStyle: 'polaroid', ornament: 'gold-pin' },
        { cx: 0.745, cy: 0.555, w: 0.27, h: 0.305, rotationDeg: -5.0, frameStyle: 'polaroid', ornament: 'holly' },
      ],
    },
  },
  {
    id: 'postcard-split',
    name: 'Bưu thiếp kép',
    desc: 'Lời chúc bên trái • Khung viền vàng bên phải',
    textRegion: { x: 0.04, y: 0.06, w: 0.37, h: 0.67, align: 'left' },
    variants: {
      1: [
        { cx: 0.705, cy: 0.5, w: 0.45, h: 0.76, rotationDeg: -2.0, frameStyle: 'gold-double', ornament: 'gold-pin' },
      ],
      2: [
        { cx: 0.7, cy: 0.28, w: 0.4, h: 0.38, rotationDeg: -3.0, frameStyle: 'gold-double', ornament: 'gold-pin' },
        { cx: 0.71, cy: 0.71, w: 0.4, h: 0.38, rotationDeg: 3.0, frameStyle: 'gold-double', ornament: 'tape-red' },
      ],
      3: [
        { cx: 0.705, cy: 0.275, w: 0.43, h: 0.36, rotationDeg: -2.5, frameStyle: 'gold-double', ornament: 'gold-pin' },
        { cx: 0.58, cy: 0.705, w: 0.22, h: 0.36, rotationDeg: 3.5, frameStyle: 'gold-double', ornament: 'tape-green' },
        { cx: 0.83, cy: 0.705, w: 0.22, h: 0.36, rotationDeg: -4.0, frameStyle: 'gold-double', ornament: 'holly' },
      ],
      4: [
        { cx: 0.575, cy: 0.29, w: 0.22, h: 0.35, rotationDeg: -4.0, frameStyle: 'gold-double', ornament: 'gold-pin' },
        { cx: 0.83, cy: 0.29, w: 0.22, h: 0.35, rotationDeg: 4.5, frameStyle: 'gold-double', ornament: 'tape-red' },
        { cx: 0.575, cy: 0.71, w: 0.22, h: 0.35, rotationDeg: 3.5, frameStyle: 'gold-double', ornament: 'tape-green' },
        { cx: 0.83, cy: 0.71, w: 0.22, h: 0.35, rotationDeg: -4.5, frameStyle: 'gold-double', ornament: 'holly' },
      ],
    },
  },
  {
    id: 'garland-hang',
    name: 'Dây treo Noel',
    desc: 'Kẹp gỗ treo ảnh trên dây thông • Lời chúc bên dưới',
    textRegion: { x: 0.05, y: 0.765, w: 0.9, h: 0.19, align: 'center' },
    variants: {
      1: [
        { cx: 0.5, cy: 0.405, w: 0.34, h: 0.54, rotationDeg: -2.0, frameStyle: 'polaroid', ornament: 'clothespin' },
      ],
      2: [
        { cx: 0.33, cy: 0.405, w: 0.26, h: 0.48, rotationDeg: -4.5, frameStyle: 'polaroid', ornament: 'clothespin' },
        { cx: 0.67, cy: 0.425, w: 0.26, h: 0.48, rotationDeg: 4.5, frameStyle: 'polaroid', ornament: 'clothespin' },
      ],
      3: [
        { cx: 0.23, cy: 0.39, w: 0.225, h: 0.44, rotationDeg: -5.0, frameStyle: 'polaroid', ornament: 'clothespin' },
        { cx: 0.5, cy: 0.43, w: 0.225, h: 0.44, rotationDeg: 2.5, frameStyle: 'polaroid', ornament: 'clothespin' },
        { cx: 0.77, cy: 0.4, w: 0.225, h: 0.44, rotationDeg: 5.0, frameStyle: 'polaroid', ornament: 'clothespin' },
      ],
      4: [
        { cx: 0.165, cy: 0.375, w: 0.195, h: 0.4, rotationDeg: -5.5, frameStyle: 'polaroid', ornament: 'clothespin' },
        { cx: 0.388, cy: 0.445, w: 0.195, h: 0.4, rotationDeg: 4.5, frameStyle: 'polaroid', ornament: 'clothespin' },
        { cx: 0.612, cy: 0.385, w: 0.195, h: 0.4, rotationDeg: -4.0, frameStyle: 'polaroid', ornament: 'clothespin' },
        { cx: 0.835, cy: 0.455, w: 0.195, h: 0.4, rotationDeg: 5.5, frameStyle: 'polaroid', ornament: 'clothespin' },
      ],
    },
  },
  {
    id: 'scallop-album',
    name: 'Album viền ren',
    desc: 'Khung nổi bật viền ren & tem Noel • Lời chúc tách riêng',
    textRegion: { x: 0.05, y: 0.765, w: 0.9, h: 0.19, align: 'center' },
    variants: {
      1: [
        { cx: 0.47, cy: 0.39, w: 0.45, h: 0.6, rotationDeg: -2.5, frameStyle: 'scallop', ornament: 'holly' },
      ],
      2: [
        { cx: 0.315, cy: 0.39, w: 0.36, h: 0.56, rotationDeg: -3.5, frameStyle: 'scallop', ornament: 'holly' },
        { cx: 0.71, cy: 0.42, w: 0.31, h: 0.5, rotationDeg: 4.0, frameStyle: 'crimson-mat', ornament: 'candy-corner' },
      ],
      3: [
        { cx: 0.275, cy: 0.39, w: 0.33, h: 0.57, rotationDeg: -4.0, frameStyle: 'scallop', ornament: 'holly' },
        { cx: 0.675, cy: 0.24, w: 0.27, h: 0.32, rotationDeg: 4.0, frameStyle: 'crimson-mat', ornament: 'candy-corner' },
        { cx: 0.705, cy: 0.56, w: 0.27, h: 0.31, rotationDeg: -3.5, frameStyle: 'scallop', ornament: 'gold-pin' },
      ],
      4: [
        { cx: 0.245, cy: 0.385, w: 0.31, h: 0.56, rotationDeg: -4.0, frameStyle: 'scallop', ornament: 'holly' },
        { cx: 0.555, cy: 0.23, w: 0.215, h: 0.31, rotationDeg: 4.5, frameStyle: 'crimson-mat', ornament: 'candy-corner' },
        { cx: 0.815, cy: 0.3, w: 0.21, h: 0.32, rotationDeg: -5.0, frameStyle: 'scallop', ornament: 'gold-pin' },
        { cx: 0.675, cy: 0.545, w: 0.25, h: 0.295, rotationDeg: 3.0, frameStyle: 'crimson-mat', ornament: 'tape-red' },
      ],
    },
  },
  {
    id: 'filmstrip-winter',
    name: 'Thước phim đêm',
    desc: 'Cuộn phim xanh thông nghiêng • Lời chúc tách riêng',
    textRegion: { x: 0.05, y: 0.768, w: 0.9, h: 0.185, align: 'center' },
    variants: {
      1: [
        { cx: 0.5, cy: 0.39, w: 0.4, h: 0.39, rotationDeg: -2.0, frameStyle: 'film', ornament: 'holly' },
      ],
      2: [
        { cx: 0.34, cy: 0.402, w: 0.28, h: 0.31, rotationDeg: -2.5, frameStyle: 'film', ornament: 'gold-pin' },
        { cx: 0.66, cy: 0.378, w: 0.28, h: 0.31, rotationDeg: -2.5, frameStyle: 'film', ornament: 'tape-red' },
      ],
      3: [
        { cx: 0.33, cy: 0.23, w: 0.23, h: 0.225, rotationDeg: -3.5, frameStyle: 'film', ornament: 'gold-pin' },
        { cx: 0.63, cy: 0.2, w: 0.23, h: 0.225, rotationDeg: -3.5, frameStyle: 'film', ornament: 'tape-green' },
        { cx: 0.5, cy: 0.545, w: 0.29, h: 0.235, rotationDeg: 3.5, frameStyle: 'film', ornament: 'holly' },
      ],
      4: [
        { cx: 0.33, cy: 0.23, w: 0.23, h: 0.225, rotationDeg: -3.5, frameStyle: 'film', ornament: 'gold-pin' },
        { cx: 0.63, cy: 0.2, w: 0.23, h: 0.225, rotationDeg: -3.5, frameStyle: 'film', ornament: 'tape-green' },
        { cx: 0.37, cy: 0.53, w: 0.23, h: 0.225, rotationDeg: 3.5, frameStyle: 'film', ornament: 'tape-red' },
        { cx: 0.67, cy: 0.56, w: 0.23, h: 0.225, rotationDeg: 3.5, frameStyle: 'film', ornament: 'holly' },
      ],
    },
  },
];

export function getCardPhotoLayout(id: CardPhotoLayoutId): CardPhotoLayoutPreset {
  return CARD_PHOTO_LAYOUTS.find((l) => l.id === id) || CARD_PHOTO_LAYOUTS[0];
}

export function clampFrameScale(scale: number): number {
  return Math.min(MAX_FRAME_SCALE, Math.max(MIN_FRAME_SCALE, Math.round(scale * 100) / 100));
}

export function clampFrameOffset(value: number): number {
  return Math.min(0.42, Math.max(-0.42, value));
}

/**
 * Resolves the exact slots for the active photo count (1..4) and applies any
 * per-frame user translation and scale adjustments.
 */
export function getResolvedPhotoSlots(
  layoutId: CardPhotoLayoutId,
  photoCount: number,
  transforms?: readonly CardPhotoFrameTransform[],
): CardPhotoSlot[] {
  if (photoCount <= 0) return [];
  const countKey = Math.min(MAX_CARD_PHOTOS, Math.max(1, photoCount)) as 1 | 2 | 3 | 4;
  const preset = getCardPhotoLayout(layoutId);
  const baseSlots = preset.variants[countKey];

  return baseSlots.map((slot, idx) => {
    const t = transforms?.[idx];
    if (!t) return slot;
    const scale = clampFrameScale(t.scale);
    return {
      ...slot,
      cx: Math.min(0.94, Math.max(0.06, slot.cx + clampFrameOffset(t.dx))),
      cy: Math.min(0.92, Math.max(0.08, slot.cy + clampFrameOffset(t.dy))),
      w: slot.w * scale,
      h: slot.h * scale,
    };
  });
}

function loadDecodedImage(previewUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = async () => {
      try {
        if (typeof img.decode === 'function') {
          await img.decode();
        }
      } catch {
        // Fallback silently if decode() rejects after successful onload
      }
      resolve(img);
    };
    img.onerror = () => reject(new Error('Không thể giải mã tệp ảnh'));
    img.src = previewUrl;
  });
}

const ALLOWED_IMAGE_EXT_RE = /\.(png|jpe?g|webp|gif|avif|bmp)$/i;

/**
 * Validates selected image files against max 4 images and 2MB/image limits,
 * returning decoded CardPhotoItem entries plus user-facing Vietnamese error messages.
 */
export async function validateAndLoadCardPhotos(
  files: FileList | File[],
  existingCount: number,
): Promise<{ added: CardPhotoItem[]; errors: string[] }> {
  const fileArray = Array.from(files);
  const errors: string[] = [];
  const added: CardPhotoItem[] = [];

  let remainingSlots = Math.max(0, MAX_CARD_PHOTOS - existingCount);
  if (remainingSlots === 0 && fileArray.length > 0) {
    return {
      added: [],
      errors: [`Chỉ được đính kèm tối đa ${MAX_CARD_PHOTOS} ảnh cho mỗi thiệp.`],
    };
  }

  for (const file of fileArray) {
    if (remainingSlots <= 0) {
      errors.push(`Đã đủ ${MAX_CARD_PHOTOS} ảnh — ảnh "${file.name}" không được thêm.`);
      continue;
    }

    const isImageMime = file.type.startsWith('image/');
    const isImageName = ALLOWED_IMAGE_EXT_RE.test(file.name);
    if (!isImageMime && !isImageName) {
      errors.push(`"${file.name}" không phải là tệp ảnh hợp lệ.`);
      continue;
    }

    if (file.size > MAX_CARD_PHOTO_BYTES) {
      const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
      errors.push(`Ảnh "${file.name}" (${sizeMb}MB) vượt quá giới hạn 2MB/ảnh.`);
      continue;
    }

    const previewUrl = URL.createObjectURL(file);
    try {
      const img = await loadDecodedImage(previewUrl);
      added.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        name: file.name,
        size: file.size,
        previewUrl,
        img,
      });
      remainingSlots -= 1;
    } catch {
      URL.revokeObjectURL(previewUrl);
      errors.push(`Không thể đọc tệp ảnh "${file.name}".`);
    }
  }

  return { added, errors };
}

function drawBotanicalPineBranch(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angleRad: number,
  scale = 1,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angleRad);
  ctx.scale(scale, scale);

  ctx.strokeStyle = 'rgba(255, 250, 242, 0.85)';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(36, -6, 78, -2);
  ctx.stroke();

  for (let i = 10; i <= 72; i += 8) {
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(i, -3);
    ctx.lineTo(i - 6, -15);
    ctx.moveTo(i, -3);
    ctx.lineTo(i - 5, 11);
    ctx.stroke();
  }

  const berries: Array<[number, number]> = [
    [16, 4],
    [22, -4],
    [25, 3],
  ];
  for (const [bx, by] of berries) {
    ctx.beginPath();
    ctx.arc(bx, by, 4.2, 0, Math.PI * 2);
    ctx.fillStyle = '#B11E31';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(bx - 1.2, by - 1.2, 1.3, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.fill();
  }
  ctx.restore();
}

function drawFourPointSparkle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  color: string,
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(r * 0.14, -r * 0.14, r, 0);
  ctx.quadraticCurveTo(r * 0.14, r * 0.14, 0, r);
  ctx.quadraticCurveTo(-r * 0.14, r * 0.14, -r, 0);
  ctx.quadraticCurveTo(-r * 0.14, -r * 0.14, 0, -r);
  ctx.fill();
  ctx.restore();
}

export function drawCardOverlayEffect(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  overlayId: CardOverlayEffectId = 'none',
) {
  if (!overlayId || overlayId === 'none') return;
  ctx.save();

  switch (overlayId) {
    case 'snowdrift': {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.beginPath();
      ctx.moveTo(0, h - 54);
      ctx.quadraticCurveTo(w * 0.25, h - 82, w * 0.54, h - 52);
      ctx.quadraticCurveTo(w * 0.8, h - 30, w, h - 62);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(224, 242, 254, 0.55)';
      ctx.beginPath();
      ctx.moveTo(0, h - 32);
      ctx.quadraticCurveTo(w * 0.32, h - 18, w * 0.65, h - 42);
      ctx.quadraticCurveTo(w * 0.85, h - 55, w, h - 34);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'fairy-lights': {
      ctx.strokeStyle = 'rgba(253, 230, 138, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 18);
      ctx.quadraticCurveTo(w * 0.25, 48, w * 0.5, 24);
      ctx.quadraticCurveTo(w * 0.75, 48, w, 18);
      ctx.stroke();

      const bulbColors = ['#FDE047', '#FBBF24', '#FB923C', '#FEF08A'];
      for (let i = 1; i <= 11; i++) {
        const t = i / 12;
        const bx = w * t;
        const by = 22 + Math.sin(t * Math.PI * 2) * 14 + (i % 2) * 4;
        const glow = ctx.createRadialGradient(bx, by, 2, bx, by, 24);
        glow.addColorStop(0, 'rgba(254, 240, 138, 0.75)');
        glow.addColorStop(0.5, 'rgba(251, 191, 36, 0.25)');
        glow.addColorStop(1, 'rgba(251, 191, 36, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(bx, by, 24, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = bulbColors[i % bulbColors.length];
        ctx.beginPath();
        ctx.arc(bx, by, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'frosted-ice': {
      const corners: Array<[number, number]> = [
        [0, 0],
        [w, 0],
        [0, h],
        [w, h],
      ];
      for (const [cx, cy] of corners) {
        const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, 170);
        g.addColorStop(0, 'rgba(224, 242, 254, 0.42)');
        g.addColorStop(0.55, 'rgba(186, 230, 253, 0.16)');
        g.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, 170, 0, Math.PI * 2);
        ctx.fill();
      }
      drawSnowflakeGlyph(ctx, 42, 42, 16, 'rgba(255, 255, 255, 0.42)');
      drawSnowflakeGlyph(ctx, w - 42, 42, 16, 'rgba(255, 255, 255, 0.42)');
      drawSnowflakeGlyph(ctx, 42, h - 42, 16, 'rgba(255, 255, 255, 0.42)');
      drawSnowflakeGlyph(ctx, w - 42, h - 42, 16, 'rgba(255, 255, 255, 0.42)');
      break;
    }

    case 'foil-dust': {
      for (let i = 0; i < 42; i++) {
        const s1 = ((Math.sin(i * 19.7 + 1.1) * 43758.5) % 1 + 1) % 1;
        const s2 = ((Math.sin(i * 73.3 + 2.7) * 28411.3) % 1 + 1) % 1;
        // Bias toward edges/corners
        const fx = (s1 < 0.5 ? s1 * 0.35 : 0.65 + (s1 - 0.5) * 0.7) * w;
        const fy = (s2 < 0.5 ? s2 * 0.38 : 0.62 + (s2 - 0.5) * 0.76) * h;
        if (i % 5 === 0) {
          drawFourPointSparkle(ctx, fx, fy, 6.5, 'rgba(253, 224, 71, 0.72)');
        } else {
          ctx.beginPath();
          ctx.arc(fx, fy, 1.5 + (i % 3) * 0.8, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(251, 191, 36, 0.52)';
          ctx.fill();
        }
      }
      break;
    }
  }

  ctx.restore();
}

/** Draws the selected Pinterest-inspired festive paper background onto the card canvas. */
export function drawCardPaperBase(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  paperId: CardPaperId = 'cream-postcard',
  overlayId: CardOverlayEffectId = 'none',
) {
  ctx.save();

  switch (paperId) {
    case 'velvet-crimson': {
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.08, w * 0.5, h * 0.5, w * 0.75);
      grad.addColorStop(0, '#A3242C');
      grad.addColorStop(0.55, '#8B1E24');
      grad.addColorStop(1, '#5E1116');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = '#D4AF37';
      ctx.lineWidth = 3;
      ctx.strokeRect(16, 16, w - 32, h - 32);
      ctx.strokeStyle = 'rgba(253, 230, 138, 0.42)';
      ctx.lineWidth = 1;
      ctx.strokeRect(24, 24, w - 48, h - 48);
      break;
    }

    case 'deep-pine': {
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.08, w * 0.5, h * 0.5, w * 0.75);
      grad.addColorStop(0, '#244F39');
      grad.addColorStop(0.58, '#1B3B2B');
      grad.addColorStop(1, '#10241A');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = '#E09F3E';
      ctx.lineWidth = 2.6;
      ctx.strokeRect(16, 16, w - 32, h - 32);
      ctx.strokeStyle = 'rgba(244, 241, 234, 0.35)';
      ctx.lineWidth = 1;
      ctx.setLineDash([7, 6]);
      ctx.strokeRect(23, 23, w - 46, h - 46);
      ctx.setLineDash([]);
      break;
    }

    case 'frosted-blush': {
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.1, w * 0.5, h * 0.5, w * 0.75);
      grad.addColorStop(0, '#FFF5F4');
      grad.addColorStop(0.65, '#F6E2E0');
      grad.addColorStop(1, '#ECC8C4');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = '#C97B84';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([8, 6]);
      ctx.strokeRect(15, 15, w - 30, h - 30);
      ctx.setLineDash([]);
      break;
    }

    case 'kraft-botanical': {
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#DFC29B');
      grad.addColorStop(0.55, '#D2AF82');
      grad.addColorStop(1, '#BF9360');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Subtle recycled paper flecks
      for (let i = 0; i < 140; i++) {
        const fx = ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1 * w;
        const fy = ((Math.sin(i * 78.233) * 23421.631) % 1 + 1) % 1 * h;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(92, 58, 28, 0.09)' : 'rgba(255, 248, 236, 0.14)';
        ctx.fillRect(fx, fy, 2.2, 1.5);
      }

      ctx.strokeStyle = 'rgba(255, 249, 240, 0.72)';
      ctx.lineWidth = 2;
      ctx.strokeRect(16, 16, w - 32, h - 32);
      ctx.strokeStyle = 'rgba(122, 75, 36, 0.28)';
      ctx.lineWidth = 1;
      ctx.strokeRect(22, 22, w - 44, h - 44);

      drawBotanicalPineBranch(ctx, 26, 36, 0.45, 0.95);
      drawBotanicalPineBranch(ctx, w - 26, h - 36, Math.PI + 0.45, 0.95);
      break;
    }

    case 'vintage-airmail': {
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.1, w * 0.5, h * 0.5, w * 0.75);
      grad.addColorStop(0, '#FDF9F0');
      grad.addColorStop(0.7, '#F5EBDC');
      grad.addColorStop(1, '#E9D9C0');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Classic diagonal airmail perimeter stripes
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      ctx.rect(18, 18, w - 36, h - 36);
      ctx.clip('evenodd');
      for (let sx = -h; sx < w + h; sx += 34) {
        ctx.fillStyle = (Math.floor(sx / 34) % 2 === 0) ? '#B11E31' : '#1D3A5F';
        ctx.beginPath();
        ctx.moveTo(sx, 0);
        ctx.lineTo(sx + 16, 0);
        ctx.lineTo(sx - h + 16, h);
        ctx.lineTo(sx - h, h);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      ctx.strokeStyle = 'rgba(139, 98, 57, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(24, 24, w - 48, h - 48);

      // Subtle airmail wavy postmark lines at top-right
      ctx.strokeStyle = 'rgba(177, 30, 49, 0.22)';
      ctx.lineWidth = 1.5;
      for (let row = 0; row < 3; row++) {
        const py = 40 + row * 7;
        ctx.beginPath();
        ctx.moveTo(w - 130, py);
        ctx.bezierCurveTo(w - 105, py - 5, w - 85, py + 5, w - 58, py);
        ctx.stroke();
      }
      break;
    }

    case 'crimson-tartan': {
      ctx.fillStyle = '#8F1927';
      ctx.fillRect(0, 0, w, h);

      // Horizontal & vertical Scottish pine plaid bands
      const step = 64;
      ctx.fillStyle = 'rgba(16, 74, 42, 0.48)';
      for (let x = 0; x < w; x += step) ctx.fillRect(x, 0, 26, h);
      for (let y = 0; y < h; y += step) ctx.fillRect(0, y, w, 26);

      ctx.fillStyle = 'rgba(8, 28, 18, 0.32)';
      for (let x = 34; x < w; x += step) ctx.fillRect(x, 0, 8, h);
      for (let y = 34; y < h; y += step) ctx.fillRect(0, y, w, 8);

      ctx.fillStyle = 'rgba(245, 200, 92, 0.42)';
      for (let x = 12; x < w; x += step) ctx.fillRect(x, 0, 2, h);
      for (let y = 12; y < h; y += step) ctx.fillRect(0, y, w, 2);

      // Warm central parchment mat so photos & wishes remain clean and legible
      ctx.save();
      ctx.shadowColor = 'rgba(12, 6, 4, 0.42)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 4;
      drawRoundedRectPath(ctx, 28, 26, w - 56, h - 52, 14);
      ctx.fillStyle = '#FCF5EB';
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = '#E5A11F';
      ctx.lineWidth = 2;
      drawRoundedRectPath(ctx, 34, 32, w - 68, h - 64, 10);
      ctx.stroke();
      break;
    }

    case 'winter-watercolor': {
      const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
      skyGrad.addColorStop(0, '#EDF6FD');
      skyGrad.addColorStop(0.55, '#D7E9FA');
      skyGrad.addColorStop(1, '#ECF3FB');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // Translucent watercolor clouds / frost washes
      const drawWash = (cx: number, cy: number, r: number, color: string) => {
        const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
        g.addColorStop(0, color);
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
      };
      drawWash(w * 0.18, h * 0.22, 180, 'rgba(186, 230, 253, 0.45)');
      drawWash(w * 0.82, h * 0.28, 200, 'rgba(199, 210, 254, 0.35)');

      // Soft snowy watercolor hills at bottom edge
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.84);
      ctx.quadraticCurveTo(w * 0.3, h * 0.78, w * 0.62, h * 0.85);
      ctx.quadraticCurveTo(w * 0.84, h * 0.90, w, h * 0.83);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      // Delicate distant watercolor pine silhouettes on bottom corners
      const drawSoftPine = (px: number, py: number, scale: number, alpha: number) => {
        ctx.save();
        ctx.translate(px, py);
        ctx.scale(scale, scale);
        ctx.fillStyle = `rgba(71, 114, 150, ${alpha})`;
        for (let t = 0; t < 3; t++) {
          ctx.beginPath();
          ctx.moveTo(0, -48 + t * 14);
          ctx.lineTo(-18 - t * 4, -20 + t * 14);
          ctx.lineTo(18 + t * 4, -20 + t * 14);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      };
      drawSoftPine(44, h - 14, 1.05, 0.22);
      drawSoftPine(78, h - 10, 0.75, 0.16);
      drawSoftPine(w - 48, h - 14, 1.0, 0.22);

      // Soft snow bokeh
      for (let i = 0; i < 24; i++) {
        const bx = ((Math.sin(i * 45.123) * 19384.2) % 1 + 1) % 1 * w;
        const by = ((Math.sin(i * 91.771) * 42311.8) % 1 + 1) % 1 * (h * 0.78);
        ctx.beginPath();
        ctx.arc(bx, by, 2.5 + (i % 4) * 1.4, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
        ctx.fill();
      }

      ctx.strokeStyle = 'rgba(123, 167, 210, 0.45)';
      ctx.lineWidth = 2;
      ctx.strokeRect(14, 14, w - 28, h - 28);
      break;
    }

    case 'gingerbread-gingham': {
      ctx.fillStyle = '#FFF7F1';
      ctx.fillRect(0, 0, w, h);

      const cell = 24;
      ctx.fillStyle = 'rgba(224, 138, 122, 0.28)';
      for (let x = 0; x < w; x += cell * 2) ctx.fillRect(x, 0, cell, h);
      for (let y = 0; y < h; y += cell * 2) ctx.fillRect(0, y, w, cell);

      // Frosted cookie center panel
      ctx.save();
      ctx.shadowColor = 'rgba(120, 62, 42, 0.16)';
      ctx.shadowBlur = 14;
      drawRoundedRectPath(ctx, 26, 26, w - 52, h - 52, 18);
      ctx.fillStyle = '#FFFDF9';
      ctx.fill();
      ctx.restore();

      // Royal icing scalloped dots around inner card edge
      ctx.fillStyle = '#E08A7A';
      for (let dx = 42; dx <= w - 42; dx += 18) {
        ctx.beginPath();
        ctx.arc(dx, 34, 2.3, 0, Math.PI * 2);
        ctx.arc(dx, h - 34, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let dy = 50; dy <= h - 50; dy += 18) {
        ctx.beginPath();
        ctx.arc(34, dy, 2.3, 0, Math.PI * 2);
        ctx.arc(w - 34, dy, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'nordic-knit': {
      ctx.fillStyle = '#FAF4EA';
      ctx.fillRect(0, 0, w, h);

      const drawKnitBand = (yTop: number) => {
        ctx.fillStyle = '#B11E31';
        ctx.fillRect(0, yTop, w, 24);
        ctx.fillStyle = '#166138';
        ctx.fillRect(0, yTop + 24, w, 6);

        // Fair-Isle cream diamond stitches
        ctx.fillStyle = '#FAF4EA';
        for (let kx = 14; kx < w; kx += 28) {
          ctx.beginPath();
          ctx.moveTo(kx, yTop + 4);
          ctx.lineTo(kx + 8, yTop + 12);
          ctx.lineTo(kx, yTop + 20);
          ctx.lineTo(kx - 8, yTop + 12);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = '#E5A11F';
          ctx.fillRect(kx - 1.5, yTop + 10.5, 3, 3);
          ctx.fillStyle = '#FAF4EA';
        }
      };

      drawKnitBand(0);
      ctx.save();
      ctx.translate(0, h);
      ctx.scale(1, -1);
      drawKnitBand(0);
      ctx.restore();

      ctx.strokeStyle = 'rgba(180, 138, 90, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 5]);
      ctx.strokeRect(18, 38, w - 36, h - 76);
      break;
    }

    case 'midnight-gold': {
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.42, w * 0.08, w * 0.5, h * 0.5, w * 0.78);
      grad.addColorStop(0, '#163159');
      grad.addColorStop(0.55, '#0D1F3C');
      grad.addColorStop(1, '#060E1E');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Double gold foil frame
      ctx.strokeStyle = '#E5A11F';
      ctx.lineWidth = 2.4;
      ctx.strokeRect(16, 16, w - 32, h - 32);
      ctx.strokeStyle = 'rgba(253, 230, 138, 0.45)';
      ctx.lineWidth = 1;
      ctx.strokeRect(23, 23, w - 46, h - 46);

      // Shimmering gold stars along perimeter corners
      const stars: Array<[number, number, number]> = [
        [44, 44, 11],
        [72, 36, 6],
        [w - 44, 44, 11],
        [w - 72, 36, 6],
        [44, h - 44, 10],
        [w - 44, h - 44, 10],
        [w * 0.5, 36, 7],
      ];
      for (const [sx, sy, sr] of stars) {
        drawFourPointSparkle(ctx, sx, sy, sr, 'rgba(253, 224, 71, 0.78)');
      }

      for (let i = 0; i < 36; i++) {
        const bx = ((Math.sin(i * 19.31) * 32711.4) % 1 + 1) % 1 * w;
        const by = ((Math.sin(i * 63.77) * 18421.9) % 1 + 1) % 1 * h;
        ctx.beginPath();
        ctx.arc(bx, by, 1.3 + (i % 3) * 0.7, 0, Math.PI * 2);
        ctx.fillStyle = i % 3 === 0 ? 'rgba(253, 230, 138, 0.42)' : 'rgba(186, 230, 253, 0.25)';
        ctx.fill();
      }
      break;
    }

    case 'cream-postcard':
    default: {
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.08, w * 0.5, h * 0.5, w * 0.72);
      grad.addColorStop(0, '#FAF0E2');
      grad.addColorStop(0.65, '#F5E6D3');
      grad.addColorStop(1, '#EAD4B8');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = '#C9A477';
      ctx.lineWidth = 3;
      ctx.setLineDash([10, 7]);
      ctx.strokeRect(14, 14, w - 28, h - 28);
      break;
    }
  }

  drawCardOverlayEffect(ctx, w, h, overlayId);
  ctx.restore();
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) return;

  const targetRatio = dw / dh;
  const imgRatio = iw / ih;

  let sx = 0;
  let sy = 0;
  let sw = iw;
  let sh = ih;

  if (imgRatio > targetRatio) {
    sw = ih * targetRatio;
    sx = (iw - sw) / 2;
  } else {
    sh = iw / targetRatio;
    sy = (ih - sh) / 2;
  }

  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

function drawSnowflakeGlyph(ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number, color: string) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.2, radius * 0.14);
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -radius);
    ctx.moveTo(-radius * 0.28, -radius * 0.62);
    ctx.lineTo(0, -radius * 0.8);
    ctx.lineTo(radius * 0.28, -radius * 0.62);
    ctx.stroke();
  }
  ctx.restore();
}

function drawHollySprig(ctx: CanvasRenderingContext2D, x: number, y: number, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const drawLeaf = (angle: number) => {
    ctx.save();
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(10, -9, 24, -2);
    ctx.quadraticCurveTo(13, 8, 0, 0);
    ctx.fillStyle = '#166138';
    ctx.fill();
    ctx.strokeStyle = '#0D4024';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  };

  drawLeaf(-0.55);
  drawLeaf(0.42);
  drawLeaf(2.35);

  const berries: Array<[number, number]> = [
    [-2, 2],
    [4, 4],
    [1, -3],
  ];
  for (const [bx, by] of berries) {
    ctx.beginPath();
    ctx.arc(bx, by, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#B11E31';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(bx - 1.2, by - 1.2, 1.2, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.fill();
  }
  ctx.restore();
}

function drawWashiTape(ctx: CanvasRenderingContext2D, x: number, y: number, angleDeg: number, variant: 'red' | 'green') {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((angleDeg * Math.PI) / 180);

  const tw = 56;
  const th = 16;
  ctx.globalAlpha = 0.88;
  ctx.fillStyle = variant === 'red' ? '#B11E31' : '#166138';
  ctx.fillRect(-tw / 2, -th / 2, tw, th);

  ctx.save();
  ctx.beginPath();
  ctx.rect(-tw / 2, -th / 2, tw, th);
  ctx.clip();
  ctx.strokeStyle = variant === 'red' ? '#FDE68A' : '#F5E6D3';
  ctx.lineWidth = 3;
  for (let sx = -tw; sx < tw; sx += 11) {
    ctx.beginPath();
    ctx.moveTo(sx, -th);
    ctx.lineTo(sx + th, th);
    ctx.stroke();
  }
  ctx.restore();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = 1;
  ctx.strokeRect(-tw / 2, -th / 2, tw, th);
  ctx.restore();
}

function drawGoldPin(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.shadowColor = 'rgba(20, 12, 4, 0.35)';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 2;

  ctx.beginPath();
  ctx.arc(0, 0, 7.5, 0, Math.PI * 2);
  ctx.fillStyle = '#E5A11F';
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.beginPath();
  ctx.arc(-2, -2, 2.6, 0, Math.PI * 2);
  ctx.fillStyle = '#FEF3C7';
  ctx.fill();
  ctx.restore();
}

function drawClothespin(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.shadowColor = 'rgba(20, 10, 4, 0.25)';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 2;
  drawRoundedRectPath(ctx, -6, -16, 12, 26, 2.5);
  ctx.fillStyle = '#B11E31';
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#E5A11F';
  ctx.fillRect(-6.5, -3, 13, 3.5);
  ctx.restore();
}

function drawFestiveStamp(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.18);
  ctx.globalAlpha = 0.72;
  ctx.strokeStyle = '#B11E31';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 32, 0, Math.PI * 2);
  ctx.stroke();

  ctx.setLineDash([4, 3]);
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#B11E31';
  ctx.font = 'bold 10px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('NOEL ★', 0, -4);
  ctx.font = 'bold 11px serif';
  ctx.fillText('25 DEC', 0, 10);
  ctx.restore();
}

function drawGarlandBanner(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  slots: readonly CardPhotoSlot[],
) {
  ctx.save();
  const startPoint = { x: 24, y: 24 };
  const midPoint = { x: w * 0.5, y: 34 };
  const endPoint = { x: w - 24, y: 24 };

  ctx.strokeStyle = '#9C7343';
  ctx.lineWidth = 1.6;
  slots.forEach((slot) => {
    const sx = slot.cx * w;
    const clipY = (slot.cy - slot.h * 0.5) * h;
    ctx.beginPath();
    ctx.moveTo(sx, 36);
    ctx.lineTo(sx, Math.max(40, clipY - 6));
    ctx.stroke();
  });

  const drawCurve = (stroke: string, lineWidth: number) => {
    ctx.beginPath();
    ctx.moveTo(startPoint.x, startPoint.y);
    ctx.quadraticCurveTo(w * 0.26, h * 0.14, midPoint.x, midPoint.y);
    ctx.quadraticCurveTo(w * 0.74, h * 0.14, endPoint.x, endPoint.y);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.stroke();
  };

  drawCurve('#166138', 11);
  drawCurve('#237B4B', 5);
  drawCurve('#E5A11F', 1.8);

  const bulbs = [0.1, 0.22, 0.35, 0.5, 0.65, 0.78, 0.9];
  const bulbColors = ['#FDE047', '#F87171', '#FBBF24', '#6EE7B7'];
  bulbs.forEach((t, i) => {
    const bx = 24 + (w - 48) * t;
    const by = 32 + Math.abs(Math.sin(t * Math.PI * 2)) * 28;
    ctx.beginPath();
    ctx.arc(bx, by + 4, 6.5, 0, Math.PI * 2);
    ctx.fillStyle = bulbColors[i % bulbColors.length];
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  });
  ctx.restore();
}

function drawFilmstripBackdrops(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  photoCount: number,
) {
  const drawStrip = (cx: number, cy: number, sw: number, sh: number, angleDeg: number) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((angleDeg * Math.PI) / 180);
    ctx.shadowColor = 'rgba(15, 23, 42, 0.24)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 4;
    drawRoundedRectPath(ctx, -sw / 2, -sh / 2, sw, sh, 8);
    ctx.fillStyle = '#123322';
    ctx.fill();

    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#E5A11F';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#F5E6D3';
    for (let sx = -sw / 2 + 16; sx < sw / 2 - 14; sx += 24) {
      drawRoundedRectPath(ctx, sx, -sh / 2 + 5, 11, 7, 2);
      ctx.fill();
      drawRoundedRectPath(ctx, sx, sh / 2 - 12, 11, 7, 2);
      ctx.fill();
    }
    ctx.restore();
  };

  if (photoCount <= 1) {
    drawStrip(w * 0.5, h * 0.39, w * 0.58, h * 0.48, -2.0);
    return;
  }

  if (photoCount === 2) {
    drawStrip(w * 0.5, h * 0.39, w * 0.78, h * 0.4, -2.5);
    return;
  }

  drawStrip(w * 0.48, h * 0.215, w * 0.68, h * 0.29, -3.5);
  if (photoCount === 3) {
    drawStrip(w * 0.5, h * 0.545, w * 0.46, h * 0.3, 3.5);
    return;
  }
  drawStrip(w * 0.52, h * 0.545, w * 0.68, h * 0.29, 3.5);
}

function drawScallopEdge(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.save();
  ctx.fillStyle = '#FFFDF9';
  const step = 14;
  const r = 4.5;
  for (let px = x + r; px <= x + w - r; px += step) {
    ctx.beginPath();
    ctx.arc(px, y, r, 0, Math.PI * 2);
    ctx.arc(px, y + h, r, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let py = y + r; py <= y + h - r; py += step) {
    ctx.beginPath();
    ctx.arc(x, py, r, 0, Math.PI * 2);
    ctx.arc(x + w, py, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawSlotOrnament(
  ctx: CanvasRenderingContext2D,
  ornament: CardPhotoOrnament,
  fw: number,
  fh: number,
) {
  switch (ornament) {
    case 'tape-red':
      drawWashiTape(ctx, -fw * 0.28, -fh * 0.49, -16, 'red');
      break;
    case 'tape-green':
      drawWashiTape(ctx, fw * 0.26, -fh * 0.49, 15, 'green');
      break;
    case 'clothespin':
      drawClothespin(ctx, 0, -fh * 0.5);
      break;
    case 'gold-pin':
      drawGoldPin(ctx, 0, -fh * 0.46);
      break;
    case 'holly':
      drawHollySprig(ctx, fw * 0.44, -fh * 0.44, 0.95);
      break;
    case 'candy-corner':
      drawWashiTape(ctx, fw * 0.34, fh * 0.44, -36, 'red');
      break;
  }
}

interface SlotPadding {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

const FRAME_STYLE_CONFIG: Record<
  CardPhotoFrameStyle,
  { radius: number; fill: string; stroke: string; strokeWidth: number; pad: SlotPadding }
> = {
  polaroid: {
    radius: 5,
    fill: '#FFFDF9',
    stroke: '#D9C2A6',
    strokeWidth: 1.5,
    pad: { left: 11, top: 11, right: 11, bottom: 28 },
  },
  'gold-double': {
    radius: 7,
    fill: '#FFFDF9',
    stroke: '#E5A11F',
    strokeWidth: 2.5,
    pad: { left: 10, top: 10, right: 10, bottom: 10 },
  },
  scallop: {
    radius: 6,
    fill: '#FFFDF9',
    stroke: '#E5A11F',
    strokeWidth: 1.6,
    pad: { left: 12, top: 12, right: 12, bottom: 12 },
  },
  'crimson-mat': {
    radius: 6,
    fill: '#8F1625',
    stroke: '#F5E6D3',
    strokeWidth: 2,
    pad: { left: 11, top: 11, right: 11, bottom: 11 },
  },
  film: {
    radius: 4,
    fill: '#F8EFE2',
    stroke: '#E5A11F',
    strokeWidth: 1.5,
    pad: { left: 7, top: 7, right: 7, bottom: 7 },
  },
};

function drawSlotFrame(
  ctx: CanvasRenderingContext2D,
  frameStyle: CardPhotoFrameStyle,
  fw: number,
  fh: number,
): SlotPadding {
  const cfg = FRAME_STYLE_CONFIG[frameStyle];

  ctx.shadowColor = 'rgba(28, 16, 8, 0.26)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetX = 2;
  ctx.shadowOffsetY = 6;

  drawRoundedRectPath(ctx, -fw / 2, -fh / 2, fw, fh, cfg.radius);
  ctx.fillStyle = cfg.fill;
  ctx.fill();

  ctx.shadowColor = 'transparent';
  if (frameStyle === 'scallop') {
    drawScallopEdge(ctx, -fw / 2, -fh / 2, fw, fh);
    ctx.strokeStyle = cfg.stroke;
    ctx.lineWidth = cfg.strokeWidth;
    ctx.strokeRect(-fw / 2 + 6, -fh / 2 + 6, fw - 12, fh - 12);
    return cfg.pad;
  }

  ctx.strokeStyle = cfg.stroke;
  ctx.lineWidth = cfg.strokeWidth;
  ctx.stroke();

  if (frameStyle === 'gold-double') {
    ctx.strokeStyle = '#A81829';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(-fw / 2 + 5, -fh / 2 + 5, fw - 10, fh - 10);
  }

  return cfg.pad;
}

function drawSinglePhotoSlot(
  ctx: CanvasRenderingContext2D,
  slot: CardPhotoSlot,
  slotIndex: number,
  photo: CardPhotoItem | undefined,
  canvasW: number,
  canvasH: number,
) {
  if (!photo) return;

  const fw = slot.w * canvasW;
  const fh = slot.h * canvasH;

  ctx.save();
  ctx.translate(slot.cx * canvasW, slot.cy * canvasH);
  ctx.rotate((slot.rotationDeg * Math.PI) / 180);

  const pad = drawSlotFrame(ctx, slot.frameStyle, fw, fh);
  const innerX = -fw / 2 + pad.left;
  const innerY = -fh / 2 + pad.top;
  const innerW = Math.max(10, fw - pad.left - pad.right);
  const innerH = Math.max(10, fh - pad.top - pad.bottom);

  ctx.save();
  drawRoundedRectPath(ctx, innerX, innerY, innerW, innerH, 3);
  ctx.clip();
  drawImageCover(ctx, photo.img, innerX, innerY, innerW, innerH);
  ctx.restore();

  if (slot.frameStyle === 'polaroid') {
    ctx.fillStyle = slotIndex % 2 === 0 ? '#A81829' : '#166138';
    ctx.font = '13px serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(slotIndex % 2 === 0 ? '❄' : '✦', fw / 2 - 12, fh / 2 - 13);
  }

  drawSlotOrnament(ctx, slot.ornament, fw, fh);
  ctx.restore();
}

function drawBottomWritingDivider(
  ctx: CanvasRenderingContext2D,
  width: number,
  divY: number,
  isDark = false,
) {
  ctx.save();
  ctx.strokeStyle = isDark ? 'rgba(253, 230, 138, 0.45)' : 'rgba(180, 138, 90, 0.42)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(width * 0.09, divY);
  ctx.lineTo(width * 0.46, divY);
  ctx.moveTo(width * 0.54, divY);
  ctx.lineTo(width * 0.91, divY);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = isDark ? '#FDE68A' : '#C9A477';
  ctx.font = '13px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('✦', width * 0.5, divY);
  ctx.restore();
}

/**
 * Renders the adaptive 1–4 photo collage layout (decorations + framed photos)
 * onto the given canvas context with zero empty placeholder boxes.
 */
export function renderPhotoCollageToCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  photos: CardPhotoItem[],
  layoutId: CardPhotoLayoutId,
  options: {
    clearFirst?: boolean;
    transforms?: readonly CardPhotoFrameTransform[];
    paperId?: CardPaperId;
  } = {},
) {
  if (options.clearFirst) {
    ctx.clearRect(0, 0, width, height);
  }
  if (photos.length === 0) return;

  const paperTheme = getCardPaperTheme(options.paperId);
  const isDark = Boolean(paperTheme.isDark);
  const layout = getCardPhotoLayout(layoutId);
  const resolvedSlots = getResolvedPhotoSlots(layoutId, photos.length, options.transforms);

  drawSnowflakeGlyph(ctx, 32, 32, 10, isDark ? 'rgba(253, 230, 138, 0.42)' : 'rgba(180, 138, 90, 0.32)');
  drawSnowflakeGlyph(ctx, width - 30, height - 30, 10, isDark ? 'rgba(253, 230, 138, 0.42)' : 'rgba(180, 138, 90, 0.32)');
  drawSnowflakeGlyph(ctx, width - 34, 34, 9, isDark ? 'rgba(253, 224, 71, 0.35)' : 'rgba(168, 24, 41, 0.24)');

  if (layout.id === 'garland-hang') {
    drawGarlandBanner(ctx, width, height, resolvedSlots);
  } else if (layout.id === 'filmstrip-winter') {
    drawFilmstripBackdrops(ctx, width, height, photos.length);
  } else if (layout.id === 'postcard-split') {
    ctx.save();
    ctx.strokeStyle = isDark ? 'rgba(253, 230, 138, 0.5)' : 'rgba(201, 164, 119, 0.65)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(width * 0.435, 36);
    ctx.lineTo(width * 0.435, height - 36);
    ctx.stroke();
    ctx.restore();
    drawFestiveStamp(ctx, width * 0.355, height * 0.865);
    drawHollySprig(ctx, 42, height - 40, 0.95);
  } else if (layout.id === 'scallop-album') {
    drawFestiveStamp(ctx, width * 0.9, height * 0.11);
  } else if (photos.length === 2 || photos.length === 4) {
    drawHollySprig(ctx, width * 0.5, height * 0.38, 0.9);
  }

  if (layout.textRegion.align === 'center') {
    drawBottomWritingDivider(ctx, width, (layout.textRegion.y - 0.015) * height, isDark);
  }

  resolvedSlots.forEach((slot, idx) => {
    drawSinglePhotoSlot(ctx, slot, idx, photos[idx], width, height);
  });
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const result: string[] = [];
  const paragraphs = text.split(/\r?\n/);

  for (const para of paragraphs) {
    const words = para.split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      result.push('');
      continue;
    }
    let line = '';
    for (const word of words) {
      const testLine = line ? `${line} ${word}` : word;
      if (ctx.measureText(testLine).width > maxWidth && line) {
        result.push(line);
        line = word;
      } else {
        line = testLine;
      }
    }
    if (line) result.push(line);
  }

  return result;
}

/**
 * Renders the recipient header and wish message onto the export canvas,
 * always keeping text inside the dedicated non-overlapping region when photos exist.
 */
export function renderWishTextOnExportCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  params: {
    recipient: string;
    message: string;
    hasPhotos: boolean;
    layoutId: CardPhotoLayoutId;
    paperId?: CardPaperId;
  },
) {
  const recipientText = params.recipient.trim();
  const messageText = params.message.trim();
  if (!recipientText && !messageText) return;

  const paperTheme = getCardPaperTheme(params.paperId);
  const inkColor = paperTheme.textColor;
  const headerInkColor = paperTheme.isDark ? '#FDE68A' : '#8C4318';

  if (!params.hasPhotos) {
    let y = 66;
    if (recipientText) {
      ctx.font = 'bold 22px sans-serif';
      ctx.fillStyle = headerInkColor;
      ctx.fillText(`Gửi tới: ${recipientText}`, 42, y);
      y += 40;
    }
    if (messageText) {
      ctx.font = 'italic 28px Georgia, serif';
      ctx.fillStyle = inkColor;
      for (const line of wrapLines(ctx, messageText, w - 88)) {
        if (y > h - 42) break;
        ctx.fillText(line, 42, y);
        y += 40;
      }
    }
    return;
  }

  const { textRegion } = getCardPhotoLayout(params.layoutId);
  const rx = textRegion.x * w;
  const ry = textRegion.y * h;
  const rw = textRegion.w * w;
  const rh = textRegion.h * h;

  if (textRegion.align === 'left') {
    let y = ry + 26;
    const maxY = ry + rh - 8;
    if (recipientText) {
      ctx.font = 'bold 18px sans-serif';
      ctx.fillStyle = headerInkColor;
      ctx.fillText(`Gửi: ${recipientText}`, rx + 6, y);
      y += 32;
    }
    if (messageText) {
      ctx.font = 'italic 23px Georgia, serif';
      ctx.fillStyle = inkColor;
      for (const line of wrapLines(ctx, messageText, rw - 12)) {
        if (y > maxY) break;
        ctx.fillText(line, rx + 6, y);
        y += 32;
      }
    }
    return;
  }

  ctx.save();
  ctx.font = 'italic 23px Georgia, serif';
  const wrappedMsg = messageText ? wrapLines(ctx, messageText, rw - 24).slice(0, 3) : [];
  const lineH = 30;
  const recipientH = recipientText ? 26 : 0;
  const contentH = recipientH + wrappedMsg.length * lineH;
  let ty = ry + Math.max(24, (rh - contentH) / 2 + 18);

  if (recipientText) {
    ctx.font = 'bold 17px sans-serif';
    ctx.fillStyle = headerInkColor;
    ctx.textAlign = 'center';
    ctx.fillText(`Gửi tới: ${recipientText}`, rx + rw / 2, ty);
    ty += 26;
  }

  if (wrappedMsg.length > 0) {
    ctx.font = 'italic 23px Georgia, serif';
    ctx.fillStyle = inkColor;
    ctx.textAlign = 'center';
    for (const line of wrappedMsg) {
      if (ty > ry + rh - 4) break;
      ctx.fillText(line, rx + rw / 2, ty);
      ty += lineH;
    }
  }
  ctx.restore();
}
