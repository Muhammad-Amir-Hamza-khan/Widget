import { create } from 'zustand';
import type {
  CustomPcMetricKey,
  DreamDeskConfig,
  MonitorConfig,
  NavSection,
  PerformancePreset,
  SystemTelemetry,
  ThemeId,
  WallpaperItem,
  WallpaperSettings,
  WidgetInstance,
  WidgetType,
} from '../types/dreamdesk';
import {
  createDefaultConfig,
  createWidgetInstance,
  LAYOUT_PRESETS,
  loadLocalConfig,
  migrateConfig,
  saveLocalConfig,
} from '../utils/settingsStorage';

const ALLOWED_WIDGET_TYPES: WidgetType[] = [
  'clock',
  'calendar',
  'weather',
  'system',
  'battery',
  'music',
  'drives',
  'notes',
  'launcher',
  'custom',
];

const ALLOWED_METRIC_KEYS = new Set<CustomPcMetricKey>([
  'cpu_load',
  'cpu_speed',
  'ram_in_use',
  'ram_available',
  'ram_committed',
  'ram_cached',
  'ram_hardware',
  'disk_primary',
  'uptime',
  'hostname',
  'os_platform',
  'battery',
]);

interface CustomWidgetDraft {
  name: string;
  subtitle: string;
  metrics: CustomPcMetricKey[];
  noteText?: string;
  accentColor: string;
}

interface DreamDeskState {
  config: DreamDeskConfig;
  activeSection: NavSection;
  selectedWidgetId: string | null;
  desktopStageMode: boolean;
  setupWizardOpen: boolean;
  telemetry: SystemTelemetry | null;
  telemetryHistory: Array<{ cpu: number; ram: number; timestamp: number }>;
  telemetryError: string | null;
  folderExplorerTarget: { key: string; label: string; path: string } | null;

  setActiveSection: (section: NavSection) => void;
  setSelectedWidgetId: (id: string | null) => void;
  setDesktopStageMode: (enabled: boolean) => void;
  setSetupWizardOpen: (open: boolean) => void;
  setFolderExplorerTarget: (target: { key: string; label: string; path: string } | null) => void;
  setTelemetry: (telemetry: SystemTelemetry) => void;
  setTelemetryError: (err: string | null) => void;

  setTheme: (theme: ThemeId) => void;
  setPerformancePreset: (preset: PerformancePreset) => void;
  updateGeneralSettings: (
    patch: Partial<
      Pick<
        DreamDeskConfig,
        | 'firstLaunchCompleted'
        | 'fpsLimit'
        | 'hardwareAcceleration'
        | 'startupWithWindows'
        | 'minimizeToTray'
        | 'confirmBeforeQuit'
        | 'desktopHostMode'
      >
    >
  ) => void;

  updateWallpaperSettings: (patch: Partial<WallpaperSettings>) => void;
  selectWallpaper: (wallpaperId: string, monitorId?: string) => void;
  installWallpaper: (wallpaperId: string) => void;
  removeWallpaper: (wallpaperId: string) => void;
  importCustomWallpaper: (item: WallpaperItem) => void;

  addWidget: (type: WidgetType, monitorId?: string) => string;
  createCustomPcWidget: (draft: CustomWidgetDraft) => string;
  duplicateWidget: (widgetId: string) => string | null;
  removeWidget: (widgetId: string) => void;
  updateWidget: (widgetId: string, patch: Partial<WidgetInstance>) => void;
  updateWidgetStyle: (widgetId: string, stylePatch: Partial<WidgetInstance['style']>) => void;
  setAllWidgetsVisible: (visible: boolean) => void;
  applyLayoutPreset: (presetId: string) => void;

  installStorePackage: (pkgId: string) => string | null;
  updateStorePackage: (pkgId: string) => void;
  importCustomWidgetPackage: (rawJson: string) => { ok: boolean; error?: string; widgetId?: string };

  toggleMonitorConnection: (monitorId: string) => void;
  addSimulatedMonitor: () => void;
  setActiveMonitorId: (monitorId: string) => void;
  updateMonitor: (monitorId: string, patch: Partial<MonitorConfig>) => void;

  restoreBackupConfig: (rawConfig: unknown) => void;
  resetToDefaults: () => void;
}

