/**
 * Flat-vector Holiday Sticker Catalog & Die-Cut Canvas Renderer.
 * Renders crisp white-bordered stickers identically across picker thumbnails,
 * live editor preview, and final exported card PNG/WebP.
 */

export type StickerCategoryId =
  | 'all'
  | 'characters'
  | 'botanical'
  | 'treats'
  | 'ornaments'
  | 'typography'
  | 'accents';

export interface CardStickerItem {
  id: string;
  category: Exclude<StickerCategoryId, 'all'>;
  name: string;
  defaultScale: number;
  baseWidth: number;
  baseHeight: number;
  preferredAnchor: 'top' | 'corner' | 'bottom' | 'flank';
}

export interface PlacedCardSticker {
  uid: string;
  stickerId: string;
  /** Normalized center X (0..1 of card width) */
  x: number;
  /** Normalized center Y (0..1 of card height) */
  y: number;
  /** Scale multiplier (0.4 .. 2.2) */
  scale: number;
  /** Rotation angle in degrees */
  rotationDeg: number;
  flipX?: boolean;
}

export const STICKER_CATEGORIES: Array<{ id: StickerCategoryId; label: string }> = [
  { id: 'all', label: 'Tất cả' },
  { id: 'characters', label: 'Nhân vật' },
  { id: 'botanical', label: 'Cây & Hoa' },
  { id: 'treats', label: 'Quà & Bánh' },
  { id: 'ornaments', label: 'Phụ kiện' },
  { id: 'typography', label: 'Chữ' },
  { id: 'accents', label: 'Dán & Mũ' },
];

