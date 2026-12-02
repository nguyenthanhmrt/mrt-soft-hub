// Live API Key Quota & Model Energy Bar Tracker
import { tr } from './i18n.js';

const LS_ENERGY_KEY = 'mrt_model_energy_v1';
const COOLDOWN_MS = 120 * 1000;

export const TRACKED_MODELS = [
  { id: 'gemini-4-hydrogen', label: 'Gemini 4 Hydrogen', kind: 'api' },
  { id: 'gemini-4-neon', label: 'Gemini 4 Neon', kind: 'api' },
  { id: 'gemini-4-carbon', label: 'Gemini 4 Carbon', kind: 'api' },
  { id: 'gemini-3.8-flash', label: 'Gemini 3.8 Flash', kind: 'api' },
  { id: 'gemini-3.5-flash-lite', label: 'Gemini 3.5 Flash-Lite', kind: 'api' },
  { id: 'gpt-5-mini', label: 'ChatGPT (GPT-5 mini)', kind: 'api' },
  { id: 'claude-sonnet-4-5-20250929', label: 'Claude Sonnet 4.5', kind: 'api' },
  { id: 'deepseek-v4.1-flash', label: 'DeepSeek-V4.1-Flash', kind: 'api' },
  { id: 'cit-voice-local', label: 'CIT Voice Local', kind: 'local' },
  { id: 'offline-blueprint', label: 'Xưởng Thật Engine', kind: 'local' },
];

const listeners = new Set();

function loadState() {
  try {
    const raw = JSON.parse(localStorage.getItem(LS_ENERGY_KEY) || '{}');
    const now = Date.now();
    const cleaned = {};
    for (const [k, v] of Object.entries(raw)) {
      if (v && (!v.until || v.until > now)) cleaned[k] = v;
    }
    return cleaned;
  } catch {
    return {};
  }
}

let energyState = loadState();

function saveState() {
  try {
    localStorage.setItem(LS_ENERGY_KEY, JSON.stringify(energyState));
  } catch {
    // ignore
  }
}

function emit() {
  for (const cb of listeners) {
    try {
      cb(getEnergySnapshot());
    } catch {
      // ignore
    }
  }
}

