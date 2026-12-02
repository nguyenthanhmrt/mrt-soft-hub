// Xưởng Thật — UI preview builder.
// Design system: skill "mobile-app-ui-design" (8-pt grid, 60/30/10 colour rule, <=4 font sizes & 2 weights,
// thumb-zone primary actions, empty/error/loading/success states, peak-end moments, 44pt tap targets).
// Interactive parts ported from skill "lucian-uxui" (MIT): #039 Sliding pill tabs, #435 Toast notifications,
// #021 Day–night sky switch. Their CSS/JS is kept as returned by the CLI; only sizes/data were adapted.
import { LUCIAN_HTML } from './lucianData.js';

const LUCIAN = (id) => LUCIAN_HTML[id];

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Pull <style> and <script> bodies out of a Lucian element file (kept verbatim). */
function lucianParts(id) {
  const src = LUCIAN(id);
  const license = (src.match(/<!-- Lucian UX\/UI Prompt[^>]*-->/) || [''])[0];
  const css = (src.match(/<style>([\s\S]*?)<\/style>/) || [, ''])[1];
  const html = (src.match(/<\/style>\s*([\s\S]*?)\s*<script>/) || [, ''])[1];
  const js = (src.match(/<script>([\s\S]*?)<\/script>/) || [, ''])[1];
  return { license, css, html, js };
}

const TOKENS_CSS = `
/* Lucian --ux-* tokens mapped onto the project's theme variables */
:root{
  --ux-page:var(--bg); --ux-surface:var(--card); --ux-surface-2:var(--sub);
  --ux-surface-3:color-mix(in srgb,var(--sub) 82%,var(--text));
  --ux-ink:var(--text); --ux-ink-2:color-mix(in srgb,var(--text) 68%,transparent);
  --ux-ink-3:color-mix(in srgb,var(--text) 45%,transparent);
  --ux-line:var(--line); --ux-line-2:color-mix(in srgb,var(--text) 18%,transparent);
  --ux-accent:var(--accent); --ux-accent-soft:color-mix(in srgb,var(--accent) 14%,transparent);
  --ux-mint:#10b981; --ux-danger:#ef4444;
  --ux-shadow:var(--shadow); --ux-shadow-strong:var(--shadow-strong);
  --ux-ease:cubic-bezier(.2,.8,.2,1); --ux-spring:cubic-bezier(.34,1.45,.64,1);
}
.ux,.ux *,.ux *::before,.ux *::after{box-sizing:border-box}
.ux{color:var(--ux-ink);-webkit-tap-highlight-color:transparent}
.ux :focus-visible{outline:2px solid var(--ux-accent);outline-offset:3px}
@media (prefers-reduced-motion:reduce){.ux,.ux *,.ux *::before,.ux *::after{animation-duration:.001ms!important;animation-iteration-count:1!important;transition-duration:.001ms!important}}
`;

