import os from 'node:os';
import path from 'node:path';
import si from 'systeminformation';
import type { DriveInfo, SystemTelemetry } from '../../src/types/dreamdesk';

export async function readHostSystemTelemetry(): Promise<SystemTelemetry> {
  const [currentLoad, mem, memLayout, cpuTemp, cpuSpeed, fsSizes, battery] = await Promise.all([
    si.currentLoad().catch(() => null),
    si.mem().catch(() => null),
    si.memLayout().catch(() => []),
    si.cpuTemperature().catch(() => null),
    si.cpuCurrentSpeed().catch(() => null),
    si.fsSize().catch(() => []),
    si.battery().catch(() => null),
  ]);

  const toGb = (bytes: number) => Number((bytes / 1024 ** 3).toFixed(1));
  const totalMemBytes = mem?.total ?? os.totalmem();
  const usedMemBytes = mem?.active ?? totalMemBytes - os.freemem();
  const availableMemBytes = mem?.available ?? os.freemem();
  const cachedMemBytes = mem?.buffcache ?? 0;
  const swapTotalBytes = mem?.swaptotal ?? 0;
  const swapUsedBytes = mem?.swapused ?? 0;

  const layoutArr = Array.isArray(memLayout) ? memLayout : [];
  const populatedDimms = layoutArr.filter((d) => d && d.size > 0);
  const firstDimm = populatedDimms[0];

  const drives: DriveInfo[] = (Array.isArray(fsSizes) ? fsSizes : [])
    .filter((d) => d && d.size > 0)
    .slice(0, 6)
    .map((d, idx) => {
      const sizeGb = toGb(d.size);
      const usedGb = toGb(d.used);
      const freeGb = Math.max(0, Number((sizeGb - usedGb).toFixed(1)));
      const label =
        os.platform() === 'win32' ? `Local Disk (${d.mount.replace(/\\+$/, '')})` : d.mount;
      return {
        id: `drive-${idx}`,
        mount: d.mount,
        label,
        fsType: d.type || 'NTFS',
        usedGb,
        sizeGb,
        freeGb,
        usedPercent: Number((d.use ?? (usedGb / Math.max(0.1, sizeGb)) * 100).toFixed(1)),
      };
    });

  const primaryBattery = Array.isArray(battery) ? battery[0] : battery;
  const hasBattery = Boolean(primaryBattery && primaryBattery.percent !== null);
  const cpus = os.cpus();
  const homeDir = os.homedir();

  return {
    source: 'electron-local',
    isContainerized: false,
    cpuLoad: currentLoad ? Number(currentLoad.currentLoad.toFixed(1)) : 0,
    cpuModel: cpus[0]?.model ?? 'CPU',
    cpuCores: cpus.length,
    cpuSpeedGhz: cpuSpeed && cpuSpeed.avg > 0 ? Number(cpuSpeed.avg.toFixed(2)) : null,
    cpuTemperatureC:
      cpuTemp && typeof cpuTemp.main === 'number' && cpuTemp.main > 0 ? Number(cpuTemp.main.toFixed(1)) : null,
    ramUsedGb: toGb(usedMemBytes),
    ramTotalGb: toGb(totalMemBytes),
    ramPercent: Number(((usedMemBytes / Math.max(1, totalMemBytes)) * 100).toFixed(1)),
    memoryDetails: {
      inUseGb: toGb(usedMemBytes),
      availableGb: toGb(availableMemBytes),
      totalGb: toGb(totalMemBytes),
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
      desktop: path.join(homeDir, 'Desktop'),
      documents: path.join(homeDir, 'Documents'),
      downloads: path.join(homeDir, 'Downloads'),
      music: path.join(homeDir, 'Music'),
      pictures: path.join(homeDir, 'Pictures'),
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
}
