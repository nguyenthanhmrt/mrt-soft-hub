// MRT Studio — full-page builder: type a prompt, paste a brief written by another AI, or create a new app from it.
import { installWebEngine } from '../web/webEngine.js';
import { STUDIO_LANGS, getStudioLang, setStudioLang, applyStudioI18n, stTr } from './studioI18n.js';
installWebEngine();
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

const AGENTS = [
  { id: 'AGENT-UX-03', name: 'Quốc Anh', role: 'UX/UI Designer', live: true, ph: 'VD: đổi màu tím, bo góc tròn hơn, chữ phím to hơn',
    chips: ['đổi màu tím, bo góc tròn hơn', 'nền sáng, chữ phím to hơn', 'màu xanh lá, bố cục gọn gàng', 'nền tối, màu hồng, góc vuông', 'màu xanh dương, bo vừa, cỡ chữ 18px'] },
  { id: 'AGENT-BA-02', name: 'Minh Thư', role: 'Business Analyst', ph: 'Bổ sung hoặc siết yêu cầu nghiệp vụ…',
    chips: ['Thêm yêu cầu: lưu dữ liệu theo nhóm/phân loại', 'Tiêu chí nghiệm thu: mọi nút phản hồi dưới 100ms'] },
  { id: 'AGENT-ARC-04', name: 'Huy Hoàng', role: 'Solution Architect', ph: 'Yêu cầu kiến trúc, module, lưu trữ…',
    chips: ['Tách dữ liệu và giao diện thành module riêng', 'Lưu dữ liệu JSON có phiên bản schema'] },
  { id: 'AGENT-TL-05', name: 'Tuấn Kiệt', role: 'Tech Lead', ph: 'Phân công, ưu tiên, chuẩn code…', chips: ['Ưu tiên màn chính trước, sau đó báo cáo'] },
  { id: 'AGENT-AND-10', name: 'Phúc Thịnh', role: 'Android Lead', ph: 'Yêu cầu riêng cho bản Android…', chips: ['Dùng Intent hệ thống chuẩn, không xin quyền thừa', 'Rung nhẹ khi bấm phím'] },
  { id: 'AGENT-WIN-11', name: 'Bảo Long', role: 'Windows Lead', ph: 'Yêu cầu riêng cho bản Windows…', chips: ['Hỗ trợ phím tắt bàn phím (Ctrl+S lưu, Esc đóng)', 'Nhớ vị trí và kích thước cửa sổ'] },
  { id: 'AGENT-BE-12', name: 'Linh Trần', role: 'Backend / Core', ph: 'Yêu cầu dữ liệu, logic lõi…', chips: ['Giới hạn lịch sử tối đa 100 mục', 'Cho phép xuất lịch sử ra CSV'] },
  { id: 'AGENT-QA-13', name: 'Khang Đỗ', role: 'QA Lead', ph: 'Yêu cầu kiểm thử, tiêu chí chất lượng…', chips: ['Kiểm thử chia cho 0, số rất dài, nhập dữ liệu trống'] },
];

const GUIDE_PROMPT = `Bạn là chuyên gia thiết kế sản phẩm. Hãy viết MỘT prompt tiếng Việt để tôi dán vào MRT Studio, mô tả ứng dụng cần xây dựng, theo cấu trúc:
1) Dòng đầu tiên: tên ứng dụng
2) Nền tảng: Android / Windows / Web
3) Chức năng chính: gạch đầu dòng, mỗi dòng một chức năng cụ thể (ví dụ: quản lý sản phẩm, giỏ hàng, báo cáo bán hàng, giao diện tùy chỉnh)
4) Giao diện: nền sáng hay tối, màu nhấn (mã #rrggbb), bo góc (tròn / vuông), cỡ chữ phím, bố cục (gọn / rộng)
5) Các màn hình cần có và hành vi khi bấm
Chỉ trả về prompt, không giải thích thêm.

Ý tưởng của tôi: <mô tả ý tưởng của bạn ở đây>`;

const state = {
  slug: '',
  meta: null,
  blueprint: null,
  device: 'desktop',
  mode: 'agent',
  busy: false,
  hist: [],
};

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const clock = (d = new Date()) => d.toLocaleTimeString('vi-VN', { hour12: false });

async function api(path, body) {
  const res = await fetch(path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify(body) } : undefined);
  let data = {};
  try { data = await res.json(); } catch { throw new Error(`HTTP ${res.status} — server Xưởng chưa chạy (hãy mở RUN_MRT_SOFT_HUB.bat).`); }
  if (!res.ok || data.ok === false) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

