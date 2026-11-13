'use client';

import { useState, useEffect, useRef, useCallback } from 'react';

interface UseIdleTimerOptions {
  timeoutMs?: number;
  disabled?: boolean;
}

export function useIdleTimer({ timeoutMs = 3500, disabled = false }: UseIdleTimerOptions = {}) {
  const [isIdle, setIsIdle] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const resetTimer = useCallback(() => {
    if (disabled) {
      setIsIdle(false);
      return;
    }

    setIsIdle(false);

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    timerRef.current = setTimeout(() => {
      // Don't go idle if user is actively typing in an input or textarea
      const activeEl = typeof document !== 'undefined' ? document.activeElement : null;
      const isInputFocused =
        activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA');

      if (!isInputFocused) {
        setIsIdle(true);
      }
    }, timeoutMs);
  }, [disabled, timeoutMs]);

  useEffect(() => {
    if (disabled) {
      setIsIdle(false);
      if (timerRef.current) clearTimeout(timerRef.current);
      return;
    }

    const events = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'wheel', 'pointermove'];

    const handleActivity = () => {
      resetTimer();
    };

    events.forEach((evt) => {
      window.addEventListener(evt, handleActivity, { passive: true });
    });

    // Initial timer
    resetTimer();

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      events.forEach((evt) => {
        window.removeEventListener(evt, handleActivity);
      });
    };
  }, [disabled, resetTimer]);

  return { isIdle, resetTimer };
}