export function onEnergyChange(cb) {
  if (typeof cb !== 'function') return () => {};
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function markModelQuotaExhausted(modelId, reason = 'Hết hạn mức (429)') {
  const id = String(modelId || '').trim();
  if (!id) return;
  energyState[id] = {
    energy: 0,
    usable: false,
    status: 'exhausted',
    reason,
    updatedAt: Date.now(),
    until: Date.now() + COOLDOWN_MS,
  };
  saveState();
  emit();
}

export function markModelHealthy(modelId, reason = 'Sẵn sàng') {
  const id = String(modelId || '').trim();
  if (!id) return;
  energyState[id] = {
    energy: 100,
    usable: true,
    status: 'ready',
    reason,
    updatedAt: Date.now(),
    until: 0,
  };
  saveState();
  emit();
}

export function markModelNearLimit(modelId, energy = 20, reason = 'Gần hết hạn mức') {
  const id = String(modelId || '').trim();
  if (!id) return;
  const pct = Math.max(5, Math.min(35, Math.round(Number(energy) || 20)));
  energyState[id] = {
    energy: pct,
    usable: true,
    status: 'warning',
    reason,
    updatedAt: Date.now(),
    until: Date.now() + COOLDOWN_MS,
  };
  saveState();
  emit();
}

export function consumeModelEnergy(modelId, step = 15) {
  const id = String(modelId || '').trim();
  if (!id) return null;
  const cur = energyState[id]?.energy ?? 100;
  const next = Math.max(10, cur - Math.max(1, Number(step) || 15));
  if (next <= 25) {
    markModelNearLimit(id, next, `Gần hết hạn mức (${next}%)`);
  } else {
    energyState[id] = {
      energy: next,
      usable: true,
      status: 'ready',
      reason: `Còn ${next}% năng lượng`,
      updatedAt: Date.now(),
      until: 0,
    };
    saveState();
    emit();
  }
  return next;
}

const FALLBACK_CHAIN = [
  'gemini-4-hydrogen',
  'gemini-3.8-flash',
  'gemini-3.5-flash-lite',
  'gemini-4-neon',
  'gemini-4-carbon',
  'deepseek-v4.1-flash',
  'gpt-5-mini',
  'claude-sonnet-4-5-20250929',
  'offline-blueprint',
];

let lastSwitchNotice = '';

export function getLastSwitchNotice() {
  return lastSwitchNotice;
}

export function pickNextHealthyModel(failedModelId, allowedIds = null) {
  const snap = getEnergySnapshot();
  const candidates = snap.filter((m) => {
    if (m.id === failedModelId) return false;
    if (!m.usable || m.energy <= 0) return false;
    if (Array.isArray(allowedIds) && allowedIds.length && !allowedIds.includes(m.id)) return false;
    return true;
  });
  for (const pref of FALLBACK_CHAIN) {
    const found = candidates.find((c) => c.id === pref);
    if (found) return found;
  }
  return candidates[0] || snap.find((m) => m.kind === 'local') || null;
}

export function autoSwitchOnQuotaExhausted(failedModelId, allowedIds = null) {
  markModelQuotaExhausted(failedModelId, 'Hết hạn mức (429)');
  const next = pickNextHealthyModel(failedModelId, allowedIds);
  if (next) {
    lastSwitchNotice = `Đã tự động chuyển từ ${failedModelId} → ${next.label} (${next.energy}%)`;
    emit();
  }
  return next;
}

export function getEnergySnapshot() {
  const now = Date.now();
  return TRACKED_MODELS.map((m) => {
    if (m.kind === 'local') {
      return { ...m, energy: 100, usable: true, status: 'ready', reason: 'Chạy cục bộ không tốn API' };
    }
    const rec = energyState[m.id];
    if (rec && (!rec.until || rec.until > now)) {
      return { ...m, ...rec };
    }
    return { ...m, energy: 100, usable: true, status: 'ready', reason: 'Khả dụng' };
  });
}

export function hasAnyExhaustedModel() {
  return getEnergySnapshot().some((m) => !m.usable);
}

export async function probeApiKeyEnergy(apiKey = '', keys = null) {
  const payload = keys && typeof keys === 'object' ? { apiKey, keys } : { apiKey };
  const res = await fetch('/api/factory/quota-probe', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (Array.isArray(data?.models)) {
    for (const m of data.models) {
      if (m.usable) markModelHealthy(m.id, m.reason || 'Khả dụng');
      else markModelQuotaExhausted(m.id, m.reason || 'Hết hạn mức');
    }
  }
  return data;
}

export function renderEnergyBarHtml(compact = false) {
  const list = getEnergySnapshot();
  const usableNames = list.filter((m) => m.usable).map((m) => m.label);
  const exhausted = list.filter((m) => !m.usable);
  const nearLimit = list.filter((m) => m.usable && m.energy <= 25);
  const rows = list
    .map((m) => {
      const cls = m.energy > 25 ? 'high' : m.energy > 0 ? 'mid' : 'low';
      const badge = !m.usable ? tr('Hết hạn mức', 'Exhausted') : m.energy <= 25 ? tr('Gần hết!', 'Low!') : tr('Dùng được', 'Usable');
      return `
        <div class="energy-row ${cls}">
          <span class="energy-name">${m.label}</span>
          <div class="energy-track"><div class="energy-fill ${cls}" style="width:${m.energy}%"></div></div>
          <span class="energy-pct">${m.energy}% • ${badge}</span>
        </div>`;
    })
    .join('');

  const headText = exhausted.length
    ? tr('⚠ Hết hạn mức — Đã tự động chuyển model dự phòng:', '⚠ Quota exhausted — Auto-switched to fallback model:')
    : nearLimit.length
      ? tr(`🟡 Cảnh báo: ${nearLimit.map((m) => m.label).join(', ')} gần hết hạn mức!`, `🟡 Warning: ${nearLimit.map((m) => m.label).join(', ')} nearly exhausted!`)
      : tr('⚡ Thanh năng lượng các mô hình khả dụng:', '⚡ Available Model Energy Bar:');

  return `
    <div class="energy-panel ${exhausted.length || nearLimit.length ? 'alert' : ''} ${compact ? 'compact' : ''}">
      <div class="energy-head">
        <strong>${headText}</strong>
        <button type="button" class="mini-ctrl-btn" data-probe-energy="1">${tr('🔄 Kiểm tra Key', '🔄 Check Key')}</button>
      </div>
      ${lastSwitchNotice ? `<div class="energy-switch-note">🔄 ${lastSwitchNotice}</div>` : ''}
      <div class="energy-usable-note">${tr('Đang dùng được:', 'Usable now:')} <strong>${usableNames.join(' • ')}</strong></div>
      <div class="energy-rows">${rows}</div>
    </div>
  `;
}