/* ---------------- small UI helpers ---------------- */
let toastTimer = 0;
function toast(text, isErr = false) {
  const el = $('#toast');
  el.textContent = text;
  el.classList.toggle('err', isErr);
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 3600);
}
function stageState(kind, text) {
  const el = $('#stage-state');
  el.dataset.kind = kind;
  el.textContent = text;
}
function setBusy(b) {
  state.busy = b;
  for (const id of ['#btn-agent-send', '#btn-paste-apply', '#btn-new-create', '#btn-build']) {
    const el = $(id);
    if (el) el.disabled = b || (id === '#btn-build' && !state.slug);
  }
}
function addHist(label, changes, ms) {
  state.hist.unshift({ time: clock(), label, changes, ms });
  $('#hist').innerHTML = state.hist.slice(0, 12).map((h) =>
    `<div class="st-hist-item"><b>${esc(h.time)}</b> • ${esc(h.label)}<br>${esc((h.changes || []).join(' • ') || 'Đã ghi nhận')} <i>(${h.ms}ms)</i></div>`
  ).join('') || '<div class="st-hist-item">Chưa có thao tác nào.</div>';
}

/* ---------------- preview ---------------- */
function showPreview(html) {
  $('#empty').classList.add('hidden');
  for (const id of ['#fr-desktop', '#fr-mobile']) {
    const fr = $(id);
    fr.removeAttribute('src');
    fr.srcdoc = html;
  }
}
async function loadPreviewFromServer(slug) {
  const res = await fetch(`/preview/${encodeURIComponent(slug)}/?t=${Date.now()}`);
  if (!res.ok) throw new Error('Chưa có giao diện cho dự án này — hãy gửi một prompt để dựng.');
  showPreview(await res.text());
}
function setDevice(mode) {
  state.device = mode;
  $$('.st-dev[data-dev]').forEach((b) => b.classList.toggle('active', b.dataset.dev === mode));
  $('#dev-desktop').classList.toggle('hidden', mode === 'mobile');
  $('#dev-mobile').classList.toggle('hidden', mode === 'desktop');
}

/* ---------------- blueprint panel ---------------- */
function renderBlueprint() {
  const bp = state.blueprint;
  const meta = state.meta;
  const has = Boolean(state.slug && bp);
  $('#stage-title').textContent = meta?.name || 'Chưa chọn dự án';
  $('#win-title').textContent = meta ? `Windows • ${meta.name} (mô phỏng)` : 'Windows • bản mô phỏng';
  $('#btn-newtab').href = state.slug ? `/preview/${encodeURIComponent(state.slug)}/` : '#';
  for (const id of ['#btn-build', '#btn-copy-brief', '#btn-agy']) $(id).disabled = !has || state.busy;
  if (!has) {
    $('#bp-summary').textContent = 'Chưa có dự án.';
    $('#bp-screens').innerHTML = $('#bp-trace').innerHTML = $('#bp-dir').innerHTML = '';
    return;
  }
  const plats = (meta?.platforms || []).join(' + ').toUpperCase();
  $('#bp-summary').innerHTML = `<b>${esc(bp.domainLabel)}</b> • v${bp.revisionNumber || 1} • ${esc(plats)}<br>${esc(bp.problemSummary || '')}`;
  $('#bp-screens').innerHTML = (bp.uiSpec?.screens || []).map((s) => `<span class="st-tag">🖼 ${esc(s)}</span>`).join('');
  $('#bp-trace').innerHTML = (bp.requirementTrace || []).map((r) => `<div class="st-li">✅ <b>${esc(r.label)}</b> → ${esc(r.screen)}</div>`).join('')
    || '<div class="st-li">Chưa trích xuất được ý chính từ mô tả.</div>';
  const dirs = (bp.agentDirectives || []).slice(-8).reverse();
  $('#bp-dir').innerHTML = dirs.map((d) => `<div class="st-li"><b>${esc(d.agent)}</b> (${esc(d.role)}): ${esc(d.prompt)}</div>`).join('')
    || '<div class="st-li">Chưa giao chỉ thị riêng cho agent nào.</div>';
}

/* ---------------- projects ---------------- */
async function loadProjects(selectSlug = '') {
  const res = await api('/api/factory/projects');
  const list = res.projects || [];
  const sel = $('#proj-sel');
  sel.innerHTML = '<option value="">— Chọn dự án —</option>' + list.map((p) =>
    `<option value="${esc(p.slug)}">${esc(p.name)} (${esc((p.platforms || []).join(', '))})</option>`).join('');
  if (selectSlug) sel.value = selectSlug;
  return list;
}
async function selectProject(slug) {
  if (!slug) {
    state.slug = ''; state.meta = null; state.blueprint = null;
    renderBlueprint();
    return;
  }
  stageState('work', 'Đang tải dự án…');
  try {
    const b = await api(`/api/factory/code-bundle?slug=${encodeURIComponent(slug)}`);
    state.slug = slug; state.meta = b.meta; state.blueprint = b.blueprint;
    renderBlueprint();
    await loadPreviewFromServer(slug);
    stageState('ok', 'Sẵn sàng nhận prompt');
  } catch (e) {
    stageState('bad', e.message);
    toast(e.message, true);
    renderBlueprint();
  }
}