function persistConfig(next: DreamDeskConfig): void {
  saveLocalConfig(next);
  if (typeof window !== 'undefined' && window.dreamdesk) {
    void window.dreamdesk.saveConfig(next).catch(() => {});
    void window.dreamdesk.syncWidgets(next.widgets).catch(() => {});
  }
}

const initialConfig = loadLocalConfig();

export const useDreamDeskStore = create<DreamDeskState>((set, get) => ({
  config: initialConfig,
  activeSection: 'overview',
  selectedWidgetId: initialConfig.widgets[0]?.id ?? null,
  desktopStageMode: false,
  setupWizardOpen: false,
  telemetry: null,
  telemetryHistory: [],
  telemetryError: null,
  folderExplorerTarget: null,

  setActiveSection: (activeSection) => set({ activeSection }),
  setSelectedWidgetId: (selectedWidgetId) => set({ selectedWidgetId }),
  setDesktopStageMode: (desktopStageMode) => set({ desktopStageMode }),
  setSetupWizardOpen: (setupWizardOpen) => set({ setupWizardOpen }),
  setFolderExplorerTarget: (folderExplorerTarget) => set({ folderExplorerTarget }),

  setTelemetry: (telemetry) =>
    set((state) => ({
      telemetry,
      telemetryError: null,
      telemetryHistory: [
        ...state.telemetryHistory.slice(-29),
        { cpu: telemetry.cpuLoad, ram: telemetry.ramPercent, timestamp: telemetry.timestamp },
      ],
    })),

  setTelemetryError: (telemetryError) => set({ telemetryError }),

  setTheme: (theme) =>
    set((state) => {
      const next = { ...state.config, theme };
      persistConfig(next);
      return { config: next };
    }),

  setPerformancePreset: (preset) =>
    set((state) => {
      const fpsLimit = preset === 'battery-saver' ? 15 : preset === 'balanced' ? 30 : 60;
      const rainIntensity =
        preset === 'battery-saver' ? 0.35 : preset === 'balanced' ? 0.7 : state.config.wallpaper.rainIntensity;
      const next: DreamDeskConfig = {
        ...state.config,
        performancePreset: preset,
        fpsLimit,
        wallpaper: {
          ...state.config.wallpaper,
          rainIntensity,
          pauseOnBattery: preset === 'battery-saver' ? true : state.config.wallpaper.pauseOnBattery,
        },
      };
      persistConfig(next);
      return { config: next };
    }),

  updateGeneralSettings: (patch) =>
    set((state) => {
      const next = { ...state.config, ...patch };
      if (
        typeof patch.startupWithWindows === 'boolean' &&
        typeof window !== 'undefined' &&
        window.dreamdesk?.setStartup
      ) {
        void window.dreamdesk.setStartup(patch.startupWithWindows);
      }
      persistConfig(next);
      return { config: next };
    }),

  updateWallpaperSettings: (patch) =>
    set((state) => {
      const next = {
        ...state.config,
        wallpaper: { ...state.config.wallpaper, ...patch },
      };
      persistConfig(next);
      return { config: next };
    }),

  selectWallpaper: (wallpaperId, monitorId) =>
    set((state) => {
      const targetMonitor = monitorId ?? state.config.activeMonitorId;
      const next: DreamDeskConfig = {
        ...state.config,
        wallpaper: {
          ...state.config.wallpaper,
          activeId: wallpaperId,
          status: 'playing',
        },
        monitors: state.config.monitors.map((m) => (m.id === targetMonitor ? { ...m, wallpaperId } : m)),
      };
      persistConfig(next);
      return { config: next };
    }),

  installWallpaper: (wallpaperId) =>
    set((state) => {
      const next: DreamDeskConfig = {
        ...state.config,
        wallpapers: state.config.wallpapers.map((w) => (w.id === wallpaperId ? { ...w, installed: true } : w)),
      };
      persistConfig(next);
      return { config: next };
    }),

  removeWallpaper: (wallpaperId) =>
    set((state) => {
      const next: DreamDeskConfig = {
        ...state.config,
        wallpapers: state.config.wallpapers
          .filter((w) => w.isBuiltin || w.id !== wallpaperId)
          .map((w) => (w.id === wallpaperId ? { ...w, installed: false } : w)),
      };
      persistConfig(next);
      return { config: next };
    }),

  importCustomWallpaper: (item) =>
    set((state) => {
      const next: DreamDeskConfig = {
        ...state.config,
        wallpapers: [item, ...state.config.wallpapers],
        wallpaper: {
          ...state.config.wallpaper,
          activeId: item.id,
          status: 'playing',
        },
      };
      persistConfig(next);
      return { config: next };
    }),

  addWidget: (type, monitorId) => {
    const state = get();
    const offset = (state.config.widgets.length % 5) * 28;
    const widget = createWidgetInstance(type, {
      monitorId: monitorId ?? state.config.activeMonitorId,
      enabled: true,
      visible: true,
      x: 56 + offset,
      y: 56 + offset,
      zIndex: 10 + state.config.widgets.length,
    });
    const next = {
      ...state.config,
      widgets: [...state.config.widgets, widget],
    };
    persistConfig(next);
    set({ config: next, selectedWidgetId: widget.id });
    return widget.id;
  },

  createCustomPcWidget: (draft) => {
    const state = get();
    const safeMetrics = draft.metrics.filter((m) => ALLOWED_METRIC_KEYS.has(m));
    const finalMetrics: CustomPcMetricKey[] =
      safeMetrics.length > 0 ? safeMetrics : ['cpu_load', 'ram_in_use', 'disk_primary'];

    const customConfig = {
      subtitle: draft.subtitle.trim() || 'Custom PC Telemetry',
      metrics: finalMetrics,
      noteText: draft.noteText?.trim() || undefined,
    };

    const newPkgId = `pkg-custom-${Date.now()}`;
    const newPkg = {
      id: newPkgId,
      name: draft.name.trim() || 'Custom PC Widget',
      type: 'custom' as const,
      author: 'User Created',
      version: '1.0.0',
      latestVersion: '1.0.0',
      description: `Live PC widget tracking ${finalMetrics.length} system metric(s).`,
      category: 'Custom PC',
      installed: true,
      verifiedSignature: 'user-sandboxed-custom',
      defaultSize: { width: 290, height: 170 },
      customConfig,
    };

    const offset = (state.config.widgets.length % 5) * 24;
    const spawned = createWidgetInstance('custom', {
      title: newPkg.name,
      monitorId: state.config.activeMonitorId,
      enabled: true,
      visible: true,
      x: 72 + offset,
      y: 72 + offset,
      width: 290,
      height: draft.noteText?.trim() ? 196 : 164,
      zIndex: 10 + state.config.widgets.length,
      style: {
        backgroundColor: '#0F1316',
        opacity: 0.78,
        blur: 16,
        borderRadius: 12,
        shadowIntensity: 0.45,
        textColor: '#F5F5F5',
        accentColor: draft.accentColor || '#C8B795',
        fontFamily: 'Outfit',
      },
      custom: customConfig,
    });

    const next: DreamDeskConfig = {
      ...state.config,
      storePackages: [newPkg, ...state.config.storePackages],
      widgets: [...state.config.widgets, spawned],
    };
    persistConfig(next);
    set({ config: next, selectedWidgetId: spawned.id });
    return spawned.id;
  },

  duplicateWidget: (widgetId) => {
    const state = get();
    const src = state.config.widgets.find((w) => w.id === widgetId);
    if (!src) return null;
    const copy: WidgetInstance = {
      ...structuredClone(src),
      id: `${src.type}-${Math.random().toString(36).slice(2, 8)}`,
      title: `${src.title} Copy`,
      x: src.x + 28,
      y: src.y + 28,
      zIndex: src.zIndex + 1,
    };
    const next = {
      ...state.config,
      widgets: [...state.config.widgets, copy],
    };
    persistConfig(next);
    set({ config: next, selectedWidgetId: copy.id });
    return copy.id;
  },

  removeWidget: (widgetId) =>
    set((state) => {
      const widgets = state.config.widgets.filter((w) => w.id !== widgetId);
      const next = { ...state.config, widgets };
      persistConfig(next);
      return {
        config: next,
        selectedWidgetId: state.selectedWidgetId === widgetId ? widgets[0]?.id ?? null : state.selectedWidgetId,
      };
    }),

  updateWidget: (widgetId, patch) =>
    set((state) => {
      const next = {
        ...state.config,
        widgets: state.config.widgets.map((w) => (w.id === widgetId ? { ...w, ...patch } : w)),
      };
      persistConfig(next);
      return { config: next };
    }),

  updateWidgetStyle: (widgetId, stylePatch) =>
    set((state) => {
      const next = {
        ...state.config,
        widgets: state.config.widgets.map((w) =>
          w.id === widgetId ? { ...w, style: { ...w.style, ...stylePatch } } : w
        ),
      };
      persistConfig(next);
      return { config: next };
    }),

  setAllWidgetsVisible: (visible) =>
    set((state) => {
      const next = {
        ...state.config,
        widgets: state.config.widgets.map((w) => ({ ...w, visible })),
      };
      persistConfig(next);
      return { config: next };
    }),

  applyLayoutPreset: (presetId) =>
    set((state) => {
      const preset = LAYOUT_PRESETS.find((p) => p.id === presetId);
      if (!preset) return state;

      const updatedWidgets = state.config.widgets.map((w) => {
        const match = preset.widgets.find((pw) => pw.type === w.type);
        if (!match) {
          return { ...w, enabled: false };
        }
        return {
          ...w,
          enabled: true,
          visible: true,
          x: match.x,
          y: match.y,
          width: match.width,
          height: match.height,
          style: { ...w.style, ...match.style },
        };
      });

      const next: DreamDeskConfig = {
        ...state.config,
        theme: preset.theme,
        wallpaper: {
          ...state.config.wallpaper,
          activeId: preset.wallpaperId,
          status: 'playing',
        },
        widgets: updatedWidgets,
      };
      persistConfig(next);
      return { config: next };
    }),

  installStorePackage: (pkgId) => {
    const state = get();
    const pkg = state.config.storePackages.find((p) => p.id === pkgId);
    if (!pkg) return null;

    const nextPackages = state.config.storePackages.map((p) =>
      p.id === pkgId ? { ...p, installed: true } : p
    );

    const offset = (state.config.widgets.length % 5) * 26;
    const spawned = createWidgetInstance(pkg.type, {
      title: pkg.name,
      monitorId: state.config.activeMonitorId,
      enabled: true,
      visible: true,
      x: 64 + offset,
      y: 64 + offset,
      width: pkg.defaultSize.width,
      height: pkg.defaultSize.height,
      custom: pkg.customConfig ? { ...pkg.customConfig } : undefined,
    });

    const next: DreamDeskConfig = {
      ...state.config,
      storePackages: nextPackages,
      widgets: [...state.config.widgets, spawned],
    };
    persistConfig(next);
    set({ config: next, selectedWidgetId: spawned.id });
    return spawned.id;
  },

  updateStorePackage: (pkgId) =>
    set((state) => {
      const next = {
        ...state.config,
        storePackages: state.config.storePackages.map((p) =>
          p.id === pkgId ? { ...p, version: p.latestVersion } : p
        ),
      };
      persistConfig(next);
      return { config: next };
    }),

  importCustomWidgetPackage: (rawJson) => {
    try {
      const parsed = JSON.parse(rawJson) as Record<string, unknown>;
      if (
        typeof parsed.name !== 'string' ||
        typeof parsed.type !== 'string' ||
        !ALLOWED_WIDGET_TYPES.includes(parsed.type as WidgetType)
      ) {
        return {
          ok: false,
          error: 'Package manifest rejected: must declare a valid name and sandboxed widget type.',
        };
      }
      if ('eval' in parsed || 'script' in parsed || 'nodeIntegration' in parsed) {
        return {
          ok: false,
          error: 'Security check rejected package: arbitrary executable scripts are not permitted.',
        };
      }

      const rawMetrics = Array.isArray(parsed.metrics)
        ? parsed.metrics.filter((m): m is CustomPcMetricKey => ALLOWED_METRIC_KEYS.has(m as CustomPcMetricKey))
        : (['cpu_load', 'ram_in_use', 'disk_primary'] as CustomPcMetricKey[]);

      const customCfg =
        parsed.type === 'custom'
          ? {
              subtitle: typeof parsed.subtitle === 'string' ? parsed.subtitle : 'Imported PC Manifest',
              metrics: rawMetrics.length > 0 ? rawMetrics : (['cpu_load', 'ram_in_use'] as CustomPcMetricKey[]),
              noteText: typeof parsed.noteText === 'string' ? parsed.noteText : undefined,
            }
          : undefined;

      const state = get();
      const newPkg = {
        id: `pkg-custom-${Date.now()}`,
        name: parsed.name,
        type: parsed.type as WidgetType,
        author: typeof parsed.author === 'string' ? parsed.author : 'Local Package',
        version: typeof parsed.version === 'string' ? parsed.version : '1.0.0',
        latestVersion: typeof parsed.version === 'string' ? parsed.version : '1.0.0',
        description:
          typeof parsed.description === 'string'
            ? parsed.description
            : 'Validated local DreamDesk widget manifest.',
        category: 'Custom Package',
        installed: true,
        verifiedSignature: 'local-manifest-validated',
        defaultSize: { width: 290, height: 170 },
        customConfig: customCfg,
      };

      const offset = (state.config.widgets.length % 5) * 24;
      const spawned = createWidgetInstance(newPkg.type, {
        title: newPkg.name,
        monitorId: state.config.activeMonitorId,
        enabled: true,
        visible: true,
        x: 64 + offset,
        y: 64 + offset,
        width: 290,
        height: 170,
        custom: customCfg,
      });

      const next = {
        ...state.config,
        storePackages: [newPkg, ...state.config.storePackages],
        widgets: [...state.config.widgets, spawned],
      };
      persistConfig(next);
      set({ config: next, selectedWidgetId: spawned.id });
      return { ok: true, widgetId: spawned.id };
    } catch {
      return { ok: false, error: 'Malformed JSON package manifest.' };
    }
  },

  toggleMonitorConnection: (monitorId) =>
    set((state) => {
      const primary = state.config.monitors.find((m) => m.isPrimary) ?? state.config.monitors[0];
      const target = state.config.monitors.find((m) => m.id === monitorId);
      if (!target || target.isPrimary) return state;

      const willConnect = !target.connected;
      const monitors = state.config.monitors.map((m) =>
        m.id === monitorId ? { ...m, connected: willConnect } : m
      );

      const widgets = state.config.widgets.map((w) => {
        if (!willConnect && w.monitorId === monitorId) {
          return { ...w, savedMonitorId: monitorId, monitorId: primary.id };
        }
        if (willConnect && w.savedMonitorId === monitorId) {
          return { ...w, monitorId, savedMonitorId: undefined };
        }
        return w;
      });

      const activeMonitorId =
        !willConnect && state.config.activeMonitorId === monitorId ? primary.id : state.config.activeMonitorId;

      const next = { ...state.config, monitors, widgets, activeMonitorId };
      persistConfig(next);
      return { config: next };
    }),

  addSimulatedMonitor: () =>
    set((state) => {
      const idx = state.config.monitors.length + 1;
      const newMon: MonitorConfig = {
        id: `display-${idx}`,
        label: `External Display ${idx}`,
        width: 1920,
        height: 1080,
        scaleFactor: 1,
        isPrimary: false,
        connected: true,
        wallpaperId: state.config.wallpaper.activeId,
        x: state.config.monitors.reduce((acc, m) => acc + m.width, 0),
        y: 0,
      };
      const next = { ...state.config, monitors: [...state.config.monitors, newMon] };
      persistConfig(next);
      return { config: next };
    }),

  setActiveMonitorId: (activeMonitorId) =>
    set((state) => {
      const next = { ...state.config, activeMonitorId };
      persistConfig(next);
      return { config: next };
    }),

  updateMonitor: (monitorId, patch) =>
    set((state) => {
      const next = {
        ...state.config,
        monitors: state.config.monitors.map((m) => (m.id === monitorId ? { ...m, ...patch } : m)),
      };
      persistConfig(next);
      return { config: next };
    }),

  restoreBackupConfig: (rawConfig) =>
    set(() => {
      const migrated = migrateConfig(rawConfig);
      persistConfig(migrated);
      return { config: migrated, selectedWidgetId: migrated.widgets[0]?.id ?? null };
    }),

  resetToDefaults: () =>
    set(() => {
      const fresh = createDefaultConfig();
      persistConfig(fresh);
      return { config: fresh, selectedWidgetId: fresh.widgets[0]?.id ?? null };
    }),
}));
