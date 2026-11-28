import * as THREE from 'three';
import { DEPARTMENTS, EMPLOYEES_18 } from '../sim/softwareCompany.js';
import { getAgentAssignment } from '../sim/agentModels.js';
import {
  createStylizedEmployee,
  createEmployeeSystem,
  makeDeptBadgeTexture,
  updateDeptBadgeCanvas,
} from './employees.js';

const DEPT_BY_ID = Object.fromEntries(DEPARTMENTS.map((d) => [d.id, d]));

function drawWorkstationScreen(ctx, w, h, emp, dept, simState, agentStatus, t, alertMode) {
  const proj = simState?.project;
  const projName = proj ? proj.name : 'SmartPOS Bán Hàng';
  const platforms = proj ? proj.platformLabels.join(' + ') : 'Android + Windows';
  const status = simState ? simState.stageStatus[dept.index] : 'active';
  const pct =
    status === 'done'
      ? 100
      : status === 'active'
        ? Math.round((simState?.stageProgress || 0.2) * 100)
        : 0;
  const stageDetail = proj?.stageDetails?.[dept.index];
  const aiLine = agentStatus?.currentAction || dept.summary;
  const assign = getAgentAssignment(emp.stationIndex);

  // Light-mode clean engineering / Kanban / Spec UI for Intake & Release/Docs variety
  const useLight = dept.id === 'intake' || (dept.id === 'planning' && emp.stationIndex === 5);

  if (useLight) {
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, 34);
    ctx.fillStyle = dept.color;
    ctx.fillRect(12, 10, 14, 14);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 13px Segoe UI, sans-serif';
    ctx.fillText(`${dept.shortName} • ${emp.name}`, 34, 22);

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(14, 46, w - 28, h - 60);
    ctx.strokeStyle = '#cbd5e1';
    ctx.strokeRect(14, 46, w - 28, h - 60);

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 14px Segoe UI, sans-serif';
    ctx.fillText(projName.slice(0, 34), 26, 72);

    ctx.fillStyle = '#0284c7';
    ctx.font = 'bold 12px Consolas, monospace';
    ctx.fillText(`Nền tảng: ${platforms} | ${pct}%`, 26, 94);

    const lines = stageDetail ? stageDetail.deliverables : [dept.summary];
    lines.slice(0, 3).forEach((ln, idx) => {
      ctx.fillStyle = status === 'done' ? '#059669' : '#334155';
      ctx.font = '12px Segoe UI, sans-serif';
      ctx.fillText(`• ${ln.slice(0, 48)}`, 26, 126 + idx * 32);
    });

    // Live Vietnamese AI Agent footer strip
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(14, h - 38, w - 28, 24);
    ctx.fillStyle = dept.color;
    ctx.font = 'bold 11px Segoe UI, sans-serif';
    ctx.fillText(`${assign.model.name}: ${aiLine.slice(0, 44)}`, 22, h - 22);
    return;
  }

  // Dark IDE / Architecture / QA / Build / Warranty Screen
  ctx.fillStyle = '#0b1120';
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#131c31';
  ctx.fillRect(0, 0, w, 30);
  ctx.fillStyle = dept.color;
  ctx.fillRect(0, 0, 6, 30);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 12px Consolas, monospace';
  ctx.fillText(`${emp.role} (${emp.name})`, 14, 19);

  ctx.fillStyle = status === 'done' ? '#34d399' : status === 'active' ? dept.color : '#64748b';
  ctx.fillText(`${pct}%`, w - 48, 19);

  if (dept.id === 'planning') {
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 12px Segoe UI, sans-serif';
    ctx.fillText(`KIẾN TRÚC: ${projName.slice(0, 32)}`, 16, 52);

    const nodes = [
      [34, 84, 118, 52, 'UI / Client', platforms.split('+')[0].trim()],
      [194, 84, 124, 52, 'Core API', 'Auth & Sync'],
      [358, 84, 120, 52, 'Cloud DB', 'Offline Cache'],
      [194, 178, 124, 52, 'CI / CD', 'Auto Sign'],
    ];
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(152, 110);
    ctx.lineTo(194, 110);
    ctx.moveTo(318, 110);
    ctx.lineTo(358, 110);
    ctx.moveTo(256, 136);
    ctx.lineTo(256, 178);
    ctx.stroke();

    for (const [bx, by, bw, bh, title, sub] of nodes) {
      ctx.fillStyle = '#111c33';
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeStyle = dept.color;
      ctx.strokeRect(bx, by, bw, bh);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 12px Segoe UI, sans-serif';
      ctx.fillText(title, bx + 10, by + 22);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '11px Consolas, monospace';
      ctx.fillText(sub.slice(0, 14), bx + 10, by + 40);
    }
  } else if (dept.id === 'build') {
    // Platform-specific code editor
    const isWin = emp.stationIndex === 10;
    const isAndroid = emp.stationIndex === 9;
    const fileLabel = isAndroid ? 'MainActivity.kt' : isWin ? 'PosShellWindow.cs' : 'SyncService.ts';
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 30, 108, h - 30);
    ctx.fillStyle = '#38bdf8';
    ctx.font = '11px Consolas, monospace';
    ['src/', `  ${fileLabel}`, '  api.ts', '  store.db'].forEach((f, idx) => {
      ctx.fillStyle = idx === 1 ? '#f8fafc' : '#64748b';
      ctx.fillText(f, 8, 54 + idx * 20);
    });

    const codeLines = isAndroid
      ? [
          '@Composable fun PosScreen() {',
          '  val state by vm.uiState.collect()',
          '  Scaffold(topBar = { AppBar() }) {',
          '    QrScannerCard(onPay = vm::pay)',
          '  }',
          '}',
        ]
      : isWin
        ? [
            'public sealed partial class MainWin {',
            '  private readonly PosSync _sync;',
            '  public async Task PrintReceipt() {',
            '    await EscPosPrinter.FlushAsync();',
            '  }',
            '}',
          ]
        : [
            'export async function syncOrder(dto) {',
            '  await db.tx(async (trx) => {',
            '    return trx.upsert(dto);',
            '  });',
            '}',
          ];

    codeLines.forEach((ln, idx) => {
      ctx.fillStyle = idx % 2 === 0 ? '#7dd3fc' : '#a7f3d0';
      ctx.font = '12px Consolas, monospace';
      ctx.fillText(ln, 120, 62 + idx * 26);
    });

    // Build progress bar
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(120, h - 42, w - 140, 14);
    ctx.fillStyle = dept.color;
    ctx.fillRect(120, h - 42, ((w - 140) * pct) / 100, 14);

    if (Math.floor(t * 2) % 2 === 0) {
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(390, 174, 3, 14);
    }
  } else if (dept.id === 'testing') {
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 13px Consolas, monospace';
    ctx.fillText(`QA SUITE // ${projName.slice(0, 28)}`, 16, 54);

    const tests = stageDetail ? stageDetail.deliverables : ['Android E2E', 'Windows Installer QA'];
    tests.slice(0, 4).forEach((tst, idx) => {
      const pass = status === 'done' || (status === 'active' && pct >= (idx + 1) * 22);
      ctx.fillStyle = pass ? '#10b981' : '#f59e0b';
      ctx.font = 'bold 12px Consolas, monospace';
      ctx.fillText(pass ? '[PASS]' : '[RUN ]', 16, 90 + idx * 34);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '12px Segoe UI, sans-serif';
      ctx.fillText(tst.slice(0, 44), 76, 90 + idx * 34);
    });

    ctx.fillStyle = alertMode ? '#fb7185' : '#34d399';
    ctx.font = 'bold 13px Consolas, monospace';
    ctx.fillText(alertMode ? 'BUG ALERT: CHECKING TRACE...' : 'COVERAGE: 94.6% • 0 CRITICAL', 16, h - 24);
  } else if (dept.id === 'release') {
    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 13px Consolas, monospace';
    ctx.fillText(`RELEASE & SIGNING // ${simState?.version || 'v1.0.0'}`, 16, 54);

    const pkgs = (simState?.artifacts || []).filter((a) => a.stage === 4).slice(0, 4);
    pkgs.forEach((pkg, idx) => {
      ctx.fillStyle = '#111c33';
      ctx.fillRect(16, 74 + idx * 42, w - 32, 34);
      ctx.strokeStyle = pkg.ready ? '#10b981' : '#334155';
      ctx.strokeRect(16, 74 + idx * 42, w - 32, 34);
      ctx.fillStyle = '#f8fafc';
      ctx.font = '12px Consolas, monospace';
      ctx.fillText(pkg.name, 26, 95 + idx * 42);
      ctx.fillStyle = pkg.ready ? '#34d399' : '#fbbf24';
      ctx.fillText(pkg.ready ? 'SIGNED' : 'BUILDING', w - 92, 95 + idx * 42);
    });
  } else {
    // Warranty & Operations
    ctx.fillStyle = '#2dd4bf';
    ctx.font = 'bold 13px Consolas, monospace';
    ctx.fillText(`BẢO HÀNH & SLA // ${proj?.warrantyMonths || 24} THÁNG`, 16, 54);

    const tickets = simState?.warrantyTickets || [];
    if (tickets.length > 0) {
      tickets.slice(0, 3).forEach((tk, idx) => {
        ctx.fillStyle = '#11222b';
        ctx.fillRect(16, 76 + idx * 48, w - 32, 40);
        ctx.strokeStyle = '#14b8a6';
        ctx.strokeRect(16, 76 + idx * 48, w - 32, 40);
        ctx.fillStyle = '#5eead4';
        ctx.font = 'bold 11px Consolas, monospace';
        ctx.fillText(`${tk.id} • ${tk.version} • ${tk.status}`, 24, 93 + idx * 48);
        ctx.fillStyle = '#e2e8f0';
        ctx.font = '11px Segoe UI, sans-serif';
        ctx.fillText(tk.title.slice(0, 48), 24, 110 + idx * 48);
      });
    } else {
      ctx.fillStyle = '#34d399';
      ctx.font = 'bold 26px Consolas, monospace';
      ctx.fillText('SLA 99.98% HEALTHY', 16, 120);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '12px Segoe UI, sans-serif';
      ctx.fillText('Đang giám sát Crashlytics, Sentry & Auto-Updater', 16, 155);
      ctx.fillText(`Phiên bản đang chạy: ${simState?.version || 'v1.0.0'}`, 16, 182);
    }

    // Mini pulse wave
    ctx.strokeStyle = alertMode ? '#fb7185' : '#2dd4bf';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 20; i++) {
      const px = 16 + (i / 20) * (w - 32);
      const py = h - 42 + Math.sin(t * 2.5 + i * 0.6) * 8;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  // Bottom Vietnamese AI Agent Status Strip on all dark monitors
  ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
  ctx.fillRect(0, h - 26, w, 26);
  ctx.fillStyle = dept.color;
  ctx.fillRect(0, h - 26, 4, 26);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 11px Segoe UI, sans-serif';
  ctx.fillText(`${assign.model.name}: ${aiLine.slice(0, 45)}`, 12, h - 9);
}