/* ---------------- apply a prompt ---------------- */
async function submit(payload, label, endpoint = '/api/factory/studio-prompt') {
  if (state.busy) return;
  setBusy(true);
  stageState('work', 'AI đang xử lý…');
  const t0 = performance.now();
  try {
    const res = await api(endpoint, payload);
    const ms = Math.round(performance.now() - t0);
    state.slug = res.slug; state.meta = res.meta; state.blueprint = res.blueprint;
    if (payload.mode === 'new') await loadProjects(res.slug);
    $('#proj-sel').value = res.slug;
    if (res.previewHtml) showPreview(res.previewHtml);
    renderBlueprint();
    addHist(label, res.changes, ms);
    stageState('ok', `✓ Đã áp dụng trong ${ms}ms`);
    toast(`✓ ${(res.changes || [])[0] || 'Đã áp dụng'}`);
    return res;
  } catch (e) {
    stageState('bad', e.message);
    toast(e.message, true);
  } finally {
    setBusy(false);
    renderBlueprint();
  }
}

function currentAgent() { return AGENTS.find((a) => a.id === $('#agent-sel').value) || AGENTS[0]; }
function renderAgentUi() {
  const a = currentAgent();
  $('#agent-text').placeholder = a.ph;
  $('#agent-chips').innerHTML = a.chips.map((c) => `<button type="button" class="st-chip" data-chip="${esc(c)}">${esc(c)}</button>`).join('');
  $('#agent-hint').textContent = a.live
    ? '⚡ Áp dụng ngay vào giao diện đang xem.'
    : `📝 Ghi chỉ thị cho ${a.name} vào kế hoạch lập trình và brief Antigravity; đội code sẽ tuân thủ khi build.`;
  $('#stage-state').closest('.st-agentline').querySelector('.st-avatar').textContent = a.live ? 'QA' : a.name.split(' ').map((w) => w[0]).join('').slice(0, 2);
}

/* ---------------- build + handoff ---------------- */
let buildTimer = 0;
async function build() {
  if (!state.slug || state.busy) return;
  setBusy(true);
  const t0 = Date.now();
  const stateEl = $('#build-state');
  const logEl = $('#build-log');
  logEl.classList.add('hidden');
  $('#outputs').innerHTML = '';
  stateEl.textContent = '⏳ Đang đồng bộ thiết kế vào mã nguồn và biên dịch…';
  stageState('work', 'Đang build thật…');
  buildTimer = setInterval(() => { stateEl.textContent = `⏳ Đang biên dịch… ${Math.round((Date.now() - t0) / 1000)}s`; }, 1000);
  try {
    const res = await api('/api/factory/revise', { slug: state.slug, feedback: '__SYNC_DESIGN__' });
    clearInterval(buildTimer);
    state.blueprint = res.blueprint || state.blueprint;
    state.meta = res.meta || state.meta;
    const outs = res.buildResult?.outputs || [];
    stateEl.textContent = `${res.ok ? '✅ Build xong' : '⚠ Build có lỗi'} sau ${Math.round((Date.now() - t0) / 1000)}s • v${state.blueprint?.revisionNumber || ''}`;
    $('#outputs').innerHTML = outs.map((o) => {
      const link = o.status === 'BUILT' && o.testUrl ? `<br><a href="${esc(o.testUrl)}" ${o.platform === 'web' ? 'target="_blank"' : 'download'}>⬇ ${esc(o.file)}</a>` : '';
      return `<div class="st-li"><b>${esc(o.platform.toUpperCase())}</b> • ${esc(o.status)}${o.sizeBytes ? ` • ${Math.round(o.sizeBytes / 1024)} KB` : ''}${link}</div>`;
    }).join('');
    logEl.textContent = (res.logs || []).join('\n');
    logEl.classList.remove('hidden');
    addHist('Build thật', [res.ok ? 'Đã biên dịch thành công' : 'Có lỗi khi biên dịch'], Date.now() - t0);
    stageState(res.ok ? 'ok' : 'bad', res.ok ? '✓ Đã build xong' : 'Build có lỗi — xem log');
    renderBlueprint();
  } catch (e) {
    clearInterval(buildTimer);
    stateEl.textContent = `❌ ${e.message}`;
    stageState('bad', e.message);
  } finally {
    setBusy(false);
    renderBlueprint();
  }
}

let speakAudio = null;
async function speakText(text) {
  try {
    if (speakAudio) { speakAudio.pause(); speakAudio = null; }
    toast('🔊 Đang tạo giọng đọc…');
    const clean = String(text).replace(/[\*#>_|~-]{1,}/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 1200);
    let res = await fetch('/api/voice/speak', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: clean }) });
    if (!res.ok) {
      await fetch('/api/voice/start', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }).catch(() => {});
      const d = await res.json().catch(() => ({}));
      throw new Error(d.error || 'Cit Voice chưa sẵn sàng — mô hình đang tải, thử lại sau ít giây.');
    }
    speakAudio = new Audio(URL.createObjectURL(await res.blob()));
    await speakAudio.play();
  } catch (e) { toast(e.message || 'Không đọc được', true); }
}
async function copyText(text, okMsg) {
  try { await navigator.clipboard.writeText(text); toast(okMsg); } catch { toast('Trình duyệt chặn clipboard — hãy copy thủ công.', true); }
}
async function copyBrief() {
  try {
    const b = await api(`/api/factory/code-bundle?slug=${encodeURIComponent(state.slug)}`);
    const f = (b.files || []).find((x) => /ANTIGRAVITY_BRIEF\.md$/i.test(x.path || x.rel || ''));
    await copyText(f?.content || f?.excerpt || '(Chưa có brief — hãy gửi một prompt trước)', '✓ Đã copy brief Antigravity');
  } catch (e) { toast(e.message, true); }
}
async function openAgy() {
  try {
    const r = await api('/api/factory/open-antigravity', { slug: state.slug });
    if (r.antigravityPrompt) await copyText(r.antigravityPrompt, r.launched ? '🚀 Đã mở Antigravity & copy prompt' : 'Đã copy prompt Antigravity');
    else toast(r.message || 'Đã gửi lệnh mở Antigravity');
  } catch (e) { toast(e.message, true); }
}

