export type ThemeId = 'black-glass' | 'rainy-slate' | 'forest-moss' | 'obsidian-gold';

export type NavSection =
  | 'overview'
  | 'wallpapers'
  | 'widgets'
  | 'store'
  | 'themes'
  | 'displays'
  | 'performance'
  | 'settings'
  | 'about';

export type WallpaperCategory =
  | 'Nature'
  | 'Rain'
  | 'Forest'
  | 'Ocean'
  | 'Space'
  | 'Anime'
  | 'Abstract'
  | 'Minimal'
  | 'User created';

export type WallpaperEngineType = 'rainy-forest' | 'image' | 'video' | 'shader' | 'html';

export type PerformancePreset = 'battery-saver' | 'balanced' | 'high-quality';

export interface WallpaperItem {
  id: string;
  title: string;
  author: string;
  category: WallpaperCategory;
  engineType: WallpaperEngineType;
  thumbnailUrl: string;
  sourceUrl?: string;
  description: string;
  resolution: string;
  installed: boolean;
  isBuiltin: boolean;
  supportsRainOverlay: boolean;
  tags: string[];
}

export interface WallpaperSettings {
  activeId: string;
  status: 'playing' | 'paused' | 'stopped';
  volume: number;
  brightness: number;
  blur: number;
  animationSpeed: number;
  rainIntensity: number;
  fogDensity: number;
  lightningEnabled: boolean;
  soundEnabled: boolean;
  autoRotate: boolean;
  rotateIntervalMinutes: number;
  pauseOnFullscreen: boolean;
  pauseOnBattery: boolean;
}

export type WidgetType =
  | 'clock'
  | 'calendar'
  | 'weather'
  | 'system'
  | 'battery'
  | 'music'
  | 'drives'
  | 'notes'
  | 'launcher'
  | 'custom';

export type CustomPcMetricKey =
  | 'cpu_load'
  | 'cpu_speed'
  | 'ram_in_use'
  | 'ram_available'
  | 'ram_committed'
  | 'ram_cached'
  | 'ram_hardware'
  | 'disk_primary'
  | 'uptime'
  | 'hostname'
  | 'os_platform'
  | 'battery';

export interface WidgetStyle {
  backgroundColor: string;
  opacity: number;
  blur: number;
  borderRadius: number;
  shadowIntensity: number;
  textColor: string;
  accentColor: string;
  fontFamily: 'Outfit' | 'DM Sans' | 'JetBrains Mono';
}

export interface CalendarEvent {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  color: string;
}

export interface ClockWidgetConfig {
  format24h: boolean;
  showSeconds: boolean;
  timezone: string;
  fontSize: number;
  showDate: boolean;
  layout: 'minimal' | 'editorial' | 'split';
}

export interface CalendarWidgetConfig {
  weekStart: 0 | 1; // 0 = Sunday, 1 = Monday
  highlightToday: boolean;
  layout: 'minimal' | 'expanded';
  events: CalendarEvent[];
}

export interface WeatherWidgetConfig {
  city: string;
  country?: string;
  latitude: number;
  longitude: number;
  unit: 'C' | 'F';
  refreshMinutes: number;
  showForecast: boolean;
  autoLocationGranted: boolean;
}

export interface SystemWidgetConfig {
  refreshMs: number;
  layout: 'compact' | 'expanded';
  showTemperature: boolean;
  showGraph: boolean;
  showMemoryDetails?: boolean;
}

export interface BatteryWidgetConfig {
  lowBatteryThreshold: number;
  showHealth: boolean;
  showEstimate: boolean;
}

export interface MusicWidgetConfig {
  volume: number;
  showVisualizer: boolean;
  repeatMode: 'off' | 'all' | 'one';
  shuffle: boolean;
}

export interface DrivesWidgetConfig {
  showUserFolders: boolean;
  showDrives: boolean;
}

export interface NotesWidgetConfig {
  heading: string;
  content: string;
}

export interface LauncherShortcut {
  id: string;
  label: string;
  target: string;
}

export interface LauncherWidgetConfig {
  items: LauncherShortcut[];
}

export interface CustomWidgetConfig {
  subtitle: string;
  metrics: CustomPcMetricKey[];
  noteText?: string;
}