// Design-system CSS. Scale: 12 / 14 / 18 / 32 px, weights 500 / 700, spacing 4·8·12·16·24·32.
const APP_CSS = `
:root{
  --bg:#0b1220; --card:#121c31; --sub:#1a2740; --text:#f1f5f9; --line:rgba(148,163,184,.16);
  --shadow:rgba(2,6,23,.35); --shadow-strong:rgba(2,6,23,.6);
  --accent:#38bdf8; --good:#10b981; --bad:#ef4444; --key-size:18px;
  --rad:16px; --rad-l:24px;
  --fs-s:12px; --fs-m:14px; --fs-l:18px; --fs-xl:32px;
}
:root[data-theme="light"]{
  --bg:#eef2f7; --card:#ffffff; --sub:#e8edf4; --text:#0f172a; --line:rgba(15,23,42,.1);
  --shadow:rgba(51,65,85,.14); --shadow-strong:rgba(51,65,85,.28);
}
:root[data-glass="liquid"]{
  --bg:#081226; --card:rgba(255,255,255,.09); --sub:rgba(255,255,255,.13); --text:#f8fafc; --line:rgba(255,255,255,.22);
}
:root[data-glass="liquid"] body{
  background:
    radial-gradient(620px 360px at 14% 8%, color-mix(in srgb,var(--accent) 28%,transparent), transparent 65%),
    radial-gradient(520px 340px at 88% 82%, rgba(139,92,246,.24), transparent 65%),
    linear-gradient(155deg,#071022 0%,#0d1b36 52%,#091428 100%);
  background-attachment:fixed;
}
:root[data-glass="liquid"][data-theme="light"]{
  --bg:#e6eef9; --card:rgba(255,255,255,.58); --sub:rgba(255,255,255,.68); --text:#0f172a; --line:rgba(255,255,255,.78);
}
:root[data-glass="liquid"][data-theme="light"] body{
  background:
    radial-gradient(620px 360px at 14% 8%, color-mix(in srgb,var(--accent) 24%,transparent), transparent 65%),
    radial-gradient(520px 340px at 88% 82%, rgba(56,189,248,.22), transparent 65%),
    linear-gradient(155deg,#e2ecf8 0%,#f2f6fc 55%,#e5eefb 100%);
}
:root[data-glass="liquid"] .card,
:root[data-glass="liquid"] .kpi,
:root[data-glass="liquid"] .item,
:root[data-glass="liquid"] .chip,
:root[data-glass="liquid"] .u039-tabs{
  backdrop-filter:blur(20px) saturate(165%);
  -webkit-backdrop-filter:blur(20px) saturate(165%);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 16px 34px -18px rgba(2,6,23,.55);
}
*{box-sizing:border-box}
html,body{margin:0;height:100%}
body{font-family:'Segoe UI',system-ui,-apple-system,Roboto,sans-serif;font-size:var(--fs-m);font-weight:500;
  background:var(--bg);color:var(--text);-webkit-font-smoothing:antialiased;transition:background .4s var(--ux-ease),color .4s var(--ux-ease)}
.mono{font-family:Consolas,'JetBrains Mono',monospace;font-variant-numeric:tabular-nums}
.app{max-width:560px;min-height:100%;margin:0 auto;display:flex;flex-direction:column;padding:16px 16px 0}
.hdr{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:16px}
.hdr-id{display:flex;align-items:center;gap:12px;min-width:0}
.app-ico{width:48px;height:48px;flex:none;border-radius:var(--rad);object-fit:cover;box-shadow:0 0 0 1px var(--line),0 10px 20px -12px var(--shadow-strong)}
.hdr h1{margin:0;font-size:var(--fs-l);font-weight:700;letter-spacing:-.01em;line-height:1.25}
.hdr small{display:block;font-size:var(--fs-s);color:color-mix(in srgb,var(--text) 62%,transparent);margin-top:4px}
.badge{font-size:var(--fs-s);font-weight:700;padding:4px 12px;border-radius:999px;color:var(--accent);
  background:color-mix(in srgb,var(--accent) 12%,transparent);border:1px solid color-mix(in srgb,var(--accent) 28%,transparent);white-space:nowrap}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 16px}
.chip{font-size:var(--fs-s);padding:4px 12px;border-radius:999px;background:var(--sub);border:1px solid var(--line)}
main{flex:1;min-height:0}
.pane{display:none;animation:paneIn .45s var(--ux-ease)}
.pane.on{display:block}
@keyframes paneIn{from{opacity:0;transform:translateX(calc(var(--dir,1)*24px))}to{opacity:1;transform:none}}
.card{background:var(--card);border-radius:var(--rad-l);padding:16px;margin-bottom:16px;
  box-shadow:0 0 0 1px var(--line),0 16px 32px -20px var(--shadow-strong),0 2px 8px -4px var(--shadow)}
.sec{font-size:var(--fs-s);font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:color-mix(in srgb,var(--text) 55%,transparent);margin:0 0 12px}
.btn{min-height:44px;min-width:44px;padding:0 16px;border:0;border-radius:var(--rad);font:inherit;font-weight:700;color:var(--text);
  background:var(--sub);box-shadow:inset 0 1px 0 rgba(255,255,255,.06);cursor:pointer;transition:transform .15s var(--ux-ease),background .2s,box-shadow .2s}
.btn:active{transform:scale(.95)}
.btn.primary{background:var(--accent);color:#041320;box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 12px 24px -12px var(--accent)}
.btn.good{background:var(--good);color:#04130d;box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 12px 24px -12px var(--good)}
.btn.bad{background:var(--bad);color:#fff}
.btn.soft{background:color-mix(in srgb,var(--accent) 12%,transparent);color:var(--accent);box-shadow:0 0 0 1px color-mix(in srgb,var(--accent) 22%,transparent)}
.field{width:100%;min-height:48px;padding:0 16px;border:0;border-radius:var(--rad);background:var(--sub);color:var(--text);font:inherit;box-shadow:0 0 0 1px var(--line)}
.field:focus{outline:2px solid var(--accent);outline-offset:1px}
.row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.row>.field{flex:1;min-width:120px}
.empty{text-align:center;padding:32px 16px;color:color-mix(in srgb,var(--text) 62%,transparent)}
.empty b{display:block;color:var(--text);font-size:var(--fs-l);font-weight:700;margin:8px 0 4px}
.empty .ico{font-size:32px}
.empty .btn{margin-top:16px}
.item{display:flex;align-items:center;gap:12px;padding:12px;border-radius:var(--rad);background:var(--sub);margin-bottom:8px}
.item .grow{flex:1;min-width:0}
.item b{display:block;font-weight:700}
.item small{display:block;font-size:var(--fs-s);color:color-mix(in srgb,var(--text) 58%,transparent);margin-top:4px}
.avatar{flex:none;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;font-weight:700;color:#fff;
  background:var(--c,var(--accent));box-shadow:inset 0 1px 0 rgba(255,255,255,.35)}

/* Calculator */
.calc-top{display:grid;gap:16px}
@media (min-width:720px){.calc-top{grid-template-columns:1.1fr .9fr;align-items:start}}
.screen{background:var(--sub);border-radius:var(--rad-l);padding:16px 24px;text-align:right;box-shadow:inset 0 2px 8px -4px var(--shadow-strong);margin-bottom:16px;min-height:112px;
  display:flex;flex-direction:column;justify-content:flex-end}
.screen .expr{font-size:var(--fs-s);color:color-mix(in srgb,var(--text) 55%,transparent);min-height:16px}
.screen .val{font-size:var(--fs-xl);font-weight:700;line-height:1.2;word-break:break-all;margin-top:4px;transition:color .2s}
.screen .val.pop{animation:pop .45s cubic-bezier(.34,1.7,.5,1)}
.screen .val.err{color:var(--bad)}
@keyframes pop{from{transform:scale(.88)}to{transform:none}}
.keys{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.k{height:56px;border:0;border-radius:var(--rad);font:inherit;font-size:var(--key-size);font-weight:700;color:var(--text);background:var(--sub);cursor:pointer;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.06),0 6px 12px -8px var(--shadow-strong);transition:transform .12s var(--ux-ease),filter .2s}
.k:active{transform:scale(.93)}
.k.fn{background:color-mix(in srgb,var(--text) 14%,var(--sub))}
.k.op{background:color-mix(in srgb,var(--accent) 16%,var(--sub));color:var(--accent)}
.k.eq{background:var(--accent);color:#041320;box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 12px 24px -12px var(--accent)}
.k.call{background:var(--good);color:#04130d}

/* Dialer */
.num{background:var(--sub);border-radius:var(--rad-l);padding:16px 24px;min-height:80px;display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:16px}
.num .n{font-size:var(--fs-xl);font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.num .who{font-size:var(--fs-s);color:var(--accent);min-height:16px}
.pad{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:16px}
.callbar{display:grid;grid-template-columns:1fr 2fr 1fr;gap:8px;align-items:center}
.callbar .go{height:64px;font-size:var(--fs-l)}
.call-ov{position:fixed;inset:0;z-index:50;display:none;flex-direction:column;align-items:center;justify-content:center;gap:16px;text-align:center;
  background:radial-gradient(120% 90% at 50% 20%,color-mix(in srgb,var(--accent) 22%,var(--bg)),var(--bg));padding:32px}
.call-ov.on{display:flex;animation:paneIn .4s var(--ux-ease)}
.rings{position:relative;width:112px;height:112px;display:grid;place-items:center}
.rings i{position:absolute;inset:0;border-radius:50%;border:2px solid var(--accent);opacity:0;animation:ring 2.2s var(--ux-ease) infinite}
.rings i:nth-child(2){animation-delay:.7s}.rings i:nth-child(3){animation-delay:1.4s}
.rings .avatar{width:88px;height:88px;font-size:32px;position:relative}
@keyframes ring{0%{transform:scale(.8);opacity:.7}100%{transform:scale(1.5);opacity:0}}
.call-ov .st{font-size:var(--fs-m);color:color-mix(in srgb,var(--text) 65%,transparent)}
.call-ov .tm{font-size:var(--fs-xl);font-weight:700}
.call-acts{display:flex;gap:16px;align-items:center;margin-top:8px}
.call-acts .btn{width:64px;height:64px;border-radius:50%;padding:0;font-size:var(--fs-l)}
.call-acts .btn.on{background:var(--accent);color:#041320}
.sum{margin-top:8px;padding:16px;border-radius:var(--rad-l);background:var(--card);box-shadow:0 0 0 1px var(--line);display:none}
.sum.on{display:block;animation:pop .5s cubic-bezier(.34,1.7,.5,1)}

/* Customise */
.swatches{display:flex;gap:12px;flex-wrap:wrap}
.sw{width:44px;height:44px;border-radius:50%;border:0;padding:0;background:var(--c);box-shadow:inset 0 1px 0 rgba(255,255,255,.4);cursor:pointer;transition:transform .2s var(--ux-spring)}
.sw[aria-pressed="true"]{box-shadow:0 0 0 3px var(--card),0 0 0 5px var(--c)}
.sw:active{transform:scale(.9)}
.range{width:100%;accent-color:var(--accent);height:44px}
.preview-key{display:inline-grid;place-items:center;width:56px;height:56px;border-radius:var(--rad);background:var(--accent);color:#041320;font-weight:700;font-size:var(--key-size)}
.sky{display:flex;justify-content:center;zoom:.82;margin:-12px 0}

/* KPI / generic */
.kpis{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:16px}
.kpi{background:var(--sub);border-radius:var(--rad);padding:12px}
.kpi span{display:block;font-size:var(--fs-s);color:color-mix(in srgb,var(--text) 58%,transparent)}
.kpi b{font-size:var(--fs-l);color:var(--accent)}
.skeleton{height:16px;border-radius:8px;background:linear-gradient(90deg,var(--sub),color-mix(in srgb,var(--sub) 70%,var(--text)),var(--sub));background-size:200% 100%;animation:sk 1.2s linear infinite;margin-bottom:8px}
@keyframes sk{to{background-position:-200% 0}}

/* Dock: primary navigation lives in the thumb zone (bottom) */
.dock{position:sticky;bottom:0;z-index:10;margin:0 -16px;padding:12px 16px 16px;
  background:linear-gradient(to top,var(--bg) 72%,transparent)}
.dock .ux.u039{width:100%;height:auto}
.dock .u039-tabs{box-shadow:0 0 0 1px var(--ux-line),0 12px 28px -16px var(--shadow-strong)}
.dock .u039-tab{height:44px;font-size:13px;padding:0 4px}
.dock .u039-tab span{display:block}
.dock .u039-tab .ti{font-style:normal}
@media (max-width:420px){.dock .u039-tab{font-size:12px;padding:0 2px}.dock .u039-tab .ti{display:none}}
.toasts{position:fixed;left:0;right:0;bottom:88px;height:96px;z-index:60;pointer-events:none;display:flex;justify-content:center}
.toasts .u435{position:relative;width:min(380px,calc(100% - 32px));height:96px;pointer-events:none}
.toasts .u435 *{pointer-events:auto}
`;

