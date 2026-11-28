import * as THREE from 'three';
import { DEPARTMENTS } from '../sim/softwareCompany.js';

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

function drawCardFrame(ctx, x, y, w, h, accent = '#38bdf8', bg = 'rgba(8, 17, 31, 0.92)') {
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x, y, w, h);
  drawCornerBrackets(ctx, x, y, w, h, accent, 12, 2);
}

/**
 * Left LED Panel (512 x 680): Active Project, 6-Stage SDLC Tracker & Live Console Logs
 */
function renderLeftPanel(ctx, w, h, t, alertMode, simState, agentState) {
  const accent = alertMode ? '#fb7185' : simState?.currentDept?.color || '#38bdf8';
  const proj = simState?.project;
  const projName = proj?.name || 'SmartPOS Bán Hàng';
  const platforms = proj?.platforms || ['android', 'windows'];

  ctx.fillStyle = '#040914';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(10, 10, w - 20, h - 20);
  drawCornerBrackets(ctx, 10, 10, w - 20, h - 20, accent, 26, 3.5);

  const pad = 22;
  const innerW = w - pad * 2;

  // 1. Project Header & Platform Chips
  drawCardFrame(ctx, pad, pad, innerW, 118, accent);
  ctx.fillStyle = '#7dd3fc';
  ctx.font = 'bold 12px Consolas, monospace';
  ctx.fillText('ACTIVE SOFTWARE PROJECT', pad + 14, pad + 24);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 19px Segoe UI, sans-serif';
  ctx.fillText(projName.slice(0, 32), pad + 14, pad + 54);

  let bx = pad + 14;
  platforms.forEach((p) => {
    const label = p.toUpperCase();
    const bw = label.length * 10 + 18;
    ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
    ctx.fillRect(bx, pad + 72, bw, 28);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(bx, pad + 72, bw, 28);
    ctx.fillStyle = '#e0f2fe';
    ctx.font = 'bold 12px Consolas, monospace';
    ctx.fillText(label, bx + 9, pad + 90);
    bx += bw + 8;
  });

  // 2. 6-Stage Vertical SDLC Pipeline Tracker
  const pipeY = pad + 132;
  const pipeH = 310;
  drawCardFrame(ctx, pad, pipeY, innerW, pipeH, accent);
  ctx.fillStyle = '#7dd3fc';
  ctx.font = 'bold 13px Segoe UI, sans-serif';
  ctx.fillText('QUY TRÌNH 6 GIAI ĐOẠN (SDLC PIPELINE)', pad + 14, pipeY + 24);

  DEPARTMENTS.forEach((dept, idx) => {
    const ry = pipeY + 42 + idx * 43;
    const st = simState ? simState.stageStatus[idx] : idx === 0 ? 'active' : 'pending';
    const pct = st === 'done' ? 1 : st === 'active' ? simState?.stageProgress || 0.3 : 0;
    const rowCol = st === 'done' ? '#10b981' : st === 'active' ? dept.color : '#475569';

    ctx.fillStyle = st === 'active' ? 'rgba(56, 189, 248, 0.12)' : 'rgba(15, 23, 42, 0.7)';
    ctx.fillRect(pad + 14, ry, innerW - 28, 36);
    ctx.strokeStyle = rowCol;
    ctx.lineWidth = st === 'active' ? 2 : 1;
    ctx.strokeRect(pad + 14, ry, innerW - 28, 36);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 13px Segoe UI, sans-serif';
    ctx.fillText(dept.name, pad + 24, ry + 18);

    ctx.fillStyle = rowCol;
    ctx.font = 'bold 11px Consolas, monospace';
    const badge = st === 'done' ? 'DONE 100%' : st === 'active' ? `${Math.round(pct * 100)}%` : 'WAIT';
    ctx.fillText(badge, pad + innerW - 94, ry + 18);

    // Progress bar inside row
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(pad + 24, ry + 25, innerW - 48, 5);
    ctx.fillStyle = rowCol;
    ctx.fillRect(pad + 24, ry + 25, (innerW - 48) * pct, 5);
  });

  // 3. Live Pipeline Log Stream
  const logY = pipeY + pipeH + 14;
  const logH = h - logY - pad;
  drawCardFrame(ctx, pad, logY, innerW, logH, accent);
  ctx.fillStyle = '#7dd3fc';
  ctx.font = 'bold 13px Segoe UI, sans-serif';
  ctx.fillText('LIVE EXECUTION CONSOLE', pad + 14, logY + 24);

  const logs = (simState?.activeLogs || []).slice(-5);
  logs.forEach((line, idx) => {
    const isErr = line.includes('TICKET') || alertMode;
    ctx.fillStyle = isErr ? '#fbbf24' : '#cbd5e1';
    ctx.font = '11.5px Consolas, monospace';
    ctx.fillText(line.slice(0, 56), pad + 14, logY + 46 + idx * 22);
  });

  const latestMsg = agentState?.latestMessage;
  if (latestMsg) {
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 11.5px Segoe UI, sans-serif';
    ctx.fillText(
      `[AI ${latestMsg.fromName} -> ${latestMsg.toName}]: ${latestMsg.text.slice(0, 42)}`,
      pad + 14,
      logY + logH - 14
    );
  }
}

