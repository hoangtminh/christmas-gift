'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import dynamic from 'next/dynamic';
import * as THREE from 'three';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { sound } from '@/lib/sound';
import { releasePointerLock } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { useFullscreen } from '@/hooks/useFullscreen';
import { useTreeEnvironment } from '@/hooks/useTreeEnvironment';
import { useFestiveCelebration } from '@/hooks/useFestiveCelebration';
import { useChristmasMusic } from '@/context/ChristmasMusicContext';
import { TreeViewProvider, TreeViewContextType } from '@/context/TreeViewContext';
import { Navbar } from '@/components/festive/Navbar';
import { LandingPage } from '@/components/festive/LandingPage';
import { LeftSideDock } from '@/components/festive/LeftSideDock';
import { WishItem } from '@/components/3d/WishOrnaments';
import { TREE_STYLES_CATALOG } from '@/components/3d/ChristmasTree';

const CardStudioModal = dynamic(
  () => import('@/components/festive/CardStudioModal').then((mod) => mod.CardStudioModal),
  { ssr: false },
);
const WishDetailModal = dynamic(
  () => import('@/components/festive/WishDetailModal').then((mod) => mod.WishDetailModal),
  { ssr: false },
);
const AuthModal = dynamic(
  () => import('@/components/festive/AuthModal').then((mod) => mod.AuthModal),
  { ssr: false },
);
const CreateTreeModal = dynamic(
  () => import('@/components/festive/CreateTreeModal').then((mod) => mod.CreateTreeModal),
  { ssr: false },
);
const ShareTreeModal = dynamic(
  () => import('@/components/festive/ShareTreeModal').then((mod) => mod.ShareTreeModal),
  { ssr: false },
);

const Scene3D = dynamic(
  () => import('@/components/3d/Scene3D').then((mod) => mod.Scene3D),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex flex-col items-center justify-center text-center p-6">
        <div className="w-16 h-16 rounded-2xl bg-[#0E2240] border border-[#EED6BB]/25 flex items-center justify-center text-3xl motion-safe:animate-pulse mb-4 shadow-xl">
          🎄
        </div>
        <h3 className="text-xl font-bold text-[#EED6BB] mb-2 text-glow-gold">
          Đang dựng cây thông Giáng Sinh 3D...
        </h3>
        <p className="text-xs text-[#EED6BB]/75">
          Vui lòng đợi trong giây lát để thắp sáng những lời chúc
        </p>
      </div>
    ),
  },
);

