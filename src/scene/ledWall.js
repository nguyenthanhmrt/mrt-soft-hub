import * as THREE from 'three';
import { DEPARTMENTS } from '../sim/softwareCompany.js';
import { getAgentAssignment } from '../sim/agentModels.js';
import { tr } from '../ui/i18n.js';

export const OPS_BOARD_THEMES = {
  cyber: {
    id: 'cyber',
    label: 'Cyber Đêm',
    labelEn: 'Cyber Dark',
    bg: '#030812',
    sideBg: '#040914',
    cardBg: 'rgba(8, 17, 31, 0.92)',
    subCardBg: 'rgba(15, 23, 42, 0.72)',
    brightCardBg: '#e8eef5',
    brightText: '#0f172a',
    headerBg: 'rgba(8, 19, 36, 0.92)',
    accent: '#38bdf8',
    border: 'rgba(56, 189, 248, 0.32)',
    grid: 'rgba(56, 189, 248, 0.09)',
    text: '#f8fafc',
    textMuted: '#94a3b8',
    isLight: false,
  },
  'white-red': {
    id: 'white-red',
    label: 'Trắng Đỏ',
    labelEn: 'White & Red',
    bg: '#f8fafc',
    sideBg: '#ffffff',
    cardBg: 'rgba(255, 255, 255, 0.96)',
    subCardBg: '#fef2f2',
    brightCardBg: '#fff1f2',
    brightText: '#7f1d1d',
    headerBg: '#ffffff',
    accent: '#dc2626',
    border: 'rgba(220, 38, 38, 0.45)',
    grid: 'rgba(220, 38, 38, 0.08)',
    text: '#0f172a',
    textMuted: '#991b1b',
    isLight: true,
  },
  emerald: {
    id: 'emerald',
    label: 'Xanh Ngọc',
    labelEn: 'Emerald',
    bg: '#02120e',
    sideBg: '#041712',
    cardBg: 'rgba(6, 28, 22, 0.92)',
    subCardBg: 'rgba(6, 40, 31, 0.72)',
    brightCardBg: '#ecfdf5',
    brightText: '#064e3b',
    headerBg: 'rgba(4, 31, 24, 0.94)',
    accent: '#10b981',
    border: 'rgba(16, 185, 129, 0.36)',
    grid: 'rgba(16, 185, 129, 0.09)',
    text: '#ecfdf5',
    textMuted: '#6ee7b7',
    isLight: false,
  },
  executive: {
    id: 'executive',
    label: 'Hoàng Kim',
    labelEn: 'Executive Gold',
    bg: '#120d08',
    sideBg: '#171009',
    cardBg: 'rgba(30, 22, 13, 0.92)',
    subCardBg: 'rgba(42, 30, 16, 0.72)',
    brightCardBg: '#fffbeb',
    brightText: '#78350f',
    headerBg: 'rgba(36, 25, 14, 0.94)',
    accent: '#f59e0b',
    border: 'rgba(245, 158, 11, 0.38)',
    grid: 'rgba(245, 158, 11, 0.08)',
    text: '#fef3c7',
    textMuted: '#fcd34d',
    isLight: false,
  },
  space: {
    id: 'space',
    label: '🚀 Không gian',
    labelEn: '🚀 Space',
    bg: '#020614',
    sideBg: '#03081a',
    cardBg: 'rgba(6, 15, 36, 0.92)',
    subCardBg: 'rgba(12, 26, 58, 0.78)',
    brightCardBg: '#0c1936',
    brightText: '#e0f2fe',
    headerBg: 'rgba(5, 13, 30, 0.95)',
    accent: '#22d3ee',
    border: 'rgba(34, 211, 238, 0.42)',
    grid: 'rgba(34, 211, 238, 0.1)',
    text: '#f0f9ff',
    textMuted: '#7dd3fc',
    isLight: false,
  },
};

export const OPS_BOARD_MODES = [
  { id: 'sdlc', label: 'SDLC 6 Bước', labelEn: '6-Stage SDLC' },
  { id: 'space', label: '🚀 Vũ trụ & Quỹ đạo', labelEn: '🚀 Space & Orbit' },
  { id: 'meeting', label: 'Họp & Nghị sự', labelEn: 'Meeting & Agenda' },
  { id: 'kpi', label: 'KPI Tổng quan', labelEn: 'Executive KPIs' },
  { id: 'kanban', label: 'Kanban Lớn', labelEn: 'Full Kanban' },
  { id: 'media', label: 'Trình Chiếu Ảnh', labelEn: 'Media Slide' },
];

export const DEFAULT_OPS_AGENDA_EN =
  '1. Review progress across all 6 departments & delivery milestones\n2. Verify Android / Windows / Web build artifacts\n3. Finalize QA checklist & release sign-off';
export const DEFAULT_OPS_MARQUEE_EN =
  'WELCOME TO MRT SOFT HUB • 19 AI AGENTS OPERATING 24/7 • ENTERPRISE SLA 99.98%';

export const DEFAULT_OPS_BOARD_CONFIG = {
  opsTheme: 'cyber',
  opsMode: 'sdlc',
  opsTitle: '',
  opsSubtitle: '',
  opsAgenda:
    '1. Rà soát tiến độ 6 phòng ban & mốc bàn giao\n2. Kiểm tra kết quả Build Android / Windows / Web\n3. Chốt danh sách QA & kế hoạch phát hành',
  opsShowLeft: true,
  opsShowRight: true,
  opsShowRadar: true,
  opsShowAiFeed: true,
  opsShowDeptGrid: true,
  opsBrightness: 100,
  opsTextScale: 1,
  opsScreenStyle: 'flat', // 'flat' | 'curved' | 'cinema'
  opsWallScale: 1, // 0.88 | 1 | 1.12
  opsFrameColor: '#11151d',
  opsUseCustomColors: false,
  opsBgColor: '#030812',
  opsAccentColor: '#38bdf8',
  opsTextColor: '#f8fafc',
  opsShowBrandSign: true,
  opsBrandStyle: 'neon', // 'neon' | 'white-red' | 'gold'
  opsShowClock: true,
  opsShowMarquee: false,
  opsMarqueeText: 'CHÀO MỪNG ĐẾN VỚI MRT SOFT HUB • 19 AI AGENTS ĐANG VẬN HÀNH 24/7 • SLA 99.98%',
  opsImageDataUrl: '',
  opsImageFit: 'contain', // 'contain' | 'cover'
};

function isHexLight(hex) {
  const clean = String(hex || '').replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return (r * 0.299 + g * 0.587 + b * 0.114) > 155;
}

function resolveTheme(boardCfg) {
  const base = OPS_BOARD_THEMES[boardCfg?.opsTheme] || OPS_BOARD_THEMES.cyber;
  if (!boardCfg?.opsUseCustomColors) return base;

  const bg = boardCfg.opsBgColor || base.bg;
  const accent = boardCfg.opsAccentColor || base.accent;
  const text = boardCfg.opsTextColor || base.text;
  const isLight = isHexLight(bg);
  return {
    ...base,
    id: 'custom',
    bg,
    sideBg: bg,
    cardBg: isLight ? 'rgba(255, 255, 255, 0.92)' : 'rgba(8, 17, 31, 0.86)',
    subCardBg: isLight ? 'rgba(241, 245, 249, 0.9)' : 'rgba(15, 23, 42, 0.72)',
    brightCardBg: isLight ? '#ffffff' : '#e8eef5',
    brightText: '#0f172a',
    headerBg: isLight ? '#ffffff' : 'rgba(8, 19, 36, 0.92)',
    accent,
    border: accent,
    grid: isLight ? 'rgba(15, 23, 42, 0.08)' : 'rgba(255, 255, 255, 0.08)',
    text,
    textMuted: isLight ? '#475569' : '#cbd5e1',
    isLight,
  };
}

function drawCornerBrackets(ctx, x, y, w, h, color, len = 18, lw = 2.5) {
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(x, y + len);
  ctx.lineTo(x, y);
  ctx.lineTo(x + len, y);
  ctx.moveTo(x + w - len, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w, y + len);
  ctx.moveTo(x, y + h - len);
  ctx.lineTo(x, y + h);
  ctx.lineTo(x + len, y + h);
  ctx.moveTo(x + w - len, y + h);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x + w, y + h - len);
  ctx.stroke();
}

function drawCardFrame(ctx, x, y, w, h, accent = '#38bdf8', bg = 'rgba(8, 17, 31, 0.92)', border = 'rgba(56, 189, 248, 0.25)') {
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = border;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x, y, w, h);
  drawCornerBrackets(ctx, x, y, w, h, accent, 12, 2);
}

/**
 * Left LED Panel (512 x 680): Active Project, 6-Stage SDLC Tracker & Live Console Logs
 */
function renderLeftPanel(ctx, w, h, t, alertMode, simState, agentState, _supremeOrder, boardCfg) {
  const th = resolveTheme(boardCfg);
  const sc = Number(boardCfg?.opsTextScale) || 1;
  const accent = alertMode ? '#f43f5e' : th.id === 'white-red' || th.id === 'custom' ? th.accent : simState?.currentDept?.color || th.accent;
  const proj = simState?.project;
  const projName = proj?.name || tr('SmartPOS Bán Hàng', 'SmartPOS Omnichannel');
  const platforms = proj?.platforms || ['android', 'windows'];

  ctx.fillStyle = th.sideBg;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = th.border;
  ctx.lineWidth = 2;
  ctx.strokeRect(10, 10, w - 20, h - 20);
  drawCornerBrackets(ctx, 10, 10, w - 20, h - 20, accent, 26, 3.5);

  const pad = 22;
  const innerW = w - pad * 2;

  const isSpace = boardCfg?.opsMode === 'space';

  // 1. Project / Mission Header & Chips
  drawCardFrame(ctx, pad, pad, innerW, 118, accent, th.cardBg, th.border);
  ctx.fillStyle = accent;
  ctx.font = `bold ${Math.round(12 * sc)}px Consolas, monospace`;
  ctx.fillText(
    isSpace
      ? 'ACTIVE ORBITAL MISSION'
      : boardCfg?.opsMode === 'meeting'
        ? 'MEETING BRIEFING TARGET'
        : 'ACTIVE SOFTWARE PROJECT',
    pad + 14,
    pad + 24
  );
  ctx.fillStyle = th.text;
  ctx.font = `bold ${Math.round(19 * sc)}px Segoe UI, sans-serif`;
  ctx.fillText((isSpace ? 'MRT-ORION VII (LEO-421)' : projName).slice(0, 30), pad + 14, pad + 54);

  const chipList = isSpace ? ['LEO 421KM', 'DSN LINK', 'ORION-AI'] : platforms;
  let bx = pad + 14;
  chipList.forEach((p) => {
    const label = p.toUpperCase();
    const bw = label.length * 10 + 18;
    ctx.fillStyle = th.subCardBg;
    ctx.fillRect(bx, pad + 72, bw, 28);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(bx, pad + 72, bw, 28);
    ctx.fillStyle = th.text;
    ctx.font = 'bold 12px Consolas, monospace';
    ctx.fillText(label, bx + 9, pad + 90);
    bx += bw + 8;
  });

  // 2. 6-Stage Vertical Pipeline / Launch Flight Tracker
  const pipeY = pad + 132;
  const pipeH = 310;
  drawCardFrame(ctx, pad, pipeY, innerW, pipeH, accent, th.cardBg, th.border);
  ctx.fillStyle = accent;
  ctx.font = `bold ${Math.round(13 * sc)}px Segoe UI, sans-serif`;
  ctx.fillText(
    isSpace
      ? 'LAUNCH & ORBITAL FLIGHT TIMELINE'
      : tr('QUY TRÌNH 6 GIAI ĐOẠN (SDLC PIPELINE)', '6-STAGE SDLC PIPELINE'),
    pad + 14,
    pipeY + 24
  );

  const spacePhases = [
    '1. Launchpad Pre-Flight Check',
    '2. Ignition & Liftoff',
    '3. Max-Q & Stage Separation',
    '4. LEO Orbit Insertion',
    '5. Station Docking Sync',
    '6. Deep Space DSN Telemetry',
  ];

  DEPARTMENTS.forEach((dept, idx) => {
    const ry = pipeY + 42 + idx * 43;
    const st = simState ? simState.stageStatus[idx] : idx === 0 ? 'active' : 'pending';
    const pct = st === 'done' ? 1 : st === 'active' ? simState?.stageProgress || 0.3 : 0;
    const rowCol = st === 'done' ? '#10b981' : st === 'active' ? (th.id === 'white-red' ? th.accent : isSpace ? '#22d3ee' : dept.color) : '#64748b';

    ctx.fillStyle = st === 'active' ? th.subCardBg : th.cardBg;
    ctx.fillRect(pad + 14, ry, innerW - 28, 36);
    ctx.strokeStyle = rowCol;
    ctx.lineWidth = st === 'active' ? 2 : 1;
    ctx.strokeRect(pad + 14, ry, innerW - 28, 36);

    ctx.fillStyle = th.text;
    ctx.font = `bold ${Math.round(13 * sc)}px Segoe UI, sans-serif`;
    ctx.fillText(isSpace ? spacePhases[idx] : dept.name, pad + 24, ry + 18);

    ctx.fillStyle = rowCol;
    ctx.font = 'bold 11px Consolas, monospace';
    const badge = isSpace
      ? (st === 'done' ? 'GO 100%' : st === 'active' ? `${Math.round(pct * 100)}%` : 'HOLD')
      : (st === 'done' ? 'DONE 100%' : st === 'active' ? `${Math.round(pct * 100)}%` : 'WAIT');
    ctx.fillText(badge, pad + innerW - 94, ry + 18);

    // Progress bar inside row
    ctx.fillStyle = th.isLight ? '#fee2e2' : '#0f172a';
    ctx.fillRect(pad + 24, ry + 25, innerW - 48, 5);
    ctx.fillStyle = rowCol;
    ctx.fillRect(pad + 24, ry + 25, (innerW - 48) * pct, 5);
  });

  // 3. Live Pipeline Log Stream
  const logY = pipeY + pipeH + 14;
  const logH = h - logY - pad;
  drawCardFrame(ctx, pad, logY, innerW, logH, accent, th.cardBg, th.border);
  ctx.fillStyle = accent;
  ctx.font = `bold ${Math.round(13 * sc)}px Segoe UI, sans-serif`;
  ctx.fillText(isSpace ? 'FLIGHT TELEMETRY STREAM' : 'LIVE EXECUTION CONSOLE', pad + 14, logY + 24);

  const spaceLogs = [
    '[TELEM] LOX / CH4 TANK PRESSURE NOMINAL',
    '[GNC  ] ORBITAL INCLINATION 51.64 DEG LOCKED',
    '[DSN  ] HA NOI - HOUSTON - KOUROU LINK -78 dBm',
    '[THERM] CABIN TEMP 21.4 C • O2 20.9% NOMINAL',
    alertMode ? '[WARN ] ANOMALY DETECTED — CONTINGENCY MODE' : '[FLIGHT] ALL STATIONS GO FOR ORBIT OPS',
  ];
  const logs = isSpace ? spaceLogs : (simState?.activeLogs || []).slice(-5);
  logs.forEach((line, idx) => {
    const isErr = line.includes('TICKET') || line.includes('WARN') || alertMode;
    ctx.fillStyle = isErr ? '#f59e0b' : th.isLight ? '#1e293b' : '#cbd5e1';
    ctx.font = '11.5px Consolas, monospace';
    ctx.fillText(line.slice(0, 56), pad + 14, logY + 46 + idx * 22);
  });

  const latestMsg = agentState?.latestMessage;
  if (latestMsg) {
    ctx.fillStyle = accent;
    ctx.font = 'bold 11.5px Segoe UI, sans-serif';
    ctx.fillText(
      `[AI ${latestMsg.fromName} -> ${latestMsg.toName}]: ${latestMsg.text.slice(0, 42)}`,
      pad + 14,
      logY + logH - 14
    );
  }
}

