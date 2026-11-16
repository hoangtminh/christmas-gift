'use client';

import React, { useState, useMemo } from 'react';
import { Crown, Heart, X, Search, Sparkles, MessageSquare } from 'lucide-react';
import { WishItem } from '@/components/3d/WishOrnaments';
import { api } from '@/lib/api';
import { sound } from '@/lib/sound';
import { ButtonSnowCap, HangingGoldBell } from './FestiveSnowDecor';
import { toast } from 'sonner';

interface TreeWishesCardProps {
  isOpen: boolean;
  onClose?: () => void;
  treeTitle: string;
  ownerName: string;
  isOwner?: boolean;
  isCommunity?: boolean;
  wishes: WishItem[];
  totalLikes: number;
  onSelectWish: (wish: WishItem) => void;
  onOpenCardStudio?: () => void;
  onLikeUpdate?: (wishId: string, newLikes: number) => void;
  embedded?: boolean;
  className?: string;
}

export function TreeWishesCard({
  isOpen,
  onClose,
  treeTitle,
  ownerName,
  isOwner = false,
  isCommunity = false,
  wishes,
  totalLikes,
  onSelectWish,
  onOpenCardStudio,
  onLikeUpdate,
  embedded = false,
  className = '',
}: TreeWishesCardProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'likes'>('newest');
  const [likingIds, setLikingIds] = useState<Record<string, boolean>>({});
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});

  // Helper để trích xuất người nhận và nội dung thiệp
  const getWishDisplay = (wish: WishItem) => {
    const match = wish.message.match(/^(?:Gửi|Tới|To)\s*:\s*([^\n\r]+)(?:[\n\r]+([\s\S]*))?$/i);
    if (match) {
      return {
        recipient: match[1].trim(),
        message: (match[2] || '').trim(),
      };
    }
    const match2 = wish.message.match(/^(?:Gửi|Tới|To)\s+([A-Za-zÀ-ỹ0-9\s]{2,25}):\s*([\s\S]*)$/i);
    if (match2) {
      return {
        recipient: match2[1].trim(),
        message: match2[2].trim(),
      };
    }
    return {
      recipient: 'Mọi người',
      message: wish.message,
    };
  };

  // Lọc & sắp xếp thiệp
  const filteredWishes = useMemo(() => {
    const base = !searchTerm.trim()
      ? [...wishes]
      : wishes.filter((w) => {
          const q = searchTerm.toLowerCase();
          const info = getWishDisplay(w);
          return (
            w.author.toLowerCase().includes(q) ||
            w.message.toLowerCase().includes(q) ||
            info.recipient.toLowerCase().includes(q)
          );
        });

    if (sortBy === 'likes') {
      base.sort((a, b) => (b.likes || 0) - (a.likes || 0));
    }
    return base;
  }, [wishes, searchTerm, sortBy]);

  // Thả tim trực tiếp trên danh sách lời chúc
  const handleLike = async (e: React.MouseEvent, wish: WishItem) => {
    e.stopPropagation();
    if (likingIds[wish.id] || likedIds[wish.id]) return;

    try {
      setLikingIds((prev) => ({ ...prev, [wish.id]: true }));
      const updated = await api.likeWish(wish.id);
      setLikedIds((prev) => ({ ...prev, [wish.id]: true }));
      onLikeUpdate?.(wish.id, updated.likes);
      sound.playLikePop();
      toast.success(`Đã thả tim cho lời chúc của ${wish.isAnonymous ? 'Người bạn giấu mặt' : wish.author}!`, {
        icon: '💛',
        duration: 1500,
      });
    } catch (err: any) {
      toast.error('Không thể thả tim: ' + err.message);
    } finally {
      setLikingIds((prev) => ({ ...prev, [wish.id]: false }));
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className={
        embedded
          ? `pointer-events-auto transition-all duration-300 animate-in fade-in zoom-in-95 ${className}`
          : `fixed top-16 left-3 sm:top-20 sm:left-6 z-30 pointer-events-auto transition-all duration-300 animate-in fade-in zoom-in-95 ${className}`
      }
    >
      <div className="relative bg-[#0E2240] rounded-xl p-3.5 sm:p-4 w-full sm:w-[360px] border border-[#F8AD1E]/45 shadow-[0_18px_40px_rgba(4,10,22,0.9)] flex flex-col max-h-[calc(100dvh-96px)] sm:max-h-[calc(100dvh-110px)] overflow-visible text-[#EED6BB]">
        <ButtonSnowCap variant="icicle" ornament="holly" />
        <HangingGoldBell size="md" delay="0.3s" className="hidden sm:block absolute top-full right-4" />
        {/* ========================================================= */}
        {/* 1. HEADER CARD: Tên cây & Chủ nhân                       */}
        {/* ========================================================= */}
        <div className="flex items-start justify-between gap-2 mb-1">
          <div className="flex items-center gap-2 min-w-0">
            <span aria-hidden="true" className="text-xl shrink-0">{isCommunity ? '🌟' : '🎄'}</span>
            <h2 className="text-sm sm:text-base font-baloo font-extrabold text-[#EED6BB] truncate">
              {treeTitle}
            </h2>
          </div>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng danh sách thiệp và lời chúc"
              className="min-w-[40px] min-h-[40px] -mt-1 -mr-1 flex items-center justify-center rounded-lg hover:bg-[#166138]/50 text-[#EED6BB]/75 hover:text-[#EED6BB] transition cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
              title="Đóng"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Tag chủ nhân cây */}
        <div className="flex items-center gap-1.5 text-xs text-[#FDE68A] mb-2">
          <Crown className="w-3.5 h-3.5 shrink-0 text-[#F8AD1E]" aria-hidden="true" />
          <span className="truncate">Chủ nhân: {ownerName}</span>
          {isOwner && (
            <span className="text-xs px-1.5 py-0.5 rounded bg-[#166138]/80 text-[#EED6BB] font-bold border border-[#EED6BB]/25 shrink-0">
              Cây của bạn
            </span>
          )}
        </div>

        {/* Badges thống kê: Số thiệp & Số tim */}
        <div className="flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5">
            <div className="flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-[#B11E31]/30 text-[#EED6BB] border border-[#EED6BB]/25 font-semibold">
              <span aria-hidden="true">💌</span>
              <span className="tabular-nums">{wishes.length} Thiệp</span>
            </div>
            <div className="flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-[#071124]/80 text-[#FDE68A] border border-[#EED6BB]/20 font-semibold">
              <Heart className="w-3 h-3 fill-[#F8AD1E] text-[#F8AD1E]" aria-hidden="true" />
              <span className="tabular-nums">{totalLikes} Tim</span>
            </div>
          </div>

          {wishes.length > 1 && (
            <div className="flex items-center gap-1 bg-[#071124]/80 p-0.5 rounded-lg border border-[#EED6BB]/20">
              <button
                type="button"
                onClick={() => setSortBy('newest')}
                className={`px-2 py-0.5 rounded text-xs font-baloo font-bold transition cursor-pointer ${
                  sortBy === 'newest' ? 'bg-[#166138] text-[#FDE68A]' : 'text-[#EED6BB]/70 hover:text-[#EED6BB]'
                }`}
              >
                Mới nhất
              </button>
              <button
                type="button"
                onClick={() => setSortBy('likes')}
                className={`px-2 py-0.5 rounded text-xs font-baloo font-bold transition cursor-pointer ${
                  sortBy === 'likes' ? 'bg-[#166138] text-[#FDE68A]' : 'text-[#EED6BB]/70 hover:text-[#EED6BB]'
                }`}
              >
                Nhiều tim
              </button>
            </div>
          )}
        </div>

        {/* Đường gạch phân cách */}
        <div className="h-px bg-[#EED6BB]/15 my-2.5" />

        {/* ========================================================= */}
        {/* 2. HEADER DANH SÁCH LỜI CHÚC & NÚT VIẾT THIỆP           */}
        {/* ========================================================= */}
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-1.5 text-xs font-baloo font-bold text-[#FDE68A]">
            <MessageSquare className="w-3.5 h-3.5 text-[#F8AD1E]" aria-hidden="true" />
            <span>Lời Chúc ({wishes.length})</span>
          </div>

          {onOpenCardStudio && (
            <button
              type="button"
              onClick={onOpenCardStudio}
              className="min-h-[36px] flex items-center gap-1.5 px-3 py-1 rounded-lg bg-gradient-to-b from-[#B11E31] to-[#941828] hover:brightness-110 text-[#EED6BB] font-baloo font-bold text-xs border border-[#EED6BB]/30 shadow active:scale-95 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
              title="Viết thiệp chúc mới"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#F8AD1E]" aria-hidden="true" />
              <span>Viết thiệp</span>
            </button>
          )}
        </div>

        {/* Ô tìm kiếm nhanh khi có từ 3 lời chúc trở lên */}
        {wishes.length > 2 && (
          <div className="relative mb-2">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#EED6BB]/60" aria-hidden="true" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label="Tìm kiếm theo tên người gửi hoặc nội dung lời chúc"
              placeholder="Tìm người gửi, lời chúc..."
              className="w-full min-h-[36px] pl-8 pr-8 py-1.5 bg-[#071124]/90 border border-[#EED6BB]/25 rounded-lg text-xs text-[#EED6BB] placeholder-[#EED6BB]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E] transition"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                aria-label="Xóa từ khóa tìm kiếm"
                className="min-w-[32px] min-h-[32px] flex items-center justify-center absolute right-0.5 top-1/2 -translate-y-1/2 text-[#EED6BB]/70 hover:text-[#EED6BB] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        )}

        {/* ========================================================= */}
        {/* 3. DANH SÁCH CÁC LỜI CHÚC (CUỘN ĐƯỢC)                    */}
        {/* ========================================================= */}
        <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar max-h-[260px] sm:max-h-[340px]">
          {filteredWishes.length === 0 ? (
            <div className="py-6 px-3 flex flex-col items-center justify-center text-center text-[#EED6BB]/75">
              <div className="w-11 h-11 rounded-xl bg-[#071124]/80 border border-[#EED6BB]/20 flex items-center justify-center text-xl mb-2">
                <span aria-hidden="true">💌</span>
              </div>
              <p className="text-xs font-baloo font-bold text-[#EED6BB] mb-1">
                {searchTerm ? 'Không tìm thấy lời chúc phù hợp' : 'Chưa có lời chúc nào'}
              </p>
              <p className="text-xs text-[#EED6BB]/70 max-w-[230px] mb-3 leading-relaxed">
                {searchTerm
                  ? 'Hãy thử tìm với từ khóa khác hoặc xóa bộ lọc'
                  : 'Hãy là người đầu tiên gửi gắm ước nguyện lên cây thông Noel!'}
              </p>
              {onOpenCardStudio && !searchTerm && (
                <button
                  type="button"
                  onClick={onOpenCardStudio}
                  className="min-h-[40px] px-4 py-1.5 rounded-lg bg-[#B11E31] hover:bg-[#941828] text-[#EED6BB] font-baloo font-bold text-xs border border-[#EED6BB]/30 shadow active:scale-95 transition cursor-pointer"
                >
                  Viết lời chúc ngay
                </button>
              )}
            </div>
          ) : (
            filteredWishes.map((wish) => {
              const info = getWishDisplay(wish);
              const isLiking = likingIds[wish.id];
              const isLiked = Boolean(likedIds[wish.id]);

              return (
                <div
                  key={wish.id}
                  className="group relative bg-[#071124]/85 hover:bg-[#132544] border border-[#EED6BB]/15 hover:border-[#F8AD1E]/50 rounded-xl transition-all duration-200 shadow-md"
                >
                  <button
                    type="button"
                    onClick={() => onSelectWish(wish)}
                    className="w-full text-left p-2.5 cursor-pointer rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
                  >
                    {/* Người gửi (hoặc ẩn danh) */}
                    <div className="flex items-center justify-between gap-1.5 mb-1 pr-14">
                      <div className="flex items-center gap-1.5 truncate">
                        <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#F8AD1E] shrink-0" />
                        <span className="text-xs font-baloo font-bold text-[#FDE68A] truncate">
                          {wish.isAnonymous ? 'Người bạn giấu mặt' : `Từ: ${wish.author}`}
                        </span>
                      </div>
                    </div>

                    {/* Trích đoạn lời chúc */}
                    <p className="text-xs text-[#EED6BB]/90 line-clamp-2 leading-relaxed mb-1.5">
                      {info.message || wish.message}
                    </p>

                    {/* Chân thiệp: Xem chi tiết */}
                    <div className="flex items-center justify-end text-xs pt-1.5 border-t border-[#EED6BB]/10">
                      <span className="text-[#F8AD1E] group-hover:underline font-semibold shrink-0">
                        Xem chi tiết →
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={(e) => handleLike(e, wish)}
                    disabled={isLiking || isLiked}
                    className={`min-h-[30px] absolute top-2 right-2 flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-baloo font-bold border transition active:scale-90 shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E] ${
                      isLiked
                        ? 'bg-[#B11E31]/50 text-[#FDE68A] border-[#F8AD1E]/50'
                        : 'bg-[#0E2240] hover:bg-[#166138]/75 text-[#FDE68A] border-[#EED6BB]/20'
                    }`}
                    title={isLiked ? 'Đã thả tim' : 'Thả tim'}
                    aria-label={isLiked ? `Đã thả tim (${wish.likes})` : `Thả tim lời chúc (${wish.likes})`}
                  >
                    <Heart
                      className={`w-3 h-3 text-[#F8AD1E] ${
                        wish.likes > 0 || isLiked ? 'fill-[#F8AD1E]' : ''
                      }`}
                      aria-hidden="true"
                    />
                    <span className="tabular-nums">{wish.likes}</span>
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

