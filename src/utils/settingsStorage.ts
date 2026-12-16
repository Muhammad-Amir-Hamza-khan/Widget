import { z } from 'zod';
import type {
  DreamDeskConfig,
  LayoutPreset,
  MonitorConfig,
  ThemeId,
  WallpaperItem,
  WidgetInstance,
  WidgetStorePackage,
  WidgetStyle,
} from '../types/dreamdesk';

export const CURRENT_CONFIG_VERSION = 3;

export const THEME_TOKENS: Record<
  ThemeId,
  {
    name: string;
    description: string;
    bg: string;
    surface: string;
    glass: string;
    border: string;
    accent: string;
    secondaryAccent: string;
    text: string;
    muted: string;
  }
> = {
  'black-glass': {
    name: 'Luxury Black Glass',
    description: 'Deep charcoal obsidian glass with muted champagne gold and silver accents.',
    bg: '#080B0D',
    surface: '#111619',
    glass: 'rgba(15, 19, 22, 0.72)',
    border: 'rgba(255, 255, 255, 0.14)',
    accent: '#C8B795',
    secondaryAccent: '#A9B7B4',
    text: '#F5F5F5',
    muted: '#92999C',
  },
  'rainy-slate': {
    name: 'Sonder Rainy Slate',
    description: 'Rainmeter-inspired matte charcoal panels with crisp overcast sky-blue hairlines.',
    bg: '#0A0E12',
    surface: '#141A20',
    glass: 'rgba(20, 26, 32, 0.78)',
    border: 'rgba(255, 255, 255, 0.13)',
    accent: '#78B7D0',
    secondaryAccent: '#A9B7B4',
    text: '#F5F5F5',
    muted: '#9AA5AE',
  },
  'forest-moss': {
    name: 'Cinematic Forest',
    description: 'Deep temperate spruce canopy tones paired with muted silver-sage highlights.',
    bg: '#070B09',
    surface: '#101714',
    glass: 'rgba(13, 20, 17, 0.74)',
    border: 'rgba(220, 235, 225, 0.13)',
    accent: '#A3B8A5',
    secondaryAccent: '#C8B795',
    text: '#F3F6F4',
    muted: '#8F9C94',
  },
  'obsidian-gold': {
    name: 'Obsidian Atelier',
    description: 'Ultra-minimal pitch black surface with warm architectural brass instrumentation.',
    bg: '#050607',
    surface: '#0E1013',
    glass: 'rgba(10, 12, 15, 0.80)',
    border: 'rgba(214, 191, 142, 0.18)',
    accent: '#D6BF8E',
    secondaryAccent: '#9EA7AA',
    text: '#F7F5F0',
    muted: '#8C9094',
  },
};

