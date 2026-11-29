// Mỗi AI Agent một giọng đọc riêng (Cit Voice Studio) — đọc báo cáo theo chuyên môn của agent.
const LS_KEY = 'mrt_agent_voices';

// Giọng mặc định (id lấy từ danh sách giọng của Cit Voice). Có thể đổi trong thẻ agent.
export const DEFAULT_AGENT_VOICES = {
  'AGENT-BA-02': 'Mai Anh', // Minh Thư — BA (nữ, tin tức)
  'AGENT-ARC-04': 'Hải Đăng', // Huy Hoàng — Architect (nam, tự nhiên)
  'AGENT-UX-03': 'Thiện Minh', // Quốc Anh — UX/UI (nam, kể chuyện)
  'AGENT-TL-05': 'Minh Đức', // Tuấn Kiệt — Tech Lead (nam, tin tức)
  'AGENT-AND-10': 'Quốc Tuấn', // Phúc Thịnh — Android
  'AGENT-WIN-11': 'Thanh Bình', // Bảo Long — Windows
  'AGENT-BE-12': 'Thùy Dung', // Linh Trần — Backend (nữ, miền Nam)
  'AGENT-QA-13': 'Đức Trí', // Khang Đỗ — QA
  LEADER: 'Phạm Tuyên', // Leader MRT
};

let voiceCache = null;
let current = { token: 0, audio: null, url: '' };

function loadMap() {
  try {
    return { ...DEFAULT_AGENT_VOICES, ...JSON.parse(localStorage.getItem(LS_KEY) || '{}') };
  } catch {
    return { ...DEFAULT_AGENT_VOICES };
  }
}

export function getAgentVoice(agentId) {
  return loadMap()[agentId] || '';
}

export function setAgentVoice(agentId, voiceId) {
  let own = {};
  try { own = JSON.parse(localStorage.getItem(LS_KEY) || '{}'); } catch { own = {}; }
  own[agentId] = voiceId;
  localStorage.setItem(LS_KEY, JSON.stringify(own));
}

export async function listVoices(force = false) {
  if (voiceCache && !force) return voiceCache;
  try {
    const r = await fetch('/api/voice/status');
    const d = await r.json();
    voiceCache = (d.voices || []).map((v) => ({ id: v.id, name: v.name || v.id, gender: v.gender }));
    if (!voiceCache.length) voiceCache = null;
  } catch {
    voiceCache = null;
  }
  return voiceCache || Object.values(DEFAULT_AGENT_VOICES).map((id) => ({ id, name: id }));
}

export function cleanForSpeech(text) {
  return String(text || '')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/[`*#>_|~]+/g, ' ')
    .replace(/\s*[→▶►]\s*/g, ', ')
    .replace(/\s*[•·]\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
}

function chunk(text, max = 260) {
  const parts = cleanForSpeech(text).split(/(?<=[.!?;:。])\s+/);
  const out = [];
  let buf = '';
  for (const p of parts) {
    if ((buf + ' ' + p).length > max && buf) { out.push(buf.trim()); buf = p; } else buf += ' ' + p;
  }
  if (buf.trim()) out.push(buf.trim());
  return out.filter((s) => s.length > 1);
}

async function fetchAudio(text, voiceId, speed) {
  const res = await fetch('/api/voice/speak', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, voice_id: voiceId || undefined, speed }),
  });
  if (!res.ok) {
    const d = await res.json().catch(() => ({}));
    const err = new Error(d.error || `Cit Voice lỗi HTTP ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return URL.createObjectURL(await res.blob());
}

export function stopSpeaking() {
  current.token++;
  try { current.audio?.pause(); } catch { /* ignore */ }
  current.audio = null;
}

export function isSpeaking() {
  return Boolean(current.audio && !current.audio.paused);
}

function playUrl(url, token) {
  return new Promise((resolve) => {
    if (token !== current.token) { URL.revokeObjectURL(url); return resolve(false); }
    const a = new Audio(url);
    current.audio = a;
    const done = (ok) => { URL.revokeObjectURL(url); resolve(ok); };
    a.onended = () => done(true);
    a.onerror = () => done(false);
    a.play().catch(() => done(false));
  });
}

async function ensureServer() {
  try {
    const d = await (await fetch('/api/voice/status')).json();
    if (d.ready) return true;
    if (!d.serverReachable) await fetch('/api/voice/start', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
  } catch { /* ignore */ }
  return false;
}

/**
 * Đọc một chuỗi các đoạn, mỗi đoạn do một agent (giọng riêng) đọc.
 * segments: [{ agentId, text, label }]  — onSegment({index,label,agentId,voice}) để hiển thị ai đang đọc.
 */
export async function speakSegments(segments, { speed = 1, onSegment, onEnd, onError } = {}) {
  stopSpeaking();
  const token = current.token;
  try {
    const ready = await ensureServer();
    if (!ready) {
      // Chờ tối đa ~60s mô hình tải xong
      for (let i = 0; i < 20 && token === current.token; i++) {
        await new Promise((r) => setTimeout(r, 3000));
        const d = await (await fetch('/api/voice/status')).json().catch(() => ({}));
        if (d.ready) break;
        if (i === 19) throw new Error('Cit Voice chưa sẵn sàng — mô hình đang tải, hãy thử lại sau ít giây.');
      }
    }
    for (let s = 0; s < segments.length && token === current.token; s++) {
      const seg = segments[s];
      const voice = getAgentVoice(seg.agentId);
      onSegment?.({ index: s, total: segments.length, label: seg.label, agentId: seg.agentId, voice });
      const pieces = chunk(seg.text);
      let next = pieces.length ? fetchAudio(pieces[0], voice, speed) : null;
      for (let i = 0; i < pieces.length && token === current.token; i++) {
        const url = await next;
        next = i + 1 < pieces.length ? fetchAudio(pieces[i + 1], voice, speed) : null;
        await playUrl(url, token);
      }
    }
  } catch (e) {
    onError?.(e);
  } finally {
    if (token === current.token) { current.audio = null; onEnd?.(); }
  }
}