function dockTabs(tabs) {
  return tabs
    .map((t, i) => `<button class="u039-tab" type="button" role="tab" aria-selected="${i === 0}" data-pane="${t.id}"><i class="ti">${t.icon}</i> ${esc(t.label)}</button>`)
    .join('\n        ');
}

/** The ported #039 behaviour: pill glides to the chosen tab; arrow keys move between tabs. */
const TABS_JS = String.raw`
(function () {
  var root = document.getElementById('dock-tabs');
  var tabs = Array.prototype.slice.call(root.querySelectorAll('.u039-tab'));
  var pill = root.querySelector('.u039-pill');
  var panes = {};
  document.querySelectorAll('.pane').forEach(function (p) { panes[p.dataset.pane] = p; });
  var cur = 0;
  function movePill(animate) {
    var t = tabs[cur];
    if (!animate) pill.style.transition = 'none';
    pill.style.setProperty('--x', t.offsetLeft + 'px');
    pill.style.setProperty('--w', t.offsetWidth + 'px');
    if (!animate) { void pill.offsetWidth; pill.style.transition = ''; }
  }
  function select(i, focus) {
    if (i === cur && panes[tabs[i].dataset.pane].classList.contains('on')) return;
    var dir = i >= cur ? 1 : -1;
    cur = i;
    tabs.forEach(function (t, k) { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; });
    if (focus) tabs[i].focus();
    movePill(true);
    Object.keys(panes).forEach(function (id) { panes[id].classList.toggle('on', id === tabs[i].dataset.pane); });
    var p = panes[tabs[i].dataset.pane];
    p.style.setProperty('--dir', dir);
    p.style.animation = 'none'; void p.offsetWidth; p.style.animation = '';
    try { localStorage.setItem('mrt_tab', String(i)); } catch (e) {}
    window.dispatchEvent(new CustomEvent('mrt:tab', { detail: tabs[i].dataset.pane }));
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { select(i); });
    t.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { e.preventDefault(); select((i + d + tabs.length) % tabs.length, true); }
    });
  });
  window.mrtGoTab = function (id) { var i = tabs.findIndex(function (t) { return t.dataset.pane === id; }); if (i >= 0) select(i); };
  var start = 0;
  try { start = Math.min(tabs.length - 1, Number(localStorage.getItem('mrt_tab')) || 0); } catch (e) {}
  cur = start;
  tabs.forEach(function (t, k) { t.tabIndex = k === cur ? 0 : -1; t.setAttribute('aria-selected', String(k === cur)); });
  Object.keys(panes).forEach(function (id) { panes[id].classList.toggle('on', id === tabs[cur].dataset.pane); });
  movePill(false);
  window.addEventListener('resize', function () { movePill(false); });
})();
`;

function toastBlock() {
  const p = lucianParts('435');
  // Adapted: no demo "Save" trigger; fixed container; custom message via window.mrtToast(msg).
  let js = p.js
    .replace("var root = document.currentScript.previousElementSibling;", "var root = document.getElementById('toast-root');")
    .replace("var tr = root.querySelector('.u435-tr'), rg = root.querySelector('.u435-rg');", "var tr = document.body, rg = root.querySelector('.u435-rg');")
    .replace("var T = { saved: 'Changes saved', undone: 'Undone', undo: 'Undo', close: 'Dismiss' };", "var T = { saved: 'Đã lưu', undone: 'Đã hoàn tác', undo: 'Hoàn tác', close: 'Đóng' };")
    .replace("function make(animate) {", "function make(animate, msg) {")
    .replace("bs[0].textContent = T.saved; bs[1].textContent = T.undone;", "bs[0].textContent = msg || T.saved; bs[1].textContent = T.undone;")
    .replace("  tr.addEventListener('click', function () { make(true); });\n  make(false);", "  window.mrtToast = function (msg) { make(true, msg); };");
  return { css: p.css, js, license: p.license };
}

function skyBlock() {
  const p = lucianParts('021');
  // Adapted: wired to the app theme instead of a standalone demo; copy translated to Vietnamese.
  const js = p.js
    .replace("var root = document.currentScript.previousElementSibling;", "var root = document.getElementById('sky-root');")
    .replace(
      "    sw.setAttribute('aria-checked', String(night));",
      "    sw.setAttribute('aria-checked', String(night));\n    if (window.mrtSetTheme) window.mrtSetTheme(night ? 'dark' : 'light', true);"
    );
  const html = p.html
    .replace('<div class="ux u021">', '<div class="ux u021" id="sky-root">')
    .replace('aria-label="Night sky mode"', 'aria-label="Chế độ ban đêm (chủ đề Tối)"')
    .replace('Clear day<small>2:30 PM</small>', 'Chủ đề Sáng<small>Ban ngày</small>')
    .replace('Quiet night<small>9:30 PM</small>', 'Chủ đề Tối<small>Ban đêm</small>');
  return { css: p.css, html, js, license: p.license };
}

function paneCalc(rf) {
  return `
  <section class="pane" data-pane="calc" aria-label="Máy tính">
    <div class="calc-top">
      <div>
        <div class="screen" aria-live="polite">
          <div class="expr mono" id="expr">Sẵn sàng tính toán</div>
          <div class="val mono" id="val">0</div>
        </div>
        <div class="keys" id="keys">
          <button class="k fn" data-k="C" aria-label="Xóa hết">C</button>
          <button class="k fn" data-k="DEL" aria-label="Xóa một ký tự">⌫</button>
          <button class="k fn" data-k="%">%</button>
          <button class="k op" data-k="/" aria-label="Chia">÷</button>
          <button class="k" data-k="7">7</button><button class="k" data-k="8">8</button><button class="k" data-k="9">9</button>
          <button class="k op" data-k="*" aria-label="Nhân">×</button>
          <button class="k" data-k="4">4</button><button class="k" data-k="5">5</button><button class="k" data-k="6">6</button>
          <button class="k op" data-k="-" aria-label="Trừ">−</button>
          <button class="k" data-k="1">1</button><button class="k" data-k="2">2</button><button class="k" data-k="3">3</button>
          <button class="k op" data-k="+" aria-label="Cộng">+</button>
          <button class="k" data-k="0">0</button><button class="k" data-k=".">.</button>
          <button class="k call" data-k="CALL" aria-label="Gọi số đang nhập">📞</button>
          <button class="k eq" data-k="=" aria-label="Bằng">=</button>
        </div>
      </div>
      <div class="card">
        <p class="sec">Gần đây</p>
        <div id="recent-calc"></div>
      </div>
    </div>
  </section>`;
}

