import { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import type { WidgetInstance } from '../types/dreamdesk';
import { useDreamDeskStore } from '../stores/useDreamDeskStore';

interface CalendarWidgetProps {
  widget: WidgetInstance;
}

export function buildMonthGrid(year: number, monthIndex: number, weekStart: 0 | 1) {
  const firstDay = new Date(year, monthIndex, 1);
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const startDow = firstDay.getDay();
  const offset = weekStart === 1 ? (startDow + 6) % 7 : startDow;

  const cells: Array<{ day: number | null; isoDate: string | null }> = [];
  for (let i = 0; i < offset; i++) {
    cells.push({ day: null, isoDate: null });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const mm = String(monthIndex + 1).padStart(2, '0');
    const dd = String(d).padStart(2, '0');
    cells.push({ day: d, isoDate: `${year}-${mm}-${dd}` });
  }
  return cells;
}

export function CalendarWidget({ widget }: CalendarWidgetProps) {
  const updateWidget = useDreamDeskStore((s) => s.updateWidget);
  const cfg = widget.calendar ?? {
    weekStart: 1,
    highlightToday: true,
    layout: 'expanded',
    events: [],
  };

  const today = new Date();
  const todayIso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(
    today.getDate()
  ).padStart(2, '0')}`;

  const [cursor, setCursor] = useState({ year: today.getFullYear(), month: today.getMonth() });
  const [addingEvent, setAddingEvent] = useState(false);
  const [newTitle, setNewTitle] = useState('');

  const monthLabel = new Date(cursor.year, cursor.month, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const weekdays =
    cfg.weekStart === 1
      ? ['M', 'T', 'W', 'T', 'F', 'S', 'S']
      : ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  const cells = buildMonthGrid(cursor.year, cursor.month, cfg.weekStart);

  const shiftMonth = (delta: number) => {
    setCursor((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  };

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTitle.trim();
    if (!trimmed) return;
    const nextEvents = [
      ...cfg.events,
      {
        id: `evt-${Date.now()}`,
        date: todayIso,
        title: trimmed,
        color: widget.style.accentColor,
      },
    ];
    updateWidget(widget.id, { calendar: { ...cfg, events: nextEvents } });
    setNewTitle('');
    setAddingEvent(false);
  };

  const monthPrefix = `${cursor.year}-${String(cursor.month + 1).padStart(2, '0')}`;
  const visibleEvents = cfg.events.filter((ev) => ev.date.startsWith(monthPrefix)).slice(0, 2);

  return (
    <div className="flex h-full w-full flex-col justify-between p-4">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium tracking-tight" style={{ color: widget.style.textColor }}>
          {monthLabel}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Previous month"
            onClick={() => shiftMonth(-1)}
            className="rounded p-1 text-[#92999C] hover:bg-white/10 hover:text-[#F5F5F5]"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            aria-label="Next month"
            onClick={() => shiftMonth(1)}
            className="rounded p-1 text-[#92999C] hover:bg-white/10 hover:text-[#F5F5F5]"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
          {cfg.layout === 'expanded' && (
            <button
              type="button"
              aria-label="Add calendar event"
              onClick={() => setAddingEvent((v) => !v)}
              className="rounded p-1 text-[#92999C] hover:bg-white/10 hover:text-[#F5F5F5]"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="mt-2 grid grid-cols-7 gap-y-1 text-center text-[11px] font-medium text-[#92999C]">
        {weekdays.map((wd, i) => (
          <div key={i}>{wd}</div>
        ))}
      </div>

      <div className="mt-1 grid grid-cols-7 gap-y-0.5 text-center font-mono text-xs tabular-nums">
        {cells.map((cell, idx) => {
          if (!cell.day || !cell.isoDate) {
            return <div key={idx} className="h-6" />;
          }
          const isToday = cfg.highlightToday && cell.isoDate === todayIso;
          const hasEvent = cfg.events.some((ev) => ev.date === cell.isoDate);
          return (
            <div
              key={cell.isoDate}
              className="relative flex h-6 items-center justify-center rounded transition-colors"
              style={{
                backgroundColor: isToday ? widget.style.accentColor : 'transparent',
                color: isToday ? '#080B0D' : widget.style.textColor,
                fontWeight: isToday ? 600 : 400,
              }}
            >
              <span>{cell.day}</span>
              {hasEvent && !isToday && (
                <span
                  className="absolute bottom-0.5 h-1 w-1 rounded-full"
                  style={{ backgroundColor: widget.style.accentColor }}
                />
              )}
            </div>
          );
        })}
      </div>

      {cfg.layout === 'expanded' && addingEvent && (
        <form onSubmit={handleAddEvent} className="mt-2 flex items-center gap-1.5">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Event for today..."
            className="min-w-0 flex-1 rounded border border-white/15 bg-black/30 px-2 py-1 text-xs text-[#F5F5F5] outline-none focus:border-[#C8B795]"
          />
          <button
            type="submit"
            className="rounded bg-white/15 px-2 py-1 text-xs font-medium text-[#F5F5F5] hover:bg-white/25"
          >
            Add
          </button>
        </form>
      )}

      {cfg.layout === 'expanded' && !addingEvent && visibleEvents.length > 0 && (
        <div className="mt-2 border-t border-white/10 pt-1.5 text-[11px] text-[#92999C]">
          {visibleEvents.map((ev) => (
            <div key={ev.id} className="flex items-center justify-between truncate">
              <span className="truncate text-[#F5F5F5]/90">{ev.title}</span>
              <span className="ml-2 shrink-0 font-mono text-[10px]">{ev.date.slice(5)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
