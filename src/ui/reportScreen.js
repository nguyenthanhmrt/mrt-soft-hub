import { DEPARTMENTS, EMPLOYEES_18 } from '../sim/softwareCompany.js';
import { getAgentAssignment } from '../sim/agentModels.js';
import { LEADER_STATION_IDX } from '../sim/agentNetwork.js';
import { tr, isEnglish } from './i18n.js';

const STORAGE_KEY = 'mrt_report_screen_cfg_v1';

const THEMES = [
  { id: 'dark-tech', labelVi: 'Tối Công Nghệ', labelEn: 'Dark Tech' },
  { id: 'exec-white', labelVi: 'Nền Trắng Chữ Đỏ', labelEn: 'White Exec' },
  { id: 'champagne-luxury', labelVi: 'Kính Champagne', labelEn: 'Champagne Gold' },
  { id: 'emerald-ops', labelVi: 'Xanh Vận Hành', labelEn: 'Emerald Ops' },
];

const ACCENTS = ['#38bdf8', '#dc2626', '#f59e0b', '#10b981', '#818cf8'];

const SIZE_ORDER = ['sm', 'md', 'lg'];
const SIZE_LABELS_VI = { sm: 'Nhỏ', md: 'Vừa', lg: 'Rộng' };
const SIZE_LABELS_EN = { sm: 'Small', md: 'Medium', lg: 'Large' };

