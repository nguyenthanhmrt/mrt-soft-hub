import * as THREE from 'three';
import { tr } from '../ui/i18n.js';

export const OUTFIT_PRESETS = {
  classic: {
    id: 'classic',
    label: 'Công sở tối',
    pants: 0x1e242c,
  },
  light: {
    id: 'light',
    label: 'Trang phục màu sáng',
    pants: 0xcbd5e1,
    shirts: [
      0xf8fafc, 0xe0f2fe, 0xf1f5f9,
      0xe0e7ff, 0xf8fafc, 0xfce7f3,
      0xd1fae5, 0xf1f5f9, 0xecfeff,
      0xdbeafe, 0xf8fafc, 0xe0f2fe,
      0xfef3c7, 0xfdf2f8, 0xfef9c3,
      0xccfbf1, 0xf8fafc, 0xe0f2fe,
    ],
  },
  'white-uniform': {
    id: 'white-uniform',
    label: 'Đồng phục trắng',
    shirt: 0xf8fafc,
    pants: 0x94a3b8,
  },
  'pastel-dept': {
    id: 'pastel-dept',
    label: 'Pastel theo phòng',
    pants: 0xe7e5e4,
    deptShirts: {
      intake: 0x7dd3fc,
      planning: 0xc4b5fd,
      build: 0x93c5fd,
      testing: 0xfde68a,
      release: 0x6ee7b7,
      warranty: 0x99f6e4,
    },
  },
};

export function makeDeptBadgeTexture(dept, status, progress) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 120;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const badge = { canvas, ctx, tex };
  updateDeptBadgeCanvas(badge, dept, status, progress);
  return badge;
}

export function updateDeptBadgeCanvas(badge, dept, status, progress) {
  const { ctx, canvas, tex } = badge;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(6, 6, 500, 108, 16);
  ctx.fill();

  const isActive = status === 'active';
  const isDone = status === 'done';
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = isActive ? 5 : 3;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = '#dc2626';
  ctx.font = 'bold 27px Segoe UI, sans-serif';
  ctx.fillText(dept.badgeLabel, 256, 46);

  const pct = isDone ? 100 : isActive ? Math.round(progress * 100) : 0;
  const statusTxt = isDone
    ? tr('HOÀN TẤT 100%', 'COMPLETED 100%')
    : isActive
      ? tr(`ĐANG XỬ LÝ • ${pct}%`, `IN PROGRESS • ${pct}%`)
      : tr('CHỜ BÀN GIAO', 'QUEUED');
  ctx.fillStyle = '#b91c1c';
  ctx.font = 'bold 19px Consolas, monospace';
  ctx.fillText(statusTxt, 256, 86);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  tex.needsUpdate = true;
}

function wrapTextLines(ctx, text, maxWidth, maxLines = 2) {
  const words = (text || '').split(/\s+/);
  const lines = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && cur) {
      lines.push(cur);
      cur = w;
      if (lines.length === maxLines - 1) break;
    } else {
      cur = test;
    }
  }
  if (cur && lines.length < maxLines) {
    lines.push(cur);
  }
  if (lines.length === maxLines && words.join(' ').length > lines.join(' ').length) {
    const last = lines[maxLines - 1];
    lines[maxLines - 1] = last.length > 3 ? `${last.slice(0, -3)}...` : `${last}...`;
  }
  return lines;
}

function drawSpeechBubble(canvas, ctx, tex, bubble) {
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Dark glass rounded speech card
  ctx.fillStyle = 'rgba(7, 13, 24, 0.94)';
  ctx.beginPath();
  ctx.roundRect(8, 6, w - 16, h - 22, 16);
  ctx.fill();

  ctx.strokeStyle = bubble.color || '#38bdf8';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Left color stripe
  ctx.fillStyle = bubble.color || '#38bdf8';
  ctx.fillRect(14, 14, 7, h - 38);

  // Tail triangle
  ctx.fillStyle = 'rgba(7, 13, 24, 0.94)';
  ctx.beginPath();
  ctx.moveTo(w / 2 - 12, h - 16);
  ctx.lineTo(w / 2 + 12, h - 16);
  ctx.lineTo(w / 2, h - 2);
  ctx.closePath();
  ctx.fill();

  // Header: Agent Name + Assigned AI Model
  ctx.fillStyle = bubble.color || '#7dd3fc';
  ctx.font = 'bold 20px Segoe UI, sans-serif';
  ctx.fillText(`${bubble.name} • ${bubble.modelName || `AI (${bubble.role})`}`, 32, 34);

  // Vietnamese quote (wrapped 2 lines)
  ctx.fillStyle = '#f8fafc';
  ctx.font = '19px Segoe UI, sans-serif';
  const lines = wrapTextLines(ctx, bubble.text, w - 52, 2);
  lines.forEach((ln, idx) => {
    ctx.fillText(ln, 32, 64 + idx * 26);
  });

  tex.needsUpdate = true;
}

