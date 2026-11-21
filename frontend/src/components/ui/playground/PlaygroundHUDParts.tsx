'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  ChevronUp,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Paintbrush,
  Trash2,
  RotateCw,
  Send,
  X,
  Compass,
  Check,
  Sparkles,
} from 'lucide-react';
import { CharacterType, CHARACTER_LIST } from '@/components/3d/PlaygroundCharacter';
import {
  CharacterAppearance,
  DEFAULT_CHARACTER_APPEARANCE,
  SKIN_TONE_OPTIONS,
  HAIR_STYLE_OPTIONS,
  HAIR_COLOR_OPTIONS,
  HAT_OPTIONS,
  TOP_OPTIONS,
  BOTTOM_OPTIONS,
  HELD_ITEM_OPTIONS,
} from '@/components/3d/character/characterWardrobe';
import {
  PLAYGROUND_DECORATIONS,
  PlaygroundDecorationType,
  getPlaygroundDecorationConfig,
} from '@/lib/playgroundDecorations';
import { ButtonSnowCap } from '@/components/festive/FestiveSnowDecor';
import { ForwardDecorPlacementState } from '@/context/PlaygroundContext';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type {
  HairStyleId,
  TopSlotId,
  BottomSlotId,
} from '@/components/3d/character/characterWardrobe';

export interface DecorationCatalogModalProps {
  isOpen: boolean;
  heldDecorType?: PlaygroundDecorationType | null;
  isDeleteDecorMode?: boolean;
  onClose: () => void;
  onSelectDecor: (type: PlaygroundDecorationType) => void;
  onEnterDeleteMode?: () => void;
  onStow?: () => void;
}

