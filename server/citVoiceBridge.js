import fs from 'node:fs/promises';
import path from 'node:path';
import { execFile, spawn } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

export const DEFAULT_CIT_VOICE_DIR = process.env.MRT_CIT_VOICE_DIR || path.resolve(process.cwd(), 'cit voice');
export const CIT_VOICE_PORT = Number(process.env.MRT_CIT_VOICE_PORT) || 8001;
export const DEFAULT_CIT_VOICE_URL = `http://127.0.0.1:${CIT_VOICE_PORT}`;

let managedChild = null;
let lastStartError = '';
const recentLogs = [];

function pushLog(line) {
  const clean = String(line || '').trim();
  if (!clean) return;
  for (const part of clean.split(/\r?\n/)) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    recentLogs.push(trimmed);
    if (recentLogs.length > 40) {
      recentLogs.shift();
    }
  }
}

async function pathExists(p) {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 3000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function probeHealth() {
  try {
    const res = await fetchWithTimeout(`${DEFAULT_CIT_VOICE_URL}/health`, {}, 2500);
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

async function probeVoices() {
  try {
    const res = await fetchWithTimeout(`${DEFAULT_CIT_VOICE_URL}/voices`, {}, 3500);
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data)) return data;
      if (Array.isArray(data?.voices)) return data.voices;
    }
  } catch {
    // fallback below
  }
  try {
    const res = await fetchWithTimeout(`${DEFAULT_CIT_VOICE_URL}/api/voices`, {}, 3500);
    if (!res.ok) return [];
    const data = await res.json();
    if (Array.isArray(data)) return data;
    return Array.isArray(data?.voices) ? data.voices : [];
  } catch {
    return [];
  }
}

export async function getCitVoiceStatus() {
  const dirExists = await pathExists(DEFAULT_CIT_VOICE_DIR);
  const pythonPath = path.join(DEFAULT_CIT_VOICE_DIR, '.venv', 'Scripts', 'python.exe');
  const pythonExists = dirExists && (await pathExists(pythonPath));

  const health = await probeHealth();
  const serverReachable = Boolean(health);
  const ready = health?.status === 'ok';
  const voices = ready ? await probeVoices() : [];

  let status = 'offline';
  if (health?.status) {
    status = health.status;
  } else if (managedChild) {
    status = 'starting';
  }

  return {
    ok: true,
    installed: dirExists && pythonExists,
    dir: DEFAULT_CIT_VOICE_DIR,
    pythonPath,
    url: DEFAULT_CIT_VOICE_URL,
    serverReachable,
    ready,
    status,
    managedByHub: Boolean(managedChild),
    lastError: lastStartError,
    health,
    voices,
    logs: recentLogs.slice(-15),
  };
}

export async function startCitVoiceServer() {
  const existing = await probeHealth();
  if (existing) {
    return {
      ok: true,
      alreadyRunning: true,
      ...(await getCitVoiceStatus()),
    };
  }

  const dirExists = await pathExists(DEFAULT_CIT_VOICE_DIR);
  const pythonPath = path.join(DEFAULT_CIT_VOICE_DIR, '.venv', 'Scripts', 'python.exe');
  if (!dirExists || !(await pathExists(pythonPath))) {
    throw new Error(
      `Không tìm thấy môi trường Python của CIT Voice tại "${pythonPath}". Hãy kiểm tra thư mục ${DEFAULT_CIT_VOICE_DIR}.`
    );
  }

  if (!managedChild) {
    lastStartError = '';
    pushLog(`[HUB] Đang khởi động CIT Voice Clone từ ${DEFAULT_CIT_VOICE_DIR}...`);
    const child = spawn(pythonPath, ['-m', 'apps.web_stream'], {
      cwd: DEFAULT_CIT_VOICE_DIR,
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe'],
      env: {
        ...process.env,
        PYTHONIOENCODING: 'utf-8',
        PYTHONUTF8: '1',
        PORT: String(CIT_VOICE_PORT),
      },
    });
    managedChild = child;

    child.stdout?.on('data', (chunk) => pushLog(chunk.toString('utf8')));
    child.stderr?.on('data', (chunk) => pushLog(chunk.toString('utf8')));
    child.on('error', (err) => {
      lastStartError = err?.message || 'Lỗi khởi chạy tiến trình CIT Voice';
      pushLog(`[ERR] ${lastStartError}`);
      if (managedChild === child) managedChild = null;
    });
    child.on('exit', (code) => {
      pushLog(`[HUB] Tiến trình CIT Voice đã dừng (exit code ${code ?? 'null'}).`);
      if (managedChild === child) managedChild = null;
    });
  }

  // Briefly poll /health up to 6s without failing cold model loads
  const deadline = Date.now() + 6000;
  while (Date.now() < deadline) {
    const health = await probeHealth();
    if (health) break;
    if (!managedChild) break;
    await new Promise((r) => setTimeout(r, 750));
  }

  return {
    ok: true,
    started: true,
    ...(await getCitVoiceStatus()),
  };
}

export async function stopCitVoiceServer() {
  if (managedChild && managedChild.pid) {
    const pid = managedChild.pid;
    managedChild = null;
    try {
      if (process.platform === 'win32') {
        await execFileAsync('taskkill', ['/pid', String(pid), '/t', '/f'], {
          windowsHide: true,
          timeout: 8000,
        });
      } else {
        process.kill(pid, 'SIGTERM');
      }
      pushLog(`[HUB] Đã dừng CIT Voice Studio (PID ${pid}).`);
    } catch (err) {
      pushLog(`[WARN] Không thể dừng tiến trình PID ${pid}: ${err?.message || err}`);
    }
  }

  return {
    ok: true,
    stopped: true,
    ...(await getCitVoiceStatus()),
  };
}