/* ---------------- Gemini / Google AI Studio ---------------- */
const GEM_KEY = 'mrt_gemini_key';
const GEM_MODEL = 'mrt_gemini_model';
let serverHasKey = false;

function gemKey() { return ($('#gem-key').value || '').trim(); }
function renderGemState() {
  const pill = $('#gem-key-state');
  if (gemKey()) { pill.dataset.kind = 'ok'; pill.textContent = '● Dùng key trong trình duyệt'; }
  else if (serverHasKey) { pill.dataset.kind = 'ok'; pill.textContent = '● Dùng key của máy chủ'; }
  else { pill.dataset.kind = 'idle'; pill.textContent = 'Chưa có key'; }
}
function initGemini() {
  let saved = '';
  try { saved = localStorage.getItem(GEM_KEY) || ''; } catch { /* storage blocked */ }
  if (!saved) {
    // Reuse the key already entered in the 3D hub's voice panel (same browser origin).
    try { saved = JSON.parse(localStorage.getItem('mrt_cit_voice_cfg_v1') || '{}').geminiApiKey || ''; } catch { /* ignore */ }
  }
  $('#gem-key').value = saved;
  try { $('#gem-model').value = localStorage.getItem(GEM_MODEL) || 'gemini-2.5-flash'; } catch { /* ignore */ }
  $('#gem-key').addEventListener('input', renderGemState);
  $('#gem-model').addEventListener('change', () => { try { localStorage.setItem(GEM_MODEL, $('#gem-model').value); } catch { /* ignore */ } });
  $('#btn-gem-save').addEventListener('click', () => {
    try { localStorage.setItem(GEM_KEY, gemKey()); toast(gemKey() ? '✓ Đã lưu key Gemini trong trình duyệt này' : 'Đã xóa key Gemini'); } catch { toast('Trình duyệt không cho lưu key.', true); }
    renderGemState();
  });
  api('/api/factory/gemini-status').then((r) => { serverHasKey = Boolean(r.serverKey); renderGemState(); }).catch(() => renderGemState());

  /* --- live model list (never hard-coded) --- */
  const MODELS_KEY = 'mrt_gemini_models';
  const fillSelect = (sel, items, current, autoLabel) => {
    sel.innerHTML = (autoLabel ? `<option value="">${esc(autoLabel)}</option>` : '') +
      items.map((m) => `<option value="${esc(m.id)}">${esc(m.id)}${m.displayName && m.displayName !== m.id ? ' — ' + esc(m.displayName) : ''}</option>`).join('');
    if (current && items.some((m) => m.id === current)) sel.value = current;
  };
  const applyModels = (m, remember = true) => {
    const savedText = (() => { try { return localStorage.getItem(GEM_MODEL) || ''; } catch { return ''; } })();
    fillSelect($('#gem-model'), m.text || [], savedText || m.recommended?.text, '');
    if (!$('#gem-model').value && m.recommended?.text) $('#gem-model').value = m.recommended.text;
    fillSelect($('#gem-img-model'), m.image || [], '', 'Tự chọn mô hình ảnh mới nhất');
    document.dispatchEvent(new CustomEvent('mrt:models', { detail: m }));
    if (remember) { try { localStorage.setItem(MODELS_KEY, JSON.stringify({ text: m.text, image: m.image, recommended: m.recommended })); } catch { /* ignore */ } }
  };
  try { const cached = JSON.parse(localStorage.getItem(MODELS_KEY) || 'null'); if (cached?.text?.length) applyModels(cached, false); } catch { /* ignore */ }

  const withBusy = async (btn, fn) => { btn.disabled = true; try { await fn(); } finally { btn.disabled = false; } };
  $('#btn-gem-models').addEventListener('click', () => withBusy($('#btn-gem-models'), async () => {
    stageState('work', 'Đang đọc danh sách mô hình từ Google…');
    try {
      const m = await api('/api/factory/gemini-models', { apiKey: gemKey() });
      applyModels(m);
      stageState('ok', `✓ ${m.text.length} mô hình văn bản • ${m.image.length} mô hình ảnh`);
      toast(`↻ Đã cập nhật: văn bản mới nhất ${m.recommended.text || '—'} • ảnh ${m.recommended.image || '—'}`);
    } catch (e) { stageState('bad', e.message); toast(e.message, true); }
  }));

  $('#btn-gem-test').addEventListener('click', () => withBusy($('#btn-gem-test'), async () => {
    const box = $('#gem-test');
    box.innerHTML = '<div class="st-li">⏳ Đang kiểm tra API…</div>';
    try {
      const r = await api('/api/factory/gemini-test', { apiKey: gemKey(), model: $('#gem-model').value });
      box.innerHTML = r.steps.map((s) => `<div class="st-li">${s.ok ? '✅' : '❌'} <b>${esc(s.name)}</b>${s.ms ? ' • ' + s.ms + 'ms' : ''}<br>${esc(s.detail)}</div>`).join('');
      if (r.models) applyModels(r.models);
      toast(r.passed ? '✅ API Gemini hoạt động tốt' : '⚠ Có bước chưa đạt — xem chi tiết bên dưới', !r.passed);
    } catch (e) { box.innerHTML = `<div class="st-li">❌ ${esc(e.message)}</div>`; toast(e.message, true); }
  }));

  /* --- image generation --- */
  let lastImage = null;
  $('#btn-gem-img').addEventListener('click', () => withBusy($('#btn-gem-img'), async () => {
    const prompt = $('#gem-img-prompt').value.trim();
    if (!prompt) return toast('Hãy mô tả ảnh bạn muốn tạo.', true);
    stageState('work', 'Gemini đang vẽ ảnh…');
    const t0 = performance.now();
    try {
      const r = await api('/api/factory/gemini-image', { prompt, model: $('#gem-img-model').value, aspectRatio: $('#gem-img-ar').value, apiKey: gemKey() });
      lastImage = { mime: r.mime, data: r.data };
      const url = `data:${r.mime};base64,${r.data}`;
      $('#gem-img').src = url;
      const dl = $('#btn-img-dl'); dl.href = url; dl.download = `gemini-image.${r.mime.includes('jpeg') ? 'jpg' : r.mime.includes('webp') ? 'webp' : 'png'}`;
      $('#gem-img-note').textContent = `Model: ${r.model} • ${r.aspectRatio}${r.note ? ' • ' + r.note : ''}`;
      $('#gem-img-out').classList.remove('hidden');
      const ms = Math.round(performance.now() - t0);
      addHist(`Gemini tạo ảnh: ${prompt.slice(0, 50)}`, [`Model ${r.model}`], ms);
      stageState('ok', `✓ Ảnh đã tạo trong ${(ms / 1000).toFixed(1)}s`);
      toast('🖼 Ảnh đã sẵn sàng — dùng làm icon app hoặc tải về');
    } catch (e) { stageState('bad', e.message); toast(e.message, true); }
  }));
  $('#btn-img-icon').addEventListener('click', () => withBusy($('#btn-img-icon'), async () => {
    if (!lastImage) return toast('Chưa có ảnh — hãy tạo ảnh trước.', true);
    if (!state.slug) return toast('Hãy chọn dự án ở thanh trên trước.', true);
    stageState('work', 'Đang đặt icon cho ứng dụng…');
    const t0 = performance.now();
    try {
      const res = await api('/api/factory/project-icon', { slug: state.slug, data: lastImage.data });
      state.blueprint = res.blueprint; state.meta = res.meta;
      if (res.previewHtml) showPreview(res.previewHtml);
      renderBlueprint();
      addHist('Đặt icon ứng dụng từ ảnh Gemini', res.changes, Math.round(performance.now() - t0));
      stageState('ok', '✓ Đã đặt icon — hiện trong giao diện, sẽ vào bản Android khi build');
      toast('📌 Đã dùng ảnh làm icon ứng dụng');
    } catch (e) { stageState('bad', e.message); toast(e.message, true); }
  }));

  const base = () => ({ apiKey: gemKey(), model: $('#gem-model').value });
  $('#btn-gem-design').addEventListener('click', async () => {
    const request = $('#gem-design').value.trim();
    if (!request) return toast('Hãy mô tả phong cách bạn muốn.', true);
    if (!state.slug) return toast('Hãy chọn dự án ở thanh trên trước.', true);
    const r = await submit({ slug: state.slug, request, ...base() }, `Gemini thiết kế: ${request.slice(0, 50)}`, '/api/factory/gemini-design');
    if (r?.gemini) toast(`✨ ${r.gemini.summary}`);
  });
  $('#btn-gem-brief').addEventListener('click', async () => {
    const idea = $('#gem-idea').value.trim();
    if (!idea) return toast('Hãy nhập ý tưởng ứng dụng.', true);
    const btn = $('#btn-gem-brief');
    btn.disabled = true; stageState('work', 'Gemini đang viết brief…');
    try {
      const platforms = state.meta?.platforms || ['android', 'windows'];
      const r = await api('/api/factory/gemini-brief', { idea, platforms, ...base() });
      $('#gem-out').value = r.brief;
      stageState('ok', '✓ Gemini đã viết xong brief');
      toast('✨ Brief đã sẵn sàng — xem lại rồi bấm một nút bên dưới');
    } catch (e) { stageState('bad', e.message); toast(e.message, true); }
    finally { btn.disabled = false; }
  });
  const useBrief = (mode, label) => async () => {
    const text = $('#gem-out').value.trim();
    if (!text) return toast('Chưa có brief — hãy nhờ Gemini viết hoặc tự dán vào ô.', true);
    if (mode !== 'new' && !state.slug) return toast('Hãy chọn dự án ở thanh trên trước.', true);
    await submit({ mode, slug: state.slug, platforms: state.meta?.platforms, prompt: text }, label);
  };
  $('#btn-gem-new').addEventListener('click', useBrief('new', 'Tạo app mới từ brief Gemini'));
  $('#btn-gem-to-design').addEventListener('click', useBrief('design', 'Brief Gemini → thiết kế'));
  $('#btn-gem-to-req').addEventListener('click', useBrief('requirements', 'Brief Gemini → yêu cầu'));
}

