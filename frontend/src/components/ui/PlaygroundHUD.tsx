'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import * as THREE from 'three';
import {
  ArrowLeft,
  Maximize,
  Minimize,
  Share2,
  Gamepad2,
  Settings,
  Paintbrush,
  Snowflake,
  Gauge,
  Users,
  Shield,
  Zap,
} from 'lucide-react';
import { CharacterType, CHARACTER_LIST } from '../3d/PlaygroundCharacter';
import { CameraViewMode, TouchMoveInput } from '../3d/PlaygroundController';
import { GraphicsQuality } from '../3d/PlaygroundScene';
import { PlaygroundDecorationType } from '@/lib/playgroundDecorations';
import { useFullscreen } from '@/hooks/useFullscreen';
import {
  useOptionalPlayground,
  ActiveRollingSnowball,
  HotbarSlot,
} from '@/context/PlaygroundContext';
import { ButtonSnowCap } from '../festive/FestiveSnowDecor';
import { Button } from './button';
import { Switch } from './switch';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from './tooltip';
import {
  DecorationCatalogModal,
  TouchDPad,
  SpotConfirmationCard,
  CharacterSkinPopover,
} from './playground/PlaygroundHUDParts';

export interface PlaygroundHUDProps {
  treeSlug?: string;
  treeTitle?: string;
  ownerName?: string;
  onlineCount?: number;
  cameraMode?: CameraViewMode;
  onCameraModeChange?: (mode: CameraViewMode) => void;
  characterType?: CharacterType;
  onCharacterTypeChange?: (type: CharacterType) => void;
  characterScale?: number;
  onCharacterScaleChange?: (scale: number) => void;
  isPointerLocked?: boolean;
  onWave?: () => void;
  onTakeSelfie?: () => void;
  onTouchMove?: (vec: TouchMoveInput) => void;
  onTouchRunningChange?: (running: boolean) => void;
  onTouchJump?: () => void;
  onTouchRollingChange?: (rolling: boolean) => void;
  onTouchChargingChange?: (charging: boolean) => void;
  onShare?: () => void;
  onOpenSettings?: () => void;
  isOwner?: boolean;
  canDecorate?: boolean;
  isDecorateMode?: boolean;
  onToggleDecorateMode?: () => void;
  isDecorMenuOpen?: boolean;
  onToggleDecorMenu?: () => void;
  onCloseDecorMenu?: () => void;
  heldDecorType?: PlaygroundDecorationType | null;
  onSelectHeldDecor?: (type: PlaygroundDecorationType) => void;
  onStowHeldDecor?: () => void;
  onPlaceDecoration?: (x: number, y: number, z: number) => void;
  isDeleteDecorMode?: boolean;
  onToggleDeleteDecorMode?: () => void;
  selectedDecorType?: PlaygroundDecorationType;
  onSelectDecorType?: (type: PlaygroundDecorationType) => void;
  selectedDecorRotationY?: number;
  onRotateDecor?: () => void;
  snowballModeEnabled?: boolean;
  onToggleSnowballMode?: () => void;
  activeRollingBall?: ActiveRollingSnowball | null;
  isChargingSnowball?: boolean;
  snowballCharge?: number;
  hitStatus?: 'stun' | 'knockback' | 'fall' | null;
  graphicsQuality?: GraphicsQuality;
  onGraphicsQualityChange?: (q: GraphicsQuality) => void;
  activeSpot?: THREE.Vector3 | null;
  onConfirmSpot?: () => void;
  onCancelSpot?: () => void;
}