/**
 * Center Hero Panel (1920 x 675): Software Factory Core, 6-Department Radar, Deliverables & Platform Targets
 */
function renderCenterPanel(ctx, w, h, t, alertMode, simState, agentState, supremeOrder) {
  const deptColor = simState?.currentDept?.color || '#38bdf8';
  const primary = alertMode ? '#fb7185' : deptColor;
  const proj = simState?.project;
  const projName = proj?.name || 'SmartPOS Bán Hàng';
  const activeIdx = simState?.stageIndex ?? 0;
  const overallPct = Math.round((simState?.overallProgress ?? 0.1) * 100);

  ctx.fillStyle = '#030812';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.32)';
  ctx.lineWidth = 3;
  ctx.strokeRect(14, 14, w - 28, h - 28);
  drawCornerBrackets(ctx, 14, 14, w - 28, h - 28, primary, 38, 5);

  // Top Bar
  ctx.fillStyle = 'rgba(8, 19, 36, 0.92)';
  ctx.fillRect(28, 26, w - 56, 52);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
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

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 20px Segoe UI, sans-serif';
  ctx.fillText(`MRT SOFT HUB // ${projName.toUpperCase().slice(0, 32)}`, 98, 60);

  const pillX = 820;
  ctx.fillStyle = alertMode ? 'rgba(244, 63, 94, 0.28)' : 'rgba(6, 182, 212, 0.22)';
  ctx.fillRect(pillX, 34, 340, 36);
  ctx.strokeStyle = primary;
  ctx.strokeRect(pillX, 34, 340, 36);
  ctx.fillStyle = alertMode ? '#fecdd3' : '#e0f2fe';
  ctx.font = 'bold 16px Consolas, monospace';
  ctx.fillText(
    alertMode ? '● ALERT P1 DETECTED' : `● BƯỚC ${activeIdx + 1}/6: ${(simState?.currentDept?.shortName || '').toUpperCase()}`,
    pillX + 18,
    58
  );

  ctx.fillStyle = '#94a3b8';
  ctx.font = '15px Consolas, monospace';
  if (supremeOrder?.prompt) {
    ctx.fillStyle = 'rgba(245, 158, 11, 0.2)';
    ctx.fillRect(1180, 34, 700, 36);
    ctx.strokeStyle = '#f59e0b';
    ctx.strokeRect(1180, 34, 700, 36);
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 15px Segoe UI, sans-serif';
    ctx.fillText(`★ LỆNH TỐI CAO: ${supremeOrder.prompt.slice(0, 56)}`, 1196, 58);
  } else {
    ctx.fillText(
      `18 NHÂN SỰ  |  PHIÊN BẢN: ${simState?.version || 'v1.0.0'}  |  BẢO HÀNH: ${proj?.warrantyMonths || 24} THÁNG`,
      1185,
      58
    );
  }

  // --- LEFT-CENTER: 6-DEPARTMENT SDLC RADAR & FLOW TOPOLOGY ---
  const mapX = 30;
  const mapY = 92;
  const mapW = 790;
  const mapH = 400;
  drawCardFrame(ctx, mapX, mapY, mapW, mapH, primary, '#040c1a');

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.09)';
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
    ctx.strokeStyle = `rgba(56, 189, 248, ${0.38 - r * 0.0016})`;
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
  grad.addColorStop(0, alertMode ? 'rgba(244,63,94,0.42)' : 'rgba(34,211,238,0.38)');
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
    ctx.strokeStyle = i < activeIdx ? 'rgba(16, 185, 129, 0.55)' : 'rgba(56, 189, 248, 0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cur.x, cur.y);
    ctx.lineTo(nxt.x, nxt.y);
    ctx.stroke();

    ctx.strokeStyle = i === activeIdx ? cur.dept.color : 'rgba(56, 189, 248, 0.18)';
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
  ctx.fillStyle = '#ffffff';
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
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 12px Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.fillText('SDLC HUB', radX, radY + 32);

  // Draw the 6 department nodes
  deptCoords.forEach((node, idx) => {
    const st = simState ? simState.stageStatus[idx] : 'pending';
    const col = st === 'done' ? '#10b981' : st === 'active' ? node.dept.color : '#475569';
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(node.x, node.y, st === 'active' ? 12 : 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = st === 'active' ? '#ffffff' : '#cbd5e1';
    ctx.font = 'bold 13px Segoe UI, sans-serif';
    ctx.fillText(node.dept.shortName.toUpperCase(), node.x, node.y - 16);
  });
  ctx.textAlign = 'left';

  // --- CENTER BRIGHT CARD: ACTIVE STAGE DELIVERABLES ---
  const insetX = 836;
  const insetY = 92;
  const insetW = 340;
  const insetH = 265;
  ctx.fillStyle = '#e8eef5';
  ctx.fillRect(insetX, insetY, insetW, insetH);
  ctx.strokeStyle = primary;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(insetX, insetY, insetW, insetH);

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(insetX, insetY, insetW, 32);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 13px Segoe UI, sans-serif';
  ctx.fillText(`GIAI ĐOẠN ${activeIdx + 1}: ${(simState?.currentDept?.name || '').toUpperCase()}`, insetX + 12, insetY + 21);

  const curDetail = simState?.currentStageDetail;
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 14px Segoe UI, sans-serif';
  ctx.fillText((curDetail?.title || '').slice(0, 34), insetX + 14, insetY + 60);

  const deliverables = curDetail?.deliverables || [];
  deliverables.slice(0, 5).forEach((d, idx) => {
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(insetX + 14, insetY + 82 + idx * 34, 8, 8);
    ctx.fillStyle = '#1e293b';
    ctx.font = '12.5px Segoe UI, sans-serif';
    ctx.fillText(d.slice(0, 42), insetX + 30, insetY + 90 + idx * 34);
  });

  // --- RIGHT 6-TILE DEPARTMENT LIVE MONITOR GRID (bright contrast cards) ---
  const gridX = 1192;
  const gridY = 92;
  const gridW = 696;
  const gridH = 335;
  const tGap = 10;
  const tileW = (gridW - tGap) / 2;
  const tileH = (gridH - tGap * 2) / 3;

  DEPARTMENTS.forEach((dept, idx) => {
    const c = idx % 2;
    const r = Math.floor(idx / 2);
    const tx = gridX + c * (tileW + tGap);
    const ty = gridY + r * (tileH + tGap);

    const st = simState ? simState.stageStatus[idx] : 'pending';
    const pct = st === 'done' ? 100 : st === 'active' ? Math.round((simState?.stageProgress || 0.2) * 100) : 0;
    const isAct = st === 'active';

    ctx.fillStyle = isAct ? '#f0f9ff' : '#dce7f2';
    ctx.fillRect(tx, ty, tileW, tileH);
    ctx.strokeStyle = isAct ? dept.color : st === 'done' ? '#10b981' : '#64748b';
    ctx.lineWidth = isAct ? 3.5 : 1.8;
    ctx.strokeRect(tx, ty, tileW, tileH);

    ctx.fillStyle = isAct ? '#0f172a' : '#1e293b';
    ctx.fillRect(tx, ty, tileW, 25);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 11.5px Consolas, monospace';
    ctx.fillText(dept.badgeLabel, tx + 8, ty + 17);
    ctx.fillStyle = isAct ? dept.color : st === 'done' ? '#34d399' : '#94a3b8';
    ctx.fillText(`${pct}%`, tx + tileW - 44, ty + 17);

    // Sparkline
    ctx.strokeStyle = st === 'done' ? '#10b981' : dept.color;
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

    ctx.fillStyle = '#334155';
    ctx.font = '11px Segoe UI, sans-serif';
    ctx.fillText('3 nhân sự đang phụ trách', tx + 12, ty + tileH - 10);
  });

  // --- BOTTOM-LEFT WAVEFORM & BUILD VERSION ---
  const waveY = 506;
  const waveH = 142;
  drawCardFrame(ctx, 30, waveY, 540, waveH, primary);
  ctx.fillStyle = '#7dd3fc';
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

  drawCardFrame(ctx, 586, waveY, 234, waveH, primary);
  ctx.fillStyle = '#7dd3fc';
  ctx.font = 'bold 13px Segoe UI, sans-serif';
  ctx.fillText('RELEASE VERSION', 600, waveY + 24);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 34px Consolas, monospace';
  ctx.fillText(simState?.version || 'v1.0.0', 600, waveY + 76);
  ctx.fillStyle = '#34d399';
  ctx.font = '13px Consolas, monospace';
  ctx.fillText(`Speed: ${simState?.speed || 1}x ${simState?.paused ? '(PAUSED)' : '(LIVE)'}`, 600, waveY + 114);

  // Middle live Vietnamese AI Agent Exchange Feed
  drawCardFrame(ctx, 836, 371, 340, 277, primary);
  ctx.fillStyle = '#7dd3fc';
  ctx.font = 'bold 13px Segoe UI, sans-serif';
  ctx.fillText('TRAO ĐỔI GIỮA CÁC AI AGENT (VI)', 852, 396);
  const agentMsgs = (agentState?.messages || []).slice(-4);
  if (agentMsgs.length > 0) {
    agentMsgs.forEach((m, i) => {
      const my = 420 + i * 56;
      ctx.fillStyle = m.fromColor || '#38bdf8';
      ctx.font = 'bold 11.5px Segoe UI, sans-serif';
      ctx.fillText(`${m.fromName} → ${m.toName}`, 852, my);
      ctx.fillStyle = '#e2e8f0';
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
      ctx.fillStyle = line.includes('TICKET') ? '#fbbf24' : '#cbd5e1';
      ctx.font = '11.5px Consolas, monospace';
      ctx.fillText(line.slice(0, 40), 852, 424 + i * 28);
    });
  }

  // --- BOTTOM-RIGHT OVERALL PROGRESS GAUGE + PLATFORM TARGETS ---
  const gaugeBoxX = 1192;
  const gaugeBoxY = 440;
  const gaugeBoxW = 285;
  const gaugeBoxH = 208;
  drawCardFrame(ctx, gaugeBoxX, gaugeBoxY, gaugeBoxW, gaugeBoxH, primary);
  const gx = gaugeBoxX + 142;
  const gy = gaugeBoxY + 108;

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(gx, gy, 66, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = overallPct >= 99 ? '#10b981' : primary;
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.arc(gx, gy, 66, -Math.PI / 2, -Math.PI / 2 + (overallPct / 100) * Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 24px Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`${overallPct}%`, gx, gy + 6);
  ctx.font = '11px Segoe UI, sans-serif';
  ctx.fillStyle = '#94a3b8';
  ctx.fillText('TIẾN ĐỘ TỔNG', gx, gy + 26);
  ctx.textAlign = 'left';

  // Bright Platform Build Targets Card
  const latX = 1492;
  const latY = 440;
  const latW = 396;
  const latH = 208;
  ctx.fillStyle = '#e8f0f7';
  ctx.fillRect(latX, latY, latW, latH);
  ctx.strokeStyle = primary;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(latX, latY, latW, latH);

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(latX, latY, latW, 28);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 12px Segoe UI, sans-serif';
  ctx.fillText('ĐẦU RA NỀN TẢNG MỤC TIÊU', latX + 12, latY + 19);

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
    ctx.strokeStyle = activeIdx >= 4 ? '#10b981' : '#94a3b8';
    ctx.strokeRect(latX + 14, py, latW - 28, 30);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 12px Consolas, monospace';
    ctx.fillText(tag, latX + 24, py + 19);
    ctx.fillStyle = '#334155';
    ctx.font = '12px Segoe UI, sans-serif';
    ctx.fillText(detail, latX + 122, py + 19);
  });
}

