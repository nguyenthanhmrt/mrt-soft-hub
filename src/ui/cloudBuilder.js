import { LOCAL_ONLY, LOCAL_ONLY_MSG } from './localOnly.js';

const STORAGE_KEY = 'mrt_cloud_build_cfg_v1';

const DEFAULT_CLOUD_CFG = {
  repo: 'nguyenthanhmrt/mrt-soft-hub',
  branch: 'main',
  token: '',
};

/**
 * Normalize a GitHub repo input or full URL into `owner/repo`.
 */
export function normalizeRepoSlug(raw) {
  const cleaned = String(raw || '')
    .trim()
    .replace(/^https?:\/\/github\.com\//i, '')
    .replace(/\.git$/i, '')
    .replace(/^\/+|\/+$/g, '');
  const parts = cleaned.split('/').filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0]}/${parts[1]}`;
  }
  return cleaned || DEFAULT_CLOUD_CFG.repo;
}

/**
 * Convert an arbitrary Vietnamese app name into a safe repository/release slug.
 */
export function toCloudSlug(name) {
  const s = String(name || 'mrt-app')
    .replace(/[đĐ]/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase()
    .slice(0, 36);
  return s || 'mrt-app';
}

export function getCloudConfig() {
  if (LOCAL_ONLY) return { ...DEFAULT_CLOUD_CFG, token: '' };
  if (typeof localStorage === 'undefined') return { ...DEFAULT_CLOUD_CFG };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? { ...DEFAULT_CLOUD_CFG, ...JSON.parse(raw) } : { ...DEFAULT_CLOUD_CFG };
    parsed.repo = normalizeRepoSlug(parsed.repo);
    return parsed;
  } catch {
    return { ...DEFAULT_CLOUD_CFG };
  }
}

export function setCloudConfig(patch = {}) {
  if (LOCAL_ONLY) return { ...DEFAULT_CLOUD_CFG, token: '' };
  const next = {
    ...getCloudConfig(),
    ...patch,
  };
  next.repo = normalizeRepoSlug(next.repo);
  next.branch = String(next.branch || DEFAULT_CLOUD_CFG.branch).trim() || DEFAULT_CLOUD_CFG.branch;
  next.token = String(next.token || '').trim();
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors
    }
  }
  return next;
}

function ghHeaders(token, hasJsonBody = false) {
  return {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    ...(hasJsonBody ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

/**
 * Fetch JSON from GitHub public-readable GET endpoints, falling back to an
 * unauthenticated request if a Fine-Grained PAT returns 401/403 on public reads.
 */
async function ghGetJson(url, token = '') {
  let res = await fetch(url, { headers: ghHeaders(token, false) });
  if (token && (res.status === 401 || res.status === 403)) {
    const pubRes = await fetch(url, { headers: ghHeaders('', false) });
    if (pubRes.ok) {
      res = pubRes;
    }
  }
  return res;
}

function classifyAsset(asset, slug) {
  const name = String(asset.name || '');
  const lower = name.toLowerCase();
  const platform = lower.endsWith('.apk')
    ? 'android'
    : lower.endsWith('.exe')
      ? 'windows'
      : 'web';
  return {
    platform,
    file: name,
    fullPath: asset.browser_download_url,
    sizeBytes: Number(asset.size) || 0,
    status: 'BUILT',
    testUrl: asset.browser_download_url,
    isCloudAsset: true,
    slug,
  };
}

export async function listCloudReleases() {
  if (LOCAL_ONLY) return [];
  const cfg = getCloudConfig();
  const res = await ghGetJson(
    `https://api.github.com/repos/${cfg.repo}/releases?per_page=10`,
    cfg.token
  );
  if (!res.ok) {
    throw new Error(`Không đọc được danh sách Cloud Releases (${res.status})`);
  }
  const releases = await res.json();
  return (Array.isArray(releases) ? releases : [])
    .filter((r) => String(r.tag_name || '').startsWith('build-'))
    .map((r) => {
      const slugMatch = String(r.tag_name || '').match(/^build-(.+)-[^-]+$/);
      const slug = slugMatch ? slugMatch[1] : String(r.tag_name || 'cloud-app');
      const outputs = (r.assets || []).map((a) => classifyAsset(a, slug));
      return {
        slug,
        name: String(r.name || slug).replace(/\s*\(build-[^)]+\)\s*$/, ''),
        platforms: Array.from(new Set(outputs.map((o) => o.platform))),
        projectDir: r.html_url,
        githubUrl: r.html_url,
        outputs,
        isCloudRelease: true,
        tagName: r.tag_name,
      };
    });
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function formatDispatchError(status, detailMsg, repo) {
  const suffix = detailMsg ? ` (${detailMsg})` : '';
  if (status === 401) {
    return `Token GitHub không hợp lệ hoặc đã hết hạn (401)${suffix}. Hãy bấm "🔑 Tạo Token" để tạo Classic Token mới có quyền repo + workflow.`;
  }
  if (status === 403) {
    return `Token hiện tại thiếu quyền kích hoạt GitHub Actions trên ${repo} (403)${suffix}. Hãy bấm "🔑 Tạo Token" (tích sẵn repo + workflow) rồi dán lại.`;
  }
  if (status === 404) {
    return `Không tìm thấy workflow cloud-build.yml trong repo "${repo}" (404)${suffix}. Kiểm tra lại tên owner/repo.`;
  }
  if (status === 422) {
    return `GitHub không thể chạy nhánh hoặc tham số workflow trong ${repo} (422)${suffix}.`;
  }
  return `GitHub từ chối kích hoạt Cloud Build (${status})${suffix}.`;
}

