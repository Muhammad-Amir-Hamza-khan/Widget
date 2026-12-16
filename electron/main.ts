import path from 'node:path';
import { app, BrowserWindow, ipcMain, Menu, nativeImage, screen, shell, Tray } from 'electron';
import { IPC_CHANNELS } from './ipc/ipcChannels';
import { loadPersistentConfig, savePersistentConfig } from './services/configStore';
import { readHostSystemTelemetry } from './services/systemInfoService';
import { WindowsDesktopHostBridge } from './desktop/windowsHostBridge';
import { WidgetWindowManager } from './windows/widgetWindowManager';
import type { WidgetInstance } from '../src/types/dreamdesk';

let mainWindow: BrowserWindow | null = null;
let tray: Tray | null = null;
let isQuitting = false;

const wallpaperWindows = new Map<string, BrowserWindow>();
const desktopHost = new WindowsDesktopHostBridge();
let widgetManager: WidgetWindowManager | null = null;

function getRendererEntryUrl(): string {
  if (!app.isPackaged) {
    return 'http://127.0.0.1:3000';
  }
  return `file://${path.join(__dirname, '../../dist/index.html')}`;
}

function createMainSettingsWindow(): BrowserWindow {
  const win = new BrowserWindow({
    width: 1380,
    height: 860,
    title: 'DreamDesk',
    icon: path.join(__dirname, '../../public/icons/icon.png'),
    backgroundColor: '#080B0D',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  void win.loadURL(getRendererEntryUrl());

  win.on('close', (event: unknown) => {
    if (!isQuitting) {
      const ev = event as { preventDefault?: () => void };
      ev.preventDefault?.();
      win.hide();
    }
  });

  return win;
}

function ensureWallpaperWindows(): void {
  const displays = screen.getAllDisplays();
  for (const [idx, display] of displays.entries()) {
    const monitorId = `display-${idx + 1}`;
    if (wallpaperWindows.has(monitorId)) continue;

    const wpWin = new BrowserWindow({
      x: display.bounds.x,
      y: display.bounds.y,
      width: display.bounds.width,
      height: display.bounds.height,
      frame: false,
      skipTaskbar: true,
      focusable: false,
      resizable: false,
      backgroundColor: '#080B0D',
      webPreferences: {
        preload: path.join(__dirname, 'preload.js'),
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true,
        backgroundThrottling: true,
      },
    });

    wpWin.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    void wpWin.loadURL(`${getRendererEntryUrl()}#/wallpaper/${monitorId}`);
    desktopHost.attachWallpaperWindow(monitorId, wpWin);
    wallpaperWindows.set(monitorId, wpWin);
  }
}

function createSystemTray(): void {
  const iconPath = path.join(__dirname, '../../public/icons/tray.png');
  const icon = nativeImage.createFromPath(iconPath);
  tray = new Tray(icon || nativeImage.createEmpty());
  tray.setToolTip('DreamDesk — Live Wallpaper & Widget Engine');

  const menu = Menu.buildFromTemplate([
    {
      label: 'Open DreamDesk',
      click: () => {
        if (!mainWindow || mainWindow.isDestroyed()) {
          mainWindow = createMainSettingsWindow();
        }
        mainWindow.show();
        mainWindow.focus();
      },
    },
    { type: 'separator' },
    {
      label: 'Pause Wallpaper',
      click: () => mainWindow?.webContents.send(IPC_CHANNELS.EVENT_WALLPAPER_COMMAND, 'pause'),
    },
    {
      label: 'Resume Wallpaper',
      click: () => mainWindow?.webContents.send(IPC_CHANNELS.EVENT_WALLPAPER_COMMAND, 'play'),
    },
    {
      label: 'Hide All Widgets',
      click: () => mainWindow?.webContents.send(IPC_CHANNELS.EVENT_WALLPAPER_COMMAND, 'hide-widgets'),
    },
    {
      label: 'Show All Widgets',
      click: () => mainWindow?.webContents.send(IPC_CHANNELS.EVENT_WALLPAPER_COMMAND, 'show-widgets'),
    },
    { type: 'separator' },
    {
      label: 'Quit DreamDesk',
      click: () => {
        isQuitting = true;
        app.quit();
      },
    },
  ]);

  tray.setContextMenu(menu);
  tray.on('double-click', () => {
    mainWindow?.show();
    mainWindow?.focus();
  });
}

function registerIpcHandlers(): void {
  ipcMain.handle(IPC_CHANNELS.SYSTEM_INFO_GET, () => readHostSystemTelemetry());
  ipcMain.handle(IPC_CHANNELS.CONFIG_LOAD, () => loadPersistentConfig());
  ipcMain.handle(IPC_CHANNELS.CONFIG_SAVE, (_e, cfg) => savePersistentConfig(cfg));

  ipcMain.handle(IPC_CHANNELS.STARTUP_SET, (_e, enabled) => {
    try {
      app.setLoginItemSettings({ openAtLogin: Boolean(enabled) });
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'Unable to configure Windows startup' };
    }
  });

  ipcMain.handle(IPC_CHANNELS.DISPLAYS_LIST, () =>
    screen.getAllDisplays().map((d, index) => ({
      id: `display-${index + 1}`,
      label: d.label || `Display ${index + 1}`,
      width: d.bounds.width,
      height: d.bounds.height,
      scaleFactor: d.scaleFactor,
      isPrimary: d.id === screen.getPrimaryDisplay().id,
      connected: true,
      x: d.bounds.x,
      y: d.bounds.y,
    }))
  );

  ipcMain.handle(IPC_CHANNELS.WALLPAPER_ATTACH, (_e, monitorId) => {
    const win = wallpaperWindows.get(String(monitorId));
    if (!win) return { ok: false, mode: 'missing-window', message: 'No wallpaper host window for display.' };
    return desktopHost.attachWallpaperWindow(String(monitorId), win);
  });

  ipcMain.handle(IPC_CHANNELS.WIDGETS_SYNC, (_e, widgets) => {
    if (Array.isArray(widgets)) {
      widgetManager?.syncWidgets(widgets as WidgetInstance[]);
    }
  });

  ipcMain.handle(IPC_CHANNELS.TRAY_MINIMIZE, () => {
    mainWindow?.hide();
  });

  ipcMain.handle(IPC_CHANNELS.APP_QUIT, () => {
    isQuitting = true;
    app.quit();
  });

  ipcMain.handle(IPC_CHANNELS.SYSTEM_OPEN_PATH, async (_e, target) => {
    const key = String(target ?? '').trim();
    const folderMap: Record<string, string> = {
      home: app.getPath('home'),
      desktop: app.getPath('desktop'),
      documents: app.getPath('documents'),
      downloads: app.getPath('downloads'),
      music: app.getPath('music'),
      pictures: app.getPath('pictures'),
    };
    if (key in folderMap) {
      const err = await shell.openPath(folderMap[key]);
      return { ok: !err, path: folderMap[key], error: err || undefined };
    }
    if (/^[A-Za-z]:\\?$/.test(key) || key === '/') {
      const normalized = /^[A-Za-z]:$/.test(key) ? `${key}\\` : key;
      const err = await shell.openPath(normalized);
      return { ok: !err, path: normalized, error: err || undefined };
    }
    return { ok: false, error: 'Path rejected by allowlist' };
  });
}

const gotSingleInstanceLock = app.requestSingleInstanceLock();
if (!gotSingleInstanceLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (!mainWindow.isVisible()) mainWindow.show();
      mainWindow.focus();
    }
  });

  void app.whenReady().then(async () => {
    registerIpcHandlers();
    const initialConfig = await loadPersistentConfig();
    try {
      app.setLoginItemSettings({ openAtLogin: Boolean(initialConfig.startupWithWindows) });
    } catch {
      // Ignore login item registration errors outside Windows packaged builds
    }
    widgetManager = new WidgetWindowManager(path.join(__dirname, 'preload.js'), getRendererEntryUrl());
    mainWindow = createMainSettingsWindow();
    ensureWallpaperWindows();
    widgetManager.syncWidgets(initialConfig.widgets);
    createSystemTray();

    const notifyDisplays = () => {
      const payload = screen.getAllDisplays();
      mainWindow?.webContents.send(IPC_CHANNELS.EVENT_DISPLAYS_CHANGED, payload);
    };

    screen.on('display-added', notifyDisplays);
    screen.on('display-removed', notifyDisplays);
    screen.on('display-metrics-changed', notifyDisplays);
  });

  app.on('before-quit', () => {
    isQuitting = true;
    desktopHost.detachAll();
    widgetManager?.closeAll();
    for (const win of wallpaperWindows.values()) {
      if (!win.isDestroyed()) win.destroy();
    }
    wallpaperWindows.clear();
    tray?.destroy();
  });
}
