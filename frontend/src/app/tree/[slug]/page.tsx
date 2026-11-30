'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import * as THREE from 'three';
import { toast } from 'sonner';
import { TreePine } from 'lucide-react';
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
import { LeftSideDock } from '@/components/festive/LeftSideDock';
import { ButtonSnowCap } from '@/components/festive/FestiveSnowDecor';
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
const ShareTreeModal = dynamic(
  () => import('@/components/festive/ShareTreeModal').then((mod) => mod.ShareTreeModal),
  { ssr: false },
);

const Scene3D = dynamic(
  () => import('@/components/3d/Scene3D').then((mod) => mod.Scene3D),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full bg-[#040A16] flex flex-col items-center justify-center text-center p-6">
        <div className="w-14 h-14 rounded-xl bg-[#0E2240] border border-[#EED6BB]/25 flex items-center justify-center mb-4 shadow-xl motion-safe:animate-pulse">
          <TreePine className="w-7 h-7 text-[#F8AD1E]" aria-hidden="true" />
        </div>
        <h2 className="font-baloo text-lg font-extrabold text-[#EED6BB] mb-1.5">
          Đang mở cây thông Giáng Sinh...
        </h2>
        <p className="text-xs text-[#EED6BB]/75">
          Đang chuẩn bị không gian 3D & những lời chúc ấm áp
        </p>
      </div>
    ),
  },
);

export default function PersonalTreePage() {
  const params = useParams();
  const router = useRouter();
  const slug = params?.slug as string;
  const isBlockedCommunity = slug?.toLowerCase() === 'community';
  const { user } = useAuth();
  const { loadTreeMusic } = useChristmasMusic();

  const [tree, setTree] = useState<any>(null);
  const [wishes, setWishes] = useState<WishItem[]>([]);
  const [notFound, setNotFound] = useState(false);
  const [activeStyle, setActiveStyle] = useState<string>('glb-decorated-snow');

  // Modals & UI state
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

  const loadTree = useCallback(async () => {
    if (!slug || isBlockedCommunity) return;
    try {
      const data = await api.getTreeBySlug(slug);
      setTree(data);
      let loadedWishes: WishItem[] = Array.isArray(data.wishes) ? data.wishes : [];
      if (!Array.isArray(data.wishes) && data?.id) {
        loadedWishes = await api.getWishes(data.id).catch(() => []);
      }
      setWishes(loadedWishes);
      if (data.treeStyle) setActiveStyle(data.treeStyle);
      loadTreeMusic(data.musicTrack);
    } catch {
      setNotFound(true);
    }
  }, [slug, isBlockedCommunity, loadTreeMusic]);

  useEffect(() => {
    if (isBlockedCommunity) {
      router.replace('/');
      return;
    }
    loadTree();
  }, [isBlockedCommunity, router, loadTree]);

  const isOwner = Boolean(user && tree && user.id === tree.userId);
  const ownerName = tree?.user?.displayName || tree?.user?.username || slug || 'Người dùng';

  const handleSelectStyle = useCallback(
    async (styleId: string) => {
      setActiveStyle(styleId);
      const opt = TREE_STYLES_CATALOG.find((s) => s.id === styleId);
      if (isOwner && tree?.id && !styleId.startsWith('blob:')) {
        try {
          await api.updateTree(tree.id, { treeStyle: styleId });
          toast.success(`Đã lưu kiểu cây "${opt?.name || styleId}" cho cây của bạn!`);
        } catch {
          toast.error('Không thể lưu kiểu cây lên hệ thống');
        }
      } else if (opt) {
        toast.success(`Đang xem mô hình: ${opt.name}`, { duration: 1500 });
      }
    },
    [isOwner, tree?.id],
  );

  const handleSaveTreeMusic = useCallback(
    async (youtubeIdOrTrack: string) => {
      if (!isOwner || !tree?.id) return;
      try {
        await api.updateTree(tree.id, { musicTrack: youtubeIdOrTrack });
        setTree((prev: any) => (prev ? { ...prev, musicTrack: youtubeIdOrTrack } : prev));
        toast.success('Đã lưu bài hát mặc định cho cây thông của bạn! 🎵');
      } catch (err: any) {
        toast.error(err.message || 'Không thể lưu nhạc cho cây thông');
      }
    },
    [isOwner, tree?.id],
  );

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

  const handleOpenCardStudio = useCallback(() => {
    if (!tree) {
      toast.info('Đang tải thông tin cây thông, vui lòng đợi một chút...');
      return;
    }
    setActiveSpot(null);
    setTreeClickCoords(null);
    setCardStudioMounted(true);
    setCardStudioOpen(true);
  }, [tree]);

  const totalLikes = useMemo(
    () => wishes.reduce((acc, w) => acc + (w.likes || 0), 0),
    [wishes],
  );

  const treeViewContextValue = useMemo<TreeViewContextType>(
    () => ({
      treeId: tree?.id,
      treeTitle: tree?.title || `Cây của ${ownerName}`,
      ownerName,
      starColor: tree?.starColor || '#FFD700',
      lightColor: tree?.lightColor || '#EF4444',
      isOwner,
      isCommunity: false,
      playgroundSlug: slug,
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
      onRefresh: loadTree,
      onSaveTreeMusic: handleSaveTreeMusic,
    }),
    [
      tree,
      ownerName,
      isOwner,
      slug,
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
      loadTree,
      handleSaveTreeMusic,
    ],
  );

  if (isBlockedCommunity) {
    return null;
  }

  if (notFound) {
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center p-6 text-center bg-[#040A16] text-[#EED6BB]">
        <Navbar />
        <div className="relative bg-[#0E2240]/95 rounded-xl p-7 sm:p-8 max-w-md w-full border border-[#EED6BB]/30 shadow-2xl">
          <ButtonSnowCap variant="icicle" ornament="holly" />
          <div className="mx-auto w-14 h-14 rounded-xl bg-[#B11E31]/25 border border-[#EED6BB]/25 flex items-center justify-center mb-4">
            <TreePine className="w-7 h-7 text-[#F8AD1E]" aria-hidden="true" />
          </div>
          <h1 className="font-jewelry text-2xl tracking-wide text-[#EED6BB] mb-2">
            KHÔNG TÌM THẤY CÂY THÔNG
          </h1>
          <p className="text-sm text-[#EED6BB]/80 leading-relaxed mb-6">
            Cây thông Noel bạn đang tìm có thể chưa được tạo hoặc đường dẫn không còn khả dụng.
          </p>
          <Link
            href="/"
            className="min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-gradient-to-b from-[#B11E31] to-[#941828] hover:brightness-110 text-[#EED6BB] font-baloo font-extrabold text-sm border border-[#EED6BB]/35 shadow-lg transition"
          >
            <span>Về Trang Chủ</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <TreeViewProvider value={treeViewContextValue}>
      <div className="relative w-full h-dvh overflow-hidden flex flex-col" style={bgStyle}>
        <Navbar onSelectWishId={handleSelectWishById} />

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
            onWishCreated={loadTree}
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
            treeTitle={tree?.title || `Cây của ${ownerName}`}
            shareUrl={typeof window !== 'undefined' ? window.location.href : ''}
          />
        )}
      </div>
    </TreeViewProvider>
  );
}
