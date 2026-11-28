import {
  listBrowserProjects,
  scaffoldBrowserProject,
  buildBrowserProject,
  openBrowserOutputPreview,
} from './browserBuilder.js';
import {
  getCloudConfig,
  listCloudReleases,
} from './cloudBuilder.js';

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
  const h = String(window.location.hostname || '').toLowerCase();
  return h === 'localhost' || h === '127.0.0.1' || h === '[::1]';
}

let autoDetectedBaseUrl = '';
let activeEngineCache = 'auto';

export function getFactoryConfig() {
  if (typeof localStorage === 'undefined') return { ...DEFAULT_FACTORY_CFG };
  try {
    const raw = localStorage.getItem(FACTORY_CFG_KEY);
    return raw ? { ...DEFAULT_FACTORY_CFG, ...JSON.parse(raw) } : { ...DEFAULT_FACTORY_CFG };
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
  if (cfg.mode === 'cloud') {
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
        connectionLabel: isRemoteConfigured() ? 'Tunnel Server (.APK/.EXE)' : 'PC Local (localhost:5173)',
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
  if (cloudCfg.token) {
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

export async function fetchFactoryProjects() {
  const cfg = getFactoryConfig();
  if (activeEngineCache === 'cloud' || cfg.mode === 'cloud') {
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
