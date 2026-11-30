import{p as h,f as v}from"./fs-BiSZ7AkU.js";import{designSpecFromGemini as Et,chatGemini as Bt}from"./geminiStudio-m5IAOkb_.js";import{geminiConfigured as Ke,generateGeminiBrief as Xe,generateGeminiImage as Qe,listGeminiModels as Ye,testGemini as Ze}from"./geminiStudio-m5IAOkb_.js";function vt(t){const e=new Error(`Không thể chạy "${t}" trong trình duyệt — bản web chỉ tạo mã nguồn & giao diện.`);return e.code="ENOENT",e}function Nt(t,e,n,a){const i=typeof n=="function"?n:a;return setTimeout(()=>i==null?void 0:i(vt(t),{stdout:"",stderr:""}),0),{on(){},kill(){}}}function nt(t){const e={};return setTimeout(()=>{var n;return(n=e.error)==null?void 0:n.call(e,vt(t))},0),{pid:0,on(n,a){return e[n]=a,this},unref(){},kill(){},stdout:null,stderr:null}}function It(t){return(...e)=>new Promise((n,a)=>{t(...e,(i,l)=>i?a(i):n(l))})}const Ft={435:`<!-- Lucian UX/UI Prompt #435 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#435 -->
<!--
Element: Toast notifications
ID: 435 · Category: Alerts & Feedback · Tags: toast, notification, stack, swipe, undo, spring, auto-dismiss
What it does: Press Save and a toast springs up from below, a check draws itself and a thin time bar runs down. Press again and toasts stack like a deck (up to three); hover and they fan out while the timers pause. Flick one sideways or press × to dismiss, and Undo turns the toast into “Undone”.
How to use it: Press Save a few times, then hover the toasts. Swipe one sideways to dismiss
Footprint: fixed size, square
Needs: tokens.css (the --ux-* theme tokens and the .ux base). Map the tokens to the project's theme variables.
Live demo: https://lucianlabs.dev/uxui-prompt/#435
-->
<style>
.u435{position:relative;width:340px;height:300px}
.u435-tr{position:absolute;left:50%;top:46px;height:40px;padding:0 22px;border:0;border-radius:999px;background:var(--ux-surface);box-shadow:0 0 0 1px var(--ux-line-2),0 6px 14px -8px var(--ux-shadow-strong);font-size:14px;font-weight:650;color:var(--ux-ink);transform:translateX(-50%) scale(var(--k,1));transition:transform .45s cubic-bezier(.34,1.7,.5,1),box-shadow .2s}
.u435-tr:hover{box-shadow:0 0 0 1px color-mix(in srgb,var(--ux-ink) 28%,transparent),0 8px 18px -8px var(--ux-shadow-strong)}
.u435-tr:active{--k:.92;transition:transform .1s var(--ux-ease)}
.u435 .u435-tr:focus-visible{outline:2px solid var(--ux-accent);outline-offset:3px}
.u435-rg{position:absolute;left:22px;right:22px;bottom:20px;height:76px}
.u435-t{position:absolute;left:0;right:0;bottom:0;height:56px;display:flex;align-items:center;gap:11px;padding:0 8px 0 14px;border-radius:16px;background:var(--ux-surface);background:light-dark(var(--ux-surface),var(--ux-surface-2));box-shadow:0 0 0 1px var(--ux-line-2),0 14px 30px -14px var(--ux-shadow-strong),0 2px 6px -2px var(--ux-shadow);transform-origin:50% 100%;transform:translate3d(var(--x,0px),var(--y,0px),0) scale(var(--s,1));opacity:var(--o,1);transition:transform .62s cubic-bezier(.3,1.42,.52,1),opacity .3s var(--ux-ease);touch-action:pan-y;user-select:none;-webkit-user-select:none;cursor:grab}
.u435-t.is-drag{transition:opacity .3s var(--ux-ease);cursor:grabbing}
.u435-t>*{transition:opacity .25s var(--ux-ease)}
.u435-t.is-back>*{opacity:0}
.u435-ic{position:relative;flex:none;width:22px;height:22px}
.u435-ic>span{position:absolute;inset:0;border-radius:50%;display:grid;place-items:center;transition:opacity .25s var(--ux-ease),transform .45s cubic-bezier(.34,1.6,.5,1)}
.u435-ic .ok{background:var(--ux-mint);color:var(--ux-surface)}
.u435-ic .bk{background:var(--ux-surface-3);color:var(--ux-ink-2);opacity:0;transform:scale(.4) rotate(-90deg)}
.u435-ic svg{width:13px;height:13px;fill:none;stroke:currentColor;stroke-width:2.8;stroke-linecap:round;stroke-linejoin:round}
.u435-ic .ok path{stroke-dasharray:18;stroke-dashoffset:18;animation:u435-draw .4s var(--ux-ease) .22s forwards}
.u435-t.is-in .u435-ic .ok{animation:u435-pop .5s cubic-bezier(.34,1.7,.5,1) .08s both}
@keyframes u435-draw{to{stroke-dashoffset:0}}
@keyframes u435-pop{from{transform:scale(.3)}}
.u435-t.is-undo .u435-ic .ok{opacity:0;transform:scale(.4) rotate(90deg)}
.u435-t.is-undo .u435-ic .bk{opacity:1;transform:none}
.u435-tx{flex:1;min-width:0;display:grid}
.u435-tx b{grid-area:1/1;font-size:13.5px;font-weight:600;letter-spacing:-.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:opacity .25s var(--ux-ease),transform .35s var(--ux-ease),filter .25s var(--ux-ease)}
.u435-tx b+b{opacity:0;transform:translateY(7px);filter:blur(3px)}
.u435-t.is-undo .u435-tx b:first-child{opacity:0;transform:translateY(-7px);filter:blur(3px)}
.u435-t.is-undo .u435-tx b+b{opacity:1;transform:none;filter:none}
.u435-un{flex:none;height:28px;padding:0 10px;border:0;border-radius:8px;background:var(--ux-surface-2);background:light-dark(var(--ux-surface-2),var(--ux-surface-3));font-size:12.5px;font-weight:650;color:var(--ux-ink);transition:opacity .2s var(--ux-ease),transform .3s var(--ux-ease),background-color .15s}
.u435-un:hover{background:var(--ux-surface-3)}
.u435-t.is-undo .u435-un{opacity:0;transform:scale(.9);pointer-events:none}
.u435-x{flex:none;width:26px;height:26px;padding:0;border:0;border-radius:8px;display:grid;place-items:center;background:none;color:var(--ux-ink-3);transition:background-color .15s,color .15s}
.u435-x:hover{background:var(--ux-surface-2);color:var(--ux-ink)}
.u435-x svg{width:12px;height:12px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round}
.u435 .u435-un:focus-visible,.u435 .u435-x:focus-visible{outline:2px solid var(--ux-accent);outline-offset:1px}
.u435-pb{position:absolute;left:16px;right:16px;bottom:0;height:2px;border-radius:2px;overflow:hidden}
.u435-pb i{display:block;height:100%;border-radius:inherit;background:var(--ux-mint);opacity:.75;transform-origin:0 50%;animation:u435-pb linear forwards}
.u435-t.is-undo .u435-pb i{background:var(--ux-ink-3)}
@keyframes u435-pb{from{transform:scaleX(1)}to{transform:scaleX(0)}}
.u435-rg.is-paused .u435-pb i{animation-play-state:paused}
.u435-live{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
@media (prefers-reduced-motion:reduce){.u435-pb{display:none}}
</style>
<div class="ux u435">
  <button type="button" class="u435-tr">Save</button>
  <section class="u435-rg" aria-label="Notifications"></section>
</div>
<script>
(function () {
  var root = document.currentScript.previousElementSibling;
  var tr = root.querySelector('.u435-tr'), rg = root.querySelector('.u435-rg');
  var rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var T = { saved: 'Changes saved', undone: 'Undone', undo: 'Undo', close: 'Dismiss' };
  var H = 56, GAP = 8, LIFE = 4500, MAX = 3;
  var toasts = [], open = false, paused = false;

  function layout() {
    var live = toasts.filter(function (t) { return !t.gone; }), n = live.length;
    live.forEach(function (t, k) {
      var i = n - 1 - k;
      var y = open ? -i * (H + GAP) : -i * 11, s = open ? 1 : 1 - i * 0.055;
      t.el.style.setProperty('--y', y + 'px');
      t.el.style.setProperty('--s', s.toFixed(3));
      t.el.style.setProperty('--o', i < MAX ? 1 : 0);
      t.el.style.zIndex = String(20 - i);
      t.el.classList.toggle('is-back', !open && i > 0);
    });
    rg.style.height = (open && n > 1 ? n * H + (n - 1) * GAP : H + 20) + 'px';
  }
  function timer(t) {
    clearTimeout(t.tm);
    t.t0 = Date.now();
    if (!paused) t.tm = setTimeout(function () { if (root.isConnected) dismiss(t); }, t.left);
  }
  function bar(t, ms) {
    var pb = t.el.querySelector('.u435-pb');
    pb.innerHTML = '<i style="animation-duration:' + ms + 'ms"></i>';
    t.left = ms;
    timer(t);
  }
  function make(animate) {
    var el = document.createElement('div');
    el.className = 'u435-t';
    el.setAttribute('role', 'status');
    el.innerHTML = '<span class="u435-ic" aria-hidden="true"><span class="ok"><svg viewBox="0 0 24 24"><path d="m6 12.5 4 4 8-9"/></svg></span><span class="bk"><svg viewBox="0 0 24 24"><path d="M9 14 4.5 9.5 9 5"/><path d="M4.5 9.5h9a5.5 5.5 0 0 1 0 11H11"/></svg></span></span>' +
      '<span class="u435-tx"><b></b><b aria-hidden="true"></b></span><button type="button" class="u435-un"></button><button type="button" class="u435-x"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button><span class="u435-pb" aria-hidden="true"></span>';
    var bs = el.querySelectorAll('.u435-tx b');
    bs[0].textContent = T.saved; bs[1].textContent = T.undone;
    el.querySelector('.u435-un').textContent = T.undo;
    el.querySelector('.u435-x').setAttribute('aria-label', T.close);
    var t = { el: el };
    el.querySelector('.u435-x').addEventListener('click', function () { dismiss(t); });
    el.querySelector('.u435-un').addEventListener('click', function () {
      if (t.undone) return;
      t.undone = true;
      el.classList.add('is-undo');
      bs[0].setAttribute('aria-hidden', 'true'); bs[1].removeAttribute('aria-hidden');
      el.querySelector('.u435-x').focus({ preventScroll: true });
      bar(t, 2000);
    });
    swipe(t);
    toasts.push(t);
    if (animate && !rm) {
      el.classList.add('is-in');
      el.style.setProperty('--y', '84px'); el.style.setProperty('--s', '.9'); el.style.setProperty('--o', '0');
      el.style.transition = 'none';
      rg.appendChild(el);
      void el.offsetWidth;
      el.style.transition = '';
    } else rg.appendChild(el);
    bar(t, LIFE);
    var live = toasts.filter(function (x) { return !x.gone; });
    if (live.length > MAX) dismiss(live[0], 0, true);
    layout();
    return t;
  }
  function dismiss(t, dir, quiet) {
    if (t.gone) return;
    t.gone = true;
    clearTimeout(t.tm);
    var el = t.el;
    if (el.contains(document.activeElement)) { var other = toasts.filter(function (x) { return !x.gone; }).pop(); (other ? other.el.querySelector('.u435-x') : tr).focus({ preventScroll: true }); }
    el.style.pointerEvents = 'none';
    var done = function () { el.remove(); var i = toasts.indexOf(t); if (i >= 0) toasts.splice(i, 1); };
    layout();
    if (rm || !el.animate) { done(); return; }
    var y = el.style.getPropertyValue('--y') || '0px', s = el.style.getPropertyValue('--s') || '1';
    if (dir) {
      var v = Math.max(1.2, Math.abs(t.v || 0)), dist = 380, dur = Math.max(160, Math.min(320, dist / v));
      el.classList.add('is-drag');
      el.animate([{ transform: 'translate3d(' + (t.dx || 0) + 'px,' + y + ',0) scale(' + s + ')', opacity: 1 }, { transform: 'translate3d(' + dir * dist + 'px,' + y + ',0) scale(' + s + ') rotate(' + dir * 6 + 'deg)', opacity: 0 }], { duration: dur, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' }).onfinish = done;
    } else {
      el.animate([{ opacity: quiet ? 0 : 1 }, { transform: 'translate3d(0,calc(' + y + ' + 14px),0) scale(' + (s * 0.94) + ')', opacity: 0 }], { duration: 260, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' }).onfinish = done;
    }
  }
  function swipe(t) {
    var el = t.el, on = false, x0 = 0, last = [];
    el.addEventListener('pointerdown', function (e) {
      if (e.button !== 0 || e.target.closest('button') || t.gone) return;
      on = true; x0 = e.clientX; t.dx = 0; t.v = 0; last = [[e.clientX, e.timeStamp]];
      el.classList.add('is-drag');
      try { el.setPointerCapture(e.pointerId); } catch (er) {  }
    });
    el.addEventListener('pointermove', function (e) {
      if (!on) return;
      var k = root.getBoundingClientRect().width / root.offsetWidth || 1;
      t.dx = (e.clientX - x0) / k;
      last.push([e.clientX, e.timeStamp]);
      if (last.length > 5) last.shift();
      el.style.setProperty('--x', t.dx.toFixed(1) + 'px');
      el.style.opacity = String(Math.max(0.35, 1 - Math.abs(t.dx) / 320));
    });
    var end = function () {
      if (!on) return;
      on = false;
      var a = last[0], b = last[last.length - 1], k = root.getBoundingClientRect().width / root.offsetWidth || 1;
      t.v = b && a && b[1] > a[1] ? (b[0] - a[0]) / k / (b[1] - a[1]) : 0;
      el.style.opacity = '';
      if (Math.abs(t.dx) > 80 || Math.abs(t.v) > 0.6) { dismiss(t, (Math.abs(t.v) > 0.6 ? t.v : t.dx) > 0 ? 1 : -1); return; }
      el.classList.remove('is-drag');
      el.style.setProperty('--x', '0px');
      t.dx = 0;
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
  }
  function setOpen(v) {
    if (open === v) return;
    open = v;
    paused = v;
    rg.classList.toggle('is-paused', v);
    toasts.forEach(function (t) {
      if (t.gone) return;
      if (v) { clearTimeout(t.tm); t.left = Math.max(500, t.left - (Date.now() - t.t0)); } else timer(t);
    });
    layout();
  }
  var leaveT = 0;
  rg.addEventListener('pointerenter', function () { clearTimeout(leaveT); setOpen(true); });
  rg.addEventListener('pointerleave', function () { clearTimeout(leaveT); leaveT = setTimeout(function () { if (!rg.contains(document.activeElement)) setOpen(false); }, 120); });
  rg.addEventListener('focusin', function () { setOpen(true); });
  rg.addEventListener('focusout', function (e) { if (!rg.contains(e.relatedTarget)) setOpen(false); });
  rg.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var el = e.target.closest('.u435-t'), t = toasts.filter(function (x) { return x.el === el; })[0];
    if (t && !t.gone) { e.preventDefault(); e.stopPropagation(); dismiss(t); }
  });
  tr.addEventListener('click', function () { make(true); });
  make(false);
})();
<\/script>
`,"021":`<!-- Lucian UX/UI Prompt #021 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#021 -->
<!--
Element: Day–night sky switch
ID: 021 · Category: Toggles & Pickers · Tags: toggle, switch, day-night, theme, sky
What it does: The sun knob rolls across and turns into a cratered moon. The sky deepens to night, the clouds sink away and the stars start to twinkle.
How to use it: Press the switch to flip between day and night
Footprint: fixed size, square
Needs: tokens.css (the --ux-* theme tokens and the .ux base). Map the tokens to the project's theme variables.
Live demo: https://lucianlabs.dev/uxui-prompt/#021
-->
<style>
.u021{position:relative;width:300px;height:210px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px}
.u021-sw{position:relative;width:224px;height:94px;border:0;padding:0;border-radius:999px;overflow:hidden;isolation:isolate;
  background:linear-gradient(180deg,#5DB7FF,#9ED8FF);box-shadow:inset 0 4px 10px rgba(0,30,80,.28),inset 0 -2px 4px rgba(255,255,255,.4),0 18px 34px -18px rgba(40,110,200,.7);transition:box-shadow .8s var(--ux-ease)}
.u021-sw::before{content:"";position:absolute;inset:0;z-index:0;background:linear-gradient(180deg,#141A3A,#232C5C);opacity:0;transition:opacity .8s var(--ux-ease)}
.u021-sw:focus-visible{outline:2px solid var(--ux-accent);outline-offset:5px}
.u021.is-night .u021-sw::before{opacity:1}
.u021.is-night .u021-sw{box-shadow:inset 0 4px 10px rgba(0,0,0,.5),inset 0 -2px 4px rgba(255,255,255,.08),0 18px 34px -18px rgba(20,24,70,.9)}

.u021-halo{position:absolute;z-index:1;left:47px;top:47px;width:0;height:0;transition:transform .9s var(--ux-spring)}
.u021-halo i{position:absolute;border-radius:50%;background:rgba(255,255,255,.12)}
.u021-halo i:nth-child(1){width:130px;height:130px;margin:-65px}
.u021-halo i:nth-child(2){width:176px;height:176px;margin:-88px}
.u021-halo i:nth-child(3){width:222px;height:222px;margin:-111px}
.u021.is-night .u021-halo{transform:translateX(130px)}
.u021-knob{position:absolute;z-index:3;left:8px;top:8px;width:78px;height:78px;border-radius:50%;overflow:hidden;
  background:radial-gradient(circle at 35% 30%,#FFF1A8,#FFD23F 45%,#F8A91E);box-shadow:0 6px 14px -4px rgba(140,80,0,.5),inset -4px -6px 10px rgba(200,110,0,.35),inset 4px 4px 8px rgba(255,255,255,.5);
  transition:transform .9s var(--ux-spring)}
.u021-moon{position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 35% 30%,#F4F6FB,#C9CFDD 60%,#A9B0C2);opacity:0;transform:translateX(100%);transition:transform .8s var(--ux-ease),opacity .4s var(--ux-ease)}
.u021-moon i{position:absolute;border-radius:50%;background:#A3AABC;box-shadow:inset 1px 2px 2px rgba(0,0,0,.18)}
.u021-moon i:nth-child(1){left:20px;top:16px;width:20px;height:20px}
.u021-moon i:nth-child(2){left:46px;top:40px;width:14px;height:14px}
.u021-moon i:nth-child(3){left:24px;top:48px;width:9px;height:9px}
.u021.is-night .u021-knob{transform:translateX(130px) rotate(200deg)}
.u021.is-night .u021-moon{opacity:1;transform:none}
.u021-clouds{position:absolute;z-index:2;inset:0;transition:transform .8s var(--ux-ease),opacity .6s var(--ux-ease)}
.u021-clouds i{position:absolute;border-radius:999px;background:#fff}
.u021-clouds i:nth-child(1){right:-10px;bottom:-18px;width:120px;height:56px;box-shadow:-46px 8px 0 -6px #fff,-80px 18px 0 -10px #fff}
.u021-clouds i:nth-child(2){right:20px;bottom:-30px;width:96px;height:52px;background:#E3F1FF;box-shadow:-44px 6px 0 -8px #E3F1FF;z-index:-1}
.u021.is-night .u021-clouds{transform:translateY(80px);opacity:0}
.u021-stars{position:absolute;z-index:1;inset:0;opacity:0;transform:translateY(-30px);transition:transform .8s var(--ux-ease),opacity .6s var(--ux-ease)}
.u021-stars i{position:absolute;width:4px;height:4px;border-radius:50%;background:#fff;box-shadow:0 0 6px #fff;animation:u021-tw 2.4s ease-in-out infinite}
.u021.is-night .u021-stars{opacity:1;transform:none}
@keyframes u021-tw{50%{opacity:.3;transform:scale(.6)}}
.u021-lab{margin:0;position:relative;width:200px;height:24px;overflow:hidden;text-align:center;font-size:16px;font-weight:720;letter-spacing:-.02em}
.u021-lab span{position:absolute;left:0;right:0;top:0;line-height:24px;transition:transform .55s var(--ux-spring),opacity .3s var(--ux-ease)}
.u021-lab small{font-weight:550;color:var(--ux-ink-3);margin-left:6px}
.u021-lab span+span{transform:translateY(100%);opacity:0}
.u021.is-night .u021-lab span:first-child{transform:translateY(-100%);opacity:0}
.u021.is-night .u021-lab span+span{transform:none;opacity:1}
</style>
<div class="ux u021">
  <button class="u021-sw" type="button" role="switch" aria-checked="false" aria-label="Night sky mode">
    <span class="u021-halo" aria-hidden="true"><i></i><i></i><i></i></span>
    <span class="u021-stars" aria-hidden="true">
      <i style="left:30px;top:20px"></i><i style="left:58px;top:56px;animation-delay:-.6s;width:3px;height:3px"></i><i style="left:86px;top:26px;animation-delay:-1.2s"></i><i style="left:44px;top:72px;animation-delay:-1.8s;width:3px;height:3px"></i><i style="left:110px;top:60px;animation-delay:-.9s;width:2px;height:2px"></i><i style="left:20px;top:46px;animation-delay:-1.5s;width:2px;height:2px"></i>
    </span>
    <span class="u021-clouds" aria-hidden="true"><i></i><i></i></span>
    <span class="u021-knob" aria-hidden="true"><span class="u021-moon"><i></i><i></i><i></i></span></span>
  </button>
  <p class="u021-lab" aria-hidden="true"><span>Clear day<small>2:30 PM</small></span><span>Quiet night<small>9:30 PM</small></span></p>
</div>
<script>
(function () {
  var root = document.currentScript.previousElementSibling;
  var sw = root.querySelector('.u021-sw');
  sw.addEventListener('click', function () {
    var night = !root.classList.contains('is-night');
    root.classList.toggle('is-night', night);
    sw.setAttribute('aria-checked', String(night));
  });
})();
<\/script>
`,"039":`<!-- Lucian UX/UI Prompt #039 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#039 -->
<!--
Element: Sliding pill tabs
ID: 039 · Category: Menus & Tabs · Tags: tabs, segmented, pill, slide, stagger
What it does: Press a tab and the black pill stretches and glides over to it, while the list below slides in row by row from the direction you moved.
How to use it: Press the tabs back and forth. With a keyboard, use the left and right arrow keys
Footprint: fixed size, square
Needs: tokens.css (the --ux-* theme tokens and the .ux base). Map the tokens to the project's theme variables.
Live demo: https://lucianlabs.dev/uxui-prompt/#039
-->
<style>
.u039{position:relative;width:340px;height:380px}
.u039-tabs{position:relative;display:flex;padding:5px;border-radius:999px;background:var(--ux-surface);box-shadow:0 0 0 1px var(--ux-line)}
.u039-pill{position:absolute;left:0;top:5px;bottom:5px;width:var(--w,80px);border-radius:999px;background:var(--ux-ink);transform:translateX(var(--x,5px));box-shadow:0 8px 16px -10px var(--ux-shadow-strong);transition:transform .5s var(--ux-spring),width .5s var(--ux-spring)}
.u039-tab{position:relative;flex:1;height:42px;border:0;padding:0;border-radius:999px;background:none;font-size:14px;font-weight:680;color:var(--ux-ink-2);white-space:nowrap;transition:color .35s var(--ux-ease)}
.u039-tab[aria-selected="true"]{color:var(--ux-page)}
.u039-tab:focus-visible{outline:2px solid var(--ux-accent);outline-offset:2px}
.u039-panel{position:relative;height:312px;margin-top:14px;overflow:hidden;border-radius:22px}
.u039-list{position:absolute;inset:0;margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:8px}
.u039-row{display:flex;align-items:center;gap:12px;padding:10px;border-radius:18px;background:var(--ux-surface);box-shadow:0 0 0 1px var(--ux-line);transition:transform .55s var(--ux-spring),opacity .35s var(--ux-ease)}
.u039-art{position:relative;width:52px;height:52px;flex:none;border-radius:14px;background:var(--g);overflow:hidden}
.u039-art::after{content:"";position:absolute;inset:0;background:radial-gradient(circle at 30% 25%,rgba(255,255,255,.45),transparent 55%)}
.u039-row b{display:block;font-size:15px;font-weight:700;letter-spacing:-.02em}
.u039-row small{display:block;margin-top:3px;font-size:12.5px;color:var(--ux-ink-3)}
.u039-row em{margin-left:auto;font-style:normal;font-size:12.5px;font-weight:650;color:var(--ux-ink-3);font-variant-numeric:tabular-nums}
.u039-badge{margin-left:6px;padding:2px 6px;border-radius:6px;font-size:10.5px;font-weight:800;background:var(--ux-accent-soft);color:var(--ux-accent);vertical-align:2px}
</style>
<div class="ux u039">
  <div class="u039-tabs" role="tablist" aria-label="Library">
    <span class="u039-pill" aria-hidden="true"></span>
    <button class="u039-tab" type="button" role="tab" aria-selected="true">All</button>
    <button class="u039-tab" type="button" role="tab" aria-selected="false">Music</button>
    <button class="u039-tab" type="button" role="tab" aria-selected="false">Podcasts</button>
    <button class="u039-tab" type="button" role="tab" aria-selected="false">Audiobooks</button>
  </div>
  <div class="u039-panel" role="tabpanel"></div>
</div>
<script>
(function () {
  var root = document.currentScript.previousElementSibling;
  var tabs = Array.prototype.slice.call(root.querySelectorAll('.u039-tab'));
  var pill = root.querySelector('.u039-pill');
  var panel = root.querySelector('.u039-panel');
  var rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DATA = [
    [['Midnight Drive', 'Lumen · Album', '3:40', 'linear-gradient(140deg,#8B6CFF,#FF6B8B)'], ['Design Talk #42', 'Motion Lab · Podcast', '48m', 'linear-gradient(140deg,#22C3A6,#3D8BFF)'], ['Walking Slowly', 'Audiobook · Chapter 2', '1h 12m', 'linear-gradient(140deg,#FFB547,#FF7A45)'], ['Neon Garden', 'Kiri · Single', '2:58', 'linear-gradient(140deg,#3D8BFF,#B04FD0)']],
    [['Midnight Drive', 'Lumen · Album', '3:40', 'linear-gradient(140deg,#8B6CFF,#FF6B8B)'], ['Neon Garden', 'Kiri · Single', '2:58', 'linear-gradient(140deg,#3D8BFF,#B04FD0)'], ['Paper Moon', 'Haru · EP', '4:12', 'linear-gradient(140deg,#FF8A65,#FFC24B)'], ['Blue Hour', 'Sola · Album', '3:05', 'linear-gradient(140deg,#0EA5E9,#22C3A6)']],
    [['Design Talk #42', 'Motion Lab · New episode', '48m', 'linear-gradient(140deg,#22C3A6,#3D8BFF)'], ['People at Work', 'Studio F · Ep. 18', '36m', 'linear-gradient(140deg,#FF7A93,#8B6CFF)'], ['Code Review Radio', 'Devcast · Ep. 7', '52m', 'linear-gradient(140deg,#5B8CFF,#22C3A6)'], ['Morning Briefing', 'Daily · Today', '12m', 'linear-gradient(140deg,#FFB547,#E5484D)']],
    [['Walking Slowly', 'Audiobook · On chapter 2', '1h 12m', 'linear-gradient(140deg,#FFB547,#FF7A45)'], ['Small Habits', 'Audiobook · Not started', '6h', 'linear-gradient(140deg,#8B6CFF,#3D8BFF)'], ['Ocean Hours', 'Audiobook · Finished', '4h 30m', 'linear-gradient(140deg,#0EA5E9,#5B8CFF)'], ['Night Library', 'Audiobook · New', '8h', 'linear-gradient(140deg,#B04FD0,#FF6B8B)']]
  ];
  var cur = 0, list = null;
  function movePill(animate) {
    var t = tabs[cur];
    if (!animate) pill.style.transition = 'none';
    pill.style.setProperty('--x', t.offsetLeft + 'px');
    pill.style.setProperty('--w', t.offsetWidth + 'px');
    if (!animate) { void pill.offsetWidth; pill.style.transition = ''; }
  }
  function make(i) {
    var ul = document.createElement('ul');
    ul.className = 'u039-list';
    ul.innerHTML = DATA[i].map(function (r, k) {
      return '<li class="u039-row" style="transition-delay:' + (k * 45) + 'ms"><span class="u039-art" style="--g:' + r[3] + '" aria-hidden="true"></span><span><b>' + r[0] + (i === 0 && k === 0 ? '<span class="u039-badge">Playing</span>' : '') + '</b><small>' + r[1] + '</small></span><em>' + r[2] + '</em></li>';
    }).join('');
    return ul;
  }
  function select(i, focus) {
    if (i === cur && list) return;
    var dir = i > cur ? 1 : -1;
    cur = i;
    tabs.forEach(function (t, k) { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; });
    if (focus) tabs[i].focus();
    movePill(true);
    var next = make(i), old = list;
    list = next;
    if (!old || rm) { if (old) old.remove(); panel.appendChild(next); return; }
    Array.prototype.forEach.call(next.children, function (r) { r.style.transform = 'translateX(' + (dir * 70) + '%)'; r.style.opacity = '0'; });
    panel.appendChild(next);
    void next.offsetWidth;
    Array.prototype.forEach.call(next.children, function (r) { r.style.transform = ''; r.style.opacity = ''; });
    Array.prototype.forEach.call(old.children, function (r) { r.style.transform = 'translateX(' + (-dir * 60) + '%)'; r.style.opacity = '0'; });
    setTimeout(function () { old.remove(); }, 700);
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { select(i); });
    t.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { e.preventDefault(); select((i + d + tabs.length) % tabs.length, true); }
    });
  });
  var uid = 'u039-' + Math.random().toString(36).slice(2, 7);
  panel.id = uid;
  tabs.forEach(function (t) { t.setAttribute('aria-controls', uid); });
  list = make(0);
  panel.appendChild(list);
  tabs.forEach(function (t, k) { t.tabIndex = k === 0 ? 0 : -1; });
  movePill(false);
})();
<\/script>
`},Mt=t=>Ft[t];function j(t){return String(t??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function pt(t){const e=Mt(t),n=(e.match(/<!-- Lucian UX\/UI Prompt[^>]*-->/)||[""])[0],a=(e.match(/<style>([\s\S]*?)<\/style>/)||[,""])[1],i=(e.match(/<\/style>\s*([\s\S]*?)\s*<script>/)||[,""])[1],l=(e.match(/<script>([\s\S]*?)<\/script>/)||[,""])[1];return{license:n,css:a,html:i,js:l}}const $t=`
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
`,Ot=`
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
`;function Rt(t){return t.map((e,n)=>`<button class="u039-tab" type="button" role="tab" aria-selected="${n===0}" data-pane="${e.id}"><i class="ti">${e.icon}</i> ${j(e.label)}</button>`).join(`
        `)}const Gt=String.raw`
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
`;function Ht(){const t=pt("435");let e=t.js.replace("var root = document.currentScript.previousElementSibling;","var root = document.getElementById('toast-root');").replace("var tr = root.querySelector('.u435-tr'), rg = root.querySelector('.u435-rg');","var tr = document.body, rg = root.querySelector('.u435-rg');").replace("var T = { saved: 'Changes saved', undone: 'Undone', undo: 'Undo', close: 'Dismiss' };","var T = { saved: 'Đã lưu', undone: 'Đã hoàn tác', undo: 'Hoàn tác', close: 'Đóng' };").replace("function make(animate) {","function make(animate, msg) {").replace("bs[0].textContent = T.saved; bs[1].textContent = T.undone;","bs[0].textContent = msg || T.saved; bs[1].textContent = T.undone;").replace(`  tr.addEventListener('click', function () { make(true); });
  make(false);`,"  window.mrtToast = function (msg) { make(true, msg); };");return{css:t.css,js:e,license:t.license}}function jt(){const t=pt("021"),e=t.js.replace("var root = document.currentScript.previousElementSibling;","var root = document.getElementById('sky-root');").replace("    sw.setAttribute('aria-checked', String(night));",`    sw.setAttribute('aria-checked', String(night));
    if (window.mrtSetTheme) window.mrtSetTheme(night ? 'dark' : 'light', true);`),n=t.html.replace('<div class="ux u021">','<div class="ux u021" id="sky-root">').replace('aria-label="Night sky mode"','aria-label="Chế độ ban đêm (chủ đề Tối)"').replace("Clear day<small>2:30 PM</small>","Chủ đề Sáng<small>Ban ngày</small>").replace("Quiet night<small>9:30 PM</small>","Chủ đề Tối<small>Ban đêm</small>");return{css:t.css,html:n,js:e,license:t.license}}function Vt(t){return`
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
  </section>`}function zt(t){return`
  <section class="pane" data-pane="dial" aria-label="Bàn phím quay số">
    <div class="num">
      <div style="min-width:0">
        <div class="who" id="dial-who"></div>
        <div class="n mono" id="dial-n">0901234567</div>
      </div>
      <button class="btn" id="dial-del" aria-label="Xóa một số">⌫</button>
    </div>
    <div class="pad">${["1","2","3","4","5","6","7","8","9","*","0","#"].map(n=>`<button class="k" data-d="${n}">${n}</button>`).join("")}</div>
    <div class="callbar">
      <button class="btn" id="dial-clear" aria-label="Xóa số">✕ Xóa</button>
      <button class="btn good go" id="dial-go">📞 Gọi ngay</button>
      <button class="btn soft" id="dial-sos" aria-label="Gọi khẩn cấp 115">🚑 115</button>
    </div>
    <div class="card" style="margin-top:16px">
      <p class="sec">Gọi lại nhanh</p>
      <div class="row" id="dial-recent"></div>
    </div>
  </section>`}function Ut(){return`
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
  </section>`}function Wt(t){return`
  <section class="pane" data-pane="custom" aria-label="Tùy chỉnh giao diện">
    <div class="card">
      <p class="sec">Chủ đề ngày / đêm</p>
      <div class="sky" id="sky-root-wrap">${t.html}</div>
    </div>
    <div class="card">
      <p class="sec">Màu nhấn</p>
      <div class="swatches" id="swatches">
        ${["#38bdf8","#10b981","#f59e0b","#ef4444","#8b5cf6"].map(e=>`<button class="sw" style="--c:${e}" data-accent="${e}" aria-pressed="false" aria-label="Màu ${e}"></button>`).join("")}
      </div>
    </div>
    <div class="card">
      <p class="sec">Cỡ chữ phím: <span id="ks-val">18</span>px</p>
      <input class="range" id="ks" type="range" min="14" max="26" value="18" aria-label="Cỡ chữ phím" />
      <div class="row" style="margin-top:8px"><span class="preview-key">7</span><span class="preview-key" style="background:var(--sub);color:var(--text)">+</span>
        <button class="btn" id="reset-ui" style="margin-left:auto">↺ Mặc định</button></div>
    </div>
  </section>`}function qt(){return`
  <section class="pane" data-pane="hist" aria-label="Lịch sử">
    <div class="card"><p class="sec">Phép tính</p><div id="h-calc"></div></div>
    <div class="card"><p class="sec">Nhật ký cuộc gọi</p><div id="h-calls"></div></div>
    <button class="btn" id="h-clear" style="width:100%;margin-bottom:16px">🗑 Xóa toàn bộ lịch sử</button>
  </section>`}const Jt=`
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
</div>`;function Kt(t){return String.raw`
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
`}function Xt(t){const e=(t.presetItems||[]).slice(0,4).map((n,a)=>({t:n,done:a===0}));return{html:`
  <section class="pane" data-pane="main" aria-label="Chức năng chính">
    <div class="kpis">
      <div class="kpi"><span>Màn hình</span><b>${(t.screens||[]).length||3}</b></div>
      <div class="kpi"><span>Tính năng</span><b>${(t.bullets||[]).length}</b></div>
      <div class="kpi"><span>Phiên bản</span><b>v${t.revisionNumber||1}</b></div>
    </div>
    <div class="card">
      <p class="sec">Danh sách nghiệp vụ</p>
      <form id="ws-form" class="row" style="margin-bottom:12px">
        <input class="field" id="ws-input" type="text" placeholder="Thêm mục nghiệp vụ mới..." aria-label="Mục mới" required />
        <button class="btn primary" type="submit">+ Thêm</button>
      </form>
      <div id="ws-list"></div>
    </div>
  </section>`,js:String.raw`
(function () {
  var items = ${JSON.stringify(e)};
  var list = document.getElementById('ws-list');
  function render() {
    list.innerHTML = items.length ? items.map(function (it, i) {
      return '<div class="item"><div class="grow"><b>' + (it.done ? '✅ ' : '◻ ') + it.t + '</b></div><button class="btn soft" data-i="' + i + '">' + (it.done ? 'Mở lại' : 'Xong') + '</button></div>';
    }).join('') : '<div class="empty"><div class="ico">📋</div><b>Chưa có mục nào</b>Thêm mục đầu tiên ở ô phía trên.</div>';
    list.querySelectorAll('[data-i]').forEach(function (b) { b.addEventListener('click', function () { var it = items[b.dataset.i]; it.done = !it.done; render(); if (it.done && window.mrtToast) window.mrtToast('Hoàn tất: ' + it.t); }); });
  }
  document.getElementById('ws-form').addEventListener('submit', function (e) {
    e.preventDefault(); var v = document.getElementById('ws-input').value.trim(); if (!v) return;
    items.unshift({ t: v, done: false }); document.getElementById('ws-input').value = ''; render(); if (window.mrtToast) window.mrtToast('Đã thêm mục mới');
  });
  render();
})();
`}}function Qt(){return{html:`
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
  </section>`,js:String.raw`
(function () {
  var la = document.getElementById('gps-lat'), ln = document.getElementById('gps-lng');
  document.querySelectorAll('[data-lat]').forEach(function (b) { b.addEventListener('click', function () { la.value = b.dataset.lat; ln.value = b.dataset.lng; document.getElementById('gps-status').textContent = 'Đã chọn ' + b.textContent; }); });
  document.getElementById('btn-mock-go').addEventListener('click', function () {
    document.getElementById('gps-title').textContent = '🟢 Đang phát tọa độ giả lập';
    document.getElementById('gps-status').textContent = la.value + ', ' + ln.value;
    if (window.mrtToast) window.mrtToast('Đã bật giả lập vị trí');
  });
})();
`}}function Yt(t,e=null){var k,$;const n=(e==null?void 0:e.uiSpec)||{},a=(t.theme||n.theme)==="light"?"light":"dark",i=t.accentColor||n.accentColor||"#38bdf8",l=t.layoutMode||n.layoutMode||"standard",c=n.radius||"soft",r=c==="round"?{s:24,l:32}:c==="square"?{s:6,l:10}:{s:16,l:24},s=Math.max(14,Math.min(26,Number(n.keySize)||18)),o=/^assets\/icon-[a-z0-9]+\.(png|jpg|webp)$/.test(String(n.appIcon||""))?n.appIcon:"",d=JSON.stringify({theme:a,accent:i,radiusKind:c,keySize:s}),u=Number((e==null?void 0:e.revisionNumber)||t.revisionNumber||1),b=t.requirementFlags||{},p=(k=t.extraFeatures)!=null&&k.length?t.extraFeatures:n.extraFeatures||[],g=($=t.extraControls)!=null&&$.length?t.extraControls:n.extraControls||[],f=(t.platforms||[]).map(I=>I.toUpperCase()).join(" • "),x=pt("039"),m=Ht(),C=jt();let y,P,T;if(t.domain==="calculator_dialer")y=[{id:"calc",icon:"🧮",label:"Tính"},{id:"dial",icon:"📞",label:"Gọi"},...b.contacts?[{id:"contacts",icon:"👥",label:"Danh bạ"}]:[],...b.customizable?[{id:"custom",icon:"🎨",label:"Giao diện"}]:[],{id:"hist",icon:"🕘",label:"Lịch sử"}],P=[Vt(),zt(),b.contacts?Ut():"",b.customizable?Wt(C):"",qt()].join(`
`),T=Kt();else{const I=t.domain==="gps_mock"?Qt():Xt(t);y=[{id:"main",icon:"🏠",label:t.domain==="gps_mock"?"Vị trí":"Chính"}],P=I.html,T=I.js}const E=p.length?`<div class="chips">${p.map(I=>`<span class="chip">✓ ${j(I)}</span>`).join("")}</div>`:"",L=g.length?`<div class="chips">${g.map(I=>`<button type="button" class="btn soft" data-extra-act="${j(I.action||"")}">${j(I.label)}</button>`).join("")}</div>`:"",M=l==="compact"?".app{padding-top:8px}.card{padding:12px}":"";return`<!DOCTYPE html>
<html lang="vi" data-theme="${a}" style="--accent:${j(i)};--rad:${r.s}px;--rad-l:${r.l}px;--key-size:${s}px">
<head>
<meta charset="UTF-8" />
${o?`<base href="/preview/${j(t.slug)}/" />`:""}
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${j(t.name)} — Preview v${u}</title>
${x.license}
${m.license}
${C.license}
<style>
${Ot}
${$t}
/* ---- Lucian #039 Sliding pill tabs (verbatim) ---- */
${x.css}
/* ---- Lucian #435 Toast notifications (verbatim) ---- */
${m.css}
/* ---- Lucian #021 Day-night sky switch (verbatim) ---- */
${C.css}
/* adaptations */
.u021{width:100%;height:auto}
${M}
</style>
</head>
<body>
<div class="app">
  <header class="hdr">
    <div class="hdr-id">
      ${o?`<img class="app-ico" src="${j(o)}" alt="" />`:""}
      <div>
        <h1>${j(t.name)}</h1>
        <small>${j(f)} • Thiết kế: Quốc Anh (UX/UI)</small>
      </div>
    </div>
    <span class="badge">v${u}</span>
  </header>
  ${E}
  ${L}
  <main>
${P}
  </main>
  <nav class="dock" aria-label="Điều hướng chính">
    <div class="ux u039" id="dock-tabs">
      <div class="u039-tabs" role="tablist" aria-label="Chức năng">
        <span class="u039-pill" aria-hidden="true"></span>
        ${Rt(y)}
      </div>
    </div>
  </nav>
</div>
${t.domain==="calculator_dialer"?Jt:""}
<div class="toasts"><div class="ux u435" id="toast-root"><section class="u435-rg" aria-label="Thông báo"></section></div></div>
<script>window.__DEFAULTS__ = ${JSON.stringify({theme:a,accent:i,keySize:s,stamp:d})};<\/script>
<script>${Gt}<\/script>
<script>${m.js}<\/script>
<script>${C.js}<\/script>
<script>${T}<\/script>
</body>
</html>
`}var ft={};const Zt=[{id:"gps_mock",label:"GPS Mock & Location Utility",keywords:["gps","mock location","gia lap vi tri","gia lap gps","vi tri","toa do","location","latitude","longitude","fake gps","ban do","navigation","geofence"]},{id:"pos_sales",label:"POS & Retail Sales",keywords:["pos","ban hang","hoa don","cua hang","doanh thu","kho hang","thu ngan","san pham","shop","store","inventory","sales","order","cafe","retail"]},{id:"notes_tasks",label:"Notes, Tasks & Checklist",keywords:["ghi chu","note","todo","checklist","nhac viec","cong viec","task","kanban","nhat ky","diary","reminder"]},{id:"calculator_dialer",label:"Máy tính & Gọi điện (Calculator & Dialer)",keywords:["may tinh","calculator","tinh toan","phep tinh","goi dien","cuoc goi","dialer","quay so","ban phim","nghe goi","dien thoai","phone call","bam so","danh ba"]},{id:"records_crm",label:"Records & Operations Management",keywords:["quan ly","nhan khau","nhan su","khach hang","ho so","cu dan","sinh vien","hoc sinh","benh nhan","crm","erp","hr","member","resident","patient"]}];function X(t){return String(t||"").replace(/[đĐ]/g,"d").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase()}function ot(t){return` ${X(t).replace(/[^a-z0-9]+/g," ").trim()} `}function bt(t,e){return e.length<=4?t.includes(` ${e} `):t.includes(e)}function yt(t="",e=""){const n=ot(t),a=ot(e);let i=null;for(const l of Zt){let c=0;for(const r of l.keywords)bt(n,r)&&(c+=3),bt(a,r)&&(c+=2);c>0&&(!i||c>i.score)&&(i={def:l,score:c})}return i?{domain:i.def.id,domainLabel:i.def.label}:{domain:"smart_workspace",domainLabel:"Smart Business Workspace"}}const te=[{id:"contacts",label:"Danh bạ / xem liên hệ",re:/danh ba|contact|lien he|so dien thoai da luu/},{id:"customizable",label:"Giao diện tùy chỉnh (màu / chủ đề)",re:/tuy chinh|tuy bien|customi[sz]|theme|doi mau|doi giao dien|ca nhan hoa/},{id:"dialer",label:"Bàn phím quay số / gọi điện",re:/quay so|ban phim|goi dien|cuoc goi|dialer|keypad/},{id:"calculator",label:"Máy tính cơ bản (+ − × ÷)",re:/may tinh|calculator|phep tinh|tinh toan/},{id:"history",label:"Lịch sử / nhật ký",re:/lich su|nhat ky|history|log/},{id:"export",label:"Xuất dữ liệu / báo cáo",re:/xuat|export|bao cao|report|csv/},{id:"search",label:"Tìm kiếm nhanh",re:/tim kiem|search|loc nhanh/},{id:"offline",label:"Lưu cục bộ / offline",re:/offline|luu cuc bo|khong can mang/}],ee=/(?:^| )(?:khong|dung|bo|loai tru)(?: (?:can|co|lam|dung|bao gom|ho tro|muon|them|chuc nang|tinh nang|man hinh)){0,3} ?$/;function ne(t,e){return ee.test(t.slice(Math.max(0,e-40),e))}function ae(t,e){const n=new RegExp(t.re.source,"g");let a;for(;a=n.exec(e);){if(!ne(e,a.index))return!0;a[0].length===0&&(n.lastIndex+=1)}return!1}function xt(t="",e=""){const n=ot(`${t} ${e}`),a={},i=[];for(const l of te){const c=ae(l,n);a[l.id]=c,c&&i.push({id:l.id,label:l.label})}return{flags:a,matched:i}}function D(t){return String(t||"").replace(/\\/g,"\\\\").replace(/"/g,'\\"').replace(/\r?\n/g," ")}function U(t){return String(t||"").replace(/\\/g,"\\\\").replace(/"/g,'\\"').replace(/\$/g,"\\$").replace(/\r?\n/g," ")}function q(t){return String(t||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function ie(t){const e=String(t||"").split(/[;.\n,]+/).map(n=>n.trim()).filter(n=>n.length>=4);return e.length>0?e.slice(0,8):["Quản lý dữ liệu cục bộ an toàn","Xử lý nghiệp vụ theo thời gian thực","Xuất báo cáo & bảo hành SLA"]}async function re({name:t,description:e,domain:n,geminiApiKey:a=""}){var l,c,r,s,o;const i=String(a||ft.GEMINI_API_KEY||"").trim();if(!i)return null;try{const d=new AbortController,u=setTimeout(()=>d.abort(),7e3),b=[`App Name: ${t}`,`Domain: ${n}`,`Requirements: ${e||t}`,"Return strict JSON with keys:",'{"tagline":"short 1-line summary","guideSteps":["step 1","step 2","step 3","step 4"],"presetItems":["item 1","item 2","item 3","item 4"]}'].join(`
`),p=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(i)}`,{method:"POST",headers:{"Content-Type":"application/json"},signal:d.signal,body:JSON.stringify({contents:[{parts:[{text:b}]}],generationConfig:{responseMimeType:"application/json",temperature:.3}})});if(clearTimeout(u),!p.ok)return null;const g=await p.json(),f=((o=(s=(r=(c=(l=g==null?void 0:g.candidates)==null?void 0:l[0])==null?void 0:c.content)==null?void 0:r.parts)==null?void 0:s[0])==null?void 0:o.text)||"",x=JSON.parse(f);return{tagline:typeof x.tagline=="string"?x.tagline.slice(0,120):"",guideSteps:Array.isArray(x.guideSteps)?x.guideSteps.map(m=>String(m||"").trim()).filter(Boolean).slice(0,6):[],presetItems:Array.isArray(x.presetItems)?x.presetItems.map(m=>String(m||"").trim()).filter(Boolean).slice(0,6):[]}}catch{return null}}function st({name:t,slug:e,safeId:n,pkgSlug:a,description:i="",platforms:l=["windows","android"],warrantyMonths:c=24,aiSpec:r=null,blueprint:s=null}){var f,x;const o=String(t||"MRT Smart App").trim(),d=String(i||o).trim(),u=yt(o,d),b=ie(d),p=u.domain==="gps_mock"?['Bước 1: Mở Cài đặt Điện thoại -> Giới thiệu điện thoại -> Chạm 7 lần vào "Số bản dựng" để bật Tùy chọn nhà phát triển.',"Bước 2: Vào Tùy chọn nhà phát triển -> Ứng dụng vị trí mô phỏng (Mock Location App) -> Chọn ứng dụng này.","Bước 3: Cấp quyền Vị trí chính xác (ACCESS_FINE_LOCATION) và bật GPS trên thiết bị.","Bước 4: Chọn thành phố mẫu hoặc nhập Lat/Lng rồi nhấn Bắt đầu Giả lập GPS; trên Windows dùng ADB để điều khiển thiết bị qua USB."]:u.domain==="calculator_dialer"?["Bước 1: Sử dụng bàn phím số 0-9 và các phép tính (+, -, ×, ÷, %) để tính toán nhanh với lịch sử tự động lưu.","Bước 2: Chuyển sang tab Gọi điện (Dialer) hoặc bấm nút Gọi nhanh để quay số trực tiếp trên Android (Intent ACTION_DIAL) / Windows.","Bước 3: Lưu danh bạ thường dùng để gọi 1 chạm và đồng bộ nhật ký cuộc gọi cục bộ."]:b,g=(s==null?void 0:s.uiSpec)||{};return{name:o,slug:e,safeId:n,pkgSlug:a||e.replace(/[^a-z0-9]/g,"").slice(0,20)||"mrtapp",description:d,platforms:Array.isArray(l)&&l.length>0?l:["windows"],warrantyMonths:Number(c)||24,domain:u.domain,domainLabel:u.domainLabel,bullets:b,tagline:(r==null?void 0:r.tagline)||(s==null?void 0:s.problemSummary)||d.slice(0,110),guideSteps:(f=r==null?void 0:r.guideSteps)!=null&&f.length?r.guideSteps:p,presetItems:(x=r==null?void 0:r.presetItems)!=null&&x.length?r.presetItems:b,theme:g.theme==="light"?"light":"dark",accentColor:g.accentColor||"#38bdf8",layoutMode:g.layoutMode||"standard",extraFeatures:Array.isArray(g.extraFeatures)?g.extraFeatures:[],extraControls:Array.isArray(g.extraControls)?g.extraControls:[],screens:Array.isArray(g.screens)?g.screens:[],revisionNumber:Number(s==null?void 0:s.revisionNumber)||1,requirementFlags:(s==null?void 0:s.requirementFlags)||xt(o,d).flags,revisionSummary:(s==null?void 0:s.revisionSummary)||"",programmingDirection:Array.isArray(s==null?void 0:s.programmingDirection)?s.programmingDirection:[]}}function oe(t,e,n,a){const i=a.map(l=>l.toUpperCase()).join(" + ");return t==="calculator_dialer"?{problemSummary:`Xây dựng ứng dụng "${e}" kết hợp Máy tính cá nhân chính xác và module Quay số / Thực hiện cuộc gọi (${i}).`,programmingDirection:["Tách Engine tính toán biểu thức (ArithmeticState + History Stack) độc lập khỏi lớp UI để dùng chung giữa Desktop & Mobile.","Thiết kế màn hình chính 2 phân khu / 2 tab rõ ràng: Máy tính bấm số lớn dễ thao tác & Bàn phím gọi điện (Dialer + Danh bạ gọi nhanh).","Trên Android: tích hợp Intent.ACTION_DIAL mở trình gọi hệ thống không cần xin quyền nguy hiểm, kèm lưu nhật ký cuộc gọi cục bộ bằng SharedPreferences/JSON.","Trên Windows: dựng WinForms Split UI gồm Bàn phím Máy tính + Bộ quay số & Nhật ký cuộc gọi + hỗ trợ tel: URI / ADB Dial.","Lưu trữ lịch sử phép tính và danh bạ gọi nhanh cục bộ (JSON / LocalStorage) để mở lại không mất dữ liệu."],modules:[{name:"CalculatorEngine",owner:"AGENT-TL-05 Tuấn Kiệt",detail:"Bộ xử lý phép tính, bộ nhớ lịch sử và kiểm tra chia cho 0"},{name:"Dialer & QuickCall",owner:"AGENT-AND-10 Phúc Thịnh",detail:"Quay số, danh bạ gọi nhanh, đồng hồ đếm thời lượng cuộc gọi"},{name:"Adaptive UI Shell",owner:"AGENT-UX-03 Quốc Anh",detail:"Giao diện 2 tab Máy tính / Cuộc gọi tương thích cảm ứng & desktop"},{name:"Local Persistence",owner:"AGENT-BE-12 Linh Trần",detail:"Lưu lịch sử phép tính, danh bạ & log cuộc gọi offline-first"}],screens:["Màn hình Máy tính (Calculator + History)","Màn hình Gọi điện (Dialer + Quick Contacts)","Nhật ký Cuộc gọi & Cài đặt"]}:t==="gps_mock"?{problemSummary:`Xây dựng công cụ giả lập vị trí GPS & điều khiển tọa độ đa nền tảng (${i}) cho "${e}".`,programmingDirection:["Tách lớp MockLocationController quản lý tọa độ Lat/Lng, tốc độ di chuyển và lộ trình GPX.","Tích hợp bản đồ trực quan, danh sách thành phố mẫu và lưu tọa độ yêu thích cục bộ.","Android dùng LocationManager.setTestProviderLocation + quyền ACCESS_MOCK_LOCATION; Windows hỗ trợ xuất lệnh ADB điều khiển nhanh."],modules:[{name:"Coordinate & Map Core",owner:"AGENT-ARC-04 Huy Hoàng",detail:"Xử lý Lat/Lng, preset tọa độ và xuất GPX"},{name:"Mock Provider Service",owner:"AGENT-AND-10 Phúc Thịnh",detail:"Cấu hình Test Provider & Developer Options trên Android"},{name:"ADB Desktop Bridge",owner:"AGENT-WIN-11 Bảo Long",detail:"Đồng bộ tọa độ từ Windows PC xuống thiết bị qua ADB"}],screens:["Bảng điều khiển Tọa độ & Bản đồ","Danh sách Tọa độ đã lưu","Hướng dẫn Developer Options & ADB"]}:t==="pos_sales"?{problemSummary:`Xây dựng phần mềm bán hàng POS & quản lý kho cho "${e}" trên ${i}.`,programmingDirection:["Thiết kế mô hình Sản phẩm - Giỏ hàng - Hóa đơn - Tồn kho đồng bộ theo thời gian thực.","Hỗ trợ tìm nhanh sản phẩm, tính tổng tiền tự động, xuất hóa đơn/CSV và lưu dữ liệu offline-first.","Tối ưu thao tác thu ngân 1 chạm trên màn hình cảm ứng Android và bàn phím/chuột trên Windows."],modules:[{name:"POS Checkout & Cart",owner:"AGENT-WIN-11 Bảo Long",detail:"Chọn món, tính tiền, chiết khấu & thanh toán"},{name:"Inventory & Sync",owner:"AGENT-BE-12 Linh Trần",detail:"Trừ tồn kho tức thời và lưu sổ bán hàng"},{name:"Mobile POS UI",owner:"AGENT-AND-10 Phúc Thịnh",detail:"Màn hình bán hàng gọn nhẹ trên Android"}],screens:["Quầy Thu ngân (POS)","Kho hàng & Doanh thu","Lịch sử Hóa đơn"]}:t==="notes_tasks"?{problemSummary:`Xây dựng ứng dụng ghi chú, danh sách công việc & nhắc việc "${e}" (${i}).`,programmingDirection:["Xây dựng cấu trúc TaskItem (Tiêu đề, Nhóm, Ưu tiên, Trạng thái hoàn thành, Thời hạn).","Cung cấp bộ lọc nhanh (Tất cả / Đang làm / Hoàn tất), tìm kiếm tức thì và lưu cục bộ."],modules:[{name:"Task Store & Filter",owner:"AGENT-BE-12 Linh Trần",detail:"CRUD công việc, tìm kiếm và xuất CSV"},{name:"Checklist UX",owner:"AGENT-UX-03 Quốc Anh",detail:"Thao tác đánh dấu hoàn thành 1 chạm"}],screens:["Danh sách Công việc & Ghi chú","Thống kê Tiến độ"]}:{problemSummary:`Phân tích & xây dựng hệ thống "${e}" đáp ứng yêu cầu: ${n||e} (${i}).`,programmingDirection:["Chuẩn hóa mô hình dữ liệu nghiệp vụ cốt lõi (Entity + Trạng thái + Ghi chú) theo kiến trúc Clean Architecture.","Xây dựng giao diện dashboard trực quan gồm thanh KPI tổng quan, tìm kiếm tức thì, thêm/sửa/xóa và xuất báo cáo CSV.","Đảm bảo đồng bộ cấu trúc dữ liệu nhất quán giữa các nền tảng đã chọn và lưu trữ cục bộ an toàn."],modules:[{name:"Domain Core & Storage",owner:"AGENT-BE-12 Linh Trần",detail:"Quản lý dữ liệu cục bộ JSON/SharedPreferences & xuất CSV"},{name:"Cross-Platform UI",owner:"AGENT-UX-03 Quốc Anh",detail:"Giao diện chính, bộ lọc và thẻ trạng thái trực quan"},{name:"Platform Builders",owner:"AGENT-TL-05 Tuấn Kiệt",detail:"Đóng gói bản chạy Windows/Android/Web chuẩn phát hành"}],screens:["Dashboard Tổng quan & KPI","Quản lý Nghiệp vụ CRUD","Quy trình & Cấu hình Hệ thống"]}}function se(t,e){const n=[];return t.includes("android")&&n.push({platform:"android",stack:"Kotlin + Android SDK 35 + SharedPreferences/JSON",strategy:e==="calculator_dialer"?"Activity 2 tab (Máy tính + Quay số), dùng Intent.ACTION_DIAL gọi điện an toàn & lưu lịch sử cục bộ.":"Native Android Activity tốc độ cao, giao diện tối ưu cảm ứng và lưu trữ dữ liệu cục bộ."}),t.includes("windows")&&n.push({platform:"windows",stack:"C# .NET 10 WinForms Single-File (.EXE)",strategy:e==="calculator_dialer"?"WinForms TabControl (Máy tính bấm số + Bộ quay số & Danh bạ gọi nhanh) đóng gói 1 file .EXE.":"WinForms giao diện tối/sáng hiện đại, DataGridView/Controls thao tác nhanh và lưu JSON tại AppData."}),t.includes("web")&&n.push({platform:"web",stack:"HTML5 + CSS3 + ES Modules (Zero-Dependency)",strategy:"Ứng dụng Web phản hồi tức thì, chạy trực tiếp tại /preview/<slug>/ và lưu trạng thái trên LocalStorage."}),t.includes("ios")&&n.push({platform:"ios",stack:"SwiftUI Starter",strategy:"Khởi tạo cấu trúc SwiftUI WindowGroup đồng bộ tên gói và luồng màn hình chính."}),n}function N(t,e){return e.some(n=>t.includes(` ${n} `))}const le="AGENT-UX-03 Quốc Anh (UX/UI)";function wt(t,e,n){const a=String(t||"").trim(),i=ot(a),l=i.replace(/ toi uu /g," "),c=(e==null?void 0:e.uiSpec)||{},r={theme:c.theme||"dark",accentColor:c.accentColor||"#38bdf8",layoutMode:c.layoutMode||"standard",radius:c.radius||"soft",keySize:Number(c.keySize)||18,appIcon:c.appIcon||"",screens:[...c.screens||[]],extraFeatures:[...c.extraFeatures||[]],extraControls:[...c.extraControls||[]]},s=[],o=new Set,d=p=>{s.push(p),o.add(le)};N(l,["sang","trang","light","white","nen sang","che do sang","giao dien sang"])?(r.theme="light",d("Chuyển giao diện sang chế độ Nền Sáng (Light Mode) độ tương phản cao")):N(l,["toi","dem","dark","black","nen toi","che do toi","ban dem","giao dien toi"])&&(r.theme="dark",d("Chuyển giao diện sang chế độ Nền Tối (Dark Mode)")),N(i,["xanh la","xanh luc","mau luc","green","emerald","xanh ngoc"])?(r.accentColor="#10b981",d("Đổi màu chủ đạo sang Xanh Ngọc / Emerald (#10b981)")):N(i,["mau do","nut do","do tuoi","red","mau do tuoi"])?(r.accentColor="#ef4444",d("Đổi màu chủ đạo sang Đỏ Nổi Bật (#ef4444)")):N(i,["hong","mau hong","pink","rose"])?(r.accentColor="#ec4899",d("Đổi màu chủ đạo sang Hồng (#ec4899)")):N(i,["vang","mau cam","gold","amber","orange","cam sang"])?(r.accentColor="#f59e0b",d("Đổi màu chủ đạo sang Vàng Cam (#f59e0b)")):N(i,["mau tim","tim than","purple","violet","indigo"])?(r.accentColor="#8b5cf6",d("Đổi màu chủ đạo sang Tím Công Nghệ (#8b5cf6)")):N(i,["xanh duong","xanh bien","xanh da troi","blue","cyan"])&&(r.accentColor="#38bdf8",d("Đổi màu chủ đạo sang Xanh Cyan (#38bdf8)"));const u=a.match(/#([0-9a-fA-F]{6})\b/);u&&(r.accentColor=`#${u[1].toLowerCase()}`,d(`Đặt màu nhấn theo mã màu ${r.accentColor}`)),N(i,["bo tron","bo goc tron","goc tron","tron hon","rounded","mem mai"])?(r.radius="round",d("Bo tròn góc nút, thẻ và ô nhập (phong cách mềm mại)")):N(i,["bo vua","bo mac dinh","goc mac dinh","bo mem vua"])?(r.radius="soft",d("Đặt bo góc mặc định (vừa phải)")):N(i,["goc vuong","vuong","sac canh","square","bo goc nho"])&&(r.radius="square",d("Chuyển sang góc vuông / bo nhỏ (phong cách sắc nét)"));const b=a.match(/(\d{2})\s*(px|pt)/i);if(b?(r.keySize=Math.max(14,Math.min(26,Number(b[1]))),d(`Đặt cỡ chữ phím ${r.keySize}px`)):N(i,["chu to","phim to","chu lon","phim lon","to hon","lon hon"])?(r.keySize=Math.min(26,r.keySize+2),d(`Tăng cỡ chữ phím lên ${r.keySize}px`)):N(i,["chu nho","phim nho","nho hon"])&&(r.keySize=Math.max(14,r.keySize-2),d(`Giảm cỡ chữ phím xuống ${r.keySize}px`)),N(i,["gon","gon gang","compact","toi gian","nho gon"])?(r.layoutMode="compact",d("Thu gọn khoảng cách & bố cục màn hình theo hướng tối giản")):N(i,["rong","rong rai","wide","nhieu cot","dashboard"])&&(r.layoutMode="expanded",d("Mở rộng bố cục đa cột & tăng diện tích hiển thị thông tin")),N(i,["goi nhanh","danh ba","contact","sos","hotline","speed dial"])){const p="Danh bạ Gọi nhanh 1 chạm (VIP / Khẩn cấp)";r.extraFeatures.includes(p)||r.extraFeatures.push(p),r.extraControls.some(g=>g.id==="quick-call-bar")||r.extraControls.push({id:"quick-call-bar",label:"📞 Gọi nhanh Hotline / VIP",action:"quick_call"}),s.push("Bổ sung thanh Gọi nhanh 1 chạm & danh bạ khẩn cấp"),o.add("AGENT-ARC-04 Huy Hoàng (Kiến trúc)")}if(N(i,["lich su","history","thong ke","bao cao","report","xuat","export","tim kiem","search"])){const p="Thanh Tìm kiếm, Thống kê & Xuất dữ liệu nhanh";r.extraFeatures.includes(p)||r.extraFeatures.push(p),r.extraControls.some(g=>g.id==="quick-export-bar")||r.extraControls.push({id:"quick-export-bar",label:"📊 Thống kê & Xuất Log nhanh",action:"export_log"}),s.push("Bổ sung cụm Tìm kiếm, Thống kê & Xuất báo cáo nhanh"),o.add("AGENT-BE-12 Linh Trần (Backend/Core)")}if(a&&s.length===0){const p=a.length>160?`${a.slice(0,157)}…`:a;r.extraFeatures.includes(p)||r.extraFeatures.push(p),s.push(`Ghi nhận yêu cầu tùy biến: "${p}"`),r.extraControls.push({id:`custom-${Date.now().toString(36)}`,label:`✨ ${p.slice(0,42)}`,action:"custom_note"}),o.add("AGENT-ARC-04 Huy Hoàng (Kiến trúc)")}return n.includes("android")&&o.add("AGENT-AND-10 Phúc Thịnh (Android)"),n.includes("windows")&&o.add("AGENT-WIN-11 Bảo Long (Windows)"),{uiSpec:r,changesApplied:s,revisedByAgents:Array.from(o)}}function Ct(t,e,n=["android","windows"]){return wt(t,e,n)}async function ce({name:t,description:e="",platforms:n=["windows","android"],warrantyMonths:a=24,revisionNote:i="",previousBlueprint:l=null,geminiApiKey:c=""}={}){var K,G,tt,et,_,O;const r=String(t||"MRT Smart App").trim(),s=String(e||r).trim(),o=Array.isArray(n)&&n.length>0?n:["windows","android"],d=yt(r,s),u=oe(d.domain,r,s,o),b=new Date().toISOString();let p=null;const g=String(c||ft.GEMINI_API_KEY||"").trim();if(g)try{const w=new AbortController,H=setTimeout(()=>w.abort(),8e3),W=["Bạn là AI Kiến trúc sư phần mềm của MRT SOFT HUB. Hãy phân tích yêu cầu và đưa hướng lập trình tiếng Việt ngắn gọn, cụ thể.",`Tên phần mềm: ${r}`,`Domain nhận diện: ${d.domainLabel}`,`Nền tảng: ${o.join(", ")}`,`Mô tả: ${s}`,i?`Yêu cầu chỉnh sửa từ người dùng: ${i}`:"","Trả về JSON nghiêm ngặt:",'{"problemSummary":"...","programmingDirection":["bước 1","bước 2","bước 3","bước 4"],"screens":["màn hình 1","màn hình 2"]}'].filter(Boolean).join(`
`),R=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(g)}`,{method:"POST",headers:{"Content-Type":"application/json"},signal:w.signal,body:JSON.stringify({contents:[{parts:[{text:W}]}],generationConfig:{responseMimeType:"application/json",temperature:.25}})});if(clearTimeout(H),R.ok){const Y=await R.json(),dt=((_=(et=(tt=(G=(K=Y==null?void 0:Y.candidates)==null?void 0:K[0])==null?void 0:G.content)==null?void 0:tt.parts)==null?void 0:et[0])==null?void 0:_.text)||"";p=JSON.parse(dt)}}catch{p=null}const f=xt(r,s),x=f.flags;let m=Array.isArray(p==null?void 0:p.screens)&&p.screens.length>0?p.screens.map(w=>String(w||"").trim()).filter(Boolean).slice(0,6):[...u.screens],C=Array.isArray(p==null?void 0:p.programmingDirection)&&p.programmingDirection.length>0?p.programmingDirection.map(w=>String(w||"").trim()).filter(Boolean).slice(0,6):[...u.programmingDirection];const y=[];d.domain==="calculator_dialer"&&(m=[],x.calculator&&m.push("Máy tính cơ bản (+ − × ÷ %)"),x.dialer&&m.push("Bàn phím quay số & Gọi điện"),x.contacts&&m.push("Danh bạ (xem & gọi 1 chạm)"),x.customizable&&m.push("Tùy chỉnh giao diện (chủ đề, màu nhấn, cỡ chữ)"),(x.history||m.length<3)&&m.push("Lịch sử phép tính & cuộc gọi")),x.contacts&&(C.push("Danh bạ: lưu danh sách liên hệ (tên, số) cục bộ JSON/SharedPreferences; chạm vào liên hệ để điền số và gọi 1 chạm; Android dùng Intent ACTION_DIAL (không bắt buộc quyền READ_CONTACTS)."),y.push({name:"Contacts Book",owner:"AGENT-BE-12 Linh Trần",detail:"Danh bạ liên hệ, tìm theo tên/số, gọi 1 chạm"}),d.domain!=="calculator_dialer"&&!m.some(w=>/danh ba/i.test(X(w)))&&m.push("Danh bạ")),x.customizable&&(C.push("Giao diện tùy chỉnh: module ThemeSettings (Tối/Sáng, màu nhấn, cỡ chữ) lưu SharedPreferences/JSON và áp dụng ngay khi bấm, không cần khởi động lại."),y.push({name:"Theme & Customization",owner:"AGENT-UX-03 Quốc Anh",detail:"Chủ đề Tối/Sáng, màu nhấn, cỡ chữ, lưu cấu hình"}),d.domain!=="calculator_dialer"&&!m.some(w=>/tuy chinh/i.test(X(w)))&&m.push("Tùy chỉnh giao diện")),C.unshift(`Yêu cầu gốc cần bám sát: "${s.slice(0,160)}" — nhận diện: ${d.domainLabel}.`),C=C.slice(0,9);const P=f.matched.map(w=>{const H=m.find(W=>{const R=X(W);return w.id==="contacts"&&/danh ba/.test(R)||w.id==="customizable"&&/tuy chinh/.test(R)||w.id==="dialer"&&/quay so/.test(R)||w.id==="calculator"&&/may tinh/.test(R)||w.id==="history"&&/lich su/.test(R)});return{id:w.id,label:w.label,screen:H||"Tích hợp trong màn hình chính"}});let T=l!=null&&l.uiSpec?{...l.uiSpec,screens:(O=l.uiSpec.screens)!=null&&O.length?l.uiSpec.screens:m}:{theme:"dark",accentColor:"#38bdf8",layoutMode:"standard",screens:m,extraFeatures:[],extraControls:[]};if(!l&&!i&&s){const w=X(s);/(giao dien sang|nen trang|light mode|mau sang)/.test(w)&&(T.theme="light"),/(xanh la|emerald|xanh ngoc)/.test(w)?T.accentColor="#10b981":/(vang|gold|amber)/.test(w)&&(T.accentColor="#f59e0b")}const E=Number(l==null?void 0:l.revisionNumber)||0,L=i?E+1:Math.max(1,E||1);let M="Khởi tạo phân tích & hướng lập trình ban đầu",k=["AGENT-ARC-04 Huy Hoàng (Solution Architect)","AGENT-BA-02 Minh Thư (Business Analyst)","AGENT-UX-03 Quốc Anh (UX/UI)"];const $=[...C];if(i){const w=wt(i,{uiSpec:T},o);T=w.uiSpec,M=w.changesApplied.join(" • "),k=w.revisedByAgents;for(const H of w.changesApplied)$.includes(H)||$.push(`[Chỉnh sửa #${L}] ${H}`)}else if(!l&&s){const w=X(s);/(giao dien sang|nen trang|light mode|nen sang)/.test(w)&&(T.theme="light"),/(xanh la|emerald)/.test(w)?T.accentColor="#10b981":/(vang|gold|amber)/.test(w)&&(T.accentColor="#f59e0b")}else if(!l&&s){const w=X(s);/(giao dien sang|nen trang|light mode|mau sang)/.test(w)&&(T.theme="light"),/(xanh la|emerald|xanh ngoc)/.test(w)?T.accentColor="#10b981":/(vang|gold|amber)/.test(w)?T.accentColor="#f59e0b":/(do|red)/.test(w)&&(T.accentColor="#ef4444")}const J=[...Array.isArray(l==null?void 0:l.revisionHistory)?l.revisionHistory:[],{revision:L,at:b,note:i||"Phân tích yêu cầu gốc",summary:M,agents:k}],z=typeof(p==null?void 0:p.problemSummary)=="string"&&p.problemSummary.trim()||u.problemSummary;return{analyzedAt:b,analystAgent:{code:"AGENT-BA-02",name:"Minh Thư",role:"Business Analyst & AI Phân Tích"},architectAgent:{code:"AGENT-ARC-04",name:"Huy Hoàng",role:"Solution Architect AI"},uxAgent:{code:"AGENT-UX-03",name:"Quốc Anh",role:"UX/UI Designer AI"},collaborators:["AGENT-ARC-04 Huy Hoàng (Solution Architect)","AGENT-UX-03 Quốc Anh (UX/UI Prototype)","AGENT-TL-05 Tuấn Kiệt (Tech Lead)"],domain:d.domain,domainLabel:d.domainLabel,problemSummary:z,summary:z,theme:T.theme,accentColor:T.accentColor,uiScreens:T.screens,programmingDirection:$,platformPlans:se(o,d.domain),modules:[...u.modules,...y],requirementFlags:x,requirementTrace:P,uiSpec:T,warrantyMonths:Number(a)||24,handoffPlan:[{step:1,from:"Leader MRT",to:"AGENT-BA-02 Minh Thư & Huy Hoàng",action:"Phân tích yêu cầu & chốt hướng code"},{step:2,from:"AGENT-UX-03 Quốc Anh",to:"Đội Xây dựng",action:"Bàn giao giao diện mẫu & khung mã nguồn"},{step:3,from:"Đội Xây dựng",to:"AGENT-QA-13 Khang Đỗ & Sếp",action:"Biên dịch & hiển thị giao diện kiểm thử"},{step:4,from:"Leader MRT",to:"Phòng Code & Antigravity IDE",action:"Tổng hợp giao diện + code sau nghiệm thu"}],revisionNumber:L,revision:L,revisionSummary:M,revisedByAgents:k,revisionHistory:J}}async function Z(t={}){return ce({...t,previousBlueprint:t.previousBlueprint||t.previousPlan||null})}function at(t){return`using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;
using System.Windows.Forms;

namespace ${t.safeId};
`}function it(t){return`
    private static readonly Color BgDark = Color.FromArgb(11, 17, 32);
    private static readonly Color CardDark = Color.FromArgb(17, 28, 51);
    private static readonly Color SubDark = Color.FromArgb(24, 38, 68);
    private static readonly Color AccentCyan = Color.FromArgb(56, 189, 248);
    private static readonly Color AccentGreen = Color.FromArgb(16, 185, 129);
    private static readonly Color AccentAmber = Color.FromArgb(245, 158, 11);
    private static readonly Color AccentRed = Color.FromArgb(239, 68, 68);
    private static readonly Color TextMain = Color.FromArgb(248, 250, 252);
    private static readonly Color TextMuted = Color.FromArgb(148, 163, 184);

    private readonly string _dataDir = Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
        "${t.safeId}");

    private string DataFile(string name)
    {
        Directory.CreateDirectory(_dataDir);
        return Path.Combine(_dataDir, name);
    }

    private Button MakeBtn(string text, Color bg, int w = 180, int h = 36)
    {
        var b = new Button
        {
            Text = text,
            Size = new Size(w, h),
            BackColor = bg,
            ForeColor = Color.White,
            FlatStyle = FlatStyle.Flat,
            Font = new Font("Segoe UI", 9.5F, FontStyle.Bold),
            Cursor = Cursors.Hand
        };
        b.FlatAppearance.BorderSize = 0;
        return b;
    }

    private void StyleGrid(DataGridView g)
    {
        g.BackgroundColor = CardDark;
        g.BorderStyle = BorderStyle.None;
        g.GridColor = Color.FromArgb(40, 56, 86);
        g.EnableHeadersVisualStyles = false;
        g.ColumnHeadersDefaultCellStyle.BackColor = SubDark;
        g.ColumnHeadersDefaultCellStyle.ForeColor = AccentCyan;
        g.ColumnHeadersDefaultCellStyle.Font = new Font("Segoe UI", 9.5F, FontStyle.Bold);
        g.ColumnHeadersHeight = 34;
        g.DefaultCellStyle.BackColor = CardDark;
        g.DefaultCellStyle.ForeColor = TextMain;
        g.DefaultCellStyle.SelectionBackColor = Color.FromArgb(14, 116, 144);
        g.DefaultCellStyle.SelectionForeColor = Color.White;
        g.RowTemplate.Height = 30;
        g.AllowUserToAddRows = false;
        g.ReadOnly = true;
        g.SelectionMode = DataGridViewSelectionMode.FullRowSelect;
        g.AutoSizeColumnsMode = DataGridViewAutoSizeColumnsMode.Fill;
    }

    private void OpenSystemUri(string uri)
    {
        try
        {
            Process.Start(new ProcessStartInfo { FileName = uri, UseShellExecute = true });
        }
        catch (Exception ex)
        {
            MessageBox.Show("Không thể mở liên kết: " + ex.Message, "${D(t.name)}", MessageBoxButtons.OK, MessageBoxIcon.Warning);
        }
    }

    private Panel BuildHeaderBar(string subtitleText, out Label clockLbl)
    {
        var header = new Panel { Dock = DockStyle.Top, Height = 72, BackColor = Color.FromArgb(9, 14, 27), Padding = new Padding(18, 10, 18, 8) };
        var title = new Label
        {
            Text = "${D(t.name)}",
            Font = new Font("Segoe UI", 15F, FontStyle.Bold),
            ForeColor = AccentCyan,
            AutoSize = true,
            Location = new Point(18, 10)
        };
        var sub = new Label
        {
            Text = subtitleText,
            Font = new Font("Segoe UI", 9F),
            ForeColor = TextMuted,
            AutoSize = true,
            Location = new Point(20, 41)
        };
        clockLbl = new Label
        {
            Text = DateTime.Now.ToString("HH:mm:ss"),
            Font = new Font("Consolas", 13F, FontStyle.Bold),
            ForeColor = AccentGreen,
            AutoSize = true,
            Anchor = AnchorStyles.Top | AnchorStyles.Right,
            Location = new Point(840, 22)
        };
        header.Controls.AddRange(new Control[] { title, sub, clockLbl });
        return header;
    }
`}function de(t){const e=`com.mrtsofthub.${t.pkgSlug}`,n=t.guideSteps.map(a=>`"${D(a)}"`).join(", ");return`${at(t)}
public class SavedLocation
{
    public string Name { get; set; } = "";
    public double Lat { get; set; }
    public double Lng { get; set; }
    public double Alt { get; set; } = 15.0;
}

public class MainForm : Form
{
${it(t)}
    private readonly Label _clockLabel;
    private readonly Label _statusLabel;
    private readonly TextBox _txtLat;
    private readonly TextBox _txtLng;
    private readonly TextBox _txtAlt;
    private readonly TextBox _txtLabel;
    private readonly CheckBox _chkDrift;
    private readonly Button _btnMockToggle;
    private readonly Panel _mapCanvas;
    private readonly DataGridView _gridSaved;
    private readonly TextBox _adbLog;
    private readonly System.Windows.Forms.Timer _mockTimer;
    private readonly Random _rng = new();
    private List<SavedLocation> _saved = new();
    private bool _mockActive = false;
    private double _curLat = 21.028511;
    private double _curLng = 105.804817;
    private double _curAlt = 12.0;

    public MainForm()
    {
        Text = "${D(t.name)} — GPS Mock & Settings Hub";
        Size = new Size(980, 670);
        MinimumSize = new Size(840, 560);
        StartPosition = FormStartPosition.CenterScreen;
        BackColor = BgDark;
        ForeColor = TextMain;
        Font = new Font("Segoe UI", 9.5F);

        var header = BuildHeaderBar("GPS Mock Controller • Hướng dẫn thiết lập • Cài đặt hệ thống & ADB • Bảo hành ${t.warrantyMonths} tháng", out _clockLabel);
        var tabs = new TabControl { Dock = DockStyle.Fill };

        // Tab 1: Interactive Mock Radar + Presets + Coordinates
        var tabMock = new TabPage("📍 Giả lập GPS") { BackColor = BgDark, Padding = new Padding(12) };
        var split1 = new SplitContainer { Dock = DockStyle.Fill, SplitterDistance = 470, FixedPanel = FixedPanel.None };

        _mapCanvas = new Panel { Dock = DockStyle.Fill, BackColor = Color.FromArgb(10, 22, 42), Cursor = Cursors.Cross };
        _mapCanvas.Paint += MapCanvas_Paint;
        _mapCanvas.MouseClick += MapCanvas_MouseClick;
        split1.Panel1.Controls.Add(_mapCanvas);

        var ctrlPanel = new Panel { Dock = DockStyle.Fill, BackColor = CardDark, Padding = new Padding(14), AutoScroll = true };
        var lblForm = new Label { Text = "ĐIỀU KHIỂN TỌA ĐỘ GPS", Font = new Font("Segoe UI", 10.5F, FontStyle.Bold), ForeColor = AccentCyan, Location = new Point(14, 12), AutoSize = true };
        var lblPresets = new Label { Text = "Chọn nhanh vị trí mẫu:", ForeColor = TextMuted, Location = new Point(14, 42), AutoSize = true };

        var flowPresets = new FlowLayoutPanel { Location = new Point(14, 64), Size = new Size(430, 74) };
        var presets = new (string Name, double Lat, double Lng)[]
        {
            ("Hà Nội", 21.028511, 105.804817),
            ("TP.HCM", 10.776889, 106.700806),
            ("Đà Nẵng", 16.054407, 108.202167),
            ("Nha Trang", 12.238791, 109.196749),
            ("Singapore", 1.352083, 103.819836),
            ("Tokyo", 35.676192, 139.650311),
            ("London", 51.507351, -0.127758),
            ("New York", 40.712776, -74.005974),
        };
        foreach (var p in presets)
        {
            var pb = MakeBtn(p.Name, SubDark, 96, 30);
            pb.Font = new Font("Segoe UI", 8.5F, FontStyle.Bold);
            pb.Click += (_, _) => ApplyCoords(p.Lat, p.Lng, _curAlt, p.Name);
            flowPresets.Controls.Add(pb);
        }

        _txtLabel = new TextBox { Location = new Point(14, 172), Width = 420, BackColor = SubDark, ForeColor = TextMain, Text = "Hà Nội — Trung tâm" };
        var lLbl = new Label { Text = "Tên địa điểm:", ForeColor = TextMuted, Location = new Point(14, 150), AutoSize = true };

        var lLat = new Label { Text = "Vĩ độ (Latitude):", ForeColor = TextMuted, Location = new Point(14, 206), AutoSize = true };
        _txtLat = new TextBox { Location = new Point(14, 226), Width = 132, BackColor = SubDark, ForeColor = TextMain, Text = _curLat.ToString("F6", CultureInfo.InvariantCulture) };

        var lLng = new Label { Text = "Kinh độ (Longitude):", ForeColor = TextMuted, Location = new Point(158, 206), AutoSize = true };
        _txtLng = new TextBox { Location = new Point(158, 226), Width = 132, BackColor = SubDark, ForeColor = TextMain, Text = _curLng.ToString("F6", CultureInfo.InvariantCulture) };

        var lAlt = new Label { Text = "Độ cao (m):", ForeColor = TextMuted, Location = new Point(302, 206), AutoSize = true };
        _txtAlt = new TextBox { Location = new Point(302, 226), Width = 132, BackColor = SubDark, ForeColor = TextMain, Text = "12.0" };

        _chkDrift = new CheckBox { Text = "Mô phỏng di chuyển nhẹ tự nhiên (Drift GPS)", ForeColor = TextMain, Location = new Point(14, 264), AutoSize = true, Checked = true };

        _btnMockToggle = MakeBtn("▶ Bắt đầu Giả lập GPS", AccentGreen, 205, 40);
        _btnMockToggle.Location = new Point(14, 298);
        _btnMockToggle.Click += (_, _) => ToggleMock();

        var btnMaps = MakeBtn("🗺 Mở Google Maps", Color.FromArgb(2, 132, 199), 205, 40);
        btnMaps.Location = new Point(229, 298);
        btnMaps.Click += (_, _) =>
        {
            if (ReadInputs()) OpenSystemUri(string.Format(CultureInfo.InvariantCulture, "https://www.google.com/maps?q={0:F6},{1:F6}", _curLat, _curLng));
        };

        var btnSave = MakeBtn("💾 Lưu tọa độ yêu thích", AccentAmber, 205, 36);
        btnSave.Location = new Point(14, 348);
        btnSave.Click += (_, _) => SaveCurrentCoord();

        var btnPushAdb = MakeBtn("📱 Đẩy Mock tới Android", Color.FromArgb(99, 102, 241), 205, 36);
        btnPushAdb.Location = new Point(229, 348);
        btnPushAdb.Click += async (_, _) => await PushCoordToAndroidAsync();

        _statusLabel = new Label
        {
            Text = "Trạng thái: Sẵn sàng — chọn điểm trên bản đồ radar hoặc nhập tọa độ.",
            ForeColor = Color.FromArgb(110, 231, 183),
            Location = new Point(14, 400),
            Size = new Size(424, 56),
            Font = new Font("Segoe UI", 9.5F, FontStyle.Bold)
        };

        ctrlPanel.Controls.AddRange(new Control[] { lblForm, lblPresets, flowPresets, lLbl, _txtLabel, lLat, _txtLat, lLng, _txtLng, lAlt, _txtAlt, _chkDrift, _btnMockToggle, btnMaps, btnSave, btnPushAdb, _statusLabel });
        split1.Panel2.Controls.Add(ctrlPanel);
        tabMock.Controls.Add(split1);

        // Tab 2: Guide & Real Windows / Android Settings Links
        var tabGuide = new TabPage("⚙ Hướng dẫn & Cài đặt") { BackColor = BgDark, Padding = new Padding(14) };
        var guideCard = new Panel { Dock = DockStyle.Top, Height = 205, BackColor = CardDark, Padding = new Padding(14) };
        var guideTitle = new Label { Text = "HƯỚNG DẪN THIẾT LẬP GIẢ LẬP VỊ TRÍ (MOCK LOCATION)", Font = new Font("Segoe UI", 10.5F, FontStyle.Bold), ForeColor = AccentCyan, Location = new Point(14, 12), AutoSize = true };
        var guideList = new ListBox
        {
            Location = new Point(14, 40),
            Size = new Size(905, 148),
            Anchor = AnchorStyles.Top | AnchorStyles.Left | AnchorStyles.Right,
            BackColor = SubDark,
            ForeColor = TextMain,
            BorderStyle = BorderStyle.None,
            Font = new Font("Segoe UI", 10F),
            ItemHeight = 28
        };
        guideList.Items.AddRange(new object[] { ${n} });
        guideCard.Controls.AddRange(new Control[] { guideTitle, guideList });

        var settingsBar = new FlowLayoutPanel { Dock = DockStyle.Top, Height = 96, Padding = new Padding(0, 10, 0, 6) };
        var bWinLoc = MakeBtn("📍 Cài đặt Vị trí Windows", Color.FromArgb(14, 165, 233), 210, 38);
        bWinLoc.Click += (_, _) => OpenSystemUri("ms-settings:privacy-location");
        var bWinDev = MakeBtn("⚙ Chế độ Nhà phát triển Win", Color.FromArgb(79, 70, 229), 220, 38);
        bWinDev.Click += (_, _) => OpenSystemUri("ms-settings:developers");
        var bAdbCheck = MakeBtn("📱 Kiểm tra Android (ADB)", AccentGreen, 210, 38);
        bAdbCheck.Click += async (_, _) => await RunAdbAsync("devices");
        var bAdbDev = MakeBtn("🔧 Mở Dev Options Android", AccentAmber, 220, 38);
        bAdbDev.Click += async (_, _) => await RunAdbAsync("shell am start -a android.settings.APPLICATION_DEVELOPMENT_SETTINGS");
        var bAdbLoc = MakeBtn("📡 Mở Cài đặt GPS Android", Color.FromArgb(20, 184, 166), 210, 38);
        bAdbLoc.Click += async (_, _) => await RunAdbAsync("shell am start -a android.settings.LOCATION_SOURCE_SETTINGS");
        var bAdbAllow = MakeBtn("✅ Cấp Mock Location (ADB)", Color.FromArgb(217, 119, 6), 220, 38);
        bAdbAllow.Click += async (_, _) => await RunAdbAsync("shell appops set ${e} android:mock_location allow");
        settingsBar.Controls.AddRange(new Control[] { bWinLoc, bWinDev, bAdbCheck, bAdbDev, bAdbLoc, bAdbAllow });

        _adbLog = new TextBox
        {
            Dock = DockStyle.Fill,
            Multiline = true,
            ReadOnly = true,
            ScrollBars = ScrollBars.Vertical,
            BackColor = Color.FromArgb(6, 10, 20),
            ForeColor = Color.FromArgb(134, 239, 172),
            Font = new Font("Consolas", 9.5F),
            Text = "[HỆ THỐNG] Sẵn sàng mở Cài đặt Windows hoặc kết nối điện thoại Android qua ADB."
        };
        tabGuide.Controls.AddRange(new Control[] { _adbLog, settingsBar, guideCard });

        // Tab 3: Saved Bookmarks & GPX/CSV Export
        var tabSaved = new TabPage("💾 Tọa độ đã lưu & GPX") { BackColor = BgDark, Padding = new Padding(12) };
        _gridSaved = new DataGridView { Dock = DockStyle.Fill };
        StyleGrid(_gridSaved);
        var savedActions = new FlowLayoutPanel { Dock = DockStyle.Bottom, Height = 52, Padding = new Padding(0, 8, 0, 0) };
        var bApplyRow = MakeBtn("▶ Áp dụng tọa độ đang chọn", AccentGreen, 220, 36);
        bApplyRow.Click += (_, _) => ApplySelectedSaved(tabs);
        var bDelRow = MakeBtn("🗑 Xóa dòng", AccentRed, 130, 36);
        bDelRow.Click += (_, _) => DeleteSelectedSaved();
        var bExpGpx = MakeBtn("⬇ Xuất file .GPX", Color.FromArgb(14, 165, 233), 160, 36);
        bExpGpx.Click += (_, _) => ExportLocationsGpx();
        var bOpenData = MakeBtn("📂 Mở thư mục dữ liệu", SubDark, 185, 36);
        bOpenData.Click += (_, _) => OpenSystemUri(_dataDir);
        savedActions.Controls.AddRange(new Control[] { bApplyRow, bDelRow, bExpGpx, bOpenData });
        tabSaved.Controls.AddRange(new Control[] { _gridSaved, savedActions });

        tabs.TabPages.AddRange(new[] { tabMock, tabGuide, tabSaved });
        Controls.AddRange(new Control[] { tabs, header });

        LoadLocations();
        RefreshGrid();

        var clockTimer = new System.Windows.Forms.Timer { Interval = 1000 };
        clockTimer.Tick += (_, _) => _clockLabel.Text = DateTime.Now.ToString("HH:mm:ss");
        clockTimer.Start();

        _mockTimer = new System.Windows.Forms.Timer { Interval = 1200 };
        _mockTimer.Tick += (_, _) => TickMock();
    }

    private void MapCanvas_Paint(object? sender, PaintEventArgs e)
    {
        var g = e.Graphics;
        g.SmoothingMode = SmoothingMode.AntiAlias;
        int w = _mapCanvas.Width, h = _mapCanvas.Height;
        using var gridPen = new Pen(Color.FromArgb(30, 56, 189, 248), 1);
        for (int x = 0; x < w; x += Math.Max(28, w / 10)) g.DrawLine(gridPen, x, 0, x, h);
        for (int y = 0; y < h; y += Math.Max(28, h / 8)) g.DrawLine(gridPen, 0, y, w, y);

        float px = (float)(((_curLng + 180.0) / 360.0) * w);
        float py = (float)(((90.0 - _curLat) / 180.0) * h);
        px = Math.Clamp(px, 12, w - 12);
        py = Math.Clamp(py, 12, h - 12);

        using var ringPen = new Pen(_mockActive ? AccentGreen : AccentCyan, 2);
        g.DrawEllipse(ringPen, px - 22, py - 22, 44, 44);
        g.DrawEllipse(ringPen, px - 10, py - 10, 20, 20);
        using var dotBrush = new SolidBrush(_mockActive ? AccentGreen : AccentAmber);
        g.FillEllipse(dotBrush, px - 5, py - 5, 10, 10);

        var badge = string.Format(CultureInfo.InvariantCulture, "LAT {0:F6}  |  LNG {1:F6}  |  {2}",
            _curLat, _curLng, _mockActive ? "MOCKING LIVE" : "STANDBY");
        using var textBrush = new SolidBrush(TextMain);
        using var bgBrush = new SolidBrush(Color.FromArgb(190, 11, 17, 32));
        g.FillRectangle(bgBrush, 10, 10, Math.Min(w - 20, 390), 28);
        g.DrawString(badge, new Font("Consolas", 9.5F, FontStyle.Bold), textBrush, 16, 16);
        g.DrawString("Bấm bất kỳ đâu trên radar để chọn tọa độ mới", new Font("Segoe UI", 8.5F), new SolidBrush(TextMuted), 12, h - 24);
    }

    private void MapCanvas_MouseClick(object? sender, MouseEventArgs e)
    {
        double lng = ((double)e.X / Math.Max(1, _mapCanvas.Width)) * 360.0 - 180.0;
        double lat = 90.0 - ((double)e.Y / Math.Max(1, _mapCanvas.Height)) * 180.0;
        ApplyCoords(Math.Clamp(lat, -85.0, 85.0), Math.Clamp(lng, -180.0, 180.0), _curAlt, "Tọa độ chọn trên Radar");
    }

    private void ApplyCoords(double lat, double lng, double alt, string label)
    {
        _curLat = lat;
        _curLng = lng;
        _curAlt = alt;
        _txtLat.Text = lat.ToString("F6", CultureInfo.InvariantCulture);
        _txtLng.Text = lng.ToString("F6", CultureInfo.InvariantCulture);
        _txtAlt.Text = alt.ToString("F1", CultureInfo.InvariantCulture);
        if (!string.IsNullOrWhiteSpace(label)) _txtLabel.Text = label;
        _statusLabel.Text = string.Format(CultureInfo.InvariantCulture, "Đã chọn: {0} ({1:F6}, {2:F6})", _txtLabel.Text, _curLat, _curLng);
        _mapCanvas.Invalidate();
    }

    private bool ReadInputs()
    {
        var sLat = _txtLat.Text.Trim().Replace(',', '.');
        var sLng = _txtLng.Text.Trim().Replace(',', '.');
        var sAlt = _txtAlt.Text.Trim().Replace(',', '.');
        if (!double.TryParse(sLat, NumberStyles.Any, CultureInfo.InvariantCulture, out double lat) || lat < -90 || lat > 90 ||
            !double.TryParse(sLng, NumberStyles.Any, CultureInfo.InvariantCulture, out double lng) || lng < -180 || lng > 180)
        {
            MessageBox.Show("Vui lòng nhập Latitude [-90..90] và Longitude [-180..180] hợp lệ.", "${D(t.name)}");
            return false;
        }
        double.TryParse(sAlt, NumberStyles.Any, CultureInfo.InvariantCulture, out double alt);
        _curLat = lat;
        _curLng = lng;
        _curAlt = alt;
        _mapCanvas.Invalidate();
        return true;
    }

    private void ToggleMock()
    {
        if (!_mockActive)
        {
            if (!ReadInputs()) return;
            _mockActive = true;
            _btnMockToggle.Text = "■ Dừng Giả lập GPS";
            _btnMockToggle.BackColor = AccentRed;
            _mockTimer.Start();
            _statusLabel.Text = string.Format(CultureInfo.InvariantCulture, "ĐANG GIẢ LẬP LIVE: {0:F6}, {1:F6}", _curLat, _curLng);
        }
        else
        {
            _mockActive = false;
            _mockTimer.Stop();
            _btnMockToggle.Text = "▶ Bắt đầu Giả lập GPS";
            _btnMockToggle.BackColor = AccentGreen;
            _statusLabel.Text = "Đã dừng giả lập tọa độ.";
        }
        _mapCanvas.Invalidate();
    }

    private void TickMock()
    {
        if (_chkDrift.Checked)
        {
            _curLat += (_rng.NextDouble() - 0.5) * 0.00018;
            _curLng += (_rng.NextDouble() - 0.5) * 0.00018;
            _txtLat.Text = _curLat.ToString("F6", CultureInfo.InvariantCulture);
            _txtLng.Text = _curLng.ToString("F6", CultureInfo.InvariantCulture);
        }
        _statusLabel.Text = string.Format(CultureInfo.InvariantCulture, "LIVE MOCK • {0:HH:mm:ss} • Lat {1:F6}, Lng {2:F6}", DateTime.Now, _curLat, _curLng);
        _mapCanvas.Invalidate();
    }

    private async Task PushCoordToAndroidAsync()
    {
        if (!ReadInputs()) return;
        string cmd = string.Format(CultureInfo.InvariantCulture,
            "shell am broadcast -a com.mrtsofthub.MOCK_LOCATION --ef lat {0:F6} --ef lng {1:F6}", _curLat, _curLng);
        await RunAdbAsync(cmd);
    }

    private async Task RunAdbAsync(string args)
    {
        _adbLog.AppendText("\\r\\n> adb " + args + "\\r\\n");
        try
        {
            var psi = new ProcessStartInfo("adb", args)
            {
                RedirectStandardOutput = true,
                RedirectStandardError = true,
                UseShellExecute = false,
                CreateNoWindow = true
            };
            using var proc = Process.Start(psi);
            if (proc == null) { _adbLog.AppendText("[LỖI] Không khởi chạy được adb.\\r\\n"); return; }
            string stdout = await proc.StandardOutput.ReadToEndAsync();
            string stderr = await proc.StandardError.ReadToEndAsync();
            await proc.WaitForExitAsync();
            _adbLog.AppendText((stdout + "\\r\\n" + stderr).Trim() + "\\r\\n");
        }
        catch (Exception ex)
        {
            _adbLog.AppendText("[ADB] Chưa thấy adb.exe trong PATH (" + ex.Message + "). Mở app APK trực tiếp trên Android hoặc cài Android Platform Tools.\\r\\n");
        }
    }

    private void LoadLocations()
    {
        var path = DataFile("locations.json");
        if (File.Exists(path))
        {
            try
            {
                var loaded = JsonSerializer.Deserialize<List<SavedLocation>>(File.ReadAllText(path));
                if (loaded != null && loaded.Count > 0) { _saved = loaded; return; }
            }
            catch { }
        }
        _saved = new List<SavedLocation>
        {
            new() { Name = "Hồ Hoàn Kiếm — Hà Nội", Lat = 21.028511, Lng = 105.852020, Alt = 12 },
            new() { Name = "Bến Thành — TP.HCM", Lat = 10.772110, Lng = 106.698278, Alt = 8 },
            new() { Name = "Cầu Rồng — Đà Nẵng", Lat = 16.061044, Lng = 108.227319, Alt = 6 },
        };
    }

    private void SaveLocationsFile() => File.WriteAllText(DataFile("locations.json"), JsonSerializer.Serialize(_saved, new JsonSerializerOptions { WriteIndented = true }));

    private void RefreshGrid()
    {
        _gridSaved.DataSource = null;
        _gridSaved.DataSource = _saved.Select(x => new { DiaDiem = x.Name, Latitude = x.Lat, Longitude = x.Lng, Altitude = x.Alt }).ToList();
    }

    private void SaveCurrentCoord()
    {
        if (!ReadInputs()) return;
        var label = string.IsNullOrWhiteSpace(_txtLabel.Text) ? "Vị trí " + (_saved.Count + 1) : _txtLabel.Text.Trim();
        _saved.Insert(0, new SavedLocation { Name = label, Lat = _curLat, Lng = _curLng, Alt = _curAlt });
        SaveLocationsFile();
        RefreshGrid();
        _statusLabel.Text = "Đã lưu tọa độ: " + label;
    }

    private void ApplySelectedSaved(TabControl tabs)
    {
        if (_gridSaved.SelectedRows.Count == 0) return;
        int idx = _gridSaved.SelectedRows[0].Index;
        if (idx >= 0 && idx < _saved.Count)
        {
            var item = _saved[idx];
            ApplyCoords(item.Lat, item.Lng, item.Alt, item.Name);
            tabs.SelectedIndex = 0;
        }
    }

    private void DeleteSelectedSaved()
    {
        if (_gridSaved.SelectedRows.Count == 0) return;
        int idx = _gridSaved.SelectedRows[0].Index;
        if (idx >= 0 && idx < _saved.Count)
        {
            _saved.RemoveAt(idx);
            SaveLocationsFile();
            RefreshGrid();
        }
    }

    private void ExportLocationsGpx()
    {
        var sb = new StringBuilder();
        sb.AppendLine("<?xml version=\\"1.0\\" encoding=\\"UTF-8\\"?>");
        sb.AppendLine("<gpx version=\\"1.1\\" creator=\\"MRT SOFT HUB\\">");
        foreach (var l in _saved)
        {
            sb.AppendFormat(CultureInfo.InvariantCulture, "  <wpt lat=\\"{0:F6}\\" lon=\\"{1:F6}\\"><name>{2}</name></wpt>\\n",
                l.Lat, l.Lng, System.Security.SecurityElement.Escape(l.Name));
        }
        sb.AppendLine("</gpx>");
        var outPath = DataFile("${t.slug}-locations.gpx");
        File.WriteAllText(outPath, sb.ToString(), Encoding.UTF8);
        MessageBox.Show("Đã xuất GPX tại:\\n" + outPath, "${D(t.name)}");
    }
}
`}function ue(t){return`${at(t)}
public class ProductItem
{
    public string Code { get; set; } = "";
    public string Name { get; set; } = "";
    public decimal Price { get; set; }
    public int Stock { get; set; }
}

public class CartLine
{
    public string Code { get; set; } = "";
    public string Name { get; set; } = "";
    public decimal Price { get; set; }
    public int Qty { get; set; }
    public decimal Subtotal => Price * Qty;
}

public class OrderRecord
{
    public string OrderId { get; set; } = "";
    public string CreatedAt { get; set; } = "";
    public int ItemCount { get; set; }
    public decimal Total { get; set; }
}

public class MainForm : Form
{
${it(t)}
    private readonly Label _clockLabel;
    private readonly DataGridView _gridCatalog;
    private readonly DataGridView _gridCart;
    private readonly DataGridView _gridOrders;
    private readonly TextBox _txtSearch;
    private readonly TextBox _txtNewName;
    private readonly TextBox _txtNewPrice;
    private readonly Label _lblCartTotal;
    private readonly Label _lblRevenue;
    private List<ProductItem> _catalog = new();
    private readonly List<CartLine> _cart = new();
    private List<OrderRecord> _orders = new();

    public MainForm()
    {
        Text = "${D(t.name)} — POS & Bán Hàng";
        Size = new Size(1020, 660);
        MinimumSize = new Size(860, 560);
        StartPosition = FormStartPosition.CenterScreen;
        BackColor = BgDark;
        ForeColor = TextMain;
        Font = new Font("Segoe UI", 9.5F);

        var header = BuildHeaderBar("Bán hàng đa kênh • Hóa đơn & Tồn kho • Bảo hành ${t.warrantyMonths} tháng", out _clockLabel);
        var tabs = new TabControl { Dock = DockStyle.Fill };

        var tabPos = new TabPage("🛒 Thu ngân & Hóa đơn") { BackColor = BgDark, Padding = new Padding(10) };
        var split = new SplitContainer { Dock = DockStyle.Fill, SplitterDistance = 520 };

        var leftTop = new Panel { Dock = DockStyle.Top, Height = 44, BackColor = BgDark };
        _txtSearch = new TextBox { Location = new Point(0, 8), Width = 300, BackColor = SubDark, ForeColor = TextMain, PlaceholderText = "Tìm tên hoặc mã sản phẩm..." };
        _txtSearch.TextChanged += (_, _) => RefreshCatalog();
        var bAddCart = MakeBtn("+ Thêm vào giỏ", AccentCyan, 150, 32);
        bAddCart.Location = new Point(310, 6);
        bAddCart.Click += (_, _) => AddSelectedToCart();
        leftTop.Controls.AddRange(new Control[] { _txtSearch, bAddCart });

        _gridCatalog = new DataGridView { Dock = DockStyle.Fill };
        StyleGrid(_gridCatalog);
        _gridCatalog.CellDoubleClick += (_, _) => AddSelectedToCart();
        split.Panel1.Controls.AddRange(new Control[] { _gridCatalog, leftTop });

        var rightBot = new Panel { Dock = DockStyle.Bottom, Height = 128, BackColor = CardDark, Padding = new Padding(12) };
        _lblCartTotal = new Label { Text = "Tổng thanh toán: 0 đ", Font = new Font("Segoe UI", 14F, FontStyle.Bold), ForeColor = AccentGreen, Location = new Point(12, 12), AutoSize = true };
        var bQtyPlus = MakeBtn("+1 SL", SubDark, 78, 34); bQtyPlus.Location = new Point(12, 54); bQtyPlus.Click += (_, _) => ChangeCartQty(1);
        var bQtyMinus = MakeBtn("-1 SL", SubDark, 78, 34); bQtyMinus.Location = new Point(98, 54); bQtyMinus.Click += (_, _) => ChangeCartQty(-1);
        var bClearCart = MakeBtn("Xóa giỏ", AccentRed, 92, 34); bClearCart.Location = new Point(184, 54); bClearCart.Click += (_, _) => { _cart.Clear(); RefreshCart(); };
        var bCheckout = MakeBtn("💳 THANH TOÁN", AccentGreen, 175, 42); bCheckout.Location = new Point(286, 50); bCheckout.Click += (_, _) => CheckoutCart();
        rightBot.Controls.AddRange(new Control[] { _lblCartTotal, bQtyPlus, bQtyMinus, bClearCart, bCheckout });

        _gridCart = new DataGridView { Dock = DockStyle.Fill };
        StyleGrid(_gridCart);
        split.Panel2.Controls.AddRange(new Control[] { _gridCart, rightBot });
        tabPos.Controls.Add(split);

        var tabOrders = new TabPage("📊 Doanh thu & Kho hàng") { BackColor = BgDark, Padding = new Padding(12) };
        var topStats = new Panel { Dock = DockStyle.Top, Height = 96, BackColor = CardDark, Padding = new Padding(12) };
        _lblRevenue = new Label { Text = "Doanh thu hôm nay: 0 đ", Font = new Font("Segoe UI", 13F, FontStyle.Bold), ForeColor = AccentAmber, Location = new Point(12, 10), AutoSize = true };
        _txtNewName = new TextBox { Location = new Point(12, 48), Width = 240, BackColor = SubDark, ForeColor = TextMain, PlaceholderText = "Tên sản phẩm mới..." };
        _txtNewPrice = new TextBox { Location = new Point(260, 48), Width = 140, BackColor = SubDark, ForeColor = TextMain, PlaceholderText = "Giá bán (VD: 55000)" };
        var bNewProd = MakeBtn("+ Nhập hàng mới", AccentCyan, 160, 32); bNewProd.Location = new Point(410, 46); bNewProd.Click += (_, _) => AddNewProduct();
        var bExpCsv = MakeBtn("⬇ Xuất CSV đơn hàng", AccentGreen, 180, 32); bExpCsv.Location = new Point(580, 46); bExpCsv.Click += (_, _) => ExportOrdersCsv();
        topStats.Controls.AddRange(new Control[] { _lblRevenue, _txtNewName, _txtNewPrice, bNewProd, bExpCsv });

        _gridOrders = new DataGridView { Dock = DockStyle.Fill };
        StyleGrid(_gridOrders);
        tabOrders.Controls.AddRange(new Control[] { _gridOrders, topStats });

        tabs.TabPages.AddRange(new[] { tabPos, tabOrders });
        Controls.AddRange(new Control[] { tabs, header });

        LoadPosData();
        RefreshCatalog();
        RefreshCart();
        RefreshOrders();

        var clockTimer = new System.Windows.Forms.Timer { Interval = 1000 };
        clockTimer.Tick += (_, _) => _clockLabel.Text = DateTime.Now.ToString("HH:mm:ss");
        clockTimer.Start();
    }

    private void LoadPosData()
    {
        var pFile = DataFile("catalog.json");
        if (File.Exists(pFile))
        {
            try { _catalog = JsonSerializer.Deserialize<List<ProductItem>>(File.ReadAllText(pFile)) ?? new(); } catch { }
        }
        if (_catalog.Count == 0)
        {
            _catalog = new List<ProductItem>
            {
                new() { Code = "SP01", Name = "Gói dịch vụ Tiêu chuẩn", Price = 150000, Stock = 99 },
                new() { Code = "SP02", Name = "Gói Doanh nghiệp Pro", Price = 490000, Stock = 50 },
                new() { Code = "SP03", Name = "Phụ kiện & Thiết bị POS", Price = 320000, Stock = 35 },
                new() { Code = "SP04", Name = "Cà phê / Đồ uống đặc biệt", Price = 45000, Stock = 120 },
            };
        }
        var oFile = DataFile("orders.json");
        if (File.Exists(oFile))
        {
            try { _orders = JsonSerializer.Deserialize<List<OrderRecord>>(File.ReadAllText(oFile)) ?? new(); } catch { }
        }
    }

    private void SavePosData()
    {
        File.WriteAllText(DataFile("catalog.json"), JsonSerializer.Serialize(_catalog, new JsonSerializerOptions { WriteIndented = true }));
        File.WriteAllText(DataFile("orders.json"), JsonSerializer.Serialize(_orders, new JsonSerializerOptions { WriteIndented = true }));
    }

    private void RefreshCatalog()
    {
        var q = _txtSearch.Text.Trim().ToLowerInvariant();
        _gridCatalog.DataSource = _catalog
            .Where(x => string.IsNullOrEmpty(q) || x.Name.ToLowerInvariant().Contains(q) || x.Code.ToLowerInvariant().Contains(q))
            .Select(x => new { Ma = x.Code, TenSanPham = x.Name, Gia = x.Price.ToString("N0"), TonKho = x.Stock })
            .ToList();
    }

    private void RefreshCart()
    {
        _gridCart.DataSource = _cart.Select(c => new { SanPham = c.Name, SL = c.Qty, ThanhTien = c.Subtotal.ToString("N0") }).ToList();
        decimal total = _cart.Sum(c => c.Subtotal);
        _lblCartTotal.Text = "Tổng thanh toán: " + total.ToString("N0") + " đ";
    }

    private void RefreshOrders()
    {
        _gridOrders.DataSource = _orders.Select(o => new { MaHD = o.OrderId, ThoiGian = o.CreatedAt, SoMon = o.ItemCount, TongTien = o.Total.ToString("N0") }).ToList();
        decimal rev = _orders.Sum(o => o.Total);
        _lblRevenue.Text = "Tổng doanh thu: " + rev.ToString("N0") + " đ (" + _orders.Count + " đơn)";
    }

    private void AddSelectedToCart()
    {
        if (_gridCatalog.SelectedRows.Count == 0) return;
        string code = Convert.ToString(_gridCatalog.SelectedRows[0].Cells[0].Value) ?? "";
        var prod = _catalog.FirstOrDefault(p => p.Code == code);
        if (prod == null || prod.Stock <= 0) return;
        var existing = _cart.FirstOrDefault(c => c.Code == code);
        if (existing != null) existing.Qty++;
        else _cart.Add(new CartLine { Code = prod.Code, Name = prod.Name, Price = prod.Price, Qty = 1 });
        RefreshCart();
    }

    private void ChangeCartQty(int delta)
    {
        if (_gridCart.SelectedRows.Count == 0) return;
        int idx = _gridCart.SelectedRows[0].Index;
        if (idx < 0 || idx >= _cart.Count) return;
        _cart[idx].Qty += delta;
        if (_cart[idx].Qty <= 0) _cart.RemoveAt(idx);
        RefreshCart();
    }

    private void CheckoutCart()
    {
        if (_cart.Count == 0) { MessageBox.Show("Giỏ hàng đang trống."); return; }
        decimal total = _cart.Sum(c => c.Subtotal);
        int count = _cart.Sum(c => c.Qty);
        foreach (var line in _cart)
        {
            var prod = _catalog.FirstOrDefault(p => p.Code == line.Code);
            if (prod != null) prod.Stock = Math.Max(0, prod.Stock - line.Qty);
        }
        var rec = new OrderRecord { OrderId = "HD-" + DateTime.Now.ToString("HHmmss"), CreatedAt = DateTime.Now.ToString("dd/MM/yyyy HH:mm"), ItemCount = count, Total = total };
        _orders.Insert(0, rec);
        _cart.Clear();
        SavePosData();
        RefreshCatalog();
        RefreshCart();
        RefreshOrders();
        MessageBox.Show("Thanh toán thành công hóa đơn " + rec.OrderId + "\\nTổng tiền: " + total.ToString("N0") + " đ", "${D(t.name)}");
    }

    private void AddNewProduct()
    {
        var name = _txtNewName.Text.Trim();
        if (string.IsNullOrEmpty(name) || !decimal.TryParse(_txtNewPrice.Text.Trim(), out decimal price)) return;
        _catalog.Insert(0, new ProductItem { Code = "SP" + (_catalog.Count + 1).ToString("D2"), Name = name, Price = price, Stock = 50 });
        _txtNewName.Clear(); _txtNewPrice.Clear();
        SavePosData();
        RefreshCatalog();
    }

    private void ExportOrdersCsv()
    {
        var sb = new StringBuilder("MaHD,ThoiGian,SoMon,TongTien\\n");
        foreach (var o in _orders) sb.AppendLine($"{o.OrderId},{o.CreatedAt},{o.ItemCount},{o.Total}");
        var p = DataFile("orders.csv");
        File.WriteAllText(p, sb.ToString(), new UTF8Encoding(true));
        MessageBox.Show("Đã xuất báo cáo tại:\\n" + p);
    }
}
`}function pe(t){const e=t.presetItems.slice(0,4).map((n,a)=>`new() { Id = "${a+1}", Title = "${D(n)}", Category = "${a===0?"Ưu tiên":"Công việc"}", Content = "${D(n)}\\r\\nChi tiết: ${D(t.description)}", Done = ${a===0?"true":"false"}, UpdatedAt = DateTime.Now.ToString("dd/MM HH:mm") }`).join(", ");return`${at(t)}
public class NoteItem
{
    public string Id { get; set; } = "";
    public string Title { get; set; } = "";
    public string Category { get; set; } = "Công việc";
    public string Content { get; set; } = "";
    public bool Done { get; set; }
    public string UpdatedAt { get; set; } = "";
}

public class MainForm : Form
{
${it(t)}
    private readonly Label _clockLabel;
    private readonly TextBox _txtSearch;
    private readonly ListBox _listNotes;
    private readonly TextBox _txtTitle;
    private readonly ComboBox _cmbCat;
    private readonly CheckBox _chkDone;
    private readonly TextBox _txtBody;
    private List<NoteItem> _notes = new();
    private List<NoteItem> _filtered = new();

    public MainForm()
    {
        Text = "${D(t.name)} — Ghi chú & Checklist";
        Size = new Size(940, 620);
        StartPosition = FormStartPosition.CenterScreen;
        BackColor = BgDark;
        ForeColor = TextMain;
        Font = new Font("Segoe UI", 9.5F);

        var header = BuildHeaderBar("Quản lý Ghi chú • Nhắc việc • Xuất Markdown offline", out _clockLabel);
        var split = new SplitContainer { Dock = DockStyle.Fill, SplitterDistance = 320 };

        var leftTop = new Panel { Dock = DockStyle.Top, Height = 82, BackColor = BgDark, Padding = new Padding(8) };
        _txtSearch = new TextBox { Location = new Point(8, 8), Width = 296, BackColor = SubDark, ForeColor = TextMain, PlaceholderText = "Tìm ghi chú..." };
        _txtSearch.TextChanged += (_, _) => RefreshList();
        var bNew = MakeBtn("+ Ghi chú mới", AccentCyan, 142, 32); bNew.Location = new Point(8, 42); bNew.Click += (_, _) => CreateNewNote();
        var bExp = MakeBtn("⬇ Xuất .MD", AccentAmber, 142, 32); bExp.Location = new Point(162, 42); bExp.Click += (_, _) => ExportMd();
        leftTop.Controls.AddRange(new Control[] { _txtSearch, bNew, bExp });

        _listNotes = new ListBox { Dock = DockStyle.Fill, BackColor = CardDark, ForeColor = TextMain, BorderStyle = BorderStyle.None, Font = new Font("Segoe UI", 10F), ItemHeight = 30 };
        _listNotes.SelectedIndexChanged += (_, _) => LoadSelectedToEditor();
        split.Panel1.Controls.AddRange(new Control[] { _listNotes, leftTop });

        var editorTop = new Panel { Dock = DockStyle.Top, Height = 104, BackColor = CardDark, Padding = new Padding(14) };
        _txtTitle = new TextBox { Location = new Point(14, 12), Width = 560, BackColor = SubDark, ForeColor = TextMain, Font = new Font("Segoe UI", 11F, FontStyle.Bold) };
        _cmbCat = new ComboBox { Location = new Point(14, 54), Width = 160, BackColor = SubDark, ForeColor = TextMain, DropDownStyle = ComboBoxStyle.DropDownList };
        _cmbCat.Items.AddRange(new object[] { "Ưu tiên", "Công việc", "Ý tưởng", "Cá nhân" });
        _cmbCat.SelectedIndex = 1;
        _chkDone = new CheckBox { Text = "Đã hoàn thành", ForeColor = AccentGreen, Location = new Point(190, 56), AutoSize = true };
        var bSave = MakeBtn("💾 Lưu thay đổi", AccentGreen, 130, 32); bSave.Location = new Point(330, 50); bSave.Click += (_, _) => SaveCurrentEditor();
        var bDel = MakeBtn("🗑 Xóa", AccentRed, 95, 32); bDel.Location = new Point(470, 50); bDel.Click += (_, _) => DeleteCurrent();
        editorTop.Controls.AddRange(new Control[] { _txtTitle, _cmbCat, _chkDone, bSave, bDel });

        _txtBody = new TextBox { Dock = DockStyle.Fill, Multiline = true, ScrollBars = ScrollBars.Vertical, BackColor = Color.FromArgb(14, 22, 40), ForeColor = TextMain, BorderStyle = BorderStyle.None, Font = new Font("Segoe UI", 10.5F), Padding = new Padding(12) };
        split.Panel2.Controls.AddRange(new Control[] { _txtBody, editorTop });

        Controls.AddRange(new Control[] { split, header });
        LoadNotes();
        RefreshList();
        if (_filtered.Count > 0) _listNotes.SelectedIndex = 0;

        var clockTimer = new System.Windows.Forms.Timer { Interval = 1000 };
        clockTimer.Tick += (_, _) => _clockLabel.Text = DateTime.Now.ToString("HH:mm:ss");
        clockTimer.Start();
    }

    private void LoadNotes()
    {
        var p = DataFile("notes.json");
        if (File.Exists(p))
        {
            try { _notes = JsonSerializer.Deserialize<List<NoteItem>>(File.ReadAllText(p)) ?? new(); } catch { }
        }
        if (_notes.Count == 0) _notes = new List<NoteItem> { ${e} };
    }

    private void Persist() => File.WriteAllText(DataFile("notes.json"), JsonSerializer.Serialize(_notes, new JsonSerializerOptions { WriteIndented = true }));

    private void RefreshList()
    {
        var q = _txtSearch.Text.Trim().ToLowerInvariant();
        _filtered = _notes.Where(n => string.IsNullOrEmpty(q) || n.Title.ToLowerInvariant().Contains(q) || n.Content.ToLowerInvariant().Contains(q)).ToList();
        _listNotes.Items.Clear();
        foreach (var n in _filtered) _listNotes.Items.Add((n.Done ? "[✓] " : "[ ] ") + n.Title);
    }

    private void LoadSelectedToEditor()
    {
        int i = _listNotes.SelectedIndex;
        if (i < 0 || i >= _filtered.Count) return;
        var n = _filtered[i];
        _txtTitle.Text = n.Title;
        _cmbCat.SelectedItem = _cmbCat.Items.Contains(n.Category) ? n.Category : "Công việc";
        _chkDone.Checked = n.Done;
        _txtBody.Text = n.Content;
    }

    private void CreateNewNote()
    {
        var n = new NoteItem { Id = Guid.NewGuid().ToString("N")[..6], Title = "Ghi chú mới " + (_notes.Count + 1), Category = "Công việc", Content = "", Done = false, UpdatedAt = DateTime.Now.ToString("dd/MM HH:mm") };
        _notes.Insert(0, n);
        Persist();
        RefreshList();
        _listNotes.SelectedIndex = 0;
    }

    private void SaveCurrentEditor()
    {
        int i = _listNotes.SelectedIndex;
        if (i < 0 || i >= _filtered.Count) { CreateNewNote(); return; }
        var n = _filtered[i];
        n.Title = string.IsNullOrWhiteSpace(_txtTitle.Text) ? "Không tiêu đề" : _txtTitle.Text.Trim();
        n.Category = Convert.ToString(_cmbCat.SelectedItem) ?? "Công việc";
        n.Done = _chkDone.Checked;
        n.Content = _txtBody.Text;
        n.UpdatedAt = DateTime.Now.ToString("dd/MM HH:mm");
        Persist();
        RefreshList();
        if (i < _listNotes.Items.Count) _listNotes.SelectedIndex = i;
    }

    private void DeleteCurrent()
    {
        int i = _listNotes.SelectedIndex;
        if (i < 0 || i >= _filtered.Count) return;
        _notes.Remove(_filtered[i]);
        Persist();
        RefreshList();
    }

    private void ExportMd()
    {
        var sb = new StringBuilder("# ${D(t.name)}\\n\\n");
        foreach (var n in _notes) sb.AppendLine($"## {(n.Done ? "[x]" : "[ ]")} {n.Title} ({n.Category})\\n{n.Content}\\n");
        var p = DataFile("${t.slug}-notes.md");
        File.WriteAllText(p, sb.ToString(), Encoding.UTF8);
        MessageBox.Show("Đã xuất Markdown tại:\\n" + p);
    }
}
`}function ge(t){const e=t.presetItems.slice(0,5).map((n,a)=>`new() { Code = "HS-${101+a}", Title = "${D(n)}", Group = "${a===0?"Trọng tâm":"Nghiệp vụ"}", Status = "${a===0?"Hoàn tất":"Đang xử lý"}", Notes = "Khởi tạo từ MRT SOFT HUB" }`).join(", ");return`${at(t)}
public class DataRowItem
{
    public string Code { get; set; } = "";
    public string Title { get; set; } = "";
    public string Group { get; set; } = "";
    public string Status { get; set; } = "Đang xử lý";
    public string Notes { get; set; } = "";
}

public class MainForm : Form
{
${it(t)}
    private readonly Label _clockLabel;
    private readonly Label _kpiLabel;
    private readonly TextBox _txtSearch;
    private readonly TextBox _txtTitle;
    private readonly TextBox _txtGroup;
    private readonly ComboBox _cmbStatus;
    private readonly TextBox _txtNotes;
    private readonly DataGridView _grid;
    private List<DataRowItem> _rows = new();

    public MainForm()
    {
        Text = "${D(t.name)} — ${D(t.domainLabel)}";
        Size = new Size(980, 640);
        StartPosition = FormStartPosition.CenterScreen;
        BackColor = BgDark;
        ForeColor = TextMain;
        Font = new Font("Segoe UI", 9.5F);

        var header = BuildHeaderBar("${D(t.tagline)} • Bảo hành ${t.warrantyMonths} tháng", out _clockLabel);
        var tabs = new TabControl { Dock = DockStyle.Fill };

        // Tab 1: CRUD Manager
        var tabData = new TabPage("📋 Quản lý dữ liệu") { BackColor = BgDark, Padding = new Padding(10) };
        var topForm = new Panel { Dock = DockStyle.Top, Height = 128, BackColor = CardDark, Padding = new Padding(12) };
        _kpiLabel = new Label { Text = "KPI: 0 hồ sơ", Font = new Font("Segoe UI", 10F, FontStyle.Bold), ForeColor = AccentGreen, Location = new Point(12, 10), AutoSize = true };
        _txtSearch = new TextBox { Location = new Point(540, 8), Width = 380, BackColor = SubDark, ForeColor = TextMain, PlaceholderText = "Tìm kiếm nhanh theo mã, tên, nhóm..." };
        _txtSearch.TextChanged += (_, _) => RefreshGrid();

        _txtTitle = new TextBox { Location = new Point(12, 42), Width = 280, BackColor = SubDark, ForeColor = TextMain, PlaceholderText = "Tên bản ghi / Tiêu đề..." };
        _txtGroup = new TextBox { Location = new Point(300, 42), Width = 170, BackColor = SubDark, ForeColor = TextMain, PlaceholderText = "Phân nhóm / Khu vực..." };
        _cmbStatus = new ComboBox { Location = new Point(478, 42), Width = 140, BackColor = SubDark, ForeColor = TextMain, DropDownStyle = ComboBoxStyle.DropDownList };
        _cmbStatus.Items.AddRange(new object[] { "Đang xử lý", "Hoàn tất", "Cần rà soát" });
        _cmbStatus.SelectedIndex = 0;
        _txtNotes = new TextBox { Location = new Point(626, 42), Width = 294, BackColor = SubDark, ForeColor = TextMain, PlaceholderText = "Ghi chú chi tiết..." };

        var bAdd = MakeBtn("+ Thêm mới", AccentCyan, 135, 34); bAdd.Location = new Point(12, 82); bAdd.Click += (_, _) => AddRecord();
        var bToggle = MakeBtn("✓ Đổi trạng thái", AccentGreen, 150, 34); bToggle.Location = new Point(155, 82); bToggle.Click += (_, _) => ToggleStatus();
        var bDel = MakeBtn("🗑 Xóa dòng", AccentRed, 120, 34); bDel.Location = new Point(313, 82); bDel.Click += (_, _) => DeleteRecord();
        var bCsv = MakeBtn("⬇ Xuất CSV", AccentAmber, 130, 34); bCsv.Location = new Point(441, 82); bCsv.Click += (_, _) => ExportCsv();
        topForm.Controls.AddRange(new Control[] { _kpiLabel, _txtSearch, _txtTitle, _txtGroup, _cmbStatus, _txtNotes, bAdd, bToggle, bDel, bCsv });

        _grid = new DataGridView { Dock = DockStyle.Fill };
        StyleGrid(_grid);
        tabData.Controls.AddRange(new Control[] { _grid, topForm });

        // Tab 2: Checklist & Settings
        var tabTools = new TabPage("⚙ Nghiệp vụ & Hệ thống") { BackColor = BgDark, Padding = new Padding(14) };
        var chkList = new CheckedListBox { Dock = DockStyle.Top, Height = 280, BackColor = CardDark, ForeColor = TextMain, BorderStyle = BorderStyle.None, Font = new Font("Segoe UI", 10.5F), CheckOnClick = true };
        foreach (var step in new[] { ${t.guideSteps.map(n=>`"${D(n)}"`).join(", ")} }) chkList.Items.Add(step, false);

        var toolsFlow = new FlowLayoutPanel { Dock = DockStyle.Top, Height = 64, Padding = new Padding(0, 12, 0, 0) };
        var bOpenDir = MakeBtn("📂 Mở thư mục dữ liệu", AccentCyan, 200, 38); bOpenDir.Click += (_, _) => OpenSystemUri(_dataDir);
        var bWinApps = MakeBtn("⚙ Cài đặt Hệ thống Win", SubDark, 200, 38); bWinApps.Click += (_, _) => OpenSystemUri("ms-settings:appsfeatures");
        toolsFlow.Controls.AddRange(new Control[] { bOpenDir, bWinApps });
        tabTools.Controls.AddRange(new Control[] { toolsFlow, chkList });

        tabs.TabPages.AddRange(new[] { tabData, tabTools });
        Controls.AddRange(new Control[] { tabs, header });

        LoadRows();
        RefreshGrid();

        var clockTimer = new System.Windows.Forms.Timer { Interval = 1000 };
        clockTimer.Tick += (_, _) => _clockLabel.Text = DateTime.Now.ToString("HH:mm:ss");
        clockTimer.Start();
    }

    private void LoadRows()
    {
        var p = DataFile("records.json");
        if (File.Exists(p))
        {
            try { _rows = JsonSerializer.Deserialize<List<DataRowItem>>(File.ReadAllText(p)) ?? new(); } catch { }
        }
        if (_rows.Count == 0) _rows = new List<DataRowItem> { ${e} };
    }

    private void Persist() => File.WriteAllText(DataFile("records.json"), JsonSerializer.Serialize(_rows, new JsonSerializerOptions { WriteIndented = true }));

    private void RefreshGrid()
    {
        var q = _txtSearch.Text.Trim().ToLowerInvariant();
        var view = _rows.Where(r => string.IsNullOrEmpty(q) || r.Title.ToLowerInvariant().Contains(q) || r.Code.ToLowerInvariant().Contains(q) || r.Group.ToLowerInvariant().Contains(q)).ToList();
        _grid.DataSource = view.Select(r => new { Ma = r.Code, TieuDe = r.Title, Nhom = r.Group, TrangThai = r.Status, GhiChu = r.Notes }).ToList();
        int done = _rows.Count(r => r.Status == "Hoàn tất");
        _kpiLabel.Text = $"Tổng: {_rows.Count} bản ghi  •  Hoàn tất: {done}  •  Đang xử lý: {_rows.Count - done}";
    }

    private void AddRecord()
    {
        if (string.IsNullOrWhiteSpace(_txtTitle.Text)) return;
        _rows.Insert(0, new DataRowItem
        {
            Code = "HS-" + (_rows.Count + 101),
            Title = _txtTitle.Text.Trim(),
            Group = string.IsNullOrWhiteSpace(_txtGroup.Text) ? "Chung" : _txtGroup.Text.Trim(),
            Status = Convert.ToString(_cmbStatus.SelectedItem) ?? "Đang xử lý",
            Notes = _txtNotes.Text.Trim()
        });
        _txtTitle.Clear(); _txtNotes.Clear();
        Persist(); RefreshGrid();
    }

    private void ToggleStatus()
    {
        if (_grid.SelectedRows.Count == 0) return;
        string code = Convert.ToString(_grid.SelectedRows[0].Cells[0].Value) ?? "";
        var row = _rows.FirstOrDefault(r => r.Code == code);
        if (row == null) return;
        row.Status = row.Status == "Hoàn tất" ? "Đang xử lý" : "Hoàn tất";
        Persist(); RefreshGrid();
    }

    private void DeleteRecord()
    {
        if (_grid.SelectedRows.Count == 0) return;
        string code = Convert.ToString(_grid.SelectedRows[0].Cells[0].Value) ?? "";
        _rows.RemoveAll(r => r.Code == code);
        Persist(); RefreshGrid();
    }

    private void ExportCsv()
    {
        var sb = new StringBuilder("Ma,TieuDe,Nhom,TrangThai,GhiChu\\n");
        foreach (var r in _rows) sb.AppendLine($"\\"{r.Code}\\",\\"{r.Title.Replace("\\"", "\\"\\"")}\\",\\"{r.Group}\\",\\"{r.Status}\\",\\"{r.Notes.Replace("\\"", "\\"\\"")}\\"");
        var p = DataFile("${t.slug}-records.csv");
        File.WriteAllText(p, sb.ToString(), new UTF8Encoding(true));
        MessageBox.Show("Đã xuất CSV tại:\\n" + p);
    }
}
`}function he(t){const e=t.requirementFlags||{},n=!!e.contacts,a=!!e.customizable,i=t.theme==="light",l=n?`
        var contactsPanel = new Panel { Dock = DockStyle.Top, Height = 78, Padding = new Padding(0, 4, 0, 4) };
        var lblContacts = new Label { Text = "Danh bạ (chọn để điền số):", Dock = DockStyle.Top, Height = 20, ForeColor = TextMuted };
        _cmbContacts = new ComboBox { Dock = DockStyle.Top, DropDownStyle = ComboBoxStyle.DropDownList, Font = new Font("Segoe UI", 10F) };
        _cmbContacts.SelectedIndexChanged += (_, _) =>
        {
            if (_cmbContacts.SelectedIndex >= 0 && _cmbContacts.SelectedIndex < _contacts.Count)
                _txtPhone.Text = _contacts[_cmbContacts.SelectedIndex].Number;
        };
        var saveRow = new FlowLayoutPanel { Dock = DockStyle.Top, Height = 32, WrapContents = false };
        _txtContactName = new TextBox { Width = 160, PlaceholderText = "Tên liên hệ mới" };
        var btnSaveContact = MakeBtn("+ Lưu số vào danh bạ", AccentCyan, 170, 26);
        btnSaveContact.Click += (_, _) => AddContactFromInputs();
        saveRow.Controls.AddRange(new Control[] { _txtContactName, btnSaveContact });
        contactsPanel.Controls.AddRange(new Control[] { saveRow, _cmbContacts, lblContacts });
`:"",c=n?"contactsPanel, ":"",r=a?`
        var btnTheme = MakeBtn("Đổi Sáng/Tối", Color.FromArgb(99, 102, 241), 120, 36);
        btnTheme.Click += (_, _) => { _light = !_light; ApplyTheme(_light); SaveSettings(); };
        quickFlow.Controls.Add(btnTheme);
`:"";return`${at(t)}
public class CallRecord
{
    public string Time { get; set; } = "";
    public string Number { get; set; } = "";
    public string Note { get; set; } = "";
}

public class ContactItem
{
    public string Name { get; set; } = "";
    public string Number { get; set; } = "";
}

public class AppSettings
{
    public bool Light { get; set; }
}

public class MainForm : Form
{
${it(t)}
    private readonly Label _clockLabel;
    private readonly TextBox _txtCalcDisplay;
    private readonly TextBox _txtPhone;
    private readonly ListBox _lstCalcHistory;
    private readonly ListBox _lstCallHistory;
    private readonly Label _lblCallStatus;
    private ComboBox? _cmbContacts;
    private TextBox? _txtContactName;
    private readonly List<ContactItem> _contacts = new();
    private bool _light = ${i?"true":"false"};
    private double _acc = 0;
    private string _op = "";
    private bool _freshEntry = true;
    private readonly List<CallRecord> _calls = new();

    public MainForm()
    {
        Text = "${D(t.name)} — Máy tính & Gọi điện";
        Size = new Size(1000, 680);
        MinimumSize = new Size(880, 600);
        StartPosition = FormStartPosition.CenterScreen;
        BackColor = BgDark;
        ForeColor = TextMain;

        var header = BuildHeaderBar("Máy tính cơ bản + Bàn phím quay số${n?" + Danh bạ":""}${a?" + Giao diện tùy chỉnh":""} (v${t.revisionNumber||1})", out _clockLabel);
        var mainSplit = new TableLayoutPanel
        {
            Dock = DockStyle.Fill,
            ColumnCount = 2,
            RowCount = 1,
            Padding = new Padding(14)
        };
        mainSplit.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 50));
        mainSplit.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 50));

        // Left: Calculator
        var calcPanel = new Panel { Dock = DockStyle.Fill, BackColor = CardDark, Padding = new Padding(14), Margin = new Padding(0, 0, 8, 0) };
        var lblCalcTitle = new Label { Text = "MÁY TÍNH CƠ BẢN", Dock = DockStyle.Top, Height = 26, Font = new Font("Segoe UI", 11F, FontStyle.Bold), ForeColor = AccentCyan };
        _txtCalcDisplay = new TextBox
        {
            Dock = DockStyle.Top,
            Height = 48,
            Text = "0",
            ReadOnly = true,
            TextAlign = HorizontalAlignment.Right,
            Font = new Font("Consolas", 22F, FontStyle.Bold),
            BackColor = SubDark,
            ForeColor = TextMain,
            BorderStyle = BorderStyle.FixedSingle
        };

        var padGrid = new TableLayoutPanel { Dock = DockStyle.Top, Height = 260, ColumnCount = 4, RowCount = 5, Padding = new Padding(0, 10, 0, 10) };
        for (int c = 0; c < 4; c++) padGrid.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 25));
        for (int r = 0; r < 5; r++) padGrid.RowStyles.Add(new RowStyle(SizeType.Percent, 20));
        string[,] keys = {
            { "C", "⌫", "%", "/" },
            { "7", "8", "9", "*" },
            { "4", "5", "6", "-" },
            { "1", "2", "3", "+" },
            { "0", ".", "CALL", "=" }
        };
        for (int r = 0; r < 5; r++)
        {
            for (int c = 0; c < 4; c++)
            {
                string k = keys[r, c];
                Color btnColor = k == "=" ? AccentGreen : k == "CALL" ? Color.FromArgb(14, 165, 233) : ("/*-+%".Contains(k) ? Color.FromArgb(51, 65, 85) : Color.FromArgb(30, 41, 59));
                var btn = MakeBtn(k == "CALL" ? "Gọi số" : k, btnColor, 60, 42);
                btn.Dock = DockStyle.Fill;
                btn.Margin = new Padding(4);
                btn.Click += (_, _) => OnCalcKey(k);
                padGrid.Controls.Add(btn, c, r);
            }
        }

        var lblHist = new Label { Text = "Lịch sử phép tính:", Dock = DockStyle.Top, Height = 22, ForeColor = TextMuted };
        _lstCalcHistory = new ListBox { Dock = DockStyle.Fill, BackColor = SubDark, ForeColor = TextMain, BorderStyle = BorderStyle.None, Font = new Font("Consolas", 10F) };
        calcPanel.Controls.AddRange(new Control[] { _lstCalcHistory, lblHist, padGrid, _txtCalcDisplay, lblCalcTitle });

        // Right: Phone Dialer, Contacts & Call Log
        var dialPanel = new Panel { Dock = DockStyle.Fill, BackColor = CardDark, Padding = new Padding(14), Margin = new Padding(8, 0, 0, 0) };
        var lblDialTitle = new Label { Text = "BÀN PHÍM QUAY SỐ & CUỘC GỌI", Dock = DockStyle.Top, Height = 26, Font = new Font("Segoe UI", 11F, FontStyle.Bold), ForeColor = AccentGreen };
        _txtPhone = new TextBox
        {
            Dock = DockStyle.Top,
            Height = 40,
            Text = "0901234567",
            Font = new Font("Consolas", 17F, FontStyle.Bold),
            BackColor = SubDark,
            ForeColor = TextMain,
            BorderStyle = BorderStyle.FixedSingle
        };

        var quickFlow = new FlowLayoutPanel { Dock = DockStyle.Top, Height = 88, Padding = new Padding(0, 8, 0, 8) };
        var btnCallNow = MakeBtn("Gọi ngay (tel:)", AccentGreen, 165, 36);
        btnCallNow.Click += (_, _) => StartPhoneCall(_txtPhone.Text);
        var btnClearPhone = MakeBtn("Xóa số", Color.FromArgb(71, 85, 105), 95, 36);
        btnClearPhone.Click += (_, _) => _txtPhone.Clear();
        var btnSos = MakeBtn("Khẩn cấp 115", AccentAmber, 130, 36);
        btnSos.Click += (_, _) => { _txtPhone.Text = "115"; StartPhoneCall("115"); };
        quickFlow.Controls.AddRange(new Control[] { btnCallNow, btnClearPhone, btnSos });
${r}${l}
        _lblCallStatus = new Label
        {
            Text = "Sẵn sàng quay số qua trình gọi mặc định Windows (tel:) hoặc kết nối điện thoại.",
            Dock = DockStyle.Top,
            Height = 36,
            ForeColor = AccentCyan,
            Font = new Font("Segoe UI", 9.5F, FontStyle.Bold)
        };
        var lblCallHist = new Label { Text = "Nhật ký cuộc gọi gần đây:", Dock = DockStyle.Top, Height = 22, ForeColor = TextMuted };
        _lstCallHistory = new ListBox { Dock = DockStyle.Fill, BackColor = SubDark, ForeColor = TextMain, BorderStyle = BorderStyle.None, Font = new Font("Segoe UI", 9.5F) };
        dialPanel.Controls.AddRange(new Control[] { _lstCallHistory, lblCallHist, _lblCallStatus, ${c}quickFlow, _txtPhone, lblDialTitle });

        mainSplit.Controls.Add(calcPanel, 0, 0);
        mainSplit.Controls.Add(dialPanel, 1, 0);
        Controls.AddRange(new Control[] { mainSplit, header });

        var t = new System.Windows.Forms.Timer { Interval = 1000 };
        t.Tick += (_, _) => _clockLabel.Text = DateTime.Now.ToString("HH:mm:ss");
        t.Start();
        LoadSettings();
        LoadContacts();
        LoadCallHistory();
        ApplyTheme(_light);
    }

    private void ApplyTheme(bool light)
    {
        Color bg = light ? Color.FromArgb(241, 245, 249) : BgDark;
        Color card = light ? Color.White : CardDark;
        Color sub = light ? Color.FromArgb(226, 232, 240) : SubDark;
        Color txt = light ? Color.FromArgb(15, 23, 42) : TextMain;
        BackColor = bg;
        ForeColor = txt;
        void Walk(Control.ControlCollection items)
        {
            foreach (Control c in items)
            {
                if (c is TextBox || c is ListBox || c is ComboBox)
                {
                    c.BackColor = sub;
                    c.ForeColor = txt;
                }
                else if (c is Panel || c is TableLayoutPanel || c is FlowLayoutPanel)
                {
                    c.BackColor = c.Parent == this ? bg : card;
                }
                if (c.HasChildren) Walk(c.Controls);
            }
        }
        Walk(Controls);
    }

    private string SettingsPath() => DataFile("${t.slug}-settings.json");
    private void LoadSettings()
    {
        try
        {
            if (File.Exists(SettingsPath()))
            {
                var s = JsonSerializer.Deserialize<AppSettings>(File.ReadAllText(SettingsPath()));
                if (s != null) _light = s.Light;
            }
        }
        catch { }
    }
    private void SaveSettings()
    {
        try { File.WriteAllText(SettingsPath(), JsonSerializer.Serialize(new AppSettings { Light = _light })); } catch { }
    }

    private void LoadContacts()
    {
        var p = DataFile("${t.slug}-contacts.json");
        if (File.Exists(p))
        {
            try
            {
                var list = JsonSerializer.Deserialize<List<ContactItem>>(File.ReadAllText(p));
                if (list != null) _contacts.AddRange(list);
            }
            catch { }
        }
        if (_contacts.Count == 0)
        {
            _contacts.Add(new ContactItem { Name = "Hỗ trợ Kỹ thuật", Number = "0901234567" });
            _contacts.Add(new ContactItem { Name = "Khách hàng VIP", Number = "0988777666" });
            _contacts.Add(new ContactItem { Name = "Cấp cứu", Number = "115" });
        }
        RefreshContacts();
    }

    private void SaveContacts()
    {
        File.WriteAllText(DataFile("${t.slug}-contacts.json"), JsonSerializer.Serialize(_contacts));
    }

    private void RefreshContacts()
    {
        if (_cmbContacts == null) return;
        _cmbContacts.Items.Clear();
        foreach (var c in _contacts) _cmbContacts.Items.Add(c.Name + "  —  " + c.Number);
    }

    private void AddContactFromInputs()
    {
        string name = (_txtContactName?.Text ?? "").Trim();
        string num = _txtPhone.Text.Trim();
        if (string.IsNullOrEmpty(name) || string.IsNullOrEmpty(num))
        {
            MessageBox.Show("Nhập tên liên hệ và số điện thoại trước khi lưu.", "${D(t.name)}");
            return;
        }
        _contacts.Insert(0, new ContactItem { Name = name, Number = num });
        SaveContacts();
        RefreshContacts();
        _txtContactName?.Clear();
    }

    private void OnCalcKey(string k)
    {
        if (k == "CALL")
        {
            _txtPhone.Text = _txtCalcDisplay.Text.Replace(".", "");
            StartPhoneCall(_txtPhone.Text);
            return;
        }
        if (k == "C") { _txtCalcDisplay.Text = "0"; _acc = 0; _op = ""; _freshEntry = true; return; }
        if (k == "⌫")
        {
            _txtCalcDisplay.Text = _txtCalcDisplay.Text.Length > 1 ? _txtCalcDisplay.Text[..^1] : "0";
            return;
        }
        if (k == "%")
        {
            if (double.TryParse(_txtCalcDisplay.Text, NumberStyles.Any, CultureInfo.InvariantCulture, out var v))
                _txtCalcDisplay.Text = (v / 100.0).ToString(CultureInfo.InvariantCulture);
            return;
        }
        if ("+-*/".Contains(k))
        {
            if (double.TryParse(_txtCalcDisplay.Text, NumberStyles.Any, CultureInfo.InvariantCulture, out var cur)) _acc = cur;
            _op = k;
            _freshEntry = true;
            return;
        }
        if (k == "=")
        {
            if (!double.TryParse(_txtCalcDisplay.Text, NumberStyles.Any, CultureInfo.InvariantCulture, out var rhs) || string.IsNullOrEmpty(_op)) return;
            double res = _op switch
            {
                "+" => _acc + rhs,
                "-" => _acc - rhs,
                "*" => _acc * rhs,
                "/" => Math.Abs(rhs) < 1e-12 ? 0 : _acc / rhs,
                _ => rhs
            };
            string expr = $"{_acc} {_op} {rhs} = {res}";
            _lstCalcHistory.Items.Insert(0, expr);
            _txtCalcDisplay.Text = res.ToString(CultureInfo.InvariantCulture);
            _op = "";
            _freshEntry = true;
            return;
        }
        if (_freshEntry) { _txtCalcDisplay.Text = k == "." ? "0." : k; _freshEntry = false; }
        else if (!(k == "." && _txtCalcDisplay.Text.Contains('.'))) _txtCalcDisplay.Text += k;
    }

    private void StartPhoneCall(string rawNumber)
    {
        string num = new string((rawNumber ?? "").Where(ch => char.IsDigit(ch) || ch == '+' || ch == '*' || ch == '#').ToArray());
        if (string.IsNullOrWhiteSpace(num))
        {
            MessageBox.Show("Vui lòng nhập số điện thoại hợp lệ.", "${D(t.name)}");
            return;
        }
        _lblCallStatus.Text = $"Đang gọi tới {num} lúc {DateTime.Now:HH:mm:ss}...";
        _calls.Insert(0, new CallRecord { Time = DateTime.Now.ToString("HH:mm:ss"), Number = num, Note = "Khởi tạo từ Windows Dialer" });
        SaveCallHistory();
        RefreshCallList();
        OpenSystemUri("tel:" + num);
    }

    private void LoadCallHistory()
    {
        var p = DataFile("${t.slug}-calls.json");
        if (File.Exists(p))
        {
            try
            {
                var list = JsonSerializer.Deserialize<List<CallRecord>>(File.ReadAllText(p));
                if (list != null) _calls.AddRange(list);
            }
            catch { }
        }
        RefreshCallList();
    }

    private void SaveCallHistory()
    {
        File.WriteAllText(DataFile("${t.slug}-calls.json"), JsonSerializer.Serialize(_calls));
    }

    private void RefreshCallList()
    {
        _lstCallHistory.Items.Clear();
        foreach (var c in _calls) _lstCallHistory.Items.Add($"[{c.Time}]  {c.Number}  —  {c.Note}");
    }
}
`}function me(t){return t.domain==="gps_mock"?de(t):t.domain==="pos_sales"?ue(t):t.domain==="notes_tasks"?pe(t):t.domain==="calculator_dialer"?he(t):ge(t)}function be(t){const e=`com.mrtsofthub.${t.pkgSlug}`,n=`<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:tools="http://schemas.android.com/tools">
  <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
  <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
  <uses-permission android:name="android.permission.ACCESS_MOCK_LOCATION" tools:ignore="MockLocation" />
  <application android:label="@string/app_name">
    <activity android:name=".MainActivity" android:exported="true" android:windowSoftInputMode="adjustResize">
      <intent-filter>
        <action android:name="android.intent.action.MAIN" />
        <category android:name="android.intent.category.LAUNCHER" />
      </intent-filter>
    </activity>
  </application>
</manifest>
`,a=`<resources>
  <string name="app_name">${q(t.name)}</string>
</resources>
`,i=t.guideSteps.map(c=>`"${U(c)}"`).join(`,
      `),l=`package ${e}

import android.Manifest
import android.app.Activity
import android.app.AlertDialog
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.location.Location
import android.location.LocationManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.provider.Settings
import android.text.InputType
import android.view.Gravity
import android.view.View
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import android.widget.Toast
import org.json.JSONArray
import org.json.JSONObject
import java.util.Locale

class MainActivity : Activity() {
  private lateinit var statusTv: TextView
  private lateinit var permBadgeTv: TextView
  private lateinit var mockToggleBtn: Button
  private lateinit var etLabel: EditText
  private lateinit var etLat: EditText
  private lateinit var etLng: EditText
  private lateinit var etAlt: EditText
  private lateinit var savedContainer: LinearLayout
  private lateinit var tabMockPane: LinearLayout
  private lateinit var tabGuidePane: LinearLayout
  private lateinit var tabSavedPane: LinearLayout

  private val handler = Handler(Looper.getMainLooper())
  private var isMocking = false
  private var mockLat = 21.028511
  private var mockLng = 105.804817
  private var mockAlt = 12.0

  private val mockTicker = object : Runnable {
    override fun run() {
      if (!isMocking) return
      val ok = pushSingleMockLocation(mockLat, mockLng, mockAlt)
      if (ok) {
        statusTv.text = String.format(Locale.US, "ĐANG GIẢ LẬP LIVE\\nLat: %.6f  |  Lng: %.6f  |  Alt: %.1fm", mockLat, mockLng, mockAlt)
        handler.postDelayed(this, 1500)
      }
    }
  }

  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)

    val root = LinearLayout(this).apply {
      orientation = LinearLayout.VERTICAL
      setBackgroundColor(Color.parseColor("#0B1120"))
      setPadding(dp(14), dp(36), dp(14), dp(14))
    }

    val titleTv = TextView(this).apply {
      text = "${U(t.name)}"
      textSize = 20f
      setTypeface(null, Typeface.BOLD)
      setTextColor(Color.parseColor("#38BDF8"))
    }
    val subTv = TextView(this).apply {
      text = "GPS Mock Engine • Cài đặt nhanh & Hướng dẫn chi tiết"
      textSize = 12.5f
      setTextColor(Color.parseColor("#94A3B8"))
      setPadding(0, dp(2), 0, dp(10))
    }
    root.addView(titleTv)
    root.addView(subTv)

    val tabBar = LinearLayout(this).apply {
      orientation = LinearLayout.HORIZONTAL
      setPadding(0, 0, 0, dp(10))
    }
    val btnT1 = makeTabBtn("📍 Giả lập")
    val btnT2 = makeTabBtn("⚙ Cài đặt & HD")
    val btnT3 = makeTabBtn("💾 Đã lưu")
    tabBar.addView(btnT1, weightParams())
    tabBar.addView(btnT2, weightParams())
    tabBar.addView(btnT3, weightParams())
    root.addView(tabBar)

    val scroll = ScrollView(this)
    val content = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
    scroll.addView(content)
    root.addView(scroll, LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, 0, 1f))

    // --- Tab 1: Mock Control ---
    tabMockPane = makeCard()
    statusTv = TextView(this).apply {
      text = "Trạng thái: Đang chờ — chọn vị trí mẫu hoặc nhập Lat/Lng"
      textSize = 13.5f
      setTypeface(null, Typeface.BOLD)
      setTextColor(Color.parseColor("#6EE7B7"))
      setPadding(0, 0, 0, dp(8))
    }
    permBadgeTv = TextView(this).apply {
      text = ""
      textSize = 12f
      setTextColor(Color.parseColor("#FCD34D"))
      setPadding(0, 0, 0, dp(10))
    }
    tabMockPane.addView(statusTv)
    tabMockPane.addView(permBadgeTv)

    val presetLbl = makeMutedLabel("Chọn nhanh thành phố mẫu:")
    tabMockPane.addView(presetLbl)
    val presetGrid = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
    val rowA = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
    val rowB = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
    rowA.addView(makePresetBtn("Hà Nội", 21.028511, 105.804817), weightParams())
    rowA.addView(makePresetBtn("TP.HCM", 10.776889, 106.700806), weightParams())
    rowA.addView(makePresetBtn("Đà Nẵng", 16.054407, 108.202167), weightParams())
    rowB.addView(makePresetBtn("Singapore", 1.352083, 103.819836), weightParams())
    rowB.addView(makePresetBtn("Tokyo", 35.676192, 139.650311), weightParams())
    rowB.addView(makePresetBtn("New York", 40.712776, -74.005974), weightParams())
    presetGrid.addView(rowA)
    presetGrid.addView(rowB)
    tabMockPane.addView(presetGrid)

    etLabel = makeInput("Tên vị trí (VD: Văn phòng)", "Hà Nội — Trung tâm", false)
    etLat = makeInput("Latitude (-90..90)", "21.028511", true)
    etLng = makeInput("Longitude (-180..180)", "105.804817", true)
    etAlt = makeInput("Altitude (m)", "12.0", true)
    tabMockPane.addView(makeMutedLabel("Tên địa điểm:"))
    tabMockPane.addView(etLabel)
    tabMockPane.addView(makeMutedLabel("Vĩ độ (Latitude):"))
    tabMockPane.addView(etLat)
    tabMockPane.addView(makeMutedLabel("Kinh độ (Longitude):"))
    tabMockPane.addView(etLng)
    tabMockPane.addView(makeMutedLabel("Độ cao (Altitude):"))
    tabMockPane.addView(etAlt)

    mockToggleBtn = makeActionBtn("▶ Bắt đầu Giả lập GPS", "#10B981") { toggleMockEngine() }
    val openMapsBtn = makeActionBtn("🗺 Xem trên Bản đồ", "#0284C7") {
      if (readCoordInputs()) {
        val uri = Uri.parse(String.format(Locale.US, "geo:%.6f,%.6f?q=%.6f,%.6f", mockLat, mockLng, mockLat, mockLng))
        safeStartActivity(Intent(Intent.ACTION_VIEW, uri), "Không tìm thấy ứng dụng bản đồ trên thiết bị.")
      }
    }
    val saveLocBtn = makeActionBtn("💾 Lưu tọa độ này", "#D97706") { saveCurrentBookmark() }
    tabMockPane.addView(mockToggleBtn)
    tabMockPane.addView(openMapsBtn)
    tabMockPane.addView(saveLocBtn)

    // --- Tab 2: Guide & Direct Android Settings Links ---
    tabGuidePane = makeCard()
    tabGuidePane.addView(TextView(this).apply {
      text = "HƯỚNG DẪN CÀI ĐẶT MOCK LOCATION"
      textSize = 14f
      setTypeface(null, Typeface.BOLD)
      setTextColor(Color.parseColor("#38BDF8"))
      setPadding(0, 0, 0, dp(8))
    })
    val steps = listOf(
      ${i}
    )
    steps.forEach { s ->
      tabGuidePane.addView(TextView(this).apply {
        text = "• " + s
        textSize = 13f
        setTextColor(Color.parseColor("#E2E8F0"))
        setPadding(0, dp(4), 0, dp(6))
      })
    }
    tabGuidePane.addView(TextView(this).apply {
      text = "LIÊN KẾT NHANH TỚI CÀI ĐẶT HỆ THỐNG:"
      textSize = 13f
      setTypeface(null, Typeface.BOLD)
      setTextColor(Color.parseColor("#38BDF8"))
      setPadding(0, dp(12), 0, dp(6))
    })
    tabGuidePane.addView(makeActionBtn("⚙ Mở Tùy chọn Nhà phát triển", "#6366F1") { openDeveloperSettings() })
    tabGuidePane.addView(makeActionBtn("📍 Mở Cài đặt Vị trí (GPS)", "#0EA5E9") {
      safeStartActivity(Intent(Settings.ACTION_LOCATION_SOURCE_SETTINGS), "Không mở được Cài đặt vị trí.")
    })
    tabGuidePane.addView(makeActionBtn("🔐 Cấp quyền Vị trí Chính xác", "#10B981") {
      requestPermissions(arrayOf(Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION), 1001)
    })
    tabGuidePane.addView(makeActionBtn("🔧 Mở Cài đặt Chi tiết Ứng dụng", "#475569") {
      safeStartActivity(Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + packageName)), "Không mở được chi tiết ứng dụng.")
    })

    // --- Tab 3: Saved Bookmarks ---
    tabSavedPane = makeCard()
    tabSavedPane.addView(TextView(this).apply {
      text = "TỌA ĐỘ ĐÃ LƯU (CHẠM ĐỂ ÁP DỤNG)"
      textSize = 14f
      setTypeface(null, Typeface.BOLD)
      setTextColor(Color.parseColor("#38BDF8"))
      setPadding(0, 0, 0, dp(8))
    })
    savedContainer = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
    tabSavedPane.addView(savedContainer)

    content.addView(tabMockPane)
    content.addView(tabGuidePane)
    content.addView(tabSavedPane)
    setContentView(root)

    fun switchTab(idx: Int) {
      tabMockPane.visibility = if (idx == 0) View.VISIBLE else View.GONE
      tabGuidePane.visibility = if (idx == 1) View.VISIBLE else View.GONE
      tabSavedPane.visibility = if (idx == 2) View.VISIBLE else View.GONE
      listOf(btnT1, btnT2, btnT3).forEachIndexed { i, b ->
        b.setBackgroundDrawable(roundBg(if (i == idx) "#0EA5E9" else "#1E293B", 8))
      }
      if (idx == 2) renderSavedList()
    }
    btnT1.setOnClickListener { switchTab(0) }
    btnT2.setOnClickListener { switchTab(1) }
    btnT3.setOnClickListener { switchTab(2) }
    switchTab(0)
    refreshPermissionBanner()
    ensureDefaultBookmarks()
  }

  override fun onRequestPermissionsResult(requestCode: Int, permissions: Array<out String>, grantResults: IntArray) {
    super.onRequestPermissionsResult(requestCode, permissions, grantResults)
    refreshPermissionBanner()
  }

  override fun onDestroy() {
    super.onDestroy()
    stopMockEngine()
  }

  private fun refreshPermissionBanner() {
    val fineGranted = checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
    permBadgeTv.text = if (fineGranted) "✓ Quyền vị trí: ĐÃ CẤP (Nhớ chọn app này trong Mock Location App)"
    else "⚠ Chưa cấp quyền GPS — chạm tab '⚙ Cài đặt & HD' để cấp quyền & bật Mock App"
  }

  private fun readCoordInputs(): Boolean {
    val la = etLat.text.toString().trim().replace(',', '.').toDoubleOrNull()
    val ln = etLng.text.toString().trim().replace(',', '.').toDoubleOrNull()
    val al = etAlt.text.toString().trim().replace(',', '.').toDoubleOrNull() ?: 12.0
    if (la == null || ln == null || la < -90 || la > 90 || ln < -180 || ln > 180) {
      Toast.makeText(this, "Tọa độ Lat [-90..90] hoặc Lng [-180..180] không hợp lệ", Toast.LENGTH_SHORT).show()
      return false
    }
    mockLat = la
    mockLng = ln
    mockAlt = al
    return true
  }

  private fun toggleMockEngine() {
    if (isMocking) {
      stopMockEngine()
    } else {
      if (!readCoordInputs()) return
      isMocking = true
      if (!pushSingleMockLocation(mockLat, mockLng, mockAlt)) {
        isMocking = false
        return
      }
      mockToggleBtn.text = "■ Dừng Giả lập GPS"
      mockToggleBtn.setBackgroundDrawable(roundBg("#EF4444", 10))
      handler.postDelayed(mockTicker, 1500)
    }
  }

  private fun stopMockEngine() {
    isMocking = false
    handler.removeCallbacks(mockTicker)
    try {
      val lm = getSystemService(Context.LOCATION_SERVICE) as LocationManager
      lm.removeTestProvider(LocationManager.GPS_PROVIDER)
    } catch (_: Exception) {}
    mockToggleBtn.text = "▶ Bắt đầu Giả lập GPS"
    mockToggleBtn.setBackgroundDrawable(roundBg("#10B981", 10))
    statusTv.text = "Đã dừng giả lập GPS."
  }

  private fun pushSingleMockLocation(lat: Double, lng: Double, alt: Double): Boolean {
    val lm = getSystemService(Context.LOCATION_SERVICE) as LocationManager
    try {
      try { lm.removeTestProvider(LocationManager.GPS_PROVIDER) } catch (_: Exception) {}
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
        val props = android.location.provider.ProviderProperties.Builder()
          .setHasAltitudeSupport(true)
          .setPowerUsage(android.location.provider.ProviderProperties.POWER_USAGE_LOW)
          .setAccuracy(android.location.provider.ProviderProperties.ACCURACY_FINE)
          .build()
        lm.addTestProvider(LocationManager.GPS_PROVIDER, props)
      } else {
        @Suppress("DEPRECATION")
        lm.addTestProvider(LocationManager.GPS_PROVIDER, false, false, false, false, true, true, true, 1, 1)
      }
      lm.setTestProviderEnabled(LocationManager.GPS_PROVIDER, true)
      val loc = Location(LocationManager.GPS_PROVIDER).apply {
        latitude = lat
        longitude = lng
        altitude = alt
        accuracy = 3.0f
        time = System.currentTimeMillis()
        elapsedRealtimeNanos = SystemClock.elapsedRealtimeNanos()
      }
      lm.setTestProviderLocation(LocationManager.GPS_PROVIDER, loc)
      statusTv.text = String.format(Locale.US, "ĐANG GIẢ LẬP LIVE\\nLat: %.6f  |  Lng: %.6f", lat, lng)
      return true
    } catch (se: SecurityException) {
      statusTv.text = "⚠ Thiết bị chưa cho phép Mock Location từ ứng dụng này!"
      AlertDialog.Builder(this)
        .setTitle("Cần chọn Ứng dụng vị trí mô phỏng")
        .setMessage("Vào Tùy chọn nhà phát triển -> 'Chọn ứng dụng vị trí mô phỏng' -> Chọn '${U(t.name)}'.")
        .setPositiveButton("Mở Cài đặt Ngay") { _, _ -> openDeveloperSettings() }
        .setNegativeButton("Đóng", null)
        .show()
      return false
    } catch (e: Exception) {
      statusTv.text = "Lỗi Mock GPS: " + (e.message ?: "unknown")
      return false
    }
  }

  private fun openDeveloperSettings() {
    try {
      startActivity(Intent(Settings.ACTION_APPLICATION_DEVELOPMENT_SETTINGS))
    } catch (_: Exception) {
      Toast.makeText(this, "Hãy bật Chế độ Nhà phát triển trong Giới thiệu điện thoại -> chạm Số bản dựng 7 lần.", Toast.LENGTH_LONG).show()
      safeStartActivity(Intent(Settings.ACTION_DEVICE_INFO_SETTINGS), "Hãy mở Cài đặt -> Giới thiệu điện thoại.")
    }
  }

  private fun safeStartActivity(intent: Intent, fallbackMsg: String) {
    try { startActivity(intent) } catch (_: Exception) {
      Toast.makeText(this, fallbackMsg, Toast.LENGTH_LONG).show()
    }
  }

  private fun prefs() = getSharedPreferences("mrt_gps_bookmarks", Context.MODE_PRIVATE)

  private fun ensureDefaultBookmarks() {
    val p = prefs()
    if (p.contains("list")) return
    val arr = JSONArray().apply {
      put(JSONObject().put("name", "Hồ Hoàn Kiếm — Hà Nội").put("lat", 21.028511).put("lng", 105.852020).put("alt", 12.0))
      put(JSONObject().put("name", "Bến Thành — TP.HCM").put("lat", 10.772110).put("lng", 106.698278).put("alt", 8.0))
      put(JSONObject().put("name", "Cầu Rồng — Đà Nẵng").put("lat", 16.061044).put("lng", 108.227319).put("alt", 6.0))
    }
    p.edit().putString("list", arr.toString()).apply()
  }

  private fun saveCurrentBookmark() {
    if (!readCoordInputs()) return
    val p = prefs()
    val arr = try { JSONArray(p.getString("list", "[]")) } catch (_: Exception) { JSONArray() }
    val name = etLabel.text.toString().trim().ifEmpty { "Điểm #" + (arr.length() + 1) }
    val next = JSONArray()
    next.put(JSONObject().put("name", name).put("lat", mockLat).put("lng", mockLng).put("alt", mockAlt))
    for (i in 0 until arr.length()) next.put(arr.getJSONObject(i))
    p.edit().putString("list", next.toString()).apply()
    Toast.makeText(this, "Đã lưu: " + name, Toast.LENGTH_SHORT).show()
  }

  private fun renderSavedList() {
    savedContainer.removeAllViews()
    val arr = try { JSONArray(prefs().getString("list", "[]")) } catch (_: Exception) { JSONArray() }
    for (i in 0 until arr.length()) {
      val obj = arr.getJSONObject(i)
      val name = obj.optString("name", "Location")
      val lat = obj.optDouble("lat", 0.0)
      val lng = obj.optDouble("lng", 0.0)
      val alt = obj.optDouble("alt", 12.0)
      val row = LinearLayout(this).apply {
        orientation = LinearLayout.HORIZONTAL
        setBackgroundDrawable(roundBg("#172542", 10))
        setPadding(dp(10), dp(10), dp(10), dp(10))
      }
      val info = TextView(this).apply {
        text = String.format(Locale.US, "%s\\n%.6f, %.6f", name, lat, lng)
        setTextColor(Color.WHITE)
        textSize = 13f
      }
      val btnUse = Button(this).apply {
        text = "Chọn"
        setTextColor(Color.WHITE)
        setBackgroundDrawable(roundBg("#10B981", 8))
        setOnClickListener {
          etLabel.setText(name)
          etLat.setText(String.format(Locale.US, "%.6f", lat))
          etLng.setText(String.format(Locale.US, "%.6f", lng))
          etAlt.setText(String.format(Locale.US, "%.1f", alt))
          Toast.makeText(this@MainActivity, "Đã nạp tọa độ: " + name, Toast.LENGTH_SHORT).show()
        }
      }
      val btnDel = Button(this).apply {
        text = "✕"
        setTextColor(Color.WHITE)
        setBackgroundDrawable(roundBg("#EF4444", 8))
        setOnClickListener {
          val filtered = JSONArray()
          for (j in 0 until arr.length()) if (j != i) filtered.put(arr.getJSONObject(j))
          prefs().edit().putString("list", filtered.toString()).apply()
          renderSavedList()
        }
      }
      row.addView(info, LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f))
      row.addView(btnUse, LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, dp(36)).apply { leftMargin = dp(6) })
      row.addView(btnDel, LinearLayout.LayoutParams(dp(40), dp(36)).apply { leftMargin = dp(6) })
      savedContainer.addView(row, LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply { bottomMargin = dp(8) })
    }
  }

  private fun makePresetBtn(label: String, lat: Double, lng: Double) = Button(this).apply {
    text = label
    textSize = 12f
    setTextColor(Color.WHITE)
    setBackgroundDrawable(roundBg("#1E293B", 8))
    setOnClickListener {
      etLabel.setText(label)
      etLat.setText(String.format(Locale.US, "%.6f", lat))
      etLng.setText(String.format(Locale.US, "%.6f", lng))
      mockLat = lat
      mockLng = lng
    }
  }

  private fun dp(v: Int) = (v * resources.displayMetrics.density).toInt()
  private fun roundBg(hex: String, radiusDp: Int) = GradientDrawable().apply {
    setColor(Color.parseColor(hex))
    cornerRadius = dp(radiusDp).toFloat()
  }
  private fun makeCard() = LinearLayout(this).apply {
    orientation = LinearLayout.VERTICAL
    setBackgroundDrawable(roundBg("#111C33", 12))
    setPadding(dp(14), dp(14), dp(14), dp(14))
  }
  private fun weightParams() = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f).apply {
    setMargins(dp(3), dp(3), dp(3), dp(3))
  }
  private fun makeTabBtn(title: String) = Button(this).apply {
    text = title
    textSize = 12.5f
    setTypeface(null, Typeface.BOLD)
    setTextColor(Color.WHITE)
    setBackgroundDrawable(roundBg("#1E293B", 8))
  }
  private fun makeMutedLabel(t: String) = TextView(this).apply {
    text = t
    textSize = 12f
    setTextColor(Color.parseColor("#94A3B8"))
    setPadding(0, dp(8), 0, dp(2))
  }
  private fun makeInput(hintTxt: String, initVal: String, isNum: Boolean) = EditText(this).apply {
    hint = hintTxt
    setText(initVal)
    setTextColor(Color.WHITE)
    setHintTextColor(Color.parseColor("#64748B"))
    setBackgroundDrawable(roundBg("#172542", 8))
    setPadding(dp(10), dp(8), dp(10), dp(8))
    if (isNum) inputType = InputType.TYPE_CLASS_NUMBER or InputType.TYPE_NUMBER_FLAG_DECIMAL or InputType.TYPE_NUMBER_FLAG_SIGNED
  }
  private fun makeActionBtn(label: String, hex: String, onClick: () -> Unit) = Button(this).apply {
    text = label
    textSize = 13.5f
    setTypeface(null, Typeface.BOLD)
    setTextColor(Color.WHITE)
    gravity = Gravity.CENTER
    setBackgroundDrawable(roundBg(hex, 10))
    layoutParams = LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(44)).apply { topMargin = dp(8) }
    setOnClickListener { onClick() }
  }
}
`;return{manifestXml:n,stringsXml:a,mainActivityKt:l}}function ve(t){const e=`com.mrtsofthub.${t.pkgSlug}`,n=`<manifest xmlns:android="http://schemas.android.com/apk/res/android">
  <application android:label="@string/app_name">
    <activity android:name=".MainActivity" android:exported="true" android:windowSoftInputMode="adjustResize">
      <intent-filter>
        <action android:name="android.intent.action.MAIN" />
        <category android:name="android.intent.category.LAUNCHER" />
      </intent-filter>
    </activity>
  </application>
</manifest>
`,a=`<resources>
  <string name="app_name">${q(t.name)}</string>
</resources>
`,i=U(JSON.stringify(t.presetItems.slice(0,5).map((r,s)=>({id:s+1,title:r,note:t.domain==="pos_sales"?`${(s+1)*12e4} đ`:t.tagline,done:s===0})))),l=t.guideSteps.map(r=>`"${U(r)}"`).join(`,
      `),c=`package ${e}

import android.app.Activity
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Bundle
import android.provider.Settings
import android.view.View
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import android.widget.Toast
import org.json.JSONArray
import org.json.JSONObject

class MainActivity : Activity() {
  private lateinit var kpiTv: TextView
  private lateinit var etTitle: EditText
  private lateinit var etNote: EditText
  private lateinit var rowsContainer: LinearLayout
  private lateinit var tabMain: LinearLayout
  private lateinit var tabGuide: LinearLayout

  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)

    val root = LinearLayout(this).apply {
      orientation = LinearLayout.VERTICAL
      setBackgroundColor(Color.parseColor("#0B1120"))
      setPadding(dp(14), dp(36), dp(14), dp(14))
    }

    root.addView(TextView(this).apply {
      text = "${U(t.name)}"
      textSize = 20f
      setTypeface(null, Typeface.BOLD)
      setTextColor(Color.parseColor("#38BDF8"))
    })
    root.addView(TextView(this).apply {
      text = "${U(t.domainLabel)} • SLA ${t.warrantyMonths} tháng"
      textSize = 12.5f
      setTextColor(Color.parseColor("#94A3B8"))
      setPadding(0, dp(2), 0, dp(10))
    })

    val tabs = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; setPadding(0, 0, 0, dp(10)) }
    val bT1 = makeTabBtn("📋 Dữ liệu & Tác vụ")
    val bT2 = makeTabBtn("⚙ Hướng dẫn & Cài đặt")
    tabs.addView(bT1, LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f).apply { rightMargin = dp(4) })
    tabs.addView(bT2, LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f).apply { leftMargin = dp(4) })
    root.addView(tabs)

    val scroll = ScrollView(this)
    val content = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
    scroll.addView(content)
    root.addView(scroll, LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, 0, 1f))

    tabMain = makeCard()
    kpiTv = TextView(this).apply {
      textSize = 13.5f
      setTypeface(null, Typeface.BOLD)
      setTextColor(Color.parseColor("#6EE7B7"))
      setPadding(0, 0, 0, dp(10))
    }
    etTitle = makeInput("${t.domain==="pos_sales"?"Tên sản phẩm / Đơn hàng...":"Tên mục / Công việc..."}")
    etNote = makeInput("${t.domain==="pos_sales"?"Giá / Số lượng / Ghi chú...":"Mô tả chi tiết..."}")
    val addBtn = makeActionBtn("+ Thêm & Lưu dữ liệu", "#0EA5E9") { addRow() }
    val shareBtn = makeActionBtn("📤 Chia sẻ / Xuất báo cáo", "#10B981") { shareSummary() }
    rowsContainer = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(0, dp(10), 0, 0) }
    tabMain.addView(kpiTv)
    tabMain.addView(etTitle)
    tabMain.addView(etNote, LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply { topMargin = dp(8) })
    tabMain.addView(addBtn)
    tabMain.addView(shareBtn)
    tabMain.addView(rowsContainer)

    tabGuide = makeCard()
    tabGuide.addView(TextView(this).apply {
      text = "QUY TRÌNH & TÍNH NĂNG CỐT LÕI"
      textSize = 14f
      setTypeface(null, Typeface.BOLD)
      setTextColor(Color.parseColor("#38BDF8"))
      setPadding(0, 0, 0, dp(8))
    })
    listOf(
      ${l}
    ).forEach { s ->
      tabGuide.addView(TextView(this).apply {
        text = "• " + s
        textSize = 13f
        setTextColor(Color.WHITE)
        setPadding(0, dp(4), 0, dp(6))
      })
    }
    tabGuide.addView(makeActionBtn("⚙ Mở Cài đặt Ứng dụng Android", "#6366F1") {
      try { startActivity(Intent(Settings.ACTION_SETTINGS)) } catch (_: Exception) {}
    })

    content.addView(tabMain)
    content.addView(tabGuide)
    setContentView(root)

    fun switchTab(idx: Int) {
      tabMain.visibility = if (idx == 0) View.VISIBLE else View.GONE
      tabGuide.visibility = if (idx == 1) View.VISIBLE else View.GONE
      bT1.setBackgroundDrawable(roundBg(if (idx == 0) "#0EA5E9" else "#1E293B", 8))
      bT2.setBackgroundDrawable(roundBg(if (idx == 1) "#0EA5E9" else "#1E293B", 8))
    }
    bT1.setOnClickListener { switchTab(0) }
    bT2.setOnClickListener { switchTab(1) }
    switchTab(0)
    ensureSeed()
    renderRows()
  }

  private fun prefs() = getSharedPreferences("mrt_ws_${t.pkgSlug}", Context.MODE_PRIVATE)
  private fun loadArr(): JSONArray = try { JSONArray(prefs().getString("rows", "[]")) } catch (_: Exception) { JSONArray() }
  private fun saveArr(arr: JSONArray) = prefs().edit().putString("rows", arr.toString()).apply()

  private fun ensureSeed() {
    if (prefs().contains("rows")) return
    prefs().edit().putString("rows", "${i}").apply()
  }

  private fun addRow() {
    val t = etTitle.text.toString().trim()
    if (t.isEmpty()) { Toast.makeText(this, "Vui lòng nhập tiêu đề", Toast.LENGTH_SHORT).show(); return }
    val arr = loadArr()
    val next = JSONArray()
    next.put(JSONObject().put("id", System.currentTimeMillis()).put("title", t).put("note", etNote.text.toString().trim()).put("done", false))
    for (i in 0 until arr.length()) next.put(arr.getJSONObject(i))
    saveArr(next)
    etTitle.setText("")
    etNote.setText("")
    renderRows()
  }

  private fun renderRows() {
    rowsContainer.removeAllViews()
    val arr = loadArr()
    var doneCount = 0
    for (i in 0 until arr.length()) if (arr.getJSONObject(i).optBoolean("done")) doneCount++
    kpiTv.text = "Tổng: " + arr.length() + " mục  •  Hoàn tất: " + doneCount + "  •  Đang xử lý: " + (arr.length() - doneCount)

    for (i in 0 until arr.length()) {
      val o = arr.getJSONObject(i)
      val done = o.optBoolean("done")
      val row = LinearLayout(this).apply {
        orientation = LinearLayout.HORIZONTAL
        setBackgroundDrawable(roundBg("#172542", 10))
        setPadding(dp(10), dp(10), dp(10), dp(10))
      }
      val info = TextView(this).apply {
        text = (if (done) "✓ " else "• ") + o.optString("title") + "\\n" + o.optString("note")
        setTextColor(if (done) Color.parseColor("#6EE7B7") else Color.WHITE)
        textSize = 13f
      }
      val bDone = Button(this).apply {
        text = "✓"
        setTextColor(Color.WHITE)
        setBackgroundDrawable(roundBg(if (done) "#475569" else "#10B981", 8))
        setOnClickListener {
          o.put("done", !done)
          saveArr(arr)
          renderRows()
        }
      }
      val bDel = Button(this).apply {
        text = "✕"
        setTextColor(Color.WHITE)
        setBackgroundDrawable(roundBg("#EF4444", 8))
        setOnClickListener {
          val nArr = JSONArray()
          for (j in 0 until arr.length()) if (j != i) nArr.put(arr.getJSONObject(j))
          saveArr(nArr)
          renderRows()
        }
      }
      row.addView(info, LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f))
      row.addView(bDone, LinearLayout.LayoutParams(dp(42), dp(38)).apply { leftMargin = dp(6) })
      row.addView(bDel, LinearLayout.LayoutParams(dp(42), dp(38)).apply { leftMargin = dp(6) })
      rowsContainer.addView(row, LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply { bottomMargin = dp(8) })
    }
  }

  private fun shareSummary() {
    val arr = loadArr()
    val sb = StringBuilder("${U(t.name)}\\n")
    for (i in 0 until arr.length()) {
      val o = arr.getJSONObject(i)
      sb.append("- ").append(if (o.optBoolean("done")) "[x] " else "[ ] ").append(o.optString("title")).append("\\n")
    }
    val intent = Intent(Intent.ACTION_SEND).apply {
      type = "text/plain"
      putExtra(Intent.EXTRA_TEXT, sb.toString())
    }
    startActivity(Intent.createChooser(intent, "Chia sẻ dữ liệu"))
  }

  private fun dp(v: Int) = (v * resources.displayMetrics.density).toInt()
  private fun roundBg(hex: String, r: Int) = GradientDrawable().apply { setColor(Color.parseColor(hex)); cornerRadius = dp(r).toFloat() }
  private fun makeCard() = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setBackgroundDrawable(roundBg("#111C33", 12)); setPadding(dp(14), dp(14), dp(14), dp(14)) }
  private fun makeTabBtn(t: String) = Button(this).apply { text = t; setTextColor(Color.WHITE); textSize = 12.5f; setBackgroundDrawable(roundBg("#1E293B", 8)) }
  private fun makeInput(h: String) = EditText(this).apply { hint = h; setTextColor(Color.WHITE); setHintTextColor(Color.parseColor("#64748B")); setBackgroundDrawable(roundBg("#172542", 8)); setPadding(dp(10), dp(8), dp(10), dp(8)) }
  private fun makeActionBtn(t: String, hex: String, fn: () -> Unit) = Button(this).apply {
    text = t; setTextColor(Color.WHITE); textSize = 13f; setBackgroundDrawable(roundBg(hex, 10))
    layoutParams = LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(42)).apply { topMargin = dp(8) }
    setOnClickListener { fn() }
  }
}
`;return{manifestXml:n,stringsXml:a,mainActivityKt:c}}function fe(t){const e=`com.mrtsofthub.${t.pkgSlug}`,n=t.requirementFlags||{},a=!!n.contacts,i=!!n.customizable,l=t.theme==="light"?"light":"dark",c=t.accentColor||"#38BDF8",r=`<manifest xmlns:android="http://schemas.android.com/apk/res/android">
  <application android:label="@string/app_name">
    <activity android:name=".MainActivity" android:exported="true" android:windowSoftInputMode="adjustResize">
      <intent-filter>
        <action android:name="android.intent.action.MAIN" />
        <category android:name="android.intent.category.LAUNCHER" />
      </intent-filter>
    </activity>
  </application>
</manifest>
`,s=`<resources>
  <string name="app_name">${q(t.name)}</string>
</resources>
`,o=a?`
  private fun buildContactsPane(): LinearLayout {
    val card = makeCard()
    etSearch = makeInput("Tìm tên hoặc số...")
    etSearch.addTextChangedListener(object : TextWatcher {
      override fun afterTextChanged(s: Editable?) { renderContacts() }
      override fun beforeTextChanged(s: CharSequence?, st: Int, c: Int, a: Int) {}
      override fun onTextChanged(s: CharSequence?, st: Int, b: Int, c: Int) {}
    })
    card.addView(etSearch)
    contactsContainer = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
    card.addView(contactsContainer, LinearLayout.LayoutParams(MP, WC).apply { topMargin = dp(8) })
    etCtName = makeInput("Tên liên hệ mới")
    etCtNum = makeInput("Số điện thoại").apply { inputType = InputType.TYPE_CLASS_PHONE }
    card.addView(etCtName, LinearLayout.LayoutParams(MP, WC).apply { topMargin = dp(8) })
    card.addView(etCtNum, LinearLayout.LayoutParams(MP, WC).apply { topMargin = dp(6) })
    card.addView(makeActionBtn("+ Lưu vào danh bạ", "#0EA5E9") { addContact() })
    return card
  }

  private fun loadContacts(): JSONArray {
    val raw = prefs().getString("contacts", null)
    if (raw != null) return try { JSONArray(raw) } catch (_: Exception) { JSONArray() }
    val seed = JSONArray()
    seed.put(JSONObject().put("n", "Hỗ trợ Kỹ thuật").put("p", "0901234567"))
    seed.put(JSONObject().put("n", "Khách hàng VIP").put("p", "0988777666"))
    seed.put(JSONObject().put("n", "Cấp cứu").put("p", "115"))
    return seed
  }

  private fun saveContacts(arr: JSONArray) = prefs().edit().putString("contacts", arr.toString()).apply()

  private fun addContact() {
    val n = etCtName.text.toString().trim()
    val p = etCtNum.text.toString().trim()
    if (n.isEmpty() || p.isEmpty()) { Toast.makeText(this, "Nhập tên và số điện thoại", Toast.LENGTH_SHORT).show(); return }
    val arr = loadContacts()
    val next = JSONArray()
    next.put(JSONObject().put("n", n).put("p", p))
    for (i in 0 until arr.length()) next.put(arr.getJSONObject(i))
    saveContacts(next)
    etCtName.setText("")
    etCtNum.setText("")
    renderContacts()
  }

  private fun renderContacts() {
    contactsContainer.removeAllViews()
    val q = etSearch.text.toString().trim().lowercase()
    val arr = loadContacts()
    for (i in 0 until arr.length()) {
      val o = arr.getJSONObject(i)
      val n = o.optString("n")
      val p = o.optString("p")
      if (q.isNotEmpty() && !(n + " " + p).lowercase().contains(q)) continue
      val row = LinearLayout(this).apply {
        orientation = LinearLayout.HORIZONTAL
        gravity = Gravity.CENTER_VERTICAL
        setBackgroundDrawable(roundBg(cSub, 10))
        setPadding(dp(10), dp(8), dp(10), dp(8))
      }
      val info = TextView(this).apply {
        text = n + "\\n" + p
        textSize = 13.5f
        setTextColor(Color.parseColor(cTxt))
      }
      val bCall = Button(this).apply {
        text = "📞"
        setTextColor(Color.WHITE)
        setBackgroundDrawable(roundBg("#10B981", 8))
        setOnClickListener { etPhone.setText(p); startDial(p) }
      }
      val bDel = Button(this).apply {
        text = "✕"
        setTextColor(Color.WHITE)
        setBackgroundDrawable(roundBg("#EF4444", 8))
        setOnClickListener {
          val nArr = JSONArray()
          for (j in 0 until arr.length()) if (j != i) nArr.put(arr.getJSONObject(j))
          saveContacts(nArr)
          renderContacts()
        }
      }
      row.addView(info, LinearLayout.LayoutParams(0, WC, 1f))
      row.addView(bCall, LinearLayout.LayoutParams(dp(46), dp(40)).apply { leftMargin = dp(6) })
      row.addView(bDel, LinearLayout.LayoutParams(dp(46), dp(40)).apply { leftMargin = dp(6) })
      contactsContainer.addView(row, LinearLayout.LayoutParams(MP, WC).apply { bottomMargin = dp(6) })
    }
    if (contactsContainer.childCount == 0) {
      contactsContainer.addView(TextView(this).apply { text = "Không có liên hệ phù hợp."; setTextColor(Color.parseColor("#64748B")) })
    }
  }
`:"",d=i?`
  private fun buildCustomPane(): LinearLayout {
    val card = makeCard()
    card.addView(sectionTitle("Chủ đề"))
    val rowTheme = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
    val bDark = makeActionBtn("🌙 Tối", "#334155") { setThemePref("dark") }
    val bLight = makeActionBtn("☀ Sáng", "#F59E0B") { setThemePref("light") }
    rowTheme.addView(bDark, LinearLayout.LayoutParams(0, dp(44), 1f).apply { rightMargin = dp(6) })
    rowTheme.addView(bLight, LinearLayout.LayoutParams(0, dp(44), 1f))
    card.addView(rowTheme)
    card.addView(sectionTitle("Màu nhấn"))
    val rowAcc = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
    listOf("#38BDF8", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6").forEach { hex ->
      val sw = Button(this).apply {
        setBackgroundDrawable(roundBg(hex, 20))
        setOnClickListener { prefs().edit().putString("accent", hex).putInt("tab", tabIndex).apply(); recreate() }
      }
      rowAcc.addView(sw, LinearLayout.LayoutParams(dp(44), dp(44)).apply { rightMargin = dp(8) })
    }
    card.addView(rowAcc)
    card.addView(sectionTitle("Cỡ chữ phím"))
    val seek = SeekBar(this).apply {
      max = 13
      progress = (keySize - 13f).toInt().coerceIn(0, 13)
      setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
        override fun onProgressChanged(sb: SeekBar?, p: Int, fromUser: Boolean) {
          keySize = 13f + p
          for (b in keypadButtons) b.textSize = keySize
          prefs().edit().putFloat("keysize", keySize).apply()
        }
        override fun onStartTrackingTouch(sb: SeekBar?) {}
        override fun onStopTrackingTouch(sb: SeekBar?) {}
      })
    }
    card.addView(seek)
    return card
  }

  private fun setThemePref(t: String) {
    prefs().edit().putString("theme", t).putInt("tab", tabIndex).apply()
    recreate()
  }

  private fun sectionTitle(t: String) = TextView(this).apply {
    text = t
    textSize = 12f
    setTypeface(null, Typeface.BOLD)
    setTextColor(Color.parseColor("#94A3B8"))
    setPadding(0, dp(12), 0, dp(6))
  }
`:"",u=`package ${e}

import android.app.Activity
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.net.Uri
import android.os.Bundle
import android.text.Editable
import android.text.InputType
import android.text.TextWatcher
import android.view.Gravity
import android.view.View
import android.widget.*
import org.json.JSONArray
import org.json.JSONObject

class MainActivity : Activity() {
  private val MP = LinearLayout.LayoutParams.MATCH_PARENT
  private val WC = LinearLayout.LayoutParams.WRAP_CONTENT

  private lateinit var tvDisplay: TextView
  private lateinit var etPhone: EditText
  private lateinit var tvCallStatus: TextView
  private lateinit var historyContainer: LinearLayout
  private lateinit var contactsContainer: LinearLayout
  private lateinit var etSearch: EditText
  private lateinit var etCtName: EditText
  private lateinit var etCtNum: EditText
  private val keypadButtons = ArrayList<Button>()
  private val panes = ArrayList<LinearLayout>()
  private val tabButtons = ArrayList<Button>()
  private var tabIndex = 0

  private var acc = 0.0
  private var op = ""
  private var fresh = true

  private var cBg = "#0B1120"
  private var cCard = "#111C33"
  private var cSub = "#172542"
  private var cTxt = "#FFFFFF"
  private var cAccent = "${c}"
  private var keySize = 17f

  private fun loadTheme() {
    val light = prefs().getString("theme", "${l}") == "light"
    cBg = if (light) "#F1F5F9" else "#0B1120"
    cCard = if (light) "#FFFFFF" else "#111C33"
    cSub = if (light) "#E2E8F0" else "#172542"
    cTxt = if (light) "#0F172A" else "#FFFFFF"
    cAccent = prefs().getString("accent", "${c}") ?: "${c}"
    keySize = prefs().getFloat("keysize", 17f)
  }

  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    loadTheme()

    val root = LinearLayout(this).apply {
      orientation = LinearLayout.VERTICAL
      setBackgroundColor(Color.parseColor(cBg))
      setPadding(dp(14), dp(14), dp(14), dp(14))
    }
    root.addView(TextView(this).apply {
      text = "${U(t.name)}"
      textSize = 20f
      setTypeface(null, Typeface.BOLD)
      setTextColor(Color.parseColor(cAccent))
    })
    root.addView(TextView(this).apply {
      text = "Máy tính cơ bản + Bàn phím quay số${a?" + Danh bạ":""}${i?" + Giao diện tùy chỉnh":""} (v${t.revisionNumber||1})"
      textSize = 12f
      setTextColor(Color.parseColor("#64748B"))
      setPadding(0, dp(2), 0, dp(10))
    })

    val tabScroll = HorizontalScrollView(this)
    val tabRow = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
    tabScroll.addView(tabRow)
    root.addView(tabScroll, LinearLayout.LayoutParams(MP, WC).apply { bottomMargin = dp(10) })

    val scroll = ScrollView(this)
    val content = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
    scroll.addView(content)
    root.addView(scroll, LinearLayout.LayoutParams(MP, 0, 1f))

    val names = ArrayList<String>()
    panes.add(buildCalcPane()); names.add("🧮 Máy tính")
    panes.add(buildDialPane()); names.add("📞 Quay số")
${a?'    panes.add(buildContactsPane()); names.add("👥 Danh bạ")':""}
${i?'    panes.add(buildCustomPane()); names.add("🎨 Tùy chỉnh")':""}
    for (i in panes.indices) {
      val b = makeTabBtn(names[i])
      b.setOnClickListener { switchTab(i) }
      tabRow.addView(b, LinearLayout.LayoutParams(WC, dp(40)).apply { rightMargin = dp(6) })
      tabButtons.add(b)
      content.addView(panes[i])
    }
    setContentView(root)
    switchTab(prefs().getInt("tab", 0).coerceIn(0, panes.size - 1))
    renderHistory()
${a?"    renderContacts()":""}
  }

  private fun switchTab(idx: Int) {
    tabIndex = idx
    for (i in panes.indices) {
      panes[i].visibility = if (i == idx) View.VISIBLE else View.GONE
      tabButtons[i].setBackgroundDrawable(roundBg(if (i == idx) cAccent else "#1E293B", 8))
    }
  }

  private fun buildCalcPane(): LinearLayout {
    val card = makeCard()
    tvDisplay = TextView(this).apply {
      text = "0"
      textSize = 28f
      gravity = Gravity.END or Gravity.CENTER_VERTICAL
      setTypeface(Typeface.MONOSPACE, Typeface.BOLD)
      setTextColor(Color.parseColor(cTxt))
      setBackgroundDrawable(roundBg(cSub, 10))
      setPadding(dp(14), dp(14), dp(14), dp(14))
    }
    card.addView(tvDisplay, LinearLayout.LayoutParams(MP, dp(68)).apply { bottomMargin = dp(10) })
    val rows = listOf(
      listOf("C", "⌫", "%", "/"),
      listOf("7", "8", "9", "*"),
      listOf("4", "5", "6", "-"),
      listOf("1", "2", "3", "+"),
      listOf("0", ".", "📞", "=")
    )
    rows.forEach { rowKeys ->
      val rLayout = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
      rowKeys.forEach { k ->
        val hex = when (k) {
          "=" -> "#10B981"
          "📞" -> "#0EA5E9"
          "C", "⌫" -> "#475569"
          "+", "-", "*", "/", "%" -> "#334155"
          else -> "#1E293B"
        }
        val b = Button(this).apply {
          text = k
          textSize = keySize
          setTextColor(Color.WHITE)
          setBackgroundDrawable(roundBg(hex, 8))
          setOnClickListener { onCalcKey(k) }
        }
        keypadButtons.add(b)
        rLayout.addView(b, LinearLayout.LayoutParams(0, dp(52), 1f).apply { setMargins(dp(3), dp(3), dp(3), dp(3)) })
      }
      card.addView(rLayout)
    }
    return card
  }

  private fun buildDialPane(): LinearLayout {
    val card = makeCard()
    etPhone = makeInput("Nhập số điện thoại...").apply {
      setText("0901234567")
      inputType = InputType.TYPE_CLASS_PHONE
      textSize = 20f
    }
    card.addView(etPhone)
    val digits = listOf(
      listOf("1", "2", "3"),
      listOf("4", "5", "6"),
      listOf("7", "8", "9"),
      listOf("*", "0", "#")
    )
    digits.forEach { rowKeys ->
      val r = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
      rowKeys.forEach { k ->
        val b = Button(this).apply {
          text = k
          textSize = 18f
          setTextColor(Color.WHITE)
          setBackgroundDrawable(roundBg("#1E293B", 10))
          setOnClickListener { etPhone.append(k) }
        }
        r.addView(b, LinearLayout.LayoutParams(0, dp(50), 1f).apply { setMargins(dp(3), dp(3), dp(3), dp(3)) })
      }
      card.addView(r)
    }
    card.addView(makeActionBtn("⌫ Xóa 1 số", "#475569") {
      val s = etPhone.text.toString()
      if (s.isNotEmpty()) etPhone.setText(s.dropLast(1))
    })
    card.addView(makeActionBtn("📞 Quay số & Gọi ngay", "#10B981") { startDial(etPhone.text.toString()) })
    card.addView(makeActionBtn("🚑 Gọi nhanh 115", "#D97706") { etPhone.setText("115"); startDial("115") })
    tvCallStatus = TextView(this).apply {
      text = "Nhấn Quay số để mở trình gọi điện hệ thống."
      textSize = 12.5f
      setTextColor(Color.parseColor(cAccent))
      setPadding(0, dp(10), 0, dp(8))
    }
    card.addView(tvCallStatus)
    historyContainer = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
    card.addView(historyContainer)
    return card
  }
${o}${d}
  private fun onCalcKey(k: String) {
    if (k == "📞") {
      val digits = tvDisplay.text.toString().replace(".", "")
      etPhone.setText(digits)
      switchTab(1)
      startDial(digits)
      return
    }
    if (k == "C") { tvDisplay.text = "0"; acc = 0.0; op = ""; fresh = true; return }
    if (k == "⌫") {
      val s = tvDisplay.text.toString()
      tvDisplay.text = if (s.length > 1) s.dropLast(1) else "0"
      return
    }
    if (k == "%") {
      val v = tvDisplay.text.toString().toDoubleOrNull() ?: 0.0
      tvDisplay.text = (v / 100.0).toString().removeSuffix(".0")
      return
    }
    if (k in listOf("+", "-", "*", "/")) {
      acc = tvDisplay.text.toString().toDoubleOrNull() ?: 0.0
      op = k; fresh = true; return
    }
    if (k == "=") {
      val rhs = tvDisplay.text.toString().toDoubleOrNull() ?: return
      val res = when (op) {
        "+" -> acc + rhs
        "-" -> acc - rhs
        "*" -> acc * rhs
        "/" -> if (rhs == 0.0) 0.0 else acc / rhs
        else -> rhs
      }
      tvDisplay.text = res.toString().removeSuffix(".0")
      op = ""; fresh = true
      return
    }
    if (fresh) {
      tvDisplay.text = if (k == ".") "0." else k
      fresh = false
    } else if (!(k == "." && tvDisplay.text.toString().contains("."))) {
      tvDisplay.text = tvDisplay.text.toString() + k
    }
  }

  private fun startDial(raw: String) {
    val clean = raw.filter { it.isDigit() || it in "+*#" }
    if (clean.isEmpty()) {
      Toast.makeText(this, "Nhập số điện thoại hợp lệ", Toast.LENGTH_SHORT).show()
      return
    }
    saveCall(clean)
    renderHistory()
    tvCallStatus.text = "Đang chuyển số " + clean + " tới trình gọi điện..."
    try {
      startActivity(Intent(Intent.ACTION_DIAL, Uri.parse("tel:" + clean)))
    } catch (e: Exception) {
      Toast.makeText(this, "Không mở được trình gọi: " + e.message, Toast.LENGTH_LONG).show()
    }
  }

  private fun prefs() = getSharedPreferences("mrt_calc_${t.pkgSlug}", Context.MODE_PRIVATE)
  private fun saveCall(num: String) {
    val arr = try { JSONArray(prefs().getString("calls", "[]")) } catch (_: Exception) { JSONArray() }
    val next = JSONArray()
    next.put(JSONObject().put("num", num).put("ts", System.currentTimeMillis()))
    for (i in 0 until minOf(arr.length(), 15)) next.put(arr.getJSONObject(i))
    prefs().edit().putString("calls", next.toString()).apply()
  }

  private fun renderHistory() {
    historyContainer.removeAllViews()
    val arr = try { JSONArray(prefs().getString("calls", "[]")) } catch (_: Exception) { JSONArray() }
    for (i in 0 until arr.length()) {
      val num = arr.getJSONObject(i).optString("num")
      val tv = TextView(this).apply {
        text = "📞 " + num + " (Chạm để gọi lại)"
        textSize = 13.5f
        setTextColor(Color.parseColor(cTxt))
        setBackgroundDrawable(roundBg(cSub, 8))
        setPadding(dp(10), dp(10), dp(10), dp(10))
        setOnClickListener { etPhone.setText(num); startDial(num) }
      }
      historyContainer.addView(tv, LinearLayout.LayoutParams(MP, WC).apply { bottomMargin = dp(6) })
    }
  }

  private fun dp(v: Int) = (v * resources.displayMetrics.density).toInt()
  private fun roundBg(hex: String, r: Int) = GradientDrawable().apply { setColor(Color.parseColor(hex)); cornerRadius = dp(r).toFloat() }
  private fun makeCard() = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setBackgroundDrawable(roundBg(cCard, 12)); setPadding(dp(14), dp(14), dp(14), dp(14)) }
  private fun makeTabBtn(t: String) = Button(this).apply { text = t; setTextColor(Color.WHITE); textSize = 12.5f; setBackgroundDrawable(roundBg("#1E293B", 8)) }
  private fun makeInput(h: String) = EditText(this).apply {
    hint = h; setTextColor(Color.parseColor(cTxt)); setHintTextColor(Color.parseColor("#64748B"))
    setBackgroundDrawable(roundBg(cSub, 8)); setPadding(dp(10), dp(8), dp(10), dp(8))
  }
  private fun makeActionBtn(t: String, hex: String, fn: () -> Unit) = Button(this).apply {
    text = t; setTextColor(Color.WHITE); textSize = 13.5f; setBackgroundDrawable(roundBg(hex, 10))
    layoutParams = LinearLayout.LayoutParams(MP, dp(44)).apply { topMargin = dp(8) }
    setOnClickListener { fn() }
  }
}
`;return{manifestXml:r,stringsXml:s,mainActivityKt:u}}function ye(t){return t.domain==="gps_mock"?be(t):t.domain==="calculator_dialer"?fe(t):ve(t)}function xe(t){const e=q(t.name),n=q(t.description),a=`com.mrtsofthub.${t.pkgSlug}`,i=`* { box-sizing: border-box; }
body { font-family: 'Segoe UI', system-ui, sans-serif; background: #0b1120; color: #f8fafc; margin: 0; padding: 24px; }
.app-shell { max-width: 1020px; margin: 0 auto; display: flex; flex-direction: column; gap: 16px; }
.card { background: #111c33; border: 1px solid rgba(56,189,248,0.28); border-radius: 14px; padding: 18px; }
.badge { display: inline-block; padding: 4px 10px; border-radius: 999px; background: rgba(56,189,248,0.18); color: #7dd3fc; font-size: 11px; font-weight: 700; }
h1 { margin: 8px 0 4px; font-size: 22px; }
.muted { color: #94a3b8; font-size: 13px; margin: 0; }
.grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 16px; }
.row { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; align-items: center; }
input, button, select { font: inherit; padding: 8px 12px; border-radius: 8px; border: 1px solid rgba(148,163,184,0.3); background: #172542; color: #f8fafc; }
button { background: #0ea5e9; border: none; font-weight: 700; cursor: pointer; }
button.good { background: #10b981; }
button.warn { background: #d97706; }
button.sec { background: #334155; }
.item { display: flex; justify-content: space-between; align-items: center; gap: 10px; background: #172542; padding: 10px 12px; border-radius: 10px; margin-top: 8px; }
iframe { width: 100%; height: 280px; border: 1px solid rgba(56,189,248,0.25); border-radius: 10px; background: #0f172a; }
code { background: #020617; padding: 6px 10px; border-radius: 6px; display: block; margin-top: 6px; font-size: 12px; color: #6ee7b7; overflow-x: auto; }
`;if(t.domain==="gps_mock"){const s=`<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${e} — GPS Mock & Settings Web</title>
  <link rel="stylesheet" href="./styles.css" />
</head>
<body>
  <main class="app-shell">
    <header class="card">
      <span class="badge">MRT SOFT HUB • GPS MOCK SUITE</span>
      <h1>${e}</h1>
      <p class="muted">${n}</p>
    </header>
    <section class="grid-2">
      <div class="card">
        <h3>📍 Chọn & Giả lập Tọa độ</h3>
        <div class="row" id="city-presets"></div>
        <div class="row">
          <input id="in-label" type="text" placeholder="Tên địa điểm..." value="Hồ Hoàn Kiếm — Hà Nội" style="flex:1" />
        </div>
        <div class="row">
          <input id="in-lat" type="text" value="21.028511" placeholder="Latitude" style="flex:1" />
          <input id="in-lng" type="text" value="105.852020" placeholder="Longitude" style="flex:1" />
        </div>
        <div class="row">
          <button id="btn-apply" class="good">▶ Cập nhật Bản đồ & Tọa độ</button>
          <button id="btn-save" class="warn">💾 Lưu tọa độ</button>
          <button id="btn-gpx" class="sec">⬇ Xuất .GPX</button>
        </div>
        <p id="mock-status" class="muted" style="margin-top:10px;color:#6ee7b7;"></p>
      </div>
      <div class="card">
        <h3>🗺 Xem trước Bản đồ</h3>
        <iframe id="map-frame" title="OpenStreetMap Preview"></iframe>
      </div>
    </section>
    <section class="grid-2">
      <div class="card">
        <h3>⚙ Hướng dẫn Cài đặt & Lệnh ADB nhanh</h3>
        <ol style="padding-left:18px;line-height:1.65;color:#cbd5e1;font-size:13px;">
          ${t.guideSteps.map(d=>`<li>${q(d)}</li>`).join("")}
        </ol>
        <p class="muted">Lệnh ADB mở trực tiếp Tùy chọn nhà phát triển & cấp Mock Location:</p>
        <code id="adb-cmd">adb shell am start -a android.settings.APPLICATION_DEVELOPMENT_SETTINGS &amp;&amp; adb shell appops set ${a} android:mock_location allow</code>
        <div class="row">
          <button id="btn-copy-adb">📋 Copy lệnh ADB</button>
          <a href="https://maps.google.com/?q=21.028511,105.852020" id="gmaps-link" target="_blank" rel="noopener" style="color:#38bdf8;font-size:13px;font-weight:700;">Mở Google Maps ↗</a>
        </div>
      </div>
      <div class="card">
        <h3>💾 Tọa độ đã lưu</h3>
        <div id="saved-list"></div>
      </div>
    </section>
  </main>
  <script type="module" src="./app.js"><\/script>
</body>
</html>
`,o=`const KEY = 'mrt_gps_web_${t.slug}';
const PRESETS = [
  ['Hà Nội', 21.028511, 105.852020],
  ['TP.HCM', 10.772110, 106.698278],
  ['Đà Nẵng', 16.061044, 108.227319],
  ['Tokyo', 35.676192, 139.650311],
  ['New York', 40.712776, -74.005974],
];
let saved = [];
try { saved = JSON.parse(localStorage.getItem(KEY) || 'null') || PRESETS.slice(0, 3).map(([name, lat, lng]) => ({ name, lat, lng })); } catch { saved = []; }

const latEl = document.getElementById('in-lat');
const lngEl = document.getElementById('in-lng');
const lblEl = document.getElementById('in-label');
const mapFrame = document.getElementById('map-frame');
const statusEl = document.getElementById('mock-status');
const listEl = document.getElementById('saved-list');
const gmapsLink = document.getElementById('gmaps-link');

function updateMap() {
  const lat = Number(String(latEl.value).replace(',', '.'));
  const lng = Number(String(lngEl.value).replace(',', '.'));
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
  const d = 0.015;
  mapFrame.src = \`https://www.openstreetmap.org/export/embed.html?bbox=\${lng - d}%2C\${lat - d}%2C\${lng + d}%2C\${lat + d}&layer=mapnik&marker=\${lat}%2C\${lng}\`;
  gmapsLink.href = \`https://www.google.com/maps?q=\${lat.toFixed(6)},\${lng.toFixed(6)}\`;
  statusEl.textContent = \`Tọa độ đang chọn: \${lat.toFixed(6)}, \${lng.toFixed(6)} (\${lblEl.value})\`;
}

function renderSaved() {
  listEl.innerHTML = saved.map((s, idx) => \`
    <div class="item">
      <div><strong>\${s.name}</strong><div class="muted">\${Number(s.lat).toFixed(6)}, \${Number(s.lng).toFixed(6)}</div></div>
      <div class="row" style="margin:0"><button type="button" data-use="\${idx}" class="good">Chọn</button><button type="button" data-del="\${idx}" class="sec">✕</button></div>
    </div>\`).join('') || '<p class="muted">Chưa có tọa độ lưu.</p>';
  listEl.querySelectorAll('[data-use]').forEach((b) => b.addEventListener('click', () => {
    const it = saved[Number(b.dataset.use)];
    lblEl.value = it.name; latEl.value = it.lat; lngEl.value = it.lng; updateMap();
  }));
  listEl.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => {
    saved.splice(Number(b.dataset.del), 1);
    localStorage.setItem(KEY, JSON.stringify(saved));
    renderSaved();
  }));
}

const presetsWrap = document.getElementById('city-presets');
PRESETS.forEach(([name, lat, lng]) => {
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'sec'; btn.textContent = name;
  btn.addEventListener('click', () => { lblEl.value = name; latEl.value = lat; lngEl.value = lng; updateMap(); });
  presetsWrap.appendChild(btn);
});

document.getElementById('btn-apply').addEventListener('click', updateMap);
document.getElementById('btn-save').addEventListener('click', () => {
  const lat = Number(String(latEl.value).replace(',', '.'));
  const lng = Number(String(lngEl.value).replace(',', '.'));
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
  saved.unshift({ name: lblEl.value.trim() || 'Điểm mới', lat, lng });
  localStorage.setItem(KEY, JSON.stringify(saved));
  renderSaved(); updateMap();
});
document.getElementById('btn-gpx').addEventListener('click', () => {
  const gpx = \`<?xml version="1.0" encoding="UTF-8"?><gpx version="1.1">\${saved.map(s => \`<wpt lat="\${s.lat}" lon="\${s.lng}"><name>\${s.name}</name></wpt>\`).join('')}</gpx>\`;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([gpx], { type: 'application/gpx+xml' }));
  a.download = '${t.slug}-locations.gpx';
  a.click();
});
document.getElementById('btn-copy-adb').addEventListener('click', () => {
  navigator.clipboard?.writeText(document.getElementById('adb-cmd').textContent || '');
  statusEl.textContent = '✓ Đã copy lệnh ADB vào clipboard.';
});

updateMap();
renderSaved();
`;return{indexHtml:s,stylesCss:i,appJs:o}}const l=t.presetItems.slice(0,4).map((s,o)=>({id:`REC-${101+o}`,title:s,note:t.tagline,done:o===0})),c=`<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${e}</title>
  <link rel="stylesheet" href="./styles.css" />
</head>
<body>
  <main class="app-shell">
    <header class="card">
      <span class="badge">MRT SOFT HUB • ${q(t.domainLabel.toUpperCase())}</span>
      <h1>${e}</h1>
      <p class="muted">${n}</p>
    </header>
    <section class="grid-2">
      <div class="card">
        <h3>📋 Quản lý dữ liệu</h3>
        <div class="row">
          <input id="in-search" type="search" placeholder="Tìm nhanh..." style="flex:1" />
          <button id="btn-csv" class="sec">⬇ Xuất CSV</button>
        </div>
        <form id="add-form" class="row">
          <input id="in-title" type="text" placeholder="Tên mục / đơn hàng / công việc..." required style="flex:1" />
          <input id="in-note" type="text" placeholder="Ghi chú..." style="flex:1" />
          <button type="submit" class="good">+ Thêm</button>
        </form>
        <p id="kpi-txt" class="muted" style="margin-top:8px;color:#6ee7b7;"></p>
        <div id="rows-list"></div>
      </div>
      <div class="card">
        <h3>✅ Quy trình & Yêu cầu</h3>
        <ul style="padding-left:18px;line-height:1.7;color:#cbd5e1;font-size:13px;">
          ${t.guideSteps.map(s=>`<li>${q(s)}</li>`).join("")}
        </ul>
      </div>
    </section>
  </main>
  <script type="module" src="./app.js"><\/script>
</body>
</html>
`,r=`const KEY = 'mrt_web_app_${t.slug}';
let rows = [];
try { rows = JSON.parse(localStorage.getItem(KEY) || 'null') || ${JSON.stringify(l)}; } catch { rows = []; }
const listEl = document.getElementById('rows-list');
const searchEl = document.getElementById('in-search');
const kpiEl = document.getElementById('kpi-txt');

function save() { try { localStorage.setItem(KEY, JSON.stringify(rows)); } catch {} }
function render() {
  const q = (searchEl.value || '').trim().toLowerCase();
  const filtered = rows.filter((r) => !q || (r.title + ' ' + r.note).toLowerCase().includes(q));
  const done = rows.filter((r) => r.done).length;
  kpiEl.textContent = \`Tổng: \${rows.length}  •  Hoàn tất: \${done}  •  Đang xử lý: \${rows.length - done}\`;
  listEl.innerHTML = filtered.map((r) => \`
    <div class="item">
      <div><strong>\${r.title}</strong><div class="muted">\${r.id} • \${r.note || '—'}</div></div>
      <div class="row" style="margin:0">
        <button type="button" data-tog="\${r.id}" class="\${r.done ? 'sec' : 'good'}">\${r.done ? '✓ Xong' : 'Xử lý'}</button>
        <button type="button" data-del="\${r.id}" class="warn">✕</button>
      </div>
    </div>\`).join('') || '<p class="muted">Chưa có dữ liệu.</p>';
  listEl.querySelectorAll('[data-tog]').forEach((b) => b.addEventListener('click', () => {
    const it = rows.find((x) => x.id === b.dataset.tog);
    if (it) { it.done = !it.done; save(); render(); }
  }));
  listEl.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => {
    rows = rows.filter((x) => x.id !== b.dataset.del);
    save(); render();
  }));
}

document.getElementById('add-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const title = document.getElementById('in-title').value.trim();
  const note = document.getElementById('in-note').value.trim();
  if (!title) return;
  rows.unshift({ id: 'REC-' + (100 + rows.length + 1), title, note, done: false });
  document.getElementById('in-title').value = '';
  document.getElementById('in-note').value = '';
  save(); render();
});
searchEl.addEventListener('input', render);
document.getElementById('btn-csv').addEventListener('click', () => {
  const csv = 'ID,Title,Note,Done\\n' + rows.map((r) => [r.id, r.title, r.note, r.done].map((v) => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
  a.download = '${t.slug}-data.csv';
  a.click();
});
render();
`;return{indexHtml:c,stylesCss:i,appJs:r}}function gt(t,e=null){return Yt(t,e)}var Q={};const we=It(Nt),B=h.resolve(process.cwd(),"projects"),rt=Q.MRT_LOCAL_ONLY!=="0",Ce="Chế độ CHỈ LOCALHOST đang bật: đã ngắt mọi kết nối GitHub (push, Cloud Build, Releases). Build & test hoàn toàn trên máy này.";function kt(){if(rt){const t=new Error(Ce);throw t.statusCode=403,t}}function ct(t){return(t||"mrt-app").replace(/[đĐ]/g,"d").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-zA-Z0-9]+/g,"-").replace(/^-+|-+$/g,"").toLowerCase().slice(0,36)||"mrt-app"}function ht(t){const e=t.split(/[^a-zA-Z0-9]+/).filter(Boolean).map(n=>n.charAt(0).toUpperCase()+n.slice(1)).join("");return e?/^[0-9]/.test(e)?`App${e}`:e:"MrtApp"}function F(t,e=B){const n=String(t||"").trim().toLowerCase();if(!/^[a-z0-9][a-z0-9-_]{0,60}$/.test(n))throw new Error(`Slug dự án không hợp lệ: ${t}`);const a=h.resolve(e),i=h.resolve(a,n);if(!i.startsWith(a+h.sep))throw new Error("Đường dẫn dự án nằm ngoài thư mục cho phép.");return{root:a,target:i,slug:n}}async function A(t,e,n=process.cwd(),a=12e4){try{const i=process.platform==="win32"&&/\.(bat|cmd)$/i.test(t),l=i?"cmd.exe":t,c=i?["/c",t,...e]:e,{stdout:r,stderr:s}=await we(l,c,{cwd:n,timeout:a,windowsHide:!0,maxBuffer:8*1024*1024});return{ok:!0,stdout:r.trim(),stderr:s.trim()}}catch(i){return{ok:!1,stdout:(i.stdout||"").toString().trim(),stderr:(i.stderr||i.message||"").toString().trim()}}}async function S(t){try{return await v.access(t),!0}catch{return!1}}async function St(){if((await A("gradle",["--version"],process.cwd(),15e3)).ok)return"gradle";const e=Q.USERPROFILE||Q.HOME||"";if(!e)return null;const n=h.join(e,".gradle","wrapper","dists");if(!await S(n))return null;let a=[];try{a=await v.readdir(n,{withFileTypes:!0})}catch{return null}const i=["gradle-8.9-bin","gradle-8.13-bin","gradle-8.14.3-bin"],l=a.filter(r=>r.isDirectory()&&/^gradle-8\./.test(r.name)).map(r=>r.name).sort((r,s)=>{const o=i.indexOf(r),d=i.indexOf(s);return o!==-1&&d!==-1?o-d:o!==-1?-1:d!==-1?1:s.localeCompare(r)}),c=process.platform==="win32"?"gradle.bat":"gradle";for(const r of l){const s=h.join(n,r);let o=[];try{o=await v.readdir(s,{withFileTypes:!0})}catch{continue}for(const d of o){if(!d.isDirectory())continue;const u=h.join(s,d.name);let b=[];try{b=await v.readdir(u,{withFileTypes:!0})}catch{continue}for(const p of b){if(!p.isDirectory())continue;const g=h.join(u,p.name,"bin",c);if(await S(g))return g}}}return null}function ke(t){return String(t||"").replace(/\\/g,"\\\\").replace(/"/g,'\\"').replace(/\r?\n/g," ")}async function Tt(){const t=Q.LOCALAPPDATA||"",e=[t?h.join(t,"Programs","Antigravity IDE","bin","antigravity-ide.cmd"):"",t?h.join(t,"Programs","Antigravity IDE","Antigravity IDE.exe"):"",t?h.join(t,"Programs","antigravity","Antigravity.exe"):""].filter(Boolean);for(const n of e)if(await S(n))return n;for(const n of["antigravity-ide","antigravity","agy","code"]){const a=await A(process.platform==="win32"?"where":"which",[n],process.cwd(),5e3);if(a.ok&&a.stdout)return a.stdout.split(/\r?\n/)[0].trim()}return""}async function Lt(t=B){const[e,n,a,i,l,c]=await Promise.all([A("git",["--version"]),rt?Promise.resolve({ok:!1,stdout:"",stderr:""}):A("gh",["auth","status"]),A("dotnet",["--version"]),A("node",["-v"]),St(),Tt()]),r=Q.LOCALAPPDATA||"",s=[Q.ANDROID_HOME,Q.ANDROID_SDK_ROOT,r?h.join(r,"Android","Sdk"):""].filter(Boolean);let o="";for(const p of s)if(await S(p)){o=p;break}let d=null;const b=`${n.stdout}
${n.stderr}`.match(/Logged in to github\.com account\s+([^\s(]+)/i);return b&&(d=b[1]),{projectsDir:h.resolve(t),git:{ok:e.ok,version:e.stdout},localOnly:rt,github:{ok:n.ok&&!!d,user:d,disabled:rt},dotnet:{ok:a.ok,version:a.stdout},node:{ok:i.ok,version:i.stdout},androidSdk:{ok:!!o,path:o},gradle:{ok:!!l,path:l||""},antigravity:{ok:!!c,path:c||""}}}async function Be({name:t,description:e="",platforms:n=["windows","android"],warrantyMonths:a=24,revisionNote:i="",previousBlueprint:l=null,geminiApiKey:c=""}={}){const r=(t||"MRT Smart App").trim(),s=ct(r),o=await Z({name:r,description:e,platforms:n,warrantyMonths:a,revisionNote:i,previousBlueprint:l,geminiApiKey:c});return{ok:!0,slug:s,blueprint:o,analyzedAt:o.analyzedAt,logs:[`[AI-ANALYST] ${o.analystAgent.name} (${o.analystAgent.code}) đã phân loại domain: ${o.domainLabel}`,`[AI-PLAN] Đề xuất ${o.programmingDirection.length} hướng lập trình & ${o.uiSpec.screens.length} màn hình UI (v${o.revisionNumber}).`]}}function At(t,e,n){var r,s,o,d,u,b,p,g;const a=((e==null?void 0:e.programmingDirection)||[]).map((f,x)=>`${x+1}. ${f}`).join(`
`),i=((e==null?void 0:e.modules)||[]).map(f=>`- **${f.name}** (${f.owner}): ${f.detail}`).join(`
`),l=(((r=e==null?void 0:e.uiSpec)==null?void 0:r.screens)||[]).map((f,x)=>`${x+1}. ${f}`).join(`
`),c=((e==null?void 0:e.revisionHistory)||[]).map(f=>`- **v${f.revision}** (${f.at}): ${f.note} — _${f.summary}_`).join(`
`);return`# Kế hoạch & Hướng Lập Trình — ${t}

- **AI Phân tích**: ${((s=e==null?void 0:e.analystAgent)==null?void 0:s.name)||"Minh Thư"} (${((o=e==null?void 0:e.analystAgent)==null?void 0:o.code)||"AGENT-BA-02"})
- **Kiến trúc sư**: ${((d=e==null?void 0:e.architectAgent)==null?void 0:d.name)||"Huy Hoàng"} (${((u=e==null?void 0:e.architectAgent)==null?void 0:u.code)||"AGENT-ARC-04"})
- **UX/UI**: ${((b=e==null?void 0:e.uxAgent)==null?void 0:b.name)||"Quốc Anh"} (${((p=e==null?void 0:e.uxAgent)==null?void 0:p.code)||"AGENT-UX-03"})
- **Domain**: ${(e==null?void 0:e.domainLabel)||"General"} (\`${(e==null?void 0:e.domain)||""}\`)
- **Nền tảng**: ${n.join(", ")}
- **Phiên bản thiết kế**: v${(e==null?void 0:e.revisionNumber)||1} (Theme: ${((g=e==null?void 0:e.uiSpec)==null?void 0:g.theme)||"dark"})

## Tóm tắt bài toán
${(e==null?void 0:e.problemSummary)||t}

## Hướng lập trình cụ thể
${a}

## Module & Phân công AI Agent
${i}

## Màn hình giao diện
${l}

## Lịch sử chỉnh sửa
${c||"- Khởi tạo v1"}
`}function Pt(t,e=[]){const n=Array.isArray(e)&&e.length>0?e.map((a,i)=>`| ${i+1} | ${a.timeStr||a.at||"-"} | ${a.from||"-"} → ${a.to||"-"} | ${a.stage||a.action||"-"} | ${a.durationLabel||"-"} | ${a.status||"DONE"} |`).join(`
`):"| 1 | Khởi tạo | Leader MRT → AI Team | Khởi tạo & scaffold | - | DONE |";return`# Lịch sử Thời gian Bàn giao — ${t}

| # | Thời gian | Bàn giao | Nội dung | Thời lượng | Trạng thái |
|---|---|---|---|---|---|
`+n+`
`}async function ut({name:t,platforms:e=["windows","android"],description:n="",warrantyMonths:a=24,slugOverride:i=null,geminiApiKey:l="",blueprint:c=null,handoffs:r=[],baseDir:s=B}){var K,G,tt,et;const o=(t||"MRT Smart App").trim(),d=i?F(i,s).slug:ct(o),{target:u}=F(d,s),b=ht(d),p=d.replace(/[^a-z0-9]/g,"").slice(0,20)||"mrtapp",g=Array.isArray(e)&&e.length>0?e:["windows"],f=[],x=[];let m=null;const C=h.join(u,"project.meta.json");if(await S(C))try{m=JSON.parse(await v.readFile(C,"utf8"))}catch{m=null}const y=c||await Z({name:o,description:n,platforms:g,warrantyMonths:a,previousBlueprint:null,geminiApiKey:l}),P=Number(y.revisionNumber)>1;m&&!P&&(await v.rm(h.join(u,"release"),{recursive:!0,force:!0}),await v.rm(h.join(u,"ui-preview"),{recursive:!0,force:!0}),m=null);const T=st({name:o,slug:d,safeId:b,pkgSlug:p,description:n,platforms:g,warrantyMonths:a,blueprint:y}),E=await re({name:o,description:n,domain:T.domain,geminiApiKey:l}),L=st({name:o,slug:d,safeId:b,pkgSlug:p,description:n,platforms:g,warrantyMonths:a,aiSpec:E,blueprint:y}),M=L.bullets;x.push(`[SPEC] Phân loại ứng dụng: ${L.domainLabel} (${L.domain}) • v${y.revisionNumber||1}${E?" + AI Gemini Spec":""}`),await v.mkdir(u,{recursive:!0}),await v.mkdir(h.join(u,"docs"),{recursive:!0});const k=async(_,O)=>{const w=h.join(u,_);await v.mkdir(h.dirname(w),{recursive:!0}),await v.writeFile(w,O,"utf8"),f.push(_)};await k(".gitignore",`bin/
obj/
release/
node_modules/
.gradle/
build/
*.user
`),await k("README.md",`# ${o}

Khởi tạo tự động bởi **MRT SOFT HUB — Xưởng Phần Mềm 3D**.

- **Nền tảng**: ${g.join(", ")}
- **Bảo hành SLA**: ${a} tháng
- **Thư mục**: \`${u}\`

## Yêu cầu ban đầu
${n||o}
`),await k("docs/SRS.md",`# Đặc tả Yêu cầu Phần mềm (SRS) — ${o}

## 1. Mục tiêu
${n||o}

## 2. Nền tảng mục tiêu
${g.map(_=>`- ${_.toUpperCase()}`).join(`
`)}

## 3. Tính năng cốt lõi
${M.map((_,O)=>`${O+1}. ${_}`).join(`
`)}

## 4. Chính sách bảo hành
- Thời hạn: ${a} tháng (SLA 99.98%)
`),await k("docs/ARCHITECTURE.md",`# Kiến trúc Hệ thống — ${o}

- **Windows**: C# .NET 10 WinForms Desktop (\`windows/${b}.csproj\`)
- **Web**: HTML5 / CSS3 / ES Module (\`web/\`)
- **Android**: Kotlin (\`android/\`)
- **Live UI Preview**: \`ui-preview/index.html\`
- **Đóng gói phát hành**: \`release/\`
`),await k("docs/PROGRAMMING_PLAN.md",At(o,y,g)),await k("docs/HANDOFF_TIMELINE.md",Pt(o,r));const $=gt(L,y);await k("ui-preview/index.html",$),x.push(`[UI-PREVIEW] Đã dựng giao diện tương tác trực tiếp (v${y.revisionNumber||1}) tại ui-preview/index.html`);const I=(y.programmingDirection||[]).map((_,O)=>`${O+1}. ${_}`).join(`
`);if(await k("ANTIGRAVITY_BRIEF.md",`# Antigravity Development Brief — ${o}

Mở thư mục \`${u}\` trong **Antigravity IDE** và dùng prompt sau để tiếp tục code sâu hơn:

> Hãy đọc \`docs/PROGRAMMING_PLAN.md\`, \`docs/SRS.md\` và mã nguồn hiện có trong thư mục này (${g.join(", ")}). Giao diện đã được chốt ở phiên bản v${y.revisionNumber||1} (tham chiếu \`ui-preview/index.html\`). Hãy tiếp tục hoàn thiện nghiệp vụ, lưu trữ dữ liệu cục bộ và kiểm thử tự động.

## Hướng lập trình đã phân tích
${I}
`+Dt(y)),g.includes("windows")){const _=`<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>WinExe</OutputType>
    <TargetFramework>net10.0-windows</TargetFramework>
    <Nullable>enable</Nullable>
    <UseWindowsForms>true</UseWindowsForms>
    <ImplicitUsings>enable</ImplicitUsings>
    <EnableWindowsTargeting>true</EnableWindowsTargeting>
    <AssemblyName>${b}</AssemblyName>
    <PublishSingleFile>true</PublishSingleFile>
    <SelfContained>false</SelfContained>
    <IncludeNativeLibrariesForSelfExtract>true</IncludeNativeLibrariesForSelfExtract>
    <DebugType>none</DebugType>
    <DebugSymbols>false</DebugSymbols>
  </PropertyGroup>
</Project>
`,O=`namespace ${b};

internal static class Program
{
    [STAThread]
    static void Main()
    {
        ApplicationConfiguration.Initialize();
        Application.Run(new MainForm());
    }
}
`,w=me(L);await k(`windows/${b}.csproj`,_),await k("windows/Program.cs",O),await k("windows/MainForm.cs",w),x.push(`[WIN] Tạo ứng dụng C# .NET 10 WinForms đầy đủ nghiệp vụ (${L.domainLabel}) tại windows/${b}.csproj`)}if(g.includes("web")){const _=xe(L);await k("web/package.json",JSON.stringify({name:`${d}-web`,version:"1.0.0",private:!0,type:"module"},null,2)),await k("web/index.html",_.indexHtml),await k("web/styles.css",_.stylesCss),await k("web/app.js",_.appJs),x.push(`[WEB] Tạo ứng dụng Web (${L.domainLabel}) tại web/index.html`)}if(g.includes("android")){const _=await Lt(s),O=ye(L);await k("android/settings.gradle.kts",`pluginManagement {
  repositories {
    google()
    mavenCentral()
    gradlePluginPortal()
  }
}
dependencyResolutionManagement {
  repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
  repositories {
    google()
    mavenCentral()
  }
}

rootProject.name = "${b}"
include(":app")
`),await k("android/gradle.properties",`org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
`),await k("android/build.gradle.kts",`plugins {
  id("com.android.application") version "8.7.2" apply false
  id("org.jetbrains.kotlin.android") version "2.0.21" apply false
}
`),await k("android/app/build.gradle.kts",`plugins {
  id("com.android.application")
  id("org.jetbrains.kotlin.android")
}

android {
  namespace = "com.mrtsofthub.${p}"
  compileSdk = 35
  defaultConfig {
    applicationId = "com.mrtsofthub.${p}"
    minSdk = 26
    targetSdk = 35
    versionCode = 1
    versionName = "1.0.0"
  }
  compileOptions {
    sourceCompatibility = JavaVersion.VERSION_17
    targetCompatibility = JavaVersion.VERSION_17
  }
  kotlinOptions {
    jvmTarget = "17"
  }
}
`),await k("android/app/src/main/res/values/strings.xml",O.stringsXml);let w=O.manifestXml;const H=(K=y.uiSpec)==null?void 0:K.appIcon;if(H&&/^assets\/icon-[a-z0-9]+\.(png|jpg|webp)$/.test(H)){const W=h.join(u,"ui-preview",H);if(await S(W)){const R=h.join(u,"android/app/src/main/res/drawable");await v.mkdir(R,{recursive:!0});for(const dt of["png","jpg","webp"])await v.rm(h.join(R,`ic_launcher.${dt}`),{force:!0});const Y=H.split(".").pop();await v.copyFile(W,h.join(R,`ic_launcher.${Y}`)),f.push(`android/app/src/main/res/drawable/ic_launcher.${Y}`),w=w.replace("<application ",'<application android:icon="@drawable/ic_launcher" '),x.push("[ANDROID] Đã đóng gói icon ứng dụng từ ảnh Gemini.")}}if(await k("android/app/src/main/AndroidManifest.xml",w),await k(`android/app/src/main/java/com/mrtsofthub/${p}/MainActivity.kt`,O.mainActivityKt),_.androidSdk.ok){const W=_.androidSdk.path.replace(/\\/g,"\\\\");await k("android/local.properties",`sdk.dir=${W}
`)}x.push(`[ANDROID] Tạo ứng dụng Kotlin Android đầy đủ (${L.domainLabel}) tại android/app/src/main/java/com/mrtsofthub/${p}/MainActivity.kt`)}g.includes("ios")&&(await k("ios/App.swift",`import SwiftUI

@main
struct ${b}App: App {
  var body: some Scene {
    WindowGroup {
      Text("${ke(o)} — MRT SOFT HUB")
    }
  }
}
`),x.push("[IOS] Tạo mã nguồn SwiftUI tại ios/App.swift"));const J={name:o,slug:d,safeId:b,domain:L.domain,domainLabel:L.domainLabel,platforms:g,description:n||o,warrantyMonths:Number(a)||24,createdAt:(m==null?void 0:m.createdAt)||new Date().toISOString(),lastBuildAt:(m==null?void 0:m.lastBuildAt)||null,outputs:(m==null?void 0:m.outputs)||[],githubUrl:(m==null?void 0:m.githubUrl)||null,previewUrl:`/preview/${d}/`,blueprint:y,workflow:{status:"scaffolded",revision:y.revisionNumber||1,handoffs:Array.isArray(r)&&r.length>0?r:((G=m==null?void 0:m.workflow)==null?void 0:G.handoffs)||[],approvedAt:((tt=m==null?void 0:m.workflow)==null?void 0:tt.approvedAt)||null,codeRoomDeliveredAt:((et=m==null?void 0:m.workflow)==null?void 0:et.codeRoomDeliveredAt)||null}};return await k("project.meta.json",JSON.stringify(J,null,2)),await S(h.join(u,".git"))||(await A("git",["init","-b","main"],u)).ok&&(await A("git",["add","-A"],u),await A("git",["commit","-m",`feat: khởi tạo ${o} từ MRT SOFT HUB`],u),x.push("[GIT] Đã khởi tạo Git repo & tạo commit đầu tiên")),{ok:!0,slug:d,projectDir:u,filesCreated:f,previewUrl:`/preview/${d}/`,blueprint:y,meta:J,logs:x}}async function Se({slug:t,baseDir:e=B}){const{target:n,slug:a}=F(t,e),i=h.join(n,"project.meta.json");if(!await S(i))throw new Error(`Không tìm thấy dự án "${a}" trong ${n}`);const l=JSON.parse(await v.readFile(i,"utf8")),c=h.join(n,"release");await v.mkdir(c,{recursive:!0});const r=[],s=[];let o=!0;if(l.platforms.includes("windows")){const u=h.join(n,"windows"),b=`${l.safeId}.csproj`,p=h.join(c,"windows");await v.rm(p,{recursive:!0,force:!0}),await v.mkdir(p,{recursive:!0}),s.push(`[WIN] Đang biên dịch Single-File dotnet publish ${b} -c Release -r win-x64 ...`);const g=await A("dotnet",["publish",b,"-c","Release","-r","win-x64","--self-contained","false","-p:PublishSingleFile=true","-p:IncludeNativeLibrariesForSelfExtract=true","-p:DebugType=none","-p:DebugSymbols=false","-o",p,"--nologo"],u,18e4);if(g.ok){const f=h.join(p,`${l.safeId}.exe`);if(await S(f)){const x=await v.stat(f);r.push({platform:"windows",file:`release/windows/${l.safeId}.exe`,fullPath:f,sizeBytes:x.size,status:"BUILT"}),s.push(`[WIN] THÀNH CÔNG: ${f} (${Math.round(x.size/1024)} KB)`)}else o=!1,s.push("[WIN] Lỗi: Không thấy file .exe đầu ra sau khi publish.")}else o=!1,s.push(`[WIN] Lỗi biên dịch: ${g.stderr||g.stdout}`)}if(l.platforms.includes("web")){const u=h.join(n,"web"),b=h.join(c,"web"),p=await A("node",["--check","app.js"],u);p.ok?(await v.cp(u,b,{recursive:!0}),r.push({platform:"web",file:"release/web/index.html",fullPath:h.join(b,"index.html"),sizeBytes:0,status:"BUILT"}),s.push(`[WEB] THÀNH CÔNG: Đã kiểm tra & đóng gói web tại ${b}`)):(o=!1,s.push(`[WEB] Lỗi cú pháp JS: ${p.stderr}`))}if(l.platforms.includes("android")){const u=h.join(n,"android"),b=h.join(u,"app","src","main","AndroidManifest.xml");if(await S(b)){const p=process.platform==="win32"?"gradlew.bat":"gradlew",g=h.join(u,p),x=await S(g)?g:await St(),m=await Lt(e);if(x&&m.androidSdk.ok){const C=m.androidSdk.path.replace(/\\/g,"\\\\"),y=h.join(u,"local.properties");await S(y)||await v.writeFile(y,`sdk.dir=${C}
`,"utf8"),s.push(`[ANDROID] Đang biên dịch APK bằng Gradle (${h.basename(x)})...`);const P=await A(x,["assembleDebug","--no-daemon"],u,24e4),T=h.join(u,"app","build","outputs","apk","debug","app-debug.apk");if(P.ok&&await S(T)){const E=h.join(c,"android");await v.mkdir(E,{recursive:!0});const L=`${l.safeId}-debug.apk`,M=h.join(E,L);await v.copyFile(T,M);const k=await v.stat(M);r.push({platform:"android",file:`release/android/${L}`,fullPath:M,sizeBytes:k.size,status:"BUILT"}),s.push(`[ANDROID] THÀNH CÔNG: ${M} (${Math.round(k.size/1024)} KB)`)}else o=!1,s.push(`[ANDROID] Lỗi biên dịch Gradle: ${P.stderr||P.stdout}`)}else r.push({platform:"android",file:"android/app/src/main/AndroidManifest.xml",fullPath:u,sizeBytes:0,status:"SOURCE_READY"}),s.push(`[ANDROID] Chưa tìm thấy Gradle/SDK hoàn chỉnh; mã nguồn Kotlin sẵn sàng mở bằng Android Studio tại ${u}`)}}const d=r.map(u=>u.platform==="web"&&u.status==="BUILT"?{...u,testUrl:`/preview/${a}/`}:u.status==="BUILT"?{...u,testUrl:`/api/factory/download?slug=${encodeURIComponent(a)}&file=${encodeURIComponent(u.file)}`}:u);return l.lastBuildAt=new Date().toISOString(),l.outputs=d,l.previewUrl=`/preview/${a}/`,l.workflow={...l.workflow||{},status:o?"awaiting_review":"build_error",lastBuildAt:l.lastBuildAt},await v.writeFile(i,JSON.stringify(l,null,2),"utf8"),await v.writeFile(h.join(n,"docs","BUILD_REPORT.md"),`# Báo cáo Build — ${l.name}

- **Thời gian**: ${l.lastBuildAt}
- **Kết quả**: ${o?"THÀNH CÔNG":"CÓ LỖI"}

## Sản phẩm đầu ra
`+d.map(u=>`- **${u.platform.toUpperCase()}**: \`${u.file}\` (${u.status})${u.testUrl?` — Test: \`${u.testUrl}\``:""}`).join(`
`)+`

## Logs
\`\`\`
${s.join(`
`)}
\`\`\`
`,"utf8"),{ok:o,slug:a,projectDir:n,releaseDir:c,previewUrl:`/preview/${a}/`,blueprint:l.blueprint||null,outputs:d,logs:s,meta:l}}async function Ne({slug:t,baseDir:e=B,visibility:n="private",repoName:a=null}){kt();const{target:i,slug:l}=F(t,e),c=h.join(i,"project.meta.json");if(!await S(c))throw new Error(`Không tìm thấy dự án "${l}"`);const r=JSON.parse(await v.readFile(c,"utf8")),s=[],o=ct(a||l),d=n==="public"?"--public":"--private";await S(h.join(i,".git"))||await A("git",["init","-b","main"],i),await A("git",["add","-A"],i),(await A("git",["status","--porcelain"],i)).stdout&&await A("git",["commit","-m",`chore: cập nhật build ${r.name}`],i);const b=await A("git",["remote","get-url","origin"],i);let p=r.githubUrl;if(b.ok){s.push("[GITHUB] Đang push lên origin main...");const f=await A("git",["push","-u","origin","main"],i,12e4);if(!f.ok)throw new Error(`Git push lỗi: ${f.stderr||f.stdout}`);s.push("[GITHUB] Push cập nhật thành công!")}else{s.push(`[GITHUB] Đang tạo repo "${o}" (${n}) và đẩy code...`);const f=await A("gh",["repo","create",o,d,"--source=.","--remote=origin","--push"],i,12e4);if(!f.ok)throw new Error(`Không thể đẩy lên GitHub: ${f.stderr||f.stdout}`);s.push(f.stdout||"[GITHUB] Đã tạo repo và push thành công!")}const g=await A("gh",["repo","view","--json","url","-q",".url"],i);return g.ok&&g.stdout&&(p=g.stdout.trim()),r.githubUrl=p,await v.writeFile(c,JSON.stringify(r,null,2),"utf8"),{ok:!0,slug:l,githubUrl:p,logs:s,meta:r}}async function Ie({slug:t,baseDir:e=B}){const{target:n}=F(t,e);if(!await S(n))throw new Error("Thư mục dự án chưa tồn tại.");return process.platform==="win32"&&nt("explorer.exe"),{ok:!0,projectDir:n}}async function Fe({slug:t,relFile:e,baseDir:n=B}){const{target:a}=F(t,n),i=h.resolve(a,"release"),l=String(e||"").replace(/\\/g,"/").replace(/^\/+/,""),c=h.resolve(a,l);if(!c.startsWith(i+h.sep)&&c!==i)throw new Error("Đường dẫn file phát hành không hợp lệ.");if(!await S(c))throw new Error(`Không tìm thấy file phát hành: ${l}`);const r=await v.stat(c);if(!r.isFile())throw new Error("Mục được chọn không phải là tệp tin.");return{fullPath:c,fileName:h.basename(c),sizeBytes:r.size}}async function Me({slug:t,platform:e,baseDir:n=B}){const{target:a,slug:i}=F(t,n),l=h.join(a,"project.meta.json");if(!await S(l))throw new Error(`Không tìm thấy dự án "${i}".`);const r=JSON.parse(await v.readFile(l,"utf8")).outputs||[],s=(e?r.find(d=>d.platform===e):null)||r.find(d=>d.status==="BUILT")||r[0];if(!s)throw new Error("Dự án chưa có sản phẩm build để chạy thử. Hãy bấm Build Thật trước.");const o=h.resolve(a,s.file);if(!o.startsWith(a+h.sep))throw new Error("Đường dẫn file test không hợp lệ.");if(s.platform==="web"){if(!await S(o))throw new Error("Chưa thấy bản build Web tại release/web/index.html.");return{ok:!0,action:"open_url",platform:"web",testUrl:`/preview/${i}/`,fullPath:o,message:`Mở đường dẫn Web preview: /preview/${i}/`}}if(s.platform==="windows"){if(!await S(o))throw new Error(`Không tìm thấy file .exe tại ${o}`);return nt(o,[],{cwd:h.dirname(o)}),{ok:!0,action:"launched_exe",platform:"windows",fullPath:o,message:`Đã khởi chạy trực tiếp ${h.basename(o)} để test.`}}if(s.platform==="android"&&s.status==="BUILT"&&await S(o)){const d=await A("adb",["devices"],a,8e3);return d.ok&&d.stdout.split(/\r?\n/).some(b=>/\tdevice$/i.test(b.trim()))&&(await A("adb",["install","-r",o],a,45e3)).ok?{ok:!0,action:"installed_adb",platform:"android",fullPath:o,message:`Đã cài trực tiếp ${h.basename(o)} lên thiết bị Android qua ADB!`}:(process.platform==="win32"&&nt("explorer.exe"),{ok:!0,action:"revealed_apk",platform:"android",fullPath:o,message:`Chưa thấy thiết bị ADB kết nối — đã mở Explorer chọn sẵn file ${h.basename(o)} để cài/test.`})}return process.platform==="win32"&&nt("explorer.exe"),{ok:!0,action:"opened_folder",platform:s.platform,fullPath:a,message:`Đã mở thư mục dự án tại ${a}`}}async function $e(t=B){const e=h.resolve(t);if(!await S(e))return[];const n=await v.readdir(e,{withFileTypes:!0}),a=[];for(const i of n){if(!i.isDirectory())continue;const l=h.join(e,i.name,"project.meta.json");if(await S(l))try{const c=JSON.parse(await v.readFile(l,"utf8")),r=(c.outputs||[]).map(s=>s.status==="BUILT"&&!s.testUrl?s.platform==="web"?{...s,testUrl:`/preview/${c.slug||i.name}/`}:{...s,testUrl:`/api/factory/download?slug=${encodeURIComponent(c.slug||i.name)}&file=${encodeURIComponent(s.file)}`}:s);a.push({...c,outputs:r,projectDir:h.join(e,i.name)})}catch{}}return a.sort((i,l)=>String(l.createdAt).localeCompare(String(i.createdAt)))}async function Oe({repo:t="nguyenthanhmrt/mrt-soft-hub",branch:e="main",appName:n="MRT Cloud App",slug:a="",platforms:i="android,windows,web",description:l="",warrantyMonths:c=24,buildId:r=""}={}){kt();const s=String(t||"").trim().replace(/^https?:\/\/github\.com\//i,"").replace(/\.git$/i,"").replace(/^\/+|\/+$/g,""),o=String(e||"main").trim()||"main",d=String(n||"MRT Cloud App").trim().slice(0,80)||"MRT Cloud App",u=(String(a||"").trim().toLowerCase()||ct(d)).slice(0,36),b=String(r||Date.now().toString(36)).trim().toLowerCase(),p=y=>{const P=new Error(y);return P.statusCode=400,P};if(!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(s))throw p(`Repo GitHub không hợp lệ: "${t}" (dạng chuẩn: owner/repo).`);if(!/^[A-Za-z0-9._/-]+$/.test(o))throw p(`Nhánh Git không hợp lệ: "${e}".`);if(!/^[a-z0-9-]+$/.test(u))throw p(`Slug dự án không hợp lệ: "${u}".`);if(!/^[a-z0-9_-]+$/.test(b))throw p(`Mã build_id không hợp lệ: "${r}".`);const f=(Array.isArray(i)?i:String(i||"android,windows,web").split(",")).map(y=>String(y).trim().toLowerCase()).filter(y=>["android","windows","web"].includes(y)).join(",")||"android,windows,web",x=String(l||d).slice(0,500),m=String(Number(c)||24),C=await A("gh",["workflow","run","cloud-build.yml","-R",s,"--ref",o,"-f",`app_name=${d}`,"-f",`slug=${u}`,"-f",`platforms=${f}`,"-f",`description=${x}`,"-f",`warranty_months=${m}`,"-f",`build_id=${b}`],process.cwd(),3e4);if(!C.ok)throw new Error(C.stderr||C.stdout||"Không thể chạy gh workflow run trên PC Local.");return{ok:!0,via:"local-gh",repo:s,branch:o,slug:u,buildId:b}}async function mt(t,e={}){const n=String(e.slug||h.basename(t)).replace(/[^a-z0-9]/g,"").slice(0,20)||"mrtapp",a=[{rel:"ui-preview/index.html",platform:"ui",language:"html"},{rel:`android/app/src/main/java/com/mrtsofthub/${n}/MainActivity.kt`,platform:"android",language:"kotlin"},{rel:"windows/MainForm.cs",platform:"windows",language:"csharp"},{rel:"windows/Program.cs",platform:"windows",language:"csharp"},{rel:"web/index.html",platform:"web",language:"html"},{rel:"web/app.js",platform:"web",language:"javascript"},{rel:"docs/PROGRAMMING_PLAN.md",platform:"docs",language:"markdown"},{rel:"docs/LEADER_HANDOFF.md",platform:"docs",language:"markdown"},{rel:"ANTIGRAVITY_BRIEF.md",platform:"docs",language:"markdown"}],i=[];for(const l of a){const c=h.join(t,l.rel);if(await S(c))try{const r=await v.readFile(c,"utf8"),s=r.length>16e3?r.slice(0,16e3)+`
// ... (truncated for preview)`:r,o=r.split(/\r?\n/),d=o.slice(0,24).join(`
`);i.push({path:l.rel,platform:l.platform,language:l.language,lineCount:o.length,excerpt:d,content:s})}catch{}}return i}async function Re({slug:t,baseDir:e=B}){const{target:n,slug:a}=F(t,e),i=h.join(n,"project.meta.json");if(!await S(i))throw new Error(`Không tìm thấy dự án "${a}" trong ${n}`);const l=JSON.parse(await v.readFile(i,"utf8")),c=h.join(n,"ui-preview","index.html");if(!await S(c)){const s=l.blueprint||await Z({name:l.name,description:l.description||l.name,platforms:l.platforms||["android","windows"],warrantyMonths:l.warrantyMonths||24}),o=st({name:l.name,slug:a,safeId:l.safeId||ht(a),pkgSlug:a.replace(/[^a-z0-9]/g,"").slice(0,20)||"mrtapp",description:l.description||l.name,platforms:l.platforms||["android","windows"],warrantyMonths:l.warrantyMonths||24,blueprint:s});await v.mkdir(h.join(n,"ui-preview"),{recursive:!0}),await v.writeFile(c,gt(o,s),"utf8"),l.blueprint=s,l.previewUrl=`/preview/${a}/`,await v.writeFile(i,JSON.stringify(l,null,2),"utf8")}const r=await mt(n,l);return{ok:!0,slug:a,projectDir:n,previewUrl:`/preview/${a}/`,blueprint:l.blueprint||null,meta:l,files:r}}async function Ge({slug:t,feedback:e="",geminiApiKey:n="",handoffs:a=[],baseDir:i=B}){var m;const l=String(e||"").trim();if(!l)throw new Error("Vui lòng nhập nội dung góp ý để AI Agent chỉnh sửa.");const{target:c,slug:r}=F(t,i),s=h.join(c,"project.meta.json");if(!await S(s))throw new Error(`Không tìm thấy dự án "${r}" trong ${c}`);const o=JSON.parse(await v.readFile(s,"utf8")),d=o.blueprint||null;let u;if(l===Le&&d){const C=(Number(d.revisionNumber)||1)+1,y="Đồng bộ thiết kế mới nhất & chỉ thị của các AI Agent vào mã nguồn";u={...d,revisionNumber:C,revision:C,revisionSummary:y,revisedByAgents:["AGENT-UX-03 Quốc Anh (UX/UI)","AGENT-AND-10 Phúc Thịnh (Android)","AGENT-WIN-11 Bảo Long (Windows)"],revisionHistory:[...d.revisionHistory||[],{revision:C,at:new Date().toISOString(),note:y,summary:y,agents:["Quốc Anh","Phúc Thịnh","Bảo Long"]}]}}else{u=await Z({name:o.name,description:o.description||o.name,platforms:o.platforms||["android","windows"],warrantyMonths:o.warrantyMonths||24,revisionNote:l,previousBlueprint:d,geminiApiKey:n}),u.agentDirectives=(d==null?void 0:d.agentDirectives)||[];const C=((d==null?void 0:d.agentDirectives)||[]).map(y=>`[Chỉ thị ${y.agent} • ${y.role}] ${y.prompt}`);u.programmingDirection=[...u.programmingDirection||[],...C].slice(-20),u.requirementTrace=[...u.requirementTrace||[],...((d==null?void 0:d.requirementTrace)||[]).filter(y=>String(y.id).startsWith("ba-"))]}const b=`
## Phiên bản v${u.revisionNumber} — ${new Date().toISOString()}
- **Yêu cầu chỉnh sửa**: ${l}
- **AI Agent thực hiện**: ${(u.revisedByAgents||[]).join(", ")}
- **Thay đổi áp dụng**: ${u.revisionSummary}
`;await v.mkdir(h.join(c,"docs"),{recursive:!0}),await v.appendFile(h.join(c,"docs","REVISION_LOG.md"),b,"utf8");const p=Array.isArray(a)&&a.length>0?a:((m=o.workflow)==null?void 0:m.handoffs)||[],g=await ut({name:o.name,platforms:o.platforms||["android","windows"],description:o.description||o.name,warrantyMonths:o.warrantyMonths||24,slugOverride:r,geminiApiKey:n,blueprint:u,handoffs:p,baseDir:i}),f=await Se({slug:r,baseDir:i}),x=await mt(c,f.meta);return{ok:f.ok,slug:r,projectDir:c,blueprint:u,buildResult:f,previewUrl:`/preview/${r}/?rev=${u.revisionNumber}&t=${Date.now()}`,files:x,logs:[`[AI-REVISE] Đã áp dụng chỉnh sửa v${u.revisionNumber}: ${u.revisionSummary}`,...g.logs||[],...f.logs||[]],meta:f.meta}}async function He({slug:t,handoffs:e=[],baseDir:n=B}){var g,f,x,m,C;const{target:a,slug:i}=F(t,n),l=h.join(a,"project.meta.json");if(!await S(l))throw new Error(`Không tìm thấy dự án "${i}" trong ${a}`);const c=JSON.parse(await v.readFile(l,"utf8")),r=c.blueprint||{},s=await mt(a,c),o=new Date().toISOString(),d=Number(r.revisionNumber||((g=c.workflow)==null?void 0:g.revision)||1),u=`Hãy đọc docs/LEADER_HANDOFF.md, docs/PROGRAMMING_PLAN.md và mã nguồn trong "${a}". Dự án "${c.name}" (v${d}) đã được nghiệm thu giao diện & đóng gói cho ${(c.platforms||[]).join(", ")}. Tiếp tục phát triển chi tiết nghiệp vụ, kết nối dữ liệu và hoàn thiện test tự động trong Phòng Code.`,b={projectName:c.name,slug:i,domain:c.domain,domainLabel:c.domainLabel,revision:d,approvedAt:o,previewUrl:`/preview/${i}/`,theme:((f=r.uiSpec)==null?void 0:f.theme)||"dark",accentColor:((x=r.uiSpec)==null?void 0:x.accentColor)||"#38bdf8",programmingDirection:r.programmingDirection||[],uiScreens:((m=r.uiSpec)==null?void 0:m.screens)||[],outputs:c.outputs||[],files:s.map(y=>({path:y.path,platform:y.platform,language:y.language,lineCount:y.lineCount,excerpt:y.excerpt})),antigravityPrompt:u};await v.mkdir(h.join(a,"docs"),{recursive:!0}),await v.writeFile(h.join(a,"docs","CODE_ROOM_BUNDLE.json"),JSON.stringify(b,null,2),"utf8");const p=`# Hồ Sơ Tổng Hợp Leader MRT → Phòng Code

- **Dự án**: ${c.name} (\`${i}\`)
- **Phiên bản nghiệm thu**: v${d}
- **Thời gian bàn giao vào Phòng Code**: ${o}
- **Giao diện đã duyệt**: \`ui-preview/index.html\` (${b.theme}, accent ${b.accentColor})

## Hướng lập trình đã chốt
${(b.programmingDirection||[]).map((y,P)=>`${P+1}. ${y}`).join(`
`)}

## Tệp mã nguồn bàn giao cho Phòng Code
${s.map(y=>`- \`${y.path}\` (${y.platform.toUpperCase()}, ${y.lineCount} dòng)`).join(`
`)}

## Prompt tiếp tục code trên Antigravity
> ${u}
`;return await v.writeFile(h.join(a,"docs","LEADER_HANDOFF.md"),p,"utf8"),Array.isArray(e)&&e.length>0&&await v.writeFile(h.join(a,"docs","HANDOFF_TIMELINE.md"),Pt(c.name,e),"utf8"),await v.writeFile(h.join(a,"ANTIGRAVITY_BRIEF.md"),`# Antigravity Development Brief — ${c.name} (Đã nghiệm thu v${d})

Leader MRT đã tổng hợp giao diện & mã nguồn vào **Phòng Code** lúc ${o}.

## Prompt tiếp tục code trên Antigravity

> ${u}
`,"utf8"),c.workflow={...c.workflow||{},status:"code_room_ready",revision:d,approvedAt:o,codeRoomDeliveredAt:o,handoffs:Array.isArray(e)&&e.length>0?e:((C=c.workflow)==null?void 0:C.handoffs)||[]},await v.writeFile(l,JSON.stringify(c,null,2),"utf8"),await S(h.join(a,".git"))&&(await A("git",["add","-A"],a),(await A("git",["status","--porcelain"],a)).stdout&&await A("git",["commit","-m",`chore: Leader MRT tổng hợp v${d} vào Phòng Code`],a)),{ok:!0,slug:i,projectDir:a,bundle:b,antigravityPrompt:u,files:s,meta:c,logs:[`[LEADER-MRT] Đã tổng hợp giao diện v${d} + ${s.length} tệp mã nguồn vào Phòng Code.`,"[CODE-ROOM] Đã lưu docs/LEADER_HANDOFF.md & docs/CODE_ROOM_BUNDLE.json."]}}async function je({slug:t,baseDir:e=B}){const{target:n,slug:a}=F(t,e);if(!await S(n))throw new Error(`Thư mục dự án "${a}" chưa tồn tại.`);let i={};const l=h.join(n,"project.meta.json");if(await S(l))try{i=JSON.parse(await v.readFile(l,"utf8"))}catch{i={}}const c=`Hãy mở thư mục "${n}", đọc docs/LEADER_HANDOFF.md và docs/PROGRAMMING_PLAN.md, sau đó tiếp tục phát triển mã nguồn cho "${i.name||a}" trên các nền tảng ${(i.platforms||["android","windows"]).join(", ")}.`,r=await Tt();if(!r)return{ok:!0,launched:!1,executable:"",projectDir:n,antigravityPrompt:c,message:"Không tìm thấy CLI/App Antigravity IDE trên máy — hãy mở thư mục dự án thủ công và dán prompt."};try{const s=process.platform==="win32"&&/\.(bat|cmd)$/i.test(r);return nt(s?"cmd.exe":r,s?["/c",r,n]:[n],{cwd:n,detached:!0,stdio:"ignore",windowsHide:!1}).unref(),{ok:!0,launched:!0,executable:r,projectDir:n,antigravityPrompt:c,message:`Đã mở dự án "${i.name||a}" trong Antigravity IDE (${h.basename(r)})!`}}catch(s){return{ok:!0,launched:!1,executable:r,projectDir:n,antigravityPrompt:c,message:`Không thể khởi chạy tự động Antigravity (${s.message}) — đã chuẩn bị sẵn prompt để copy.`}}}const Te={"AGENT-BA-02":{name:"Minh Thư",role:"Business Analyst",station:1},"AGENT-ARC-04":{name:"Huy Hoàng",role:"Solution Architect",station:3},"AGENT-UX-03":{name:"Quốc Anh",role:"UX/UI Designer",station:2},"AGENT-TL-05":{name:"Tuấn Kiệt",role:"Tech Lead",station:4},"AGENT-AND-10":{name:"Phúc Thịnh",role:"Android Lead",station:9},"AGENT-WIN-11":{name:"Bảo Long",role:"Windows Lead",station:10},"AGENT-BE-12":{name:"Linh Trần",role:"Backend / Core",station:11},"AGENT-QA-13":{name:"Khang Đỗ",role:"QA Lead",station:12}},_t=`
## Chỉ thị bổ sung từ AI Agent`,Le="__SYNC_DESIGN__";function Dt(t){const e=(t==null?void 0:t.agentDirectives)||[];if(!e.length)return"";const n=e.map((a,i)=>{var l;return`${i+1}. **${a.agent}** (${a.role}) — ${a.prompt}${(l=a.changes)!=null&&l.length?`
   - ${a.changes.join(`
   - `)}`:""}`}).join(`
`);return`${_t}
Các chỉ thị dưới đây do người dùng giao riêng cho từng AI Agent; hãy tuân thủ khi tiếp tục code:

${n}
`}function V(t){const e=new Error(t);return e.statusCode=400,e}async function lt({slug:t,agentId:e,prompt:n,parseText:a="",maxLen:i=600,mutate:l=null,skipParse:c=!1,baseDir:r=B}){const s=String(n||"").trim().slice(0,i);if(!s)throw V("Prompt trống — hãy nhập yêu cầu cho AI Agent.");const o=Te[e];if(!o)throw V(`AI Agent không tồn tại: ${e}`);const{target:d,slug:u}=F(t,r),b=h.join(d,"project.meta.json");if(!await S(b))throw new Error(`Không tìm thấy dự án "${u}".`);const p=JSON.parse(await v.readFile(b,"utf8")),g=p.blueprint;if(!g)throw new Error("Dự án chưa có bản phân tích AI — hãy chạy quy trình trước.");const f=Array.isArray(p.platforms)&&p.platforms.length?p.platforms:["android","windows"],x={at:new Date().toISOString(),agentId:e,agent:o.name,role:o.role,prompt:s,changes:[]};if(e==="AGENT-UX-03"){if(!c){const L=Ct(String(a||s).slice(0,8e3),g,f);g.uiSpec=L.uiSpec,x.changes=L.changesApplied}g.theme=g.uiSpec.theme,g.accentColor=g.uiSpec.accentColor}else e==="AGENT-BA-02"?(p.description=`${p.description} | ${s}`.slice(0,1500),g.requirementTrace=[...g.requirementTrace||[],{id:`ba-${Date.now().toString(36)}`,label:s,screen:"Chờ đội phát triển triển khai"}],x.changes=["Bổ sung yêu cầu nghiệp vụ vào đặc tả và ma trận truy vết"]):x.changes=[`Ghi nhận chỉ thị cho ${o.name} (${o.role}) vào kế hoạch lập trình và brief Antigravity`];typeof l=="function"&&l(g,x),g.agentDirectives=[...g.agentDirectives||[],x].slice(-40);const m=`[Chỉ thị ${o.name} • ${o.role}] ${s}`;g.programmingDirection=[...g.programmingDirection||[],m].slice(-20);const C=st({name:p.name,slug:p.slug||u,safeId:p.safeId||ht(u),pkgSlug:u.replace(/[^a-z0-9]/g,"").slice(0,20)||"mrtapp",description:p.description,platforms:f,warrantyMonths:p.warrantyMonths,blueprint:g});C.domain=g.domain||C.domain,C.domainLabel=g.domainLabel||C.domainLabel;const y=gt(C,g);await v.mkdir(h.join(d,"ui-preview"),{recursive:!0}),await v.writeFile(h.join(d,"ui-preview","index.html"),y,"utf8"),await v.mkdir(h.join(d,"docs"),{recursive:!0}),await v.writeFile(h.join(d,"docs","PROGRAMMING_PLAN.md"),At(p.name,g,f),"utf8");const P=h.join(d,"ANTIGRAVITY_BRIEF.md");let T=await S(P)?await v.readFile(P,"utf8"):`# Antigravity Development Brief — ${p.name}
`;const E=T.indexOf(_t);return E>=0&&(T=T.slice(0,E)),T=`${T.trimEnd()}
${Dt(g)}`,await v.writeFile(P,T,"utf8"),p.blueprint=g,p.previewUrl=`/preview/${u}/`,await v.writeFile(b,JSON.stringify(p,null,2),"utf8"),{ok:!0,slug:u,agentId:e,agent:o.name,entry:x,changes:x.changes,blueprint:g,previewHtml:y,previewUrl:`/preview/${u}/`,meta:p}}const Ae=["android","windows","web","ios"];async function Ve({mode:t="design",slug:e="",name:n="",platforms:a=["android","windows"],prompt:i="",agentId:l="AGENT-UX-03",warrantyMonths:c=24,geminiApiKey:r="",baseDir:s=B}){const o=String(i||"").trim().slice(0,8e3);if(!o)throw V("Prompt trống — hãy gõ hoặc dán prompt vào Studio.");const d=o.replace(/\s+/g," ").slice(0,1500);if(t==="new"){const E=o.split(/\r?\n/).map(G=>G.trim()).find(Boolean)||"Ứng dụng từ Studio",L=(String(n||"").trim()||E.replace(/^[#>*\-\s]+/,"").slice(0,60)).trim()||"MRT Studio App",M=(Array.isArray(a)?a:[]).filter(G=>Ae.includes(G)),k=M.length?M:["android","windows"],$=await Z({name:L,description:d,platforms:k,warrantyMonths:c,geminiApiKey:r}),I=Ct(o,$,k),J=I.changesApplied.some(G=>!G.startsWith("Ghi nhận yêu cầu tùy biến"));J&&($.uiSpec=I.uiSpec);const z=await ut({name:L,description:d,platforms:k,warrantyMonths:c,blueprint:$,baseDir:s}),K=await v.readFile(h.join(z.projectDir,"ui-preview","index.html"),"utf8");return{ok:!0,mode:t,slug:z.slug,blueprint:z.blueprint,previewHtml:K,previewUrl:z.previewUrl,meta:z.meta,changes:[`Tạo dự án "${L}" từ prompt (${o.length} ký tự) • ${$.domainLabel}`,`Phân tích ${$.uiSpec.screens.length} màn hình: ${$.uiSpec.screens.join(" • ")}`,...J?I.changesApplied:[]]}}if(!e)throw V('Chưa chọn dự án — hãy chọn dự án hoặc dùng "Tạo app mới từ prompt".');if(t==="design")return lt({slug:e,agentId:"AGENT-UX-03",prompt:o,parseText:o,maxLen:1200,baseDir:s});if(t==="agent")return lt({slug:e,agentId:l,prompt:o,parseText:o,maxLen:1200,baseDir:s});if(t!=="requirements")throw V(`Chế độ Studio không hợp lệ: ${t}`);const{target:u,slug:b}=F(e,s),p=h.join(u,"project.meta.json");if(!await S(p))throw new Error(`Không tìm thấy dự án "${b}".`);const g=JSON.parse(await v.readFile(p,"utf8")),f=g.blueprint||{},x=Array.isArray(g.platforms)&&g.platforms.length?g.platforms:["android","windows"],m=await Z({name:g.name,description:d,platforms:x,warrantyMonths:g.warrantyMonths||24,geminiApiKey:r}),C=f.uiSpec||{};m.uiSpec={...m.uiSpec,theme:C.theme||m.uiSpec.theme,accentColor:C.accentColor||m.uiSpec.accentColor,layoutMode:C.layoutMode||m.uiSpec.layoutMode,radius:C.radius||m.uiSpec.radius,keySize:C.keySize||m.uiSpec.keySize,appIcon:C.appIcon||""},m.agentDirectives=f.agentDirectives||[],m.programmingDirection=[...m.programmingDirection||[],...m.agentDirectives.map(E=>`[Chỉ thị ${E.agent} • ${E.role}] ${E.prompt}`)].slice(-20);const y=(Number(f.revisionNumber)||1)+1;m.revisionNumber=y,m.revision=y,m.revisionSummary="Thay yêu cầu nghiệp vụ bằng prompt dán từ AI (giữ thiết kế đã duyệt)",m.revisionHistory=[...f.revisionHistory||[],{revision:y,at:new Date().toISOString(),note:m.revisionSummary,summary:m.revisionSummary,agents:["Minh Thư","Huy Hoàng"]}];const P=await ut({name:g.name,description:d,platforms:x,warrantyMonths:g.warrantyMonths||24,slugOverride:b,blueprint:m,baseDir:s}),T=await v.readFile(h.join(u,"ui-preview","index.html"),"utf8");return{ok:!0,mode:t,slug:b,blueprint:P.blueprint,previewHtml:T,previewUrl:P.previewUrl,meta:P.meta,changes:[m.revisionSummary,`Màn hình mới: ${m.uiSpec.screens.join(" • ")}`]}}async function ze({slug:t,request:e,apiKey:n="",model:a="",baseDir:i=B}){const l=String(e||"").trim().slice(0,1200);if(!l)throw V("Hãy mô tả phong cách/giao diện bạn muốn để Gemini thiết kế.");if(!t)throw V("Chưa chọn dự án — hãy chọn dự án trước khi nhờ Gemini thiết kế.");const{target:c}=F(t,i),r=h.join(c,"project.meta.json");if(!await S(r))throw new Error(`Không tìm thấy dự án "${t}".`);const s=JSON.parse(await v.readFile(r,"utf8"));if(!s.blueprint)throw new Error("Dự án chưa có bản phân tích AI.");const o=await Et({request:l,blueprint:s.blueprint,apiKey:n,model:a}),d=await lt({slug:t,agentId:"AGENT-UX-03",prompt:`[Gemini] ${l}`,parseText:o.parsePrompt,maxLen:1200,baseDir:i});return d.gemini={summary:o.summary,theme:o.theme,accentColor:o.accent,radius:o.radius,keySize:o.keySize,layoutMode:o.layoutMode},d.changes=[`Gemini: ${o.summary}`,...d.changes||[]],d}const Pe={"image/png":"png","image/jpeg":"jpg","image/webp":"webp"};function _e(t){return t.length>8&&t[0]===137&&t[1]===80&&t[2]===78&&t[3]===71?"image/png":t.length>3&&t[0]===255&&t[1]===216?"image/jpeg":t.length>12&&t.slice(0,4).toString()==="RIFF"&&t.slice(8,12).toString()==="WEBP"?"image/webp":""}async function Ue({slug:t,data:e,baseDir:n=B}){const a=Buffer.from(String(e||"").replace(/^data:[^,]+,/,""),"base64");if(!a.length)throw V("Ảnh rỗng.");if(a.length>8*1024*1024)throw V("Ảnh quá lớn (tối đa 8MB).");const i=_e(a);if(!i)throw V("Chỉ nhận ảnh PNG, JPEG hoặc WebP.");const{target:l,slug:c}=F(t,n);if(!await S(h.join(l,"project.meta.json")))throw new Error(`Không tìm thấy dự án "${c}".`);const r=h.join(l,"ui-preview","assets");await v.mkdir(r,{recursive:!0});for(const u of await v.readdir(r))/^icon-/.test(u)&&await v.rm(h.join(r,u),{force:!0});const s=`icon-${Date.now().toString(36)}.${Pe[i]}`;await v.writeFile(h.join(r,s),a);const o=`assets/${s}`,d=await lt({slug:c,agentId:"AGENT-UX-03",prompt:"Dùng ảnh do Gemini tạo làm icon ứng dụng",skipParse:!0,baseDir:n,mutate:(u,b)=>{u.uiSpec={...u.uiSpec,appIcon:o},b.changes=["Đặt icon ứng dụng bằng ảnh Gemini (hiện trong giao diện và đóng gói vào bản Android khi build)"]}});return d.icon={path:o,bytes:a.length,mime:i},d}async function We({slug:t="",includeProject:e=!1,baseDir:n=B,...a}){let i="";if(e&&t)try{const{target:l}=F(t,n),c=JSON.parse(await v.readFile(h.join(l,"project.meta.json"),"utf8")),r=c.blueprint||{},s=r.uiSpec||{};i=[`Tên ứng dụng: ${c.name}`,`Loại: ${r.domainLabel||c.domainLabel||""} • Nền tảng: ${(c.platforms||[]).join(", ")}`,`Màn hình: ${(s.screens||[]).join(" | ")}`,`Thiết kế hiện tại: nền ${s.theme||"dark"}, màu nhấn ${s.accentColor||""}, bo góc ${s.radius||"soft"}, cỡ chữ phím ${s.keySize||18}px, bố cục ${s.layoutMode||"standard"}`,`Yêu cầu gốc: ${String(c.description||"").slice(0,400)}`,...(r.agentDirectives||[]).slice(-4).map(o=>`Chỉ thị ${o.agent}: ${String(o.prompt).slice(0,120)}`)].join(`
`)}catch{}return Bt({...a,context:i})}export{Te as AGENT_ROSTER,B as DEFAULT_PROJECTS_DIR,rt as LOCAL_ONLY,Be as analyzeProjectRequirement,lt as applyAgentPrompt,ze as applyGeminiDesign,Ve as applyStudioPrompt,Se as buildProject,He as consolidateToCodeRoom,Oe as dispatchCloudBuildViaGh,We as geminiChat,Ke as geminiConfigured,Xe as generateGeminiBrief,Qe as generateGeminiImage,Re as getProjectCodeBundle,Lt as getToolchainStatus,Me as launchProjectTest,Ye as listGeminiModels,$e as listProjects,Ie as openProjectFolder,je as openProjectInAntigravity,Ne as pushProjectToGithub,Fe as resolveReleaseFilePath,Ge as reviseProject,Ue as saveProjectIcon,ut as scaffoldProject,Ze as testGemini};
