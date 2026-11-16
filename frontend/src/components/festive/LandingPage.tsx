'use client';

import React, { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import {
  Sparkles,
  TreePine,
  LogIn,
  LogOut,
  ArrowRight,
  Music,
  Disc3,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { useAuth, User } from '@/hooks/useAuth';
import { useChristmasMusic } from '@/context/ChristmasMusicContext';
import { ChristmasMusicCard } from './ChristmasMusicCard';
import {
  ButtonSnowCap,
  HangingBauble,
  HangingStocking,
  NavbarSnowAndOrnaments,
} from './FestiveSnowDecor';
import { WishItem } from '@/components/3d/WishOrnaments';

// Dynamic import LandingSpace3D to disable SSR for WebGL
const LandingSpace3D = dynamic(
  () => import('@/components/3d/LandingSpace3D').then((mod) => mod.LandingSpace3D),
  {
    ssr: false,
    loading: () => (
      <div className="absolute inset-0 bg-[#010308] bg-[radial-gradient(ellipse_at_50%_40%,#060E1F_0%,#020611_52%,#000104_100%)] flex flex-col items-center justify-center lg:pl-[45%] text-center p-6 transition-opacity duration-500 ease-out">
        <div className="w-14 h-14 rounded-xl bg-[#0E2240] border border-[#EED6BB]/25 flex items-center justify-center mb-3 shadow-xl motion-safe:animate-pulse">
          <TreePine className="w-7 h-7 text-[#F8AD1E]" aria-hidden="true" />
        </div>
        <p className="font-baloo text-sm sm:text-base font-bold text-[#EED6BB] leading-relaxed">
          Đang thắp sáng cây thông Giáng Sinh 3D...
        </p>
      </div>
    ),
  }
);

interface LandingPageProps {
  onEnterCommunityTree: () => void;
  onOpenAuth: (tab?: 'login' | 'register') => void;
  onOpenCreateTree: () => void;
  wishesCount?: number;
  previewWishes?: WishItem[];
  onSelectPreviewWish?: (wish: WishItem) => void;
  isLoadingTree?: boolean;
  fetchError?: string | null;
  onRetryLoad?: () => void;
  user?: User | null;
}

function getNextChristmasTarget(now: Date): Date {
  const year = now.getFullYear();
  const target = new Date(year, 11, 24, 19, 0, 0);
  if (now.getTime() > target.getTime()) {
    return new Date(year + 1, 11, 24, 19, 0, 0);
  }
  return target;
}

function ChristmasCountdown() {
  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  } | null>(null);

  useEffect(() => {
    const calculateTime = () => {
      const now = new Date();
      const target = getNextChristmasTarget(now);
      const diff = Math.max(0, target.getTime() - now.getTime());
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / 1000 / 60) % 60);
      const seconds = Math.floor((diff / 1000) % 60);
      setTimeLeft({ days, hours, minutes, seconds });
    };

    calculateTime();
    const interval = setInterval(calculateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      aria-label="Đếm ngược đến đêm Giáng Sinh"
      className="relative inline-flex flex-wrap items-center gap-x-2 gap-y-1.5 px-3 py-2 rounded-lg bg-[#166138] border border-[#EED6BB]/35 text-[#EED6BB] text-xs sm:text-sm shadow-[inset_0_2px_0_rgba(248,250,252,0.5),0_12px_26px_rgba(4,10,22,0.75)] max-w-full"
    >
      <ButtonSnowCap variant="puffy" ornament="holly" />
      <span className="font-baloo font-extrabold text-[#FDE68A] shrink-0 tracking-wide">
        Đêm Giáng Sinh:
      </span>
      <div className="flex flex-wrap items-center gap-1 font-baloo font-bold text-[#EED6BB] text-xs sm:text-sm tabular-nums">
        <span className="px-2 py-0.5 rounded bg-[#0D3B22] border border-[#EED6BB]/20 text-[#FDE68A]">
          {timeLeft ? `${timeLeft.days} ngày` : '-- ngày'}
        </span>
        <span aria-hidden="true" className="text-[#EED6BB]/65">:</span>
        <span className="px-1.5 py-0.5 rounded bg-[#0D3B22] border border-[#EED6BB]/20 text-[#EED6BB]">
          {timeLeft ? `${String(timeLeft.hours).padStart(2, '0')}h` : '--h'}
        </span>
        <span aria-hidden="true" className="text-[#EED6BB]/65">:</span>
        <span className="px-1.5 py-0.5 rounded bg-[#0D3B22] border border-[#EED6BB]/20 text-[#EED6BB]">
          {timeLeft ? `${String(timeLeft.minutes).padStart(2, '0')}m` : '--m'}
        </span>
        <span aria-hidden="true" className="text-[#EED6BB]/65">:</span>
        <span className="px-1.5 py-0.5 rounded bg-[#B11E31] border border-[#EED6BB]/25 text-[#EED6BB]">
          {timeLeft ? `${String(timeLeft.seconds).padStart(2, '0')}s` : '--s'}
        </span>
      </div>
    </div>
  );
}

export function LandingPage({
  onEnterCommunityTree,
  onOpenAuth,
  onOpenCreateTree,
  wishesCount,
  previewWishes = [],
  onSelectPreviewWish,
  isLoadingTree = false,
  fetchError = null,
  onRetryLoad,
  user,
}: LandingPageProps) {
  const { logout } = useAuth();
  const {
    currentSong,
    isPlaying: isMusicPlaying,
    isMusicCardOpen,
    setIsMusicCardOpen,
  } = useChristmasMusic();

  const musicPopoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isMusicCardOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMusicCardOpen(false);
      }
    };

    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        musicPopoverRef.current &&
        target &&
        !musicPopoverRef.current.contains(target)
      ) {
        setIsMusicCardOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handlePointerDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, [isMusicCardOpen, setIsMusicCardOpen]);

  return (
    <div className="relative min-h-dvh w-screen overflow-x-hidden bg-[#010308] text-[#EED6BB] flex flex-col font-quicksand selection:bg-[#B11E31] selection:text-[#EED6BB]">
      {/* ================= WARM CRIMSON HEARTH NAVBAR WITH SNOW TRIM & ORNAMENTS ================= */}
      <header
        className="fixed top-0 left-0 right-0 z-40 shadow-2xl pt-[env(safe-area-inset-top)]"
        style={{
          background:
            'linear-gradient(180deg, rgba(177, 30, 49, 0.97) 0%, rgba(148, 24, 40, 0.98) 65%, rgba(120, 18, 32, 0.99) 100%)',
        }}
      >
        {/* Subtle frost sparkles inside top bar (SVG only, z-0) */}
        <svg
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none opacity-25 z-0"
          preserveAspectRatio="none"
          viewBox="0 0 1200 64"
          fill="none"
        >
          <circle cx="140" cy="14" r="1.4" fill="#E0F2FE" />
          <circle cx="340" cy="46" r="1.1" fill="#FDE68A" />
          <circle cx="560" cy="18" r="1.5" fill="#FFFFFF" />
          <circle cx="790" cy="42" r="1.2" fill="#E0F2FE" />
          <circle cx="990" cy="15" r="1.5" fill="#FDE68A" />
          <circle cx="1120" cy="44" r="1.2" fill="#FFFFFF" />
        </svg>

        <div className="relative z-10 max-w-7xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2">
          {/* Brand Logo (Clickable Reset, Restrained Radius) */}
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2.5 min-h-[42px] py-1 pr-2 rounded-lg text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E] transition"
            aria-label="WishfulTree - Trang chủ"
          >
            <div className="relative w-10 h-10 rounded-lg bg-[#166138] border border-[#EED6BB]/40 shadow-[inset_0_2px_0_rgba(248,250,252,0.75),0_4px_10px_rgba(0,0,0,0.35)] flex items-center justify-center shrink-0">
              <ButtonSnowCap variant="corner" ornament="none" />
              <TreePine className="w-5 h-5 text-[#F8AD1E]" aria-hidden="true" />
            </div>
            <span className="font-jewelry font-normal text-xl sm:text-2xl tracking-wider text-[#EED6BB] drop-shadow truncate">
              WISHFUL<span className="text-[#F8AD1E]">TREE</span>
            </span>
          </button>

          {/* Compact Crisp Header Actions */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Music Button with Crisp Frost Edge & Gold Bell */}
            <div ref={musicPopoverRef} className="relative">
              <button
                type="button"
                onClick={() => setIsMusicCardOpen((prev) => !prev)}
                aria-label={
                  isMusicPlaying
                    ? `Nhạc Giáng Sinh đang phát: ${currentSong.title}. Nhấn để mở trình phát nhạc`
                    : 'Mở trình phát nhạc Giáng Sinh'
                }
                aria-expanded={isMusicCardOpen}
                className={`relative min-h-[38px] sm:min-h-[40px] px-2.5 sm:px-3 py-1.5 rounded-lg border shadow-[inset_0_2px_0_rgba(248,250,252,0.75),0_4px_10px_rgba(0,0,0,0.3)] text-xs sm:text-sm font-baloo font-bold transition cursor-pointer flex items-center justify-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E] ${isMusicPlaying
                  ? 'bg-[#0D3B22] border-[#F8AD1E]/75 text-[#FDE68A]'
                  : isMusicCardOpen
                    ? 'bg-[#166138] border-[#EED6BB]/55 text-[#EED6BB]'
                    : 'bg-[#166138]/90 hover:bg-[#166138] border-[#EED6BB]/35 text-[#EED6BB]'
                  }`}
              >
                <ButtonSnowCap variant="corner" ornament="holly" />
                {isMusicPlaying ? (
                  <Disc3 className="w-4 h-4 text-[#F8AD1E] animate-spin [animation-duration:3.5s]" aria-hidden="true" />
                ) : (
                  <Music className="w-4 h-4 text-[#F8AD1E]" aria-hidden="true" />
                )}
                <span className="hidden sm:inline">Nhạc Noel</span>
                {isMusicPlaying && (
                  <span
                    aria-hidden="true"
                    className="w-2 h-2 bg-emerald-400 rounded-full shrink-0"
                  />
                )}
              </button>

              {isMusicCardOpen && (
                <div className="fixed top-[68px] left-3 right-3 sm:left-auto sm:right-6 z-50 sm:w-[370px] flex justify-center sm:block">
                  <ChristmasMusicCard
                    embedded
                    isOpen={isMusicCardOpen}
                    onClose={() => setIsMusicCardOpen(false)}
                    className="w-full"
                  />
                </div>
              )}
            </div>

            {user ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onOpenCreateTree}
                  className="relative min-h-[38px] sm:min-h-[40px] flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#166138] hover:bg-[#1c7544] text-[#EED6BB] text-xs sm:text-sm font-baloo font-bold shadow-[inset_0_2px_0_rgba(248,250,252,0.75),0_4px_10px_rgba(0,0,0,0.3)] border border-[#EED6BB]/35 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
                >
                  <ButtonSnowCap variant="puffy" ornament="none" />
                  <TreePine className="w-4 h-4 text-[#F8AD1E] shrink-0" aria-hidden="true" />
                  <span className="truncate max-w-[110px] sm:max-w-[180px]">
                    {user.displayName || user.username}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={logout}
                  aria-label="Đăng xuất khỏi tài khoản"
                  title="Đăng xuất"
                  className="min-w-[38px] min-h-[38px] sm:min-w-[40px] sm:min-h-[40px] p-2 flex items-center justify-center rounded-lg bg-[#0E2240]/85 hover:bg-[#0E2240] text-[#EED6BB] hover:text-[#F8AD1E] border border-[#EED6BB]/25 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
                >
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="relative min-h-[38px] sm:min-h-[40px] px-3 py-1.5 rounded-lg bg-[#166138]/90 hover:bg-[#166138] border border-[#EED6BB]/35 hover:border-[#F8AD1E]/75 shadow-[inset_0_2px_0_rgba(248,250,252,0.75),0_4px_10px_rgba(0,0,0,0.3)] text-[#EED6BB] text-xs sm:text-sm font-baloo font-bold transition cursor-pointer flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
              >
                <ButtonSnowCap variant="puffy" ornament="none" />
                <LogIn className="w-4 h-4 text-[#F8AD1E]" aria-hidden="true" />
                <span>Đăng Nhập</span>
              </button>
            )}
          </div>
        </div>

        {/* Settled Corner Snowdrifts, Icicle Trim & Hanging Festive Ornaments */}
        <NavbarSnowAndOrnaments />
      </header>

      {/* ================= HERO SECTION (ZOOMABLE 3D SHOWCASE + BALANCED TYPOGRAPHY) ================= */}
      <main className="relative flex-1 w-full min-h-dvh flex flex-col justify-end lg:justify-center overflow-hidden pt-20 sm:pt-24 pb-[max(2.75rem,env(safe-area-inset-bottom))]">
        {/* Interactive & Zoomable 3D Christmas Tree Canvas with Wish Ornaments */}
        <LandingSpace3D
          activeModelUrl="glb-decorated-snow"
          autoRotate
          wishes={previewWishes}
          onSelectWish={onSelectPreviewWish}
        />

        {/* Protective Nocturnal Scrim on Mobile/Tablet */}
        <div
          aria-hidden="true"
          className="lg:hidden absolute inset-x-0 bottom-0 h-[58%] pointer-events-none z-[5]"
          style={{
            background:
              'linear-gradient(180deg, rgba(1,3,8,0) 0%, rgba(1,3,8,0.72) 32%, rgba(1,3,8,0.96) 60%, #000104 100%)',
          }}
        />

        {/* Hero Copy & Compact Buttons */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 w-full pointer-events-none py-3 lg:py-0">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            <div className="lg:col-span-6 flex flex-col items-start text-left pointer-events-auto min-w-0">
              <h1 className="font-jewelry text-[clamp(2.25rem,4.6vw,3.9rem)] font-normal text-[#EED6BB] tracking-[0.04em] leading-[1.24] [text-wrap:balance] mb-4 drop-shadow-[0_4px_18px_rgba(0,0,0,0.65)] flex flex-col gap-2.5">
                <span>CÂY THÔNG ƯỚC NGUYỆN</span>
                <span className="text-[#F8AD1E] drop-shadow-[0_2px_12px_rgba(248,173,30,0.4)]">
                  GIÁNG SINH 3D
                </span>
              </h1>

              <p className="font-quicksand font-semibold text-[15px] sm:text-base text-[#EED6BB]/90 leading-[1.7] tracking-[0.01em] mb-5 sm:mb-6 max-w-[42ch] [text-wrap:pretty] drop-shadow">
                Treo thiệp chúc vẽ tay và gửi gắm ước nguyện đêm Noel lung linh cùng bạn bè.
              </p>

              <div className="mb-5 sm:mb-7 w-full sm:w-auto">
                <ChristmasCountdown />
              </div>

              {/* Resilient API Fetch Recovery State */}
              {fetchError && (
                <div
                  role="status"
                  className="mb-4 px-3 py-2 rounded-lg bg-[#781220]/90 border border-[#EED6BB]/30 text-xs sm:text-sm leading-relaxed text-[#EED6BB] flex flex-wrap items-center gap-2.5 shadow-lg max-w-md"
                >
                  <AlertCircle className="w-4 h-4 text-[#F8AD1E] shrink-0" aria-hidden="true" />
                  <span className="flex-1 min-w-0">{fetchError}</span>
                  {onRetryLoad && (
                    <button
                      type="button"
                      onClick={onRetryLoad}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#166138] hover:bg-[#1c7544] text-[#EED6BB] font-baloo font-bold text-xs border border-[#EED6BB]/30 cursor-pointer shrink-0"
                    >
                      <RefreshCw className="w-3 h-3 text-[#F8AD1E]" aria-hidden="true" />
                      <span>Thử lại</span>
                    </button>
                  )}
                </div>
              )}

              {/* Compact Restrained-Radius CTAs with Settled Snow Caps & Hanging Ornaments */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={onEnterCommunityTree}
                  className="relative min-h-[42px] px-4 py-2 rounded-lg bg-gradient-to-b from-[#B11E31] to-[#941828] hover:brightness-110 text-[#EED6BB] font-baloo font-extrabold text-sm sm:text-[15px] whitespace-nowrap flex items-center justify-center gap-2 shadow-xl shadow-black/50 border border-[#EED6BB]/40 hover:border-[#F8AD1E]/80 transition-all transform hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
                >
                  <ButtonSnowCap variant="icicle" ornament="none" />
                  <HangingBauble size="md" color="#F8AD1E" delay="0.2s" className="hidden sm:block absolute top-full left-4 z-20" />
                  <TreePine className="w-4 h-4 shrink-0 text-[#FDE68A]" aria-hidden="true" />
                  <span>Khám Phá Cây Cộng Đồng</span>
                  {isLoadingTree ? (
                    <span className="px-1.5 py-0.5 rounded bg-[#0D3B22]/85 text-[#EED6BB] text-[11px] border border-[#EED6BB]/25 tabular-nums">
                      ...
                    </span>
                  ) : !fetchError && typeof wishesCount === 'number' ? (
                    <span className="px-1.5 py-0.5 rounded bg-[#0D3B22] text-[#FDE68A] text-[11px] border border-[#EED6BB]/25 font-bold tabular-nums">
                      {wishesCount} thiệp
                    </span>
                  ) : null}
                  <ArrowRight className="w-4 h-4 shrink-0 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={user ? onOpenCreateTree : () => onOpenAuth('register')}
                  className="relative min-h-[42px] px-3.5 py-2 rounded-lg bg-[#166138] hover:bg-[#0D3B22] text-[#EED6BB] font-baloo font-bold text-sm sm:text-[15px] whitespace-nowrap flex items-center justify-center gap-2 border border-[#EED6BB]/35 hover:border-[#F8AD1E] shadow-[inset_0_2px_0_rgba(248,250,252,0.58),0_10px_24px_rgba(4,10,22,0.75)] transition-all active:translate-y-[1px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
                >
                  <ButtonSnowCap variant="puffy" ornament="holly" />
                  <HangingStocking size="md" flip delay="0.5s" className="hidden sm:block absolute top-full right-3 z-20" />
                  <Sparkles className="w-4 h-4 shrink-0 text-[#F8AD1E]" aria-hidden="true" />
                  <span>{user ? 'Mở Cây Của Bạn' : 'Tạo Cây Riêng'}</span>
                </button>
              </div>
            </div>

            {/* Right Column reserved for 3D Showcase on Desktop */}
            <div className="lg:col-span-6 hidden lg:block" />
          </div>
        </div>
      </main>
    </div>
  );
}
