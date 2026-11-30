'use client';

import React, { useRef, useState, useEffect, useCallback, useId } from 'react';
import {
  X,
  Pen,
  Eraser,
  RotateCcw,
  Trash2,
  PaintBucket,
  Sparkles,
  MapPin,
  ImagePlus,
  LayoutGrid,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Hand,
  Sticker,
  FlipHorizontal,
  RotateCw,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { api } from '@/lib/api';
import { sound } from '@/lib/sound';
import { Slider } from '@/components/ui/slider';
import { ButtonSnowCap } from './FestiveSnowDecor';
import { toast } from 'sonner';
import {
  TREE_DECORATIONS,
  TreeDecorationItem,
  DecorationColor,
  getDecorationById,
  getDecorationColor,
} from '@/lib/treeDecorations';
import {
  CARD_CANVAS_HEIGHT,
  CARD_CANVAS_WIDTH,
  CARD_OVERLAY_EFFECTS,
  CARD_PAPER_THEMES,
  CARD_PHOTO_LAYOUTS,
  CardOverlayEffectId,
  CardPaperId,
  CardPaperTheme,
  CardPhotoFrameTransform,
  CardPhotoItem,
  CardPhotoLayoutId,
  CardPhotoSlot,
  CardTextRegion,
  DEFAULT_FRAME_TRANSFORM,
  MAX_CARD_PHOTOS,
  MAX_FRAME_SCALE,
  MIN_FRAME_SCALE,
  clampFrameOffset,
  clampFrameScale,
  drawCardPaperBase,
  getCardPaperTheme,
  getCardPhotoLayout,
  getResolvedPhotoSlots,
  renderPhotoCollageToCanvas,
  renderWishTextOnExportCanvas,
  validateAndLoadCardPhotos,
} from '@/lib/cardPhotoCollage';
import {
  CARD_STICKERS,
  CardStickerItem,
  PlacedCardSticker,
  STICKER_CATEGORIES,
  StickerCategoryId,
  getCardStickerById,
  getStickerBitmap,
  renderStickersToCanvas,
} from '@/lib/cardStickers';

interface CardStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  treeId: string;
  treeTitle: string;
  onWishCreated: () => void;
  clickCoordinates?: { x: number; y: number; z: number } | null;
}

const DRAWING_PALETTE = [
  { name: 'Đỏ Noel', color: '#A81829' },
  { name: 'Xanh Thông', color: '#165B33' },
  { name: 'Vàng Kim', color: '#E5A11F' },
  { name: 'Kem Sữa', color: '#F5E6D3' },
  { name: 'Hồng Đào', color: '#DE4E4E' },
  { name: 'Xanh Lá Nhạt', color: '#4D8B6F' },
  { name: 'Nâu Gỗ', color: '#7B4B2A' },
  { name: 'Xanh Denim', color: '#4B729F' },
  { name: 'Trắng Tuyết', color: '#FFFFFF' },
  { name: 'Đen Than', color: '#1F2937' },
];

const BRUSH_TOOLS = [
  { id: 'brush' as const, label: 'Cọ', Icon: Pen },
  { id: 'fill' as const, label: 'Tô nền', Icon: PaintBucket },
  { id: 'eraser' as const, label: 'Tẩy', Icon: Eraser },
];

const CORNER_HANDLES = [
  { id: 'nw', posClass: '-top-2 -left-2 cursor-nwse-resize' },
  { id: 'ne', posClass: '-top-2 -right-2 cursor-nesw-resize' },
  { id: 'sw', posClass: '-bottom-2 -left-2 cursor-nesw-resize' },
  { id: 'se', posClass: '-bottom-2 -right-2 cursor-nwse-resize' },
] as const;

const MIN_CANVAS_ZOOM = 0.75;
const MAX_CANVAS_ZOOM = 3;
const CANVAS_ZOOM_STEP = 0.25;
const FRAME_SCALE_STEP = 0.12;
const MAX_DRAW_HISTORY = 25;

function clampCanvasZoom(rawZoom: number): number {
  return Math.min(MAX_CANVAS_ZOOM, Math.max(MIN_CANVAS_ZOOM, Math.round(rawZoom * 100) / 100));
}

function computeFitCardSize(viewportWidth: number, viewportHeight: number, isMobile: boolean) {
  const aspect = CARD_CANVAS_WIDTH / CARD_CANVAS_HEIGHT;
  const availW = Math.max(220, viewportWidth - (isMobile ? 16 : 24));
  const mobileMaxH =
    typeof window !== 'undefined' ? Math.max(170, Math.round(window.innerHeight * 0.52)) : 320;
  const availH = isMobile
    ? Math.min(Math.round(availW / aspect), mobileMaxH)
    : Math.max(160, viewportHeight - 24);

  let fitW = availW;
  let fitH = fitW / aspect;
  if (fitH > availH) {
    fitH = availH;
    fitW = fitH * aspect;
  }
  return {
    width: Math.max(220, Math.floor(fitW)),
    height: Math.max(138, Math.floor(fitH)),
  };
}

function getTextareaPresentation(
  photosCount: number,
  mode: 'write' | 'sticker' | 'draw',
  textRegion: CardTextRegion,
  hasMessage: boolean,
  paperTheme: CardPaperTheme,
): { style: React.CSSProperties; className: string } {
  const placeholderClass = paperTheme.isDark
    ? 'placeholder-[#EED6BB]/65'
    : 'placeholder-[#6D5642]/80';
  const baseClass = `absolute resize-none border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#F8AD1E] font-serif italic ${placeholderClass} z-10 transition-colors overflow-y-auto custom-scrollbar rounded-lg`;
  const interactionClass = mode !== 'draw' ? 'pointer-events-auto' : 'pointer-events-none select-none';

  if (photosCount === 0) {
    return {
      style: {
        fontSize: 'clamp(11px, 2.9cqi, 20px)',
        lineHeight: 1.45,
        padding: '3.2cqi',
        color: paperTheme.textColor,
      },
      className: `${baseClass} inset-[3%] w-[94%] h-[94%] bg-transparent border-transparent ${interactionClass}`,
    };
  }

  const isLeft = textRegion.align === 'left';
  const alignClass = isLeft ? 'text-left' : 'text-center';
  const borderIdleClass = paperTheme.isDark
    ? 'border-[#FDE68A]/45 hover:border-[#F8AD1E]/75 focus:border-[#F8AD1E]'
    : 'border-[#C9A477]/60 hover:border-[#B11E31]/55 focus:border-[#B11E31]/70';
  const frameClass =
    mode !== 'draw'
      ? `bg-transparent border-dashed ${borderIdleClass}`
      : `bg-transparent border-transparent ${hasMessage ? '' : 'opacity-0'}`;

  return {
    style: {
      left: `${textRegion.x * 100}%`,
      top: `${textRegion.y * 100}%`,
      width: `${textRegion.w * 100}%`,
      height: `${textRegion.h * 100}%`,
      fontSize: isLeft ? 'clamp(10px, 2.4cqi, 16px)' : 'clamp(10px, 2.45cqi, 17px)',
      lineHeight: 1.38,
      padding: isLeft ? '1.4cqi 0.9cqi' : '0.9cqi 1.4cqi',
      color: paperTheme.textColor,
    },
    className: `${baseClass} ${alignClass} ${frameClass} ${interactionClass}`,
  };
}

function isUndoShortcut(e: KeyboardEvent): boolean {
  return (
    (e.ctrlKey || e.metaKey) &&
    !e.altKey &&
    !e.shiftKey &&
    (e.code === 'KeyZ' || e.key.toLowerCase() === 'z')
  );
}

/**
 * Component hiển thị hình minh họa đồ trang trí treo cây chất lượng cao (SVG)
 * có dây chỉ vàng treo từ trên xuống và vầng hào quang ấm áp
 */
