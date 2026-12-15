import express from 'express';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import si from 'systeminformation';
import type { DriveInfo, SystemTelemetry, WeatherData } from './src/types/dreamdesk';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '2mb' }));

let prevCpuIdle = 0;
let prevCpuTotal = 0;

function sampleCpuPercent(): number {
  const cpus = os.cpus();
  let idle = 0;
  let total = 0;
  for (const cpu of cpus) {
    idle += cpu.times.idle;
    total += cpu.times.user + cpu.times.nice + cpu.times.sys + cpu.times.irq + cpu.times.idle;
  }
  const idleDelta = idle - prevCpuIdle;
  const totalDelta = total - prevCpuTotal;
  prevCpuIdle = idle;
  prevCpuTotal = total;

  if (totalDelta <= 0) return 0;
  const usage = ((totalDelta - idleDelta) / totalDelta) * 100;
  return Math.max(0, Math.min(100, Number(usage.toFixed(1))));
}

sampleCpuPercent();

function detectContainerEnvironment(): boolean {
  if (os.platform() !== 'linux') return false;
  if (fs.existsSync('/.dockerenv')) return true;
  if (os.release().toLowerCase().includes('gvisor')) return true;
  return false;
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'dreamdesk-server', timestamp: Date.now() });
});

app.get('/api/fs/list', async (req, res) => {
  const key = String(req.query.target ?? 'home').trim();
  const homeDir = os.homedir();
  const folderMap: Record<string, string> = {
    home: homeDir,
    desktop: path.join(homeDir, 'Desktop'),
    documents: path.join(homeDir, 'Documents'),
    downloads: path.join(homeDir, 'Downloads'),
    music: path.join(homeDir, 'Music'),
    pictures: path.join(homeDir, 'Pictures'),
  };

  let targetPath: string | null = null;
  if (key in folderMap) {
    targetPath = folderMap[key];
  } else if (key === '/' || /^[A-Za-z]:\\?$/.test(key)) {
    targetPath = /^[A-Za-z]:$/.test(key) ? `${key}\\` : key;
  }

  if (!targetPath) {
    return res.status(400).json({ error: 'Requested path is outside the DreamDesk allowlist.' });
  }

  try {
    const entries = await fs.promises.readdir(targetPath, { withFileTypes: true });
    const items = entries
      .slice(0, 60)
      .map((entry) => ({
        name: entry.name,
        isDirectory: entry.isDirectory(),
      }))
      .sort((a, b) => Number(b.isDirectory) - Number(a.isDirectory) || a.name.localeCompare(b.name));
    return res.json({ path: targetPath, exists: true, items });
  } catch {
    return res.json({ path: targetPath, exists: false, items: [] });
  }
});

app.get('/api/system-info', async (_req, res) => {
  try {
    const [currentLoad, mem, memLayout, cpuTemp, cpuSpeed, fsSizes, battery] = await Promise.all([
      si.currentLoad().catch(() => null),
      si.mem().catch(() => null),
      si.memLayout().catch(() => []),
      si.cpuTemperature().catch(() => null),
      si.cpuCurrentSpeed().catch(() => null),
      si.fsSize().catch(() => []),
      si.battery().catch(() => null),
    ]);

    const totalMemBytes = mem?.total ?? os.totalmem();
    const usedMemBytes = mem?.active ?? totalMemBytes - os.freemem();
    const availableMemBytes = mem?.available ?? os.freemem();
    const cachedMemBytes = mem?.buffcache ?? 0;
    const swapTotalBytes = mem?.swaptotal ?? 0;
    const swapUsedBytes = mem?.swapused ?? 0;

    const toGb = (bytes: number) => Number((bytes / 1024 ** 3).toFixed(1));
    const ramTotalGb = toGb(totalMemBytes);
    const ramUsedGb = toGb(usedMemBytes);
    const ramPercent = Number(((usedMemBytes / Math.max(1, totalMemBytes)) * 100).toFixed(1));

    const layoutArr = Array.isArray(memLayout) ? memLayout : [];
    const populatedDimms = layoutArr.filter((d) => d && d.size > 0);
    const firstDimm = populatedDimms[0];

    const drives: DriveInfo[] = (Array.isArray(fsSizes) ? fsSizes : [])
      .filter((d) => d && d.size > 0 && !d.mount.startsWith('/proc') && !d.mount.startsWith('/sys'))
      .slice(0, 6)
      .map((d, idx) => {
        const sizeGb = toGb(d.size);
        const usedGb = toGb(d.used);
        const freeGb = Math.max(0, Number((sizeGb - usedGb).toFixed(1)));
        const isWin = os.platform() === 'win32';
        const label = isWin
          ? `Local Disk (${d.mount.replace(/\\+$/, '')})`
          : d.mount === '/'
            ? 'Root Volume (/)'
            : d.mount;
        return {
          id: `drive-${idx}`,
          mount: d.mount,
          label,
          fsType: d.type || 'fs',
          usedGb,
          sizeGb,
          freeGb,
          usedPercent: Number((d.use ?? (usedGb / Math.max(0.1, sizeGb)) * 100).toFixed(1)),
        };
      });

    const fallbackCpu = sampleCpuPercent();
    const cpuLoad =
      currentLoad && Number.isFinite(currentLoad.currentLoad)
        ? Number(currentLoad.currentLoad.toFixed(1))
        : fallbackCpu;

    const cpus = os.cpus();
    const cpuTempMain =
      cpuTemp && typeof cpuTemp.main === 'number' && cpuTemp.main > 0 ? Number(cpuTemp.main.toFixed(1)) : null;

    const primaryBattery = Array.isArray(battery) ? battery[0] : battery;
    const hasBattery = Boolean(primaryBattery && primaryBattery.percent !== null);
    const homeDir = os.homedir();
    const joinFolder = (name: string) => path.join(homeDir, name);

    const payload: SystemTelemetry = {
      source: 'server-host',
      isContainerized: detectContainerEnvironment(),
      cpuLoad,
      cpuModel: cpus[0]?.model ?? 'Host Processor',
      cpuCores: cpus.length,
      cpuSpeedGhz: cpuSpeed && cpuSpeed.avg > 0 ? Number(cpuSpeed.avg.toFixed(2)) : null,
      cpuTemperatureC: cpuTempMain,
      ramUsedGb,
      ramTotalGb,
      ramPercent,
      memoryDetails: {
        inUseGb: ramUsedGb,
        availableGb: toGb(availableMemBytes),
        totalGb: ramTotalGb,
        cachedGb: toGb(cachedMemBytes),
        committedGb: toGb(usedMemBytes + swapUsedBytes),
        commitLimitGb: toGb(totalMemBytes + swapTotalBytes),
        speedMt: firstDimm?.clockSpeed ? firstDimm.clockSpeed : null,
        slotsUsed: layoutArr.length > 0 ? populatedDimms.length : null,
        slotsTotal: layoutArr.length > 0 ? layoutArr.length : null,
        formFactor: firstDimm?.formFactor || null,
      },
      drives,
      userFolders: {
        home: homeDir,
        desktop: joinFolder('Desktop'),
        documents: joinFolder('Documents'),
        downloads: joinFolder('Downloads'),
        music: joinFolder('Music'),
        pictures: joinFolder('Pictures'),
      },
      uptimeSeconds: Math.floor(os.uptime()),
      platform: `${os.platform()} ${os.release()}`,
      hostname: os.hostname(),
      battery: {
        hasBattery,
        percent:
          hasBattery && typeof primaryBattery?.percent === 'number'
            ? Math.round(primaryBattery.percent)
            : null,
        isCharging: Boolean(primaryBattery?.isCharging),
        timeRemainingMinutes:
          hasBattery &&
          typeof primaryBattery?.timeRemaining === 'number' &&
          primaryBattery.timeRemaining > 0
            ? primaryBattery.timeRemaining
            : null,
        healthPercent:
          hasBattery &&
          typeof primaryBattery?.maxCapacity === 'number' &&
          typeof primaryBattery?.designedCapacity === 'number' &&
          primaryBattery.designedCapacity > 0
            ? Math.min(
                100,
                Math.round((primaryBattery.maxCapacity / primaryBattery.designedCapacity) * 100)
              )
            : null,
      },
      timestamp: Date.now(),
    };

    res.json(payload);
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Failed to read host system telemetry',
    });
  }
});