function paneDial(rf) {
  const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#']
    .map((d) => `<button class="k" data-d="${d}">${d}</button>`)
    .join('');
  return `
  <section class="pane" data-pane="dial" aria-label="Bàn phím quay số">
    <div class="num">
      <div style="min-width:0">
        <div class="who" id="dial-who"></div>
        <div class="n mono" id="dial-n">0901234567</div>
      </div>
      <button class="btn" id="dial-del" aria-label="Xóa một số">⌫</button>
    </div>
    <div class="pad">${digits}</div>
    <div class="callbar">
      <button class="btn" id="dial-clear" aria-label="Xóa số">✕ Xóa</button>
      <button class="btn good go" id="dial-go">📞 Gọi ngay</button>
      <button class="btn soft" id="dial-sos" aria-label="Gọi khẩn cấp 115">🚑 115</button>
    </div>
    <div class="card" style="margin-top:16px">
      <p class="sec">Gọi lại nhanh</p>
      <div class="row" id="dial-recent"></div>
    </div>
  </section>`;
}

function paneContacts() {
  return `
  <section class="pane" data-pane="contacts" aria-label="Danh bạ">
    <div class="card">
      <input class="field" id="ct-search" type="search" placeholder="Tìm tên hoặc số điện thoại..." aria-label="Tìm liên hệ" />
    </div>
    <div class="card"><p class="sec">Liên hệ</p><div id="ct-list"></div></div>
    <div class="card">
      <p class="sec">Thêm liên hệ mới</p>
      <div class="row" style="margin-bottom:8px">
        <input class="field" id="ct-name" type="text" placeholder="Tên liên hệ" aria-label="Tên liên hệ" />
        <input class="field" id="ct-num" type="tel" placeholder="Số điện thoại" aria-label="Số điện thoại" />
      </div>
      <button class="btn primary" id="ct-add" style="width:100%">+ Lưu vào danh bạ</button>
    </div>
  </section>`;
}

function paneCustom(sky) {
  return `
  <section class="pane" data-pane="custom" aria-label="Tùy chỉnh giao diện">
    <div class="card">
      <p class="sec">Chủ đề ngày / đêm</p>
      <div class="sky" id="sky-root-wrap">${sky.html}</div>
    </div>
    <div class="card">
      <p class="sec">Màu nhấn</p>
      <div class="swatches" id="swatches">
        ${['#38bdf8', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6']
          .map((c) => `<button class="sw" style="--c:${c}" data-accent="${c}" aria-pressed="false" aria-label="Màu ${c}"></button>`)
          .join('')}
      </div>
    </div>
    <div class="card">
      <p class="sec">Cỡ chữ phím: <span id="ks-val">18</span>px</p>
      <input class="range" id="ks" type="range" min="14" max="26" value="18" aria-label="Cỡ chữ phím" />
      <div class="row" style="margin-top:8px"><span class="preview-key">7</span><span class="preview-key" style="background:var(--sub);color:var(--text)">+</span>
        <button class="btn" id="reset-ui" style="margin-left:auto">↺ Mặc định</button></div>
    </div>
  </section>`;
}

function paneHistory() {
  return `
  <section class="pane" data-pane="hist" aria-label="Lịch sử">
    <div class="card"><p class="sec">Phép tính</p><div id="h-calc"></div></div>
    <div class="card"><p class="sec">Nhật ký cuộc gọi</p><div id="h-calls"></div></div>
    <button class="btn" id="h-clear" style="width:100%;margin-bottom:16px">🗑 Xóa toàn bộ lịch sử</button>
  </section>`;
}

const CALL_OVERLAY = `
<div class="call-ov" id="call-ov" role="dialog" aria-modal="true" aria-label="Cuộc gọi">
  <div class="rings" aria-hidden="true"><i></i><i></i><i></i><div class="avatar" id="co-av">📞</div></div>
  <div><div style="font-size:var(--fs-l);font-weight:700" id="co-name">0901234567</div>
  <div class="st" id="co-st">Đang kết nối...</div></div>
  <div class="tm mono" id="co-tm">00:00</div>
  <div class="call-acts">
    <button class="btn" id="co-mute" aria-pressed="false" aria-label="Tắt mic">🎙</button>
    <button class="btn bad" id="co-end" aria-label="Kết thúc cuộc gọi">✕</button>
    <button class="btn" id="co-spk" aria-pressed="false" aria-label="Loa ngoài">🔊</button>
  </div>
  <div class="sum" id="co-sum"><b>Cuộc gọi đã kết thúc</b><div class="st" id="co-sum-t"></div>
    <button class="btn primary" id="co-close" style="margin-top:12px">Xong</button></div>
</div>`;