function drawTopBanner(ctx, w, th, sc, primary, alertMode, simState, supremeOrder, boardCfg) {
  const proj = simState?.project;
  const projName = proj?.name || tr('SmartPOS Bán Hàng', 'SmartPOS Omnichannel');
  const activeIdx = simState?.stageIndex ?? 0;

  ctx.fillStyle = th.headerBg;
  ctx.fillRect(28, 26, w - 56, 52);
  ctx.strokeStyle = th.border;
  ctx.strokeRect(28, 26, w - 56, 52);

  ctx.strokeStyle = primary;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(68, 52, 16, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = primary;
  ctx.beginPath();
  ctx.arc(68, 52, 6, 0, Math.PI * 2);
  ctx.fill();

  const customTitle = (boardCfg?.opsTitle || '').trim();
  const modeDefaultTitle =
    boardCfg?.opsMode === 'space'
      ? tr('MRT SPACE COMMAND // CHIẾN DỊCH QUỸ ĐẠO MRT-ORION VII', 'MRT SPACE COMMAND // ORBITAL MISSION MRT-ORION VII')
      : boardCfg?.opsMode === 'meeting'
        ? tr(`PHIÊN HỌP ĐIỀU HÀNH // ${projName.toUpperCase()}`, `EXECUTIVE BRIEFING // ${projName.toUpperCase()}`)
        : boardCfg?.opsMode === 'kpi'
          ? tr(`BẢNG KPI VẬN HÀNH // ${projName.toUpperCase()}`, `LIVE OPERATIONS KPI // ${projName.toUpperCase()}`)
          : boardCfg?.opsMode === 'kanban'
            ? tr(`KANBAN TOÀN CÔNG TY // ${projName.toUpperCase()}`, `COMPANY KANBAN BOARD // ${projName.toUpperCase()}`)
            : boardCfg?.opsMode === 'media'
              ? tr(`TRÌNH CHIẾU & SỰ KIỆN // ${projName.toUpperCase()}`, `MEDIA & SHOWCASE // ${projName.toUpperCase()}`)
              : `MRT SOFT HUB // ${projName.toUpperCase()}`;
  const headline = customTitle ? customTitle.toUpperCase() : modeDefaultTitle;

  ctx.fillStyle = th.text;
  ctx.font = `bold ${Math.round(20 * sc)}px Segoe UI, sans-serif`;
  ctx.fillText(headline.slice(0, 36), 98, 60);

  const pillX = 820;
  ctx.fillStyle = alertMode ? 'rgba(244, 63, 94, 0.24)' : th.subCardBg;
  ctx.fillRect(pillX, 34, 340, 36);
  ctx.strokeStyle = primary;
  ctx.strokeRect(pillX, 34, 340, 36);
  ctx.fillStyle = alertMode ? '#fb7185' : th.text;
  ctx.font = `bold ${Math.round(15 * sc)}px Consolas, monospace`;
  const pillLabel =
    boardCfg?.opsMode === 'space'
      ? '● FLIGHT STATUS: ALL SYSTEMS GO'
      : boardCfg?.opsMode === 'meeting'
        ? tr('● CHẾ ĐỘ HỌP • LEADER MRT CHỦ TRÌ', '● MEETING MODE • LEADER MRT CHAIRING')
        : boardCfg?.opsMode === 'media'
          ? tr('● CHẾ ĐỘ TRÌNH CHIẾU HD', '● HD PRESENTATION MODE')
          : `${tr('● BƯỚC', '● STAGE')} ${activeIdx + 1}/6: ${(simState?.currentDept?.shortName || '').toUpperCase()}`;
  ctx.fillText(alertMode ? '● ALERT P1 DETECTED' : pillLabel.slice(0, 31), pillX + 14, 58);

  const showClock = boardCfg?.opsShowClock !== false;
  const subMaxX = showClock ? 1720 : 1880;
  const customSub = (boardCfg?.opsSubtitle || '').trim();
  if (supremeOrder?.prompt) {
    ctx.fillStyle = 'rgba(245, 158, 11, 0.2)';
    ctx.fillRect(1180, 34, subMaxX - 1180, 36);
    ctx.strokeStyle = '#f59e0b';
    ctx.strokeRect(1180, 34, subMaxX - 1180, 36);
    ctx.fillStyle = th.isLight ? '#92400e' : '#fde68a';
    ctx.font = 'bold 15px Segoe UI, sans-serif';
    ctx.fillText(`${tr('★ LỆNH TỐI CAO:', '★ EXECUTIVE ORDER:')} ${supremeOrder.prompt.slice(0, showClock ? 42 : 56)}`, 1194, 58);
  } else {
    ctx.fillStyle = th.textMuted;
    ctx.font = `${Math.round(14.5 * sc)}px Consolas, monospace`;
    ctx.fillText(
      customSub
        ? customSub.slice(0, showClock ? 46 : 62)
        : `19 AI AGENTS | ${simState?.version || 'v1.0.0'} | ${tr('BH', 'SLA')} ${proj?.warrantyMonths || 24}${tr('T', 'M')}`,
      1182,
      58
    );
  }

  if (showClock) {
    const timeStr = new Date().toLocaleTimeString('vi-VN', { hour12: false });
    ctx.fillStyle = th.subCardBg;
    ctx.fillRect(1734, 34, 146, 36);
    ctx.strokeStyle = primary;
    ctx.strokeRect(1734, 34, 146, 36);
    ctx.fillStyle = primary;
    ctx.font = 'bold 18px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(timeStr, 1807, 59);
    ctx.textAlign = 'left';
  }
}

function renderMeetingCenterPanel(ctx, w, h, t, alertMode, simState, agentState, supremeOrder, boardCfg, th, sc, primary) {
  const proj = simState?.project;
  const activeIdx = simState?.stageIndex ?? 0;
  const overallPct = Math.round((simState?.overallProgress ?? 0.1) * 100);

  // Left Card: Custom Meeting Agenda & Directives (810px)
  drawCardFrame(ctx, 30, 96, 810, 550, primary, th.cardBg, th.border);
  ctx.fillStyle = primary;
  ctx.font = `bold ${Math.round(18 * sc)}px Segoe UI, sans-serif`;
  ctx.fillText(
    tr('CHƯƠNG TRÌNH NGHỊ SỰ & NỘI DUNG CUỘC HỌP', 'MEETING AGENDA & EXECUTIVE BRIEFING'),
    52,
    134
  );

  ctx.fillStyle = th.textMuted;
  ctx.font = `${Math.round(13 * sc)}px Consolas, monospace`;
  ctx.fillText(
    `${tr('DỰ ÁN:', 'PROJECT:')} ${(proj?.name || 'SmartPOS').toUpperCase()}  •  ${tr('CHỦ TRÌ:', 'CHAIR:')} LEADER MRT`,
    52,
    162
  );

  const defaultAgenda = tr(
    DEFAULT_OPS_BOARD_CONFIG.opsAgenda,
    '1. Review 6-department milestones & handoff gates\n2. Verify Android / Windows / Web builds\n3. Finalize QA sign-off & release rollout plan'
  );
  const isDefaultAgenda = boardCfg?.opsAgenda === DEFAULT_OPS_BOARD_CONFIG.opsAgenda;
  const rawLines = (boardCfg?.opsAgenda && !isDefaultAgenda ? boardCfg.opsAgenda : defaultAgenda)
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 7);

  rawLines.forEach((line, idx) => {
    const iy = 186 + idx * 62;
    ctx.fillStyle = th.subCardBg;
    ctx.fillRect(52, iy, 766, 52);
    ctx.strokeStyle = th.border;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(52, iy, 766, 52);

    ctx.fillStyle = primary;
    ctx.fillRect(52, iy, 8, 52);

    ctx.fillStyle = th.text;
    ctx.font = `bold ${Math.round(16 * sc)}px Segoe UI, sans-serif`;
    ctx.fillText(line.slice(0, 68), 76, iy + 32);
  });

  // Middle Card: Live Progress Ring + 6-Department Status Checklist (500px)
  drawCardFrame(ctx, 856, 96, 500, 550, primary, th.cardBg, th.border);
  ctx.fillStyle = primary;
  ctx.font = `bold ${Math.round(16 * sc)}px Segoe UI, sans-serif`;
  ctx.fillText(tr('BÁO CÁO TIẾN ĐỘ 6 PHÒNG BAN', '6-DEPARTMENT PROGRESS TRACKER'), 878, 132);

  const cx = 1106;
  const cy = 228;
  ctx.strokeStyle = th.border;
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(cx, cy, 64, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = overallPct >= 99 ? '#10b981' : primary;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.arc(cx, cy, 64, -Math.PI / 2, -Math.PI / 2 + (overallPct / 100) * Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = th.text;
  ctx.font = 'bold 28px Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`${overallPct}%`, cx, cy + 8);
  ctx.fillStyle = th.textMuted;
  ctx.font = '12px Segoe UI, sans-serif';
  ctx.fillText(tr('TIẾN ĐỘ TỔNG', 'OVERALL'), cx, cy + 28);
  ctx.textAlign = 'left';

  DEPARTMENTS.forEach((dept, idx) => {
    const sy = 316 + idx * 52;
    const st = simState ? simState.stageStatus[idx] : 'pending';
    const pct = st === 'done' ? 100 : st === 'active' ? Math.round((simState?.stageProgress || 0.2) * 100) : 0;
    const col = st === 'done' ? '#10b981' : st === 'active' ? primary : '#64748b';

    ctx.fillStyle = th.subCardBg;
    ctx.fillRect(878, sy, 456, 42);
    ctx.strokeStyle = col;
    ctx.lineWidth = st === 'active' ? 2 : 1;
    ctx.strokeRect(878, sy, 456, 42);

    ctx.fillStyle = th.text;
    ctx.font = `bold ${Math.round(13.5 * sc)}px Segoe UI, sans-serif`;
    ctx.fillText(dept.name, 892, sy + 26);

    ctx.fillStyle = col;
    ctx.font = 'bold 13px Consolas, monospace';
    ctx.fillText(
      st === 'done'
        ? tr('HOÀN TẤT 100%', 'COMPLETED 100%')
        : st === 'active'
          ? `${tr('ĐANG CHẠY', 'ACTIVE')} ${pct}%`
          : tr('CHỜ', 'WAIT'),
      1205,
      sy + 26
    );
  });

  // Right Card: Live Meeting Floor Speakers & Deliverables (516px)
  drawCardFrame(ctx, 1372, 96, 516, 550, primary, th.cardBg, th.border);
  ctx.fillStyle = primary;
  ctx.font = `bold ${Math.round(16 * sc)}px Segoe UI, sans-serif`;
  ctx.fillText(tr('Ý KIẾN THẢO LUẬN 19 AI AGENTS', 'LIVE DISCUSSION • 19 AI AGENTS'), 1394, 132);

  const msgs = (agentState?.messages || []).slice(-5);
  if (msgs.length > 0) {
    msgs.forEach((m, i) => {
      const my = 152 + i * 74;
      ctx.fillStyle = th.subCardBg;
      ctx.fillRect(1394, my, 472, 64);
      ctx.strokeStyle = th.border;
      ctx.strokeRect(1394, my, 472, 64);
      ctx.fillStyle = th.id === 'white-red' ? primary : m.fromColor || primary;
      ctx.font = `bold ${Math.round(12.5 * sc)}px Segoe UI, sans-serif`;
      ctx.fillText(`${m.fromName} → ${m.toName}`, 1408, my + 22);
      ctx.fillStyle = th.text;
      ctx.font = `${Math.round(12.5 * sc)}px Segoe UI, sans-serif`;
      ctx.fillText((m.text || '').slice(0, 58), 1408, my + 46);
    });
  } else {
    ctx.fillStyle = th.textMuted;
    ctx.font = '14px Segoe UI, sans-serif';
    ctx.fillText(tr('Đang chờ phát biểu đầu tiên từ các trưởng nhóm...', 'Awaiting opening updates from dept leads...'), 1394, 190);
  }

  const deliverables = simState?.currentStageDetail?.deliverables || [];
  ctx.fillStyle = th.brightCardBg;
  ctx.fillRect(1394, 532, 472, 96);
  ctx.strokeStyle = primary;
  ctx.lineWidth = 2;
  ctx.strokeRect(1394, 532, 472, 96);
  ctx.fillStyle = th.brightText;
  ctx.font = 'bold 13px Segoe UI, sans-serif';
  ctx.fillText(
    `${tr('MỤC TIÊU BƯỚC', 'STAGE TARGET')} ${activeIdx + 1}: ${(deliverables[0] || tr('Hoàn thiện kiểm thử & phát hành', 'Complete QA & Release')).slice(0, 44)}`,
    1410,
    566
  );
  ctx.font = '12.5px Consolas, monospace';
  ctx.fillText(`Wave Sync • ${(proj?.platformLabels || ['Android', 'Windows']).join(' + ')}`, 1410, 600);
}

function renderKpiCenterPanel(ctx, w, h, t, alertMode, simState, boardCfg, th, sc, primary) {
  const proj = simState?.project;
  const overallPct = Math.round((simState?.overallProgress ?? 0.1) * 100);
  const readyCount = (simState?.artifacts || []).filter((a) => a.ready).length;
  const totalArt = (simState?.artifacts || []).length || 6;

  const kpis = [
    [
      tr('TIẾN ĐỘ HOÀN THÀNH', 'OVERALL COMPLETION'),
      `${overallPct}%`,
      tr(`Bước ${(simState?.stageIndex ?? 0) + 1}/6 đang chạy`, `Stage ${(simState?.stageIndex ?? 0) + 1}/6 active`),
      primary,
    ],
    [
      tr('TRẠNG THÁI SLA', 'SLA HEALTH'),
      alertMode ? '97.20%' : '99.98%',
      alertMode ? tr('Đang xử lý cảnh báo P1', 'Mitigating P1 Alert') : tr('Hệ thống ổn định', 'All Systems Healthy'),
      alertMode ? '#fb7185' : '#10b981',
    ],
    [
      tr('ĐỘI NGŨ AI AGENT', 'AI WORKFORCE'),
      '19 / 19',
      tr('Leader MRT + 18 Chuyên gia', 'Leader MRT + 18 Specialists'),
      '#38bdf8',
    ],
    [
      tr('GÓI SẢN PHẨM', 'DELIVERABLES'),
      `${readyCount} / ${totalArt}`,
      `${tr('Phiên bản', 'Version')} ${simState?.version || 'v1.0.0'}`,
      '#f59e0b',
    ],
  ];

  const kw = 445;
  kpis.forEach(([title, big, sub, col], idx) => {
    const kx = 30 + idx * (kw + 20);
    drawCardFrame(ctx, kx, 96, kw, 178, col, th.cardBg, th.border);
    ctx.fillStyle = th.textMuted;
    ctx.font = `bold ${Math.round(13 * sc)}px Consolas, monospace`;
    ctx.fillText(title, kx + 20, 128);
    ctx.fillStyle = th.id === 'white-red' && idx === 0 ? primary : col;
    ctx.font = 'bold 54px Consolas, monospace';
    ctx.fillText(big, kx + 20, 200);
    ctx.fillStyle = th.text;
    ctx.font = `${Math.round(13.5 * sc)}px Segoe UI, sans-serif`;
    ctx.fillText(sub, kx + 20, 244);
  });

  // Bottom Left: 6-Department Completion Bars
  drawCardFrame(ctx, 30, 294, 1180, 352, primary, th.cardBg, th.border);
  ctx.fillStyle = primary;
  ctx.font = `bold ${Math.round(16 * sc)}px Segoe UI, sans-serif`;
  ctx.fillText(tr('HIỆU SUẤT & TIẾN ĐỘ TỪNG PHÒNG BAN', 'DEPARTMENT THROUGHPUT & PROGRESS'), 52, 330);

  DEPARTMENTS.forEach((dept, idx) => {
    const by = 352 + idx * 46;
    const st = simState ? simState.stageStatus[idx] : 'pending';
    const pct = st === 'done' ? 100 : st === 'active' ? Math.round((simState?.stageProgress || 0.25) * 100) : 0;
    const barCol = st === 'done' ? '#10b981' : st === 'active' ? primary : '#64748b';

    ctx.fillStyle = th.text;
    ctx.font = `bold ${Math.round(14 * sc)}px Segoe UI, sans-serif`;
    ctx.fillText(dept.name, 52, by + 24);

    ctx.fillStyle = th.subCardBg;
    ctx.fillRect(360, by + 6, 740, 24);
    ctx.fillStyle = barCol;
    ctx.fillRect(360, by + 6, (740 * pct) / 100, 24);
    ctx.strokeStyle = th.border;
    ctx.strokeRect(360, by + 6, 740, 24);

    ctx.fillStyle = th.text;
    ctx.font = 'bold 14px Consolas, monospace';
    ctx.fillText(`${pct}%`, 1122, by + 24);
  });

  // Bottom Right: Throughput Wave & Platforms
  drawCardFrame(ctx, 1230, 294, 658, 352, primary, th.cardBg, th.border);
  ctx.fillStyle = primary;
  ctx.font = `bold ${Math.round(16 * sc)}px Segoe UI, sans-serif`;
  ctx.fillText(tr('THROUGHPUT CI/CD & NỀN TẢNG MỤC TIÊU', 'CI/CD THROUGHPUT & TARGET PLATFORMS'), 1252, 330);

  ctx.strokeStyle = primary;
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i <= 48; i++) {
    const px = 1252 + (i / 48) * 610;
    const py = 420 + Math.sin(t * 2.6 + i * 0.35) * 38 + Math.cos(t * 1.4 + i * 0.7) * 14;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  const plats = proj?.platformLabels || ['Android', 'Windows'];
  plats.slice(0, 3).forEach((pl, idx) => {
    const py = 500 + idx * 44;
    ctx.fillStyle = th.brightCardBg;
    ctx.fillRect(1252, py, 614, 34);
    ctx.strokeStyle = primary;
    ctx.strokeRect(1252, py, 614, 34);
    ctx.fillStyle = th.brightText;
    ctx.font = 'bold 13.5px Segoe UI, sans-serif';
    ctx.fillText(`• ${tr('NỀN TẢNG MỤC TIÊU', 'TARGET PLATFORM')} ${idx + 1}: ${pl.toUpperCase()} — READY FOR PIPELINE`, 1268, py + 22);
  });
}

function renderKanbanCenterPanel(ctx, w, h, t, alertMode, simState, boardCfg, th, sc, primary) {
  const colW = (w - 60 - 5 * 14) / 6;
  DEPARTMENTS.forEach((dept, idx) => {
    const kx = 30 + idx * (colW + 14);
    const ky = 96;
    const kh = 550;
    const st = simState ? simState.stageStatus[idx] : 'pending';
    const pct = st === 'done' ? 100 : st === 'active' ? Math.round((simState?.stageProgress || 0.2) * 100) : 0;
    const col = st === 'done' ? '#10b981' : st === 'active' ? primary : th.border;

    drawCardFrame(ctx, kx, ky, colW, kh, col, th.cardBg, th.border);

    ctx.fillStyle = st === 'active' ? primary : th.subCardBg;
    ctx.fillRect(kx + 2, ky + 2, colW - 4, 48);
    ctx.fillStyle = st === 'active' ? '#ffffff' : th.text;
    ctx.font = `bold ${Math.round(13.5 * sc)}px Segoe UI, sans-serif`;
    ctx.fillText(`${idx + 1}. ${dept.shortName.toUpperCase()}`, kx + 12, ky + 31);

    ctx.fillStyle = st === 'done' ? '#10b981' : st === 'active' ? primary : th.textMuted;
    ctx.font = 'bold 14px Consolas, monospace';
    ctx.fillText(
      st === 'done'
        ? tr('HOÀN TẤT 100%', 'COMPLETED 100%')
        : st === 'active'
          ? `${tr('ĐANG XỬ LÝ', 'IN PROGRESS')} ${pct}%`
          : tr('CHỜ BÀN GIAO', 'QUEUED'),
      kx + 14,
      ky + 76
    );

    // 3 AI Agents assigned to this department column
    dept.stations.forEach((sIdx, rIdx) => {
      const cy = ky + 96 + rIdx * 84;
      const model = getAgentAssignment(sIdx).model;
      ctx.fillStyle = th.subCardBg;
      ctx.fillRect(kx + 12, cy, colW - 24, 72);
      ctx.strokeStyle = col;
      ctx.lineWidth = st === 'active' ? 1.8 : 1;
      ctx.strokeRect(kx + 12, cy, colW - 24, 72);

      ctx.fillStyle = th.text;
      ctx.font = `bold ${Math.round(12.5 * sc)}px Segoe UI, sans-serif`;
      ctx.fillText(`Agent #${sIdx + 1} (${model.name})`, kx + 22, cy + 25);
      ctx.fillStyle = th.textMuted;
      ctx.font = '11.5px Segoe UI, sans-serif';
      ctx.fillText(dept.summary.slice(0, 30), kx + 22, cy + 50);
    });

    // Deliverables footer card
    const deliv = simState?.project?.stageDetails?.[idx]?.deliverables || [dept.summary];
    ctx.fillStyle = th.brightCardBg;
    ctx.fillRect(kx + 12, ky + 368, colW - 24, 166);
    ctx.strokeStyle = col;
    ctx.strokeRect(kx + 12, ky + 368, colW - 24, 166);
    ctx.fillStyle = th.brightText;
    ctx.font = 'bold 12px Consolas, monospace';
    ctx.fillText(tr('ĐẦU RA BƯỚC NÀY:', 'STAGE DELIVERABLES:'), kx + 22, ky + 392);
    deliv.slice(0, 3).forEach((d, dIdx) => {
      ctx.font = '12px Segoe UI, sans-serif';
      ctx.fillText(`• ${d.slice(0, 26)}`, kx + 22, ky + 422 + dIdx * 34);
    });
  });
}

function renderMediaCenterPanel(ctx, w, h, t, alertMode, simState, boardCfg, th, sc, primary, customImg) {
  const boxX = 30;
  const boxY = 94;
  const boxW = w - 60;
  const boxH = h - 148;
  drawCardFrame(ctx, boxX, boxY, boxW, boxH, primary, th.cardBg, th.border);

  if (customImg && customImg.complete && customImg.naturalWidth > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(boxX + 6, boxY + 6, boxW - 12, boxH - 12);
    ctx.clip();

    const iw = customImg.naturalWidth;
    const ih = customImg.naturalHeight;
    const fitCover = boardCfg?.opsImageFit === 'cover';
    const scale = fitCover
      ? Math.max((boxW - 12) / iw, (boxH - 12) / ih)
      : Math.min((boxW - 24) / iw, (boxH - 24) / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = boxX + (boxW - dw) / 2;
    const dy = boxY + (boxH - dh) / 2;
    ctx.drawImage(customImg, dx, dy, dw, dh);
    ctx.restore();
    return;
  }

  // Fallback Executive Welcome / Presentation Slide
  const proj = simState?.project;
  const overallPct = Math.round((simState?.overallProgress ?? 0.1) * 100);

  ctx.textAlign = 'center';
  ctx.fillStyle = primary;
  ctx.font = `bold ${Math.round(20 * sc)}px Consolas, monospace`;
  ctx.fillText(tr('MÀN HÌNH TRÌNH CHIẾU & THÔNG BÁO SỰ KIỆN', 'PRESENTATION DISPLAY & EVENT BROADCAST'), w / 2, 165);

  ctx.fillStyle = th.text;
  ctx.font = `900 ${Math.round(48 * sc)}px Segoe UI, sans-serif`;
  const mainTitle = (boardCfg?.opsTitle || '').trim() || proj?.name || 'MRT SOFT HUB — AI SOFTWARE FACTORY';
  ctx.fillText(mainTitle.toUpperCase().slice(0, 38), w / 2, 236);

  ctx.fillStyle = th.textMuted;
  ctx.font = `${Math.round(22 * sc)}px Segoe UI, sans-serif`;
  const subTxt =
    (boardCfg?.opsSubtitle || '').trim() ||
    tr(
      `Tiến độ hiện tại: ${overallPct}% • Đội ngũ 19 AI Agents • SLA 99.98%`,
      `Current Progress: ${overallPct}% • 19 AI Agents • 99.98% SLA`
    );
  ctx.fillText(subTxt.slice(0, 74), w / 2, 286);

  const lines = (boardCfg?.opsAgenda || DEFAULT_OPS_BOARD_CONFIG.opsAgenda)
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 4);

  lines.forEach((ln, idx) => {
    const ry = 332 + idx * 54;
    ctx.fillStyle = th.subCardBg;
    ctx.fillRect(w / 2 - 540, ry, 1080, 44);
    ctx.strokeStyle = th.border;
    ctx.strokeRect(w / 2 - 540, ry, 1080, 44);
    ctx.fillStyle = th.text;
    ctx.font = `bold ${Math.round(18 * sc)}px Segoe UI, sans-serif`;
    ctx.fillText(ln.slice(0, 78), w / 2, ry + 28);
  });

  ctx.fillStyle = primary;
  ctx.font = 'bold 14px Consolas, monospace';
  ctx.fillText(
    tr(
      'Mở tab 📺 Bảng VH → bấm "📁 Tải ảnh lên LED" để trình chiếu ảnh / slide trực tiếp',
      'Open Ops Board tab → click Upload Image to display custom slides here'
    ),
    w / 2,
    boxY + boxH - 22
  );
  ctx.textAlign = 'left';
}

function drawMarqueeTicker(ctx, w, h, t, boardCfg, th, primary) {
  if (!boardCfg?.opsShowMarquee) return;
  const text = (boardCfg.opsMarqueeText || DEFAULT_OPS_BOARD_CONFIG.opsMarqueeText).trim();
  if (!text) return;

  const barY = h - 40;
  ctx.fillStyle = th.id === 'white-red' ? primary : '#0b1528';
  ctx.fillRect(16, barY, w - 32, 28);
  ctx.strokeStyle = primary;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(16, barY, w - 32, 28);

  ctx.save();
  ctx.beginPath();
  ctx.rect(22, barY, w - 44, 28);
  ctx.clip();

  ctx.font = 'bold 15px Consolas, monospace';
  ctx.fillStyle = th.id === 'white-red' ? '#ffffff' : primary;
  const full = `${text}   ★   ${text}   ★   `;
  const m = ctx.measureText(full).width / 2 || 800;
  const offset = (t * 110) % m;
  ctx.fillText(full, 24 - offset, barY + 19);
  ctx.fillText(full, 24 - offset + m * 2, barY + 19);
  ctx.restore();
}

function renderSpaceCenterPanel(ctx, w, h, t, alertMode, simState, _agentState, _boardCfg, th, sc, primary) {
  const accent = alertMode ? '#fb7185' : '#22d3ee';

  // Left: Orbital Ground-Track World Map (1160 x 540)
  const mapX = 30;
  const mapY = 92;
  const mapW = 1140;
  const mapH = 540;
  drawCardFrame(ctx, mapX, mapY, mapW, mapH, accent, th.cardBg, th.border);

  ctx.fillStyle = accent;
  ctx.font = `bold ${Math.round(16 * sc)}px Consolas, monospace`;
  ctx.fillText('ORBITAL GROUND TRACK • MRT-ORION VII & DEEP SPACE TELEMETRY MAP', mapX + 20, mapY + 28);

  const plotX = mapX + 20;
  const plotY = mapY + 46;
  const plotW = mapW - 40;
  const plotH = mapH - 96;

  // Map ocean backdrop + lat/lon grid
  ctx.fillStyle = '#030b1e';
  ctx.fillRect(plotX, plotY, plotW, plotH);
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.14)';
  ctx.lineWidth = 1;
  for (let gx = plotX; gx <= plotX + plotW; gx += plotW / 12) {
    ctx.beginPath();
    ctx.moveTo(gx, plotY);
    ctx.lineTo(gx, plotY + plotH);
    ctx.stroke();
  }
  for (let gy = plotY; gy <= plotY + plotH; gy += plotH / 6) {
    ctx.beginPath();
    ctx.moveTo(plotX, gy);
    ctx.lineTo(plotX + plotW, gy);
    ctx.stroke();
  }

  // Stylized world continent outlines mapped to plotX..plotX+plotW, plotY..plotY+plotH
  const worldPolys = [
    [[0.12, 0.18], [0.24, 0.15], [0.29, 0.28], [0.23, 0.44], [0.16, 0.42], [0.11, 0.28]],
    [[0.23, 0.49], [0.31, 0.54], [0.33, 0.72], [0.28, 0.88], [0.24, 0.8], [0.22, 0.62]],
    [[0.44, 0.18], [0.55, 0.16], [0.57, 0.3], [0.47, 0.33], [0.44, 0.27]],
    [[0.45, 0.38], [0.56, 0.4], [0.59, 0.56], [0.54, 0.8], [0.49, 0.78], [0.46, 0.58]],
    [[0.56, 0.15], [0.81, 0.14], [0.89, 0.28], [0.83, 0.46], [0.73, 0.52], [0.64, 0.46], [0.58, 0.35]],
    [[0.77, 0.62], [0.88, 0.64], [0.89, 0.82], [0.8, 0.84], [0.76, 0.72]],
  ];
  ctx.fillStyle = 'rgba(20, 184, 166, 0.22)';
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.58)';
  ctx.lineWidth = 2;
  for (const poly of worldPolys) {
    ctx.beginPath();
    poly.forEach(([nx, ny], idx) => {
      const px = plotX + nx * plotW;
      const py = plotY + ny * plotH;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Sine-wave orbital ground track
  const phase = t * 0.22;
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let i = 0; i <= 120; i++) {
    const u = i / 120;
    const px = plotX + u * plotW;
    const py = plotY + plotH * (0.5 - 0.32 * Math.sin(u * Math.PI * 2 + phase));
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  // Secondary orbit
  ctx.strokeStyle = 'rgba(129, 140, 248, 0.65)';
  ctx.setLineDash([7, 6]);
  ctx.beginPath();
  for (let i = 0; i <= 120; i++) {
    const u = i / 120;
    const px = plotX + u * plotW;
    const py = plotY + plotH * (0.5 + 0.26 * Math.sin(u * Math.PI * 2 - phase * 0.7));
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.setLineDash([]);

  // Ground Stations
  const stations = [
    [0.74, 0.41, 'HÀ NỘI DSN', '#fbbf24'],
    [0.22, 0.34, 'HOUSTON MCC', '#34d399'],
    [0.31, 0.51, 'KOUROU', '#38bdf8'],
    [0.85, 0.34, 'TANEGASHIMA', '#38bdf8'],
  ];
  for (const [sx, sy, label, col] of stations) {
    const px = plotX + sx * plotW;
    const py = plotY + sy * plotH;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(px, py, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = 'bold 12px Consolas, monospace';
    ctx.fillText(label, px + 10, py + 4);
  }

  // Active Spacecraft Markers moving along sine ground track
  const u1 = (t * 0.055) % 1;
  const satX = plotX + u1 * plotW;
  const satY = plotY + plotH * (0.5 - 0.32 * Math.sin(u1 * Math.PI * 2 + phase));
  const footprintR = 52 + Math.sin(t * 3) * 6;
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(satX, satY, footprintR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#22d3ee';
  ctx.beginPath();
  ctx.arc(satX, satY, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 13px Consolas, monospace';
  ctx.fillText('MRT-ORION VII', satX + 14, satY - 8);

  const u2 = (u1 + 0.42) % 1;
  const s2x = plotX + u2 * plotW;
  const s2y = plotY + plotH * (0.5 + 0.26 * Math.sin(u2 * Math.PI * 2 - phase * 0.7));
  ctx.fillStyle = '#a78bfa';
  ctx.beginPath();
  ctx.arc(s2x, s2y, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillText('MRT-SAT-01', s2x + 10, s2y - 6);

  ctx.fillStyle = th.textMuted;
  ctx.font = '13px Consolas, monospace';
  ctx.fillText('INCLINATION: 51.64°  •  ORBIT PERIOD: 92.8 MIN  •  SOLAR ARRAY: 142 kW NOMINAL', plotX, mapY + mapH - 18);

  // Right Column: Live Flight Telemetry & 6 Flight Control Consoles (700 x 540)
  const rightX = mapX + mapW + 20;
  const rightW = w - rightX - 30;
  drawCardFrame(ctx, rightX, mapY, rightW, 252, accent, th.cardBg, th.border);
  ctx.fillStyle = accent;
  ctx.font = `bold ${Math.round(15 * sc)}px Consolas, monospace`;
  ctx.fillText('SPACECRAFT TELEMETRY', rightX + 18, mapY + 28);

  const altVal = (421.4 + Math.sin(t * 0.6) * 0.9).toFixed(1);
  const velVal = Math.round(27580 + Math.cos(t * 0.8) * 14).toLocaleString('vi-VN');
  const fuelPct = Math.max(64, Math.round(92 - (simState?.overallProgress || 0.2) * 18));
  const stats = [
    [tr('VẬN TỐC QUỸ ĐẠO', 'ORBITAL VELOCITY'), `${velVal} km/h`, '#22d3ee'],
    [tr('ĐỘ CAO HIỆN TẠI', 'ALTITUDE'), `${altVal} km`, '#38bdf8'],
    [tr('NHIÊN LIỆU LOX/CH4', 'PROPELLANT LOX/CH4'), `${fuelPct}% NOMINAL`, '#10b981'],
    [tr('GIA TỐC TRỌNG LỰC', 'G-LOAD'), `${(1.02 + Math.sin(t * 1.1) * 0.02).toFixed(2)} G`, '#a78bfa'],
  ];
  const cw = (rightW - 50) / 2;
  stats.forEach(([lbl, val, col], idx) => {
    const colIdx = idx % 2;
    const rowIdx = Math.floor(idx / 2);
    const bx = rightX + 18 + colIdx * (cw + 14);
    const by = mapY + 46 + rowIdx * 96;
    ctx.fillStyle = th.subCardBg;
    ctx.fillRect(bx, by, cw, 84);
    ctx.strokeStyle = th.border;
    ctx.strokeRect(bx, by, cw, 84);
    ctx.fillStyle = th.textMuted;
    ctx.font = 'bold 11.5px Consolas, monospace';
    ctx.fillText(lbl, bx + 12, by + 26);
    ctx.fillStyle = col;
    ctx.font = `bold ${Math.round(22 * sc)}px Consolas, monospace`;
    ctx.fillText(val, bx + 12, by + 62);
  });

  // Flight Control Director Consoles GO / NO-GO Matrix
  const fcY = mapY + 268;
  const fcH = mapH - 268;
  drawCardFrame(ctx, rightX, fcY, rightW, fcH, accent, th.cardBg, th.border);
  ctx.fillStyle = accent;
  ctx.font = `bold ${Math.round(15 * sc)}px Consolas, monospace`;
  ctx.fillText('FLIGHT CONTROL POSITIONS (GO / NO-GO)', rightX + 18, fcY + 28);

  const consoles = [
    ['FLIGHT', 'Flight Director (MRT)'],
    ['FIDO', tr('Quỹ đạo & Đánh lửa', 'Dynamics & Ignition')],
    ['GUIDO', tr('Dẫn đường & Tách tầng', 'Guidance & Staging')],
    ['EECOM', tr('Điện & Hệ thống Sống', 'Power & Life Support')],
    ['CAPCOM', tr('Liên lạc Phi hành đoàn', 'Crew Communications')],
    ['INCO', tr('Telemetry & Mạng DSN', 'Telemetry & DSN Link')],
  ];
  const fcW = (rightW - 50) / 2;
  consoles.forEach(([code, role], idx) => {
    const cIdx = idx % 2;
    const rIdx = Math.floor(idx / 2);
    const fx = rightX + 18 + cIdx * (fcW + 14);
    const fy = fcY + 46 + rIdx * 70;
    ctx.fillStyle = th.subCardBg;
    ctx.fillRect(fx, fy, fcW, 58);
    ctx.strokeStyle = alertMode && idx === 3 ? '#f43f5e' : '#10b981';
    ctx.strokeRect(fx, fy, fcW, 58);

    ctx.fillStyle = th.text;
    ctx.font = 'bold 14px Consolas, monospace';
    ctx.fillText(code, fx + 12, fy + 24);
    ctx.fillStyle = th.textMuted;
    ctx.font = '12px Segoe UI, sans-serif';
    ctx.fillText(role, fx + 12, fy + 44);

    const statusTxt = alertMode && idx === 3 ? 'CHECK' : 'GO';
    ctx.fillStyle = alertMode && idx === 3 ? '#f43f5e' : '#10b981';
    ctx.font = 'bold 14px Consolas, monospace';
    ctx.textAlign = 'right';
    ctx.fillText(`● ${statusTxt}`, fx + fcW - 12, fy + 24);
    ctx.textAlign = 'left';
  });
}

/**
 * Center Hero Panel (1920 x 675): Software Factory Core + Customizable Modes (SDLC / Space / Meeting / KPI / Kanban / Media)
 */
function renderCenterPanel(ctx, w, h, t, alertMode, simState, agentState, supremeOrder, boardCfg, customImg) {
  const th = resolveTheme(boardCfg);
  const sc = Number(boardCfg?.opsTextScale) || 1;
  const deptColor = simState?.currentDept?.color || th.accent;
  const primary = alertMode ? '#fb7185' : th.id === 'white-red' || th.id === 'custom' ? th.accent : deptColor;
  const proj = simState?.project;
  const activeIdx = simState?.stageIndex ?? 0;
  const overallPct = Math.round((simState?.overallProgress ?? 0.1) * 100);

  ctx.fillStyle = th.bg;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = th.border;
  ctx.lineWidth = 3;
  ctx.strokeRect(14, 14, w - 28, h - 28);
  drawCornerBrackets(ctx, 14, 14, w - 28, h - 28, primary, 38, 5);

  drawTopBanner(ctx, w, th, sc, primary, alertMode, simState, supremeOrder, boardCfg);

  if (boardCfg?.opsMode === 'space') {
    renderSpaceCenterPanel(ctx, w, h, t, alertMode, simState, agentState, boardCfg, th, sc, primary);
    drawMarqueeTicker(ctx, w, h, t, boardCfg, th, primary);
    return;
  }
  if (boardCfg?.opsMode === 'meeting') {
    renderMeetingCenterPanel(ctx, w, h, t, alertMode, simState, agentState, supremeOrder, boardCfg, th, sc, primary);
    drawMarqueeTicker(ctx, w, h, t, boardCfg, th, primary);
    return;
  }
  if (boardCfg?.opsMode === 'kpi') {
    renderKpiCenterPanel(ctx, w, h, t, alertMode, simState, boardCfg, th, sc, primary);
    drawMarqueeTicker(ctx, w, h, t, boardCfg, th, primary);
    return;
  }
  if (boardCfg?.opsMode === 'kanban') {
    renderKanbanCenterPanel(ctx, w, h, t, alertMode, simState, boardCfg, th, sc, primary);
    drawMarqueeTicker(ctx, w, h, t, boardCfg, th, primary);
    return;
  }
  if (boardCfg?.opsMode === 'media') {
    renderMediaCenterPanel(ctx, w, h, t, alertMode, simState, boardCfg, th, sc, primary, customImg);
    drawMarqueeTicker(ctx, w, h, t, boardCfg, th, primary);
    return;
  }

  // --- LEFT-CENTER: 6-DEPARTMENT SDLC RADAR & FLOW TOPOLOGY ---
  const mapX = 30;
  const mapY = 92;
  const mapW = 790;
  const mapH = 400;
  drawCardFrame(ctx, mapX, mapY, mapW, mapH, primary, th.cardBg, th.border);

  if (boardCfg?.opsShowRadar !== false) {
    ctx.strokeStyle = th.grid;
    ctx.lineWidth = 1;
    for (let gx = mapX + 40; gx < mapX + mapW; gx += 48) {
      ctx.beginPath();
      ctx.moveTo(gx, mapY);
      ctx.lineTo(gx, mapY + mapH);
      ctx.stroke();
    }
    for (let gy = mapY + 40; gy < mapY + mapH; gy += 48) {
      ctx.beginPath();
      ctx.moveTo(mapX, gy);
      ctx.lineTo(mapX + mapW, gy);
      ctx.stroke();
    }

    const radX = mapX + 395;
    const radY = mapY + 204;
    for (let r = 50; r <= 170; r += 40) {
      ctx.strokeStyle = th.border;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(radX, radY, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Rotating radar sweep
    const sweep = (t * 1.1) % (Math.PI * 2);
    ctx.save();
    ctx.translate(radX, radY);
    ctx.rotate(sweep);
    const grad = ctx.createRadialGradient(0, 0, 10, 0, 0, 170);
    grad.addColorStop(0, alertMode ? 'rgba(244,63,94,0.42)' : th.id === 'white-red' ? 'rgba(220,38,38,0.28)' : 'rgba(34,211,238,0.38)');
    grad.addColorStop(1, 'rgba(34,211,238,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 170, -0.45, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 6 Department nodes in hexagon around core
    const deptCoords = DEPARTMENTS.map((dept, i) => {
      const a = -Math.PI / 2 + (i / 6) * Math.PI * 2;
      return {
        dept,
        x: radX + Math.cos(a) * 235,
        y: radY + Math.sin(a) * 142,
      };
    });

    // Ring links between sequential SDLC stages + core links
    for (let i = 0; i < deptCoords.length; i++) {
      const cur = deptCoords[i];
      const nxt = deptCoords[(i + 1) % deptCoords.length];
      ctx.strokeStyle = i < activeIdx ? 'rgba(16, 185, 129, 0.55)' : th.border;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cur.x, cur.y);
      ctx.lineTo(nxt.x, nxt.y);
      ctx.stroke();

      ctx.strokeStyle = i === activeIdx ? primary : th.grid;
      ctx.lineWidth = i === activeIdx ? 3 : 1.2;
      ctx.beginPath();
      ctx.moveTo(radX, radY);
      ctx.lineTo(cur.x, cur.y);
      ctx.stroke();
    }

    // Animated pulse packet from Core -> Active Dept -> Next Dept
    const actNode = deptCoords[activeIdx];
    const nxtNode = deptCoords[Math.min(5, activeIdx + 1)];
    const p1 = (t * 0.85) % 1;
    ctx.fillStyle = th.isLight ? primary : '#ffffff';
    ctx.beginPath();
    ctx.arc(
      actNode.x + (nxtNode.x - actNode.x) * p1,
      actNode.y + (nxtNode.y - actNode.y) * p1,
      5.5,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Center core hub
    ctx.fillStyle = primary;
    ctx.beginPath();
    ctx.arc(radX, radY, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = th.text;
    ctx.font = 'bold 12px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SDLC HUB', radX, radY + 32);

    // Draw the 6 department nodes
    deptCoords.forEach((node, idx) => {
      const st = simState ? simState.stageStatus[idx] : 'pending';
      const col = st === 'done' ? '#10b981' : st === 'active' ? (th.id === 'white-red' ? primary : node.dept.color) : '#64748b';
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(node.x, node.y, st === 'active' ? 12 : 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = st === 'active' ? th.text : th.textMuted;
      ctx.font = `bold ${Math.round(13 * sc)}px Segoe UI, sans-serif`;
      ctx.fillText(node.dept.shortName.toUpperCase(), node.x, node.y - 16);
    });
    ctx.textAlign = 'left';
  } else {
    ctx.fillStyle = primary;
    ctx.font = `bold ${Math.round(18 * sc)}px Segoe UI, sans-serif`;
    ctx.fillText(tr('CHƯƠNG TRÌNH & GHI CHÚ VẬN HÀNH', 'OPERATIONS BRIEF & NOTES'), mapX + 26, mapY + 42);
    const customLines = (boardCfg?.opsAgenda || DEFAULT_OPS_BOARD_CONFIG.opsAgenda).split(/\r?\n/).filter(Boolean).slice(0, 5);
    customLines.forEach((ln, idx) => {
      ctx.fillStyle = th.text;
      ctx.font = `${Math.round(16 * sc)}px Segoe UI, sans-serif`;
      ctx.fillText(ln.slice(0, 68), mapX + 26, mapY + 96 + idx * 54);
    });
  }

  // --- CENTER BRIGHT CARD: ACTIVE STAGE DELIVERABLES ---
  const insetX = 836;
  const insetY = 92;
  const insetW = 340;
  const insetH = 265;
  ctx.fillStyle = th.brightCardBg;
  ctx.fillRect(insetX, insetY, insetW, insetH);
  ctx.strokeStyle = primary;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(insetX, insetY, insetW, insetH);

  ctx.fillStyle = th.id === 'white-red' ? primary : '#0f172a';
  ctx.fillRect(insetX, insetY, insetW, 32);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 13px Segoe UI, sans-serif';
  ctx.fillText(`${tr('GIAI ĐOẠN', 'STAGE')} ${activeIdx + 1}: ${(simState?.currentDept?.name || '').toUpperCase()}`, insetX + 12, insetY + 21);

  const curDetail = simState?.currentStageDetail;
  ctx.fillStyle = th.brightText;
  ctx.font = `bold ${Math.round(14 * sc)}px Segoe UI, sans-serif`;
  ctx.fillText((curDetail?.title || '').slice(0, 34), insetX + 14, insetY + 60);

  const deliverables = curDetail?.deliverables || [];
  deliverables.slice(0, 5).forEach((d, idx) => {
    ctx.fillStyle = primary;
    ctx.fillRect(insetX + 14, insetY + 82 + idx * 34, 8, 8);
    ctx.fillStyle = th.brightText;
    ctx.font = `${Math.round(12.5 * sc)}px Segoe UI, sans-serif`;
    ctx.fillText(d.slice(0, 42), insetX + 30, insetY + 90 + idx * 34);
  });

  // --- RIGHT 6-TILE DEPARTMENT LIVE MONITOR GRID ---
  const gridX = 1192;
  const gridY = 92;
  const gridW = 696;
  const gridH = 335;
  const tGap = 10;
  const tileW = (gridW - tGap) / 2;
  const tileH = (gridH - tGap * 2) / 3;

  if (boardCfg?.opsShowDeptGrid !== false) {
    DEPARTMENTS.forEach((dept, idx) => {
      const c = idx % 2;
      const r = Math.floor(idx / 2);
      const tx = gridX + c * (tileW + tGap);
      const ty = gridY + r * (tileH + tGap);

      const st = simState ? simState.stageStatus[idx] : 'pending';
      const pct = st === 'done' ? 100 : st === 'active' ? Math.round((simState?.stageProgress || 0.2) * 100) : 0;
      const isAct = st === 'active';
      const deptCol = th.id === 'white-red' ? primary : dept.color;

      ctx.fillStyle = isAct ? th.brightCardBg : th.isLight ? '#ffffff' : '#dce7f2';
      ctx.fillRect(tx, ty, tileW, tileH);
      ctx.strokeStyle = isAct ? deptCol : st === 'done' ? '#10b981' : '#94a3b8';
      ctx.lineWidth = isAct ? 3.5 : 1.8;
      ctx.strokeRect(tx, ty, tileW, tileH);

      ctx.fillStyle = isAct && th.id === 'white-red' ? primary : isAct ? '#0f172a' : '#1e293b';
      ctx.fillRect(tx, ty, tileW, 25);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 11.5px Consolas, monospace';
      ctx.fillText(dept.badgeLabel, tx + 8, ty + 17);
      ctx.fillStyle = isAct ? '#ffffff' : st === 'done' ? '#34d399' : '#cbd5e1';
      ctx.fillText(`${pct}%`, tx + tileW - 44, ty + 17);

      // Sparkline
      ctx.strokeStyle = st === 'done' ? '#10b981' : deptCol;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let sx = 0; sx <= 16; sx++) {
        const px = tx + 12 + (sx / 16) * (tileW - 24);
        const amp = isAct ? 18 : 7;
        const py = ty + 66 + Math.sin(t * (isAct ? 3.2 : 1.1) + sx * 0.6 + idx) * amp;
        if (sx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      ctx.fillStyle = th.brightText;
      ctx.font = '11px Segoe UI, sans-serif';
      ctx.fillText(tr('3 nhân sự đang phụ trách', '3 AI specialists active'), tx + 12, ty + tileH - 10);
    });
  } else {
    drawCardFrame(ctx, gridX, gridY, gridW, gridH, primary, th.cardBg, th.border);
    ctx.fillStyle = primary;
    ctx.font = `bold ${Math.round(16 * sc)}px Segoe UI, sans-serif`;
    ctx.fillText(tr('GHI CHÚ & CHỈ ĐẠO ĐIỀU HÀNH', 'EXECUTIVE NOTES & DIRECTIVES'), gridX + 20, gridY + 34);
    const notes = (boardCfg?.opsAgenda || DEFAULT_OPS_BOARD_CONFIG.opsAgenda).split(/\r?\n/).filter(Boolean).slice(0, 6);
    notes.forEach((n, idx) => {
      ctx.fillStyle = th.text;
      ctx.font = `${Math.round(15 * sc)}px Segoe UI, sans-serif`;
      ctx.fillText(n.slice(0, 62), gridX + 20, gridY + 78 + idx * 42);
    });
  }

  // --- BOTTOM-LEFT WAVEFORM & BUILD VERSION ---
  const waveY = 506;
  const waveH = 142;
  drawCardFrame(ctx, 30, waveY, 540, waveH, primary, th.cardBg, th.border);
  ctx.fillStyle = primary;
  ctx.font = 'bold 14px Segoe UI, sans-serif';
  ctx.fillText('ENGINEERING VELOCITY & CI/CD THROUGHPUT', 46, waveY + 24);

  ctx.strokeStyle = primary;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let i = 0; i <= 50; i++) {
    const px = 46 + (i / 50) * 508;
    const py = waveY + 84 + Math.sin(t * 2.8 + i * 0.35) * 26 + Math.cos(t * 1.4 + i * 0.7) * 10;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  drawCardFrame(ctx, 586, waveY, 234, waveH, primary, th.cardBg, th.border);
  ctx.fillStyle = primary;
  ctx.font = 'bold 13px Segoe UI, sans-serif';
  ctx.fillText('RELEASE VERSION', 600, waveY + 24);
  ctx.fillStyle = th.text;
  ctx.font = 'bold 34px Consolas, monospace';
  ctx.fillText(simState?.version || 'v1.0.0', 600, waveY + 76);
  ctx.fillStyle = '#10b981';
  ctx.font = '13px Consolas, monospace';
  ctx.fillText(`Speed: ${simState?.speed || 1}x ${simState?.paused ? '(PAUSED)' : '(LIVE)'}`, 600, waveY + 114);

  // Middle live AI Agent Exchange Feed
  drawCardFrame(ctx, 836, 371, 340, 277, primary, th.cardBg, th.border);
  ctx.fillStyle = primary;
  ctx.font = 'bold 13px Segoe UI, sans-serif';
  ctx.fillText(
    boardCfg?.opsShowAiFeed !== false
      ? tr('TRAO ĐỔI GIỮA CÁC AI AGENT (VI)', 'LIVE AI AGENT COMMS FEED')
      : tr('NHẬT KÝ THỰC THI HỆ THỐNG', 'LIVE EXECUTION LOG STREAM'),
    852,
    396
  );
  const agentMsgs = boardCfg?.opsShowAiFeed !== false ? (agentState?.messages || []).slice(-4) : [];
  if (agentMsgs.length > 0) {
    agentMsgs.forEach((m, i) => {
      const my = 420 + i * 56;
      ctx.fillStyle = th.id === 'white-red' ? primary : m.fromColor || primary;
      ctx.font = 'bold 11.5px Segoe UI, sans-serif';
      ctx.fillText(`${m.fromName} → ${m.toName}`, 852, my);
      ctx.fillStyle = th.text;
      ctx.font = '11.5px Segoe UI, sans-serif';
      const txt = m.text || '';
      ctx.fillText(txt.slice(0, 44), 852, my + 17);
      if (txt.length > 44) {
        ctx.fillText(txt.slice(44, 86), 852, my + 33);
      }
    });
  } else {
    const centerLogs = (simState?.activeLogs || []).slice(-7);
    centerLogs.forEach((line, i) => {
      ctx.fillStyle = line.includes('TICKET') ? '#f59e0b' : th.text;
      ctx.font = '11.5px Consolas, monospace';
      ctx.fillText(line.slice(0, 40), 852, 424 + i * 28);
    });
  }

  // --- BOTTOM-RIGHT OVERALL PROGRESS GAUGE + PLATFORM TARGETS ---
  const gaugeBoxX = 1192;
  const gaugeBoxY = 440;
  const gaugeBoxW = 285;
  const gaugeBoxH = 208;
  drawCardFrame(ctx, gaugeBoxX, gaugeBoxY, gaugeBoxW, gaugeBoxH, primary, th.cardBg, th.border);
  const gx = gaugeBoxX + 142;
  const gy = gaugeBoxY + 108;

  ctx.strokeStyle = th.border;
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(gx, gy, 66, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = overallPct >= 99 ? '#10b981' : primary;
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.arc(gx, gy, 66, -Math.PI / 2, -Math.PI / 2 + (overallPct / 100) * Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = th.text;
  ctx.font = 'bold 24px Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`${overallPct}%`, gx, gy + 6);
  ctx.font = '11px Segoe UI, sans-serif';
  ctx.fillStyle = th.textMuted;
  ctx.fillText(tr('TIẾN ĐỘ TỔNG', 'OVERALL'), gx, gy + 26);
  ctx.textAlign = 'left';

  // Bright Platform Build Targets Card
  const latX = 1492;
  const latY = 440;
  const latW = 396;
  const latH = 208;
  ctx.fillStyle = th.brightCardBg;
  ctx.fillRect(latX, latY, latW, latH);
  ctx.strokeStyle = primary;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(latX, latY, latW, latH);

  ctx.fillStyle = th.id === 'white-red' ? primary : '#0f172a';
  ctx.fillRect(latX, latY, latW, 28);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 12px Segoe UI, sans-serif';
  ctx.fillText(tr('ĐẦU RA NỀN TẢNG MỤC TIÊU', 'TARGET BUILD OUTPUTS'), latX + 12, latY + 19);

  const platList = proj?.platforms || ['android', 'windows'];
  const platLabels = {
    android: ['ANDROID', '.AAB / .APK (Google Play)'],
    windows: ['WINDOWS', '.MSIX / .EXE (Win 11 x64)'],
    web: ['WEB / CLOUD', 'Docker + Kubernetes CDN'],
    ios: ['IOS', '.IPA (App Store Connect)'],
  };
  platList.slice(0, 4).forEach((p, idx) => {
    const [tag, detail] = platLabels[p] || [p.toUpperCase(), 'Package'];
    const py = latY + 46 + idx * 38;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(latX + 14, py, latW - 28, 30);
    ctx.strokeStyle = activeIdx >= 4 ? '#10b981' : th.border;
    ctx.strokeRect(latX + 14, py, latW - 28, 30);
    ctx.fillStyle = th.brightText;
    ctx.font = 'bold 12px Consolas, monospace';
    ctx.fillText(tag, latX + 24, py + 19);
    ctx.fillStyle = '#334155';
    ctx.font = '12px Segoe UI, sans-serif';
    ctx.fillText(detail, latX + 122, py + 19);
  });

  drawMarqueeTicker(ctx, w, h, t, boardCfg, th, primary);
}

/**
 * Right LED Panel (700 x 680): Distribution Packages, 6-Column Kanban, Warranty SLA Desk
 */
function renderRightPanel(ctx, w, h, t, alertMode, simState, _agentState, _supremeOrder, boardCfg) {
  const th = resolveTheme(boardCfg);
  const sc = Number(boardCfg?.opsTextScale) || 1;
  const accent = alertMode ? '#fb7185' : th.id === 'white-red' || th.id === 'custom' ? th.accent : simState?.currentDept?.color || th.accent;
  ctx.fillStyle = th.sideBg;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = th.border;
  ctx.lineWidth = 2;
  ctx.strokeRect(10, 10, w - 20, h - 20);
  drawCornerBrackets(ctx, 10, 10, w - 20, h - 20, accent, 26, 3.5);

  const pad = 22;
  const innerW = w - pad * 2;
  const gap = 14;
  const cardH = (h - pad * 2 - gap * 2) / 3;

  if (boardCfg?.opsMode === 'space') {
    // 1. Spacecraft Subsystems Health
    let cy = pad;
    drawCardFrame(ctx, pad, cy, innerW, cardH, accent, th.cardBg, th.border);
    ctx.fillStyle = accent;
    ctx.font = `bold ${Math.round(14 * sc)}px Segoe UI, sans-serif`;
    ctx.fillText(tr('PHÂN HỆ TÀU VŨ TRỤ & TRẠM QUỸ ĐẠO', 'SPACECRAFT SUBSYSTEMS & STATION HEALTH'), pad + 14, cy + 24);

    const subsystems = [
      [tr('ĐẨY CHÍNH', 'PROPULSION'), 'RAPTOR-X • 100%'],
      [tr('SỰ SỐNG ECLSS', 'ECLSS OXYGEN'), 'O2 20.9% • 101 kPa'],
      [tr('PIN MẶT TRỜI', 'SOLAR ARRAYS'), '142.4 kW CHARGING'],
      [tr('KHIÊN NHIỆT', 'THERMAL SHIELD'), 'PICA-X • READY'],
      ['KA-BAND LINK', '1.8 Gbps LOCK'],
    ];
    subsystems.forEach(([k, v], idx) => {
      const sy = cy + 44 + idx * 30;
      ctx.fillStyle = '#10b981';
      ctx.font = 'bold 12px Consolas, monospace';
      ctx.fillText('[GO   ]', pad + 16, sy + 12);
      ctx.fillStyle = th.text;
      ctx.font = 'bold 13px Consolas, monospace';
      ctx.fillText(k, pad + 88, sy + 12);
      ctx.fillStyle = accent;
      ctx.textAlign = 'right';
      ctx.fillText(v, pad + innerW - 16, sy + 12);
      ctx.textAlign = 'left';
    });

    // 2. Real-time Signal Waveform
    cy += cardH + gap;
    drawCardFrame(ctx, pad, cy, innerW, cardH, accent, th.cardBg, th.border);
    ctx.fillStyle = accent;
    ctx.font = `bold ${Math.round(14 * sc)}px Segoe UI, sans-serif`;
    ctx.fillText(tr('BIỂU ĐỒ SÓNG TÍN HIỆU DEEP SPACE NETWORK', 'DEEP SPACE NETWORK SIGNAL WAVEFORM'), pad + 14, cy + 24);

    const waveX = pad + 16;
    const waveW = innerW - 32;
    const waveY = cy + cardH * 0.56;
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.25)';
    ctx.beginPath();
    ctx.moveTo(waveX, waveY);
    ctx.lineTo(waveX + waveW, waveY);
    ctx.stroke();

    ctx.strokeStyle = alertMode ? '#f43f5e' : '#22d3ee';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let x = 0; x <= waveW; x += 6) {
      const u = x / waveW;
      const amp = Math.sin(u * 18 + t * 5.2) * 28 + Math.cos(u * 7 - t * 3.1) * 14;
      const px = waveX + x;
      const py = waveY + amp;
      if (x === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // 3. DSN Antenna Dishes & Deep Space Relay
    cy += cardH + gap;
    drawCardFrame(ctx, pad, cy, innerW, cardH, accent, th.cardBg, th.border);
    ctx.fillStyle = accent;
    ctx.font = `bold ${Math.round(14 * sc)}px Segoe UI, sans-serif`;
    ctx.fillText(tr('TRẠM ANTEN MẠNG KHÔNG GIAN SÂU (DSN)', 'DEEP SPACE NETWORK (DSN) STATIONS'), pad + 14, cy + 24);

    const dsnCards = [
      ['HÀ NỘI DSN', 'SNR 42.8 dB', '#10b981'],
      ['GOLDSTONE', '70M DISH OK', accent],
      ['MADRID', 'STANDBY', '#34d399'],
    ];
    const dW = (innerW - 28 - 16) / 3;
    dsnCards.forEach(([lbl, val, col], idx) => {
      const mx = pad + 14 + idx * (dW + 8);
      const my = cy + 44;
      ctx.fillStyle = th.subCardBg;
      ctx.fillRect(mx, my, dW, 78);
      ctx.strokeStyle = th.border;
      ctx.strokeRect(mx, my, dW, 78);
      ctx.fillStyle = th.textMuted;
      ctx.font = 'bold 11.5px Consolas, monospace';
      ctx.fillText(lbl, mx + 10, my + 26);
      ctx.fillStyle = col;
      ctx.font = 'bold 15px Consolas, monospace';
      ctx.fillText(val, mx + 10, my + 54);
    });
    return;
  }

  // 1. Release & Distribution Packages (bright card)
  let cy = pad;
  ctx.fillStyle = th.brightCardBg;
  ctx.fillRect(pad, cy, innerW, cardH);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  ctx.strokeRect(pad, cy, innerW, cardH);
  ctx.fillStyle = th.id === 'white-red' ? accent : '#0f172a';
  ctx.fillRect(pad, cy, innerW, 30);
  ctx.fillStyle = '#f8fafc';
  ctx.font = `bold ${Math.round(14 * sc)}px Segoe UI, sans-serif`;
  ctx.fillText(tr('SẢN PHẨM ĐẦU RA & GÓI PHÂN PHỐI', 'RELEASE ARTIFACTS & PACKAGES'), pad + 14, cy + 20);

  const artifacts = (simState?.artifacts || []).slice(0, 5);
  artifacts.forEach((art, idx) => {
    const ay = cy + 44 + idx * 30;
    ctx.fillStyle = art.ready ? '#059669' : '#64748b';
    ctx.font = 'bold 12px Consolas, monospace';
    ctx.fillText(art.ready ? '[READY]' : '[WAIT ]', pad + 16, ay + 12);
    ctx.fillStyle = th.brightText;
    ctx.font = '13px Consolas, monospace';
    ctx.fillText(art.name, pad + 86, ay + 12);
    ctx.fillStyle = accent;
    ctx.fillText(art.platform, pad + innerW - 92, ay + 12);
  });

  // 2. 6-Stage Kanban Flow
  cy += cardH + gap;
  drawCardFrame(ctx, pad, cy, innerW, cardH, accent, th.cardBg, th.border);
  ctx.fillStyle = accent;
  ctx.font = `bold ${Math.round(14 * sc)}px Segoe UI, sans-serif`;
  ctx.fillText(tr('BẢNG KANBAN VẬN HÀNH CÔNG TY PHẦN MỀM', 'COMPANY KANBAN OPERATIONS'), pad + 14, cy + 24);

  const colW = (innerW - 28 - 5 * 6) / 6;
  DEPARTMENTS.forEach((dept, idx) => {
    const kx = pad + 14 + idx * (colW + 6);
    const ky = cy + 40;
    const st = simState ? simState.stageStatus[idx] : 'pending';
    ctx.fillStyle = th.subCardBg;
    ctx.fillRect(kx, ky, colW, cardH - 54);
    ctx.strokeStyle = st === 'active' ? accent : th.border;
    ctx.strokeRect(kx, ky, colW, cardH - 54);

    ctx.fillStyle = th.text;
    ctx.font = 'bold 10.5px Consolas, monospace';
    ctx.fillText(dept.shortName.slice(0, 10), kx + 6, ky + 18);

    const cardCol = st === 'done' ? '#059669' : st === 'active' ? accent : '#475569';
    for (let r = 0; r < 3; r++) {
      ctx.fillStyle = cardCol;
      ctx.fillRect(kx + 6, ky + 28 + r * 28, colW - 12, 20);
    }
  });

  // 3. Warranty SLA & Customer Support Desk
  cy += cardH + gap;
  drawCardFrame(ctx, pad, cy, innerW, cardH, accent, th.cardBg, th.border);
  ctx.fillStyle = accent;
  ctx.font = `bold ${Math.round(14 * sc)}px Segoe UI, sans-serif`;
  ctx.fillText(tr('TRUNG TÂM BẢO HÀNH & CHĂM SÓC KHÁCH HÀNG', '24/7 WARRANTY SLA & HOTFIX DESK'), pad + 14, cy + 24);

  const tickets = simState?.warrantyTickets || [];
  const metrics = [
    [tr('THỜI HẠN BẢO HÀNH', 'WARRANTY SLA'), `${simState?.project?.warrantyMonths || 24} ${tr('THÁNG', 'MONTHS')}`, '#10b981'],
    [tr('PHIÊN BẢN PATCH', 'PATCH VERSION'), simState?.version || 'v1.0.0', accent],
    [tr('TICKET ĐÃ XỬ LÝ', 'HOTFIXES SHIPPED'), `${tickets.length} HOTFIX`, tickets.length > 0 ? '#f59e0b' : '#10b981'],
  ];
  const mW = (innerW - 28 - 16) / 3;
  metrics.forEach(([lbl, val, col], idx) => {
    const mx = pad + 14 + idx * (mW + 8);
    const my = cy + 42;
    ctx.fillStyle = th.subCardBg;
    ctx.fillRect(mx, my, mW, 74);
    ctx.strokeStyle = th.border;
    ctx.strokeRect(mx, my, mW, 74);
    ctx.fillStyle = th.textMuted;
    ctx.font = '11px Consolas, monospace';
    ctx.fillText(lbl, mx + 10, my + 24);
    ctx.fillStyle = col;
    ctx.font = 'bold 16px Consolas, monospace';
    ctx.fillText(val, mx + 10, my + 52);
  });

  const latestTk = tickets[0];
  ctx.fillStyle = latestTk ? '#d97706' : th.textMuted;
  ctx.font = '12px Consolas, monospace';
  ctx.fillText(
    latestTk
      ? `${tr('Mới nhất:', 'Latest:')} [${latestTk.id}] ${latestTk.title.slice(0, 52)}`
      : tr(
          'SLA 99.98% • Sẵn sàng tiếp nhận yêu cầu bảo hành & vá lỗi nóng 24/7',
          'SLA 99.98% • Ready for 24/7 customer warranty & hotfix dispatch'
        ),
    pad + 14,
    cy + cardH - 18
  );
}

export function createLedWall(materials) {
  const group = new THREE.Group();
  const interactables = [];
  const wallZ = -6.82;
  const centerY = 2.8;
  const panelH = 2.85;

  const panelConfigs = [
    {
      id: 'led-left',
      get title() {
        return tr('Màn hình LED Trái — Quy trình 6 Giai đoạn', 'Left LED Wall — 6-Stage SDLC Pipeline');
      },
      role: 'SDLC Pipeline & Live Execution Console',
      x: -5.65,
      w: 2.15,
      cw: 512,
      ch: 680,
      render: renderLeftPanel,
      focusPos: new THREE.Vector3(-5.65, 2.78, -3.55),
      focusTarget: new THREE.Vector3(-5.65, 2.8, wallZ),
      get desc() {
        return tr(
          'Theo dõi tên phần mềm, nền tảng mục tiêu (Android/Windows/Web/iOS), tiến độ 6 bước từ Yêu cầu đến Bảo hành và log thực thi trực tiếp.',
          'Live tracking of project name, target platforms (Android/Windows/Web/iOS), 6-stage SDLC timeline, and execution logs.'
        );
      },
      getMetrics: (alertMode, simState) => [
        { label: tr('Dự án', 'Project'), value: simState?.project?.name?.slice(0, 20) || 'SmartPOS', tone: 'good' },
        { label: tr('Bước hiện tại', 'Active Stage'), value: simState?.currentDept?.shortName || tr('1. Yêu cầu', '1. Intake'), tone: 'warn' },
        { label: tr('Nền tảng', 'Platforms'), value: simState?.project?.platformLabels?.join(', ') || 'Android, Win', tone: 'good' },
        { label: tr('Trạng thái', 'Health'), value: alertMode ? tr('Cảnh báo P1', 'P1 Alert') : tr('Ổn định', 'Healthy'), tone: alertMode ? 'crit' : 'good' },
      ],
    },
    {
      id: 'led-center',
      get title() {
        return tr('Màn hình LED Trung Tâm — Software Factory Core', 'Center LED Wall — Software Factory Core');
      },
      get role() {
        return tr('Điều phối 6 bộ phận & Sản lượng phát triển', '6-Dept Radar & Engineering Telemetry');
      },
      x: -0.38,
      w: 8.1,
      cw: 1920,
      ch: 675,
      render: renderCenterPanel,
      focusPos: new THREE.Vector3(-0.38, 2.78, -1.85),
      focusTarget: new THREE.Vector3(-0.38, 2.8, wallZ),
      get desc() {
        return tr(
          'Radar điều phối 6 bộ phận (18 nhân sự), danh sách đầu ra của giai đoạn hiện tại, tiến độ tổng thể và mục tiêu build Android/Windows/Web.',
          'Hexagonal 6-department coordination radar, stage deliverables, live agent comms stream, overall completion gauge, and target build outputs.'
        );
      },
      getMetrics: (alertMode, simState) => [
        { label: tr('Tiến độ tổng', 'Overall'), value: `${Math.round((simState?.overallProgress || 0) * 100)}%`, tone: 'good' },
        { label: tr('Phiên bản', 'Version'), value: simState?.version || 'v1.0.0', tone: 'good' },
        { label: tr('Bộ phận xử lý', 'Department'), value: simState?.currentDept?.name || tr('1. Yêu cầu & BA', '1. Intake & BA'), tone: 'warn' },
        { label: tr('Bảo hành SLA', 'SLA'), value: `${simState?.project?.warrantyMonths || 24} ${tr('tháng', 'months')}`, tone: 'good' },
      ],
    },
    {
      id: 'led-right',
      get title() {
        return tr('Màn hình LED Phải — Đóng gói, Kanban & Bảo hành', 'Right LED Wall — Packaging, Kanban & Warranty');
      },
      role: 'Release Artifacts & Customer Warranty Desk',
      x: 5.3,
      w: 2.95,
      cw: 700,
      ch: 680,
      render: renderRightPanel,
      focusPos: new THREE.Vector3(5.3, 2.78, -3.35),
      focusTarget: new THREE.Vector3(5.3, 2.8, wallZ),
      get desc() {
        return tr(
          'Danh sách các gói sản phẩm được tạo ra (.AAB, .MSIX, .EXE, SRS, QA Report), bảng Kanban 6 bước và trung tâm bảo hành 24/7.',
          'Generated installers & artifacts (.AAB, .MSIX, .EXE, SRS, QA Report), live 6-column Kanban flow, and 24/7 Warranty SLA desk.'
        );
      },
      getMetrics: (alertMode, simState) => [
        { label: tr('Gói sẵn sàng', 'Artifacts'), value: `${(simState?.artifacts || []).filter((a) => a.ready).length}/${(simState?.artifacts || []).length}`, tone: 'good' },
        { label: tr('Ticket bảo hành', 'Hotfixes'), value: `${(simState?.warrantyTickets || []).length} ${tr('đã vá', 'shipped')}`, tone: 'good' },
        { label: 'Hotfix version', value: simState?.version || 'v1.0.0', tone: 'good' },
        { label: 'SLA Uptime', value: alertMode ? '97.20%' : '99.98%', tone: alertMode ? 'crit' : 'good' },
      ],
    },
  ];

  const panels = [];

  // Glowing 3D LED Sign (customizable brand name, accent & style) mounted above the giant LED video wall
  let currentBrandName = 'MRT SOFT HUB';
  let currentBrandColor = '#38bdf8';
  let currentBrandStyle = 'neon';

  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x11151d,
    roughness: 0.45,
    metalness: 0.32,
  });

  const signGroup = new THREE.Group();
  group.add(signGroup);

  const signCanvas = document.createElement('canvas');
  signCanvas.width = 1400;
  signCanvas.height = 160;
  const sCtx = signCanvas.getContext('2d');
  const signTex = new THREE.CanvasTexture(signCanvas);
  signTex.colorSpace = THREE.SRGBColorSpace;
  signTex.anisotropy = 8;

  const signW = 6.2;
  const signH = 0.62;
  const signY = 4.66;
  const signX = -0.38;

  const signHousing = new THREE.Mesh(
    new THREE.BoxGeometry(signW + 0.14, signH + 0.1, 0.1),
    frameMat
  );
  signHousing.position.set(signX, signY, wallZ - 0.04);
  signHousing.castShadow = true;
  signGroup.add(signHousing);

  const trimMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const topTrim = new THREE.Mesh(new THREE.BoxGeometry(signW + 0.14, 0.018, 0.11), trimMat);
  topTrim.position.set(signX, signY + signH / 2 + 0.048, wallZ - 0.036);
  const botTrim = new THREE.Mesh(new THREE.BoxGeometry(signW + 0.14, 0.018, 0.11), trimMat);
  botTrim.position.set(signX, signY - signH / 2 - 0.048, wallZ - 0.036);
  signGroup.add(topTrim, botTrim);

  const signMat = new THREE.MeshStandardMaterial({
    map: signTex,
    emissiveMap: signTex,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 1.38,
    roughness: 0.2,
    metalness: 0.1,
  });
  const signFace = new THREE.Mesh(new THREE.PlaneGeometry(signW, signH), signMat);
  signFace.position.set(signX, signY, wallZ + 0.014);
  signGroup.add(signFace);

  const signLight = new THREE.PointLight(0x38bdf8, 0.35, 6, 1.5);
  signLight.position.set(signX, signY, wallZ + 0.65);
  signGroup.add(signLight);

  function renderBrandSign(text, accentColor, brandStyle = currentBrandStyle) {
    currentBrandName = (text || 'MRT SOFT HUB').toUpperCase().slice(0, 22);
    currentBrandColor = accentColor || '#38bdf8';
    currentBrandStyle = brandStyle || 'neon';

    if (currentBrandStyle === 'white-red') {
      sCtx.fillStyle = '#ffffff';
      sCtx.fillRect(0, 0, 1400, 160);
      drawCornerBrackets(sCtx, 14, 12, 1372, 136, '#dc2626', 28, 5);
      sCtx.save();
      sCtx.textAlign = 'center';
      sCtx.textBaseline = 'middle';
      const fontSize = currentBrandName.length > 14 ? 66 : 84;
      sCtx.font = `900 ${fontSize}px Segoe UI, system-ui, sans-serif`;
      sCtx.fillStyle = '#dc2626';
      sCtx.fillText(currentBrandName, 700, 82);
      sCtx.restore();
      trimMat.color.set('#dc2626');
      signLight.color.set('#dc2626');
    } else if (currentBrandStyle === 'gold') {
      sCtx.fillStyle = '#120d08';
      sCtx.fillRect(0, 0, 1400, 160);
      drawCornerBrackets(sCtx, 18, 14, 1364, 132, '#f59e0b', 28, 4.5);
      sCtx.save();
      sCtx.textAlign = 'center';
      sCtx.textBaseline = 'middle';
      const fontSize = currentBrandName.length > 14 ? 66 : 84;
      sCtx.font = `900 ${fontSize}px Segoe UI, system-ui, sans-serif`;
      sCtx.shadowColor = '#f59e0b';
      sCtx.shadowBlur = 24;
      sCtx.fillStyle = '#fde68a';
      sCtx.fillText(currentBrandName, 700, 82);
      sCtx.restore();
      trimMat.color.set('#f59e0b');
      signLight.color.set('#f59e0b');
    } else {
      sCtx.fillStyle = '#060c18';
      sCtx.fillRect(0, 0, 1400, 160);

      sCtx.fillStyle = 'rgba(56, 189, 248, 0.08)';
      for (let gx = 16; gx < 1400; gx += 16) {
        for (let gy = 12; gy < 160; gy += 16) {
          sCtx.fillRect(gx, gy, 3, 3);
        }
      }

      drawCornerBrackets(sCtx, 18, 14, 1364, 132, currentBrandColor, 28, 4);

      sCtx.save();
      sCtx.textAlign = 'center';
      sCtx.textBaseline = 'middle';
      const fontSize = currentBrandName.length > 14 ? 66 : 84;
      sCtx.font = `900 ${fontSize}px Segoe UI, system-ui, sans-serif`;
      sCtx.shadowColor = currentBrandColor;
      sCtx.shadowBlur = 26;
      sCtx.fillStyle = currentBrandColor;
      sCtx.fillText(currentBrandName, 700, 82);
      sCtx.shadowBlur = 10;
      sCtx.fillStyle = '#f8fafc';
      sCtx.fillText(currentBrandName, 700, 82);
      sCtx.restore();

      trimMat.color.set(currentBrandColor);
      signLight.color.set(currentBrandColor);
    }

    signTex.needsUpdate = true;
  }
  renderBrandSign(currentBrandName, currentBrandColor, currentBrandStyle);

  let opsBoardCfg = { ...DEFAULT_OPS_BOARD_CONFIG };
  let lastElapsed = 0;
  let lastAlertMode = false;
  let lastSimState = null;
  let lastAgentState = null;
  let lastSupremeOrder = null;
  let currentNightFactor = 0;
  let lastImageDataUrl = '';
  let loadedCustomImg = null;

  for (const cfg of panelConfigs) {
    const canvas = document.createElement('canvas');
    canvas.width = cfg.cw;
    canvas.height = cfg.ch;
    const ctx = canvas.getContext('2d');
    cfg.render(ctx, cfg.cw, cfg.ch, 0, false, null, null, null, opsBoardCfg, null);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;

    const panelGroup = new THREE.Group();
    panelGroup.position.set(cfg.x, centerY, wallZ);
    group.add(panelGroup);

    const frameDepth = 0.14;
    const frameW = cfg.w + 0.1;
    const frameH = panelH + 0.1;
    const housing = new THREE.Mesh(new THREE.BoxGeometry(frameW, frameH, frameDepth), frameMat);
    housing.position.set(0, 0, -frameDepth / 2);
    housing.castShadow = true;
    panelGroup.add(housing);

    const screenMat = new THREE.MeshStandardMaterial({
      map: texture,
      emissiveMap: texture,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 1.12,
      roughness: 0.25,
      metalness: 0.05,
    });
    const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(cfg.w, panelH), screenMat);
    screenMesh.position.set(0, 0, 0.006);
    screenMesh.userData = {
      interactable: true,
      kind: 'LED VIDEO WALL',
      id: cfg.id,
      title: cfg.title,
      role: cfg.role,
      desc: cfg.desc,
      canvas,
      focusPos: cfg.focusPos,
      focusTarget: cfg.focusTarget,
      getMetrics: cfg.getMetrics,
    };
    panelGroup.add(screenMesh);
    interactables.push(screenMesh);

    panels.push({ cfg, ctx, texture, screenMat, housing, screenMesh, panelGroup });
  }

  function redrawPanels() {
    for (const p of panels) {
      p.cfg.render(
        p.ctx,
        p.cfg.cw,
        p.cfg.ch,
        lastElapsed,
        lastAlertMode,
        lastSimState,
        lastAgentState,
        lastSupremeOrder,
        opsBoardCfg,
        loadedCustomImg
      );
      p.texture.needsUpdate = true;
    }
  }

  function applyPhysicalLayout() {
    frameMat.color.set(opsBoardCfg.opsFrameColor || '#11151d');
    signGroup.visible = opsBoardCfg.opsShowBrandSign !== false;

    const s = THREE.MathUtils.clamp(Number(opsBoardCfg.opsWallScale) || 1, 0.8, 1.18);
    const style = opsBoardCfg.opsScreenStyle || 'flat';

    const leftPanel = panels.find((p) => p.cfg.id === 'led-left');
    const centerPanel = panels.find((p) => p.cfg.id === 'led-center');
    const rightPanel = panels.find((p) => p.cfg.id === 'led-right');

    if (style === 'cinema') {
      if (leftPanel) leftPanel.panelGroup.visible = false;
      if (rightPanel) rightPanel.panelGroup.visible = false;
      if (centerPanel) {
        centerPanel.panelGroup.visible = true;
        centerPanel.panelGroup.position.set(0, centerY, wallZ + 0.08);
        centerPanel.panelGroup.rotation.y = 0;
        centerPanel.panelGroup.scale.set(1.36 * s, 1.12 * s, 1);
      }
      signGroup.position.set(0, style === 'cinema' ? 0.16 : 0, 0);
      return;
    }

    signGroup.position.set(0, 0, 0);
    if (leftPanel) leftPanel.panelGroup.visible = opsBoardCfg.opsShowLeft !== false;
    if (rightPanel) rightPanel.panelGroup.visible = opsBoardCfg.opsShowRight !== false;

    if (style === 'curved') {
      if (centerPanel) {
        centerPanel.panelGroup.visible = true;
        centerPanel.panelGroup.position.set(-0.38, centerY, wallZ);
        centerPanel.panelGroup.rotation.y = 0;
        centerPanel.panelGroup.scale.set(s, s, 1);
      }
      if (leftPanel) {
        leftPanel.panelGroup.position.set(-5.48, centerY, wallZ + 0.34);
        leftPanel.panelGroup.rotation.y = THREE.MathUtils.degToRad(16);
        leftPanel.panelGroup.scale.set(s, s, 1);
      }
      if (rightPanel) {
        rightPanel.panelGroup.position.set(5.15, centerY, wallZ + 0.44);
        rightPanel.panelGroup.rotation.y = -THREE.MathUtils.degToRad(16);
        rightPanel.panelGroup.scale.set(s, s, 1);
      }
    } else {
      for (const p of panels) {
        p.panelGroup.position.set(p.cfg.x, centerY, wallZ);
        p.panelGroup.rotation.y = 0;
        p.panelGroup.scale.set(s, s, 1);
      }
    }
  }

  function applyEmissiveBrightness() {
    const brightMult = THREE.MathUtils.clamp((Number(opsBoardCfg.opsBrightness) || 100) / 100, 0.5, 1.65);
    const th = resolveTheme(opsBoardCfg);
    const lightDamp = th.isLight ? 0.78 : 1.0;
    const intensity = THREE.MathUtils.lerp(1.06, 1.42, currentNightFactor) * brightMult * lightDamp;
    for (const p of panels) {
      p.screenMat.emissiveIntensity = intensity;
    }
    signMat.emissiveIntensity =
      (currentBrandStyle === 'white-red' ? 0.75 : THREE.MathUtils.lerp(1.38, 2.2, currentNightFactor));
    signLight.intensity = THREE.MathUtils.lerp(0.35, 1.4, currentNightFactor);
  }

  let accum = 0;
  function update(elapsed, delta, alertMode, simState, agentState, supremeOrder = null) {
    lastElapsed = elapsed;
    lastAlertMode = alertMode;
    lastSimState = simState;
    lastAgentState = agentState;
    lastSupremeOrder = supremeOrder;

    accum += delta;
    if (accum < 1 / 15) return;
    accum = 0;

    redrawPanels();
  }

  function setLightingMode(nightFactor) {
    currentNightFactor = nightFactor;
    applyEmissiveBrightness();
  }

  function setBrandSign(text, accentColor, brandStyle) {
    renderBrandSign(text, accentColor, brandStyle);
  }

  function setOpsBoardConfig(cfg = {}) {
    opsBoardCfg = {
      ...DEFAULT_OPS_BOARD_CONFIG,
      ...opsBoardCfg,
      ...cfg,
    };

    const nextImgUrl = opsBoardCfg.opsImageDataUrl || '';
    if (nextImgUrl !== lastImageDataUrl) {
      lastImageDataUrl = nextImgUrl;
      if (nextImgUrl) {
        const img = new Image();
        img.onload = () => {
          loadedCustomImg = img;
          redrawPanels();
        };
        img.src = nextImgUrl;
      } else {
        loadedCustomImg = null;
      }
    }

    if (cfg.opsBrandStyle && cfg.opsBrandStyle !== currentBrandStyle) {
      renderBrandSign(currentBrandName, currentBrandColor, cfg.opsBrandStyle);
    }

    applyPhysicalLayout();
    applyEmissiveBrightness();
    redrawPanels();
  }

  return { group, interactables, update, setLightingMode, setBrandSign, setOpsBoardConfig };
}