export const DEFAULT_WALLPAPERS: WallpaperItem[] = [
  {
    id: 'rainy-forest',
    title: 'Rainy Window & Misty Forest',
    author: 'DreamDesk Studio',
    category: 'Rain',
    engineType: 'rainy-forest',
    thumbnailUrl: './assets/wallpapers/wallpaper_rainy_forest_1797354914675.jpg',
    sourceUrl: './assets/wallpapers/wallpaper_rainy_forest_1797354914675.jpg',
    description:
      'Default atmospheric shader: animated rain falling across glass panes, drifting fog, swaying pines, subtle lightning, and ambient rain audio.',
    resolution: '3840 × 2160',
    installed: true,
    isBuiltin: true,
    supportsRainOverlay: true,
    tags: ['Rain', 'Forest', 'Glass Droplets', 'Ambient Audio'],
  },
  {
    id: 'sonder-pine-mist',
    title: 'Sonder Highland Pines',
    author: 'DreamDesk Archive',
    category: 'Forest',
    engineType: 'rainy-forest',
    thumbnailUrl: './assets/aistudio/image_9303eb8f.png',
    sourceUrl: './assets/aistudio/image_9303eb8f.png',
    description:
      'Misty mountain conifers inspired by classic Rainmeter desktop compositions with gentle fog drift and glass droplets.',
    resolution: '3840 × 2160',
    installed: true,
    isBuiltin: true,
    supportsRainOverlay: true,
    tags: ['Forest', 'Mist', 'Rainmeter Classic'],
  },
  {
    id: 'minimal-rain-studio',
    title: 'Concrete Atelier Overlook',
    author: 'DreamDesk Studio',
    category: 'Minimal',
    engineType: 'rainy-forest',
    thumbnailUrl: './assets/wallpapers/wallpaper_minimal_arch_1797354915028.jpg',
    sourceUrl: './assets/wallpapers/wallpaper_minimal_arch_1797354915028.jpg',
    description:
      'Brutalist dark concrete room overlooking a rain-swept pine ridge through floor-to-ceiling wet glass.',
    resolution: '3840 × 2160',
    installed: true,
    isBuiltin: true,
    supportsRainOverlay: true,
    tags: ['Architecture', 'Rain', 'Minimal'],
  },
  {
    id: 'basalt-ocean-storm',
    title: 'Basalt Coast Squall',
    author: 'DreamDesk Studio',
    category: 'Ocean',
    engineType: 'rainy-forest',
    thumbnailUrl: './assets/wallpapers/wallpaper_ocean_storm_1797354914206.jpg',
    sourceUrl: './assets/wallpapers/wallpaper_ocean_storm_1797354914206.jpg',
    description:
      'North Atlantic basalt cliffs beneath rolling storm mist with optional window rain and coastal wind.',
    resolution: '3840 × 2160',
    installed: true,
    isBuiltin: true,
    supportsRainOverlay: true,
    tags: ['Ocean', 'Storm', 'Nature'],
  },
  {
    id: 'obsidian-nebula',
    title: 'Obsidian Gold Nebula',
    author: 'DreamDesk Studio',
    category: 'Space',
    engineType: 'shader',
    thumbnailUrl: './assets/wallpapers/wallpaper_cosmic_nebula_1797354914160.jpg',
    sourceUrl: './assets/wallpapers/wallpaper_cosmic_nebula_1797354914160.jpg',
    description:
      'Deep interstellar dust filaments in muted champagne gold and silver over an obsidian starfield.',
    resolution: '3840 × 2160',
    installed: true,
    isBuiltin: true,
    supportsRainOverlay: false,
    tags: ['Space', 'Gold', 'Low Contrast'],
  },
  {
    id: 'geometric-rain-grid',
    title: 'Nocturne Glass Grid',
    author: 'DreamDesk Labs',
    category: 'Abstract',
    engineType: 'shader',
    thumbnailUrl: './assets/wallpapers/wallpaper_minimal_arch_1797354915028.jpg',
    description:
      'Procedural dark canvas ripple field with low-power wave interference and subtle gold horizon shimmer.',
    resolution: 'Vector / Dynamic',
    installed: false,
    isBuiltin: true,
    supportsRainOverlay: true,
    tags: ['Abstract', 'Procedural', 'Low CPU'],
  },
];

