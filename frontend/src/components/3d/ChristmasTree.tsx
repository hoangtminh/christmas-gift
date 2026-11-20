'use client';

import React, { useMemo } from 'react';
import * as THREE from 'three';
import { GlbTree } from './GlbTree';
import {
  TREE_STYLES_CATALOG,
  getTreeConfig,
  TreeConfig,
} from '@/config/trees.config';

// Re-export để tương thích với tất cả component khác đang import từ ChristmasTree
export { TREE_STYLES_CATALOG, getTreeConfig };
export type TreeStyleOption = TreeConfig;

interface ChristmasTreeProps {
  treeStyle?: string;
  starColor?: string;
  lightColor?: string;
  onTreeClick?: (point: THREE.Vector3) => void;
}

export function ChristmasTree({
  treeStyle = 'glb-decorated-snow',
  starColor = '#FFD700',
  onTreeClick,
}: ChristmasTreeProps) {
  // Lấy cấu hình chuẩn từ trees.config.ts (bao gồm modelUrl, targetHeight, yOffset)
  const config = useMemo(() => getTreeConfig(treeStyle), [treeStyle]);

  return (
    <GlbTree
      modelUrl={config.modelUrl}
      targetHeight={config.targetHeight}
      yOffset={config.yOffset}
      onTreeClick={onTreeClick}
      starColor={starColor}
      isHighPoly={config.isHighPoly}
      shadowRadius={config.shadowRadius}
      enableShadowProxy={config.enableShadowProxy}
      castShadow={config.castShadow}
      hideBuiltinStand={config.hideBuiltinStand}
    />
  );
}
