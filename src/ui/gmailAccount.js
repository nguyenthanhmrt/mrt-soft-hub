// Welcome Screen & Gmail Account Session -> Per-Account Provider Quota & API Key Recognition
import { PROVIDER_CATALOG, getProviderConfig, saveProviderConfig, getActiveApiConfig } from './apiProviders.js';
import { getEnergySnapshot, markModelHealthy, markModelQuotaExhausted, probeApiKeyEnergy, onEnergyChange } from './modelEnergy.js';
import { tr } from './i18n.js';

const LS_GMAIL_CUR = 'mrt_gmail_current_v1';
const LS_GMAIL_PROFILES = 'mrt_gmail_profiles_v1';
const LS_WELCOME_SEEN = 'mrt_welcome_dismissed_v1';

const listeners = new Set();

function loadProfiles() {
  try {
    return JSON.parse(localStorage.getItem(LS_GMAIL_PROFILES) || '{}');
  } catch {
    return {};
  }
}

function saveProfiles(map) {
  try {
    localStorage.setItem(LS_GMAIL_PROFILES, JSON.stringify(map));
  } catch {
    // ignore
  }
}

export function getCurrentGmail() {
  try {
    return String(localStorage.getItem(LS_GMAIL_CUR) || '').trim();
  } catch {
    return '';
  }
}

export function getSavedGmails() {
  return Object.keys(loadProfiles());
}

export function onGmailChange(cb) {
  if (typeof cb !== 'function') return () => {};
  listeners.add(cb);
  return () => listeners.delete(cb);
}

function emitGmail() {
  const email = getCurrentGmail();
  for (const cb of listeners) {
    try {
      cb(email);
    } catch {
      // ignore
    }
  }
}

export function saveCurrentKeysToGmailProfile(email = getCurrentGmail()) {
  if (!email) return;
  const profiles = loadProfiles();
  const cfg = getProviderConfig();
  profiles[email] = {
    email,
    updatedAt: new Date().toISOString(),
    activeProvider: cfg.activeProvider,
    keys: cfg.keys,
    models: cfg.models,
    baseUrls: cfg.baseUrls,
  };
  saveProfiles(profiles);
}

export function signInWithGmail(rawEmail) {
  const email = String(rawEmail || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Vui lòng nhập đúng địa chỉ email (VD: ten@gmail.com, ten@congty.vn).');
  }
  const prev = getCurrentGmail();
  if (prev && prev !== email) {
    saveCurrentKeysToGmailProfile(prev);
  }
  localStorage.setItem(LS_GMAIL_CUR, email);
  localStorage.setItem(LS_WELCOME_SEEN, '1');

  const profiles = loadProfiles();
  const existing = profiles[email];
  if (existing) {
    saveProviderConfig({
      activeProvider: existing.activeProvider || 'gemini',
      keys: existing.keys || {},
      models: existing.models || {},
      baseUrls: existing.baseUrls || {},
    });
  } else {
    saveCurrentKeysToGmailProfile(email);
  }
  emitGmail();
  return email;
}

export function signOutGmail() {
  const cur = getCurrentGmail();
  if (cur) saveCurrentKeysToGmailProfile(cur);
  localStorage.removeItem(LS_GMAIL_CUR);
  emitGmail();
}

const PROVIDER_CARDS = [
  {
    id: 'gemini',
    name: 'Google Gemini 4',
    modelId: 'gemini-4-hydrogen',
    hint: 'AIza...',
    portalUrl: 'https://aistudio.google.com/apikey',
  },
  {
    id: 'openai',
    name: 'ChatGPT (OpenAI GPT-5)',
    modelId: 'gpt-5-mini',
    hint: 'sk-proj-...',
    portalUrl: 'https://platform.openai.com/api-keys',
  },
  {
    id: 'anthropic',
    name: 'Claude 4.5 (Anthropic)',
    modelId: 'claude-sonnet-4-5-20250929',
    hint: 'sk-ant-...',
    portalUrl: 'https://console.anthropic.com/settings/keys',
  },
  {
    id: 'deepseek',
    name: 'DeepSeek-V4.1-Flash',
    modelId: 'deepseek-v4.1-flash',
    hint: 'sk-...',
    portalUrl: 'https://platform.deepseek.com/api_keys',
  },
];

