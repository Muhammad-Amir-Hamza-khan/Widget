import { contextBridge, ipcRenderer } from 'electron';
import { IPC_CHANNELS } from './ipc/ipcChannels';

const dreamdeskBridge = {
  platform: process.platform,
  getSystemInfo: () => ipcRenderer.invoke(IPC_CHANNELS.SYSTEM_INFO_GET),
  loadConfig: () => ipcRenderer.invoke(IPC_CHANNELS.CONFIG_LOAD),
  saveConfig: (config: unknown) => ipcRenderer.invoke(IPC_CHANNELS.CONFIG_SAVE, config),
  setStartup: (enabled: boolean) => ipcRenderer.invoke(IPC_CHANNELS.STARTUP_SET, Boolean(enabled)),
  getDisplays: () => ipcRenderer.invoke(IPC_CHANNELS.DISPLAYS_LIST),
  attachWallpaperHost: (monitorId: string) =>
    ipcRenderer.invoke(IPC_CHANNELS.WALLPAPER_ATTACH, String(monitorId)),
  syncWidgets: (widgets: unknown) => ipcRenderer.invoke(IPC_CHANNELS.WIDGETS_SYNC, widgets),
  minimizeToTray: () => ipcRenderer.invoke(IPC_CHANNELS.TRAY_MINIMIZE),
  quitApp: () => ipcRenderer.invoke(IPC_CHANNELS.APP_QUIT),
  openSystemPath: (target: string) => ipcRenderer.invoke(IPC_CHANNELS.SYSTEM_OPEN_PATH, String(target)),
  onDisplaysChanged: (cb: (displays: unknown) => void) => {
    const handler = (_event: unknown, displays: unknown) => cb(displays);
    ipcRenderer.on(IPC_CHANNELS.EVENT_DISPLAYS_CHANGED, handler);
    return () => ipcRenderer.removeListener(IPC_CHANNELS.EVENT_DISPLAYS_CHANGED, handler);
  },
  onWallpaperCommand: (cb: (command: string) => void) => {
    const handler = (_event: unknown, command: unknown) => cb(String(command));
    ipcRenderer.on(IPC_CHANNELS.EVENT_WALLPAPER_COMMAND, handler);
    return () => ipcRenderer.removeListener(IPC_CHANNELS.EVENT_WALLPAPER_COMMAND, handler);
  },
};

contextBridge.exposeInMainWorld('dreamdesk', dreamdeskBridge);
