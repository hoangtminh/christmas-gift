'use client';

import * as React from 'react';

export type ButtonVariant = 'utility' | 'secondary' | 'primary' | 'gold' | 'ghost';
export type ButtonSize = 'default' | 'sm' | 'icon';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  utility:
    'bg-[#0E2240] hover:bg-[#166138] text-[#EED6BB] hover:text-[#F8AD1E] border border-[#EED6BB]/30 hover:border-[#F8AD1E] shadow-[inset_0_2px_0_rgba(248,250,252,0.52),0_8px_18px_rgba(4,10,22,0.72)]',
  secondary:
    'bg-[#166138] hover:bg-[#0D3B22] text-[#EED6BB] border border-[#F8AD1E]/65 shadow-[inset_0_2px_0_rgba(248,250,252,0.55),0_8px_18px_rgba(4,10,22,0.72)]',
  primary:
    'bg-[#B11E31] hover:bg-[#941828] text-[#EED6BB] border border-[#EED6BB]/30 hover:border-[#F8AD1E] shadow-[inset_0_2px_0_rgba(248,250,252,0.55),0_8px_18px_rgba(4,10,22,0.72)]',
  gold:
    'bg-[#F8AD1E] hover:bg-[#FBBF24] text-[#0D3B22] border border-[#EED6BB]/45 shadow-[inset_0_2px_0_rgba(248,250,252,0.6),0_8px_18px_rgba(4,10,22,0.72)]',
  ghost:
    'bg-[#040A16] hover:bg-[#166138]/60 text-[#EED6BB] border border-[#EED6BB]/20 hover:border-[#F8AD1E]/60',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  default: 'min-h-[40px] px-3.5 py-2 text-xs',
  sm: 'min-h-[32px] px-2.5 py-1 text-[11px]',
  icon: 'w-9 h-9 p-0',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = '', variant = 'utility', size = 'default', type = 'button', ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg font-baloo font-bold transition-colors cursor-pointer active:translate-y-[1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E] disabled:pointer-events-none disabled:opacity-50 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    />
  ),
);
Button.displayName = 'Button';