/**
 * Stylized seated 3D AI Agent employee positioned in local workstation coordinates.
 */
export function createStylizedEmployee(empSpec, deptColorHex) {
  const group = new THREE.Group();
  const phase = empSpec.stationIndex * 0.85;

  const skinMat = new THREE.MeshStandardMaterial({
    color: empSpec.skin,
    roughness: 0.65,
    metalness: 0.02,
  });
  const shirtMat = new THREE.MeshStandardMaterial({
    color: empSpec.shirt,
    roughness: 0.72,
    metalness: 0.05,
  });
  const pantsMat = new THREE.MeshStandardMaterial({
    color: 0x1e242c,
    roughness: 0.78,
    metalness: 0.04,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x1a1a1f,
    roughness: 0.8,
  });
  const badgeMat = new THREE.MeshStandardMaterial({
    color: deptColorHex,
    emissive: deptColorHex,
    emissiveIntensity: 0.8,
    roughness: 0.3,
  });

  const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, 0.22), pantsMat);
  pelvis.position.set(0, 0.53, 0.63);
  pelvis.castShadow = true;
  group.add(pelvis);

  for (const sx of [-0.085, 0.085]) {
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.056, 0.24, 6, 10), pantsMat);
    thigh.rotation.x = Math.PI / 2;
    thigh.position.set(sx, 0.53, 0.45);
    thigh.castShadow = true;
    group.add(thigh);

    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.046, 0.29, 6, 10), pantsMat);
    shin.position.set(sx, 0.27, 0.31);
    shin.castShadow = true;
    group.add(shin);

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.055, 0.16), pantsMat);
    shoe.position.set(sx, 0.03, 0.27);
    shoe.castShadow = true;
    group.add(shoe);
  }

  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, 0.57, 0.64);
  torsoGroup.rotation.x = -0.08;

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.125, 0.4, 12), shirtMat);
  torso.position.y = 0.2;
  torso.scale.set(1.12, 1, 0.72);
  torso.castShadow = true;
  torsoGroup.add(torso);

  const lanyard = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.06, 0.012), badgeMat);
  lanyard.position.set(0.055, 0.26, -0.095);
  torsoGroup.add(lanyard);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.44, -0.01);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.048, 0.08, 10), skinMat);
  neck.position.y = 0.02;
  headGroup.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.105, 16, 14), skinMat);
  head.position.y = 0.115;
  head.scale.set(0.95, 1.05, 0.98);
  head.castShadow = true;
  headGroup.add(head);

  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.112, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  hairCap.position.set(0, 0.126, 0.008);
  hairCap.rotation.x = 0.22;
  headGroup.add(hairCap);

  if (empSpec.hair === 'bob') {
    const backHair = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.16, 0.1), hairMat);
    backHair.position.set(0, 0.07, 0.065);
    headGroup.add(backHair);
  } else if (empSpec.hair === 'bun') {
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 10), hairMat);
    bun.position.set(0, 0.16, 0.115);
    headGroup.add(bun);
  }

  if (empSpec.glasses) {
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2, metalness: 0.6 });
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.028, 0.014), glassMat);
    frame.position.set(0, 0.118, -0.1);
    headGroup.add(frame);
  }

  if (empSpec.headset) {
    const bandMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.5 });
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.012, 8, 18, Math.PI), bandMat);
    band.position.set(0, 0.13, 0);
    headGroup.add(band);

    for (const ex of [-0.112, 0.112]) {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.025, 12), bandMat);
      cup.rotation.z = Math.PI / 2;
      cup.position.set(ex, 0.115, 0);
      headGroup.add(cup);
    }
  }

  torsoGroup.add(headGroup);

  const buildArm = (sideSign) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(sideSign * 0.175, 0.36, 0);

    const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.038, 0.2, 6, 8), shirtMat);
    upperArm.position.set(0, -0.1, -0.06);
    upperArm.rotation.x = 0.55;
    upperArm.castShadow = true;
    shoulder.add(upperArm);

    const forearmPivot = new THREE.Group();
    forearmPivot.position.set(0, -0.19, -0.13);

    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.2, 6, 8), skinMat);
    forearm.rotation.x = Math.PI / 2 - 0.12;
    forearm.position.set(-sideSign * 0.02, -0.01, -0.12);
    forearm.castShadow = true;
    forearmPivot.add(forearm);

    shoulder.add(forearmPivot);
    torsoGroup.add(shoulder);
    return forearmPivot;
  };

  const leftForearm = buildArm(-1);
  const rightForearm = buildArm(1);
  group.add(torsoGroup);

  const hitMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.85, 0.52),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitMesh.position.set(0, 0.88, 0.55);
  group.add(hitMesh);

  return {
    group,
    hitMesh,
    torsoGroup,
    headGroup,
    leftForearm,
    rightForearm,
    shirtMat,
    pantsMat,
    badgeMat,
    empSpec,
    phase,
  };
}

