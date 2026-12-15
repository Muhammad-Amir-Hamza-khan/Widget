import { useEffect, useRef, useState } from 'react';
import { FolderOpen, Music, Pause, Play, SkipBack, SkipForward, Volume2 } from 'lucide-react';
import type { AudioTrack, WidgetInstance } from '../types/dreamdesk';
import { ambientAudioEngine, BUILTIN_TRACKS } from '../services/ambientAudioEngine';
import { useDreamDeskStore } from '../stores/useDreamDeskStore';

interface MusicPlayerWidgetProps {
  widget: WidgetInstance;
}

function formatSeconds(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

export function MusicPlayerWidget({ widget }: MusicPlayerWidgetProps) {
  const updateWidget = useDreamDeskStore((s) => s.updateWidget);
  const cfg = widget.music ?? {
    volume: 0.7,
    showVisualizer: true,
    repeatMode: 'all',
    shuffle: false,
  };

  const [tracks, setTracks] = useState<AudioTrack[]>(BUILTIN_TRACKS);
  const [trackIndex, setTrackIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [bars, setBars] = useState<number[]>(() => Array.from({ length: 18 }, () => 0.14));
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const currentTrack = tracks[trackIndex] ?? tracks[0];

  const handleNext = () => {
    setProgress(0);
    setTrackIndex((idx) => (idx + 1) % tracks.length);
  };

  const handlePrev = () => {
    setProgress(0);
    setTrackIndex((idx) => (idx - 1 + tracks.length) % tracks.length);
  };

  useEffect(() => {
    if (!playing) {
      ambientAudioEngine.pauseMusic();
      setBars(Array.from({ length: 18 }, () => 0.12));
      return;
    }

    ambientAudioEngine.startTrack(currentTrack, cfg.volume, handleNext);

    const timer = window.setInterval(() => {
      const localTiming = ambientAudioEngine.getLocalAudioTiming();
      if (localTiming) {
        setProgress(localTiming.currentTime);
      } else {
        setProgress((prev) => {
          if (prev + 1 >= currentTrack.durationSeconds) {
            handleNext();
            return 0;
          }
          return prev + 1;
        });
      }
    }, 1000);

    const vizTimer = window.setInterval(() => {
      setBars(ambientAudioEngine.getVisualizerBars(18));
    }, 90);

    return () => {
      clearInterval(timer);
      clearInterval(vizTimer);
    };
  }, [playing, currentTrack.id]);

  useEffect(() => {
    ambientAudioEngine.setMusicVolume(cfg.volume);
  }, [cfg.volume]);

  const handleSelectFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    const imported: AudioTrack[] = files.map((file, idx) => ({
      id: `local-${Date.now()}-${idx}`,
      title: file.name.replace(/\.[^.]+$/, ''),
      artist: 'Local Library',
      album: 'Imported Audio',
      durationSeconds: 180,
      sourceType: 'local-file',
      objectUrl: URL.createObjectURL(file),
    }));

    setTracks((prev) => [...imported, ...prev]);
    setTrackIndex(0);
    setProgress(0);
    setPlaying(true);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextSec = Number(e.target.value);
    setProgress(nextSec);
    if (currentTrack.sourceType === 'local-file') {
      ambientAudioEngine.seekLocalAudio(nextSec);
    }
  };

  return (
    <div className="flex h-full w-full flex-col justify-between p-4">
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/mpeg,audio/wav,audio/ogg,audio/flac,audio/mp4,audio/*"
        multiple
        onChange={handleSelectFiles}
        className="hidden"
      />

      <div className="flex items-center gap-3">
        <div
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded border border-white/15 bg-black/40"
          style={{ color: widget.style.accentColor }}
        >
          <Music className="h-5 w-5" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-medium" style={{ color: widget.style.textColor }}>
            {currentTrack.title}
          </div>
          <div className="truncate text-xs text-[#92999C]">
            {currentTrack.artist} · {currentTrack.album}
          </div>
        </div>

        <button
          type="button"
          title="Load local music files"
          onClick={() => fileInputRef.current?.click()}
          className="rounded p-1.5 text-[#92999C] hover:bg-white/10 hover:text-[#F5F5F5]"
        >
          <FolderOpen className="h-4 w-4" />
        </button>
      </div>

      {cfg.showVisualizer && (
        <div className="my-2 flex h-7 items-end gap-1">
          {bars.map((val, i) => (
            <div
              key={i}
              className="flex-1 rounded-t-xs transition-all duration-75"
              style={{
                height: `${Math.round(val * 100)}%`,
                backgroundColor: i % 3 === 0 ? widget.style.accentColor : 'rgba(255,255,255,0.28)',
              }}
            />
          ))}
        </div>
      )}

      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <span className="w-8 font-mono text-[10px] tabular-nums text-[#92999C]">
            {formatSeconds(progress)}
          </span>
          <input
            type="range"
            aria-label="Seek audio position"
            min={0}
            max={currentTrack.durationSeconds}
            value={Math.min(progress, currentTrack.durationSeconds)}
            onChange={handleSeek}
            className="h-1 flex-1 cursor-pointer accent-[#C8B795]"
          />
          <span className="w-8 text-right font-mono text-[10px] tabular-nums text-[#92999C]">
            {formatSeconds(currentTrack.durationSeconds)}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Previous track"
              onClick={handlePrev}
              className="rounded p-1.5 text-[#92999C] hover:bg-white/10 hover:text-[#F5F5F5]"
            >
              <SkipBack className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label={playing ? 'Pause music' : 'Play music'}
              onClick={() => setPlaying((p) => !p)}
              className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-[#F5F5F5] hover:bg-white/25"
            >
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 translate-x-0.5" />}
            </button>
            <button
              type="button"
              aria-label="Next track"
              onClick={handleNext}
              className="rounded p-1.5 text-[#92999C] hover:bg-white/10 hover:text-[#F5F5F5]"
            >
              <SkipForward className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <Volume2 className="h-3.5 w-3.5 text-[#92999C]" />
            <input
              type="range"
              aria-label="Music volume"
              min={0}
              max={1}
              step={0.05}
              value={cfg.volume}
              onChange={(e) =>
                updateWidget(widget.id, {
                  music: { ...cfg, volume: Number(e.target.value) },
                })
              }
              className="h-1 w-16 cursor-pointer accent-[#C8B795]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
