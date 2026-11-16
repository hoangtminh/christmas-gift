'use client';

import React, { useRef, useState } from 'react';
import {
  TreePine,
  Settings,
  X,
  Check,
  RotateCw,
  Sun,
  Snowflake,
  Maximize,
  Minimize,
  PartyPopper,
  Share2,
  RefreshCw,
  Upload,
} from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { TREE_STYLES_CATALOG } from '@/components/3d/ChristmasTree';
import { LeftDockSpeedOption } from '@/context/TreeViewContext';
import {
  ButtonSnowCap,
  HangingBauble,
  HangingStocking,
} from '../FestiveSnowDecor';
import { toast } from 'sonner';

export interface TreeModelPickerPanelProps {
  activeStyle: string;
  onSelectStyle: (styleId: string) => void;
  onClose: () => void;
  isOwner?: boolean;
}

export function TreeModelPickerPanel({
  activeStyle,
  onSelectStyle,
  onClose,
  isOwner = false,
}: TreeModelPickerPanelProps) {
  const [customModel, setCustomModel] = useState<{ name: string; url: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.glb')) {
      toast.error('Vui lòng chọn tệp mô hình 3D hợp lệ');
      return;
    }

    try {
      const blobUrl = URL.createObjectURL(file);
      setCustomModel({ name: file.name, url: blobUrl });
      onSelectStyle(blobUrl);
      toast.success(`Đang xem trước mẫu cây: ${file.name}`);
    } catch (err) {
      toast.error('Không thể mở tệp mô hình 3D: ' + String(err));
    }
  };

  return (
    <div className="relative bg-[#0E2240] rounded-xl p-4 w-full sm:w-[390px] border border-[#F8AD1E]/45 shadow-[0_18px_40px_rgba(4,10,22,0.9)] flex flex-col max-h-[calc(100dvh-96px)] sm:max-h-[calc(100dvh-110px)] overflow-visible text-[#EED6BB]">
      <ButtonSnowCap variant="icicle" ornament="holly" />
      <HangingBauble size="md" color="#166138" delay="0.3s" className="hidden sm:block absolute top-full right-5" />
      <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-[#EED6BB]/15 shrink-0 gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-[#166138] border border-[#EED6BB]/30 flex items-center justify-center shrink-0 shadow-sm">
            <TreePine className="w-4 h-4 text-[#F8AD1E]" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-baloo font-extrabold text-[#EED6BB] leading-tight truncate">
              Chọn Mẫu Cây Thông
            </h2>
            <p className="text-xs text-[#EED6BB]/70 truncate">
              {isOwner ? 'Bấm để áp dụng & lưu cho cây của bạn' : 'Bấm để xem trước kiểu dáng'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng bảng chọn mẫu cây"
          className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg hover:bg-[#166138]/50 text-[#EED6BB]/75 hover:text-[#EED6BB] transition cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <input
        type="file"
        ref={fileInputRef}
        accept=".glb"
        onChange={handleFileUpload}
        aria-label="Chọn tệp mô hình 3D từ thiết bị"
        className="hidden"
      />

      {customModel && (
        <button
          type="button"
          onClick={() => onSelectStyle(customModel.url)}
          className={`mb-2.5 w-full min-h-[40px] px-3 py-2 rounded-lg border flex items-center justify-between text-xs transition cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E] ${
            activeStyle === customModel.url
              ? 'bg-[#166138] border-[#F8AD1E]/70 text-[#FDE68A]'
              : 'bg-[#071124]/80 hover:bg-[#166138]/40 border-[#EED6BB]/20 text-[#EED6BB]'
          }`}
        >
          <span className="font-semibold truncate">{customModel.name}</span>
          {activeStyle === customModel.url && (
            <Check className="w-4 h-4 text-[#F8AD1E] shrink-0" aria-hidden="true" />
          )}
        </button>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 overflow-y-auto pr-1 custom-scrollbar">
        {TREE_STYLES_CATALOG.map((style) => {
          const isSelected = activeStyle === style.id;
          const shortLabel = style.name
            .replace(/\s*\(Mặc Định\)/i, '')
            .replace(/\s*\(christmas_tree\.glb\)/i, '')
            .replace(/\s*3D$/i, '');

          return (
            <Tooltip key={style.id}>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={() => onSelectStyle(style.id)}
                  aria-pressed={isSelected}
                  className={`group relative aspect-square rounded-xl border overflow-hidden flex flex-col transition-all cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E] ${
                    isSelected
                      ? 'border-[#F8AD1E] ring-2 ring-[#F8AD1E]/35 shadow-lg bg-[#166138]/45'
                      : 'border-[#EED6BB]/20 hover:border-[#F8AD1E]/60 bg-[#071124]/80 hover:bg-[#166138]/25'
                  }`}
                >
                  <div
                    className="flex-1 w-full relative flex items-center justify-center overflow-hidden p-1.5"
                    style={{
                      background: isSelected
                        ? 'radial-gradient(circle at 50% 45%, rgba(248,173,30,0.28) 0%, rgba(7,17,36,0.9) 85%)'
                        : 'radial-gradient(circle at 50% 45%, rgba(22,97,56,0.22) 0%, rgba(4,10,22,0.9) 85%)',
                    }}
                  >
                    {style.previewUrl ? (
                      <img
                        src={style.previewUrl}
                        alt={style.name}
                        loading="lazy"
                        className="w-full h-full object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.6)] transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <TreePine className="w-8 h-8 text-[#F8AD1E]/80" aria-hidden="true" />
                    )}

                    {isSelected && (
                      <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[#F8AD1E] text-[#091810] flex items-center justify-center shadow-md">
                        <Check className="w-3 h-3 stroke-[3]" aria-hidden="true" />
                      </span>
                    )}
                  </div>

                  <div
                    className={`w-full px-1.5 py-1 text-[11px] font-baloo font-semibold truncate border-t transition-colors ${
                      isSelected
                        ? 'bg-[#166138]/85 text-[#FDE68A] border-[#F8AD1E]/35'
                        : 'bg-[#040A16]/85 text-[#EED6BB]/90 border-[#EED6BB]/15 group-hover:text-[#EED6BB]'
                    }`}
                  >
                    {shortLabel}
                  </div>
                </button>
              </TooltipTrigger>
              <TooltipContent side="top">{style.name}</TooltipContent>
            </Tooltip>
          );
        })}
      </div>

      <div className="pt-2.5 mt-2.5 border-t border-[#EED6BB]/15 shrink-0">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="w-full min-h-[40px] flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-[#071124] hover:bg-[#166138]/55 border border-[#EED6BB]/25 text-xs font-baloo font-bold text-[#FDE68A] transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
        >
          <Upload className="w-3.5 h-3.5 text-[#F8AD1E]" aria-hidden="true" />
          <span>Tải mô hình 3D tùy chỉnh từ máy</span>
        </button>
      </div>
    </div>
  );
}

export interface SpaceSettingsPanelProps {
  snowDensity: LeftDockSpeedOption;
  onSelectSnowDensity: (density: LeftDockSpeedOption) => void;
  brightness: number;
  onBrightnessChange: (val: number) => void;
  autoRotate: boolean;
  onToggleAutoRotate: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onFireworks: () => void;
  onShare: () => void;
  onRefresh: () => void;
  onClose: () => void;
}

export function SpaceSettingsPanel({
  snowDensity,
  onSelectSnowDensity,
  brightness,
  onBrightnessChange,
  autoRotate,
  onToggleAutoRotate,
  isFullscreen,
  onToggleFullscreen,
  onFireworks,
  onShare,
  onRefresh,
  onClose,
}: SpaceSettingsPanelProps) {
  return (
    <div className="relative bg-[#0E2240] rounded-xl p-4 w-full sm:w-[340px] border border-[#F8AD1E]/45 shadow-[0_18px_40px_rgba(4,10,22,0.9)] flex flex-col max-h-[calc(100dvh-96px)] sm:max-h-[calc(100dvh-110px)] overflow-visible text-[#EED6BB]">
      <ButtonSnowCap variant="icicle" ornament="holly" />
      <HangingStocking size="md" flip delay="0.4s" className="hidden sm:block absolute top-full right-4" />
      <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-[#EED6BB]/15 shrink-0 gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-[#B11E31] border border-[#EED6BB]/30 flex items-center justify-center shrink-0 shadow-sm">
            <Settings className="w-4 h-4 text-[#F8AD1E]" aria-hidden="true" />
          </div>
          <h2 className="text-sm font-baloo font-extrabold text-[#EED6BB] truncate">
            Cài Đặt Không Gian
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng bảng cài đặt không gian"
          className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg hover:bg-[#166138]/50 text-[#EED6BB]/75 hover:text-[#EED6BB] transition cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto pr-1 custom-scrollbar space-y-4 text-xs">
        <div className="space-y-1.5">
          <label htmlFor="snow-density-trigger" className="flex items-center gap-1.5 text-[#EED6BB] font-baloo font-bold">
            <Snowflake className="w-3.5 h-3.5 text-[#F8AD1E]" aria-hidden="true" />
            <span>Mật độ tuyết rơi</span>
          </label>
          <Select
            value={snowDensity}
            onValueChange={(val) => onSelectSnowDensity(val as LeftDockSpeedOption)}
          >
            <SelectTrigger id="snow-density-trigger" aria-label="Mật độ tuyết rơi">
              <SelectValue placeholder="Chọn mật độ tuyết" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="medium">🌨️ Tuyết rơi vừa</SelectItem>
              <SelectItem value="blizzard">🌪️ Bão tuyết (Dày)</SelectItem>
              <SelectItem value="light">❄️ Tuyết rơi nhẹ</SelectItem>
              <SelectItem value="off">⏸️ Tắt tuyết</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-[#EED6BB] font-baloo font-bold">
            <div className="flex items-center gap-1.5">
              <Sun className="w-3.5 h-3.5 text-[#F8AD1E]" aria-hidden="true" />
              <span>Độ sáng không gian</span>
            </div>
            <span className="text-[#FDE68A] font-mono text-xs tabular-nums">{brightness}%</span>
          </div>
          <Slider
            min={15}
            max={100}
            step={5}
            value={[brightness]}
            onValueChange={(vals) => onBrightnessChange(vals[0] ?? 45)}
            aria-label="Độ sáng không gian"
          />
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-[#EED6BB]/15 min-h-[36px]">
          <div className="flex items-center gap-2 text-[#EED6BB] font-semibold">
            <RotateCw
              className={`w-4 h-4 ${
                autoRotate ? 'text-[#F8AD1E] motion-safe:animate-spin-slow' : 'text-[#EED6BB]/55'
              }`}
              aria-hidden="true"
            />
            <span>Tự động quay cây</span>
          </div>
          <Switch
            checked={autoRotate}
            onCheckedChange={onToggleAutoRotate}
            aria-label="Tự động quay cây"
          />
        </div>

        <div className="flex items-center justify-between min-h-[36px]">
          <div className="flex items-center gap-2 text-[#EED6BB] font-semibold">
            {isFullscreen ? (
              <Minimize className="w-4 h-4 text-[#F8AD1E]" aria-hidden="true" />
            ) : (
              <Maximize className="w-4 h-4 text-[#EED6BB]/70" aria-hidden="true" />
            )}
            <span>Toàn màn hình</span>
          </div>
          <Switch
            checked={isFullscreen}
            onCheckedChange={onToggleFullscreen}
            aria-label="Toàn màn hình"
          />
        </div>

        <div className="grid grid-cols-3 gap-2 pt-2.5 border-t border-[#EED6BB]/15">
          <button
            type="button"
            onClick={() => {
              onFireworks();
              onClose();
            }}
            className="min-h-[54px] flex flex-col items-center justify-center p-2 rounded-lg bg-[#B11E31] hover:bg-[#941828] border border-[#EED6BB]/30 text-[#EED6BB] shadow-[inset_0_2px_0_rgba(248,250,252,0.55),0_4px_10px_rgba(0,0,0,0.3)] transition cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
          >
            <PartyPopper className="w-4 h-4 mb-1 text-[#F8AD1E]" aria-hidden="true" />
            <span className="text-xs font-baloo font-bold">Pháo hoa</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onShare();
              onClose();
            }}
            className="min-h-[54px] flex flex-col items-center justify-center p-2 rounded-lg bg-[#166138] hover:bg-[#1c7544] border border-[#EED6BB]/30 text-[#EED6BB] transition cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
          >
            <Share2 className="w-4 h-4 mb-1 text-[#F8AD1E]" aria-hidden="true" />
            <span className="text-xs font-baloo font-bold">Chia sẻ</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onRefresh();
              onClose();
            }}
            className="min-h-[54px] flex flex-col items-center justify-center p-2 rounded-lg bg-[#071124] hover:bg-[#166138]/55 border border-[#EED6BB]/25 text-[#EED6BB] transition cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
          >
            <RefreshCw className="w-4 h-4 mb-1 text-[#F8AD1E]" aria-hidden="true" />
            <span className="text-xs font-baloo font-bold">Làm mới</span>
          </button>
        </div>
      </div>
    </div>
  );
}

