import type { AudioTrack } from '../types/dreamdesk';

export const BUILTIN_TRACKS: AudioTrack[] = [
  {
    id: 'track-rain-piano',
    title: 'Glasshouse Rain',
    artist: 'DreamDesk Ambient',
    album: 'Nocturne Sessions',
    durationSeconds: 184,
    sourceType: 'synthesized',
    synthMood: 'rain-piano',
  },
  {
    id: 'track-forest-drone',
    title: 'Misty Spruce Canopy',
    artist: 'DreamDesk Ambient',
    album: 'Pacific Northwest',
    durationSeconds: 216,
    sourceType: 'synthesized',
    synthMood: 'forest-drone',
  },
  {
    id: 'track-midnight-chimes',
    title: 'Obsidian Horizon',
    artist: 'DreamDesk Ambient',
    album: 'Black Glass Studies',
    durationSeconds: 195,
    sourceType: 'synthesized',
    synthMood: 'midnight-chimes',
  },
];

class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private rainGain: GainNode | null = null;
  private rainSource: AudioBufferSourceNode | null = null;
  private musicGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private audioEl: HTMLAudioElement | null = null;
  private mediaSource: MediaElementAudioSourceNode | null = null;
  private synthOscillators: OscillatorNode[] = [];
  private synthInterval: number | null = null;
  private freqBins = new Uint8Array(24);
  private currentRainEnabled = false;
  private currentMusicPlaying = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 64;
      this.analyser.smoothingTimeConstant = 0.82;
      this.freqBins = new Uint8Array(this.analyser.frequencyBinCount);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public setRainAmbience(enabled: boolean, volume: number, intensity: number): void {
    this.currentRainEnabled = enabled;
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (!enabled) {
      if (this.rainGain) {
        this.rainGain.gain.setTargetAtTime(0, ctx.currentTime, 0.15);
      }
      return;
    }

    if (!this.rainSource) {
      // Synthesize filtered pink-ish rain noise buffer
      const bufferSize = ctx.sampleRate * 3;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99765 * b0 + white * 0.099046;
        b1 = 0.963 * b1 + white * 0.2965164;
        b2 = 0.57 * b2 + white * 1.0526913;
        data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.08;
      }

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 950;
      filter.Q.value = 0.55;

      const gain = ctx.createGain();
      gain.gain.value = 0;

      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      source.start();

      this.rainSource = source;
      this.rainGain = gain;
    }

    if (this.rainGain && this.currentRainEnabled) {
      const target = Math.max(0, Math.min(0.45, volume * (0.3 + intensity * 0.7) * 0.45));
      this.rainGain.gain.setTargetAtTime(target, ctx.currentTime, 0.2);
    }
  }

  public startTrack(track: AudioTrack, volume: number, onEnded?: () => void): void {
    this.stopMusicNodes();
    this.currentMusicPlaying = true;
    const ctx = this.ensureContext();
    if (!ctx || !this.analyser) return;

    this.musicGain = ctx.createGain();
    this.musicGain.gain.value = Math.max(0, Math.min(1, volume));
    this.musicGain.connect(this.analyser);
    this.analyser.connect(ctx.destination);

    if (track.sourceType === 'local-file' && track.objectUrl) {
      if (!this.audioEl) {
        this.audioEl = new Audio();
        this.audioEl.crossOrigin = 'anonymous';
        this.mediaSource = ctx.createMediaElementSource(this.audioEl);
      }
      this.audioEl.src = track.objectUrl;
      this.audioEl.onended = () => onEnded?.();
      this.mediaSource?.disconnect();
      this.mediaSource?.connect(this.musicGain);
      void this.audioEl.play().catch(() => {});
      return;
    }

    // Synthesize serene atmospheric chord progression for built-in tracks
    const chordMap: Record<NonNullable<AudioTrack['synthMood']>, number[][]> = {
      'rain-piano': [
        [220, 261.63, 329.63, 392.0],
        [174.61, 220, 261.63, 349.23],
        [196.0, 246.94, 293.66, 392.0],
        [164.81, 196.0, 246.94, 329.63],
      ],
      'forest-drone': [
        [146.83, 220.0, 293.66, 349.23],
        [130.81, 196.0, 261.63, 329.63],
      ],
      'midnight-chimes': [
        [261.63, 311.13, 392.0, 466.16],
        [233.08, 293.66, 349.23, 440.0],
      ],
    };

    const chords = chordMap[track.synthMood ?? 'rain-piano'];
    let step = 0;

    const playChord = (freqs: number[]) => {
      if (!ctx || !this.musicGain) return;
      for (const osc of this.synthOscillators) {
        try {
          osc.stop();
          osc.disconnect();
        } catch {
          // ignore
        }
      }
      this.synthOscillators = [];

      freqs.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const voiceGain = ctx.createGain();
        osc.type = i % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.value = freq;
        voiceGain.gain.setValueAtTime(0.001, ctx.currentTime);
        voiceGain.gain.exponentialRampToValueAtTime(0.055 / freqs.length, ctx.currentTime + 0.8);
        voiceGain.gain.exponentialRampToValueAtTime(0.015 / freqs.length, ctx.currentTime + 3.6);
        osc.connect(voiceGain);
        voiceGain.connect(this.musicGain!);
        osc.start();
        this.synthOscillators.push(osc);
      });
    };

    playChord(chords[0]);
    this.synthInterval = window.setInterval(() => {
      if (!this.currentMusicPlaying) return;
      step = (step + 1) % chords.length;
      playChord(chords[step]);
    }, 3800);
  }

  public pauseMusic(): void {
    this.currentMusicPlaying = false;
    if (this.audioEl && !this.audioEl.paused) {
      this.audioEl.pause();
    }
    this.stopMusicNodes();
  }

  public setMusicVolume(volume: number): void {
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(Math.max(0, Math.min(1, volume)), this.ctx.currentTime, 0.08);
    }
  }

  public seekLocalAudio(seconds: number): void {
    if (this.audioEl && Number.isFinite(this.audioEl.duration)) {
      this.audioEl.currentTime = Math.max(0, Math.min(this.audioEl.duration, seconds));
    }
  }

  public getLocalAudioTiming(): { currentTime: number; duration: number } | null {
    if (this.audioEl && this.audioEl.src && Number.isFinite(this.audioEl.duration)) {
      return { currentTime: this.audioEl.currentTime, duration: this.audioEl.duration };
    }
    return null;
  }

  public getVisualizerBars(count = 20): number[] {
    if (this.analyser && this.currentMusicPlaying) {
      this.analyser.getByteFrequencyData(this.freqBins);
      const bars: number[] = [];
      for (let i = 0; i < count; i++) {
        const val = this.freqBins[i % this.freqBins.length] ?? 0;
        bars.push(Math.max(0.08, Math.min(1, val / 220)));
      }
      return bars;
    }
    return Array.from({ length: count }, () => 0.1);
  }

  private stopMusicNodes(): void {
    if (this.synthInterval !== null) {
      clearInterval(this.synthInterval);
      this.synthInterval = null;
    }
    for (const osc of this.synthOscillators) {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // ignore
      }
    }
    this.synthOscillators = [];
    if (this.audioEl && !this.audioEl.paused) {
      this.audioEl.pause();
    }
  }
}

export const ambientAudioEngine = new AmbientAudioEngine();