export function initWelcomeGmailScreen({ modalEl, onOpenChange } = {}) {
  if (!modalEl) return { open: () => {}, close: () => {} };

  const bodyEl = modalEl.querySelector('#welcome-body');
  const closeBtn = modalEl.querySelector('#btn-close-welcome');

  function open() {
    modalEl.classList.remove('hidden');
    render();
    onOpenChange?.(true);
  }

  function close() {
    localStorage.setItem(LS_WELCOME_SEEN, '1');
    modalEl.classList.add('hidden');
    onOpenChange?.(false);
  }

  let pendingOtpEmail = '';
  let lastDevOtp = '';
  let lastProbeMap = {};

  async function probeAllProviders(statusEl) {
    const cfg = getProviderConfig();
    if (statusEl) statusEl.textContent = '⏳ Đang test gói Subscription, phiên bản & hạn mức ChatGPT, Claude, Gemini, DeepSeek...';
    try {
      const res = await fetch('/api/factory/quota-probe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey: cfg.keys.gemini || '', keys: cfg.keys }),
      });
      const data = await res.json();
      if (Array.isArray(data?.models)) {
        lastProbeMap = {};
        for (const m of data.models) {
          lastProbeMap[m.id] = m;
          if (m.usable) markModelHealthy(m.id, m.reason || 'Khả dụng');
          else markModelQuotaExhausted(m.id, m.reason || 'Chưa sẵn sàng');
        }
      }
      if (statusEl) statusEl.textContent = '✓ Đã test xong Gói Subscription, Phiên bản & Hạn mức còn lại!';
    } catch (err) {
      if (statusEl) statusEl.textContent = `⚠ Lỗi kiểm tra hạn mức: ${err.message}`;
    }
    render();
  }

  function render() {
    if (!bodyEl) return;
    const email = getCurrentGmail();
    const savedEmails = getSavedGmails();
    const cfg = getProviderConfig();
    const snap = getEnergySnapshot();

    const savedPills = savedEmails
      .map(
        (em) =>
          `<button type="button" class="mini-ctrl-btn ${em === email ? 'active' : ''}" data-pick-gmail="${em}">${em}</button>`
      )
      .join('');

    const cardsHtml = PROVIDER_CARDS.map((pc) => {
      const hasKey = Boolean(String(cfg.keys[pc.id] || '').trim());
      const probe = lastProbeMap[pc.modelId] || null;
      const mSnap = snap.find((s) => s.id === pc.modelId) || { energy: hasKey ? 100 : 0, usable: hasKey, reason: hasKey ? 'Sẵn sàng' : 'Chưa có key' };
      const pct = hasKey ? mSnap.energy : 0;
      const cls = pct > 25 ? 'high' : pct > 0 ? 'mid' : 'low';
      const isCur = cfg.activeProvider === pc.id;
      const subText = probe?.subscription || (hasKey ? tr('Bấm Test để nhận diện gói', 'Click Test to detect plan') : tr('Chưa gắn Key', 'No Key'));
      const verText = probe?.version || cfg.models[pc.id] || pc.modelId;
      const remText = probe?.remainingQuota || (hasKey ? `${pct}%` : '0%');
      return `
        <div class="wlc-prov-card ${isCur ? 'active' : ''}">
          <div class="wlc-prov-top">
            <strong>${pc.name}</strong>
            <span class="wlc-prov-badge ${cls}">${hasKey ? `${pct}% • ${mSnap.usable ? tr('Khả dụng', 'Usable') : tr('Hết hạn mức', 'Exhausted')}` : tr('Chưa gắn Key', 'No Key')}</span>
          </div>
          <div class="energy-track"><div class="energy-fill ${cls}" style="width:${pct}%"></div></div>
          <div class="wlc-prov-meta">
            <span>📦 ${tr('Gói:', 'Plan:')} <b>${subText}</b></span>
            <span>🏷 ${tr('Phiên bản:', 'Version:')} <b>${verText}</b></span>
            <span>⏳ ${tr('Hạn mức còn:', 'Remaining:')} <b>${remText}</b></span>
          </div>
          <div class="wlc-prov-input-row">
            <input type="password" data-wlc-key="${pc.id}" value="${cfg.keys[pc.id] || ''}" placeholder="${tr('Dán API Key', 'Paste API Key')} ${pc.name} (${pc.hint})" autocomplete="off" />
            <button type="button" class="mini-ctrl-btn ${isCur ? 'send-btn' : ''}" data-wlc-use="${pc.id}">${isCur ? tr('✓ Đang dùng', '✓ Active') : tr('Dùng', 'Use')}</button>
          </div>
          <div class="wlc-prov-portal-row">
            <a class="mini-ctrl-btn" href="${pc.portalUrl}" target="_blank" rel="noopener" style="text-decoration:none">${tr('🔑 Login & Lấy API Key', '🔑 Login & Get API Key')}</a>
            <button type="button" class="mini-ctrl-btn" data-wlc-paste="${pc.id}" title="${tr('Dán nhanh API Key vừa copy', 'Paste copied API Key')}">${tr('📋 Dán Key', '📋 Paste Key')}</button>
          </div>
        </div>
      `;
    }).join('');

    bodyEl.innerHTML = `
      <div class="wlc-hero">
        <div class="wlc-kicker">${tr('🚀 CHÀO MỪNG ĐẾN VỚI MRT SOFT HUB', '🚀 WELCOME TO MRT SOFT HUB')}</div>
        <h3>${tr('Đăng nhập Email để đồng bộ & nhận diện hạn mức AI', 'Sign in with Email to sync & detect AI provider quotas')}</h3>
        <p>${tr('Mỗi tài khoản tự động lưu bộ API Key & theo dõi hạn mức riêng cho', 'Each account stores its own API Keys & tracks quotas for')} <strong>ChatGPT, Claude, Gemini, DeepSeek</strong>.</p>
      </div>

      <form id="wlc-gmail-form" class="wlc-gmail-form">
        <input id="wlc-gmail-input" type="email" value="${pendingOtpEmail || email}" placeholder="${tr('Nhập email (VD: ten@gmail.com, admin@congty.vn...)', 'Enter email (e.g. you@gmail.com, admin@company.com...)')}" required />
        <button type="submit" class="primary-btn">📨 ${pendingOtpEmail ? tr('Gửi lại mã', 'Resend Code') : tr('Gửi mã xác nhận', 'Send Verification Code')}</button>
        ${email ? `<button type="button" id="btn-wlc-logout" class="mini-ctrl-btn">${tr('Đăng xuất', 'Sign out')}</button>` : ''}
      </form>
      ${
        pendingOtpEmail
          ? `<form id="wlc-otp-form" class="wlc-gmail-form">
              <input id="wlc-otp-input" type="text" maxlength="6" inputmode="numeric" placeholder="${tr('Nhập mã xác nhận 6 số', 'Enter 6-digit verification code')}" required />
              <button type="submit" class="primary-btn">${tr('✅ Xác nhận & Đăng nhập', '✅ Verify & Sign In')}</button>
            </form>`
          : ''
      }
      <div id="wlc-gmail-status" class="wlc-status">${
        pendingOtpEmail
          ? `${tr('📩 Đã gửi mã xác nhận tới', '📩 Verification code sent to')} <strong>${pendingOtpEmail}</strong>${lastDevOtp ? ` • ${tr('Mã xác nhận Local:', 'Local Code:')} <strong style="color:#fcd34d">${lastDevOtp}</strong>` : ''}`
          : email
            ? `${tr('✅ Đã xác thực:', '✅ Verified:')} <strong>${email}</strong>`
            : tr('Nhập email và bấm "Gửi mã xác nhận" để đăng nhập & nhận diện hạn mức nhà cung cấp.', 'Enter your email and click "Send Verification Code" to sign in & check provider quotas.')
      }</div>
      ${savedEmails.length ? `<div class="wlc-saved-row"><span>${tr('Tài khoản đã lưu:', 'Saved accounts:')}</span>${savedPills}</div>` : ''}

      <div class="wlc-prov-head">
        <strong>${tr('⚡ Trạng thái, Gói Subscription & Hạn mức', '⚡ Status, Subscription & Quota')} (${email || tr('Khách', 'Guest')})</strong>
        <button type="button" id="btn-wlc-probe-all" class="mini-ctrl-btn send-btn">${tr('🧪 Test Gói, Phiên bản & Hạn mức', '🧪 Test Plan, Version & Quota')}</button>
      </div>
      <div class="wlc-prov-grid">${cardsHtml}</div>

      <div class="wlc-footer-actions">
        <button type="button" id="btn-wlc-save-enter" class="primary-btn">${tr('💾 Lưu & Vào Trung Tâm Điều Hành ▶', '💾 Save & Enter Command Center ▶')}</button>
        <button type="button" id="btn-wlc-skip" class="mini-ctrl-btn">${tr('Tiếp tục không cần đăng nhập', 'Continue without signing in')}</button>
      </div>
    `;

    const statusEl = bodyEl.querySelector('#wlc-gmail-status');

    bodyEl.querySelector('#wlc-gmail-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const val = (bodyEl.querySelector('#wlc-gmail-input')?.value || '').trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        if (statusEl) statusEl.innerHTML = `<span style="color:#fca5a5">⚠ Vui lòng nhập đúng địa chỉ email (VD: ten@gmail.com, ten@congty.vn)</span>`;
        return;
      }
      try {
        const res = await fetch('/api/factory/auth-send-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: val }),
        });
        const data = await res.json();
        if (!res.ok || !data.ok) throw new Error(data.error || 'Không gửi được mã xác nhận');
        pendingOtpEmail = val;
        lastDevOtp = data.verificationCode || '';
        render();
      } catch (err) {
        if (statusEl) statusEl.innerHTML = `<span style="color:#fca5a5">⚠ ${err.message}</span>`;
      }
    });

    bodyEl.querySelector('#wlc-otp-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const code = (bodyEl.querySelector('#wlc-otp-input')?.value || '').trim();
      try {
        const res = await fetch('/api/factory/auth-verify-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: pendingOtpEmail, code }),
        });
        const data = await res.json();
        if (!res.ok || !data.ok) throw new Error(data.error || 'Mã xác nhận không đúng');
        const logged = signInWithGmail(pendingOtpEmail);
        pendingOtpEmail = '';
        lastDevOtp = '';
        render();
        const st = bodyEl.querySelector('#wlc-gmail-status');
        if (st) st.innerHTML = `✅ Đã xác thực & đăng nhập Gmail: <strong>${logged}</strong>`;
      } catch (err) {
        const st = bodyEl.querySelector('#wlc-gmail-status');
        if (st) st.innerHTML = `<span style="color:#fca5a5">⚠ ${err.message}</span>`;
      }
    });

    bodyEl.querySelector('#btn-wlc-logout')?.addEventListener('click', () => {
      signOutGmail();
      pendingOtpEmail = '';
      lastDevOtp = '';
      lastProbeMap = {};
      render();
    });

    for (const btn of bodyEl.querySelectorAll('[data-pick-gmail]')) {
      btn.addEventListener('click', () => {
        signInWithGmail(btn.dataset.pickGmail);
        render();
      });
    }

    for (const btn of bodyEl.querySelectorAll('[data-wlc-use]')) {
      btn.addEventListener('click', () => {
        const provId = btn.dataset.wlcUse;
        const keyVal = bodyEl.querySelector(`[data-wlc-key="${provId}"]`)?.value.trim() || '';
        saveProviderConfig({ activeProvider: provId, keys: { [provId]: keyVal } });
        saveCurrentKeysToGmailProfile();
        if (keyVal) {
          const pc = PROVIDER_CARDS.find((x) => x.id === provId);
          if (pc) markModelHealthy(pc.modelId, `Đang dùng ${pc.name}`);
        }
        render();
      });
    }

    for (const btn of bodyEl.querySelectorAll('[data-wlc-paste]')) {
      btn.addEventListener('click', async () => {
        const provId = btn.dataset.wlcPaste;
        const inp = bodyEl.querySelector(`[data-wlc-key="${provId}"]`);
        try {
          const clip = (await navigator.clipboard.readText()).trim();
          if (clip && inp) {
            inp.value = clip;
            saveProviderConfig({ activeProvider: provId, keys: { [provId]: clip } });
            saveCurrentKeysToGmailProfile();
            render();
          }
        } catch {
          inp?.focus();
        }
      });
    }

    bodyEl.querySelector('#btn-wlc-probe-all')?.addEventListener('click', () => {
      for (const pc of PROVIDER_CARDS) {
        const k = bodyEl.querySelector(`[data-wlc-key="${pc.id}"]`)?.value.trim() || '';
        saveProviderConfig({ keys: { [pc.id]: k } });
      }
      saveCurrentKeysToGmailProfile();
      probeAllProviders(bodyEl.querySelector('#wlc-gmail-status'));
    });

    bodyEl.querySelector('#btn-wlc-save-enter')?.addEventListener('click', () => {
      const emailVal = (bodyEl.querySelector('#wlc-gmail-input')?.value || '').trim();
      if (emailVal && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal) && emailVal !== getCurrentGmail()) {
        try { signInWithGmail(emailVal); } catch { /* ignore */ }
      }
      for (const pc of PROVIDER_CARDS) {
        const k = bodyEl.querySelector(`[data-wlc-key="${pc.id}"]`)?.value.trim() || '';
        saveProviderConfig({ keys: { [pc.id]: k } });
      }
      saveCurrentKeysToGmailProfile();
      close();
    });

    bodyEl.querySelector('#btn-wlc-skip')?.addEventListener('click', close);
  }

  closeBtn?.addEventListener('click', close);
  onEnergyChange(() => {
    if (!modalEl.classList.contains('hidden')) render();
  });

  // Auto-open Welcome screen on first visit if user hasn't signed in with Gmail yet
  if (!getCurrentGmail() && !localStorage.getItem(LS_WELCOME_SEEN)) {
    open();
  }

  return { open, close, render };
}
