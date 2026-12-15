// Ambient declarations allowing TypeScript inspection of Electron modules
// before optional Electron binary installation in CI/web environments.
declare module 'electron' {
  export interface BrowserWindowConstructorOptions {
    width?: number;
    height?: number;
    x?: number;
    y?: number;
    frame?: boolean;
    transparent?: boolean;
    resizable?: boolean;
    skipTaskbar?: boolean;
    alwaysOnTop?: boolean;
    show?: boolean;
    focusable?: boolean;
    hasShadow?: boolean;
    backgroundColor?: string;
    title?: string;
    icon?: string | unknown;
    webPreferences?: {
      preload?: string;
      contextIsolation?: boolean;
      nodeIntegration?: boolean;
      sandbox?: boolean;
      backgroundThrottling?: boolean;
    };
  }

  export class BrowserWindow {
    constructor(options?: BrowserWindowConstructorOptions);
    loadURL(url: string): Promise<void>;
    loadFile(filePath: string, options?: { hash?: string; query?: Record<string, string> }): Promise<void>;
    show(): void;
    hide(): void;
    focus(): void;
    close(): void;
    destroy(): void;
    isDestroyed(): boolean;
    isVisible(): boolean;
    setBounds(bounds: { x?: number; y?: number; width?: number; height?: number }): void;
    getBounds(): { x: number; y: number; width: number; height: number };
    setIgnoreMouseEvents(ignore: boolean, options?: { forward?: boolean }): void;
    setAlwaysOnTop(flag: boolean, level?: string): void;
    getNativeWindowHandle(): Buffer;
    on(event: string, listener: (...args: unknown[]) => void): this;
    webContents: {
      send(channel: string, ...args: unknown[]): void;
      setWindowOpenHandler(handler: () => { action: 'deny' | 'allow' }): void;
    };
  }

  export class Tray {
    constructor(image: unknown);
    setToolTip(toolTip: string): void;
    setContextMenu(menu: unknown): void;
    on(event: string, listener: () => void): this;
    destroy(): void;
  }

  export const Menu: {
    buildFromTemplate(template: Array<Record<string, unknown>>): unknown;
  };

  export const nativeImage: {
    createFromPath(path: string): unknown;
    createEmpty(): unknown;
  };

  export const app: {
    isPackaged: boolean;
    requestSingleInstanceLock(): boolean;
    whenReady(): Promise<void>;
    quit(): void;
    getPath(name: string): string;
    setLoginItemSettings(settings: { openAtLogin: boolean; path?: string; args?: string[] }): void;
    getLoginItemSettings(): { openAtLogin: boolean };
    on(event: string, listener: (...args: unknown[]) => void): void;
  };

  export const ipcMain: {
    handle(channel: string, listener: (event: unknown, ...args: unknown[]) => unknown): void;
  };

  export const ipcRenderer: {
    invoke(channel: string, ...args: unknown[]): Promise<unknown>;
    on(channel: string, listener: (event: unknown, ...args: unknown[]) => void): void;
    removeListener(channel: string, listener: (event: unknown, ...args: unknown[]) => void): void;
  };

  export const contextBridge: {
    exposeInMainWorld(apiKey: string, api: unknown): void;
  };

  export interface Display {
    id: number;
    label?: string;
    bounds: { x: number; y: number; width: number; height: number };
    workArea: { x: number; y: number; width: number; height: number };
    scaleFactor: number;
  }

  export const screen: {
    getPrimaryDisplay(): Display;
    getAllDisplays(): Display[];
    on(event: string, listener: (...args: unknown[]) => void): void;
  };

  export const shell: {
    openPath(fullPath: string): Promise<string>;
  };
}
