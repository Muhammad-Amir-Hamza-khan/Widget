import type { WidgetInstance } from '../types/dreamdesk';
import { useDreamDeskStore } from '../stores/useDreamDeskStore';

interface NotesWidgetProps {
  widget: WidgetInstance;
}

export function NotesWidget({ widget }: NotesWidgetProps) {
  const updateWidget = useDreamDeskStore((s) => s.updateWidget);
  const cfg = widget.notes ?? {
    heading: 'NOTE',
    content: 'Write desktop notes or reminders here.',
  };

  return (
    <div className="flex h-full w-full flex-col p-4">
      <div
        className="border-b border-white/15 pb-1.5 text-xs font-semibold tracking-widest"
        style={{ color: widget.style.accentColor }}
      >
        {cfg.heading}
      </div>
      <textarea
        value={cfg.content}
        onChange={(e) =>
          updateWidget(widget.id, {
            notes: { ...cfg, content: e.target.value },
          })
        }
        placeholder="Type desktop note..."
        className="mt-2 flex-1 resize-none bg-transparent text-xs leading-relaxed outline-none"
        style={{ color: widget.style.textColor }}
      />
    </div>
  );
}
