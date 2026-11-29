// Ra lệnh giọng nói cho hub (Web Speech API, tiếng Việt). Có ô gõ lệnh dự phòng cho trình duyệt không hỗ trợ micro.
const LS = 'mrt_voice_cmd_cfg';

/* ---------- chuẩn hóa: bỏ dấu nhưng GIỮ NGUYÊN độ dài chuỗi để cắt lại phần gốc ---------- */
export function fold(raw) {
  let s = '';
  for (const ch of String(raw).normalize('NFC')) {
    const b = ch === 'đ' ? 'd' : ch === 'Đ' ? 'D' : ch.normalize('NFD')[0];
    s += b.toLowerCase();
  }
  return s;
}

const $ = (id) => document.getElementById(id);
const click = (id) => { const el = typeof id === 'string' ? $(id) : id; if (el) { el.click(); return true; } return false; };
const visible = (el) => Boolean(el && el.offsetParent !== null);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function pressKey(key) {
  if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur?.();
  window.dispatchEvent(new KeyboardEvent('keydown', { key, code: key === ' ' ? 'Space' : `Key${key.toUpperCase()}`, bubbles: true }));
}

async function openStudioTab(tab) {
  if (!visible($('input-proj-name')) && !visible(document.querySelector(`.tab-btn[data-tab="${tab}"]`))) {
    click('btn-open-studio');
    await wait(300);
  }
  document.querySelector(`.tab-btn[data-tab="${tab}"]`)?.click();
  await wait(150);
}

function titleCase(s) {
  return s.replace(/\s+/g, ' ').trim().split(' ').map((w) => (w ? w[0].toUpperCase() + w.slice(1) : w)).join(' ');
}

/* ---------- bảng lệnh ---------- */
export const HELP = [
  ['Tạo dự án <tên>, mô tả <yêu cầu>', 'Nhập yêu cầu & chạy quy trình Xưởng Thật'],
  ['Đạt yêu cầu / Duyệt', 'Nghiệm thu, Leader tổng hợp vào Phòng Code'],
  ['Chưa OK, <góp ý>', 'AI Agent sửa lại theo góp ý'],
  ['Nghe báo cáo / Dừng đọc', 'Các agent đọc báo cáo bằng giọng riêng'],
  ['Mở Studio · Xem phòng code · Mở Antigravity', 'Mở các công cụ của Xưởng'],
  ['Toàn cảnh · Màn hình LED · Bàn dev · Nhìn từ trên · Leader', 'Đổi góc camera 3D'],
  ['Chỉ đạo · Tùy chỉnh · Giọng nói · Mô hình AI · Báo cáo · YouTube', 'Mở các cửa sổ'],
  ['Flycam · Chế độ đêm · Họp · Tạm dừng/Tiếp tục · Đóng', 'Điều khiển nhanh'],
  ['Tiếng Anh / Tiếng Việt', 'Đổi ngôn ngữ giao diện'],
];

