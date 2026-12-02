import fs from 'node:fs/promises';
import path from 'node:path';
import { execFile, spawn } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

export const AI_PRO_DIR = process.env.MRT_AI_PRO_DIR || path.resolve(process.cwd(), 'ai pro');
const EXE_NAME = 'voiceai-assistant-ultra.exe';
const EXE_CANDIDATES = [
  path.join(AI_PRO_DIR, 'bin', EXE_NAME),
  path.join(AI_PRO_DIR, 'src-tauri', 'target', 'release', EXE_NAME),
  path.join(AI_PRO_DIR, EXE_NAME),
];

let managedPid = 0;

async function exists(p) {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

async function findExe() {
  for (const p of EXE_CANDIDATES) if (await exists(p)) return p;
  return '';
}

async function runningPids() {
  if (process.platform !== 'win32') return [];
  try {
    const { stdout } = await execFileAsync('tasklist', ['/FI', `IMAGENAME eq ${EXE_NAME}`, '/FO', 'CSV', '/NH'], {
      windowsHide: true,
      timeout: 5000,
    });
    return stdout
      .split(/\r?\n/)
      .map((l) => l.match(/^"[^"]+","(\d+)"/))
      .filter(Boolean)
      .map((m) => Number(m[1]));
  } catch {
    return [];
  }
}

export async function getAiProStatus() {
  const dirExists = await exists(AI_PRO_DIR);
  const exe = dirExists ? await findExe() : '';
  const pids = await runningPids();
  if (managedPid && !pids.includes(managedPid)) managedPid = 0;
  let version = '';
  try {
    version = JSON.parse(await fs.readFile(path.join(AI_PRO_DIR, 'package.json'), 'utf8')).version || '';
  } catch {
    /* ignore */
  }
  return {
    ok: true,
    name: 'VoiceAI Assistant Ultra',
    dir: AI_PRO_DIR,
    installed: dirExists,
    built: Boolean(exe),
    exe,
    version,
    running: pids.length > 0,
    pids,
    managedByHub: Boolean(managedPid),
  };
}

export async function launchAiPro() {
  const st = await getAiProStatus();
  if (st.running) return { ...st, alreadyRunning: true };
  if (!st.installed) throw new Error(`Không tìm thấy thư mục AI Pro tại "${AI_PRO_DIR}".`);
  if (!st.built) {
    throw new Error(
      `Chưa có file ${EXE_NAME}. Hãy build trong "${AI_PRO_DIR}" bằng: npm install && npm run tauri build (cần Rust + C++ Build Tools).`
    );
  }
  const child = spawn(st.exe, [], { cwd: path.dirname(st.exe), detached: true, stdio: 'ignore' });
  child.on('error', () => {});
  child.unref();
  managedPid = child.pid || 0;
  await new Promise((r) => setTimeout(r, 1200));
  return { ...(await getAiProStatus()), started: true };
}

// Chỉ dừng tiến trình do hub mở; không đụng tiến trình người dùng tự chạy.
export async function stopAiPro() {
  const st = await getAiProStatus();
  if (!managedPid) {
    return { ...st, stopped: false, note: st.running ? 'AI Pro đang chạy do bạn mở — hãy tự đóng cửa sổ của nó.' : '' };
  }
  try {
    await execFileAsync('taskkill', ['/pid', String(managedPid), '/t', '/f'], { windowsHide: true, timeout: 8000 });
  } catch {
    /* ignore */
  }
  managedPid = 0;
  return { ...(await getAiProStatus()), stopped: true };
}

const CHECK_PC_CANDIDATES = [
  process.env.CHECKPC_EXE,
  path.resolve(AI_PRO_DIR, '..', '..', 'checkpc', 'CheckPC.exe'),
  'E:\\PROJECT BY AG\\checkpc\\CheckPC.exe',
  'C:\\PROJECT BY AG\\checkpc\\CheckPC.exe',
].filter(Boolean);

export async function findCheckPcExe() {
  for (const p of CHECK_PC_CANDIDATES) if (await exists(p)) return p;
  return '';
}

export async function runCheckPc({ mode = 'json', notify = false, enforceLock = false } = {}) {
  const exe = await findCheckPcExe();
  if (!exe) {
    throw new Error('Không tìm thấy CheckPC.exe tại E:\\PROJECT BY AG\\checkpc\\CheckPC.exe.');
  }
  if (mode === 'gui') {
    const child = spawn(exe, [notify ? '--notify-and-open' : '--tray'], {
      cwd: path.dirname(exe),
      detached: true,
      stdio: 'ignore',
    });
    child.on('error', () => {});
    child.unref();
    return { ok: true, launched: true, exe };
  }

  const args = [mode === 'summary' ? '--ai-summary' : '--json'];
  if (notify) args.push('--notify');
  if (enforceLock) args.push('--enforce-lock');

  let stdout = '';
  try {
    const res = await execFileAsync(exe, args, { windowsHide: true, timeout: 15000, maxBuffer: 1024 * 1024 });
    stdout = res.stdout || '';
  } catch (err) {
    // Exit code 2 means PC status is NotReady, which still emits full valid output on stdout
    if (err && typeof err.stdout === 'string' && err.stdout.trim()) {
      stdout = err.stdout;
    } else {
      throw new Error(`Lỗi khi chạy CheckPC: ${(err && err.message) || err}`);
    }
  }

  if (mode === 'summary') {
    return { ok: true, exe, summary: stdout.trim() };
  }
  return { ok: true, exe, report: JSON.parse(stdout) };
}
