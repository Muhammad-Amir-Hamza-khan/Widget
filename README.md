# DreamDesk

**Windows Live Wallpaper & Desktop Widget Engine**

DreamDesk is an open-source Windows 10/11 desktop customization application built with React, TypeScript, Vite, Electron, and a native Win32 C++ desktop-host module, styled in a Luxury Black Glass / Rainmeter aesthetic.

---

## How to Use DreamDesk (After Cloning or Downloading from GitHub)

### Option 1 — For Windows Users (No Coding Tools Required)

1. Open the repository's **Releases** page on GitHub (or the latest **Actions → Build DreamDesk Windows Installer** workflow artifact if no release tag has been published yet).
2. Download either:
   - `DreamDesk-1.0.0-win-x64.exe` (Standard Windows installer with Start Menu & Desktop shortcuts), or
   - `DreamDesk-1.0.0-portable-x64.exe` (Zero-install standalone executable).
3. Double-click the downloaded `.exe` to launch DreamDesk.
   - *Note*: Unsigned community `.exe` builds trigger a **Windows Defender SmartScreen** prompt on first run. Click **More info → Run anyway** to proceed.
4. DreamDesk launches with the **Rainy Window & Misty Forest** animated wallpaper behind your desktop icons and **10 active desktop widgets** ready to drag, resize, and customize. Closing the main settings window keeps wallpapers and widgets running in the Windows system tray.

---

### Option 2 — For Developers (Run From Source)

#### Prerequisites
- **Node.js 20+** and **npm**
- *(For full Windows Electron desktop mode / `.exe` packaging)*: **Windows 10/11** with **Visual Studio Build Tools ("Desktop development with C++")** and **Python** (used by `node-gyp`).

#### A. Quick Browser & Telemetry Dashboard Mode (Windows / macOS / Linux)
```bash
git clone https://github.com/Muhammad-Amir-Hamza-khan/Widget.git
cd Widget
npm install
npm run dev
```
Open **`http://localhost:3000`** in your browser.
> In browser mode on your own PC, `/api/system-info` reads your real host CPU, RAM, drives, and folders, and **Open Folder from My PC** lets you browse local folders directly.

#### B. Full Windows Desktop Mode (Electron + Behind-Icons `WorkerW`)
Run these commands in two terminals on Windows 10/11:

```powershell
# One-time setup: install Electron + compile the Win32 WorkerW native addon
npm install --no-save electron electron-builder node-gyp
npm run build:native

# Terminal 1: Start Vite + local API server
npm run dev

# Terminal 2: Launch the transparent Electron desktop windows + system tray
npm run electron:dev
```

#### C. Build Your Own Windows `.exe` Installer Locally
```powershell
npm install --no-save electron electron-builder node-gyp
npm run build:native
npm run electron:build
```
The NSIS installer (`DreamDesk-1.0.0-win-x64.exe`) and portable build (`DreamDesk-1.0.0-portable-x64.exe`) are generated inside `release/`.

---

## Publishing a Public `.exe` Release on GitHub

This repository includes an automated GitHub Actions pipeline (`.github/workflows/build.yml`) that compiles the native C++ module and builds the Windows `.exe` automatically in the cloud on `windows-latest`:

1. Push your code to `main` — GitHub Actions runs tests and uploads `DreamDesk-Windows-x64` under the **Actions** tab.
2. Push a version tag to create a public **GitHub Release** with downloadable `.exe` files attached:
   ```bash
   git tag v1.0.0
   git push origin v1.0.0
   ```

---

## Features

- **Animated Live Wallpaper Engine**: Default *Rainy Window & Misty Forest* shader with rain streaks, refractive glass water droplets, drifting fog, optional lightning, and Web Audio ambient rain soundscape. Supports local images, videos, and custom layers.
- **10 Floating Desktop Widgets**:
  - **Digital Clock** (12h/24h, seconds, time zones, fonts, layouts)
  - **Calendar** (monthly grid, week start preference, event markers)
  - **Weather** (real Open-Meteo API, city search, °C/°F, 4-day forecast)
  - **CPU & RAM Monitor** (real host telemetry via `systeminformation`, Task Manager-style memory breakdown, sparkline graphs)
  - **Battery Monitor** (charge state, low-battery warning, graceful desktop AC fallback)
  - **Music Player** (local audio file selection, built-in ambient tracks, seek bar, real-time audio spectrum visualizer)
  - **My PC & Drives** (Home, Desktop, Documents, Downloads, Music, Pictures, Disk C:/D: — opens File Explorer in Electron or folder inspector in browser)
  - **Desktop Notes** (editable glass sticky note)
  - **Quick Launcher** (customizable bottom dock shortcuts)
  - **Custom PC Monitor** (create your own hardware/memory widget bindings from the Widget Store)
- **Widget Customization Studio & Store**: Drag, resize, duplicate, lock position, toggle click-through mode, tune blur/opacity/radius/colors, import JSON widget packages, and apply presets (*Luxury Black*, *Rainy Night*, *Minimal Desktop*, *Nature Focus*, *Productivity*, *Gaming*).
- **Multi-Monitor & Power Optimization**: Independent per-display wallpapers, automatic widget recovery on monitor disconnect/reconnect, Battery Saver / Balanced / High Quality presets.

---

## Architecture & Windows Desktop Integration

- `electron/main.ts` & `electron/preload.ts`: Enforces `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`, strict IPC channel allowlists, single-instance locking, and system tray management.
- `native/windows/desktop-host/desktop_host.cc`: Native Win32 N-API addon that locates `Progman`, sends `0x052C` to spawn the background `WorkerW` host behind `SHELLDLL_DefView`, and parents the wallpaper window behind desktop icons. On Windows 11 24H2+ where raised desktop composition omits `WorkerW`, it safely falls back to `Progman` parenting and monitors `IsWorkerWAlive()` to recover automatically from `explorer.exe` restarts.

### Code Signing & Windows SmartScreen

To distribute `.exe` installers without SmartScreen prompts, configure `CSC_LINK` and `CSC_KEY_PASSWORD` with an Authenticode / EV code-signing certificate in your GitHub repository Secrets before running `electron-builder`.