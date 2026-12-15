import type { SystemTelemetry } from '../types/dreamdesk';

declare global {
  interface Window {
    dreamdesk?: {
      platform: string;
      getSystemInfo: () => Promise<SystemTelemetry>;
      saveConfig: (config: unknown) => Promise<void>;
      loadConfig: () => Promise<unknown>;
      setStartup: (enabled: boolean) => Promise<{ ok: boolean; error?: string }>;
      attachWallpaperHost: (monitorId: string) => Promise<{ ok: boolean; mode: string; message: string }>;
      syncWidgets: (widgets: unknown) => Promise<void>;
      minimizeToTray: () => Promise<void>;
      quitApp: () => Promise<void>;
      openSystemPath: (target: string) => Promise<{ ok: boolean; path?: string; error?: string }>;
    };
  }
}

interface NavigatorBatteryManager {
  level: number;
  charging: boolean;
  dischargingTime: number;
  chargingTime: number;
}

export async function fetchSystemTelemetry(): Promise<SystemTelemetry> {
  let telemetry: SystemTelemetry;

  if (typeof window !== 'undefined' && window.dreamdesk?.getSystemInfo) {
    telemetry = await window.dreamdesk.getSystemInfo();
  } else {
    const res = await fetch('/api/system-info');
    if (!res.ok) {
      throw new Error(`Telemetry endpoint failed (${res.status})`);
    }
    telemetry = (await res.json()) as SystemTelemetry;
  }

  // Enrich battery state with browser Battery Status API if host reports no battery
  if (!telemetry.battery.hasBattery && typeof navigator !== 'undefined' && 'getBattery' in navigator) {
    try {
      const nav = navigator as Navigator & { getBattery: () => Promise<NavigatorBatteryManager> };
      const batt = await nav.getBattery();
      if (batt && typeof batt.level === 'number') {
        const isDesktopWallPower = batt.charging && batt.level === 1 && batt.chargingTime === 0 && batt.dischargingTime === Infinity;
        if (!isDesktopWallPower) {
          telemetry.battery = {
            hasBattery: true,
            percent: Math.round(batt.level * 100),
            isCharging: batt.charging,
            timeRemainingMinutes:
              Number.isFinite(batt.dischargingTime) && batt.dischargingTime > 0
                ? Math.round(batt.dischargingTime / 60)
                : null,
            healthPercent: null,
          };
        }
      }
    } catch {
      // Browser does not expose battery API
    }
  }

  return telemetry;
}
