const STORAGE_KEY = 'mrt_browser_factory_projects_v1';

// Tên dự án chuẩn: bỏ hậu tố nền tảng ở cuối tên (VD "SmartPOS (Android +
// Windows)") để cùng 1 dự án — dù người dùng gõ tên có hay không có hậu tố —
// luôn ra cùng 1 slug và cùng 1 mục lưu, thay vì 2 mục trùng trong danh
// sách. Chỉ bỏ khi trong ngoặc toàn là tên nền tảng; "(Beta)", "(v2)"...
// được giữ nguyên. (Bản mirror của canonicalProjectName trong
// server/factoryEngine.js — giữ đồng bộ khi sửa một bên.)
const PLATFORM_WORDS = new Set(['android', 'windows', 'web', 'ios']);
export function canonicalProjectName(name) {
  let clean = String(name || '').trim();
  for (let i = 0; i < 3; i++) {
    const m = clean.match(/^(.*?)\s*\(([^()]*)\)\s*$/);
    if (!m) break;
    const inner = m[2].trim();
    if (!inner) break;
    const parts = inner.split(/[^A-Za-z]+/).filter(Boolean);
    if (parts.length === 0) break;
    if (!parts.every((p) => PLATFORM_WORDS.has(p.toLowerCase()))) break;
    const base = m[1].trim();
    if (!base) break;
    clean = base;
  }
  return clean;
}

function dedupeKey(p) {
  return `${canonicalProjectName(p.name || '').toLowerCase()}::${[...(p.platforms || [])]
    .map((x) => String(x).toLowerCase())
    .sort()
    .join(',')}`;
}