export const DEFAULT_STORE_PACKAGES: WidgetStorePackage[] = [
  {
    id: 'pkg-clock',
    name: 'Chronos Digital Clock',
    type: 'clock',
    author: 'DreamDesk Core',
    version: '1.2.0',
    latestVersion: '1.2.0',
    description: 'Precision tabular-numeral digital clock with timezone switching, 12/24h toggle, and custom layouts.',
    category: 'Time & Focus',
    installed: true,
    verifiedSignature: 'sha256:dd-core-clock-v1.2',
    defaultSize: { width: 280, height: 132 },
  },
  {
    id: 'pkg-calendar',
    name: 'Atelier Monthly Calendar',
    type: 'calendar',
    author: 'DreamDesk Core',
    version: '1.1.0',
    latestVersion: '1.2.0',
    description: 'Interactive monthly calendar with configurable week start, date highlights, and local event markers.',
    category: 'Productivity',
    installed: true,
    verifiedSignature: 'sha256:dd-core-calendar-v1.1',
    defaultSize: { width: 290, height: 276 },
  },
  {
    id: 'pkg-weather',
    name: 'Open-Meteo Atmospheric Weather',
    type: 'weather',
    author: 'DreamDesk Core',
    version: '1.3.1',
    latestVersion: '1.3.1',
    description: 'Live temperature, wind, humidity, and 4-day outlook powered by Open-Meteo with city search.',
    category: 'Environment',
    installed: true,
    verifiedSignature: 'sha256:dd-core-weather-v1.3',
    defaultSize: { width: 330, height: 214 },
  },
  {
    id: 'pkg-system',
    name: 'System Telemetry (CPU & RAM)',
    type: 'system',
    author: 'DreamDesk Core',
    version: '1.5.0',
    latestVersion: '1.5.0',
    description: 'Real-time CPU load, Task Manager memory breakdown (In use, Available, Cached, Committed, DIMM speed), and graph.',
    category: 'System Monitor',
    installed: true,
    verifiedSignature: 'sha256:dd-core-sys-v1.5',
    defaultSize: { width: 330, height: 224 },
  },
  {
    id: 'pkg-battery',
    name: 'Power & Battery Cell',
    type: 'battery',
    author: 'DreamDesk Core',
    version: '1.0.4',
    latestVersion: '1.0.4',
    description: 'Charge percentage, AC adapter status, low-battery alert threshold, and graceful desktop AC fallback.',
    category: 'System Monitor',
    installed: true,
    verifiedSignature: 'sha256:dd-core-battery-v1.0',
    defaultSize: { width: 260, height: 132 },
  },
  {
    id: 'pkg-music',
    name: 'Rainmeter Spectrum Deck',
    type: 'music',
    author: 'DreamDesk Core',
    version: '1.2.2',
    latestVersion: '1.3.0',
    description: 'Local audio player & ambient rain synthesizer with real-time frequency visualizer bars and seek control.',
    category: 'Media',
    installed: true,
    verifiedSignature: 'sha256:dd-core-music-v1.2',
    defaultSize: { width: 340, height: 172 },
  },
  {
    id: 'pkg-drives',
    name: 'This PC · Home & Drives',
    type: 'drives',
    author: 'DreamDesk Core',
    version: '1.0.0',
    latestVersion: '1.0.0',
    description: 'Rainmeter-style My PC panel with Home, Documents, Downloads, Music, Pictures, and live C:/D: drive capacity bars.',
    category: 'System & Files',
    installed: true,
    verifiedSignature: 'sha256:dd-core-drives-v1.0',
    defaultSize: { width: 235, height: 360 },
  },
  {
    id: 'pkg-notes',
    name: 'Desktop Glass Notes',
    type: 'notes',
    author: 'DreamDesk Core',
    version: '1.0.0',
    latestVersion: '1.0.0',
    description: 'Editable black glass scratchpad for reminders and desktop workflows.',
    category: 'Productivity',
    installed: true,
    verifiedSignature: 'sha256:dd-core-notes-v1.0',
    defaultSize: { width: 255, height: 185 },
  },
  {
    id: 'pkg-launcher',
    name: 'Quick Launch Dock',
    type: 'launcher',
    author: 'DreamDesk Core',
    version: '1.0.0',
    latestVersion: '1.0.0',
    description: 'Minimalist Rainmeter bottom navigation bar with customizable shortcuts.',
    category: 'Navigation',
    installed: true,
    verifiedSignature: 'sha256:dd-core-launcher-v1.0',
    defaultSize: { width: 640, height: 52 },
  },
  {
    id: 'pkg-custom',
    name: 'PC Memory & Hardware Inspector',
    type: 'custom',
    author: 'DreamDesk Core',
    version: '1.0.0',
    latestVersion: '1.0.0',
    description: 'Custom live PC telemetry card bound to Committed/Cached RAM, DIMM speed, Hostname, and Disk C: metrics.',
    category: 'Custom Telemetry',
    installed: true,
    verifiedSignature: 'sha256:dd-core-custom-v1.0',
    defaultSize: { width: 300, height: 170 },
    customConfig: {
      subtitle: 'Hardware & Memory Profile',
      metrics: ['ram_in_use', 'ram_available', 'ram_committed', 'ram_cached', 'ram_hardware', 'disk_primary'],
    },
  },
];

export const DEFAULT_WIDGET_STYLE: WidgetStyle = {
  backgroundColor: '#0F1316',
  opacity: 0.76,
  blur: 16,
  borderRadius: 12,
  shadowIntensity: 0.45,
  textColor: '#F5F5F5',
  accentColor: '#C8B795',
  fontFamily: 'Outfit',
};