/** Interactive logic for the Calculator & Dialer domain. Plain ES5/ES2015, no external dependencies. */
function calcAppJs(rf) {
  return String.raw`
(function () {
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  function load(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var toast = function (m) { if (window.mrtToast) window.mrtToast(m); };
  var COLORS = ['#38bdf8', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
  function colorOf(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return COLORS[h % COLORS.length]; }
  function initial(s) { return (String(s).trim()[0] || '#').toUpperCase(); }
  function fmtTime(sec) { return String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0'); }
  function stamp() { return new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }); }

  var contacts = load('mrt_ct', [
    { n: 'Hỗ trợ Kỹ thuật', p: '0901234567' }, { n: 'Khách hàng VIP', p: '0988777666' },
    { n: 'Cấp cứu', p: '115' }, { n: 'Mẹ', p: '0912345678' }
  ]);
  var calcHist = load('mrt_calc_hist', []);
  var callHist = load('mrt_call_hist', []);

  /* ---------- Calculator ---------- */
  var valEl = $('#val'), exprEl = $('#expr');
  var acc = 0, op = '', fresh = true, err = false;
  function fmt(n) {
    if (!isFinite(n)) return 'Lỗi';
    var s = String(Math.round(n * 1e10) / 1e10);
    return s;
  }
  function setVal(s, pop) {
    valEl.textContent = s; valEl.classList.remove('err');
    var len = s.length; valEl.style.fontSize = len > 14 ? '18px' : len > 9 ? '24px' : '';
    if (pop) { valEl.classList.remove('pop'); void valEl.offsetWidth; valEl.classList.add('pop'); }
  }
  function showError(msg) {
    err = true; valEl.textContent = msg; valEl.classList.add('err'); valEl.style.fontSize = '18px';
    exprEl.textContent = 'Hãy nhấn C để tính lại'; toast('Không thể chia cho 0');
  }
  function press(k) {
    if (err && k !== 'C') return;
    if (k === 'CALL') { $('#dial-n').dataset.v = (valEl.textContent || '').replace(/[^0-9]/g, ''); setDial($('#dial-n').dataset.v); window.mrtGoTab('dial'); return; }
    if (k === 'C') { err = false; setVal('0'); exprEl.textContent = 'Đã xóa'; acc = 0; op = ''; fresh = true; return; }
    if (k === 'DEL') { var t = valEl.textContent; setVal(t.length > 1 ? t.slice(0, -1) : '0'); return; }
    if (k === '%') { setVal(fmt((Number(valEl.textContent) || 0) / 100), true); return; }
    if ('+-*/'.indexOf(k) >= 0) { acc = Number(valEl.textContent) || 0; op = k; fresh = true; exprEl.textContent = fmt(acc) + ' ' + dispOp(k); return; }
    if (k === '=') {
      if (!op) return;
      var rhs = Number(valEl.textContent) || 0, r;
      if (op === '/' && rhs === 0) { showError('Không chia được cho 0'); op = ''; return; }
      r = op === '+' ? acc + rhs : op === '-' ? acc - rhs : op === '*' ? acc * rhs : acc / rhs;
      var line = fmt(acc) + ' ' + dispOp(op) + ' ' + fmt(rhs) + ' = ' + fmt(r);
      exprEl.textContent = line; setVal(fmt(r), true);
      calcHist.unshift({ t: line, r: fmt(r), at: stamp() }); calcHist = calcHist.slice(0, 30); save('mrt_calc_hist', calcHist);
      renderCalcLists(); toast('Đã lưu phép tính vào lịch sử');
      op = ''; fresh = true; return;
    }
    if (fresh) { setVal(k === '.' ? '0.' : k); fresh = false; }
    else if (!(k === '.' && valEl.textContent.indexOf('.') >= 0) && valEl.textContent.length < 16) setVal(valEl.textContent + k);
  }
  function dispOp(o) { return o === '*' ? '×' : o === '/' ? '÷' : o === '-' ? '−' : o; }
  $$('#keys .k').forEach(function (b) { b.addEventListener('click', function () { press(b.dataset.k); }); });
  window.addEventListener('keydown', function (e) {
    if (document.querySelector('.pane[data-pane="calc"]').classList.contains('on') === false) return;
    if (/^[0-9.]$/.test(e.key)) press(e.key);
    else if ('+-*/'.indexOf(e.key) >= 0) press(e.key);
    else if (e.key === 'Enter' || e.key === '=') { e.preventDefault(); press('='); }
    else if (e.key === 'Backspace') press('DEL');
    else if (e.key === 'Escape') press('C');
  });

  /* ---------- Dialer + call experience ---------- */
  var dialN = $('#dial-n'), dialWho = $('#dial-who');
  function setDial(v) {
    v = String(v || '').replace(/[^0-9+*#]/g, ''); dialN.dataset.v = v;
    dialN.textContent = v || 'Nhập số...';
    var c = contacts.filter(function (x) { return x.p === v; })[0];
    dialWho.textContent = c ? '👤 ' + c.n : '';
  }
  setDial('0901234567');
  $$('[data-d]').forEach(function (b) { b.addEventListener('click', function () { setDial((dialN.dataset.v || '') + b.dataset.d); }); });
  $('#dial-del').addEventListener('click', function () { setDial((dialN.dataset.v || '').slice(0, -1)); });
  $('#dial-clear').addEventListener('click', function () { setDial(''); });
  $('#dial-sos').addEventListener('click', function () { setDial('115'); startCall('115'); });
  $('#dial-go').addEventListener('click', function () { startCall(dialN.dataset.v); });

  var ov = $('#call-ov'), timer = null, secs = 0, calling = null, link = null;
  function startCall(num) {
    num = String(num || '').replace(/[^0-9+*#]/g, '');
    if (!num) { toast('Nhập số điện thoại trước khi gọi'); return; }
    var c = contacts.filter(function (x) { return x.p === num; })[0];
    calling = { num: num, name: c ? c.n : num };
    $('#co-name').textContent = calling.name;
    var av = $('#co-av'); av.textContent = c ? initial(c.n) : '📞'; av.style.setProperty('--c', colorOf(calling.name));
    $('#co-st').textContent = 'Đang kết nối...'; $('#co-tm').textContent = '00:00';
    $('#co-sum').classList.remove('on'); $('.call-acts').style.display = '';
    $('#co-tm').style.display = ''; secs = 0; clearInterval(timer);
    ov.classList.add('on');
    link = setTimeout(function () {
      $('#co-st').textContent = 'Đã kết nối';
      timer = setInterval(function () { secs++; $('#co-tm').textContent = fmtTime(secs); }, 1000);
    }, 1200);
  }
  function endCall() {
    if (!calling) return;
    clearTimeout(link); clearInterval(timer);
    callHist.unshift({ n: calling.name, p: calling.num, d: secs, at: stamp() }); callHist = callHist.slice(0, 30); save('mrt_call_hist', callHist);
    $('.call-acts').style.display = 'none'; $('#co-tm').style.display = 'none'; $('#co-st').textContent = 'Kết thúc';
    $('#co-sum-t').textContent = calling.name + ' • thời lượng ' + fmtTime(secs) + ' • đã lưu vào nhật ký';
    $('#co-sum').classList.add('on'); renderCallLists(); toast('Đã lưu cuộc gọi vào nhật ký');
    calling = null;
  }
  $('#co-end').addEventListener('click', endCall);
  $('#co-close').addEventListener('click', function () { ov.classList.remove('on'); });
  ['#co-mute', '#co-spk'].forEach(function (s) {
    $(s).addEventListener('click', function () { var on = $(s).getAttribute('aria-pressed') !== 'true'; $(s).setAttribute('aria-pressed', String(on)); $(s).classList.toggle('on', on); });
  });
  window.mrtStartCall = startCall;

  /* ---------- Lists with empty states ---------- */
  function emptyBox(icon, title, hint, cta, tab) {
    return '<div class="empty"><div class="ico">' + icon + '</div><b>' + title + '</b>' + hint +
      (cta ? '<br><button class="btn soft" data-go="' + tab + '">' + cta + '</button>' : '') + '</div>';
  }
  function bindGo(root) { root.querySelectorAll('[data-go]').forEach(function (b) { b.addEventListener('click', function () { window.mrtGoTab(b.dataset.go); }); }); }
  function renderCalcLists() {
    var rc = $('#recent-calc'), hc = $('#h-calc');
    var recent = calcHist.slice(0, 3);
    rc.innerHTML = recent.length ? recent.map(function (h) { return '<div class="item"><div class="grow mono"><b>' + h.r + '</b><small>' + h.t + '</small></div></div>'; }).join('')
      : '<div class="skeleton" style="width:70%"></div><div class="skeleton" style="width:50%"></div><small>Kết quả vừa tính sẽ hiện ở đây.</small>';
    hc.innerHTML = calcHist.length ? calcHist.map(function (h, i) {
      return '<div class="item"><div class="grow mono"><b>' + h.r + '</b><small>' + h.t + ' • ' + h.at + '</small></div><button class="btn soft" data-reuse="' + i + '" aria-label="Dùng lại kết quả">↩</button></div>';
    }).join('') : emptyBox('🧮', 'Chưa có phép tính nào', 'Thử tính <b class="mono" style="display:inline">12 × 8</b> trên màn Máy tính.', 'Mở Máy tính', 'calc');
    hc.querySelectorAll('[data-reuse]').forEach(function (b) { b.addEventListener('click', function () { setVal(calcHist[b.dataset.reuse].r, true); fresh = true; window.mrtGoTab('calc'); }); });
    bindGo(hc);
  }
  function renderCallLists() {
    var hc = $('#h-calls'), rec = $('#dial-recent');
    hc.innerHTML = callHist.length ? callHist.map(function (h, i) {
      return '<div class="item"><span class="avatar" style="--c:' + colorOf(h.n) + '">' + initial(h.n) + '</span><div class="grow"><b>' + h.n + '</b><small>' + h.p + ' • ' + h.at + ' • ' + fmtTime(h.d) + '</small></div><button class="btn good" data-redial="' + i + '" aria-label="Gọi lại">📞</button></div>';
    }).join('') : emptyBox('📞', 'Chưa có cuộc gọi nào', 'Cuộc gọi bạn thực hiện sẽ được lưu ở đây để gọi lại 1 chạm.', 'Mở bàn phím quay số', 'dial');
    hc.querySelectorAll('[data-redial]').forEach(function (b) { b.addEventListener('click', function () { startCall(callHist[b.dataset.redial].p); }); });
    bindGo(hc);
    var uniq = []; callHist.forEach(function (h) { if (uniq.indexOf(h.p) < 0) uniq.push(h.p); });
    rec.innerHTML = uniq.length ? uniq.slice(0, 4).map(function (p) { return '<button class="btn soft" data-fill="' + p + '">' + p + '</button>'; }).join('')
      : '<small>Chưa có số gọi gần đây.</small>';
    rec.querySelectorAll('[data-fill]').forEach(function (b) { b.addEventListener('click', function () { setDial(b.dataset.fill); }); });
  }
  renderCalcLists(); renderCallLists();

  /* ---------- Contacts ---------- */
  var ctList = $('#ct-list');
  if (ctList) {
    var search = $('#ct-search');
    var saveCt = function () { save('mrt_ct', contacts); };
    var renderCt = function () {
      var q = (search.value || '').toLowerCase();
      var rows = contacts.map(function (c, i) { return { c: c, i: i }; }).filter(function (x) { return !q || (x.c.n + ' ' + x.c.p).toLowerCase().indexOf(q) >= 0; });
      ctList.innerHTML = rows.length ? rows.map(function (x) {
        return '<div class="item"><span class="avatar" style="--c:' + colorOf(x.c.n) + '">' + initial(x.c.n) + '</span><div class="grow"><b>' + x.c.n + '</b><small class="mono">' + x.c.p + '</small></div>' +
          '<button class="btn good" data-call="' + x.i + '" aria-label="Gọi ' + x.c.n + '">📞</button><button class="btn" data-del="' + x.i + '" aria-label="Xóa ' + x.c.n + '">✕</button></div>';
      }).join('') : emptyBox('👥', q ? 'Không tìm thấy liên hệ' : 'Danh bạ đang trống', q ? 'Thử tên khác hoặc thêm liên hệ mới bên dưới.' : 'Thêm người thân hoặc đối tác để gọi chỉ với một chạm.', '', '');
      ctList.querySelectorAll('[data-call]').forEach(function (b) { b.addEventListener('click', function () { var c = contacts[b.dataset.call]; setDial(c.p); startCall(c.p); }); });
      ctList.querySelectorAll('[data-del]').forEach(function (b) { b.addEventListener('click', function () { var c = contacts.splice(Number(b.dataset.del), 1)[0]; saveCt(); renderCt(); toast('Đã xóa ' + c.n); }); });
    };
    search.addEventListener('input', renderCt);
    $('#ct-add').addEventListener('click', function () {
      var n = $('#ct-name').value.trim(), p = $('#ct-num').value.trim();
      if (!n || !p) { toast('Nhập đủ tên và số điện thoại'); return; }
      contacts.unshift({ n: n, p: p }); saveCt(); $('#ct-name').value = ''; $('#ct-num').value = ''; renderCt(); toast('Đã lưu ' + n + ' vào danh bạ');
    });
    renderCt();
  }

  /* ---------- Customisation ---------- */
  var root = document.documentElement;
  function applyKey(px) { root.style.setProperty('--key-size', px + 'px'); var v = $('#ks-val'); if (v) v.textContent = px; var r = $('#ks'); if (r) r.value = px; }
  function applyAccent(c) {
    root.style.setProperty('--accent', c);
    $$('.sw').forEach(function (s) { s.setAttribute('aria-pressed', String(s.dataset.accent === c)); });
  }
  window.mrtSetTheme = function (t, fromSwitch) {
    root.dataset.theme = t; save('mrt_theme', t);
    var sky = document.getElementById('sky-root');
    if (sky && !fromSwitch) sky.classList.toggle('is-night', t === 'dark');
    var sw = sky && sky.querySelector('.u021-sw'); if (sw) sw.setAttribute('aria-checked', String(t === 'dark'));
    if (fromSwitch) toast(t === 'dark' ? 'Đã chuyển sang chủ đề Tối' : 'Đã chuyển sang chủ đề Sáng');
  };
  var DEF = window.__DEFAULTS__;
  if (load('mrt_stamp', '') !== DEF.stamp) { ['mrt_theme', 'mrt_accent', 'mrt_keysz'].forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} }); save('mrt_stamp', DEF.stamp); }
  var th = load('mrt_theme', DEF.theme); window.mrtSetTheme(th, false);
  applyAccent(load('mrt_accent', DEF.accent)); applyKey(load('mrt_keysz', DEF.keySize));
  $$('.sw').forEach(function (s) { s.addEventListener('click', function () { applyAccent(s.dataset.accent); save('mrt_accent', s.dataset.accent); toast('Đã đổi màu nhấn'); }); });
  var ks = $('#ks'); if (ks) ks.addEventListener('input', function () { applyKey(ks.value); save('mrt_keysz', Number(ks.value)); });
  var rs = $('#reset-ui'); if (rs) rs.addEventListener('click', function () {
    window.mrtSetTheme(DEF.theme, false); applyAccent(DEF.accent); applyKey(DEF.keySize);
    save('mrt_accent', DEF.accent); save('mrt_keysz', DEF.keySize); toast('Đã khôi phục giao diện mặc định');
  });
  var hcl = $('#h-clear'); if (hcl) hcl.addEventListener('click', function () { calcHist = []; callHist = []; save('mrt_calc_hist', []); save('mrt_call_hist', []); renderCalcLists(); renderCallLists(); toast('Đã xóa lịch sử'); });

  /* extra controls requested during revisions */
  $$('[data-extra-act]').forEach(function (b) {
    b.addEventListener('click', function () {
      var a = b.dataset.extraAct;
      if (a === 'quick_call') window.mrtGoTab('dial'); else if (a === 'export_log') window.mrtGoTab('hist'); else toast(b.textContent.trim());
    });
  });
})();
`;
}

