// Multi-Provider API Key & Model Switcher (Gemini, OpenAI ChatGPT, Anthropic Claude, OpenRouter/Custom)
import { getEnergySnapshot } from './modelEnergy.js';
import { tr } from './i18n.js';

const LS_PROVIDER_KEY = 'mrt_ai_providers_v1';

export const MODEL_TIERS = {
  basic: {
    id: 'basic',
    label: 'Mô hình Cơ bản (Tác vụ thường, ngoài Antigravity)',
    preferredByProvider: {
      gemini: 'gemini-3.5-flash-lite',
      openai: 'gpt-5-nano',
      anthropic: 'claude-haiku-4-5-20251001',
      deepseek: 'deepseek-v4.1-flash',
      openrouter: 'openai/gpt-5-mini',
    },
  },
  analysis_design: {
    id: 'analysis_design',
    label: 'Phân tích & Thiết kế (Đúng mục đích yêu cầu)',
    preferredByProvider: {
      gemini: 'gemini-4-hydrogen',
      openai: 'gpt-5-mini',
      anthropic: 'claude-sonnet-4-5-20250929',
      deepseek: 'deepseek-v4.1-flash',
      openrouter: 'deepseek/deepseek-v4.1-flash',
    },
  },
  antigravity_code: {
    id: 'antigravity_code',
    label: 'Code chuyên sâu (Antigravity IDE)',
    preferredByProvider: {
      gemini: 'gemini-4-carbon',
      openai: 'gpt-5',
      anthropic: 'claude-opus-4-5-20251101',
      deepseek: 'deepseek-reasoner',
      openrouter: 'anthropic/claude-sonnet-4.5',
    },
  },
};

export const PROVIDER_CATALOG = {
  gemini: {
    id: 'gemini',
    label: 'Google Gemini (Gen 4 & 3.x)',
    defaultBaseUrl: 'https://generativelanguage.googleapis.com/v1beta',
    models: [
      { id: 'gemini-4-hydrogen', label: 'Gemini 4 Hydrogen (Mặc định đa năng • 1M ctx)' },
      { id: 'gemini-4-neon', label: 'Gemini 4 Neon (Frontier nhanh • Kỹ thuật & Tri thức)' },
      { id: 'gemini-4-carbon', label: 'Gemini 4 Carbon (Suy luận mạnh nhất • Agentic Code)' },
      { id: 'gemini-4-argon', label: 'Gemini 4 Argon (Luồng kéo dài • Tài chính/Pháp lý)' },
      { id: 'gemini-3.8-flash', label: 'Gemini 3.8 Flash (Cân bằng tốc độ & Agent)' },
      { id: 'gemini-3.5-flash-lite', label: 'Gemini 3.5 Flash-Lite (Cơ bản • Nhanh & Rẻ nhất)' },
      { id: 'gemini-nano-banana-2.1', label: 'Nano Banana 2.1 (Tạo & Sửa ảnh mặc định)' },
      { id: 'gemini-3-pro-image', label: 'Gemini 3 Pro Image (Ảnh Studio 4K)' },
      { id: 'gemini-omni-1.2-flash', label: 'Gemini Omni 1.2 Flash (Video 4K + Âm thanh)' },
      { id: 'gemini-3.8-live', label: 'Gemini 3.8 Live (Voice & Video Realtime <1s)' },
      { id: 'gemini-3.8-flash-tts', label: 'Gemini 3.8 Flash TTS (Giọng nói 130 ngôn ngữ)' },
    ],
  },
  openai: {
    id: 'openai',
    label: 'OpenAI (ChatGPT)',
    defaultBaseUrl: 'https://api.openai.com/v1',
    models: [
      { id: 'gpt-5-mini', label: 'GPT-5 mini (Mới • Nhanh)' },
      { id: 'gpt-5', label: 'GPT-5 (Mới • Toàn diện)' },
      { id: 'gpt-5-nano', label: 'GPT-5 nano (Cơ bản • Siêu rẻ)' },
      { id: 'gpt-4.1', label: 'GPT-4.1 (Ổn định)' },
      { id: 'o4-mini', label: 'o4-mini (Suy luận)' },
    ],
  },
  anthropic: {
    id: 'anthropic',
    label: 'Anthropic (Claude)',
    defaultBaseUrl: 'https://api.anthropic.com/v1',
    models: [
      { id: 'claude-sonnet-4-5-20250929', label: 'Claude Sonnet 4.5 (Mới • Code & UI)' },
      { id: 'claude-opus-4-5-20251101', label: 'Claude Opus 4.5 (Mới • Chuyên sâu)' },
      { id: 'claude-haiku-4-5-20251001', label: 'Claude Haiku 4.5 (Mới • Cơ bản)' },
      { id: 'claude-sonnet-4-20250514', label: 'Claude Sonnet 4' },
    ],
  },
  deepseek: {
    id: 'deepseek',
    label: 'DeepSeek (Official API)',
    defaultBaseUrl: 'https://api.deepseek.com/v1',
    models: [
      { id: 'deepseek-v4.1-flash', label: 'DeepSeek-V4.1-Flash (Mới • Nhanh & Mạnh)' },
      { id: 'deepseek-chat', label: 'DeepSeek V4 / Chat (deepseek-chat)' },
      { id: 'deepseek-reasoner', label: 'DeepSeek Reasoner (deepseek-reasoner)' },
    ],
  },
  openrouter: {
    id: 'openrouter',
    label: 'OpenRouter / Custom',
    defaultBaseUrl: 'https://openrouter.ai/api/v1',
    models: [
      { id: 'deepseek/deepseek-v4.1-flash', label: 'DeepSeek-V4.1-Flash (via OpenRouter)' },
      { id: 'deepseek/deepseek-chat', label: 'DeepSeek V4 (via OpenRouter)' },
      { id: 'deepseek/deepseek-r1', label: 'DeepSeek R1 (via OpenRouter)' },
      { id: 'qwen/qwen3-coder', label: 'Qwen 3 Coder (Mới)' },
      { id: 'anthropic/claude-sonnet-4.5', label: 'Claude Sonnet 4.5 (via OpenRouter)' },
      { id: 'openai/gpt-5-mini', label: 'GPT-5 mini (via OpenRouter)' },
    ],
  },
};