export function createWidgetInstance(
  type: WidgetInstance['type'],
  overrides: Partial<WidgetInstance> = {}
): WidgetInstance {
  const id = overrides.id ?? `${type}-${Math.random().toString(36).slice(2, 8)}`;
  const baseStyle: WidgetStyle = { ...DEFAULT_WIDGET_STYLE, ...(overrides.style ?? {}) };

  const defaultsByType: Record<WidgetInstance['type'], Omit<WidgetInstance, 'id' | 'style'>> = {
    drives: {
      type: 'drives',
      title: 'My PC & Drives',
      monitorId: 'display-1',
      enabled: true,
      visible: true,
      locked: false,
      clickThrough: false,
      alwaysOnTop: false,
      x: 24,
      y: 28,
      width: 235,
      height: 360,
      zIndex: 9,
      drives: {
        showUserFolders: true,
        showDrives: true,
      },
    },
    weather: {
      type: 'weather',
      title: 'Weather',
      monitorId: 'display-1',
      enabled: true,
      visible: true,
      locked: false,
      clickThrough: false,
      alwaysOnTop: false,
      x: 278,
      y: 28,
      width: 330,
      height: 214,
      zIndex: 10,
      weather: {
        city: 'Seattle',
        country: 'United States',
        latitude: 47.6062,
        longitude: -122.3321,
        unit: 'C',
        refreshMinutes: 15,
        showForecast: true,
        autoLocationGranted: false,
      },
    },
    clock: {
      type: 'clock',
      title: 'Digital Clock',
      monitorId: 'display-1',
      enabled: true,
      visible: true,
      locked: false,
      clickThrough: false,
      alwaysOnTop: false,
      x: 278,
      y: 256,
      width: 260,
      height: 132,
      zIndex: 11,
      clock: {
        format24h: true,
        showSeconds: false,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
        fontSize: 44,
        showDate: true,
        layout: 'editorial',
      },
    },
    system: {
      type: 'system',
      title: 'CPU & RAM Monitor',
      monitorId: 'display-1',
      enabled: true,
      visible: true,
      locked: false,
      clickThrough: false,
      alwaysOnTop: false,
      x: 626,
      y: 28,
      width: 330,
      height: 224,
      zIndex: 12,
      system: {
        refreshMs: 2000,
        layout: 'expanded',
        showTemperature: true,
        showGraph: true,
        showMemoryDetails: true,
      },
    },
    music: {
      type: 'music',
      title: 'Music Player',
      monitorId: 'display-1',
      enabled: true,
      visible: true,
      locked: false,
      clickThrough: false,
      alwaysOnTop: false,
      x: 554,
      y: 266,
      width: 340,
      height: 172,
      zIndex: 13,
      music: {
        volume: 0.7,
        showVisualizer: true,
        repeatMode: 'all',
        shuffle: false,
      },
    },
    calendar: {
      type: 'calendar',
      title: 'Calendar',
      monitorId: 'display-1',
      enabled: true,
      visible: true,
      locked: false,
      clickThrough: false,
      alwaysOnTop: false,
      x: 974,
      y: 28,
      width: 290,
      height: 276,
      zIndex: 14,
      calendar: {
        weekStart: 1,
        highlightToday: true,
        layout: 'expanded',
        events: [
          {
            id: 'evt-1',
            date: new Date().toISOString().slice(0, 10),
            title: 'Desktop Workspace Review',
            color: '#C8B795',
          },
        ],
      },
    },
    battery: {
      type: 'battery',
      title: 'Battery Monitor',
      monitorId: 'display-1',
      enabled: true,
      visible: true,
      locked: false,
      clickThrough: false,
      alwaysOnTop: false,
      x: 974,
      y: 318,
      width: 260,
      height: 132,
      zIndex: 15,
      battery: {
        lowBatteryThreshold: 20,
        showHealth: true,
        showEstimate: true,
      },
    },
    notes: {
      type: 'notes',
      title: 'Notes',
      monitorId: 'display-1',
      enabled: true,
      visible: true,
      locked: false,
      clickThrough: false,
      alwaysOnTop: false,
      x: 24,
      y: 402,
      width: 235,
      height: 150,
      zIndex: 16,
      notes: {
        heading: 'NOTE',
        content: 'DreamDesk Rainy Forest workspace.\nClick to edit desktop notes directly.',
      },
    },
    custom: {
      type: 'custom',
      title: 'PC Hardware Profile',
      monitorId: 'display-1',
      enabled: true,
      visible: true,
      locked: false,
      clickThrough: false,
      alwaysOnTop: false,
      x: 278,
      y: 402,
      width: 260,
      height: 150,
      zIndex: 17,
      custom: {
        subtitle: 'Live PC Telemetry',
        metrics: ['ram_in_use', 'ram_available', 'ram_committed', 'ram_cached', 'disk_primary', 'uptime'],
      },
    },
    launcher: {
      type: 'launcher',
      title: 'Quick Launch Dock',
      monitorId: 'display-1',
      enabled: true,
      visible: true,
      locked: false,
      clickThrough: false,
      alwaysOnTop: false,
      x: 24,
      y: 568,
      width: 640,
      height: 52,
      zIndex: 18,
      launcher: {
        items: [
          { id: 'l-home', label: 'Home', target: 'home' },
          { id: 'l-docs', label: 'Documents', target: 'documents' },
          { id: 'l-dl', label: 'Downloads', target: 'downloads' },
          { id: 'l-c', label: 'Disk C:', target: 'C:\\' },
          { id: 'l-weather', label: 'Open-Meteo', target: 'https://open-meteo.com' },
        ],
      },
    },
  };

  return {
    id,
    ...defaultsByType[type],
    ...overrides,
    style: baseStyle,
  };
}

