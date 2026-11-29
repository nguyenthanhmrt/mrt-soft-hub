// Thẻ "AI Pro — Nhận dạng giọng nói" trong hub: xem trạng thái, mở/đóng VoiceAI Assistant Ultra (Tauri).
const API = '/api/voice';

async function call(path, method = 'GET') {
  const res = await fetch(`${API}/${path}`, {
    method,
    headers: method === 'POST' ? { 'Content-Type': 'application/json' } : undefined,
    body: method === 'POST' ? '{}' : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.ok === false) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

export function initAiProCard() {
  let tries = 0;
  const timer = setInterval(() => {
    const anchor = document.getElementById('local-only-card');
    if (!anchor && ++tries < 40) return;
    clearInterval(timer);
    if (!anchor || document.getElementById('aipro-card')) return;

    const card = document.createElement('div');
    card.id = 'aipro-card';
    card.className = 'voice-gemini-card';
    card.innerHTML = `
      <div class="voice-conn-head">
        <span class="field-label">🎙 HỆ THỐNG GIỌNG NÓI · CIT VOICE + AI PRO</span>
        <span id="aipro-badge" class="voice-status-badge loading">◐ ĐANG KIỂM TRA…</span>
      </div>
      <div style="font-size:11px;margin:4px 0;display:flex;justify-content:space-between"><span>🔊 Cit Voice (đọc)</span><span id="cit-badge" class="voice-status-badge loading">…</span></div>
      <div style="font-size:11px;margin:4px 0;display:flex;justify-content:space-between"><span>🎙 AI Pro (nghe &amp; điều khiển)</span></div>
      <div id="aipro-info" style="font-size:11px;opacity:.8;margin:4px 0"></div>
      <div class="voice-url-row" style="display:flex;gap:6px">
        <button id="aipro-launch" class="btn-mini" type="button">▶ Mở AI Pro</button>
        <button id="aipro-stop" class="btn-mini" type="button">■ Đóng</button>
        <button id="both-launch" class="btn-mini" type="button">⚡ Bật cả hai</button>
        <button id="aipro-refresh" class="btn-mini" type="button">⟳</button>
      </div>`;
    anchor.insertAdjacentElement('afterend', card);

    const $ = (id) => card.querySelector('#' + id);
    const badge = $('aipro-badge');
    const info = $('aipro-info');
    const set = (cls, text) => {
      badge.className = `voice-status-badge ${cls}`;
      badge.textContent = text;
    };
    const render = (s) => {
      if (!s.installed) set('offline', '✕ CHƯA CÀI');
      else if (s.running) set('online', '● ĐANG CHẠY');
      else if (!s.built) set('offline', '⚠ CHƯA BUILD');
      else set('offline', '○ SẴN SÀNG');
      info.textContent = `${s.name}${s.version ? ' v' + s.version : ''} · ${s.dir}`;
      $('aipro-launch').disabled = !s.installed || !s.built || s.running;
      $('aipro-stop').disabled = !s.managedByHub;
    };
    const refresh = async () => {
      try {
        render(await call('aipro-status'));
        const c = await call('status');
        const cb = card.querySelector('#cit-badge');
        cb.className = 'voice-status-badge ' + (c.ready ? 'online' : 'offline');
        cb.textContent = c.ready ? '● SẴN SÀNG · ' + (c.voices?.length || 0) + ' giọng' : c.status === 'loading' || c.status === 'starting' ? '◐ ĐANG TẢI MÔ HÌNH' : '○ TẮT';
      } catch (e) {
        set('offline', '✕ LỖI');
        info.textContent = e.message;
      }
    };
    $('aipro-refresh').onclick = refresh;
    $('aipro-launch').onclick = async () => {
      set('loading', '◐ ĐANG MỞ…');
      try {
        render(await call('aipro-launch', 'POST'));
      } catch (e) {
        info.textContent = e.message;
        refresh();
      }
    };
    $('aipro-stop').onclick = async () => {
      try {
        render(await call('aipro-stop', 'POST'));
      } catch (e) {
        info.textContent = e.message;
      }
    };
    $('both-launch').onclick = async () => {
      info.textContent = 'Đang bật Cit Voice + AI Pro…';
      await Promise.allSettled([call('start', 'POST'), call('aipro-launch', 'POST')]);
      refresh();
    };
    refresh();
    setInterval(refresh, 15000);
  }, 500);
}