const RULES = [
  { id: 'help', re: /\b(tro giup|huong dan|danh sach lenh|co nhung lenh gi|lenh gi)\b/, run: () => ({ ok: true, help: true, msg: 'Danh sách lệnh:' }) },
  {
    id: 'create',
    re: /\b(tao|lam|xay dung|dung)\s+(du an|ung dung|phan mem|app)\s+(.+)/,
    async run(m, raw, n) {
      const start = m.index + m[0].length - m[3].length;
      const restRaw = raw.slice(start).trim();
      const restN = n.slice(start);
      const sp = restN.search(/\b(mo ta|yeu cau|voi cac|gom cac|co cac|voi)\b/);
      let name = sp > 2 ? restRaw.slice(0, sp) : restRaw.split(/\s+/).slice(0, 6).join(' ');
      let desc = sp > 2 ? restRaw.slice(sp).replace(/^(mô tả|yêu cầu|với các|gồm các|có các|với)\s*/i, '') : restRaw;
      name = titleCase(name.trim().replace(/[,.;:\s]+$/, '')).slice(0, 60);
      desc = (desc || restRaw).trim();
      await openStudioTab('create');
      const ni = $('input-proj-name'), di = $('input-proj-desc'), form = $('project-form');
      if (!ni || !di || !form) return { ok: false, msg: 'Không tìm thấy biểu mẫu Tạo Dự Án.' };
      ni.value = name; di.value = desc;
      ni.dispatchEvent(new Event('input', { bubbles: true })); di.dispatchEvent(new Event('input', { bubbles: true }));
      form.requestSubmit();
      return { ok: true, msg: `Đang tạo dự án “${name}” — AI Agent bắt đầu phân tích.` };
    },
  },
  {
    id: 'revise',
    re: /^(chua ok|chua dat|khong dat|sua lai|yeu cau sua|chinh sua|gop y|sua)\b[:, ]*/,
    async run(m, raw) {
      const arg = raw.slice(m[0].length).trim();
      if (!arg) return { ok: false, msg: 'Hãy nói kèm góp ý, ví dụ: “chưa OK, đổi sang nền sáng và nút to hơn”.' };
      const inp = $('fs-revision-input'), form = $('fs-revision-form');
      if (!inp || !form || !visible(inp)) return { ok: false, msg: 'Chưa mở cửa sổ nghiệm thu Xưởng Thật.' };
      inp.value = arg;
      form.requestSubmit();
      return { ok: true, msg: `Đã gửi góp ý cho AI Agent: “${arg}”.` };
    },
  },
  {
    id: 'approve',
    re: /\b(dat yeu cau|duyet|nghiem thu|chap nhan|dong y duyet)\b/,
    run: () => {
      const b = $('btn-fs-approve');
      if (!b || !visible(b)) return { ok: false, msg: 'Chưa có dự án nào đang chờ nghiệm thu.' };
      if (b.disabled) return { ok: false, msg: 'Dự án chưa sẵn sàng để duyệt.' };
      b.click();
      return { ok: true, msg: 'Đã duyệt — Leader MRT tổng hợp vào Phòng Code.' };
    },
  },
  {
    id: 'report-stop',
    re: /\b(dung doc|ngung doc|im lang|thoi doc|dung bao cao)\b/,
    run: () => { document.querySelector('[data-report-stop]')?.click(); click('btn-voice-cancel'); return { ok: true, msg: 'Đã dừng đọc.' }; },
  },
  {
    id: 'report',
    re: /\b(nghe|doc|phat|cho nghe)\s+(lai\s+)?bao cao\b/,
    run: () => {
      const b = document.querySelector('[data-report-all]');
      if (!b) return { ok: false, msg: 'Hãy mở một dự án trong Xưởng Thật trước để các agent có gì báo cáo.' };
      b.click();
      return { ok: true, msg: 'Các agent đang đọc báo cáo.' };
    },
  },
  { id: 'studio', re: /\b(mo|vao)\s+studio\b/, run: () => (click('btn-fs-studio-page') || click('btn-open-studio-page') ? { ok: true, msg: 'Đã mở Studio.' } : { ok: false, msg: 'Không mở được Studio.' }) },
  { id: 'coderoom', re: /\bphong code\b/, run: () => (click('btn-fs-focus-coderoom') ? { ok: true, msg: 'Camera chuyển tới Phòng Code.' } : { ok: false, msg: 'Chưa có dự án để xem Phòng Code.' }) },
  { id: 'agy', re: /\bantigravity\b/, run: () => (click('btn-fs-antigravity') || click('btn-open-antigravity-quick') ? { ok: true, msg: 'Đang mở Antigravity.' } : { ok: false, msg: 'Chưa có dự án để mở Antigravity.' }) },
  {
    id: 'factory',
    re: /\b(xuong that|quy trinh xuong)\b/,
    async run() { await openStudioTab('factory'); return { ok: true, msg: 'Đã mở tab Xưởng Thật.' }; },
  },
  { id: 'pause', re: /\b(tam dung|tiep tuc)\b/, run: () => (click('btn-sim-pause') ? { ok: true, msg: 'Đã đổi trạng thái mô phỏng.' } : { ok: false, msg: 'Không tìm thấy nút tạm dừng.' }) },
  {
    id: 'lang',
    re: /\b(tieng anh|english|tieng viet|vietnamese)\b/,
    run: (m) => {
      const b = $('btn-lang-toggle');
      if (!b) return { ok: false, msg: 'Không tìm thấy nút đổi ngôn ngữ.' };
      const wantEn = /anh|english/.test(m[1]);
      const isEn = /EN/i.test(b.textContent);
      if (wantEn !== isEn) b.click();
      return { ok: true, msg: wantEn ? 'Switched to English.' : 'Đã chuyển sang tiếng Việt.' };
    },
  },
  ...[
    ['cam-overview', /\b(toan canh|tong quan|goc rong)\b/, '1', 'Camera: toàn cảnh.'],
    ['cam-led', /\b(man hinh led|tuong led|led)\b/, '2', 'Camera: màn hình LED.'],
    ['cam-dev', /\b(ban dev|khu lap trinh|lap trinh vien)\b/, '3', 'Camera: khu bàn dev.'],
    ['cam-top', /\b(tu tren|goc tren|nhin tu tren)\b/, '4', 'Camera: nhìn từ trên.'],
    ['cam-mrt', /\b(leader|sep mrt)\b/, 'm', 'Camera: Leader MRT.'],
    ['win-supreme', /\bchi dao\b/, 'p', 'Đã bật/tắt bảng Chỉ đạo.'],
    ['win-settings', /\b(tuy chinh|cai dat)\b/, 't', 'Đã bật/tắt Tùy chỉnh hệ thống.'],
    ['win-voice', /\b(giong noi|cit voice)\b/, 'v', 'Đã bật/tắt cửa sổ Giọng nói.'],
    ['win-ai', /\b(mo hinh ai|model ai)\b/, 'a', 'Đã bật/tắt Mô hình AI.'],
    ['win-report', /\bbao cao\b/, 'r', 'Đã bật/tắt Báo cáo.'],
    ['win-yt', /\byoutube\b/, 'y', 'Đã bật/tắt YouTube Mini.'],
    ['flycam', /\b(flycam|bay camera|camera bay)\b/, 'f', 'Đã đổi chế độ Flycam.'],
    ['night', /\b(ban dem|che do dem)\b/, 'n', 'Đã đổi chế độ đêm.'],
    ['meeting', /\bhop\b/, 'b', 'Đã đổi chế độ họp.'],
    ['space', /\bkhong gian\b/, 'u', 'Đã đổi chế độ không gian.'],
    ['close', /\b(dong lai|thoat|quay lai|dong)\b/, 'Escape', 'Đã đóng / quay lại.'],
  ].map(([id, re, key, msg]) => ({ id, re, run: () => { pressKey(key); return { ok: true, msg }; } })),
];

