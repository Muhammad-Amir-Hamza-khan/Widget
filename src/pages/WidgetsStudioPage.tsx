import { Copy, Eye, EyeOff, Lock, MousePointerClick, Plus, Trash2, Unlock } from 'lucide-react';
import { useDreamDeskStore } from '../stores/useDreamDeskStore';
import { LAYOUT_PRESETS } from '../utils/settingsStorage';
import { RainyForestCanvas } from '../wallpaper/RainyForestCanvas';
import { WidgetFrame } from '../widgets/WidgetFrame';
import type { WidgetType } from '../types/dreamdesk';

const WIDGET_TYPES: Array<{ type: WidgetType; label: string }> = [
  { type: 'clock', label: 'Clock' },
  { type: 'calendar', label: 'Calendar' },
  { type: 'weather', label: 'Weather' },
  { type: 'system', label: 'CPU & RAM' },
  { type: 'battery', label: 'Battery' },
  { type: 'music', label: 'Music' },
  { type: 'drives', label: 'My PC & Drives' },
  { type: 'notes', label: 'Notes' },
  { type: 'launcher', label: 'Quick Dock' },
  { type: 'custom', label: 'Custom PC' },
];

export function WidgetsStudioPage() {
  const config = useDreamDeskStore((s) => s.config);
  const selectedWidgetId = useDreamDeskStore((s) => s.selectedWidgetId);
  const setSelectedWidgetId = useDreamDeskStore((s) => s.setSelectedWidgetId);
  const addWidget = useDreamDeskStore((s) => s.addWidget);
  const duplicateWidget = useDreamDeskStore((s) => s.duplicateWidget);
  const removeWidget = useDreamDeskStore((s) => s.removeWidget);
  const updateWidget = useDreamDeskStore((s) => s.updateWidget);
  const updateWidgetStyle = useDreamDeskStore((s) => s.updateWidgetStyle);
  const applyLayoutPreset = useDreamDeskStore((s) => s.applyLayoutPreset);

  const selected =
    config.widgets.find((w) => w.id === selectedWidgetId) ?? config.widgets[0] ?? null;

  const activeWallpaper =
    config.wallpapers.find((w) => w.id === config.wallpaper.activeId) ?? config.wallpapers[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-[#F5F5F5]">
            Widget Customization Studio
          </h1>
          <p className="mt-1 text-sm text-[#92999C]">
            Drag, resize, style, lock, or apply curated layout presets in real time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {WIDGET_TYPES.map((wt) => (
            <button
              key={wt.type}
              type="button"
              onClick={() => addWidget(wt.type)}
              className="flex items-center gap-1 rounded-lg border border-white/14 bg-[#111619] px-2.5 py-1.5 text-xs font-medium text-[#F5F5F5] hover:bg-white/10"
            >
              <Plus className="h-3 w-3 text-[#C8B795]" />
              <span>{wt.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Layout Presets Strip */}
      <div className="rounded-xl border border-white/12 bg-[#111619] p-4">
        <div className="mb-2.5 text-xs font-medium text-[#92999C]">Saved Layout Presets</div>
        <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {LAYOUT_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyLayoutPreset(preset.id)}
              className="rounded-lg border border-white/12 bg-[#080B0D] px-3 py-2 text-left transition-colors hover:border-[#C8B795]"
            >
              <div className="text-xs font-semibold text-[#F5F5F5]">{preset.name}</div>
              <div className="mt-0.5 truncate text-[11px] text-[#92999C]">
                {preset.widgets.length} widgets
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Live Interactive Desktop Canvas + Inspector */}
      <div className="grid gap-6 xl:grid-cols-12">
        {/* Left: Live Drag & Resize Canvas */}
        <div className="space-y-4 xl:col-span-8">
          <div className="relative h-[500px] w-full overflow-hidden rounded-xl border border-white/14 bg-[#080B0D]">
            <RainyForestCanvas
              wallpaper={activeWallpaper}
              settings={config.wallpaper}
              fpsLimit={config.fpsLimit}
              className="h-full w-full"
            />
            <div className="absolute inset-0 overflow-hidden">
              {config.widgets
                .filter((w) => w.monitorId === config.activeMonitorId)
                .map((widget) => (
                  <WidgetFrame
                    key={widget.id}
                    widget={widget}
                    interactive
                    selected={selected?.id === widget.id}
                    onSelect={() => setSelectedWidgetId(widget.id)}
                    scale={0.78}
                  />
                ))}
            </div>
          </div>

          {/* Active Widget Inventory List */}
          <div className="rounded-xl border border-white/12 bg-[#111619] p-4">
            <div className="mb-3 text-xs font-medium text-[#92999C]">
              Widgets on {config.activeMonitorId}
            </div>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {config.widgets.map((w) => {
                const isSel = selected?.id === w.id;
                return (
                  <div
                    key={w.id}
                    onClick={() => setSelectedWidgetId(w.id)}
                    className={`flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2 text-xs ${
                      isSel
                        ? 'border-[#C8B795] bg-white/8'
                        : 'border-white/10 bg-[#080B0D] hover:border-white/25'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="truncate font-medium text-[#F5F5F5]">{w.title}</div>
                      <div className="font-mono text-[10px] text-[#92999C] tabular-nums">
                        {w.x},{w.y} · {w.width}×{w.height}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        aria-label="Toggle enabled"
                        onClick={() => updateWidget(w.id, { enabled: !w.enabled, visible: true })}
                        className="rounded p-1 text-[#92999C] hover:bg-white/10 hover:text-[#F5F5F5]"
                      >
                        {w.enabled && w.visible ? <Eye className="h-3.5 w-3.5 text-[#C8B795]" /> : <EyeOff className="h-3.5 w-3.5" />}
                      </button>
                      <button
                        type="button"
                        aria-label="Duplicate widget"
                        onClick={() => duplicateWidget(w.id)}
                        className="rounded p-1 text-[#92999C] hover:bg-white/10 hover:text-[#F5F5F5]"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label="Remove widget"
                        onClick={() => removeWidget(w.id)}
                        className="rounded p-1 text-[#92999C] hover:bg-white/10 hover:text-red-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Selected Widget Property Editor */}
        <div className="rounded-xl border border-white/14 bg-[#111619] p-5 xl:col-span-4">
          {!selected ? (
            <div className="py-12 text-center text-xs text-[#92999C]">
              Select or add a widget to customize its appearance.
            </div>
          ) : (
            <div className="space-y-4 text-xs">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div>
                  <div className="text-sm font-semibold text-[#F5F5F5]">{selected.title}</div>
                  <div className="text-[11px] text-[#92999C]">Type: {selected.type}</div>
                </div>
                <label className="flex items-center gap-1.5 text-[#F5F5F5]">
                  <input
                    type="checkbox"
                    checked={selected.enabled}
                    onChange={(e) => updateWidget(selected.id, { enabled: e.target.checked })}
                    className="accent-[#C8B795]"
                  />
                  <span>Enabled</span>
                </label>
              </div>

              {/* Position & Dimensions */}
              <div className="grid grid-cols-2 gap-2.5">
                <label className="block">
                  <span className="text-[#92999C]">X Position</span>
                  <input
                    type="number"
                    value={selected.x}
                    onChange={(e) => updateWidget(selected.id, { x: Number(e.target.value) })}
                    className="mt-1 w-full rounded border border-white/14 bg-[#080B0D] px-2.5 py-1.5 font-mono text-[#F5F5F5]"
                  />
                </label>
                <label className="block">
                  <span className="text-[#92999C]">Y Position</span>
                  <input
                    type="number"
                    value={selected.y}
                    onChange={(e) => updateWidget(selected.id, { y: Number(e.target.value) })}
                    className="mt-1 w-full rounded border border-white/14 bg-[#080B0D] px-2.5 py-1.5 font-mono text-[#F5F5F5]"
                  />
                </label>
                <label className="block">
                  <span className="text-[#92999C]">Width</span>
                  <input
                    type="number"
                    min={160}
                    value={selected.width}
                    onChange={(e) => updateWidget(selected.id, { width: Math.max(160, Number(e.target.value)) })}
                    className="mt-1 w-full rounded border border-white/14 bg-[#080B0D] px-2.5 py-1.5 font-mono text-[#F5F5F5]"
                  />
                </label>
                <label className="block">
                  <span className="text-[#92999C]">Height</span>
                  <input
                    type="number"
                    min={96}
                    value={selected.height}
                    onChange={(e) => updateWidget(selected.id, { height: Math.max(96, Number(e.target.value)) })}
                    className="mt-1 w-full rounded border border-white/14 bg-[#080B0D] px-2.5 py-1.5 font-mono text-[#F5F5F5]"
                  />
                </label>
              </div>

              {/* Behavior Flags */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => updateWidget(selected.id, { locked: !selected.locked })}
                  className={`flex items-center justify-center gap-1.5 rounded-lg border py-2 ${
                    selected.locked
                      ? 'border-[#C8B795] bg-[#C8B795]/15 text-[#F5F5F5]'
                      : 'border-white/12 text-[#92999C]'
                  }`}
                >
                  {selected.locked ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                  <span>{selected.locked ? 'Locked' : 'Unlocked'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => updateWidget(selected.id, { clickThrough: !selected.clickThrough })}
                  className={`flex items-center justify-center gap-1.5 rounded-lg border py-2 ${
                    selected.clickThrough
                      ? 'border-[#C8B795] bg-[#C8B795]/15 text-[#F5F5F5]'
                      : 'border-white/12 text-[#92999C]'
                  }`}
                >
                  <MousePointerClick className="h-3.5 w-3.5" />
                  <span>Click-Through</span>
                </button>
              </div>

              {/* Glass Style Controls */}
              <div className="space-y-2.5 border-t border-white/10 pt-3">
                <label className="block">
                  <div className="mb-1 flex justify-between text-[#92999C]">
                    <span>Opacity</span>
                    <span className="font-mono text-[#F5F5F5]">{Math.round(selected.style.opacity * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0.15}
                    max={0.98}
                    step={0.02}
                    value={selected.style.opacity}
                    onChange={(e) => updateWidgetStyle(selected.id, { opacity: Number(e.target.value) })}
                    className="w-full accent-[#C8B795]"
                  />
                </label>

                <label className="block">
                  <div className="mb-1 flex justify-between text-[#92999C]">
                    <span>Glass Blur</span>
                    <span className="font-mono text-[#F5F5F5]">{selected.style.blur}px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={32}
                    step={1}
                    value={selected.style.blur}
                    onChange={(e) => updateWidgetStyle(selected.id, { blur: Number(e.target.value) })}
                    className="w-full accent-[#C8B795]"
                  />
                </label>

                <label className="block">
                  <div className="mb-1 flex justify-between text-[#92999C]">
                    <span>Border Radius</span>
                    <span className="font-mono text-[#F5F5F5]">{selected.style.borderRadius}px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={28}
                    step={1}
                    value={selected.style.borderRadius}
                    onChange={(e) => updateWidgetStyle(selected.id, { borderRadius: Number(e.target.value) })}
                    className="w-full accent-[#C8B795]"
                  />
                </label>

                <div className="grid grid-cols-3 gap-2 pt-1">
                  <label className="block">
                    <span className="text-[11px] text-[#92999C]">Surface</span>
                    <input
                      type="color"
                      value={selected.style.backgroundColor}
                      onChange={(e) => updateWidgetStyle(selected.id, { backgroundColor: e.target.value })}
                      className="mt-1 h-8 w-full cursor-pointer rounded border border-white/15 bg-transparent"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[11px] text-[#92999C]">Accent</span>
                    <input
                      type="color"
                      value={selected.style.accentColor}
                      onChange={(e) => updateWidgetStyle(selected.id, { accentColor: e.target.value })}
                      className="mt-1 h-8 w-full cursor-pointer rounded border border-white/15 bg-transparent"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[11px] text-[#92999C]">Text</span>
                    <input
                      type="color"
                      value={selected.style.textColor}
                      onChange={(e) => updateWidgetStyle(selected.id, { textColor: e.target.value })}
                      className="mt-1 h-8 w-full cursor-pointer rounded border border-white/15 bg-transparent"
                    />
                  </label>
                </div>

                <label className="block">
                  <span className="text-[#92999C]">Typography</span>
                  <select
                    value={selected.style.fontFamily}
                    onChange={(e) =>
                      updateWidgetStyle(selected.id, {
                        fontFamily: e.target.value as typeof selected.style.fontFamily,
                      })
                    }
                    className="mt-1 w-full rounded border border-white/14 bg-[#080B0D] px-2.5 py-1.5 text-[#F5F5F5]"
                  >
                    <option value="Outfit">Outfit (Display)</option>
                    <option value="DM Sans">DM Sans (Editorial)</option>
                    <option value="JetBrains Mono">JetBrains Mono (Technical)</option>
                  </select>
                </label>
              </div>

              {/* Widget-Specific Options */}
              {selected.type === 'clock' && selected.clock && (
                <div className="space-y-2.5 border-t border-white/10 pt-3">
                  <div className="font-medium text-[#F5F5F5]">Clock Settings</div>
                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={selected.clock.format24h}
                        onChange={(e) =>
                          updateWidget(selected.id, {
                            clock: { ...selected.clock!, format24h: e.target.checked },
                          })
                        }
                        className="accent-[#C8B795]"
                      />
                      <span>24-Hour</span>
                    </label>
                    <label className="flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={selected.clock.showSeconds}
                        onChange={(e) =>
                          updateWidget(selected.id, {
                            clock: { ...selected.clock!, showSeconds: e.target.checked },
                          })
                        }
                        className="accent-[#C8B795]"
                      />
                      <span>Seconds</span>
                    </label>
                    <label className="flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={selected.clock.showDate}
                        onChange={(e) =>
                          updateWidget(selected.id, {
                            clock: { ...selected.clock!, showDate: e.target.checked },
                          })
                        }
                        className="accent-[#C8B795]"
                      />
                      <span>Date</span>
                    </label>
                  </div>
                  <label className="block">
                    <span className="text-[#92999C]">Time Zone</span>
                    <select
                      value={selected.clock.timezone}
                      onChange={(e) =>
                        updateWidget(selected.id, {
                          clock: { ...selected.clock!, timezone: e.target.value },
                        })
                      }
                      className="mt-1 w-full rounded border border-white/14 bg-[#080B0D] px-2.5 py-1.5 text-[#F5F5F5]"
                    >
                      <option value="UTC">UTC</option>
                      <option value="America/Los_Angeles">America/Los_Angeles</option>
                      <option value="America/New_York">America/New_York</option>
                      <option value="Europe/London">Europe/London</option>
                      <option value="Asia/Tokyo">Asia/Tokyo</option>
                      <option value="Asia/Karachi">Asia/Karachi</option>
                    </select>
                  </label>
                </div>
              )}

              {selected.type === 'calendar' && selected.calendar && (
                <div className="space-y-2 border-t border-white/10 pt-3">
                  <div className="font-medium text-[#F5F5F5]">Calendar Settings</div>
                  <label className="block">
                    <span className="text-[#92999C]">Week Starts On</span>
                    <select
                      value={selected.calendar.weekStart}
                      onChange={(e) =>
                        updateWidget(selected.id, {
                          calendar: { ...selected.calendar!, weekStart: Number(e.target.value) as 0 | 1 },
                        })
                      }
                      className="mt-1 w-full rounded border border-white/14 bg-[#080B0D] px-2.5 py-1.5 text-[#F5F5F5]"
                    >
                      <option value={1}>Monday</option>
                      <option value={0}>Sunday</option>
                    </select>
                  </label>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
