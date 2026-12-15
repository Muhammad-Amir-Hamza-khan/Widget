import { useEffect, useRef } from 'react';
import type { WallpaperItem, WallpaperSettings } from '../types/dreamdesk';

interface RainyForestCanvasProps {
  wallpaper: WallpaperItem;
  settings: WallpaperSettings;
  fpsLimit: 15 | 30 | 60;
  className?: string;
}

interface RainStreak {
  x: number;
  y: number;
  length: number;
  speed: number;
  alpha: number;
  thickness: number;
}

interface GlassDroplet {
  x: number;
  y: number;
  radius: number;
  vy: number;
  wobblePhase: number;
  trail: Array<{ x: number; y: number }>;
}

interface FogWisp {
  x: number;
  y: number;
  rx: number;
  ry: number;
  speed: number;
  alpha: number;
}

export function RainyForestCanvas({ wallpaper, settings, fpsLimit, className = '' }: RainyForestCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bgImageRef = useRef<HTMLImageElement | null>(null);
  const bgLoadedRef = useRef(false);

  useEffect(() => {
    if (!wallpaper.thumbnailUrl && !wallpaper.sourceUrl) {
      bgImageRef.current = null;
      bgLoadedRef.current = false;
      return;
    }
    if (wallpaper.engineType === 'video') {
      bgImageRef.current = null;
      bgLoadedRef.current = false;
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      bgImageRef.current = img;
      bgLoadedRef.current = true;
    };
    img.onerror = () => {
      bgImageRef.current = null;
      bgLoadedRef.current = false;
    };
    img.src = wallpaper.sourceUrl || wallpaper.thumbnailUrl;
  }, [wallpaper.id, wallpaper.sourceUrl, wallpaper.thumbnailUrl, wallpaper.engineType]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let animFrame = 0;
    let lastDraw = 0;
    let lightningFlash = 0;
    let nextLightningAt = performance.now() + 7000 + Math.random() * 9000;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(320, Math.floor(rect.width * dpr));
      canvas.height = Math.max(180, Math.floor(rect.height * dpr));
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    const streakCount = Math.round(45 + settings.rainIntensity * 140);
    const streaks: RainStreak[] = Array.from({ length: streakCount }, () => ({
      x: Math.random(),
      y: Math.random(),
      length: 14 + Math.random() * 26,
      speed: 0.45 + Math.random() * 0.55,
      alpha: 0.12 + Math.random() * 0.28,
      thickness: 0.7 + Math.random() * 1.1,
    }));

    const dropletCount = Math.round(14 + settings.rainIntensity * 34);
    const droplets: GlassDroplet[] = Array.from({ length: dropletCount }, () => ({
      x: Math.random(),
      y: Math.random(),
      radius: 1.6 + Math.random() * 3.4,
      vy: 0.0005 + Math.random() * 0.0022,
      wobblePhase: Math.random() * Math.PI * 2,
      trail: [],
    }));

    const fogWisps: FogWisp[] = Array.from({ length: 7 }, (_, i) => ({
      x: Math.random(),
      y: 0.25 + (i / 7) * 0.55,
      rx: 0.28 + Math.random() * 0.25,
      ry: 0.1 + Math.random() * 0.08,
      speed: 0.00008 + Math.random() * 0.00012,
      alpha: 0.05 + Math.random() * 0.08,
    }));

    const drawFrame = (now: number) => {
      animFrame = requestAnimationFrame(drawFrame);

      const minInterval = 1000 / fpsLimit;
      if (now - lastDraw < minInterval) return;
      const dt = Math.min(0.08, (now - lastDraw) / 1000 || 0.016);
      lastDraw = now;

      const w = canvas.width;
      const h = canvas.height;
      const isPlaying = settings.status === 'playing' && !prefersReducedMotion;
      const speed = isPlaying ? settings.animationSpeed : 0;

      ctx.clearRect(0, 0, w, h);

      if (settings.status === 'stopped') {
        ctx.fillStyle = '#080B0D';
        ctx.fillRect(0, 0, w, h);
        return;
      }

      // 1. Backdrop layer with subtle swaying forest breathing transform
      ctx.save();
      if (bgLoadedRef.current && bgImageRef.current) {
        const img = bgImageRef.current;
        const scale = Math.max(w / img.width, h / img.height) * 1.03;
        const swayX = isPlaying ? Math.sin(now * 0.00045 * speed) * 6 : 0;
        const swayY = isPlaying ? Math.cos(now * 0.0003 * speed) * 3 : 0;
        const drawW = img.width * scale;
        const drawH = img.height * scale;
        const dx = (w - drawW) / 2 + swayX;
        const dy = (h - drawH) / 2 + swayY;

        if (settings.blur > 0) {
          ctx.filter = `blur(${settings.blur}px) brightness(${settings.brightness})`;
        } else {
          ctx.filter = `brightness(${settings.brightness})`;
        }
        ctx.drawImage(img, dx, dy, drawW, drawH);
      } else {
        // Fallback atmospheric procedural forest gradient
        const grad = ctx.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, '#131b1f');
        grad.addColorStop(0.55, '#0c1315');
        grad.addColorStop(1, '#06090b');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }
      ctx.restore();

      // Dark vignette scrim for crisp widget legibility
      const vignette = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.15, w * 0.5, h * 0.5, w * 0.8);
      vignette.addColorStop(0, 'rgba(8, 11, 13, 0.08)');
      vignette.addColorStop(1, 'rgba(5, 7, 9, 0.58)');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, w, h);

      // 2. Drifting atmospheric fog wisps
      if (settings.fogDensity > 0.02) {
        for (const wisp of fogWisps) {
          if (isPlaying) {
            wisp.x += wisp.speed * (0.6 + speed);
            if (wisp.x > 1.35) wisp.x = -0.35;
          }
          const gx = wisp.x * w;
          const gy = wisp.y * h;
          const rad = wisp.rx * w;
          const fogGrad = ctx.createRadialGradient(gx, gy, 0, gx, gy, rad);
          const alpha = wisp.alpha * settings.fogDensity;
          fogGrad.addColorStop(0, `rgba(195, 210, 215, ${alpha})`);
          fogGrad.addColorStop(1, 'rgba(195, 210, 215, 0)');
          ctx.fillStyle = fogGrad;
          ctx.fillRect(gx - rad, gy - rad * 0.5, rad * 2, rad);
        }
      }

      // 3. Optional subtle lightning flash
      if (isPlaying && settings.lightningEnabled && wallpaper.supportsRainOverlay) {
        if (now >= nextLightningAt) {
          lightningFlash = 0.28 + Math.random() * 0.22;
          nextLightningAt = now + 9000 + Math.random() * 14000;
        }
        if (lightningFlash > 0.01) {
          ctx.fillStyle = `rgba(215, 228, 240, ${lightningFlash})`;
          ctx.fillRect(0, 0, w, h);
          lightningFlash *= 0.86;
        }
      }

      // 4. Rain streaks + Glass window droplets (when supported)
      if (wallpaper.supportsRainOverlay && settings.rainIntensity > 0.02) {
        ctx.lineCap = 'round';
        for (const drop of streaks) {
          if (isPlaying) {
            drop.y += drop.speed * speed * dt * 1.9;
            drop.x += drop.speed * speed * dt * 0.14;
            if (drop.y > 1.05) {
              drop.y = -0.05;
              drop.x = Math.random();
            }
            if (drop.x > 1.05) drop.x -= 1.05;
          }
          const x1 = drop.x * w;
          const y1 = drop.y * h;
          const x2 = x1 + 3.2;
          const y2 = y1 + drop.length;
          ctx.strokeStyle = `rgba(215, 228, 235, ${drop.alpha * settings.rainIntensity})`;
          ctx.lineWidth = drop.thickness;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }

        // Glass window droplets with subtle refraction highlights
        for (const g of droplets) {
          if (isPlaying) {
            if (Math.random() < 0.03 * speed) {
              g.trail.push({ x: g.x, y: g.y });
              if (g.trail.length > 8) g.trail.shift();
            }
            g.y += g.vy * (0.6 + settings.rainIntensity) * speed;
            g.x += Math.sin(now * 0.002 + g.wobblePhase) * 0.00018 * speed;
            if (g.y > 1.04) {
              g.y = -0.02;
              g.x = Math.random();
              g.trail = [];
            }
          }

          // Micro condensation trail
          for (let t = 0; t < g.trail.length; t++) {
            const pt = g.trail[t];
            ctx.fillStyle = `rgba(220, 232, 238, ${0.08 + (t / g.trail.length) * 0.12})`;
            ctx.beginPath();
            ctx.arc(pt.x * w, pt.y * h, g.radius * 0.42, 0, Math.PI * 2);
            ctx.fill();
          }

          const cx = g.x * w;
          const cy = g.y * h;
          const dropGrad = ctx.createRadialGradient(
            cx - g.radius * 0.3,
            cy - g.radius * 0.3,
            0.2,
            cx,
            cy,
            g.radius
          );
          dropGrad.addColorStop(0, 'rgba(255, 255, 255, 0.42)');
          dropGrad.addColorStop(0.55, 'rgba(180, 200, 210, 0.18)');
          dropGrad.addColorStop(1, 'rgba(12, 16, 20, 0.38)');
          ctx.fillStyle = dropGrad;
          ctx.beginPath();
          ctx.arc(cx, cy, g.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    animFrame = requestAnimationFrame(drawFrame);

    return () => {
      cancelAnimationFrame(animFrame);
      observer.disconnect();
    };
  }, [wallpaper, settings, fpsLimit]);

  if (wallpaper.engineType === 'video' && wallpaper.sourceUrl) {
    return (
      <div className={`relative overflow-hidden bg-[#080B0D] ${className}`}>
        <video
          src={wallpaper.sourceUrl}
          autoPlay={settings.status === 'playing'}
          loop
          muted={!settings.soundEnabled}
          playsInline
          className="h-full w-full object-cover"
          style={{
            filter: `brightness(${settings.brightness}) blur(${settings.blur}px)`,
          }}
        />
      </div>
    );
  }

  return <canvas ref={canvasRef} className={`block h-full w-full ${className}`} />;
}