const WAKE = /^(hey |ok |alo |nay )?(mrt|tro ly|em|sep)( oi| nhe| a)?[ ,.:]*/;

/** Phân tích & thực thi một câu lệnh (đã là chữ). Trả về { ok, msg, id }. */
export async function runVoiceCommand(text) {
  const raw0 = String(text || '').normalize('NFC').trim();
  if (!raw0) return { ok: false, msg: 'Không nghe thấy gì.' };
  let n = fold(raw0);
  let raw = raw0;
  const w = n.match(WAKE);
  if (w && w[0].length < n.length) { n = n.slice(w[0].length); raw = raw.slice(w[0].length); }
  n = n.replace(/[.!?]+$/, '');
  for (const rule of RULES) {
    const m = n.match(rule.re);
    if (!m) continue;
    try {
      const res = await rule.run(m, raw, n);
      return { id: rule.id, ...res };
    } catch (e) {
      return { id: rule.id, ok: false, msg: `Lỗi khi chạy lệnh: ${e.message}` };
    }
  }
  return { ok: false, msg: `Chưa hiểu: “${raw0}”. Nói “trợ giúp” để xem các lệnh.` };
}

/* ---------- giao diện + nhận dạng giọng nói ---------- */
function loadCfg() {
  try { return { always: false, ...JSON.parse(localStorage.getItem(LS) || '{}') }; } catch { return { always: false }; }
}

