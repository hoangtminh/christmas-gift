'use client';

import { useCallback } from 'react';
import confetti from 'canvas-confetti';
import { sound } from '@/lib/sound';
import { toast } from 'sonner';

const FESTIVE_COLORS = ['#FF5533', '#FFD700', '#1B6B3A', '#FFF8E7', '#4FC3F7', '#FF69B4'];

export function useFestiveCelebration() {
  const triggerCelebration = useCallback((toastMessage = '🎆 Chúc Mừng Giáng Sinh An Lành! 🎄✨') => {
    sound.playBellChime();
    toast.success(toastMessage);

    confetti({
      particleCount: 95,
      spread: 80,
      origin: { y: 0.65 },
      colors: FESTIVE_COLORS,
    });
    setTimeout(() => {
      confetti({
        particleCount: 65,
        angle: 60,
        spread: 60,
        origin: { x: 0.15, y: 0.65 },
        colors: FESTIVE_COLORS,
      });
    }, 180);
    setTimeout(() => {
      confetti({
        particleCount: 65,
        angle: 120,
        spread: 60,
        origin: { x: 0.85, y: 0.65 },
        colors: FESTIVE_COLORS,
      });
    }, 340);
  }, []);

  return { triggerCelebration };
}