const DOMAIN_PREVIEW_META = {
  finance_expense: {
    tab1: { icon: '💰', label: 'Thu / Chi' },
    tab2: { icon: '📊', label: 'Ngân sách' },
    kpis: [
      { label: 'Tổng thu', val: '18.5M' },
      { label: 'Tổng chi', val: '7.2M' },
      { label: 'Số dư', val: '11.3M' },
    ],
    secTitle: 'Sổ giao dịch thu chi',
    placeholder: 'VD: Chi ăn trưa 65.000đ hoặc Thu lương...',
    btnLabel: '+ Ghi sổ',
  },
  booking_schedule: {
    tab1: { icon: '📅', label: 'Lịch hẹn' },
    tab2: { icon: '👥', label: 'Khách hàng' },
    kpis: [
      { label: 'Hôm nay', val: '8 lịch' },
      { label: 'Đã xác nhận', val: '6' },
      { label: 'Còn trống', val: '4 slot' },
    ],
    secTitle: 'Danh sách lịch hẹn',
    placeholder: 'VD: 14:30 - Anh Minh (Tư vấn)...',
    btnLabel: '+ Đặt lịch',
  },
  device_bridge: {
    tab1: { icon: '🔗', label: 'Kết nối' },
    tab2: { icon: '⌨', label: 'Điều khiển' },
    kpis: [
      { label: 'Thiết bị', val: 'Online' },
      { label: 'Độ trễ', val: '12 ms' },
      { label: 'Kênh', val: 'LAN/ADB' },
    ],
    secTitle: 'Hàng đợi lệnh & Phím tắt PC ↔ Mobile',
    placeholder: 'VD: Gửi Ctrl+V hoặc mở ứng dụng...',
    btnLabel: '▶ Gửi lệnh',
  },
  ai_assistant: {
    tab1: { icon: '🤖', label: 'Trợ lý AI' },
    tab2: { icon: '⚡', label: 'Tác vụ' },
    kpis: [
      { label: 'Trạng thái', val: 'Sẵn sàng' },
      { label: 'Tác vụ', val: 'Đa bước' },
      { label: 'Phản hồi', val: '< 1s' },
    ],
    secTitle: 'Phiên hội thoại & Tác vụ AI',
    placeholder: 'Nhập lệnh hoặc câu hỏi cho AI...',
    btnLabel: '✨ Chạy AI',
  },
  web_landing: {
    tab1: { icon: '🌐', label: 'Trang chủ' },
    tab2: { icon: '✨', label: 'Tính năng' },
    kpis: [
      { label: 'Bố cục', val: 'Responsive' },
      { label: 'Tốc độ', val: '99/100' },
      { label: 'Giao diện', val: 'Hiện đại' },
    ],
    secTitle: 'Các khối nội dung & Thành phần trang',
    placeholder: 'Thêm section hoặc CTA mới...',
    btnLabel: '+ Thêm khối',
  },
  pos_sales: {
    tab1: { icon: '🛒', label: 'Thu ngân' },
    tab2: { icon: '📦', label: 'Kho hàng' },
    kpis: [
      { label: 'Đơn hôm nay', val: '24' },
      { label: 'Doanh thu', val: '4.8M' },
      { label: 'Tồn kho', val: 'Ổn định' },
    ],
    secTitle: 'Đơn hàng & Sản phẩm bán chạy',
    placeholder: 'Thêm sản phẩm hoặc mã đơn...',
    btnLabel: '+ Tạo đơn',
  },
};