const listeners = new Set();

function readVoiceGeminiKey() {
  try {
    return JSON.parse(localStorage.getItem('mrt_cit_voice_cfg_v1') || '{}')?.geminiApiKey || '';
  } catch {
    return '';
  }
}

function syncVoiceGeminiKey(key) {
  try {
    const raw = JSON.parse(localStorage.getItem('mrt_cit_voice_cfg_v1') || '{}');
    raw.geminiApiKey = key || '';
    localStorage.setItem('mrt_cit_voice_cfg_v1', JSON.stringify(raw));
  } catch {
    // ignore
  }
}

export function getProviderConfig() {
  const fallback = {
    activeProvider: 'gemini',
    keys: {
      gemini: readVoiceGeminiKey(),
      openai: '',
      anthropic: '',
      deepseek: '',
      openrouter: '',
    },
    models: {
      gemini: 'gemini-4-hydrogen',
      openai: 'gpt-5-mini',
      anthropic: 'claude-sonnet-4-5-20250929',
      deepseek: 'deepseek-v4.1-flash',
      openrouter: 'deepseek/deepseek-v4.1-flash',
    },
    baseUrls: {
      gemini: PROVIDER_CATALOG.gemini.defaultBaseUrl,
      openai: PROVIDER_CATALOG.openai.defaultBaseUrl,
      anthropic: PROVIDER_CATALOG.anthropic.defaultBaseUrl,
      deepseek: PROVIDER_CATALOG.deepseek.defaultBaseUrl,
      openrouter: PROVIDER_CATALOG.openrouter.defaultBaseUrl,
    },
  };
  try {
    const saved = JSON.parse(localStorage.getItem(LS_PROVIDER_KEY) || '{}');
    const LEGACY_MAP = {
      'gemini-2.0-flash': 'gemini-4-hydrogen',
      'gemini-2.5-flash': 'gemini-4-hydrogen',
      'gemini-2.5-flash-lite': 'gemini-3.5-flash-lite',
      'gemini-2.5-pro': 'gemini-4-carbon',
      'gpt-4o-mini': 'gpt-5-mini',
      'gpt-4o': 'gpt-5',
      'o3-mini': 'o4-mini',
      'claude-3-5-haiku-latest': 'claude-haiku-4-5-20251001',
      'claude-3-7-sonnet-latest': 'claude-sonnet-4-5-20250929',
      'claude-sonnet-4-20250514': 'claude-sonnet-4-5-20250929',
      'deepseek-chat': 'deepseek-v4.1-flash',
    };
    const migratedModels = { ...fallback.models, ...(saved.models || {}) };
    for (const [k, v] of Object.entries(migratedModels)) {
      if (LEGACY_MAP[v]) migratedModels[k] = LEGACY_MAP[v];
    }
    return {
      activeProvider: PROVIDER_CATALOG[saved.activeProvider] ? saved.activeProvider : 'gemini',
      keys: { ...fallback.keys, ...(saved.keys || {}) },
      models: migratedModels,
      baseUrls: { ...fallback.baseUrls, ...(saved.baseUrls || {}) },
    };
  } catch {
    return fallback;
  }
}

