import { useRef, useState } from 'react';
import { Download, RotateCcw, Sparkles, Upload } from 'lucide-react';
import { useDreamDeskStore } from '../stores/useDreamDeskStore';
import { exportConfigBackup, importConfigBackup } from '../utils/settingsStorage';

export function GeneralSettingsPage() {
  const config = useDreamDeskStore((s) => s.config);
  const updateGeneralSettings = useDreamDeskStore((s) => s.updateGeneralSettings);
  const restoreBackupConfig = useDreamDeskStore((s) => s.restoreBackupConfig);
  const resetToDefaults = useDreamDeskStore((s) => s.resetToDefaults);
  const setSetupWizardOpen = useDreamDeskStore((s) => s.setSetupWizardOpen);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const handleDownloadBackup = () => {
    const content = exportConfigBackup(config);
    const blob = new Blob([content], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dreamdesk-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('Configuration backup exported.');
  };

  const handleRestoreFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = importConfigBackup(text);
    if (res.ok) {
      restoreBackupConfig(res.config);
      setStatusMsg('Configuration restored and migrated cleanly.');
    } else {
      setStatusMsg(`Restore failed: ${res.error}`);
    }
  };

  return (
    <div className="space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="application/json"
        onChange={handleRestoreFile}
        className="hidden"
      />

      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-[#F5F5F5]">
          General Settings & Storage
        </h1>
        <p className="mt-1 text-sm text-[#92999C]">
          Windows startup integration, system tray behavior, and persistent configuration backups.
        </p>
      </div>

      <div className="space-y-3 rounded-xl border border-white/12 bg-[#111619] p-5 text-xs">
        <label className="flex cursor-pointer items-center justify-between border-b border-white/10 pb-3.5">
          <div>
            <div className="text-sm font-medium text-[#F5F5F5]">Start DreamDesk automatically with Windows</div>
            <div className="text-[#92999C]">Registers an opt-in user login entry via Electron app.setLoginItemSettings.</div>
          </div>
          <input
            type="checkbox"
            checked={config.startupWithWindows}
            onChange={(e) => updateGeneralSettings({ startupWithWindows: e.target.checked })}
            className="h-4 w-4 accent-[#C8B795]"
          />
        </label>

        <label className="flex cursor-pointer items-center justify-between border-b border-white/10 pb-3.5">
          <div>
            <div className="text-sm font-medium text-[#F5F5F5]">Minimize to System Tray when closing dashboard</div>
            <div className="text-[#92999C]">Keeps wallpaper and floating widgets running cleanly in the background.</div>
          </div>
          <input
            type="checkbox"
            checked={config.minimizeToTray}
            onChange={(e) => updateGeneralSettings({ minimizeToTray: e.target.checked })}
            className="h-4 w-4 accent-[#C8B795]"
          />
        </label>

        <label className="flex cursor-pointer items-center justify-between">
          <div>
            <div className="text-sm font-medium text-[#F5F5F5]">Windows Desktop Integration Mode</div>
            <div className="text-[#92999C]">Selects native WorkerW behind-icons attachment or Progman fallback.</div>
          </div>
          <select
            value={config.desktopHostMode}
            onChange={(e) =>
              updateGeneralSettings({
                desktopHostMode: e.target.value as typeof config.desktopHostMode,
              })
            }
            className="rounded border border-white/14 bg-[#080B0D] px-3 py-1.5 text-xs text-[#F5F5F5]"
          >
            <option value="workerw-layered">WorkerW Behind-Icons Host (Win 10/11)</option>
            <option value="progman-fallback">Progman Safe Fallback</option>
            <option value="web-preview">Browser Preview Mode</option>
          </select>
        </label>
      </div>

      {/* Backup, Restore & Wizard */}
      <div className="rounded-xl border border-white/12 bg-[#111619] p-5">
        <div className="text-sm font-semibold text-[#F5F5F5]">Configuration Backup & Recovery</div>
        <p className="mt-1 text-xs text-[#92999C]">
          Settings schema v{config.version} · Exported JSON backups preserve monitor assignments and widget styles.
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleDownloadBackup}
            className="flex items-center gap-1.5 rounded-lg bg-[#C8B795] px-3.5 py-2 text-xs font-semibold text-[#080B0D]"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export Backup JSON</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 rounded-lg border border-white/14 px-3.5 py-2 text-xs font-medium text-[#F5F5F5] hover:bg-white/10"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Restore Backup</span>
          </button>

          <button
            type="button"
            onClick={() => setSetupWizardOpen(true)}
            className="flex items-center gap-1.5 rounded-lg border border-white/14 px-3.5 py-2 text-xs font-medium text-[#F5F5F5] hover:bg-white/10"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#C8B795]" />
            <span>Launch Setup Wizard</span>
          </button>

          <button
            type="button"
            onClick={() => {
              resetToDefaults();
              setStatusMsg('All DreamDesk settings restored to factory defaults.');
            }}
            className="flex items-center gap-1.5 rounded-lg border border-white/14 px-3.5 py-2 text-xs font-medium text-red-300 hover:bg-red-500/10"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Defaults</span>
          </button>
        </div>

        {statusMsg && <div className="mt-3 text-xs text-[#C8B795]">{statusMsg}</div>}
      </div>
    </div>
  );
}
