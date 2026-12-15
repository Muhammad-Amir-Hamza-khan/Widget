import { useEffect, useRef, useState } from 'react';
import { File, Folder, FolderOpen, HardDrive, X } from 'lucide-react';
import { useDreamDeskStore } from '../stores/useDreamDeskStore';

interface DirectoryEntry {
  name: string;
  isDirectory: boolean;
  sizeBytes?: number;
}

interface DirectoryPickerWindow extends Window {
  showDirectoryPicker?: () => Promise<{
    name: string;
    values: () => AsyncIterable<{ name: string; kind: 'file' | 'directory' }>;
  }>;
}

export function FolderExplorerModal() {
  const target = useDreamDeskStore((s) => s.folderExplorerTarget);
  const setTarget = useDreamDeskStore((s) => s.setFolderExplorerTarget);

  const [loading, setLoading] = useState(false);
  const [resolvedPath, setResolvedPath] = useState('');
  const [exists, setExists] = useState(true);
  const [entries, setEntries] = useState<DirectoryEntry[]>([]);
  const [localFolderName, setLocalFolderName] = useState<string | null>(null);
  const dirInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!target) return;
    setLocalFolderName(null);
    setLoading(true);
    fetch(`/api/fs/list?target=${encodeURIComponent(target.key)}`)
      .then((res) => res.json())
      .then((data: { path?: string; exists?: boolean; items?: DirectoryEntry[] }) => {
        setResolvedPath(data.path ?? target.path);
        setExists(data.exists !== false);
        setEntries(data.items ?? []);
      })
      .catch(() => {
        setResolvedPath(target.path);
        setExists(false);
        setEntries([]);
      })
      .finally(() => setLoading(false));
  }, [target]);

  if (!target) return null;

  const handleBrowseLocalPcFolder = async () => {
    const pickerWin = window as DirectoryPickerWindow;
    if (pickerWin.showDirectoryPicker) {
      try {
        const handle = await pickerWin.showDirectoryPicker();
        const collected: DirectoryEntry[] = [];
        for await (const entry of handle.values()) {
          collected.push({
            name: entry.name,
            isDirectory: entry.kind === 'directory',
          });
          if (collected.length >= 100) break;
        }
        collected.sort(
          (a, b) => Number(b.isDirectory) - Number(a.isDirectory) || a.name.localeCompare(b.name)
        );
        setLocalFolderName(handle.name);
        setResolvedPath(`Local PC Folder · ${handle.name}`);
        setExists(true);
        setEntries(collected);
        return;
      } catch {
        // User cancelled directory picker
        return;
      }
    }
    dirInputRef.current?.click();
  };

  const handleFallbackDirInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    const firstRel = (files[0] as File & { webkitRelativePath?: string }).webkitRelativePath || '';
    const rootName = firstRel.split('/')[0] || 'Selected Folder';
    const mapped: DirectoryEntry[] = files.slice(0, 80).map((f) => ({
      name: (f as File & { webkitRelativePath?: string }).webkitRelativePath || f.name,
      isDirectory: false,
      sizeBytes: f.size,
    }));
    setLocalFolderName(rootName);
    setResolvedPath(`Local PC Folder · ${rootName}`);
    setExists(true);
    setEntries(mapped);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <input
        ref={dirInputRef}
        type="file"
        webkitdirectory=""
        multiple
        onChange={handleFallbackDirInput}
        className="hidden"
      />

      <div className="w-full max-w-xl overflow-hidden rounded-xl border border-white/15 bg-[#111619] shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex min-w-0 items-center gap-3">
            {target.key.includes(':') || target.key === '/' ? (
              <HardDrive className="h-5 w-5 shrink-0 text-[#C8B795]" />
            ) : (
              <FolderOpen className="h-5 w-5 shrink-0 text-[#C8B795]" />
            )}
            <div className="min-w-0">
              <h2 className="truncate font-display text-base font-semibold text-[#F5F5F5]">
                {localFolderName ? `${target.label} · ${localFolderName}` : target.label}
              </h2>
              <p className="truncate font-mono text-[11px] text-[#92999C]">
                {resolvedPath || target.path}
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Close folder viewer"
            onClick={() => setTarget(null)}
            className="rounded-md p-1.5 text-[#92999C] hover:bg-white/10 hover:text-[#F5F5F5]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-72 overflow-y-auto p-4">
          {loading ? (
            <div className="py-8 text-center text-xs text-[#92999C]">Reading directory...</div>
          ) : !exists || entries.length === 0 ? (
            <div className="rounded-lg border border-white/10 bg-[#080B0D] p-5 text-center">
              <div className="text-sm font-medium text-[#F5F5F5]">
                {exists ? 'Folder is empty' : 'Folder not present in cloud sandbox'}
              </div>
              <p className="mt-1 text-xs text-[#92999C]">
                In the Windows Electron app, clicking {target.label} opens Windows File Explorer directly. In the browser, click below to open a folder from your PC.
              </p>
            </div>
          ) : (
            <div className="grid gap-1.5 sm:grid-cols-2">
              {entries.map((entry, idx) => (
                <div
                  key={`${entry.name}-${idx}`}
                  className="flex items-center gap-2 rounded-lg border border-white/8 bg-[#080B0D] px-3 py-2 text-xs text-[#F5F5F5]"
                >
                  {entry.isDirectory ? (
                    <Folder className="h-3.5 w-3.5 shrink-0 text-[#C8B795]" />
                  ) : (
                    <File className="h-3.5 w-3.5 shrink-0 text-[#92999C]" />
                  )}
                  <span className="truncate">{entry.name}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#080B0D]/60 px-5 py-3">
          <button
            type="button"
            onClick={() => void handleBrowseLocalPcFolder()}
            className="flex items-center gap-1.5 rounded-lg bg-[#C8B795] px-3.5 py-2 text-xs font-semibold text-[#080B0D] hover:opacity-90"
          >
            <FolderOpen className="h-3.5 w-3.5" />
            <span>Open Folder from My PC</span>
          </button>
          <button
            type="button"
            onClick={() => setTarget(null)}
            className="rounded-lg border border-white/14 px-3.5 py-2 text-xs font-medium text-[#F5F5F5] hover:bg-white/10"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