export function getActiveApiConfig() {
  const cfg = getProviderConfig();
  const p = cfg.activeProvider;
  return {
    provider: p,
    providerLabel: PROVIDER_CATALOG[p]?.label || p,
    model: cfg.models[p] || PROVIDER_CATALOG[p]?.models?.[0]?.id || '',
    apiKey: cfg.keys[p] || '',
    baseUrl: cfg.baseUrls[p] || PROVIDER_CATALOG[p]?.defaultBaseUrl || '',
  };
}

/**
 * Chọn model đúng vai trò:
 * - 'basic': tác vụ thường ngoài Antigravity (tóm tắt, chat nhanh, giọng nói) -> model cơ bản, tiết kiệm
 * - 'analysis_design': phân tích & thiết kế -> chọn theo độ phức tạp & mục đích yêu cầu
 * - 'antigravity_code': code chuyên sâu trên Antigravity -> model mạnh nhất
 * Tự động chuyển đổi sang model/nhà cung cấp khác nếu model chính hết hạn mức.
 */
export function resolveModelForTask({ taskType = 'basic', description = '', platforms = [] } = {}) {
  const cfg = getProviderConfig();
  const snap = getEnergySnapshot();
  const activeProv = cfg.activeProvider;

  const isComplexReq =
    String(description || '').length > 180 ||
    (Array.isArray(platforms) && platforms.length >= 3) ||
    /erp|ai|rag|crm|thanh toan|dong bo|realtime|kien truc/i.test(String(description || ''));

  let effectiveTier = taskType;
  if (taskType === 'analysis_design' && isComplexReq) {
    effectiveTier = 'antigravity_code';
  }

  const tierDef = MODEL_TIERS[effectiveTier] || MODEL_TIERS.basic;
  const preferredModel = tierDef.preferredByProvider[activeProv] || cfg.models[activeProv] || 'gemini-2.5-flash-lite';

  const isUsable = (modelId) => {
    const rec = snap.find((m) => m.id === modelId);
    return !rec || (rec.usable && rec.energy > 0);
  };

  if (cfg.keys[activeProv] && isUsable(preferredModel)) {
    return {
      provider: activeProv,
      providerLabel: PROVIDER_CATALOG[activeProv]?.label || activeProv,
      model: preferredModel,
      apiKey: cfg.keys[activeProv],
      baseUrl: cfg.baseUrls[activeProv] || PROVIDER_CATALOG[activeProv]?.defaultBaseUrl || '',
      tier: taskType,
      tierLabel: MODEL_TIERS[taskType]?.label || MODEL_TIERS.basic.label,
      autoSwitched: false,
    };
  }

  // Tự chuyển đổi sang model hoặc nhà cung cấp khác còn hạn mức & có API Key
  const providerOrder = [activeProv, 'deepseek', 'gemini', 'openai', 'anthropic', 'openrouter'];
  for (const p of providerOrder) {
    const key = cfg.keys[p];
    if (!key) continue;
    const candModel = MODEL_TIERS[taskType]?.preferredByProvider?.[p] || cfg.models[p];
    if (candModel && isUsable(candModel)) {
      return {
        provider: p,
        providerLabel: PROVIDER_CATALOG[p]?.label || p,
        model: candModel,
        apiKey: key,
        baseUrl: cfg.baseUrls[p] || PROVIDER_CATALOG[p]?.defaultBaseUrl || '',
        tier: taskType,
        tierLabel: MODEL_TIERS[taskType]?.label || MODEL_TIERS.basic.label,
        autoSwitched: p !== activeProv || candModel !== preferredModel,
      };
    }
  }

  return {
    provider: activeProv,
    providerLabel: PROVIDER_CATALOG[activeProv]?.label || activeProv,
    model: preferredModel,
    apiKey: cfg.keys[activeProv] || '',
    baseUrl: cfg.baseUrls[activeProv] || PROVIDER_CATALOG[activeProv]?.defaultBaseUrl || '',
    tier: taskType,
    tierLabel: MODEL_TIERS[taskType]?.label || MODEL_TIERS.basic.label,
    autoSwitched: false,
  };
}

