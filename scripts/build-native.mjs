import { execSync } from 'node:child_process';
import path from 'node:path';

if (process.platform !== 'win32') {
  console.log('[DreamDesk] Skipping Win32 native addon compilation on non-Windows host.');
  process.exit(0);
}

const addonDir = path.resolve(process.cwd(), 'native/windows/desktop-host');
console.log('[DreamDesk] Building native Windows WorkerW desktop-host addon...');
execSync('npx node-gyp rebuild', { cwd: addonDir, stdio: 'inherit' });
