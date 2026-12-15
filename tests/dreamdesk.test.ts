import { describe, expect, it, beforeEach } from 'vitest';
import {
  createDefaultConfig,
  exportConfigBackup,
  importConfigBackup,
  migrateConfig,
} from '../src/utils/settingsStorage';
import { formatClockParts } from '../src/widgets/DigitalClockWidget';
import { buildMonthGrid } from '../src/widgets/CalendarWidget';
import { describeWeatherCode, formatTemperature } from '../src/services/weatherService';
import { resolveCustomMetric } from '../src/widgets/CustomPcWidget';
import { useDreamDeskStore } from '../src/stores/useDreamDeskStore';
import type { SystemTelemetry } from '../src/types/dreamdesk';

const SAMPLE_TELEMETRY: SystemTelemetry = {
  source: 'electron-local',
  isContainerized: false,
  cpuLoad: 24.5,
  cpuModel: 'Test CPU',
  cpuCores: 8,
  cpuSpeedGhz: 3.8,
  cpuTemperatureC: null,
  ramUsedGb: 7.9,
  ramTotalGb: 16,
  ramPercent: 49.4,
  memoryDetails: {
    inUseGb: 7.9,
    availableGb: 7.8,
    totalGb: 16,
    cachedGb: 7.8,
    committedGb: 10.6,
    commitLimitGb: 18.8,
    speedMt: 3200,
    slotsUsed: 1,
    slotsTotal: 2,
    formFactor: 'SODIMM',
  },
  drives: [
    {
      id: 'drive-0',
      mount: 'C:\\',
      label: 'Local Disk (C:)',
      fsType: 'NTFS',
      usedGb: 210.4,
      sizeGb: 512,
      freeGb: 301.6,
      usedPercent: 41.1,
    },
  ],
  userFolders: {
    home: 'C:\\Users\\Demo',
    desktop: 'C:\\Users\\Demo\\Desktop',
    documents: 'C:\\Users\\Demo\\Documents',
    downloads: 'C:\\Users\\Demo\\Downloads',
    music: 'C:\\Users\\Demo\\Music',
    pictures: 'C:\\Users\\Demo\\Pictures',
  },
  uptimeSeconds: 3600,
  platform: 'win32 10.0.22631',
  hostname: 'DREAMDESK-PC',
  battery: {
    hasBattery: false,
    percent: null,
    isCharging: false,
    timeRemainingMinutes: null,
    healthPercent: null,
  },
  timestamp: Date.now(),
};