export interface WidgetInstance {
  id: string;
  type: WidgetType;
  title: string;
  monitorId: string;
  savedMonitorId?: string;
  enabled: boolean;
  visible: boolean;
  locked: boolean;
  clickThrough: boolean;
  alwaysOnTop: boolean;
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex: number;
  style: WidgetStyle;
  clock?: ClockWidgetConfig;
  calendar?: CalendarWidgetConfig;
  weather?: WeatherWidgetConfig;
  system?: SystemWidgetConfig;
  battery?: BatteryWidgetConfig;
  music?: MusicWidgetConfig;
  drives?: DrivesWidgetConfig;
  notes?: NotesWidgetConfig;
  launcher?: LauncherWidgetConfig;
  custom?: CustomWidgetConfig;
}

export interface MonitorConfig {
  id: string;
  label: string;
  width: number;
  height: number;
  scaleFactor: number;
  isPrimary: boolean;
  connected: boolean;
  wallpaperId: string;
  x: number;
  y: number;
}

export interface WidgetStorePackage {
  id: string;
  name: string;
  type: WidgetType;
  author: string;
  version: string;
  latestVersion: string;
  description: string;
  category: string;
  installed: boolean;
  verifiedSignature: string;
  defaultSize: { width: number; height: number };
  customConfig?: CustomWidgetConfig;
}

export interface AudioTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  durationSeconds: number;
  artworkUrl?: string;
  sourceType: 'synthesized' | 'local-file';
  objectUrl?: string;
  synthMood?: 'rain-piano' | 'forest-drone' | 'midnight-chimes';
}

export interface DriveInfo {
  id: string;
  mount: string;
  label: string;
  fsType: string;
  usedGb: number;
  sizeGb: number;
  freeGb: number;
  usedPercent: number;
}

export interface MemoryDetails {
  inUseGb: number;
  availableGb: number;
  totalGb: number;
  cachedGb: number;
  committedGb: number;
  commitLimitGb: number;
  speedMt: number | null;
  slotsUsed: number | null;
  slotsTotal: number | null;
  formFactor: string | null;
}

export interface SystemTelemetry {
  source: 'electron-local' | 'server-host';
  isContainerized: boolean;
  cpuLoad: number;
  cpuModel: string;
  cpuCores: number;
  cpuSpeedGhz: number | null;
  cpuTemperatureC: number | null;
  ramUsedGb: number;
  ramTotalGb: number;
  ramPercent: number;
  memoryDetails: MemoryDetails;
  drives: DriveInfo[];
  userFolders: {
    home: string;
    desktop: string;
    documents: string;
    downloads: string;
    music: string;
    pictures: string;
  };
  uptimeSeconds: number;
  platform: string;
  hostname: string;
  battery: {
    hasBattery: boolean;
    percent: number | null;
    isCharging: boolean;
    timeRemainingMinutes: number | null;
    healthPercent: number | null;
  };
  timestamp: number;
}

export interface WeatherForecastDay {
  date: string;
  weatherCode: number;
  tempMax: number;
  tempMin: number;
}

export interface WeatherData {
  city: string;
  country?: string;
  latitude: number;
  longitude: number;
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  windSpeedKmh: number;
  weatherCode: number;
  isDay: boolean;
  forecast: WeatherForecastDay[];
  updatedAt: number;
}

export interface GeoLocationResult {
  id: number;
  name: string;
  country: string;
  admin1?: string;
  latitude: number;
  longitude: number;
}

export interface DreamDeskConfig {
  version: number;
  firstLaunchCompleted: boolean;
  theme: ThemeId;
  performancePreset: PerformancePreset;
  fpsLimit: 15 | 30 | 60;
  hardwareAcceleration: boolean;
  startupWithWindows: boolean;
  minimizeToTray: boolean;
  confirmBeforeQuit: boolean;
  desktopHostMode: 'workerw-layered' | 'progman-fallback' | 'web-preview';
  wallpaper: WallpaperSettings;
  wallpapers: WallpaperItem[];
  widgets: WidgetInstance[];
  monitors: MonitorConfig[];
  activeMonitorId: string;
  storePackages: WidgetStorePackage[];
}

export interface LayoutPreset {
  id: string;
  name: string;
  description: string;
  theme: ThemeId;
  wallpaperId: string;
  widgets: Array<{
    type: WidgetType;
    x: number;
    y: number;
    width: number;
    height: number;
    style: Partial<WidgetStyle>;
  }>;
}
