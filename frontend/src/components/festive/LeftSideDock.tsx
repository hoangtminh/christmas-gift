'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import {
  Music,
  Disc3,
  Mail,
  Gamepad2,
  Paintbrush,
  TreePine,
  Settings,
} from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { useChristmasMusic } from '@/context/ChristmasMusicContext';
import { useOptionalTreeView, LeftDockSpeedOption } from '@/context/TreeViewContext';
import { ChristmasMusicCard } from './ChristmasMusicCard';
import { TreeWishesCard } from './TreeWishesCard';
import { TreeModelPickerPanel, SpaceSettingsPanel } from './dock/DockPanels';
import { HangingCandyCane } from './FestiveSnowDecor';
import { WishItem } from '@/components/3d/WishOrnaments';

export type LeftDockPanel = 'wishes' | 'model' | 'music' | 'settings' | null;

export interface LeftSideDockProps {
  treeTitle?: string;
  ownerName?: string;
  isOwner?: boolean;
  isCommunity?: boolean;
  wishes?: WishItem[];
  totalLikes?: number;
  onSelectWish?: (wish: WishItem) => void;
  onOpenCardStudio?: () => void;
  onLikeUpdate?: (wishId: string, newLikes: number) => void;
  treeId?: string;
  onSaveTreeMusic?: (youtubeIdOrTrack: string) => Promise<void>;
  activeStyle?: string;
  onSelectStyle?: (styleId: string) => void;
  snowDensity?: LeftDockSpeedOption;
  onSelectSnowDensity?: (density: LeftDockSpeedOption) => void;
  autoRotate?: boolean;
  onToggleAutoRotate?: () => void;
  brightness?: number;
  onBrightnessChange?: (val: number) => void;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
  onFireworks?: () => void;
  onShare?: () => void;
  onRefresh?: () => void;
  playgroundSlug?: string;
  onPanelOpenChange?: (isOpen: boolean) => void;
  className?: string;
}

