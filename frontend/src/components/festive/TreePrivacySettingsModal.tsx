'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Shield, KeyRound, Copy, Check, Lock, Unlock, X, Paintbrush, Ban, UserX, Snowflake } from 'lucide-react';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { RemotePlayerMeta } from '@/hooks/useMultiplayer';
import { ButtonSnowCap } from './FestiveSnowDecor';

interface TreePrivacySettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  tree: any;
  currentAccessCode?: string | null;
  currentPrivacyMode?: 'open' | 'approval_required';
  snowballModeEnabled?: boolean;
  onToggleSnowballMode?: (enabled: boolean) => void;
  playersMeta?: RemotePlayerMeta[];
  onSetDecoratorPermission?: (userId: string, allowed: boolean) => void;
  onKickPlayer?: (userId: string, ban: boolean) => void;
  onSettingsUpdated?: (newCode: string, newMode: 'open' | 'approval_required') => void;
}

export function TreePrivacySettingsModal({
  isOpen,
  onClose,
  tree,
  currentAccessCode,
  currentPrivacyMode = 'open',
  snowballModeEnabled = false,
  onToggleSnowballMode,
  playersMeta = [],
  onSetDecoratorPermission,
  onKickPlayer,
  onSettingsUpdated,
}: TreePrivacySettingsModalProps) {
  const [privacyMode, setPrivacyMode] = useState<'open' | 'approval_required'>(currentPrivacyMode);
  const [accessCode, setAccessCode] = useState<string>(currentAccessCode || 'XMAS-2026');
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmBanUserId, setConfirmBanUserId] = useState<string | null>(null);
  const backdropMouseDownRef = useRef(false);

  // Sync modal fields whenever parent state changes or dialog opens
  useEffect(() => {
    if (isOpen) {
      setPrivacyMode(currentPrivacyMode);
      setAccessCode(currentAccessCode || 'XMAS-2026');
      setConfirmBanUserId(null);
    }
  }, [isOpen, currentPrivacyMode, currentAccessCode]);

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

  if (!isOpen) return null;

  const handleCopyCode = () => {
    if (typeof navigator !== 'undefined') {
      navigator.clipboard.writeText(accessCode);
      setCopiedCode(true);
      toast.success('Đã sao chép Mã Phòng!');
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  const handleCopyInviteLink = () => {
    if (typeof window !== 'undefined') {
      const url = `${window.location.origin}/playground/${tree.slug}?code=${encodeURIComponent(accessCode)}`;
      navigator.clipboard.writeText(url);
      setCopiedLink(true);
      toast.success('Đã sao chép Liên kết Mời kèm mã!');
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const handleSave = async () => {
    if (!tree?.id) return;
    try {
      setSaving(true);
      const normalizedCode = accessCode.trim().toUpperCase();
      await api.updateTreeMultiplayerSettings(tree.id, {
        privacyMode,
        isPrivate: privacyMode === 'approval_required',
        accessCode: normalizedCode,
      });
      toast.success('Đã lưu cài đặt phòng!');
      onSettingsUpdated?.(normalizedCode, privacyMode);
      onClose();
    } catch (err: any) {
      toast.error(err.message || 'Không thể lưu cài đặt');
    } finally {
      setSaving(false);
    }
  };

  const otherPlayers = playersMeta.filter((p) => !p.isHost);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-modal-title"
      data-hud="true"
      onMouseDown={(e) => {
        backdropMouseDownRef.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        if (backdropMouseDownRef.current && e.target === e.currentTarget) {
          onClose();
        }
      }}
      style={{ overscrollBehavior: 'contain' }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#040A16]/85 overflow-hidden overscroll-contain animate-fadeIn"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md bg-[#0E2240] border border-[#F8AD1E]/55 rounded-xl shadow-[0_18px_40px_rgba(4,10,22,0.9)] text-[#EED6BB]"
      >
        <ButtonSnowCap variant="icicle" ornament="holly" />

        <div
          style={{ overscrollBehavior: 'contain' }}
          className="max-h-[85dvh] overflow-y-auto overscroll-contain p-5 sm:p-6"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cài đặt phòng"
            className="absolute top-4 right-4 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#EED6BB]/70 hover:text-[#EED6BB] hover:bg-[#040A16]/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>

          <div className="flex items-center gap-2.5 mb-5 pr-8">
            <div className="p-2.5 rounded-lg bg-[#F8AD1E]/15 border border-[#F8AD1E]/30 text-[#F8AD1E]">
              <Shield className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h3 id="privacy-modal-title" className="text-base font-bold text-[#EED6BB]">
                Quản Lý Phòng &amp; Quyền Riêng Tư
              </h3>
              <p className="text-xs text-[#EED6BB]/75">
                Kiểm soát người tham gia và hoạt động quanh cây
              </p>
            </div>
          </div>

          {/* 1. MÃ PHÒNG */}
          <div className="mb-4 p-3.5 rounded-xl bg-[#040A16]/80 border border-[#EED6BB]/15">
            <label htmlFor="privacy-access-code-input" className="block text-xs font-semibold text-[#F8AD1E] mb-2 flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Mã Tham Gia Phòng</span>
            </label>
            <div className="flex items-center gap-2">
              <input
                id="privacy-access-code-input"
                type="text"
                value={accessCode}
                onChange={(e) => setAccessCode(e.target.value.toUpperCase())}
                className="flex-1 min-h-[40px] px-3 py-2 rounded-lg bg-[#0E2240] border border-[#EED6BB]/25 focus:border-[#F8AD1E] text-[#EED6BB] font-mono uppercase text-sm font-bold tracking-wider outline-none"
              />
              <button
                type="button"
                onClick={handleCopyCode}
                aria-label="Sao chép mã phòng"
                className="min-w-[40px] min-h-[40px] p-2.5 rounded-lg bg-[#F8AD1E]/15 hover:bg-[#F8AD1E]/25 border border-[#F8AD1E]/35 text-[#F8AD1E] transition-colors flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
                title="Sao chép mã phòng"
              >
                {copiedCode ? <Check className="w-4 h-4 text-[#166138]" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
            <button
              type="button"
              onClick={handleCopyInviteLink}
              className="mt-2.5 w-full min-h-[38px] py-2 px-3 rounded-lg bg-[#0E2240] hover:bg-[#143059] text-xs text-[#EED6BB] font-medium flex items-center justify-center gap-2 transition-colors border border-[#EED6BB]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5 text-[#F8AD1E]" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5 text-[#F8AD1E]" aria-hidden="true" />}
              <span>Sao chép liên kết mời (tự điền mã)</span>
            </button>
          </div>

          {/* 2. CHẾ ĐỘ THAM GIA (RADIO GROUP) */}
          <fieldset className="space-y-2.5 mb-4">
            <legend className="block text-xs font-semibold text-[#EED6BB]/85 mb-1">
              Chế độ tiếp nhận người chơi
            </legend>

            <label
              className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors focus-within:ring-2 focus-within:ring-[#F8AD1E] ${
                privacyMode === 'open'
                  ? 'bg-[#166138]/30 border-[#166138] text-[#EED6BB]'
                  : 'bg-[#040A16]/70 border-[#EED6BB]/15 text-[#EED6BB]/75 hover:border-[#EED6BB]/30'
              }`}
            >
              <input
                type="radio"
                name="tree-privacy-mode"
                value="open"
                checked={privacyMode === 'open'}
                onChange={() => setPrivacyMode('open')}
                className="sr-only"
              />
              <div
                className={`p-2 rounded-lg shrink-0 ${
                  privacyMode === 'open' ? 'bg-[#166138] text-[#EED6BB]' : 'bg-[#0E2240] text-[#EED6BB]/55'
                }`}
              >
                <Unlock className="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#EED6BB] flex items-center gap-2">
                  Mở Tự Do
                  {privacyMode === 'open' && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#166138] text-[#EED6BB]">
                      Đang chọn
                    </span>
                  )}
                </p>
                <p className="text-[11px] text-[#EED6BB]/70 mt-0.5 leading-relaxed">
                  Bất kỳ ai có Mã phòng đều có thể bước vào sân chơi 3D ngay.
                </p>
              </div>
            </label>

            <label
              className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors focus-within:ring-2 focus-within:ring-[#F8AD1E] ${
                privacyMode === 'approval_required'
                  ? 'bg-[#F8AD1E]/15 border-[#F8AD1E]/70 text-[#EED6BB]'
                  : 'bg-[#040A16]/70 border-[#EED6BB]/15 text-[#EED6BB]/75 hover:border-[#EED6BB]/30'
              }`}
            >
              <input
                type="radio"
                name="tree-privacy-mode"
                value="approval_required"
                checked={privacyMode === 'approval_required'}
                onChange={() => setPrivacyMode('approval_required')}
                className="sr-only"
              />
              <div
                className={`p-2 rounded-lg shrink-0 ${
                  privacyMode === 'approval_required'
                    ? 'bg-[#F8AD1E] text-[#091810]'
                    : 'bg-[#0E2240] text-[#EED6BB]/55'
                }`}
              >
                <Lock className="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#EED6BB] flex items-center gap-2">
                  Riêng Tư (Cần Chủ Cây Duyệt)
                  {privacyMode === 'approval_required' && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#F8AD1E] text-[#091810] font-bold">
                      Đang chọn
                    </span>
                  )}
                </p>
                <p className="text-[11px] text-[#EED6BB]/70 mt-0.5 leading-relaxed">
                  Khách mới phải chờ bạn nhấn Cho phép mới được bước vào phòng.
                </p>
              </div>
            </label>
          </fieldset>

          {/* 3. CHẾ ĐỘ NÉM & LĂN TUYẾT */}
          <div className="mb-4 p-3 rounded-xl bg-[#040A16]/80 border border-[#EED6BB]/15 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="p-2 rounded-lg bg-[#0E2240] border border-[#F8AD1E]/30 text-[#F8AD1E] shrink-0">
                <Snowflake className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#EED6BB]">Chế độ Lăn &amp; Ném Tuyết</p>
                <p className="text-[11px] text-[#EED6BB]/65">
                  Cho phép lăn cầu tuyết (giữ R + W) và ném tuyết vui nhộn
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={snowballModeEnabled}
              onClick={() => onToggleSnowballMode?.(!snowballModeEnabled)}
              className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E] ${
                snowballModeEnabled
                  ? 'bg-[#166138] text-[#EED6BB] border border-[#EED6BB]/25'
                  : 'bg-[#0E2240] text-[#EED6BB]/75 border border-[#EED6BB]/20 hover:text-[#EED6BB]'
              }`}
            >
              {snowballModeEnabled ? 'Đang bật' : 'Đang tắt'}
            </button>
          </div>

          {/* 4. BẠN BÈ TRONG PHÒNG */}
          <div className="mb-5 p-3.5 rounded-xl bg-[#040A16]/80 border border-[#EED6BB]/15">
            <p className="text-xs font-semibold text-[#F8AD1E] mb-2 flex items-center gap-1.5">
              <Paintbrush className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Bạn bè trong phòng ({otherPlayers.length})</span>
            </p>
            {otherPlayers.length === 0 ? (
              <p className="text-[11px] text-[#EED6BB]/65">
                Chưa có bạn bè nào đang trực tuyến để cấp quyền trang trí hoặc quản lý.
              </p>
            ) : (
              <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                {otherPlayers.map((p) => {
                  const isConfirmingBan = confirmBanUserId === p.userId;
                  return (
                    <div
                      key={p.socketId}
                      className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg bg-[#0E2240]/90 border border-[#EED6BB]/15"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-[#EED6BB] truncate">{p.displayName}</p>
                        {isConfirmingBan && (
                          <p className="text-[10px] text-[#F8AD1E] mt-0.5">
                            Chặn vĩnh viễn người này khỏi phòng?
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {isConfirmingBan ? (
                          <>
                            <button
                              type="button"
                              onClick={() => setConfirmBanUserId(null)}
                              className="min-h-[34px] px-2.5 py-1 rounded-lg bg-[#040A16] border border-[#EED6BB]/25 text-[11px] font-semibold text-[#EED6BB]"
                            >
                              Hủy
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onKickPlayer?.(p.userId, true);
                                setConfirmBanUserId(null);
                              }}
                              className="min-h-[34px] px-2.5 py-1 rounded-lg bg-[#B11E31] hover:bg-[#971828] text-[11px] font-bold text-[#EED6BB]"
                            >
                              Xác nhận chặn
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => onSetDecoratorPermission?.(p.userId, !p.canDecorate)}
                              className={`min-h-[34px] px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                                p.canDecorate
                                  ? 'bg-[#166138] text-[#EED6BB] border border-[#EED6BB]/25'
                                  : 'bg-[#040A16] text-[#EED6BB]/80 hover:text-[#EED6BB] border border-[#EED6BB]/15'
                              }`}
                              title="Cấp hoặc thu hồi quyền trang trí sân chơi"
                            >
                              {p.canDecorate ? '✓ Được trang trí' : '+ Trang trí'}
                            </button>
                            <button
                              type="button"
                              onClick={() => onKickPlayer?.(p.userId, false)}
                              aria-label={`Mời ${p.displayName} rời phòng`}
                              className="min-w-[34px] min-h-[34px] p-1.5 rounded-lg bg-[#F8AD1E]/15 hover:bg-[#F8AD1E]/30 text-[#F8AD1E] flex items-center justify-center"
                              title="Mời rời phòng"
                            >
                              <UserX className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmBanUserId(p.userId)}
                              aria-label={`Chặn vĩnh viễn ${p.displayName}`}
                              className="min-w-[34px] min-h-[34px] p-1.5 rounded-lg bg-[#B11E31]/20 hover:bg-[#B11E31]/40 text-[#EED6BB] flex items-center justify-center"
                              title="Chặn vĩnh viễn khỏi phòng"
                            >
                              <Ban className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* NÚT LƯU */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 min-h-[42px] py-2.5 px-4 rounded-lg bg-[#040A16] hover:bg-[#040A16]/80 border border-[#EED6BB]/20 text-xs font-semibold text-[#EED6BB] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="flex-1 min-h-[42px] py-2.5 px-4 rounded-lg bg-[#F8AD1E] hover:bg-[#ffc043] disabled:opacity-50 text-[#091810] font-bold text-xs shadow-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EED6BB]"
            >
              {saving ? 'Đang lưu...' : 'Lưu Thay Đổi'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