/**
 * Verify a GitHub PAT against `/user` and `/repos/{repo}` without ever returning or logging the token.
 */
export async function verifyCloudToken(cfgOverride = null) {
  if (LOCAL_ONLY) return { ok: false, message: LOCAL_ONLY_MSG };
  const baseCfg = getCloudConfig();
  const repo = normalizeRepoSlug(cfgOverride?.repo ?? baseCfg.repo);
  const token = String(cfgOverride?.token ?? baseCfg.token ?? '').trim();

  if (!token) {
    return {
      ok: false,
      status: 'missing',
      message: 'Chưa nhập GitHub Token',
    };
  }

  try {
    const userRes = await fetch('https://api.github.com/user', {
      headers: ghHeaders(token, false),
    });

    if (userRes.status === 401) {
      return {
        ok: false,
        status: 'invalid',
        message: 'Token không hợp lệ hoặc đã hết hạn/thu hồi (401). Hãy bấm "🔑 Tạo Token" để tạo mã mới.',
      };
    }

    const scopeHeader = userRes.headers.get('x-oauth-scopes');
    const isClassic = scopeHeader !== null;
    const scopes = isClassic
      ? scopeHeader
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

    if (!userRes.ok) {
      // Fine-Grained PAT without Account Read permission can return 403 on /user; probe repo directly
      const repoProbe = await fetch(`https://api.github.com/repos/${repo}`, {
        headers: ghHeaders(token, false),
      });
      if (repoProbe.status === 401) {
        return {
          ok: false,
          status: 'invalid',
          message: 'Token không hợp lệ hoặc đã hết hạn/thu hồi (401). Hãy bấm "🔑 Tạo Token" để tạo mã mới.',
        };
      }
      if (!repoProbe.ok) {
        return {
          ok: false,
          status: 'limited',
          tokenType: 'fine-grained',
          message: `Fine-Grained Token thiếu quyền truy cập repo ${repo} (${repoProbe.status}). Nên bấm "🔑 Tạo Token" để tạo Classic Token (repo + workflow).`,
        };
      }
      const repoData = await repoProbe.json().catch(() => ({}));
      if (repoData?.permissions?.push === false) {
        return {
          ok: false,
          status: 'limited',
          tokenType: 'fine-grained',
          message: `Token chỉ có quyền đọc trên ${repo} — thiếu quyền Actions: Read and write. Hãy bấm "🔑 Tạo Token" (tích sẵn repo + workflow).`,
        };
      }
      return {
        ok: true,
        status: 'valid',
        login: '',
        tokenType: 'fine-grained',
        message: `Token hợp lệ cho ${repo}`,
      };
    }

    const user = await userRes.json().catch(() => ({}));
    const login = user?.login ? `@${user.login}` : 'GitHub';

    if (isClassic) {
      const hasRepoOrWorkflow = scopes.includes('workflow') || scopes.includes('repo');
      if (!hasRepoOrWorkflow) {
        return {
          ok: false,
          status: 'limited',
          login: user?.login || '',
          tokenType: 'classic',
          message: `Classic Token (${login}) thiếu quyền repo/workflow (hiện có: ${scopes.join(', ') || 'trống'}). Hãy bấm "🔑 Tạo Token".`,
        };
      }
      return {
        ok: true,
        status: 'valid',
        login: user?.login || '',
        tokenType: 'classic',
        message: `Token hợp lệ (${login}, quyền: ${scopes.join(', ')})`,
      };
    }

    const repoRes = await fetch(`https://api.github.com/repos/${repo}`, {
      headers: ghHeaders(token, false),
    });
    if (repoRes.status === 403 || repoRes.status === 404) {
      return {
        ok: false,
        status: 'limited',
        login: user?.login || '',
        tokenType: 'fine-grained',
        message: `Fine-Grained Token (${login}) chưa được cấp quyền Actions: Read and write cho ${repo}. Hãy bấm "🔑 Tạo Token" (tích sẵn repo + workflow).`,
      };
    }
    const repoData = await repoRes.json().catch(() => ({}));
    if (repoData?.permissions?.push === false) {
      return {
        ok: false,
        status: 'limited',
        login: user?.login || '',
        tokenType: 'fine-grained',
        message: `Fine-Grained Token (${login}) thiếu quyền ghi/Actions trên ${repo}. Hãy bấm "🔑 Tạo Token" (tích sẵn repo + workflow).`,
      };
    }

    return {
      ok: true,
      status: 'valid',
      login: user?.login || '',
      tokenType: 'fine-grained',
      message: `Fine-Grained Token (${login}) hợp lệ trên ${repo}`,
    };
  } catch (err) {
    return {
      ok: false,
      status: 'error',
      message: `Không kiểm tra được Token do lỗi mạng: ${err.message}`,
    };
  }
}

