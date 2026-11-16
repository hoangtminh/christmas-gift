'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Link as LinkIcon,
  Sparkles,
  Save,
  Music,
} from 'lucide-react';
import { useChristmasMusic } from '@/context/ChristmasMusicContext';
import { Slider } from '@/components/ui/slider';
import { ButtonSnowCap, HangingGoldBell } from './FestiveSnowDecor';
import { toast } from 'sonner';

interface ChristmasMusicCardProps {
  isOpen: boolean;
  onClose: () => void;
  isTreeOwner?: boolean;
  treeId?: string;
  onSaveTreeMusic?: (youtubeIdOrTrack: string) => Promise<void>;
  embedded?: boolean;
  className?: string;
}

export function ChristmasMusicCard({
  isOpen,
  onClose,
  isTreeOwner = false,
  treeId,
  onSaveTreeMusic,
  embedded = false,
  className = '',
}: ChristmasMusicCardProps) {
  const {
    currentSong,
    isPlaying,
    playlist,
    volume,
    isMuted,
    togglePlay,
    selectSong,
    applyCustomUrl,
    setVolume,
    toggleMute,
  } = useChristmasMusic();

  const [customInput, setCustomInput] = useState('');
  const [isApplyingCustom, setIsApplyingCustom] = useState(false);
  const [isSavingTree, setIsSavingTree] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCustomSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customInput.trim()) return;

    setIsApplyingCustom(true);
    const success = await applyCustomUrl(customInput);
    setIsApplyingCustom(false);
    if (success) {
      setCustomInput('');
    }
  };

  const handleSaveMusicForTree = async () => {
    if (!treeId || !onSaveTreeMusic) return;
    try {
      setIsSavingTree(true);
      await onSaveTreeMusic(currentSong.youtubeId);
      toast.success(`Đã lưu "${currentSong.title}" làm bài hát mặc định cho cây của bạn!`, {
        duration: 3000,
      });
    } catch (err: any) {
      toast.error('Không thể lưu nhạc cho cây: ' + (err.message || 'Lỗi kết nối'));
    } finally {
      setIsSavingTree(false);
    }
  };

  const isTitleLong = (currentSong.title + ' • ' + (currentSong.artist || '')).length > 24;

  return (
    <div
      role="dialog"
      aria-label="Trình phát nhạc Giáng Sinh"
      className={
        embedded
          ? `pointer-events-auto transition-all duration-300 animate-in fade-in zoom-in-95 ${className}`
          : `fixed top-16 left-3 right-3 sm:left-auto sm:top-20 sm:right-6 z-50 pointer-events-auto transition-all duration-300 animate-in fade-in zoom-in-95 ${className}`
      }
    >
      <div className="relative bg-[#0E2240] rounded-xl p-4 w-full sm:w-[370px] border border-[#F8AD1E]/45 shadow-[0_18px_40px_rgba(4,10,22,0.9)] flex flex-col max-h-[calc(100dvh-96px)] sm:max-h-[calc(100dvh-110px)] overflow-visible text-[#EED6BB]">
        <ButtonSnowCap variant="icicle" ornament="holly" />
        <HangingGoldBell size="md" delay="0.3s" className="hidden sm:block absolute top-full right-5" />
        {/* 1. HEADER */}
        <div className="flex items-center justify-between pb-3 border-b border-[#EED6BB]/15 gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#B11E31] border border-[#EED6BB]/30 flex items-center justify-center shrink-0 shadow-md">
              <Music className="w-4 h-4 text-[#F8AD1E]" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-baloo font-extrabold text-[#EED6BB] flex items-center gap-1.5">
                <span className="truncate">Nhạc Giáng Sinh</span>
              </h2>
              <p className="text-xs text-[#EED6BB]/70 truncate">
                Giai điệu lễ hội ấm áp
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng trình phát nhạc"
            title="Đóng trình phát nhạc"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl hover:bg-[#166138]/60 text-[#EED6BB]/75 hover:text-[#EED6BB] transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Container */}
        <div className="flex-1 overflow-y-auto space-y-3 pt-3 pr-1 custom-scrollbar">
          {/* 2. NOW PLAYING PANEL */}
          <div className="bg-[#071124]/90 rounded-lg p-3 border border-[#EED6BB]/15 shadow-inner flex flex-col gap-2.5">
            <div className="flex items-center gap-3">
              {/* Spinning Vinyl Record */}
              <div className="relative shrink-0">
                <div
                  className={`w-11 h-11 rounded-full bg-gradient-to-tr from-[#B11E31] via-[#F8AD1E] to-[#166138] p-[2px] shadow-lg ${isPlaying ? 'animate-spin [animation-duration:3.5s]' : ''
                    }`}
                >
                  <div className="w-full h-full rounded-full bg-[#0E2240] flex items-center justify-center text-lg">
                    <span aria-hidden="true">{currentSong.icon || '🎵'}</span>
                  </div>
                </div>
              </div>

              {/* Title & Artist */}
              <div className="flex-1 min-w-0 overflow-hidden">
                <div className="text-[11px] uppercase font-bold text-[#FDE68A] tracking-wider mb-0.5 flex items-center gap-1.5">
                  <span>{isPlaying ? 'Đang phát' : 'Đã chọn'}</span>
                </div>

                <div className="overflow-hidden relative whitespace-nowrap w-full py-0.5">
                  {isTitleLong ? (
                    <div className="animate-marquee inline-flex items-center gap-8">
                      <span className="font-bold text-[#EED6BB] text-xs sm:text-sm">
                        {currentSong.title}{' '}
                        <span className="text-[#EED6BB]/70 font-normal text-xs">
                          • {currentSong.artist}
                        </span>
                      </span>
                      <span aria-hidden="true" className="font-bold text-[#EED6BB] text-xs sm:text-sm">
                        {currentSong.title}{' '}
                        <span className="text-[#EED6BB]/70 font-normal text-xs">
                          • {currentSong.artist}
                        </span>
                      </span>
                    </div>
                  ) : (
                    <div className="font-bold text-[#EED6BB] text-xs sm:text-sm truncate">
                      {currentSong.title}{' '}
                      <span className="text-[#EED6BB]/70 font-normal text-xs">
                        • {currentSong.artist}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Play/Pause Button & Volume Control */}
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#EED6BB]/10">
              <button
                type="button"
                onClick={togglePlay}
                className={`relative flex-1 min-h-[40px] py-2 px-3 rounded-lg font-baloo font-bold text-xs flex items-center justify-center gap-1.5 shadow transition active:scale-95 cursor-pointer border ${isPlaying
                    ? 'bg-[#B11E31] hover:bg-[#941828] text-[#EED6BB] border-[#EED6BB]/30'
                    : 'bg-[#166138] hover:bg-[#1c7544] text-[#EED6BB] border-[#EED6BB]/30'
                  }`}
              >
                <ButtonSnowCap variant="corner" />
                {isPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                    <span>Tạm Dừng</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                    <span>Phát Nhạc</span>
                  </>
                )}
              </button>

              <div className="flex items-center gap-1.5 px-2.5 min-h-[40px] bg-[#0E2240] rounded-xl border border-[#EED6BB]/20 shrink-0">
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={isMuted ? 'Bật tiếng' : 'Tắt tiếng'}
                  title={isMuted ? 'Bật tiếng' : 'Tắt tiếng'}
                  className="p-1 text-[#EED6BB]/80 hover:text-[#F8AD1E] transition cursor-pointer"
                >
                  {isMuted || volume === 0 ? (
                    <VolumeX className="w-4 h-4 text-[#EE6B7A]" aria-hidden="true" />
                  ) : (
                    <Volume2 className="w-4 h-4 text-[#F8AD1E]" aria-hidden="true" />
                  )}
                </button>
                <div className="w-16 sm:w-20">
                  <Slider
                    min={0}
                    max={100}
                    step={1}
                    value={[isMuted ? 0 : volume]}
                    onValueChange={(vals) => setVolume(vals[0] ?? 0)}
                    aria-label="Âm lượng nhạc Giáng Sinh"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 3. CUSTOM LINK */}
          <form onSubmit={handleCustomSubmit} className="flex flex-col gap-1.5">
            <label htmlFor="custom-music-link" className="text-xs font-semibold text-[#FDE68A] flex items-center gap-1.5">
              <LinkIcon className="w-3.5 h-3.5 text-[#F8AD1E]" aria-hidden="true" />
              <span>Dán liên kết nhạc YouTube bất kỳ:</span>
            </label>
            <div className="flex gap-1.5">
              <input
                id="custom-music-link"
                type="text"
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                placeholder="https://youtu.be/..."
                className="flex-1 min-w-0 min-h-[40px] px-3 py-1.5 bg-[#071124] border border-[#EED6BB]/25 rounded-xl text-base sm:text-xs text-[#EED6BB] placeholder-[#EED6BB]/45 focus:outline-none focus:border-[#F8AD1E] transition"
              />
              <button
                type="submit"
                disabled={isApplyingCustom || !customInput.trim()}
                className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#F8AD1E] hover:brightness-105 disabled:opacity-50 text-[#091810] font-baloo font-extrabold text-xs flex items-center gap-1 shadow transition active:scale-95 shrink-0 cursor-pointer"
              >
                {isApplyingCustom ? (
                  <span>...</span>
                ) : (
                  <>
                    <Play className="w-3 h-3 fill-current" aria-hidden="true" />
                    <span>Phát</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* 4. PLAYLIST */}
          <div className="flex flex-col gap-1.5">
            <div className="text-xs font-bold text-[#FDE68A] flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#F8AD1E]" aria-hidden="true" />
                <span>Danh sách tuyển chọn</span>
              </div>
              <span className="text-[11px] text-[#EED6BB]/70 font-normal">
                {playlist.length} bài
              </span>
            </div>

            <div className="space-y-1.5 max-h-[190px] overflow-y-auto pr-1 custom-scrollbar">
              {playlist.map((song) => {
                const isSelected = currentSong.youtubeId === song.youtubeId;

                return (
                  <button
                    key={song.id}
                    type="button"
                    onClick={() => selectSong(song, true)}
                    className={`w-full min-h-[44px] text-left group flex items-center justify-between gap-2 p-2.5 rounded-xl border transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E] ${isSelected
                        ? 'bg-[#166138]/75 border-[#F8AD1E]/60 shadow-md'
                        : 'bg-[#071124]/60 hover:bg-[#166138]/35 border-[#EED6BB]/15 hover:border-[#EED6BB]/30'
                      }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span aria-hidden="true" className="text-base shrink-0">{song.icon}</span>
                      <div className="min-w-0">
                        <p
                          className={`text-xs font-bold truncate ${isSelected ? 'text-[#FDE68A]' : 'text-[#EED6BB]'
                            }`}
                        >
                          {song.title}
                        </p>
                        <p className="text-[11px] text-[#EED6BB]/70 truncate">{song.artist}</p>
                      </div>
                    </div>

                    <div className="shrink-0 flex items-center">
                      {isSelected ? (
                        <span
                          className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${isPlaying
                              ? 'text-[#FDE68A] bg-[#B11E31]/80 border-[#EED6BB]/30'
                              : 'text-[#EED6BB] bg-[#0D3B22] border-[#EED6BB]/25'
                            }`}
                        >
                          {isPlaying ? 'Đang phát' : 'Đã chọn'}
                        </span>
                      ) : (
                        <span className="p-1.5 rounded-lg bg-[#0E2240] group-hover:bg-[#F8AD1E] group-hover:text-[#091810] text-[#EED6BB]/80 transition">
                          <Play className="w-3 h-3 fill-current" aria-hidden="true" />
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 5. SAVE MUSIC FOR OWNER */}
          {isTreeOwner && treeId && onSaveTreeMusic ? (
            <div className="pt-2 border-t border-[#EED6BB]/15">
              <button
                type="button"
                onClick={handleSaveMusicForTree}
                disabled={isSavingTree}
                className="w-full min-h-[44px] py-2 px-3 rounded-lg bg-[#F8AD1E] hover:brightness-105 disabled:opacity-50 text-[#091810] font-baloo font-extrabold text-xs flex items-center justify-center gap-2 shadow-lg transition active:scale-95 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {isSavingTree
                    ? 'Đang lưu cấu hình...'
                    : 'Lưu làm nhạc nền cho cây của bạn'}
                </span>
              </button>
              <p className="text-[11px] text-center text-[#EED6BB]/70 mt-1.5">
                Khách ghé thăm cây của bạn sẽ nghe bài hát này.
              </p>
            </div>
          ) : (
            <div className="pt-1.5 text-center">
              <p className="text-[11px] text-[#EED6BB]/70">
                Âm nhạc Giáng Sinh giúp không gian thêm ấm áp.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
