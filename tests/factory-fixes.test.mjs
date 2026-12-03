// Node unit tests cho các sửa lỗi demo MRT SOFT HUB (03/12/2026).
// Chạy: node tests/factory-fixes.test.mjs
// Không cần test runner, không cần trình duyệt: fetch + localStorage được mock.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { register } from 'node:module';

// i18n thật dùng import.meta.glob (Vite-only) -> stub nó trong Node thuần.
register(new URL('./hooks.mjs', import.meta.url));

// ---- Stub browser globals TRƯỚC khi import module UI ----
const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(String(k), String(v)),
  removeItem: (k) => store.delete(k),
  clear: () => store.clear(),
};
let fetchHandler = null;
globalThis.fetch = async (...args) => {
  if (!fetchHandler) throw new Error(`fetch chưa được mock cho URL: ${args[0]}`);
  return fetchHandler(...args);
};
const jsonRes = (status, data) => ({ status, ok: status >= 200 && status < 300, json: async () => data });

const {
  generateAiWebApp,
  buildCodePrompt,
  checkAiWebAppHtml,
  extractHtml,
  sanitizeGeneratedHtml,
  injectPreviewErrorCollector,
  recordFactoryQuota,
  readFactoryQuota,
  FACTORY_WORKER_MODEL,
} = await import('../src/ui/aiCodeGen.js');
const { buildProjectReadme } = await import('../src/ui/projectReadme.js');
const { hasRealBinary, describeBuildResult } = await import('../src/ui/buildSummary.js');
const { formatHeaderProjectName, isUnreachablePreviewUrl } = await import('../src/ui/titleUtils.js');
const { canonicalProjectName: canonicalBrowserName, scaffoldBrowserProject, listBrowserProjects } = await import('../src/ui/browserBuilder.js');
const { analyzeRequirementSpec } = await import('../server/appGenerators.js');
const { analyzeProjectRequirement, canonicalProjectName, scaffoldProject, listProjects, consolidateToCodeRoom } = await import('../server/factoryEngine.js');

function sampleHtml() {
  const pad = 'x'.repeat(600);
  return `<!doctype html><html><head><title>SmartPOS</title></head><body><h1>SmartPOS</h1><form><input id="pname" placeholder="Tên sản phẩm"><input id="pprice" type="number" placeholder="Giá"><button type="button" id="addBtn">Thêm sản phẩm</button></form><div id="total">0</div><p>${pad}</p><script>let total=0;const cart=[];function addProduct(){const n=document.getElementById('pname').value;const p=Number(document.getElementById('pprice').value||0);if(!n)return;cart.push({name:n,price:p});total+=p;document.getElementById('total').textContent=String(total);}</script></body></html>`;
}

const WORKER_PREVIEW = 'https://mrt-factory-api.tiktoknguyenthanh952.workers.dev/preview/abc123/';
const GEN_ARGS = { name: 'SmartPOS Bán Hàng', description: 'SmartPOS bán hàng đa chi nhánh', blueprint: { revisionNumber: 1 } };

let passed = 0;
let failed = 0;
async function test(name, fn) {
  store.clear();
  fetchHandler = null;
  try {
    await fn();
    passed++;
    console.log(`ok - ${name}`);
  } catch (e) {
    failed++;
    console.error(`FAIL - ${name}\n  ${e instanceof Error ? e.stack : e}`);
  }
}

// ---------- #3: prompt sinh code yêu cầu nút bấm thật, không alert() ----------
await test('buildCodePrompt yêu cầu form thêm mới + phản hồi trong trang, cấm alert()', () => {
  const p = buildCodePrompt({ name: 'SmartPOS', description: 'POS bán hàng', blueprint: {} });
  assert.match(p, /THÊM MỚI một bản ghi từ các ô nhập/);
  assert.match(p, /KHÔNG dùng alert\(\)/);
  assert.match(p, /cập nhật tổng tiền ngay/);
});