const DEFAULT_TITLE_EN = 'PROJECT PROGRESS REPORT — MRT SOFT HUB';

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
  hasFactoryStarted,
  getFactoryProgress,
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

    if (headerTitleEl) {
      const isDefaultTitle =
        !cfg.title || cfg.title === DEFAULT_CFG.title || cfg.title === DEFAULT_TITLE_EN;
      headerTitleEl.textContent = isDefaultTitle ? tr(DEFAULT_CFG.title, DEFAULT_TITLE_EN) : cfg.title;
    }
    const sizeDict = tr(SIZE_LABELS_VI, SIZE_LABELS_EN);
    if (btnSize) btnSize.textContent = sizeDict[cfg.size] || tr('Vừa', 'Medium');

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

  function isFactoryActive() {
    return typeof hasFactoryStarted === 'function' ? Boolean(hasFactoryStarted()) : true;
  }

  function renderReportData(simState, agentState, alertMode, force = false) {
    if (!simState || !isOpen()) return;

    const factoryActive = isFactoryActive();
    const realProjects = typeof getRealProjects === 'function' ? getRealProjects() || [] : [];
    const matchedReal = realProjects.find((p) => p.slug === simState.project?.slug) || realProjects[0] || null;
    const realSig = matchedReal ? `${matchedReal.slug}:${(matchedReal.outputs || []).length}:${matchedReal.lastBuildAt || ''}` : 'none';
    const factoryPct = typeof getFactoryProgress === 'function' ? Number(getFactoryProgress()) : null;
    const rawPct = factoryPct !== null && factoryPct > 0 ? factoryPct : Math.round((simState.overallProgress ?? 0) * 100);
    const overallPct = factoryActive ? Math.max(1, Math.min(100, rawPct)) : 0;
    const stagePct = factoryActive ? Math.round((simState.stageProgress ?? 0) * 100) : 0;
    const langTag = tr('vi', 'en');
    const sig = `${langTag}:${factoryActive}:${simState.project?.slug}:${simState.stageIndex}:${stagePct}:${overallPct}:${simState.version}:${simState.paused}:${alertMode}:${(simState.warrantyTickets || []).length}:${realSig}:${agentState?.latestMessage?.id || ''}`;

    if (!force && sig === lastRenderSig) return;
    lastRenderSig = sig;

    const proj = simState.project || {};
    const dept = simState.currentDept || DEPARTMENTS[0];
    const doneCount = factoryActive ? simState.stageStatus.filter((s) => s === 'done').length : 0;

    if (heroEl) {
      const statusBadge = !factoryActive
        ? `<span class="rep-status-tag warn">${tr('⏳ CHƯA CHẠY XƯỞNG THẬT', '⏳ FACTORY NOT STARTED')}</span>`
        : alertMode
          ? `<span class="rep-status-tag crit">${tr('CẢNH BÁO P1', 'ALERT P1')}</span>`
          : simState.paused
            ? `<span class="rep-status-tag warn">${tr('TẠM DỪNG', 'PAUSED')}</span>`
            : `<span class="rep-status-tag good">${tr('ĐANG CHẠY • BƯỚC', 'RUNNING • STAGE')} ${simState.stageIndex + 1}/6</span>`;

      heroEl.innerHTML = `
        <div class="rep-hero-top">
          <div>
            <div class="rep-proj-title">${escapeHtml(factoryActive ? (proj.name || 'MRT Soft App') : tr('Chưa khởi chạy Xưởng Thật', 'Real Factory Not Started'))}</div>
            <div class="rep-proj-meta">${factoryActive ? `${escapeHtml((proj.platformLabels || ['Android', 'Windows']).join(' + '))} • ${escapeHtml(simState.version || 'v1.0.0')} • ${tr('Bảo hành', 'Warranty')} ${proj.warrantyMonths || 24} ${tr('tháng', 'months')}` : tr('Hãy nhập yêu cầu ở góc trái hoặc mở Xưởng Thật để bắt đầu build trước khi báo cáo.', 'Submit a project requirement or open Real Factory to start building before reporting.')}</div>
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
          <div class="rep-kpi-label">${tr('Tiến độ tổng', 'Overall Progress')}</div>
          <div class="rep-kpi-val">${overallPct}%</div>
          <div class="rep-kpi-sub">${doneCount}/6 ${tr('phòng ban xong', 'depts completed')}</div>
        </div>
        <div class="rep-kpi-card">
          <div class="rep-kpi-label">${tr('Phòng ban hiện tại', 'Active Department')}</div>
          <div class="rep-kpi-val">${escapeHtml(dept.shortName)}</div>
          <div class="rep-kpi-sub">${tr('Tiến độ bước:', 'Stage progress:')} ${stagePct}%</div>
        </div>
        <div class="rep-kpi-card">
          <div class="rep-kpi-label">${tr('Đội ngũ AI', 'AI Workforce')}</div>
          <div class="rep-kpi-val">19 AI</div>
          <div class="rep-kpi-sub">Leader MRT + 18 Agents</div>
        </div>
        <div class="rep-kpi-card">
          <div class="rep-kpi-label">${tr('Xưởng Thật / SLA', 'Real Factory / SLA')}</div>
          <div class="rep-kpi-val">${realProjects.length} app</div>
          <div class="rep-kpi-sub">${ticketCount > 0 ? `${ticketCount} ${tr('ticket bảo hành', 'warranty tickets')}` : tr('SLA 99.98% Ổn định', 'SLA 99.98% Healthy')}</div>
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
        const stLabel = st === 'done' ? tr('HOÀN TẤT', 'DONE') : st === 'active' ? `${pct}%` : tr('CHỜ', 'WAIT');
        return `
          <button type="button" class="rep-stage-row ${st}" data-rep-dept="${idx}" title="${tr('Bấm để xem phòng ban', 'Focus department')} ${escapeHtml(d.name)}">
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
      const teamIdxList = [LEADER_STATION_IDX, ...(dept.stations || [0, 1, 2])];
      agentsListEl.innerHTML = teamIdxList
        .map((stIdx) => {
          const isLeader = stIdx === LEADER_STATION_IDX;
          const emp = isLeader
            ? { name: 'Leader MRT', role: tr('Điều hành tổng thể', 'Executive Coordinator') }
            : EMPLOYEES_18[stIdx];
          const assign = getAgentAssignment(stIdx);
          const taskText = isLeader ? `${tr('Điều phối', 'Directing')} ${dept.name}` : assign.mission;
          return `
            <div class="rep-agent-item">
              <div class="rep-agent-top">
                <strong>${escapeHtml(emp?.name || '')}</strong>
                <span class="gender-pill ${assign.gender}">${assign.gender === 'female' ? tr('♀ Nữ', '♀ Female') : tr('♂ Nam', '♂ Male')}</span>
                <span class="rep-model-tag">${escapeHtml(assign.model.name)}</span>
              </div>
              <div class="rep-agent-desc">${escapeHtml(taskText)} • ${tr('Giọng:', 'Voice:')} <em>${escapeHtml(assign.voiceId)}</em></div>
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
          : `<div class="rep-out-item log">${tr('Đang thu thập dữ liệu sản phẩm & log...', 'Collecting build artifacts & execution logs...')}</div>`;
    }

    if (updatedAtEl) {
      updatedAtEl.textContent = `${tr('Cập nhật:', 'Updated:')} ${new Date().toLocaleTimeString(tr('vi-VN', 'en-US'), { hour12: false })}`;
    }
  }

  function buildVoiceSummary() {
    if (!isFactoryActive()) {
      return tr(
        'Chưa chạy Xưởng Thật nên chưa có tiến độ dự án để báo cáo. Vui lòng nhập yêu cầu và khởi chạy Xưởng Thật trước.',
        'Real Factory has not started yet, so there is no project progress to report. Please start Real Factory first.'
      );
    }
    const st = lastSimState;
    if (!st) return tr('Hệ thống MRT SOFT HUB đang sẵn sàng báo cáo.', 'MRT SOFT HUB is ready to report.');
    const overallPct = Math.round((st.overallProgress ?? 0) * 100);
    const stagePct = Math.round((st.stageProgress ?? 0) * 100);
    const doneCount = st.stageStatus.filter((s) => s === 'done').length;
    const dept = st.currentDept || DEPARTMENTS[0];
    const memoBit = cfg.memo?.trim() ? ` ${tr('Ghi chú quản lý:', 'Executive note:')} ${cfg.memo.trim()}.` : '';
    return tr(
      `Báo cáo tiến độ dự án ${st.project?.name || 'SmartPOS'}. Tiến độ tổng đạt ${overallPct} phần trăm, đã hoàn thành ${doneCount} trên 6 phòng ban. Hiện tại bộ phận ${dept.name} đang xử lý đạt ${stagePct} phần trăm.${memoBit}`,
      `Progress report for ${st.project?.name || 'SmartPOS'}. Overall completion is ${overallPct} percent with ${doneCount} of 6 departments complete. Active department ${dept.name} is at ${stagePct} percent.${memoBit}`
    );
  }

  function buildVoiceTurns() {
    const st = lastSimState;
    if (!isFactoryActive() || !st) {
      return [
        {
          stationIndex: LEADER_STATION_IDX,
          speaker: 'Leader MRT',
          text: buildVoiceSummary(),
        },
      ];
    }
    const overallPct = Math.round((st.overallProgress ?? 0) * 100);
    const stagePct = Math.round((st.stageProgress ?? 0) * 100);
    const doneCount = st.stageStatus.filter((s) => s === 'done').length;
    const dept = st.currentDept || DEPARTMENTS[0];
    const turns = [
      {
        stationIndex: LEADER_STATION_IDX,
        speaker: 'Leader MRT',
        text: buildVoiceSummary(),
      },
    ];
    for (const stIdx of dept.stations || [0, 1, 2]) {
      const emp = EMPLOYEES_18[stIdx];
      if (!emp) continue;
      const assign = getAgentAssignment(stIdx);
      turns.push({
        stationIndex: stIdx,
        speaker: emp.name,
        text: tr(
          `Tôi là ${emp.name}, phụ trách ${emp.role} tại ${dept.name}. Hiện đang xử lý ${assign.mission}, tiến độ phòng ban đạt ${stagePct} phần trăm.`,
          `I am ${emp.name}, handling ${emp.role} in ${dept.name}. Currently working on ${assign.mission}, department progress at ${stagePct} percent.`
        ),
      });
    }
    return turns;
  }

  function exportMarkdownReport() {
    const st = lastSimState;
    const projName = st?.project?.name || 'MRT-Project';
    const overallPct = Math.round((st?.overallProgress ?? 0) * 100);
    const lines = [
      `# ${cfg.title}`,
      `- **${tr('Thời gian xuất', 'Exported')}**: ${new Date().toLocaleString(tr('vi-VN', 'en-US'))}`,
      `- **${tr('Dự án', 'Project')}**: ${projName} (${st?.version || 'v1.0.0'})`,
      `- **${tr('Nền tảng', 'Platforms')}**: ${(st?.project?.platformLabels || []).join(', ')}`,
      `- **${tr('Tiến độ tổng', 'Overall Progress')}**: ${overallPct}%`,
      '',
      `## ${tr('Tiến độ 6 phòng ban', '6-Department Progress')}`,
      ...DEPARTMENTS.map((d, i) => {
        const status = st?.stageStatus?.[i] || 'pending';
        const pct = status === 'done' ? 100 : status === 'active' ? Math.round((st?.stageProgress ?? 0) * 100) : 0;
        return `- **${d.name}**: ${pct}% (${status})`;
      }),
    ];
    if (cfg.memo?.trim()) {
      lines.push('', `## ${tr('Ghi chú chỉ đạo', 'Executive Notes')}`, cfg.memo.trim());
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
        (t) => `<button type="button" class="mini-ctrl-btn" data-rep-theme="${t.id}">${tr(t.labelVi, t.labelEn)}</button>`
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
      cfg = {
        ...DEFAULT_CFG,
        title: isEnglish() ? DEFAULT_TITLE_EN : DEFAULT_CFG.title,
      };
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
    btnSpeak?.addEventListener('click', () => onSpeakReport?.(buildVoiceSummary(), buildVoiceTurns()));
    btnExport?.addEventListener('click', exportMarkdownReport);

    applyConfigStyles();
    syncControlInputs();
  }

  function refreshLanguage() {
    for (const btn of cfgThemesEl?.querySelectorAll('[data-rep-theme]') || []) {
      const t = THEMES.find((x) => x.id === btn.dataset.repTheme);
      if (t) btn.textContent = tr(t.labelVi, t.labelEn);
    }
    if (!cfg.title || cfg.title === DEFAULT_CFG.title || cfg.title === DEFAULT_TITLE_EN) {
      cfg.title = isEnglish() ? DEFAULT_TITLE_EN : DEFAULT_CFG.title;
    }
    applyConfigStyles();
    syncControlInputs();
    if (lastSimState) renderReportData(lastSimState, lastAgentState, lastAlertMode, true);
  }

  return {
    init,
    toggle,
    open: () => toggle(true),
    close: () => toggle(false),
    update,
    isOpen,
    buildVoiceSummary,
    refreshLanguage,
  };
}
