#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SKILL_ROOT = path.resolve(__dirname, '..');
const APP_DIR = path.join(SKILL_ROOT, 'app');

function parseArgs(argv) {
  const opts = {
    port: 3000,
    host: '127.0.0.1',
    noInstall: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--port' && argv[i + 1]) {
      const p = Number(argv[i + 1]);
      if (Number.isInteger(p) && p > 0 && p < 65536) opts.port = p;
      i += 1;
    } else if (arg === '--host' && argv[i + 1]) {
      opts.host = String(argv[i + 1]).trim() || '127.0.0.1';
      i += 1;
    } else if (arg === '--no-install') {
      opts.noInstall = true;
    }
  }
  return opts;
}

function isPortAvailable(port, host) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.unref();
    server.on('error', () => resolve(false));
    server.listen({ port, host }, () => {
      server.close(() => resolve(true));
    });
  });
}

async function pickOpenPort(preferred, host) {
  const candidates = [preferred, 5173];
  for (let p = 3001; p <= 3020; p += 1) {
    if (!candidates.includes(p)) candidates.push(p);
  }
  for (const port of candidates) {
    if (await isPortAvailable(port, host)) {
      return port;
    }
  }
  throw new Error('Could not find an open local port (checked 3000-3020 and 5173).');
}

function ensureDependenciesInstalled() {
  const viteBin = path.join(APP_DIR, 'node_modules', 'vite', 'bin', 'vite.js');
  const threePkg = path.join(APP_DIR, 'node_modules', 'three', 'package.json');
  if (fs.existsSync(viteBin) && fs.existsSync(threePkg)) {
    return Promise.resolve(viteBin);
  }

  return new Promise((resolve, reject) => {
    console.log('[MRT-SOFT-HUB] First launch detected — installing dependencies in app/...');
    const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';
    const installer = spawn(npmCmd, ['install', '--no-audit', '--no-fund'], {
      cwd: APP_DIR,
      stdio: 'inherit',
      shell: false,
    });
    installer.on('error', reject);
    installer.on('exit', (code) => {
      if (code === 0 && fs.existsSync(viteBin)) {
        resolve(viteBin);
      } else {
        reject(new Error(`npm install exited with code ${code}`));
      }
    });
  });
}

async function waitForHealth(host, port, timeoutMs = 20000) {
  const deadline = Date.now() + timeoutMs;
  const checkHost = host === '0.0.0.0' ? '127.0.0.1' : host;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`http://${checkHost}:${port}/api/office/health`);
      if (res.ok) return true;
    } catch {
      // Server still booting
    }
    await new Promise((r) => setTimeout(r, 350));
  }
  return false;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const viteBin = opts.noInstall
    ? path.join(APP_DIR, 'node_modules', 'vite', 'bin', 'vite.js')
    : await ensureDependenciesInstalled();

  if (!fs.existsSync(viteBin)) {
    throw new Error('Vite binary missing in app/node_modules. Run npm install inside app/.');
  }

  const port = await pickOpenPort(opts.port, opts.host);
  const child = spawn(
    process.execPath,
    [viteBin, '--port', String(port), '--strictPort', '--host', opts.host],
    {
      cwd: APP_DIR,
      stdio: ['ignore', 'pipe', 'pipe'],
      shell: false,
    }
  );

  child.stdout.on('data', (chunk) => {
    const line = chunk.toString().trim();
    if (line) console.log(`[vite] ${line}`);
  });
  child.stderr.on('data', (chunk) => {
    const line = chunk.toString().trim();
    if (line) console.error(`[vite] ${line}`);
  });

  const shutdown = () => {
    if (!child.killed) {
      child.kill('SIGTERM');
    }
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);

  const healthy = await waitForHealth(opts.host, port);
  if (!healthy) {
    child.kill('SIGTERM');
    throw new Error(`3D Office server failed health check on port ${port}`);
  }

  const publicHost = opts.host === '127.0.0.1' || opts.host === '0.0.0.0' ? 'localhost' : opts.host;
  console.log('MRT_OFFICE_READY=true');
  console.log(`MRT_OFFICE_URL=http://${publicHost}:${port}`);
  console.log(`MRT_OFFICE_API=http://${publicHost}:${port}/api/office/event`);

  child.on('exit', (code) => {
    process.exit(code ?? 0);
  });
}

main().catch((err) => {
  console.error(`[MRT-SOFT-HUB] Startup failed: ${err.message}`);
  process.exit(1);
});
