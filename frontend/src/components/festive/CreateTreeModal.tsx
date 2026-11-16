'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { X, Check } from 'lucide-react';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { TREE_STYLES_CATALOG } from '@/components/3d/ChristmasTree';
import {
  ButtonSnowCap,
  HangingCandyCane,
  HangingGoldBell,
} from './FestiveSnowDecor';

interface CreateTreeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTreeCreated?: (newTree: any) => void;
}

export function CreateTreeModal({ isOpen, onClose, onTreeCreated }: CreateTreeModalProps) {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [treeStyle, setTreeStyle] = useState('glb-decorated-snow');
  const [starColor, setStarColor] = useState('#FFD700');
  const [lightColor, setLightColor] = useState('#EF4444');
  const [musicTrack] = useState('jingle-bells');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slug || slug === title.toLowerCase().replace(/[^a-z0-9]/g, '-')) {
      const generatedSlug = val
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '');
      setSlug(generatedSlug);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !slug.trim()) {
      toast.error('Vui lòng nhập tên cây và đường dẫn');
      return;
    }

    try {
      setLoading(true);
      const res = await api.createTree({
        title: title.trim(),
        slug: slug.trim(),
        treeStyle,
        starColor,
        lightColor,
        musicTrack,
      });

      toast.success('🎄 Tạo cây thông thành công!', {
        description: `Link riêng của bạn: /tree/${res.slug}`,
      });

      if (onTreeCreated) {
        onTreeCreated(res);
      }
      onClose();
      router.push(`/tree/${res.slug}`);
    } catch (err: any) {
      toast.error(err.message || 'Không thể tạo cây thông');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="create-tree-heading" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#040A16]/85 animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-lg bg-[#0E2240] border border-[#EED6BB]/30 rounded-xl shadow-2xl p-5 sm:p-6 overflow-visible my-8 text-[#EED6BB]">
        <ButtonSnowCap variant="icicle" ornament="holly" />
        <HangingCandyCane size="md" delay="0.3s" className="hidden sm:block absolute top-full right-6" />
        <HangingGoldBell size="md" delay="0.6s" className="hidden sm:block absolute top-full left-6" />

        {/* Clipped Glow Backdrop */}
        <div aria-hidden="true" className="absolute inset-0 overflow-hidden rounded-xl pointer-events-none">
          <div className="absolute top-0 right-0 w-44 h-44 bg-christmas-green/20 rounded-full blur-3xl" />
        </div>

        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🎄</span>
            <div>
              <h2 id="create-tree-heading" className="font-jewelry text-xl tracking-wide text-[#EED6BB]">
                Tạo Cây Thông Noel Cá Nhân
              </h2>
              <p className="text-xs text-[#EED6BB]/75">
                Sở hữu không gian Giáng sinh 3D độc quyền của bạn
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            type="button" aria-label="Đóng"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-[#EED6BB]/75 hover:text-[#EED6BB] hover:bg-white/10 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Tree Title */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300">
                Tên cây thông của bạn <span className="text-red-400">*</span>
              </label>
              <span className={`text-[10px] ${title.length >= 28 ? 'text-amber-400 font-bold' : 'text-gray-400'}`}>
                {title.length}/30
              </span>
            </div>
            <input
              type="text"
              required
              maxLength={30}
              value={title}
              onChange={(e) => handleTitleChange(e.target.value.slice(0, 30))}
              placeholder="VD: Cây Noel Ấm Áp Của Alice"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#166138]/35 border border-[#EED6BB]/25 text-[#EED6BB] text-base sm:text-sm focus:outline-none focus:border-christmas-red transition"
            />
          </div>

          {/* Slug URL */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300">
                Đường dẫn chia sẻ riêng <span className="text-red-400">*</span>
              </label>
              <span className="text-[10px] text-gray-400">
                {slug.length}/30
              </span>
            </div>
            <div className="flex items-center rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm">
              <span className="text-gray-500 text-xs">/tree/</span>
              <input
                type="text"
                required
                maxLength={30}
                value={slug}
                onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 30))}
                placeholder="alice-noel"
                className="bg-transparent border-none text-white focus:outline-none flex-1 ml-1 text-sm text-christmas-gold-light"
              />
            </div>
          </div>

          {/* Tree Style */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300">
                Mô hình & Phong cách Cây Thông
              </label>
              <span className="text-[11px] text-christmas-gold-light">
                {TREE_STYLES_CATALOG.length} lựa chọn 3D
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs max-h-56 overflow-y-auto pr-1">
              {TREE_STYLES_CATALOG.map((style) => (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => setTreeStyle(style.id)}
                  className={`p-2.5 rounded-xl border text-left transition ${
                    treeStyle === style.id
                      ? 'border-christmas-red bg-christmas-red/15 text-white ring-1 ring-christmas-red'
                      : 'border-white/10 bg-white/5 text-gray-300 hover:bg-white/10'
                  }`}
                >
                  <div className="font-semibold flex items-center justify-between">
                    <span className="truncate pr-1">{style.name}</span>
                    {treeStyle === style.id && <Check className="w-3.5 h-3.5 text-christmas-red-light shrink-0" />}
                  </div>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-[10px] text-gray-400 truncate max-w-[120px]">{style.desc}</span>
                    <span className="text-[10px] px-1 py-0.2 rounded font-bold uppercase shrink-0 bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      {style.tag}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Star & Light Colors */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1">
                Màu ngôi sao đỉnh cây
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={starColor}
                  onChange={(e) => setStarColor(e.target.value)}
                  className="w-9 h-9 rounded-lg bg-transparent cursor-pointer border border-white/20 p-0.5"
                />
                <span className="text-xs text-gray-300 font-mono">{starColor}</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1">
                Màu đèn dây nhấp nháy
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={lightColor}
                  onChange={(e) => setLightColor(e.target.value)}
                  className="w-9 h-9 rounded-lg bg-transparent cursor-pointer border border-white/20 p-0.5"
                />
                <span className="text-xs text-gray-300 font-mono">{lightColor}</span>
              </div>
            </div>
          </div>

          {/* Submit */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-medium text-gray-400 hover:text-white transition"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={loading}
              className="relative px-6 py-2.5 rounded-lg text-xs font-baloo font-extrabold uppercase tracking-wider bg-gradient-to-b from-[#B11E31] to-[#941828] hover:brightness-110 text-[#EED6BB] border border-[#EED6BB]/35 shadow-lg shadow-red-900/40 transition disabled:opacity-50 cursor-pointer"
            >
              <ButtonSnowCap variant="puffy" ornament="holly" />
              {loading ? 'Đang tạo cây...' : 'Khởi Tạo Cây Noel 3D'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

