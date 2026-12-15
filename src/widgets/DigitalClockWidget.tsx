import { useEffect, useState } from 'react';
import type { WidgetInstance } from '../types/dreamdesk';

interface DigitalClockWidgetProps {
  widget: WidgetInstance;
}

export function formatClockParts(date: Date, timezone: string, format24h: boolean, showSeconds: boolean) {
  try {
    const timeFormatter = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      hour: '2-digit',
      minute: '2-digit',
      second: showSeconds ? '2-digit' : undefined,
      hour12: !format24h,
    });
    const dateFormatter = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
    const tzShort = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      timeZoneName: 'short',
    })
      .formatToParts(date)
      .find((p) => p.type === 'timeZoneName')?.value;

    return {
      time: timeFormatter.format(date),
      dateLabel: dateFormatter.format(date),
      tzLabel: tzShort || timezone,
    };
  } catch {
    return {
      time: date.toLocaleTimeString('en-US', { hour12: !format24h }),
      dateLabel: date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
      tzLabel: 'Local',
    };
  }
}

export function DigitalClockWidget({ widget }: DigitalClockWidgetProps) {
  const cfg = widget.clock ?? {
    format24h: true,
    showSeconds: false,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
    fontSize: 44,
    showDate: true,
    layout: 'editorial',
  };

  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    setNow(new Date());
    const intervalMs = cfg.showSeconds ? 1000 : 15000;
    const id = window.setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(id);
  }, [cfg.showSeconds]);

  const { time, dateLabel, tzLabel } = formatClockParts(now, cfg.timezone, cfg.format24h, cfg.showSeconds);

  if (cfg.layout === 'split') {
    return (
      <div className="flex h-full w-full items-center justify-between px-5 py-3">
        <div>
          <div
            className="font-mono font-semibold tracking-tight tabular-nums leading-none"
            style={{ fontSize: `${cfg.fontSize}px`, color: widget.style.textColor }}
          >
            {time}
          </div>
          {cfg.showDate && (
            <div className="mt-2 text-xs tracking-wide" style={{ color: widget.style.accentColor }}>
              {dateLabel}
            </div>
          )}
        </div>
        <div className="text-right text-xs text-[#92999C]">
          <div>{tzLabel}</div>
          <div className="mt-1">{cfg.format24h ? '24H' : '12H'}</div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`flex h-full w-full flex-col justify-center px-5 py-3 ${
        cfg.layout === 'minimal' ? 'items-start' : 'items-center text-center'
      }`}
    >
      <div
        className="font-mono font-semibold tracking-tight tabular-nums leading-none"
        style={{ fontSize: `${cfg.fontSize}px`, color: widget.style.textColor }}
      >
        {time}
      </div>
      {cfg.showDate && (
        <div className="mt-2 flex items-center gap-2 text-xs text-[#92999C]">
          <span style={{ color: widget.style.accentColor }}>{dateLabel}</span>
          <span aria-hidden="true">·</span>
          <span>{tzLabel}</span>
        </div>
      )}
    </div>
  );
}
