import { DEPARTMENTS, EMPLOYEES_18 } from '../sim/softwareCompany.js';
import { getAgentAssignment } from '../sim/agentModels.js';
import { LEADER_STATION_IDX } from '../sim/agentNetwork.js';

const STORAGE_KEY = 'mrt_report_screen_cfg_v1';

const THEMES = [
  { id: 'dark-tech', label: 'Tối Công Nghệ' },
  { id: 'exec-white', label: 'Nền Trắng Chữ Đỏ' },
  { id: 'champagne-luxury', label: 'Kính Champagne' },
  { id: 'emerald-ops', label: 'Xanh Vận Hành' },
];

const ACCENTS = ['#38bdf8', '#dc2626', '#f59e0b', '#10b981', '#818cf8'];

const SIZE_ORDER = ['sm', 'md', 'lg'];
const SIZE_LABELS = { sm: 'Nhỏ', md: 'Vừa', lg: 'Rộng' };

const DEFAULT_CFG = {
  title: 'BÁO CÁO TIẾN ĐỘ DỰ ÁN — MRT SOFT HUB',
  theme: 'dark-tech',
  accent: '#38bdf8',
  size: 'md',
  layout: '2col',
  fontScale: 1,
  opacity: 0.92,
  showKpis: true,
  showStages: true,
  showAgents: true,
  showOutputs: true,
  showMemo: true,
  memo: '',
};

function loadConfig() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_CFG };
    return { ...DEFAULT_CFG, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_CFG };
  }
}

