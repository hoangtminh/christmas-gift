'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  User as UserIcon,
  LogOut,
  Trees,
  Share2,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useOptionalTreeView } from '@/context/TreeViewContext';
import { NotificationCenter } from './NotificationCenter';
import { AuthModal } from './AuthModal';
import { CreateTreeModal } from './CreateTreeModal';
import {
  ButtonSnowCap,
  HangingBauble,
  HangingGoldBell,
  HangingStocking,
} from './FestiveSnowDecor';

interface NavbarProps {
  onOpenCardStudio?: () => void;
  onSelectWishId?: (wishId: string) => void;
  onToggleLeftPanel?: () => void;
  isLeftPanelOpen?: boolean;
  onBackToLanding?: () => void;
  onShare?: () => void;
  wishesCount?: number;
  isPersonalTree?: boolean;
  isTreeOwner?: boolean;
  treeId?: string;
  onSaveTreeMusic?: (youtubeIdOrTrack: string) => Promise<void>;
  className?: string;
}

export function Navbar({
  onOpenCardStudio,
  onSelectWishId,
  onToggleLeftPanel,
  isLeftPanelOpen,
  onBackToLanding,
  onShare,
  wishesCount,
  isPersonalTree = false,
  isTreeOwner = false,
  treeId,
  onSaveTreeMusic,
}: NavbarProps) {
  const router = useRouter();
  const { user, logout } = useAuth();
  const treeCtx = useOptionalTreeView();
  const handleShare = onShare ?? treeCtx?.onShare;
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [createTreeModalOpen, setCreateTreeModalOpen] = useState(false);


  return (
    <>
      {/* ========================================================= */}
      {/* TOP-LEFT CLUSTER (Brand Logo Only)                        */}
      {/* ========================================================= */}
      <div className="fixed top-3 left-3 sm:top-5 sm:left-6 z-40 flex items-center gap-2 select-none">
        {/* Brand Logo Pill */}
        <button
          type="button"
          onClick={() => {
            if (onBackToLanding) {
              onBackToLanding();
            } else {
              router.push('/');
            }
          }}
          aria-label="WishfulTree - Quay về trang chủ"
          className="relative flex items-center gap-2 min-h-[40px] px-3 py-1.5 rounded-lg festive-glass border border-[#EED6BB]/30 hover:border-[#F8AD1E]/60 cursor-pointer shadow-[inset_0_2px_0_rgba(248,250,252,0.7),0_12px_28px_rgba(0,0,0,0.45)] hover:bg-[#0E2240] active:scale-95 transition group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
        >
          <ButtonSnowCap variant="corner" ornament="holly" />
          <HangingBauble size="sm" color="#B11E31" className="hidden md:block absolute top-full -right-3" />
          <div className="w-7 h-7 rounded-lg bg-[#B11E31] border border-[#EED6BB]/30 flex items-center justify-center text-sm shadow-md group-hover:scale-105 transition-transform">
            🎄
          </div>
          <span className="font-jewelry font-normal text-base sm:text-lg tracking-wider text-[#EED6BB]">
            WISHFUL<span className="text-[#F8AD1E]">TREE</span>
          </span>
        </button>
      </div>

      {/* ========================================================= */}
      {/* TOP-RIGHT CLUSTER (Share, Notifications & User Auth)      */}
      {/* ========================================================= */}
      <div className="fixed top-3 right-3 sm:top-5 sm:right-6 z-40 flex items-center gap-1.5 sm:gap-2 select-none">
        {/* Share Link Button right beside Notification Bell */}
        {handleShare && (
          <button
            type="button"
            onClick={handleShare}
            aria-label="Chia sẻ liên kết cây thông"
            title="Chia sẻ liên kết"
            className="relative min-w-[40px] min-h-[40px] px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#0E2240] hover:bg-[#166138] text-[#EED6BB] hover:text-[#F8AD1E] border border-[#EED6BB]/30 hover:border-[#F8AD1E] text-xs font-baloo font-bold shadow-[inset_0_2px_0_rgba(248,250,252,0.55),0_10px_20px_rgba(4,10,22,0.55)] flex items-center justify-center gap-1.5 transition cursor-pointer active:translate-y-[1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
          >
            <Share2 className="w-4 h-4 text-[#F8AD1E] shrink-0" aria-hidden="true" />
            <span className="hidden md:inline">Chia sẻ</span>
          </button>
        )}

        {/* Notification Center */}
        <NotificationCenter onSelectWishId={onSelectWishId} />

        {/* User Auth Section */}
        {user ? (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                const slug = user.personalTreeSlug || user.username;
                if (slug) {
                  router.push(`/tree/${slug}`);
                } else {
                  setCreateTreeModalOpen(true);
                }
              }}
              aria-label="Đi tới cây thông của tôi"
              title="Cây Của Tôi"
              className="flex relative items-center justify-center gap-1.5 min-w-[40px] min-h-[40px] px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#166138] hover:bg-[#1c7544] text-[#EED6BB] border border-[#EED6BB]/30 text-xs font-baloo font-bold shadow-[inset_0_2px_0_rgba(248,250,252,0.7),0_10px_20px_rgba(0,0,0,0.35)] transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
            >
              <ButtonSnowCap variant="corner" ornament="holly" />
              <HangingGoldBell size="md" delay="0.4s" className="hidden lg:block absolute top-full left-2" />
              <Trees className="w-4 h-4 text-[#F8AD1E]" aria-hidden="true" />
              <span className="hidden sm:inline">Cây Của Tôi</span>
            </button>

            <div className="flex items-center gap-1.5 pl-0.5">
              <div
                aria-label={`Tài khoản ${user.displayName || user.username}`}
                className="hidden sm:flex w-10 h-10 rounded-lg festive-glass border border-[#EED6BB]/25 items-center justify-center text-xs font-baloo font-bold text-[#F8AD1E] shadow-md"
              >
                {user.displayName?.charAt(0).toUpperCase() || 'U'}
              </div>
              <button
                type="button"
                onClick={logout}
                aria-label="Đăng xuất khỏi tài khoản"
                className="min-w-[40px] min-h-[40px] p-2 flex items-center justify-center rounded-lg festive-glass border border-[#EED6BB]/25 text-[#EED6BB]/85 hover:text-[#F8AD1E] hover:bg-[#0E2240] transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
                title="Đăng xuất"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setAuthModalOpen(true)}
            className="relative flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-lg festive-glass hover:bg-[#166138] text-[#EED6BB] border border-[#EED6BB]/30 text-xs font-baloo font-bold shadow-[inset_0_2px_0_rgba(248,250,252,0.7),0_10px_20px_rgba(0,0,0,0.35)] transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
          >
            <ButtonSnowCap variant="puffy" ornament="holly" />
            <HangingStocking size="md" delay="0.3s" className="hidden sm:block absolute top-full right-1" />
            <UserIcon className="w-4 h-4 text-[#F8AD1E]" aria-hidden="true" />
            <span>Đăng Nhập</span>
          </button>
        )}
      </div>

      {/* Global Modals */}
      <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />
      <CreateTreeModal
        isOpen={createTreeModalOpen}
        onClose={() => setCreateTreeModalOpen(false)}
      />
    </>
  );
}
