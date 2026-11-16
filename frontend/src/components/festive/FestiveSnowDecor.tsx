'use client';

import React from 'react';

/**
 * 1. TÚI TUYẾT ĐỌNG TRÊN CÁC NÚT BẤM, CARD VÀ MODAL
 * Hỗ trợ 3 biến thể:
 * - 'icicle': Tuyết dày kèm giọt băng tan (cho CTA chính, modal, panel lớn)
 * - 'puffy': Hai ụ tuyết xốp mềm mại (cho Countdown, button phụ, pill điều hướng)
 * - 'corner': Mảng tuyết bám góc gọn (cho nút icon / nút hẹp)
 */
export function ButtonSnowCap({
  variant = 'icicle',
  ornament = 'none',
  className = '',
}: {
  variant?: 'icicle' | 'puffy' | 'corner';
  ornament?: 'holly' | 'none';
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`absolute -top-[7px] inset-x-1 pointer-events-none select-none z-20 ${className}`}
    >
      {variant === 'icicle' && (
        <svg
          viewBox="0 0 240 20"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
          className="w-full h-4 sm:h-[18px] drop-shadow-[0_2px_3px_rgba(4,10,22,0.45)]"
        >
          <path
            d="M4 9C4 4.5 16 2 34 2C56 2 72 6 98 5C124 4 146 1.5 174 3.5C198 5 218 2.5 234 5.5C237 7 238 10 236 13.5C234 16 230 18.5 227 18.5C224 18.5 222 12.5 216 12C209 11.5 207 16.5 203 16.5C199 16.5 196 10.5 186 10C172 9.5 160 13.5 144 11C128 8.5 116 14 100 11C84 8 72 13 58 11C44 9 36 16.5 31 16.5C26 16.5 24 10.5 18 11.5C12 12.5 10 18 7 18C4 18 4 12 4 9Z"
            fill="#DBEAFE"
          />
          <path
            d="M5 7.5C5 3.5 17 1.2 35 1.2C56 1.2 72 5 98 4C124 3 146 0.8 174 2.5C198 4 218 2 233 4.5C236 6 237 8.5 235 11.5C233 13.5 230 16 227 16C224 16 222 10.5 216 10C209 9.5 207 14 203 14C199 14 196 8.5 186 8C172 7.5 160 11 144 9C128 7 116 12 100 9C84 6 72 11 58 9C44 7 36 14 31 14C26 14 24 8.5 18 9.5C12 10.5 10 15.5 7 15.5C4.5 15.5 5 10 5 7.5Z"
            fill="#FFFFFF"
          />
          <circle cx="15" cy="17" r="1.4" fill="#FFFFFF" />
          <circle cx="221" cy="16" r="1.3" fill="#FFFFFF" />
        </svg>
      )}

      {variant === 'puffy' && (
        <svg
          viewBox="0 0 240 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
          className="w-full h-3.5 sm:h-4 drop-shadow-[0_2px_2px_rgba(4,10,22,0.4)]"
        >
          <path
            d="M3 8C3 4 14 1.5 32 1.5C50 1.5 62 4.5 78 5C90 5.5 100 3.5 108 6C112 7.5 109 10 101 10C90 10 80 8 68 9.5C56 11 46 8 34 9.5C22 11 16 14.5 11 14.5C6 14.5 6 10 3 8Z"
            fill="#DBEAFE"
          />
          <path
            d="M4 6.8C4 3 15 0.8 32 0.8C50 0.8 62 3.5 78 4C90 4.5 99 2.8 106 5C110 6.2 108 8.5 100 8.5C89 8.5 79 6.8 68 8C56 9.2 46 6.8 34 8C22 9.2 16 12.2 11 12.2C7 12.2 7 8.5 4 6.8Z"
            fill="#FFFFFF"
          />
          <path
            d="M142 6.5C152 3.5 168 1.5 188 1.5C208 1.5 224 3.5 234 7.5C238 9 238 14 233 14C229 14 227 9.5 219 9.5C208 9.5 198 12.5 188 11.5C178 10.5 168 7.5 156 8.5C146 9.2 138 8.5 142 6.5Z"
            fill="#DBEAFE"
          />
          <path
            d="M144 5.5C153 2.5 169 0.8 188 0.8C207 0.8 223 2.5 233 6.2C237 7.5 237 12 232 12C228 12 226 8 218 8C207 8 197 10.5 188 9.8C178 9 168 6.5 156 7.2C146 7.8 140 7.2 144 5.5Z"
            fill="#FFFFFF"
          />
        </svg>
      )}

      {variant === 'corner' && (
        <svg
          viewBox="0 0 120 14"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
          className="w-full h-3 sm:h-3.5 drop-shadow-[0_1px_2px_rgba(4,10,22,0.45)]"
        >
          <path
            d="M2 8C2 3.5 10 1.5 26 1.5C44 1.5 60 4 82 4.5C96 5 106 3.5 114 6C118 7.2 117 10 112 10C102 10 92 7.5 76 8.5C60 9.5 44 7 28 9.5C14 11.5 10 13.5 6 13.5C3 13.5 2 10.5 2 8Z"
            fill="#DBEAFE"
          />
          <path
            d="M3 6.5C3 2.5 11 0.8 26 0.8C44 0.8 60 3 82 3.5C95 4 105 2.5 113 4.8C116 5.8 115 8.2 111 8.2C101 8.2 91 6 76 7C60 8 44 5.8 28 7.8C14 9.5 10 11.5 6 11.5C3.5 11.5 3 8.8 3 6.5Z"
            fill="#FFFFFF"
          />
        </svg>
      )}

      {/* Optional Festive Berry & Holly Accent tucked cleanly at corner */}
      {ornament === 'holly' && (
        <svg
          width="40"
          height="30"
          viewBox="0 0 22 17"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="absolute -top-1 -right-3 drop-shadow-sm"
        >
          <ellipse cx="7.5" cy="8.5" rx="5.2" ry="2.4" transform="rotate(-24 7.5 8.5)" fill="#166138" />
          <ellipse cx="14.5" cy="9" rx="5.2" ry="2.4" transform="rotate(22 14.5 9)" fill="#166138" />
          <circle cx="10.8" cy="6.2" r="2.5" fill="#D92B42" />
          <circle cx="13.2" cy="9.4" r="2.1" fill="#B11E31" />
          <circle cx="8.6" cy="9.6" r="1.9" fill="#B11E31" />
          <circle cx="10.1" cy="5.5" r="0.7" fill="#FFFFFF" />
        </svg>
      )}
    </div>
  );
}

