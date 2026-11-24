'use client';

import React, { useState, useRef, useEffect } from 'react';
import { X, Heart, Calendar, Sparkles, Download } from 'lucide-react';
import { WishItem } from '../3d/WishOrnaments';
import { api, API_ORIGIN } from '@/lib/api';
import { sound } from '@/lib/sound';
import {
  CARD_CANVAS_HEIGHT,
  CARD_CANVAS_WIDTH,
  drawCardPaperBase,
  renderWishTextOnExportCanvas,
} from '@/lib/cardPhotoCollage';
import {
  ButtonSnowCap,
  HangingBauble,
  HangingStocking,
} from './FestiveSnowDecor';
import { toast } from 'sonner';

interface WishDetailModalProps {
  wish: WishItem | null;
  onClose: () => void;
  onLikeUpdate?: (wishId: string, newLikes: number) => void;
}

export function WishDetailModal({ wish, onClose, onLikeUpdate }: WishDetailModalProps) {
  const [likes, setLikes] = useState(wish?.likes || 0);
  const [hasLiked, setHasLiked] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const backdropMouseDownRef = useRef(false);

  // Sync like count whenever a different wish ornament is selected
  useEffect(() => {
    setLikes(wish?.likes || 0);
    setHasLiked(false);
  }, [wish?.id, wish?.likes]);

  // Close on Escape key per Modern Web Guidance dialog standards
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && wish) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [wish, onClose]);

  if (!wish) return null;

  const handleDownloadCard = async () => {
    try {
      setDownloading(true);
      const fileStem = `thiep-giang-sinh-${wish.id.slice(0, 6)}`;

      // Nếu thiệp đã có ảnh xuất từ trình chỉnh sửa (CardStudio), tải đúng nguyên bản ảnh đó,
      // không bọc thêm nền hay khung/chữ phụ.
      if (wish.cardImageUrl) {
        const imgUrl = wish.cardImageUrl.startsWith('http')
          ? wish.cardImageUrl
          : `${API_ORIGIN}${wish.cardImageUrl}`;

        try {
          const response = await fetch(imgUrl, { mode: 'cors' });
          if (response.ok) {
            const blob = await response.blob();
            const mime = blob.type || '';
            const ext = mime.includes('webp')
              ? 'webp'
              : mime.includes('jpeg') || mime.includes('jpg')
                ? 'jpg'
                : 'png';
            const objectUrl = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.download = `${fileStem}.${ext}`;
            link.href = objectUrl;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
            toast.success('Đã tải đúng bản thiệp gốc về máy!');
            return;
          }
        } catch {
          // Tiếp tục fallback sang canvas đúng kích thước gốc nếu fetch bị chặn
        }

        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.referrerPolicy = 'no-referrer';
        const loaded = await new Promise<boolean>((resolve) => {
          img.onload = () => resolve(true);
          img.onerror = () => resolve(false);
          img.src = imgUrl;
        });

        if (loaded && img.naturalWidth > 0) {
          const canvas = document.createElement('canvas');
          canvas.width = img.naturalWidth;
          canvas.height = img.naturalHeight;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0);
            const link = document.createElement('a');
            link.download = `${fileStem}.png`;
            link.href = canvas.toDataURL('image/png');
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            toast.success('Đã tải đúng bản thiệp gốc về máy!');
            return;
          }
        }

        toast.error('Không thể tải tệp ảnh thiệp lúc này');
        return;
      }

      // Trường hợp lời chúc chỉ có chữ (không đính kèm ảnh thiệp): xuất đúng định dạng thiệp 960x600 của trình chỉnh sửa
      const canvas = document.createElement('canvas');
      canvas.width = CARD_CANVAS_WIDTH;
      canvas.height = CARD_CANVAS_HEIGHT;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      drawCardPaperBase(ctx, CARD_CANVAS_WIDTH, CARD_CANVAS_HEIGHT, 'cream-postcard');
      renderWishTextOnExportCanvas(ctx, CARD_CANVAS_WIDTH, CARD_CANVAS_HEIGHT, {
        recipient: '',
        message: wish.message,
        hasPhotos: false,
        layoutId: 'polaroid-scatter',
      });

      const link = document.createElement('a');
      link.download = `${fileStem}.png`;
      link.href = canvas.toDataURL('image/png');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success('Đã tải thiệp Giáng sinh về máy!');
    } catch (err) {
      toast.error('Không thể xuất thiệp: ' + String(err));
    } finally {
      setDownloading(false);
    }
  };

  const handleLike = async () => {
    if (hasLiked) return;
    setHasLiked(true);
    setLikes((prev) => prev + 1);
    sound.playBellChime();
    if (wish.id.startsWith('sample-')) return;
    try {
      const res = await api.likeWish(wish.id);
      if (res && typeof res.likes === 'number') {
        setLikes(res.likes);
        if (onLikeUpdate) onLikeUpdate(wish.id, res.likes);
      }
    } catch (e: any) {
      setHasLiked(false);
      setLikes((prev) => Math.max(0, prev - 1));
      toast.error(e?.message || 'Không thể thả tim lúc này');
    }
  };

  const formattedDate = new Date(wish.createdAt).toLocaleDateString('vi-VN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div
      data-modal-root="true"
      onMouseDown={(e) => {
        backdropMouseDownRef.current = (e.target === e.currentTarget);
      }}
      onClick={(e) => {
        if (backdropMouseDownRef.current && e.target === e.currentTarget) {
          onClose();
        }
      }}
      style={{ overscrollBehavior: 'contain' }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#040A16]/85 overflow-hidden overscroll-contain animate-fade-in"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="wish-detail-heading"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg bg-[#0E2240] border border-[#EED6BB]/30 rounded-xl shadow-2xl overflow-visible text-[#EED6BB]"
      >
        <ButtonSnowCap variant="icicle" ornament="holly" />
        <HangingStocking size="md" delay="0.25s" className="hidden sm:block absolute top-full right-6 z-20" />
        <HangingBauble size="md" color="#F8AD1E" delay="0.55s" className="hidden sm:block absolute top-full left-6 z-20" />

        {/* Clipped glow backdrop */}
        <div aria-hidden="true" className="absolute inset-0 overflow-hidden rounded-xl pointer-events-none">
          <div className="absolute top-0 right-0 w-48 h-48 bg-[#B11E31]/20 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-[#166138]/30 rounded-full blur-3xl" />
        </div>

        <div
          style={{ overscrollBehavior: 'contain' }}
          className="relative z-10 max-h-[88dvh] overflow-y-auto p-5 sm:p-6 overscroll-contain custom-scrollbar"
        >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#EED6BB]/15 gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span aria-hidden="true" className="text-2xl shrink-0">💌</span>
            <div className="min-w-0">
              <h2 id="wish-detail-heading" className="font-baloo font-extrabold text-[#EED6BB] text-base truncate">
                {wish.isAnonymous ? 'Lời chúc từ Người Giấu Mặt' : `Lời chúc từ ${wish.author}`}
              </h2>
              <p className="text-xs text-[#EED6BB]/70 flex items-center gap-1">
                <Calendar className="w-3 h-3 text-[#F8AD1E]" aria-hidden="true" />
                {formattedDate}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng lời chúc"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-[#EED6BB]/75 hover:text-[#EED6BB] hover:bg-white/10 transition cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Content Body */}
        <div className="mt-4 space-y-4">
          {/* Card Drawing Image (if exists) */}
          {wish.cardImageUrl && (
            <div className="relative rounded-lg overflow-hidden border border-[#EED6BB]/20 bg-[#040A16]/50 p-1">
              <img
                src={
                  wish.cardImageUrl.startsWith('http')
                    ? wish.cardImageUrl
                    : `${API_ORIGIN}${wish.cardImageUrl}`
                }
                alt="Thiệp vẽ và ảnh đính kèm Giáng sinh"
                referrerPolicy="no-referrer"
                crossOrigin="anonymous"
                className="w-full h-auto max-h-[260px] sm:max-h-[340px] object-contain rounded-xl mx-auto"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
            </div>
          )}

          {/* Message Text Quote */}
          <div className="p-4 rounded-lg bg-[#071124]/80 border border-[#EED6BB]/15 relative">
            <Sparkles className="w-4 h-4 text-[#F8AD1E] absolute -top-2 -left-2" aria-hidden="true" />
            <p className="text-sm md:text-base text-[#EED6BB] italic leading-relaxed whitespace-pre-wrap">
              &ldquo;{wish.message}&rdquo;
            </p>
          </div>

          {/* Footer Actions */}
          <div className="flex flex-wrap items-center justify-between pt-3 border-t border-[#EED6BB]/15 gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleLike}
                disabled={hasLiked}
                className={`min-h-[40px] flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-baloo font-bold transition cursor-pointer ${
                  hasLiked
                    ? 'bg-[#B11E31]/30 text-[#FDE68A] border border-[#F8AD1E]/50'
                    : 'bg-[#166138]/60 hover:bg-[#166138] text-[#EED6BB] border border-[#EED6BB]/25'
                }`}
              >
                <Heart className={`w-4 h-4 ${hasLiked ? 'fill-[#F8AD1E] text-[#F8AD1E]' : 'text-[#F8AD1E]'}`} aria-hidden="true" />
                <span>{likes}</span>
              </button>

              {/* Download Card Image */}
              <button
                type="button"
                onClick={handleDownloadCard}
                disabled={downloading}
                className="relative min-h-[40px] flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-baloo font-extrabold bg-[#F8AD1E] hover:brightness-105 text-[#091810] transition cursor-pointer active:scale-95 shadow-md"
                title="Tải ảnh thiệp Giáng sinh độ nét cao về máy"
              >
                <ButtonSnowCap variant="puffy" />
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{downloading ? 'Đang xuất...' : 'Tải Thiệp'}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] px-4 py-1.5 rounded-lg text-xs font-baloo font-bold bg-[#071124] hover:bg-[#166138]/60 text-[#EED6BB] border border-[#EED6BB]/25 transition cursor-pointer"
            >
              Đóng
            </button>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}

