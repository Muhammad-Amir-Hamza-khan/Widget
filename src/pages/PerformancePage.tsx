import { useDreamDeskStore } from '../stores/useDreamDeskStore';
import type { PerformancePreset } from '../types/dreamdesk';

const PRESETS: Array<{ id: PerformancePreset; name: string; fps: number; summary: string }> = [
  {
    id: 'battery-saver',
    name: 'Battery Saver',
    fps: 15,
    summary: 'Caps shader loop at 15 FPS, lowers particle density, and pauses playback on battery.',
  },
  {
    id: 'balanced',
    name: 'Balanced',
    fps: 30,
    summary: 'Smooth 30 FPS glass rain animation with moderate GPU utilization for daily desktop work.',
  },
  {
    id: 'high-quality',
    name: 'High Quality',
    fps: 60,
    summary: 'Full 60 FPS refractive glass droplets, multi-layer fog, and dynamic audio spectrum response.',
  },
];

export function PerformancePage() {
  const config = useDreamDeskStore((s) => s.config);
  const telemetry = useDreamDeskStore((s) => s.telemetry);
  const history = useDreamDeskStore((s) => s.telemetryHistory);
  const setPerformancePreset = useDreamDeskStore((s) => s.setPerformancePreset);
  const updateGeneralSettings = useDreamDeskStore((s) => s.updateGeneralSettings);
  const updateWallpaperSettings = useDreamDeskStore((s) => s.updateWallpaperSettings);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-[#F5F5F5]">
          Performance & Power Optimization
        </h1>
        <p className="mt-1 text-sm text-[#92999C]">
          Manage frame budgets, fullscreen pause policies, and live resource consumption.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {PRESETS.map((p) => {
          const active = config.performancePreset === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setPerformancePreset(p.id)}
              className={`rounded-xl border p-5 text-left transition-colors ${
                active ? 'border-[#C8B795] bg-[#111619]' : 'border-white/12 bg-[#111619] hover:border-white/25'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-base font-semibold text-[#F5F5F5]">{p.name}</span>
                <span className="font-mono text-xs tabular-nums text-[#C8B795]">{p.fps} FPS</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#92999C]">{p.summary}</p>
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4 rounded-xl border border-white/12 bg-[#111619] p-5 text-xs">
          <h2 className="text-sm font-semibold text-[#F5F5F5]">Power & Frame Throttling</h2>

          <label className="flex cursor-pointer items-center justify-between border-b border-white/10 pb-3">
            <div>
              <div className="text-sm text-[#F5F5F5]">Pause during fullscreen apps / games</div>
              <div className="text-[#92999C]">Suspends canvas animation when a maximized foreground window is detected.</div>
            </div>
            <input
              type="checkbox"
              checked={config.wallpaper.pauseOnFullscreen}
              onChange={(e) => updateWallpaperSettings({ pauseOnFullscreen: e.target.checked })}
              className="h-4 w-4 accent-[#C8B795]"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between border-b border-white/10 pb-3">
            <div>
              <div className="text-sm text-[#F5F5F5]">Reduce or pause on battery power</div>
              <div className="text-[#92999C]">Automatically scales down rain particle simulation when unplugged.</div>
            </div>
            <input
              type="checkbox"
              checked={config.wallpaper.pauseOnBattery}
              onChange={(e) => updateWallpaperSettings({ pauseOnBattery: e.target.checked })}
              className="h-4 w-4 accent-[#C8B795]"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between">
            <div>
              <div className="text-sm text-[#F5F5F5]">Hardware GPU Compositing</div>
              <div className="text-[#92999C]">Uses Chromium GPU rasterization for smooth backdrop blur layers.</div>
            </div>
            <input
              type="checkbox"
              checked={config.hardwareAcceleration}
              onChange={(e) => updateGeneralSettings({ hardwareAcceleration: e.target.checked })}
              className="h-4 w-4 accent-[#C8B795]"
            />
          </label>
        </div>

        <div className="rounded-xl border border-white/12 bg-[#111619] p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#F5F5F5]">Live Resource Telemetry</h2>
            <span className="font-mono text-xs tabular-nums text-[#92999C]">
              {telemetry ? `${telemetry.cpuLoad.toFixed(1)}% CPU · ${telemetry.ramPercent.toFixed(0)}% RAM` : 'Sampling'}
            </span>
          </div>
          <div className="mt-4 h-36 rounded-lg border border-white/10 bg-[#080B0D] p-3">
            {history.length < 2 ? (
              <div className="flex h-full items-center justify-center text-xs text-[#92999C]">
                Collecting hardware telemetry samples...
              </div>
            ) : (
              <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="h-full w-full">
                <polyline
                  fill="none"
                  stroke="#C8B795"
                  strokeWidth="1.4"
                  points={history
                    .map((pt, i) => `${(i / (history.length - 1)) * 100},${38 - (pt.cpu / 100) * 34}`)
                    .join(' ')}
                />
                <polyline
                  fill="none"
                  stroke="#A9B7B4"
                  strokeWidth="1.2"
                  strokeDasharray="2 2"
                  points={history
                    .map((pt, i) => `${(i / (history.length - 1)) * 100},${38 - (pt.ram / 100) * 34}`)
                    .join(' ')}
                />
              </svg>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
