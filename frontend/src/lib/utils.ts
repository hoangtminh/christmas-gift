import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Safely exits active browser Pointer Lock and optionally resets custom cursor styles.
 */
export function releasePointerLock(resetCursor = false): void {
  if (typeof document === 'undefined') return;
  if (document.pointerLockElement) {
    try {
      document.exitPointerLock?.();
    } catch {}
  }
  if (resetCursor && document.body) {
    document.body.style.cursor = '';
  }
}