// ---------- #1: Worker-first, quota + preview link ----------
await test('Worker sinh mới: trả quota + previewUrl thật, ghi cache kèm metadata', async () => {
  fetchHandler = async (url) => {
    assert.match(String(url), /mrt-factory-api/);
    return jsonRes(200, { html: sampleHtml(), cached: false, quotaUsed: 2, quotaLimit: 5, previewUrl: WORKER_PREVIEW, slug: 'abc123' });
  };
  const res = await generateAiWebApp(GEN_ARGS);
  assert.equal(res.ok, true);
  assert.equal(res.source, 'worker');
  assert.equal(res.model, FACTORY_WORKER_MODEL);
  assert.equal(res.quotaUsed, 2);
  assert.equal(res.quotaLimit, 5);
  assert.equal(res.previewUrl, WORKER_PREVIEW);
  assert.equal(res.slug, 'abc123');
  assert.equal(res.quotaFromCache, false);
  const cache = JSON.parse(store.get('mrt_ai_codegen_cache_v1'));
  const entry = Object.values(cache)[0];
  assert.equal(entry.previewUrl, WORKER_PREVIEW);
  assert.equal(entry.quotaUsed, 2);
});

await test('Trúng cache local: giữ nguyên quota + previewUrl, không gọi Worker lại', async () => {
  fetchHandler = async () => jsonRes(200, { html: sampleHtml(), cached: false, quotaUsed: 2, quotaLimit: 5, previewUrl: WORKER_PREVIEW, slug: 'abc123' });
  const first = await generateAiWebApp(GEN_ARGS);
  assert.equal(first.ok, true);
  let fetchCalls = 0;
  fetchHandler = async () => { fetchCalls++; throw new Error('không được gọi Worker khi trúng cache local'); };
  const second = await generateAiWebApp(GEN_ARGS);
  assert.equal(fetchCalls, 0);
  assert.equal(second.ok, true);
  assert.equal(second.cached, true);
  assert.equal(second.quotaUsed, 2);
  assert.equal(second.previewUrl, WORKER_PREVIEW);
  assert.equal(second.slug, 'abc123');
});

await test('Worker trúng cache server (quotaUsed null): dùng số lượt đã biết trong ngày', async () => {
  fetchHandler = async () => jsonRes(200, { html: sampleHtml(), cached: false, quotaUsed: 3, quotaLimit: 5, previewUrl: WORKER_PREVIEW, slug: 'abc123' });
  const first = await generateAiWebApp(GEN_ARGS);
  assert.equal(first.quotaUsed, 3);
  // Xóa cache local nhưng giữ bản ghi quota -> lần sau Worker trả cache hit.
  store.delete('mrt_ai_codegen_cache_v1');
  fetchHandler = async () => jsonRes(200, { html: sampleHtml(), cached: true, quotaUsed: null, previewUrl: WORKER_PREVIEW, slug: 'abc123' });
  const second = await generateAiWebApp(GEN_ARGS);
  assert.equal(second.ok, true);
  assert.equal(second.cached, true);
  assert.equal(second.quotaUsed, 3);
  assert.equal(second.quotaFromCache, true);
  assert.equal(second.previewUrl, WORKER_PREVIEW);
});

await test('Mục cache cũ thiếu previewUrl: hỏi lại Worker (cache hit, không tốn lượt) để lấy link thật', async () => {
  // Gieo mục cache kiểu cũ: chỉ có html/model/provider/at.
  fetchHandler = async () => jsonRes(200, { html: sampleHtml(), cached: false, quotaUsed: 1, quotaLimit: 5, previewUrl: WORKER_PREVIEW, slug: 'abc123' });
  const first = await generateAiWebApp(GEN_ARGS);
  assert.equal(first.ok, true);
  const cache = JSON.parse(store.get('mrt_ai_codegen_cache_v1'));
  const key = Object.keys(cache)[0];
  cache[key] = { html: cache[key].html, model: cache[key].model, provider: cache[key].provider, at: cache[key].at };
  store.set('mrt_ai_codegen_cache_v1', JSON.stringify(cache));
  let workerCalls = 0;
  fetchHandler = async () => {
    workerCalls++;
    return jsonRes(200, { html: sampleHtml(), cached: true, quotaUsed: null, previewUrl: WORKER_PREVIEW, slug: 'abc123' });
  };
  const second = await generateAiWebApp(GEN_ARGS);
  assert.equal(workerCalls, 1);
  assert.equal(second.ok, true);
  assert.equal(second.previewUrl, WORKER_PREVIEW);
  assert.equal(second.slug, 'abc123');
});

