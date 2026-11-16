'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Bell, CheckCheck, ShieldCheck, X } from 'lucide-react';
import { useNotifications, NotificationItem } from '@/hooks/useNotifications';
import { ButtonSnowCap } from './FestiveSnowDecor';

export function NotificationCenter({ onSelectWishId }: { onSelectWishId?: (wishId: string) => void }) {
  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    requestPushPermission,
    pushStatus,
  } = useNotifications();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close on click outside or Escape
  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleNotificationClick = async (item: NotificationItem) => {
    if (!item.isRead) {
      await markAsRead(item.id);
    }
    if (item.wishId && onSelectWishId) {
      onSelectWishId(item.wishId);
    }
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={containerRef}>
      {/* Bell Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={
          unreadCount > 0
            ? `Hộp thư thông báo (${unreadCount} chưa đọc)`
            : 'Mở hộp thư thông báo'
        }
        aria-expanded={isOpen}
        className="relative min-w-[40px] min-h-[40px] p-2 rounded-lg bg-[#0E2240]/90 hover:bg-[#166138] text-[#EED6BB] hover:text-[#F8AD1E] border border-[#EED6BB]/30 transition flex items-center justify-center shadow-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
        title="Thông báo thiệp mới"
      >
        <Bell
          className={`w-4.5 h-4.5 transition-colors ${
            unreadCount > 0 ? 'text-[#F8AD1E]' : 'text-[#EED6BB]'
          }`}
          aria-hidden="true"
        />
        {unreadCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-[20px] px-1 rounded-full bg-[#B11E31] text-[#EED6BB] text-[11px] font-baloo font-bold flex items-center justify-center border border-[#EED6BB]/40 shadow">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {/* Responsive Hearth Dropdown Menu */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="Hộp thư thông báo thiệp mới"
          className="fixed inset-x-3 top-16 sm:inset-auto sm:absolute sm:right-0 sm:top-full sm:mt-2 sm:w-96 bg-[#0E2240] border border-[#F8AD1E]/45 rounded-xl shadow-[0_18px_40px_rgba(4,10,22,0.92)] z-50 animate-fade-in overflow-visible text-[#EED6BB]"
        >
          <ButtonSnowCap variant="icicle" ornament="holly" />

          <div className="rounded-xl overflow-hidden">
            {/* Header */}
            <div className="px-3.5 py-3 border-b border-[#EED6BB]/15 flex items-center justify-between gap-2 bg-[#071124]/60">
              <div className="flex items-center gap-2 min-w-0">
                <Bell className="w-4 h-4 text-[#F8AD1E] shrink-0" aria-hidden="true" />
                <h2 className="font-baloo font-extrabold text-sm text-[#EED6BB] truncate">
                  Hộp Thư Giáng Sinh
                </h2>
                {unreadCount > 0 && (
                  <span className="text-xs px-2 py-0.5 rounded-md bg-[#B11E31]/80 text-[#EED6BB] font-bold shrink-0">
                    {unreadCount} mới
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={() => markAllAsRead()}
                    className="min-h-[34px] px-2.5 py-1 rounded-lg text-xs text-[#FDE68A] hover:bg-[#166138]/60 flex items-center gap-1 font-baloo font-bold transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
                  >
                    <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Đọc hết</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Đóng hộp thư thông báo"
                  className="min-w-[34px] min-h-[34px] flex items-center justify-center rounded-lg text-[#EED6BB]/75 hover:text-[#EED6BB] hover:bg-white/10 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Push Permission Banner */}
            {pushStatus !== 'granted' && (
              <div className="px-3.5 py-2.5 bg-[#166138]/40 border-b border-[#EED6BB]/15 flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 text-[#EED6BB]/90 min-w-0">
                  <ShieldCheck className="w-4 h-4 text-[#F8AD1E] shrink-0" aria-hidden="true" />
                  <span className="truncate">Nhận thông báo khi có thiệp chúc mới</span>
                </div>
                <button
                  type="button"
                  onClick={() => requestPushPermission()}
                  className="min-h-[32px] px-3 py-1 rounded-lg bg-[#B11E31] hover:bg-[#941828] text-[#EED6BB] font-baloo font-bold text-xs border border-[#EED6BB]/25 transition cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
                >
                  Bật
                </button>
              </div>
            )}

            {/* Notifications List */}
            <div className="max-h-72 overflow-y-auto divide-y divide-[#EED6BB]/10 custom-scrollbar">
              {notifications.length === 0 ? (
                <div className="py-8 px-4 text-center text-[#EED6BB]/75 text-xs space-y-1.5">
                  <p aria-hidden="true" className="text-2xl">❄️</p>
                  <p className="font-baloo font-bold text-sm text-[#EED6BB]">
                    Chưa có thông báo mới
                  </p>
                  <p className="text-xs text-[#EED6BB]/70 leading-relaxed">
                    Hãy chia sẻ liên kết cây thông tới bạn bè để nhận những tấm thiệp đầu tiên!
                  </p>
                </div>
              ) : (
                notifications.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNotificationClick(item)}
                    className={`w-full text-left p-3 text-xs transition cursor-pointer hover:bg-[#166138]/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#F8AD1E] ${
                      !item.isRead ? 'bg-[#B11E31]/15' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-baloo font-bold text-[#EED6BB] flex items-center gap-1.5 min-w-0">
                        {!item.isRead && (
                          <span aria-hidden="true" className="w-2 h-2 rounded-full bg-[#F8AD1E] shrink-0" />
                        )}
                        <span className="truncate">{item.title}</span>
                      </span>
                      <span className="text-xs text-[#EED6BB]/60 whitespace-nowrap shrink-0 tabular-nums">
                        {new Date(item.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    <p className="text-[#EED6BB]/80 mt-1 line-clamp-2 leading-relaxed">
                      {item.message}
                    </p>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