export async function proxyVoiceGenerate({ text, voice_id, speed = 1.0, format = 'wav' } = {}) {
  const cleanText = String(text || '').trim().slice(0, 1500);
  if (!cleanText) {
    throw new Error('Nội dung văn bản đọc không được để trống.');
  }

  const payload = {
    text: cleanText,
    speed: Number(speed) || 1.0,
    format: format === 'mp3' ? 'mp3' : 'wav',
  };
  if (voice_id) {
    payload.voice_id = String(voice_id);
  }

  let res;
  try {
    res = await fetchWithTimeout(
      `${DEFAULT_CIT_VOICE_URL}/api/tts/generate`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      },
      60000
    );
  } catch (err) {
    throw new Error(`Không kết nối được CIT Voice Studio (${DEFAULT_CIT_VOICE_URL}): ${err?.message || err}`);
  }

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    const statusErr = new Error(errText || `CIT Voice trả về lỗi HTTP ${res.status}`);
    statusErr.statusCode = res.status;
    throw statusErr;
  }

  const buffer = Buffer.from(await res.arrayBuffer());
  return {
    ok: true,
    buffer,
    contentType: res.headers.get('content-type') || 'audio/wav',
    duration: res.headers.get('x-duration-seconds') || '',
    sampleRate: res.headers.get('x-sample-rate') || '',
  };
}

export async function proxyVoiceConversation({
  turns,
  silence_duration = 0.35,
  speed = 1.0,
  format = 'wav',
} = {}) {
  if (!Array.isArray(turns) || turns.length === 0) {
    throw new Error('Danh sách lượt thoại hội thoại trống.');
  }

  const cleanTurns = turns
    .slice(0, 12)
    .map((t) => ({
      speaker: String(t.speaker || 'AI'),
      text: String(t.text || '').trim().slice(0, 600),
      ...(t.voice_id ? { voice_id: String(t.voice_id) } : {}),
    }))
    .filter((t) => t.text.length > 0);

  if (cleanTurns.length === 0) {
    throw new Error('Không có câu thoại hợp lệ để tổng hợp.');
  }

  let res;
  try {
    res = await fetchWithTimeout(
      `${DEFAULT_CIT_VOICE_URL}/api/tts/conversation`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          turns: cleanTurns,
          silence_duration: Number(silence_duration) || 0.35,
          speed: Number(speed) || 1.0,
          format: format === 'mp3' ? 'mp3' : 'wav',
        }),
      },
      90000
    );
  } catch (err) {
    throw new Error(`Không kết nối được CIT Voice Studio (${DEFAULT_CIT_VOICE_URL}): ${err?.message || err}`);
  }

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    const statusErr = new Error(errText || `CIT Voice trả về lỗi HTTP ${res.status}`);
    statusErr.statusCode = res.status;
    throw statusErr;
  }

  const buffer = Buffer.from(await res.arrayBuffer());
  return {
    ok: true,
    buffer,
    contentType: res.headers.get('content-type') || 'audio/wav',
    duration: res.headers.get('x-duration-seconds') || '',
  };
}

export async function proxyVoiceClone(rawBodyBuffer, contentTypeHeader) {
  let res;
  try {
    res = await fetchWithTimeout(
      `${DEFAULT_CIT_VOICE_URL}/api/voices/clone`,
      {
        method: 'POST',
        headers: contentTypeHeader ? { 'Content-Type': contentTypeHeader } : {},
        body: rawBodyBuffer,
      },
      60000
    );
  } catch (err) {
    throw new Error(`Không kết nối được CIT Voice Studio (${DEFAULT_CIT_VOICE_URL}): ${err?.message || err}`);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const statusErr = new Error(data?.detail || data?.error || `CIT Voice trả về lỗi HTTP ${res.status}`);
    statusErr.statusCode = res.status;
    throw statusErr;
  }
  return data;
}

export async function proxyVoiceDelete(voiceId) {
  const cleanId = String(voiceId || '').trim();
  if (!cleanId) throw new Error('Thiếu voice_id cần xóa.');
  let res;
  try {
    res = await fetchWithTimeout(
      `${DEFAULT_CIT_VOICE_URL}/api/voices/${encodeURIComponent(cleanId)}`,
      { method: 'DELETE' },
      15000
    );
  } catch (err) {
    throw new Error(`Không kết nối được CIT Voice Studio (${DEFAULT_CIT_VOICE_URL}): ${err?.message || err}`);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const statusErr = new Error(data?.detail || data?.error || `CIT Voice trả về lỗi HTTP ${res.status}`);
    statusErr.statusCode = res.status;
    throw statusErr;
  }
  return data;
}

export async function openCitVoiceStream({ text, voice_id }) {
  const cleanText = String(text || '').trim().slice(0, 1500);
  if (!cleanText) {
    throw new Error('Thiếu tham số text để stream.');
  }
  const params = new URLSearchParams({ text: cleanText });
  if (voice_id) params.set('voice_id', String(voice_id));

  const res = await fetchWithTimeout(
    `${DEFAULT_CIT_VOICE_URL}/stream?${params.toString()}`,
    { method: 'GET' },
    60000
  );
  if (!res.ok || !res.body) {
    const errText = await res.text().catch(() => '');
    const statusErr = new Error(errText || `Stream lỗi HTTP ${res.status}`);
    statusErr.statusCode = res.status || 502;
    throw statusErr;
  }
  return res;
}
