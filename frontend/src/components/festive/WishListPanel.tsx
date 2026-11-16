'use client';

import React, { useState, useMemo } from 'react';
import {
  Menu,
  X,
  Search,
  Heart,
  MapPin,
  Send,
} from 'lucide-react';
import { WishItem } from '@/components/3d/WishOrnaments';
import { api } from '@/lib/api';
import { sound } from '@/lib/sound';
import { toast } from 'sonner';

interface WishListPanelProps {
  isOpen: boolean;
  onToggle: () => void;
  wishes: WishItem[];
  onSelectWish: (wish: WishItem) => void;
  onOpenCardStudio: () => void;
  onLikeUpdate: (wishId: string, newLikes: number) => void;
  onFocusWish?: (wish: WishItem) => void;
}

export function WishListPanel({
  isOpen,
  onToggle,
  wishes,
  onSelectWish,
  onOpenCardStudio,
  onLikeUpdate,
  onFocusWish,
}: WishListPanelProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [likingIds, setLikingIds] = useState<Record<string, boolean>>({});

  // Helper to extract recipient and clean message
  const getWishDisplay = (wish: WishItem) => {
    // Check if message starts with "Gửi: [Người nhận]\n[Nội dung]"
    const match = wish.message.match(/^(?:Gửi|Tới|To)\s*:\s*([^\n\r]+)(?:[\n\r]+([\s\S]*))?$/i);
    if (match) {
      return {
        recipient: match[1].trim(),
        message: (match[2] || '').trim(),
      };
    }
    // Check single line "Gửi [Ai]: [Lời chúc]"
    const match2 = wish.message.match(/^(?:Gửi|Tới|To)\s+([A-Za-zÀ-ỹ0-9\s]{2,25}):\s*([\s\S]*)$/i);
    if (match2) {
      return {
        recipient: match2[1].trim(),
        message: match2[2].trim(),
      };
    }

    return {
      recipient: 'Người Yêu Thương',
      message: wish.message,
    };
  };

  // Filter wishes by search query
  const filteredWishes = useMemo(() => {
    if (!searchTerm.trim()) return wishes;
    const q = searchTerm.toLowerCase();
    return wishes.filter((w) => {
      const info = getWishDisplay(w);
      return (
        w.author.toLowerCase().includes(q) ||
        w.message.toLowerCase().includes(q) ||
        info.recipient.toLowerCase().includes(q) ||
        (w.theme && w.theme.toLowerCase().includes(q))
      );
    });
  }, [wishes, searchTerm]);

  // Handle like button directly from card
  const handleLike = async (e: React.MouseEvent, wish: WishItem) => {
    e.stopPropagation();
    if (likingIds[wish.id]) return;

    try {
      setLikingIds((prev) => ({ ...prev, [wish.id]: true }));
      const updated = await api.likeWish(wish.id);
      onLikeUpdate(wish.id, updated.likes);
      sound.playLikePop();
      toast.success(`Đã thả tim cho lời chúc của ${wish.isAnonymous ? 'Người bạn giấu mặt' : wish.author}!`);
    } catch (err: any) {
      toast.error('Không thể thả tim: ' + err.message);
    } finally {
      setLikingIds((prev) => ({ ...prev, [wish.id]: false }));
    }
  };

  const handleZoomTo3D = (e: React.MouseEvent, wish: WishItem) => {
    e.stopPropagation();
    if (onFocusWish) {
      onFocusWish(wish);
    } else {
      onSelectWish(wish);
    }
  };

  return (
    <>
      {/* Backdrop for mobile */}
      {isOpen && (
        <div
          onClick={onToggle}
          className="fixed inset-0 z-30 bg-[#040A16]/75 md:hidden animate-fade-in"
        />
      )}

      {/* Main Left Panel Drawer */}
      <aside
        className={`fixed top-0 left-0 bottom-0 z-40 w-full sm:w-[380px] bg-[#0E2240] border-r border-[#F8AD1E]/35 shadow-2xl flex flex-col transition-transform duration-300 ease-out select-none ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Top Header: Hamburger & Search Bar */}
        <div className="p-4 border-b border-white/10 flex items-center gap-2.5 bg-black/20">
          <button
            onClick={onToggle}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/15 text-gray-300 hover:text-white border border-white/10 transition shrink-0"
            title="Đóng / Thu gọn danh sách thiệp"
          >
            <Menu className="w-4 h-4 text-christmas-gold-light" />
          </button>

          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Tìm người nhận, lời chúc..."
              className="w-full pl-9 pr-3 py-2 bg-white/5 border border-white/15 rounded-xl text-xs text-white placeholder-gray-400 focus:outline-none focus:border-christmas-gold/50 focus:ring-1 focus:ring-christmas-gold/30 transition"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        {/* Wishes List Count Badge */}
        <div className="px-4 py-2 border-b border-white/5 flex items-center justify-between text-[11px] text-gray-400 bg-white/[0.02]">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Tổng cộng <strong className="text-white">{wishes.length}</strong> lời chúc Noel</span>
          </div>
          {searchTerm && (
            <span className="text-christmas-gold-light">
              Tìm thấy {filteredWishes.length} kết quả
            </span>
          )}
        </div>

        {/* Scrollable Card List */}
        <div className="flex-1 overflow-y-auto p-3.5 space-y-3 custom-scrollbar">
          {filteredWishes.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-center p-6 text-gray-400">
              <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-2xl mb-3">
                💌
              </div>
              <p className="text-xs font-semibold text-white mb-1">
                {searchTerm ? 'Không tìm thấy thiệp nào phù hợp' : 'Chưa có thiệp chúc nào'}
              </p>
              <p className="text-[11px] text-gray-400">
                {searchTerm
                  ? 'Hãy thử tìm kiếm với từ khóa khác'
                  : 'Hãy là người đầu tiên viết thiệp chúc lên cây!'}
              </p>
            </div>
          ) : (
            filteredWishes.map((wish) => {
              const info = getWishDisplay(wish);
              return (
                <div
                  key={wish.id}
                  onClick={() => onSelectWish(wish)}
                  className="group relative bg-[#0e1722]/85 hover:bg-[#131f2e] border border-white/10 hover:border-amber-400/40 rounded-2xl p-3.5 transition-all duration-200 shadow-lg cursor-pointer hover:shadow-amber-900/20 hover:-translate-y-0.5"
                >
                  {/* Header: Recipient & Like Button */}
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-1.5 truncate">
                      <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
                      <span className="text-xs font-bold text-amber-200 truncate">
                        Gửi: {info.recipient}
                      </span>
                    </div>

                    {/* Like Button */}
                    <button
                      onClick={(e) => handleLike(e, wish)}
                      className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-[11px] font-semibold transition active:scale-90 shrink-0"
                      title="Thả tim cho lời chúc này"
                    >
                      <Heart
                        className={`w-3 h-3 text-rose-400 ${
                          (wish.likes || 0) > 0 ? 'fill-rose-400' : ''
                        } ${likingIds[wish.id] ? 'animate-ping' : ''}`}
                      />
                      <span>{wish.likes || 0}</span>
                    </button>
                  </div>

                  {/* Message Body */}
                  <p className="text-xs text-gray-300 font-normal leading-relaxed line-clamp-3 mb-3 italic">
                    "{info.message || wish.message}"
                  </p>

                  {/* Footer: Author & Phóng to 3D Action */}
                  <div className="flex items-center justify-between pt-2 border-t border-white/5 text-[11px]">
                    <span className="text-gray-400 truncate max-w-[150px]">
                      Từ: <strong className="text-gray-200">{wish.isAnonymous ? 'Người giấu mặt' : wish.author}</strong>
                    </span>

                    <button
                      onClick={(e) => handleZoomTo3D(e, wish)}
                      className="flex items-center gap-1 text-amber-300 hover:text-amber-200 hover:underline font-semibold transition"
                      title="Phóng to đến quả châu lời chúc này trên cây 3D"
                    >
                      <MapPin className="w-3 h-3 text-amber-400" />
                      <span>Phóng to 3D</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Bottom Sticky Action: Glowing Gradient Button */}
        <div className="p-4 border-t border-white/10 bg-black/30">
          <button
            onClick={() => {
              onToggle(); // Close drawer on mobile if needed
              onOpenCardStudio();
            }}
            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-red-600 via-rose-500 to-amber-500 hover:from-red-500 hover:to-amber-400 text-white font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl shadow-red-900/50 border border-white/20 transition active:scale-98"
          >
            <Send className="w-3.5 h-3.5" />
            <span>+ Viết Thiệp Mới Lên Cây</span>
          </button>
        </div>
      </aside>
    </>
  );
}
