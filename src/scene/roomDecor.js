import * as THREE from 'three';

function createWallArtTexture(title, subtitle, bg1, bg2, accent) {
  const w = 512;
  const h = 340;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, bg1);
  grad.addColorStop(1, bg2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle geometric rings
  ctx.strokeStyle = accent;
  ctx.globalAlpha = 0.28;
  ctx.lineWidth = 3;
  for (let r = 42; r <= 140; r += 32) {
    ctx.beginPath();
    ctx.arc(w * 0.78, h * 0.42, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Inner minimalist frame border
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.lineWidth = 2;
  ctx.strokeRect(18, 18, w - 36, h - 36);

  ctx.fillStyle = accent;
  ctx.fillRect(36, 98, 56, 5);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 34px Segoe UI, sans-serif';
  ctx.fillText(title, 36, 152);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 18px Consolas, monospace';
  ctx.fillText(subtitle, 36, 194);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createRoomDecor(materials) {
  const group = new THREE.Group();

  // 1. VIP Executive & Lounge Carpets
  const carpetGroup = new THREE.Group();
  const carpetMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.92,
    metalness: 0.02,
  });

  // Circular executive rug under Leader MRT podium (0, 0, -4.15)
  const podiumRug = new THREE.Mesh(new THREE.CylinderGeometry(1.62, 1.62, 0.008, 40), carpetMat);
  podiumRug.position.set(0, 0.004, -4.15);
  podiumRug.receiveShadow = true;

  const podiumRugBorder = new THREE.Mesh(
    new THREE.RingGeometry(1.56, 1.63, 40),
    materials.champagneGold
  );
  podiumRugBorder.rotation.x = -Math.PI / 2;
  podiumRugBorder.position.set(0, 0.009, -4.15);

  // Lounge carpet at South zone (0, 0, 6.0)
  const loungeRug = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.008, 2.8), carpetMat);
  loungeRug.position.set(0, 0.004, 6.0);
  loungeRug.receiveShadow = true;

  const loungeTrimTop = new THREE.Mesh(
    new THREE.BoxGeometry(8.64, 0.01, 0.045),
    materials.champagneGold
  );
  loungeTrimTop.position.set(0, 0.006, 4.6);
  const loungeTrimBot = new THREE.Mesh(
    new THREE.BoxGeometry(8.64, 0.01, 0.045),
    materials.champagneGold
  );
  loungeTrimBot.position.set(0, 0.006, 7.4);

  carpetGroup.add(podiumRug, podiumRugBorder, loungeRug, loungeTrimTop, loungeTrimBot);
  group.add(carpetGroup);

  // 2. Executive Lounge Sofa & Glass Coffee Table (South-Left x=-3.6, z=6.25 facing -Z)
  const loungeGroup = new THREE.Group();
  const sofa = new THREE.Group();
  sofa.position.set(-3.6, 0, 6.25);

  // Champagne-gold base frame & legs
  const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(2.46, 0.08, 0.86), materials.champagneGold);
  sofaBase.position.y = 0.14;
  sofaBase.castShadow = true;
  sofa.add(sofaBase);
  for (const lx of [-1.14, 1.14]) {
    for (const lz of [-0.36, 0.36]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.11, 10), materials.champagneGold);
      leg.position.set(lx, 0.055, lz);
      sofa.add(leg);
    }
  }

  // Seat cushions (3 modules), backrest, and armrests
  for (let i = -1; i <= 1; i++) {
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.22, 0.78), materials.leather);
    seat.position.set(i * 0.78, 0.29, -0.02);
    seat.castShadow = true;
    seat.receiveShadow = true;
    sofa.add(seat);
  }
  const backrest = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.56, 0.22), materials.leather);
  backrest.position.set(0, 0.52, 0.34);
  backrest.castShadow = true;
  sofa.add(backrest);

  for (const sx of [-1.22, 1.22]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.44, 0.88), materials.leather);
    arm.position.set(sx, 0.38, 0);
    arm.castShadow = true;
    sofa.add(arm);
  }

  // 2 Decorative accent throw pillows
  const pillowMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.75 });
  for (const px of [-0.88, 0.88]) {
    const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.11), pillowMat);
    pillow.position.set(px, 0.48, 0.16);
    pillow.rotation.z = px < 0 ? 0.14 : -0.14;
    pillow.rotation.x = -0.18;
    sofa.add(pillow);
  }
  loungeGroup.add(sofa);

  // Oak + Luxury Glass Coffee Table in front of sofa (-3.6, 0, 5.15)
  const coffeeTable = new THREE.Group();
  coffeeTable.position.set(-3.6, 0, 5.15);

  const tableLower = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.035, 0.68), materials.oakWood);
  tableLower.position.y = 0.18;
  tableLower.castShadow = true;
  const tableGlass = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.022, 0.72), materials.luxuryGlass);
  tableGlass.position.y = 0.42;
  tableGlass.renderOrder = 2;
  const tableRim = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.028, 0.75), materials.champagneGold);
  tableRim.position.y = 0.395;

  for (const tx of [-0.64, 0.64]) {
    for (const tz of [-0.3, 0.3]) {
      const tLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.4, 10), materials.champagneGold);
      tLeg.position.set(tx, 0.2, tz);
      coffeeTable.add(tLeg);
    }
  }
  const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.16, 14), materials.ceramicWhite);
  vase.position.set(-0.28, 0.51, 0);
  vase.castShadow = true;
  const foliage = new THREE.Mesh(new THREE.IcosahedronGeometry(0.09, 1), materials.leafMid);
  foliage.position.set(-0.28, 0.63, 0);

  const tablet = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.014, 0.19), materials.matteBlack);
  tablet.position.set(0.25, 0.44, 0.04);
  tablet.rotation.y = 0.22;

  coffeeTable.add(tableLower, tableRim, tableGlass, vase, foliage, tablet);
  loungeGroup.add(coffeeTable);
  group.add(loungeGroup);

  // 3. Framed Wall Art Paintings (South wall + Back-Corner Side Walls)
  const wallArtGroup = new THREE.Group();
  const artSpecs = [
    {
      pos: [-4.2, 2.65, 7.93],
      rotY: Math.PI,
      w: 1.95,
      h: 1.25,
      tex: createWallArtTexture('MRT VISION', 'AI SOFTWARE FACTORY', '#0f172a', '#1e3a5f', '#38bdf8'),
    },
    {
      pos: [0, 2.65, 7.93],
      rotY: Math.PI,
      w: 2.25,
      h: 1.35,
      tex: createWallArtTexture('INNOVATE 24/7', 'ANDROID • WINDOWS • CLOUD', '#111827', '#064e3b', '#10b981'),
    },
    {
      pos: [4.2, 2.65, 7.93],
      rotY: Math.PI,
      w: 1.95,
      h: 1.25,
      tex: createWallArtTexture('SLA 99.98%', 'ENGINEERING EXCELLENCE', '#1c1917', '#451a03', '#f59e0b'),
    },
    {
      pos: [-8.94, 3.45, -5.85],
      rotY: Math.PI / 2,
      w: 1.65,
      h: 1.05,
      tex: createWallArtTexture('SHIP FAST', 'CI/CD • CODE SIGNING', '#0f172a', '#312e81', '#818cf8'),
    },
    {
      pos: [8.94, 3.45, -5.65],
      rotY: -Math.PI / 2,
      w: 1.65,
      h: 1.05,
      tex: createWallArtTexture('ZERO BUGS', 'AUTOMATED E2E QA', '#042f2e', '#0f172a', '#2dd4bf'),
    },
  ];

  for (const a of artSpecs) {
    const art = new THREE.Group();
    art.position.set(...a.pos);
    art.rotation.y = a.rotY;

    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(a.w + 0.09, a.h + 0.09, 0.036),
      materials.champagneGold
    );
    frame.castShadow = true;
    const canvasMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(a.w, a.h),
      new THREE.MeshStandardMaterial({ map: a.tex, roughness: 0.32, metalness: 0.06 })
    );
    canvasMesh.position.z = 0.022;
    art.add(frame, canvasMesh);
    wallArtGroup.add(art);
  }
  group.add(wallArtGroup);

  // 4. Architectural Ceiling Ambient LED Strips (along soffit inner lip y=5.12)
  const ambientStripsGroup = new THREE.Group();
  const ambientStripMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const stripBack = new THREE.Mesh(new THREE.BoxGeometry(15.6, 0.024, 0.03), ambientStripMat);
  stripBack.position.set(0, 5.12, -5.84);
  const stripFront = new THREE.Mesh(new THREE.BoxGeometry(15.6, 0.024, 0.03), ambientStripMat);
  stripFront.position.set(0, 5.12, 6.84);
  const stripLeft = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.024, 12.6), ambientStripMat);
  stripLeft.position.set(-7.84, 5.12, 0.5);
  const stripRight = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.024, 12.6), ambientStripMat);
  stripRight.position.set(7.84, 5.12, 0.5);
  ambientStripsGroup.add(stripBack, stripFront, stripLeft, stripRight);
  group.add(ambientStripsGroup);

  // 5. Dual 42U AI Server Racks with Blinking Status LEDs (South-Right Tech Bay x=4.65 & 5.65, z=6.55)
  const serverRackGroup = new THREE.Group();
  const serverLeds = [];
  for (let rIdx = 0; rIdx < 2; rIdx++) {
    const rack = new THREE.Group();
    rack.position.set(4.65 + rIdx * 1.0, 0, 6.55);
    rack.rotation.y = Math.PI; // Face toward room center (-Z)

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.78, 2.15, 0.84), materials.matteBlack);
    body.position.y = 1.075;
    body.castShadow = true;
    body.receiveShadow = true;
    rack.add(body);

    const glassDoor = new THREE.Mesh(new THREE.BoxGeometry(0.7, 2.02, 0.02), materials.luxuryGlass);
    glassDoor.position.set(0, 1.08, 0.43);
    glassDoor.renderOrder = 2;
    rack.add(glassDoor);

    for (const sx of [-0.37, 0.37]) {
      const sideTrim = new THREE.Mesh(new THREE.BoxGeometry(0.025, 2.12, 0.03), materials.champagneGold);
      sideTrim.position.set(sx, 1.07, 0.425);
      rack.add(sideTrim);
    }

    for (let u = 0; u < 8; u++) {
      const uy = 0.28 + u * 0.22;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.14, 0.03), materials.darkMetal);
      blade.position.set(0, uy, 0.415);
      rack.add(blade);

      const ledMat = new THREE.MeshBasicMaterial({ color: u % 3 === 0 ? 0x22c55e : 0x38bdf8 });
      const led = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.018, 0.01), ledMat);
      led.position.set(-0.24 + (u % 2) * 0.08, uy, 0.435);
      rack.add(led);
      serverLeds.push({ mat: ledMat, phase: rIdx * 2.1 + u * 0.75 });
    }

    serverRackGroup.add(rack);
  }
  group.add(serverRackGroup);

  // 6. Executive Espresso Coffee Bar (South-Center-Right x=1.55, z=6.55)
  const coffeeBarGroup = new THREE.Group();
  coffeeBarGroup.position.set(1.55, 0, 6.55);
  coffeeBarGroup.rotation.y = Math.PI;

  const barCounter = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.96, 0.68), materials.oakWood);
  barCounter.position.y = 0.48;
  barCounter.castShadow = true;
  barCounter.receiveShadow = true;
  const barTop = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.05, 0.74), materials.ceramicWhite);
  barTop.position.y = 0.985;
  barTop.castShadow = true;
  const barTrim = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.024, 0.71), materials.champagneGold);
  barTrim.position.y = 0.94;

  // Espresso machine + Grinder + Cup stack
  const machineBody = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 0.34), materials.chrome);
  machineBody.position.set(-0.35, 1.22, 0);
  machineBody.castShadow = true;
  const grinder = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.34, 14), materials.matteBlack);
  grinder.position.set(0.18, 1.18, 0.02);
  grinder.castShadow = true;
  for (let c = 0; c < 3; c++) {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.03, 0.08, 12), materials.ceramicWhite);
    cup.position.set(0.52 + c * 0.11, 1.05, 0.06);
    coffeeBarGroup.add(cup);
  }
  coffeeBarGroup.add(barCounter, barTrim, barTop, machineBody, grinder);
  group.add(coffeeBarGroup);

  function setDecorConfig(cfg = {}) {
    if (typeof cfg.showCarpet === 'boolean') carpetGroup.visible = cfg.showCarpet;
    if (typeof cfg.showLounge === 'boolean') loungeGroup.visible = cfg.showLounge;
    if (typeof cfg.showWallArt === 'boolean') wallArtGroup.visible = cfg.showWallArt;
    if (typeof cfg.showAmbientStrips === 'boolean') ambientStripsGroup.visible = cfg.showAmbientStrips;
    if (typeof cfg.showServerRack === 'boolean') serverRackGroup.visible = cfg.showServerRack;
    if (typeof cfg.showCoffeeBar === 'boolean') coffeeBarGroup.visible = cfg.showCoffeeBar;

    if (cfg.accent) {
      ambientStripMat.color.set(cfg.accent);
    }
    if (cfg.themeCfg?.coveColor) {
      // Shift carpet gently in light vs dark spaces
      carpetMat.color.setHex(cfg.themeCfg.isLightHud ? 0x334155 : 0x1e293b);
    }
  }

  function update(elapsed) {
    if (!serverRackGroup.visible) return;
    for (const item of serverLeds) {
      const pulse = Math.sin(elapsed * 4.5 + item.phase);
      item.mat.color.setHex(pulse > 0.2 ? 0x22c55e : pulse < -0.55 ? 0xf59e0b : 0x38bdf8);
    }
  }

  return { group, setDecorConfig, update };
}
