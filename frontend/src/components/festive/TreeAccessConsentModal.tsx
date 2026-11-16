'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { ShieldCheck, KeyRound, AlertCircle, ArrowLeft, Trees } from 'lucide-react';
import { ButtonSnowCap } from './FestiveSnowDecor';

interface TreeAccessConsentModalProps {
  isOpen: boolean;
  tree: any;
  status: 'idle' | 'waiting_approval' | 'waiting_host_offline' | 'joined' | 'rejected';
  entryError?: string | null;
  onCancelWaiting?: () => void;
  onRequestEntry: (accessCode: string, consent: boolean) => void;
  onOpenAuthModal?: () => void;
}

export function TreeAccessConsentModal({
  isOpen,
  tree,
  status,
  entryError,
  onCancelWaiting,
  onRequestEntry,
  onOpenAuthModal,
}: TreeAccessConsentModalProps) {
  const router = useRouter();
  const { user } = useAuth();

  const [accessCode, setAccessCode] = useState('');
  const [consentAgreed, setConsentAgreed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Đọc mã cây từ query param URL nếu có (?code=...)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const codeParam = urlParams.get('code');
      if (codeParam) {
        setAccessCode(codeParam.toUpperCase());
      }
    }
  }, []);

  useEffect(() => {
    if (entryError || status !== 'idle') {
      setIsSubmitting(false);
    }
  }, [entryError, status]);

  if (!isOpen || status === 'joined') return null;

  const isCommunity = tree?.slug === 'community';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!consentAgreed || isSubmitting) return;
    setIsSubmitting(true);
    onRequestEntry(accessCode.trim().toUpperCase(), consentAgreed);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="consent-modal-title"
      data-hud="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#040A16]/85 animate-fadeIn"
    >
      <div className="relative w-full max-w-md bg-[#0E2240] border border-[#F8AD1E]/55 rounded-xl p-6 sm:p-7 shadow-[0_18px_40px_rgba(4,10,22,0.9)] text-[#EED6BB]">
        <ButtonSnowCap variant="icicle" ornament="holly" />

        {/* 1. MÀN HÌNH CHỜ DUYỆT (WAITING APPROVAL) */}
        {status === 'waiting_approval' && (
          <div className="text-center py-4">
            <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-[#F8AD1E]/15 border border-[#F8AD1E]/45 flex items-center justify-center text-2xl">
              🔔
            </div>
            <h3 id="consent-modal-title" className="text-lg font-bold text-[#F8AD1E] mb-2">
              Đang Chờ Chủ Cây Phê Duyệt
            </h3>
            <p className="text-sm text-[#EED6BB]/85 mb-5 leading-relaxed">
              Yêu cầu của bạn đã được gửi đến chủ cây{' '}
              <strong className="text-[#EED6BB]">&ldquo;{tree?.title}&rdquo;</strong>. Vui lòng giữ trang này trong giây lát.
            </p>
            <div className="flex items-center justify-center gap-2 text-xs text-[#EED6BB]/80 mb-6">
              <span className="w-2 h-2 rounded-full bg-[#166138] ring-2 ring-[#F8AD1E]/60 animate-pulse" aria-hidden="true" />
              Chủ cây đang trực tuyến trong phòng
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5">
              {onCancelWaiting && (
                <button
                  type="button"
                  onClick={onCancelWaiting}
                  className="flex-1 min-h-[42px] py-2.5 px-4 rounded-lg bg-[#040A16] hover:bg-[#040A16]/80 border border-[#EED6BB]/25 text-xs font-semibold text-[#EED6BB] transition-colors flex items-center justify-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Hủy & Nhập Lại</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => router.push('/')}
                className="flex-1 min-h-[42px] py-2.5 px-4 rounded-lg bg-[#166138] hover:bg-[#1b7443] border border-[#EED6BB]/20 text-xs font-bold text-[#EED6BB] transition-colors flex items-center justify-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
              >
                <Trees className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Về Trang Chủ</span>
              </button>
            </div>
          </div>
        )}

        {/* 2. MÀN HÌNH CHỦ CÂY OFFLINE */}
        {status === 'waiting_host_offline' && (
          <div className="text-center py-3">
            <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-[#040A16]/80 border border-[#F8AD1E]/35 flex items-center justify-center text-2xl">
              🌙
            </div>
            <h3 id="consent-modal-title" className="text-lg font-bold text-[#EED6BB] mb-2">
              Chủ Cây Hiện Đang Vắng Mặt
            </h3>
            <p className="text-xs text-[#EED6BB]/80 mb-6 leading-relaxed">
              Cây thông này đang bật chế độ duyệt thành viên và chủ cây hiện không trực tuyến. Bạn có thể ghé cây chung ở trang chủ để gửi lời chúc nhé.
            </p>
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => router.push('/')}
                className="w-full min-h-[42px] py-2.5 px-4 rounded-lg bg-[#B11E31] hover:bg-[#971828] border border-[#EED6BB]/20 font-bold text-sm text-[#EED6BB] shadow-lg transition-colors flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
              >
                <Trees className="w-4 h-4" aria-hidden="true" />
                <span>Về Cây Chung Trang Chủ</span>
              </button>
              <div className="flex items-center gap-2">
                {onCancelWaiting && (
                  <button
                    type="button"
                    onClick={onCancelWaiting}
                    className="flex-1 min-h-[40px] py-2 text-xs text-[#EED6BB]/80 hover:text-[#EED6BB] rounded-lg border border-[#EED6BB]/15 bg-[#040A16]/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
                  >
                    Quay lại nhập mã
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => router.push('/')}
                  className="flex-1 min-h-[40px] py-2 text-xs text-[#EED6BB]/70 hover:text-[#EED6BB] rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
                >
                  Về Trang Chủ
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 3. MÀN HÌNH BỊ TỪ CHỐI */}
        {status === 'rejected' && (
          <div className="text-center py-4">
            <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-[#B11E31]/20 border border-[#B11E31]/50 flex items-center justify-center text-2xl">
              ⛔
            </div>
            <h3 id="consent-modal-title" className="text-lg font-bold text-[#EED6BB] mb-2">
              Yêu Cầu Tham Gia Chưa Được Chấp Nhận
            </h3>
            <p className="text-xs text-[#EED6BB]/80 mb-6 leading-relaxed">
              Chủ cây thông hiện chưa thể tiếp nhận thêm người chơi vào phòng lúc này.
            </p>
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => router.push('/')}
                className="w-full min-h-[42px] py-2.5 px-4 rounded-lg bg-[#F8AD1E] hover:bg-[#ffc043] text-[#091810] font-bold text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EED6BB]"
              >
                Về Cây Chung Trang Chủ
              </button>
              {onCancelWaiting && (
                <button
                  type="button"
                  onClick={onCancelWaiting}
                  className="w-full min-h-[40px] py-2 text-xs text-[#EED6BB]/75 hover:text-[#EED6BB] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
                >
                  Thử lại với mã khác
                </button>
              )}
            </div>
          </div>
        )}

        {/* 4. FORM NHẬP MÃ CÂY & XÁC NHẬN HIỂN THỊ TÊN NHÂN VẬT (IDLE) */}
        {status === 'idle' && (
          <div>
            <div className="text-center mb-5">
              <div className="inline-flex p-2.5 rounded-xl bg-[#F8AD1E]/15 border border-[#F8AD1E]/35 text-2xl mb-2.5 shadow-lg">
                🎄
              </div>
              <h2 id="consent-modal-title" className="text-lg sm:text-xl font-bold text-[#EED6BB] tracking-wide">
                Tham Gia Không Gian Giáng Sinh 3D
              </h2>
              <p className="text-xs text-[#F8AD1E]/90 mt-1">
                Không gian: <span className="font-semibold text-[#EED6BB]">{tree?.title || 'Cây Noel'}</span>
              </p>
            </div>

            {!user ? (
              <div className="p-4 rounded-xl bg-[#040A16]/85 border border-[#F8AD1E]/35 text-[#EED6BB] text-xs mb-3 text-center">
                <AlertCircle className="w-6 h-6 mx-auto mb-2 text-[#F8AD1E]" aria-hidden="true" />
                <p className="font-bold mb-1 text-sm">Cần Đăng Nhập Tài Khoản</p>
                <p className="text-[#EED6BB]/80 mb-4 leading-relaxed">
                  Hãy đăng nhập để hiển thị tên nhân vật 3D và lưu những thiệp chúc bạn treo trên cây.
                </p>
                <button
                  type="button"
                  onClick={onOpenAuthModal}
                  className="w-full min-h-[42px] py-2.5 rounded-lg bg-[#F8AD1E] text-[#091810] font-bold hover:bg-[#ffc043] transition-colors shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EED6BB]"
                >
                  Đăng Nhập / Tạo Tài Khoản
                </button>
                <button
                  type="button"
                  onClick={() => router.push('/')}
                  className="mt-2.5 w-full min-h-[38px] py-2 rounded-lg text-xs text-[#EED6BB]/75 hover:text-[#EED6BB] transition-colors"
                >
                  Hoặc về Trang Chủ
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {!isCommunity && (
                  <div>
                    <label
                      htmlFor="tree-access-code-input"
                      className="block text-xs font-semibold text-[#F8AD1E] mb-1.5 flex items-center gap-1.5"
                    >
                      <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Mã Tham Gia Cây Thông</span>
                    </label>
                    <input
                      id="tree-access-code-input"
                      type="text"
                      placeholder="VD: XMAS-8821"
                      value={accessCode}
                      onChange={(e) => setAccessCode(e.target.value.toUpperCase())}
                      className="w-full min-h-[42px] px-3.5 py-2 rounded-lg bg-[#040A16] border border-[#EED6BB]/25 focus:border-[#F8AD1E] text-[#EED6BB] font-mono uppercase tracking-wider text-sm placeholder-[#EED6BB]/35 outline-none transition-colors"
                      required
                    />
                    <p className="text-[11px] text-[#EED6BB]/65 mt-1">
                      Nhập mã 8 ký tự do chủ cây gửi kèm liên kết mời.
                    </p>
                  </div>
                )}

                {/* Khung xem trước thông tin hiển thị trong phòng 3D */}
                <div className="p-3 rounded-xl bg-[#040A16]/75 border border-[#EED6BB]/15">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#0E2240] border border-[#F8AD1E]/45 flex items-center justify-center overflow-hidden shrink-0">
                      {user.avatarUrl ? (
                        <img src={user.avatarUrl} alt={user.displayName} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-lg" aria-hidden="true">🎅</span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-[#EED6BB] truncate flex items-center gap-1.5">
                        {user.displayName || user.username}
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#F8AD1E]/20 text-[#F8AD1E] font-semibold">
                          Nhân vật của bạn
                        </span>
                      </p>
                      <p className="text-[11px] text-[#EED6BB]/65">
                        Tên và ảnh đại diện sẽ hiển thị trên đầu nhân vật 3D
                      </p>
                    </div>
                  </div>
                </div>

                {/* Hộp kiểm xác nhận rõ ràng, không tick sẵn */}
                <label className="flex items-start gap-2.5 cursor-pointer text-xs text-[#EED6BB]/85 hover:text-[#EED6BB] transition-colors">
                  <input
                    type="checkbox"
                    checked={consentAgreed}
                    onChange={(e) => setConsentAgreed(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded border-[#EED6BB]/35 bg-[#040A16] accent-[#F8AD1E] focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
                  />
                  <span className="leading-relaxed">
                    Tôi đồng ý hiển thị Tên nhân vật và Ảnh đại diện cho chủ cây cùng mọi người trong phòng 3D.
                  </span>
                </label>

                {entryError && (
                  <div
                    role="alert"
                    className="p-2.5 rounded-lg bg-[#B11E31]/20 border border-[#B11E31]/55 text-xs text-[#EED6BB] flex items-center gap-2"
                  >
                    <AlertCircle className="w-4 h-4 text-[#F8AD1E] shrink-0" aria-hidden="true" />
                    <span>{entryError}</span>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => router.push('/')}
                    className="sm:w-1/3 min-h-[42px] py-2.5 px-3 rounded-lg bg-[#040A16] hover:bg-[#040A16]/80 border border-[#EED6BB]/20 text-xs font-semibold text-[#EED6BB]/80 hover:text-[#EED6BB] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
                  >
                    Thoát
                  </button>
                  <button
                    type="submit"
                    disabled={!consentAgreed || isSubmitting}
                    className="sm:w-2/3 min-h-[42px] py-2.5 px-4 rounded-lg bg-[#166138] hover:bg-[#1b7443] disabled:opacity-45 disabled:cursor-not-allowed border border-[#EED6BB]/20 text-[#EED6BB] font-bold text-xs shadow-lg transition-colors flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
                  >
                    <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                    <span>{isSubmitting ? 'Đang Kết Nối...' : 'Đồng Ý & Vào Sân Chơi'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