// ---------- #1: fallback paths ----------
await test('Worker hết quota (429) + không có key: lỗi quota, không sinh', async () => {
  fetchHandler = async () => jsonRes(429, { error: 'Đã hết 5 lượt sinh code miễn phí của MRT Factory hôm nay.' });
  const res = await generateAiWebApp(GEN_ARGS);
  assert.equal(res.ok, false);
  assert.equal(res.errorCode, 'quota');
  assert.match(res.error, /hết 5 lượt/);
});

await test('Worker lỗi mạng + không có key: lỗi api, giữ giao diện mẫu', async () => {
  fetchHandler = async () => { throw new Error('network down'); };
  const res = await generateAiWebApp(GEN_ARGS);
  assert.equal(res.ok, false);
  assert.equal(res.errorCode, 'api');
  assert.match(res.error, /MRT Factory/);
});

await test('Worker lỗi mạng + có key Gemini: fallback key riêng sinh được', async () => {
  store.set('mrt_ai_providers_v1', JSON.stringify({
    activeProvider: 'gemini',
    models: { gemini: 'gemini-3.5-flash-lite' },
    keys: { gemini: 'test-key-123' },
    baseUrls: {},
  }));
  fetchHandler = async (url) => {
    if (String(url).includes('mrt-factory-api')) throw new Error('network down');
    if (String(url).includes('generativelanguage.googleapis.com')) {
      return jsonRes(200, { candidates: [{ content: { parts: [{ text: sampleHtml() }] } }] });
    }
    throw new Error(`URL lạ: ${url}`);
  };
  const res = await generateAiWebApp(GEN_ARGS);
  assert.equal(res.ok, true);
  assert.equal(res.source, 'own-key');
  assert.equal(res.previewUrl, '');
  assert.equal(res.quotaUsed, null);
  assert.match(res.note || '', /key của bạn/);
});

// ---------- Quota record hết ngày ----------
await test('Bản ghi quota hôm qua không dùng cho hôm nay', () => {
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  const all = { k1: { date: yesterday, used: 4, previewUrl: WORKER_PREVIEW, slug: 'abc123', at: Date.now() } };
  store.set('mrt_factory_quota_v1', JSON.stringify(all));
  assert.equal(readFactoryQuota('k1'), null);
  const rec = recordFactoryQuota('k1', { used: 2, previewUrl: WORKER_PREVIEW, slug: 'abc123' });
  assert.equal(readFactoryQuota('k1').used, 2);
  assert.equal(rec.date, new Date().toISOString().slice(0, 10));
});

// ---------- #1: README ----------
await test('README có link xem trước + dòng quota khi sinh bằng Worker', () => {
  const readme = buildProjectReadme({
    name: 'SmartPOS Bán Hàng',
    description: 'POS đa chi nhánh',
    platforms: ['android', 'windows'],
    warrantyMonths: 24,
    workerPreviewUrl: WORKER_PREVIEW,
    qa: { files: 1, bytes: 12736, syntaxOk: true, syntaxErrors: [], consoleMeasured: true, consoleErrors: [], aiGenerated: true, model: FACTORY_WORKER_MODEL },
    factoryQuota: { used: 2, limit: 5, fromCache: false },
  });
  assert.match(readme, new RegExp(`Bản xem trước công khai: ${WORKER_PREVIEW.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`));
  assert.match(readme, /Quota MRT Factory hôm nay: 2\/5/);
  assert.match(readme, /AI thật \(Qwen2\.5-Coder 32B \(Cloudflare\)\)/);
  assert.match(readme, /12\.4 KB/);
});