export const DEFAULT_MONITORS: MonitorConfig[] = [
  {
    id: 'display-1',
    label: 'Primary Studio Display',
    width: 1920,
    height: 1080,
    scaleFactor: 1,
    isPrimary: true,
    connected: true,
    wallpaperId: 'rainy-forest',
    x: 0,
    y: 0,
  },
  {
    id: 'display-2',
    label: 'Secondary Vertical / Side Display',
    width: 2560,
    height: 1440,
    scaleFactor: 1.25,
    isPrimary: false,
    connected: true,
    wallpaperId: 'minimal-rain-studio',
    x: 1920,
    y: 0,
  },
];

export const LAYOUT_PRESETS: LayoutPreset[] = [
  {
    id: 'luxury-black',
    name: 'Luxury Black',
    description: 'Full 10-widget Rainmeter-inspired black glass workstation with drives, weather, telemetry, and dock.',
    theme: 'black-glass',
    wallpaperId: 'rainy-forest',
    widgets: [
      { type: 'drives', x: 24, y: 28, width: 235, height: 360, style: { accentColor: '#C8B795', opacity: 0.76 } },
      { type: 'weather', x: 278, y: 28, width: 330, height: 214, style: { accentColor: '#C8B795', opacity: 0.76 } },
      { type: 'clock', x: 278, y: 256, width: 260, height: 132, style: { accentColor: '#C8B795', opacity: 0.76 } },
      { type: 'system', x: 626, y: 28, width: 330, height: 224, style: { accentColor: '#A9B7B4', opacity: 0.76 } },
      { type: 'music', x: 554, y: 266, width: 340, height: 172, style: { accentColor: '#C8B795', opacity: 0.76 } },
      { type: 'calendar', x: 974, y: 28, width: 290, height: 276, style: { accentColor: '#C8B795', opacity: 0.76 } },
      { type: 'battery', x: 974, y: 318, width: 260, height: 132, style: { accentColor: '#C8B795', opacity: 0.76 } },
      { type: 'notes', x: 24, y: 402, width: 235, height: 150, style: { accentColor: '#C8B795', opacity: 0.76 } },
      { type: 'custom', x: 278, y: 402, width: 260, height: 150, style: { accentColor: '#C8B795', opacity: 0.76 } },
      { type: 'launcher', x: 24, y: 568, width: 640, height: 52, style: { accentColor: '#C8B795', opacity: 0.76 } },
    ],
  },
  {
    id: 'rainy-night',
    name: 'Rainy Night',
    description: 'Sonder Rainmeter-inspired slate panes with cyan hairlines, My PC sidebar, and forest mist.',
    theme: 'rainy-slate',
    wallpaperId: 'sonder-pine-mist',
    widgets: [
      { type: 'drives', x: 32, y: 36, width: 235, height: 360, style: { backgroundColor: '#141A20', accentColor: '#78B7D0', opacity: 0.84, borderRadius: 4 } },
      { type: 'weather', x: 284, y: 36, width: 330, height: 214, style: { backgroundColor: '#141A20', accentColor: '#78B7D0', opacity: 0.84, borderRadius: 4 } },
      { type: 'clock', x: 284, y: 266, width: 250, height: 132, style: { backgroundColor: '#141A20', accentColor: '#78B7D0', opacity: 0.84, borderRadius: 4 } },
      { type: 'music', x: 550, y: 266, width: 360, height: 162, style: { backgroundColor: '#141A20', accentColor: '#78B7D0', opacity: 0.84, borderRadius: 4 } },
      { type: 'notes', x: 630, y: 36, width: 240, height: 214, style: { backgroundColor: '#141A20', accentColor: '#78B7D0', opacity: 0.84, borderRadius: 4 } },
      { type: 'launcher', x: 32, y: 444, width: 640, height: 52, style: { backgroundColor: '#141A20', accentColor: '#78B7D0', opacity: 0.84, borderRadius: 4 } },
    ],
  },
  {
    id: 'minimal-desktop',
    name: 'Minimal Desktop',
    description: 'Ultra-clean monochrome clock and subtle atmospheric weather without visual clutter.',
    theme: 'obsidian-gold',
    wallpaperId: 'minimal-rain-studio',
    widgets: [
      { type: 'clock', x: 56, y: 56, width: 280, height: 132, style: { opacity: 0.56, blur: 20, borderRadius: 14, accentColor: '#D6BF8E' } },
      { type: 'weather', x: 56, y: 208, width: 320, height: 150, style: { opacity: 0.56, blur: 20, borderRadius: 14, accentColor: '#D6BF8E' } },
    ],
  },
  {
    id: 'nature-focus',
    name: 'Nature Focus',
    description: 'Deep spruce glass surfaces tuned for ambient focus sessions and calendar awareness.',
    theme: 'forest-moss',
    wallpaperId: 'rainy-forest',
    widgets: [
      { type: 'clock', x: 42, y: 42, width: 280, height: 132, style: { backgroundColor: '#0D1411', accentColor: '#A3B8A5', opacity: 0.72 } },
      { type: 'calendar', x: 42, y: 192, width: 300, height: 284, style: { backgroundColor: '#0D1411', accentColor: '#A3B8A5', opacity: 0.72 } },
      { type: 'music', x: 364, y: 42, width: 350, height: 170, style: { backgroundColor: '#0D1411', accentColor: '#A3B8A5', opacity: 0.72 } },
    ],
  },
  {
    id: 'productivity',
    name: 'Productivity',
    description: 'Full suite with clock, calendar, drives, weather, notes, and system battery status.',
    theme: 'black-glass',
    wallpaperId: 'minimal-rain-studio',
    widgets: [
      { type: 'drives', x: 24, y: 36, width: 235, height: 350, style: { opacity: 0.80 } },
      { type: 'clock', x: 276, y: 36, width: 270, height: 128, style: { opacity: 0.80 } },
      { type: 'calendar', x: 276, y: 180, width: 300, height: 284, style: { opacity: 0.80 } },
      { type: 'weather', x: 594, y: 36, width: 330, height: 214, style: { opacity: 0.80 } },
      { type: 'battery', x: 594, y: 266, width: 270, height: 132, style: { opacity: 0.80 } },
    ],
  },
  {
    id: 'gaming',
    name: 'Gaming',
    description: 'Low-overhead obsidian HUD prioritizing live CPU/RAM telemetry and clock.',
    theme: 'obsidian-gold',
    wallpaperId: 'obsidian-nebula',
    widgets: [
      { type: 'system', x: 36, y: 36, width: 340, height: 224, style: { backgroundColor: '#0A0C0F', opacity: 0.85, accentColor: '#D6BF8E' } },
      { type: 'clock', x: 396, y: 36, width: 260, height: 128, style: { backgroundColor: '#0A0C0F', opacity: 0.85, accentColor: '#D6BF8E' } },
      { type: 'custom', x: 396, y: 180, width: 280, height: 150, style: { backgroundColor: '#0A0C0F', opacity: 0.85, accentColor: '#D6BF8E' } },
    ],
  },
];

