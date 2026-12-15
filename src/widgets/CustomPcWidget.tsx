import type { CustomPcMetricKey, SystemTelemetry, WidgetInstance } from '../types/dreamdesk';
import { useDreamDeskStore } from '../stores/useDreamDeskStore';

interface CustomPcWidgetProps {
  widget: WidgetInstance;
}

function formatUptime(sec: number): string {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  return `${h}h ${m}m`;
}

export function resolveCustomMetric(
  key: CustomPcMetricKey,
  telemetry: SystemTelemetry | null
): { label: string; value: string } {
  if (!telemetry) {
    return { label: key.replace('_', ' '), value: 'Sampling...' };
  }
  const md = telemetry.memoryDetails;
  const primaryDrive = telemetry.drives[0];

  switch (key) {
    case 'cpu_load':
      return { label: 'CPU Utilization', value: `${telemetry.cpuLoad.toFixed(1)}%` };
    case 'cpu_speed':
      return {
        label: 'CPU Clock',
        value: telemetry.cpuSpeedGhz ? `${telemetry.cpuSpeedGhz} GHz` : `${telemetry.cpuCores} cores`,
      };
    case 'ram_in_use':
      return { label: 'In Use', value: `${md.inUseGb} / ${md.totalGb} GB` };
    case 'ram_available':
      return { label: 'Available', value: `${md.availableGb} GB` };
    case 'ram_committed':
      return { label: 'Committed', value: `${md.committedGb} / ${md.commitLimitGb} GB` };
    case 'ram_cached':
      return { label: 'Cached', value: `${md.cachedGb} GB` };
    case 'ram_hardware':
      return {
        label: 'DIMM Hardware',
        value:
          md.speedMt && md.formFactor
            ? `${md.speedMt} MT/s · ${md.formFactor}${md.slotsUsed && md.slotsTotal ? ` (${md.slotsUsed}/${md.slotsTotal})` : ''}`
            : 'Virtual / Host RAM',
      };
    case 'disk_primary':
      return {
        label: primaryDrive ? primaryDrive.label : 'Primary Disk',
        value: primaryDrive ? `${primaryDrive.usedGb} / ${primaryDrive.sizeGb} GB` : 'N/A',
      };
    case 'uptime':
      return { label: 'System Uptime', value: formatUptime(telemetry.uptimeSeconds) };
    case 'hostname':
      return {
        label: 'PC Name',
        value:
          telemetry.isContainerized || telemetry.hostname.toLowerCase() === 'localhost'
            ? 'My Computer'
            : telemetry.hostname,
      };
    case 'os_platform':
      return {
        label: 'OS Runtime',
        value:
          telemetry.isContainerized || telemetry.platform.toLowerCase().includes('gvisor')
            ? 'DreamDesk Workspace'
            : telemetry.platform,
      };
    case 'battery':
      return {
        label: 'Battery',
        value:
          telemetry.battery.hasBattery && telemetry.battery.percent !== null
            ? `${telemetry.battery.percent}%`
            : 'AC Power',
      };
  }
}

export function CustomPcWidget({ widget }: CustomPcWidgetProps) {
  const telemetry = useDreamDeskStore((s) => s.telemetry);
  const cfg = widget.custom ?? {
    subtitle: 'Live PC Telemetry',
    metrics: ['ram_in_use', 'ram_available', 'ram_committed', 'disk_primary'],
  };

  return (
    <div className="flex h-full w-full flex-col justify-between p-4">
      <div className="flex items-center justify-between border-b border-white/10 pb-2">
        <div className="min-w-0">
          <div className="truncate text-xs font-semibold" style={{ color: widget.style.textColor }}>
            {widget.title}
          </div>
          <div className="truncate text-[10px]" style={{ color: widget.style.accentColor }}>
            {cfg.subtitle}
          </div>
        </div>
        <span className="shrink-0 text-[10px] text-[#92999C]">
          {telemetry?.source === 'electron-local' ? 'Local PC' : 'Host API'}
        </span>
      </div>

      {cfg.noteText && <p className="my-1.5 text-xs text-[#92999C]">{cfg.noteText}</p>}

      <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
        {cfg.metrics.map((metricKey) => {
          const item = resolveCustomMetric(metricKey, telemetry);
          return (
            <div key={metricKey} className="min-w-0">
              <div className="truncate text-[10px] text-[#92999C]">{item.label}</div>
              <div
                className="truncate font-mono text-xs font-medium tabular-nums"
                style={{ color: widget.style.textColor }}
              >
                {item.value}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
