'use client';

import React from 'react';
import { Scene3D } from './Scene3D';
import { WishItem } from './WishOrnaments';

export interface LandingSpace3DProps {
  activeModelUrl?: string;
  autoRotate?: boolean;
  wishes?: WishItem[];
  onSelectWish?: (wish: WishItem) => void;
}

/**
 * 3D Space cho Landing Page:
 * Tái sử dụng không gian 3D, ánh sáng, nền tuyết, sao, bloom và thiệp chúc mẫu từ Scene3D
 * với cấu hình `variant="landing"` (tự động thích ứng desktop 2 cột và mobile trên-dưới).
 */
export function LandingSpace3D({
  activeModelUrl = 'glb-decorated-snow',
  autoRotate = true,
  wishes,
  onSelectWish,
}: LandingSpace3DProps) {
  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden select-none pointer-events-auto">
      <Scene3D
        variant="landing"
        treeStyle={activeModelUrl}
        autoRotate={autoRotate}
        wishes={wishes}
        onSelectWish={onSelectWish}
      />
    </div>
  );
}
