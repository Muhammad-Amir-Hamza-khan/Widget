import { useEffect, useState } from 'react';
import {
  Eye,
  EyeOff,
  FolderOpen,
  MonitorPlay,
  Pause,
  Play,
  Plus,
  Sparkles,
  Square,
} from 'lucide-react';
import { useDreamDeskStore } from '../stores/useDreamDeskStore';
import { RainyForestCanvas } from '../wallpaper/RainyForestCanvas';
import { WidgetFrame } from '../widgets/WidgetFrame';
import { fetchWeatherForecast, formatTemperature, describeWeatherCode } from '../services/weatherService';
import type { WeatherData } from '../types/dreamdesk';

export function OverviewPage() {
  const config = useDreamDeskStore((s) => s.config);
  const telemetry = useDreamDeskStore((s) => s.telemetry);
  const updateWallpaperSettings = useDreamDeskStore((s) => s.updateWallpaperSettings);
  const addWidget = useDreamDeskStore((s) => s.addWidget);
  const setAllWidgetsVisible = useDreamDeskStore((s) => s.setAllWidgetsVisible);
  const setActiveSection = useDreamDeskStore((s) => s.setActiveSection);
  const setDesktopStageMode = useDreamDeskStore((s) => s.setDesktopStageMode);
  const setSetupWizardOpen = useDreamDeskStore((s) => s.setSetupWizardOpen);

  const [overviewWeather, setOverviewWeather] = useState<WeatherData | null>(null);

  const weatherWidget = config.widgets.find((w) => w.type === 'weather');
  const weatherCfg = weatherWidget?.weather;

  useEffect(() => {
    if (!weatherCfg) return;
    let active = true;
    void fetchWeatherForecast({
      latitude: weatherCfg.latitude,
      longitude: weatherCfg.longitude,
      city: weatherCfg.city,
      country: weatherCfg.country,
    })
      .then((res) => {
        if (active) setOverviewWeather(res);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [weatherCfg?.latitude, weatherCfg?.longitude, weatherCfg?.city, weatherCfg?.country]);

  const activeWallpaper =
    config.wallpapers.find((w) => w.id === config.wallpaper.activeId) ?? config.wallpapers[0];
  const activeWidgets = config.widgets.filter((w) => w.enabled && w.visible);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-[#F5F5F5]">
            Desktop Overview
          </h1>
          <p className="mt-1 text-sm text-[#92999C]">
            Active scene, live system telemetry, and floating widget controls.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSetupWizardOpen(true)}
            className="flex items-center gap-2 rounded-lg border border-white/14 bg-[#111619] px-3.5 py-2 text-xs font-medium text-[#F5F5F5] hover:bg-white/10"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#C8B795]" />
            <span>Setup Wizard</span>
          </button>
          <button
            type="button"
            onClick={() => setDesktopStageMode(true)}
            className="flex items-center gap-2 rounded-lg bg-[#C8B795] px-4 py-2 text-xs font-semibold text-[#080B0D] hover:opacity-90"
          >
            <MonitorPlay className="h-3.5 w-3.5" />
            <span>Open Desktop Stage</span>
          </button>
        </div>
      </div>

      {/* Live Desktop Stage Preview Card */}
      <div className="overflow-hidden rounded-xl border border-white/14 bg-[#111619]">
        <div className="relative h-80 w-full overflow-hidden bg-[#080B0D] sm:h-96">
          <RainyForestCanvas
            wallpaper={activeWallpaper}
            settings={config.wallpaper}
            fpsLimit={config.fpsLimit}
            className="h-full w-full"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080B0D]/80 via-transparent to-transparent" />
          <div className="absolute inset-0 overflow-hidden">
            {activeWidgets
              .filter((w) => w.monitorId === config.activeMonitorId)
              .map((widget) => (
                <WidgetFrame key={widget.id} widget={widget} interactive={false} scale={0.58} />
              ))}
          </div>

          <div className="pointer-events-none absolute right-5 bottom-4 left-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="text-xs text-[#C8B795]">Active Wallpaper · {activeWallpaper.category}</div>
              <div className="font-display text-xl font-semibold text-[#F5F5F5]">
                {activeWallpaper.title}
              </div>
            </div>

            <div className="pointer-events-auto flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => updateWallpaperSettings({ status: 'playing' })}
                className="flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#0F1316]/85 px-3 py-1.5 text-xs font-medium text-[#F5F5F5] backdrop-blur hover:bg-white/15"
              >
                <Play className="h-3.5 w-3.5 text-[#C8B795]" />
                <span>Start</span>
              </button>
              <button
                type="button"
                onClick={() => updateWallpaperSettings({ status: 'paused' })}
                className="flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#0F1316]/85 px-3 py-1.5 text-xs font-medium text-[#F5F5F5] backdrop-blur hover:bg-white/15"
              >
                <Pause className="h-3.5 w-3.5" />
                <span>Pause</span>
              </button>
              <button
                type="button"
                onClick={() => updateWallpaperSettings({ status: 'stopped' })}
                className="flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#0F1316]/85 px-3 py-1.5 text-xs font-medium text-[#F5F5F5] backdrop-blur hover:bg-white/15"
              >
                <Square className="h-3.5 w-3.5" />
                <span>Stop</span>
              </button>
            </div>
          </div>
        </div>

        {/* Quick Control Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-5 py-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                addWidget('clock');
                setActiveSection('widgets');
              }}
              className="flex items-center gap-1.5 rounded-lg border border-white/14 bg-white/5 px-3 py-1.5 text-xs font-medium text-[#F5F5F5] hover:bg-white/10"
            >
              <Plus className="h-3.5 w-3.5 text-[#C8B795]" />
              <span>Add Widget</span>
            </button>
            <button
              type="button"
              onClick={() => setAllWidgetsVisible(false)}
              className="flex items-center gap-1.5 rounded-lg border border-white/14 bg-white/5 px-3 py-1.5 text-xs font-medium text-[#F5F5F5] hover:bg-white/10"
            >
              <EyeOff className="h-3.5 w-3.5" />
              <span>Hide All Widgets</span>
            </button>
            <button
              type="button"
              onClick={() => setAllWidgetsVisible(true)}
              className="flex items-center gap-1.5 rounded-lg border border-white/14 bg-white/5 px-3 py-1.5 text-xs font-medium text-[#F5F5F5] hover:bg-white/10"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>Restore Widgets</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setActiveSection('wallpapers')}
            className="flex items-center gap-1.5 text-xs font-medium text-[#C8B795] hover:underline"
          >
            <FolderOpen className="h-3.5 w-3.5" />
            <span>Open Wallpaper Gallery</span>
          </button>
        </div>
      </div>

      {/* 8-Card Status & Telemetry Grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-white/12 bg-[#111619] p-4">
          <div className="text-xs text-[#92999C]">Wallpaper Status</div>
          <div className="mt-1.5 font-display text-lg font-semibold capitalize text-[#F5F5F5]">
            {config.wallpaper.status}
          </div>
          <div className="mt-1 text-xs text-[#92999C] tabular-nums">
            Target {config.fpsLimit} FPS · {config.performancePreset}
          </div>
        </div>

        <div className="rounded-xl border border-white/12 bg-[#111619] p-4">
          <div className="text-xs text-[#92999C]">Active Widgets</div>
          <div className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-[#F5F5F5]">
            {activeWidgets.length} / {config.widgets.length}
          </div>
          <div className="mt-1 text-xs text-[#92999C]">
            {config.monitors.filter((m) => m.connected).length} monitors connected
          </div>
        </div>

        <div className="rounded-xl border border-white/12 bg-[#111619] p-4">
          <div className="text-xs text-[#92999C]">Host CPU Usage</div>
          <div className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-[#F5F5F5]">
            {telemetry ? `${telemetry.cpuLoad.toFixed(1)}%` : '—'}
          </div>
          <div className="mt-1 truncate text-xs text-[#92999C]">
            {telemetry
              ? `${telemetry.cpuCores} cores${telemetry.cpuSpeedGhz ? ` · ${telemetry.cpuSpeedGhz} GHz` : ''}`
              : 'Sampling hardware...'}
          </div>
        </div>

        <div className="rounded-xl border border-white/12 bg-[#111619] p-4">
          <div className="flex items-center justify-between text-xs text-[#92999C]">
            <span>Host Memory</span>
            <span>{telemetry?.isContainerized ? 'Cloud Container' : 'Local Host'}</span>
          </div>
          <div className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-[#F5F5F5]">
            {telemetry ? `${telemetry.ramPercent.toFixed(0)}%` : '—'}
          </div>
          <div className="mt-1 font-mono text-xs tabular-nums text-[#92999C]">
            {telemetry
              ? `${telemetry.memoryDetails.inUseGb} / ${telemetry.memoryDetails.totalGb} GB · Avail ${telemetry.memoryDetails.availableGb} GB`
              : 'Sampling memory...'}
          </div>
        </div>

        <div className="rounded-xl border border-white/12 bg-[#111619] p-4">
          <div className="text-xs text-[#92999C]">Battery Status</div>
          <div className="mt-1.5 font-mono text-lg font-semibold tabular-nums text-[#F5F5F5]">
            {telemetry?.battery.hasBattery && telemetry.battery.percent !== null
              ? `${telemetry.battery.percent}%`
              : 'AC Power'}
          </div>
          <div className="mt-1 text-xs text-[#92999C]">
            {telemetry?.battery.hasBattery
              ? telemetry.battery.isCharging
                ? 'Charging adapter connected'
                : 'Running on battery'
              : 'No battery detected (Desktop)'}
          </div>
        </div>

        <div className="rounded-xl border border-white/12 bg-[#111619] p-4">
          <div className="text-xs text-[#92999C]">
            Weather · {weatherCfg?.city ?? 'Not configured'}
          </div>
          <div className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-[#F5F5F5]">
            {overviewWeather && weatherCfg
              ? formatTemperature(overviewWeather.temperature, weatherCfg.unit)
              : '—'}
          </div>
          <div className="mt-1 text-xs text-[#92999C]">
            {overviewWeather ? describeWeatherCode(overviewWeather.weatherCode) : 'Fetching Open-Meteo...'}
          </div>
        </div>

        <div className="rounded-xl border border-white/12 bg-[#111619] p-4">
          <div className="text-xs text-[#92999C]">Application Host</div>
          <div className="mt-1.5 font-display text-lg font-semibold text-[#F5F5F5]">
            {typeof window !== 'undefined' && window.dreamdesk ? 'Electron Native' : 'Web Studio Preview'}
          </div>
          <div className="mt-1 text-xs text-[#92999C]">
            Host strategy: {config.desktopHostMode}
          </div>
        </div>

        <div className="rounded-xl border border-white/12 bg-[#111619] p-4">
          <div className="text-xs text-[#92999C]">Wallpaper Performance</div>
          <div className="mt-1.5 font-display text-lg font-semibold capitalize text-[#F5F5F5]">
            {config.performancePreset.replace('-', ' ')}
          </div>
          <div className="mt-1 text-xs text-[#92999C]">
            {config.wallpaper.pauseOnFullscreen ? 'Auto-pause on fullscreen' : 'Always active'}
          </div>
        </div>
      </div>
    </div>
  );
}