function genericBody(spec, sky) {
  const meta = DOMAIN_PREVIEW_META[spec.domain] || {
    tab1: { icon: '🏠', label: 'Chính' },
    tab2: { icon: '📋', label: 'Nghiệp vụ' },
    kpis: [
      { label: 'Màn hình', val: String((spec.screens || []).length || 3) },
      { label: 'Tính năng', val: String((spec.bullets || []).length || 3) },
      { label: 'Phiên bản', val: `v${spec.revisionNumber || 1}` },
    ],
    secTitle: `Nghiệp vụ: ${spec.name || 'Ứng dụng'}`,
    placeholder: 'Thêm mục hoặc tác vụ mới...',
    btnLabel: '+ Thêm',
  };
  const items = (spec.presetItems || spec.screens || []).slice(0, 5).map((t, i) => ({ t, done: i === 0 }));
  const screensHtml = (spec.screens || []).map((s, i) => `<div class="item"><b>${i + 1}. ${esc(s)}</b><span class="badge">Sẵn sàng</span></div>`).join('');
  return {
    tabs: [
      { id: 'main', icon: meta.tab1.icon, label: meta.tab1.label },
      { id: 'manage', icon: meta.tab2.icon, label: meta.tab2.label },
      { id: 'custom', icon: '🎨', label: 'Giao diện' },
    ],
    html: `
  <section class="pane" data-pane="main" aria-label="${esc(meta.tab1.label)}">
    <div class="kpis">
      ${meta.kpis.map((k) => `<div class="kpi"><span>${esc(k.label)}</span><b>${esc(k.val)}</b></div>`).join('')}
    </div>
    <div class="card">
      <p class="sec">${esc(meta.secTitle)}</p>
      <form id="ws-form" class="row" style="margin-bottom:12px">
        <input class="field" id="ws-input" type="text" placeholder="${esc(meta.placeholder)}" aria-label="Mục mới" required />
        <button class="btn primary" type="submit">${esc(meta.btnLabel)}</button>
      </form>
      <input class="field" id="ws-search" type="search" placeholder="Tìm nhanh..." aria-label="Tìm nhanh" style="margin-bottom:12px" />
      <div id="ws-list"></div>
    </div>
  </section>
  <section class="pane" data-pane="manage" aria-label="${esc(meta.tab2.label)}">
    <div class="card">
      <p class="sec">Màn hình &amp; Chức năng theo phân tích</p>
      ${screensHtml || '<div class="empty">Chưa có danh sách màn hình</div>'}
    </div>
  </section>
  ${paneCustom(sky)}`,
    js: String.raw`
(function () {
  var items = ${JSON.stringify(items)};
  var list = document.getElementById('ws-list');
  var search = document.getElementById('ws-search');
  function render() {
    var q = (search && search.value || '').toLowerCase();
    var filtered = items.map(function (it, i) { return { it: it, i: i }; }).filter(function (x) { return !q || String(x.it.t).toLowerCase().indexOf(q) >= 0; });
    list.innerHTML = filtered.length ? filtered.map(function (x) {
      return '<div class="item"><div class="grow"><b>' + (x.it.done ? '✅ ' : '◻ ') + x.it.t + '</b></div><button class="btn soft" data-i="' + x.i + '">' + (x.it.done ? 'Mở lại' : 'Xong') + '</button></div>';
    }).join('') : '<div class="empty"><div class="ico">📋</div><b>Không có mục phù hợp</b>Thêm mục đầu tiên ở ô phía trên.</div>';
    list.querySelectorAll('[data-i]').forEach(function (b) { b.addEventListener('click', function () { var it = items[b.dataset.i]; it.done = !it.done; render(); if (it.done && window.mrtToast) window.mrtToast('Hoàn tất: ' + it.t); }); });
  }
  if (search) search.addEventListener('input', render);
  document.getElementById('ws-form').addEventListener('submit', function (e) {
    e.preventDefault(); var v = document.getElementById('ws-input').value.trim(); if (!v) return;
    items.unshift({ t: v, done: false }); document.getElementById('ws-input').value = ''; render(); if (window.mrtToast) window.mrtToast('Đã thêm: ' + v);
  });
  var root = document.documentElement, DEF = window.__DEFAULTS__ || { theme: 'dark', accent: '#38bdf8' };
  window.mrtSetTheme = function (t, fromSwitch) {
    root.dataset.theme = t;
    var sky = document.getElementById('sky-root');
    if (sky && !fromSwitch) sky.classList.toggle('is-night', t === 'dark');
    if (fromSwitch && window.mrtToast) window.mrtToast(t === 'dark' ? 'Đã chuyển chủ đề Tối' : 'Đã chuyển chủ đề Sáng');
  };
  document.querySelectorAll('.sw').forEach(function (s) {
    s.addEventListener('click', function () {
      root.style.setProperty('--accent', s.dataset.accent);
      document.querySelectorAll('.sw').forEach(function (x) { x.setAttribute('aria-pressed', String(x === s)); });
      if (window.mrtToast) window.mrtToast('Đã đổi màu nhấn');
    });
  });
  var rs = document.getElementById('reset-ui');
  if (rs) rs.addEventListener('click', function () { window.mrtSetTheme(DEF.theme, false); root.style.setProperty('--accent', DEF.accent); });
  window.mrtSetTheme(DEF.theme, false);
  render();
})();
`,
  };
}

