import {
  Download,
  FileText,
  Folder,
  HardDrive,
  Home,
  Image as ImageIcon,
  Monitor,
  Music,
} from 'lucide-react';
import type { WidgetInstance } from '../types/dreamdesk';
import { useDreamDeskStore } from '../stores/useDreamDeskStore';

interface DrivesWidgetProps {
  widget: WidgetInstance;
}

function formatFriendlySubtitle(platform?: string, isContainerized?: boolean): string {
  if (!platform || isContainerized) return 'THIS PC · FOLDERS & DRIVES';
  const lower = platform.toLowerCase();
  if (lower.startsWith('win32')) return 'WINDOWS 10 / 11 · 64-BIT';
  if (lower.startsWith('darwin')) return 'MACOS WORKSTATION';
  if (lower.includes('gvisor')) return 'THIS PC · FOLDERS & DRIVES';
  return 'WORKSTATION · STORAGE';
}

export function DrivesWidget({ widget }: DrivesWidgetProps) {
  const telemetry = useDreamDeskStore((s) => s.telemetry);
  const setFolderExplorerTarget = useDreamDeskStore((s) => s.setFolderExplorerTarget);
  const cfg = widget.drives ?? { showUserFolders: true, showDrives: true };

  const folders = [
    { key: 'home', label: 'Home', path: telemetry?.userFolders.home ?? '~', icon: Home },
    { key: 'desktop', label: 'Desktop', path: telemetry?.userFolders.desktop ?? '~/Desktop', icon: Monitor },
    { key: 'documents', label: 'Documents', path: telemetry?.userFolders.documents ?? '~/Documents', icon: FileText },
    { key: 'downloads', label: 'Downloads', path: telemetry?.userFolders.downloads ?? '~/Downloads', icon: Download },
    { key: 'music', label: 'Music', path: telemetry?.userFolders.music ?? '~/Music', icon: Music },
    { key: 'pictures', label: 'Pictures', path: telemetry?.userFolders.pictures ?? '~/Pictures', icon: ImageIcon },
  ];

  const handleOpenTarget = async (keyOrMount: string, label: string, resolvedPath: string) => {
    if (typeof window !== 'undefined' && window.dreamdesk?.openSystemPath) {
      const res = await window.dreamdesk.openSystemPath(keyOrMount);
      if (res.ok) return;
    }
    setFolderExplorerTarget({
      key: keyOrMount,
      label,
      path: resolvedPath,
    });
  };

  const drives = telemetry?.drives ?? [];
  const showComputerName =
    telemetry &&
    !telemetry.isContainerized &&
    telemetry.hostname &&
    telemetry.hostname.toLowerCase() !== 'localhost';

  return (
    <div className="flex h-full w-full flex-col justify-between p-3.5 text-xs">
      <div>
        <div className="text-xs font-semibold tracking-wider text-[#F5F5F5]">
          {showComputerName ? telemetry.hostname.toUpperCase() : 'MY COMPUTER'}
        </div>
        <div className="mt-0.5 text-[10px] font-medium" style={{ color: widget.style.accentColor }}>
          {formatFriendlySubtitle(telemetry?.platform, telemetry?.isContainerized)}
        </div>

        {cfg.showUserFolders && (
          <div className="mt-2.5 space-y-0.5 border-t border-white/10 pt-2">
            {folders.map((f) => {
              const Icon = f.icon;
              return (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => void handleOpenTarget(f.key, f.label, f.path)}
                  title={`Open ${f.label}`}
                  className="flex w-full items-center gap-2.5 rounded px-1.5 py-1 text-left text-[#F5F5F5]/90 transition-colors hover:bg-white/10"
                >
                  <Icon className="h-3.5 w-3.5 shrink-0 text-[#92999C]" />
                  <span className="truncate">{f.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {cfg.showDrives && (
          <div className="mt-2.5 space-y-1.5 border-t border-white/10 pt-2">
            {drives.length === 0 ? (
              <div className="flex items-center gap-2 text-[11px] text-[#92999C]">
                <Folder className="h-3.5 w-3.5" />
                <span>Scanning storage volumes...</span>
              </div>
            ) : (
              drives.slice(0, 3).map((drive) => (
                <button
                  key={drive.id}
                  type="button"
                  onClick={() => void handleOpenTarget(drive.mount, drive.label, drive.mount)}
                  className="block w-full rounded px-1.5 py-1 text-left transition-colors hover:bg-white/10"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 truncate text-[#F5F5F5]">
                      <HardDrive className="h-3.5 w-3.5 shrink-0" style={{ color: widget.style.accentColor }} />
                      <span className="truncate">{drive.label}</span>
                    </span>
                    <span className="shrink-0 font-mono text-[10px] tabular-nums text-[#92999C]">
                      {drive.freeGb} GB free
                    </span>
                  </div>
                  <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full"
                      style={{
                        width: `${Math.min(100, drive.usedPercent)}%`,
                        backgroundColor: drive.usedPercent > 88 ? '#F87171' : widget.style.accentColor,
                      }}
                    />
                  </div>
                </button>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
