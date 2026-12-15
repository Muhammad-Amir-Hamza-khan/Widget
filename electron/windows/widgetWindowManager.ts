import path from 'node:path';
import { BrowserWindow, screen } from 'electron';
import type { WidgetInstance } from '../../src/types/dreamdesk';

export class WidgetWindowManager {
  private windows = new Map<string, BrowserWindow>();

  constructor(private readonly preloadPath: string, private readonly rendererEntryUrl: string) {}

  public syncWidgets(widgets: WidgetInstance[]): void {
    const activeIds = new Set<string>();
    const displays = screen.getAllDisplays();
    const primary = screen.getPrimaryDisplay();

    for (const widget of widgets) {
      if (!widget.enabled || !widget.visible) {
        this.closeWidget(widget.id);
        continue;
      }

      activeIds.add(widget.id);
      const display =
        displays.find((d) => `display-${d.id}` === widget.monitorId) ??
        displays[Number(widget.monitorId.replace('display-', '')) - 1] ??
        primary;

      const targetBounds = {
        x: Math.round(display.workArea.x + widget.x),
        y: Math.round(display.workArea.y + widget.y),
        width: Math.max(160, Math.round(widget.width)),
        height: Math.max(96, Math.round(widget.height)),
      };

      let win = this.windows.get(widget.id);
      if (!win || win.isDestroyed()) {
        win = new BrowserWindow({
          ...targetBounds,
          frame: false,
          transparent: true,
          resizable: !widget.locked,
          skipTaskbar: true,
          alwaysOnTop: widget.alwaysOnTop,
          hasShadow: false,
          focusable: !widget.clickThrough,
          backgroundColor: '#00000000',
          webPreferences: {
            preload: this.preloadPath,
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: true,
          },
        });

        win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
        const widgetUrl = `${this.rendererEntryUrl}#/widget/${encodeURIComponent(widget.id)}`;
        void win.loadURL(widgetUrl);
        this.windows.set(widget.id, win);
      } else {
        win.setBounds(targetBounds);
        win.setAlwaysOnTop(widget.alwaysOnTop, 'floating');
      }

      win.setIgnoreMouseEvents(widget.clickThrough, { forward: widget.clickThrough });
    }

    for (const existingId of this.windows.keys()) {
      if (!activeIds.has(existingId)) {
        this.closeWidget(existingId);
      }
    }
  }

  public closeWidget(widgetId: string): void {
    const win = this.windows.get(widgetId);
    if (win && !win.isDestroyed()) {
      win.close();
    }
    this.windows.delete(widgetId);
  }

  public closeAll(): void {
    for (const id of Array.from(this.windows.keys())) {
      this.closeWidget(id);
    }
  }
}

export function getPreloadPath(): string {
  return path.join(__dirname, '../preload.js');
}
