'use client';

import React from 'react';
import { Check, X, ShieldAlert } from 'lucide-react';
import { sound } from '@/lib/sound';
import { ButtonSnowCap } from './FestiveSnowDecor';

interface HostApprovalHUDProps {
  requests: any[];
  onApprove: (guestUserId: string) => void;
  onReject: (guestUserId: string) => void;
}

export function HostApprovalHUD({ requests, onApprove, onReject }: HostApprovalHUDProps) {
  if (!requests || requests.length === 0) return null;

  const currentRequest = requests[0];
  const guest = currentRequest.guestUser;

  const handleApprove = () => {
    try {
      sound.playCelebration();
    } catch {}
    onApprove(guest.id);
  };

  const handleReject = () => {
    onReject(guest.id);
  };

  return (
    <div
      role="region"
      aria-live="polite"
      aria-label="Yêu cầu tham gia cây thông"
      data-hud="true"
      className="fixed top-20 left-3 right-3 sm:left-auto sm:right-6 sm:w-96 z-40 animate-slideDown"
    >
      <div className="relative bg-[#0E2240] border border-[#F8AD1E]/65 rounded-xl p-4 shadow-[0_14px_32px_rgba(4,10,22,0.85)] text-[#EED6BB]">
        <ButtonSnowCap variant="icicle" ornament="holly" />

        {/* Tiêu đề & Counter */}
        <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-[#EED6BB]/20">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#F8AD1E] animate-pulse" aria-hidden="true" />
            <h4 className="text-xs font-baloo font-bold uppercase tracking-wider text-[#F8AD1E] flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
              Yêu Cầu Vào Cây Thông
            </h4>
          </div>
          {requests.length > 1 && (
            <span className="text-[11px] px-2 py-0.5 rounded-lg bg-[#0D3B22] text-[#F8AD1E] font-baloo font-bold border border-[#F8AD1E]/40">
              +{requests.length - 1} đang chờ
            </span>
          )}
        </div>

        {/* Thông tin người xin vào */}
        <div className="flex items-center gap-3 mb-4">
          <div className="w-11 h-11 rounded-full bg-[#040A16] border-2 border-[#F8AD1E]/55 flex items-center justify-center overflow-hidden shrink-0 shadow-md">
            {guest.avatarUrl ? (
              <img src={guest.avatarUrl} alt={guest.displayName} className="w-full h-full object-cover" />
            ) : (
              <span className="text-xl" aria-hidden="true">🎅</span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-baloo font-bold text-[#EED6BB] truncate">{guest.displayName}</p>
            <p className="text-xs text-[#EED6BB]/80 truncate">
              Muốn tham gia không gian cây của bạn
            </p>
          </div>
        </div>

        {/* Nút hành động */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleReject}
            className="flex-1 min-h-[40px] py-2 px-3 rounded-lg bg-[#040A16] hover:bg-[#941828] border border-[#B11E31]/65 text-xs font-baloo font-bold text-[#EED6BB] shadow-[inset_0_1px_0_rgba(248,250,252,0.3)] transition-colors flex items-center justify-center gap-1.5 cursor-pointer active:translate-y-[1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Từ chối</span>
          </button>
          <button
            type="button"
            onClick={handleApprove}
            className="flex-1 min-h-[40px] py-2 px-3 rounded-lg bg-[#166138] hover:bg-[#0D3B22] border border-[#EED6BB]/30 hover:border-[#F8AD1E] text-xs font-baloo font-bold text-[#EED6BB] shadow-[inset_0_2px_0_rgba(248,250,252,0.5),0_8px_18px_rgba(4,10,22,0.55)] transition-colors flex items-center justify-center gap-1.5 cursor-pointer active:translate-y-[1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
          >
            <Check className="w-3.5 h-3.5 text-[#F8AD1E]" aria-hidden="true" />
            <span>Cho phép</span>
          </button>
        </div>
      </div>
    </div>
  );
}

