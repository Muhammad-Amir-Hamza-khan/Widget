import { useRef, useState } from 'react';
import {
  Check,
  CloudRain,
  Download,
  Pause,
  Play,
  Square,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { useDreamDeskStore } from '../stores/useDreamDeskStore';
import type { WallpaperCategory } from '../types/dreamdesk';
import { RainyForestCanvas } from '../wallpaper/RainyForestCanvas';

const CATEGORIES: Array<'All' | WallpaperCategory> = [
  'All',
  'Rain',
  'Forest',
  'Nature',
  'Ocean',
  'Space',
  'Anime',
  'Abstract',
  'Minimal',
  'User created',
];

export function WallpapersPage() {
  const config = useDreamDeskStore((s) => s.config);
  const updateWallpaperSettings = useDreamDeskStore((s) => s.updateWallpaperSettings);
  const selectWallpaper = useDreamDeskStore((s) => s.selectWallpaper);
  const installWallpaper = useDreamDeskStore((s) => s.installWallpaper);
  const removeWallpaper = useDreamDeskStore((s) => s.removeWallpaper);
  const importCustomWallpaper = useDreamDeskStore((s) => s.importCustomWallpaper);

  const [category, setCategory] = useState<'All' | WallpaperCategory>('All');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const activeWallpaper =
    config.wallpapers.find((w) => w.id === config.wallpaper.activeId) ?? config.wallpapers[0];

  const filtered = config.wallpapers.filter((w) =>
    category === 'All' ? true : w.category === category
  );

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isVideo = file.type.startsWith('video/');
    const url = URL.createObjectURL(file);
    importCustomWallpaper({
      id: `user-${Date.now()}`,
      title: file.name.replace(/\.[^.]+$/, ''),
      author: 'Local Import',
      category: 'User created',
      engineType: isVideo ? 'video' : 'rainy-forest',
      thumbnailUrl: isVideo ? '/src/assets/images/wallpaper_rainy_forest_1797354914675.jpg' : url,
      sourceUrl: url,
      description: `User imported ${isVideo ? 'video' : 'image'} wallpaper (${file.name}).`,
      resolution: 'Custom',
      installed: true,
      isBuiltin: false,
      supportsRainOverlay: !isVideo,
      tags: ['User Created', isVideo ? 'Video' : 'Image'],
    });
  };

  return (
    <div className="space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,video/mp4,video/webm"
        onChange={handleImportFile}
        className="hidden"
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-[#F5F5F5]">
            Live Wallpaper Engine
          </h1>
          <p className="mt-1 text-sm text-[#92999C]">
            Default theme: Rainy Window & Nature · Customize shaders, ambience, and custom media.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-2 rounded-lg bg-[#C8B795] px-4 py-2 text-xs font-semibold text-[#080B0D] hover:opacity-90"
        >
          <Upload className="h-3.5 w-3.5" />
          <span>Import Image / Video</span>
        </button>
      </div>

      {/* Live Preview + Real-Time Engine Controls */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="overflow-hidden rounded-xl border border-white/14 bg-[#111619] lg:col-span-7">
          <div className="relative aspect-video w-full bg-[#080B0D]">
            <RainyForestCanvas
              wallpaper={activeWallpaper}
              settings={config.wallpaper}
              fpsLimit={config.fpsLimit}
              className="h-full w-full"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-4 py-3">
            <div>
              <div className="text-sm font-medium text-[#F5F5F5]">{activeWallpaper.title}</div>
              <div className="text-xs text-[#92999C]">
                {activeWallpaper.resolution} · {activeWallpaper.author}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => updateWallpaperSettings({ status: 'playing' })}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                  config.wallpaper.status === 'playing'
                    ? 'bg-[#C8B795] text-[#080B0D]'
                    : 'border border-white/14 text-[#F5F5F5] hover:bg-white/10'
                }`}
              >
                <Play className="inline h-3.5 w-3.5 mr-1" />
                Play
              </button>
              <button
                type="button"
                onClick={() => updateWallpaperSettings({ status: 'paused' })}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                  config.wallpaper.status === 'paused'
                    ? 'bg-white/20 text-[#F5F5F5]'
                    : 'border border-white/14 text-[#F5F5F5] hover:bg-white/10'
                }`}
              >
                <Pause className="inline h-3.5 w-3.5 mr-1" />
                Pause
              </button>
              <button
                type="button"
                onClick={() => updateWallpaperSettings({ status: 'stopped' })}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                  config.wallpaper.status === 'stopped'
                    ? 'bg-white/20 text-[#F5F5F5]'
                    : 'border border-white/14 text-[#F5F5F5] hover:bg-white/10'
                }`}
              >
                <Square className="inline h-3.5 w-3.5 mr-1" />
                Stop
              </button>
            </div>
          </div>
        </div>

        {/* Sliders & Atmospheric Controls */}
        <div className="space-y-4 rounded-xl border border-white/14 bg-[#111619] p-5 lg:col-span-5">
          <h2 className="text-sm font-semibold text-[#F5F5F5]">Atmospheric & Shader Controls</h2>

          <div className="space-y-3 text-xs">
            <label className="block">
              <div className="mb-1 flex justify-between text-[#92999C]">
                <span>Rain Intensity</span>
                <span className="font-mono tabular-nums text-[#F5F5F5]">
                  {Math.round(config.wallpaper.rainIntensity * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={config.wallpaper.rainIntensity}
                onChange={(e) => updateWallpaperSettings({ rainIntensity: Number(e.target.value) })}
                className="w-full accent-[#C8B795]"
              />
            </label>

            <label className="block">
              <div className="mb-1 flex justify-between text-[#92999C]">
                <span>Fog Density</span>
                <span className="font-mono tabular-nums text-[#F5F5F5]">
                  {Math.round(config.wallpaper.fogDensity * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={config.wallpaper.fogDensity}
                onChange={(e) => updateWallpaperSettings({ fogDensity: Number(e.target.value) })}
                className="w-full accent-[#C8B795]"
              />
            </label>

            <label className="block">
              <div className="mb-1 flex justify-between text-[#92999C]">
                <span>Animation Speed</span>
                <span className="font-mono tabular-nums text-[#F5F5F5]">
                  {config.wallpaper.animationSpeed.toFixed(1)}×
                </span>
              </div>
              <input
                type="range"
                min={0.2}
                max={2}
                step={0.1}
                value={config.wallpaper.animationSpeed}
                onChange={(e) => updateWallpaperSettings({ animationSpeed: Number(e.target.value) })}
                className="w-full accent-[#C8B795]"
              />
            </label>

            <label className="block">
              <div className="mb-1 flex justify-between text-[#92999C]">
                <span>Brightness</span>
                <span className="font-mono tabular-nums text-[#F5F5F5]">
                  {Math.round(config.wallpaper.brightness * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0.3}
                max={1.3}
                step={0.05}
                value={config.wallpaper.brightness}
                onChange={(e) => updateWallpaperSettings({ brightness: Number(e.target.value) })}
                className="w-full accent-[#C8B795]"
              />
            </label>

            <label className="block">
              <div className="mb-1 flex justify-between text-[#92999C]">
                <span>Backdrop Blur</span>
                <span className="font-mono tabular-nums text-[#F5F5F5]">{config.wallpaper.blur}px</span>
              </div>
              <input
                type="range"
                min={0}
                max={18}
                step={1}
                value={config.wallpaper.blur}
                onChange={(e) => updateWallpaperSettings({ blur: Number(e.target.value) })}
                className="w-full accent-[#C8B795]"
              />
            </label>

            <label className="block">
              <div className="mb-1 flex justify-between text-[#92999C]">
                <span>Ambient Rain Volume</span>
                <span className="font-mono tabular-nums text-[#F5F5F5]">
                  {Math.round(config.wallpaper.volume * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={config.wallpaper.volume}
                onChange={(e) => updateWallpaperSettings({ volume: Number(e.target.value) })}
                className="w-full accent-[#C8B795]"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 text-xs">
            <button
              type="button"
              onClick={() => updateWallpaperSettings({ soundEnabled: !config.wallpaper.soundEnabled })}
              className={`flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 ${
                config.wallpaper.soundEnabled
                  ? 'border-[#C8B795] bg-[#C8B795]/15 text-[#F5F5F5]'
                  : 'border-white/12 text-[#92999C] hover:text-[#F5F5F5]'
              }`}
            >
              {config.wallpaper.soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              <span>Rain Audio</span>
            </button>

            <button
              type="button"
              onClick={() => updateWallpaperSettings({ lightningEnabled: !config.wallpaper.lightningEnabled })}
              className={`flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 ${
                config.wallpaper.lightningEnabled
                  ? 'border-[#C8B795] bg-[#C8B795]/15 text-[#F5F5F5]'
                  : 'border-white/12 text-[#92999C] hover:text-[#F5F5F5]'
              }`}
            >
              <Zap className="h-3.5 w-3.5" />
              <span>Lightning</span>
            </button>

            <button
              type="button"
              onClick={() => updateWallpaperSettings({ autoRotate: !config.wallpaper.autoRotate })}
              className={`flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 ${
                config.wallpaper.autoRotate
                  ? 'border-[#C8B795] bg-[#C8B795]/15 text-[#F5F5F5]'
                  : 'border-white/12 text-[#92999C] hover:text-[#F5F5F5]'
              }`}
            >
              <CloudRain className="h-3.5 w-3.5" />
              <span>Auto-Rotate</span>
            </button>

            <button
              type="button"
              onClick={() =>
                updateWallpaperSettings({ pauseOnFullscreen: !config.wallpaper.pauseOnFullscreen })
              }
              className={`flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 ${
                config.wallpaper.pauseOnFullscreen
                  ? 'border-[#C8B795] bg-[#C8B795]/15 text-[#F5F5F5]'
                  : 'border-white/12 text-[#92999C] hover:text-[#F5F5F5]'
              }`}
            >
              <span>Fullscreen Pause</span>
            </button>
          </div>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-white/10 pb-3">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              category === cat
                ? 'bg-[#C8B795] text-[#080B0D]'
                : 'text-[#92999C] hover:bg-white/5 hover:text-[#F5F5F5]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Wallpaper Gallery Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-white/12 bg-[#111619] p-8 text-center">
          <div className="text-sm font-medium text-[#F5F5F5]">No wallpapers in {category}</div>
          <p className="mt-1 text-xs text-[#92999C]">
            Import a custom image or video wallpaper to populate this category.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((wp) => {
            const isActive = wp.id === config.wallpaper.activeId;
            return (
              <div
                key={wp.id}
                className={`overflow-hidden rounded-xl border bg-[#111619] transition-colors ${
                  isActive ? 'border-[#C8B795]' : 'border-white/12 hover:border-white/25'
                }`}
              >
                <div className="relative aspect-video bg-[#080B0D]">
                  <img
                    src={wp.thumbnailUrl}
                    alt={wp.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-[#F5F5F5]">{wp.title}</div>
                      <div className="mt-0.5 text-xs text-[#92999C]">
                        {wp.category} · {wp.resolution}
                      </div>
                    </div>
                    {!wp.isBuiltin && (
                      <button
                        type="button"
                        aria-label="Remove wallpaper"
                        onClick={() => removeWallpaper(wp.id)}
                        className="rounded p-1 text-[#92999C] hover:bg-white/10 hover:text-red-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <p className="mt-2 line-clamp-2 text-xs text-[#92999C]">{wp.description}</p>
                  <div className="mt-4 flex items-center justify-between gap-2">
                    {wp.installed ? (
                      <button
                        type="button"
                        onClick={() => selectWallpaper(wp.id)}
                        className={`flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium ${
                          isActive
                            ? 'bg-[#C8B795] text-[#080B0D]'
                            : 'border border-white/14 bg-white/5 text-[#F5F5F5] hover:bg-white/10'
                        }`}
                      >
                        {isActive && <Check className="h-3.5 w-3.5" />}
                        <span>{isActive ? 'Active on Display' : 'Apply Wallpaper'}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => installWallpaper(wp.id)}
                        className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-white/14 bg-white/5 px-3 py-2 text-xs font-medium text-[#F5F5F5] hover:bg-white/10"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Install Package</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