/**
 * Right LED Panel (700 x 680): Distribution Packages, 6-Column Kanban, Warranty SLA Desk
 */
function renderRightPanel(ctx, w, h, t, alertMode, simState) {
  const accent = alertMode ? '#fb7185' : simState?.currentDept?.color || '#38bdf8';
  ctx.fillStyle = '#040914';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(10, 10, w - 20, h - 20);
  drawCornerBrackets(ctx, 10, 10, w - 20, h - 20, accent, 26, 3.5);

  const pad = 22;
  const innerW = w - pad * 2;
  const gap = 14;
  const cardH = (h - pad * 2 - gap * 2) / 3;

  // 1. Release & Distribution Packages (bright card)
  let cy = pad;
  ctx.fillStyle = '#e5eef6';
  ctx.fillRect(pad, cy, innerW, cardH);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  ctx.strokeRect(pad, cy, innerW, cardH);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(pad, cy, innerW, 30);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 14px Segoe UI, sans-serif';
  ctx.fillText('SẢN PHẨM ĐẦU RA & GÓI PHÂN PHỐI', pad + 14, cy + 20);

  const artifacts = (simState?.artifacts || []).slice(0, 5);
  artifacts.forEach((art, idx) => {
    const ay = cy + 44 + idx * 30;
    ctx.fillStyle = art.ready ? '#059669' : '#64748b';
    ctx.font = 'bold 12px Consolas, monospace';
    ctx.fillText(art.ready ? '[READY]' : '[WAIT ]', pad + 16, ay + 12);
    ctx.fillStyle = '#0f172a';
    ctx.font = '13px Consolas, monospace';
    ctx.fillText(art.name, pad + 86, ay + 12);
    ctx.fillStyle = '#0284c7';
    ctx.fillText(art.platform, pad + innerW - 92, ay + 12);
  });

  // 2. 6-Stage Kanban Flow
  cy += cardH + gap;
  drawCardFrame(ctx, pad, cy, innerW, cardH, accent);
  ctx.fillStyle = '#7dd3fc';
  ctx.font = 'bold 14px Segoe UI, sans-serif';
  ctx.fillText('BẢNG KANBAN VẬN HÀNH CÔNG TY PHẦN MỀM', pad + 14, cy + 24);

  const colW = (innerW - 28 - 5 * 6) / 6;
  DEPARTMENTS.forEach((dept, idx) => {
    const kx = pad + 14 + idx * (colW + 6);
    const ky = cy + 40;
    const st = simState ? simState.stageStatus[idx] : 'pending';
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(kx, ky, colW, cardH - 54);
    ctx.strokeStyle = st === 'active' ? dept.color : 'rgba(56, 189, 248, 0.2)';
    ctx.strokeRect(kx, ky, colW, cardH - 54);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 10.5px Consolas, monospace';
    ctx.fillText(dept.shortName.slice(0, 10), kx + 6, ky + 18);

    const cardCol = st === 'done' ? '#065f46' : st === 'active' ? '#0369a1' : '#1e293b';
    for (let r = 0; r < 3; r++) {
      ctx.fillStyle = cardCol;
      ctx.fillRect(kx + 6, ky + 28 + r * 28, colW - 12, 20);
    }
  });

  // 3. Warranty SLA & Customer Support Desk
  cy += cardH + gap;
  drawCardFrame(ctx, pad, cy, innerW, cardH, accent);
  ctx.fillStyle = '#7dd3fc';
  ctx.font = 'bold 14px Segoe UI, sans-serif';
  ctx.fillText('TRUNG TÂM BẢO HÀNH & CHĂM SÓC KHÁCH HÀNG', pad + 14, cy + 24);

  const tickets = simState?.warrantyTickets || [];
  const metrics = [
    ['THỜI HẠN BẢO HÀNH', `${simState?.project?.warrantyMonths || 24} THÁNG`, '#34d399'],
    ['PHIÊN BẢN PATCH', simState?.version || 'v1.0.0', '#38bdf8'],
    ['TICKET ĐÃ XỬ LÝ', `${tickets.length} HOTFIX`, tickets.length > 0 ? '#fbbf24' : '#34d399'],
  ];
  const mW = (innerW - 28 - 16) / 3;
  metrics.forEach(([lbl, val, col], idx) => {
    const mx = pad + 14 + idx * (mW + 8);
    const my = cy + 42;
    ctx.fillStyle = '#0b1526';
    ctx.fillRect(mx, my, mW, 74);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
    ctx.strokeRect(mx, my, mW, 74);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px Consolas, monospace';
    ctx.fillText(lbl, mx + 10, my + 24);
    ctx.fillStyle = col;
    ctx.font = 'bold 16px Consolas, monospace';
    ctx.fillText(val, mx + 10, my + 52);
  });

  const latestTk = tickets[0];
  ctx.fillStyle = latestTk ? '#fde68a' : '#94a3b8';
  ctx.font = '12px Consolas, monospace';
  ctx.fillText(
    latestTk
      ? `Mới nhất: [${latestTk.id}] ${latestTk.title.slice(0, 52)}`
      : 'SLA 99.98% • Sẵn sàng tiếp nhận yêu cầu bảo hành & vá lỗi nóng 24/7',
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
      title: 'Màn hình LED Trái — Quy trình 6 Giai đoạn',
      role: 'SDLC Pipeline & Live Execution Console',
      x: -5.65,
      w: 2.15,
      cw: 512,
      ch: 680,
      render: renderLeftPanel,
      focusPos: new THREE.Vector3(-5.65, 2.75, -2.5),
      focusTarget: new THREE.Vector3(-5.65, 2.8, wallZ),
      desc: 'Theo dõi tên phần mềm, nền tảng mục tiêu (Android/Windows/Web/iOS), tiến độ 6 bước từ Yêu cầu đến Bảo hành và log thực thi trực tiếp.',
      getMetrics: (alertMode, simState) => [
        { label: 'Dự án', value: simState?.project?.name?.slice(0, 20) || 'SmartPOS', tone: 'good' },
        { label: 'Bước hiện tại', value: simState?.currentDept?.shortName || '1. Yêu cầu', tone: 'warn' },
        { label: 'Nền tảng', value: simState?.project?.platformLabels?.join(', ') || 'Android, Win', tone: 'good' },
        { label: 'Trạng thái', value: alertMode ? 'Cảnh báo P1' : 'Ổn định', tone: alertMode ? 'crit' : 'good' },
      ],
    },
    {
      id: 'led-center',
      title: 'Màn hình LED Trung Tâm — Software Factory Core',
      role: 'Điều phối 6 bộ phận & Sản lượng phát triển',
      x: -0.38,
      w: 8.1,
      cw: 1920,
      ch: 675,
      render: renderCenterPanel,
      focusPos: new THREE.Vector3(-0.38, 2.78, -0.5),
      focusTarget: new THREE.Vector3(-0.38, 2.8, wallZ),
      desc: 'Radar điều phối 6 bộ phận (18 nhân sự), danh sách đầu ra của giai đoạn hiện tại, tiến độ tổng thể và mục tiêu build Android/Windows/Web.',
      getMetrics: (alertMode, simState) => [
        { label: 'Tiến độ tổng', value: `${Math.round((simState?.overallProgress || 0) * 100)}%`, tone: 'good' },
        { label: 'Phiên bản', value: simState?.version || 'v1.0.0', tone: 'good' },
        { label: 'Bộ phận xử lý', value: simState?.currentDept?.name || '1. Yêu cầu & BA', tone: 'warn' },
        { label: 'Bảo hành SLA', value: `${simState?.project?.warrantyMonths || 24} tháng`, tone: 'good' },
      ],
    },
    {
      id: 'led-right',
      title: 'Màn hình LED Phải — Đóng gói, Kanban & Bảo hành',
      role: 'Release Artifacts & Customer Warranty Desk',
      x: 5.3,
      w: 2.95,
      cw: 700,
      ch: 680,
      render: renderRightPanel,
      focusPos: new THREE.Vector3(5.3, 2.75, -2.1),
      focusTarget: new THREE.Vector3(5.3, 2.8, wallZ),
      desc: 'Danh sách các gói sản phẩm được tạo ra (.AAB, .MSIX, .EXE, SRS, QA Report), bảng Kanban 6 bước và trung tâm bảo hành 24/7.',
      getMetrics: (alertMode, simState) => [
        { label: 'Gói sẵn sàng', value: `${(simState?.artifacts || []).filter((a) => a.ready).length}/${(simState?.artifacts || []).length}`, tone: 'good' },
        { label: 'Ticket bảo hành', value: `${(simState?.warrantyTickets || []).length} đã vá`, tone: 'good' },
        { label: 'Hotfix version', value: simState?.version || 'v1.0.0', tone: 'good' },
        { label: 'SLA Uptime', value: alertMode ? '97.20%' : '99.98%', tone: alertMode ? 'crit' : 'good' },
      ],
    },
  ];

  const panels = [];

  // Glowing 3D LED Sign (customizable brand name & accent) mounted above the giant LED video wall
  let currentBrandName = 'MRT SOFT HUB';
  let currentBrandColor = '#38bdf8';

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
    materials.matteBlack
  );
  signHousing.position.set(signX, signY, wallZ - 0.04);
  signHousing.castShadow = true;
  group.add(signHousing);

  const trimMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const topTrim = new THREE.Mesh(new THREE.BoxGeometry(signW + 0.14, 0.018, 0.11), trimMat);
  topTrim.position.set(signX, signY + signH / 2 + 0.048, wallZ - 0.036);
  const botTrim = new THREE.Mesh(new THREE.BoxGeometry(signW + 0.14, 0.018, 0.11), trimMat);
  botTrim.position.set(signX, signY - signH / 2 - 0.048, wallZ - 0.036);
  group.add(topTrim, botTrim);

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
  group.add(signFace);

  const signLight = new THREE.PointLight(0x38bdf8, 0.35, 6, 1.5);
  signLight.position.set(signX, signY, wallZ + 0.65);
  group.add(signLight);

  function renderBrandSign(text, accentColor) {
    currentBrandName = (text || 'MRT SOFT HUB').toUpperCase().slice(0, 22);
    currentBrandColor = accentColor || '#38bdf8';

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

    signTex.needsUpdate = true;
    trimMat.color.set(currentBrandColor);
    signLight.color.set(currentBrandColor);
  }
  renderBrandSign(currentBrandName, currentBrandColor);

  for (const cfg of panelConfigs) {
    const canvas = document.createElement('canvas');
    canvas.width = cfg.cw;
    canvas.height = cfg.ch;
    const ctx = canvas.getContext('2d');
    cfg.render(ctx, cfg.cw, cfg.ch, 0, false, null);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;

    const frameDepth = 0.14;
    const frameW = cfg.w + 0.1;
    const frameH = panelH + 0.1;
    const housing = new THREE.Mesh(new THREE.BoxGeometry(frameW, frameH, frameDepth), materials.matteBlack);
    housing.position.set(cfg.x, centerY, wallZ - frameDepth / 2);
    housing.castShadow = true;
    group.add(housing);

    const screenMat = new THREE.MeshStandardMaterial({
      map: texture,
      emissiveMap: texture,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 1.12,
      roughness: 0.25,
      metalness: 0.05,
    });
    const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(cfg.w, panelH), screenMat);
    screenMesh.position.set(cfg.x, centerY, wallZ + 0.006);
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
    group.add(screenMesh);
    interactables.push(screenMesh);

    panels.push({ cfg, ctx, texture, screenMat });
  }

  let accum = 0;
  function update(elapsed, delta, alertMode, simState, agentState, supremeOrder = null) {
    accum += delta;
    if (accum < 1 / 15) return;
    accum = 0;

    for (const p of panels) {
      p.cfg.render(p.ctx, p.cfg.cw, p.cfg.ch, elapsed, alertMode, simState, agentState, supremeOrder);
      p.texture.needsUpdate = true;
    }
  }

  function setLightingMode(nightFactor) {
    const intensity = THREE.MathUtils.lerp(1.12, 1.45, nightFactor);
    for (const p of panels) {
      p.screenMat.emissiveIntensity = intensity;
    }
    signMat.emissiveIntensity = THREE.MathUtils.lerp(1.38, 2.2, nightFactor);
    signLight.intensity = THREE.MathUtils.lerp(0.35, 1.4, nightFactor);
  }

  function setBrandSign(text, accentColor) {
    renderBrandSign(text, accentColor);
  }

  return { group, interactables, update, setLightingMode, setBrandSign };
}
