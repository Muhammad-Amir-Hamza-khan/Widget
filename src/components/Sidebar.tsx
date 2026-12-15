import {
  Gauge,
  Image,
  Info,
  LayoutDashboard,
  LayoutGrid,
  Monitor,
  MonitorPlay,
  Palette,
  Settings,
  Store,
} from 'lucide-react';
import type { NavSection } from '../types/dreamdesk';
import { useDreamDeskStore } from '../stores/useDreamDeskStore';
import { THEME_TOKENS } from '../utils/settingsStorage';

const NAV_ITEMS: Array<{ id: NavSection; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'wallpapers', label: 'Wallpapers', icon: Image },
  { id: 'widgets', label: 'Widgets', icon: LayoutGrid },
  { id: 'store', label: 'Widget Store', icon: Store },
  { id: 'themes', label: 'Themes', icon: Palette },
  { id: 'displays', label: 'Display Settings', icon: Monitor },
  { id: 'performance', label: 'Performance', icon: Gauge },
  { id: 'settings', label: 'General Settings', icon: Settings },
  { id: 'about', label: 'About DreamDesk', icon: Info },
];

export function Sidebar() {
  const activeSection = useDreamDeskStore((s) => s.activeSection);
  const setActiveSection = useDreamDeskStore((s) => s.setActiveSection);
  const setDesktopStageMode = useDreamDeskStore((s) => s.setDesktopStageMode);
  const theme = useDreamDeskStore((s) => s.config.theme);
  const tokens = THEME_TOKENS[theme];

  return (
    <aside
      className="flex h-full w-60 shrink-0 flex-col border-r border-white/10"
      style={{ backgroundColor: tokens.surface }}
    >
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
        <div>
          <div className="font-display text-lg font-semibold tracking-tight text-[#F5F5F5]">DreamDesk</div>
          <div className="text-xs text-[#92999C]">Desktop Engine</div>
        </div>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4" aria-label="Primary navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveSection(item.id)}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'bg-white/10 text-[#F5F5F5]'
                  : 'text-[#92999C] hover:bg-white/5 hover:text-[#F5F5F5]'
              }`}
              style={active ? { color: tokens.accent } : undefined}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-3">
        <button
          type="button"
          onClick={() => setDesktopStageMode(true)}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/14 bg-white/5 px-3 py-2.5 text-xs font-medium text-[#F5F5F5] transition-colors hover:bg-white/10"
        >
          <MonitorPlay className="h-4 w-4" style={{ color: tokens.accent }} />
          <span>Desktop Stage Preview</span>
        </button>
      </div>
    </aside>
  );
}