/* ---------------- AI Studio playground (embedded) ---------------- */
const AS_SYSTEM = 'Bạn là trợ lý thiết kế trong MRT Studio. Luôn trả lời bằng tiếng Việt, ngắn gọn, cụ thể. Khi được nhờ viết brief app, dùng cấu trúc: dòng đầu là tên ứng dụng; "Nền tảng:"; "Chức năng chính:" (gạch đầu dòng); "Giao diện:" (nền sáng/tối, màu #rrggbb, bo góc tròn/vuông, cỡ chữ phím, bố cục gọn/rộng); "Màn hình:". Khi đề xuất màu luôn kèm mã #rrggbb.';
function initAiStudio() {
  const chat = []; // {role:'user'|'model', text}
  const log = $('#as-log');
  $('#as-system').value = (() => { try { return localStorage.getItem('mrt_as_system') || AS_SYSTEM; } catch { return AS_SYSTEM; } })();
  $('#as-system').addEventListener('input', () => { try { localStorage.setItem('mrt_as_system', $('#as-system').value); } catch { /* ignore */ } });
  $('#as-temp').addEventListener('input', () => { $('#as-temp-v').textContent = $('#as-temp').value; });

  const fillModels = (m) => {
    const sel = $('#as-model');
    const cur = sel.value;
    sel.innerHTML = (m.text || []).map((x) => `<option value="${esc(x.id)}">${esc(x.id)}</option>`).join('') || sel.innerHTML;
    const want = (() => { try { return localStorage.getItem('mrt_gemini_model') || ''; } catch { return ''; } })() || m.recommended?.text || cur;
    if ([...sel.options].some((o) => o.value === want)) sel.value = want;
  };
  try { const c = JSON.parse(localStorage.getItem('mrt_gemini_models') || 'null'); if (c?.text?.length) fillModels(c); } catch { /* ignore */ }
  document.addEventListener('mrt:models', (e) => fillModels(e.detail));

  const view = (name) => {
    const ai = name === 'aistudio';
    $('.st-view').forEach((b) => b.classList.toggle('active', b.dataset.view === name));
    $('#stage').classList.toggle('hidden', ai);
    $('#view-aistudio').classList.toggle('hidden', !ai);
    $('.st-center').classList.toggle('view-aistudio', ai);
    if (ai) $('#as-input').focus();
  };
  $('.st-view').forEach((b) => b.addEventListener('click', () => view(b.dataset.view)));
  window.mrtShowView = view;

  const render = () => {
    if (!chat.length) {
      log.innerHTML = '<div class="as-empty"><b>🧪 AI Studio trong Studio</b>Trò chuyện với Gemini ngay tại đây — chọn mô hình, chỉnh nhiệt độ và system instruction. Câu trả lời có thể áp thẳng vào thiết kế hoặc dùng để tạo app mới.</div>';
      return;
    }
    log.innerHTML = chat.map((m, i) => {
      if (m.role === 'user') return `<div class="as-msg user">${esc(m.text)}</div>`;
      const acts = m.err ? '' : `<div class="as-acts">
        <button class="st-btn" data-act="new" data-i="${i}">🆕 Tạo app mới</button>
        <button class="st-btn" data-act="design" data-i="${i}">🎨 Áp vào thiết kế</button>
        <button class="st-btn" data-act="req" data-i="${i}">🧠 Áp vào yêu cầu</button>
        <button class="st-btn" data-act="img" data-i="${i}">🖼 Làm prompt ảnh</button>
        <button class="st-btn" data-act="speak" data-i="${i}">🔊 Đọc (Cit Voice)</button>
    <button class="st-btn" data-act="copy" data-i="${i}">📋 Copy</button></div>`;
      return `<div class="as-msg model${m.err ? ' err' : ''}">${esc(m.text)}${m.meta ? `<span class="as-meta">${esc(m.meta)}</span>` : ''}${acts}</div>`;
    }).join('') + (state.chatBusy ? '<div class="as-typing">Gemini đang trả lời…</div>' : '');
    log.scrollTop = log.scrollHeight;
  };

  async function send(text) {
    const msg = String(text || '').trim();
    if (!msg || state.chatBusy) return;
    chat.push({ role: 'user', text: msg });
    $('#as-input').value = '';
    state.chatBusy = true; $('#as-send').disabled = true; render();
    try {
      const history = chat.filter((m) => !m.err).map(({ role, text: t }) => ({ role, text: t }));
      const r = await api('/api/factory/gemini-chat', {
        messages: history,
        system: $('#as-system').value,
        model: $('#as-model').value,
        temperature: Number($('#as-temp').value),
        apiKey: gemKey(),
        slug: state.slug,
        includeProject: $('#as-ctx').checked && Boolean(state.slug),
      });
      chat.push({ role: 'model', text: r.text, meta: `${r.model} • ${(r.ms / 1000).toFixed(1)}s${r.usage?.totalTokenCount ? ' • ' + r.usage.totalTokenCount + ' token' : ''}` });
    } catch (e) {
      chat.push({ role: 'model', text: e.message, err: true });
    } finally {
      state.chatBusy = false; $('#as-send').disabled = false; render();
    }
  }

  $('#as-form').addEventListener('submit', (e) => { e.preventDefault(); send($('#as-input').value); });
  $('#as-input').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send($('#as-input').value); } });
  $('#as-chips').addEventListener('click', (e) => { const c = e.target.closest('[data-as]'); if (c) send(c.dataset.as); });
  $('#as-new').addEventListener('click', () => { chat.length = 0; render(); });
  log.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const text = chat[Number(b.dataset.i)]?.text || '';
    const needProject = () => { if (state.slug) return true; toast('Hãy chọn dự án ở thanh trên trước.', true); return false; };
    const apply = async (payload, label) => { const r = await submit(payload, label); if (r) view('design'); };
    if (b.dataset.act === 'copy') return copyText(text, '✓ Đã copy câu trả lời');
      if (b.dataset.act === 'speak') return speakText(text);
    if (b.dataset.act === 'img') {
      $('#gem-img-prompt').value = text.slice(0, 1200);
      setMode('gemini'); view('design');
      return toast('🖼 Đã chuyển câu trả lời sang ô mô tả ảnh (tab ✨ Gemini)');
    }
    if (b.dataset.act === 'new') return apply({ mode: 'new', platforms: state.meta?.platforms, prompt: text }, 'AI Studio → tạo app mới');
    if (!needProject()) return;
    if (b.dataset.act === 'design') return apply({ mode: 'design', slug: state.slug, prompt: text }, 'AI Studio → thiết kế');
    if (b.dataset.act === 'req') return apply({ mode: 'requirements', slug: state.slug, prompt: text }, 'AI Studio → yêu cầu');
  });

  // Các dịch vụ AI bên ngoài không cho nhúng iframe (X-Frame-Options) → mở cửa sổ gắn ở nửa phải màn hình, cạnh trang này.
  function dockExternal(url, name, okMsg) {
    const sw = window.screen.availWidth, sh = window.screen.availHeight;
    const left = (window.screen.availLeft || 0) + Math.round(sw / 2), top = window.screen.availTop || 0;
    const w = window.open(url, name, `popup=yes,width=${Math.round(sw / 2)},height=${sh},left=${left},top=${top}`);
    if (!w) toast('Trình duyệt chặn cửa sổ bật lên — hãy cho phép rồi bấm lại.', true);
    else toast(okMsg);
  }
  $('#as-open-real').addEventListener('click', () => dockExternal('https://aistudio.google.com/prompts/new_chat', 'mrt-ai-studio', '🪟 Đã mở Google AI Studio cạnh bên — viết prompt rồi dán kết quả vào đây'));
  $('#as-open-muse')?.addEventListener('click', () => dockExternal('https://muse.ai/', 'mrt-muse-ai', '🟣 Đã mở Muse AI cạnh bên — đăng nhập tài khoản Muse, nhờ Muse soạn rồi dán kết quả vào đây'));
  render();
}

