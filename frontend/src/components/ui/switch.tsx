'use client';

import * as React from 'react';
import * as SwitchPrimitive from '@radix-ui/react-switch';

export const Switch = React.forwardRef<
  React.ElementRef<typeof SwitchPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SwitchPrimitive.Root>
>(({ className = '', ...props }, ref) => (
  <SwitchPrimitive.Root
    ref={ref}
    className={`peer inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border border-[#EED6BB]/30 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E] disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-[#166138] data-[state=checked]:border-[#F8AD1E] data-[state=unchecked]:bg-[#040A16] ${className}`}
    {...props}
  >
    <SwitchPrimitive.Thumb className="pointer-events-none block h-4 w-4 rounded-full bg-[#EED6BB] data-[state=checked]:bg-[#F8AD1E] shadow-lg ring-0 transition-transform data-[state=checked]:translate-x-4 data-[state=unchecked]:translate-x-0.5" />
  </SwitchPrimitive.Root>
));
Switch.displayName = SwitchPrimitive.Root.displayName;

