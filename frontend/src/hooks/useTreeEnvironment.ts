'use client';

import { useState, useEffect, useCallback, useMemo, useRef, CSSProperties } from 'react';
import { LeftDockSpeedOption } from '@/context/TreeViewContext';

export interface TreeEnvironmentOptions {
  initialAutoRotate?: boolean;
  pauseIdleTimer?: boolean;
}

export interface TreeEnvironmentState {
  bgBrightness: number;
  setBgBrightness: (value: number) => void;
  snowDensity: LeftDockSpeedOption;
  setSnowDensity: (value: LeftDockSpeedOption) => void;
  autoRotate: boolean;
  setAutoRotate: (value: boolean) => void;
  toggleAutoRotate: () => void;
  bgStyle: CSSProperties;
  isIdle: boolean;
  hudClass: string;
}

export function useTreeEnvironment({
  initialAutoRotate = true,
  pauseIdleTimer = false,
}: TreeEnvironmentOptions = {}): TreeEnvironmentState {
  const [bgBrightness, setBgBrightnessState] = useState<number>(24);
  const [snowDensity, setSnowDensityState] = useState<LeftDockSpeedOption>('medium');
  const [autoRotate, setAutoRotate] = useState<boolean>(initialAutoRotate);
  const [isIdle, setIsIdle] = useState(false);
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    try {
      const savedBrightness = localStorage.getItem('christmas3d_bg_brightness');
      if (savedBrightness) {
        const val = Number(savedBrightness);
        if (!Number.isNaN(val) && val >= 15 && val <= 100) {
          setBgBrightnessState(val);
        }
      }
      const savedSnow = localStorage.getItem('christmas3d_snow_density') as LeftDockSpeedOption | null;
      if (savedSnow && ['off', 'light', 'medium', 'blizzard'].includes(savedSnow)) {
        setSnowDensityState(savedSnow);
      }
    } catch { }
  }, []);

  useEffect(() => {
    const resetIdle = () => {
      setIsIdle(false);
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      idleTimerRef.current = setTimeout(() => {
        if (!pauseIdleTimer) {
          setIsIdle(true);
        }
      }, 3500);
    };

    resetIdle();
    window.addEventListener('mousemove', resetIdle);
    window.addEventListener('pointerdown', resetIdle);
    window.addEventListener('touchstart', resetIdle);
    window.addEventListener('keydown', resetIdle);

    return () => {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      window.removeEventListener('mousemove', resetIdle);
      window.removeEventListener('pointerdown', resetIdle);
      window.removeEventListener('touchstart', resetIdle);
      window.removeEventListener('keydown', resetIdle);
    };
  }, [pauseIdleTimer]);

  const setBgBrightness = useCallback((val: number) => {
    setBgBrightnessState(val);
    try {
      localStorage.setItem('christmas3d_bg_brightness', String(val));
    } catch { }
  }, []);

  const setSnowDensity = useCallback((val: LeftDockSpeedOption) => {
    setSnowDensityState(val);
    try {
      localStorage.setItem('christmas3d_snow_density', val);
    } catch { }
  }, []);

  const toggleAutoRotate = useCallback(() => {
    setAutoRotate((prev) => !prev);
  }, []);

  const bgStyle = useMemo<CSSProperties>(() => {
    const b = bgBrightness / 100;
    const r1 = Math.round(1 + b * 12);
    const g1 = Math.round(2 + b * 20);
    const b1 = Math.round(6 + b * 36);

    const r2 = Math.round(4 + b * 18);
    const g2 = Math.round(9 + b * 28);
    const b2 = Math.round(20 + b * 48);

    return {
      background: `radial-gradient(circle at 50% 30%, rgb(${r2}, ${g2}, ${b2}) 0%, rgb(${r1}, ${g1}, ${b1}) 100%)`,
      transition: 'background 0.25s ease',
    };
  }, [bgBrightness]);

  // Keep workspace navigation & controls legible at all times on desktop and touch devices
  const hudClass = 'transition-opacity duration-300 opacity-100';

  return {
    bgBrightness,
    setBgBrightness,
    snowDensity,
    setSnowDensity,
    autoRotate,
    setAutoRotate,
    toggleAutoRotate,
    bgStyle,
    isIdle,
    hudClass,
  };
}