app.get('/api/weather/search', async (req, res) => {
  const q = String(req.query.q ?? '').trim();
  if (q.length < 2) {
    return res.json({ results: [] });
  }
  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
      q
    )}&count=6&language=en&format=json`;
    const upstream = await fetch(url);
    if (!upstream.ok) {
      return res.status(upstream.status).json({ error: 'Open-Meteo geocoding unavailable' });
    }
    const data = (await upstream.json()) as { results?: unknown[] };
    return res.json({ results: data.results ?? [] });
  } catch (err) {
    return res.status(502).json({
      error: err instanceof Error ? err.message : 'Unable to reach Open-Meteo geocoding service',
    });
  }
});

app.get('/api/weather', async (req, res) => {
  const lat = Number(req.query.lat);
  const lon = Number(req.query.lon);
  const city = String(req.query.city ?? 'Selected City');
  const country = String(req.query.country ?? '');

  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    return res.status(400).json({ error: 'Valid numeric latitude and longitude are required' });
  }

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`;
    const upstream = await fetch(url);
    if (!upstream.ok) {
      return res.status(upstream.status).json({ error: 'Open-Meteo forecast request failed' });
    }

    const raw = (await upstream.json()) as {
      current?: {
        temperature_2m: number;
        relative_humidity_2m: number;
        apparent_temperature: number;
        is_day: number;
        weather_code: number;
        wind_speed_10m: number;
      };
      daily?: {
        time: string[];
        weather_code: number[];
        temperature_2m_max: number[];
        temperature_2m_min: number[];
      };
    };

    if (!raw.current || !raw.daily) {
      return res.status(502).json({ error: 'Incomplete weather payload from Open-Meteo' });
    }

    const forecast = raw.daily.time.slice(1, 5).map((date, idx) => ({
      date,
      weatherCode: raw.daily!.weather_code[idx + 1] ?? 0,
      tempMax: raw.daily!.temperature_2m_max[idx + 1] ?? raw.current!.temperature_2m,
      tempMin: raw.daily!.temperature_2m_min[idx + 1] ?? raw.current!.temperature_2m,
    }));

    const payload: WeatherData = {
      city,
      country: country || undefined,
      latitude: lat,
      longitude: lon,
      temperature: raw.current.temperature_2m,
      apparentTemperature: raw.current.apparent_temperature,
      humidity: raw.current.relative_humidity_2m,
      windSpeedKmh: raw.current.wind_speed_10m,
      weatherCode: raw.current.weather_code,
      isDay: raw.current.is_day === 1,
      forecast,
      updatedAt: Date.now(),
    };

    return res.json(payload);
  } catch (err) {
    return res.status(502).json({
      error: err instanceof Error ? err.message : 'Unable to reach Open-Meteo weather API',
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`DreamDesk server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
