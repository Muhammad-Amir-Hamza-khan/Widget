import { useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { DesktopStageOverlay } from './components/DesktopStageOverlay';
import { SetupWizardModal } from './components/SetupWizardModal';
import { FolderExplorerModal } from './components/FolderExplorerModal';
import { OverviewPage } from './pages/OverviewPage';
import { WallpapersPage } from './pages/WallpapersPage';
import { WidgetsStudioPage } from './pages/WidgetsStudioPage';
import { WidgetStorePage } from './pages/WidgetStorePage';
import { ThemesPage } from './pages/ThemesPage';
import { DisplaySettingsPage } from './pages/DisplaySettingsPage';
import { PerformancePage } from './pages/PerformancePage';
import { GeneralSettingsPage } from './pages/GeneralSettingsPage';
import { AboutPage } from './pages/AboutPage';
import { useDreamDeskStore } from './stores/useDreamDeskStore';
import { fetchSystemTelemetry } from './services/systemInfoService';
import { ambientAudioEngine } from './services/ambientAudioEngine';
import { THEME_TOKENS } from './utils/settingsStorage';
import { RainyForestCanvas } from './wallpaper/RainyForestCanvas';
import { WidgetFrame } from './widgets/WidgetFrame';

export function App() {
  const activeSection = useDreamDeskStore((s) => s.activeSection);
  const config = useDreamDeskStore((s) => s.config);
  const setTelemetry = useDreamDeskStore((s) => s.setTelemetry);
  const setTelemetryError = useDreamDeskStore((s) => s.setTelemetryError);

  // Support dedicated Electron child windows (#/wallpaper/:monitorId and #/widget/:id)
  const hash = typeof window !== 'undefined' ? window.location.hash : '';

  // Sync initial widgets to Electron main process when main settings window mounts
  useEffect(() => {
    if (!hash && typeof window !== 'undefined' && window.dreamdesk?.syncWidgets) {
      void window.dreamdesk.syncWidgets(config.widgets);
    }
    if (hash.startsWith('#/widget/') && typeof document !== 'undefined') {
      document.documentElement.style.backgroundColor = 'transparent';
      document.body.style.backgroundColor = 'transparent';
    }
  }, [hash]); // eslint-disable-line react-hooks/exhaustive-deps

  // Poll host system telemetry
  useEffect(() => {
    let mounted = true;
    const poll = async () => {
      try {
        const data = await fetchSystemTelemetry();
        if (mounted) setTelemetry(data);
      } catch (err) {
        if (mounted) {
          setTelemetryError(err instanceof Error ? err.message : 'Telemetry unavailable');
        }
      }
    };
    void poll();
    const interval = window.setInterval(() => {
      void poll();
    }, 2500);
    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, [setTelemetry, setTelemetryError]);

  // Sync Web Audio rain ambience with wallpaper controls
  useEffect(() => {
    const active = config.wallpaper.status === 'playing' && config.wallpaper.soundEnabled;
    ambientAudioEngine.setRainAmbience(active, config.wallpaper.volume, config.wallpaper.rainIntensity);
  }, [config.wallpaper.status, config.wallpaper.soundEnabled, config.wallpaper.volume, config.wallpaper.rainIntensity]);

  if (hash.startsWith('#/wallpaper/')) {
    const monitorId = hash.replace('#/wallpaper/', '');
    const mon = config.monitors.find((m) => m.id === monitorId);
    const wp = config.wallpapers.find((w) => w.id === (mon?.wallpaperId ?? config.wallpaper.activeId)) ?? config.wallpapers[0];
    return (
      <div className="h-screen w-screen overflow-hidden bg-[#080B0D]">
        <RainyForestCanvas wallpaper={wp} settings={config.wallpaper} fpsLimit={config.fpsLimit} />
      </div>
    );
  }

  if (hash.startsWith('#/widget/')) {
    const widgetId = decodeURIComponent(hash.replace('#/widget/', ''));
    const widget = config.widgets.find((w) => w.id === widgetId);
    if (!widget) return null;
    return (
      <div
        className={`h-screen w-screen overflow-hidden bg-transparent ${
          widget.locked ? '' : 'electron-widget-drag'
        }`}
      >
        <WidgetFrame widget={{ ...widget, x: 0, y: 0 }} interactive={false} />
      </div>
    );
  }

  const tokens = THEME_TOKENS[config.theme];

  return (
    <div
      className="flex h-screen w-full overflow-hidden text-[#F5F5F5]"
      style={{ backgroundColor: tokens.bg }}
    >
      <Sidebar />

      <main className="flex-1 overflow-y-auto px-6 py-6 lg:px-10 lg:py-8">
        <div className="mx-auto max-w-6xl">
          {activeSection === 'overview' && <OverviewPage />}
          {activeSection === 'wallpapers' && <WallpapersPage />}
          {activeSection === 'widgets' && <WidgetsStudioPage />}
          {activeSection === 'store' && <WidgetStorePage />}
          {activeSection === 'themes' && <ThemesPage />}
          {activeSection === 'displays' && <DisplaySettingsPage />}
          {activeSection === 'performance' && <PerformancePage />}
          {activeSection === 'settings' && <GeneralSettingsPage />}
          {activeSection === 'about' && <AboutPage />}
        </div>
      </main>

      <DesktopStageOverlay />
      <SetupWizardModal />
      <FolderExplorerModal />
    </div>
  );
}

export default App;
