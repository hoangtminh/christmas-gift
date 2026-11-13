'use client';

import React, { createContext, useContext, CSSProperties } from 'react';
import * as THREE from 'three';
import { WishItem } from '@/components/3d/WishOrnaments';

export type LeftDockSpeedOption = 'off' | 'light' | 'medium' | 'blizzard';

export interface TreeViewContextType {
  // Tree Identity & Ownership
  treeId?: string;
  treeTitle: string;
  ownerName: string;
  starColor?: string;
  lightColor?: string;
  isOwner: boolean;
  isCommunity: boolean;
  playgroundSlug?: string;

  // Wishes & Likes
  wishes: WishItem[];
  totalLikes: number;
  selectedWish: WishItem | null;
  setSelectedWish: (wish: WishItem | null) => void;
  onSelectWish: (wish: WishItem) => void;
  onLikeUpdate: (wishId: string, newLikes: number) => void;

  // 3D Tree Style & Spot Selection
  activeStyle: string;
  onSelectStyle: (styleId: string) => void;
  activeSpot: THREE.Vector3 | null;
  setActiveSpot: (spot: THREE.Vector3 | null) => void;
  onTreeClick: (point: THREE.Vector3) => void;
  onConfirmSpot: () => void;
  onCancelSpot: () => void;

  // Modals & Dock State
  cardStudioOpen: boolean;
  setCardStudioOpen: (open: boolean) => void;
  onOpenCardStudio: () => void;
  shareModalOpen: boolean;
  setShareModalOpen: (open: boolean) => void;
  dockPanelOpen: boolean;
  setDockPanelOpen: (open: boolean) => void;
  isIdle: boolean;
  hudClass: string;

  // Environment & Visuals
  bgBrightness: number;
  setBgBrightness: (val: number) => void;
  snowDensity: LeftDockSpeedOption;
  setSnowDensity: (val: LeftDockSpeedOption) => void;
  autoRotate: boolean;
  setAutoRotate: (val: boolean) => void;
  toggleAutoRotate: () => void;
  bgStyle: CSSProperties;

  // Fullscreen & Actions
  isFullscreen: boolean;
  toggleFullscreen: () => void;
  onFireworks: () => void;
  onShare: () => void;
  onRefresh: () => void;
  onSaveTreeMusic?: (youtubeIdOrTrack: string) => Promise<void>;
}

const TreeViewContext = createContext<TreeViewContextType | null>(null);

export function TreeViewProvider({
  value,
  children,
}: {
  value: TreeViewContextType;
  children: React.ReactNode;
}) {
  return <TreeViewContext.Provider value={value}>{children}</TreeViewContext.Provider>;
}

export function useTreeView(): TreeViewContextType {
  const ctx = useContext(TreeViewContext);
  if (!ctx) {
    throw new Error('useTreeView must be used within a TreeViewProvider');
  }
  return ctx;
}

export function useOptionalTreeView(): TreeViewContextType | null {
  return useContext(TreeViewContext);
}