export async function triggerCloudBuild({
  name,
  platforms = ['android', 'windows', 'web'],
  description = '',
  warrantyMonths = 24,
  onLog = null,
  localDispatchFn = null,
}) {
  if (LOCAL_ONLY) throw new Error(LOCAL_ONLY_MSG);
  const cfg = getCloudConfig();
  const slug = toCloudSlug(name);
  const buildId = Date.now().toString(36);
  const tagName = `build-${slug}-${buildId}`;
  const appName = String(name || 'MRT Cloud App').trim() || 'MRT Cloud App';
  const platStr =
    (Array.isArray(platforms) && platforms.length > 0 ? platforms : ['android', 'windows', 'web'])
      .filter((p) => ['android', 'windows', 'web'].includes(p))
      .join(',') || 'android,windows,web';
  const safeDesc = String(description || appName).slice(0, 500);
  const warrantyStr = String(Number(warrantyMonths) || 24);

  if (!cfg.token && typeof localDispatchFn !== 'function') {
    throw new Error(
      'Chưa có GitHub Token để kích hoạt Cloud Build. Hãy bấm "🔑 Tạo Token" (tích sẵn repo + workflow) rồi dán vào ô GitHub Token.'
    );
  }

  onLog?.(`[CLOUD] Đang gửi lệnh build "${appName}" (${platStr}) lên GitHub Actions (${cfg.repo})...`);
  const startedAt = Date.now();
  let dispatched = false;
  let githubErrorMsg = '';
  let lastStatusCode = 0;

  if (cfg.token) {
    const dispatchRes = await fetch(
      `https://api.github.com/repos/${cfg.repo}/actions/workflows/cloud-build.yml/dispatches`,
      {
        method: 'POST',
        headers: ghHeaders(cfg.token, true),
        body: JSON.stringify({
          ref: cfg.branch || 'main',
          inputs: {
            app_name: appName,
            slug,
            platforms: platStr,
            description: safeDesc,
            warranty_months: warrantyStr,
            build_id: buildId,
          },
        }),
      }
    );

    if (dispatchRes.ok) {
      dispatched = true;
    } else {
      lastStatusCode = dispatchRes.status;
      const errText = await dispatchRes.text().catch(() => '');
      let detail = errText.slice(0, 140);
      try {
        const parsed = errText ? JSON.parse(errText) : null;
        if (parsed?.message) detail = parsed.message;
      } catch {
        // Keep raw snippet
      }
      githubErrorMsg = formatDispatchError(dispatchRes.status, detail, cfg.repo);
    }
  }

  if (!dispatched) {
    const canTryLocal =
      typeof localDispatchFn === 'function' &&
      (!cfg.token || lastStatusCode === 401 || lastStatusCode === 403);

    if (canTryLocal) {
      onLog?.(
        cfg.token
          ? '[CLOUD] Token trình duyệt bị từ chối — đang tự động thử kích hoạt qua cầu nối PC Local (gh CLI)...'
          : '[CLOUD] Chưa nhập Token trình duyệt — đang thử kích hoạt qua cầu nối PC Local (gh CLI)...'
      );
      try {
        await localDispatchFn({
          repo: cfg.repo,
          branch: cfg.branch || 'main',
          appName,
          slug,
          platforms: platStr,
          description: safeDesc,
          warrantyMonths: Number(warrantyMonths) || 24,
          buildId,
        });
        dispatched = true;
        onLog?.('[CLOUD] Đã kích hoạt Cloud Build qua cầu nối PC Local (gh CLI) — không cần Token trình duyệt!');
      } catch {
        // Fall through to report clear GitHub error if browser PAT had an issue
      }
    }

    if (!dispatched) {
      throw new Error(
        githubErrorMsg ||
          'Chưa có GitHub Token hợp lệ và không kết nối được PC Local. Hãy bấm "🔑 Tạo Token" rồi dán Token mới.'
      );
    }
  }

  onLog?.(`[CLOUD] Đã xếp hàng GitHub Actions (tag: ${tagName}). Đang chờ máy chủ GitHub nhận job...`);

  let runId = null;
  let runUrl = `https://github.com/${cfg.repo}/actions`;
  let lastStatus = '';
  let completed = false;

  // Poll up to ~5 minutes using public fallback GET if needed
  for (let attempt = 0; attempt < 60; attempt++) {
    await sleep(5000);

    if (!runId) {
      const listRes = await ghGetJson(
        `https://api.github.com/repos/${cfg.repo}/actions/workflows/cloud-build.yml/runs?event=workflow_dispatch&per_page=5`,
        cfg.token
      );
      if (listRes.ok) {
        const listData = await listRes.json();
        const found = (listData.workflow_runs || []).find(
          (r) => new Date(r.created_at).getTime() >= startedAt - 20000
        );
        if (found) {
          runId = found.id;
          runUrl = found.html_url || runUrl;
          onLog?.(`[CLOUD] Đang biên dịch trên GitHub Runners (#${runId}): ${runUrl}`);
        }
      }
      continue;
    }

    const runRes = await ghGetJson(
      `https://api.github.com/repos/${cfg.repo}/actions/runs/${runId}`,
      cfg.token
    );
    if (!runRes.ok) continue;
    const runData = await runRes.json();

    if (runData.status !== lastStatus) {
      lastStatus = runData.status;
      onLog?.(
        `[CLOUD] Trạng thái job #${runId}: ${runData.status}${runData.conclusion ? ` (${runData.conclusion})` : ''}...`
      );
    }

    if (runData.status === 'completed') {
      if (runData.conclusion !== 'success') {
        throw new Error(`Cloud Build thất bại (${runData.conclusion}). Xem log: ${runUrl}`);
      }
      completed = true;
      break;
    }
  }

  if (!completed) {
    throw new Error(
      `Cloud Build đã xếp hàng nhưng quá 5 phút chờ trên trình duyệt. Theo dõi tiến trình & tải file tại: ${runUrl}`
    );
  }

  onLog?.(`[CLOUD] Đang lấy link tải .APK / .EXE từ GitHub Release (${tagName})...`);
  let release = null;
  for (let i = 0; i < 6; i++) {
    const relRes = await ghGetJson(
      `https://api.github.com/repos/${cfg.repo}/releases/tags/${encodeURIComponent(tagName)}`,
      cfg.token
    );
    if (relRes.ok) {
      release = await relRes.json();
      break;
    }
    await sleep(2500);
  }

  if (!release) {
    throw new Error(`Build hoàn tất nhưng chưa thấy Release ${tagName}. Kiểm tra tại: ${runUrl}`);
  }

  const outputs = (release.assets || []).map((a) => classifyAsset(a, slug));
  const meta = {
    slug,
    name: appName,
    platforms: Array.from(new Set(outputs.map((o) => o.platform))),
    projectDir: release.html_url,
    githubUrl: release.html_url,
    outputs,
    isCloudRelease: true,
    tagName,
  };

  onLog?.(`[CLOUD] HOÀN TẤT! Đã xuất ${outputs.length} gói cài đặt tại ${release.html_url}`);

  return {
    ok: outputs.length > 0,
    slug,
    projectDir: release.html_url,
    outputs,
    meta,
    logs: [
      `[CLOUD] Đã build xong "${appName}" trên GitHub Cloud (${cfg.repo})`,
      ...outputs.map((o) => `[${o.platform.toUpperCase()}] ${o.file} (${Math.round(o.sizeBytes / 1024)} KB)`),
    ],
  };
}