export function DecorationCatalogModal({
  isOpen,
  heldDecorType = null,
  isDeleteDecorMode = false,
  onClose,
  onSelectDecor,
  onEnterDeleteMode,
  onStow,
}: DecorationCatalogModalProps) {
  const backdropMouseDownRef = useRef(false);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="decor-catalog-title"
      data-hud="true"
      onMouseDown={(e) => {
        backdropMouseDownRef.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        if (backdropMouseDownRef.current && e.target === e.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 pointer-events-auto flex items-center justify-center p-4 bg-[#040A16]/85 animate-fadeIn"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg bg-[#0E2240] border border-[#F8AD1E]/60 rounded-xl shadow-[0_18px_40px_rgba(4,10,22,0.92)] text-[#EED6BB]"
      >
        <ButtonSnowCap variant="icicle" ornament="holly" />

        <div className="p-5 sm:p-6 max-h-[85dvh] overflow-y-auto overscroll-contain">
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng kho đồ trang trí"
            className="absolute top-4 right-4 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#EED6BB]/70 hover:text-[#EED6BB] hover:bg-[#040A16]/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>

          <div className="flex items-center gap-2.5 mb-4 pr-8">
            <div className="p-2.5 rounded-lg bg-[#F8AD1E]/15 border border-[#F8AD1E]/35 text-[#F8AD1E]">
              <Paintbrush className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h3 id="decor-catalog-title" className="text-base font-bold text-[#EED6BB]">
                Kho Đồ Trang Trí Sân Chơi
              </h3>
              <p className="text-xs text-[#EED6BB]/75">
                Chọn món đồ để nhân vật cầm trên tay, di chuyển đến nơi muốn đặt và click xuống tuyết
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-4">
            {PLAYGROUND_DECORATIONS.map((item, idx) => {
              const active = heldDecorType === item.id && !isDeleteDecorMode;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectDecor(item.id)}
                  className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-colors min-h-[60px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E] ${
                    active
                      ? 'bg-[#166138] border-[#F8AD1E] text-[#EED6BB] shadow-md'
                      : 'bg-[#040A16]/75 hover:bg-[#040A16] border-[#EED6BB]/15 hover:border-[#F8AD1E]/45 text-[#EED6BB]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="relative w-10 h-10 rounded-lg bg-[#0E2240] border border-[#EED6BB]/15 flex items-center justify-center text-xl shrink-0"
                  >
                    {item.icon}
                    <span className="absolute -top-1.5 -left-1.5 min-w-[18px] h-[18px] px-1 rounded bg-[#0E2240] border border-[#F8AD1E]/50 text-[10px] font-baloo font-bold text-[#F8AD1E] flex items-center justify-center">
                      {idx + 1}
                    </span>
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold truncate flex items-center gap-1.5">
                      <span>{item.name}</span>
                      {active && <Check className="w-3.5 h-3.5 text-[#F8AD1E] shrink-0" aria-hidden="true" />}
                    </p>
                    <p className="text-[11px] text-[#EED6BB]/70 line-clamp-1 mt-0.5">
                      {item.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#EED6BB]/15">
            {onEnterDeleteMode && (
              <button
                type="button"
                onClick={onEnterDeleteMode}
                className={`flex-1 min-h-[40px] px-3 py-2 rounded-lg text-xs font-semibold border flex items-center justify-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E] ${
                  isDeleteDecorMode
                    ? 'bg-[#B11E31] border-[#EED6BB]/25 text-[#EED6BB]'
                    : 'bg-[#040A16]/85 hover:bg-[#B11E31]/25 border-[#B11E31]/55 text-[#EED6BB]'
                }`}
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Gỡ đồ đã đặt</span>
              </button>
            )}

            {(heldDecorType || isDeleteDecorMode) && onStow && (
              <button
                type="button"
                onClick={onStow}
                className="flex-1 min-h-[40px] px-3 py-2 rounded-lg bg-[#040A16]/85 hover:bg-[#040A16] border border-[#EED6BB]/25 text-xs font-semibold text-[#EED6BB] flex items-center justify-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
              >
                <span>Cất đồ (Rảnh tay)</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] px-4 py-2 rounded-lg bg-[#F8AD1E] hover:bg-[#ffc043] text-[#091810] text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EED6BB]"
            >
              Đóng (E)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export interface DecorateToolbarProps {
  heldDecorType?: PlaygroundDecorationType | null;
  isDeleteDecorMode?: boolean;
  onToggleDeleteDecorMode?: () => void;
  selectedDecorRotationY?: number;
  onRotateDecor?: () => void;
  onOpenCatalog?: () => void;
  onStowDecor?: () => void;
  onPlaceAtForward?: () => void;
  forwardPlacementRef?: React.MutableRefObject<ForwardDecorPlacementState | null>;
}

export function DecorateToolbar({
  heldDecorType = null,
  isDeleteDecorMode = false,
  onToggleDeleteDecorMode,
  selectedDecorRotationY = 0,
  onRotateDecor,
  onOpenCatalog,
  onStowDecor,
  onPlaceAtForward,
  forwardPlacementRef,
}: DecorateToolbarProps) {
  const [spotValid, setSpotValid] = useState(true);

  useEffect(() => {
    if (!heldDecorType || !forwardPlacementRef) return;
    const sync = () => {
      if (forwardPlacementRef.current) {
        setSpotValid(forwardPlacementRef.current.valid);
      }
    };
    sync();
    const timer = setInterval(sync, 140);
    return () => clearInterval(timer);
  }, [heldDecorType, forwardPlacementRef]);

  if (!heldDecorType && !isDeleteDecorMode) return null;

  const heldConfig = heldDecorType ? getPlaygroundDecorationConfig(heldDecorType) : null;

  return (
    <div
      data-hud="true"
      className="relative pointer-events-auto mx-auto mb-1 max-w-2xl w-full bg-[#0E2240] rounded-xl border border-[#F8AD1E]/55 px-3 py-2.5 shadow-[inset_0_2px_0_rgba(248,250,252,0.45),0_12px_28px_rgba(4,10,22,0.85)] flex flex-wrap items-center justify-between gap-2 text-[#EED6BB]"
    >
      <ButtonSnowCap variant="puffy" ornament="holly" className="hidden sm:block" />
      {isDeleteDecorMode ? (
        <>
          <span className="text-xs font-baloo font-bold text-[#F8AD1E] flex items-center gap-1.5">
            <Trash2 className="w-3.5 h-3.5 text-[#D92B42] shrink-0" aria-hidden="true" />
            <span>Chạm trực tiếp vào món đồ trên sân tuyết để gỡ bỏ</span>
          </span>
          <div className="flex items-center gap-1.5">
            {onOpenCatalog && (
              <button
                type="button"
                onClick={onOpenCatalog}
                className="min-h-[36px] px-2.5 py-1 rounded-lg bg-[#040A16] hover:bg-[#071124] border border-[#EED6BB]/25 hover:border-[#F8AD1E] text-[11px] font-baloo font-bold text-[#EED6BB] cursor-pointer transition-colors"
              >
                Chọn đồ (E)
              </button>
            )}
            {(onStowDecor || onToggleDeleteDecorMode) && (
              <button
                type="button"
                onClick={onStowDecor || onToggleDeleteDecorMode}
                className="min-h-[36px] px-3 py-1 rounded-lg bg-[#B11E31] hover:bg-[#941828] border border-[#EED6BB]/30 text-[11px] font-baloo font-bold text-[#EED6BB] cursor-pointer transition-colors"
              >
                Xong (ESC)
              </button>
            )}
          </div>
        </>
      ) : (
        <>
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-base shrink-0" aria-hidden="true">{heldConfig?.icon}</span>
            <div className="min-w-0">
              <p className="text-xs font-baloo font-bold text-[#EED6BB] truncate">
                Đang cầm: <span className="text-[#F8AD1E]">{heldConfig?.name}</span>
              </p>
              <p className="text-[11px] flex items-center gap-1.5 text-[#EED6BB]/80">
                <span
                  className={`inline-block w-2 h-2 rounded-full ${
                    spotValid ? 'bg-[#166138] ring-2 ring-[#F8AD1E]' : 'bg-[#D92B42]'
                  }`}
                  aria-hidden="true"
                />
                <span>
                  {spotValid
                    ? 'Click / Enter để đặt • Đặt liên tiếp tới khi nhấn ESC'
                    : 'Hãy bước ra vùng tuyết quanh cây (1.6m – 6.8m)'}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {onPlaceAtForward && (
              <button
                type="button"
                onClick={onPlaceAtForward}
                disabled={!spotValid}
                className="min-h-[36px] px-3 py-1 rounded-lg bg-[#166138] hover:bg-[#0D3B22] disabled:opacity-45 disabled:cursor-not-allowed border border-[#EED6BB]/30 hover:border-[#F8AD1E] text-[11px] font-baloo font-bold text-[#EED6BB] flex items-center gap-1 shadow-[inset_0_1px_0_rgba(248,250,252,0.5)] transition-colors cursor-pointer active:translate-y-[1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#F8AD1E]" aria-hidden="true" />
                <span>Đặt tại đây</span>
              </button>
            )}
            {onRotateDecor && (
              <button
                type="button"
                onClick={onRotateDecor}
                className="min-h-[36px] px-2.5 py-1 rounded-lg bg-[#040A16] hover:bg-[#071124] border border-[#EED6BB]/25 hover:border-[#F8AD1E] text-[11px] font-baloo font-bold text-[#EED6BB] flex items-center gap-1 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
                title="Xoay hướng (+45°) hoặc nhấn phím R"
              >
                <RotateCw className="w-3.5 h-3.5 text-[#F8AD1E]" aria-hidden="true" />
                <span>Xoay ({Math.round(((selectedDecorRotationY || 0) * 180) / Math.PI) % 360}°)</span>
              </button>
            )}
            {onOpenCatalog && (
              <button
                type="button"
                onClick={onOpenCatalog}
                className="min-h-[36px] px-2.5 py-1 rounded-lg bg-[#F8AD1E] hover:bg-[#FBBF24] border border-[#EED6BB]/40 text-[11px] font-baloo font-bold text-[#0D3B22] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EED6BB]"
              >
                Đổi món (E)
              </button>
            )}
            {onStowDecor && (
              <button
                type="button"
                onClick={onStowDecor}
                className="min-h-[36px] px-2.5 py-1 rounded-lg bg-[#B11E31] hover:bg-[#941828] border border-[#EED6BB]/25 text-[11px] font-baloo font-bold text-[#EED6BB] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
              >
                Cất đồ (ESC)
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export interface TouchDPadProps {
  onTouchMove?: (vec: { x: number; y: number }) => void;
  onTouchJump?: () => void;
}

export function TouchDPad({ onTouchMove, onTouchJump }: TouchDPadProps) {
  const stopMove = () => onTouchMove?.({ x: 0, y: 0 });

  return (
    <div
      data-hud="true"
      className="fixed left-3 sm:left-4 bottom-28 sm:bottom-24 pointer-events-auto bg-[#0E2240] p-2 rounded-xl border border-[#F8AD1E]/45 shadow-[inset_0_2px_0_rgba(248,250,252,0.45),0_12px_28px_rgba(4,10,22,0.85)] flex flex-col items-center gap-1 z-30 select-none"
    >
      <ButtonSnowCap variant="corner" />
      <button
        type="button"
        aria-label="Đi lên"
        onPointerDown={() => onTouchMove?.({ x: 0, y: 1 })}
        onPointerUp={stopMove}
        onPointerLeave={stopMove}
        onPointerCancel={stopMove}
        className="w-11 h-11 touch-none rounded-lg bg-[#040A16] hover:bg-[#071124] active:bg-[#166138] border border-[#EED6BB]/25 flex items-center justify-center text-[#EED6BB] shadow-[inset_0_1px_0_rgba(248,250,252,0.3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
      >
        <ArrowUp className="w-5 h-5 text-[#F8AD1E]" aria-hidden="true" />
      </button>
      <div className="flex items-center gap-1">
        <button
          type="button"
          aria-label="Sang trái"
          onPointerDown={() => onTouchMove?.({ x: -1, y: 0 })}
          onPointerUp={stopMove}
          onPointerLeave={stopMove}
          onPointerCancel={stopMove}
          className="w-11 h-11 touch-none rounded-lg bg-[#040A16] hover:bg-[#071124] active:bg-[#166138] border border-[#EED6BB]/25 flex items-center justify-center text-[#EED6BB] shadow-[inset_0_1px_0_rgba(248,250,252,0.3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
        >
          <ArrowLeft className="w-5 h-5 text-[#F8AD1E]" aria-hidden="true" />
        </button>
        <div
          aria-hidden="true"
          className="w-11 h-11 rounded-lg bg-[#040A16] border border-[#EED6BB]/15 flex items-center justify-center text-[#F8AD1E]/75"
        >
          <Compass className="w-4 h-4" />
        </div>
        <button
          type="button"
          aria-label="Sang phải"
          onPointerDown={() => onTouchMove?.({ x: 1, y: 0 })}
          onPointerUp={stopMove}
          onPointerLeave={stopMove}
          onPointerCancel={stopMove}
          className="w-11 h-11 touch-none rounded-lg bg-[#040A16] hover:bg-[#071124] active:bg-[#166138] border border-[#EED6BB]/25 flex items-center justify-center text-[#EED6BB] shadow-[inset_0_1px_0_rgba(248,250,252,0.3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
        >
          <ArrowRight className="w-5 h-5 text-[#F8AD1E]" aria-hidden="true" />
        </button>
      </div>
      <button
        type="button"
        aria-label="Đi lùi"
        onPointerDown={() => onTouchMove?.({ x: 0, y: -1 })}
        onPointerUp={stopMove}
        onPointerLeave={stopMove}
        onPointerCancel={stopMove}
        className="w-11 h-11 touch-none rounded-lg bg-[#040A16] hover:bg-[#071124] active:bg-[#166138] border border-[#EED6BB]/25 flex items-center justify-center text-[#EED6BB] shadow-[inset_0_1px_0_rgba(248,250,252,0.3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
      >
        <ArrowDown className="w-5 h-5 text-[#F8AD1E]" aria-hidden="true" />
      </button>

      {onTouchJump && (
        <button
          type="button"
          aria-label="Nhảy lên"
          onClick={onTouchJump}
          className="w-full min-h-[38px] mt-1 py-1.5 rounded-lg bg-[#B11E31] hover:bg-[#941828] border border-[#EED6BB]/30 text-[#EED6BB] font-baloo font-bold text-xs shadow-[inset_0_2px_0_rgba(248,250,252,0.45)] active:translate-y-[1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
        >
          Nhảy
        </button>
      )}
    </div>
  );
}

export interface SpotConfirmationCardProps {
  onConfirm: () => void;
  onCancel: () => void;
}

export function SpotConfirmationCard({ onConfirm, onCancel }: SpotConfirmationCardProps) {
  return (
    <div
      data-hud="true"
      className="pointer-events-auto fixed bottom-24 sm:bottom-24 left-1/2 -translate-x-1/2 z-30 w-[calc(100%-24px)] max-w-sm animate-scale-in"
    >
      <div className="relative bg-[#0E2240] border border-[#F8AD1E]/60 rounded-xl p-4 shadow-[0_18px_40px_rgba(4,10,22,0.92)] text-left select-none text-[#EED6BB]">
        <ButtonSnowCap variant="icicle" ornament="holly" />

        <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#EED6BB]/20">
          <div className="flex items-center gap-1.5">
            <span className="text-base" aria-hidden="true">📍</span>
            <span className="text-xs font-baloo font-bold text-[#F8AD1E]">Điểm Treo Thiệp Đã Chọn</span>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Đóng bảng chọn vị trí"
            className="min-w-[34px] min-h-[34px] flex items-center justify-center rounded-lg text-[#EED6BB]/75 hover:text-[#EED6BB] hover:bg-[#040A16] transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
            title="Chọn vị trí khác"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <p className="text-xs text-[#EED6BB]/85 leading-relaxed mb-3.5">
          Bạn muốn treo thiệp ước nguyện tại điểm sáng này trên cây thông?
        </p>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 min-h-[40px] py-2 px-3 rounded-lg bg-[#040A16] hover:bg-[#071124] text-[#EED6BB] text-xs font-baloo font-bold border border-[#EED6BB]/25 transition text-center cursor-pointer active:translate-y-[1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
          >
            Chọn Chỗ Khác
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="flex-[1.5] min-h-[40px] py-2 px-3.5 rounded-lg bg-[#B11E31] hover:bg-[#941828] border border-[#EED6BB]/30 text-[#EED6BB] font-baloo font-bold text-xs tracking-wide flex items-center justify-center gap-1.5 shadow-[inset_0_2px_0_rgba(248,250,252,0.45),0_8px_18px_rgba(4,10,22,0.65)] transition active:translate-y-[1px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
          >
            <Send className="w-3.5 h-3.5 text-[#F8AD1E]" aria-hidden="true" />
            <span>Viết Thiệp Tại Đây</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export interface CharacterSkinPopoverProps {
  characterType: CharacterType;
  onCharacterTypeChange: (type: CharacterType) => void;
  appearance?: CharacterAppearance;
  onUpdateAppearance?: (patch: Partial<CharacterAppearance>) => void;
  characterScale: number;
  onCharacterScaleChange?: (scale: number) => void;
  isOpen?: boolean;
  onClose?: () => void;
  hideTrigger?: boolean;
  align?: 'right' | 'center';
}

export function CharacterSkinPopover({
  characterType,
  onCharacterTypeChange,
  appearance,
  onUpdateAppearance,
  characterScale,
  onCharacterScaleChange,
  isOpen,
  onClose,
  hideTrigger = false,
  align: _align = 'right',
}: CharacterSkinPopoverProps) {
  const [activeTab, setActiveTab] = useState<'presets' | 'wardrobe'>('presets');
  const activeAppearance = appearance ?? DEFAULT_CHARACTER_APPEARANCE;
  const [localOpen, setLocalOpen] = useState(false);
  const charPickerOpen = isOpen !== undefined ? isOpen : localOpen;
  const setCharPickerOpen = useCallback(
    (next: boolean | ((prev: boolean) => boolean)) => {
      const resolved = typeof next === 'function' ? next(charPickerOpen) : next;
      if (isOpen === undefined) {
        setLocalOpen(resolved);
      } else if (!resolved && onClose) {
        onClose();
      }
    },
    [charPickerOpen, isOpen, onClose],
  );
  const containerRef = useRef<HTMLDivElement>(null);
  const activeChar = CHARACTER_LIST.find((c) => c.id === characterType) || CHARACTER_LIST[0];

  useEffect(() => {
    if (!charPickerOpen) return;
    const handlePointerDown = (e: PointerEvent) => {
      const targetEl = e.target as HTMLElement | null;
      if (targetEl?.closest('[data-radix-popper-content-wrapper], [role="listbox"], [data-skin-toggle="true"]')) {
        return;
      }
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setCharPickerOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCharPickerOpen(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [charPickerOpen, setCharPickerOpen]);

  return (
    <div ref={containerRef} className={hideTrigger ? '' : 'relative'}>
      {!hideTrigger && (
        <Button
          type="button"
          variant="utility"
          onClick={() => setCharPickerOpen((prev) => !prev)}
          aria-expanded={charPickerOpen}
          aria-haspopup="dialog"
          aria-label={`Đổi nhân vật (${activeChar.name})`}
          className="relative"
          title="Đổi nhân vật & trang phục"
        >
          <ButtonSnowCap variant="corner" className="hidden sm:block" />
          <span className="text-base" aria-hidden="true">{activeChar.icon}</span>
          <span className="hidden sm:inline">{activeChar.name}</span>
          <ChevronUp
            aria-hidden="true"
            className={`w-3.5 h-3.5 text-[#F8AD1E] transition-transform ${
              charPickerOpen ? 'rotate-180' : ''
            }`}
          />
        </Button>
      )}

      {charPickerOpen && (
        <aside
          role="dialog"
          aria-label="Bảng chọn nhân vật và tủ đồ bên phải"
          className="fixed top-16 right-3 bottom-3 w-[min(22rem,calc(100vw-24px))] max-h-[calc(100dvh-5rem)] bg-[#0E2240] rounded-xl border border-[#F8AD1E]/55 shadow-[inset_0_2px_0_rgba(248,250,252,0.5),0_18px_40px_rgba(4,10,22,0.92)] z-40 flex flex-col text-[#EED6BB] pointer-events-auto"
        >
          <ButtonSnowCap variant="puffy" ornament="holly" />

          <div className="px-4 pt-3.5 pb-2.5 border-b border-[#EED6BB]/20 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-xs font-baloo font-extrabold text-[#F8AD1E] uppercase tracking-wider flex items-center gap-1.5">
                <span aria-hidden="true">🎭</span>
                <span>Nhân Vật &amp; Tủ Đồ</span>
              </h2>
              <p className="text-[11px] text-[#EED6BB]/75 mt-0.5">
                Thay đổi trực tiếp nhân vật giữa sân chơi
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setCharPickerOpen(false)}
              aria-label="Đóng bảng chọn nhân vật"
              className="w-8 h-8"
            >
              <X className="w-4 h-4 text-[#EED6BB]" aria-hidden="true" />
            </Button>
          </div>

          {onUpdateAppearance && (
            <div className="px-4 pt-3">
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-[#040A16] border border-[#EED6BB]/20">
                <Button
                  size="sm"
                  variant={activeTab === 'presets' ? 'secondary' : 'ghost'}
                  onClick={() => setActiveTab('presets')}
                  className={activeTab === 'presets' ? '' : 'border-transparent text-[#EED6BB]/80'}
                >
                  Nhân vật mẫu
                </Button>
                <Button
                  size="sm"
                  variant={activeTab === 'wardrobe' ? 'secondary' : 'ghost'}
                  onClick={() => setActiveTab('wardrobe')}
                  className={activeTab === 'wardrobe' ? '' : 'border-transparent text-[#EED6BB]/80'}
                >
                  Tủ đồ &amp; Cầm tay
                </Button>
              </div>
            </div>
          )}

          <div className="flex-1 overflow-y-auto overscroll-contain p-4 space-y-3.5">
            {activeTab === 'presets' ? (
              <>
                <div className="flex flex-col gap-1.5">
                  {CHARACTER_LIST.map((c) => {
                    const selected = characterType === c.id;
                    return (
                      <Button
                        key={c.id}
                        variant={selected ? 'secondary' : 'ghost'}
                        aria-pressed={selected}
                        onClick={() => onCharacterTypeChange(c.id)}
                        className="w-full justify-start text-left h-auto py-2 px-2.5"
                      >
                        <span className="text-xl shrink-0" aria-hidden="true">{c.icon}</span>
                        <div className="overflow-hidden flex-1 min-w-0">
                          <p className="text-xs font-bold truncate text-[#EED6BB]">{c.name}</p>
                          <p className="text-[10px] font-normal text-[#EED6BB]/70 truncate">{c.desc}</p>
                        </div>
                        {selected && (
                          <Check className="w-4 h-4 text-[#F8AD1E] shrink-0" aria-hidden="true" />
                        )}
                      </Button>
                    );
                  })}
                </div>

                {onCharacterScaleChange && (
                  <div className="pt-3 border-t border-[#EED6BB]/20 flex flex-col gap-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-baloo font-bold text-[#F8AD1E] flex items-center gap-1">
                        <span>📏 Kích Thước</span>
                      </span>
                      <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-[#040A16] text-[#F8AD1E] border border-[#F8AD1E]/35">
                        {characterScale.toFixed(2)}x
                      </span>
                    </div>

                    <Slider
                      aria-label="Kích thước nhân vật"
                      min={1.0}
                      max={1.5}
                      step={0.05}
                      value={[characterScale]}
                      onValueChange={(vals) => {
                        if (typeof vals[0] === 'number') onCharacterScaleChange(vals[0]);
                      }}
                    />

                    <div className="grid grid-cols-3 gap-1.5">
                      {[
                        { scale: 1.0, label: '1.0x Chuẩn' },
                        { scale: 1.25, label: '1.25x Vừa' },
                        { scale: 1.5, label: '1.5x Đại' },
                      ].map((preset) => {
                        const isActiveScale = Math.abs(characterScale - preset.scale) < 0.02;
                        return (
                          <Button
                            key={preset.scale}
                            size="sm"
                            variant={isActiveScale ? 'gold' : 'ghost'}
                            onClick={() => onCharacterScaleChange(preset.scale)}
                          >
                            {preset.label}
                          </Button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            ) : (
              onUpdateAppearance && (
                <div className="flex flex-col gap-3.5 text-xs">
                  {/* Màu da */}
                  <div>
                    <p className="font-baloo font-bold text-[#F8AD1E] mb-1.5">Màu da</p>
                    <div className="flex items-center gap-2">
                      {SKIN_TONE_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          title={opt.label}
                          aria-label={`Chọn màu da ${opt.label}`}
                          onClick={() => onUpdateAppearance({ skinTone: opt.id })}
                          className={`w-7 h-7 rounded-full border-2 cursor-pointer transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E] ${
                            activeAppearance.skinTone === opt.id
                              ? 'border-[#F8AD1E] scale-110 ring-2 ring-[#F8AD1E]/45'
                              : 'border-[#EED6BB]/30 hover:scale-105'
                          }`}
                          style={{ backgroundColor: opt.swatch }}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Kiểu tóc (Shadcn Select) & Màu tóc */}
                  <div className="space-y-2">
                    <p className="font-baloo font-bold text-[#F8AD1E]">Kiểu tóc &amp; Màu tóc</p>
                    <Select
                      value={activeAppearance.hairStyle}
                      onValueChange={(v) => onUpdateAppearance({ hairStyle: v as HairStyleId })}
                    >
                      <SelectTrigger aria-label="Chọn kiểu tóc">
                        <SelectValue placeholder="Chọn kiểu tóc" />
                      </SelectTrigger>
                      <SelectContent>
                        {HAIR_STYLE_OPTIONS.map((opt) => (
                          <SelectItem key={opt.id} value={opt.id}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <div className="flex items-center gap-2">
                      {HAIR_COLOR_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          title={opt.label}
                          aria-label={`Chọn màu tóc ${opt.label}`}
                          onClick={() => onUpdateAppearance({ hairColor: opt.id })}
                          className={`w-7 h-7 rounded-lg border-2 cursor-pointer transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E] ${
                            activeAppearance.hairColor === opt.id
                              ? 'border-[#F8AD1E] scale-105 ring-2 ring-[#F8AD1E]/45'
                              : 'border-[#EED6BB]/30'
                          }`}
                          style={{ backgroundColor: opt.swatch }}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Mũ & Khăn quàng cổ (Shadcn Switch) */}
                  <div className="space-y-2 pt-2 border-t border-[#EED6BB]/20">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-baloo font-bold text-[#F8AD1E]">🧣 Khăn quàng cổ</span>
                      <Switch
                        aria-label="Bật tắt khăn quàng cổ"
                        checked={activeAppearance.scarf}
                        onCheckedChange={(checked) => onUpdateAppearance({ scarf: checked })}
                      />
                    </div>
                    <p className="font-baloo font-bold text-[#F8AD1E]">Mũ Giáng Sinh</p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {HAT_OPTIONS.map((opt) => (
                        <Button
                          key={opt.id}
                          size="sm"
                          variant={activeAppearance.hat === opt.id ? 'secondary' : 'ghost'}
                          onClick={() => onUpdateAppearance({ hat: opt.id })}
                          className="justify-start"
                        >
                          <span aria-hidden="true">{opt.icon}</span>
                          <span>{opt.label}</span>
                        </Button>
                      ))}
                    </div>
                  </div>

                  {/* Áo & Quần / Váy (Shadcn Select) */}
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#EED6BB]/20">
                    <div className="space-y-1">
                      <p className="font-baloo font-bold text-[#F8AD1E]">Áo (Canvas)</p>
                      <Select
                        value={activeAppearance.top}
                        onValueChange={(v) => onUpdateAppearance({ top: v as TopSlotId })}
                      >
                        <SelectTrigger aria-label="Chọn áo">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {TOP_OPTIONS.map((opt) => (
                            <SelectItem key={opt.id} value={opt.id}>
                              {opt.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1">
                      <p className="font-baloo font-bold text-[#F8AD1E]">Quần / Váy</p>
                      <Select
                        value={activeAppearance.bottom}
                        onValueChange={(v) => onUpdateAppearance({ bottom: v as BottomSlotId })}
                      >
                        <SelectTrigger aria-label="Chọn quần hoặc váy">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {BOTTOM_OPTIONS.map((opt) => (
                            <SelectItem key={opt.id} value={opt.id}>
                              {opt.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Vật phẩm cầm tay (RightHandSocket) */}
                  <div className="space-y-2 pt-2 border-t border-[#EED6BB]/20">
                    <div className="flex items-center justify-between">
                      <p className="font-baloo font-bold text-[#F8AD1E]">Vật phẩm cầm tay</p>
                      <Button
                        size="sm"
                        variant={activeAppearance.heldItem === null ? 'primary' : 'ghost'}
                        onClick={() => onUpdateAppearance({ heldItem: null })}
                      >
                        Rảnh tay
                      </Button>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {HELD_ITEM_OPTIONS.map((opt) => (
                        <Button
                          key={opt.id}
                          size="sm"
                          variant={activeAppearance.heldItem === opt.id ? 'secondary' : 'ghost'}
                          onClick={() => onUpdateAppearance({ heldItem: opt.id })}
                          className="justify-start"
                        >
                          <span aria-hidden="true">{opt.icon}</span>
                          <span className="truncate">{opt.label}</span>
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>
              )
            )}
          </div>
        </aside>
      )}
    </div>
  );
}