/**
 * 2. VẬT DỤNG TRANG TRÍ TREO LỦNG LẲNG (Tất Noel, Kẹo Gậy, Quả Châu, Chuông Vàng)
 */
export function HangingStocking({
  className = '',
  delay = '0s',
  flip = false,
  size = 'md',
}: {
  className?: string;
  delay?: string;
  flip?: boolean;
  size?: 'sm' | 'md';
}) {
  const w = size === 'sm' ? 38 : 52;
  const h = size === 'sm' ? 54 : 74;
  return (
    <div
      aria-hidden="true"
      className={`origin-top motion-safe:animate-swing select-none pointer-events-none ${className}`}
      style={{ animationDelay: delay }}
    >
      <svg
        width={w}
        height={h}
        viewBox="0 0 44 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`drop-shadow-[0_4px_8px_rgba(0,0,0,0.48)] ${flip ? '-scale-x-100' : ''}`}
      >
        <line x1="22" y1="0" x2="22" y2="14" stroke="#F8AD1E" strokeWidth="2.2" strokeLinecap="butt" />
        <circle cx="22" cy="13" r="2.5" fill="#F8AD1E" />
        <path
          d="M13 18H31V39C31 44 38 45 38 51C38 56 33 59 26 59H16C11 59 8 55 8 50C8 46 13 43 13 38V18Z"
          fill="#B11E31"
          stroke="#7A1320"
          strokeWidth="1.2"
        />
        <path d="M8 50C8 55 11 59 16 59H18C18 53 14 49 9 48C8.3 48.6 8 49.3 8 50Z" fill="#EED6BB" />
        <path d="M31 44.5C35 45.5 38 47.5 38 51C38 55 34.5 58 29.5 58.8C29 53 30 48 31 44.5Z" fill="#F8AD1E" />
        <rect x="10" y="13" width="24" height="10" rx="5" fill="#FFFFFF" stroke="#EED6BB" strokeWidth="1.2" />
        <circle cx="14" cy="22" r="3" fill="#FFFFFF" />
        <circle cx="22" cy="22.5" r="3.2" fill="#FFFFFF" />
        <circle cx="30" cy="22" r="3" fill="#FFFFFF" />
        <ellipse cx="26" cy="17" rx="3.5" ry="1.8" transform="rotate(-25 26 17)" fill="#166138" />
        <ellipse cx="30" cy="18" rx="3.5" ry="1.8" transform="rotate(20 30 18)" fill="#166138" />
        <circle cx="28" cy="18" r="1.8" fill="#B11E31" />
      </svg>
    </div>
  );
}