export function PlaygroundHUD(props: PlaygroundHUDProps) {
  const ctx = useOptionalPlayground();

  const treeSlug = props.treeSlug ?? ctx?.slug ?? '';
  const treeTitle = props.treeTitle ?? ctx?.treeTitle ?? 'Cây Thông Noel';
  const ownerName = props.ownerName ?? ctx?.ownerName ?? 'Cộng đồng';
  const onlineCount = props.onlineCount ?? ((ctx?.playersMeta?.length ?? 0) + 1);
  const cameraNotice = ctx?.cameraNotice ?? null;
  const hotbarNotice = ctx?.hotbarNotice ?? null;
  const activeHotbarSlot: HotbarSlot = ctx?.activeHotbarSlot ?? 1;
  const onSelectHotbarSlot = ctx?.onSelectHotbarSlot;
  const rollCooldown = ctx?.rollCooldown ?? 0;
  const isCapturingPhoto = ctx?.isCapturingPhoto ?? false;
  const isFlashingPhoto = ctx?.isFlashingPhoto ?? false;
  const skinPickerOpen = ctx?.skinPickerOpen ?? false;
  const onToggleSkinPicker = ctx?.onToggleSkinPicker;
  const showKeyHints = ctx?.showKeyHints ?? true;
  const onToggleKeyHints = ctx?.onToggleKeyHints;
  const modalPaused = ctx?.modalPaused ?? false;

  const characterType = props.characterType ?? ctx?.characterType ?? 'santa';
  const onCharacterTypeChange =
    props.onCharacterTypeChange ?? ctx?.onCharacterTypeChange ?? (() => {});
  const characterScale = props.characterScale ?? ctx?.characterScale ?? 1.0;
  const onCharacterScaleChange = props.onCharacterScaleChange ?? ctx?.onCharacterScaleChange;
  const isPointerLocked = props.isPointerLocked ?? ctx?.isPointerLocked ?? false;
  const onWave = props.onWave ?? ctx?.onWave ?? (() => {});
  const onTakeSelfie = props.onTakeSelfie ?? ctx?.onTakeSelfie ?? (() => {});
  const onTouchMove = props.onTouchMove ?? ctx?.onTouchMove;
  const onTouchRunningChange = props.onTouchRunningChange ?? ctx?.onTouchRunningChange;
  const isTouchRunning = ctx?.isTouchRunning ?? false;
  const onTouchJump = props.onTouchJump ?? ctx?.onTouchJump;
  const onTouchRollingChange = props.onTouchRollingChange ?? ctx?.onTouchRollingChange;
  const isTouchRolling = ctx?.isTouchRolling ?? false;
  const onTouchChargingChange = props.onTouchChargingChange ?? ctx?.onTouchChargingChange;
  const onShare = props.onShare ?? ctx?.onShare ?? (() => {});
  const onOpenSettings = props.onOpenSettings ?? ctx?.onOpenSettings;
  const isOwner = props.isOwner ?? ctx?.isOwner ?? false;
  const canDecorate = props.canDecorate ?? ctx?.canDecorate ?? false;
  const isDecorateMode = props.isDecorateMode ?? ctx?.isDecorateMode ?? false;
  const onToggleDecorateMode = props.onToggleDecorateMode ?? ctx?.onToggleDecorateMode;
  const isDecorMenuOpen = props.isDecorMenuOpen ?? ctx?.isDecorMenuOpen ?? false;
  const onToggleDecorMenu = props.onToggleDecorMenu ?? ctx?.onToggleDecorMenu ?? onToggleDecorateMode;
  const onCloseDecorMenu = props.onCloseDecorMenu ?? ctx?.onCloseDecorMenu ?? (() => {});
  const heldDecorType = props.heldDecorType !== undefined ? props.heldDecorType : (ctx?.heldDecorType ?? null);
  const onSelectHeldDecor = props.onSelectHeldDecor ?? ctx?.onSelectHeldDecor;
  const onStowHeldDecor = props.onStowHeldDecor ?? ctx?.onStowHeldDecor;
  const isDeleteDecorMode = props.isDeleteDecorMode ?? ctx?.isDeleteDecorMode ?? false;
  const onToggleDeleteDecorMode = props.onToggleDeleteDecorMode ?? ctx?.onToggleDeleteDecorMode;
  const snowballModeEnabled = props.snowballModeEnabled ?? ctx?.snowballModeEnabled ?? true;
  const onToggleSnowballMode = props.onToggleSnowballMode ?? ctx?.onToggleSnowballMode;
  const activeRollingBall = props.activeRollingBall ?? ctx?.activeRollingBall ?? null;
  const isChargingSnowball = props.isChargingSnowball ?? ctx?.isChargingSnowball ?? false;
  const snowballCharge = props.snowballCharge ?? ctx?.snowballCharge ?? 0;
  const hitStatus = props.hitStatus ?? ctx?.hitStatus ?? null;
  const graphicsQuality = props.graphicsQuality ?? ctx?.graphicsQuality ?? 'medium';
  const onGraphicsQualityChange = props.onGraphicsQualityChange ?? ctx?.onGraphicsQualityChange;
  const activeSpot = props.activeSpot ?? ctx?.activeSpot ?? null;
  const onConfirmSpot = props.onConfirmSpot ?? ctx?.onConfirmSpot;
  const onCancelSpot = props.onCancelSpot ?? ctx?.onCancelSpot;

  const [localTouchControls, setLocalTouchControls] = useState(false);
  const showTouchControls = ctx?.showTouchControls ?? localTouchControls;
  const toggleTouchControls = ctx?.onToggleTouchControls ?? (() => setLocalTouchControls((v) => !v));

  const [localSettingsOpen, setLocalSettingsOpen] = useState(false);
  const settingsMenuOpen = ctx?.settingsMenuOpen ?? localSettingsOpen;
  const setSettingsMenuOpen = useCallback(
    (next: boolean | ((prev: boolean) => boolean)) => {
      const resolved = typeof next === 'function' ? next(settingsMenuOpen) : next;
      if (ctx?.onToggleSettingsMenu) {
        ctx.onToggleSettingsMenu(resolved);
      } else {
        setLocalSettingsOpen(resolved);
      }
    },
    [ctx, settingsMenuOpen],
  );
  const settingsMenuRef = useRef<HTMLDivElement>(null);
  const { isFullscreen, toggleFullscreen } = useFullscreen();

  const activeChar = CHARACTER_LIST.find((c) => c.id === characterType) || CHARACTER_LIST[0];
  const slotOneIcon =
    ctx?.characterAppearance?.heldItem === 'sparkler'
      ? '🎇'
      : ctx?.characterAppearance?.heldItem === 'gift_box'
        ? '🎁'
        : '🍬';

  // Tự động bật phím ảo trên thiết bị cảm ứng (chỉ khi không có context quản lý)
  useEffect(() => {
    if (!ctx && typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches) {
      setLocalTouchControls(true);
    }
  }, [ctx]);

  // Đóng menu cài đặt khi khóa lại con trỏ hoặc click ngoài / ESC
  useEffect(() => {
    if (isPointerLocked && settingsMenuOpen) {
      setSettingsMenuOpen(false);
    }
  }, [isPointerLocked, settingsMenuOpen, setSettingsMenuOpen]);

  useEffect(() => {
    if (!settingsMenuOpen) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (settingsMenuRef.current && !settingsMenuRef.current.contains(e.target as Node)) {
        setSettingsMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSettingsMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [settingsMenuOpen, setSettingsMenuOpen]);

  const handleHotbarClick = (slot: HotbarSlot) => {
    if (onSelectHotbarSlot) {
      onSelectHotbarSlot(slot);
      return;
    }
    if (slot === 4) onWave();
    if (slot === 5) onTakeSelfie();
  };

  const hotbarSlots: Array<{
    slot: HotbarSlot;
    icon: string;
    shortcut?: string;
    tooltip: string;
  }> = [
    {
      slot: 1,
      icon: slotOneIcon,
      tooltip: '[1] Vật phẩm & Tương tác cây thông',
    },
    {
      slot: 2,
      icon: '❄️',
      tooltip: '[2] Ném Tuyết • Nhấn Chuột trái để ném về tâm ngắm',
    },
    {
      slot: 3,
      icon: '⛄',
      shortcut: 'R',
      tooltip: '[3 / R] Lăn Tuyết (Có hồi chiêu)',
    },
    {
      slot: 4,
      icon: '👋',
      shortcut: 'F',
      tooltip: '[4 / F] Vẫy tay chào mọi người',
    },
    {
      slot: 5,
      icon: '📸',
      shortcut: 'P',
      tooltip: '[5 / P] Ẩn UI & Chụp ảnh màn hình',
    },
  ];

  const floatingNotice = hotbarNotice || cameraNotice;

  return (
    <TooltipProvider delayDuration={150}>
      {/* HIỆU ỨNG FLASH NHẸ KHI CHỤP ẢNH */}
      {isFlashingPhoto && (
        <div className="fixed inset-0 z-50 pointer-events-none bg-white/75 transition-opacity duration-200" />
      )}

      <div
        className={`fixed inset-0 pointer-events-none z-20 select-none transition-opacity duration-150 ${
          isCapturingPhoto ? 'opacity-0' : 'opacity-100'
        }`}
      >
        {/* 0. TÂM NGẮM DẤU '+' MÀU TRẮNG VỚI MIX-BLEND-DIFFERENCE */}
        {isPointerLocked && (
          <div className="fixed inset-0 flex items-center justify-center pointer-events-none z-30">
            <div className="relative w-5 h-5 flex items-center justify-center mix-blend-difference">
              <div className="absolute w-0.5 h-5 bg-white" />
              <div className="absolute w-5 h-0.5 bg-white" />
            </div>
          </div>
        )}

        {/* 0A. BANNER NHẮC CLICK KHI ĐANG MỞ KHÓA CHUỘT & KHÔNG MỞ MODAL */}
        {!isPointerLocked && !modalPaused && !showTouchControls && (
          <div className="fixed top-14 md:top-3.5 left-1/2 -translate-x-1/2 z-30 pointer-events-none">
            <div className="px-3.5 py-1.5 rounded-lg bg-[#0E2240] border border-[#F8AD1E]/45 text-[11px] sm:text-xs font-baloo font-semibold text-[#EED6BB] shadow-[inset_0_2px_0_rgba(248,250,252,0.45),0_8px_18px_rgba(4,10,22,0.75)] whitespace-nowrap">
              Click vào cây để chọn vị trí • Click khoảng trống để khóa chuột xoay góc nhìn
            </div>
          </div>
        )}

        {/* 0B. THANH NẠP LỰC NÉM CẦU TUYẾT */}
        {snowballModeEnabled && isChargingSnowball && (
          <div className="fixed inset-x-0 top-1/2 mt-7 flex flex-col items-center justify-center pointer-events-none z-30">
            <div className="bg-[#0E2240] border border-[#F8AD1E]/65 rounded-xl px-3.5 py-1.5 shadow-[inset_0_2px_0_rgba(248,250,252,0.45),0_10px_22px_rgba(4,10,22,0.85)] flex items-center gap-2.5 text-[#EED6BB]">
              <span className="text-xs font-baloo font-bold text-[#F8AD1E] tracking-wide">
                ❄️ Lực ném: {Math.round(snowballCharge * 100)}%
              </span>
              <div className="w-24 h-2 rounded-full bg-[#040A16] border border-[#EED6BB]/25 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-75"
                  style={{
                    width: `${Math.max(8, Math.round(snowballCharge * 100))}%`,
                    background:
                      snowballCharge > 0.75
                        ? 'linear-gradient(90deg, #F8AD1E, #B11E31)'
                        : 'linear-gradient(90deg, #166138, #F8AD1E)',
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {/* 0C. THÔNG BÁO TRẠNG THÁI VA CHẠM CẦU TUYẾT */}
        {hitStatus && (
          <div role="status" aria-live="polite" className="fixed inset-x-0 top-20 sm:top-24 flex justify-center pointer-events-none z-40">
            <div
              className={`px-4 py-2 rounded-xl border shadow-[inset_0_2px_0_rgba(248,250,252,0.4),0_12px_28px_rgba(4,10,22,0.85)] flex items-center gap-2 font-baloo font-bold text-xs sm:text-sm text-[#EED6BB] ${
                hitStatus === 'fall'
                  ? 'bg-[#B11E31] border-[#F8AD1E]/75'
                  : hitStatus === 'knockback'
                  ? 'bg-[#0E2240] border-[#F8AD1E]/75'
                  : 'bg-[#0E2240] border-[#EED6BB]/40'
              }`}
            >
              <span>
                {hitStatus === 'fall'
                  ? '💥 Bị cầu tuyết khổng lồ đè ngã!'
                  : hitStatus === 'knockback'
                  ? '💨 Bị cầu tuyết đẩy lùi & choáng!'
                  : '💫 Bị cầu tuyết ném trúng gây choáng!'}
              </span>
            </div>
          </div>
        )}

        {/* 1A. GÓC TRÊN BÊN TRÁI (SOLID HEARTH NAVY + BUTTON SNOW CAP) */}
        <div data-hud="true" className="fixed top-3 left-3 z-30 flex items-center gap-2 pointer-events-auto">
          <Link
            href={treeSlug && treeSlug !== 'community' ? `/tree/${treeSlug}` : '/'}
            aria-label="Quay lại trang xem cây thông"
            className="relative h-9 px-3 rounded-lg bg-[#0E2240] hover:bg-[#166138] border border-[#EED6BB]/30 hover:border-[#F8AD1E] flex items-center gap-1.5 text-xs font-baloo font-bold text-[#EED6BB] hover:text-[#F8AD1E] shadow-[inset_0_2px_0_rgba(248,250,252,0.52),0_8px_18px_rgba(4,10,22,0.72)] transition-colors group active:translate-y-[1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
          >
            <ButtonSnowCap variant="corner" />
            <ArrowLeft className="w-3.5 h-3.5 text-[#F8AD1E] group-hover:-translate-x-0.5 transition-transform" aria-hidden="true" />
            <span>Về Xem Cây</span>
          </Link>

          <div
            className="relative h-9 px-3 rounded-lg bg-[#0E2240] border border-[#F8AD1E]/45 flex items-center gap-2 shadow-[inset_0_2px_0_rgba(248,250,252,0.45),0_8px_18px_rgba(4,10,22,0.72)]"
            title={`${treeTitle} • Chủ cây: ${ownerName}`}
          >
            <ButtonSnowCap variant="puffy" className="hidden sm:block" />
            <span className="text-sm" aria-hidden="true">🎄</span>
            <span className="hidden sm:inline text-xs font-baloo font-bold text-[#EED6BB] truncate max-w-[140px]">
              {treeTitle}
            </span>
            <span
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#166138] border border-[#EED6BB]/25 text-[10px] font-baloo font-bold text-[#EED6BB]"
              title="Số người đang trực tuyến trong phòng"
            >
              <Users className="w-2.5 h-2.5 text-[#F8AD1E]" aria-hidden="true" />
              <span>{onlineCount}</span>
            </span>
          </div>
        </div>

        {/* 1B. GÓC TRÊN BÊN PHẢI: SHADCN BUTTONS + TOOLTIPS ĐỒNG BỘ PALETTE DESIGN.MD */}
        <div data-hud="true" className="fixed top-3 right-3 z-30 flex items-center gap-2 pointer-events-auto">
          {canDecorate && onToggleDecorMenu && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="icon"
                  variant={
                    isDecorMenuOpen || heldDecorType || isDeleteDecorMode || isDecorateMode
                      ? 'secondary'
                      : 'utility'
                  }
                  onClick={onToggleDecorMenu}
                  aria-pressed={Boolean(
                    isDecorMenuOpen || heldDecorType || isDeleteDecorMode || isDecorateMode,
                  )}
                  aria-label="Mở Kho Đồ Trang Trí (E)"
                  className="relative"
                >
                  <Paintbrush className="w-4 h-4 text-[#F8AD1E]" aria-hidden="true" />
                  <span className="absolute -bottom-1 -right-1 px-1 min-w-[14px] h-[14px] rounded bg-[#B11E31] border border-[#EED6BB]/40 text-[9px] font-mono font-bold text-[#EED6BB] flex items-center justify-center leading-none">
                    E
                  </span>
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">Trang trí sân chơi (Phím E)</TooltipContent>
            </Tooltip>
          )}

          {/* NÚT MỞ BẢNG CHỌN NHÂN VẬT & TRANG PHỤC BÊN PHẢI */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                data-skin-toggle="true"
                variant={skinPickerOpen ? 'gold' : 'secondary'}
                onClick={() => onToggleSkinPicker?.()}
                aria-expanded={skinPickerOpen}
                aria-label={`Chọn nhân vật & trang phục (${activeChar.name}, phím C)`}
                className="relative h-9 min-h-[36px] px-2.5"
              >
                <ButtonSnowCap variant="corner" className="hidden md:block" />
                <span className="text-base leading-none" aria-hidden="true">{activeChar.icon}</span>
                <span className="hidden md:inline text-xs">Nhân vật</span>
                <span className="px-1 h-[14px] rounded bg-[#040A16] border border-[#F8AD1E]/55 text-[9px] font-mono font-bold text-[#EED6BB] flex items-center justify-center leading-none">
                  C
                </span>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">Đổi Nhân Vật &amp; Tủ Đồ (Phím C)</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                size="icon"
                variant="utility"
                onClick={onShare}
                aria-label="Chia sẻ sân chơi"
              >
                <Share2 className="w-4 h-4 text-[#F8AD1E]" aria-hidden="true" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">Chia sẻ liên kết mời bạn bè</TooltipContent>
          </Tooltip>

          {/* NÚT CÀI ĐẶT (TAB) */}
          <div ref={settingsMenuRef} className="relative">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="icon"
                  variant={settingsMenuOpen ? 'gold' : 'utility'}
                  onClick={() => setSettingsMenuOpen((prev) => !prev)}
                  aria-expanded={settingsMenuOpen}
                  aria-haspopup="dialog"
                  aria-label="Cài đặt (Tab)"
                  className="relative"
                >
                  <Settings
                    className={`w-4 h-4 ${settingsMenuOpen ? 'text-[#0D3B22]' : 'text-[#F8AD1E]'}`}
                    aria-hidden="true"
                  />
                  <span className="absolute -bottom-1 -right-1 px-1 h-[14px] rounded bg-[#040A16] border border-[#F8AD1E]/55 text-[8px] font-mono font-bold text-[#EED6BB] flex items-center justify-center leading-none">
                    Tab
                  </span>
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">Cài đặt đồ họa &amp; phòng (Tab)</TooltipContent>
            </Tooltip>

            {settingsMenuOpen && (
              <div
                role="dialog"
                aria-label="Bảng cài đặt nhanh"
                className="absolute right-0 top-full mt-2.5 w-[min(19rem,calc(100vw-24px))] bg-[#0E2240] border border-[#F8AD1E]/55 rounded-xl p-3.5 shadow-[inset_0_2px_0_rgba(248,250,252,0.5),0_16px_36px_rgba(4,10,22,0.92)] z-50 text-[#EED6BB] space-y-3"
              >
                <ButtonSnowCap variant="puffy" ornament="holly" />
                {onGraphicsQualityChange && (
                  <div>
                    <p className="text-[11px] font-baloo font-bold text-[#F8AD1E] mb-1.5 flex items-center gap-1.5">
                      <Gauge className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Chất lượng đồ họa 3D</span>
                    </p>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(
                        [
                          { id: 'low', label: 'Mượt' },
                          { id: 'medium', label: 'Vừa' },
                          { id: 'high', label: 'Cao' },
                        ] as Array<{ id: GraphicsQuality; label: string }>
                      ).map((opt) => (
                        <Button
                          key={opt.id}
                          size="sm"
                          variant={graphicsQuality === opt.id ? 'gold' : 'ghost'}
                          aria-pressed={graphicsQuality === opt.id}
                          onClick={() => onGraphicsQualityChange(opt.id)}
                        >
                          {opt.label}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#EED6BB]/20">
                  <div className="flex items-center gap-2">
                    <Gamepad2 className="w-4 h-4 text-[#F8AD1E]" aria-hidden="true" />
                    <span className="text-xs font-baloo font-semibold">Phím di chuyển ảo</span>
                  </div>
                  <Switch
                    aria-label="Bật tắt phím di chuyển ảo"
                    checked={showTouchControls}
                    onCheckedChange={() => toggleTouchControls()}
                  />
                </div>

                {isOwner && onToggleSnowballMode && (
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#EED6BB]/20">
                    <div className="flex items-center gap-2">
                      <Snowflake className="w-4 h-4 text-[#F8AD1E]" aria-hidden="true" />
                      <span className="text-xs font-baloo font-semibold">Chế độ Ném Tuyết</span>
                    </div>
                    <Switch
                      aria-label="Bật tắt chế độ ném tuyết"
                      checked={snowballModeEnabled}
                      onCheckedChange={() => onToggleSnowballMode()}
                    />
                  </div>
                )}

                {isOwner && onOpenSettings && (
                  <Button
                    variant="primary"
                    onClick={() => {
                      setSettingsMenuOpen(false);
                      onOpenSettings();
                    }}
                    className="w-full"
                  >
                    <Shield className="w-3.5 h-3.5 text-[#F8AD1E]" aria-hidden="true" />
                    <span>Quản Lý Phòng &amp; Quyền Riêng Tư</span>
                  </Button>
                )}
              </div>
            )}
          </div>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                size="icon"
                variant="utility"
                onClick={toggleFullscreen}
                aria-label={isFullscreen ? 'Thoát toàn màn hình' : 'Toàn màn hình'}
                className="hidden sm:inline-flex"
              >
                {isFullscreen ? (
                  <Minimize className="w-4 h-4 text-[#F8AD1E]" aria-hidden="true" />
                ) : (
                  <Maximize className="w-4 h-4 text-[#F8AD1E]" aria-hidden="true" />
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              {isFullscreen ? 'Thoát toàn màn hình' : 'Toàn màn hình'}
            </TooltipContent>
          </Tooltip>
        </div>

        {/* PANEL BÊN PHẢI CHO CHỌN NHÂN VẬT & TỦ ĐỒ */}
        <CharacterSkinPopover
          characterType={characterType}
          onCharacterTypeChange={onCharacterTypeChange}
          appearance={ctx?.characterAppearance}
          onUpdateAppearance={ctx?.onUpdateAppearance}
          characterScale={characterScale}
          onCharacterScaleChange={onCharacterScaleChange}
          isOpen={skinPickerOpen}
          onClose={() => onToggleSkinPicker?.(false)}
          hideTrigger
        />

        {/* 2. CỤM PHÍM ẢO D-PAD (THIẾT BỊ CẢM ỨNG) */}
        {showTouchControls && !activeSpot && !isDecorMenuOpen && (
          <TouchDPad onTouchMove={onTouchMove} onTouchJump={onTouchJump} />
        )}

        {/* NÚT CẢM ỨNG BỔ SUNG KHI MỞ PHÍM ẢO */}
        {showTouchControls && !activeSpot && !isDecorMenuOpen && (
          <div data-hud="true" className="fixed bottom-20 right-3 z-30 flex flex-col gap-2 pointer-events-auto">
            {onTouchRunningChange && (
              <Button
                variant={isTouchRunning ? 'gold' : 'utility'}
                aria-label="Giữ để chạy nhanh"
                onPointerDown={() => onTouchRunningChange(true)}
                onPointerUp={() => onTouchRunningChange(false)}
                onPointerLeave={() => onTouchRunningChange(false)}
                onPointerCancel={() => onTouchRunningChange(false)}
                className="touch-none"
              >
                <Zap className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Chạy</span>
              </Button>
            )}
            {snowballModeEnabled && onTouchChargingChange && (
              <Button
                variant={isChargingSnowball ? 'gold' : 'utility'}
                aria-label="Giữ để ném cầu tuyết"
                onPointerDown={() => onTouchChargingChange(true)}
                onPointerUp={() => onTouchChargingChange(false)}
                onPointerLeave={() => onTouchChargingChange(false)}
                onPointerCancel={() => onTouchChargingChange(false)}
                className="touch-none"
              >
                <span aria-hidden="true">❄️</span>
                <span>Ném Tuyết</span>
              </Button>
            )}
            {snowballModeEnabled && onTouchRollingChange && (
              <Button
                variant={isTouchRolling || activeRollingBall ? 'secondary' : 'utility'}
                aria-label="Giữ để lăn cầu tuyết"
                onPointerDown={() => onTouchRollingChange(true)}
                onPointerUp={() => onTouchRollingChange(false)}
                onPointerLeave={() => onTouchRollingChange(false)}
                onPointerCancel={() => onTouchRollingChange(false)}
                className="touch-none"
              >
                <span aria-hidden="true">⛄</span>
                <span>{activeRollingBall ? `${Math.round(activeRollingBall.radius * 100)}cm` : 'Lăn'}</span>
              </Button>
            )}
          </div>
        )}

        {/* 2B. KHO ĐỒ TRANG TRÍ (PHÍM E) */}
        {canDecorate && onSelectHeldDecor && (
          <DecorationCatalogModal
            isOpen={isDecorMenuOpen}
            heldDecorType={heldDecorType}
            isDeleteDecorMode={isDeleteDecorMode}
            onClose={onCloseDecorMenu}
            onSelectDecor={onSelectHeldDecor}
            onEnterDeleteMode={onToggleDeleteDecorMode}
            onStow={onStowHeldDecor}
          />
        )}

        {/* 2C. CARD XÁC NHẬN VỊ TRÍ TREO THIỆP */}
        {activeSpot && onConfirmSpot && onCancelSpot && (
          <SpotConfirmationCard onConfirm={onConfirmSpot} onCancel={onCancelSpot} />
        )}

        {/* 3. THANH MINECRAFT HOTBAR 5 Ô TRUNG TÂM CẠNH DƯỚI (SOLID HEARTH + TRANG TRÍ GIÁNG SINH) */}
        <div
          data-hud="true"
          className="fixed bottom-3 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-2 pointer-events-auto"
        >
          {/* Thông báo tên chức năng Hotbar / Đổi góc nhìn (tự mờ sau 1.5s) */}
          <div className="pointer-events-none flex flex-col items-center gap-1 min-h-[24px]">
            {heldDecorType && (
              <div className="px-3 py-1 rounded-lg bg-[#166138] border border-[#F8AD1E]/75 text-[11px] font-baloo font-bold text-[#EED6BB] shadow-md whitespace-nowrap">
                Chuột trái: Đặt đồ • R: Xoay • Q/ESC: Cất đồ
              </div>
            )}
            {floatingNotice && (
              <div
                role="status"
                aria-live="polite"
                className="px-3 py-1 rounded-lg bg-[#0E2240] border border-[#F8AD1E]/55 text-xs font-baloo font-bold text-[#EED6BB] shadow-md whitespace-nowrap animate-fadeIn"
              >
                {floatingNotice}
              </div>
            )}
          </div>

          <div
            role="toolbar"
            aria-label="Thanh công cụ Minecraft"
            className="relative flex items-center gap-1.5 p-1.5 rounded-xl bg-[#0E2240] border border-[#F8AD1E]/55 shadow-[inset_0_2px_0_rgba(248,250,252,0.5),0_14px_32px_rgba(4,10,22,0.9)]"
          >
            <ButtonSnowCap variant="corner" ornament="holly" />
            {hotbarSlots.map((item) => {
              const isActive = activeHotbarSlot === item.slot && !heldDecorType;
              const hasCooldown = item.slot === 3 && rollCooldown > 0;

              return (
                <Tooltip key={item.slot}>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      onClick={() => handleHotbarClick(item.slot)}
                      aria-label={item.tooltip}
                      aria-pressed={isActive}
                      className={`relative w-12 h-12 sm:w-[52px] sm:h-[52px] rounded-lg border flex flex-col items-center justify-center transition-all cursor-pointer overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E] ${
                        isActive
                          ? 'bg-[#166138] border-[#F8AD1E] ring-2 ring-[#F8AD1E]/50 -translate-y-0.5 text-[#EED6BB] shadow-[inset_0_2px_0_rgba(248,250,252,0.52),0_0_14px_rgba(248,173,30,0.45)]'
                          : 'bg-[#040A16] border-[#EED6BB]/25 hover:border-[#F8AD1E] hover:bg-[#166138]/60 text-[#EED6BB]'
                      }`}
                    >
                      <span className="absolute top-0.5 left-1 text-[9px] font-mono font-bold text-[#EED6BB]/75 leading-none">
                        {item.slot}
                      </span>

                      <span className="text-xl sm:text-2xl leading-none select-none" aria-hidden="true">
                        {item.icon}
                      </span>

                      {item.shortcut && (
                        <span className="absolute bottom-0.5 right-1 px-1 rounded bg-[#0E2240] border border-[#F8AD1E]/45 text-[8px] font-mono font-bold text-[#F8AD1E] leading-tight">
                          {item.shortcut}
                        </span>
                      )}

                      {hasCooldown && (
                        <div className="absolute inset-0 bg-[#040A16]/85 flex items-center justify-center pointer-events-none">
                          <div
                            className="absolute inset-x-0 bottom-0 bg-[#166138] border-t border-[#F8AD1E]/60 transition-all duration-75"
                            style={{ height: `${Math.round(rollCooldown * 100)}%` }}
                          />
                          <span className="relative text-[11px] font-mono font-bold text-[#F8AD1E]">
                            {(rollCooldown * 3).toFixed(1)}s
                          </span>
                        </div>
                      )}
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="top">{item.tooltip}</TooltipContent>
                </Tooltip>
              );
            })}
          </div>
        </div>

        {/* 4. GÓC DƯỚI BÊN TRÁI: KHUNG CHÚ THÍCH PHÍM TẮT (SOLID HEARTH NAVY) */}
        {showKeyHints && !showTouchControls && (
          <div
            data-hud="true"
            className="fixed bottom-3 left-3 z-30 hidden lg:flex items-center pointer-events-auto"
          >
            <div className="relative bg-[#0E2240] border border-[#EED6BB]/30 rounded-lg px-3 py-2 text-[11px] font-baloo font-semibold text-[#EED6BB] max-w-[310px] leading-relaxed shadow-[inset_0_2px_0_rgba(248,250,252,0.45),0_10px_22px_rgba(4,10,22,0.82)] flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
              <ButtonSnowCap variant="corner" />
              <span>[WASD] Di chuyển</span>
              <span className="text-[#F8AD1E]/65">•</span>
              <span>[V] Đổi góc nhìn</span>
              <span className="text-[#F8AD1E]/65">•</span>
              <span>[E] Trang trí</span>
              <span className="text-[#F8AD1E]/65">•</span>
              <span>[C] Nhân vật</span>
              <span className="text-[#F8AD1E]/65">•</span>
              <span>[1-5 / Lăn chuột] Chọn nhanh</span>
              <span className="text-[#F8AD1E]/65">•</span>
              <button
                type="button"
                onClick={onToggleKeyHints}
                className="underline decoration-[#F8AD1E]/60 text-[#F8AD1E] hover:text-[#EED6BB] cursor-pointer"
                title="Nhấn H để ẩn/hiện hướng dẫn"
              >
                [H] Ẩn hướng dẫn
              </button>
            </div>
          </div>
        )}
      </div>
    </TooltipProvider>
  );
}
