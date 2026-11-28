import * as THREE from 'three';

function createHoloEarthTexture() {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Deep orbital ocean gradient
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#09223f');
  grad.addColorStop(0.5, '#031329');
  grad.addColorStop(1, '#09223f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Polar ice caps
  ctx.fillStyle = 'rgba(186, 230, 253, 0.45)';
  ctx.fillRect(0, 0, w, 28);
  ctx.fillRect(0, h - 28, w, 28);

  // Stylized glowing continents (Americas, Europe/Africa, Asia/Vietnam/Australia)
  const continents = [
    // North America
    [[145, 92], [250, 82], [292, 138], [248, 202], [218, 235], [176, 195], [136, 145]],
    // South America
    [[245, 250], [312, 275], [336, 338], [295, 432], [262, 412], [248, 320]],
    // Europe & Africa
    [[460, 96], [545, 92], [568, 154], [520, 178], [468, 162]],
    [[456, 192], [556, 196], [596, 268], [552, 392], [505, 386], [475, 290]],
    // Eurasia + Southeast Asia + Vietnam highlight
    [[556, 86], [790, 78], [875, 135], [820, 215], [735, 255], [648, 232], [585, 182]],
    // Australia
    [[780, 318], [872, 326], [886, 392], [802, 405], [768, 362]],
  ];

  ctx.save();
  ctx.fillStyle = 'rgba(20, 184, 166, 0.36)';
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2.2;
  for (const poly of continents) {
    ctx.beginPath();
    poly.forEach(([x, y], idx) => {
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  // Holographic latitude / longitude grid
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
  ctx.lineWidth = 1;
  for (let gx = 0; gx < w; gx += 64) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, h);
    ctx.stroke();
  }
  for (let gy = 0; gy < h; gy += 64) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(w, gy);
    ctx.stroke();
  }

  // City lights & Ground station nodes (Hanoi, Houston, Kourou, Tanegashima)
  const nodes = [
    [762, 198, '#fbbf24'], // Ha Noi DSN
    [224, 168, '#38bdf8'], // Houston
    [318, 242, '#34d399'], // Kourou
    [846, 166, '#38bdf8'], // Tanegashima
  ];
  for (const [nx, ny, col] of nodes) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(nx, ny, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = col;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(nx, ny, 14, 0, Math.PI * 2);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

function createStarfieldSkylightTexture() {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#020510';
  ctx.fillRect(0, 0, size, size);

  // Subtle nebula band across ceiling skylight
  const neb = ctx.createLinearGradient(0, size * 0.2, size, size * 0.85);
  neb.addColorStop(0, 'rgba(30, 58, 138, 0.14)');
  neb.addColorStop(0.45, 'rgba(56, 189, 248, 0.24)');
  neb.addColorStop(0.7, 'rgba(139, 92, 246, 0.22)');
  neb.addColorStop(1, 'rgba(15, 23, 42, 0.12)');
  ctx.fillStyle = neb;
  ctx.fillRect(0, 0, size, size);

  // Star clusters
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 650; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.6 + rand() * 1.9;
    const alpha = 0.35 + rand() * 0.65;
    ctx.fillStyle = i % 9 === 0 ? `rgba(125, 211, 252, ${alpha})` : `rgba(248, 250, 252, ${alpha})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Orbital sensor HUD rings
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
  ctx.lineWidth = 2;
  for (const r of [160, 290, 420]) {
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function drawTelemetryCanvas(ctx, w, h, elapsed, alertMode, simState) {
  ctx.fillStyle = '#030816';
  ctx.fillRect(0, 0, w, h);

  const accent = alertMode ? '#f43f5e' : '#22d3ee';
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(10, 10, w - 20, h - 20);

  ctx.fillStyle = accent;
  ctx.font = 'bold 16px Consolas, monospace';
  ctx.fillText('MRT SPACE COMMAND • HOLO ORBITAL TELEMETRY', 24, 38);

  const altKm = (421.4 + Math.sin(elapsed * 0.6) * 0.9).toFixed(1);
  const velKmh = Math.round(27580 + Math.cos(elapsed * 0.8) * 14);
  const fuelPct = Math.max(64, Math.round(92 - (simState?.overallProgress || 0.2) * 18));

  const rows = [
    ['TÀU VŨ TRỤ', 'MRT-ORION VII (LEO)'],
    ['ĐỘ CAO QUỸ ĐẠO', `${altKm} KM`],
    ['VẬN TỐC BAY', `${velKmh.toLocaleString('vi-VN')} KM/H`],
    ['NHIÊN LIỆU ĐẨY', `${fuelPct}% LOX/CH4 NOMINAL`],
    ['MẠNG KHÔNG GIAN SÂU', alertMode ? 'CẢNH BÁO TÍN HIỆU' : 'DSN LINK 99.97% GO'],
  ];

  rows.forEach(([k, v], idx) => {
    const ry = 76 + idx * 44;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(24, ry, w - 48, 34);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
    ctx.lineWidth = 1;
    ctx.strokeRect(24, ry, w - 48, 34);

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 13px Consolas, monospace';
    ctx.fillText(k, 36, ry + 22);

    ctx.fillStyle = idx === 4 && !alertMode ? '#34d399' : '#f8fafc';
    ctx.textAlign = 'right';
    ctx.fillText(v, w - 36, ry + 22);
    ctx.textAlign = 'left';
  });
}

function buildSatelliteMesh(materials) {
  const sat = new THREE.Group();
  const bus = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.07, 0.11), materials.champagneGold);
  const panelMat = new THREE.MeshStandardMaterial({
    color: 0x0ea5e9,
    emissive: 0x0284c7,
    emissiveIntensity: 0.45,
    metalness: 0.6,
    roughness: 0.25,
  });
  const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.008, 0.07), panelMat);
  wingL.position.x = -0.17;
  const wingR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.008, 0.07), panelMat);
  wingR.position.x = 0.17;
  const beacon = new THREE.Mesh(
    new THREE.SphereGeometry(0.018, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee })
  );
  beacon.position.y = 0.055;
  sat.add(bus, wingL, wingR, beacon);
  return sat;
}

export function createSpaceCenter(materials) {
  const group = new THREE.Group();
  group.visible = false;
  const interactables = [];

  // 1. Central Holographic Earth & Multi-Orbit Satellite Assembly (raised above floor & desks)
  const holoAnchor = new THREE.Group();
  holoAnchor.position.set(0, 2.38, -1.15);
  group.add(holoAnchor);

  const earthTex = createHoloEarthTexture();
  const earthMat = new THREE.MeshStandardMaterial({
    map: earthTex,
    emissiveMap: earthTex,
    emissive: new THREE.Color(0x38bdf8),
    emissiveIntensity: 0.85,
    roughness: 0.35,
    metalness: 0.15,
  });
  const earthMesh = new THREE.Mesh(new THREE.SphereGeometry(0.72, 42, 32), earthMat);
  holoAnchor.add(earthMesh);

  // Atmosphere glow shell
  const atmoMat = new THREE.MeshBasicMaterial({
    color: 0x22d3ee,
    transparent: true,
    opacity: 0.22,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
    depthWrite: false,
  });
  const atmoMesh = new THREE.Mesh(new THREE.SphereGeometry(0.79, 32, 24), atmoMat);
  holoAnchor.add(atmoMesh);

  // Telemetry Canvas attached for Inspector & HD Zoom when clicking the Hologram Globe
  const teleCanvas = document.createElement('canvas');
  teleCanvas.width = 512;
  teleCanvas.height = 320;
  const teleCtx = teleCanvas.getContext('2d');
  drawTelemetryCanvas(teleCtx, 512, 320, 0, false, null);

  earthMesh.userData = {
    interactable: true,
    id: 'space-holo-earth',
    kind: 'HỆ THỐNG VŨ TRỤ',
    title: 'Quả cầu Quỹ đạo Hologram — MRT-ORION VII',
    role: 'Theo dõi vệ tinh LEO / MEO / GEO & Mạng không gian sâu DSN',
    desc: 'Quả cầu 3D mô phỏng quỹ đạo thời gian thực của 3 vệ tinh MRT-ORION VII, trạm mặt đất Hà Nội DSN và thông số tàu vũ trụ.',
    canvas: teleCanvas,
    focusPos: new THREE.Vector3(0.4, 2.65, 1.45),
    focusTarget: new THREE.Vector3(0, 2.38, -1.15),
    getMetrics: (alertMode) => [
      { label: 'Quỹ đạo', value: 'LEO 421 km', tone: 'good' },
      { label: 'Vận tốc', value: '27,580 km/h', tone: 'accent' },
      { label: 'Vệ tinh active', value: '3 / 3 LOCK', tone: 'good' },
      { label: 'DSN Link', value: alertMode ? 'Cảnh báo' : '99.97% GO', tone: alertMode ? 'crit' : 'good' },
    ],
  };
  interactables.push(earthMesh);

  // 3 Inclined Orbital Rings + Satellites
  const orbitSpecs = [
    { radius: 1.02, tiltX: 0.42, tiltZ: 0.18, speed: 0.65, color: 0x22d3ee },
    { radius: 1.24, tiltX: -0.55, tiltZ: 0.36, speed: -0.46, color: 0x818cf8 },
    { radius: 1.45, tiltX: 0.18, tiltZ: -0.48, speed: 0.34, color: 0x34d399 },
  ];
  const orbitPivots = [];
  for (const spec of orbitSpecs) {
    const plane = new THREE.Group();
    plane.rotation.set(spec.tiltX, 0, spec.tiltZ);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(spec.radius, 0.008, 10, 72),
      new THREE.MeshBasicMaterial({ color: spec.color, transparent: true, opacity: 0.68 })
    );
    ring.rotation.x = Math.PI / 2;
    plane.add(ring);

    const satPivot = new THREE.Group();
    const sat = buildSatelliteMesh(materials);
    sat.position.set(spec.radius, 0, 0);
    satPivot.add(sat);
    plane.add(satPivot);

    holoAnchor.add(plane);
    orbitPivots.push({ pivot: satPivot, speed: spec.speed });
  }

  // Floor Hologram Emitter Base + Projection Cone at (0, 0.015, -1.15)
  const emitterGroup = new THREE.Group();
  emitterGroup.position.set(0, 0.015, -1.15);
  const emitterRing = new THREE.Mesh(
    new THREE.RingGeometry(0.45, 0.62, 48),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.55, side: THREE.DoubleSide })
  );
  emitterRing.rotation.x = -Math.PI / 2;
  const emitterOuter = new THREE.Mesh(
    new THREE.RingGeometry(0.75, 0.82, 48),
    new THREE.MeshBasicMaterial({ color: 0x818cf8, transparent: true, opacity: 0.4, side: THREE.DoubleSide })
  );
  emitterOuter.rotation.x = -Math.PI / 2;

  const holoCone = new THREE.Mesh(
    new THREE.CylinderGeometry(0.78, 0.44, 1.85, 36, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.08,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  holoCone.position.y = 0.96;
  emitterGroup.add(emitterRing, emitterOuter, holoCone);
  group.add(emitterGroup);

  // 2. Ceiling Starfield Skylight Overlay (covers bright office ceiling when in Space mode)
  const skylightTex = createStarfieldSkylightTexture();
  const skylight = new THREE.Mesh(
    new THREE.PlaneGeometry(15.7, 12.7),
    new THREE.MeshBasicMaterial({ map: skylightTex })
  );
  skylight.rotation.x = Math.PI / 2;
  skylight.position.set(0, 5.29, 0.5);
  group.add(skylight);

  // 3. Twin Launchpad Telemetry Pylons flanking the LED wall
  const pylonLeds = [];
  for (const px of [-6.85, 6.85]) {
    const pylon = new THREE.Group();
    pylon.position.set(px, 0, -6.15);

    const colBody = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.65, 0.32), materials.matteBlack);
    colBody.position.y = 1.825;
    colBody.castShadow = true;
    pylon.add(colBody);

    const trimCap = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.08, 0.38), materials.champagneGold);
    trimCap.position.y = 3.66;
    pylon.add(trimCap);

    for (let i = 0; i < 8; i++) {
      const ledMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.02), ledMat);
      bar.position.set(0, 0.55 + i * 0.38, 0.165);
      pylon.add(bar);
      pylonLeds.push({ mat: ledMat, idx: i, side: px < 0 ? 0 : 1 });
    }
    group.add(pylon);
  }

  // 4. Floating Orbital Star Dust Particles (subtle depth inside room)
  const starCount = 260;
  const positions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 16.4;
    positions[i * 3 + 1] = 0.6 + Math.random() * 4.4;
    positions[i * 3 + 2] = -6.4 + Math.random() * 13.6;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0x7dd3fc,
    size: 0.045,
    transparent: true,
    opacity: 0.7,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const starPoints = new THREE.Points(starGeo, starMat);
  group.add(starPoints);

  let teleAccum = 0;

  function setEnabled(enabled) {
    group.visible = Boolean(enabled);
  }

  function update(elapsed, delta, alertMode, simState) {
    if (!group.visible) return;

    earthMesh.rotation.y += delta * 0.18;
    for (const op of orbitPivots) {
      op.pivot.rotation.y += delta * op.speed;
    }

    starPoints.rotation.y = Math.sin(elapsed * 0.06) * 0.05;
    holoAnchor.position.y = 2.38 + Math.sin(elapsed * 1.4) * 0.035;
    emitterRing.rotation.z = elapsed * 0.4;
    emitterOuter.rotation.z = -elapsed * 0.25;

    for (const p of pylonLeds) {
      const wave = Math.sin(elapsed * 4.5 - p.idx * 0.6 + p.side * 1.2);
      if (alertMode) {
        p.mat.color.setHex(wave > 0 ? 0xf43f5e : 0xf59e0b);
      } else {
        p.mat.color.setHex(wave > 0.2 ? 0x22d3ee : wave < -0.5 ? 0x818cf8 : 0x10b981);
      }
    }

    teleAccum += delta;
    if (teleAccum >= 0.35) {
      teleAccum = 0;
      drawTelemetryCanvas(teleCtx, 512, 320, elapsed, alertMode, simState);
    }
  }

  return { group, interactables, setEnabled, update };
}