export function HangingCandyCane({
  className = '',
  delay = '0.5s',
  flip = false,
  size = 'md',
}: {
  className?: string;
  delay?: string;
  flip?: boolean;
  size?: 'sm' | 'md';
}) {
  const w = size === 'sm' ? 34 : 46;
  const h = size === 'sm' ? 52 : 68;
  return (
    <div
      aria-hidden="true"
      className={`origin-top motion-safe:animate-swing-slow select-none pointer-events-none ${className}`}
      style={{ animationDelay: delay }}
    >
      <svg
        width={w}
        height={h}
        viewBox="0 0 40 62"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`drop-shadow-[0_4px_8px_rgba(0,0,0,0.48)] ${flip ? '-scale-x-100' : ''}`}
      >
        <line x1="20" y1="0" x2="20" y2="12" stroke="#F8AD1E" strokeWidth="2" strokeLinecap="butt" />
        <path
          d="M24 54V23C24 17.5 19.5 13 14 13C8.5 13 4 17.5 4 23V26"
          stroke="#FFFFFF"
          strokeWidth="7.5"
          strokeLinecap="round"
        />
        <path
          d="M24 54V23C24 17.5 19.5 13 14 13C8.5 13 4 17.5 4 23V26"
          stroke="#B11E31"
          strokeWidth="7.5"
          strokeLinecap="butt"
          strokeDasharray="5 5"
        />
        <path d="M17 29L10 24V34L17 29Z" fill="#166138" />
        <path d="M25 29L32 24V34L25 29Z" fill="#166138" />
        <circle cx="21" cy="29" r="3" fill="#F8AD1E" />
      </svg>
    </div>
  );
}

export function HangingBauble({
  className = '',
  delay = '0.2s',
  color = '#B11E31',
  size = 'md',
}: {
  className?: string;
  delay?: string;
  color?: '#B11E31' | '#166138' | '#F8AD1E';
  size?: 'sm' | 'md';
}) {
  const w = size === 'sm' ? 32 : 44;
  const h = size === 'sm' ? 46 : 62;
  return (
    <div
      aria-hidden="true"
      className={`origin-top motion-safe:animate-swing select-none pointer-events-none ${className}`}
      style={{ animationDelay: delay }}
    >
      <svg
        width={w}
        height={h}
        viewBox="0 0 36 52"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="drop-shadow-[0_4px_8px_rgba(0,0,0,0.5)]"
      >
        <line x1="18" y1="0" x2="18" y2="14" stroke="#F8AD1E" strokeWidth="1.8" />
        <rect x="14" y="13" width="8" height="5" rx="1.2" fill="#F8AD1E" />
        <circle cx="18" cy="31" r="13.5" fill={color} stroke="#EED6BB" strokeWidth="1" strokeOpacity="0.45" />
        <ellipse cx="13.5" cy="25.5" rx="3.5" ry="2" transform="rotate(-30 13.5 25.5)" fill="#FFFFFF" fillOpacity="0.55" />
        <path d="M6.5 31C10 34 26 34 29.5 31" stroke="#F8AD1E" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.85" />
      </svg>
    </div>
  );
}

export function HangingGoldBell({
  className = '',
  delay = '0.8s',
  size = 'md',
}: {
  className?: string;
  delay?: string;
  size?: 'sm' | 'md';
}) {
  const w = size === 'sm' ? 32 : 44;
  const h = size === 'sm' ? 48 : 64;
  return (
    <div
      aria-hidden="true"
      className={`origin-top motion-safe:animate-swing-slow select-none pointer-events-none ${className}`}
      style={{ animationDelay: delay }}
    >
      <svg
        width={w}
        height={h}
        viewBox="0 0 36 54"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="drop-shadow-[0_4px_8px_rgba(0,0,0,0.48)]"
      >
        <line x1="18" y1="0" x2="18" y2="12" stroke="#F8AD1E" strokeWidth="1.8" />
        <ellipse cx="13" cy="13.5" rx="5" ry="2.2" transform="rotate(-24 13 13.5)" fill="#166138" />
        <ellipse cx="23" cy="13.5" rx="5" ry="2.2" transform="rotate(24 23 13.5)" fill="#166138" />
        <circle cx="18" cy="14" r="2.2" fill="#D92B42" />
        <path
          d="M11 33C11 22.5 14 17 18 17C22 17 25 22.5 25 33L29 38H7L11 33Z"
          fill="#F8AD1E"
          stroke="#92400E"
          strokeWidth="1.2"
        />
        <circle cx="18" cy="41.5" r="3" fill="#B45309" />
      </svg>
    </div>
  );
}

/**
 * 3. TUYẾT ĐỌNG GÓC NAVBAR & DẢI BĂNG TUYẾT + ĐỒ TRANG TRÍ TREO DỌC NAVBAR
 * Giữ ở tầng z-0 (nền dưới nút bấm z-10) và kích thước gọn trên mobile để không che phủ nút
 */
