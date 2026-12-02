import {
  toBrowserSlug,
  listBrowserProjects,
  scaffoldBrowserProject,
  buildBrowserProject,
  getBrowserOutputRecord,
  openBrowserOutputPreview,
  generateStandaloneWebAppHtml,
} from './browserBuilder.js';
import {
  getCloudConfig,
  listCloudReleases,
} from './cloudBuilder.js';
import { LOCAL_ONLY, LOCAL_ONLY_MSG } from './localOnly.js';

const FACTORY_CFG_KEY = 'mrt_factory_remote_cfg_v1';

const DEFAULT_FACTORY_CFG = {
  mode: 'auto', // 'auto' | 'cloud' | 'browser' | 'remote'
  remoteUrl: '',
  apiKey: '',
};

function normalizeBaseUrl(raw) {
  return String(raw || '').trim().replace(/\/+$/, '');
}

function isLocalHostEnv() {
  if (typeof window === 'undefined') return true;
  if (window.__MRT_WEB_ENGINE__) return true; // Web Engine trả lời các /api/factory/* ngay trong trình duyệt
  const h = String(window.location.hostname || '').toLowerCase();
  return h === 'localhost' || h === '127.0.0.1' || h === '[::1]';
}

let autoDetectedBaseUrl = '';
let activeEngineCache = 'auto';

export function getFactoryConfig() {
  if (typeof localStorage === 'undefined') return { ...DEFAULT_FACTORY_CFG };
  try {
    const raw = localStorage.getItem(FACTORY_CFG_KEY);
    const c = raw ? { ...DEFAULT_FACTORY_CFG, ...JSON.parse(raw) } : { ...DEFAULT_FACTORY_CFG };
    if (LOCAL_ONLY && c.mode === 'cloud') c.mode = 'auto';
    return c;
  } catch {
    return { ...DEFAULT_FACTORY_CFG };
  }
}

export function setFactoryConfig(patch = {}) {
  const next = {
    ...getFactoryConfig(),
    ...patch,
  };
  next.remoteUrl = normalizeBaseUrl(next.remoteUrl);
  if (next.remoteUrl) {
    autoDetectedBaseUrl = '';
  }
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(FACTORY_CFG_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota issues
    }
  }
  return next;
}

export function getEffectiveServerBaseUrl() {
  const configured = normalizeBaseUrl(getFactoryConfig().remoteUrl);
  if (configured) return configured;
  return autoDetectedBaseUrl || '';
}

export function getActiveFactoryEngine() {
  return activeEngineCache;
}

