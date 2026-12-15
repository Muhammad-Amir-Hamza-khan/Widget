import path from 'node:path';
import type { BrowserWindow } from 'electron';

export interface NativeDesktopHostAddon {
  attachToDesktopLayer(hwndBuffer: Buffer): { ok: boolean; mode: string; workerWHandle: number; error?: string };
  detachFromDesktopLayer(hwndBuffer: Buffer): boolean;
  isWorkerWAlive(): boolean;
}

export class WindowsDesktopHostBridge {
  private addon: NativeDesktopHostAddon | null = null;
  private attachedWindows = new Map<string, BrowserWindow>();
  private explorerWatchTimer: ReturnType<typeof setInterval> | null = null;

  constructor() {
    if (process.platform === 'win32') {
      const candidates = [
        path.resolve(__dirname, '../../../native/windows/desktop-host/build/Release/dreamdesk_host.node'),
        path.resolve(process.cwd(), 'native/windows/desktop-host/build/Release/dreamdesk_host.node'),
      ];
      for (const candidate of candidates) {
        try {
          // eslint-disable-next-line @typescript-eslint/no-require-imports
          this.addon = require(candidate) as NativeDesktopHostAddon;
          break;
        } catch {
          this.addon = null;
        }
      }
    }
  }

  public attachWallpaperWindow(monitorId: string, win: BrowserWindow): { ok: boolean; mode: string; message: string } {
    this.attachedWindows.set(monitorId, win);

    if (process.platform !== 'win32') {
      return {
        ok: false,
        mode: 'non-windows-fallback',
        message: 'Native WorkerW desktop-layer attachment is only active on Windows 10/11.',
      };
    }

    if (!this.addon) {
      return {
        ok: false,
        mode: 'addon-not-built',
        message: 'Native dreamdesk_host.node not built yet. Run npm run build:native on Windows.',
      };
    }

    const hwnd = win.getNativeWindowHandle();
    const result = this.addon.attachToDesktopLayer(hwnd);

    if (result.ok) {
      this.startExplorerRecoveryLoop();
    }

    return {
      ok: result.ok,
      mode: result.mode,
      message: result.ok
        ? `Attached to Windows desktop host (${result.mode}, WorkerW=0x${result.workerWHandle.toString(16)})`
        : result.error ?? 'Failed to attach to WorkerW',
    };
  }

  private startExplorerRecoveryLoop(): void {
    if (this.explorerWatchTimer || !this.addon) return;

    this.explorerWatchTimer = setInterval(() => {
      if (!this.addon) return;
      if (!this.addon.isWorkerWAlive()) {
        // Explorer restarted or display shell rebuilt: re-attach every tracked wallpaper window
        for (const [monitorId, win] of this.attachedWindows.entries()) {
          if (!win.isDestroyed()) {
            this.attachWallpaperWindow(monitorId, win);
          }
        }
      }
    }, 3000);
  }

  public detachAll(): void {
    if (this.explorerWatchTimer) {
      clearInterval(this.explorerWatchTimer);
      this.explorerWatchTimer = null;
    }
    for (const win of this.attachedWindows.values()) {
      if (!win.isDestroyed() && this.addon) {
        this.addon.detachFromDesktopLayer(win.getNativeWindowHandle());
      }
    }
    this.attachedWindows.clear();
  }
}