function buildEamesChair(materials) {
  const chair = new THREE.Group();

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.06, 12), materials.chrome);
  hub.position.y = 0.09;
  chair.add(hub);

  const legGeo = new THREE.BoxGeometry(0.024, 0.022, 0.3);
  const casterGeo = new THREE.CylinderGeometry(0.024, 0.024, 0.024, 12);
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2;
    const arm = new THREE.Group();
    arm.rotation.y = angle;

    const leg = new THREE.Mesh(legGeo, materials.chrome);
    leg.position.set(0, 0.065, 0.14);
    leg.rotation.x = 0.14;
    leg.castShadow = true;
    arm.add(leg);

    const caster = new THREE.Mesh(casterGeo, materials.matteBlack);
    caster.rotation.z = Math.PI / 2;
    caster.position.set(0, 0.024, 0.27);
    arm.add(caster);

    chair.add(arm);
  }

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.36, 14), materials.chrome);
  pole.position.y = 0.26;
  pole.castShadow = true;
  chair.add(pole);

  const seatY = 0.46;
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.49, 0.052, 0.46), materials.leather);
  seat.position.set(0, seatY, 0.02);
  seat.rotation.x = -0.04;
  seat.castShadow = true;
  seat.receiveShadow = true;
  chair.add(seat);

  const back = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.56, 0.045), materials.leather);
  back.position.set(0, 0.75, 0.22);
  back.rotation.x = 0.14;
  back.castShadow = true;
  back.receiveShadow = true;
  chair.add(back);

  for (const sx of [-0.255, 0.255]) {
    const spine = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.56, 0.036), materials.chrome);
    spine.position.set(sx, 0.75, 0.22);
    spine.rotation.x = 0.14;
    spine.castShadow = true;
    chair.add(spine);

    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.034, 0.46), materials.chrome);
    rail.position.set(sx, seatY, 0.02);
    rail.rotation.x = -0.04;
    chair.add(rail);

    const armTop = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.022, 0.34), materials.chrome);
    armTop.position.set(sx, 0.65, 0.05);
    armTop.castShadow = true;
    chair.add(armTop);

    const armFront = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.19, 0.022), materials.chrome);
    armFront.position.set(sx, 0.56, -0.11);
    armFront.rotation.x = 0.16;
    chair.add(armFront);
  }

  return chair;
}