export function toBrowserSlug(name) {
  const s = String(name || 'mrt-app')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase()
    .slice(0, 36);
  return s || 'mrt-app';
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function extractBullets(description) {
  const parts = String(description || '')
    .split(/[;.\n,]+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 4);
  if (parts.length > 0) return parts.slice(0, 6);
  return ['Quản lý dữ liệu trung tâm', 'Đồng bộ trạng thái thời gian thực', 'Báo cáo KPI & bảo hành SLA'];
}

function loadStore() {
  if (typeof localStorage === 'undefined') return {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveStore(store) {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota issues
  }
}

export function generateStandaloneWebAppHtml({ name, description, platforms = ['web'], warrantyMonths = 24, slug }) {
  const safeName = escapeHtml(name || 'MRT SmartApp');
  const safeDesc = escapeHtml(description || 'Ứng dụng quản lý & vận hành doanh nghiệp được xây dựng tự động từ MRT SOFT HUB.');
  const safeSlug = escapeHtml(slug || toBrowserSlug(name));
  const bullets = extractBullets(description);
  const platText = (Array.isArray(platforms) && platforms.length > 0 ? platforms : ['web'])
    .map((p) => String(p).toUpperCase())
    .join(' • ');

  const seedRows = bullets.slice(0, 3).map((b, i) => ({
    id: `REC-${101 + i}`,
    title: b,
    note: 'Khởi tạo tự động bởi MRT Web Builder',
    status: i === 0 ? 'done' : 'active',
    createdAt: 'Hôm nay',
  }));

  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeName} — MRT App</title>
  <style>
    :root {
      --bg: #0b1120; --card: #111c33; --sub: #172542; --border: rgba(56,189,248,0.28);
      --text: #f8fafc; --muted: #94a3b8; --accent: #38bdf8; --good: #10b981; --warn: #f59e0b;
    }
    body.light {
      --bg: #f1f5f9; --card: #ffffff; --sub: #f8fafc; --border: rgba(15,23,42,0.14);
      --text: #0f172a; --muted: #475569; --accent: #0284c7; --good: #059669; --warn: #d97706;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0; font-family: 'Segoe UI', system-ui, sans-serif;
      background: var(--bg); color: var(--text); min-height: 100vh; padding: 20px;
    }
    .wrap { max-width: 1040px; margin: 0 auto; display: flex; flex-direction: column; gap: 16px; }
    .hero, .card {
      background: var(--card); border: 1px solid var(--border); border-radius: 14px; padding: 16px 18px;
      box-shadow: 0 12px 30px rgba(2, 6, 23, 0.25);
    }
    .hero-top { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; }
    h1 { margin: 0; font-size: 22px; }
    .meta { font-size: 12px; color: var(--accent); font-weight: 700; margin-top: 4px; }
    .desc { margin: 8px 0 0; font-size: 13.5px; color: var(--muted); line-height: 1.45; }
    .actions { display: flex; flex-wrap: wrap; gap: 8px; }
    button, input, select {
      font-family: inherit; font-size: 13px; border-radius: 8px; border: 1px solid var(--border);
      padding: 8px 12px; background: var(--sub); color: var(--text);
    }
    button { cursor: pointer; font-weight: 700; transition: 0.15s; }
    button.primary { background: var(--accent); color: #041320; border-color: transparent; }
    button:hover { opacity: 0.9; }
    .kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 12px; }
    .kpi { background: var(--card); border: 1px solid var(--border); border-radius: 12px; padding: 14px; }
    .kpi-lbl { font-size: 11px; text-transform: uppercase; color: var(--muted); font-weight: 700; }
    .kpi-val { font-size: 26px; font-weight: 800; margin-top: 6px; color: var(--accent); }
    .grid-2 { display: grid; grid-template-columns: 1fr 1.6fr; gap: 16px; }
    @media (max-width: 780px) { .grid-2 { grid-template-columns: 1fr; } }
    .feat-list { margin: 8px 0 0; padding-left: 18px; color: var(--muted); font-size: 13px; line-height: 1.6; }
    .crud-form { display: grid; grid-template-columns: 1.4fr 1.2fr auto; gap: 8px; margin-bottom: 12px; }
    @media (max-width: 640px) { .crud-form { grid-template-columns: 1fr; } }
    .row-item {
      display: flex; justify-content: space-between; align-items: center; gap: 10px;
      padding: 10px 12px; border-radius: 10px; background: var(--sub); border: 1px solid var(--border); margin-top: 8px;
    }
    .row-title { font-weight: 700; font-size: 13.5px; }
    .row-note { font-size: 12px; color: var(--muted); margin-top: 2px; }
    .pill { font-size: 11px; padding: 3px 8px; border-radius: 999px; font-weight: 700; }
    .pill.done { background: rgba(16,185,129,0.2); color: var(--good); }
    .pill.active { background: rgba(245,158,11,0.2); color: var(--warn); }
  </style>
</head>
<body>
  <div class="wrap">
    <header class="hero">
      <div class="hero-top">
        <div>
          <h1>${safeName}</h1>
          <div class="meta">Nền tảng: ${platText} • Bảo hành SLA ${Number(warrantyMonths) || 24} tháng • Built by MRT SOFT HUB</div>
        </div>
        <div class="actions">
          <button type="button" id="btn-theme">🌗 Sáng / Tối</button>
          <button type="button" id="btn-export" class="primary">⬇ Xuất CSV</button>
        </div>
      </div>
      <p class="desc">${safeDesc}</p>
    </header>

    <section class="kpis">
      <div class="kpi"><div class="kpi-lbl">Tổng bản ghi</div><div class="kpi-val" id="k-total">0</div></div>
      <div class="kpi"><div class="kpi-lbl">Đang xử lý</div><div class="kpi-val" id="k-active" style="color:var(--warn)">0</div></div>
      <div class="kpi"><div class="kpi-lbl">Hoàn tất</div><div class="kpi-val" id="k-done" style="color:var(--good)">0</div></div>
      <div class="kpi"><div class="kpi-lbl">Tỷ lệ hoàn thành</div><div class="kpi-val" id="k-rate">0%</div></div>
    </section>

    <section class="grid-2">
      <div class="card">
        <h3 style="margin:0 0 6px;font-size:15px;">Tính năng cốt lõi</h3>
        <ul class="feat-list">${bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>
      </div>
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">
          <h3 style="margin:0;font-size:15px;">Quản lý dữ liệu trực tiếp</h3>
          <input id="q" type="search" placeholder="Tìm nhanh..." style="max-width:190px;" />
        </div>
        <form id="f" class="crud-form">
          <input id="in-title" type="text" placeholder="Tên mục / đơn hàng / công việc..." required />
          <input id="in-note" type="text" placeholder="Ghi chú chi tiết..." />
          <button type="submit" class="primary">+ Thêm</button>
        </form>
        <div id="list"></div>
      </div>
    </section>
  </div>

  <script>
    const KEY = 'mrt_app_data_${safeSlug}';
    let rows = [];
    try {
      const saved = localStorage.getItem(KEY);
      rows = saved ? JSON.parse(saved) : ${JSON.stringify(seedRows)};
    } catch { rows = ${JSON.stringify(seedRows)}; }

    const listEl = document.getElementById('list');
    const qEl = document.getElementById('q');

    function save() {
      try { localStorage.setItem(KEY, JSON.stringify(rows)); } catch {}
    }

    function render() {
      const q = (qEl.value || '').trim().toLowerCase();
      const filtered = rows.filter(r => !q || (r.title + ' ' + r.note).toLowerCase().includes(q));
      const done = rows.filter(r => r.status === 'done').length;
      const active = rows.length - done;
      document.getElementById('k-total').textContent = rows.length;
      document.getElementById('k-active').textContent = active;
      document.getElementById('k-done').textContent = done;
      document.getElementById('k-rate').textContent = (rows.length ? Math.round((done / rows.length) * 100) : 0) + '%';

      listEl.innerHTML = filtered.map(r => \`
        <div class="row-item">
          <div>
            <div class="row-title">\${r.title}</div>
            <div class="row-note">\${r.id} • \${r.note || 'Không có ghi chú'} • \${r.createdAt}</div>
          </div>
          <div style="display:flex;gap:6px;align-items:center;">
            <span class="pill \${r.status}">\${r.status === 'done' ? 'Hoàn tất' : 'Đang xử lý'}</span>
            <button type="button" onclick="toggleRow('\${r.id}')">✓</button>
            <button type="button" onclick="delRow('\${r.id}')">✕</button>
          </div>
        </div>\`).join('') || '<div class="row-note">Chưa có bản ghi phù hợp.</div>';
    }

    window.toggleRow = (id) => {
      rows = rows.map(r => r.id === id ? { ...r, status: r.status === 'done' ? 'active' : 'done' } : r);
      save(); render();
    };
    window.delRow = (id) => {
      rows = rows.filter(r => r.id !== id);
      save(); render();
    };

    document.getElementById('f').addEventListener('submit', (e) => {
      e.preventDefault();
      const title = document.getElementById('in-title').value.trim();
      const note = document.getElementById('in-note').value.trim();
      if (!title) return;
      rows.unshift({
        id: 'REC-' + (100 + rows.length + 1),
        title,
        note,
        status: 'active',
        createdAt: new Date().toLocaleTimeString('vi-VN', { hour12: false })
      });
      document.getElementById('in-title').value = '';
      document.getElementById('in-note').value = '';
      save(); render();
    });

    qEl.addEventListener('input', render);
    document.getElementById('btn-theme').addEventListener('click', () => document.body.classList.toggle('light'));
    document.getElementById('btn-export').addEventListener('click', () => {
      const csv = 'ID,TieuDe,GhiChu,TrangThai,ThoiGian\\n' + rows.map(r =>
        [r.id, r.title, r.note, r.status, r.createdAt].map(v => '"' + String(v || '').replace(/"/g, '""') + '"').join(',')
      ).join('\\n');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob(['\\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
      a.download = '${safeSlug}-data.csv';
      a.click();
    });
    render();
  </script>
</body>
</html>`;
}

export function generateSourceBundleText({ name, description, platforms = [], warrantyMonths = 24, slug }) {
  const bullets = extractBullets(description);
  const plats = Array.isArray(platforms) ? platforms : [];
  return [
    `# ${name} — Gói Mã Nguồn & Hướng Dẫn Build (${slug})`,
    `Nền tảng: ${plats.join(', ').toUpperCase() || 'WEB'}`,
    `Bảo hành SLA: ${warrantyMonths} tháng`,
    '',
    '## Tính năng chính:',
    ...bullets.map((b, i) => `${i + 1}. ${b}`),
    '',
    '## Lưu ý biên dịch file cài đặt thật (.EXE / .APK):',
    '- Trình duyệt chạy bản Web App hoàn chỉnh 24/7 (file .html tải về chạy offline ngay).',
    '- Để biên dịch trực tiếp file nhị phân .EXE (.NET Windows) và .APK (Android SDK), hãy bật MRT SOFT HUB trên máy Windows hoặc kết nối Cloudflare Tunnel ở tab Xưởng Thật.',
    '',
    '---',
    '// MainActivity.kt (Android Jetpack Compose Starter)',
    `// Package: com.mrt.${slug.replace(/[^a-z0-9]/g, '')}`,
    'class MainActivity : ComponentActivity() {',
    '  override fun onCreate(savedInstanceState: Bundle?) { super.onCreate(savedInstanceState) }',
    '}',
    '',
    '// Program.cs (Windows .NET Desktop Starter)',
    `// App: ${name}`,
    'static class Program { static void Main() { Application.Run(new MainForm()); } }',
  ].join('\n');
}

export function listBrowserProjects() {
  const store = loadStore();
  const all = Object.values(store).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  // Gộp các mục trùng của cùng 1 dự án (tên chuẩn + cùng bộ nền tảng) —
  // các bản lưu cũ có thể khác slug vì tên từng chứa hậu tố nền tảng.
  const byKey = new Map();
  for (const p of all) {
    const key = dedupeKey(p);
    if (!byKey.has(key)) byKey.set(key, p);
  }
  return [...byKey.values()];
}

export function scaffoldBrowserProject({ name, description = '', platforms = ['web'], warrantyMonths = 24 }) {
  // Slug + tên lưu lấy từ tên chuẩn (đã bỏ hậu tố nền tảng) để cùng 1 dự án
  // không tạo 2 mục khác nhau chỉ vì tên gõ có/không có "(Android + Windows)".
  const canonicalName = canonicalProjectName(name) || 'MRT SmartApp';
  const slug = toBrowserSlug(canonicalName);
  const store = loadStore();
  const normPlatforms = Array.isArray(platforms) && platforms.length > 0 ? platforms : ['web'];
  const meta = {
    slug,
    name: canonicalName,
    description: String(description || '').trim(),
    platforms: normPlatforms,
    warrantyMonths: Number(warrantyMonths) || 24,
    projectDir: `browser://localStorage/${slug}`,
    outputs: [],
    updatedAt: Date.now(),
  };
  store[slug] = meta;
  saveStore(store);

  return {
    ok: true,
    slug,
    projectDir: meta.projectDir,
    meta,
    logs: [
      `[WEB-BUILDER] Đã khởi tạo dự án "${meta.name}" trên trình duyệt (${slug}).`,
      '[WEB-BUILDER] Không cần cài thêm tool — sẵn sàng đóng gói ngay.',
    ],
  };
}

export function buildBrowserProject(slug) {
  const store = loadStore();
  const meta = store[slug];
  if (!meta) {
    throw new Error(`Không tìm thấy dự án trình duyệt "${slug}".`);
  }

  const html = generateStandaloneWebAppHtml(meta);
  const htmlBytes = new TextEncoder().encode(html).length;
  const outputs = [
    {
      platform: 'web',
      file: `${slug}-app.html`,
      fullPath: `browser://${slug}/${slug}-app.html`,
      status: 'BUILT (WEB)',
      sizeBytes: htmlBytes,
      isBrowserBuilt: true,
      mimeType: 'text/html;charset=utf-8',
      content: html,
    },
  ];

  const needNativeNotes = meta.platforms.some((p) => p === 'windows' || p === 'android');
  if (needNativeNotes) {
    const srcText = generateSourceBundleText(meta);
    const srcBytes = new TextEncoder().encode(srcText).length;
    outputs.push({
      platform: meta.platforms.includes('android') ? 'android' : 'windows',
      file: `${slug}-source-pack.txt`,
      fullPath: `browser://${slug}/${slug}-source-pack.txt`,
      status: 'SOURCE PACK',
      sizeBytes: srcBytes,
      isBrowserBuilt: true,
      mimeType: 'text/plain;charset=utf-8',
      content: srcText,
    });
  }

  const updatedMeta = {
    ...meta,
    outputs,
    updatedAt: Date.now(),
  };
  store[slug] = updatedMeta;
  saveStore(store);

  return {
    ok: true,
    slug,
    projectDir: updatedMeta.projectDir,
    meta: updatedMeta,
    outputs,
    logs: [
      `[WEB-BUILDER] Đã biên dịch xong ứng dụng Web độc lập (${slug}-app.html, ${Math.round(htmlBytes / 1024)} KB).`,
      ...(needNativeNotes
        ? ['[WEB-BUILDER] Đã kèm gói mã nguồn Android/Windows. Kết nối URL Server Tunnel nếu muốn xuất .APK/.EXE trực tiếp.']
        : []),
    ],
  };
}

export function getBrowserOutputRecord(slug, platform = 'web') {
  const store = loadStore();
  const meta = store[slug];
  if (!meta) return null;
  const out = (meta.outputs || []).find((o) => o.platform === platform) || (meta.outputs || [])[0];
  return out || null;
}

export function openBrowserOutputPreview(slug, platform = 'web') {
  const out = getBrowserOutputRecord(slug, platform);
  if (!out || !out.content) return false;
  const blob = new Blob([out.content], { type: out.mimeType || 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  window.open(url, '_blank', 'noopener');
  return true;
}

export function downloadBrowserOutput(slug, platform = 'web') {
  const out = getBrowserOutputRecord(slug, platform);
  if (!out || !out.content) return false;
  const blob = new Blob([out.content], { type: out.mimeType || 'application/octet-stream' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = out.file || `${slug}.html`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return true;
}