export function LeftSideDock(props: LeftSideDockProps) {
  const ctx = useOptionalTreeView();

  const treeTitle = props.treeTitle ?? ctx?.treeTitle ?? '';
  const ownerName = props.ownerName ?? ctx?.ownerName ?? '';
  const isOwner = props.isOwner ?? ctx?.isOwner ?? false;
  const isCommunity = props.isCommunity ?? ctx?.isCommunity ?? false;
  const wishes = props.wishes ?? ctx?.wishes ?? [];
  const totalLikes = props.totalLikes ?? ctx?.totalLikes ?? 0;
  const onSelectWish = props.onSelectWish ?? ctx?.onSelectWish ?? (() => {});
  const onOpenCardStudio = props.onOpenCardStudio ?? ctx?.onOpenCardStudio ?? (() => {});
  const onLikeUpdate = props.onLikeUpdate ?? ctx?.onLikeUpdate ?? (() => {});
  const treeId = props.treeId ?? ctx?.treeId;
  const onSaveTreeMusic = props.onSaveTreeMusic ?? ctx?.onSaveTreeMusic;
  const activeStyle = props.activeStyle ?? ctx?.activeStyle ?? 'glb-decorated-snow';
  const onSelectStyle = props.onSelectStyle ?? ctx?.onSelectStyle ?? (() => {});
  const snowDensity = props.snowDensity ?? ctx?.snowDensity ?? 'medium';
  const onSelectSnowDensity =
    props.onSelectSnowDensity ?? ctx?.setSnowDensity ?? (() => {});
  const autoRotate = props.autoRotate ?? ctx?.autoRotate ?? true;
  const onToggleAutoRotate = props.onToggleAutoRotate ?? ctx?.toggleAutoRotate ?? (() => {});
  const brightness = props.brightness ?? ctx?.bgBrightness ?? 35;
  const onBrightnessChange = props.onBrightnessChange ?? ctx?.setBgBrightness ?? (() => {});
  const isFullscreen = props.isFullscreen ?? ctx?.isFullscreen ?? false;
  const onToggleFullscreen = props.onToggleFullscreen ?? ctx?.toggleFullscreen ?? (() => {});
  const onFireworks = props.onFireworks ?? ctx?.onFireworks ?? (() => {});
  const onShare = props.onShare ?? ctx?.onShare ?? (() => {});
  const onRefresh = props.onRefresh ?? ctx?.onRefresh ?? (() => {});
  const playgroundSlug = props.playgroundSlug ?? ctx?.playgroundSlug;
  const onPanelOpenChange = props.onPanelOpenChange ?? ctx?.setDockPanelOpen;
  const className =
    props.className ??
    (ctx?.hudClass ?? '');

  const [activePanel, setActivePanel] = useState<LeftDockPanel>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const { isPlaying: isMusicPlaying, currentSong } = useChristmasMusic();

  const togglePanel = (panel: Exclude<LeftDockPanel, null>) => {
    setActivePanel((prev) => (prev === panel ? null : panel));
  };

  useEffect(() => {
    onPanelOpenChange?.(activePanel !== null);
  }, [activePanel, onPanelOpenChange]);

  const hasBlockingModal = Boolean(
    ctx?.selectedWish || ctx?.cardStudioOpen || ctx?.shareModalOpen,
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || activePanel === null) return;
      const modalOpen =
        hasBlockingModal || Boolean(document.querySelector('[data-modal-root="true"], [aria-modal="true"]'));
      if (!modalOpen) {
        setActivePanel(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activePanel, hasBlockingModal]);

  useEffect(() => {
    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target || hasBlockingModal) return;
      if (
        target.closest(
          '[data-radix-popper-content-wrapper], [data-modal-root="true"], [role="dialog"], [aria-modal="true"]',
        )
      ) {
        return;
      }
      if (containerRef.current && !containerRef.current.contains(target)) {
        setActivePanel(null);
      }
    };
    if (activePanel !== null) {
      document.addEventListener('mousedown', handlePointerDown);
    }
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [activePanel, hasBlockingModal]);

  const iconBtnBase =
    'relative min-w-[42px] min-h-[42px] w-[42px] h-[42px] sm:w-11 sm:h-11 rounded-lg flex items-center justify-center transition-all cursor-pointer active:scale-95 border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]';

  const getBtnStyle = (isActive: boolean) =>
    isActive
      ? 'bg-[#166138] text-[#FDE68A] border-[#F8AD1E] shadow-[inset_0_2px_0_rgba(248,250,252,0.5),0_6px_14px_rgba(4,10,22,0.55)] ring-1 ring-[#F8AD1E]/40'
      : 'bg-[#071124] hover:bg-[#166138] text-[#EED6BB] hover:text-[#FDE68A] border-[#EED6BB]/25 shadow-[inset_0_1px_0_rgba(248,250,252,0.3)]';

  return (
    <TooltipProvider delayDuration={120}>
      <div ref={containerRef} className={className}>
        {/* 1. LEFT-SIDE VERTICAL ICON COLUMN */}
        <div className="fixed top-[68px] left-3 sm:top-[84px] sm:left-6 z-30 flex flex-col items-center gap-2 bg-[#0E2240] rounded-xl p-1.5 sm:p-2 border border-[#EED6BB]/30 shadow-[inset_0_2px_0_rgba(248,250,252,0.55),0_14px_30px_rgba(4,10,22,0.85)] select-none">
          <HangingCandyCane size="sm" delay="0.5s" className="hidden sm:block absolute top-full left-1/2 -translate-x-1/2" />
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={() => togglePanel('wishes')}
                aria-label={`Danh sách thiệp và lời chúc (${wishes.length})`}
                aria-expanded={activePanel === 'wishes'}
                className={`${iconBtnBase} ${getBtnStyle(activePanel === 'wishes')}`}
              >
                <Mail className="w-4.5 h-4.5 text-[#F8AD1E]" aria-hidden="true" />
                {wishes.length > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#B11E31] text-[#EED6BB] text-[11px] font-baloo font-bold flex items-center justify-center border border-[#EED6BB]/35 shadow">
                    {wishes.length}
                  </span>
                )}
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">
              Thiệp & Lời chúc ({wishes.length})
            </TooltipContent>
          </Tooltip>

          {playgroundSlug && (
            <>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Link
                    href={`/playground/${playgroundSlug}`}
                    aria-label="Mở Sân chơi 3D"
                    className={`${iconBtnBase} bg-gradient-to-b from-[#B11E31] to-[#941828] hover:brightness-110 text-[#EED6BB] border-[#EED6BB]/35 shadow-md`}
                  >
                    <Gamepad2 className="w-4.5 h-4.5 text-[#FDE68A]" aria-hidden="true" />
                  </Link>
                </TooltipTrigger>
                <TooltipContent side="right">Sân chơi 3D</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Link
                    href={`/playground/${playgroundSlug}?edit=1`}
                    aria-label="Vào chế độ chỉnh sửa Playground"
                    className={`${iconBtnBase} ${getBtnStyle(false)}`}
                  >
                    <Paintbrush className="w-4.5 h-4.5 text-[#F8AD1E]" aria-hidden="true" />
                  </Link>
                </TooltipTrigger>
                <TooltipContent side="right">
                  {isOwner ? 'Chỉnh sửa Playground (Trang trí)' : 'Vào chế độ chỉnh sửa Playground'}
                </TooltipContent>
              </Tooltip>
            </>
          )}

          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={() => togglePanel('model')}
                aria-label="Chọn mẫu cây thông 3D"
                aria-expanded={activePanel === 'model'}
                className={`${iconBtnBase} ${getBtnStyle(activePanel === 'model')}`}
              >
                <TreePine className="w-4.5 h-4.5 text-[#6EE7B7]" aria-hidden="true" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">Chọn mẫu cây 3D</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={() => togglePanel('music')}
                aria-label={isMusicPlaying ? `Nhạc Giáng Sinh đang phát: ${currentSong.title}` : 'Mở trình phát nhạc Giáng Sinh'}
                aria-expanded={activePanel === 'music'}
                className={`${iconBtnBase} ${
                  activePanel === 'music'
                    ? getBtnStyle(true)
                    : isMusicPlaying
                    ? 'bg-[#166138]/75 text-[#FDE68A] border-[#F8AD1E]/55'
                    : getBtnStyle(false)
                }`}
              >
                {isMusicPlaying ? (
                  <Disc3 className="w-4.5 h-4.5 text-[#F8AD1E] motion-safe:animate-spin [animation-duration:3.5s]" aria-hidden="true" />
                ) : (
                  <Music className="w-4.5 h-4.5 text-[#F8AD1E]" aria-hidden="true" />
                )}
                {isMusicPlaying && (
                  <span aria-hidden="true" className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-[#0E2240]" />
                )}
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">
              {isMusicPlaying ? `Nhạc Giáng Sinh: ${currentSong.title}` : 'Nhạc Giáng Sinh'}
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={() => togglePanel('settings')}
                aria-label="Cài đặt không gian & tuyết rơi"
                aria-expanded={activePanel === 'settings'}
                className={`${iconBtnBase} ${getBtnStyle(activePanel === 'settings')}`}
              >
                <Settings className="w-4.5 h-4.5 text-[#EED6BB]" aria-hidden="true" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">Cài đặt & Tuyết rơi</TooltipContent>
          </Tooltip>
        </div>

        {/* 2. SINGLE ACTIVE PANEL (Constrained within mobile viewport bounds above bottom CTA) */}
        {activePanel !== null && (
          <div
            className="fixed top-[68px] left-[66px] right-3 sm:right-auto sm:top-[84px] sm:left-[88px] z-30 max-h-[calc(100dvh-96px)] sm:max-h-[calc(100dvh-110px)] animate-in fade-in slide-in-from-left-4 duration-200"
            style={{ overscrollBehavior: 'contain' }}
          >
            {activePanel === 'wishes' && (
              <TreeWishesCard
                embedded
                isOpen={true}
                onClose={() => setActivePanel(null)}
                treeTitle={treeTitle}
                ownerName={ownerName}
                isOwner={isOwner}
                isCommunity={isCommunity}
                wishes={wishes}
                totalLikes={totalLikes}
                onSelectWish={onSelectWish}
                onOpenCardStudio={() => {
                  setActivePanel(null);
                  onOpenCardStudio();
                }}
                onLikeUpdate={onLikeUpdate}
              />
            )}

            {activePanel === 'model' && (
              <TreeModelPickerPanel
                activeStyle={activeStyle}
                onSelectStyle={onSelectStyle}
                onClose={() => setActivePanel(null)}
                isOwner={isOwner}
              />
            )}

            {activePanel === 'music' && (
              <ChristmasMusicCard
                embedded
                isOpen={true}
                onClose={() => setActivePanel(null)}
                isTreeOwner={isOwner}
                treeId={treeId}
                onSaveTreeMusic={onSaveTreeMusic}
              />
            )}

            {activePanel === 'settings' && (
              <SpaceSettingsPanel
                snowDensity={snowDensity}
                onSelectSnowDensity={onSelectSnowDensity}
                brightness={brightness}
                onBrightnessChange={onBrightnessChange}
                autoRotate={autoRotate}
                onToggleAutoRotate={onToggleAutoRotate}
                isFullscreen={isFullscreen}
                onToggleFullscreen={onToggleFullscreen}
                onFireworks={onFireworks}
                onShare={onShare}
                onRefresh={onRefresh}
                onClose={() => setActivePanel(null)}
              />
            )}
          </div>
        )}
      </div>
    </TooltipProvider>
  );
}