export function createDefaultConfig(): DreamDeskConfig {
  return {
    version: CURRENT_CONFIG_VERSION,
    firstLaunchCompleted: false,
    theme: 'black-glass',
    performancePreset: 'balanced',
    fpsLimit: 30,
    hardwareAcceleration: true,
    startupWithWindows: false,
    minimizeToTray: true,
    confirmBeforeQuit: false,
    desktopHostMode: 'workerw-layered',
    wallpaper: {
      activeId: 'rainy-forest',
      status: 'playing',
      volume: 0.45,
      brightness: 0.9,
      blur: 0,
      animationSpeed: 1,
      rainIntensity: 0.72,
      fogDensity: 0.55,
      lightningEnabled: true,
      soundEnabled: false,
      autoRotate: false,
      rotateIntervalMinutes: 30,
      pauseOnFullscreen: true,
      pauseOnBattery: true,
    },
    wallpapers: DEFAULT_WALLPAPERS,
    widgets: [
      createWidgetInstance('drives'),
      createWidgetInstance('weather'),
      createWidgetInstance('clock'),
      createWidgetInstance('system'),
      createWidgetInstance('music'),
      createWidgetInstance('calendar'),
      createWidgetInstance('battery'),
      createWidgetInstance('notes'),
      createWidgetInstance('custom'),
      createWidgetInstance('launcher'),
    ],
    monitors: DEFAULT_MONITORS,
    activeMonitorId: 'display-1',
    storePackages: DEFAULT_STORE_PACKAGES,
  };
}