/**
 * Coordinates all 18 AI Agent employees, 6 department floor zones, floating department signposts,
 * 3D Vietnamese speech bubbles, data-packet arcs, and agent-to-agent communication beams.
 */
export function createEmployeeSystem(deptAnchors, employeeRigs, stationWorldPositions) {
  const group = new THREE.Group();
  const zones = [];
  const packets = [];

  const ledWallTarget = new THREE.Vector3(-0.38, 2.75, -6.5);

  for (const anchor of deptAnchors) {
    const { dept, positions } = anchor;

    const center = new THREE.Vector3();
    positions.forEach((p) => center.add(p));
    center.divideScalar(positions.length);

    const span = positions[0].distanceTo(positions[positions.length - 1]) + 1.45;
    const dir = new THREE.Vector3().subVectors(positions[positions.length - 1], positions[0]).normalize();
    const angle = Math.atan2(-dir.z, dir.x);

    const stripMat = new THREE.MeshBasicMaterial({
      color: dept.colorHex,
      transparent: true,
      opacity: 0.22,
    });
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(span, 0.1), stripMat);
    strip.rotation.x = -Math.PI / 2;
    strip.rotation.z = angle;
    strip.position.set(center.x, 0.008, center.z + 0.52);
    group.add(strip);

    const padMat = new THREE.MeshBasicMaterial({
      color: dept.colorHex,
      transparent: true,
      opacity: 0.05,
    });
    const pad = new THREE.Mesh(new THREE.PlaneGeometry(span, 1.65), padMat);
    pad.rotation.x = -Math.PI / 2;
    pad.rotation.z = angle;
    pad.position.set(center.x, 0.005, center.z + 0.15);
    group.add(pad);

    zones.push({ dept, strip, pad, stripMat, padMat, center: center.clone() });
  }

  // 18 Data-Packet Orbs flowing from active department -> LED Wall & next stage
  const orbGeo = new THREE.SphereGeometry(0.05, 10, 10);
  for (let i = 0; i < 18; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.85,
    });
    const orb = new THREE.Mesh(orbGeo, mat);
    orb.visible = false;
    group.add(orb);
    packets.push({ mesh: orb, mat, offset: i / 18 });
  }

  // Pool of 2 Floating Vietnamese Speech Bubble Sprites
  const bubbleSlots = [0, 1].map(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 560;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.SpriteMaterial({
      map: tex,
      transparent: true,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(2.15, 0.5, 1);
    sprite.visible = false;
    group.add(sprite);
    return { canvas, ctx, tex, sprite, mat, lastKey: '' };
  });

  // Agent-to-Agent Curved Communication Beam + 4 Fast Message Orbs
  const beamPointsCount = 24;
  const beamGeo = new THREE.BufferGeometry();
  beamGeo.setAttribute(
    'position',
    new THREE.BufferAttribute(new Float32Array(beamPointsCount * 3), 3)
  );
  const beamMat = new THREE.LineBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.85,
  });
  const beamLine = new THREE.Line(beamGeo, beamMat);
  beamLine.visible = false;
  group.add(beamLine);

  const linkOrbs = [0, 1, 2, 3].map((i) => {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.95,
    });
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), mat);
    mesh.visible = false;
    group.add(mesh);
    return { mesh, mat, offset: i / 4 };
  });

  const tmpVec = new THREE.Vector3();
  const midCtrl = new THREE.Vector3();
  const linkStart = new THREE.Vector3();
  const linkEnd = new THREE.Vector3();
  const linkMid = new THREE.Vector3();
  const linkCurve = new THREE.QuadraticBezierCurve3(linkStart, linkMid, linkEnd);

  let bubblesEnabled = true;
  let meetingMode = false;

  function setBubblesVisible(visible) {
    bubblesEnabled = Boolean(visible);
    if (!bubblesEnabled) {
      for (const slot of bubbleSlots) {
        slot.sprite.visible = false;
      }
    }
  }

  function setMeetingMode(isMeeting) {
    meetingMode = Boolean(isMeeting);
  }

  function setFloorZonesVisible(visible) {
    const show = Boolean(visible);
    for (const z of zones) {
      if (z.strip) z.strip.visible = show;
      if (z.pad) z.pad.visible = show;
    }
  }

  function setOutfitStyle(styleId = 'classic', customCfg = {}) {
    for (const rig of employeeRigs) {
      const idx = rig.empSpec.stationIndex;
      if (styleId === 'custom') {
        rig.shirtMat.color.set(customCfg.outfitShirtColor || '#f8fafc');
        rig.pantsMat.color.set(customCfg.outfitPantsColor || '#cbd5e1');
      } else if (styleId === 'light') {
        const shirts = OUTFIT_PRESETS.light.shirts;
        rig.shirtMat.color.setHex(shirts[idx % shirts.length]);
        rig.pantsMat.color.setHex(OUTFIT_PRESETS.light.pants);
      } else if (styleId === 'white-uniform') {
        rig.shirtMat.color.setHex(OUTFIT_PRESETS['white-uniform'].shirt);
        rig.pantsMat.color.setHex(OUTFIT_PRESETS['white-uniform'].pants);
      } else if (styleId === 'pastel-dept') {
        const deptHex = OUTFIT_PRESETS['pastel-dept'].deptShirts[rig.empSpec.deptId] || 0xe0f2fe;
        rig.shirtMat.color.setHex(deptHex);
        rig.pantsMat.color.setHex(OUTFIT_PRESETS['pastel-dept'].pants);
      } else {
        rig.shirtMat.color.setHex(rig.empSpec.shirt);
        rig.pantsMat.color.setHex(OUTFIT_PRESETS.classic.pants);
      }
    }
  }

  function update(elapsed, simState, agentState) {
    const activeIdx = simState.stageIndex;
    const activeDept = simState.currentDept;
    const speakingStations = new Set((agentState?.activeBubbles || []).map((b) => b.stationIndex));

    // 1. Animate all 18 seated AI Agent employees
    for (const rig of employeeRigs) {
      const isTeamActive = rig.empSpec.deptId === activeDept.id;
      const isSpeaking = speakingStations.has(rig.empSpec.stationIndex);
      const speedMul = meetingMode ? 0.75 : isTeamActive ? 2.4 : 1.0;
      const t = elapsed * speedMul + rig.phase;

      if (meetingMode) {
        // Executive meeting posture: relaxed lean, deliberate speaking gestures
        rig.torsoGroup.rotation.x = -0.02 + Math.sin(t * 1.1) * 0.022;
        rig.leftForearm.rotation.x = isSpeaking ? -0.22 + Math.sin(t * 4.2) * 0.14 : -0.14;
        rig.rightForearm.rotation.x = isSpeaking ? -0.26 + Math.cos(t * 4.5) * 0.16 : -0.12;
        rig.headGroup.rotation.x = isSpeaking ? -0.05 : Math.sin(elapsed * 0.4 + rig.phase) * 0.05;
        rig.headGroup.rotation.y = isSpeaking
          ? Math.sin(elapsed * 3.2 + rig.phase) * 0.25
          : Math.sin(elapsed * 0.55 + rig.phase) * 0.16;
      } else {
        rig.torsoGroup.rotation.x = -0.08 + Math.sin(t * 1.1) * 0.025;
        rig.leftForearm.rotation.x = Math.sin(t * 6.5) * (isTeamActive ? 0.09 : 0.035);
        rig.rightForearm.rotation.x = Math.cos(t * 7.1) * (isTeamActive ? 0.09 : 0.035);

        const lookCycle = Math.sin(elapsed * 0.45 + rig.phase);
        rig.headGroup.rotation.x = isSpeaking ? -0.1 : lookCycle > 0.72 ? -0.16 : 0.04;
        rig.headGroup.rotation.y = isSpeaking
          ? Math.sin(elapsed * 4.5 + rig.phase) * 0.22
          : Math.sin(elapsed * 0.55 + rig.phase) * 0.08;
      }

      rig.badgeMat.emissiveIntensity = isSpeaking ? 2.6 : isTeamActive ? 1.8 : 0.45;
    }

    // 2. Update Floor Zone Glows
    for (let i = 0; i < zones.length; i++) {
      const z = zones[i];
      const status = simState.stageStatus[i];
      if (status === 'active') {
        const pulse = 0.55 + Math.sin(elapsed * 4.2) * 0.25;
        z.stripMat.color.setHex(z.dept.colorHex);
        z.stripMat.opacity = pulse;
        z.padMat.color.setHex(z.dept.colorHex);
        z.padMat.opacity = 0.14 + Math.sin(elapsed * 4.2) * 0.05;
      } else if (status === 'done') {
        z.stripMat.color.setHex(0x10b981);
        z.stripMat.opacity = 0.32;
        z.padMat.color.setHex(0x10b981);
        z.padMat.opacity = 0.04;
      } else {
        z.stripMat.color.setHex(z.dept.colorHex);
        z.stripMat.opacity = 0.12;
        z.padMat.opacity = 0.015;
      }
    }

    // 3. Animate 18 Data-Packet Orbs -> LED Wall
    const srcAnchor = deptAnchors[activeIdx];
    const nextAnchor = deptAnchors[Math.min(5, activeIdx + 1)];
    if (srcAnchor) {
      for (let i = 0; i < packets.length; i++) {
        const p = packets[i];
        p.mesh.visible = !simState.paused;
        if (simState.paused) continue;

        const prog = (elapsed * 0.55 + p.offset) % 1;
        const deskIdx = i % srcAnchor.positions.length;
        const startPos = srcAnchor.positions[deskIdx];
        const goNext = i % 3 === 0 && activeIdx < 5;
        const endPos = goNext ? nextAnchor.positions[deskIdx] : ledWallTarget;

        midCtrl.lerpVectors(startPos, endPos, 0.5);
        midCtrl.y += goNext ? 1.85 : 2.35;

        const inv = 1 - prog;
        tmpVec
          .set(0, 0, 0)
          .addScaledVector(startPos, inv * inv)
          .addScaledVector(midCtrl, 2 * inv * prog)
          .addScaledVector(endPos, prog * prog);

        p.mesh.position.copy(tmpVec);
        p.mesh.position.y += 0.95 * inv;
        p.mat.color.setHex(activeDept.colorHex);
        p.mat.opacity = Math.sin(prog * Math.PI) * 0.95;
      }
    }

    // 4. Update 3D Vietnamese Speech Bubbles
    const bubbles = bubblesEnabled ? (agentState?.activeBubbles || []) : [];
    for (let i = 0; i < bubbleSlots.length; i++) {
      const slot = bubbleSlots[i];
      const b = bubbles[i];
      if (!b || !stationWorldPositions[b.stationIndex]) {
        slot.sprite.visible = false;
        continue;
      }

      const key = `${b.stationIndex}:${b.text}`;
      if (slot.lastKey !== key) {
        slot.lastKey = key;
        drawSpeechBubble(slot.canvas, slot.ctx, slot.tex, b);
      }

      const pos = stationWorldPositions[b.stationIndex];
      const baseY = b.stationIndex === 18 ? pos.y + 2.54 : 1.64;
      slot.sprite.visible = true;
      slot.sprite.position.set(
        pos.x,
        baseY + Math.sin(elapsed * 3.0 + i) * 0.03,
        pos.z + (b.stationIndex === 18 ? 0.05 : 0.35)
      );
      slot.mat.opacity = Math.min(1, b.ttl * 1.4);
    }

    // 5. Update Agent-to-Agent Communication Beam & Fast Orbs
    const link = agentState?.activeLink;
    if (
      link &&
      stationWorldPositions[link.fromStation] &&
      stationWorldPositions[link.toStation]
    ) {
      linkStart.copy(stationWorldPositions[link.fromStation]).add(new THREE.Vector3(0, 1.25, 0.4));
      linkEnd.copy(stationWorldPositions[link.toStation]).add(new THREE.Vector3(0, 1.25, 0.4));
      linkMid.lerpVectors(linkStart, linkEnd, 0.5);
      linkMid.y += 1.35;

      const pts = linkCurve.getPoints(beamPointsCount - 1);
      const posAttr = beamGeo.getAttribute('position');
      for (let i = 0; i < pts.length; i++) {
        posAttr.setXYZ(i, pts[i].x, pts[i].y, pts[i].z);
      }
      posAttr.needsUpdate = true;

      const fade = Math.min(1, link.ttl / 0.6);
      beamMat.color.setHex(link.colorHex);
      beamMat.opacity = 0.72 * fade;
      beamLine.visible = true;

      for (const orb of linkOrbs) {
        const u = (elapsed * 1.45 + orb.offset) % 1;
        linkCurve.getPoint(u, orb.mesh.position);
        orb.mat.color.setHex(link.colorHex);
        orb.mat.opacity = Math.sin(u * Math.PI) * fade;
        orb.mesh.visible = true;
      }
    } else {
      beamLine.visible = false;
      for (const orb of linkOrbs) {
        orb.mesh.visible = false;
      }
    }
  }

  return { group, update, setBubblesVisible, setMeetingMode, setFloorZonesVisible, setOutfitStyle };
}