export function NavbarSnowAndOrnaments() {
  return (
    <>
      {/* Corner Snowdrifts tucked strictly underneath nav content (z-0, bold visual presence) */}
      <div aria-hidden="true" className="absolute -top-0.5 -left-0.5 z-0 pointer-events-none select-none">
        <svg
          viewBox="0 0 180 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-32 sm:w-44 md:w-56 h-auto drop-shadow-[0_3px_6px_rgba(0,0,0,0.45)] opacity-95"
        >
          <path
            d="M0 0H180C170 9 156 12 142 10C128 8 118 18 102 20C88 22 76 14 62 22C48 30 34 33 20 31C10 29 5 40 0 38V0Z"
            fill="#DBEAFE"
          />
          <path
            d="M0 0H174C164 7 152 10 138 8C124 6 114 15 98 17C84 19 72 12 58 19C44 26 30 29 18 27C8 25 4 35 0 33V0Z"
            fill="#FFFFFF"
          />
          <circle cx="14" cy="39" r="2" fill="#FFFFFF" />
          <circle cx="44" cy="29" r="1.8" fill="#FFFFFF" />
        </svg>
      </div>

      <div aria-hidden="true" className="absolute -top-0.5 -right-0.5 z-0 pointer-events-none select-none">
        <svg
          viewBox="0 0 180 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-32 sm:w-44 md:w-56 h-auto drop-shadow-[0_3px_6px_rgba(0,0,0,0.45)] opacity-95 -scale-x-100"
        >
          <path
            d="M0 0H180C170 9 156 12 142 10C128 8 118 18 102 20C88 22 76 14 62 22C48 30 34 33 20 31C10 29 5 40 0 38V0Z"
            fill="#DBEAFE"
          />
          <path
            d="M0 0H174C164 7 152 10 138 8C124 6 114 15 98 17C84 19 72 12 58 19C44 26 30 29 18 27C8 25 4 35 0 33V0Z"
            fill="#FFFFFF"
          />
          <circle cx="14" cy="39" r="2" fill="#FFFFFF" />
          <circle cx="44" cy="29" r="1.8" fill="#FFFFFF" />
        </svg>
      </div>

      {/* Bottom Navbar Frost Wave + Hanging Stockings, Candy Canes, Baubles & Bells */}
      <div
        aria-hidden="true"
        className="absolute top-full left-0 right-0 pointer-events-none select-none z-10 overflow-visible"
      >
        <svg
          viewBox="0 0 1440 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
          className="w-full h-4 sm:h-5 drop-shadow-[0_3px_6px_rgba(1,3,8,0.65)]"
        >
          <path
            d="M0 0H1440V8C1405 15 1370 6 1335 13C1300 20 1265 8 1230 12C1195 16 1160 22 1125 11C1090 5 1055 16 1020 12C985 8 950 18 915 13C880 7 845 17 810 11C775 6 740 19 705 12C670 5 635 16 600 12C565 8 530 19 495 12C460 6 425 16 390 11C355 6 320 18 285 12C250 6 215 17 180 12C145 7 110 18 75 11C40 5 18 14 0 10V0Z"
            fill="#DBEAFE"
          />
          <path
            d="M0 0H1440V5C1400 10 1355 4 1310 8.5C1265 13 1220 4.5 1175 9C1130 13.5 1085 4 1040 8C995 12 950 3.5 905 9C860 14 815 4 770 8C725 12 680 3.5 635 9C590 14 545 4 500 8C455 12 410 3.5 365 8.5C320 13 275 4.5 230 8.5C185 12 140 4 95 8C50 11.5 22 4.5 0 7V0Z"
            fill="#FFFFFF"
          />
        </svg>

        {/* Hanging Ornaments Row below Navbar — anchored at top=0 (exact bottom edge of navbar) */}
        <div className="absolute top-0 inset-x-0 z-10 pointer-events-none">
          <div className="max-w-7xl mx-auto px-2 sm:px-6 flex items-start justify-between">
            <div className="flex items-start gap-4 sm:gap-10">
              <HangingStocking delay="0s" size="sm" className="sm:hidden" />
              <HangingStocking delay="0s" size="md" className="hidden sm:block" />
              <HangingCandyCane className="hidden sm:block" delay="0.6s" size="sm" />
            </div>
            <HangingBauble className="hidden lg:block" delay="0.3s" color="#F8AD1E" size="md" />
            <HangingGoldBell className="hidden lg:block" delay="0.9s" size="md" />
            <HangingStocking className="hidden xl:block" delay="1.2s" flip size="md" />
            <div className="flex items-start gap-4 sm:gap-10">
              <HangingCandyCane className="hidden sm:block" delay="0.4s" flip size="sm" />
              <HangingBauble delay="0.7s" color="#166138" size="sm" className="sm:hidden" />
              <HangingBauble delay="0.7s" color="#166138" size="md" className="hidden sm:block" />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