export function saveProviderConfig(patch = {}) {
  const cur = getProviderConfig();
  const next = {
    activeProvider: patch.activeProvider || cur.activeProvider,
    keys: { ...cur.keys, ...(patch.keys || {}) },
    models: { ...cur.models, ...(patch.models || {}) },
    baseUrls: { ...cur.baseUrls, ...(patch.baseUrls || {}) },
  };
  try {
    localStorage.setItem(LS_PROVIDER_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  if (typeof next.keys.gemini === 'string') {
    syncVoiceGeminiKey(next.keys.gemini);
  }
  for (const cb of listeners) {
    try {
      cb(getActiveApiConfig(), next);
    } catch {
      // ignore
    }
  }
  return next;
}

export function onProviderConfigChange(cb) {
  if (typeof cb !== 'function') return () => {};
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function renderProviderSwitcherHtml() {
  const cfg = getProviderConfig();
  const p = cfg.activeProvider;
  const spec = PROVIDER_CATALOG[p] || PROVIDER_CATALOG.gemini;
  const curModel = cfg.models[p] || spec.models[0]?.id || '';
  const curKey = cfg.keys[p] || '';
  const curBase = cfg.baseUrls[p] || spec.defaultBaseUrl;

  const provOpts = Object.values(PROVIDER_CATALOG)
    .map((item) => `<option value="${item.id}" ${item.id === p ? 'selected' : ''}>${item.label}</option>`)
    .join('');

  const modelOpts = spec.models
    .map((m) => `<option value="${m.id}" ${m.id === curModel ? 'selected' : ''}>${m.label}</option>`)
    .join('');

  const basicM = MODEL_TIERS.basic.preferredByProvider[p];
  const designM = MODEL_TIERS.analysis_design.preferredByProvider[p];
  const codeM = MODEL_TIERS.antigravity_code.preferredByProvider[p];

  return `
    <div class="api-prov-box">
      <div class="api-prov-head">
        <strong>${tr('🔑 Đổi Nhà cung cấp & Phân luồng Model (ChatGPT • Claude • Gemini • DeepSeek)', '🔑 Switch AI Provider & Model Tiers (ChatGPT • Claude • Gemini • DeepSeek)')}</strong>
        <span class="api-prov-pill">${spec.label}: <b>${curModel}</b></span>
      </div>
      <div class="api-tier-strip">
        <span>🟢 ${tr('Cơ bản (ngoài Antigravity):', 'Basic (non-Antigravity):')} <b>${basicM}</b></span>
        <span>🔵 ${tr('Phân tích & Thiết kế:', 'Analysis & Design:')} <b>${designM}</b></span>
        <span>🟣 ${tr('Code Antigravity:', 'Antigravity Code:')} <b>${codeM}</b></span>
      </div>
      <div class="api-prov-grid">
        <label class="api-prov-field">
          <span>${tr('Nhà cung cấp AI', 'AI Provider')}</span>
          <select data-prov-select="1">${provOpts}</select>
        </label>
        <label class="api-prov-field">
          <span>${tr('Model mặc định', 'Default Model')}</span>
          <select data-prov-model="1">${modelOpts}</select>
        </label>
        <label class="api-prov-field">
          <span>${tr('Hoặc nhập tên Model tùy chỉnh', 'Or Custom Model ID')}</span>
          <input type="text" data-prov-custom-model="1" value="${curModel}" placeholder="gpt-5-mini, claude-sonnet-4-5..." />
        </label>
        <label class="api-prov-field">
          <span>API Key (${spec.label})</span>
          <input type="password" data-prov-key="1" value="${curKey}" placeholder="${tr('Dán API Key (sk-... / AIza... / sk-ant-...)', 'Paste API Key (sk-... / AIza... / sk-ant-...)')}" autocomplete="off" />
        </label>
        ${
          p === 'openrouter'
            ? `<label class="api-prov-field api-prov-span2">
                <span>Base URL (OpenAI-compatible)</span>
                <input type="url" data-prov-base="1" value="${curBase}" placeholder="https://openrouter.ai/api/v1" />
              </label>`
            : ''
        }
      </div>
      <div class="api-prov-actions">
        <button type="button" class="mini-ctrl-btn send-btn" data-prov-save="1">${tr('💾 Lưu & Dùng Model này', '💾 Save & Use Model')}</button>
        <span class="api-prov-msg" data-prov-msg="1">${curKey ? tr('✓ Đã cấu hình Key', '✓ Key configured') : tr('Chưa nhập Key — dùng Engine Offline dự phòng', 'No Key — using Offline fallback engine')}</span>
      </div>
    </div>
  `;
}

export function bindProviderSwitcher(rootEl, onUpdated) {
  if (!rootEl) return;
  const provSel = rootEl.querySelector('[data-prov-select]');
  const modelSel = rootEl.querySelector('[data-prov-model]');
  const customInput = rootEl.querySelector('[data-prov-custom-model]');
  const keyInput = rootEl.querySelector('[data-prov-key]');
  const baseInput = rootEl.querySelector('[data-prov-base]');
  const saveBtn = rootEl.querySelector('[data-prov-save]');
  const msgEl = rootEl.querySelector('[data-prov-msg]');

  const detectProviderByKey = (rawKey, currentProv) => {
    const k = String(rawKey || '').trim();
    if (!k) return null;
    if (k.startsWith('AIza')) return 'gemini';
    if (k.startsWith('sk-ant-')) return 'anthropic';
    if (k.startsWith('sk-or-')) return 'openrouter';
    if (k.startsWith('sk-') && currentProv === 'gemini') return 'deepseek';
    return null;
  };

  provSel?.addEventListener('change', () => {
    saveProviderConfig({ activeProvider: provSel.value });
    onUpdated?.();
  });

  modelSel?.addEventListener('change', () => {
    if (customInput) customInput.value = modelSel.value;
  });

  keyInput?.addEventListener('input', () => {
    const curProv = provSel?.value || 'gemini';
    const detected = detectProviderByKey(keyInput.value, curProv);
    if (detected && detected !== curProv) {
      saveProviderConfig({ activeProvider: detected, keys: { [detected]: keyInput.value.trim() } });
      onUpdated?.();
    }
  });

  saveBtn?.addEventListener('click', () => {
    let p = provSel?.value || 'gemini';
    const key = (keyInput?.value || '').trim();
    const detected = detectProviderByKey(key, p);
    if (detected) p = detected;
    const mdl = (customInput?.value || modelSel?.value || PROVIDER_CATALOG[p]?.models?.[0]?.id || '').trim();
    const base = (baseInput?.value || PROVIDER_CATALOG[p]?.defaultBaseUrl || '').trim();
    saveProviderConfig({
      activeProvider: p,
      models: { [p]: mdl },
      keys: { [p]: key },
      baseUrls: { [p]: base },
    });
    if (msgEl) msgEl.textContent = `✓ Đã lưu ${PROVIDER_CATALOG[p]?.label || p} (${mdl})`;
    onUpdated?.();
  });
}
