import { Cpu, MemoryStick, Thermometer } from 'lucide-react';
import type { WidgetInstance } from '../types/dreamdesk';
import { useDreamDeskStore } from '../stores/useDreamDeskStore';

interface SystemMonitorWidgetProps {
  widget: WidgetInstance;
}

export function SystemMonitorWidget({ widget }: SystemMonitorWidgetProps) {
  const telemetry = useDreamDeskStore((s) => s.telemetry);
  const history = useDreamDeskStore((s) => s.telemetryHistory);
  const telemetryError = useDreamDeskStore((s) => s.telemetryError);

  const cfg = widget.system ?? {
    refreshMs: 2000,
    layout: 'expanded',
    showTemperature: true,
    showGraph: true,
    showMemoryDetails: true,
  };

  if (telemetryError && !telemetry) {
    return (
      <div className="flex h-full w-full items-center justify-center p-4 text-xs text-red-300">
        {telemetryError}
      </div>
    );
  }

  if (!telemetry) {
    return (
      <div className="flex h-full w-full flex-col justify-between p-4">
        <div className="h-4 w-28 animate-pulse rounded bg-white/10" />
        <div className="h-14 w-full animate-pulse rounded bg-white/10" />
      </div>
    );
  }

  const md = telemetry.memoryDetails;
  const points =
    history.length > 1
      ? history
      : [{ cpu: telemetry.cpuLoad, ram: telemetry.ramPercent, timestamp: telemetry.timestamp }];
  const maxIdx = Math.max(1, points.length - 1);
  const cpuPolyline = points
    .map((pt, i) => `${(i / maxIdx) * 100},${32 - (Math.min(100, pt.cpu) / 100) * 28}`)
    .join(' ');
  const ramPolyline = points
    .map((pt, i) => `${(i / maxIdx) * 100},${32 - (Math.min(100, pt.ram) / 100) * 28}`)
    .join(' ');

  return (
    <div className="flex h-full w-full flex-col justify-between p-4">
      <div className="flex items-center justify-between text-xs text-[#92999C]">
        <span className="font-medium text-[#F5F5F5]">CPU & Memory</span>
        <span className="font-mono text-[10px] tabular-nums">
          {telemetry.isContainerized
            ? 'Cloud Sandbox'
            : telemetry.source === 'electron-local'
              ? 'Local Windows PC'
              : `${telemetry.cpuCores} cores`}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 py-1">
        <div>
          <div className="flex items-center gap-1.5 text-[11px] text-[#92999C]">
            <Cpu className="h-3.5 w-3.5" style={{ color: widget.style.accentColor }} />
            <span>CPU</span>
          </div>
          <div
            className="mt-0.5 font-mono text-2xl font-semibold tabular-nums"
            style={{ color: widget.style.textColor }}
          >
            {telemetry.cpuLoad.toFixed(1)}%
          </div>
          {cfg.showTemperature && (
            <div className="mt-0.5 flex items-center gap-1 text-[10px] text-[#92999C] tabular-nums">
              <Thermometer className="h-3 w-3" />
              <span>
                {telemetry.cpuTemperatureC !== null ? `${telemetry.cpuTemperatureC}°C` : `${telemetry.cpuCores} cores`}
                {telemetry.cpuSpeedGhz ? ` · ${telemetry.cpuSpeedGhz} GHz` : ''}
              </span>
            </div>
          )}
        </div>

        <div>
          <div className="flex items-center gap-1.5 text-[11px] text-[#92999C]">
            <MemoryStick className="h-3.5 w-3.5 text-[#A9B7B4]" />
            <span>Memory</span>
          </div>
          <div
            className="mt-0.5 font-mono text-2xl font-semibold tabular-nums"
            style={{ color: widget.style.textColor }}
          >
            {telemetry.ramPercent.toFixed(0)}%
          </div>
          <div className="mt-0.5 font-mono text-[10px] text-[#92999C] tabular-nums">
            {md.inUseGb} / {md.totalGb} GB in use
          </div>
        </div>
      </div>

      {cfg.layout === 'expanded' && cfg.showMemoryDetails !== false && (
        <div className="grid grid-cols-3 gap-2 border-t border-white/10 pt-2 text-[10px] tabular-nums">
          <div>
            <div className="text-[#92999C]">Available</div>
            <div className="font-mono text-[#F5F5F5]">{md.availableGb} GB</div>
          </div>
          <div>
            <div className="text-[#92999C]">Committed</div>
            <div className="font-mono text-[#F5F5F5]">
              {md.committedGb}/{md.commitLimitGb} GB
            </div>
          </div>
          <div>
            <div className="text-[#92999C]">Cached</div>
            <div className="font-mono text-[#F5F5F5]">{md.cachedGb} GB</div>
          </div>
        </div>
      )}

      {cfg.layout === 'expanded' && cfg.showGraph && (
        <div className="mt-1 border-t border-white/10 pt-1.5">
          <svg viewBox="0 0 100 34" preserveAspectRatio="none" className="h-7 w-full overflow-visible">
            <polyline
              fill="none"
              stroke={widget.style.accentColor}
              strokeWidth="1.6"
              strokeLinejoin="round"
              points={cpuPolyline}
            />
            <polyline
              fill="none"
              stroke="#A9B7B4"
              strokeWidth="1.2"
              strokeDasharray="2 2"
              strokeLinejoin="round"
              points={ramPolyline}
            />
          </svg>
        </div>
      )}
    </div>
  );
}
