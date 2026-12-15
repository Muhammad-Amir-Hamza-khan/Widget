export const IPC_CHANNELS = {
  SYSTEM_INFO_GET: 'dreamdesk:system-info:get',
  CONFIG_LOAD: 'dreamdesk:config:load',
  CONFIG_SAVE: 'dreamdesk:config:save',
  STARTUP_SET: 'dreamdesk:startup:set',
  DISPLAYS_LIST: 'dreamdesk:displays:list',
  WALLPAPER_ATTACH: 'dreamdesk:wallpaper:attach',
  WIDGETS_SYNC: 'dreamdesk:widgets:sync',
  TRAY_MINIMIZE: 'dreamdesk:tray:minimize',
  APP_QUIT: 'dreamdesk:app:quit',
  SYSTEM_OPEN_PATH: 'dreamdesk:system:open-path',
  EVENT_DISPLAYS_CHANGED: 'dreamdesk:event:displays-changed',
  EVENT_WALLPAPER_COMMAND: 'dreamdesk:event:wallpaper-command',
} as const;

export type IpcChannel = (typeof IPC_CHANNELS)[keyof typeof IPC_CHANNELS];

export const ALLOWED_IPC_CHANNELS = new Set<string>(Object.values(IPC_CHANNELS));
