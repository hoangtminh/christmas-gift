'use client';

import React, { useState, useEffect, useRef } from 'react';
import { X, Copy, Check, Share2, QrCode, Sparkles, ExternalLink } from 'lucide-react';
import QRCode from 'qrcode';
import {
  ButtonSnowCap,
  HangingBauble,
  HangingCandyCane,
} from './FestiveSnowDecor';
import { toast } from 'sonner';

interface ShareTreeModalProps {
  isOpen: boolean;
  onClose: () => void;
  treeTitle: string;
  shareUrl: string;
}

export function ShareTreeModal({
  isOpen,
  onClose,
  treeTitle,
  shareUrl,
}: ShareTreeModalProps) {
  const [copied, setCopied] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const backdropMouseDownRef = useRef(false);

  // Close on Escape key per Modern Web Guidance dialog standards
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!shareUrl) return;
    QRCode.toDataURL(shareUrl, {
      width: 280,
      margin: 2,
      color: {
        dark: '#040A16',
        light: '#EED6BB',
      },
      errorCorrectionLevel: 'M',
    })
      .then((url) => setQrDataUrl(url))
      .catch((err) => console.error('Failed to generate QR code', err));
  }, [shareUrl]);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success('Đã sao chép liên kết vào bộ nhớ tạm!');
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error('Không thể sao chép liên kết');
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: `🎄 ${treeTitle} • Không Gian Giáng Sinh 3D`,
          text: `Ghé thăm ${treeTitle} và cùng treo thiệp ước nguyện Giáng Sinh ${new Date().getFullYear()} với mình nhé!`,
          url: shareUrl,
        });
      } catch (err: any) {
        if (err.name !== 'AbortError') {
          handleCopy();
        }
      }
    } else {
      handleCopy();
    }
  };

  return (
    <div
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
        aria-labelledby="share-tree-heading"
        className="relative w-full max-w-sm bg-[#0E2240] border border-[#EED6BB]/30 rounded-xl shadow-2xl text-center overflow-visible animate-scale-in text-[#EED6BB]"
        onClick={(e) => e.stopPropagation()}
      >
        <ButtonSnowCap variant="icicle" ornament="holly" />
        <HangingBauble size="md" color="#B11E31" delay="0.2s" className="hidden sm:block absolute top-full left-6" />
        <HangingCandyCane size="md" flip delay="0.5s" className="hidden sm:block absolute top-full right-6" />

        {/* Clipped Decorative Festive Glow Backdrops */}
        <div aria-hidden="true" className="absolute inset-0 overflow-hidden rounded-xl pointer-events-none">
          <div className="absolute -top-12 -left-12 w-36 h-36 bg-[#B11E31]/20 rounded-full blur-2xl" />
          <div className="absolute -bottom-12 -right-12 w-36 h-36 bg-[#166138]/30 rounded-full blur-2xl" />
        </div>

        <div
          style={{ overscrollBehavior: 'contain' }}
          className="relative z-10 max-h-[88dvh] overflow-y-auto p-6 overscroll-contain custom-scrollbar"
        >
          {/* Close Button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ chia sẻ"
            className="absolute top-3 right-3 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[#EED6BB]/75 hover:text-[#EED6BB] hover:bg-white/10 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>

          {/* Header Icon */}
          <div className="mx-auto w-12 h-12 rounded-lg bg-[#166138]/80 border border-[#EED6BB]/25 flex items-center justify-center mb-3 text-2xl shadow-lg">
            <span aria-hidden="true">🎁</span>
          </div>

          <h2 id="share-tree-heading" className="font-baloo text-base font-extrabold text-[#EED6BB] mb-1 flex items-center justify-center gap-1.5">
            <span>Chia Sẻ Cây Thông Noel</span>
            <Sparkles className="w-4 h-4 text-[#F8AD1E]" aria-hidden="true" />
          </h2>
          <p className="text-xs text-[#FDE68A] mb-4 line-clamp-1 font-medium">
            {treeTitle}
          </p>

          {/* QR Code Frame */}
          <div className="relative mx-auto w-52 h-52 p-2.5 rounded-lg bg-[#EED6BB] border-2 border-[#F8AD1E]/60 shadow-inner flex flex-col items-center justify-center group mb-4">
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt="Mã QR mở Cây Thông Noel"
                className="w-full h-full object-contain rounded"
              />
            ) : (
              <div className="flex flex-col items-center justify-center text-[#0E2240]/70 text-xs">
                <QrCode className="w-8 h-8 motion-safe:animate-pulse mb-1" aria-hidden="true" />
                <span>Đang tạo mã QR...</span>
              </div>
            )}
            <div className="absolute -bottom-2.5 px-2.5 py-0.5 rounded-full bg-[#0E2240] border border-[#F8AD1E]/50 text-xs font-baloo font-semibold text-[#FDE68A] flex items-center gap-1 shadow-md">
              <QrCode className="w-3 h-3" aria-hidden="true" />
              <span>Quét bằng Camera</span>
            </div>
          </div>

          {/* Share Link Copy Field */}
          <div className="flex items-center gap-1.5 p-1.5 bg-[#071124]/90 border border-[#EED6BB]/25 rounded-lg mb-4 mt-5">
            <input
              type="text"
              readOnly
              value={shareUrl}
              aria-label="Liên kết chia sẻ cây thông"
              className="flex-1 min-w-0 bg-transparent px-2 py-1 text-xs text-[#EED6BB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E] rounded truncate font-mono select-all"
            />
            <button
              type="button"
              onClick={handleCopy}
              className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-baloo font-extrabold transition flex items-center gap-1 cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E] ${
                copied
                  ? 'bg-[#166138] text-[#EED6BB] border border-[#EED6BB]/30'
                  : 'bg-[#F8AD1E] hover:brightness-105 text-[#091810]'
              }`}
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Đã chép</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sao chép</span>
                </>
              )}
            </button>
          </div>

          {/* Action Buttons: Native Share & Socials */}
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={handleNativeShare}
              className="relative w-full min-h-[44px] py-2.5 px-4 rounded-lg bg-gradient-to-b from-[#B11E31] to-[#941828] hover:brightness-110 text-[#EED6BB] font-baloo font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg border border-[#EED6BB]/30 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
            >
              <ButtonSnowCap variant="puffy" ornament="holly" />
              <Share2 className="w-4 h-4 text-[#FDE68A]" aria-hidden="true" />
              <span>Gửi Thiệp Mời Cho Bạn Bè</span>
            </button>

            <div className="flex items-center justify-center gap-2 pt-1 text-xs text-[#EED6BB]/80">
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#071124]/85 hover:bg-[#166138]/60 text-[#EED6BB] transition flex items-center gap-1.5 border border-[#EED6BB]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
              >
                <span>Facebook</span>
                <ExternalLink className="w-3 h-3 text-[#F8AD1E]" aria-hidden="true" />
              </a>
              <a
                href={`https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(
                  `🎄 Ghé thăm ${treeTitle} và cùng treo ước nguyện Giáng sinh nhé!`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#071124]/85 hover:bg-[#166138]/60 text-[#EED6BB] transition flex items-center gap-1.5 border border-[#EED6BB]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
              >
                <span>Telegram</span>
                <ExternalLink className="w-3 h-3 text-[#F8AD1E]" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