export function resolveFactoryAssetUrl(relUrl) {
  if (!relUrl) return '';
  if (/^https?:\/\//i.test(relUrl)) return relUrl;
  if (typeof window !== 'undefined' && window.__MRT_WEB_ENGINE__) return new URL(String(relUrl).replace(/^\//, ''), window.location.href).href;
  const base = getEffectiveServerBaseUrl();
  return base ? `${base}${relUrl}` : `${window.location.origin}${relUrl}`;
}

async function apiRequest(routePath, options = {}) {
  const cfg = getFactoryConfig();
  const base = normalizeBaseUrl(options.baseUrlOverride ?? getEffectiveServerBaseUrl());
  const url = base ? `${base}${routePath}` : routePath;
  const headers = {
    'Content-Type': 'application/json',
    ...(cfg.apiKey ? { 'X-MRT-Factory-Key': cfg.apiKey } : {}),
    ...(options.headers || {}),
  };

  let controller = null;
  let timer = null;
  if (options.timeoutMs && typeof AbortController !== 'undefined') {
    controller = new AbortController();
    timer = setTimeout(() => controller.abort(), options.timeoutMs);
  }

  try {
    const res = await fetch(url, {
      ...options,
      headers,
      signal: controller ? controller.signal : options.signal,
    });
    const text = await res.text();
    let data = {};
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      throw new Error(`HTTP ${res.status} (không phải JSON — đang ở web tĩnh hoặc sai URL)`);
    }
    if (!res.ok || data.ok === false) {
      throw new Error(data.error || `HTTP ${res.status}`);
    }
    return data;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function isRemoteConfigured() {
  return Boolean(normalizeBaseUrl(getFactoryConfig().remoteUrl));
}

export async function fetchFactoryStatus({ allowAutoRecover = false } = {}) {
  let cfg = getFactoryConfig();
  if (cfg.mode === 'cloud' && !LOCAL_ONLY) {
    activeEngineCache = 'cloud';
    return {
      engineMode: 'cloud',
      selectedModeValue: 'cloud',
      cloudReady: true,
      isRemote: false,
      connectionLabel: 'GitHub Cloud Build (.APK/.EXE)',
      projectsDir: 'github://actions/releases',
    };
  }
  if (cfg.mode === 'browser') {
    activeEngineCache = 'browser';
    return {
      engineMode: 'browser',
      selectedModeValue: 'browser',
      browserReady: true,
      isRemote: false,
      connectionLabel: 'Web Builder (Trình duyệt 24/7)',
      projectsDir: 'browser://localStorage',
    };
  }

  // 1. Try current origin (if localhost) or explicit remoteUrl
  if (isLocalHostEnv() || isRemoteConfigured()) {
    try {
      const status = await apiRequest('/api/factory/status', { timeoutMs: 2800 });
      activeEngineCache = 'server';
      return {
        ...status,
        engineMode: 'server',
        selectedModeValue: cfg.mode === 'remote' ? 'remote' : 'auto',
        isRemote: isRemoteConfigured(),
        connectionLabel: window.__MRT_WEB_ENGINE__ ? 'Web Engine (chạy trong trình duyệt)' : isRemoteConfigured() ? 'Tunnel Server (.APK/.EXE)' : 'PC Local (localhost:5173)',
      };
    } catch (err) {
      if (cfg.mode === 'remote' && !allowAutoRecover) {
        activeEngineCache = 'offline';
        throw err;
      }
      if (cfg.mode === 'remote' && allowAutoRecover) {
        cfg = setFactoryConfig({ mode: 'auto' });
      }
    }
  }

  // 2. From external HTTPS web (e.g., nguyenthanhazt.tech), auto-probe PC Local (localhost:5173)
  if (!isLocalHostEnv() && !isRemoteConfigured()) {
    for (const localBase of ['http://localhost:5173', 'http://127.0.0.1:5173']) {
      try {
        const status = await apiRequest('/api/factory/status', {
          baseUrlOverride: localBase,
          timeoutMs: 1200,
        });
        autoDetectedBaseUrl = localBase;
        activeEngineCache = 'server';
        return {
          ...status,
          engineMode: 'server',
          selectedModeValue: 'auto',
          isRemote: false,
          isLocalBridge: true,
          connectionLabel: `PC Local (${localBase})`,
        };
      } catch {
        // Local PC bridge not running or blocked
      }
    }
    autoDetectedBaseUrl = '';
  }

  // 3. Auto-upgrade to GitHub Cloud Build if user already saved a GitHub Token
  const cloudCfg = getCloudConfig();
  if (cloudCfg.token && !LOCAL_ONLY) {
    activeEngineCache = 'cloud';
    return {
      engineMode: 'cloud',
      selectedModeValue: 'auto',
      cloudReady: true,
      isRemote: false,
      connectionLabel: `Cloud Build (${cloudCfg.repo})`,
      projectsDir: 'github://actions/releases',
    };
  }

  // 4. Always-available Browser Web App Builder fallback
  activeEngineCache = 'browser';
  return {
    engineMode: 'browser',
    selectedModeValue: 'auto',
    browserReady: true,
    isRemote: false,
    connectionLabel: 'Web Builder (Trình duyệt 24/7)',
    projectsDir: 'browser://localStorage',
  };
}

const AI_WEBAPP_LS_KEY = 'mrt_ai_webapp_v1';

/**
 * Lưu file HTML Web do AI sinh ra thành ui-preview/index.html của dự án.
 * Ưu tiên ghi qua Web Engine / máy chủ (để /preview/<slug>/ phục vụ bản thật);
 * nếu không có máy chủ thì lưu vào localStorage của trình duyệt này.
 */
export async function saveAiWebAppHtml({ slug, html, source = 'ai' }) {
  const cleanSlug = String(slug || '').toLowerCase();
  if (!/^[a-z0-9][a-z0-9-_]{0,60}$/.test(cleanSlug)) {
    throw new Error('Slug dự án không hợp lệ');
  }
  try {
    const res = await apiRequest('/api/factory/ai-webapp', {
      method: 'POST',
      body: JSON.stringify({ slug: cleanSlug, html, source }),
      timeoutMs: 8000,
    });
    return { ok: true, stored: 'project', bytes: res.bytes || 0 };
  } catch (err) {
    // Không có Web Engine / máy chủ: lưu local để vẫn xem trước được trong phiên này.
    try {
      const store = JSON.parse(localStorage.getItem(AI_WEBAPP_LS_KEY) || '{}');
      store[cleanSlug] = { html, at: Date.now(), source };
      localStorage.setItem(AI_WEBAPP_LS_KEY, JSON.stringify(store));
      return { ok: true, stored: 'local', bytes: new TextEncoder().encode(html).length };
    } catch {
      throw err;
    }
  }
}

export function getAiWebAppHtmlLocal(slug) {
  try {
    const store = JSON.parse(localStorage.getItem(AI_WEBAPP_LS_KEY) || '{}');
    return store[String(slug || '').toLowerCase()]?.html || '';
  } catch {
    return '';
  }
}

export async function fetchFactoryProjects() {
  const cfg = getFactoryConfig();
  if (!LOCAL_ONLY && (activeEngineCache === 'cloud' || cfg.mode === 'cloud')) {
    const projects = await listCloudReleases().catch(() => []);
    return { projects, engineMode: 'cloud' };
  }
  if (activeEngineCache === 'browser' || cfg.mode === 'browser') {
    const localBrowser = listBrowserProjects();
    if (localBrowser.length > 0) {
      return { projects: localBrowser, engineMode: 'browser' };
    }
    const cloudSamples = await listCloudReleases().catch(() => []);
    return { projects: cloudSamples, engineMode: 'browser' };
  }
  try {
    return await apiRequest('/api/factory/projects', { timeoutMs: 3500 });
  } catch (err) {
    if (cfg.mode === 'remote') throw err;
    activeEngineCache = 'browser';
    return { projects: listBrowserProjects(), engineMode: 'browser' };
  }
}

export async function scaffoldRealProject(payload) {
  const cfg = getFactoryConfig();
  if (cfg.mode === 'browser' || activeEngineCache === 'browser') {
    return { ...scaffoldBrowserProject(payload), engineMode: 'browser' };
  }
  try {
    const res = await apiRequest('/api/factory/scaffold', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    activeEngineCache = 'server';
    return res;
  } catch (err) {
    if (cfg.mode === 'remote') throw err;
    activeEngineCache = 'browser';
    return { ...scaffoldBrowserProject(payload), engineMode: 'browser' };
  }
}

export async function buildRealProject(slug) {
  const cfg = getFactoryConfig();
  if (cfg.mode === 'browser' || activeEngineCache === 'browser') {
    return { ...buildBrowserProject(slug), engineMode: 'browser' };
  }
  try {
    const res = await apiRequest('/api/factory/build', {
      method: 'POST',
      body: JSON.stringify({ slug }),
    });
    activeEngineCache = 'server';
    return res;
  } catch (err) {
    if (cfg.mode === 'remote') throw err;
    activeEngineCache = 'browser';
    // Ensure metadata exists in browser store if scaffold missed it
    const existing = listBrowserProjects().find((p) => p.slug === slug);
    if (!existing) {
      scaffoldBrowserProject({ name: slug });
    }
    return { ...buildBrowserProject(slug), engineMode: 'browser' };
  }
}

export function pushRealProjectToGithub({ slug, visibility = 'private', repoName = null }) {
  if (LOCAL_ONLY) return Promise.reject(new Error(LOCAL_ONLY_MSG));
  return apiRequest('/api/factory/github-push', {
    method: 'POST',
    body: JSON.stringify({ slug, visibility, repoName }),
  });
}

export function openRealProjectFolder(slug) {
  return apiRequest('/api/factory/open-folder', {
    method: 'POST',
    body: JSON.stringify({ slug }),
  });
}

export async function launchRealProjectTest({ slug, platform }) {
  const cfg = getFactoryConfig();
  if (cfg.mode === 'browser' || activeEngineCache === 'browser') {
    openBrowserOutputPreview(slug, platform);
    return {
      ok: true,
      action: 'browser_blob',
      message: 'Đã mở bản Web App chạy thử từ trình duyệt.',
    };
  }
  return apiRequest('/api/factory/launch-test', {
    method: 'POST',
    body: JSON.stringify({ slug, platform }),
  });
}

/**
 * Dispatch Cloud Build via local/tunnel PC bridge (`gh workflow run`) so Cloud Build
 * works from a local browser or paired HTTPS page without requiring a GitHub PAT.
 */
export async function dispatchCloudViaLocalBridge(payload) {
  if (LOCAL_ONLY) throw new Error(LOCAL_ONLY_MSG);
  if (isLocalHostEnv() || isRemoteConfigured() || getEffectiveServerBaseUrl()) {
    return apiRequest('/api/factory/cloud-dispatch', {
      method: 'POST',
      body: JSON.stringify(payload),
      timeoutMs: 25000,
    });
  }

  let lastErr = null;
  for (const localBase of ['http://localhost:5173', 'http://127.0.0.1:5173']) {
    try {
      const res = await apiRequest('/api/factory/cloud-dispatch', {
        method: 'POST',
        baseUrlOverride: localBase,
        body: JSON.stringify(payload),
        timeoutMs: 15000,
      });
      autoDetectedBaseUrl = localBase;
      return res;
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error('Không kết nối được cầu nối PC Local (localhost:5173).');
}

function buildClientFallbackBlueprint(payload = {}) {
  const name = String(payload.name || 'MRT Smart App').trim();
  const description = String(payload.description || name).trim();
  const platforms = Array.isArray(payload.platforms) && payload.platforms.length ? payload.platforms : ['android', 'windows'];
  const prev = payload.previousBlueprint || null;
  const revNote = String(payload.revisionNote || '').trim();
  const revNum = revNote ? (Number(prev?.revisionNumber) || 1) + 1 : Number(prev?.revisionNumber) || 1;
  const clauses = description
    .split(/[\n.;•+|]+|\s*[-–—]\s+|,\s+|\s+(?:và|gồm|bao gồm|kèm|hỗ trợ|với)\s+/i)
    .map((s) => s.trim())
    .filter((s) => s.length >= 4 && s.length <= 120)
    .slice(0, 5);
  const defaultScreens =
    clauses.length >= 2
      ? clauses.slice(0, 4).map((c, i) => `${i + 1}. ${c.slice(0, 48)}`)
      : [`Không gian chính: ${name}`, 'Quản lý Dữ liệu & Tác vụ', 'Cấu hình & Xuất dữ liệu'];
  const prevUi = prev?.uiSpec || { theme: 'dark', accentColor: '#38bdf8', layoutMode: 'standard', screens: [], extraFeatures: [], extraControls: [] };
  const nextUi = {
    ...prevUi,
    screens: prevUi.screens?.length ? [...prevUi.screens] : defaultScreens,
    extraFeatures: [...(prevUi.extraFeatures || [])],
    extraControls: [...(prevUi.extraControls || [])],
  };
  if (revNote) {
    if (/sáng|trắng|light/i.test(revNote)) nextUi.theme = 'light';
    if (/tối|đêm|dark/i.test(revNote)) nextUi.theme = 'dark';
    nextUi.extraFeatures.push(revNote);
  }
  const requirementTrace = clauses.map((c, idx) => ({
    id: `clause-${idx + 1}`,
    label: c,
    screen: nextUi.screens[idx % nextUi.screens.length] || 'Màn hình chính',
  }));
  return {
    analyzedAt: new Date().toISOString(),
    // Mẫu cục bộ trong trình duyệt: KHÔNG gọi model AI ngoài. Ghi rõ để
    // Terminal không ghi sai tên model khi bước phân tích chạy offline.
    analysisSource: 'client-fallback',
    analysisProvider: '',
    analysisModel: '',
    analystAgent: { code: 'AGENT-BA-02', name: 'Minh Thư', role: 'Business Analyst AI' },
    architectAgent: { code: 'AGENT-ARC-04', name: 'Huy Hoàng', role: 'Solution Architect AI' },
    uxAgent: { code: 'AGENT-UX-03', name: 'Quốc Anh', role: 'UX/UI Designer AI' },
    domain: 'smart_workspace',
    domainLabel: name,
    problemSummary: `Phân tích & xây dựng "${name}" (${platforms.map((p) => p.toUpperCase()).join(' + ')}) bám sát yêu cầu: ${description}.`,
    programmingDirection: [
      `Yêu cầu gốc cần bám sát: "${description.slice(0, 160)}".`,
      ...(clauses.length
        ? [`Tổ chức chức năng theo đúng ${clauses.length} ý chính: ${clauses.join(' • ')}.`]
        : ['Chuẩn hóa mô hình dữ liệu & nghiệp vụ cốt lõi theo yêu cầu.']),
      'Dựng giao diện tương tác trực quan, hỗ trợ desktop & mobile.',
      'Lưu trữ trạng thái cục bộ & kiểm thử nghiệm thu trước khi đóng gói.',
      ...(revNote ? [`[Chỉnh sửa #${revNum}] ${revNote}`] : []),
    ],
    requirementTrace,
    modules: [
      { name: 'Core Logic', owner: 'AGENT-TL-05 Tuấn Kiệt', detail: `Xử lý nghiệp vụ "${name}"` },
      { name: 'Interactive UI', owner: 'AGENT-UX-03 Quốc Anh', detail: 'Giao diện đáp ứng đa thiết bị' },
    ],
    uiSpec: nextUi,
    revisionNumber: revNum,
    revisionSummary: revNote || 'Phân tích yêu cầu ban đầu',
    revisionHistory: [
      ...(prev?.revisionHistory || []),
      { revision: revNum, at: new Date().toISOString(), note: revNote || 'Khởi tạo', summary: revNote || 'Phân tích yêu cầu ban đầu' },
    ],
  };
}

export async function analyzeRealRequirement(payload) {
  const cfg = getFactoryConfig();
  if (cfg.mode === 'browser' || activeEngineCache === 'browser') {
    const bp = buildClientFallbackBlueprint(payload);
    return { ok: true, slug: toBrowserSlug(payload.name), blueprint: bp, analyzedAt: bp.analyzedAt, analysisSource: 'client-fallback', analysisProvider: '', analysisModel: '', logs: [`[AI-ANALYST] Đã phân tích "${payload.name}" (Browser Mode)`] };
  }
  try {
    const res = await apiRequest('/api/factory/analyze', {
      method: 'POST',
      body: JSON.stringify(payload),
      timeoutMs: 12000,
    });
    return {
      ...res,
      analysisSource: res.analysisSource || res.blueprint?.analysisSource || 'rule-based',
      analysisProvider: res.analysisProvider || res.blueprint?.analysisProvider || '',
      analysisModel: res.analysisModel || res.blueprint?.analysisModel || '',
    };
  } catch (err) {
    if (cfg.mode === 'remote') throw err;
    const bp = buildClientFallbackBlueprint(payload);
    return { ok: true, slug: toBrowserSlug(payload.name), blueprint: bp, analyzedAt: bp.analyzedAt, analysisSource: 'client-fallback', analysisProvider: '', analysisModel: '', logs: [`[AI-ANALYST] Phân tích dự phòng: ${err.message}`] };
  }
}

export async function fetchRealProjectCodeBundle(slug) {
  const cfg = getFactoryConfig();
  if (cfg.mode === 'browser' || activeEngineCache === 'browser') {
    const proj = listBrowserProjects().find((p) => p.slug === slug);
    const out = getBrowserOutputRecord(slug, 'web');
    const html = out?.content || (proj ? generateStandaloneWebAppHtml(proj) : '');
    return {
      ok: true,
      slug,
      meta: proj || { name: slug, slug, platforms: ['web'] },
      blueprint: buildClientFallbackBlueprint(proj || { name: slug }),
      previewUrl: '',
      previewHtml: html,
      files: html
        ? [{ path: `${slug}-app.html`, platform: 'web', language: 'html', lineCount: html.split('\n').length, excerpt: html.split('\n').slice(0, 20).join('\n'), content: html }]
        : [],
    };
  }
  return apiRequest(`/api/factory/code-bundle?slug=${encodeURIComponent(slug)}`, { timeoutMs: 8000 });
}

export async function reviseRealProject(payload) {
  const cfg = getFactoryConfig();
  if (cfg.mode === 'browser' || activeEngineCache === 'browser') {
    const existing = listBrowserProjects().find((p) => p.slug === payload.slug);
    const nextDesc = `${existing?.description || payload.slug}\n[Chỉnh sửa]: ${payload.feedback}`;
    const scaf = scaffoldBrowserProject({
      name: existing?.name || payload.slug,
      platforms: existing?.platforms || ['web'],
      description: nextDesc,
      warrantyMonths: existing?.warrantyMonths || 24,
    });
    const built = buildBrowserProject(scaf.slug);
    const html = built.outputs?.[0]?.content || '';
    const bp = buildClientFallbackBlueprint({ ...existing, description: nextDesc, revisionNote: payload.feedback });
    return {
      ok: true,
      slug: scaf.slug,
      blueprint: bp,
      buildResult: built,
      previewHtml: html,
      files: [{ path: `${scaf.slug}-app.html`, platform: 'web', language: 'html', lineCount: html.split('\n').length, excerpt: html.split('\n').slice(0, 20).join('\n'), content: html }],
      logs: [`[AI-REVISE] Đã cập nhật bản Web Builder theo góp ý: "${payload.feedback}"`],
      meta: built.meta,
    };
  }
  return apiRequest('/api/factory/revise', {
    method: 'POST',
    body: JSON.stringify(payload),
    timeoutMs: 240000,
  });
}

export async function consolidateRealProject(payload) {
  const cfg = getFactoryConfig();
  if (cfg.mode === 'browser' || activeEngineCache === 'browser') {
    const bundleData = await fetchRealProjectCodeBundle(payload.slug);
    return {
      ok: true,
      slug: payload.slug,
      bundle: {
        projectName: bundleData.meta?.name || payload.slug,
        slug: payload.slug,
        revision: bundleData.blueprint?.revisionNumber || 1,
        approvedAt: new Date().toISOString(),
        files: bundleData.files || [],
      },
      antigravityPrompt: `Mở dự án "${bundleData.meta?.name || payload.slug}" trên Antigravity và tiếp tục hoàn thiện mã nguồn.`,
      logs: ['[LEADER-MRT] Đã tổng hợp giao diện & mã nguồn (Browser Mode) vào Phòng Code.'],
    };
  }
  return apiRequest('/api/factory/consolidate', {
    method: 'POST',
    body: JSON.stringify(payload),
    timeoutMs: 15000,
  });
}

export async function openRealProjectInAntigravity(slug) {
  const cfg = getFactoryConfig();
  if (cfg.mode === 'browser' || activeEngineCache === 'browser') {
    return {
      ok: true,
      launched: false,
      projectDir: `browser://${slug}`,
      antigravityPrompt: `Hãy tạo & mở thư mục dự án "${slug}" trong Antigravity IDE để tiếp tục phát triển.`,
      message: 'Đang chạy trên Trình duyệt — đã chuẩn bị Prompt để dán vào Antigravity IDE.',
    };
  }
  return apiRequest('/api/factory/open-antigravity', {
    method: 'POST',
    body: JSON.stringify({ slug }),
    timeoutMs: 10000,
  });
}

/**
 * Send a customisation prompt to ONE specific AI agent.
 * The UX/UI agent (AGENT-UX-03) returns a rebuilt interactive preview immediately.
 * Needs the PC Local / Tunnel factory server (the analysis blueprint lives on disk there).
 */
export async function sendAgentPrompt({ slug, agentId, prompt }) {
  const cfg = getFactoryConfig();
  if (cfg.mode === 'browser' || cfg.mode === 'cloud' || activeEngineCache === 'browser' || activeEngineCache === 'cloud') {
    throw new Error('Prompt cho từng AI Agent cần chế độ PC Local / Tunnel (đang ở chế độ Trình duyệt/Cloud).');
  }
  return apiRequest('/api/factory/agent-prompt', {
    method: 'POST',
    body: JSON.stringify({ slug, agentId, prompt }),
    timeoutMs: 15000,
  });
}
