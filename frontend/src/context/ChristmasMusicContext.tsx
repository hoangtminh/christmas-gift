'use client';

import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import {
  ChristmasSong,
  CHRISTMAS_SONGS_PLAYLIST,
  extractYouTubeVideoId,
  resolveSongFromTrackConfig,
} from '@/lib/christmasMusic';
import { christmasMusicSynth } from '@/lib/christmasMusicSynth';
import { toast } from 'sonner';

interface ChristmasMusicContextType {
  currentSong: ChristmasSong;
  isPlaying: boolean;
  isReady: boolean;
  volume: number;
  isMuted: boolean;
  isMusicCardOpen: boolean;
  playlist: ChristmasSong[];
  setIsMusicCardOpen: (open: boolean | ((prev: boolean) => boolean)) => void;
  togglePlay: () => void;
  playSong: (song: ChristmasSong) => void;
  pause: () => void;
  selectSong: (song: ChristmasSong, autoPlay?: boolean) => void;
  applyCustomUrl: (urlOrId: string) => Promise<boolean>;
  setVolume: (vol: number) => void;
  toggleMute: () => void;
  loadTreeMusic: (trackConfig?: string | null, shouldPlay?: boolean) => void;
}

const ChristmasMusicContext = createContext<ChristmasMusicContextType | null>(null);

declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: () => void;
  }
}

function isCustomYouTubeSong(song: ChristmasSong): boolean {
  return song.id.startsWith('custom-');
}

