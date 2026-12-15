import { useRef } from 'react';
import { Lock } from 'lucide-react';
import type { WidgetInstance } from '../types/dreamdesk';
import { useDreamDeskStore } from '../stores/useDreamDeskStore';
import { WidgetRenderer } from './WidgetRenderer';

interface WidgetFrameProps {
  widget: WidgetInstance;
  interactive?: boolean;
  selected?: boolean;
  onSelect?: () => void;
  scale?: number;
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return `rgba(15, 19, 22, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function WidgetFrame({
  widget,
  interactive = true,
  selected = false,
  onSelect,
  scale = 1,
}: WidgetFrameProps) {
  const updateWidget = useDreamDeskStore((s) => s.updateWidget);
  const dragOrigin = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);
  const resizeOrigin = useRef<{ startX: number; startY: number; origW: number; origH: number } | null>(null);

  if (!widget.enabled || !widget.visible) return null;

  const onPointerDownDrag = (e: React.PointerEvent) => {
    if (!interactive) return;
    const target = e.target as HTMLElement;
    if (target.closest('button, input, select, textarea')) return;

    onSelect?.();
    if (widget.locked || widget.clickThrough) return;

    e.preventDefault();
    dragOrigin.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: widget.x,
      origY: widget.y,
    };

    const onMove = (ev: PointerEvent) => {
      if (!dragOrigin.current) return;
      const dx = (ev.clientX - dragOrigin.current.startX) / scale;
      const dy = (ev.clientY - dragOrigin.current.startY) / scale;
      updateWidget(widget.id, {
        x: Math.max(0, Math.round(dragOrigin.current.origX + dx)),
        y: Math.max(0, Math.round(dragOrigin.current.origY + dy)),
      });
    };

    const onUp = () => {
      dragOrigin.current = null;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const onPointerDownResize = (e: React.PointerEvent) => {
    if (!interactive || widget.locked) return;
    e.stopPropagation();
    e.preventDefault();
    onSelect?.();

    resizeOrigin.current = {
      startX: e.clientX,
      startY: e.clientY,
      origW: widget.width,
      origH: widget.height,
    };

    const onMove = (ev: PointerEvent) => {
      if (!resizeOrigin.current) return;
      const dx = (ev.clientX - resizeOrigin.current.startX) / scale;
      const dy = (ev.clientY - resizeOrigin.current.startY) / scale;
      updateWidget(widget.id, {
        width: Math.max(190, Math.round(resizeOrigin.current.origW + dx)),
        height: Math.max(105, Math.round(resizeOrigin.current.origH + dy)),
      });
    };

    const onUp = () => {
      resizeOrigin.current = null;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const fontMap: Record<WidgetInstance['style']['fontFamily'], string> = {
    Outfit: "'Outfit', sans-serif",
    'DM Sans': "'DM Sans', sans-serif",
    'JetBrains Mono': "'JetBrains Mono', monospace",
  };

  return (
    <div
      onPointerDown={onPointerDownDrag}
      style={{
        left: `${widget.x * scale}px`,
        top: `${widget.y * scale}px`,
        width: `${widget.width}px`,
        height: `${widget.height}px`,
        transform: scale !== 1 ? `scale(${scale})` : undefined,
        transformOrigin: 'top left',
        zIndex: widget.alwaysOnTop ? widget.zIndex + 50 : widget.zIndex,
        backgroundColor: hexToRgba(widget.style.backgroundColor, widget.style.opacity),
        backdropFilter: `blur(${widget.style.blur}px)`,
        WebkitBackdropFilter: `blur(${widget.style.blur}px)`,
        borderRadius: `${widget.style.borderRadius}px`,
        boxShadow: `0 18px 42px rgba(0, 0, 0, ${widget.style.shadowIntensity})`,
        fontFamily: fontMap[widget.style.fontFamily],
        pointerEvents: widget.clickThrough && !selected ? 'none' : 'auto',
      }}
      className={`absolute select-none overflow-hidden border transition-shadow ${
        selected
          ? 'border-[#C8B795]/70 ring-1 ring-[#C8B795]/40'
          : 'border-white/14 hover:border-white/25'
      } ${interactive && !widget.locked && !widget.clickThrough ? 'cursor-grab active:cursor-grabbing' : ''}`}
    >
      <WidgetRenderer widget={widget} />

      {selected && widget.locked && (
        <div className="pointer-events-none absolute top-1.5 right-1.5 text-[#C8B795]">
          <Lock className="h-3 w-3" />
        </div>
      )}

      {interactive && !widget.locked && (
        <div
          role="presentation"
          onPointerDown={onPointerDownResize}
          title="Drag to resize widget"
          className="absolute right-0 bottom-0 h-4 w-4 cursor-nwse-resize"
        >
          <span className="absolute right-1 bottom-1 h-1.5 w-1.5 border-r border-b border-white/40" />
        </div>
      )}
    </div>
  );
}