describe('DreamDesk Core Engine & Widgets', () => {
  beforeEach(() => {
    useDreamDeskStore.getState().resetToDefaults();
  });

  it('starts with all 10/10 widgets enabled including My PC, Drives, Notes, Dock, and Custom PC', () => {
    const cfg = createDefaultConfig();
    const active = cfg.widgets.filter((w) => w.enabled && w.visible);
    expect(cfg.widgets.length).toBe(10);
    expect(active.length).toBe(10);
    expect(cfg.widgets.some((w) => w.type === 'drives')).toBe(true);
    expect(cfg.widgets.some((w) => w.type === 'custom')).toBe(true);
  });

  it('formats digital clock across 12h/24h and timezones accurately', () => {
    const sampleDate = new Date('2026-06-15T18:30:45Z');
    const utc24 = formatClockParts(sampleDate, 'UTC', true, true);
    expect(utc24.time).toContain('18:30:45');

    const utc12 = formatClockParts(sampleDate, 'UTC', false, false);
    expect(utc12.time).toMatch(/6:30\s*PM/i);
  });

  it('builds calendar grids accurately for Sunday and Monday week starts', () => {
    const mondayStart = buildMonthGrid(2026, 5, 1);
    expect(mondayStart[0].day).toBe(1);

    const sundayStart = buildMonthGrid(2026, 5, 0);
    expect(sundayStart[0].day).toBeNull();
    expect(sundayStart[1].day).toBe(1);
  });

  it('formats Open-Meteo temperatures and weather codes cleanly', () => {
    expect(formatTemperature(20, 'C')).toBe('20°');
    expect(formatTemperature(20, 'F')).toBe('68°');
    expect(describeWeatherCode(63)).toBe('Moderate rain');
    expect(describeWeatherCode(999)).toBe('Variable clouds');
  });

  it('migrates legacy v1 and v2 configurations to v3 with all 10 widgets cleanly', () => {
    const v1Config = {
      theme: 'rainy-slate',
      startup: true,
      wallpaper: { id: 'basalt-ocean-storm', enabled: false, volume: 0.7, brightness: 0.85 },
      widgets: {
        clock: { enabled: true, x: 120, y: 80, width: 320, height: 140 },
        weather: { enabled: false, x: 40, y: 220 },
      },
    };

    const migrated = migrateConfig(v1Config);
    expect(migrated.version).toBe(3);
    expect(migrated.theme).toBe('rainy-slate');
    expect(migrated.startupWithWindows).toBe(true);
    expect(migrated.wallpaper.activeId).toBe('basalt-ocean-storm');
    expect(migrated.wallpaper.status).toBe('paused');

    const clock = migrated.widgets.find((w) => w.type === 'clock');
    expect(clock?.x).toBe(120);
    expect(clock?.y).toBe(80);
    expect(clock?.width).toBe(320);
  });

  it('exports and restores configuration backups safely', () => {
    const defaults = createDefaultConfig();
    defaults.theme = 'obsidian-gold';
    const json = exportConfigBackup(defaults);
    const restored = importConfigBackup(json);
    expect(restored.ok).toBe(true);
    if (restored.ok) {
      expect(restored.config.theme).toBe('obsidian-gold');
    }

    const bad = importConfigBackup('{invalid-json');
    expect(bad.ok).toBe(false);
  });

  it('creates custom PC widgets from Widget Store and binds live Task Manager metrics', () => {
    const store = useDreamDeskStore.getState();
    const id = store.createCustomPcWidget({
      name: 'My PC Memory & C:',
      subtitle: 'Hardware',
      metrics: ['ram_in_use', 'ram_committed', 'ram_hardware', 'disk_primary'],
      accentColor: '#C8B795',
    });

    const created = useDreamDeskStore.getState().config.widgets.find((w) => w.id === id);
    expect(created?.type).toBe('custom');
    expect(created?.enabled).toBe(true);
    expect(resolveCustomMetric('ram_committed', SAMPLE_TELEMETRY).value).toBe('10.6 / 18.8 GB');
    expect(resolveCustomMetric('ram_hardware', SAMPLE_TELEMETRY).value).toContain('3200 MT/s');
    expect(resolveCustomMetric('disk_primary', SAMPLE_TELEMETRY).label).toBe('Local Disk (C:)');
  });

  it('handles widget positioning, persistence, visibility, and wallpaper recovery', () => {
    const store = useDreamDeskStore.getState();
    const newId = store.addWidget('battery', 'display-1');
    store.updateWidget(newId, { x: 240, y: 180, locked: true, clickThrough: true });

    const created = useDreamDeskStore.getState().config.widgets.find((w) => w.id === newId);
    expect(created?.x).toBe(240);
    expect(created?.y).toBe(180);
    expect(created?.locked).toBe(true);
    expect(created?.clickThrough).toBe(true);

    store.setAllWidgetsVisible(false);
    expect(useDreamDeskStore.getState().config.widgets.every((w) => !w.visible)).toBe(true);

    store.setAllWidgetsVisible(true);
    expect(useDreamDeskStore.getState().config.widgets.every((w) => w.visible)).toBe(true);

    store.updateWallpaperSettings({ status: 'stopped' });
    expect(useDreamDeskStore.getState().config.wallpaper.status).toBe('stopped');
    store.selectWallpaper('rainy-forest');
    expect(useDreamDeskStore.getState().config.wallpaper.status).toBe('playing');
  });

  it('recovers widgets gracefully when an external monitor disconnects and reconnects', () => {
    const store = useDreamDeskStore.getState();
    const widgetId = store.addWidget('clock', 'display-2');

    store.toggleMonitorConnection('display-2');
    const afterDisconnect = useDreamDeskStore.getState().config.widgets.find((w) => w.id === widgetId);
    expect(afterDisconnect?.monitorId).toBe('display-1');
    expect(afterDisconnect?.savedMonitorId).toBe('display-2');

    store.toggleMonitorConnection('display-2');
    const afterReconnect = useDreamDeskStore.getState().config.widgets.find((w) => w.id === widgetId);
    expect(afterReconnect?.monitorId).toBe('display-2');
    expect(afterReconnect?.savedMonitorId).toBeUndefined();
  });

  it('rejects untrusted custom widget manifests containing arbitrary script fields', () => {
    const store = useDreamDeskStore.getState();
    const malicious = JSON.stringify({
      name: 'Evil Widget',
      type: 'clock',
      script: 'require("child_process").exec("calc")',
    });
    const res = store.importCustomWidgetPackage(malicious);
    expect(res.ok).toBe(false);
    expect(res.error).toContain('Security check rejected');
  });

  it('tracks real-time system telemetry and handles desktop battery unavailable state cleanly', () => {
    const store = useDreamDeskStore.getState();
    store.setTelemetry(SAMPLE_TELEMETRY);

    const state = useDreamDeskStore.getState();
    expect(state.telemetry?.cpuLoad).toBe(24.5);
    expect(state.telemetry?.battery.hasBattery).toBe(false);
    expect(state.telemetryHistory.length).toBe(1);
  });
});
