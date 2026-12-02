// Mỗi AI Agent một giọng đọc riêng trong 19 giọng CIT Voice Studio — đồng bộ 1-1 với agentModels.js.
import {
  getAgentAssignment,
  updateAgentAssignment,
  resolveVoiceForStation,
  filterVoicesByGender,
} from '../sim/agentModels.js';
import { AGENT_PROFILES_18, LEADER_STATION_IDX } from '../sim/agentNetwork.js';

export const AGENT_ID_TO_STATION = Object.fromEntries([
  ['LEADER', LEADER_STATION_IDX],
  ['AGENT-CEO-MRT', LEADER_STATION_IDX],
  ...AGENT_PROFILES_18.map((p) => [p.code, p.stationIndex]),
]);

export const DEFAULT_AGENT_VOICES = Object.fromEntries(
  Object.entries(AGENT_ID_TO_STATION).map(([agentId, stIdx]) => [agentId, getAgentAssignment(stIdx).voiceId])
);

let voiceCache = null;
let current = { token: 0, audio: null, url: '' };

export function getAgentVoice(agentId, availableVoices = voiceCache) {
  const stIdx = AGENT_ID_TO_STATION[agentId];
  if (Number.isInteger(stIdx)) {
    return resolveVoiceForStation(stIdx, availableVoices);
  }
  return DEFAULT_AGENT_VOICES[agentId] || getAgentAssignment(LEADER_STATION_IDX).voiceId;
}

const DEFAULT_VOICE_CATALOG = [LEADER_STATION_IDX, ...AGENT_PROFILES_18.map((p) => p.stationIndex)].map((stIdx) => {
  const assign = getAgentAssignment(stIdx);
  return { id: assign.voiceId, name: assign.voiceId, gender: assign.gender };
});

export function getVoicesForAgent(agentId, availableVoices = voiceCache) {
  const all = Array.isArray(availableVoices) && availableVoices.length > 0 ? availableVoices : DEFAULT_VOICE_CATALOG;
  const stIdx = AGENT_ID_TO_STATION[agentId];
  if (!Number.isInteger(stIdx)) return all;
  const assign = getAgentAssignment(stIdx);
  return filterVoicesByGender(all, assign.gender);
}

export function setAgentVoice(agentId, voiceId) {
  const stIdx = AGENT_ID_TO_STATION[agentId];
  if (Number.isInteger(stIdx)) {
    updateAgentAssignment(stIdx, { voiceId });
  }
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
  return voiceCache || DEFAULT_VOICE_CATALOG;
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
    const liveVoices = await listVoices().catch(() => null);
    for (let s = 0; s < segments.length && token === current.token; s++) {
      const seg = segments[s];
      const voice = getAgentVoice(seg.agentId, liveVoices);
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
