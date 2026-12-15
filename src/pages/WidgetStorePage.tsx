import { useState } from 'react';
import { ArrowUpCircle, Check, Plus, ShieldAlert, ShieldCheck, Upload } from 'lucide-react';
import { useDreamDeskStore } from '../stores/useDreamDeskStore';
import type { CustomPcMetricKey } from '../types/dreamdesk';

const METRIC_OPTIONS: Array<{ key: CustomPcMetricKey; label: string }> = [
  { key: 'cpu_load', label: 'CPU Usage %' },
  { key: 'cpu_speed', label: 'CPU Clock / Cores' },
  { key: 'ram_in_use', label: 'Memory In Use' },
  { key: 'ram_available', label: 'Memory Available' },
  { key: 'ram_committed', label: 'Memory Committed' },
  { key: 'ram_cached', label: 'Memory Cached' },
  { key: 'ram_hardware', label: 'RAM Speed & Slots' },
  { key: 'disk_primary', label: 'Primary Disk (C:)' },
  { key: 'uptime', label: 'System Uptime' },
  { key: 'hostname', label: 'PC Hostname' },
  { key: 'os_platform', label: 'OS Version' },
  { key: 'battery', label: 'Battery Status' },
];

export function WidgetStorePage() {
  const packages = useDreamDeskStore((s) => s.config.storePackages);
  const telemetry = useDreamDeskStore((s) => s.telemetry);
  const installStorePackage = useDreamDeskStore((s) => s.installStorePackage);
  const updateStorePackage = useDreamDeskStore((s) => s.updateStorePackage);
  const createCustomPcWidget = useDreamDeskStore((s) => s.createCustomPcWidget);
  const importCustomWidgetPackage = useDreamDeskStore((s) => s.importCustomWidgetPackage);
  const setActiveSection = useDreamDeskStore((s) => s.setActiveSection);

  // Interactive Custom PC Widget Builder State
  const [customName, setCustomName] = useState('My PC Live Monitor');
  const [customSubtitle, setCustomSubtitle] = useState('Hardware & Storage');
  const [selectedMetrics, setSelectedMetrics] = useState<CustomPcMetricKey[]>([
    'cpu_load',
    'ram_in_use',
    'ram_available',
    'ram_committed',
    'ram_cached',
    'disk_primary',
  ]);
  const [customNote, setCustomNote] = useState('');
  const [customAccent, setCustomAccent] = useState('#C8B795');
  const [builderFeedback, setBuilderFeedback] = useState<string | null>(null);

  const [manifestInput, setManifestInput] = useState(
    '{\n  "name": "Task Manager Memory Card",\n  "type": "custom",\n  "subtitle": "Live Memory Profile",\n  "metrics": ["ram_in_use", "ram_available", "ram_committed", "ram_cached", "ram_hardware", "disk_primary"],\n  "author": "Community",\n  "version": "1.0.0"\n}'
  );
  const [importFeedback, setImportFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const toggleMetric = (key: CustomPcMetricKey) => {
    setSelectedMetrics((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const handleCreateCustomWidget = (e: React.FormEvent) => {
    e.preventDefault();
    createCustomPcWidget({
      name: customName,
      subtitle: customSubtitle,
      metrics: selectedMetrics,
      noteText: customNote,
      accentColor: customAccent,
    });
    setBuilderFeedback(`"${customName}" created and added to your desktop!`);
  };

  const handleImportManifest = () => {
    const res = importCustomWidgetPackage(manifestInput);
    if (res.ok) {
      setImportFeedback({
        ok: true,
        text: 'Manifest validated, added to store, and launched onto your desktop.',
      });
    } else {
      setImportFeedback({ ok: false, text: res.error ?? 'Import failed.' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-[#F5F5F5]">
            Widget Store & Custom PC Builder
          </h1>
          <p className="mt-1 text-sm text-[#92999C]">
            Install built-in widgets onto your desktop or build custom widgets bound to your PC hardware.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setActiveSection('widgets')}
          className="rounded-lg border border-white/14 bg-[#111619] px-3.5 py-2 text-xs font-medium text-[#F5F5F5] hover:bg-white/10"
        >
          Open Widget Studio
        </button>
      </div>

      {/* Custom PC Widget Builder */}
      <form
        onSubmit={handleCreateCustomWidget}
        className="rounded-xl border border-[#C8B795]/40 bg-[#111619] p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
          <div>
            <h2 className="text-sm font-semibold text-[#F5F5F5]">
              Create Custom PC Widget
            </h2>
            <p className="text-xs text-[#92999C]">
              Reads live telemetry from {telemetry?.hostname ?? 'your host PC'} (
              {telemetry?.source === 'electron-local' ? 'Local Windows Hardware' : 'Host Telemetry API'}).
            </p>
          </div>
          <button
            type="submit"
            className="flex items-center gap-1.5 rounded-lg bg-[#C8B795] px-4 py-2 text-xs font-semibold text-[#080B0D] hover:opacity-90"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Create & Add to Desktop</span>
          </button>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-3 text-xs">
          <label className="block">
            <span className="text-[#92999C]">Widget Title</span>
            <input
              type="text"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              className="mt-1 w-full rounded border border-white/14 bg-[#080B0D] px-3 py-2 text-[#F5F5F5] outline-none focus:border-[#C8B795]"
            />
          </label>
          <label className="block">
            <span className="text-[#92999C]">Subtitle</span>
            <input
              type="text"
              value={customSubtitle}
              onChange={(e) => setCustomSubtitle(e.target.value)}
              className="mt-1 w-full rounded border border-white/14 bg-[#080B0D] px-3 py-2 text-[#F5F5F5] outline-none focus:border-[#C8B795]"
            />
          </label>
          <label className="block">
            <span className="text-[#92999C]">Accent Color</span>
            <input
              type="color"
              value={customAccent}
              onChange={(e) => setCustomAccent(e.target.value)}
              className="mt-1 h-9 w-full cursor-pointer rounded border border-white/14 bg-[#080B0D] p-1"
            />
          </label>
        </div>

        <div className="mt-4">
          <div className="mb-2 text-xs text-[#92999C]">Bind Live PC Metrics</div>
          <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-4 text-xs">
            {METRIC_OPTIONS.map((opt) => {
              const checked = selectedMetrics.includes(opt.key);
              return (
                <label
                  key={opt.key}
                  className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 ${
                    checked ? 'border-[#C8B795] bg-[#C8B795]/10 text-[#F5F5F5]' : 'border-white/10 bg-[#080B0D] text-[#92999C]'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleMetric(opt.key)}
                    className="accent-[#C8B795]"
                  />
                  <span>{opt.label}</span>
                </label>
              );
            })}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs">
          <input
            type="text"
            value={customNote}
            onChange={(e) => setCustomNote(e.target.value)}
            placeholder="Optional custom note text inside widget..."
            className="min-w-[240px] flex-1 rounded border border-white/14 bg-[#080B0D] px-3 py-2 text-[#F5F5F5] outline-none focus:border-[#C8B795]"
          />
          {builderFeedback && <span className="text-emerald-400">{builderFeedback}</span>}
        </div>
      </form>

      {/* Store Packages Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {packages.map((pkg) => {
          const needsUpdate = pkg.version !== pkg.latestVersion;
          return (
            <div key={pkg.id} className="flex flex-col justify-between rounded-xl border border-white/12 bg-[#111619] p-5">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-[#F5F5F5]">{pkg.name}</div>
                    <div className="mt-0.5 text-xs text-[#92999C]">
                      {pkg.category} · v{pkg.version} · {pkg.author}
                    </div>
                  </div>
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[#C8B795]" />
                </div>
                <p className="mt-3 text-xs leading-relaxed text-[#92999C]">{pkg.description}</p>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/10 pt-3">
                <span className="truncate font-mono text-[10px] text-[#92999C]">
                  {pkg.installed ? (
                    <span className="inline-flex items-center gap-1 text-[#A9B7B4]">
                      <Check className="h-3 w-3" /> Installed
                    </span>
                  ) : (
                    pkg.verifiedSignature
                  )}
                </span>

                <div className="flex shrink-0 items-center gap-1.5">
                  {needsUpdate && (
                    <button
                      type="button"
                      onClick={() => updateStorePackage(pkg.id)}
                      className="flex items-center gap-1 rounded-lg bg-[#C8B795] px-2.5 py-1.5 text-xs font-semibold text-[#080B0D]"
                    >
                      <ArrowUpCircle className="h-3.5 w-3.5" />
                      <span>Update</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      installStorePackage(pkg.id);
                      setActiveSection('widgets');
                    }}
                    className="flex items-center gap-1 rounded-lg border border-white/14 bg-white/5 px-3 py-1.5 text-xs font-medium text-[#F5F5F5] hover:bg-white/10"
                  >
                    <Plus className="h-3.5 w-3.5 text-[#C8B795]" />
                    <span>{pkg.installed ? 'Add to Desktop' : 'Install & Add'}</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Sandboxed Local Widget Package Importer */}
      <div className="rounded-xl border border-white/14 bg-[#111619] p-5">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#F5F5F5]">
          <Upload className="h-4 w-4 text-[#C8B795]" />
          <span>Import Validated Widget Manifest (JSON)</span>
        </div>
        <p className="mt-1 text-xs text-[#92999C]">
          Supports any DreamDesk widget type (`custom`, `drives`, `notes`, `launcher`, `system`, `clock`, `calendar`, `weather`, `battery`, `music`) with strict script blocking.
        </p>
        <textarea
          rows={6}
          value={manifestInput}
          onChange={(e) => setManifestInput(e.target.value)}
          className="mt-3 w-full rounded-lg border border-white/14 bg-[#080B0D] p-3 font-mono text-xs text-[#F5F5F5] outline-none focus:border-[#C8B795]"
        />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          {importFeedback ? (
            <div className={`flex items-center gap-1.5 text-xs ${importFeedback.ok ? 'text-emerald-400' : 'text-red-300'}`}>
              {!importFeedback.ok && <ShieldAlert className="h-3.5 w-3.5" />}
              <span>{importFeedback.text}</span>
            </div>
          ) : (
            <span className="text-xs text-[#92999C]">Strict IPC isolation active.</span>
          )}
          <button
            type="button"
            onClick={handleImportManifest}
            className="rounded-lg bg-[#C8B795] px-4 py-2 text-xs font-semibold text-[#080B0D] hover:opacity-90"
          >
            Validate, Install & Launch
          </button>
        </div>
      </div>
    </div>
  );
}
