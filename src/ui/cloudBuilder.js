const STORAGE_KEY = 'mrt_cloud_build_cfg_v1';

const DEFAULT_CLOUD_CFG = {
  repo: 'nguyenthanhmrt/mrt-soft-hub',
  branch: 'main',
  token: '',
};

export function toCloudSlug(name) {
  const s = String(name || 'mrt-app')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase()
    .slice(0, 36);
  return s || 'mrt-app';
}

export function getCloudConfig() {
  if (typeof localStorage === 'undefined') return { ...DEFAULT_CLOUD_CFG };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...DEFAULT_CLOUD_CFG, ...JSON.parse(raw) } : { ...DEFAULT_CLOUD_CFG };
  } catch {
    return { ...DEFAULT_CLOUD_CFG };
  }
}

export function setCloudConfig(patch = {}) {
  const next = {
    ...getCloudConfig(),
    ...patch,
  };
  next.repo = String(next.repo || DEFAULT_CLOUD_CFG.repo).trim() || DEFAULT_CLOUD_CFG.repo;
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

function ghHeaders(token) {
  return {
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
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
  const cfg = getCloudConfig();
  const res = await fetch(`https://api.github.com/repos/${cfg.repo}/releases?per_page=10`, {
    headers: ghHeaders(cfg.token),
  });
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

export async function triggerCloudBuild({
  name,
  platforms = ['android', 'windows', 'web'],
  description = '',
  warrantyMonths = 24,
  onLog = null,
}) {
  const cfg = getCloudConfig();
  if (!cfg.token) {
    throw new Error(
      'Chưa có GitHub Token để kích hoạt Cloud Build. Hãy tạo Fine-grained Token (quyền Actions: Read & Write) tại github.com/settings/tokens rồi dán vào ô GitHub Token.'
    );
  }

  const slug = toCloudSlug(name);
  const buildId = Date.now().toString(36);
  const tagName = `build-${slug}-${buildId}`;
  const platStr = (Array.isArray(platforms) && platforms.length > 0 ? platforms : ['android', 'windows', 'web'])
    .filter((p) => ['android', 'windows', 'web'].includes(p))
    .join(',');

  onLog?.(`[CLOUD] Đang gửi lệnh build "${name}" (${platStr}) lên GitHub Actions (${cfg.repo})...`);
  const startedAt = Date.now();

  const dispatchRes = await fetch(
    `https://api.github.com/repos/${cfg.repo}/actions/workflows/cloud-build.yml/dispatches`,
    {
      method: 'POST',
      headers: ghHeaders(cfg.token),
      body: JSON.stringify({
        ref: cfg.branch || 'main',
        inputs: {
          app_name: String(name || 'MRT Cloud App').trim(),
          slug,
          platforms: platStr || 'android,windows,web',
          description: String(description || name || '').slice(0, 500),
          warranty_months: String(Number(warrantyMonths) || 24),
          build_id: buildId,
        },
      }),
    }
  );

  if (!dispatchRes.ok) {
    const errText = await dispatchRes.text().catch(() => '');
    throw new Error(
      `GitHub từ chối kích hoạt Cloud Build (${dispatchRes.status}). Kiểm tra lại Token có quyền Actions: Read & Write. ${errText.slice(0, 120)}`
    );
  }

  onLog?.(`[CLOUD] Đã xếp hàng GitHub Actions (tag: ${tagName}). Đang chờ máy chủ GitHub nhận job...`);

  let runId = null;
  let runUrl = `https://github.com/${cfg.repo}/actions`;
  let lastStatus = '';

  // Poll up to ~5 minutes
  for (let attempt = 0; attempt < 60; attempt++) {
    await sleep(5000);

    if (!runId) {
      const listRes = await fetch(
        `https://api.github.com/repos/${cfg.repo}/actions/workflows/cloud-build.yml/runs?event=workflow_dispatch&per_page=5`,
        { headers: ghHeaders(cfg.token) }
      );
      if (listRes.ok) {
        const listData = await listRes.json();
        const found = (listData.workflow_runs || []).find(
          (r) => new Date(r.created_at).getTime() >= startedAt - 15000
        );
        if (found) {
          runId = found.id;
          runUrl = found.html_url || runUrl;
          onLog?.(`[CLOUD] Đang biên dịch trên GitHub Runners (#${runId}): ${runUrl}`);
        }
      }
      continue;
    }

    const runRes = await fetch(`https://api.github.com/repos/${cfg.repo}/actions/runs/${runId}`, {
      headers: ghHeaders(cfg.token),
    });
    if (!runRes.ok) continue;
    const runData = await runRes.json();

    if (runData.status !== lastStatus) {
      lastStatus = runData.status;
      onLog?.(`[CLOUD] Trạng thái job #${runId}: ${runData.status}${runData.conclusion ? ` (${runData.conclusion})` : ''}...`);
    }

    if (runData.status === 'completed') {
      if (runData.conclusion !== 'success') {
        throw new Error(`Cloud Build thất bại (${runData.conclusion}). Xem log: ${runUrl}`);
      }
      break;
    }
  }

  onLog?.(`[CLOUD] Đang lấy link tải .APK / .EXE từ GitHub Release (${tagName})...`);
  let release = null;
  for (let i = 0; i < 6; i++) {
    const relRes = await fetch(
      `https://api.github.com/repos/${cfg.repo}/releases/tags/${encodeURIComponent(tagName)}`,
      { headers: ghHeaders(cfg.token) }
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
    name,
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
      `[CLOUD] Đã build xong "${name}" trên GitHub Cloud (${cfg.repo})`,
      ...outputs.map((o) => `[${o.platform.toUpperCase()}] ${o.file} (${Math.round(o.sizeBytes / 1024)} KB)`),
    ],
  };
}