const partialConfigSchema = z.object({
  version: z.number().optional(),
  firstLaunchCompleted: z.boolean().optional(),
  theme: z.enum(['black-glass', 'rainy-slate', 'forest-moss', 'obsidian-gold']).optional(),
  performancePreset: z.enum(['battery-saver', 'balanced', 'high-quality']).optional(),
  fpsLimit: z.union([z.literal(15), z.literal(30), z.literal(60)]).optional(),
  hardwareAcceleration: z.boolean().optional(),
  startupWithWindows: z.boolean().optional(),
  minimizeToTray: z.boolean().optional(),
  confirmBeforeQuit: z.boolean().optional(),
  desktopHostMode: z.enum(['workerw-layered', 'progman-fallback', 'web-preview']).optional(),
  wallpaper: z.record(z.string(), z.unknown()).optional(),
  wallpapers: z.array(z.record(z.string(), z.unknown())).optional(),
  widgets: z.array(z.record(z.string(), z.unknown())).optional(),
  monitors: z.array(z.record(z.string(), z.unknown())).optional(),
  activeMonitorId: z.string().optional(),
  storePackages: z.array(z.record(z.string(), z.unknown())).optional(),
});

/**
 * Migrates v1/v2 configurations to v3 DreamDeskConfig safely.
 */