function buildGlassPartition(width, height, accentHex, materials) {
  const part = new THREE.Group();
  const paneW = width - 0.06;
  const paneH = height - 0.09;

  // 12mm Low-iron tempered crystal glass slab
  const glassSlab = new THREE.Mesh(
    new THREE.BoxGeometry(paneW, paneH, 0.014),
    materials.luxuryGlass
  );
  glassSlab.position.y = height / 2 + 0.012;
  glassSlab.renderOrder = 2;
  part.add(glassSlab);

  // Subtle architectural crystal sheen + etched privacy pinstripes on both faces
  const sheenGeo = new THREE.PlaneGeometry(paneW - 0.01, paneH - 0.01);
  for (const zOff of [0.008, -0.008]) {
    const sheen = new THREE.Mesh(sheenGeo, materials.luxuryGlassSheen);
    sheen.position.set(0, height / 2 + 0.012, zOff);
    if (zOff < 0) sheen.rotation.y = Math.PI;
    sheen.renderOrder = 3;
    part.add(sheen);
  }

  // Polished beveled crystal inner edge highlights
  const edgeTop = new THREE.Mesh(
    new THREE.BoxGeometry(paneW, 0.012, 0.016),
    materials.luxuryGlassEdge
  );
  edgeTop.position.set(0, height / 2 + 0.012 + paneH / 2 - 0.006, 0);
  edgeTop.renderOrder = 3;
  part.add(edgeTop);

  // Recessed matte-obsidian floor base channel + brushed champagne-gold trim
  const floorRail = new THREE.Mesh(
    new THREE.BoxGeometry(width, 0.05, 0.048),
    materials.matteBlack
  );
  floorRail.position.y = 0.025;
  floorRail.castShadow = true;

  const floorGoldTrim = new THREE.Mesh(
    new THREE.BoxGeometry(width, 0.012, 0.052),
    materials.champagneGold
  );
  floorGoldTrim.position.y = 0.054;

  // Slim brushed champagne-gold top rail & sleek side posts
  const topRail = new THREE.Mesh(
    new THREE.BoxGeometry(width, 0.032, 0.036),
    materials.champagneGold
  );
  topRail.position.y = height - 0.014;
  topRail.castShadow = true;

  const leftPost = new THREE.Mesh(
    new THREE.BoxGeometry(0.028, height, 0.036),
    materials.champagneGold
  );
  leftPost.position.set(-width / 2 + 0.014, height / 2, 0);
  leftPost.castShadow = true;

  const rightPost = new THREE.Mesh(
    new THREE.BoxGeometry(0.028, height, 0.036),
    materials.champagneGold
  );
  rightPost.position.set(width / 2 - 0.014, height / 2, 0);
  rightPost.castShadow = true;

  // 4 Architectural precision spider clamps gripping the tempered glass corners
  const clampGeo = new THREE.CylinderGeometry(0.024, 0.024, 0.034, 16);
  for (const cx of [-width / 2 + 0.055, width / 2 - 0.055]) {
    for (const cy of [0.16, height - 0.16]) {
      const clamp = new THREE.Mesh(clampGeo, materials.champagneGold);
      clamp.rotation.x = Math.PI / 2;
      clamp.position.set(cx, cy, 0);
      part.add(clamp);
    }
  }

  // Hairline glowing department accent line nestled neatly along top rail
  const ledStrip = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.08, 0.008, 0.04),
    new THREE.MeshBasicMaterial({ color: accentHex, transparent: true, opacity: 0.88 })
  );
  ledStrip.position.y = height + 0.005;

  part.add(floorRail, floorGoldTrim, topRail, leftPost, rightPost, ledStrip);
  return part;
}

