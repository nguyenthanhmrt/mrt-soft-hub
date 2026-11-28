import {
  listBrowserProjects,
  scaffoldBrowserProject,
  buildBrowserProject,
  openBrowserOutputPreview,
} from './browserBuilder.js';
import {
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
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(FACTORY_CFG_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota issues
    }
  }
  return next;
}

export function resolveFactoryAssetUrl(relUrl) {
  if (!relUrl) return '';
  if (/^https?:\/\//i.test(relUrl)) return relUrl;
  const base = normalizeBaseUrl(getFactoryConfig().remoteUrl);
  return base ? `${base}${relUrl}` : `${window.location.origin}${relUrl}`;
}

async function apiRequest(routePath, options = {}) {
  const cfg = getFactoryConfig();
  const base = normalizeBaseUrl(cfg.remoteUrl);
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

let activeEngineCache = 'auto';

function isRemoteConfigured() {
  return Boolean(normalizeBaseUrl(getFactoryConfig().remoteUrl));
}

export async function fetchFactoryStatus() {
  const cfg = getFactoryConfig();
  if (cfg.mode === 'cloud') {
    activeEngineCache = 'cloud';
    return {
      engineMode: 'cloud',
      cloudReady: true,
      isRemote: false,
      projectsDir: 'github://actions/releases',
    };
  }
  if (cfg.mode === 'browser') {
    activeEngineCache = 'browser';
    return {
      engineMode: 'browser',
      browserReady: true,
      isRemote: false,
      projectsDir: 'browser://localStorage',
    };
  }

  try {
    const status = await apiRequest('/api/factory/status', { timeoutMs: 3200 });
    activeEngineCache = 'server';
    return {
      ...status,
      engineMode: 'server',
      isRemote: isRemoteConfigured(),
    };
  } catch (err) {
    if (cfg.mode === 'remote') {
      activeEngineCache = 'offline';
      throw err;
    }
    activeEngineCache = 'browser';
    return {
      engineMode: 'browser',
      browserReady: true,
      isRemote: false,
      fallbackReason: err?.message || 'Static host',
      projectsDir: 'browser://localStorage',
    };
  }
}

export async function fetchFactoryProjects() {
  const cfg = getFactoryConfig();
  if (cfg.mode === 'cloud' || activeEngineCache === 'cloud') {
    const projects = await listCloudReleases().catch(() => []);
    return { projects, engineMode: 'cloud' };
  }
  if (cfg.mode === 'browser' || activeEngineCache === 'browser') {
    return { projects: listBrowserProjects(), engineMode: 'browser' };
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