export function migrateConfig(raw: unknown): DreamDeskConfig {
  const defaults = createDefaultConfig();
  if (!raw || typeof raw !== 'object') {
    return defaults;
  }

  const input = raw as Record<string, unknown>;

  // Handle v1 legacy shape where `widgets` was an object map: { clock: { enabled, x, y, ... } }
  if (input.widgets && !Array.isArray(input.widgets) && typeof input.widgets === 'object') {
    const legacyWidgets = input.widgets as Record<string, Record<string, unknown>>;
    const migratedWidgets: WidgetInstance[] = defaults.widgets.map((defWidget) => {
      const legacyEntry = legacyWidgets[defWidget.type];
      if (!legacyEntry) return defWidget;
      return {
        ...defWidget,
        enabled: typeof legacyEntry.enabled === 'boolean' ? legacyEntry.enabled : defWidget.enabled,
        x: typeof legacyEntry.x === 'number' ? legacyEntry.x : defWidget.x,
        y: typeof legacyEntry.y === 'number' ? legacyEntry.y : defWidget.y,
        width: typeof legacyEntry.width === 'number' ? legacyEntry.width : defWidget.width,
        height: typeof legacyEntry.height === 'number' ? legacyEntry.height : defWidget.height,
      };
    });

    const legacyWallpaper = (input.wallpaper ?? {}) as Record<string, unknown>;
    return {
      ...defaults,
      version: CURRENT_CONFIG_VERSION,
      theme: (input.theme as ThemeId) || defaults.theme,
      startupWithWindows:
        typeof input.startup === 'boolean'
          ? input.startup
          : typeof input.startupWithWindows === 'boolean'
            ? input.startupWithWindows
            : defaults.startupWithWindows,
      wallpaper: {
        ...defaults.wallpaper,
        activeId: typeof legacyWallpaper.id === 'string' ? legacyWallpaper.id : defaults.wallpaper.activeId,
        status: legacyWallpaper.enabled === false ? 'paused' : 'playing',
        volume: typeof legacyWallpaper.volume === 'number' ? legacyWallpaper.volume : defaults.wallpaper.volume,
        brightness:
          typeof legacyWallpaper.brightness === 'number'
            ? legacyWallpaper.brightness
            : defaults.wallpaper.brightness,
      },
      widgets: migratedWidgets,
    };
  }

  const parsed = partialConfigSchema.safeParse(input);
  if (!parsed.success) {
    return defaults;
  }

  const data = parsed.data;
  const normalizeAssetPath = (p?: string) =>
    p
      ? p
          .replace(/^\/src\/assets\/images\//, './assets/wallpapers/')
          .replace(/^\/assets\//, './assets/')
      : p;

  const mergedWallpapers = Array.isArray(input.wallpapers)
    ? (input.wallpapers as WallpaperItem[]).map((wp) => ({
        ...wp,
        thumbnailUrl: normalizeAssetPath(wp.thumbnailUrl) ?? wp.thumbnailUrl,
        sourceUrl: normalizeAssetPath(wp.sourceUrl),
      }))
    : defaults.wallpapers;
  let mergedWidgets = Array.isArray(input.widgets)
    ? (input.widgets as WidgetInstance[])
    : defaults.widgets;

  // v2 -> v3 upgrade: append newly added widget types & enable all 10 core widgets
  if ((data.version ?? 0) < 3) {
    const existingTypes = new Set(mergedWidgets.map((w) => w.type));
    const upgraded = mergedWidgets.map((w) => ({ ...w, enabled: true, visible: true }));
    for (const defW of defaults.widgets) {
      if (!existingTypes.has(defW.type)) {
        upgraded.push(defW);
      }
    }
    mergedWidgets = upgraded;
  }

  const mergedMonitors = Array.isArray(input.monitors)
    ? (input.monitors as MonitorConfig[])
    : defaults.monitors;

  const existingPkgs = Array.isArray(input.storePackages)
    ? (input.storePackages as WidgetStorePackage[])
    : defaults.storePackages;
  const existingPkgIds = new Set(existingPkgs.map((p) => p.id));
  const mergedPackages = [
    ...existingPkgs,
    ...defaults.storePackages.filter((p) => !existingPkgIds.has(p.id)),
  ];

  return {
    ...defaults,
    version: CURRENT_CONFIG_VERSION,
    firstLaunchCompleted: data.firstLaunchCompleted ?? defaults.firstLaunchCompleted,
    theme: data.theme ?? defaults.theme,
    performancePreset: data.performancePreset ?? defaults.performancePreset,
    fpsLimit: data.fpsLimit ?? defaults.fpsLimit,
    hardwareAcceleration: data.hardwareAcceleration ?? defaults.hardwareAcceleration,
    startupWithWindows: data.startupWithWindows ?? defaults.startupWithWindows,
    minimizeToTray: data.minimizeToTray ?? defaults.minimizeToTray,
    confirmBeforeQuit: data.confirmBeforeQuit ?? defaults.confirmBeforeQuit,
    desktopHostMode: data.desktopHostMode ?? defaults.desktopHostMode,
    wallpaper: {
      ...defaults.wallpaper,
      ...((input.wallpaper as Partial<DreamDeskConfig['wallpaper']>) ?? {}),
    },
    wallpapers: mergedWallpapers.length > 0 ? mergedWallpapers : defaults.wallpapers,
    widgets: mergedWidgets.length > 0 ? mergedWidgets : defaults.widgets,
    monitors: mergedMonitors.length > 0 ? mergedMonitors : defaults.monitors,
    activeMonitorId: data.activeMonitorId ?? defaults.activeMonitorId,
    storePackages: mergedPackages,
  };
}

export const STORAGE_KEY = 'dreamdesk.config.v2';

export function loadLocalConfig(): DreamDeskConfig {
  if (typeof window === 'undefined') return createDefaultConfig();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultConfig();
    return migrateConfig(JSON.parse(raw));
  } catch {
    return createDefaultConfig();
  }
}

export function saveLocalConfig(config: DreamDeskConfig): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function exportConfigBackup(config: DreamDeskConfig): string {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      application: 'DreamDesk',
      config,
    },
    null,
    2
  );
}

export function importConfigBackup(jsonText: string): { ok: true; config: DreamDeskConfig } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(jsonText);
    const candidate = parsed && typeof parsed === 'object' && 'config' in parsed ? parsed.config : parsed;
    const migrated = migrateConfig(candidate);
    return { ok: true, config: migrated };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Invalid JSON backup payload',
    };
  }
}