function saveConfig(cfg) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
  } catch {
    // Ignore quota issues
  }
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function createReportScreen({
  windowEl,
  onStateChange,
  onSelectDepartment,
  onSpeakReport,
  getRealProjects,
}) {
  const headerTitleEl = document.getElementById('rep-header-title');
  const btnCustomize = document.getElementById('btn-rep-customize');
  const btnSize = document.getElementById('btn-rep-size');
  const btnClose = document.getElementById('btn-close-report');
  const customPanelEl = document.getElementById('rep-custom-panel');

  const cfgTitleInput = document.getElementById('rep-cfg-title');
  const cfgThemesEl = document.getElementById('rep-cfg-themes');
  const cfgAccentsEl = document.getElementById('rep-cfg-accents');
  const layoutButtons = Array.from(document.querySelectorAll('[data-rep-layout]'));
  const scaleButtons = Array.from(document.querySelectorAll('[data-rep-scale]'));
  const opacityInput = document.getElementById('rep-cfg-opacity');
  const opacityValEl = document.getElementById('rep-cfg-opacity-val');

  const chkKpi = document.getElementById('chk-rep-kpi');
  const chkStages = document.getElementById('chk-rep-stages');
  const chkAgents = document.getElementById('chk-rep-agents');
  const chkOutputs = document.getElementById('chk-rep-outputs');
  const chkMemo = document.getElementById('chk-rep-memo');
  const btnResetCfg = document.getElementById('btn-rep-reset');

  const heroEl = document.getElementById('rep-hero');
  const secKpiEl = document.getElementById('rep-sec-kpi');
  const kpiGridEl = document.getElementById('rep-kpi-grid');
  const secStagesEl = document.getElementById('rep-sec-stages');
  const stagesListEl = document.getElementById('rep-stages-list');
  const secAgentsEl = document.getElementById('rep-sec-agents');
  const agentsListEl = document.getElementById('rep-agents-list');
  const secOutputsEl = document.getElementById('rep-sec-outputs');
  const outputsListEl = document.getElementById('rep-outputs-list');
  const secMemoEl = document.getElementById('rep-sec-memo');
  const memoInput = document.getElementById('rep-memo-input');

  const btnSpeak = document.getElementById('btn-rep-speak');
  const btnExport = document.getElementById('btn-rep-export');
  const updatedAtEl = document.getElementById('rep-updated-at');

  let cfg = loadConfig();
  let lastSimState = null;
  let lastAgentState = null;
  let lastAlertMode = false;
  let lastRenderSig = '';

  function isOpen() {
    return Boolean(windowEl && !windowEl.classList.contains('hidden'));
  }

  function applyConfigStyles() {
    if (!windowEl) return;
    for (const t of THEMES) windowEl.classList.remove(`theme-${t.id}`);
    windowEl.classList.add(`theme-${cfg.theme}`);

    for (const s of SIZE_ORDER) windowEl.classList.remove(`size-${s}`);
    windowEl.classList.add(`size-${cfg.size}`);

    windowEl.classList.toggle('layout-1col', cfg.layout === '1col');
    windowEl.classList.toggle('layout-2col', cfg.layout !== '1col');

    windowEl.style.setProperty('--rep-accent', cfg.accent);
    windowEl.style.setProperty('--rep-font-scale', String(cfg.fontScale));
    windowEl.style.setProperty('--rep-bg-alpha', String(cfg.opacity));

    if (headerTitleEl) headerTitleEl.textContent = cfg.title || DEFAULT_CFG.title;
    if (btnSize) btnSize.textContent = SIZE_LABELS[cfg.size] || 'Vừa';

    secKpiEl?.classList.toggle('hidden', !cfg.showKpis);
    secStagesEl?.classList.toggle('hidden', !cfg.showStages);
    secAgentsEl?.classList.toggle('hidden', !cfg.showAgents);
    secOutputsEl?.classList.toggle('hidden', !cfg.showOutputs);
    secMemoEl?.classList.toggle('hidden', !cfg.showMemo);
  }

  function syncControlInputs() {
    if (cfgTitleInput) cfgTitleInput.value = cfg.title;
    if (memoInput && document.activeElement !== memoInput) memoInput.value = cfg.memo || '';
    if (opacityInput) opacityInput.value = String(Math.round(cfg.opacity * 100));
    if (opacityValEl) opacityValEl.textContent = `${Math.round(cfg.opacity * 100)}%`;

    if (chkKpi) chkKpi.checked = Boolean(cfg.showKpis);
    if (chkStages) chkStages.checked = Boolean(cfg.showStages);
    if (chkAgents) chkAgents.checked = Boolean(cfg.showAgents);
    if (chkOutputs) chkOutputs.checked = Boolean(cfg.showOutputs);
    if (chkMemo) chkMemo.checked = Boolean(cfg.showMemo);

    for (const btn of cfgThemesEl?.querySelectorAll('[data-rep-theme]') || []) {
      btn.classList.toggle('active', btn.dataset.repTheme === cfg.theme);
    }
    for (const sw of cfgAccentsEl?.querySelectorAll('[data-rep-accent]') || []) {
      sw.classList.toggle('active', sw.dataset.repAccent === cfg.accent);
    }
    for (const lb of layoutButtons) {
      lb.classList.toggle('active', lb.dataset.repLayout === cfg.layout);
    }
    for (const sb of scaleButtons) {
      sb.classList.toggle('active', Number(sb.dataset.repScale) === Number(cfg.fontScale));
    }
  }

  function commitCfg(patch) {
    cfg = { ...cfg, ...patch };
    saveConfig(cfg);
    applyConfigStyles();
    syncControlInputs();
  }

  function renderReportData(simState, agentState, alertMode, force = false) {
    if (!simState || !isOpen()) return;

    const realProjects = typeof getRealProjects === 'function' ? getRealProjects() || [] : [];
    const matchedReal = realProjects.find((p) => p.slug === simState.project?.slug) || realProjects[0] || null;
    const realSig = matchedReal ? `${matchedReal.slug}:${(matchedReal.outputs || []).length}:${matchedReal.lastBuildAt || ''}` : 'none';
    const overallPct = Math.round((simState.overallProgress ?? 0) * 100);
    const stagePct = Math.round((simState.stageProgress ?? 0) * 100);
    const sig = `${simState.project?.slug}:${simState.stageIndex}:${stagePct}:${overallPct}:${simState.version}:${simState.paused}:${alertMode}:${(simState.warrantyTickets || []).length}:${realSig}:${agentState?.latestMessage?.id || ''}`;

    if (!force && sig === lastRenderSig) return;
    lastRenderSig = sig;

    const proj = simState.project || {};
    const dept = simState.currentDept || DEPARTMENTS[0];
    const doneCount = simState.stageStatus.filter((s) => s === 'done').length;

    if (heroEl) {
      const statusBadge = alertMode
        ? '<span class="rep-status-tag crit">CẢNH BÁO P1</span>'
        : simState.paused
          ? '<span class="rep-status-tag warn">TẠM DỪNG</span>'
          : `<span class="rep-status-tag good">ĐANG CHẠY • BƯỚC ${simState.stageIndex + 1}/6</span>`;

      heroEl.innerHTML = `
        <div class="rep-hero-top">
          <div>
            <div class="rep-proj-title">${escapeHtml(proj.name || 'SmartPOS Bán Hàng')}</div>
            <div class="rep-proj-meta">${escapeHtml((proj.platformLabels || ['Android', 'Windows']).join(' + '))} • ${escapeHtml(simState.version || 'v1.0.0')} • Bảo hành ${proj.warrantyMonths || 24} tháng</div>
          </div>
          <div class="rep-hero-right">
            ${statusBadge}
            <div class="rep-hero-pct">${overallPct}%</div>
          </div>
        </div>
        <div class="rep-bar-track"><div class="rep-bar-fill" style="width:${overallPct}%"></div></div>
      `;
    }

    if (kpiGridEl) {
      const ticketCount = (simState.warrantyTickets || []).length;
      kpiGridEl.innerHTML = `
        <div class="rep-kpi-card">
          <div class="rep-kpi-label">Tiến độ tổng</div>
          <div class="rep-kpi-val">${overallPct}%</div>
          <div class="rep-kpi-sub">${doneCount}/6 phòng ban xong</div>
        </div>
        <div class="rep-kpi-card">
          <div class="rep-kpi-label">Phòng ban hiện tại</div>
          <div class="rep-kpi-val">${escapeHtml(dept.shortName)}</div>
          <div class="rep-kpi-sub">Tiến độ bước: ${stagePct}%</div>
        </div>
        <div class="rep-kpi-card">
          <div class="rep-kpi-label">Đội ngũ AI</div>
          <div class="rep-kpi-val">19 AI</div>
          <div class="rep-kpi-sub">Leader MRT + 18 Agent</div>
        </div>
        <div class="rep-kpi-card">
          <div class="rep-kpi-label">Xưởng Thật / SLA</div>
          <div class="rep-kpi-val">${realProjects.length} app</div>
          <div class="rep-kpi-sub">${ticketCount > 0 ? `${ticketCount} ticket bảo hành` : 'SLA 99.98% Ổn định'}</div>
        </div>
      `;
    }

    if (stagesListEl) {
      stagesListEl.innerHTML = DEPARTMENTS.map((d, idx) => {
        const st = simState.stageStatus[idx];
        const pct = st === 'done' ? 100 : st === 'active' ? stagePct : 0;
        const leadIdx = d.stations[0];
        const leadEmp = EMPLOYEES_18[leadIdx];
        const leadAssign = getAgentAssignment(leadIdx);
        const stLabel = st === 'done' ? 'HOÀN TẤT' : st === 'active' ? `${pct}%` : 'CHỜ';
        return `
          <button type="button" class="rep-stage-row ${st}" data-rep-dept="${idx}" title="Bấm để xem phòng ban ${escapeHtml(d.name)}">
            <div class="rep-stage-head">
              <span class="rep-stage-name">${escapeHtml(d.name)}</span>
              <span class="rep-stage-pill ${st}">${stLabel}</span>
            </div>
            <div class="rep-stage-sub">${escapeHtml(leadEmp?.name || '')} • ${escapeHtml(leadAssign.model.name)} (${escapeHtml(leadAssign.voiceId)})</div>
            <div class="rep-stage-bar"><div class="rep-stage-bar-fill ${st}" style="width:${pct}%"></div></div>
          </button>
        `;
      }).join('');

      for (const btn of stagesListEl.querySelectorAll('[data-rep-dept]')) {
        btn.addEventListener('click', () => {
          onSelectDepartment?.(Number(btn.dataset.repDept));
        });
      }
    }

    if (agentsListEl) {
      const leaderAssign = getAgentAssignment(LEADER_STATION_IDX);
      const teamIdxList = [LEADER_STATION_IDX, ...(dept.stations || [0, 1, 2])];
      agentsListEl.innerHTML = teamIdxList
        .map((stIdx) => {
          const isLeader = stIdx === LEADER_STATION_IDX;
          const emp = isLeader
            ? { name: 'Leader MRT', role: 'Điều hành tổng thể' }
            : EMPLOYEES_18[stIdx];
          const assign = getAgentAssignment(stIdx);
          const taskText = isLeader ? `Điều phối ${dept.name}` : assign.mission;
          return `
            <div class="rep-agent-item">
              <div class="rep-agent-top">
                <strong>${escapeHtml(emp?.name || '')}</strong>
                <span class="gender-pill ${assign.gender}">${assign.gender === 'female' ? '♀ Nữ' : '♂ Nam'}</span>
                <span class="rep-model-tag">${escapeHtml(assign.model.name)}</span>
              </div>
              <div class="rep-agent-desc">${escapeHtml(taskText)} • Giọng: <em>${escapeHtml(assign.voiceId)}</em></div>
            </div>
          `;
        })
        .join('');
    }

    if (outputsListEl) {
      const diskRows = (matchedReal?.outputs || []).map(
        (o) => `<div class="rep-out-item built">✅ [${escapeHtml(o.platform.toUpperCase())}] ${escapeHtml(o.file)} (${escapeHtml(o.status)})</div>`
      );
      const simLogs = (simState.activeLogs || [])
        .slice(-3)
        .reverse()
        .map((l) => `<div class="rep-out-item log">• ${escapeHtml(l)}</div>`);
      outputsListEl.innerHTML =
        diskRows.length > 0 || simLogs.length > 0
          ? [...diskRows, ...simLogs].join('')
          : '<div class="rep-out-item log">Đang thu thập dữ liệu sản phẩm & log...</div>';
    }

    if (updatedAtEl) {
      updatedAtEl.textContent = `Cập nhật: ${new Date().toLocaleTimeString('vi-VN', { hour12: false })}`;
    }
  }

  function buildVoiceSummary() {
    const st = lastSimState;
    if (!st) return 'Hệ thống MRT SOFT HUB đang sẵn sàng báo cáo.';
    const overallPct = Math.round((st.overallProgress ?? 0) * 100);
    const stagePct = Math.round((st.stageProgress ?? 0) * 100);
    const doneCount = st.stageStatus.filter((s) => s === 'done').length;
    const dept = st.currentDept || DEPARTMENTS[0];
    const memoBit = cfg.memo?.trim() ? ` Ghi chú quản lý: ${cfg.memo.trim()}.` : '';
    return `Báo cáo tiến độ dự án ${st.project?.name || 'SmartPOS'}. Tiến độ tổng đạt ${overallPct} phần trăm, đã hoàn thành ${doneCount} trên 6 phòng ban. Hiện tại bộ phận ${dept.name} đang xử lý đạt ${stagePct} phần trăm.${memoBit}`;
  }

  function exportMarkdownReport() {
    const st = lastSimState;
    const projName = st?.project?.name || 'MRT-Project';
    const overallPct = Math.round((st?.overallProgress ?? 0) * 100);
    const lines = [
      `# ${cfg.title}`,
      `- **Thời gian xuất**: ${new Date().toLocaleString('vi-VN')}`,
      `- **Dự án**: ${projName} (${st?.version || 'v1.0.0'})`,
      `- **Nền tảng**: ${(st?.project?.platformLabels || []).join(', ')}`,
      `- **Tiến độ tổng**: ${overallPct}%`,
      '',
      '## Tiến độ 6 phòng ban',
      ...DEPARTMENTS.map((d, i) => {
        const status = st?.stageStatus?.[i] || 'pending';
        const pct = status === 'done' ? 100 : status === 'active' ? Math.round((st?.stageProgress ?? 0) * 100) : 0;
        return `- **${d.name}**: ${pct}% (${status})`;
      }),
    ];
    if (cfg.memo?.trim()) {
      lines.push('', '## Ghi chú chỉ đạo', cfg.memo.trim());
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bao-cao-tien-do-${st?.project?.slug || 'mrt-soft-hub'}.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function toggle(forceOpen) {
    if (!windowEl) return;
    const nextOpen = typeof forceOpen === 'boolean' ? forceOpen : windowEl.classList.contains('hidden');
    windowEl.classList.toggle('hidden', !nextOpen);
    if (nextOpen) {
      windowEl.classList.remove('minimized');
      const minBtn = document.getElementById('btn-min-report');
      if (minBtn) minBtn.textContent = '–';
      if (lastSimState) renderReportData(lastSimState, lastAgentState, lastAlertMode, true);
    }
    onStateChange?.(nextOpen);
  }

  function update(simState, agentState, alertMode) {
    lastSimState = simState;
    lastAgentState = agentState;
    lastAlertMode = alertMode;
    renderReportData(simState, agentState, alertMode, false);
  }

  function init() {
    if (cfgThemesEl) {
      cfgThemesEl.innerHTML = THEMES.map(
        (t) => `<button type="button" class="mini-ctrl-btn" data-rep-theme="${t.id}">${t.label}</button>`
      ).join('');
      for (const btn of cfgThemesEl.querySelectorAll('[data-rep-theme]')) {
        btn.addEventListener('click', () => commitCfg({ theme: btn.dataset.repTheme }));
      }
    }

    if (cfgAccentsEl) {
      cfgAccentsEl.innerHTML = ACCENTS.map(
        (c) =>
          `<button type="button" class="accent-dot" data-rep-accent="${c}" style="background:${c}" title="Màu ${c}"></button>`
      ).join('');
      for (const sw of cfgAccentsEl.querySelectorAll('[data-rep-accent]')) {
        sw.addEventListener('click', () => commitCfg({ accent: sw.dataset.repAccent }));
      }
    }

    for (const lb of layoutButtons) {
      lb.addEventListener('click', () => commitCfg({ layout: lb.dataset.repLayout }));
    }
    for (const sb of scaleButtons) {
      sb.addEventListener('click', () => commitCfg({ fontScale: Number(sb.dataset.repScale) || 1 }));
    }

    cfgTitleInput?.addEventListener('input', () => {
      commitCfg({ title: cfgTitleInput.value || DEFAULT_CFG.title });
    });

    opacityInput?.addEventListener('input', () => {
      commitCfg({ opacity: Number(opacityInput.value) / 100 });
    });

    chkKpi?.addEventListener('change', () => commitCfg({ showKpis: chkKpi.checked }));
    chkStages?.addEventListener('change', () => commitCfg({ showStages: chkStages.checked }));
    chkAgents?.addEventListener('change', () => commitCfg({ showAgents: chkAgents.checked }));
    chkOutputs?.addEventListener('change', () => commitCfg({ showOutputs: chkOutputs.checked }));
    chkMemo?.addEventListener('change', () => commitCfg({ showMemo: chkMemo.checked }));

    memoInput?.addEventListener('input', () => {
      cfg = { ...cfg, memo: memoInput.value };
      saveConfig(cfg);
    });

    btnResetCfg?.addEventListener('click', () => {
      cfg = { ...DEFAULT_CFG };
      saveConfig(cfg);
      applyConfigStyles();
      syncControlInputs();
      if (lastSimState) renderReportData(lastSimState, lastAgentState, lastAlertMode, true);
    });

    btnCustomize?.addEventListener('click', () => {
      const hidden = customPanelEl?.classList.toggle('hidden');
      btnCustomize.classList.toggle('active', !hidden);
    });

    btnSize?.addEventListener('click', () => {
      const idx = SIZE_ORDER.indexOf(cfg.size);
      const next = SIZE_ORDER[(idx + 1) % SIZE_ORDER.length];
      commitCfg({ size: next });
    });

    btnClose?.addEventListener('click', () => toggle(false));
    btnSpeak?.addEventListener('click', () => onSpeakReport?.(buildVoiceSummary()));
    btnExport?.addEventListener('click', exportMarkdownReport);

    applyConfigStyles();
    syncControlInputs();
  }

  return {
    init,
    toggle,
    open: () => toggle(true),
    close: () => toggle(false),
    update,
    isOpen,
    buildVoiceSummary,
  };
}