export function ChristmasMusicProvider({ children }: { children: React.ReactNode }) {
  const [currentSong, setCurrentSong] = useState<ChristmasSong>(CHRISTMAS_SONGS_PLAYLIST[0]);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isReady, setIsReady] = useState<boolean>(true);
  const [volume, setVolumeState] = useState<number>(75);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isMusicCardOpen, setIsMusicCardOpen] = useState<boolean>(false);

  const ytWrapperRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<any>(null);
  const ytReadyRef = useRef<boolean>(false);
  const ytInitializingRef = useRef<boolean>(false);
  const activeModeRef = useRef<'synth' | 'youtube'>('synth');
  const pendingCustomVideoRef = useRef<{ videoId: string; play: boolean } | null>(null);

  const currentSongRef = useRef<ChristmasSong>(CHRISTMAS_SONGS_PLAYLIST[0]);
  const targetVideoIdRef = useRef<string>(CHRISTMAS_SONGS_PLAYLIST[0].youtubeId);
  const isPlayingRef = useRef<boolean>(false);
  const volumeRef = useRef<number>(75);
  const isMutedRef = useRef<boolean>(false);

  currentSongRef.current = currentSong;
  isPlayingRef.current = isPlaying;
  volumeRef.current = volume;
  isMutedRef.current = isMuted;

  const pauseYoutubeSilently = useCallback(() => {
    if (playerRef.current && ytReadyRef.current && typeof playerRef.current.pauseVideo === 'function') {
      try {
        playerRef.current.pauseVideo();
      } catch {}
    }
  }, []);

  // Khởi tạo YouTube IFrame Player chỉ khi phát link YouTube tùy chỉnh (tránh 1x1 opacity-0 & lỗi VEVO mặc định)
  const ensureYoutubePlayer = useCallback(
    (initialVideoId: string, shouldPlay: boolean) => {
      if (typeof window === 'undefined') return;
      pendingCustomVideoRef.current = { videoId: initialVideoId, play: shouldPlay };

      if (playerRef.current && ytReadyRef.current) {
        try {
          if (shouldPlay && typeof playerRef.current.loadVideoById === 'function') {
            playerRef.current.loadVideoById(initialVideoId);
          } else if (!shouldPlay && typeof playerRef.current.cueVideoById === 'function') {
            playerRef.current.cueVideoById(initialVideoId);
          }
          pendingCustomVideoRef.current = null;
        } catch {}
        return;
      }

      if (ytInitializingRef.current) return;
      ytInitializingRef.current = true;

      const createPlayerInstance = () => {
        if (playerRef.current || !ytWrapperRef.current || !window.YT?.Player) return;

        ytWrapperRef.current.innerHTML = '';
        const hostEl = document.createElement('div');
        hostEl.id = 'yt-christmas-bgm-host';
        ytWrapperRef.current.appendChild(hostEl);

        try {
          playerRef.current = new window.YT.Player(hostEl, {
            height: '200',
            width: '240',
            videoId: pendingCustomVideoRef.current?.videoId || initialVideoId,
            playerVars: {
              autoplay: shouldPlay ? 1 : 0,
              controls: 0,
              disablekb: 1,
              fs: 0,
              iv_load_policy: 3,
              loop: 1,
              modestbranding: 1,
              playsinline: 1,
              rel: 0,
              enablejsapi: 1,
              origin: window.location.origin,
            },
            events: {
              onReady: (event: any) => {
                ytReadyRef.current = true;
                ytInitializingRef.current = false;
                setIsReady(true);
                try {
                  if (isMutedRef.current) {
                    event.target.mute();
                  } else {
                    event.target.unMute();
                    event.target.setVolume(volumeRef.current);
                  }
                  const pending = pendingCustomVideoRef.current;
                  pendingCustomVideoRef.current = null;
                  if (activeModeRef.current === 'youtube' && pending) {
                    if (pending.play) {
                      event.target.loadVideoById(pending.videoId);
                    } else {
                      event.target.cueVideoById(pending.videoId);
                    }
                  }
                } catch {}
              },
              onStateChange: (event: any) => {
                if (activeModeRef.current !== 'youtube') return;
                if (event.data === 1) {
                  setIsPlaying(true);
                } else if (event.data === 2) {
                  setIsPlaying(false);
                } else if (event.data === 0) {
                  try {
                    event.target.playVideo();
                  } catch {}
                }
              },
              onError: (event: any) => {
                if (activeModeRef.current !== 'youtube') return;
                console.warn('YouTube Audio Player error code:', event.data);
                activeModeRef.current = 'synth';
                pauseYoutubeSilently();
                const fallbackSong = CHRISTMAS_SONGS_PLAYLIST[0];
                setCurrentSong(fallbackSong);
                currentSongRef.current = fallbackSong;
                targetVideoIdRef.current = fallbackSong.youtubeId;
                christmasMusicSynth.playTrack(fallbackSong.id, volumeRef.current, isMutedRef.current);
                setIsPlaying(true);
                toast.warning(
                  'Video YouTube này chặn nhúng ngoài trang web. Đã chuyển sang phát nhạc Giáng Sinh tích hợp!',
                  { icon: '🎄', duration: 4000 },
                );
              },
            },
          });
        } catch (err) {
          ytInitializingRef.current = false;
          console.warn('Failed to initialize YouTube Player:', err);
        }
      };

      if (window.YT?.Player) {
        createPlayerInstance();
      } else {
        const prevCallback = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = () => {
          if (prevCallback) prevCallback();
          createPlayerInstance();
        };

        if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
          const tag = document.createElement('script');
          tag.src = 'https://www.youtube.com/iframe_api';
          document.body.appendChild(tag);
        }
      }
    },
    [pauseYoutubeSilently],
  );

  // Dọn dẹp bộ phát âm thanh khi unmount
  useEffect(() => {
    setIsReady(true);
    return () => {
      christmasMusicSynth.stop();
    };
  }, []);

  const playSongInternal = useCallback(
    (song: ChristmasSong, notifyToast: boolean) => {
      setCurrentSong(song);
      currentSongRef.current = song;
      targetVideoIdRef.current = song.youtubeId;

      if (isCustomYouTubeSong(song)) {
        christmasMusicSynth.stop();
        activeModeRef.current = 'youtube';
        ensureYoutubePlayer(song.youtubeId, true);
      } else {
        pauseYoutubeSilently();
        activeModeRef.current = 'synth';
        christmasMusicSynth.playTrack(song.id, volumeRef.current, isMutedRef.current);
      }

      setIsPlaying(true);
      if (notifyToast) {
        toast.success(`Đang phát: ${song.title}`, {
          icon: song.icon || '🎵',
          duration: 2000,
        });
      }
    },
    [ensureYoutubePlayer, pauseYoutubeSilently],
  );

  // Bật/tắt phát nhạc
  const togglePlay = useCallback(() => {
    if (isPlayingRef.current) {
      christmasMusicSynth.stop();
      pauseYoutubeSilently();
      setIsPlaying(false);
    } else {
      playSongInternal(currentSongRef.current, true);
    }
  }, [pauseYoutubeSilently, playSongInternal]);

  const pause = useCallback(() => {
    christmasMusicSynth.stop();
    pauseYoutubeSilently();
    setIsPlaying(false);
  }, [pauseYoutubeSilently]);

  // Chọn và phát ngay một bài hát
  const playSong = useCallback(
    (song: ChristmasSong) => {
      playSongInternal(song, true);
    },
    [playSongInternal],
  );

  // Chọn bài (phát ngay hoặc chỉ chuẩn bị)
  const selectSong = useCallback(
    (song: ChristmasSong, autoPlay: boolean = true) => {
      if (autoPlay || isPlayingRef.current) {
        playSongInternal(song, true);
        return;
      }

      setCurrentSong(song);
      currentSongRef.current = song;
      targetVideoIdRef.current = song.youtubeId;
      if (isCustomYouTubeSong(song)) {
        christmasMusicSynth.stop();
        activeModeRef.current = 'youtube';
        ensureYoutubePlayer(song.youtubeId, false);
      } else {
        pauseYoutubeSilently();
        activeModeRef.current = 'synth';
      }
    },
    [ensureYoutubePlayer, pauseYoutubeSilently, playSongInternal],
  );

  // Dán link hoặc ID video YouTube tùy chọn
  const applyCustomUrl = useCallback(
    async (urlOrId: string): Promise<boolean> => {
      const ytId = extractYouTubeVideoId(urlOrId);
      if (!ytId) {
        toast.error(
          'Đường dẫn YouTube không hợp lệ. Vui lòng dán link dạng https://youtu.be/... hoặc mã video!',
          { icon: '❌' },
        );
        return false;
      }

      let title = `Video YouTube (${ytId})`;
      let artist = 'Tùy chọn';

      try {
        const res = await fetch(
          `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${ytId}&format=json`,
        );
        if (res.ok) {
          const data = await res.json();
          if (data.title) {
            title = data.title;
            artist = data.author_name || 'YouTube';
          }
        }
      } catch {}

      const customSong: ChristmasSong = {
        id: `custom-${ytId}`,
        title,
        artist,
        youtubeId: ytId,
        icon: '🎶',
      };

      selectSong(customSong, true);
      return true;
    },
    [selectSong],
  );

  // Điều chỉnh âm lượng
  const setVolume = useCallback((vol: number) => {
    const clamped = Math.max(0, Math.min(100, vol));
    setVolumeState(clamped);
    volumeRef.current = clamped;

    const nextMuted = clamped > 0 ? false : isMutedRef.current;
    if (clamped > 0 && isMutedRef.current) {
      setIsMuted(false);
      isMutedRef.current = false;
    }

    christmasMusicSynth.setVolume(clamped, nextMuted);

    if (playerRef.current && ytReadyRef.current && typeof playerRef.current.setVolume === 'function') {
      try {
        playerRef.current.setVolume(clamped);
        if (!nextMuted && typeof playerRef.current.unMute === 'function') {
          playerRef.current.unMute();
        }
      } catch {}
    }
  }, []);

  // Bật/tắt mute
  const toggleMute = useCallback(() => {
    const nextMuted = !isMutedRef.current;
    setIsMuted(nextMuted);
    isMutedRef.current = nextMuted;

    christmasMusicSynth.setVolume(volumeRef.current, nextMuted);

    if (playerRef.current && ytReadyRef.current) {
      try {
        if (nextMuted) {
          playerRef.current.mute?.();
        } else {
          playerRef.current.unMute?.();
          playerRef.current.setVolume?.(volumeRef.current || 50);
        }
      } catch {}
    }
  }, []);

  // Nạp cấu hình nhạc của một cây thông
  const loadTreeMusic = useCallback(
    (trackConfig?: string | null, shouldPlay: boolean = false) => {
      const resolved = resolveSongFromTrackConfig(trackConfig);
      if (resolved.youtubeId !== targetVideoIdRef.current || (shouldPlay && !isPlayingRef.current)) {
        selectSong(resolved, shouldPlay);
      }
    },
    [selectSong],
  );

  return (
    <ChristmasMusicContext.Provider
      value={{
        currentSong,
        isPlaying,
        isReady,
        volume,
        isMuted,
        isMusicCardOpen,
        playlist: CHRISTMAS_SONGS_PLAYLIST,
        setIsMusicCardOpen,
        togglePlay,
        playSong,
        pause,
        selectSong,
        applyCustomUrl,
        setVolume,
        toggleMute,
        loadTreeMusic,
      }}
    >
      {children}

      {/* Khung chứa YouTube IFrame off-screen kích thước hợp lệ (chỉ khởi tạo khi người dùng dán link YouTube riêng) */}
      <div
        ref={ytWrapperRef}
        className="fixed -left-[9999px] -top-[9999px] w-[240px] h-[200px] pointer-events-none overflow-hidden"
        aria-hidden="true"
      />
    </ChristmasMusicContext.Provider>
  );
}

export function useChristmasMusic() {
  const context = useContext(ChristmasMusicContext);
  if (!context) {
    throw new Error('useChristmasMusic must be used within a ChristmasMusicProvider');
  }
  return context;
}
