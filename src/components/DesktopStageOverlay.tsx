import { Eye, EyeOff, Pause, Play, Volume2, VolumeX, X } from 'lucide-react';
import { useDreamDeskStore } from '../stores/useDreamDeskStore';
import { RainyForestCanvas } from '../wallpaper/RainyForestCanvas';
import { WidgetFrame } from '../widgets/WidgetFrame';

export function DesktopStageOverlay() {
  const desktopStageMode = useDreamDeskStore((s) => s.desktopStageMode);
  const setDesktopStageMode = useDreamDeskStore((s) => s.setDesktopStageMode);
  const config = useDreamDeskStore((s) => s.config);
  const selectedWidgetId = useDreamDeskStore((s) => s.selectedWidgetId);
  const setSelectedWidgetId = useDreamDeskStore((s) => s.setSelectedWidgetId);
  const updateWallpaperSettings = useDreamDeskStore((s) => s.updateWallpaperSettings);
  const setAllWidgetsVisible = useDreamDeskStore((s) => s.setAllWidgetsVisible);

  if (!desktopStageMode) return null;

  const activeWallpaper =
    config.wallpapers.find((w) => w.id === config.wallpaper.activeId) ?? config.wallpapers[0];
  const visibleWidgets = config.widgets.filter(
    (w) => w.enabled && w.monitorId === config.activeMonitorId
  );
  const anyVisible = visibleWidgets.some((w) => w.visible);

  return (
    <div className="fixed inset-0 z-50 bg-[#080B0D]">
      <RainyForestCanvas
        wallpaper={activeWallpaper}
        settings={config.wallpaper}
        fpsLimit={config.fpsLimit}
        className="h-full w-full"
      />

      <div className="absolute inset-0 overflow-hidden">
        {visibleWidgets.map((widget) => (
          <WidgetFrame
            key={widget.id}
            widget={widget}
            interactive
            selected={selectedWidgetId === widget.id}
            onSelect={() => setSelectedWidgetId(widget.id)}
          />
        ))}
      </div>

      {/* Minimal floating stage bar */}
      <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-xl border border-white/15 bg-[#0F1316]/85 px-4 py-2 text-xs text-[#F5F5F5] backdrop-blur-xl">
        <span className="pr-2 font-medium text-[#C8B795]">Desktop Stage</span>

        <button
          type="button"
          onClick={() =>
            updateWallpaperSettings({
              status: config.wallpaper.status === 'playing' ? 'paused' : 'playing',
            })
          }
          className="flex items-center gap-1.5 rounded-md px-2.5 py-1.5 hover:bg-white/10"
        >
          {config.wallpaper.status === 'playing' ? (
            <>
              <Pause className="h-3.5 w-3.5" />
              <span>Pause</span>
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5" />
              <span>Play</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() =>
            updateWallpaperSettings({ soundEnabled: !config.wallpaper.soundEnabled })
          }
          className="flex items-center gap-1.5 rounded-md px-2.5 py-1.5 hover:bg-white/10"
        >
          {config.wallpaper.soundEnabled ? (
            <>
              <Volume2 className="h-3.5 w-3.5 text-[#C8B795]" />
              <span>Rain Audio On</span>
            </>
          ) : (
            <>
              <VolumeX className="h-3.5 w-3.5" />
              <span>Muted</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => setAllWidgetsVisible(!anyVisible)}
          className="flex items-center gap-1.5 rounded-md px-2.5 py-1.5 hover:bg-white/10"
        >
          {anyVisible ? (
            <>
              <EyeOff className="h-3.5 w-3.5" />
              <span>Hide Widgets</span>
            </>
          ) : (
            <>
              <Eye className="h-3.5 w-3.5" />
              <span>Show Widgets</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => setDesktopStageMode(false)}
          className="ml-1 flex items-center gap-1.5 rounded-md bg-white/12 px-3 py-1.5 font-medium hover:bg-white/20"
        >
          <X className="h-3.5 w-3.5" />
          <span>Exit Stage</span>
        </button>
      </div>
    </div>
  );
}
