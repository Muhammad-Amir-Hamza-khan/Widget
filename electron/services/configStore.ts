import fs from 'node:fs/promises';
import path from 'node:path';
import { app } from 'electron';
import { createDefaultConfig, migrateConfig } from '../../src/utils/settingsStorage';
import type { DreamDeskConfig } from '../../src/types/dreamdesk';

const CONFIG_FILENAME = 'dreamdesk-config.json';
const BACKUP_FILENAME = 'dreamdesk-config.bak.json';

function getConfigPath(): string {
  return path.join(app.getPath('userData'), CONFIG_FILENAME);
}

function getBackupPath(): string {
  return path.join(app.getPath('userData'), BACKUP_FILENAME);
}

export async function loadPersistentConfig(): Promise<DreamDeskConfig> {
  const filePath = getConfigPath();
  try {
    const raw = await fs.readFile(filePath, 'utf-8');
    return migrateConfig(JSON.parse(raw));
  } catch {
    return createDefaultConfig();
  }
}

export async function savePersistentConfig(rawConfig: unknown): Promise<DreamDeskConfig> {
  const validated = migrateConfig(rawConfig);
  const filePath = getConfigPath();
  const backupPath = getBackupPath();

  await fs.mkdir(path.dirname(filePath), { recursive: true });

  // Maintain automatic rolling backup before overwriting
  try {
    await fs.copyFile(filePath, backupPath);
  } catch {
    // First-time save has no existing file to back up
  }

  await fs.writeFile(filePath, JSON.stringify(validated, null, 2), 'utf-8');
  return validated;
}