export function initVoiceCommand() {
  if (document.getElementById('vc-fab')) return;
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const cfg = loadCfg();

  const root = document.createElement('div');
  root.id = 'vc-root';
  root.innerHTML = `
    <div id="vc-panel" hidden>
      <div class="vc-head"><b>🎙 Ra lệnh giọng nói</b><span class="vc-sp"></span>
        <label class="vc-always" title="Luôn nghe — chỉ làm theo câu bắt đầu bằng “MRT …”"><input type="checkbox" id="vc-always"> Luôn nghe (“MRT …”)</label>
        <button type="button" id="vc-close" class="vc-x" aria-label="Đóng">✕</button></div>
      <div id="vc-heard" class="vc-heard">${SR ? 'Bấm 🎙 rồi nói lệnh. Ví dụ: “tạo dự án quản lý kho, mô tả nhập xuất tồn”.' : 'Trình duyệt này không hỗ trợ micro — hãy gõ lệnh vào ô bên dưới (Chrome/Edge hỗ trợ giọng nói).'}</div>
      <div id="vc-result" class="vc-result"></div>
      <form id="vc-form" class="vc-form"><input id="vc-text" type="text" placeholder="Hoặc gõ lệnh… (ví dụ: toàn cảnh)" autocomplete="off"><button type="submit">Gửi</button></form>
      <details class="vc-help"><summary>Các lệnh có thể nói</summary><ul id="vc-help-list"></ul></details>
    </div>
    <button type="button" id="vc-fab" title="Ra lệnh giọng nói (Ctrl + Space)" aria-label="Ra lệnh giọng nói">🎙</button>`;
  document.body.appendChild(root);
  const $q = (s) => root.querySelector(s);
  const panel = $q('#vc-panel'), fab = $q('#vc-fab'), heard = $q('#vc-heard'), result = $q('#vc-result');
  $q('#vc-help-list').innerHTML = HELP.map(([c, d]) => `<li><b>${c}</b><span>${d}</span></li>`).join('');
  $q('#vc-always').checked = cfg.always;

  const showResult = (r) => {
    result.className = 'vc-result ' + (r.ok ? 'ok' : 'err');
    result.textContent = (r.ok ? '✓ ' : '⚠ ') + r.msg;
    if (r.help) { const d = $q('.vc-help'); d.open = true; }
  };
  const handle = async (text, { fromAlways = false } = {}) => {
    if (fromAlways && !WAKE.test(fold(text)) ) { heard.textContent = `(bỏ qua — thiếu từ khóa “MRT”): ${text}`; return; }
    heard.textContent = `🗣 ${text}`;
    showResult(await runVoiceCommand(text));
  };
  window.mrtVoiceCommand = (t) => handle(t);

  $q('#vc-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const inp = $q('#vc-text');
    const v = inp.value.trim();
    if (v) { handle(v); inp.value = ''; }
  });
  $q('#vc-close').addEventListener('click', () => { panel.hidden = true; stop(); });

  let rec = null, listening = false, wantOn = false;
  function setUi() { fab.classList.toggle('on', listening); fab.textContent = listening ? '⏺' : '🎙'; }
  function build() {
    if (!SR) return null;
    const r = new SR();
    r.lang = 'vi-VN';
    r.interimResults = true;
    r.continuous = cfg.always;
    r.maxAlternatives = 3;
    r.onstart = () => { listening = true; setUi(); heard.textContent = '🎙 Đang nghe…'; };
    r.onresult = (ev) => {
      let interim = '';
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        const res = ev.results[i];
        const t = res[0].transcript.trim();
        if (res.isFinal) handle(t, { fromAlways: cfg.always }); else interim += t + ' ';
      }
      if (interim) heard.textContent = `… ${interim}`;
    };
    r.onerror = (e) => {
      if (e.error === 'no-speech' || e.error === 'aborted') return;
      wantOn = false;
      const m = { 'not-allowed': 'Trình duyệt chưa cho phép micro — bấm biểu tượng khóa trên thanh địa chỉ để cho phép.', 'service-not-allowed': 'Dịch vụ nhận dạng giọng nói bị chặn.', network: 'Nhận dạng giọng nói cần Internet (Google).', 'audio-capture': 'Không tìm thấy micro.' }[e.error] || `Lỗi micro: ${e.error}`;
      showResult({ ok: false, msg: m });
    };
    r.onend = () => {
      listening = false; setUi();
      if (wantOn && cfg.always) { try { r.start(); } catch { /* đang khởi động */ } } else wantOn = false;
    };
    return r;
  }
  function start() {
    if (!SR) { panel.hidden = false; $q('#vc-text').focus(); return; }
    rec = build();
    wantOn = true;
    try { rec.start(); } catch { /* đã chạy */ }
  }
  function stop() { wantOn = false; try { rec?.stop(); } catch { /* ignore */ } }
  function toggle() { panel.hidden = false; (listening ? stop : start)(); }

  fab.addEventListener('click', () => { if (panel.hidden) { panel.hidden = false; if (SR) start(); else $q('#vc-text').focus(); } else toggle(); });
  $q('#vc-always').addEventListener('change', (e) => {
    cfg.always = e.target.checked;
    try { localStorage.setItem(LS, JSON.stringify(cfg)); } catch { /* ignore */ }
    if (listening) { stop(); setTimeout(start, 250); }
  });
  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.code === 'Space') { e.preventDefault(); if (panel.hidden) panel.hidden = false; toggle(); }
  });
}