function DecorationIllustration({
  item,
  color,
}: {
  item: TreeDecorationItem;
  color: DecorationColor;
}) {
  const primary = color.hex;
  const secondary = color.secondaryHex || '#F5E6D3';
  const glow = color.glowHex;

  return (
    <div className="relative flex flex-col items-center justify-center select-none py-1">
      {/* 1. Dây chỉ vàng kim treo đồ từ trên xuống */}
      <div className="w-[2px] h-6 sm:h-7 bg-gradient-to-b from-amber-300 via-amber-500 to-amber-600 shadow-sm" />

      {/* 2. Khoen treo kim loại nhỏ */}
      <div className="w-2.5 h-2.5 rounded-full border-2 border-amber-400 -mt-1 z-10 bg-transparent shadow" />

      {/* 3. Vùng hào quang tỏa sáng mềm mại phía sau vật trang trí */}
      <div
        className="absolute rounded-full pointer-events-none blur-xl opacity-60 transition-all duration-300"
        style={{
          width: '120px',
          height: '120px',
          background: `radial-gradient(circle, ${glow} 0%, transparent 70%)`,
          top: '24px',
        }}
      />

      {/* 4. Hình vẽ minh họa SVG theo từng loại đồ trang trí */}
      <div className="relative z-10 w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center transition-transform hover:scale-105 duration-300">
        {(item.id === 'bauble' || item.id === 'present_sphere') && (
          <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-xl">
            <defs>
              <radialGradient id={`bauble-grad-${color.id}`} cx="35%" cy="35%" r="65%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.8" />
                <stop offset="30%" stopColor={primary} />
                <stop offset="100%" stopColor="#1E0505" />
              </radialGradient>
            </defs>
            <path d="M42 12 h16 v8 h-16 z" fill="#F59E0B" />
            <ellipse cx="50" cy="12" rx="7" ry="2.5" fill="#FDE68A" />
            <circle cx="50" cy="55" r="38" fill={`url(#bauble-grad-${color.id})`} />
            <ellipse cx="38" cy="38" rx="12" ry="7" transform="rotate(-30 38 38)" fill="#FFFFFF" opacity="0.45" />
            <circle cx="33" cy="33" r="3.5" fill="#FFFFFF" opacity="0.85" />
          </svg>
        )}

        {item.id === 'teddy_bear' && (
          <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-xl">
            <circle cx="28" cy="28" r="14" fill={primary} />
            <circle cx="28" cy="28" r="8" fill="#FBCFE8" opacity="0.75" />
            <circle cx="72" cy="28" r="14" fill={primary} />
            <circle cx="72" cy="28" r="8" fill="#FBCFE8" opacity="0.75" />
            <ellipse cx="50" cy="72" rx="26" ry="22" fill={primary} />
            <ellipse cx="50" cy="72" rx="16" ry="14" fill="#FEF3C7" opacity="0.7" />
            <circle cx="50" cy="45" r="26" fill={primary} />
            <ellipse cx="50" cy="50" rx="14" ry="10" fill="#FEF3C7" />
            <ellipse cx="50" cy="46" rx="5" ry="3.5" fill="#1F2937" />
            <circle cx="41" cy="40" r="3.5" fill="#1F2937" />
            <circle cx="59" cy="40" r="3.5" fill="#1F2937" />
            <circle cx="42" cy="39" r="1" fill="#FFFFFF" />
            <circle cx="60" cy="39" r="1" fill="#FFFFFF" />
            <path d="M47 51 Q50 55 53 51" stroke="#1F2937" strokeWidth="1.5" fill="none" />
            <path d="M32 58 Q50 66 68 58 Q50 63 32 58" fill="#DC2626" />
            <rect x="54" y="60" width="8" height="18" rx="2" fill="#DC2626" />
          </svg>
        )}

        {item.id === 'gift_box' && (
          <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-xl">
            <rect x="22" y="38" width="56" height="52" rx="6" fill={primary} />
            <rect x="18" y="30" width="64" height="12" rx="3" fill={primary} filter="brightness(1.15)" />
            <rect x="44" y="30" width="12" height="60" fill={secondary} />
            <rect x="22" y="58" width="56" height="12" fill={secondary} />
            <ellipse cx="38" cy="22" rx="11" ry="8" transform="rotate(-25 38 22)" fill={secondary} />
            <ellipse cx="62" cy="22" rx="11" ry="8" transform="rotate(25 62 22)" fill={secondary} />
            <circle cx="50" cy="24" r="5" fill="#FDE68A" />
          </svg>
        )}

        {item.id === 'bell' && (
          <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-xl">
            <path
              d="M32 30 C32 16, 68 16, 68 30 C68 45, 80 68, 82 74 C83 78, 17 78, 18 74 C20 68, 32 45, 32 30 Z"
              fill={primary}
            />
            <ellipse cx="50" cy="75" rx="32" ry="7" fill={primary} filter="brightness(0.85)" />
            <circle cx="50" cy="80" r="7" fill="#F59E0B" />
            <path d="M38 32 C38 22, 50 20, 50 20 C42 26, 40 46, 38 56" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.5" fill="none" />
            <ellipse cx="40" cy="18" rx="8" ry="5" transform="rotate(-20 40 18)" fill="#DC2626" />
            <ellipse cx="60" cy="18" rx="8" ry="5" transform="rotate(20 60 18)" fill="#DC2626" />
            <circle cx="50" cy="19" r="3.5" fill="#FDE68A" />
          </svg>
        )}

        {item.id === 'gingerbread' && (
          <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-xl">
            <g fill={primary} stroke="#542407" strokeWidth="1.5">
              <circle cx="50" cy="26" r="16" />
              <rect x="42" y="38" width="16" height="34" rx="6" />
              <rect x="18" y="42" width="26" height="10" rx="5" transform="rotate(25 18 42)" />
              <rect x="56" y="42" width="26" height="10" rx="5" transform="rotate(-25 56 42)" />
              <rect x="34" y="66" width="11" height="24" rx="5" transform="rotate(15 34 66)" />
              <rect x="55" y="66" width="11" height="24" rx="5" transform="rotate(-15 55 66)" />
            </g>
            <circle cx="45" cy="24" r="2" fill="#FFFFFF" />
            <circle cx="55" cy="24" r="2" fill="#FFFFFF" />
            <path d="M44 30 Q50 34 56 30" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" fill="none" />
            <polygon points="46,38 50,40 46,42" fill={secondary} />
            <polygon points="54,38 50,40 54,42" fill={secondary} />
            <circle cx="50" cy="40" r="1.5" fill="#FDE68A" />
            <circle cx="50" cy="48" r="2.5" fill="#10B981" />
            <circle cx="50" cy="56" r="2.5" fill="#DC2626" />
          </svg>
        )}

        {item.id === 'candy_cane' && (
          <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-xl">
            <path
              d="M36 86 L36 38 C36 18, 68 18, 68 38 L68 44"
              stroke={primary}
              strokeWidth="16"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M36 86 L36 38 C36 18, 68 18, 68 38 L68 44"
              stroke={secondary}
              strokeWidth="16"
              strokeDasharray="8 12"
              strokeLinecap="round"
              fill="none"
            />
            <ellipse cx="30" cy="52" rx="7" ry="5" transform="rotate(-20 30 52)" fill="#047857" />
            <ellipse cx="44" cy="52" rx="7" ry="5" transform="rotate(20 44 52)" fill="#047857" />
            <circle cx="37" cy="52" r="3" fill="#DC2626" />
          </svg>
        )}

        {item.id === 'snowman' && (
          <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-xl">
            <circle cx="50" cy="68" r="24" fill={primary} stroke="#E2E8F0" strokeWidth="1.5" />
            <circle cx="50" cy="38" r="17" fill={primary} stroke="#E2E8F0" strokeWidth="1.5" />
            <circle cx="44" cy="34" r="2" fill="#1F2937" />
            <circle cx="56" cy="34" r="2" fill="#1F2937" />
            <polygon points="50,38 64,41 50,43" fill="#EA580C" />
            <rect x="36" y="14" width="28" height="15" rx="2" fill="#1F2937" />
            <ellipse cx="50" cy="28" rx="20" ry="3" fill="#1F2937" />
            <rect x="36" y="24" width="28" height="3" fill={secondary} />
            <path d="M34 48 C42 53, 58 53, 66 48" stroke={secondary} strokeWidth="6" strokeLinecap="round" fill="none" />
            <rect x="58" y="49" width="7" height="18" rx="2" fill={secondary} />
          </svg>
        )}

        {item.id === 'star' && (
          <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-xl">
            <polygon
              points="50,10 61,35 88,37 68,55 74,82 50,68 26,82 32,55 12,37 39,35"
              fill={primary}
              stroke="#FFFBEB"
              strokeWidth="2"
            />
            <circle cx="50" cy="48" r="9" fill="#FFFBEB" opacity="0.8" />
          </svg>
        )}

        {item.id === 'stocking' && (
          <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-xl">
            <path
              d="M36 24 L36 62 C36 72, 42 78, 54 80 L66 80 C74 80, 80 74, 80 66 C80 58, 70 56, 58 56 L58 24 Z"
              fill={primary}
            />
            <rect x="32" y="18" width="30" height="10" rx="4" fill={secondary} />
            <ellipse cx="70" cy="73" rx="9" ry="7" fill={secondary} opacity="0.9" />
            <circle cx="39" cy="65" r="7" fill={secondary} opacity="0.9" />
          </svg>
        )}

        {(item.id === 'wreath' ||
          item.id === 'lantern_mini' ||
          item.id === 'hot_cocoa' ||
          item.id === 'cookie') && (
          <div
            className="w-20 h-20 rounded-2xl border-2 border-[#F8AD1E]/60 flex flex-col items-center justify-center shadow-xl"
            style={{
              background: `radial-gradient(circle at 35% 30%, ${primary}, #0E2240 85%)`,
            }}
          >
            <span className="text-4xl drop-shadow-md" aria-hidden="true">
              {item.icon}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

function LayoutMiniPreview({ id, photoCount }: { id: CardPhotoLayoutId; photoCount: number }) {
  const slots = getResolvedPhotoSlots(id, Math.max(1, photoCount));
  const isLeftSplit = id === 'postcard-split';

  return (
    <svg viewBox="0 0 22 15" className="w-5 h-3.5 shrink-0" aria-hidden="true">
      <rect x="0.5" y="0.5" width="21" height="14" rx="1.5" fill="none" stroke="currentColor" strokeOpacity="0.45" />
      {id === 'garland-hang' && (
        <path d="M2 2.2 Q11 4.4 20 2.2" fill="none" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.7" />
      )}
      {isLeftSplit ? (
        <>
          <line x1="2.2" y1="4" x2="7.5" y2="4" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
          <line x1="2.2" y1="6.8" x2="7" y2="6.8" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
        </>
      ) : (
        <line x1="3.5" y1="12.5" x2="18.5" y2="12.5" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
      )}
      {slots.map((slot, idx) => {
        const w = Math.max(2.4, slot.w * 20);
        const h = Math.max(2.2, slot.h * 13);
        const cx = 1 + slot.cx * 20;
        const cy = 1 + slot.cy * 13;
        return (
          <rect
            key={idx}
            x={cx - w / 2}
            y={cy - h / 2}
            width={w}
            height={h}
            rx="0.5"
            transform={`rotate(${slot.rotationDeg} ${cx} ${cy})`}
            fill="currentColor"
            opacity="0.85"
          />
        );
      })}
    </svg>
  );
}

interface PhotoFramesOverlayProps {
  slots: CardPhotoSlot[];
  selectedPhotoIndex: number | null;
  cardFrameRef: React.RefObject<HTMLDivElement | null>;
  frameTransforms: readonly CardPhotoFrameTransform[];
  onSelectPhoto: (index: number) => void;
  onUpdateTransform: (index: number, next: CardPhotoFrameTransform) => void;
}

function PhotoFramesOverlay({
  slots,
  selectedPhotoIndex,
  cardFrameRef,
  frameTransforms,
  onSelectPhoto,
  onUpdateTransform,
}: PhotoFramesOverlayProps) {
  const interactionRef = useRef<{
    type: 'move' | 'scale';
    pointerId: number;
    index: number;
    startX: number;
    startY: number;
    centerX: number;
    centerY: number;
    cardWidth: number;
    cardHeight: number;
    initial: CardPhotoFrameTransform;
  } | null>(null);
  const onUpdateTransformRef = useRef(onUpdateTransform);
  onUpdateTransformRef.current = onUpdateTransform;
  const listenersCleanupRef = useRef<(() => void) | null>(null);

  const stopListeners = useCallback(() => {
    listenersCleanupRef.current?.();
    listenersCleanupRef.current = null;
  }, []);

  useEffect(() => stopListeners, [stopListeners]);

  const startInteraction = (
    e: React.PointerEvent<HTMLElement>,
    type: 'move' | 'scale',
    index: number,
    slot: CardPhotoSlot,
  ) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const card = cardFrameRef.current;
    if (!card) return;

    e.preventDefault();
    e.stopPropagation();
    onSelectPhoto(index);
    stopListeners();

    const cardRect = card.getBoundingClientRect();
    const initial = frameTransforms[index] || DEFAULT_FRAME_TRANSFORM;

    interactionRef.current = {
      type,
      pointerId: e.pointerId,
      index,
      startX: e.clientX,
      startY: e.clientY,
      centerX: cardRect.left + slot.cx * cardRect.width,
      centerY: cardRect.top + slot.cy * cardRect.height,
      cardWidth: Math.max(1, cardRect.width),
      cardHeight: Math.max(1, cardRect.height),
      initial,
    };

    const handleWindowPointerMove = (ev: PointerEvent) => {
      const active = interactionRef.current;
      if (!active || ev.pointerId !== active.pointerId) return;

      if (active.type === 'move') {
        const dx = clampFrameOffset(active.initial.dx + (ev.clientX - active.startX) / active.cardWidth);
        const dy = clampFrameOffset(active.initial.dy + (ev.clientY - active.startY) / active.cardHeight);
        onUpdateTransformRef.current(active.index, { ...active.initial, dx, dy });
        return;
      }

      const startDist = Math.hypot(active.startX - active.centerX, active.startY - active.centerY);
      const currentDist = Math.hypot(ev.clientX - active.centerX, ev.clientY - active.centerY);
      const scale = clampFrameScale(active.initial.scale * (currentDist / Math.max(14, startDist)));
      onUpdateTransformRef.current(active.index, { ...active.initial, scale });
    };

    const handleWindowPointerEnd = (ev: PointerEvent) => {
      const active = interactionRef.current;
      if (!active || ev.pointerId !== active.pointerId) return;
      interactionRef.current = null;
      stopListeners();
    };

    window.addEventListener('pointermove', handleWindowPointerMove);
    window.addEventListener('pointerup', handleWindowPointerEnd);
    window.addEventListener('pointercancel', handleWindowPointerEnd);
    listenersCleanupRef.current = () => {
      window.removeEventListener('pointermove', handleWindowPointerMove);
      window.removeEventListener('pointerup', handleWindowPointerEnd);
      window.removeEventListener('pointercancel', handleWindowPointerEnd);
    };
  };

  return (
    <div
      aria-label="Khung tương tác dịch chuyển và thu phóng ảnh"
      className="absolute inset-0 pointer-events-none"
    >
      {slots.map((slot, idx) => {
        const isSelected = selectedPhotoIndex === idx;
        return (
          <div
            key={idx}
            onPointerDown={(e) => startInteraction(e, 'move', idx, slot)}
            title={`Ảnh ${idx + 1}: Kéo để di chuyển, kéo góc để phóng to/thu nhỏ`}
            style={{
              left: `${slot.cx * 100}%`,
              top: `${slot.cy * 100}%`,
              width: `${slot.w * 100}%`,
              height: `${slot.h * 100}%`,
              transform: `translate(-50%, -50%) rotate(${slot.rotationDeg}deg)`,
            }}
            className={`absolute pointer-events-auto touch-none select-none rounded-md transition-[box-shadow,border-color] ${
              isSelected
                ? 'z-20 cursor-grabbing border-2 border-dashed border-[#B11E31] shadow-[0_0_0_2px_rgba(248,173,30,0.8)]'
                : 'z-[8] cursor-grab border border-transparent hover:border-dashed hover:border-[#F8AD1E]/90'
            }`}
          >
            {isSelected && (
              <>
                <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-[#0E2240]/95 text-[#FDE68A] border border-[#F8AD1E]/60 text-[10px] font-baloo font-bold whitespace-nowrap pointer-events-none shadow">
                  Ảnh {idx + 1} • {Math.round((frameTransforms[idx]?.scale ?? 1) * 100)}%
                </span>

                {CORNER_HANDLES.map((handle) => (
                  <button
                    key={handle.id}
                    type="button"
                    aria-label={`Kéo góc để phóng to hoặc thu nhỏ ảnh ${idx + 1}`}
                    onPointerDown={(e) => startInteraction(e, 'scale', idx, slot)}
                    className={`absolute ${handle.posClass} w-4 h-4 rounded-full bg-[#F8AD1E] border-2 border-[#0E2240] shadow-md flex items-center justify-center touch-none select-none after:content-[''] after:absolute after:-inset-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white`}
                  />
                ))}
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}

interface PhotoAttachmentPanelProps {
  photoInputId: string;
  photos: CardPhotoItem[];
  loadingPhotos: boolean;
  photoError: string | null;
  photoLayoutId: CardPhotoLayoutId;
  selectedPhotoIndex: number | null;
  onSelectPhoto: (index: number) => void;
  onFilesChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onClearPhotoError: () => void;
  onRemovePhoto: (index: number) => void;
  onMovePhoto: (index: number, direction: -1 | 1) => void;
  onSelectLayout: (layoutId: CardPhotoLayoutId) => void;
}

function PhotoAttachmentPanel({
  photoInputId,
  photos,
  loadingPhotos,
  photoError,
  photoLayoutId,
  selectedPhotoIndex,
  onSelectPhoto,
  onFilesChange,
  onClearPhotoError,
  onRemovePhoto,
  onMovePhoto,
  onSelectLayout,
}: PhotoAttachmentPanelProps) {
  const isAtPhotoLimit = photos.length >= MAX_CARD_PHOTOS || loadingPhotos;

  return (
    <div className="bg-[#071124]/85 border border-[#EED6BB]/20 rounded-xl p-2 space-y-2 shrink-0">
      <div className="flex items-center justify-between gap-1.5">
        <div className="relative min-w-0">
          <input
            id={photoInputId}
            type="file"
            accept="image/*"
            multiple
            disabled={isAtPhotoLimit}
            onChange={onFilesChange}
            className="peer sr-only"
            aria-describedby={`${photoInputId}-hint`}
          />
          <label
            htmlFor={photoInputId}
            className={`min-h-[36px] md:min-h-[30px] px-2.5 py-1 rounded-lg text-[11px] font-baloo font-bold inline-flex items-center gap-1.5 border transition peer-focus-visible:ring-2 peer-focus-visible:ring-[#F8AD1E] peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-[#071124] ${
              isAtPhotoLimit
                ? 'bg-[#0E2240]/60 text-[#EED6BB]/45 border-[#EED6BB]/15 cursor-not-allowed'
                : 'bg-[#166138]/85 hover:bg-[#1c7544] text-[#FDE68A] border-[#F8AD1E]/45 cursor-pointer shadow-sm'
            }`}
          >
            <ImagePlus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{loadingPhotos ? 'Đang tải...' : `Thêm ảnh (${photos.length}/${MAX_CARD_PHOTOS})`}</span>
          </label>
        </div>
        <span id={`${photoInputId}-hint`} className="text-[10px] text-[#EED6BB]/65 shrink-0">
          ≤ 2MB/ảnh
        </span>
      </div>

      <div aria-live="polite" className="empty:hidden">
        {photoError && (
          <div className="flex items-start justify-between gap-1.5 px-2 py-1 rounded-lg bg-[#781220]/75 border border-[#F87171]/40 text-[10.5px] text-[#FECACA]">
            <span className="leading-tight">{photoError}</span>
            <button
              type="button"
              onClick={onClearPhotoError}
              aria-label="Đóng thông báo lỗi ảnh"
              className="text-[#FECACA]/80 hover:text-white cursor-pointer shrink-0"
            >
              <X className="w-3 h-3" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {photos.length > 0 && (
        <div className="space-y-1.5">
          {/* Chỉ hiển thị ảnh đã chọn, không hiển thị ô trống placeholder */}
          <div className="grid grid-cols-4 gap-1.5 md:gap-1">
            {photos.map((item, slotIdx) => {
              const isSelected = selectedPhotoIndex === slotIdx;
              return (
                <div
                  key={item.id}
                  onClick={() => onSelectPhoto(slotIdx)}
                  className={`relative h-12 md:h-11 rounded-md border bg-[#0E2240] overflow-hidden cursor-pointer transition ${
                    isSelected
                      ? 'border-[#F8AD1E] ring-2 ring-[#F8AD1E]/60'
                      : 'border-[#F8AD1E]/40 hover:border-[#F8AD1E]'
                  }`}
                >
                  <img
                    src={item.previewUrl}
                    alt={`Ảnh đính kèm số ${slotIdx + 1}: ${item.name}`}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-0.5 left-0.5 px-1 rounded bg-[#040A16]/80 text-[9px] font-bold text-[#FDE68A] leading-tight">
                    {slotIdx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemovePhoto(slotIdx);
                    }}
                    aria-label={`Xóa ảnh ${slotIdx + 1}`}
                    className="absolute top-0.5 right-0.5 w-5 h-5 md:w-4 md:h-4 rounded-full bg-[#781220]/95 hover:bg-[#B11E31] text-white flex items-center justify-center cursor-pointer transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
                  >
                    <X className="w-2.5 h-2.5" aria-hidden="true" />
                  </button>
                  {photos.length > 1 && (
                    <div className="absolute bottom-0.5 inset-x-0.5 flex items-center justify-between pointer-events-none">
                      <button
                        type="button"
                        disabled={slotIdx === 0}
                        onClick={(e) => {
                          e.stopPropagation();
                          onMovePhoto(slotIdx, -1);
                        }}
                        aria-label={`Đưa ảnh ${slotIdx + 1} sang trái`}
                        className="pointer-events-auto w-5 h-5 md:w-3.5 md:h-3.5 rounded bg-[#040A16]/80 text-[#EED6BB] hover:text-[#F8AD1E] disabled:opacity-0 flex items-center justify-center cursor-pointer"
                      >
                        <ChevronLeft className="w-3 h-3 md:w-2.5 md:h-2.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={slotIdx === photos.length - 1}
                        onClick={(e) => {
                          e.stopPropagation();
                          onMovePhoto(slotIdx, 1);
                        }}
                        aria-label={`Đưa ảnh ${slotIdx + 1} sang phải`}
                        className="pointer-events-auto w-5 h-5 md:w-3.5 md:h-3.5 rounded bg-[#040A16]/80 text-[#EED6BB] hover:text-[#F8AD1E] disabled:opacity-0 flex items-center justify-center cursor-pointer"
                      >
                        <ChevronRight className="w-3 h-3 md:w-2.5 md:h-2.5" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div>
            <p className="text-[10.5px] font-baloo font-bold text-[#FDE68A] mb-1 flex items-center gap-1">
              <LayoutGrid className="w-3 h-3 text-[#F8AD1E]" aria-hidden="true" />
              <span>Bố cục {photos.length} ảnh (chữ tách riêng):</span>
            </p>
            <div className="flex overflow-x-auto gap-1.5 pb-1 md:grid md:grid-cols-2 md:gap-1 md:overflow-visible md:pb-0 custom-scrollbar">
              {CARD_PHOTO_LAYOUTS.map((layout) => {
                const isActive = photoLayoutId === layout.id;
                return (
                  <button
                    key={layout.id}
                    type="button"
                    onClick={() => onSelectLayout(layout.id)}
                    aria-pressed={isActive}
                    title={layout.desc}
                    className={`min-h-[36px] md:min-h-[30px] px-2.5 md:px-1.5 py-1 rounded-lg border text-[10.5px] md:text-[10px] font-baloo font-bold flex items-center gap-1.5 md:gap-1 shrink-0 md:shrink md:min-w-0 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E] ${
                      isActive
                        ? 'bg-[#166138] text-[#FDE68A] border-[#F8AD1E] shadow-sm'
                        : 'bg-[#0E2240]/90 text-[#EED6BB]/80 border-[#EED6BB]/20 hover:text-[#EED6BB] hover:border-[#EED6BB]/45'
                    }`}
                  >
                    <LayoutMiniPreview id={layout.id} photoCount={photos.length} />
                    <span className="truncate">{layout.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function CardPaperPickerPanel({
  paperId,
  onSelectPaper,
}: {
  paperId: CardPaperId;
  onSelectPaper: (id: CardPaperId) => void;
}) {
  return (
    <div className="bg-[#071124]/85 border border-[#EED6BB]/20 rounded-xl p-2 space-y-1.5 shrink-0">
      <div className="flex items-center justify-between gap-1">
        <p className="text-[10.5px] font-baloo font-bold text-[#FDE68A] flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-[#F8AD1E]" aria-hidden="true" />
          <span>Mẫu nền thiệp:</span>
        </p>
        <span className="text-[10px] text-[#EED6BB]/70 truncate max-w-[125px]">
          {getCardPaperTheme(paperId).name}
        </span>
      </div>
      <div className="flex overflow-x-auto gap-1.5 pb-1 md:grid md:grid-cols-4 md:gap-1.5 md:overflow-visible md:pb-0 custom-scrollbar">
        {CARD_PAPER_THEMES.map((theme) => {
          const isActive = paperId === theme.id;
          return (
            <button
              key={theme.id}
              type="button"
              onClick={() => onSelectPaper(theme.id)}
              aria-pressed={isActive}
              aria-label={`Chọn mẫu nền ${theme.name}`}
              title={`${theme.name} — ${theme.desc}`}
              className={`group relative h-8 md:h-7 w-12 md:w-full shrink-0 rounded-lg border-2 transition cursor-pointer overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E] ${
                isActive
                  ? 'border-[#F8AD1E] ring-2 ring-[#F8AD1E]/45 scale-[1.03]'
                  : 'border-[#EED6BB]/25 hover:border-[#F8AD1E]/70'
              }`}
              style={{
                background: theme.swatchBg,
                boxShadow: `inset 0 0 0 1px ${theme.swatchBorder}`,
              }}
            >
              {isActive && (
                <span className="absolute inset-0 flex items-center justify-center bg-black/20 text-[11px] font-bold text-white drop-shadow">
                  ✓
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function CardOverlayEffectPanel({
  overlayId,
  onSelectOverlay,
}: {
  overlayId: CardOverlayEffectId;
  onSelectOverlay: (id: CardOverlayEffectId) => void;
}) {
  return (
    <div className="bg-[#071124]/85 border border-[#EED6BB]/20 rounded-xl p-2 space-y-1.5 shrink-0">
      <p className="text-[10.5px] font-baloo font-bold text-[#FDE68A] flex items-center gap-1">
        <Sparkles className="w-3 h-3 text-[#F8AD1E]" aria-hidden="true" />
        <span>Hiệu ứng nền:</span>
      </p>
      <div className="flex overflow-x-auto gap-1 pb-0.5 md:flex-wrap md:overflow-visible md:pb-0 custom-scrollbar">
        {CARD_OVERLAY_EFFECTS.map((fx) => {
          const isActive = overlayId === fx.id;
          return (
            <button
              key={fx.id}
              type="button"
              onClick={() => onSelectOverlay(fx.id)}
              aria-pressed={isActive}
              title={`Hiệu ứng ${fx.name}`}
              className={`px-2 py-1 rounded-md border text-[10px] font-baloo font-bold shrink-0 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E] ${
                isActive
                  ? 'bg-[#B11E31] text-[#FDE68A] border-[#F8AD1E]'
                  : 'bg-[#0E2240]/90 text-[#EED6BB]/75 border-[#EED6BB]/20 hover:text-[#EED6BB]'
              }`}
            >
              {fx.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function StickerThumbnailCanvas({ sticker }: { sticker: CardStickerItem }) {
  const thumbRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = thumbRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const bmp = getStickerBitmap(sticker.id);
    if (!bmp) return;

    const pad = 4;
    const availW = canvas.width - pad * 2;
    const availH = canvas.height - pad * 2;
    const scale = Math.min(availW / bmp.width, availH / bmp.height);
    const drawW = bmp.width * scale;
    const drawH = bmp.height * scale;
    ctx.drawImage(bmp, (canvas.width - drawW) / 2, (canvas.height - drawH) / 2, drawW, drawH);
  }, [sticker.id]);

  return (
    <canvas
      ref={thumbRef}
      width={64}
      height={64}
      aria-hidden="true"
      className="w-10 h-10 object-contain pointer-events-none"
    />
  );
}

export type StickerSnapZone = 'top' | 'corner' | 'bottom' | 'flank';

interface StickersOverlayProps {
  stickers: PlacedCardSticker[];
  selectedUid: string | null;
  cardFrameRef: React.RefObject<HTMLDivElement | null>;
  onSelectSticker: (uid: string | null) => void;
  onUpdateSticker: (uid: string, patch: Partial<PlacedCardSticker>) => void;
  onDeleteSticker: (uid: string) => void;
}

function StickersOverlay({
  stickers,
  selectedUid,
  cardFrameRef,
  onSelectSticker,
  onUpdateSticker,
  onDeleteSticker,
}: StickersOverlayProps) {
  const dragSessionRef = useRef<
    | {
        mode: 'move';
        uid: string;
        pointerId: number;
        startClientX: number;
        startClientY: number;
        originX: number;
        originY: number;
        frameWidth: number;
        frameHeight: number;
      }
    | {
        mode: 'scale';
        uid: string;
        pointerId: number;
        centerX: number;
        centerY: number;
        startDist: number;
        originScale: number;
      }
    | {
        mode: 'rotate';
        uid: string;
        pointerId: number;
        centerX: number;
        centerY: number;
        startAngleDeg: number;
        originRot: number;
      }
    | null
  >(null);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const session = dragSessionRef.current;
      if (!session || e.pointerId !== session.pointerId) return;

      if (session.mode === 'move') {
        const dxNorm = (e.clientX - session.startClientX) / Math.max(1, session.frameWidth);
        const dyNorm = (e.clientY - session.startClientY) / Math.max(1, session.frameHeight);
        onUpdateSticker(session.uid, {
          x: Math.min(0.97, Math.max(0.03, session.originX + dxNorm)),
          y: Math.min(0.97, Math.max(0.03, session.originY + dyNorm)),
        });
      } else if (session.mode === 'scale') {
        const dist = Math.hypot(e.clientX - session.centerX, e.clientY - session.centerY);
        const ratio = dist / Math.max(12, session.startDist);
        const nextScale = Math.min(2.2, Math.max(0.4, Math.round(session.originScale * ratio * 100) / 100));
        onUpdateSticker(session.uid, { scale: nextScale });
      } else if (session.mode === 'rotate') {
        const angleDeg = (Math.atan2(e.clientY - session.centerY, e.clientX - session.centerX) * 180) / Math.PI;
        let nextRot = Math.round(session.originRot + (angleDeg - session.startAngleDeg));
        while (nextRot > 180) nextRot -= 360;
        while (nextRot < -180) nextRot += 360;
        onUpdateSticker(session.uid, { rotationDeg: nextRot });
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (dragSessionRef.current && e.pointerId === dragSessionRef.current.pointerId) {
        dragSessionRef.current = null;
      }
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, [onUpdateSticker]);

  return (
    <div className="absolute inset-0 z-[25] pointer-events-none overflow-hidden">
      {stickers.map((item) => {
        const meta = getCardStickerById(item.stickerId);
        const wPct = ((meta.baseWidth * item.scale) / CARD_CANVAS_WIDTH) * 100;
        const hPct = ((meta.baseHeight * item.scale) / CARD_CANVAS_HEIGHT) * 100;
        const isSelected = item.uid === selectedUid;

        return (
          <div
            key={item.uid}
            role="button"
            tabIndex={0}
            aria-label={`Sticker ${meta.name}`}
            aria-pressed={isSelected}
            onClick={(e) => {
              e.stopPropagation();
              onSelectSticker(item.uid);
            }}
            onPointerDown={(e) => {
              if (e.button !== 0 && e.pointerType === 'mouse') return;
              const frameEl = cardFrameRef.current;
              if (!frameEl) return;
              e.stopPropagation();
              e.preventDefault();
              onSelectSticker(item.uid);
              const rect = frameEl.getBoundingClientRect();
              dragSessionRef.current = {
                mode: 'move',
                uid: item.uid,
                pointerId: e.pointerId,
                startClientX: e.clientX,
                startClientY: e.clientY,
                originX: item.x,
                originY: item.y,
                frameWidth: rect.width,
                frameHeight: rect.height,
              };
            }}
            style={{
              left: `${item.x * 100}%`,
              top: `${item.y * 100}%`,
              width: `${wPct}%`,
              height: `${hPct}%`,
              transform: `translate(-50%, -50%) rotate(${item.rotationDeg}deg)`,
            }}
            className={`pointer-events-auto absolute touch-none rounded-lg transition-shadow ${
              isSelected
                ? 'ring-2 ring-[#F8AD1E] border border-dashed border-white/80 cursor-move bg-[#F8AD1E]/10 shadow-md'
                : 'border border-transparent hover:border-[#F8AD1E]/55 cursor-grab'
            }`}
          >
            {isSelected && (
              <>
                <button
                  type="button"
                  aria-label={`Xoay sticker ${meta.name}`}
                  title="Kéo để xoay sticker"
                  onPointerDown={(e) => {
                    const frameEl = cardFrameRef.current;
                    if (!frameEl) return;
                    e.stopPropagation();
                    e.preventDefault();
                    const rect = frameEl.getBoundingClientRect();
                    const cx = rect.left + item.x * rect.width;
                    const cy = rect.top + item.y * rect.height;
                    dragSessionRef.current = {
                      mode: 'rotate',
                      uid: item.uid,
                      pointerId: e.pointerId,
                      centerX: cx,
                      centerY: cy,
                      startAngleDeg: (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI,
                      originRot: item.rotationDeg,
                    };
                  }}
                  className="absolute -top-6 left-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-[#0E2240] text-[#FDE68A] border border-[#F8AD1E] shadow flex items-center justify-center cursor-grab active:cursor-grabbing"
                >
                  <RotateCw className="w-2.5 h-2.5" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  aria-label={`Xóa sticker ${meta.name}`}
                  title="Xóa sticker"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteSticker(item.uid);
                  }}
                  className="absolute -top-2.5 -right-2.5 w-5 h-5 rounded-full bg-[#B11E31] hover:bg-[#991B1B] text-white border border-white/80 shadow flex items-center justify-center text-[11px] font-bold cursor-pointer"
                >
                  ×
                </button>

                <span
                  aria-label={`Phóng to thu nhỏ sticker ${meta.name}`}
                  title="Kéo để phóng to / thu nhỏ"
                  onPointerDown={(e) => {
                    const frameEl = cardFrameRef.current;
                    if (!frameEl) return;
                    e.stopPropagation();
                    e.preventDefault();
                    const rect = frameEl.getBoundingClientRect();
                    const cx = rect.left + item.x * rect.width;
                    const cy = rect.top + item.y * rect.height;
                    dragSessionRef.current = {
                      mode: 'scale',
                      uid: item.uid,
                      pointerId: e.pointerId,
                      centerX: cx,
                      centerY: cy,
                      startDist: Math.hypot(e.clientX - cx, e.clientY - cy),
                      originScale: item.scale,
                    };
                  }}
                  className="absolute -bottom-2 -right-2 w-4 h-4 rounded-sm bg-[#F8AD1E] border-2 border-[#0E2240] shadow cursor-nwse-resize"
                />
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}

interface StickerPickerPanelProps {
  placedCount: number;
  selectedSticker: PlacedCardSticker | null;
  onAddSticker: (item: CardStickerItem) => void;
  onUpdateSelected: (patch: Partial<PlacedCardSticker>) => void;
  onDeleteSelected: () => void;
  onBringToFront: () => void;
  onSnapSelected: (zone: StickerSnapZone) => void;
  onClearAllStickers: () => void;
}

function StickerPickerPanel({
  placedCount,
  selectedSticker,
  onAddSticker,
  onUpdateSelected,
  onDeleteSelected,
  onBringToFront,
  onSnapSelected,
  onClearAllStickers,
}: StickerPickerPanelProps) {
  const [category, setCategory] = useState<StickerCategoryId>('all');
  const filteredStickers =
    category === 'all'
      ? CARD_STICKERS
      : CARD_STICKERS.filter((item) => item.category === category);

  const selectedMeta = selectedSticker ? getCardStickerById(selectedSticker.stickerId) : null;

  return (
    <div className="bg-[#071124]/85 border border-[#EED6BB]/20 rounded-xl p-2 space-y-2 shrink-0">
      <div className="flex items-center justify-between gap-1">
        <p className="text-[11px] font-baloo font-bold text-[#FDE68A] flex items-center gap-1">
          <Sticker className="w-3.5 h-3.5 text-[#F8AD1E]" aria-hidden="true" />
          <span>Kho sticker ({placedCount}/16)</span>
        </p>
        {placedCount > 0 && (
          <button
            type="button"
            onClick={onClearAllStickers}
            className="text-[10px] text-[#FCA5A5] hover:text-white underline cursor-pointer"
          >
            Xóa hết
          </button>
        )}
      </div>

      <div className="flex overflow-x-auto gap-1 pb-0.5 md:flex-wrap md:overflow-visible md:pb-0 custom-scrollbar">
        {STICKER_CATEGORIES.map((cat) => {
          const isActive = category === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              aria-pressed={isActive}
              className={`px-2 py-0.5 rounded-full border text-[9.5px] font-baloo font-bold shrink-0 transition cursor-pointer ${
                isActive
                  ? 'bg-[#166138] text-[#FDE68A] border-[#F8AD1E]'
                  : 'bg-[#0E2240]/85 text-[#EED6BB]/75 border-[#EED6BB]/20 hover:text-[#EED6BB]'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-4 gap-1.5 max-h-[164px] overflow-y-auto pr-0.5 custom-scrollbar">
        {filteredStickers.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onAddSticker(item)}
            title={`Thêm sticker ${item.name}`}
            aria-label={`Thêm sticker ${item.name}`}
            className="group flex flex-col items-center justify-center p-1 rounded-lg bg-[#0E2240]/90 hover:bg-[#166138]/55 border border-[#EED6BB]/15 hover:border-[#F8AD1E]/75 transition cursor-pointer active:scale-95"
          >
            <StickerThumbnailCanvas sticker={item} />
          </button>
        ))}
      </div>

      {selectedSticker && selectedMeta ? (
        <div className="pt-1.5 border-t border-[#EED6BB]/15 space-y-1.5">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[10.5px] font-baloo font-bold text-[#FDE68A] truncate">
              Đang chọn: {selectedMeta.name}
            </span>
            <button
              type="button"
              onClick={onDeleteSelected}
              className="text-[10px] px-1.5 py-0.5 rounded bg-[#991B1B]/80 hover:bg-[#B11E31] text-white flex items-center gap-0.5 cursor-pointer"
            >
              <Trash2 className="w-2.5 h-2.5" aria-hidden="true" />
              <span>Xóa</span>
            </button>
          </div>

          <div className="grid grid-cols-4 gap-1">
            <button
              type="button"
              onClick={() =>
                onUpdateSelected({
                  scale: Math.max(0.4, Math.round((selectedSticker.scale - 0.15) * 100) / 100),
                })
              }
              title="Thu nhỏ"
              className="py-1 rounded bg-[#0E2240] hover:bg-[#166138]/60 border border-[#EED6BB]/20 text-[10px] font-bold flex items-center justify-center cursor-pointer"
            >
              <ZoomOut className="w-3 h-3" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() =>
                onUpdateSelected({
                  scale: Math.min(2.2, Math.round((selectedSticker.scale + 0.15) * 100) / 100),
                })
              }
              title="Phóng to"
              className="py-1 rounded bg-[#0E2240] hover:bg-[#166138]/60 border border-[#EED6BB]/20 text-[10px] font-bold flex items-center justify-center cursor-pointer"
            >
              <ZoomIn className="w-3 h-3" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onUpdateSelected({ flipX: !selectedSticker.flipX })}
              title="Lật ngang"
              aria-pressed={Boolean(selectedSticker.flipX)}
              className={`py-1 rounded border text-[10px] font-bold flex items-center justify-center cursor-pointer ${
                selectedSticker.flipX
                  ? 'bg-[#166138] text-[#FDE68A] border-[#F8AD1E]'
                  : 'bg-[#0E2240] hover:bg-[#166138]/60 border-[#EED6BB]/20'
              }`}
            >
              <FlipHorizontal className="w-3 h-3" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onBringToFront}
              title="Đưa lên lớp trên cùng"
              className="py-1 rounded bg-[#0E2240] hover:bg-[#166138]/60 border border-[#EED6BB]/20 text-[9.5px] font-baloo font-bold cursor-pointer"
            >
              Lên trên
            </button>
          </div>

          <div className="space-y-1">
            <p className="text-[9.5px] text-[#EED6BB]/75">Gắn nhanh vào vị trí:</p>
            <div className="grid grid-cols-2 gap-1">
              {(
                [
                  { id: 'top', label: 'Mép trên' },
                  { id: 'corner', label: 'Góc ảnh' },
                  { id: 'bottom', label: 'Chân thiệp' },
                  { id: 'flank', label: 'Cạnh chữ' },
                ] as const
              ).map((zone) => (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => onSnapSelected(zone.id)}
                  className="py-1 px-1.5 rounded bg-[#0E2240]/90 hover:bg-[#166138]/60 border border-[#EED6BB]/20 text-[10px] font-baloo font-bold text-[#EED6BB] cursor-pointer"
                >
                  {zone.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <p className="text-[10px] text-[#EED6BB]/70 leading-snug">
          Chạm sticker để dán lên thiệp, sau đó kéo thả, xoay hoặc phóng to trực tiếp trên thiệp.
        </p>
      )}
    </div>
  );
}

interface FrameAdjustPanelProps {
  photosCount: number;
  selectedPhotoIndex: number | null;
  activeTransform: CardPhotoFrameTransform;
  hasCustomTransforms: boolean;
  onScaleSelected: (delta: number) => void;
  onResetSelected: () => void;
  onResetAll: () => void;
  onSelectFirstFrame: () => void;
  onSwitchToDraw: () => void;
}

function FrameAdjustPanel({
  photosCount,
  selectedPhotoIndex,
  activeTransform,
  hasCustomTransforms,
  onScaleSelected,
  onResetSelected,
  onResetAll,
  onSelectFirstFrame,
  onSwitchToDraw,
}: FrameAdjustPanelProps) {
  if (photosCount === 0) {
    return (
      <div className="hidden md:block bg-[#071124]/65 border border-[#EED6BB]/15 rounded-xl p-2 text-[11px] text-[#EED6BB]/80 leading-snug shrink-0">
        Nhấp trực tiếp vào thiệp bên phải để viết lời chúc, hoặc thêm tối đa 4 ảnh để tạo bố cục thiệp.
      </div>
    );
  }

  return (
    <div className="bg-[#071124]/75 border border-[#EED6BB]/20 rounded-xl p-2 space-y-1.5 text-[11px] shrink-0">
      {selectedPhotoIndex !== null ? (
        <>
          <div className="flex items-center justify-between gap-1.5">
            <span className="font-baloo font-bold text-[#FDE68A]">
              Khung ảnh #{selectedPhotoIndex + 1}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onScaleSelected(-FRAME_SCALE_STEP)}
                disabled={activeTransform.scale <= MIN_FRAME_SCALE}
                aria-label="Thu nhỏ khung ảnh đang chọn"
                title="Thu nhỏ khung ảnh"
                className="min-w-[34px] min-h-[34px] md:min-w-[26px] md:min-h-[26px] rounded bg-[#0E2240] hover:bg-[#166138]/60 text-[#EED6BB] border border-[#EED6BB]/20 disabled:opacity-40 flex items-center justify-center cursor-pointer"
              >
                <ZoomOut className="w-3.5 h-3.5 md:w-3 md:h-3" aria-hidden="true" />
              </button>
              <span className="min-w-[38px] text-center font-baloo font-bold text-[#FDE68A] tabular-nums">
                {Math.round(activeTransform.scale * 100)}%
              </span>
              <button
                type="button"
                onClick={() => onScaleSelected(FRAME_SCALE_STEP)}
                disabled={activeTransform.scale >= MAX_FRAME_SCALE}
                aria-label="Phóng to khung ảnh đang chọn"
                title="Phóng to khung ảnh"
                className="min-w-[34px] min-h-[34px] md:min-w-[26px] md:min-h-[26px] rounded bg-[#0E2240] hover:bg-[#166138]/60 text-[#EED6BB] border border-[#EED6BB]/20 disabled:opacity-40 flex items-center justify-center cursor-pointer"
              >
                <ZoomIn className="w-3.5 h-3.5 md:w-3 md:h-3" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onResetSelected}
                aria-label="Đặt lại vị trí và cỡ khung ảnh"
                title="Đặt lại khung ảnh"
                className="min-w-[34px] min-h-[34px] md:min-w-[26px] md:min-h-[26px] rounded bg-[#0E2240] hover:bg-[#781220]/75 text-[#EED6BB] border border-[#EED6BB]/20 flex items-center justify-center cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 md:w-3 md:h-3" aria-hidden="true" />
              </button>
            </div>
          </div>
          <p className="hidden md:block text-[10.5px] text-[#EED6BB]/75 leading-snug">
            Kéo trực tiếp khung trên thiệp để dịch chuyển, kéo chấm vàng ở 4 góc để phóng to/thu nhỏ.
          </p>
        </>
      ) : (
        <div className="space-y-1.5">
          <p className="hidden md:block text-[10.5px] text-[#EED6BB]/80 leading-snug">
            Kéo khung ảnh trên thiệp để dịch chuyển, hoặc nhấp chọn khung để phóng to/thu nhỏ.
          </p>
          <button
            type="button"
            onClick={onSelectFirstFrame}
            className="w-full min-h-[36px] md:min-h-[28px] px-2 py-1 rounded-lg text-[10.5px] font-baloo font-bold bg-[#0E2240] hover:bg-[#166138]/60 text-[#FDE68A] border border-[#EED6BB]/25 transition cursor-pointer"
          >
            Chọn khung ảnh #1 để chỉnh cỡ
          </button>
        </div>
      )}

      <div className="flex items-center gap-1.5 pt-0.5">
        {hasCustomTransforms && (
          <button
            type="button"
            onClick={onResetAll}
            className="min-h-[36px] md:min-h-[28px] px-2.5 py-1 rounded-lg text-[10.5px] font-baloo font-bold bg-[#0E2240] hover:bg-[#781220]/70 text-[#EED6BB]/90 border border-[#EED6BB]/20 transition cursor-pointer shrink-0"
          >
            Đặt lại vị trí
          </button>
        )}
        <button
          type="button"
          onClick={onSwitchToDraw}
          className="flex-1 min-h-[36px] md:min-h-[28px] px-2.5 py-1 rounded-lg text-[10.5px] font-baloo font-bold bg-[#B11E31]/80 hover:bg-[#B11E31] text-[#FDE68A] border border-[#F8AD1E]/40 transition cursor-pointer inline-flex items-center justify-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
        >
          <Pen className="w-3 h-3" aria-hidden="true" />
          <span>Vẽ đè lên ảnh</span>
        </button>
      </div>
    </div>
  );
}

interface DrawingToolsPanelProps {
  canvasStageId: string;
  colorInputId: string;
  tool: 'brush' | 'fill' | 'eraser';
  brushColor: string;
  brushSize: number;
  canUndo: boolean;
  onSelectTool: (tool: 'brush' | 'fill' | 'eraser') => void;
  onUndo: () => void;
  onClearAll: () => void;
  onSelectColor: (color: string) => void;
  onChangeBrushSize: (size: number) => void;
}

function DrawingToolsPanel({
  canvasStageId,
  colorInputId,
  tool,
  brushColor,
  brushSize,
  canUndo,
  onSelectTool,
  onUndo,
  onClearAll,
  onSelectColor,
  onChangeBrushSize,
}: DrawingToolsPanelProps) {
  return (
    <div className="bg-[#071124]/90 border border-[#EED6BB]/20 rounded-xl p-2 space-y-1.5 md:space-y-2 text-[11px] shrink-0">
      <div role="toolbar" aria-label="Công cụ vẽ tay" aria-controls={canvasStageId} className="space-y-1">
        <div role="group" aria-label="Loại bút" className="grid grid-cols-3 gap-1">
          {BRUSH_TOOLS.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTool(id)}
              aria-pressed={tool === id}
              className={`min-h-[34px] md:min-h-[30px] px-1.5 py-1 rounded-lg font-baloo font-bold flex items-center justify-center gap-1 transition cursor-pointer ${
                tool === id
                  ? 'bg-[#166138] text-[#EED6BB] border border-[#F8AD1E]/60 shadow-sm'
                  : 'bg-[#0E2240] text-[#EED6BB]/80 hover:text-[#EED6BB] border border-[#EED6BB]/15'
              }`}
            >
              <Icon className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        <div role="group" aria-label="Thao tác nét vẽ" className="grid grid-cols-2 gap-1">
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            aria-label="Hoàn tác nét vẽ gần nhất (Ctrl+Z)"
            title="Hoàn tác nét vẽ (Ctrl+Z)"
            className="min-h-[34px] md:min-h-[30px] px-2 py-1 rounded-lg bg-[#0E2240] hover:bg-[#166138]/55 text-[#EED6BB] border border-[#EED6BB]/15 disabled:opacity-40 transition cursor-pointer flex items-center justify-center gap-1 font-baloo font-bold"
          >
            <RotateCcw className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>Hoàn tác</span>
          </button>
          <button
            type="button"
            onClick={onClearAll}
            aria-label="Xóa hết nét vẽ"
            title="Xóa hết nét vẽ"
            className="min-h-[34px] md:min-h-[30px] px-2 py-1 rounded-lg bg-[#781220]/80 hover:bg-[#B11E31] text-[#EED6BB] border border-[#EED6BB]/20 transition cursor-pointer flex items-center justify-center gap-1 font-baloo font-bold"
          >
            <Trash2 className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>Xoá hết</span>
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto py-1 px-0.5 md:grid md:grid-cols-6 md:gap-1.5 md:justify-items-center md:py-0.5 md:overflow-visible custom-scrollbar">
        {DRAWING_PALETTE.map((swatch) => {
          const active = brushColor === swatch.color && tool !== 'eraser';
          return (
            <button
              key={swatch.color}
              type="button"
              onClick={() => onSelectColor(swatch.color)}
              style={{ backgroundColor: swatch.color }}
              aria-label={`Chọn màu ${swatch.name}`}
              aria-pressed={active}
              className={`w-7 h-7 md:w-6 md:h-6 shrink-0 rounded-full border-2 transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E] ${
                active
                  ? 'border-[#F8AD1E] scale-110 shadow-md ring-2 ring-[#F8AD1E]/50'
                  : 'border-[#EED6BB]/60 hover:scale-105'
              }`}
              title={swatch.name}
            />
          );
        })}
        <label
          htmlFor={colorInputId}
          className="relative w-7 h-7 md:w-6 md:h-6 shrink-0 rounded-full border-2 border-[#EED6BB]/70 cursor-pointer overflow-hidden flex items-center justify-center bg-gradient-to-tr from-[#B11E31] via-[#F8AD1E] to-[#166138] shadow-sm focus-within:ring-2 focus-within:ring-[#F8AD1E]"
          title="Màu tùy chọn"
        >
          <span className="sr-only">Chọn màu vẽ tùy chỉnh</span>
          <input
            id={colorInputId}
            type="color"
            value={brushColor}
            onChange={(e) => onSelectColor(e.target.value)}
            className="sr-only"
          />
        </label>
      </div>

      <div className="flex items-center gap-2 min-h-[28px]">
        <span className="text-[11px] font-baloo font-semibold text-[#EED6BB] shrink-0">Cỡ cọ</span>
        <div className="flex-1">
          <Slider
            min={2}
            max={20}
            step={1}
            value={[brushSize]}
            onValueChange={(vals) => onChangeBrushSize(vals[0] ?? 4)}
            aria-label="Cỡ cọ vẽ"
          />
        </div>
        <span className="text-[10px] tabular-nums text-[#EED6BB]/75 w-7 text-right shrink-0">
          {brushSize}px
        </span>
      </div>
    </div>
  );
}

interface DecorationPickerStepProps {
  selectedDecor: TreeDecorationItem;
  selectedColor: DecorationColor;
  selectedDecorId: string;
  selectedColorId: string;
  isAnonymous: boolean;
  author: string;
  onSelectDecoration: (decor: TreeDecorationItem) => void;
  onSelectColor: (colorId: string) => void;
  onToggleAnonymous: (anonymous: boolean) => void;
  onChangeAuthor: (name: string) => void;
}

function DecorationPickerStep({
  selectedDecor,
  selectedColor,
  selectedDecorId,
  selectedColorId,
  isAnonymous,
  author,
  onSelectDecoration,
  onSelectColor,
  onToggleAnonymous,
  onChangeAuthor,
}: DecorationPickerStepProps) {
  return (
    <div className="flex-1 flex flex-col justify-between gap-3 min-h-0 overflow-y-auto pr-0.5 animate-fade-in custom-scrollbar">
      <div className="flex flex-col items-center bg-[#071124]/65 rounded-xl p-3 border border-[#EED6BB]/15">
        <DecorationIllustration item={selectedDecor} color={selectedColor} />
        <p className="text-xs font-baloo font-bold text-[#FDE68A] mt-1 text-center">
          Chọn màu {selectedDecor.shortName.toLowerCase()} cho thiệp của bạn
        </p>

        <div className="flex items-center justify-center gap-2.5 mt-2 flex-wrap">
          {selectedDecor.colors.map((c) => {
            const isSelectedColor = selectedColorId === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => onSelectColor(c.id)}
                style={{ backgroundColor: c.hex }}
                aria-label={`Màu ${c.name}`}
                aria-pressed={isSelectedColor}
                className={`w-9 h-9 sm:w-8 sm:h-8 rounded-full border-2 transition-transform cursor-pointer shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E] ${
                  isSelectedColor
                    ? 'border-[#F8AD1E] scale-115 ring-2 ring-[#F8AD1E]/50'
                    : 'border-[#EED6BB]/60 hover:scale-105'
                }`}
                title={c.name}
              />
            );
          })}
        </div>
      </div>

      <div>
        <p className="text-xs font-baloo font-bold uppercase tracking-wider text-[#FDE68A] mb-2 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[#F8AD1E]" aria-hidden="true" />
          <span>Chọn đồ trang trí treo cây:</span>
        </p>
        <div className="flex items-center gap-2 overflow-x-auto pb-1.5 custom-scrollbar">
          {TREE_DECORATIONS.map((decor) => (
            <button
              key={decor.id}
              type="button"
              onClick={() => onSelectDecoration(decor)}
              aria-pressed={selectedDecorId === decor.id}
              className={`min-h-[42px] sm:min-h-[40px] px-3 py-1.5 rounded-lg border text-xs font-baloo font-bold flex items-center gap-1.5 shrink-0 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E] ${
                selectedDecorId === decor.id
                  ? 'bg-[#166138] text-[#FDE68A] border-[#F8AD1E]/75 shadow-md'
                  : 'bg-[#071124]/85 text-[#EED6BB] border-[#EED6BB]/20 hover:bg-[#166138]/40'
              }`}
            >
              <span aria-hidden="true" className="text-sm">{decor.icon}</span>
              <span>{decor.shortName}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="bg-[#071124]/80 border border-[#EED6BB]/20 rounded-xl p-3 space-y-2.5">
        <label className="flex items-center gap-2 cursor-pointer text-xs font-baloo font-bold text-[#EED6BB] min-h-[36px] sm:min-h-[28px]">
          <input
            type="checkbox"
            checked={isAnonymous}
            onChange={(e) => onToggleAnonymous(e.target.checked)}
            className="rounded border-[#EED6BB]/40 text-[#166138] focus:ring-[#F8AD1E] h-4 w-4 accent-[#F8AD1E]"
          />
          <span>Gửi ẩn danh</span>
        </label>

        <input
          type="text"
          disabled={isAnonymous}
          value={author}
          onChange={(e) => onChangeAuthor(e.target.value)}
          aria-label="Tên người gửi lời chúc"
          placeholder={isAnonymous ? 'Người giấu mặt' : 'Tên của bạn'}
          className="w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 rounded-lg bg-[#0E2240] border border-[#EED6BB]/25 text-base sm:text-sm text-[#EED6BB] placeholder-[#EED6BB]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E] disabled:opacity-60 transition"
        />
      </div>
    </div>
  );
}

export function CardStudioModal({
  isOpen,
  onClose,
  treeId,
  treeTitle,
  onWishCreated,
  clickCoordinates,
}: CardStudioModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const closingInternallyRef = useRef(false);
  const photoInputId = useId();
  const colorInputId = useId();
  const canvasStageId = useId();

  const [step, setStep] = useState<1 | 2>(1);
  const [mode, setMode] = useState<'write' | 'sticker' | 'draw'>('write');

  const [message, setMessage] = useState('');
  const [author, setAuthor] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [studioError, setStudioError] = useState<string | null>(null);
  const needsFreshCanvasRef = useRef(true);

  const [photos, setPhotos] = useState<CardPhotoItem[]>([]);
  const photosRef = useRef<CardPhotoItem[]>([]);
  const [paperId, setPaperId] = useState<CardPaperId>('cream-postcard');
  const [overlayId, setOverlayId] = useState<CardOverlayEffectId>('none');
  const [photoLayoutId, setPhotoLayoutId] = useState<CardPhotoLayoutId>('polaroid-scatter');
  const [frameTransforms, setFrameTransforms] = useState<CardPhotoFrameTransform[]>([]);
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [loadingPhotos, setLoadingPhotos] = useState(false);
  const photoCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const stickerCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [placedStickers, setPlacedStickers] = useState<PlacedCardSticker[]>([]);
  const [selectedStickerUid, setSelectedStickerUid] = useState<string | null>(null);

  const [selectedDecorId, setSelectedDecorId] = useState<string>('present_sphere');
  const [selectedColorId, setSelectedColorId] = useState<string>('crimson');

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activePointerIdRef = useRef<number | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [brushColor, setBrushColor] = useState('#A81829');
  const [brushSize, setBrushSize] = useState(6);
  const [tool, setTool] = useState<'brush' | 'fill' | 'eraser'>('brush');
  const historyRef = useRef<ImageData[]>([]);
  const [historyLength, setHistoryLength] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const cardFrameRef = useRef<HTMLDivElement | null>(null);
  const [baseCardSize, setBaseCardSize] = useState<{ width: number; height: number }>({
    width: 680,
    height: 425,
  });
  const [zoom, setZoom] = useState(1);
  const zoomRef = useRef(1);
  const [isPanTool, setIsPanTool] = useState(false);
  const [isSpacePressed, setIsSpacePressed] = useState(false);
  const [isPanDragging, setIsPanDragging] = useState(false);
  const panSessionRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    scrollLeft: number;
    scrollTop: number;
  } | null>(null);

  const selectedDecor = getDecorationById(selectedDecorId);
  const selectedColor = getDecorationColor(selectedDecor, selectedColorId);
  const activePaperTheme = getCardPaperTheme(paperId);
  const activePhotoLayout = getCardPhotoLayout(photoLayoutId);
  const resolvedPhotoSlots = getResolvedPhotoSlots(photoLayoutId, photos.length, frameTransforms);

  const getDrawingContext = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    return canvas.getContext('2d', { willReadFrequently: true });
  }, []);

  useEffect(() => {
    photosRef.current = photos;
  }, [photos]);

  useEffect(() => {
    zoomRef.current = zoom;
  }, [zoom]);

  useEffect(() => {
    return () => {
      photosRef.current.forEach((p) => URL.revokeObjectURL(p.previewUrl));
    };
  }, []);

  const handleClose = useCallback(() => {
    const dialog = dialogRef.current;
    if (dialog?.open) {
      closingInternallyRef.current = true;
      dialog.close();
      dialog.returnValue = '';
    }
    onClose();
  }, [onClose]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      closingInternallyRef.current = false;
      try {
        dialog.showModal();
      } catch {
        // Bỏ qua nếu đã ở trạng thái top-layer
      }
      return;
    }

    if (!isOpen && dialog.open) {
      dialog.close();
      dialog.returnValue = '';
    }
  }, [isOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    const isOutsideDialog = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    let pressedOutside = false;
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutsideDialog(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutsideDialog(e)) {
        pressedOutside = false;
        handleClose();
        return;
      }
      pressedOutside = false;
    };

    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, [handleClose]);

  const initCanvas = useCallback(() => {
    const ctx = getDrawingContext();
    if (!ctx) return;
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    historyRef.current = [];
    setHistoryLength(0);
  }, [getDrawingContext]);

  useEffect(() => {
    if (!isOpen) return;
    setStep(1);
    setMode('write');
    setZoom(1);
    zoomRef.current = 1;
    setIsPanTool(false);
    setIsSpacePressed(false);
    setSelectedPhotoIndex(null);
    setStudioError(null);
    if (needsFreshCanvasRef.current) {
      needsFreshCanvasRef.current = false;
      requestAnimationFrame(() => initCanvas());
    }
  }, [isOpen, initCanvas]);

  useEffect(() => {
    if (!isOpen || step !== 1) return;
    const viewport = viewportRef.current;
    if (!viewport) return;

    const updateFitSize = () => {
      setBaseCardSize(computeFitCardSize(viewport.clientWidth, viewport.clientHeight, window.innerWidth < 768));
    };

    updateFitSize();
    const observer = new ResizeObserver(updateFitSize);
    observer.observe(viewport);
    window.addEventListener('resize', updateFitSize);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateFitSize);
    };
  }, [isOpen, step]);

  // Vẽ lại nền giấy thiệp & lớp bố cục ảnh (không placeholder) mỗi khi nền, hiệu ứng, ảnh, bố cục hoặc khung thay đổi
  useEffect(() => {
    if (!isOpen) return;
    const photoCanvas = photoCanvasRef.current;
    if (!photoCanvas) return;
    const ctx = photoCanvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, photoCanvas.width, photoCanvas.height);
    drawCardPaperBase(ctx, photoCanvas.width, photoCanvas.height, paperId, overlayId);

    if (photos.length > 0) {
      renderPhotoCollageToCanvas(ctx, photoCanvas.width, photoCanvas.height, photos, photoLayoutId, {
        clearFirst: false,
        transforms: frameTransforms,
        paperId,
      });
    }
  }, [photos, photoLayoutId, frameTransforms, paperId, overlayId, isOpen]);

  // Vẽ lớp sticker lên canvas xem trước (cùng renderer với ảnh xuất)
  useEffect(() => {
    if (!isOpen) return;
    const stickerCanvas = stickerCanvasRef.current;
    if (!stickerCanvas) return;
    const ctx = stickerCanvas.getContext('2d');
    if (!ctx) return;
    renderStickersToCanvas(ctx, stickerCanvas.width, stickerCanvas.height, placedStickers, {
      clearFirst: true,
    });
  }, [placedStickers, isOpen]);

  const pushHistory = useCallback(() => {
    const ctx = getDrawingContext();
    if (!ctx) return;
    try {
      const data = ctx.getImageData(0, 0, ctx.canvas.width, ctx.canvas.height);
      const next = [...historyRef.current.slice(-(MAX_DRAW_HISTORY - 1)), data];
      historyRef.current = next;
      setHistoryLength(next.length);
    } catch { }
  }, [getDrawingContext]);

  const handleUndo = useCallback(() => {
    const ctx = getDrawingContext();
    if (!ctx || historyRef.current.length === 0) return;

    const previousState = historyRef.current[historyRef.current.length - 1];
    const next = historyRef.current.slice(0, -1);
    historyRef.current = next;
    setHistoryLength(next.length);
    ctx.putImageData(previousState, 0, 0);
  }, [getDrawingContext]);

  const applyZoom = useCallback((rawNextZoom: number, clientX?: number, clientY?: number) => {
    const clamped = clampCanvasZoom(rawNextZoom);
    if (clamped === zoomRef.current) return;
    zoomRef.current = clamped;

    const vp = viewportRef.current;
    const card = cardFrameRef.current;
    if (!vp || !card) {
      setZoom(clamped);
      if (clamped <= 1) setIsPanTool(false);
      return;
    }

    const vpRect = vp.getBoundingClientRect();
    const cardRect = card.getBoundingClientRect();
    const anchorX = clientX !== undefined ? clientX - vpRect.left : vp.clientWidth / 2;
    const anchorY = clientY !== undefined ? clientY - vpRect.top : vp.clientHeight / 2;
    const relX = cardRect.width > 0 ? (anchorX - (cardRect.left - vpRect.left)) / cardRect.width : 0.5;
    const relY = cardRect.height > 0 ? (anchorY - (cardRect.top - vpRect.top)) / cardRect.height : 0.5;

    setZoom(clamped);
    if (clamped <= 1) setIsPanTool(false);

    requestAnimationFrame(() => {
      const vpAfter = viewportRef.current;
      const cardAfter = cardFrameRef.current;
      if (!vpAfter || !cardAfter) return;
      const nextCardW = cardAfter.offsetWidth;
      const nextCardH = cardAfter.offsetHeight;
      vpAfter.scrollLeft =
        nextCardW <= vpAfter.clientWidth ? 0 : Math.max(0, relX * nextCardW - anchorX + 8);
      vpAfter.scrollTop =
        nextCardH <= vpAfter.clientHeight ? 0 : Math.max(0, relY * nextCardH - anchorY + 8);
    });
  }, []);

  useEffect(() => {
    if (!isOpen || step !== 1) return;
    const vp = viewportRef.current;
    if (!vp) return;

    const onWheel = (e: WheelEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      const delta = e.deltaY < 0 ? CANVAS_ZOOM_STEP : -CANVAS_ZOOM_STEP;
      applyZoom(zoomRef.current + delta, e.clientX, e.clientY);
    };

    vp.addEventListener('wheel', onWheel, { passive: false });
    return () => vp.removeEventListener('wheel', onWheel);
  }, [isOpen, step, applyZoom]);

  useEffect(() => {
    if (!isOpen || step !== 1) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.isComposing) return;

      if (e.key === 'Delete' || e.key === 'Backspace') {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag !== 'INPUT' && tag !== 'TEXTAREA' && selectedStickerUid) {
          e.preventDefault();
          e.stopPropagation();
          setPlacedStickers((prev) => prev.filter((item) => item.uid !== selectedStickerUid));
          setSelectedStickerUid(null);
          return;
        }
      }

      if (mode !== 'draw') return;

      if (isUndoShortcut(e)) {
        e.preventDefault();
        e.stopPropagation();
        handleUndo();
        return;
      }

      if ((e.ctrlKey || e.metaKey) && !e.altKey && (e.key === '=' || e.key === '+')) {
        e.preventDefault();
        applyZoom(zoomRef.current + CANVAS_ZOOM_STEP);
        return;
      }

      if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key === '-') {
        e.preventDefault();
        applyZoom(zoomRef.current - CANVAS_ZOOM_STEP);
        return;
      }

      if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key === '0') {
        e.preventDefault();
        applyZoom(1);
        return;
      }

      if (e.code === 'Space' && zoomRef.current > 1) {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'BUTTON' && tag !== 'LABEL') {
          e.preventDefault();
          setIsSpacePressed(true);
        }
      }
    };

    const clearSpacePan = () => {
      setIsSpacePressed(false);
      setIsPanDragging(false);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') clearSpacePan();
    };

    window.addEventListener('keydown', onKeyDown, { capture: true });
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearSpacePan);
    return () => {
      window.removeEventListener('keydown', onKeyDown, { capture: true });
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearSpacePan);
    };
  }, [isOpen, step, mode, selectedStickerUid, handleUndo, applyZoom]);

  const handleModeChange = (nextMode: 'write' | 'sticker' | 'draw') => {
    setMode(nextMode);
    setIsPanTool(false);
    setIsSpacePressed(false);
    setStudioError(null);
    if (nextMode === 'draw') {
      setSelectedPhotoIndex(null);
      setSelectedStickerUid(null);
      textareaRef.current?.blur();
      requestAnimationFrame(() => canvasRef.current?.focus({ preventScroll: true }));
      return;
    }
    if (nextMode === 'sticker') {
      setSelectedPhotoIndex(null);
      return;
    }
    setSelectedStickerUid(null);
  };

  const computeStickerSnapPosition = useCallback(
    (zone: StickerSnapZone, indexSeed: number): { x: number; y: number } => {
      const clamp01 = (v: number) => Math.min(0.94, Math.max(0.06, v));
      if (zone === 'top') {
        const xs = [0.5, 0.14, 0.86, 0.32, 0.68];
        return { x: xs[indexSeed % xs.length], y: 0.09 };
      }
      if (zone === 'bottom') {
        const xs = [0.5, 0.16, 0.84, 0.34, 0.66];
        return { x: xs[indexSeed % xs.length], y: 0.9 };
      }
      if (zone === 'corner') {
        if (resolvedPhotoSlots.length > 0) {
          const slot = resolvedPhotoSlots[indexSeed % resolvedPhotoSlots.length];
          const useRight = indexSeed % 2 === 1;
          const rawX = slot.cx + (useRight ? slot.w * 0.44 : -slot.w * 0.44);
          const rawY = slot.cy - slot.h * 0.44;
          return { x: clamp01(rawX), y: clamp01(rawY) };
        }
        const cardCorners = [
          { x: 0.09, y: 0.12 },
          { x: 0.91, y: 0.12 },
          { x: 0.09, y: 0.88 },
          { x: 0.91, y: 0.88 },
        ];
        return cardCorners[indexSeed % cardCorners.length];
      }
      // zone === 'flank' (activePhotoLayout.textRegion values are normalized 0..1)
      if (photos.length > 0) {
        const tr = activePhotoLayout.textRegion;
        const candidates = [
          { x: clamp01(tr.x + tr.w - 0.035), y: clamp01(tr.y + tr.h - 0.04) },
          { x: clamp01(tr.x + 0.035), y: clamp01(tr.y + tr.h - 0.04) },
          { x: clamp01(tr.x + tr.w - 0.035), y: clamp01(tr.y + 0.04) },
        ];
        return candidates[indexSeed % candidates.length];
      }
      const textEdges = [
        { x: 0.87, y: 0.84 },
        { x: 0.13, y: 0.84 },
        { x: 0.87, y: 0.17 },
        { x: 0.13, y: 0.17 },
      ];
      return textEdges[indexSeed % textEdges.length];
    },
    [photos.length, resolvedPhotoSlots, activePhotoLayout.textRegion],
  );

  const handleAddSticker = useCallback(
    (item: CardStickerItem) => {
      if (placedStickers.length >= 16) {
        setStudioError('Mỗi thiệp gắn tối đa 16 sticker để bố cục luôn gọn đẹp nhé!');
        return;
      }
      const uid = `stk-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const pos = computeStickerSnapPosition(item.preferredAnchor, placedStickers.length);
      const nextSticker: PlacedCardSticker = {
        uid,
        stickerId: item.id,
        x: pos.x,
        y: pos.y,
        scale: item.defaultScale,
        rotationDeg: item.id === 'postmark' ? -8 : item.id === 'wax-seal' ? 6 : 0,
      };
      setPlacedStickers((prev) => [...prev, nextSticker]);
      setSelectedStickerUid(uid);
      setStudioError(null);
      try {
        sound.playBellChime();
      } catch { }
    },
    [placedStickers.length, computeStickerSnapPosition],
  );

  const handleUpdateSticker = useCallback((uid: string, patch: Partial<PlacedCardSticker>) => {
    setPlacedStickers((prev) => prev.map((item) => (item.uid === uid ? { ...item, ...patch } : item)));
  }, []);

  const handleDeleteSticker = useCallback((uid: string) => {
    setPlacedStickers((prev) => prev.filter((item) => item.uid !== uid));
    setSelectedStickerUid((prev) => (prev === uid ? null : prev));
  }, []);

  const handleBringSelectedStickerToFront = useCallback(() => {
    if (!selectedStickerUid) return;
    setPlacedStickers((prev) => {
      const target = prev.find((s) => s.uid === selectedStickerUid);
      if (!target) return prev;
      return [...prev.filter((s) => s.uid !== selectedStickerUid), target];
    });
  }, [selectedStickerUid]);

  const handleSnapSelectedSticker = useCallback(
    (zone: StickerSnapZone) => {
      if (!selectedStickerUid) return;
      const idx = Math.max(0, placedStickers.findIndex((s) => s.uid === selectedStickerUid));
      const pos = computeStickerSnapPosition(zone, idx);
      handleUpdateSticker(selectedStickerUid, { x: pos.x, y: pos.y });
    },
    [selectedStickerUid, placedStickers, computeStickerSnapPosition, handleUpdateSticker],
  );

  const handleUpdateFrameTransform = useCallback(
    (index: number, nextTransform: CardPhotoFrameTransform) => {
      setFrameTransforms((prev) => {
        const copy = [...prev];
        copy[index] = nextTransform;
        return copy;
      });
    },
    [],
  );

  const handleScaleSelectedFrame = (delta: number) => {
    if (selectedPhotoIndex === null) return;
    const current = frameTransforms[selectedPhotoIndex] || DEFAULT_FRAME_TRANSFORM;
    handleUpdateFrameTransform(selectedPhotoIndex, {
      ...current,
      scale: clampFrameScale(current.scale + delta),
    });
  };

  const handleResetSelectedFrame = () => {
    if (selectedPhotoIndex === null) return;
    handleUpdateFrameTransform(selectedPhotoIndex, DEFAULT_FRAME_TRANSFORM);
  };

  const handleSelectLayout = (nextLayoutId: CardPhotoLayoutId) => {
    setPhotoLayoutId(nextLayoutId);
    setFrameTransforms([]);
    setSelectedPhotoIndex(null);
  };

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>, canvas: HTMLCanvasElement) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (canvas.width / rect.width),
      y: (e.clientY - rect.top) * (canvas.height / rect.height),
    };
  };

  const isPanActive = mode === 'draw' && zoom > 1 && (isPanTool || isSpacePressed);

  const handleViewportPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const vp = viewportRef.current;
    if (!vp) return;
    if (e.button !== 1 && !isPanActive) {
      if (mode === 'write' && e.target === e.currentTarget) {
        setSelectedPhotoIndex(null);
      }
      return;
    }

    e.preventDefault();
    e.stopPropagation();
    panSessionRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      scrollLeft: vp.scrollLeft,
      scrollTop: vp.scrollTop,
    };
    setIsPanDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch { }
  };

  const handleViewportPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const session = panSessionRef.current;
    const vp = viewportRef.current;
    if (!session || session.pointerId !== e.pointerId || !vp) return;
    vp.scrollLeft = session.scrollLeft - (e.clientX - session.startX);
    vp.scrollTop = session.scrollTop - (e.clientY - session.startY);
  };

  const handleViewportPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const session = panSessionRef.current;
    if (!session || session.pointerId !== e.pointerId) return;
    panSessionRef.current = null;
    setIsPanDragging(false);
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch { }
  };

  const startDrawing = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (mode !== 'draw' || isPanActive || e.button === 1 || activePointerIdRef.current !== null) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const ctx = getDrawingContext();
    if (!ctx) return;

    setStudioError(null);
    pushHistory();
    const { x, y } = getCanvasPoint(e, ctx.canvas);

    if (tool === 'fill') {
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = brushColor;
      ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
      return;
    }

    activePointerIdRef.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch { }

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over';
    ctx.strokeStyle = brushColor;
    ctx.lineWidth = tool === 'eraser' ? brushSize * 3.5 : brushSize * 1.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineTo(x + 0.01, y + 0.01);
    ctx.stroke();
    setIsDrawing(true);
  };

  const draw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing || mode !== 'draw' || activePointerIdRef.current !== e.pointerId) return;
    const ctx = getDrawingContext();
    if (!ctx) return;
    const { x, y } = getCanvasPoint(e, ctx.canvas);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = (e?: React.PointerEvent<HTMLCanvasElement>) => {
    if (e && activePointerIdRef.current !== null && e.pointerId !== activePointerIdRef.current) {
      return;
    }
    if (e && activePointerIdRef.current !== null) {
      try {
        if (e.currentTarget.hasPointerCapture(activePointerIdRef.current)) {
          e.currentTarget.releasePointerCapture(activePointerIdRef.current);
        }
      } catch { }
    }
    activePointerIdRef.current = null;
    setIsDrawing(false);
  };

  const handleClearAll = () => {
    pushHistory();
    const ctx = getDrawingContext();
    if (!ctx) return;
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  };

  const handlePhotoFilesChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setLoadingPhotos(true);
    setPhotoError(null);
    setStudioError(null);
    try {
      const { added, errors } = await validateAndLoadCardPhotos(files, photos.length);
      if (added.length > 0) {
        setPhotos((prev) => [...prev, ...added].slice(0, MAX_CARD_PHOTOS));
        setFrameTransforms([]);
        setSelectedPhotoIndex(null);
        try {
          sound.playBellChime();
        } catch { }
      }
      if (errors.length > 0) {
        setPhotoError(errors.join(' '));
      }
    } finally {
      setLoadingPhotos(false);
      e.target.value = '';
    }
  };

  const handleRemovePhoto = (index: number) => {
    setPhotoError(null);
    setPhotos((prev) => {
      const target = prev[index];
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((_, i) => i !== index);
    });
    setFrameTransforms((prev) => prev.filter((_, i) => i !== index));
    setSelectedPhotoIndex((prev) => {
      if (prev === null) return null;
      if (prev === index) return null;
      return prev > index ? prev - 1 : prev;
    });
  };

  const handleMovePhoto = (index: number, direction: -1 | 1) => {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= photos.length) return;

    setPhotos((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(nextIndex, 0, moved);
      return copy;
    });
    setFrameTransforms((prev) => {
      const copy = [...prev];
      const movedTransform = copy[index] || DEFAULT_FRAME_TRANSFORM;
      const targetTransform = copy[nextIndex] || DEFAULT_FRAME_TRANSFORM;
      copy[index] = targetTransform;
      copy[nextIndex] = movedTransform;
      return copy;
    });
    if (selectedPhotoIndex === index) {
      setSelectedPhotoIndex(nextIndex);
    } else if (selectedPhotoIndex === nextIndex) {
      setSelectedPhotoIndex(index);
    }
  };

  const handleSelectDecoration = (decor: TreeDecorationItem) => {
    setSelectedDecorId(decor.id);
    setSelectedColorId(decor.defaultColorId);
    try {
      sound.playBellChime();
    } catch { }
  };

  const handleSelectBrushColor = (color: string) => {
    setBrushColor(color);
    if (tool === 'eraser') setTool('brush');
  };

  const generateCardImage = (): string => {
    const canvas = canvasRef.current;
    if (!canvas) return '';

    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = CARD_CANVAS_WIDTH;
    exportCanvas.height = CARD_CANVAS_HEIGHT;
    const ctx = exportCanvas.getContext('2d');
    if (!ctx) return '';

    drawCardPaperBase(ctx, CARD_CANVAS_WIDTH, CARD_CANVAS_HEIGHT, paperId, overlayId);

    if (photos.length > 0) {
      renderPhotoCollageToCanvas(
        ctx,
        CARD_CANVAS_WIDTH,
        CARD_CANVAS_HEIGHT,
        photos,
        photoLayoutId,
        { transforms: frameTransforms, paperId },
      );
    }

    renderWishTextOnExportCanvas(ctx, CARD_CANVAS_WIDTH, CARD_CANVAS_HEIGHT, {
      recipient: '',
      message,
      hasPhotos: photos.length > 0,
      layoutId: photoLayoutId,
      paperId,
    });

    if (placedStickers.length > 0) {
      renderStickersToCanvas(ctx, CARD_CANVAS_WIDTH, CARD_CANVAS_HEIGHT, placedStickers);
    }

    ctx.drawImage(canvas, 0, 0, CARD_CANVAS_WIDTH, CARD_CANVAS_HEIGHT);

    if (photos.length > 0) {
      const webpUrl = exportCanvas.toDataURL('image/webp', 0.92);
      return webpUrl.startsWith('data:image/webp')
        ? webpUrl
        : exportCanvas.toDataURL('image/jpeg', 0.92);
    }

    return exportCanvas.toDataURL('image/png');
  };

  const handleProceedToStep2 = () => {
    if (!message.trim() && historyLength === 0 && photos.length === 0 && placedStickers.length === 0) {
      setStudioError('Hãy viết lời chúc, gắn ảnh, dán sticker hoặc vẽ lên thiệp trước khi tiếp tục nhé!');
      return;
    }
    setStudioError(null);
    sound.playBellChime();
    setStep(2);
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (submitting) return;

    try {
      setSubmitting(true);
      setStudioError(null);
      const cardImageData = generateCardImage();

      await api.createWish(treeId, {
        author: author.trim() || (isAnonymous ? 'Người giấu mặt' : 'Khách dạo chơi'),
        isAnonymous,
        message: message.trim() || 'Một tấm thiệp Giáng Sinh ấm áp 🎄',
        cardImageData,
        theme: selectedColorId,
        icon: selectedDecorId,
        positionX: clickCoordinates?.x,
        positionY: clickCoordinates?.y,
        positionZ: clickCoordinates?.z,
      });

      sound.playSuccessChime();
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#dc2626', '#16a34a', '#fbbf24', '#ffffff'],
      });

      setMessage('');
      setAuthor('');
      setIsAnonymous(false);
      setPhotoError(null);
      setPhotos((prev) => {
        prev.forEach((p) => URL.revokeObjectURL(p.previewUrl));
        return [];
      });
      setFrameTransforms([]);
      setSelectedPhotoIndex(null);
      setPhotoLayoutId('polaroid-scatter');
      setPaperId('cream-postcard');
      setOverlayId('none');
      setPlacedStickers([]);
      setSelectedStickerUid(null);
      initCanvas();
      needsFreshCanvasRef.current = true;

      onWishCreated();
      handleClose();
      toast.success('🎉 Treo thiệp lên cây thành công!', {
        description: `Tấm thiệp cùng ${selectedDecor.name} đã được gắn lung linh trên cây thông.`,
      });
    } catch (err: any) {
      setStudioError('Có lỗi xảy ra: ' + (err.message || 'Không thể gửi thiệp'));
    } finally {
      setSubmitting(false);
    }
  };

  const zoomedCardWidth = Math.round(baseCardSize.width * zoom);
  const zoomedCardHeight = Math.round(baseCardSize.height * zoom);
  const zoomPercent = Math.round(zoom * 100);
  const activeFrameTransform =
    selectedPhotoIndex !== null ? frameTransforms[selectedPhotoIndex] || DEFAULT_FRAME_TRANSFORM : DEFAULT_FRAME_TRANSFORM;
  const hasCustomTransforms = frameTransforms.some((t) => t && (t.dx !== 0 || t.dy !== 0 || t.scale !== 1));
  const selectedSticker = placedStickers.find((s) => s.uid === selectedStickerUid) || null;

  const textareaPresentation = getTextareaPresentation(
    photos.length,
    mode,
    activePhotoLayout.textRegion,
    Boolean(message.trim()),
    activePaperTheme,
  );
  const canvasHintText =
    mode === 'sticker'
      ? 'Viết lời chúc trực tiếp • Chọn hiệu ứng nền & kéo thả sticker trên thiệp'
      : mode === 'write'
        ? photos.length > 0
          ? 'Viết lời chúc • Kéo ảnh để dịch chuyển & kéo góc vàng để phóng to khung'
          : 'Chọn nền, tải ảnh & nhấp trực tiếp vùng chữ trên thiệp để viết lời chúc'
        : zoom > 1
          ? 'Ctrl+Z hoàn tác • Giữ Space hoặc bật Kéo để di chuyển'
          : 'Ctrl+Z hoàn tác nét gần nhất • Ctrl+Cuộn để phóng to';

  const canvasCursorClass =
    mode === 'draw'
      ? isPanActive
        ? 'pointer-events-none'
        : 'cursor-crosshair pointer-events-auto'
      : 'pointer-events-none';

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby="card-studio-heading"
      onCancel={(e) => {
        e.preventDefault();
        handleClose();
      }}
      onClose={() => {
        const dialog = dialogRef.current;
        if (dialog) dialog.returnValue = '';
        if (closingInternallyRef.current) {
          closingInternallyRef.current = false;
          return;
        }
        if (isOpen) onClose();
      }}
      style={{
        width: 'calc(100% - 1rem)',
        maxWidth: step === 1 ? 'min(980px, calc(100dvw - 1rem))' : 'min(500px, calc(100dvw - 1rem))',
      }}
      className="hearth-dialog open:flex flex-col p-0 m-auto bg-[#0E2240] border border-[#EED6BB]/30 rounded-xl shadow-2xl overflow-hidden text-[#EED6BB] select-none transition-[max-width] duration-200"
    >
      {isOpen && (
        <>
          <ButtonSnowCap variant="icicle" ornament="none" className="!top-0 !inset-x-0 opacity-90" />

          <div aria-hidden="true" className="absolute inset-0 overflow-hidden rounded-xl pointer-events-none">
            <div className="absolute -top-12 -right-12 w-44 h-44 bg-[#B11E31]/20 rounded-full blur-3xl" />
            <div className="absolute -bottom-12 -left-12 w-44 h-44 bg-[#166138]/30 rounded-full blur-3xl" />
          </div>

          <div
            style={{ overscrollBehavior: 'contain' }}
            className={`relative z-10 flex flex-col max-h-[calc(100dvh-1rem)] sm:max-h-[calc(100dvh-2rem)] px-3 pt-4 pb-2 sm:px-4 sm:pt-5 sm:pb-2.5 overflow-hidden overscroll-contain ${
              step === 1 ? 'md:h-[min(78dvh,640px)]' : ''
            }`}
          >
            <button
              type="button"
              onClick={handleClose}
              aria-label="Đóng khung viết thiệp Giáng Sinh"
              className="absolute top-3 right-2.5 sm:top-3.5 sm:right-3 min-w-[36px] min-h-[36px] sm:min-w-[32px] sm:min-h-[32px] flex items-center justify-center rounded-lg text-[#EED6BB]/75 hover:text-[#EED6BB] hover:bg-white/10 transition cursor-pointer z-20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
              title="Đóng (Esc)"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>

            <div className="pr-10 flex flex-wrap items-center justify-between gap-x-2.5 gap-y-0.5 shrink-0">
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 min-w-0 flex-1">
                <h2 id="card-studio-heading" className="text-sm sm:text-lg font-jewelry tracking-wide text-[#EED6BB]">
                  VIẾT THIỆP GIÁNG SINH
                </h2>
                <span className="text-[11px] text-[#EED6BB]/75 truncate max-w-[160px] sm:max-w-[220px]">
                  Cây: <strong className="text-[#FDE68A]">{treeTitle}</strong>
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-[#6EE7B7]">
                  <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span>{clickCoordinates ? 'Đã chọn điểm treo' : 'Tự chọn cành'}</span>
                </span>
              </div>
              <span className="text-[11px] font-baloo font-bold px-2 py-0.5 rounded-md bg-[#071124] border border-[#EED6BB]/25 text-[#FDE68A] shrink-0">
                Bước {step}/2
              </span>
            </div>

            <div className="flex gap-2 w-full my-1.5 shrink-0" aria-hidden="true">
              <div className="h-1 rounded-full flex-1 bg-[#F8AD1E]" />
              <div
                className={`h-1 rounded-full flex-1 transition-colors duration-300 ${
                  step === 2 ? 'bg-[#F8AD1E]' : 'bg-[#071124] border border-[#EED6BB]/15'
                }`}
              />
            </div>

            <div aria-live="polite" className="empty:hidden shrink-0 mb-1.5">
              {studioError && (
                <div className="flex items-center justify-between gap-2 px-3 py-1 rounded-lg bg-[#781220]/85 border border-[#F87171]/45 text-xs text-[#FECACA]">
                  <span>{studioError}</span>
                  <button
                    type="button"
                    onClick={() => setStudioError(null)}
                    aria-label="Đóng thông báo lỗi"
                    className="text-[#FECACA]/80 hover:text-white cursor-pointer shrink-0"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>

            {/* Giữ Bước 1 mounted bằng hidden để bảo toàn canvas vẽ tay khi qua lại Bước 1 ↔ Bước 2 */}
            <div
              hidden={step !== 1}
              className={
                step === 1
                  ? 'flex-1 flex flex-col md:grid md:grid-cols-[276px_minmax(0,1fr)] md:grid-rows-[minmax(0,1fr)] gap-2 md:gap-3 min-h-0 max-md:overflow-y-auto md:overflow-hidden custom-scrollbar'
                  : 'hidden'
              }
            >
              {/* CỘT TRÁI: Panel chỉnh sửa nhỏ gọn */}
              <div className="flex flex-col gap-1.5 md:gap-2 max-md:shrink-0 md:min-h-0 md:overflow-y-auto md:pr-1 custom-scrollbar">
                <div
                  role="toolbar"
                  aria-label="Chế độ thiết kế thiệp"
                  aria-controls={canvasStageId}
                  className="bg-[#071124]/85 border border-[#EED6BB]/20 p-1 rounded-lg grid grid-cols-3 gap-1 shrink-0"
                >
                  <button
                    type="button"
                    onClick={() => handleModeChange('write')}
                    aria-pressed={mode === 'write'}
                    className={`min-h-[36px] md:min-h-[32px] py-1 px-1 rounded-md text-[10.5px] font-baloo font-bold transition flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E] ${
                      mode === 'write'
                        ? 'bg-[#166138] text-[#EED6BB] shadow-sm border border-[#EED6BB]/25'
                        : 'text-[#EED6BB]/75 hover:text-[#EED6BB]'
                    }`}
                  >
                    <ImagePlus className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span>Nền + ảnh</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleModeChange('sticker')}
                    aria-pressed={mode === 'sticker'}
                    className={`min-h-[36px] md:min-h-[32px] py-1 px-1 rounded-md text-[10.5px] font-baloo font-bold transition flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E] ${
                      mode === 'sticker'
                        ? 'bg-[#166138] text-[#EED6BB] shadow-sm border border-[#EED6BB]/25'
                        : 'text-[#EED6BB]/75 hover:text-[#EED6BB]'
                    }`}
                  >
                    <Sticker className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span>Sticker{placedStickers.length > 0 ? ` (${placedStickers.length})` : ''}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleModeChange('draw')}
                    aria-pressed={mode === 'draw'}
                    className={`min-h-[36px] md:min-h-[32px] py-1 px-1 rounded-md text-[10.5px] font-baloo font-bold transition flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E] ${
                      mode === 'draw'
                        ? 'bg-[#166138] text-[#EED6BB] shadow-sm border border-[#EED6BB]/25'
                        : 'text-[#EED6BB]/75 hover:text-[#EED6BB]'
                    }`}
                  >
                    <Pen className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span>Vẽ tay</span>
                  </button>
                </div>

                {mode === 'write' ? (
                  <>
                    <CardPaperPickerPanel
                      paperId={paperId}
                      onSelectPaper={setPaperId}
                    />

                    <PhotoAttachmentPanel
                      photoInputId={photoInputId}
                      photos={photos}
                      loadingPhotos={loadingPhotos}
                      photoError={photoError}
                      photoLayoutId={photoLayoutId}
                      selectedPhotoIndex={selectedPhotoIndex}
                      onSelectPhoto={setSelectedPhotoIndex}
                      onFilesChange={handlePhotoFilesChange}
                      onClearPhotoError={() => setPhotoError(null)}
                      onRemovePhoto={handleRemovePhoto}
                      onMovePhoto={handleMovePhoto}
                      onSelectLayout={handleSelectLayout}
                    />

                    <FrameAdjustPanel
                      photosCount={photos.length}
                      selectedPhotoIndex={selectedPhotoIndex}
                      activeTransform={activeFrameTransform}
                      hasCustomTransforms={hasCustomTransforms}
                      onScaleSelected={handleScaleSelectedFrame}
                      onResetSelected={handleResetSelectedFrame}
                      onResetAll={() => {
                        setFrameTransforms([]);
                        setSelectedPhotoIndex(null);
                      }}
                      onSelectFirstFrame={() => setSelectedPhotoIndex(0)}
                      onSwitchToDraw={() => handleModeChange('draw')}
                    />
                  </>
                ) : mode === 'sticker' ? (
                  <>
                    <CardOverlayEffectPanel
                      overlayId={overlayId}
                      onSelectOverlay={setOverlayId}
                    />

                    <StickerPickerPanel
                      placedCount={placedStickers.length}
                      selectedSticker={selectedSticker}
                      onAddSticker={handleAddSticker}
                      onUpdateSelected={(patch) => {
                        if (selectedStickerUid) handleUpdateSticker(selectedStickerUid, patch);
                      }}
                      onDeleteSelected={() => {
                        if (selectedStickerUid) handleDeleteSticker(selectedStickerUid);
                      }}
                      onBringToFront={handleBringSelectedStickerToFront}
                      onSnapSelected={handleSnapSelectedSticker}
                      onClearAllStickers={() => {
                        setPlacedStickers([]);
                        setSelectedStickerUid(null);
                      }}
                    />
                  </>
                ) : (
                  <DrawingToolsPanel
                    canvasStageId={canvasStageId}
                    colorInputId={colorInputId}
                    tool={tool}
                    brushColor={brushColor}
                    brushSize={brushSize}
                    canUndo={historyLength > 0}
                    onSelectTool={setTool}
                    onUndo={handleUndo}
                    onClearAll={handleClearAll}
                    onSelectColor={handleSelectBrushColor}
                    onChangeBrushSize={setBrushSize}
                  />
                )}
              </div>

              {/* CỘT PHẢI: Thanh điều khiển thu phóng + Canvas thiệp 16:10 */}
              <div className="flex flex-col min-w-0 max-md:shrink-0 md:min-h-0 gap-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2 px-2 sm:px-2.5 py-1 bg-[#071124]/85 border border-[#EED6BB]/20 rounded-xl shrink-0">
                  <span className="text-[10.5px] sm:text-[11px] text-[#EED6BB]/75 truncate min-w-0 flex-1">{canvasHintText}</span>

                  <div
                    role="toolbar"
                    aria-label="Điều khiển phóng to thu nhỏ thiệp"
                    aria-controls={canvasStageId}
                    className="flex items-center gap-1 shrink-0 ml-auto"
                  >
                    {mode === 'draw' && zoom > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={() => setIsPanTool((prev) => !prev)}
                          aria-pressed={isPanTool}
                          aria-label="Kéo di chuyển vùng canvas đang phóng to"
                          title="Kéo di chuyển canvas (Space)"
                          className={`min-h-[34px] sm:min-h-[28px] px-2 py-0.5 rounded-md text-[11px] font-baloo font-bold flex items-center gap-1 border transition cursor-pointer ${
                            isPanTool
                              ? 'bg-[#F8AD1E] text-[#091810] border-[#F8AD1E]'
                              : 'bg-[#0E2240] text-[#EED6BB]/85 border-[#EED6BB]/20 hover:text-[#EED6BB]'
                          }`}
                        >
                          <Hand className="w-3 h-3" aria-hidden="true" />
                          <span>Kéo</span>
                        </button>
                        <span
                          role="separator"
                          aria-orientation="vertical"
                          className="w-px h-4 bg-[#EED6BB]/20 mx-0.5"
                        />
                      </>
                    )}

                    <button
                      type="button"
                      onClick={() => applyZoom(zoomRef.current - CANVAS_ZOOM_STEP)}
                      disabled={zoom <= MIN_CANVAS_ZOOM}
                      aria-label="Thu nhỏ canvas"
                      title="Thu nhỏ"
                      className="min-w-[34px] min-h-[34px] sm:min-w-[28px] sm:min-h-[28px] flex items-center justify-center rounded-md bg-[#0E2240] hover:bg-[#166138]/60 text-[#EED6BB] border border-[#EED6BB]/20 disabled:opacity-40 transition cursor-pointer"
                    >
                      <ZoomOut className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => applyZoom(1)}
                      aria-label="Đặt lại mức thu phóng 100%"
                      title="Đặt lại 100%"
                      className="min-w-[44px] min-h-[34px] sm:min-h-[28px] px-1.5 rounded-md bg-[#0E2240] hover:bg-[#166138]/60 text-[#FDE68A] border border-[#EED6BB]/20 text-[11px] font-baloo font-bold tabular-nums transition cursor-pointer"
                    >
                      {zoomPercent}%
                    </button>

                    <button
                      type="button"
                      onClick={() => applyZoom(zoomRef.current + CANVAS_ZOOM_STEP)}
                      disabled={zoom >= MAX_CANVAS_ZOOM}
                      aria-label="Phóng to canvas"
                      title="Phóng to"
                      className="min-w-[34px] min-h-[34px] sm:min-w-[28px] sm:min-h-[28px] flex items-center justify-center rounded-md bg-[#0E2240] hover:bg-[#166138]/60 text-[#EED6BB] border border-[#EED6BB]/20 disabled:opacity-40 transition cursor-pointer"
                    >
                      <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div
                  ref={viewportRef}
                  id={canvasStageId}
                  onPointerDown={handleViewportPointerDown}
                  onPointerMove={handleViewportPointerMove}
                  onPointerUp={handleViewportPointerUp}
                  onPointerCancel={handleViewportPointerUp}
                  style={{ overscrollBehavior: 'contain' }}
                  className={`flex-1 min-h-[168px] md:min-h-[200px] rounded-xl bg-[#040A16]/75 border border-[#EED6BB]/20 p-1.5 sm:p-2 flex overflow-auto overscroll-contain custom-scrollbar ${
                    isPanActive ? (isPanDragging ? 'cursor-grabbing' : 'cursor-grab') : ''
                  }`}
                >
                  <div
                    ref={cardFrameRef}
                    onClick={(e) => {
                      if (e.target === e.currentTarget) {
                        setSelectedPhotoIndex(null);
                        setSelectedStickerUid(null);
                      }
                    }}
                    style={{
                      width: `${zoomedCardWidth}px`,
                      height: `${zoomedCardHeight}px`,
                      containerType: 'inline-size',
                    }}
                    className="relative m-auto shrink-0 rounded-xl overflow-hidden shadow-xl"
                  >
                    <canvas
                      ref={photoCanvasRef}
                      width={CARD_CANVAS_WIDTH}
                      height={CARD_CANVAS_HEIGHT}
                      aria-hidden="true"
                      className="absolute inset-0 w-full h-full block pointer-events-none z-0"
                    />

                    {mode === 'write' && photos.length > 0 && (
                      <PhotoFramesOverlay
                        slots={resolvedPhotoSlots}
                        selectedPhotoIndex={selectedPhotoIndex}
                        cardFrameRef={cardFrameRef}
                        frameTransforms={frameTransforms}
                        onSelectPhoto={setSelectedPhotoIndex}
                        onUpdateTransform={handleUpdateFrameTransform}
                      />
                    )}

                    <textarea
                      ref={textareaRef}
                      value={message}
                      onFocus={() => {
                        setSelectedPhotoIndex(null);
                        setSelectedStickerUid(null);
                      }}
                      onChange={(e) => {
                        setMessage(e.target.value);
                        if (studioError) setStudioError(null);
                      }}
                      readOnly={mode === 'draw'}
                      tabIndex={mode !== 'draw' ? 0 : -1}
                      aria-label="Nội dung lời chúc Giáng Sinh"
                      placeholder={
                        photos.length > 0
                          ? 'Viết lời chúc Giáng Sinh tại đây (không che ảnh)...'
                          : 'Viết lời chúc Giáng Sinh ấm áp của bạn...'
                      }
                      style={textareaPresentation.style}
                      className={textareaPresentation.className}
                    />

                    <canvas
                      ref={stickerCanvasRef}
                      width={CARD_CANVAS_WIDTH}
                      height={CARD_CANVAS_HEIGHT}
                      aria-hidden="true"
                      className="absolute inset-0 w-full h-full block pointer-events-none z-[18]"
                    />

                    <canvas
                      ref={canvasRef}
                      width={CARD_CANVAS_WIDTH}
                      height={CARD_CANVAS_HEIGHT}
                      tabIndex={mode === 'draw' ? -1 : undefined}
                      onPointerDown={startDrawing}
                      onPointerMove={draw}
                      onPointerUp={stopDrawing}
                      onPointerCancel={stopDrawing}
                      aria-label="Vùng vẽ tay lên thiệp và ảnh"
                      className={`absolute inset-0 w-full h-full block touch-none z-20 focus:outline-none ${canvasCursorClass}`}
                    />

                    {mode !== 'draw' && placedStickers.length > 0 && (
                      <StickersOverlay
                        stickers={placedStickers}
                        selectedUid={selectedStickerUid}
                        cardFrameRef={cardFrameRef}
                        onSelectSticker={setSelectedStickerUid}
                        onUpdateSticker={handleUpdateSticker}
                        onDeleteSticker={handleDeleteSticker}
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>

            {step === 2 && (
              <DecorationPickerStep
                selectedDecor={selectedDecor}
                selectedColor={selectedColor}
                selectedDecorId={selectedDecorId}
                selectedColorId={selectedColorId}
                isAnonymous={isAnonymous}
                author={author}
                onSelectDecoration={handleSelectDecoration}
                onSelectColor={setSelectedColorId}
                onToggleAnonymous={setIsAnonymous}
                onChangeAuthor={setAuthor}
              />
            )}

            {/* Footer thu gọn giúp dành tối đa diện tích cho thiệp */}
            <div className="flex items-center justify-between pt-1.5 mt-1.5 border-t border-[#EED6BB]/15 shrink-0 gap-2">
              {step === 1 ? (
                <>
                  <button
                    type="button"
                    onClick={onClose}
                    className="min-h-[36px] sm:min-h-[30px] px-3.5 py-1 rounded-lg text-[11.5px] font-baloo font-bold text-[#EED6BB]/80 hover:text-[#EED6BB] hover:bg-white/10 cursor-pointer transition"
                  >
                    Hủy
                  </button>
                  <button
                    type="button"
                    onClick={handleProceedToStep2}
                    className="relative min-h-[36px] sm:min-h-[30px] bg-[#166138] hover:bg-[#1c7544] text-[#EED6BB] border border-[#EED6BB]/30 text-[11.5px] font-baloo font-extrabold px-5 py-1 rounded-lg shadow-md flex items-center gap-1.5 active:scale-95 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
                  >
                    <span>Tiếp tục</span>
                    <span aria-hidden="true">→</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="min-h-[36px] sm:min-h-[30px] px-3 py-1 rounded-lg text-[11.5px] font-baloo font-bold text-[#EED6BB]/80 hover:text-[#EED6BB] hover:bg-white/10 cursor-pointer flex items-center gap-1 transition"
                  >
                    <span aria-hidden="true">←</span>
                    <span>Quay lại</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSubmit()}
                    disabled={submitting}
                    className="relative min-h-[36px] sm:min-h-[32px] bg-gradient-to-b from-[#B11E31] to-[#941828] hover:brightness-110 text-[#EED6BB] border border-[#EED6BB]/35 text-[11.5px] font-baloo font-extrabold px-5 py-1 rounded-lg shadow-lg flex items-center gap-1.5 active:scale-95 transition disabled:opacity-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
                  >
                    <ButtonSnowCap variant="puffy" ornament="none" className="!-top-[5px] !inset-x-1.5" />
                    <span>{submitting ? 'Đang treo...' : 'Treo lên cây'}</span>
                    <span aria-hidden="true">✦</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </>
      )}
    </dialog>
  );
}
