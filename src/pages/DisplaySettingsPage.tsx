import { Monitor, Plus, Power, PowerOff } from 'lucide-react';
import { useDreamDeskStore } from '../stores/useDreamDeskStore';

export function DisplaySettingsPage() {
  const config = useDreamDeskStore((s) => s.config);
  const setActiveMonitorId = useDreamDeskStore((s) => s.setActiveMonitorId);
  const toggleMonitorConnection = useDreamDeskStore((s) => s.toggleMonitorConnection);
  const addSimulatedMonitor = useDreamDeskStore((s) => s.addSimulatedMonitor);
  const selectWallpaper = useDreamDeskStore((s) => s.selectWallpaper);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-[#F5F5F5]">
            Multi-Monitor Display Settings
          </h1>
          <p className="mt-1 text-sm text-[#92999C]">
            Configure per-monitor wallpapers, DPI scaling awareness, and disconnect recovery.
          </p>
        </div>

        <button
          type="button"
          onClick={addSimulatedMonitor}
          className="flex items-center gap-1.5 rounded-lg border border-white/14 bg-[#111619] px-3.5 py-2 text-xs font-medium text-[#F5F5F5] hover:bg-white/10"
        >
          <Plus className="h-3.5 w-3.5 text-[#C8B795]" />
          <span>Add External Display</span>
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {config.monitors.map((mon) => {
          const isActive = config.activeMonitorId === mon.id;
          const assignedWp =
            config.wallpapers.find((w) => w.id === mon.wallpaperId) ?? config.wallpapers[0];
          const widgetCount = config.widgets.filter(
            (w) => w.enabled && w.monitorId === mon.id
          ).length;

          return (
            <div
              key={mon.id}
              className={`rounded-xl border bg-[#111619] p-5 ${
                isActive ? 'border-[#C8B795]' : 'border-white/12'
              } ${!mon.connected ? 'opacity-65' : ''}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Monitor className="h-5 w-5 text-[#C8B795]" />
                  <div>
                    <div className="text-sm font-semibold text-[#F5F5F5]">
                      {mon.label} {mon.isPrimary ? '· Primary' : ''}
                    </div>
                    <div className="mt-0.5 font-mono text-xs tabular-nums text-[#92999C]">
                      {mon.width} × {mon.height} · Scale {mon.scaleFactor}× · {widgetCount} widgets
                    </div>
                  </div>
                </div>

                {!mon.isPrimary && (
                  <button
                    type="button"
                    onClick={() => toggleMonitorConnection(mon.id)}
                    className="flex items-center gap-1 rounded-lg border border-white/14 px-2.5 py-1 text-xs text-[#F5F5F5] hover:bg-white/10"
                  >
                    {mon.connected ? (
                      <>
                        <PowerOff className="h-3.5 w-3.5 text-amber-400" />
                        <span>Disconnect</span>
                      </>
                    ) : (
                      <>
                        <Power className="h-3.5 w-3.5 text-emerald-400" />
                        <span>Reconnect</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              <div className="mt-4 space-y-3 border-t border-white/10 pt-3 text-xs">
                <label className="block">
                  <span className="text-[#92999C]">Assigned Display Wallpaper</span>
                  <select
                    disabled={!mon.connected}
                    value={assignedWp.id}
                    onChange={(e) => selectWallpaper(e.target.value, mon.id)}
                    className="mt-1 w-full rounded border border-white/14 bg-[#080B0D] px-2.5 py-2 text-[#F5F5F5]"
                  >
                    {config.wallpapers.map((wp) => (
                      <option key={wp.id} value={wp.id}>
                        {wp.title} ({wp.category})
                      </option>
                    ))}
                  </select>
                </label>

                <div className="flex items-center justify-between">
                  <span className="text-[#92999C]">
                    Status: {mon.connected ? 'Connected' : 'Disconnected (widgets safely migrated)'}
                  </span>
                  {mon.connected && (
                    <button
                      type="button"
                      onClick={() => setActiveMonitorId(mon.id)}
                      className={`rounded-lg px-3 py-1.5 font-medium ${
                        isActive
                          ? 'bg-[#C8B795] text-[#080B0D]'
                          : 'border border-white/14 text-[#F5F5F5] hover:bg-white/10'
                      }`}
                    >
                      {isActive ? 'Focused in Studio' : 'Edit Monitor'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