export const CARD_STICKERS: CardStickerItem[] = [
  // Nhóm 1: Nhân Vật Lễ Hội
  { id: 'santa', category: 'characters', name: 'Ông già Noel', defaultScale: 1, baseWidth: 112, baseHeight: 112, preferredAnchor: 'bottom' },
  { id: 'rudolph', category: 'characters', name: 'Tuần lộc', defaultScale: 1, baseWidth: 112, baseHeight: 112, preferredAnchor: 'bottom' },
  { id: 'snowman', category: 'characters', name: 'Người tuyết', defaultScale: 1, baseWidth: 112, baseHeight: 112, preferredAnchor: 'bottom' },
  { id: 'elf', category: 'characters', name: 'Yêu tinh Noel', defaultScale: 1, baseWidth: 112, baseHeight: 112, preferredAnchor: 'bottom' },
  { id: 'gingerbread', category: 'characters', name: 'Người bánh gừng', defaultScale: 1, baseWidth: 112, baseHeight: 112, preferredAnchor: 'bottom' },

  // Nhóm 2: Cây Cối & Vòng Hoa
  { id: 'mini_tree', category: 'botanical', name: 'Cây thông mini', defaultScale: 1, baseWidth: 112, baseHeight: 112, preferredAnchor: 'bottom' },
  { id: 'wreath', category: 'botanical', name: 'Vòng nguyệt quế', defaultScale: 1, baseWidth: 112, baseHeight: 112, preferredAnchor: 'corner' },
  { id: 'mistletoe', category: 'botanical', name: 'Cành tầm gửi', defaultScale: 1, baseWidth: 112, baseHeight: 112, preferredAnchor: 'flank' },
  { id: 'poinsettia', category: 'botanical', name: 'Hoa trạng nguyên', defaultScale: 1, baseWidth: 112, baseHeight: 112, preferredAnchor: 'corner' },

  // Nhóm 3: Quà Tặng & Đồ Ngọt
  { id: 'gift_stack', category: 'treats', name: 'Chồng hộp quà', defaultScale: 1, baseWidth: 112, baseHeight: 112, preferredAnchor: 'bottom' },
  { id: 'candy_cane', category: 'treats', name: 'Kẹo gậy đôi', defaultScale: 1, baseWidth: 112, baseHeight: 112, preferredAnchor: 'flank' },
  { id: 'hot_cocoa', category: 'treats', name: 'Ca cao nóng', defaultScale: 1, baseWidth: 112, baseHeight: 112, preferredAnchor: 'bottom' },
  { id: 'holiday_cookie', category: 'treats', name: 'Bánh quy sao', defaultScale: 0.95, baseWidth: 112, baseHeight: 112, preferredAnchor: 'corner' },

  // Nhóm 4: Phụ Kiện & Đồ Trang Trí
  { id: 'bauble', category: 'ornaments', name: 'Quả châu treo', defaultScale: 1, baseWidth: 108, baseHeight: 118, preferredAnchor: 'top' },
  { id: 'jingle_bells', category: 'ornaments', name: 'Chuông vàng đôi', defaultScale: 1, baseWidth: 112, baseHeight: 112, preferredAnchor: 'top' },
  { id: 'stocking', category: 'ornaments', name: 'Tất Giáng Sinh', defaultScale: 1, baseWidth: 112, baseHeight: 112, preferredAnchor: 'corner' },
  { id: 'lantern', category: 'ornaments', name: 'Đèn lồng ấm', defaultScale: 1, baseWidth: 112, baseHeight: 112, preferredAnchor: 'bottom' },
  { id: 'snow_globe', category: 'ornaments', name: 'Quả cầu tuyết', defaultScale: 1, baseWidth: 112, baseHeight: 112, preferredAnchor: 'bottom' },

  // Nhóm 5: Sticker Chữ Nghệ Thuật
  { id: 'badge_hohoho', category: 'typography', name: 'Ho Ho Ho!', defaultScale: 1, baseWidth: 170, baseHeight: 74, preferredAnchor: 'flank' },
  { id: 'badge_merry', category: 'typography', name: 'Merry & Bright', defaultScale: 1, baseWidth: 184, baseHeight: 72, preferredAnchor: 'top' },
  { id: 'badge_xmas', category: 'typography', name: 'XMAS 2026', defaultScale: 1, baseWidth: 162, baseHeight: 82, preferredAnchor: 'corner' },
  { id: 'badge_wishes', category: 'typography', name: 'Warm Wishes', defaultScale: 1, baseWidth: 180, baseHeight: 72, preferredAnchor: 'flank' },
  { id: 'badge_snow', category: 'typography', name: 'Let It Snow', defaultScale: 1, baseWidth: 174, baseHeight: 74, preferredAnchor: 'top' },

  // Nhóm 6: Khung & Băng Dính Trang Trí Ảnh
  { id: 'washi_red', category: 'accents', name: 'Washi sọc đỏ', defaultScale: 0.95, baseWidth: 150, baseHeight: 54, preferredAnchor: 'corner' },
  { id: 'washi_green', category: 'accents', name: 'Washi thông xanh', defaultScale: 0.95, baseWidth: 150, baseHeight: 54, preferredAnchor: 'corner' },
  { id: 'santa_hat', category: 'accents', name: 'Mũ ông già Noel', defaultScale: 0.9, baseWidth: 112, baseHeight: 96, preferredAnchor: 'corner' },
  { id: 'antlers', category: 'accents', name: 'Sừng tuần lộc', defaultScale: 0.95, baseWidth: 120, baseHeight: 90, preferredAnchor: 'corner' },
];

export function getCardStickerById(id: string): CardStickerItem {
  return CARD_STICKERS.find((s) => s.id === id) || CARD_STICKERS[0];
}

const stickerBitmapCache = new Map<string, HTMLCanvasElement>();

function roundRectPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function drawStarPolygon(ctx: CanvasRenderingContext2D, cx: number, cy: number, points: number, outerR: number, innerR: number) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / points - Math.PI / 2;
    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawStickerVectorArt(ctx: CanvasRenderingContext2D, id: string, w: number, h: number) {
  const cx = w / 2;
  const cy = h / 2;
  ctx.save();
  ctx.translate(cx, cy);

  switch (id) {
    case 'santa': {
      // Face & hat
      ctx.fillStyle = '#FCD5B5';
      ctx.beginPath();
      ctx.arc(0, 2, 26, 0, Math.PI * 2);
      ctx.fill();
      // Rosy cheeks & eyes
      ctx.fillStyle = '#F87171';
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.arc(-13, 3, 5, 0, Math.PI * 2);
      ctx.arc(13, 3, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#1F2937';
      ctx.beginPath();
      ctx.arc(-9, -4, 2.8, 0, Math.PI * 2);
      ctx.arc(9, -4, 2.8, 0, Math.PI * 2);
      ctx.fill();
      // Beard
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(-26, 4);
      ctx.quadraticCurveTo(-28, 36, 0, 42);
      ctx.quadraticCurveTo(28, 36, 26, 4);
      ctx.quadraticCurveTo(0, 14, -26, 4);
      ctx.fill();
      // Mustache & nose
      ctx.beginPath();
      ctx.ellipse(-9, 8, 10, 5.5, -0.15, 0, Math.PI * 2);
      ctx.ellipse(9, 8, 10, 5.5, 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#E11D48';
      ctx.beginPath();
      ctx.arc(0, 3, 5.2, 0, Math.PI * 2);
      ctx.fill();
      // Santa hat
      ctx.fillStyle = '#C81E2E';
      ctx.beginPath();
      ctx.moveTo(-27, -14);
      ctx.quadraticCurveTo(-8, -50, 22, -32);
      ctx.lineTo(30, -18);
      ctx.quadraticCurveTo(10, -24, -27, -14);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      roundRectPath(ctx, -29, -20, 56, 11, 5.5);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(27, -25, 7, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'rudolph': {
      // Antlers
      ctx.strokeStyle = '#6B3F22';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(dir * 12, -18);
        ctx.lineTo(dir * 22, -40);
        ctx.moveTo(dir * 18, -30);
        ctx.lineTo(dir * 29, -32);
        ctx.moveTo(dir * 15, -25);
        ctx.lineTo(dir * 8, -37);
        ctx.stroke();
      }
      // Ears
      ctx.fillStyle = '#A66E44';
      ctx.beginPath();
      ctx.ellipse(-25, -14, 10, 6, -0.35, 0, Math.PI * 2);
      ctx.ellipse(25, -14, 10, 6, 0.35, 0, Math.PI * 2);
      ctx.fill();
      // Head
      ctx.fillStyle = '#B87B4B';
      ctx.beginPath();
      ctx.ellipse(0, 3, 25, 23, 0, 0, Math.PI * 2);
      ctx.fill();
      // Snout
      ctx.fillStyle = '#E8C5A0';
      ctx.beginPath();
      ctx.ellipse(0, 12, 16, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      // Red shiny nose
      ctx.fillStyle = '#DC2626';
      ctx.beginPath();
      ctx.arc(0, 8, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath();
      ctx.arc(-2.5, 5.5, 2.2, 0, Math.PI * 2);
      ctx.fill();
      // Eyes
      ctx.fillStyle = '#1F2937';
      ctx.beginPath();
      ctx.arc(-10, -4, 3, 0, Math.PI * 2);
      ctx.arc(10, -4, 3, 0, Math.PI * 2);
      ctx.fill();
      // Scarf
      ctx.fillStyle = '#166138';
      roundRectPath(ctx, -20, 24, 40, 11, 5);
      ctx.fill();
      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      ctx.arc(0, 35, 4.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'snowman': {
      // Lower & head snowballs
      ctx.fillStyle = '#F1F5F9';
      ctx.beginPath();
      ctx.arc(0, 22, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, -7, 17.5, 0, Math.PI * 2);
      ctx.fill();
      // Scarf
      ctx.fillStyle = '#C81E2E';
      roundRectPath(ctx, -17, 4, 34, 8.5, 4);
      ctx.fill();
      roundRectPath(ctx, 5, 8, 9, 17, 3.5);
      ctx.fill();
      // Carrot nose & eyes
      ctx.fillStyle = '#1F2937';
      ctx.beginPath();
      ctx.arc(-6, -11, 2.4, 0, Math.PI * 2);
      ctx.arc(6, -11, 2.4, 0, Math.PI * 2);
      ctx.arc(0, 19, 2.5, 0, Math.PI * 2);
      ctx.arc(0, 29, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#F97316';
      ctx.beginPath();
      ctx.moveTo(0, -7);
      ctx.lineTo(15, -4);
      ctx.lineTo(0, -1);
      ctx.closePath();
      ctx.fill();
      // Top hat
      ctx.fillStyle = '#1E293B';
      roundRectPath(ctx, -20, -24, 40, 5.5, 2.5);
      ctx.fill();
      roundRectPath(ctx, -13, -42, 26, 20, 3);
      ctx.fill();
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(-13, -27, 26, 4);
      break;
    }

    case 'elf': {
      // Pointy ears
      ctx.fillStyle = '#FCD5B5';
      ctx.beginPath();
      ctx.moveTo(-22, -4);
      ctx.lineTo(-34, -12);
      ctx.lineTo(-22, 6);
      ctx.moveTo(22, -4);
      ctx.lineTo(34, -12);
      ctx.lineTo(22, 6);
      ctx.fill();
      // Face
      ctx.beginPath();
      ctx.arc(0, 3, 23, 0, Math.PI * 2);
      ctx.fill();
      // Green collar
      ctx.fillStyle = '#15803D';
      ctx.beginPath();
      ctx.moveTo(-24, 22);
      ctx.lineTo(-10, 36);
      ctx.lineTo(0, 25);
      ctx.lineTo(10, 36);
      ctx.lineTo(24, 22);
      ctx.closePath();
      ctx.fill();
      // Eyes & smile
      ctx.fillStyle = '#1F2937';
      ctx.beginPath();
      ctx.arc(-8, 1, 2.6, 0, Math.PI * 2);
      ctx.arc(8, 1, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#991B1B';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 7, 7, 0.2, Math.PI - 0.2);
      ctx.stroke();
      // Elf hat
      ctx.fillStyle = '#166138';
      ctx.beginPath();
      ctx.moveTo(-25, -10);
      ctx.quadraticCurveTo(0, -52, 22, -32);
      ctx.lineTo(25, -10);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#DC2626';
      roundRectPath(ctx, -26, -15, 52, 9, 4.5);
      ctx.fill();
      ctx.fillStyle = '#FBBF24';
      ctx.beginPath();
      ctx.arc(24, -31, 5.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'gingerbread': {
      ctx.fillStyle = '#B46936';
      // Head
      ctx.beginPath();
      ctx.arc(0, -21, 16, 0, Math.PI * 2);
      ctx.fill();
      // Arms & Legs & Torso
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#B46936';
      ctx.lineWidth = 13;
      ctx.beginPath();
      ctx.moveTo(-25, -3);
      ctx.lineTo(25, -3);
      ctx.moveTo(0, -8);
      ctx.lineTo(0, 18);
      ctx.moveTo(-2, 16);
      ctx.lineTo(-14, 36);
      ctx.moveTo(2, 16);
      ctx.lineTo(14, 36);
      ctx.stroke();
      // Icing details
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(-6, -24, 2.4, 0, Math.PI * 2);
      ctx.arc(6, -24, 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -18, 6, 0.2, Math.PI - 0.2);
      ctx.stroke();
      // Red bowtie & buttons
      ctx.fillStyle = '#DC2626';
      ctx.beginPath();
      ctx.moveTo(-8, -8);
      ctx.lineTo(0, -4);
      ctx.lineTo(-8, 0);
      ctx.moveTo(8, -8);
      ctx.lineTo(0, -4);
      ctx.lineTo(8, 0);
      ctx.fill();
      ctx.fillStyle = '#10B981';
      ctx.beginPath();
      ctx.arc(0, 6, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FBBF24';
      ctx.beginPath();
      ctx.arc(0, 15, 3.2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'mini_tree': {
      // Trunk
      ctx.fillStyle = '#78350F';
      ctx.fillRect(-7, 25, 14, 14);
      // 3 foliage tiers
      const tiers = [
        { y: -26, w: 20, h: 24, col: '#15803D' },
        { y: -11, w: 30, h: 26, col: '#166534' },
        { y: 6, w: 38, h: 26, col: '#14532D' },
      ];
      for (const t of tiers) {
        ctx.fillStyle = t.col;
        ctx.beginPath();
        ctx.moveTo(0, t.y);
        ctx.lineTo(-t.w, t.y + t.h);
        ctx.lineTo(t.w, t.y + t.h);
        ctx.closePath();
        ctx.fill();
        // Snow cap
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.moveTo(0, t.y);
        ctx.lineTo(-t.w * 0.42, t.y + t.h * 0.44);
        ctx.quadraticCurveTo(0, t.y + t.h * 0.52, t.w * 0.42, t.y + t.h * 0.44);
        ctx.closePath();
        ctx.fill();
      }
      // Top star & ornaments
      ctx.fillStyle = '#FBBF24';
      drawStarPolygon(ctx, 0, -32, 5, 10, 4.5);
      ctx.fill();
      const dots: Array<[number, number, string]> = [
        [-10, 10, '#EF4444'],
        [12, 22, '#FBBF24'],
        [-16, 25, '#38BDF8'],
        [8, -2, '#EF4444'],
      ];
      for (const [dx, dy, dc] of dots) {
        ctx.fillStyle = dc;
        ctx.beginPath();
        ctx.arc(dx, dy, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'wreath': {
      ctx.strokeStyle = '#15803D';
      ctx.lineWidth = 17;
      ctx.beginPath();
      ctx.arc(0, 2, 27, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#22C55E';
      ctx.lineWidth = 7;
      ctx.setLineDash([8, 9]);
      ctx.beginPath();
      ctx.arc(0, 2, 27, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      // Berries around ring
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.5;
        ctx.fillStyle = '#DC2626';
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 27, Math.sin(a) * 27 + 2, 3.8, 0, Math.PI * 2);
        ctx.fill();
      }
      // Red ribbon bow at bottom
      ctx.fillStyle = '#DC2626';
      ctx.beginPath();
      ctx.ellipse(-10, 28, 10, 6, -0.35, 0, Math.PI * 2);
      ctx.ellipse(10, 28, 10, 6, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, 28, 4.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'mistletoe': {
      for (const rot of [-0.55, 0.55, 0]) {
        ctx.save();
        ctx.rotate(rot);
        ctx.fillStyle = rot === 0 ? '#166534' : '#15803D';
        ctx.beginPath();
        ctx.ellipse(0, -14, 10, 22, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = '#B45309';
      ctx.beginPath();
      ctx.ellipse(0, 12, 11, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#DC2626';
      ctx.beginPath();
      ctx.arc(-6, 4, 5.5, 0, Math.PI * 2);
      ctx.arc(6, 4, 5.5, 0, Math.PI * 2);
      ctx.arc(0, -2, 5.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'poinsettia': {
      for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 3);
        ctx.fillStyle = '#15803D';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(15, -20, 0, -40);
        ctx.quadraticCurveTo(-15, -20, 0, 0);
        ctx.fill();
        ctx.restore();
      }
      for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 3 + Math.PI / 6);
        ctx.fillStyle = '#DC2626';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(13, -18, 0, -35);
        ctx.quadraticCurveTo(-13, -18, 0, 0);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = '#FBBF24';
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 5, Math.sin(a) * 5, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'gift_stack': {
      // Bottom green box
      ctx.fillStyle = '#15803D';
      roundRectPath(ctx, -32, 0, 64, 38, 5);
      ctx.fill();
      ctx.fillStyle = '#FEF3C7';
      ctx.fillRect(-5, 0, 10, 38);
      ctx.fillRect(-32, 14, 64, 9);
      // Top red tilted box
      ctx.save();
      ctx.translate(-3, -18);
      ctx.rotate(-0.1);
      ctx.fillStyle = '#DC2626';
      roundRectPath(ctx, -23, -16, 46, 32, 5);
      ctx.fill();
      ctx.fillStyle = '#FBBF24';
      ctx.fillRect(-4, -16, 8, 32);
      ctx.fillRect(-23, -4, 46, 7);
      ctx.beginPath();
      ctx.ellipse(-7, -20, 8, 4.5, -0.3, 0, Math.PI * 2);
      ctx.ellipse(7, -20, 8, 4.5, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      break;
    }

    case 'candy_cane': {
      const drawCane = (dir: -1 | 1) => {
        ctx.save();
        ctx.rotate(dir * 0.36);
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 11;
        ctx.beginPath();
        ctx.moveTo(0, 30);
        ctx.lineTo(0, -14);
        ctx.arc(10 * dir, -14, 10, dir === 1 ? Math.PI : 0, dir === 1 ? 0 : Math.PI, dir === -1);
        ctx.stroke();

        ctx.strokeStyle = '#DC2626';
        ctx.setLineDash([7, 7]);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      };
      drawCane(-1);
      drawCane(1);
      ctx.fillStyle = '#166138';
      ctx.beginPath();
      ctx.ellipse(-9, 10, 8, 4.5, -0.3, 0, Math.PI * 2);
      ctx.ellipse(9, 10, 8, 4.5, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FBBF24';
      ctx.beginPath();
      ctx.arc(0, 10, 4, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'hot_cocoa': {
      // Mug handle
      ctx.strokeStyle = '#DC2626';
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.arc(22, 10, 11, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();
      // Mug body
      ctx.fillStyle = '#B91C1C';
      roundRectPath(ctx, -24, -6, 48, 42, 9);
      ctx.fill();
      // Whipped cream & marshmallows
      ctx.fillStyle = '#FFFDF9';
      ctx.beginPath();
      ctx.arc(-10, -10, 10, 0, Math.PI * 2);
      ctx.arc(10, -10, 10, 0, Math.PI * 2);
      ctx.arc(0, -15, 13, 0, Math.PI * 2);
      ctx.fill();
      // Candy cane straw
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(10, -14);
      ctx.lineTo(22, -32);
      ctx.stroke();
      // Heart steam
      ctx.fillStyle = '#FCA5A5';
      ctx.beginPath();
      ctx.arc(-4, -36, 4, 0, Math.PI * 2);
      ctx.arc(4, -36, 4, 0, Math.PI * 2);
      ctx.moveTo(-8, -34);
      ctx.lineTo(0, -25);
      ctx.lineTo(8, -34);
      ctx.fill();
      break;
    }

    case 'holiday_cookie': {
      ctx.fillStyle = '#D97706';
      drawStarPolygon(ctx, 0, 2, 5, 38, 19);
      ctx.fill();
      ctx.fillStyle = '#FFFBEB';
      drawStarPolygon(ctx, 0, 2, 5, 30, 14);
      ctx.fill();
      const sprinkles: Array<[number, number, string]> = [
        [-8, -4, '#EF4444'],
        [9, 2, '#10B981'],
        [-2, 12, '#3B82F6'],
        [2, -13, '#F59E0B'],
      ];
      for (const [sx, sy, sc] of sprinkles) {
        ctx.fillStyle = sc;
        ctx.beginPath();
        ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'bauble': {
      ctx.strokeStyle = '#D97706';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, -48);
      ctx.lineTo(0, -24);
      ctx.stroke();
      ctx.fillStyle = '#F59E0B';
      roundRectPath(ctx, -8, -26, 16, 8, 2);
      ctx.fill();
      ctx.fillStyle = '#DC2626';
      ctx.beginPath();
      ctx.arc(0, 10, 29, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FDE68A';
      ctx.fillRect(-27, 6, 54, 7);
      drawStarPolygon(ctx, 0, 10, 5, 8, 3.8);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      break;
    }

    case 'jingle_bells': {
      for (const dir of [-1, 1]) {
        ctx.save();
        ctx.translate(dir * 14, 6);
        ctx.rotate(dir * 0.25);
        ctx.fillStyle = '#F59E0B';
        ctx.beginPath();
        ctx.moveTo(-12, -14);
        ctx.quadraticCurveTo(-18, 12, -20, 16);
        ctx.lineTo(20, 16);
        ctx.quadraticCurveTo(18, 12, 12, -14);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#FDE68A';
        ctx.beginPath();
        ctx.arc(0, 18, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = '#15803D';
      ctx.beginPath();
      ctx.ellipse(-14, -20, 11, 5.5, -0.45, 0, Math.PI * 2);
      ctx.ellipse(14, -20, 11, 5.5, 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#DC2626';
      ctx.beginPath();
      ctx.ellipse(-9, -14, 9, 5, -0.25, 0, Math.PI * 2);
      ctx.ellipse(9, -14, 9, 5, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, -14, 4.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'stocking': {
      ctx.fillStyle = '#DC2626';
      ctx.beginPath();
      ctx.moveTo(-14, -24);
      ctx.lineTo(14, -24);
      ctx.lineTo(14, 14);
      ctx.quadraticCurveTo(28, 18, 28, 29);
      ctx.quadraticCurveTo(28, 40, 12, 40);
      ctx.lineTo(-10, 40);
      ctx.quadraticCurveTo(-20, 38, -14, 18);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FFFDF9';
      roundRectPath(ctx, -17, -33, 34, 13, 6);
      ctx.fill();
      ctx.fillStyle = '#FDE68A';
      ctx.beginPath();
      ctx.arc(18, 29, 8, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'lantern': {
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -34, 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.moveTo(-20, -14);
      ctx.lineTo(0, -30);
      ctx.lineTo(20, -14);
      ctx.closePath();
      ctx.fill();
      roundRectPath(ctx, -18, -14, 36, 46, 4);
      ctx.fill();
      ctx.fillStyle = '#FEF08A';
      roundRectPath(ctx, -12, -8, 24, 34, 3);
      ctx.fill();
      ctx.fillStyle = '#F97316';
      ctx.beginPath();
      ctx.ellipse(0, 10, 5, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1E293B';
      roundRectPath(ctx, -22, 32, 44, 8, 3);
      ctx.fill();
      break;
    }

    case 'snow_globe': {
      ctx.fillStyle = '#BAE6FD';
      ctx.beginPath();
      ctx.arc(0, -6, 30, 0, Math.PI * 2);
      ctx.fill();
      // Mini tree inside
      ctx.fillStyle = '#15803D';
      ctx.beginPath();
      ctx.moveTo(0, -24);
      ctx.lineTo(-13, 6);
      ctx.lineTo(13, 6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.ellipse(0, 11, 22, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      // Wood base
      ctx.fillStyle = '#8B1E24';
      roundRectPath(ctx, -23, 18, 46, 17, 5);
      ctx.fill();
      ctx.fillStyle = '#FBBF24';
      ctx.fillRect(-14, 24, 28, 5);
      break;
    }

    case 'badge_hohoho': {
      ctx.fillStyle = '#B11E31';
      roundRectPath(ctx, -74, -24, 148, 48, 18);
      ctx.fill();
      ctx.strokeStyle = '#FDE68A';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 26px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('HO HO HO!', 0, 2);
      break;
    }

    case 'badge_merry': {
      ctx.fillStyle = '#166138';
      roundRectPath(ctx, -82, -23, 164, 46, 23);
      ctx.fill();
      ctx.strokeStyle = '#F8AD1E';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = '#FEF3C7';
      ctx.font = 'italic bold 22px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Merry & Bright', 0, 1);
      break;
    }

    case 'badge_xmas': {
      ctx.fillStyle = '#FDF8EE';
      roundRectPath(ctx, -70, -29, 140, 58, 8);
      ctx.fill();
      ctx.strokeStyle = '#B11E31';
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#B11E31';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('NORTH POLE ★', 0, -8);
      ctx.fillStyle = '#166138';
      ctx.font = 'bold 22px serif';
      ctx.fillText('XMAS 2026', 0, 17);
      break;
    }

    case 'badge_wishes': {
      ctx.fillStyle = '#991B1B';
      ctx.beginPath();
      ctx.moveTo(-82, -18);
      ctx.lineTo(82, -18);
      ctx.lineTo(72, 0);
      ctx.lineTo(82, 18);
      ctx.lineTo(-82, 18);
      ctx.lineTo(-72, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FEF3C7';
      ctx.font = 'italic bold 21px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Warm Wishes', 0, 1);
      break;
    }

    case 'badge_snow': {
      ctx.fillStyle = '#0E2240';
      roundRectPath(ctx, -76, -24, 152, 48, 16);
      ctx.fill();
      ctx.strokeStyle = '#90E0EF';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = '#E0F2FE';
      ctx.font = 'bold 21px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('❄ Let It Snow ❄', 0, 1);
      break;
    }

    case 'washi_red': {
      ctx.fillStyle = '#B11E31';
      ctx.fillRect(-64, -15, 128, 30);
      ctx.save();
      ctx.beginPath();
      ctx.rect(-64, -15, 128, 30);
      ctx.clip();
      ctx.strokeStyle = '#FEF3C7';
      ctx.lineWidth = 6;
      for (let x = -80; x < 90; x += 20) {
        ctx.beginPath();
        ctx.moveTo(x, -18);
        ctx.lineTo(x + 18, 18);
        ctx.stroke();
      }
      ctx.restore();
      break;
    }

    case 'washi_green': {
      ctx.fillStyle = '#166138';
      ctx.fillRect(-64, -15, 128, 30);
      ctx.fillStyle = '#FDE68A';
      for (let x = -46; x <= 46; x += 23) {
        drawStarPolygon(ctx, x, 0, 5, 6.5, 3);
        ctx.fill();
      }
      break;
    }

    case 'santa_hat': {
      ctx.fillStyle = '#C81E2E';
      ctx.beginPath();
      ctx.moveTo(-36, 16);
      ctx.quadraticCurveTo(-8, -38, 28, -16);
      ctx.lineTo(36, 8);
      ctx.quadraticCurveTo(10, 4, -36, 16);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      roundRectPath(ctx, -39, 8, 76, 16, 8);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(34, -8, 10, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'antlers': {
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 7.5;
      ctx.lineCap = 'round';
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(dir * 16, 28);
        ctx.quadraticCurveTo(dir * 32, 6, dir * 40, -28);
        ctx.moveTo(dir * 29, 8);
        ctx.lineTo(dir * 48, -2);
        ctx.moveTo(dir * 34, -8);
        ctx.lineTo(dir * 22, -26);
        ctx.stroke();
      }
      ctx.fillStyle = '#B46936';
      ctx.beginPath();
      ctx.ellipse(-26, 26, 12, 6, -0.4, 0, Math.PI * 2);
      ctx.ellipse(26, 26, 12, 6, 0.4, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
  }

  ctx.restore();
}

/**
 * Generates and caches a crisp HTMLCanvasElement bitmap for the given stickerId
 * featuring an authentic die-cut 3.5px white sticker outline around the vector art.
 */
export function getStickerBitmap(stickerId: string): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const cached = stickerBitmapCache.get(stickerId);
  if (cached) return cached;

  const spec = getCardStickerById(stickerId);
  const pad = 12;
  const cw = spec.baseWidth + pad * 2;
  const ch = spec.baseHeight + pad * 2;

  const artCanvas = document.createElement('canvas');
  artCanvas.width = cw;
  artCanvas.height = ch;
  const artCtx = artCanvas.getContext('2d');
  if (!artCtx) return null;

  drawStickerVectorArt(artCtx, stickerId, cw, ch);

  const outCanvas = document.createElement('canvas');
  outCanvas.width = cw;
  outCanvas.height = ch;
  const outCtx = outCanvas.getContext('2d');
  if (!outCtx) return null;

  // Create smooth white die-cut border by stamping silhouette around a 3.5px circle
  const outlineRadius = 3.5;
  const steps = 12;
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    outCtx.drawImage(artCanvas, Math.cos(a) * outlineRadius, Math.sin(a) * outlineRadius);
  }
  outCtx.globalCompositeOperation = 'source-in';
  outCtx.fillStyle = '#FFFFFF';
  outCtx.fillRect(0, 0, cw, ch);

  // Stamp full-color vector art cleanly centered inside white outline
  outCtx.globalCompositeOperation = 'source-over';
  outCtx.drawImage(artCanvas, 0, 0);

  stickerBitmapCache.set(stickerId, outCanvas);
  return outCanvas;
}

/**
 * Renders all placed stickers onto the target card canvas (live preview or export).
 */
export function renderStickersToCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  stickers: readonly PlacedCardSticker[],
  options: { clearFirst?: boolean } = {},
) {
  if (options.clearFirst) {
    ctx.clearRect(0, 0, width, height);
  }
  if (!stickers || stickers.length === 0) return;

  for (const placed of stickers) {
    const bitmap = getStickerBitmap(placed.stickerId);
    if (!bitmap) continue;

    const spec = getCardStickerById(placed.stickerId);
    const drawW = bitmap.width * placed.scale * (width / 960);
    const drawH = bitmap.height * placed.scale * (height / 600);

    ctx.save();
    ctx.translate(placed.x * width, placed.y * height);
    ctx.rotate((placed.rotationDeg * Math.PI) / 180);
    if (placed.flipX) {
      ctx.scale(-1, 1);
    }

    ctx.shadowColor = 'rgba(15, 23, 42, 0.28)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetX = 1;
    ctx.shadowOffsetY = 3;

    // Preserve intrinsic aspect ratio
    const targetW = (spec.baseWidth + 24) * placed.scale * (width / 960);
    const targetH = (spec.baseHeight + 24) * placed.scale * (height / 600);
    ctx.drawImage(bitmap, -targetW / 2, -targetH / 2, targetW, targetH);
    ctx.restore();
    void drawW;
    void drawH;
  }
}

