import {
  getFactoryConfig,
  getActiveFactoryEngine,
  resolveFactoryAssetUrl,
  analyzeRealRequirement,
  scaffoldRealProject,
  buildRealProject,
  reviseRealProject,
  consolidateRealProject,
  openRealProjectInAntigravity,
  fetchRealProjectCodeBundle,
  sendAgentPrompt,
  dispatchCloudViaLocalBridge,
  saveAiWebAppHtml,
} from './factoryClient.js';
import { generateAiWebApp, checkAiWebAppHtml } from './aiCodeGen.js';
import { buildProjectReadme } from './projectReadme.js';
import { triggerCloudBuild } from './cloudBuilder.js';
import { getAgentVoice, getVoicesForAgent, setAgentVoice, listVoices, speakSegments, stopSpeaking } from './agentVoices.js';
import { renderEnergyBarHtml, probeApiKeyEnergy, hasAnyExhaustedModel, markModelQuotaExhausted, onEnergyChange, autoSwitchOnQuotaExhausted, consumeModelEnergy } from './modelEnergy.js';
import { getActiveApiConfig, getProviderConfig, saveProviderConfig, resolveModelForTask } from './apiProviders.js';
import { tr } from './i18n.js';
import { isUnreachablePreviewUrl } from './titleUtils.js';

// Trên web tĩnh, đường /preview/<slug>/ không mở được trong iframe (chỉ
// fetch() mới qua được Web Engine) — kiểm tra bằng helper thuần này.
function previewRouteIsDead(url) {
  return isUnreachablePreviewUrl(
    url,
    typeof window !== 'undefined' && Boolean(window.__MRT_WEB_ENGINE__)
  );
}