/* ---------------- wiring ---------------- */
function setMode(mode) {
  state.mode = mode;
  $$('.st-tab').forEach((t) => t.classList.toggle('active', t.dataset.mode === mode));
  $$('.st-pane').forEach((p) => p.classList.toggle('hidden', p.dataset.pane !== mode));
}

function init() {
  $('#agent-sel').innerHTML = AGENTS.map((a) => `<option value="${a.id}">${a.name} — ${a.role}</option>`).join('');
  renderAgentUi();
  $('#hist').innerHTML = '<div class="st-hist-item">Chưa có thao tác nào.</div>';

  $$('.st-tab').forEach((t) => t.addEventListener('click', () => setMode(t.dataset.mode)));
  $('#agent-sel').addEventListener('change', renderAgentUi);
  $('#agent-chips').addEventListener('click', (e) => {
    const c = e.target.closest('[data-chip]');
    if (c) { $('#agent-text').value = c.dataset.chip; $('#agent-text').focus(); }
  });
  $$('.st-dev[data-dev]').forEach((b) => b.addEventListener('click', () => setDevice(b.dataset.dev)));
  $('#btn-reload').addEventListener('click', () => state.slug && loadPreviewFromServer(state.slug).catch((e) => toast(e.message, true)));
  $('#proj-sel').addEventListener('change', (e) => selectProject(e.target.value));
  $('#btn-refresh').addEventListener('click', () => loadProjects(state.slug).catch((e) => toast(e.message, true)));

  const needProject = () => {
    if (state.slug) return true;
    toast('Hãy chọn dự án ở thanh trên, hoặc dùng tab "✨ Tạo app mới".', true);
    return false;
  };
  $('#btn-agent-send').addEventListener('click', async () => {
    const text = $('#agent-text').value.trim();
    if (!text) return toast('Hãy nhập yêu cầu cho agent.', true);
    if (!needProject()) return;
    const a = currentAgent();
    const r = await submit({ mode: 'agent', slug: state.slug, agentId: a.id, prompt: text }, `${a.name}: ${text.slice(0, 60)}`);
    if (r) $('#agent-text').value = '';
  });
  $('#agent-text').addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); $('#btn-agent-send').click(); } });

  const pasteTa = $('#paste-text');
  pasteTa.addEventListener('input', () => { $('#paste-count').textContent = pasteTa.value.length; });
  $('#btn-paste').addEventListener('click', async () => {
    try { pasteTa.value = (await navigator.clipboard.readText()).slice(0, 8000); pasteTa.dispatchEvent(new Event('input')); toast('✓ Đã dán từ clipboard'); }
    catch { toast('Trình duyệt chặn đọc clipboard — hãy click vào ô rồi nhấn Ctrl+V.', true); pasteTa.focus(); }
  });
  $('#file-in').addEventListener('change', async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    pasteTa.value = (await f.text()).slice(0, 8000);
    pasteTa.dispatchEvent(new Event('input'));
    toast(`✓ Đã mở ${f.name}`);
    e.target.value = '';
  });
  $('#btn-paste-apply').addEventListener('click', async () => {
    const text = pasteTa.value.trim();
    if (!text) return toast('Hãy dán prompt từ AI vào ô trước.', true);
    if (!needProject()) return;
    const target = $('input[name="paste-target"]:checked').value;
    await submit({ mode: target, slug: state.slug, prompt: text }, `Prompt dán từ AI → ${target === 'design' ? 'thiết kế' : 'yêu cầu'} (${text.length} ký tự)`);
  });
  $('#btn-copy-guide').addEventListener('click', () => copyText(GUIDE_PROMPT, '✓ Đã copy prompt hướng dẫn — dán cho AI khác để nhờ viết brief'));

  $('#btn-new-create').addEventListener('click', async () => {
    const text = $('#new-text').value.trim();
    if (!text) return toast('Hãy mô tả ứng dụng hoặc dán brief từ AI.', true);
    const platforms = $$('.st-plats input:checked').map((i) => i.value);
    const r = await submit({ mode: 'new', name: $('#new-name').value.trim(), platforms, prompt: text }, `Tạo app mới (${text.length} ký tự)`);
    if (r) { $('#new-text').value = ''; $('#new-name').value = ''; }
  });

  $('#btn-build').addEventListener('click', build);
  $('#btn-copy-brief').addEventListener('click', copyBrief);
  $('#btn-agy').addEventListener('click', openAgy);

  initGemini();
  initAiStudio();
  const langSel = $('#studio-lang');
  if (langSel) {
    langSel.innerHTML = STUDIO_LANGS.map((l) => `<option value="${l.id}">${l.label}</option>`).join('');
    langSel.value = getStudioLang();
    langSel.addEventListener('change', () => setStudioLang(langSel.value));
  }
  applyStudioI18n(getStudioLang());
  setDevice('desktop');
  boot();
}