function gpsBody() {
  return {
    html: `
  <section class="pane" data-pane="main" aria-label="Giả lập vị trí GPS">
    <div class="card">
      <p class="sec">Địa điểm nhanh</p>
      <div class="row" style="margin-bottom:12px">
        <button class="btn soft" data-lat="21.028511" data-lng="105.852020">Hà Nội</button>
        <button class="btn soft" data-lat="10.772110" data-lng="106.698278">TP.HCM</button>
        <button class="btn soft" data-lat="16.061044" data-lng="108.227319">Đà Nẵng</button>
      </div>
      <div class="row" style="margin-bottom:12px">
        <input class="field mono" id="gps-lat" value="21.028511" aria-label="Vĩ độ" />
        <input class="field mono" id="gps-lng" value="105.852020" aria-label="Kinh độ" />
      </div>
      <button class="btn good" id="btn-mock-go" style="width:100%;height:56px">▶ Bắt đầu giả lập vị trí</button>
      <div class="item" style="margin:16px 0 0"><div class="grow"><b id="gps-title">Sẵn sàng</b><small id="gps-status">Chọn địa điểm rồi nhấn bắt đầu.</small></div></div>
    </div>
  </section>`,
    js: String.raw`
(function () {
  var la = document.getElementById('gps-lat'), ln = document.getElementById('gps-lng');
  document.querySelectorAll('[data-lat]').forEach(function (b) { b.addEventListener('click', function () { la.value = b.dataset.lat; ln.value = b.dataset.lng; document.getElementById('gps-status').textContent = 'Đã chọn ' + b.textContent; }); });
  document.getElementById('btn-mock-go').addEventListener('click', function () {
    document.getElementById('gps-title').textContent = '🟢 Đang phát tọa độ giả lập';
    document.getElementById('gps-status').textContent = la.value + ', ' + ln.value;
    if (window.mrtToast) window.mrtToast('Đã bật giả lập vị trí');
  });
})();
`,
  };
}

export function buildUiPreviewHtml(spec, blueprint = null) {
  const uiSpec = blueprint?.uiSpec || {};
  const theme = (spec.theme || uiSpec.theme) === 'light' ? 'light' : 'dark';
  const accent = spec.accentColor || uiSpec.accentColor || '#38bdf8';
  const layoutMode = spec.layoutMode || uiSpec.layoutMode || 'standard';
  const glassStyle = uiSpec.glassStyle || spec.glassStyle || 'none';
  const radiusKind = uiSpec.radius || 'soft';
  const rad = radiusKind === 'round' ? { s: 24, l: 32 } : radiusKind === 'square' ? { s: 6, l: 10 } : { s: 16, l: 24 };
  const keySize = Math.max(14, Math.min(26, Number(uiSpec.keySize) || 18));
  const appIcon = /^assets\/icon-[a-z0-9]+\.(png|jpg|webp)$/.test(String(uiSpec.appIcon || '')) ? uiSpec.appIcon : '';
  const stamp = JSON.stringify({ theme, accent, radiusKind, keySize, glassStyle });
  const rev = Number(blueprint?.revisionNumber || spec.revisionNumber || 1);
  const rf = spec.requirementFlags || {};
  const extraFeatures = spec.extraFeatures?.length ? spec.extraFeatures : uiSpec.extraFeatures || [];
  const extraControls = spec.extraControls?.length ? spec.extraControls : uiSpec.extraControls || [];
  const platLabels = (spec.platforms || []).map((p) => p.toUpperCase()).join(' • ');

  const tabsLu = lucianParts('039');
  const toast = toastBlock();
  const sky = skyBlock();

  let tabs;
  let panes;
  let appJs;
  if (spec.domain === 'calculator_dialer') {
    tabs = [
      { id: 'calc', icon: '🧮', label: 'Tính' },
      { id: 'dial', icon: '📞', label: 'Gọi' },
      ...(rf.contacts ? [{ id: 'contacts', icon: '👥', label: 'Danh bạ' }] : []),
      ...(rf.customizable ? [{ id: 'custom', icon: '🎨', label: 'Giao diện' }] : []),
      { id: 'hist', icon: '🕘', label: 'Lịch sử' },
    ];
    panes = [paneCalc(rf), paneDial(rf), rf.contacts ? paneContacts() : '', rf.customizable ? paneCustom(sky) : '', paneHistory()].join('\n');
    appJs = calcAppJs(rf);
  } else if (spec.domain === 'gps_mock') {
    const body = gpsBody();
    tabs = [{ id: 'main', icon: '📍', label: 'Vị trí' }];
    panes = body.html;
    appJs = body.js;
  } else {
    const body = genericBody(spec, sky);
    tabs = body.tabs;
    panes = body.html;
    appJs = body.js;
  }

  const chips = extraFeatures.length
    ? `<div class="chips">${extraFeatures.map((f) => `<span class="chip">✓ ${esc(f)}</span>`).join('')}</div>`
    : '';
  const visibleControls = extraControls.filter((c) => c && c.action !== 'custom_note');
  const extraBar = visibleControls.length
    ? `<div class="chips">${visibleControls
        .map((c) => `<button type="button" class="btn soft" data-extra-act="${esc(c.action || '')}">${esc(c.label)}</button>`)
        .join('')}</div>`
    : '';
  const compact = layoutMode === 'compact' ? '.app{padding-top:8px}.card{padding:12px}' : '';
  const hideHeader = Boolean(uiSpec.hideHeader);
  const hideTitle = Boolean(uiSpec.hideTitle);
  const hideSubtitle = Boolean(uiSpec.hideSubtitle);
  const headerTitle = uiSpec.customTitle || spec.name;
  const headerSub = uiSpec.customSubtitle || `${platLabels} • Thiết kế: Quốc Anh (UX/UI)`;
  const headerHtml = hideHeader
    ? ''
    : `<header class="hdr">
    <div class="hdr-id">
      ${appIcon ? `<img class="app-ico" src="${esc(appIcon)}" alt="" />` : ''}
      <div>
        ${hideTitle ? '' : `<h1>${esc(headerTitle)}</h1>`}
        ${hideSubtitle ? '' : `<small>${esc(headerSub)}</small>`}
      </div>
    </div>
    <span class="badge">v${rev}</span>
  </header>`;

  return `<!DOCTYPE html>
<html lang="vi" data-theme="${theme}" data-glass="${esc(glassStyle)}" style="--accent:${esc(accent)};--rad:${rad.s}px;--rad-l:${rad.l}px;--key-size:${keySize}px">
<head>
<meta charset="UTF-8" />
${appIcon ? `<base href="/preview/${esc(spec.slug)}/" />` : ''}
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(spec.name)} — Preview v${rev}</title>
${tabsLu.license}
${toast.license}
${sky.license}
<style>
${APP_CSS}
${TOKENS_CSS}
/* ---- Lucian #039 Sliding pill tabs (verbatim) ---- */
${tabsLu.css}
/* ---- Lucian #435 Toast notifications (verbatim) ---- */
${toast.css}
/* ---- Lucian #021 Day-night sky switch (verbatim) ---- */
${sky.css}
/* adaptations */
.u021{width:100%;height:auto}
${compact}
</style>
</head>
<body>
<div class="app">
  ${headerHtml}
  ${chips}
  ${extraBar}
  <main>
${panes}
  </main>
  <nav class="dock" aria-label="Điều hướng chính">
    <div class="ux u039" id="dock-tabs">
      <div class="u039-tabs" role="tablist" aria-label="Chức năng">
        <span class="u039-pill" aria-hidden="true"></span>
        ${dockTabs(tabs)}
      </div>
    </div>
  </nav>
</div>
${spec.domain === 'calculator_dialer' ? CALL_OVERLAY : ''}
<div class="toasts"><div class="ux u435" id="toast-root"><section class="u435-rg" aria-label="Thông báo"></section></div></div>
<script>window.__DEFAULTS__ = ${JSON.stringify({ theme, accent, keySize, stamp })};</script>
<script>${TABS_JS}</script>
<script>${toast.js}</script>
<script>${sky.js}</script>
<script>${appJs}</script>
</body>
</html>
`;
}
