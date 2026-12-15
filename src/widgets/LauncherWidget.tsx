import { ExternalLink, FolderOpen } from 'lucide-react';
import type { WidgetInstance } from '../types/dreamdesk';
import { useDreamDeskStore } from '../stores/useDreamDeskStore';

interface LauncherWidgetProps {
  widget: WidgetInstance;
}

export function LauncherWidget({ widget }: LauncherWidgetProps) {
  const setActiveSection = useDreamDeskStore((s) => s.setActiveSection);
  const setDesktopStageMode = useDreamDeskStore((s) => s.setDesktopStageMode);
  const setFolderExplorerTarget = useDreamDeskStore((s) => s.setFolderExplorerTarget);
  const telemetry = useDreamDeskStore((s) => s.telemetry);
  const cfg = widget.launcher ?? { items: [] };

  const handleTrigger = async (target: string, label: string) => {
    if (target.startsWith('http://') || target.startsWith('https://')) {
      setDesktopStageMode(false);
      setActiveSection('widgets');
      return;
    }
    if (typeof window !== 'undefined' && window.dreamdesk?.openSystemPath) {
      const res = await window.dreamdesk.openSystemPath(target);
      if (res.ok) return;
    }
    const folderLookup: Record<string, string | undefined> = {
      home: telemetry?.userFolders.home,
      desktop: telemetry?.userFolders.desktop,
      documents: telemetry?.userFolders.documents,
      downloads: telemetry?.userFolders.downloads,
      music: telemetry?.userFolders.music,
      pictures: telemetry?.userFolders.pictures,
    };
    setFolderExplorerTarget({
      key: target,
      label,
      path: folderLookup[target] ?? target,
    });
  };

  return (
    <div className="flex h-full w-full items-center justify-between gap-2 px-4">
      <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto">
        {cfg.items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => void handleTrigger(item.target, item.label)}
            className="flex shrink-0 items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium text-[#F5F5F5]/90 transition-colors hover:bg-white/10"
          >
            {item.target.startsWith('http') ? (
              <ExternalLink className="h-3 w-3 text-[#92999C]" />
            ) : (
              <FolderOpen className="h-3 w-3" style={{ color: widget.style.accentColor }} />
            )}
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={() => {
          setDesktopStageMode(false);
          setActiveSection('settings');
        }}
        className="shrink-0 border-l border-white/15 pl-3 text-xs font-medium hover:underline"
        style={{ color: widget.style.accentColor }}
      >
        Settings
      </button>
    </div>
  );
}