async function boot() {
  const q = new URLSearchParams(location.search);
  try {
    await api('/api/factory/status');
    $('#srv-pill').dataset.kind = 'ok';
    $('#srv-pill').textContent = stTr('● PC Local đã kết nối', '● PC Local Connected');
  } catch (e) {
    $('#srv-pill').dataset.kind = 'bad';
    $('#srv-pill').textContent = stTr('○ Chưa kết nối server', '○ Server Offline');
    stageState('bad', e.message);
    return;
  }
  try {
    await loadProjects(q.get('slug') || '');
    if (q.get('mode')) setMode(q.get('mode'));
    if (q.get('slug')) await selectProject(q.get('slug'));
    if (q.get('from') === 'demo') {
      stageState('ok', stTr('🖼 Đã nhận thiết kế Demo cuối cùng từ Xưởng Thật — chỉnh sửa rồi bấm Áp dụng!', '🖼 Received final Demo UI from Real Factory — edit & Apply!'));
    }
  } catch (e) { toast(e.message, true); }
}

window.addEventListener('message', (ev) => {
  if (ev?.data?.type === 'mrt-demo-snapshot' && ev.data.html && !$('#fr-desktop')?.srcdoc) {
    showPreview(ev.data.html);
    stageState('ok', '🖼 Đã nạp hình ảnh Demo cuối cùng vào Studio toàn trang');
  }
});

init();
