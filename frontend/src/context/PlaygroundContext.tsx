'use client';

import React, { createContext, useContext } from 'react';
import * as THREE from 'three';
import { WishItem } from '@/components/3d/WishOrnaments';
import { CameraViewMode, TouchMoveInput } from '@/components/3d/PlaygroundController';
import { GraphicsQuality } from '@/components/3d/PlaygroundScene';
import { CharacterType } from '@/components/3d/PlaygroundCharacter';
import {
  RemotePlayerMeta,
  MutableTransform,
  PlaygroundDecorationData,
  RolledSnowballData,
  ThrownSnowballData,
} from '@/hooks/useMultiplayer';
import { PlaygroundDecorationType } from '@/lib/playgroundDecorations';
import { CharacterAppearance } from '@/components/3d/character/characterWardrobe';

export interface ActiveRollingSnowball {
  id: string;
  x: number;
  y: number;
  z: number;
  radius: number;
}

export interface ForwardDecorPlacementState {
  x: number;
  y: number;
  z: number;
  valid: boolean;
}

export type HotbarSlot = 1 | 2 | 3 | 4 | 5;

export interface PlaygroundContextType {
  // Tree & Ownership
  slug: string;
  tree: any;
  treeTitle: string;
  ownerName: string;
  isOwner: boolean;
  displayName: string;

  // Wishes & Spot Selection
  wishes: WishItem[];
  selectedWish: WishItem | null;
  setSelectedWish: (wish: WishItem | null) => void;
  onSelectWish: (wish: WishItem) => void;
  activeSpot: THREE.Vector3 | null;
  onTreeClick: (point: THREE.Vector3) => void;
  onConfirmSpot: () => void;
  onCancelSpot: () => void;

  // Character & Camera
  characterType: CharacterType;
  onCharacterTypeChange: (type: CharacterType) => void;
  characterAppearance: CharacterAppearance;
  useModularWardrobe: boolean;
  onUpdateAppearance: (patch: Partial<CharacterAppearance>) => void;
  characterScale: number;
  onCharacterScaleChange: (scale: number) => void;
  cameraMode: CameraViewMode;
  onCameraModeChange: (mode: CameraViewMode) => void;
  cameraNotice?: string | null;
  isPointerLocked: boolean;
  onPointerLockChange: (locked: boolean) => void;
  graphicsQuality: GraphicsQuality;
  onGraphicsQualityChange: (q: GraphicsQuality) => void;
  inputPaused: boolean;
  modalPaused?: boolean;
  showTouchControls?: boolean;
  onToggleTouchControls?: () => void;

  // Controls, Touch & Emotes
  touchInput: TouchMoveInput;
  onTouchMove: (vec: TouchMoveInput) => void;
  isTouchRunning: boolean;
  onTouchRunningChange: (running: boolean) => void;
  isTouchJumping: boolean;
  onTouchJump: () => void;
  isTouchWaving: boolean;
  onWave: () => void;
  isTouchRolling: boolean;
  onTouchRollingChange: (rolling: boolean) => void;
  isTouchCharging: boolean;
  onTouchChargingChange: (charging: boolean) => void;
  onTakeSelfie: () => void;

  // Multiplayer & Spawn
  playersMeta: RemotePlayerMeta[];
  transformsRef: React.MutableRefObject<Map<string, MutableTransform>>;
  onMovementUpdate: (pos: [number, number, number], rotY: number, flags: number) => void;
  spawnPosition?: [number, number, number];
  spawnRotationY?: number;

  // Decorations
  decorations: PlaygroundDecorationData[];
  canDecorate: boolean;
  isDecorateMode: boolean;
  onToggleDecorateMode: () => void;
  isDecorMenuOpen: boolean;
  onToggleDecorMenu: () => void;
  onCloseDecorMenu: () => void;
  heldDecorType: PlaygroundDecorationType | null;
  onSelectHeldDecor: (type: PlaygroundDecorationType) => void;
  onStowHeldDecor: () => void;
  isDeleteDecorMode: boolean;
  onToggleDeleteDecorMode: () => void;
  selectedDecorType: PlaygroundDecorationType;
  onSelectDecorType: (type: PlaygroundDecorationType) => void;
  selectedDecorRotationY: number;
  onRotateDecor: () => void;
  forwardPlacementRef: React.MutableRefObject<ForwardDecorPlacementState | null>;
  onPlaceDecoration: (x: number, y: number, z: number) => void;
  onRemoveDecoration: (id: string) => void;

  // Snowball Mode & Physics
  snowballModeEnabled: boolean;
  onToggleSnowballMode: () => void;
  onThrowSnowball: (
    origin: [number, number, number],
    velocity: [number, number, number],
    power: number,
    radius: number,
  ) => void;
  onSnowballChargeChange: (charge: number, isCharging: boolean) => void;
  isChargingSnowball: boolean;
  snowballCharge: number;
  hitStatus: 'stun' | 'knockback' | 'fall' | null;
  onHitStatusChange: (status: 'stun' | 'knockback' | 'fall' | null) => void;
  rolledSnowballs: RolledSnowballData[];
  localRolledBalls: RolledSnowballData[];
  activeRollingBall: ActiveRollingSnowball | null;
  onRollingSnowballUpdate: (
    ball: ActiveRollingSnowball | null,
    finalized?: boolean,
  ) => void;
  projectilesQueueRef: React.MutableRefObject<ThrownSnowballData[]>;

  // Modals, Hotbar & Actions
  activeHotbarSlot: HotbarSlot;
  onSelectHotbarSlot: (slot: HotbarSlot) => void;
  onCycleHotbarSlot: (direction: 1 | -1) => void;
  onTriggerRollSkill: () => void;
  hotbarNotice: string | null;
  rollCooldown: number;
  isCapturingPhoto: boolean;
  isFlashingPhoto: boolean;
  skinPickerOpen: boolean;
  onToggleSkinPicker: (open?: boolean) => void;
  settingsMenuOpen: boolean;
  onToggleSettingsMenu: (open?: boolean) => void;
  showKeyHints: boolean;
  onToggleKeyHints: () => void;
  onShare: () => void;
  onOpenSettings: () => void;
}

const PlaygroundContext = createContext<PlaygroundContextType | null>(null);

export function PlaygroundProvider({
  value,
  children,
}: {
  value: PlaygroundContextType;
  children: React.ReactNode;
}) {
  return <PlaygroundContext.Provider value={value}>{children}</PlaygroundContext.Provider>;
}

export function usePlayground(): PlaygroundContextType {
  const ctx = useContext(PlaygroundContext);
  if (!ctx) {
    throw new Error('usePlayground must be used within a PlaygroundProvider');
  }
  return ctx;
}

export function useOptionalPlayground(): PlaygroundContextType | null {
  return useContext(PlaygroundContext);
}
