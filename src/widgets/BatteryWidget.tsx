import { Battery, BatteryCharging, PlugZap } from 'lucide-react';
import type { WidgetInstance } from '../types/dreamdesk';
import { useDreamDeskStore } from '../stores/useDreamDeskStore';

interface BatteryWidgetProps {
  widget: WidgetInstance;
}

export function BatteryWidget({ widget }: BatteryWidgetProps) {
  const telemetry = useDreamDeskStore((s) => s.telemetry);
  const cfg = widget.battery ?? {
    lowBatteryThreshold: 20,
    showHealth: true,
    showEstimate: true,
  };

  if (!telemetry) {
    return (
      <div className="flex h-full w-full items-center justify-center p-4 text-xs text-[#92999C]">
        Reading power state...
      </div>
    );
  }

  const { battery } = telemetry;

  if (!battery.hasBattery || battery.percent === null) {
    return (
      <div className="flex h-full w-full flex-col justify-between p-4">
        <div className="flex items-center justify-between text-xs text-[#92999C]">
          <span className="font-medium text-[#F5F5F5]">Power Supply</span>
          <PlugZap className="h-4 w-4" style={{ color: widget.style.accentColor }} />
        </div>
        <div>
          <div className="text-sm font-medium text-[#F5F5F5]">AC Power · Desktop Mode</div>
          <div className="mt-0.5 text-xs text-[#92999C]">
            No internal battery sensor detected on host system.
          </div>
        </div>
      </div>
    );
  }

  const isLow = !battery.isCharging && battery.percent <= cfg.lowBatteryThreshold;

  return (
    <div className="flex h-full w-full flex-col justify-between p-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-[#F5F5F5]">Battery Status</span>
        {battery.isCharging ? (
          <BatteryCharging className="h-4 w-4 text-emerald-400" />
        ) : (
          <Battery className={`h-4 w-4 ${isLow ? 'text-amber-400' : 'text-[#C8B795]'}`} />
        )}
      </div>

      <div className="flex items-baseline justify-between">
        <span
          className="font-mono text-3xl font-semibold tabular-nums"
          style={{ color: isLow ? '#FBBF24' : widget.style.textColor }}
        >
          {battery.percent}%
        </span>
        <span className="text-xs text-[#92999C]">
          {battery.isCharging ? 'Charging' : isLow ? 'Low battery warning' : 'Discharging'}
        </span>
      </div>

      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full transition-all"
          style={{
            width: `${battery.percent}%`,
            backgroundColor: isLow ? '#FBBF24' : widget.style.accentColor,
          }}
        />
      </div>

      <div className="flex items-center justify-between text-[11px] text-[#92999C] tabular-nums">
        {cfg.showEstimate && (
          <span>
            {battery.timeRemainingMinutes
              ? `${Math.floor(battery.timeRemainingMinutes / 60)}h ${battery.timeRemainingMinutes % 60}m left`
              : battery.isCharging
                ? 'On AC adapter'
                : 'Estimating...'}
          </span>
        )}
        {cfg.showHealth && (
          <span>{battery.healthPercent !== null ? `Health ${battery.healthPercent}%` : 'Health N/A'}</span>
        )}
      </div>
    </div>
  );
}