function formatClock(date = new Date()) {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const pauseBeat = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const STAGE_DEFS = [
  { id: 'analyze', num: 1, title: 'Phân tích AI & Hướng Code', titleEn: 'AI Analysis & Plan', owner: 'Minh Thư (BA) • Huy Hoàng', ownerEn: 'Minh Thu (BA) • Huy Hoang' },
  { id: 'design', num: 2, title: 'Màn hình Demo Giao diện', titleEn: 'UI Design Demo Screen', owner: 'Quốc Anh (UX/UI) • Demo Live', ownerEn: 'Quoc Anh (UX/UI) • Live Demo' },
  { id: 'studio', num: 3, title: 'Studio Toàn Trang (Sửa & Áp dụng)', titleEn: 'Full Studio (Edit & Apply)', owner: 'Sếp chỉnh sửa ↔ Quốc Anh', ownerEn: 'Executive Edit ↔ Quoc Anh' },
  { id: 'build', num: 4, title: 'Biên dịch & Mã nguồn (Phần Code)', titleEn: 'Compile & Source (Code Phase)', owner: 'Đội Xây dựng • QA', ownerEn: 'Engineering • QA' },
  { id: 'coderoom', num: 5, title: 'Tổng hợp Phòng Code & Antigravity', titleEn: 'Code Room & Antigravity', owner: 'Leader MRT → Phòng Code', ownerEn: 'Leader MRT → Code Room' },
];

const SYNC_DESIGN_TOKEN = '__SYNC_DESIGN__';

// Every AI agent in the factory can receive its own customisation prompt.
const AGENTS = [
  { id: 'AGENT-BA-02', name: 'Minh Thư', role: 'Business Analyst', short: 'MT', color: '#38bdf8', station: 1,
    ph: 'Bổ sung hoặc siết yêu cầu nghiệp vụ…',
    chips: ['Thêm yêu cầu: lưu dữ liệu theo nhóm/phân loại', 'Tiêu chí nghiệm thu: mọi nút phản hồi dưới 100ms', 'Ca sử dụng: thao tác 1 chạm cho tác vụ hay dùng'] },
  { id: 'AGENT-ARC-04', name: 'Huy Hoàng', role: 'Solution Architect', short: 'HH', color: '#818cf8', station: 3,
    ph: 'Yêu cầu về kiến trúc, module, lưu trữ…',
    chips: ['Tách dữ liệu và giao diện thành module riêng', 'Lưu dữ liệu JSON, có phiên bản schema'] },
  { id: 'AGENT-UX-03', name: 'Quốc Anh', role: 'UX/UI Designer', short: 'QA', color: '#a78bfa', station: 2, ux: true,
    ph: 'Chỉnh giao diện: màu, bo góc, cỡ chữ, bố cục…',
    chips: ['đổi màu tím, bo góc tròn hơn', 'nền sáng, chữ phím to hơn', 'bố cục gọn gàng hơn'] },
  { id: 'AGENT-TL-05', name: 'Tuấn Kiệt', role: 'Tech Lead', short: 'TK', color: '#60a5fa', station: 4,
    ph: 'Phân công, thứ tự ưu tiên, chuẩn code…',
    chips: ['Ưu tiên làm màn chính trước, sau đó báo cáo', 'Mỗi module phải có kiểm thử đơn vị'] },
  { id: 'AGENT-AND-10', name: 'Phúc Thịnh', role: 'Android Lead', short: 'PT', color: '#34d399', station: 9, platform: 'android',
    ph: 'Yêu cầu riêng cho bản Android…',
    chips: ['Dùng Intent hệ thống chuẩn, không xin quyền thừa', 'Rung nhẹ khi bấm phím'] },
  { id: 'AGENT-WIN-11', name: 'Bảo Long', role: 'Windows Lead', short: 'BL', color: '#22d3ee', station: 10, platform: 'windows',
    ph: 'Yêu cầu riêng cho bản Windows…',
    chips: ['Hỗ trợ phím tắt bàn phím (Ctrl+S lưu, Esc đóng)', 'Nhớ vị trí và kích thước cửa sổ'] },
  { id: 'AGENT-BE-12', name: 'Linh Trần', role: 'Backend / Core', short: 'LT', color: '#fbbf24', station: 11,
    ph: 'Yêu cầu về dữ liệu, lưu trữ, logic lõi…',
    chips: ['Giới hạn lịch sử tối đa 100 mục', 'Cho phép xuất lịch sử ra CSV'] },
  { id: 'AGENT-QA-13', name: 'Khang Đỗ', role: 'QA Lead', short: 'KĐ', color: '#fb7185', station: 12,
    ph: 'Yêu cầu kiểm thử, tiêu chí chất lượng…',
    chips: ['Kiểm thử chia cho 0, số rất dài, nhập dữ liệu trống', 'Kiểm tra độ tương phản chữ ở nền sáng'] },
];

export function createFactoryWorkflowController({
  sim,
  agentNet,
  leaderMrt,
  workstations,
  citVoice,
  focusDepartment,
  appendFactoryLog,
  refreshFactoryState,
  showBuildCompleteToast,
  getActiveRealProject,
  setActiveRealProject,
}) {
  const winEl = document.getElementById('factory-stage-window');
  const btnMax = document.getElementById('btn-max-factory-stage');
  const btnMin = document.getElementById('btn-min-factory-stage');
  const btnClose = document.getElementById('btn-close-factory-stage');
  const titleEl = document.getElementById('fs-project-title');
  const revBadgeEl = document.getElementById('fs-rev-badge');
  const statusPillEl = document.getElementById('fs-status-pill');
  const stepperEl = document.getElementById('fs-stepper');
  const progressFillEl = document.getElementById('fs-progress-fill');
  const progressPctEl = document.getElementById('fs-progress-pct');

  const paneTabs = Array.from(document.querySelectorAll('[data-fs-tab]'));
  const paneAnalysisEl = document.getElementById('fs-pane-analysis');
  const paneTimelineEl = document.getElementById('fs-pane-timeline');
  const paneCodeRoomEl = document.getElementById('fs-pane-coderoom');

  const viewPreviewBtn = document.getElementById('btn-fs-view-preview');
  const viewCodeBtn = document.getElementById('btn-fs-view-code');
  const modeMobileBtn = document.getElementById('btn-fs-mobile');
  const modeDesktopBtn = document.getElementById('btn-fs-desktop');
  const reloadPreviewBtn = document.getElementById('btn-fs-reload');
  const openTabBtn = document.getElementById('btn-fs-open-tab');
  const buildBadgeEl = document.getElementById('fs-preview-build-badge');

  const previewWrapEl = document.getElementById('fs-preview-wrap');
  const previewFrameEl = document.getElementById('fs-preview-frame');
  const previewFrame2El = document.getElementById('fs-preview-frame-2');
  const deviceMobileEl = document.getElementById('fs-device-mobile');
  const modeBothBtn = document.getElementById('btn-fs-both');
  const paneAgentsEl = document.getElementById('fs-pane-agents');
  const viewDesignBtn = document.getElementById('btn-fs-view-design');
  const designWrapEl = document.getElementById('fs-design-wrap');
  const dsFrameEl = document.getElementById('ds-frame');
  const dsFrame2El = document.getElementById('ds-frame-2');
  const dsDevMobileEl = document.getElementById('ds-dev-mobile');
  const dsStateEl = document.getElementById('ds-state');
  const dsFormEl = document.getElementById('ds-form');
  const dsInputEl = document.getElementById('ds-input');
  const dsSendBtn = document.getElementById('ds-send');
  const dsLiveEl = document.getElementById('ds-live');
  const dsLogEl = document.getElementById('ds-log');
  const dsToastEl = document.getElementById('ds-toast');
  const dsSyncBtn = document.getElementById('ds-sync');
  const dsDevBtns = Array.from(document.querySelectorAll('[data-ds-device]'));
  const devAppTitleEl = document.querySelector('.fs-dev-app-title');
  const codeWrapEl = document.getElementById('fs-code-wrap');
  const codeFilesTabsEl = document.getElementById('fs-code-files');
  const codeViewerEl = document.getElementById('fs-code-viewer');

  const revisionChips = Array.from(document.querySelectorAll('[data-fs-rev-chip]'));
  const revisionFormEl = document.getElementById('fs-revision-form');
  const revisionInputEl = document.getElementById('fs-revision-input');
  const btnRevise = document.getElementById('btn-fs-revise');
  const btnApprove = document.getElementById('btn-fs-approve');
  const btnAutoApprove = document.getElementById('btn-fs-auto-approve');
  const btnDownloadZip = document.getElementById('btn-fs-download-zip');
  const btnOpenStudioGate = document.getElementById('btn-fs-open-studio-gate');
  const btnProceedCode = document.getElementById('btn-fs-proceed-code');
  const btnAntigravity = document.getElementById('btn-fs-antigravity');
  const btnCopyPrompt = document.getElementById('btn-fs-copy-prompt');
  const btnFocusCodeRoom = document.getElementById('btn-fs-focus-coderoom');
  const footerStatusEl = document.getElementById('fs-footer-status');

  const state = {
    status: 'idle',
    progressPct: 0,
    activeLeftTab: 'analysis',
    activeRightView: 'preview',
    previewDevice: 'desktop',
    dsDevice: 'desktop',
    scaffolded: false,
    dsLog: [],
    projectCfg: null,
    slug: '',
    blueprint: null,
    handoffs: [],
    stepState: ['pending', 'pending', 'pending', 'pending', 'pending'],
    stepTime: ['', '', '', '', ''],
    previewUrl: '',
    previewHtmlFallback: '',
    files: [],
    selectedFilePath: '',
    buildResult: null,
    codeRoomBundle: null,
    antigravityPrompt: '',
    lastMarkMs: 0,
    // Code Web thật do AI sinh (giai đoạn 1) + kết quả kiểm thử thật đo được
    aiGenerated: false,
    aiGenMeta: null,
    aiHtml: '',
    qaReport: null,
    previewErrors: [],
    // Promise của lượt sinh code AI đang chạy nền (nếu có) — approve phải chờ
    // nó xong thì Phòng Code mới nhận đúng bản AI thay vì giao diện mẫu.
    codegenPromise: null,
    // Quota MRT Factory + link xem trước công khai của lượt sinh mới nhất
    workerPreviewUrl: '',
    factoryQuota: null,
  };

  // Thu lỗi console/runtime thật từ iframe xem trước (bộ thu lỗi được chèn vào HTML AI).
  if (typeof window !== 'undefined' && !window.__mrtPreviewErrListener) {
    window.__mrtPreviewErrListener = true;
    window.addEventListener('message', (ev) => {
      if (ev?.data?.type !== 'mrt-preview-error') return;
      const msg = String(ev.data.message || 'Lỗi JS').slice(0, 300);
      if (!state.previewErrors.some((e) => e.message === msg)) {
        state.previewErrors.push({ message: msg, at: formatClock() });
        if (state.previewErrors.length > 10) state.previewErrors.shift();
        if (state.qaReport) {
          state.qaReport.consoleErrors = state.previewErrors.map((e) => e.message);
          state.qaReport.consoleMeasured = true;
          renderAnalysisPane();
          sim.setRealQaReport?.(state.qaReport);
        }
      }
    });
  }

  function openWindow() {
    if (!winEl) return;
    winEl.classList.remove('hidden', 'minimized');
    if (btnMin) btnMin.textContent = '–';
    // Ẩn nút mic giọng nói + thanh AI COMMS trong lúc Xưởng mở, để chúng
    // không che các nút ở chân cửa sổ (Tải ZIP, Phòng Code, Chưa OK).
    try { document.body.classList.add('factory-open'); } catch { /* ignore */ }
  }

  function closeWindow() {
    winEl?.classList.add('hidden');
    try { document.body.classList.remove('factory-open'); } catch { /* ignore */ }
  }

  // Mở (hoặc đưa lên trước) cửa sổ Xưởng Thật và nhấp nháy nhẹ để sếp thấy
  // rõ nút vừa bấm có tác dụng — dùng cho nút "Giao diện & Nghiệm thu".
  function revealWindow() {
    openWindow();
    if (!winEl) return;
    try { winEl.scrollIntoView({ block: 'nearest' }); } catch { /* ignore */ }
    winEl.classList.remove('fs-flash');
    void winEl.offsetWidth;
    winEl.classList.add('fs-flash');
    setTimeout(() => winEl.classList.remove('fs-flash'), 750);
  }

  function switchLeftTab(tab) {
    state.activeLeftTab = tab;
    for (const btn of paneTabs) {
      btn.classList.toggle('active', btn.dataset.fsTab === tab);
    }
    paneAnalysisEl?.classList.toggle('hidden', tab !== 'analysis');
    paneTimelineEl?.classList.toggle('hidden', tab !== 'timeline');
    paneCodeRoomEl?.classList.toggle('hidden', tab !== 'coderoom');
    paneAgentsEl?.classList.toggle('hidden', tab !== 'agents');
    if (tab === 'agents') renderAgentsPane();
  }

  function switchRightView(view) {
    state.activeRightView = view;
    viewPreviewBtn?.classList.toggle('active', view === 'preview');
    viewCodeBtn?.classList.toggle('active', view === 'code');
    previewWrapEl?.classList.toggle('hidden', view !== 'preview');
    codeWrapEl?.classList.toggle('hidden', view !== 'code');
    viewDesignBtn?.classList.toggle('active', view === 'design');
    designWrapEl?.classList.toggle('hidden', view !== 'design');
    winEl?.classList.toggle('ds-mode', view === 'design');
    if (view === 'design') loadPreviewFrame(false);
  }

  function setPreviewDevice(mode) {
    state.previewDevice = mode === 'mobile' || mode === 'both' ? mode : 'desktop';
    modeMobileBtn?.classList.toggle('active', state.previewDevice === 'mobile');
    modeDesktopBtn?.classList.toggle('active', state.previewDevice === 'desktop');
    modeBothBtn?.classList.toggle('active', state.previewDevice === 'both');
    previewWrapEl?.classList.toggle('mode-mobile', state.previewDevice === 'mobile');
    previewWrapEl?.classList.toggle('mode-both', state.previewDevice === 'both');
    const needMobile = state.previewDevice !== 'desktop';
    deviceMobileEl?.classList.toggle('hidden', !needMobile);
    if (needMobile) loadPreviewFrame(false);
  }

  function recordHandoff(from, to, stage, status = 'DONE') {
    const now = new Date();
    const nowMs = now.getTime();
    const elapsedSec = state.lastMarkMs ? Math.max(0.1, (nowMs - state.lastMarkMs) / 1000) : 0;
    state.lastMarkMs = nowMs;
    const durationLabel = elapsedSec > 0 ? `+${elapsedSec.toFixed(1)}s` : '0.0s';
    const entry = {
      id: `ho-${state.handoffs.length + 1}`,
      timeStr: formatClock(now),
      at: now.toISOString(),
      from,
      to,
      stage,
      durationLabel,
      status,
    };
    state.handoffs.push(entry);
    renderTimelinePane();
    return entry;
  }

  function setProgress(pct) {
    const clamped = Math.max(0, Math.min(100, Math.round(Number(pct) || 0)));
    state.progressPct = clamped;
    if (progressFillEl) progressFillEl.style.width = `${clamped}%`;
    if (progressPctEl) progressPctEl.textContent = `${clamped}%`;
  }

  function setStatus(status, pillText, footerText = '', pctOverride = null) {
    state.status = status;
    const defaultPctByStatus = {
      idle: 0,
      analyzing: 12,
      scaffolding: 35,
      awaiting_design: 55,
      building: 78,
      awaiting_review: 90,
      revising: 72,
      consolidating: 95,
      code_room_ready: 100,
    };
    const nextPct = pctOverride !== null ? pctOverride : (defaultPctByStatus[status] ?? state.progressPct);
    setProgress(nextPct);
    if (statusPillEl) {
      statusPillEl.textContent = nextPct > 0 ? `${pillText} • ${nextPct}%` : pillText;
      statusPillEl.dataset.state = status;
    }
    if (footerStatusEl && footerText) {
      footerStatusEl.textContent = footerText;
    }
    const busy = ['analyzing', 'scaffolding', 'building', 'revising', 'consolidating'].includes(status);
    const inDesignGate = status === 'awaiting_design';
    if (btnRevise) btnRevise.disabled = busy || !state.slug;
    if (btnOpenStudioGate) btnOpenStudioGate.classList.toggle('hidden', !inDesignGate || !state.slug);
    if (btnProceedCode) btnProceedCode.classList.add('hidden');
    if (btnApprove) {
      btnApprove.classList.remove('hidden');
      btnApprove.disabled = busy || !state.slug;
    }
    if (btnAntigravity) btnAntigravity.disabled = busy || !state.slug;
    if (btnCopyPrompt) btnCopyPrompt.disabled = !state.slug;
    if (buildBadgeEl) {
      buildBadgeEl.classList.toggle('hidden', !busy);
      // Nhãn phải đúng engine đang chạy: chỉ chế độ Cloud/Server mới build .EXE/.APK thật;
      // chế độ Trình duyệt/Web Engine chỉ tạo bản Web thật.
      const engine = getActiveFactoryEngine();
      const buildingLabel =
        engine === 'cloud'
          ? '☁ Đang build .APK/.EXE thật trên Cloud...'
          : engine === 'server'
            ? '⚙ Đang biên dịch thật (.EXE / .APK)...'
            : '🌐 Đang tạo bản Web thật (HTML/CSS/JS)...';
      if (status === 'building') buildBadgeEl.textContent = buildingLabel;
      else if (status === 'revising') buildBadgeEl.textContent = '🛠 AI Agents đang chỉnh sửa giao diện & code...';
      else if (status === 'scaffolding') buildBadgeEl.textContent = '📐 Đang dựng khung & giao diện...';
      else if (status === 'analyzing') buildBadgeEl.textContent = '🧠 AI đang phân tích yêu cầu...';
      else if (status === 'consolidating') buildBadgeEl.textContent = '📦 Leader MRT đang tổng hợp vào Phòng Code...';
    }
    if (btnAutoApprove) {
      const gateOpen = status === 'awaiting_design' || status === 'awaiting_review';
      btnAutoApprove.classList.toggle('hidden', !gateOpen || !state.slug);
      btnAutoApprove.disabled = busy || !state.slug;
    }
    if (btnDownloadZip) btnDownloadZip.disabled = !state.slug;
  }

  function renderHeader() {
    if (titleEl) {
      titleEl.textContent = state.projectCfg?.name || getActiveRealProject()?.name || tr('Dự án Xưởng Thật', 'Real Factory Project');
    }
    const rev = state.blueprint?.revisionNumber || 1;
    if (revBadgeEl) {
      const themeTxt = state.blueprint?.uiSpec?.theme === 'light' ? tr('Sáng', 'Light') : tr('Tối', 'Dark');
      revBadgeEl.textContent = `v${rev} • ${themeTxt}`;
    }
  }

  function renderStepper() {
    if (!stepperEl) return;
    stepperEl.innerHTML = STAGE_DEFS.map((s, idx) => {
      const st = state.stepState[idx] || 'pending';
      const tm = state.stepTime[idx] || '--:--:--';
      return `
        <div class="fs-step ${st}">
          <div class="fs-step-top">
            <span class="fs-step-num">${st === 'done' ? '✓' : s.num}</span>
            <span class="fs-step-time">${tm}</span>
          </div>
          <div class="fs-step-title">${tr(s.title, s.titleEn || s.title)}</div>
          <div class="fs-step-owner">${tr(s.owner, s.ownerEn || s.owner)}</div>
        </div>
      `;
    }).join('');
  }

  function renderAnalysisPane() {
    renderAnalysisPaneCore();
    renderAgentsPane();
  }

  function renderAnalysisPaneCore() {
    if (!paneAnalysisEl) return;
    const bp = state.blueprint;
    if (!bp) {
      paneAnalysisEl.innerHTML = `<div class="fs-empty">${tr('Đang chờ AI Agent phân tích yêu cầu...', 'Waiting for AI Agents to analyze requirements...')}</div>`;
      return;
    }
    const dirItems = (bp.programmingDirection || []).map((d, i) => `<li><strong>${tr('Bước', 'Step')} ${i + 1}:</strong> ${escapeHtml(d)}</li>`).join('');
    const modItems = (bp.modules || [])
      .map((m) => `<div class="fs-mod-card"><strong>${escapeHtml(m.name)}</strong><span>${escapeHtml(m.owner)}</span><p>${escapeHtml(m.detail)}</p></div>`)
      .join('');
    const scrItems = (bp.uiSpec?.screens || []).map((s) => `<span class="fs-tag">🖼 ${escapeHtml(s)}</span>`).join('');
    const revHist = (bp.revisionHistory || [])
      .slice()
      .reverse()
      .map((r) => `<div class="fs-rev-row"><strong>v${r.revision}</strong> (${r.at ? formatClock(new Date(r.at)) : ''}): ${escapeHtml(r.summary || r.note)}</div>`)
      .join('');

    const traceRows = (bp.requirementTrace || [])
      .map((r) => `<div class="fs-rev-row">✅ <strong>${escapeHtml(r.label)}</strong> → ${escapeHtml(r.screen)}</div>`)
      .join('');
    const originalReq = state.projectCfg?.description || '';
    const qa = state.qaReport;
    const qaBox = qa
      ? `<div class="fs-box">
        <div class="fs-box-title">🧪 ${tr('Kiểm thử thật (đo được, không phải số mẫu)', 'Real QA (measured, not sample numbers)')}</div>
        <p class="fs-summary">
          ${escapeHtml(qa.label || '')}<br>
          📄 ${qa.files} file • ${(qa.bytes / 1024).toFixed(1)} KB • 🧩 Cú pháp JS: <strong>${qa.syntaxOk ? 'OK' : 'LỖI'}</strong>${qa.syntaxErrors?.length ? ` (${escapeHtml(qa.syntaxErrors[0])})` : ''}<br>
          🖥 Lỗi console khi chạy preview: <strong>${qa.consoleMeasured ? `${qa.consoleErrors.length} lỗi` : 'chưa đo được'}</strong>${qa.consoleMeasured && qa.consoleErrors.length ? ` — ${escapeHtml(qa.consoleErrors[0])}` : ''}<br>
          Nguồn code: <strong>${qa.aiGenerated ? `AI thật (${escapeHtml(qa.model || '')})` : 'Giao diện mẫu (chưa có key AI)'}</strong>${state.workerPreviewUrl ? `<br>🔗 Xem trước công khai: <a href="${escapeHtml(state.workerPreviewUrl)}" target="_blank" rel="noopener">${escapeHtml(state.workerPreviewUrl)}</a>` : ''}${state.factoryQuota && typeof state.factoryQuota.used === 'number' ? `<br>📊 Quota MRT Factory hôm nay: <strong>${state.factoryQuota.used}/${state.factoryQuota.limit || 5}</strong>${state.factoryQuota.fromCache ? ' (số lượt cuối đã biết trong ngày)' : ''}` : ''}
        </p>
      </div>`
      : '';

    paneAnalysisEl.innerHTML = `
      ${qaBox}
      <div class="fs-box">
        <div class="fs-box-title">${tr('📥 Yêu Cầu Đã Nhập (đối chiếu)', '📥 Submitted Requirements')}</div>
        <p class="fs-summary"><strong>${escapeHtml(state.projectCfg?.name || '')}</strong><br>${escapeHtml(originalReq)}</p>
        ${traceRows || `<div class="fs-rev-row">${tr('Chưa trích xuất được ý chính từ mô tả.', 'No key clauses extracted yet.')}</div>`}
      </div>
      <div class="fs-box">
        <div class="fs-box-title">${tr('🧠 AI Phụ Trách Phân Tích', '🧠 AI Analysts')} <button type="button" class="ag-report all" data-report-all="1" style="margin-left:8px">${tr('🔊 Nghe báo cáo', '🔊 Speak Report')}</button></div>
        <div class="ag-speaking" data-speaking></div>
        <div class="fs-analyst-row">
          <span class="fs-agent-pill">${escapeHtml(bp.analystAgent?.code || 'AGENT-BA-02')} • ${escapeHtml(bp.analystAgent?.name || 'Minh Thư')}</span>
          <span class="fs-agent-pill">${escapeHtml(bp.architectAgent?.code || 'AGENT-ARC-04')} • ${escapeHtml(bp.architectAgent?.name || 'Huy Hoàng')}</span>
          <span class="fs-agent-pill">${escapeHtml(bp.uxAgent?.code || 'AGENT-UX-03')} • ${escapeHtml(bp.uxAgent?.name || 'Quốc Anh')}</span>
        </div>
        <p class="fs-summary">${escapeHtml(bp.problemSummary || '')}</p>
        <div class="fs-tags-row"><span class="fs-tag accent">${escapeHtml(bp.domainLabel || '')}</span>${scrItems}</div>
      </div>
      <div class="fs-box">
        <div class="fs-box-title">${tr('📐 Hướng Lập Trình Cụ Thể', '📐 Implementation Plan')}</div>
        <ol class="fs-dir-list">${dirItems}</ol>
      </div>
      <div class="fs-box">
        <div class="fs-box-title">${tr('🧩 Phân Công Module AI', '🧩 AI Module Assignments')}</div>
        <div class="fs-mod-grid">${modItems}</div>
      </div>
      ${revHist ? `<div class="fs-box"><div class="fs-box-title">${tr('📝 Nhật ký Phân tích & Chỉnh sửa', '📝 Analysis & Revision Log')}</div>${revHist}</div>` : ''}
      <div class="fs-box">${renderEnergyBarHtml(true)}</div>
    `;
    paneAnalysisEl.querySelector('[data-probe-energy]')?.addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      btn.disabled = true;
      btn.textContent = '⏳...';
      const cfg = getProviderConfig();
      const key = cfg.keys?.gemini || citVoice.getState?.()?.config?.geminiApiKey || '';
      try { await probeApiKeyEnergy(key, cfg.keys); } finally { btn.disabled = false; renderAnalysisPane(); }
    });
  }

  function renderTimelinePane() {
    if (!paneTimelineEl) return;
    if (!state.handoffs.length) {
      paneTimelineEl.innerHTML = `<div class="fs-empty">${tr('Chưa có mốc bàn giao nào.', 'No handoff milestones yet.')}</div>`;
      return;
    }
    paneTimelineEl.innerHTML = state.handoffs
      .slice()
      .reverse()
      .map(
        (h) => `
        <div class="fs-tl-item ${h.status === 'ERROR' ? 'err' : ''}">
          <div class="fs-tl-head">
            <span class="fs-tl-time">⏱ ${escapeHtml(h.timeStr)} (${escapeHtml(h.durationLabel)})</span>
            <span class="fs-tl-badge">${escapeHtml(h.status)}</span>
          </div>
          <div class="fs-tl-route">${escapeHtml(h.from)} → ${escapeHtml(h.to)}</div>
          <div class="fs-tl-stage">${escapeHtml(h.stage)}</div>
        </div>
      `
      )
      .join('');
  }

  function renderCodeRoomPane() {
    if (!paneCodeRoomEl) return;
    const bundle = state.codeRoomBundle;
    if (!bundle) {
      paneCodeRoomEl.innerHTML = `
        <div class="fs-box">
          <div class="fs-box-title">${tr('🏛 Trạng thái Tổng hợp Phòng Code', '🏛 Code Room Consolidation Status')}</div>
          <p class="fs-summary">${tr('Sau khi Sếp kiểm tra giao diện build ở khung bên phải và bấm <strong>"✓ Đạt yêu cầu → Build & Tổng hợp Phòng Code"</strong>, Leader MRT sẽ đóng gói giao diện + toàn bộ mã nguồn chuyển thẳng vào <strong>Phòng Code (Bộ phận 3)</strong> và mở sẵn trên <strong>Antigravity IDE</strong>.', 'After reviewing the UI on the right and clicking <strong>"✓ Approve → Build & Send to Code Room"</strong>, Leader MRT will package the UI + source code directly into the <strong>Code Room</strong> and open it in <strong>Antigravity IDE</strong>.')}</p>
        </div>
      `;
      return;
    }
    const fileList = (bundle.files || [])
      .map((f) => `<li><code>${escapeHtml(f.path)}</code> <span>(${f.lineCount || 0} ${tr('dòng', 'lines')})</span></li>`)
      .join('');
    paneCodeRoomEl.innerHTML = `
      <div class="fs-box ok-box">
        <div class="fs-box-title">${tr('✅ Đã Bàn Giao Vào Phòng Code (Leader MRT)', '✅ Delivered to Code Room (Leader MRT)')}</div>
        <p class="fs-summary">${tr('Dự án', 'Project')} <strong>${escapeHtml(bundle.projectName)}</strong> (v${bundle.revision || 1}) ${tr('đã được Leader MRT tổng hợp lúc', 'consolidated by Leader MRT at')} ${formatClock(new Date(bundle.approvedAt || Date.now()))}.</p>
        <ul class="fs-file-summary">${fileList}</ul>
      </div>
      <div class="fs-box">
        <div class="fs-box-title">${tr('🚀 Prompt Tiếp Tục Code Trên Antigravity', '🚀 Antigravity Continuation Prompt')}</div>
        <pre class="fs-prompt-pre">${escapeHtml(state.antigravityPrompt || bundle.antigravityPrompt || '')}</pre>
      </div>
    `;
  }

  function renderCodeFiles() {
    if (!codeFilesTabsEl || !codeViewerEl) return;
    if (!state.files.length) {
      codeFilesTabsEl.innerHTML = '';
      codeViewerEl.textContent = tr('// Chưa tải tệp mã nguồn.', '// No source code loaded yet.');
      return;
    }
    if (!state.files.some((f) => f.path === state.selectedFilePath)) {
      state.selectedFilePath = state.files[0].path;
    }
    codeFilesTabsEl.innerHTML = state.files
      .map(
        (f) =>
          `<button type="button" class="fs-code-tab ${f.path === state.selectedFilePath ? 'active' : ''}" data-code-path="${escapeHtml(f.path)}">${escapeHtml(f.path)}</button>`
      )
      .join('');
    for (const btn of codeFilesTabsEl.querySelectorAll('[data-code-path]')) {
      btn.addEventListener('click', () => {
        state.selectedFilePath = btn.dataset.codePath;
        renderCodeFiles();
      });
    }
    const cur = state.files.find((f) => f.path === state.selectedFilePath) || state.files[0];
    codeViewerEl.textContent = cur?.content || '';
  }

  function loadPreviewFrame(cacheBust = true) {
    const frames = [previewFrameEl];
    if (state.previewDevice !== 'desktop') frames.push(previewFrame2El);
    frames.push(dsFrameEl);
    if (state.dsDevice !== 'desktop') frames.push(dsFrame2El);
    const name = state.blueprint?.name || state.projectCfg?.name || '';
    if (devAppTitleEl) devAppTitleEl.textContent = `Windows • ${name || 'Ứng dụng'} (mô phỏng)`;
    // Đường /preview/<slug>/ trên web tĩnh mở ra 404 GitHub Pages trong
    // iframe (Web Engine chỉ chặn được fetch, không chặn được điều hướng
    // khung): ưu tiên bản HTML dự phòng qua srcdoc, và không bao giờ điều
    // hướng khung vào đường chết khi không có bản dự phòng.
    const previewDead = previewRouteIsDead(state.previewUrl);
    for (const fr of frames) {
      if (!fr) continue;
      if (state.previewHtmlFallback && (!state.previewUrl || previewDead)) {
        fr.removeAttribute('src');
        fr.srcdoc = state.previewHtmlFallback;
      } else if (state.previewUrl && !previewDead) {
        const abs = resolveFactoryAssetUrl(state.previewUrl);
        const sep = abs.includes('?') ? '&' : '?';
        fr.removeAttribute('srcdoc');
        fr.src = cacheBust ? `${abs}${sep}t=${Date.now()}` : abs;
      }
    }
  }

  async function refreshCodeBundle(slug) {
    try {
      const res = await fetchRealProjectCodeBundle(slug);
      state.files = res.files || [];
      if (res.previewHtml) state.previewHtmlFallback = res.previewHtml;
      if (res.previewUrl) state.previewUrl = res.previewUrl;
      renderCodeFiles();
      loadPreviewFrame(true);
    } catch {
      // Non-fatal if server offline
    }
  }

  // ------------------------------------------------------------------
  // Giai đoạn 1 — Sinh code Web THẬT bằng AI + kiểm thử thật đo được
  // ------------------------------------------------------------------
  let aiGenRunning = false;

  /** Chạy kiểm thử thật tối thiểu trên HTML và lưu báo cáo đo được (không số mẫu). */
  function runRealQa(html, label) {
    const check = checkAiWebAppHtml(html);
    const report = {
      at: new Date().toISOString(),
      label: label || state.projectCfg?.name || state.slug || '',
      files: 1,
      bytes: check.bytes,
      syntaxOk: check.syntaxErrors.length === 0,
      syntaxErrors: check.syntaxErrors,
      consoleErrors: state.previewErrors.map((e) => e.message),
      consoleMeasured: state.aiGenerated,
      aiGenerated: state.aiGenerated,
      model: state.aiGenMeta?.model || '',
    };
    state.qaReport = report;
    sim.setRealQaReport?.(report);
    renderAnalysisPane();
    return report;
  }

  /** Sinh code Web thật bằng AI (chạy nền). Thử MRT Factory (Worker) trước, không cần
   *  key; hết quota hoặc Worker lỗi thì fallback sang key AI cá nhân. Không sinh được
   *  thì giữ giao diện mẫu. */
  async function runAiCodegen({ feedback = '' } = {}) {
    if (!state.slug) return null;
    if (aiGenRunning) return state.codegenPromise || null;
    aiGenRunning = true;
    try {
      if (footerStatusEl) footerStatusEl.textContent = '☁️ MRT Factory (Cloudflare) đang sinh code Web thật...';
      appendFactoryLog(
        `[AI-CODEGEN] Đang sinh code Web thật bằng MRT Factory (Cloudflare Workers AI)${feedback ? ' — áp dụng góp ý mới' : ''}...`
      );
      const res = await generateAiWebApp({
        name: state.projectCfg?.name || state.slug,
        description: state.projectCfg?.description || '',
        blueprint: state.blueprint,
        feedback,
      });
      if (!res.ok) {
        appendFactoryLog(`[AI-CODEGEN] ⚠ ${res.error}`);
        if (footerStatusEl) footerStatusEl.textContent = 'AI sinh code chưa thành công — vẫn dùng giao diện mẫu.';
        return null;
      }
      const saved = await saveAiWebAppHtml({ slug: state.slug, html: res.html, source: res.cached ? 'ai-cache' : 'ai' });
      state.aiGenerated = true;
      state.aiGenMeta = { model: res.model, provider: res.provider, cached: res.cached, bytes: res.bytes, previewUrl: res.previewUrl || '', source: res.source || '' };
      state.workerPreviewUrl = res.previewUrl || '';
      // Quota thật từ Worker (trúng cache thì là số lượt cuối đã biết trong
      // ngày) — để hộp kiểm thử + README hiện đúng, không để trống.
      state.factoryQuota = typeof res.quotaUsed === 'number'
        ? { used: res.quotaUsed, limit: res.quotaLimit || 5, fromCache: Boolean(res.quotaFromCache) }
        : null;
      state.aiHtml = res.html;
      state.previewErrors = [];
      if (saved.stored === 'local') {
        const { injectPreviewErrorCollector } = await import('./aiCodeGen.js');
        state.previewUrl = '';
        state.previewHtmlFallback = injectPreviewErrorCollector(res.html);
        loadPreviewFrame(true);
      } else {
        // Web Engine đã ghi đè ui-preview/index.html — tải lại bundle để preview/code dùng bản AI.
        await refreshCodeBundle(state.slug);
      }
      const qa = runRealQa(res.html, `${state.projectCfg?.name || state.slug} — code Web do AI sinh`);
      // Quota hiện cả khi trúng cache (số lượt cuối đã biết trong ngày) — chỉ
      // ẩn khi thật sự không biết (sinh bằng key riêng, không qua Worker).
      const quotaNote = res.source === 'worker' && typeof res.quotaUsed === 'number'
        ? ` • quota MRT Factory hôm nay: ${res.quotaUsed}/${res.quotaLimit}${res.quotaFromCache ? ' (lượt cuối đã biết trong ngày)' : ''}`
        : '';
      appendFactoryLog(
        `[AI-CODEGEN] ✅ Đã sinh code Web thật (${(res.bytes / 1024).toFixed(1)} KB, ${res.model}${res.cached ? ' • từ bộ nhớ đệm' : ''}${quotaNote}) — cú pháp JS: ${qa.syntaxOk ? 'OK' : 'LỖI'}. Xem trước đã chuyển sang bản AI.${res.previewUrl ? ` Xem trước công khai: ${res.previewUrl}` : ''}${res.note ? ` (${res.note})` : ''}`
      );
      return res;
    } catch (err) {
      appendFactoryLog(`[AI-CODEGEN] ⚠ Lỗi: ${err?.message || err}`);
      return null;
    } finally {
      aiGenRunning = false;
      state.codegenPromise = null;
    }
  }

  /** Tải toàn bộ project dạng .ZIP thật (code Web đầy đủ + README). */
  async function downloadProjectZip() {
    if (!state.slug) return;
    if (btnDownloadZip) btnDownloadZip.disabled = true;
    try {
      // Tải lại bundle từ đĩa trước khi đóng gói: state.files có thể còn giữ
      // bản LEADER_HANDOFF.md thu thập trước khi lần tổng hợp ghi bản mới
      // (đặc biệt khi project đã lưu sẵn handoff cũ từ phiên trước). Tải
      // lại thì ZIP luôn dùng đúng nội dung vừa ghi trên đĩa. Nếu tải lại
      // lỗi (máy chủ offline) thì giữ nguyên state.files hiện tại.
      await refreshCodeBundle(state.slug);
      const { default: JSZip } = await import('jszip');
      const zip = new JSZip();
      let included = 0;
      for (const f of state.files) {
        const content = String(f.content || '');
        if (!content) continue;
        if (f.path === 'ui-preview/index.html') {
          zip.file('index.html', state.aiHtml || content);
          included++;
          continue;
        }
        if (content.includes('// ... (truncated for preview)')) continue; // không đưa file cắt ngắn vào ZIP
        zip.file(f.path, content);
        included++;
      }
      if (included === 0 && state.aiHtml) {
        zip.file('index.html', state.aiHtml);
        included++;
      }
      const qa = state.qaReport;
      const readme = buildProjectReadme({
        name: state.projectCfg?.name || state.slug,
        description: state.projectCfg?.description || state.projectCfg?.name || '',
        platforms: state.projectCfg?.platforms || [],
        warrantyMonths: state.projectCfg?.warrantyMonths || 24,
        workerPreviewUrl: state.workerPreviewUrl || '',
        qa,
        factoryQuota: state.factoryQuota,
      });
      zip.file('README.md', readme);
      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${state.slug}-project.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      appendFactoryLog(`[ZIP] ✅ Đã tải project (.ZIP): ${included} file + README.md${state.aiGenerated ? ' • gồm code Web thật do AI sinh' : ''}.`);
    } catch (err) {
      appendFactoryLog(`[ZIP] ⚠ Không tạo được file ZIP: ${err?.message || err}`);
    } finally {
      if (btnDownloadZip) btnDownloadZip.disabled = !state.slug;
    }
  }

  /** Tự động duyệt hết các cổng chờ sếp (demo -> code -> Phòng Code). */
  let autoApproveRunning = false;
  async function autoApproveAll() {
    if (autoApproveRunning || !state.slug) return;
    autoApproveRunning = true;
    if (btnAutoApprove) btnAutoApprove.disabled = true;
    try {
      const waitFor = (pred, timeoutMs) =>
        new Promise((resolve, reject) => {
          const t0 = Date.now();
          const iv = setInterval(() => {
            if (pred()) {
              clearInterval(iv);
              resolve(true);
            } else if (Date.now() - t0 > timeoutMs) {
              clearInterval(iv);
              reject(new Error('Hết thời gian chờ cổng duyệt'));
            }
          }, 500);
        });
      if (state.status === 'awaiting_design') {
        appendFactoryLog('[AUTO-DUYỆT] Tự động duyệt demo → sang phần Code...');
        await proceedToCodePhase();
      }
      await waitFor(() => state.status === 'awaiting_review' || state.status === 'code_room_ready', 180000);
      if (state.status === 'awaiting_review') {
        appendFactoryLog('[AUTO-DUYỆT] Tự động nghiệm thu → tổng hợp vào Phòng Code...');
        await approveAndConsolidate();
      }
      appendFactoryLog('[AUTO-DUYỆT] ✅ Đã tự động duyệt hết các cổng.');
    } catch (err) {
      appendFactoryLog(`[AUTO-DUYỆT] ⚠ ${err?.message || err}`);
    } finally {
      autoApproveRunning = false;
      if (btnAutoApprove) btnAutoApprove.disabled = false;
    }
  }

  /** Nhãn trạng thái build phải đúng engine đang chạy (Web / Cloud / Server). */
  function buildRunningFooterText() {
    const engine = getActiveFactoryEngine();
    if (engine === 'cloud') return 'Đã đạt yêu cầu — đang build .APK/.EXE thật trên Cloud...';
    if (engine === 'server') return 'Đã đạt yêu cầu — đang biên dịch mã nguồn thật (.EXE / .APK / Web)...';
    return 'Đã đạt yêu cầu — đang tạo bản Web thật từ mã nguồn (HTML/CSS/JS)...';
  }

  async function startWorkflow(cfg) {
    openWindow();
    switchLeftTab('analysis');
    switchRightView('preview');

    state.projectCfg = { ...cfg };
    {
      const pl = Array.isArray(cfg.platforms) ? cfg.platforms : [];
      const hasAnd = pl.includes('android');
      const hasWin = pl.includes('windows') || pl.includes('web');
      const dev = hasAnd && hasWin ? 'both' : hasAnd ? 'mobile' : 'desktop';
      setPreviewDevice(dev);
      setDsDevice(dev);
    }
    state.slug = '';
    state.scaffolded = false;
    state.dsLog = [];
    state.blueprint = null;
    state.handoffs = [];
    state.files = [];
    state.codeRoomBundle = null;
    state.previewUrl = '';
    state.previewHtmlFallback = '';
    state.buildResult = null;
    state.selectedFilePath = '';
    state.aiGenerated = false;
    state.aiGenMeta = null;
    state.aiHtml = '';
    state.qaReport = null;
    state.previewErrors = [];
    // Wipe any leftover UI from a previous project so old screens never show through
    {
      const blank =
        '<body style="margin:0;display:grid;place-items:center;height:100vh;background:#091020;color:#94a3b8;font:14px Segoe UI,sans-serif">⏳ Đang dựng giao diện mới...</body>';
      for (const fr of [previewFrameEl, previewFrame2El, dsFrameEl, dsFrame2El]) {
        if (!fr) continue;
        fr.removeAttribute('src');
        fr.srcdoc = blank;
      }
    }
    state.lastMarkMs = Date.now();
    state.stepState = ['active', 'pending', 'pending', 'pending', 'pending'];
    state.stepTime = [formatClock(), '', '', '', ''];

    renderHeader();
    renderStepper();
    renderAnalysisPane();
    renderTimelinePane();
    renderCodeRoomPane();
    renderCodeFiles();

    const activeApi = resolveModelForTask({
      taskType: 'analysis_design',
      description: cfg.description,
      platforms: cfg.platforms,
    });
    const geminiApiKey = activeApi.provider === 'gemini' && activeApi.apiKey
      ? activeApi.apiKey
      : citVoice.getState?.()?.config?.geminiApiKey || '';

    try {
      // GATE 1: AI Analyst Phân tích yêu cầu & đưa hướng lập trình cụ thể.
      // KHÔNG ghi tên model ở đây: model thật (hay chỉ mẫu cục bộ) chỉ biết
      // sau khi analyzeRealRequirement trả về — ghi sai sẽ mâu thuẫn hộp kiểm thử.
      setStatus('analyzing', '🧠 BƯỚC 1/5: AI PHÂN TÍCH', 'Minh Thư & Huy Hoàng đang phân tích yêu cầu...');
      sim.jumpToStage(0);
      if (leaderMrt.isAutoWalkEnabled()) leaderMrt.walkToDepartment(0);
      agentNet.postExternalAgentUpdate?.(1, `Đang phân tích yêu cầu "${cfg.name}"`, 'Chốt hướng lập trình & màn hình UI');
      agentNet.postExternalAgentUpdate?.(3, `Đang thiết kế kiến trúc "${cfg.name}"`, `Chốt stack & module đa nền tảng`);
      appendFactoryLog(`[AI-ANALYST] Đang phân tích yêu cầu "${cfg.name}"...`);

      const analysisRes = await analyzeRealRequirement({ ...cfg, geminiApiKey, providerConfig: activeApi });
      if (analysisRes.blueprint?.aiQuotaEvent?.switchedTo) {
        const ev = analysisRes.blueprint.aiQuotaEvent;
        const switched = autoSwitchOnQuotaExhausted(ev.switchedFrom || activeApi.model);
        if (switched && switched.id.startsWith('gemini-')) {
          saveProviderConfig({ activeProvider: 'gemini', models: { gemini: switched.id } });
        }
        appendFactoryLog(`[AI-QUOTA] ⚠ ${ev.switchedFrom} hết hạn mức → tự động chuyển sang ${ev.switchedTo}!`);
      } else if (activeApi.apiKey) {
        const left = consumeModelEnergy(activeApi.model, 15);
        if (left !== null && left <= 25) {
          appendFactoryLog(`[AI-QUOTA] 🟡 Cảnh báo: ${activeApi.model} còn ${left}% năng lượng (gần hết hạn mức)!`);
        }
      }
      state.slug = analysisRes.slug;
      state.blueprint = analysisRes.blueprint;
      sim.applyBlueprint?.(state.blueprint);
      agentNet.resetForProject?.(sim.getState());
      appendFactoryLog(analysisRes.logs || []);
      // Ghi đúng phương pháp phân tích vừa dùng (model AI thật hay mẫu cục bộ),
      // để Terminal khớp với hộp kiểm thử thay vì ghi sẵn tên model chưa gọi.
      if (analysisRes.analysisSource === 'ai') {
        appendFactoryLog(`[AI-ANALYST] ✅ Phân tích bằng model AI thật: ${analysisRes.analysisModel || analysisRes.analysisProvider || ''}.`);
      } else {
        appendFactoryLog('[AI-ANALYST] Phân tích bằng mẫu cục bộ trong trình duyệt (không gọi model AI ngoài — chưa cấu hình key AI cho bước phân tích).');
      }
      renderHeader();
      renderAnalysisPane();

      await pauseBeat(750);
      state.stepState[0] = 'done';
      state.stepState[1] = 'active';
      state.stepTime[1] = formatClock();
      recordHandoff(
        'AGENT-BA-02 Minh Thư & Huy Hoàng',
        'AGENT-UX-03 Quốc Anh & Tuấn Kiệt',
        `Bàn giao hướng lập trình (${state.blueprint.domainLabel}) & ${state.blueprint.uiSpec?.screens?.length || 3} màn hình`,
        'DONE'
      );
      renderStepper();

      // GATE 2: Dựng giao diện & khung mã nguồn thật
      setStatus('scaffolding', '📐 BƯỚC 2/5: DỰNG GIAO DIỆN', 'Quốc Anh (UX/UI) & Tuấn Kiệt đang dựng giao diện xem trước và khung mã nguồn...');
      sim.jumpToStage(1);
      if (leaderMrt.isAutoWalkEnabled()) leaderMrt.walkToDepartment(1);
      agentNet.postExternalAgentUpdate?.(2, `Đang dựng giao diện mẫu "${cfg.name}"`, `Thiết kế UI preview tương tác`);

      const isCloud = getFactoryConfig().mode === 'cloud' || getActiveFactoryEngine() === 'cloud';
      if (isCloud) {
        await runCloudWorkflowFinish(cfg);
        return;
      }

      const scaf = await scaffoldRealProject({
        ...cfg,
        geminiApiKey,
        blueprint: state.blueprint,
        handoffs: state.handoffs,
      });
      state.slug = scaf.slug;
      state.scaffolded = true;
      if (scaf.blueprint) state.blueprint = scaf.blueprint;
      if (scaf.previewUrl) state.previewUrl = scaf.previewUrl;
      if (scaf.meta?.outputs?.[0]?.content) state.previewHtmlFallback = scaf.meta.outputs[0].content;
      if (scaf.previewHtml) state.previewHtmlFallback = scaf.previewHtml;
      setActiveRealProject({ ...scaf.meta, projectDir: scaf.projectDir });
      appendFactoryLog(scaf.logs || []);

      // Load live UI Demo immediately!
      switchRightView('preview');
      loadPreviewFrame(true);
      await pauseBeat(450);

      // Giai đoạn 1: sinh code Web thật bằng AI (chạy nền — sếp vẫn xem demo mẫu trong lúc chờ).
      // Giữ lại promise để nút "Đạt yêu cầu" chờ nó xong rồi mới tổng hợp Phòng Code.
      state.codegenPromise = runAiCodegen();
      state.codegenPromise?.catch(() => {});

      state.stepState[1] = 'done';
      state.stepState[2] = 'active';
      state.stepTime[2] = formatClock();
      recordHandoff(
        'AGENT-UX-03 Quốc Anh',
        'Sếp (Màn hình Demo & Studio Toàn Trang)',
        `Đã dựng Màn hình Demo Giao diện cho "${cfg.name}" — chờ chỉnh sửa trong Studio & áp dụng trước khi sang phần Code`,
        'AWAITING_DESIGN'
      );
      renderStepper();

      sim.jumpToStage(1);
      sim.setPaused(true);
      setStatus(
        'awaiting_design',
        '🎨 CHỜ SẾP DUYỆT DEMO',
        'Kiểm tra Demo bên phải hoặc bấm "🪟 Đưa Demo qua Studio toàn trang" để chỉnh sửa. Khi ưng ý, bấm "✓ Đạt yêu cầu" để thực thi Build!'
      );
      if (citVoice.getState?.().ready) {
        citVoice.speakAsLeader(
          `Đã dựng xong màn hình demo giao diện cho ${cfg.name}. Sếp hãy xem demo hoặc mở Studio toàn trang để chỉnh sửa; khi đạt yêu cầu hãy bấm Duyệt để hệ thống bắt đầu build.`,
          false
        );
      }
    } catch (err) {
      if (/429|hết hạn mức|quota|resource_exhausted/i.test(String(err?.message || ''))) {
        markModelQuotaExhausted(activeApi?.model || 'gemini-4-hydrogen', 'Hết hạn mức (429)');
      }
      appendFactoryLog(`[LỖI QUY TRÌNH] ${err.message}`);
      recordHandoff('Xưởng Thật', 'Sếp', `Lỗi: ${err.message}`, 'ERROR');
      setStatus('error', '⚠ CÓ LỖI', `Lỗi: ${err.message}`);
    }
  }

  async function proceedToCodePhase() {
    if (!state.slug) return;
    try {
      state.stepState[2] = 'done';
      state.stepState[3] = 'active';
      state.stepTime[3] = formatClock();
      renderStepper();

      // GATE 4: Biên dịch thật & tạo mã nguồn (Phần Code)
      setStatus('building', '⚙ BƯỚC 4/5: PHẦN CODE & BIÊN DỊCH', buildRunningFooterText());
      sim.setPaused(false);
      sim.jumpToStage(2);
      if (leaderMrt.isAutoWalkEnabled()) leaderMrt.walkToDepartment(2);

      const built = await buildRealProject(state.slug);
      state.buildResult = built;
      if (built.previewUrl) state.previewUrl = built.previewUrl;
      if (built.outputs?.[0]?.content) state.previewHtmlFallback = built.outputs[0].content;
      if (built.previewHtml) state.previewHtmlFallback = built.previewHtml;
      setActiveRealProject({ ...built.meta, projectDir: built.projectDir });
      appendFactoryLog(built.logs || []);
      await refreshCodeBundle(state.slug);
      await refreshFactoryState();
      loadPreviewFrame(true);

      state.stepState[3] = 'done';
      state.stepState[4] = 'active';
      state.stepTime[4] = formatClock();
      recordHandoff(
        'Đội Xây dựng & QA Khang Đỗ',
        'Sếp (Cổng Nghiệm Thu)',
        `Hoàn tất phần Code & build ${built.ok ? 'THÀNH CÔNG' : 'CẦN KIỂM TRA'} • Chờ duyệt đưa vào Phòng Code`,
        built.ok ? 'AWAITING_REVIEW' : 'WARN'
      );
      renderStepper();

      sim.jumpToStage(3);
      if (leaderMrt.isAutoWalkEnabled()) leaderMrt.walkToDepartment(3);
      sim.setPaused(true);

      setStatus(
        'awaiting_review',
        '👁 CHỜ SẾP NGHIỆM THU',
        'Phần Code đã hoàn tất! Bấm "Đạt yêu cầu → Leader tổng hợp vào Phòng Code" hoặc yêu cầu AI chỉnh sửa.'
      );

      if (citVoice.getState?.().ready) {
        citVoice.speakAsLeader(
          `Đã hoàn tất phần code và biên dịch xong ${state.projectCfg?.name || state.slug}. Mời Sếp nghiệm thu để Leader tổng hợp vào Phòng Code.`,
          false
        );
      }
    } catch (err) {
      if (/429|hết hạn mức|quota|resource_exhausted/i.test(String(err?.message || ''))) {
        markModelQuotaExhausted(getActiveApiConfig()?.model || 'gemini-4-hydrogen', 'Hết hạn mức (429)');
      }
      appendFactoryLog(`[LỖI PHẦN CODE] ${err.message}`);
      recordHandoff('Phần Code', 'Sếp', `Lỗi: ${err.message}`, 'ERROR');
      setStatus('error', '⚠ CÓ LỖI', `Lỗi: ${err.message}`);
    }
  }

  async function runCloudWorkflowFinish(cfg) {
    setStatus('building', '☁ BƯỚC 3/5: CLOUD BUILD', 'Đang đẩy lệnh GitHub Actions Cloud Build (.APK/.EXE)...');
    sim.jumpToStage(2);
    const built = await triggerCloudBuild({
      ...cfg,
      onLog: (line) => appendFactoryLog(line),
      localDispatchFn: dispatchCloudViaLocalBridge,
    });
    state.buildResult = built;
    state.slug = built.slug || state.slug;
    setActiveRealProject({ ...built.meta, projectDir: built.projectDir });
    await refreshFactoryState();

    state.stepState[1] = 'done';
    state.stepState[2] = 'done';
    state.stepState[3] = 'active';
    state.stepTime[2] = formatClock();
    state.stepTime[3] = formatClock();
    recordHandoff('GitHub Cloud Build', 'Sếp (Nghiệm Thu)', `Đã hoàn tất Cloud Build (${built.outputs?.length || 0} sản phẩm)`, 'AWAITING_REVIEW');
    renderStepper();
    setStatus('awaiting_review', '👁 CLOUD BUILD XONG', 'Sếp có thể kiểm tra kết quả Cloud Build hoặc duyệt hoàn tất.');
    showBuildCompleteToast(built, cfg.name);
  }

  async function requestRevision(feedbackText) {
    const clean = String(feedbackText || '').trim();
    if (!clean || !state.slug) return;
    const shown = clean === SYNC_DESIGN_TOKEN ? 'Đồng bộ thiết kế mới nhất & chỉ thị của các AI Agent vào mã nguồn' : clean;
    try {
      setStatus('revising', '🛠 AI ĐANG CHỈNH SỬA', `Đang chuyển góp ý "${shown}" tới Minh Thư, Quốc Anh & Huy Hoàng...`);
      recordHandoff('Sếp (Góp ý)', 'Minh Thư • Quốc Anh • Huy Hoàng', `Yêu cầu chỉnh sửa: "${shown}"`, 'REVISE');

      agentNet.postExternalAgentUpdate?.(1, `Tiếp nhận chỉnh sửa: ${shown}`, `Cập nhật đặc tả v${(state.blueprint?.revisionNumber || 1) + 1}`);
      agentNet.postExternalAgentUpdate?.(2, `Đang chỉnh sửa giao diện`, shown);
      agentNet.postExternalAgentUpdate?.(3, `Điều chỉnh kiến trúc theo góp ý`, shown);
      if (leaderMrt.isAutoWalkEnabled()) leaderMrt.walkToDepartment(0);

      const geminiApiKey = citVoice.getState?.()?.config?.geminiApiKey || '';
      const res = await reviseRealProject({
        slug: state.slug,
        feedback: clean,
        geminiApiKey,
        handoffs: state.handoffs,
      });

      state.blueprint = res.blueprint;
      sim.applyBlueprint?.(state.blueprint);
      state.buildResult = res.buildResult || res;
      if (res.previewUrl) state.previewUrl = res.previewUrl;
      if (res.previewHtml) state.previewHtmlFallback = res.previewHtml;
      if (res.files?.length) state.files = res.files;
      if (res.meta) setActiveRealProject({ ...res.meta, projectDir: res.projectDir || res.meta.projectDir });
      appendFactoryLog(res.logs || []);

      renderHeader();
      renderAnalysisPane();
      renderCodeFiles();
      loadPreviewFrame(true);
      await refreshFactoryState();

      // Nếu dự án đang dùng code AI thật, sinh lại bản Web theo góp ý mới.
      if (state.aiGenerated && clean !== SYNC_DESIGN_TOKEN) {
        state.codegenPromise = runAiCodegen({ feedback: clean });
        state.codegenPromise?.catch(() => {});
      }

      recordHandoff(
        'Quốc Anh & Đội Xây dựng',
        'Sếp (Nghiệm Thu lại)',
        `Đã cập nhật giao diện & build lại phiên bản v${state.blueprint?.revisionNumber || 2}`,
        'AWAITING_REVIEW'
      );
      state.stepTime[3] = formatClock();
      renderStepper();
      if (revisionInputEl) revisionInputEl.value = '';
      setStatus(
        'awaiting_review',
        `👁 ĐÃ SỬA v${state.blueprint?.revisionNumber || 2}`,
        'Giao diện & mã nguồn đã được AI Agents cập nhật. Mời Sếp kiểm tra lại hoặc bấm Duyệt.'
      );
    } catch (err) {
      appendFactoryLog(`[LỖI CHỈNH SỬA] ${err.message}`);
      setStatus('awaiting_review', '⚠ LỖI CHỈNH SỬA', `Chưa sửa được: ${err.message}`);
    }
  }

  async function approveAndConsolidate() {
    if (!state.slug) return;
    try {
      recordHandoff('Sếp', 'Đội Xây dựng & Leader MRT', 'Xác nhận ĐẠT YÊU CẦU — Bắt đầu thực thi Build & tổng hợp vào Phòng Code', 'APPROVED');

      // Chờ lượt sinh code AI đang chạy nền xong rồi mới build/tổng hợp — nếu
      // không, Phòng Code sẽ nhận giao diện mẫu thay vì bản AI thật.
      if (state.codegenPromise) {
        setStatus('building', '⏳ ĐANG CHỜ AI SINH CODE XONG', 'MRT Factory đang sinh xong code Web thật — chờ một lát để Phòng Code nhận đúng bản AI...');
        appendFactoryLog('[PHÒNG CODE] Đang chờ MRT Factory sinh xong code Web thật rồi mới tổng hợp...');
        await state.codegenPromise.catch(() => {});
      }

      // Chỉ thực thi Build Thật sau khi Sếp đã bấm "Đạt yêu cầu"
      if (!state.buildResult) {
        state.stepState[2] = 'done';
        state.stepState[3] = 'active';
        state.stepTime[3] = formatClock();
        renderStepper();

        setStatus('building', '⚙ BƯỚC 4/5: ĐANG THỰC THI BUILD', buildRunningFooterText());
        sim.setPaused(false);
        sim.jumpToStage(2);
        if (leaderMrt.isAutoWalkEnabled()) leaderMrt.walkToDepartment(2);

        const built = await buildRealProject(state.slug);
        state.buildResult = built;
        if (built.previewUrl) state.previewUrl = built.previewUrl;
        if (built.outputs?.[0]?.content) state.previewHtmlFallback = built.outputs[0].content;
        if (built.previewHtml) state.previewHtmlFallback = built.previewHtml;
        setActiveRealProject({ ...built.meta, projectDir: built.projectDir });
        appendFactoryLog(built.logs || []);
        await refreshCodeBundle(state.slug);
        await refreshFactoryState();
        loadPreviewFrame(true);

        state.stepState[3] = 'done';
        recordHandoff(
          'Đội Xây dựng & QA Khang Đỗ',
          'Leader MRT',
          `Hoàn tất build ${built.ok ? 'THÀNH CÔNG' : 'CẦN KIỂM TRA'} • Chuyển Leader tổng hợp Phòng Code`,
          built.ok ? 'DONE' : 'WARN'
        );
        renderStepper();
      }

      setStatus('consolidating', '📦 LEADER ĐANG TỔNG HỢP', 'Leader MRT đang tổng hợp giao diện & code đã build đưa vào Phòng Code...');

      // Tự chữa lần cuối trước khi tổng hợp: nếu file giao diện trong bundle
      // vẫn là bản mẫu trong khi bản AI đã về, ghi đè lại rồi tải lại bundle.
      const uiPreviewFile = (state.files || []).find((f) => f.path === 'ui-preview/index.html');
      const aiLineCount = state.aiHtml ? state.aiHtml.split('\n').length : 0;
      if (state.aiHtml && uiPreviewFile && uiPreviewFile.lineCount && Math.abs(uiPreviewFile.lineCount - aiLineCount) > 2) {
        appendFactoryLog(`[PHÒNG CODE] File giao diện trong bundle (${uiPreviewFile.lineCount} dòng) chưa khớp bản AI (${aiLineCount} dòng) — đang đồng bộ lại trước khi tổng hợp...`);
        await saveAiWebAppHtml({ slug: state.slug, html: state.aiHtml, source: 'ai' });
        await refreshCodeBundle(state.slug);
      }

      const res = await consolidateRealProject({
        slug: state.slug,
        handoffs: state.handoffs,
      });
      state.codeRoomBundle = res.bundle;
      state.antigravityPrompt = res.antigravityPrompt || res.bundle?.antigravityPrompt || '';
      if (res.files?.length) state.files = res.files;
      if (res.meta) setActiveRealProject({ ...res.meta, projectDir: res.projectDir || res.meta.projectDir });
      appendFactoryLog(res.logs || []);

      // Deliver into 3D Phòng Code (Department index 2: stations 9, 10, 11)
      workstations.setCodeRoomBundle?.(res.bundle);
      sim.setPaused(false);
      sim.jumpToStage(2);
      if (leaderMrt.isAutoWalkEnabled()) leaderMrt.walkToDepartment(2);
      focusDepartment(2);
      agentNet.broadcastDirective?.(
        `Leader MRT đã tổng hợp giao diện v${res.bundle?.revision || 1} & mã nguồn "${res.bundle?.projectName || state.slug}" đưa vào Phòng Code (Phúc Thịnh, Bảo Long, Linh Trần)!`,
        sim.getState()
      );

      state.stepState[3] = 'done';
      state.stepState[4] = 'done';
      state.stepTime[4] = formatClock();
      recordHandoff(
        'Leader MRT',
        'Phòng Code (Phúc Thịnh • Bảo Long • Linh Trần)',
        `Đã tổng hợp ${res.files?.length || 0} tệp mã nguồn & giao diện v${res.bundle?.revision || 1} vào Phòng Code`,
        'DONE'
      );

      renderStepper();
      renderCodeRoomPane();
      renderCodeFiles();
      switchLeftTab('coderoom');
      await refreshFactoryState();

      setStatus(
        'code_room_ready',
        '✅ ĐÃ ĐƯA VÀO PHÒNG CODE',
        'Leader MRT đã đưa giao diện & code vào Phòng Code! Bấm "🚀 Mở trên Antigravity" để tiếp tục lập trình.'
      );
      if (state.buildResult) {
        showBuildCompleteToast(state.buildResult, state.projectCfg?.name || res.bundle?.projectName || state.slug);
      }
      if (citVoice.getState?.().ready) {
        citVoice.speakAsLeader(
          `Đã nghiệm thu đạt yêu cầu. Leader MRT đã tổng hợp giao diện và mã nguồn đưa vào Phòng Code. Sếp có thể mở Antigravity để tiếp tục phát triển.`,
          false
        );
      }
    } catch (err) {
      appendFactoryLog(`[LỖI TỔNG HỢP] ${err.message}`);
      setStatus('awaiting_review', '⚠ LỖI TỔNG HỢP', err.message);
    }
  }

  async function openInAntigravity() {
    if (!state.slug) return;
    try {
      const res = await openRealProjectInAntigravity(state.slug);
      state.antigravityPrompt = res.antigravityPrompt || state.antigravityPrompt;
      try {
        await navigator.clipboard.writeText(state.antigravityPrompt);
      } catch {
        // Ignore clipboard denial
      }
      recordHandoff('Leader MRT', 'Antigravity IDE', res.message || 'Mở dự án trên Antigravity', 'DONE');
      appendFactoryLog(`[ANTIGRAVITY] ${res.message}`);
      renderCodeRoomPane();
      if (footerStatusEl) {
        footerStatusEl.textContent = `${res.message} (Đã copy Prompt vào Clipboard!)`;
      }
    } catch (err) {
      appendFactoryLog(`[LỖI ANTIGRAVITY] ${err.message}`);
    }
  }

  async function loadExistingProject(proj) {
    state.scaffolded = true;
    state.dsLog = [];
    renderDsLog();
    if (!proj?.slug) return;
    openWindow();
    state.slug = proj.slug;
    state.projectCfg = {
      name: proj.name,
      platforms: proj.platforms || ['android', 'windows'],
      description: proj.description || proj.name,
      warrantyMonths: proj.warrantyMonths || 24,
    };
    state.blueprint = proj.blueprint || null;
    state.handoffs = Array.isArray(proj.workflow?.handoffs) ? [...proj.workflow.handoffs] : [];
    // Chỉ giữ link xem trước khi nó mở được thật: URL tuyệt đối (VD link công
    // khai của Worker) hoặc khi có máy chủ thật. Đường /preview/<slug>/ trên
    // web tĩnh mở ra 404 GitHub Pages trong iframe — để trống để
    // refreshCodeBundle nạp bản HTML dự phòng qua srcdoc.
    const rawPreview = proj.previewUrl || '';
    state.previewUrl = /^https?:\/\//i.test(rawPreview)
      ? rawPreview
      : (typeof window !== 'undefined' && window.__MRT_WEB_ENGINE__ ? '' : `/preview/${proj.slug}/`);
    state.buildResult = { ok: true, slug: proj.slug, projectDir: proj.projectDir, outputs: proj.outputs || [], meta: proj };
    state.stepState = proj.workflow?.status === 'code_room_ready'
      ? ['done', 'done', 'done', 'done', 'done']
      : ['done', 'done', 'done', 'active', 'pending'];
    state.stepTime = ['✓', '✓', '✓', formatClock(), proj.workflow?.codeRoomDeliveredAt ? formatClock(new Date(proj.workflow.codeRoomDeliveredAt)) : ''];

    renderHeader();
    renderStepper();
    renderTimelinePane();
    await refreshCodeBundle(proj.slug);
    if (!state.blueprint) {
      const a = await analyzeRealRequirement(state.projectCfg);
      state.blueprint = a.blueprint;
    }
    renderAnalysisPane();
    renderCodeRoomPane();
    setStatus(
      proj.workflow?.status === 'code_room_ready' ? 'code_room_ready' : 'awaiting_review',
      proj.workflow?.status === 'code_room_ready' ? '✅ ĐÃ VÀO PHÒNG CODE' : '👁 ĐANG XEM GIAO DIỆN',
      'Sếp có thể kiểm thử giao diện, nhập góp ý để AI sửa, hoặc tổng hợp vào Phòng Code & mở Antigravity.'
    );
  }

  function toggleMaximize(forceState) {
    if (!winEl) return;
    const nextMax = typeof forceState === 'boolean' ? forceState : !winEl.classList.contains('maximized');
    winEl.classList.toggle('maximized', nextMax);
    if (nextMax) {
      winEl.classList.remove('minimized');
      if (btnMin) btnMin.textContent = '–';
    }
    if (btnMax) {
      btnMax.textContent = nextMax ? '🗗' : '⛶';
      btnMax.title = nextMax ? 'Thu về kích thước mặc định' : 'Phóng to toàn màn hình Xưởng Thật';
    }
  }

  // Bind UI events
  btnMax?.addEventListener('click', () => toggleMaximize());
  winEl?.querySelector('.fs-header')?.addEventListener('dblclick', (e) => {
    if (e.target.closest('button')) return;
    toggleMaximize();
  });
  btnClose?.addEventListener('click', closeWindow);
  for (const btn of paneTabs) {
    btn.addEventListener('click', () => switchLeftTab(btn.dataset.fsTab));
  }
  viewPreviewBtn?.addEventListener('click', () => switchRightView('preview'));
  viewCodeBtn?.addEventListener('click', () => switchRightView('code'));
  modeBothBtn?.addEventListener('click', () => setPreviewDevice('both'));
  modeMobileBtn?.addEventListener('click', () => setPreviewDevice('mobile'));
  modeDesktopBtn?.addEventListener('click', () => setPreviewDevice('desktop'));
  reloadPreviewBtn?.addEventListener('click', () => loadPreviewFrame(true));
  openTabBtn?.addEventListener('click', () => {
    if (state.previewUrl && !previewRouteIsDead(state.previewUrl)) {
      window.open(resolveFactoryAssetUrl(state.previewUrl), '_blank', 'noopener');
      return;
    }
    // Chế độ Web Engine không có previewUrl (hoặc đường preview chết trên web
    // tĩnh): mở bản HTML đang xem bằng blob URL.
    const html = state.aiHtml || state.previewHtmlFallback;
    if (html) {
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      window.open(URL.createObjectURL(blob), '_blank', 'noopener');
      return;
    }
    if (footerStatusEl) footerStatusEl.textContent = 'Chưa có giao diện để mở — hãy chạy Xưởng Thật trước.';
    appendFactoryLog('[XEM TRƯỚC] Chưa có giao diện để mở trên tab mới.');
  });

  for (const chip of revisionChips) {
    chip.addEventListener('click', () => {
      if (!revisionInputEl) return;
      revisionInputEl.value = chip.dataset.fsRevChip || chip.textContent;
      revisionInputEl.focus();
    });
  }

  revisionFormEl?.addEventListener('submit', (e) => {
    e.preventDefault();
    requestRevision(revisionInputEl?.value || '');
  });

  btnApprove?.addEventListener('click', approveAndConsolidate);
  btnAutoApprove?.addEventListener('click', autoApproveAll);
  btnDownloadZip?.addEventListener('click', downloadProjectZip);
  btnAntigravity?.addEventListener('click', openInAntigravity);
  btnCopyPrompt?.addEventListener('click', async () => {
    const promptTxt =
      state.antigravityPrompt ||
      `Hãy mở dự án "${state.projectCfg?.name || state.slug}", đọc docs/PROGRAMMING_PLAN.md & docs/SRS.md để tiếp tục phát triển trên Antigravity.`;
    try {
      await navigator.clipboard.writeText(promptTxt);
      if (footerStatusEl) footerStatusEl.textContent = '✓ Đã copy Prompt Antigravity vào Clipboard!';
    } catch {
      appendFactoryLog(`[PROMPT] ${promptTxt}`);
    }
  });
  btnFocusCodeRoom?.addEventListener('click', () => {
    sim.jumpToStage(2);
    if (leaderMrt.isAutoWalkEnabled()) leaderMrt.walkToDepartment(2);
    focusDepartment(2);
  });

  const LOCKED_STATUSES = ['analyzing', 'scaffolding', 'awaiting_design', 'building', 'awaiting_review', 'revising', 'consolidating'];

  // ------------------------------------------------------------------
  // Per-agent prompts + Design Studio (real-time UI editing by Quốc Anh)
  // ------------------------------------------------------------------
  const dsAgent = AGENTS.find((a) => a.ux);

  function projectPlatforms() {
    return state.projectCfg?.platforms || getActiveRealProject?.()?.platforms || ['android', 'windows'];
  }

  function setDsDevice(mode) {
    state.dsDevice = mode === 'mobile' || mode === 'both' ? mode : 'desktop';
    for (const b of dsDevBtns) b.classList.toggle('active', b.dataset.dsDevice === state.dsDevice);
    const desktopEl = document.getElementById('ds-dev-desktop');
    desktopEl?.classList.toggle('hidden', state.dsDevice === 'mobile');
    dsDevMobileEl?.classList.toggle('hidden', state.dsDevice === 'desktop');
    if (state.dsDevice !== 'desktop') loadPreviewFrame(false);
  }

  function dsSetState(kind, text) {
    if (!dsStateEl) return;
    dsStateEl.dataset.state = kind;
    dsStateEl.textContent = text;
  }

  let dsToastTimer = 0;
  function dsToast(text, isErr = false) {
    if (!dsToastEl) return;
    dsToastEl.textContent = text;
    dsToastEl.classList.toggle('err', isErr);
    dsToastEl.classList.remove('hidden');
    clearTimeout(dsToastTimer);
    dsToastTimer = setTimeout(() => dsToastEl.classList.add('hidden'), 3400);
  }

  function renderDsLog() {
    if (!dsLogEl) return;
    dsLogEl.innerHTML = state.dsLog.length
      ? state.dsLog
          .slice(0, 6)
          .map((e) => `<div><b>${escapeHtml(e.time)}</b> • ${escapeHtml(e.prompt)} → ${escapeHtml(e.summary)} <i>(${e.ms}ms)</i></div>`)
          .join('')
      : `<div>${tr('Chưa có chỉnh sửa nào. Gõ yêu cầu cho Quốc Anh rồi nhấn Gửi.', 'No edits yet. Type a UI request for Quoc Anh and click Send.')}</div>`;
  }

  /** Push already-built HTML into every preview frame immediately (no reload, no rebuild). */
  function pushPreviewHtml(html) {
    state.previewHtmlFallback = html;
    for (const fr of [previewFrameEl, previewFrame2El, dsFrameEl, dsFrame2El]) {
      if (!fr) continue;
      fr.removeAttribute('src');
      fr.srcdoc = html;
    }
  }

  function agentReadyError() {
    if (!state.slug || !state.blueprint) return 'AI chưa phân tích xong yêu cầu — hãy chờ Bước 1 hoàn tất.';
    if (!state.scaffolded) return 'Dự án chưa được dựng khung (Bước 2) — chờ giây lát rồi gửi lại.';
    return '';
  }

  /** Send one prompt to one agent and reflect the result everywhere (3D office, timeline, preview). */
  async function dispatchAgentPrompt(agentId, prompt) {
    const agent = AGENTS.find((a) => a.id === agentId);
    const err = agentReadyError();
    if (!agent) throw new Error('AI Agent không tồn tại.');
    if (err) throw new Error(err);

    agentNet.postExternalAgentUpdate?.(agent.station, `Nhận chỉ thị riêng: ${prompt.slice(0, 60)}`, agent.ux ? 'Đang chỉnh giao diện trực tiếp' : `Cập nhật kế hoạch ${agent.role}`);
    const t0 = performance.now();
    const res = await sendAgentPrompt({ slug: state.slug, agentId, prompt });
    const ms = Math.round(performance.now() - t0);

    state.blueprint = res.blueprint;
    sim.applyBlueprint?.(state.blueprint);
    if (res.previewHtml) pushPreviewHtml(res.previewHtml);
    const summary = (res.changes || []).join('; ') || 'Đã ghi nhận chỉ thị';
    appendFactoryLog(`[AGENT • ${agent.name}] ${prompt} → ${summary}`);
    recordHandoff('Sếp (Prompt riêng)', `${agent.name} • ${agent.role}`, `Chỉ thị: "${prompt}" → ${summary}`, 'REVISE');
    renderHeader();
    renderAnalysisPane();
    renderTimelinePane();
    return { res, ms, summary, agent };
  }

  async function submitDesignPrompt(raw) {
    const prompt = String(raw || '').trim();
    if (!prompt) return;
    dsSetState('working', 'Quốc Anh đang chỉnh giao diện…');
    if (dsSendBtn) dsSendBtn.disabled = true;
    try {
      const { ms, summary } = await dispatchAgentPrompt(dsAgent.id, prompt);
      state.dsLog.unshift({ time: formatClock(), prompt, summary, ms });
      renderDsLog();
      dsSetState('done', `✓ Đã áp dụng trong ${ms}ms`);
      dsToast(`✓ ${summary}`);
      if (dsInputEl) dsInputEl.value = '';
    } catch (err) {
      dsSetState('error', err.message);
      dsToast(err.message, true);
    } finally {
      if (dsSendBtn) dsSendBtn.disabled = false;
    }
  }

  function renderAgentsPane() {
    if (!paneAgentsEl) return;
    const plats = projectPlatforms();
    const sims = sim.getState();
    const dirs = state.blueprint?.agentDirectives || [];
    const list = AGENTS.filter((a) => !a.platform || plats.includes(a.platform));
    // Preserve what the boss is typing while the pane re-renders
    const drafts = {};
    for (const ta of paneAgentsEl.querySelectorAll('textarea[data-agent-input]')) drafts[ta.dataset.agentInput] = ta.value;

    paneAgentsEl.innerHTML = `
      <div class="ag-team-bar"><button type="button" class="ag-report all" data-report-all="1">${tr('🔊 Nghe báo cáo cả đội', '🔊 Speak Team Report')}</button><button type="button" class="ag-report" data-report-stop="1">${tr('⏹ Dừng', '⏹ Stop')}</button><span class="ag-speaking" data-speaking></span></div>
      <p class="ag-intro">${tr('Mỗi AI Agent có một ô <strong>prompt riêng</strong>: giao yêu cầu chỉnh sửa hoặc tùy biến đúng chuyên môn của họ. Quốc Anh (UX/UI) áp dụng ngay vào giao diện; các agent khác ghi chỉ thị vào kế hoạch lập trình và brief Antigravity để đội code tuân thủ.', 'Each AI Agent has a <strong>dedicated prompt</strong> for their specialty. Quoc Anh (UX/UI) applies UI edits live; other agents record directives into the implementation plan and Antigravity brief.')}</p>
      <div class="ag-grid">
        ${list
          .map((a) => {
            const mine = dirs.filter((d) => d.agentId === a.id).slice(-2).reverse();
            let doing = '';
            try { doing = agentNet.getAgentStatus?.(a.station, sims)?.currentAction || ''; } catch { doing = ''; }
            return `
          <section class="ag-card ${a.ux ? 'ag-ux' : ''}" style="--ag:${a.color}" data-agent="${a.id}">
            <div class="ag-head">
              <span class="ag-avatar">${escapeHtml(a.short)}</span>
              <div class="ag-who"><b>${escapeHtml(a.name)}</b><span>${escapeHtml(a.role)} • ${escapeHtml(a.id)}</span></div>
            </div>
            ${doing ? `<p class="ag-now">▸ ${escapeHtml(doing)}</p>` : ''}
            <div class="ag-voice">
              <select data-agent-voice="${a.id}" title="${tr('Giọng đọc của', 'Voice of')} ${escapeHtml(a.name)}"><option value="${escapeHtml(getAgentVoice(a.id))}">${escapeHtml(getAgentVoice(a.id) || tr('Giọng mặc định', 'Default Voice'))}</option></select>
              <button type="button" class="ag-report" data-agent-report="${a.id}">${tr('🔊 Báo cáo', '🔊 Report')}</button>
            </div>
            <div class="ag-chips">${a.chips.map((c) => `<button type="button" class="ag-chip" data-agent-chip="${a.id}" data-text="${escapeHtml(c)}">${escapeHtml(tr(c, c))}</button>`).join('')}</div>
            <div class="ag-form">
              <textarea data-agent-input="${a.id}" rows="2" maxlength="600" placeholder="${escapeHtml(tr(a.ph, `Send instruction to ${a.name} (${a.role})...`))}">${escapeHtml(drafts[a.id] || '')}</textarea>
              <button type="button" class="ag-send" data-agent-send="${a.id}">${tr('Gửi ▶', 'Send ▶')}</button>
            </div>
            <div class="ag-msg" data-agent-msg="${a.id}"></div>
            ${mine.length ? `<ul class="ag-hist">${mine.map((d) => `<li><b>${escapeHtml(formatClock(new Date(d.at)))}</b> ${escapeHtml(d.prompt)}</li>`).join('')}</ul>` : ''}
            ${a.ux ? `<button type="button" class="mini-ctrl-btn ds-open-btn ag-open-studio" data-open-studio="1">${tr('🎨 Mở Studio Thiết kế (xem giao diện thay đổi tức thì)', '🎨 Open Design Studio (live preview)')}</button>` : ''}
          </section>`;
          })
          .join('')}
      </div>`;
    fillVoiceSelects();
  }

  async function fillVoiceSelects() {
    if (!paneAgentsEl) return;
    const allVoices = await listVoices();
    for (const sel of paneAgentsEl.querySelectorAll('select[data-agent-voice]')) {
      const aid = sel.dataset.agentVoice;
      const voices = getVoicesForAgent(aid, allVoices);
      const cur = getAgentVoice(aid, allVoices);
      sel.innerHTML = voices
        .map((v) => `<option value="${escapeHtml(v.id)}" ${v.id === cur ? 'selected' : ''}>${escapeHtml(v.name)}${v.gender === 'female' ? ' ♀' : v.gender === 'male' ? ' ♂' : ''}</option>`)
        .join('');
    }
  }

  function agentReportText(a) {
    const bp = state.blueprint;
    const pname = state.projectCfg?.name || 'dự án';
    if (!bp) return `Em là ${a.name}, ${a.role}. Em chưa nhận được yêu cầu nào để báo cáo. Sếp hãy nhập yêu cầu trước nhé.`;
    const mods = (bp.modules || []).filter((m) => String(m.owner || '').includes(a.id));
    const dirs = (bp.agentDirectives || []).filter((d) => d.agentId === a.id);
    const parts = [`Chào Sếp, em là ${a.name}, ${a.role}.`];
    if (a.id === 'AGENT-BA-02') {
      const labels = (bp.requirementTrace || []).map((r) => r.label).filter(Boolean).slice(0, 6);
      parts.push(`Dự án ${pname}, thuộc lĩnh vực ${bp.domainLabel || 'chưa xác định'}.`, bp.problemSummary || '');
      if (labels.length) parts.push(`Em đã trích ra ${labels.length} ý chính từ yêu cầu của Sếp: ${labels.join(', ')}.`);
    } else if (a.id === 'AGENT-ARC-04') {
      const steps = (bp.programmingDirection || []).slice(0, 4);
      parts.push(`Về hướng lập trình cho ${pname}, em chốt ${(bp.programmingDirection || []).length} bước.`);
      steps.forEach((s, i) => parts.push(`Bước ${i + 1}: ${s}`));
    } else if (a.id === 'AGENT-UX-03') {
      const scr = bp.uiSpec?.screens || [];
      parts.push(`Giao diện ${pname} gồm ${scr.length} màn hình: ${scr.join(', ')}.`);
      if (bp.uiSpec?.theme) parts.push(`Chủ đề ${bp.uiSpec.theme === 'light' ? 'sáng' : 'tối'}, màu nhấn ${bp.uiSpec.accentColor || 'mặc định'}.`);
    }
    if (a.id !== 'AGENT-BA-02' && a.id !== 'AGENT-ARC-04' && mods.length) {
      parts.push(`Em phụ trách ${mods.length} module: ` + mods.map((m) => `${m.name}, ${m.detail}`).join('. ') + '.');
    }
    if (dirs.length) parts.push(`Chỉ thị mới nhất Sếp giao cho em: ${dirs[dirs.length - 1].prompt}.`);
    if (parts.length === 1) parts.push(`Hiện em chưa có hạng mục riêng trong ${pname}. Em đang sẵn sàng chờ bàn giao.`);
    return parts.filter(Boolean).join(' ');
  }

  function teamReportSegments() {
    const plats = projectPlatforms();
    const core = ['AGENT-BA-02', 'AGENT-ARC-04', 'AGENT-UX-03', 'AGENT-TL-05'];
    const bp = state.blueprint;
    const list = AGENTS.filter((a) => (!a.platform || plats.includes(a.platform)) && (core.includes(a.id) ||
      (bp?.modules || []).some((m) => String(m.owner || '').includes(a.id)) ||
      (bp?.agentDirectives || []).some((d) => d.agentId === a.id)));
    const segs = list.map((a) => ({ agentId: a.id, label: a.name + ' (' + a.role + ')', text: agentReportText(a) }));
    const hand = state.handoffs.length;
    segs.push({
      agentId: 'LEADER',
      label: 'Leader MRT',
      text: `Leader MRT tổng hợp: dự án ${state.projectCfg?.name || ''} đã qua ${hand} mốc bàn giao, hiện ở phiên bản ${(bp?.revisionHistory || []).length + 1}. Mời Sếp xem giao diện và duyệt hoặc góp ý chỉnh sửa.`,
    });
    return segs;
  }

  function showSpeaking(text) {
    for (const el of document.querySelectorAll('[data-speaking]')) el.textContent = text;
  }

  function runReport(segments) {
    showSpeaking('⏳ Đang chuẩn bị giọng đọc…');
    speakSegments(segments, {
      onSegment: (s) => showSpeaking(`🔊 ${s.label} đang báo cáo (${s.index + 1}/${s.total}) — giọng ${s.voice || 'mặc định'}`),
      onEnd: () => showSpeaking(''),
      onError: (e) => showSpeaking('⚠ ' + (e.message || 'Không đọc được')),
    });
  }

  async function handleAgentSend(agentId) {
    const ta = paneAgentsEl.querySelector(`textarea[data-agent-input="${agentId}"]`);
    const msg = paneAgentsEl.querySelector(`[data-agent-msg="${agentId}"]`);
    const btn = paneAgentsEl.querySelector(`[data-agent-send="${agentId}"]`);
    const prompt = (ta?.value || '').trim();
    if (!prompt) {
      if (msg) { msg.className = 'ag-msg err'; msg.textContent = 'Hãy nhập yêu cầu cho agent này.'; }
      return;
    }
    if (btn) btn.disabled = true;
    if (msg) { msg.className = 'ag-msg'; msg.textContent = 'Đang gửi chỉ thị…'; }
    try {
      const { ms, summary, agent } = await dispatchAgentPrompt(agentId, prompt);
      if (agent.ux) {
        state.dsLog.unshift({ time: formatClock(), prompt, summary, ms });
        renderDsLog();
      }
      renderAgentsPane();
      const msg2 = paneAgentsEl.querySelector(`[data-agent-msg="${agentId}"]`);
      if (msg2) { msg2.className = 'ag-msg ok'; msg2.textContent = `✓ ${summary} (${ms}ms)`; }
    } catch (err) {
      if (msg) { msg.className = 'ag-msg err'; msg.textContent = err.message; }
      if (btn) btn.disabled = false;
    }
  }

  paneAnalysisEl?.addEventListener('click', (e) => {
    if (e.target.closest('[data-report-all]')) runReport(teamReportSegments());
  });
  paneAgentsEl?.addEventListener('change', (e) => {
    const sel = e.target.closest?.('select[data-agent-voice]');
    if (!sel) return;
    setAgentVoice(sel.dataset.agentVoice, sel.value);
    const a = AGENTS.find((x) => x.id === sel.dataset.agentVoice);
    if (a) runReport([{ agentId: a.id, label: a.name, text: `Xin chào Sếp, em là ${a.name}. Đây là giọng đọc mới của em.` }]);
  });
  paneAgentsEl?.addEventListener('click', (e) => {
    const rep1 = e.target.closest('[data-agent-report]');
    if (rep1) {
      const a = AGENTS.find((x) => x.id === rep1.dataset.agentReport);
      if (a) runReport([{ agentId: a.id, label: a.name + ' (' + a.role + ')', text: agentReportText(a) }]);
      return;
    }
    if (e.target.closest('[data-report-all]')) { runReport(teamReportSegments()); return; }
    if (e.target.closest('[data-report-stop]')) { stopSpeaking(); showSpeaking(''); return; }
    const chip = e.target.closest('[data-agent-chip]');
    if (chip) {
      const ta = paneAgentsEl.querySelector(`textarea[data-agent-input="${chip.dataset.agentChip}"]`);
      if (ta) { ta.value = chip.dataset.text; ta.focus(); }
      return;
    }
    const send = e.target.closest('[data-agent-send]');
    if (send) { handleAgentSend(send.dataset.agentSend); return; }
    if (e.target.closest('[data-open-studio]')) { switchRightView('design'); dsInputEl?.focus(); }
  });
  paneAgentsEl?.addEventListener('keydown', (e) => {
    const ta = e.target.closest?.('textarea[data-agent-input]');
    if (ta && e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); handleAgentSend(ta.dataset.agentInput); }
  });

  // Mở Studio ngay trong trang hub (lớp phủ toàn màn hình), đưa thiết kế demo cuối cùng sang Studio.
  function openStudioInPage(url) {
    let ov = document.getElementById('studio-overlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'studio-overlay';
      ov.innerHTML = '<div class="so-bar"><b>🎨 Studio Thiết kế Toàn Trang (Demo cuối cùng → Chỉnh sửa & Áp dụng)</b><span class="so-loading" id="so-loading">⏳ Đang tải Studio…</span><span class="so-sp"></span><button class="so-btn" id="so-apply" type="button" style="background:linear-gradient(135deg,#10b981,#06b6d4);color:#04121f;font-weight:700">✅ Áp dụng &amp; Cập nhật Demo</button><a class="so-btn" id="so-tab" target="_blank" rel="noopener">↗ Tab mới</a><button class="so-btn" id="so-close" type="button">✕ Đóng</button></div><iframe id="so-frame" title="Studio Thiết kế"></iframe>';
      document.body.appendChild(ov);
      const closeOverlay = async (syncPreview = false) => {
        ov.classList.remove('open');
        ov.querySelector('#so-frame').src = 'about:blank';
        if (syncPreview && state.slug) {
          loadPreviewFrame(true);
          await refreshCodeBundle(state.slug);
          if (state.status === 'awaiting_design') {
            recordHandoff('Sếp (Studio Toàn Trang)', 'Màn hình Demo', 'Đã chỉnh sửa & áp dụng thiết kế trong Studio toàn trang', 'DONE');
            renderStepper();
          }
        }
      };
      ov.querySelector('#so-apply').addEventListener('click', () => closeOverlay(true));
      ov.querySelector('#so-close').addEventListener('click', () => closeOverlay(true));
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && ov.classList.contains('open')) closeOverlay(true); });
      window.addEventListener('message', async (ev) => {
        if (ev?.data?.type === 'mrt-studio-applied' && state.slug) {
          loadPreviewFrame(true);
          await refreshCodeBundle(state.slug);
        }
      });
    }
    const frame = ov.querySelector('#so-frame');
    frame.onload = () => {
      ov.querySelector('#so-loading')?.remove();
      try {
        frame.contentWindow?.postMessage(
          { type: 'mrt-demo-snapshot', slug: state.slug, html: state.previewHtmlFallback || '' },
          '*'
        );
      } catch { /* ignore */ }
    };
    frame.src = url;
    ov.querySelector('#so-tab').href = url;
    ov.classList.add('open');
  }
  const launchFullStudio = () => {
    if (!state.slug && !state.previewHtmlFallback) {
      appendFactoryLog('[STUDIO] Chưa có giao diện demo để đưa qua Studio — hãy chạy Xưởng Thật trước.');
      if (footerStatusEl) footerStatusEl.textContent = 'Chưa có giao diện demo — hãy chạy Xưởng Thật trước.';
      return;
    }
    const q = state.slug ? `?slug=${encodeURIComponent(state.slug)}&from=demo` : '?from=demo';
    openStudioInPage(resolveFactoryAssetUrl(`/studio.html${q}`));
  };
  viewDesignBtn?.addEventListener('click', () => { switchRightView('design'); dsInputEl?.focus(); });
  document.getElementById('btn-fs-studio-page')?.addEventListener('click', launchFullStudio);
  btnOpenStudioGate?.addEventListener('click', launchFullStudio);
  btnProceedCode?.addEventListener('click', proceedToCodePhase);
  for (const b of dsDevBtns) b.addEventListener('click', () => setDsDevice(b.dataset.dsDevice));
  dsFormEl?.addEventListener('submit', (e) => { e.preventDefault(); submitDesignPrompt(dsInputEl?.value); });
  for (const c of document.querySelectorAll('[data-ds-chip]')) {
    c.addEventListener('click', () => { if (dsInputEl) dsInputEl.value = c.dataset.dsChip; submitDesignPrompt(c.dataset.dsChip); });
  }
  let dsLiveTimer = 0;
  dsInputEl?.addEventListener('input', () => {
    if (!dsLiveEl?.checked) return;
    clearTimeout(dsLiveTimer);
    const v = dsInputEl.value;
    if (v.trim().length >= 4) dsLiveTimer = setTimeout(() => submitDesignPrompt(v), 900);
  });
  dsSyncBtn?.addEventListener('click', () => {
    if (state.status === 'awaiting_review' || state.status === 'idle') requestRevision(SYNC_DESIGN_TOKEN);
  });
  renderDsLog();
  onEnergyChange(() => {
    if (state.blueprint) renderAnalysisPane();
  });

  function refreshLanguage() {
    renderHeader();
    renderStepper();
    renderAnalysisPane();
    renderTimelinePane();
    renderCodeRoomPane();
    renderCodeFiles();
    renderDsLog();
    if (state.status === 'idle') {
      setStatus('idle', tr('SẴN SÀNG', 'READY'), tr('Kiểm tra giao diện khi build rồi chọn duyệt hoặc yêu cầu AI sửa.', 'Review the UI, then approve to build or request AI revisions.'));
    }
  }

  return {
    startWorkflow,
    requestRevision,
    approveAndConsolidate,
    openInAntigravity,
    loadExistingProject,
    openWindow,
    closeWindow,
    revealWindow,
    refreshLanguage,
    // True while the factory waits for the boss: the 3D company must NOT auto-advance
    // to testing/release/warranty before "Đạt yêu cầu" is pressed.
    isGateLocked: () => LOCKED_STATUSES.includes(state.status),
    getState: () => state,
  };
}