await test('README trúng cache: dòng quota ghi rõ là số lượt cuối đã biết', () => {
  const readme = buildProjectReadme({
    name: 'SmartPOS',
    workerPreviewUrl: WORKER_PREVIEW,
    qa: null,
    factoryQuota: { used: 2, limit: 5, fromCache: true },
  });
  assert.match(readme, /Quota MRT Factory hôm nay: 2\/5 \(số lượt cuối đã biết trong ngày/);
  assert.match(readme, /Chưa có kết quả kiểm thử/);
});

await test('README không có preview/quota: không ghi dòng trống gây hiểu lầm', () => {
  const readme = buildProjectReadme({ name: 'SmartPOS', platforms: ['web'] });
  assert.doesNotMatch(readme, /Bản xem trước công khai/);
  assert.doesNotMatch(readme, /Quota MRT Factory/);
});

// ---------- #6: toast build nói đúng ----------
await test('hasRealBinary phân biệt nhị phân thật với SOURCE_READY / bản Web', () => {
  assert.equal(hasRealBinary([
    { platform: 'android', status: 'SOURCE_READY', isBrowserBuilt: true },
    { platform: 'windows', status: 'SOURCE_READY', isBrowserBuilt: true },
    { platform: 'web', status: 'BUILT (WEB)', isBrowserBuilt: true },
  ]), false);
  assert.equal(hasRealBinary([{ platform: 'android', status: 'BUILT' }]), true);
  assert.equal(hasRealBinary([{ platform: 'web', status: 'BUILT' }]), false);
  assert.equal(hasRealBinary([]), false);
});

await test('describeBuildResult: chỉ mã nguồn + Web thì KHÔNG ghi BUILD HOÀN TẤT', () => {
  const d = describeBuildResult({
    ok: true,
    slug: 'smartpos',
    projectDir: '/projects/smartpos',
    outputs: [
      { platform: 'android', status: 'SOURCE_READY', isBrowserBuilt: true },
      { platform: 'web', status: 'BUILT (WEB)', isBrowserBuilt: true },
    ],
  }, 'SmartPOS');
  assert.equal(d.binaryBuilt, false);
  assert.equal(d.badge, '📦 MÃ NGUỒN & BẢN WEB SẴN SÀNG');
  assert.doesNotMatch(d.badge, /BUILD HOÀN TẤT/);
  assert.match(d.summary, /CHƯA có file \.APK\/\.EXE/);
});

await test('describeBuildResult: có nhị phân thật thì BUILD HOÀN TẤT; lỗi thì báo lỗi', () => {
  const ok = describeBuildResult({ ok: true, slug: 'x', projectDir: '/p', outputs: [{ platform: 'android', status: 'BUILT', file: 'app.apk' }] }, 'X');
  assert.equal(ok.badge, '✅ BUILD HOÀN TẤT');
  assert.equal(ok.binaryBuilt, true);
  const err = describeBuildResult({ ok: false, slug: 'x', outputs: [], error: 'gradle lỗi' }, 'X');
  assert.equal(err.badge, '⚠ BUILD CÓ LỖI');
  assert.equal(err.summary, 'gradle lỗi');
});

// ---------- #5: dedupe tiêu đề ----------
await test('formatHeaderProjectName không lặp hậu tố nền tảng', () => {
  assert.equal(formatHeaderProjectName('SmartPOS Bán Hàng (Android + Windows)', ['Android', 'Windows']), 'SmartPOS Bán Hàng (Android + Windows)');
  assert.equal(formatHeaderProjectName('SmartPOS Bán Hàng', ['Android', 'Windows']), 'SmartPOS Bán Hàng (Android + Windows)');
  assert.equal(formatHeaderProjectName('SmartPOS Bán Hàng', []), 'SmartPOS Bán Hàng');
  assert.equal(formatHeaderProjectName('App (Web)', ['Android', 'Windows']), 'App (Web) (Android + Windows)');
});

// ---------- #2: phân tích ghi đúng nguồn ----------
await test('analyzeRequirementSpec không key: rule-based, không ghi tên model', async () => {
  const bp = await analyzeRequirementSpec({ name: 'SmartPOS Bán Hàng', description: 'POS đa chi nhánh', platforms: ['android', 'windows'] });
  assert.equal(bp.analysisSource, 'rule-based');
  assert.equal(bp.analysisModel, '');
  assert.ok((bp.programmingDirection || []).length > 0);
});

await test('analyzeProjectRequirement truyền đúng analysisSource ra ngoài', async () => {
  const res = await analyzeProjectRequirement({ name: 'SmartPOS Bán Hàng', description: 'POS đa chi nhánh', platforms: ['android', 'windows'] });
  assert.equal(res.ok, true);
  assert.equal(res.analysisSource, 'rule-based');
  assert.equal(res.analysisModel, '');
});

// ---------- Hàm phụ HTML ----------
await test('extractHtml / sanitizeGeneratedHtml / checkAiWebAppHtml / injectPreviewErrorCollector', () => {
  assert.equal(extractHtml('```html\n' + sampleHtml() + '\n```').startsWith('<!doctype html>'), true);
  const dirty = '<html><head><script src="https://cdn.example.com/x.js"></script></head><body>hi</body></html>';
  assert.doesNotMatch(sanitizeGeneratedHtml(dirty), /cdn\.example\.com/);
  const check = checkAiWebAppHtml(sampleHtml());
  assert.equal(check.ok, true);
  assert.equal(check.syntaxErrors.length, 0);
  assert.ok(check.bytes > 500);
  const once = injectPreviewErrorCollector(sampleHtml());
  assert.equal(injectPreviewErrorCollector(once), once);
  assert.match(once, /mrt-preview-error/);
});

// ---------- Gap 1 (re-check): trùng mục dự án đã lưu ----------
await test('canonicalProjectName bỏ hậu tố nền tảng, giữ hậu tố khác', () => {
  assert.equal(canonicalProjectName('SmartPOS Bán Hàng Đa Chi Nhánh (Android + Windows)'), 'SmartPOS Bán Hàng Đa Chi Nhánh');
  assert.equal(canonicalProjectName('SmartPOS Bán Hàng Đa Chi Nhánh (android, windows)'), 'SmartPOS Bán Hàng Đa Chi Nhánh');
  assert.equal(canonicalProjectName('App Quản Lý (Web)'), 'App Quản Lý');
  assert.equal(canonicalProjectName('SmartPOS Bán Hàng Đa Chi Nhánh'), 'SmartPOS Bán Hàng Đa Chi Nhánh');
  assert.equal(canonicalProjectName('App (Beta)'), 'App (Beta)');
  assert.equal(canonicalProjectName('App (v2)'), 'App (v2)');
  assert.equal(canonicalProjectName('(Android)'), '(Android)');
  assert.equal(canonicalBrowserName('SmartPOS (Android + Windows)'), 'SmartPOS');
  assert.equal(canonicalBrowserName('App (Beta)'), 'App (Beta)');
});

await test('listProjects gộp 2 thư mục trùng (tên có/không có hậu tố) thành 1 mục', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mrt-test-list-'));
  try {
    const writeMeta = (slug, name, createdAt) => {
      fs.mkdirSync(path.join(dir, slug), { recursive: true });
      fs.writeFileSync(path.join(dir, slug, 'project.meta.json'), JSON.stringify({
        name, slug, platforms: ['android', 'windows'], createdAt, outputs: [],
      }));
    };
    // Thư mục cũ: tên đầy đủ, slug bị cắt ở 36 ký tự.
    writeMeta('smartpos-ban-hang-da-chi-nhanh-andr', 'SmartPOS Bán Hàng Đa Chi Nhánh (Android + Windows)', '2026-12-03T02:00:00.000Z');
    // Thư mục mới: tên trần, slug chuẩn.
    writeMeta('smartpos-ban-hang-da-chi-nhanh', 'SmartPOS Bán Hàng Đa Chi Nhánh', '2026-12-03T03:00:00.000Z');
    const list = await listProjects(dir);
    assert.equal(list.length, 1);
    assert.equal(list[0].slug, 'smartpos-ban-hang-da-chi-nhanh');
    assert.equal(list[0].name, 'SmartPOS Bán Hàng Đa Chi Nhánh');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

await test('scaffoldProject: tên có hậu tố vẫn ra slug chuẩn + tên trần; tổng hợp 2 lần cho LEADER_HANDOFF.md cùng số dòng', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mrt-test-scaf-'));
  try {
    const scaf = await scaffoldProject({
      name: 'SmartPOS Bán Hàng Đa Chi Nhánh (Android + Windows)',
      platforms: ['android', 'windows'],
      description: 'Quản lý bán hàng tại quầy',
      baseDir: dir,
    });
    assert.equal(scaf.ok, true);
    assert.equal(scaf.slug, 'smartpos-ban-hang-da-chi-nhanh');
    assert.equal(scaf.meta.name, 'SmartPOS Bán Hàng Đa Chi Nhánh');
    // Chạy lại với tên trần: cùng slug, không tạo thêm thư mục.
    const scaf2 = await scaffoldProject({
      name: 'SmartPOS Bán Hàng Đa Chi Nhánh',
      platforms: ['android', 'windows'],
      description: 'Quản lý bán hàng tại quầy',
      baseDir: dir,
    });
    assert.equal(scaf2.slug, 'smartpos-ban-hang-da-chi-nhanh');
    const list = await listProjects(dir);
    assert.equal(list.length, 1);
    // Tổng hợp 2 lần giống hệt nhau: LEADER_HANDOFF.md phải giống hệt nhau
    // từng byte (không chỉ cùng số dòng): không tự liệt kê chính nó và
    // không nhúng mốc thời gian của lần chạy.
    const readHandoff = () => fs.readFileSync(path.join(dir, scaf.slug, 'docs', 'LEADER_HANDOFF.md'), 'utf8');
    await consolidateToCodeRoom({ slug: scaf.slug, handoffs: [], baseDir: dir });
    const firstContent = readHandoff();
    const first = firstContent.split('\n').length;
    await consolidateToCodeRoom({ slug: scaf.slug, handoffs: [], baseDir: dir });
    const secondContent = readHandoff();
    const second = secondContent.split('\n').length;
    assert.equal(second, first);
    assert.equal(secondContent, firstContent);
    assert.ok(!firstContent.includes('- `docs/LEADER_HANDOFF.md`'), 'mục "Tệp mã nguồn bàn giao" không được tự liệt kê chính tài liệu này');
    assert.ok(!/Thời gian bàn giao/.test(firstContent), 'tài liệu không được nhúng mốc thời gian của lần chạy');
    assert.ok(first > 10);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

await test('consolidate trên project đã lưu handoff cũ (bundle cũ): files trả về phải là bản mới, không phải bản cũ trong ZIP', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mrt-test-stale-'));
  try {
    const scaf = await scaffoldProject({
      name: 'SmartPOS Bán Hàng Đa Chi Nhánh (Android + Windows)',
      platforms: ['android', 'windows'],
      description: 'Quản lý bán hàng tại quầy',
      baseDir: dir,
    });
    assert.equal(scaf.ok, true);
    const handoffPath = path.join(dir, scaf.slug, 'docs', 'LEADER_HANDOFF.md');
    const readHandoff = () => fs.readFileSync(handoffPath, 'utf8');
    const handoffEntry = (res) => (res.files || []).find((f) => f.path === 'docs/LEADER_HANDOFF.md');

    // Tổng hợp lần 1: ghi handoff mới (không timestamp, brief liệt kê 8 dòng).
    await consolidateToCodeRoom({ slug: scaf.slug, handoffs: [], baseDir: dir });
    const fresh = readHandoff();
    assert.ok(!/Thời gian bàn giao/.test(fresh), 'handoff mới không được có dòng timestamp');
    assert.ok(fresh.includes('ANTIGRAVITY_BRIEF.md` (DOCS, 8 dòng)'), 'handoff mới liệt kê brief là 8 dòng');

    // Giả lập project đã lưu từ phiên bundle cũ: ghi đè handoff bằng bản cũ
    // (có dòng timestamp 02:06:50Z, liệt kê brief là 12 dòng) — đúng dạng
    // file ZIP lần 1 trên live đã tải về.
    const stale = fresh
      .replace('- **Phiên bản nghiệm thu**:', '- **Thời gian bàn giao vào Phòng Code**: 2026-12-03T02:06:50.037Z\n- **Phiên bản nghiệm thu**:')
      .replace('ANTIGRAVITY_BRIEF.md` (DOCS, 8 dòng)', 'ANTIGRAVITY_BRIEF.md` (DOCS, 12 dòng)');
    assert.ok(/Thời gian bàn giao/.test(stale), 'bản cũ giả lập phải có dòng timestamp');
    assert.ok(stale.includes('12 dòng'), 'bản cũ giả lập phải liệt kê brief là 12 dòng');
    assert.notEqual(stale, fresh);
    fs.writeFileSync(handoffPath, stale, 'utf8');

    // Tổng hợp lần 2 trên project đã lưu handoff cũ: danh sách `files` trả
    // về (cái mà Phòng Code + ZIP dùng) phải là bản mới vừa ghi, không được
    // trả lại nội dung cũ đã thu thập trước khi ghi.
    const res2 = await consolidateToCodeRoom({ slug: scaf.slug, handoffs: [], baseDir: dir });
    const entry2 = handoffEntry(res2);
    assert.ok(entry2, 'files trả về phải có entry docs/LEADER_HANDOFF.md');
    const onDisk2 = readHandoff();
    assert.equal(entry2.content, onDisk2, 'entry handoff trả về phải giống hệt nội dung trên đĩa (bản mới)');
    assert.ok(!/Thời gian bàn giao/.test(entry2.content), 'entry trả về không được có dòng timestamp của bản cũ');
    assert.ok(entry2.content.includes('ANTIGRAVITY_BRIEF.md` (DOCS, 8 dòng)'), 'entry trả về phải liệt kê brief là 8 dòng');
    assert.equal(entry2.lineCount, onDisk2.split('\n').length, 'số dòng của entry phải khớp bản mới trên đĩa');

    // CODE_ROOM_BUNDLE.json cũng phải ghi đúng số dòng của bản mới.
    const bundleJson = JSON.parse(fs.readFileSync(path.join(dir, scaf.slug, 'docs', 'CODE_ROOM_BUNDLE.json'), 'utf8'));
    const bundleEntry = (bundleJson.files || []).find((f) => f.path === 'docs/LEADER_HANDOFF.md');
    assert.ok(bundleEntry, 'bundle phải liệt kê handoff');
    assert.equal(bundleEntry.lineCount, onDisk2.split('\n').length, 'số dòng handoff trong bundle phải khớp bản mới');

    // Tổng hợp lần 3 liên tiếp: entry trả về phải giống hệt byte với lần 2.
    const res3 = await consolidateToCodeRoom({ slug: scaf.slug, handoffs: [], baseDir: dir });
    const entry3 = handoffEntry(res3);
    assert.equal(entry3.content, entry2.content, 'handoff trả về phải giống hệt byte giữa 2 lần tổng hợp liên tiếp');
    assert.equal(readHandoff(), onDisk2, 'handoff trên đĩa cũng phải giống hệt giữa 2 lần tổng hợp');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

await test('listBrowserProjects gộp 2 mục trùng tên (có/không có hậu tố) thành 1', () => {
  const a = scaffoldBrowserProject({ name: 'SmartPOS Bán Hàng Đa Chi Nhánh (Android + Windows)', platforms: ['android', 'windows'] });
  const b = scaffoldBrowserProject({ name: 'SmartPOS Bán Hàng Đa Chi Nhánh', platforms: ['android', 'windows'] });
  assert.equal(a.slug, b.slug);
  // Lưu ý: toBrowserSlug không đổi đ→d như toSlug của engine nên slug ở đây
  // thiếu chữ d ("...-hang-a-chi-..."); quan trọng là 2 tên biến thể ra cùng 1 slug.
  assert.equal(a.slug, 'smartpos-ban-hang-a-chi-nhanh');
  const list = listBrowserProjects();
  assert.equal(list.length, 1);
  assert.equal(list[0].name, 'SmartPOS Bán Hàng Đa Chi Nhánh');
});

// ---------- Gap 2 (re-check): nút Nghiệm thu không được đẩy khung vào 404 ----------
await test('isUnreachablePreviewUrl: đường /preview/ trên web tĩnh là chết, link Worker thì không', () => {
  // Giả lập origin của trang đang chạy (Node không có globalThis.location).
  globalThis.location = { origin: 'https://nguyenthanhazt.tech' };
  try {
    assert.equal(isUnreachablePreviewUrl('/preview/smartpos-ban-hang-da-chi-nhanh/', true), true);
    assert.equal(isUnreachablePreviewUrl('preview/smartpos/', true), true);
    assert.equal(isUnreachablePreviewUrl('https://nguyenthanhazt.tech/mrt-soft-hub/preview/smartpos/', true), true);
    assert.equal(isUnreachablePreviewUrl('https://mrt-factory-api.tiktoknguyenthanh952.workers.dev/api/factory/preview/abc123', true), false);
    assert.equal(isUnreachablePreviewUrl('https://mrt-factory-api.tiktoknguyenthanh952.workers.dev/preview/abc123/', true), false);
    assert.equal(isUnreachablePreviewUrl('/preview/smartpos/', false), false);
    assert.equal(isUnreachablePreviewUrl('', true), false);
    assert.equal(isUnreachablePreviewUrl(null, true), false);
  } finally {
    delete globalThis.location;
  }
});

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