function buildGlassDeptSignboard(dept, glassHeight, materials) {
  const boardGroup = new THREE.Group();

  // Two brushed champagne-gold rail clamps + cylindrical standoff pins
  for (const cx of [-0.48, 0.48]) {
    const clamp = new THREE.Mesh(
      new THREE.BoxGeometry(0.048, 0.09, 0.052),
      materials.champagneGold
    );
    clamp.position.set(cx, glassHeight + 0.035, 0);
    clamp.castShadow = true;
    boardGroup.add(clamp);

    const pin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.014, 0.062, 12),
      materials.champagneGold
    );
    pin.rotation.x = Math.PI / 2;
    pin.position.set(cx, glassHeight + 0.035, 0);
    boardGroup.add(pin);
  }

  // Champagne-gold outer rim frame around obsidian housing
  const goldBezel = new THREE.Mesh(
    new THREE.BoxGeometry(1.64, 0.4, 0.032),
    materials.champagneGold
  );
  goldBezel.position.set(0, glassHeight + 0.235, 0);
  goldBezel.castShadow = true;
  boardGroup.add(goldBezel);

  // Anodized dark aluminum housing frame
  const housing = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.38, 0.038), materials.matteBlack);
  housing.position.set(0, glassHeight + 0.235, 0);
  housing.castShadow = true;
  boardGroup.add(housing);

  // Glowing red accent bar along the top edge
  const accentMat = new THREE.MeshBasicMaterial({ color: 0xdc2626 });
  const accentBar = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.014, 0.044), accentMat);
  accentBar.position.set(0, glassHeight + 0.436, 0);
  boardGroup.add(accentBar);

  // Live double-sided Vietnamese signboard texture (white background, centered red text)
  const badgeData = makeDeptBadgeTexture(dept, 'pending', 0);
  const faceMat = new THREE.MeshStandardMaterial({
    map: badgeData.tex,
    emissiveMap: badgeData.tex,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.42,
    roughness: 0.32,
    metalness: 0.06,
  });

  const faceGeo = new THREE.PlaneGeometry(1.56, 0.34);
  const frontFace = new THREE.Mesh(faceGeo, faceMat);
  frontFace.position.set(0, glassHeight + 0.235, 0.021);
  boardGroup.add(frontFace);

  const backFace = new THREE.Mesh(faceGeo, faceMat);
  backFace.position.set(0, glassHeight + 0.235, -0.021);
  backFace.rotation.y = Math.PI;
  boardGroup.add(backFace);

  return {
    group: boardGroup,
    badgeData,
    faceMat,
    accentMat,
    dept,
    lastKey: '',
  };
}

