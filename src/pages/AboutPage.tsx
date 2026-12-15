export function AboutPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-[#F5F5F5]">
          About DreamDesk
        </h1>
        <p className="mt-1 text-sm text-[#92999C]">
          Open-source Windows 10/11 Live Wallpaper & Desktop Widget Engine.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-white/12 bg-[#111619] p-5">
          <h2 className="text-sm font-semibold text-[#F5F5F5]">Windows Desktop-Host Architecture</h2>
          <p className="mt-2 text-xs leading-relaxed text-[#92999C]">
            DreamDesk separates the wallpaper canvas from independent transparent widget windows. On Windows 10 and
            Windows 11, the native C++ Win32 N-API module locates Progman, dispatches message 0x052C to spawn the
            desktop WorkerW host behind SHELLDLL_DefView, and parents the Chromium wallpaper window behind desktop
            icons—recovering automatically if explorer.exe restarts.
          </p>
        </div>

        <div className="rounded-xl border border-white/12 bg-[#111619] p-5">
          <h2 className="text-sm font-semibold text-[#F5F5F5]">Security & Isolation</h2>
          <p className="mt-2 text-xs leading-relaxed text-[#92999C]">
            Built with Electron contextIsolation enabled, nodeIntegration disabled, sandboxed renderer contexts, and a
            strict IPC channel allowlist. Imported widget manifests are validated by schema and barred from arbitrary
            code execution. Weather forecasts are retrieved from Open-Meteo without exposing private keys.
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-white/12 bg-[#111619] p-5 text-xs text-[#92999C]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-medium text-[#F5F5F5]">DreamDesk v1.0.0 · MIT License</span>
          <span className="font-mono">Windows x64 NSIS Installer & Portable Build Ready</span>
        </div>
      </div>
    </div>
  );
}