export default function HomePage() {
  const { user } = useAuth();
  const { loadTreeMusic } = useChristmasMusic();
  const [tree, setTree] = useState<any>(null);
  const [wishes, setWishes] = useState<WishItem[]>([]);
  const [communityLoading, setCommunityLoading] = useState(true);
  const [communityError, setCommunityError] = useState<string | null>(null);
  const [activeStyle, setActiveStyle] = useState<string>('glb-decorated-snow');
  const [viewMode, setViewMode] = useState<'landing' | 'tree'>('landing');

  // Modals & UI state
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [createTreeModalOpen, setCreateTreeModalOpen] = useState(false);
  const [cardStudioOpen, setCardStudioOpen] = useState(false);
  const [cardStudioMounted, setCardStudioMounted] = useState(false);
  const [selectedWish, setSelectedWish] = useState<WishItem | null>(null);
  const [treeClickCoords, setTreeClickCoords] = useState<{ x: number; y: number; z: number } | null>(
    null,
  );
  const [activeSpot, setActiveSpot] = useState<THREE.Vector3 | null>(null);
  const [dockPanelOpen, setDockPanelOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);

  const pauseIdleTimer =
    cardStudioOpen || Boolean(selectedWish) || shareModalOpen || Boolean(activeSpot) || dockPanelOpen;

  const {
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
  } = useTreeEnvironment({ initialAutoRotate: true, pauseIdleTimer });

  const { isFullscreen, toggleFullscreen } = useFullscreen();
  const { triggerCelebration } = useFestiveCelebration();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('view') === 'tree') {
        setViewMode('tree');
      }
    }
  }, []);

  const loadData = useCallback(async () => {
    setCommunityLoading(true);
    setCommunityError(null);
    try {
      const data = await api.getCommunityTree();
      setTree(data);
      let loadedWishes: WishItem[] = Array.isArray(data.wishes) ? data.wishes : [];
      if (!Array.isArray(data.wishes) && data?.id) {
        loadedWishes = await api.getWishes(data.id).catch(() => []);
      }
      setWishes(loadedWishes);
      if (data.treeStyle) setActiveStyle(data.treeStyle);
      loadTreeMusic(data.musicTrack);
    } catch (err) {
      console.error('Failed to load community tree:', err);
      setCommunityError('Không thể kết nối tới máy chủ để tải dữ liệu cây cộng đồng.');
    } finally {
      setCommunityLoading(false);
    }
  }, [loadTreeMusic]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleTreeClick = useCallback((point: THREE.Vector3) => {
    sound.playLikePop();
    setActiveSpot(point.clone());
  }, []);

  const handleConfirmSpot = useCallback(() => {
    if (!activeSpot) return;
    sound.playBellChime();
    setTreeClickCoords({ x: activeSpot.x, y: activeSpot.y, z: activeSpot.z });
    setActiveSpot(null);
    setCardStudioMounted(true);
    setCardStudioOpen(true);
  }, [activeSpot]);

  const handleCancelSpot = useCallback(() => {
    sound.playLikePop();
    setActiveSpot(null);
    setTreeClickCoords(null);
    releasePointerLock(true);
  }, []);

  const handleSelectWishById = useCallback(
    async (wishId: string) => {
      const found = wishes.find((w) => w.id === wishId);
      if (found) {
        setSelectedWish(found);
        return;
      }
      if (tree?.id) {
        try {
          const fresh = await api.getWishes(tree.id);
          setWishes(fresh || []);
          const matched = fresh?.find((w: WishItem) => w.id === wishId);
          if (matched) setSelectedWish(matched);
        } catch {}
      }
    },
    [wishes, tree?.id],
  );

  const handleLikeUpdate = useCallback((wishId: string, newLikes: number) => {
    setWishes((prev) => prev.map((w) => (w.id === wishId ? { ...w, likes: newLikes } : w)));
  }, []);

  const handleSelectStyle = useCallback((id: string) => {
    setActiveStyle(id);
    const opt = TREE_STYLES_CATALOG.find((s) => s.id === id);
    if (opt) {
      toast.success(`Đã đổi mô hình: ${opt.name}`, { duration: 1500 });
    }
  }, []);

  const handleOpenCardStudio = useCallback(() => {
    setActiveSpot(null);
    setTreeClickCoords(null);
    setCardStudioMounted(true);
    setCardStudioOpen(true);
  }, []);

  const totalLikes = useMemo(
    () => wishes.reduce((acc, w) => acc + (w.likes || 0), 0),
    [wishes],
  );

  // Không hiển thị mockup đồ trang trí lên cây ở Landing Page
  const landingPreviewWishes = useMemo<WishItem[]>(() => [], []);

  const treeViewContextValue = useMemo<TreeViewContextType>(
    () => ({
      treeId: tree?.id,
      treeTitle: tree?.title || 'Cây Thông Noel Cộng Đồng',
      ownerName: 'Cộng đồng',
      starColor: tree?.starColor || '#FFD700',
      lightColor: tree?.lightColor || '#EF4444',
      isOwner: false,
      isCommunity: true,
      playgroundSlug: undefined,
      wishes,
      totalLikes,
      selectedWish,
      setSelectedWish,
      onSelectWish: setSelectedWish,
      onLikeUpdate: handleLikeUpdate,
      activeStyle,
      onSelectStyle: handleSelectStyle,
      activeSpot,
      setActiveSpot,
      onTreeClick: handleTreeClick,
      onConfirmSpot: handleConfirmSpot,
      onCancelSpot: handleCancelSpot,
      cardStudioOpen,
      setCardStudioOpen,
      onOpenCardStudio: handleOpenCardStudio,
      shareModalOpen,
      setShareModalOpen,
      dockPanelOpen,
      setDockPanelOpen,
      isIdle,
      hudClass,
      bgBrightness,
      setBgBrightness,
      snowDensity,
      setSnowDensity,
      autoRotate,
      setAutoRotate,
      toggleAutoRotate,
      bgStyle,
      isFullscreen,
      toggleFullscreen,
      onFireworks: () => triggerCelebration('🎆 Chúc Mừng Giáng Sinh An Lành! 🎄✨'),
      onShare: () => setShareModalOpen(true),
      onRefresh: loadData,
    }),
    [
      tree,
      wishes,
      totalLikes,
      selectedWish,
      handleLikeUpdate,
      activeStyle,
      handleSelectStyle,
      activeSpot,
      handleTreeClick,
      handleConfirmSpot,
      handleCancelSpot,
      cardStudioOpen,
      handleOpenCardStudio,
      shareModalOpen,
      dockPanelOpen,
      isIdle,
      hudClass,
      bgBrightness,
      setBgBrightness,
      snowDensity,
      setSnowDensity,
      autoRotate,
      setAutoRotate,
      toggleAutoRotate,
      bgStyle,
      isFullscreen,
      toggleFullscreen,
      triggerCelebration,
      loadData,
    ],
  );

  if (viewMode === 'landing') {
    return (
      <>
        <LandingPage
          onEnterCommunityTree={() => setViewMode('tree')}
          onOpenAuth={(tab) => {
            setAuthTab(tab || 'login');
            setAuthModalOpen(true);
          }}
          onOpenCreateTree={() => {
            if (user) {
              const slug = user.personalTreeSlug || user.username;
              if (slug) {
                window.location.href = `/tree/${slug}`;
                return;
              }
              setCreateTreeModalOpen(true);
            } else {
              setAuthTab('login');
              setAuthModalOpen(true);
            }
          }}
          wishesCount={communityLoading || communityError ? undefined : wishes.length}
          previewWishes={landingPreviewWishes}
          onSelectPreviewWish={(wish) => setSelectedWish(wish)}
          isLoadingTree={communityLoading}
          fetchError={communityError}
          onRetryLoad={loadData}
          user={user}
        />

        {selectedWish && (
          <WishDetailModal
            wish={selectedWish}
            onClose={() => setSelectedWish(null)}
            onLikeUpdate={handleLikeUpdate}
          />
        )}

        {authModalOpen && (
          <AuthModal
            isOpen={authModalOpen}
            onClose={() => setAuthModalOpen(false)}
            defaultTab={authTab}
          />
        )}

        {createTreeModalOpen && (
          <CreateTreeModal
            isOpen={createTreeModalOpen}
            onClose={() => setCreateTreeModalOpen(false)}
          />
        )}
      </>
    );
  }

  return (
    <TreeViewProvider value={treeViewContextValue}>
      <div className="relative w-screen h-screen overflow-hidden flex flex-col" style={bgStyle}>
        <Navbar
          onSelectWishId={handleSelectWishById}
          onBackToLanding={() => setViewMode('landing')}
        />

        <main className="flex-1 w-full h-full relative">
          <Scene3D />
          <LeftSideDock />
        </main>

        {tree && cardStudioMounted && (
          <CardStudioModal
            isOpen={cardStudioOpen}
            onClose={() => {
              setCardStudioOpen(false);
              releasePointerLock(true);
            }}
            treeId={tree.id}
            treeTitle={tree.title}
            onWishCreated={loadData}
            clickCoordinates={treeClickCoords}
          />
        )}

        {selectedWish && (
          <WishDetailModal
            wish={selectedWish}
            onClose={() => setSelectedWish(null)}
            onLikeUpdate={handleLikeUpdate}
          />
        )}

        {shareModalOpen && (
          <ShareTreeModal
            isOpen={shareModalOpen}
            onClose={() => setShareModalOpen(false)}
            treeTitle={tree?.title || 'Cây Thông Noel Cộng Đồng'}
            shareUrl={
              typeof window !== 'undefined'
                ? `${window.location.origin}/?view=tree`
                : 'http://localhost:3000/?view=tree'
            }
          />
        )}

        {authModalOpen && (
          <AuthModal
            isOpen={authModalOpen}
            onClose={() => setAuthModalOpen(false)}
            defaultTab={authTab}
          />
        )}

        {createTreeModalOpen && (
          <CreateTreeModal
            isOpen={createTreeModalOpen}
            onClose={() => setCreateTreeModalOpen(false)}
          />
        )}
      </div>
    </TreeViewProvider>
  );
}