export function createWorkstations(materials, leaderWorldPos = null) {
  const group = new THREE.Group();
  const interactables = [];
  const animatedMonitors = [];
  const employeeRigs = [];
  const stationWorldPositions = new Array(19);
  if (leaderWorldPos) {
    stationWorldPositions[18] = leaderWorldPos.clone();
  }

  const rows = [
    {
      name: 'Dãy Sau',
      zCenter: -1.15,
      segW: 1.48,
      wingAngle: THREE.MathUtils.degToRad(14.5),
    },
    {
      name: 'Dãy Trước',
      zCenter: 2.35,
      segW: 1.62,
      wingAngle: THREE.MathUtils.degToRad(15.0),
    },
  ];

  const deskY = 0.74;
  const deskThick = 0.036;
  const deskDepth = 0.82;

  let stationCounter = 0;

  for (const row of rows) {
    const rowGroup = new THREE.Group();

    const bridge = new THREE.Mesh(
      new THREE.BoxGeometry(row.segW * 0.42, deskThick, deskDepth * 0.98),
      materials.deskTop
    );
    bridge.position.set(0, deskY - deskThick / 2 - 0.001, row.zCenter);
    bridge.receiveShadow = true;
    rowGroup.add(bridge);

    for (let i = -4; i <= 4; i++) {
      const idx = stationCounter++;
      const emp = EMPLOYEES_18[idx];
      const dept = DEPT_BY_ID[emp.deptId];

      const absI = Math.abs(i);
      const sign = i === 0 ? 0 : Math.sign(i);
      const dist = absI * row.segW;
      const x = sign * dist * Math.cos(row.wingAngle);
      const z = row.zCenter - dist * Math.sin(row.wingAngle);
      const rotY = i === 0 ? 0 : sign * row.wingAngle;

      const station = new THREE.Group();
      station.position.set(x, 0, z);
      station.rotation.y = rotY;
      stationWorldPositions[idx] = new THREE.Vector3(x, 0, z);

      // 1. Pearl-White Tabletop + Natural Oak Edge Trim
      const topW = row.segW + (i === 0 ? 0.04 : 0.08);
      const topMesh = new THREE.Mesh(
        new THREE.BoxGeometry(topW, deskThick, deskDepth),
        materials.deskTop
      );
      topMesh.position.y = deskY - deskThick / 2;
      topMesh.castShadow = true;
      topMesh.receiveShadow = true;
      station.add(topMesh);

      const oakTrim = new THREE.Mesh(
        new THREE.BoxGeometry(topW, deskThick * 0.88, 0.022),
        materials.oakWood
      );
      oakTrim.position.set(0, deskY - deskThick / 2, deskDepth / 2 + 0.008);
      station.add(oakTrim);

      const beam = new THREE.Mesh(
        new THREE.BoxGeometry(topW * 0.92, 0.045, 0.06),
        materials.darkMetal
      );
      beam.position.set(0, deskY - 0.06, 0.06);
      station.add(beam);

      const legPositions = i === -4 ? [-topW * 0.42, topW * 0.42] : [topW * 0.42];
      for (const lx of legPositions) {
        const legPost = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, deskY - 0.06, 10), materials.chrome);
        legPost.position.set(lx, (deskY - 0.06) / 2 + 0.02, 0.06);
        legPost.castShadow = true;
        station.add(legPost);

        const foot = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.026, 0.64), materials.chrome);
        foot.position.set(lx, 0.013, 0.04);
        foot.castShadow = true;
        station.add(foot);
      }

      // 2. 27" Monitor
      const monGroup = new THREE.Group();
      monGroup.position.set(0, deskY, -0.2);

      const standBase = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.012, 0.16), materials.darkMetal);
      standBase.position.set(0, 0.006, 0);
      const standNeck = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.16, 0.03), materials.darkMetal);
      standNeck.position.set(0, 0.08, -0.04);
      monGroup.add(standBase, standNeck);

      const monW = 0.64;
      const monH = 0.37;
      const bezel = new THREE.Mesh(new THREE.BoxGeometry(monW + 0.022, monH + 0.022, 0.026), materials.matteBlack);
      bezel.position.set(0, 0.28, 0);
      bezel.castShadow = true;
      monGroup.add(bezel);

      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 296;
      const ctx = canvas.getContext('2d');
      drawWorkstationScreen(ctx, 512, 296, emp, dept, null, null, idx * 0.7, false);

      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;

      const screenMat = new THREE.MeshStandardMaterial({
        map: tex,
        emissiveMap: tex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.92,
        roughness: 0.22,
        metalness: 0.05,
      });

      const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(monW, monH), screenMat);
      screenMesh.position.set(0, 0.28, 0.015);
      monGroup.add(screenMesh);
      station.add(monGroup);

      // 3. Keyboard, Mouse & Props
      const pad = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.004, 0.28), materials.matteBlack);
      pad.position.set(0.02, deskY + 0.002, 0.14);
      const kbd = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.01, 0.12), materials.darkMetal);
      kbd.position.set(-0.03, deskY + 0.009, 0.14);
      const mouse = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.016, 0.09), materials.darkMetal);
      mouse.position.set(0.22, deskY + 0.01, 0.15);
      station.add(pad, kbd, mouse);

      if (idx === 9) {
        const blueBox = new THREE.Mesh(
          new THREE.BoxGeometry(0.22, 0.28, 0.24),
          new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.45 })
        );
        blueBox.position.set(0.46, deskY + 0.14, -0.05);
        blueBox.castShadow = true;
        station.add(blueBox);
      } else if (idx % 3 === 0) {
        const mug = new THREE.Mesh(
          new THREE.CylinderGeometry(0.036, 0.032, 0.095, 14),
          new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.35 })
        );
        mug.position.set(-0.36, deskY + 0.048, 0.08);
        mug.castShadow = true;
        station.add(mug);
      }

      // 6 Minimalist Desktop Succulent Pots (1 per department)
      if ([0, 4, 8, 10, 13, 16].includes(idx)) {
        const miniPot = new THREE.Group();
        miniPot.position.set(0.42, deskY, -0.18);

        const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.036, 0.075, 12), materials.ceramicWhite);
        cup.position.y = 0.0375;
        cup.castShadow = true;
        miniPot.add(cup);

        const plantCrown = new THREE.Mesh(new THREE.IcosahedronGeometry(0.056, 1), materials.leafMid);
        plantCrown.position.y = 0.095;
        plantCrown.scale.set(1.1, 0.9, 1.1);
        miniPot.add(plantCrown);

        station.add(miniPot);
      }

      // 4. Eames-style Chair & Seated Stylized Employee
      const chair = buildEamesChair(materials);
      chair.position.set(0, 0, 0.66);
      station.add(chair);

      const empRig = createStylizedEmployee(emp, dept.colorHex);
      station.add(empRig.group);
      employeeRigs.push(empRig);

      // Compute world-space camera focus coordinates
      station.updateMatrixWorld(true);
      const worldScreenPos = new THREE.Vector3();
      screenMesh.getWorldPosition(worldScreenPos);
      const localNormal = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
      const focusPos = worldScreenPos
        .clone()
        .addScaledVector(localNormal, 1.35)
        .add(new THREE.Vector3(0.32, 0.38, 0));

      const sharedMeta = {
        interactable: true,
        isAgent: true,
        stationIndex: idx,
        kind: `AI AGENT • ${dept.shortName.toUpperCase()}`,
        id: `dev-${idx + 1}`,
        title: `${emp.name} — ${emp.role}`,
        role: `Bộ phận: ${dept.name} • Bàn #${String(idx + 1).padStart(2, '0')} (${row.name})`,
        desc: dept.summary,
        canvas,
        deptIndex: dept.index,
        focusPos,
        focusTarget: worldScreenPos.clone(),
        getMetrics: (alertMode, simState, agentNetwork) => {
          const ag = agentNetwork?.getAgentStatus(idx, simState);
          if (ag) {
            return [
              { label: 'Model AI', value: ag.modelName, tone: 'good' },
              { label: 'Giọng CIT', value: `${ag.voiceId} (${ag.genderLabel})`, tone: 'good' },
              { label: 'Trạng thái', value: ag.stateLabel, tone: ag.deptStatus === 'done' ? 'good' : ag.deptStatus === 'active' ? 'warn' : '' },
              { label: 'Nhiệm vụ', value: ag.role, tone: alertMode ? 'crit' : 'good' },
            ];
          }
          const st = simState ? simState.stageStatus[dept.index] : 'active';
          const pct =
            st === 'done'
              ? '100%'
              : st === 'active'
                ? `${Math.round((simState?.stageProgress || 0.2) * 100)}%`
                : 'Đang chờ';
          return [
            { label: 'Dự án đang chạy', value: simState?.project?.name?.slice(0, 20) || 'SmartPOS', tone: 'good' },
            { label: 'Tiến độ giai đoạn', value: pct, tone: st === 'done' ? 'good' : st === 'active' ? 'warn' : '' },
            { label: 'Nền tảng', value: simState?.project?.platformLabels?.join(', ') || 'Android, Win', tone: 'good' },
            { label: 'Vai trò', value: emp.role, tone: alertMode ? 'crit' : 'good' },
          ];
        },
      };

      screenMesh.userData = { ...sharedMeta };
      empRig.hitMesh.userData = { ...sharedMeta };
      interactables.push(screenMesh, empRig.hitMesh);
      animatedMonitors.push({ idx, ctx, tex, emp, dept, screenMat, offset: idx * 0.9 });

      rowGroup.add(station);
    }

    group.add(rowGroup);
  }

  // Build department anchors & camera presets for each of the 6 SDLC stages
  const deptAnchors = DEPARTMENTS.map((dept) => {
    const positions = dept.stations.map((sIdx) => stationWorldPositions[sIdx].clone());
    const center = new THREE.Vector3();
    positions.forEach((p) => center.add(p));
    center.divideScalar(positions.length);

    const camOffset = center.z < 0 ? new THREE.Vector3(0, 2.35, 3.65) : new THREE.Vector3(0, 2.25, 3.45);
    const focusPos = center.clone().add(camOffset);
    focusPos.x = THREE.MathUtils.clamp(focusPos.x, -7.2, 7.2);
    focusPos.z = THREE.MathUtils.clamp(focusPos.z, -5.0, 7.2);

    return {
      dept,
      positions,
      center,
      focusPos,
      focusTarget: center.clone().add(new THREE.Vector3(0, 0.95, -0.35)),
    };
  });

  const employeeSystem = createEmployeeSystem(deptAnchors, employeeRigs, stationWorldPositions);
  group.add(employeeSystem.group);

  // 5. Transparent Glass Partitions Separating All 6 Departments
  const glassPartitions = new THREE.Group();

  // 4 Intra-Row Glass Dividers perpendicular to each V-wing (between desks 2<->3, 5<->6, 11<->12, 14<->15)
  const intraSplits = [
    { zCenter: -1.15, segW: 1.48, wingAngle: THREE.MathUtils.degToRad(14.5), iMid: -1.5, color: 0x38bdf8 },
    { zCenter: -1.15, segW: 1.48, wingAngle: THREE.MathUtils.degToRad(14.5), iMid: 1.5, color: 0x10b981 },
    { zCenter: 2.35, segW: 1.62, wingAngle: THREE.MathUtils.degToRad(15.0), iMid: -1.5, color: 0x3b82f6 },
    { zCenter: 2.35, segW: 1.62, wingAngle: THREE.MathUtils.degToRad(15.0), iMid: 1.5, color: 0x14b8a6 },
  ];

  for (const sp of intraSplits) {
    const sign = Math.sign(sp.iMid);
    const dist = Math.abs(sp.iMid) * sp.segW;
    const x = sign * dist * Math.cos(sp.wingAngle);
    const z = sp.zCenter - dist * Math.sin(sp.wingAngle);
    const rotY = sign * sp.wingAngle;

    const holder = new THREE.Group();
    holder.position.set(x, 0, z);
    holder.rotation.y = rotY;

    const div = buildGlassPartition(1.66, 1.72, sp.color, materials);
    div.rotation.y = Math.PI / 2;
    div.position.set(0, 0, 0.16);
    holder.add(div);
    glassPartitions.add(holder);
  }

  // 6 Glass Partitions with 3D Department Signboards mounted onto their top rails
  const deptGlassPanels = [
    { deptIndex: 0, x: -4.45, z: -0.32, width: 3.05, rotY: -THREE.MathUtils.degToRad(14.8) },
    { deptIndex: 1, x: 0, z: 0.85, width: 3.15, rotY: 0 },
    { deptIndex: 4, x: 4.45, z: -0.32, width: 3.05, rotY: THREE.MathUtils.degToRad(14.8) },
    { deptIndex: 2, x: -4.82, z: 2.35, width: 3.1, rotY: -THREE.MathUtils.degToRad(15.0) },
    { deptIndex: 3, x: 0, z: 3.45, width: 3.2, rotY: 0 },
    { deptIndex: 5, x: 4.82, z: 2.35, width: 3.1, rotY: THREE.MathUtils.degToRad(15.0) },
  ];

  const deptGlassSigns = [];
  for (const cfg of deptGlassPanels) {
    const dept = DEPARTMENTS[cfg.deptIndex];
    const panel = buildGlassPartition(cfg.width, 1.46, dept.colorHex, materials);
    const sign = buildGlassDeptSignboard(dept, 1.46, materials);
    panel.add(sign.group);
    panel.position.set(cfg.x, 0, cfg.z);
    panel.rotation.y = cfg.rotY;
    glassPartitions.add(panel);
    deptGlassSigns.push(sign);
  }

  group.add(glassPartitions);

  let monitorAccum = 0;
  let currentNightFactor = 0;
  function update(elapsed, delta, alertMode, simState, agentState, agentNetwork) {
    // Animate 18 AI Agents, speech bubbles & communication beams at 60 FPS
    employeeSystem.update(elapsed, simState, agentState);

    // Update glass-mounted department signboard glow & live progress text
    const baseSignEmissive = THREE.MathUtils.lerp(0.42, 0.78, currentNightFactor);
    for (const sign of deptGlassSigns) {
      const idx = sign.dept.index;
      const status = simState.stageStatus[idx];
      const pct = status === 'done' ? 100 : status === 'active' ? Math.round(simState.stageProgress * 100) : 0;
      const key = `${status}:${pct}`;
      if (sign.lastKey !== key) {
        sign.lastKey = key;
        updateDeptBadgeCanvas(sign.badgeData, sign.dept, status, simState.stageProgress);
      }
      sign.accentMat.color.setHex(0xdc2626);
      if (status === 'active') {
        sign.faceMat.emissiveIntensity = baseSignEmissive + Math.sin(elapsed * 3.6) * 0.08;
      } else if (status === 'done') {
        sign.faceMat.emissiveIntensity = baseSignEmissive * 0.94;
      } else {
        sign.faceMat.emissiveIntensity = baseSignEmissive * 0.85;
      }
    }

    // Refresh workstation monitor canvas textures at ~3 FPS
    monitorAccum += delta;
    if (monitorAccum < 0.35) return;
    monitorAccum = 0;

    for (const m of animatedMonitors) {
      const ag = agentNetwork ? agentNetwork.getAgentStatus(m.idx, simState) : null;
      drawWorkstationScreen(m.ctx, 512, 296, m.emp, m.dept, simState, ag, elapsed + m.offset, alertMode);
      m.tex.needsUpdate = true;
    }
  }

  function setLightingMode(nightFactor) {
    currentNightFactor = nightFactor;
    for (const m of animatedMonitors) {
      m.screenMat.emissiveIntensity = THREE.MathUtils.lerp(0.88, 1.25, nightFactor);
    }
    const signBase = THREE.MathUtils.lerp(0.42, 0.78, nightFactor);
    for (const sign of deptGlassSigns) {
      sign.faceMat.emissiveIntensity = signBase;
    }
  }

  function setGlassVisible(visible) {
    glassPartitions.visible = Boolean(visible);
  }

  function setBubblesVisible(visible) {
    employeeSystem.setBubblesVisible(visible);
  }

  return {
    group,
    interactables,
    deptAnchors,
    update,
    setLightingMode,
    setGlassVisible,
    setBubblesVisible,
  };
}
