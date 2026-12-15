import { useState } from 'react';
import { Check, Monitor, ShieldCheck, X } from 'lucide-react';
import { useDreamDeskStore } from '../stores/useDreamDeskStore';
import { THEME_TOKENS } from '../utils/settingsStorage';
import type { ThemeId } from '../types/dreamdesk';

export function SetupWizardModal() {
  const open = useDreamDeskStore((s) => s.setupWizardOpen);
  const setOpen = useDreamDeskStore((s) => s.setSetupWizardOpen);
  const config = useDreamDeskStore((s) => s.config);
  const setTheme = useDreamDeskStore((s) => s.setTheme);
  const selectWallpaper = useDreamDeskStore((s) => s.selectWallpaper);
  const updateWidget = useDreamDeskStore((s) => s.updateWidget);
  const updateGeneralSettings = useDreamDeskStore((s) => s.updateGeneralSettings);

  const [step, setStep] = useState(0);

  if (!open) return null;

  const steps = ['Welcome & Permissions', 'Theme & Wallpaper', 'Widgets & Displays', 'Startup & Finish'];

  const finishSetup = () => {
    updateGeneralSettings({ firstLaunchCompleted: true });
    setOpen(false);
    setStep(0);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
      <div className="w-full max-w-2xl rounded-xl border border-white/14 bg-[#111619] p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#F5F5F5]">DreamDesk Setup Wizard</h2>
            <p className="text-xs text-[#92999C]">
              Step {step + 1} of {steps.length} · {steps[step]}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close wizard"
            onClick={() => setOpen(false)}
            className="rounded-md p-1.5 text-[#92999C] hover:bg-white/10 hover:text-[#F5F5F5]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="py-5">
          {step === 0 && (
            <div className="space-y-4 text-sm text-[#92999C]">
              <p className="text-[#F5F5F5]">
                Welcome to DreamDesk. Configure how the desktop engine integrates with your Windows displays and telemetry.
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-white/10 bg-[#080B0D] p-4">
                  <div className="flex items-center gap-2 font-medium text-[#F5F5F5]">
                    <Monitor className="h-4 w-4 text-[#C8B795]" />
                    <span>Desktop Layer Host</span>
                  </div>
                  <p className="mt-1.5 text-xs">
                    In Windows Electron builds, DreamDesk attaches wallpaper windows to the native WorkerW layer behind desktop icons.
                  </p>
                </div>
                <div className="rounded-lg border border-white/10 bg-[#080B0D] p-4">
                  <div className="flex items-center gap-2 font-medium text-[#F5F5F5]">
                    <ShieldCheck className="h-4 w-4 text-[#A9B7B4]" />
                    <span>Zero Silent Telemetry</span>
                  </div>
                  <p className="mt-1.5 text-xs">
                    Weather geolocation and Windows startup registration are strictly opt-in and never enabled without your consent.
                  </p>
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5">
              <div>
                <div className="mb-2 text-xs font-medium text-[#92999C]">Preferred Glass Theme</div>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {(Object.keys(THEME_TOKENS) as ThemeId[]).map((tid) => {
                    const t = THEME_TOKENS[tid];
                    const selected = config.theme === tid;
                    return (
                      <button
                        key={tid}
                        type="button"
                        onClick={() => setTheme(tid)}
                        className={`rounded-lg border p-3 text-left transition-colors ${
                          selected ? 'border-[#C8B795] bg-white/8' : 'border-white/10 bg-[#080B0D] hover:border-white/25'
                        }`}
                      >
                        <div className="flex items-center justify-between text-sm font-medium text-[#F5F5F5]">
                          <span>{t.name}</span>
                          <span className="h-3 w-3 rounded-full" style={{ backgroundColor: t.accent }} />
                        </div>
                        <div className="mt-1 text-xs text-[#92999C]">{t.description}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="mb-2 text-xs font-medium text-[#92999C]">Initial Wallpaper</div>
                <div className="grid gap-2.5 sm:grid-cols-3">
                  {config.wallpapers.slice(0, 3).map((wp) => {
                    const active = config.wallpaper.activeId === wp.id;
                    return (
                      <button
                        key={wp.id}
                        type="button"
                        onClick={() => selectWallpaper(wp.id)}
                        className={`overflow-hidden rounded-lg border text-left ${
                          active ? 'border-[#C8B795]' : 'border-white/10 hover:border-white/25'
                        }`}
                      >
                        <img
                          src={wp.thumbnailUrl}
                          alt={wp.title}
                          referrerPolicy="no-referrer"
                          className="h-20 w-full object-cover"
                        />
                        <div className="truncate bg-[#080B0D] px-2.5 py-1.5 text-xs font-medium text-[#F5F5F5]">
                          {wp.title}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <div className="mb-2 text-xs font-medium text-[#92999C]">Select Widgets to Enable</div>
                <div className="grid gap-2 sm:grid-cols-2">
                  {config.widgets.map((w) => (
                    <label
                      key={w.id}
                      className="flex cursor-pointer items-center justify-between rounded-lg border border-white/10 bg-[#080B0D] px-3 py-2.5 text-sm"
                    >
                      <span className="text-[#F5F5F5]">{w.title}</span>
                      <input
                        type="checkbox"
                        checked={w.enabled}
                        onChange={(e) => updateWidget(w.id, { enabled: e.target.checked })}
                        className="h-4 w-4 accent-[#C8B795]"
                      />
                    </label>
                  ))}
                </div>
              </div>
              <div className="rounded-lg border border-white/10 bg-[#080B0D] p-3 text-xs text-[#92999C]">
                Detected monitors: {config.monitors.filter((m) => m.connected).length} connected (
                {config.monitors
                  .filter((m) => m.connected)
                  .map((m) => `${m.label} ${m.width}×${m.height}`)
                  .join(' · ')}
                )
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <label className="flex cursor-pointer items-center justify-between rounded-lg border border-white/10 bg-[#080B0D] p-4">
                <div>
                  <div className="text-sm font-medium text-[#F5F5F5]">Start DreamDesk with Windows</div>
                  <div className="text-xs text-[#92999C]">
                    Restores your active wallpaper and floating widget layout automatically at login.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={config.startupWithWindows}
                  onChange={(e) => updateGeneralSettings({ startupWithWindows: e.target.checked })}
                  className="h-4 w-4 accent-[#C8B795]"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between rounded-lg border border-white/10 bg-[#080B0D] p-4">
                <div>
                  <div className="text-sm font-medium text-[#F5F5F5]">Minimize to System Tray on Close</div>
                  <div className="text-xs text-[#92999C]">
                    Keep animated wallpapers and desktop widgets running when the dashboard window closes.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={config.minimizeToTray}
                  onChange={(e) => updateGeneralSettings({ minimizeToTray: e.target.checked })}
                  className="h-4 w-4 accent-[#C8B795]"
                />
              </label>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-white/10 pt-4">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="rounded-lg border border-white/14 px-4 py-2 text-xs font-medium text-[#F5F5F5] disabled:opacity-40"
          >
            Back
          </button>
          {step < steps.length - 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(steps.length - 1, s + 1))}
              className="rounded-lg bg-[#C8B795] px-4 py-2 text-xs font-semibold text-[#080B0D] hover:opacity-90"
            >
              Continue
            </button>
          ) : (
            <button
              type="button"
              onClick={finishSetup}
              className="flex items-center gap-1.5 rounded-lg bg-[#C8B795] px-4 py-2 text-xs font-semibold text-[#080B0D] hover:opacity-90"
            >
              <Check className="h-3.5 w-3.5" />
              <span>Apply Desktop Setup</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
