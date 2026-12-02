import * as THREE from 'three';

function seededRand(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Stylized modern indoor tree in a white fluted ceramic planter pot.
 */
function buildIndoorPlant(materials, scale = 1, seed = 101) {
  const tree = new THREE.Group();
  const rand = seededRand(seed);

  // White ceramic planter pot
  const potH = 0.52 * scale;
  const potRTop = 0.28 * scale;
  const potRBot = 0.21 * scale;
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(potRTop, potRBot, potH, 20),
    materials.ceramicWhite
  );
  pot.position.y = potH / 2;
  pot.castShadow = true;
  pot.receiveShadow = true;
  tree.add(pot);

  // Natural oak trim ring at pot collar
  const collar = new THREE.Mesh(
    new THREE.TorusGeometry(potRTop * 0.96, 0.018 * scale, 8, 24),
    materials.oakWood
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.y = potH - 0.02 * scale;
  tree.add(collar);

  // Dark soil disc
  const soil = new THREE.Mesh(
    new THREE.CircleGeometry(potRTop * 0.9, 16),
    materials.soilDark
  );
  soil.rotation.x = -Math.PI / 2;
  soil.position.y = potH - 0.03 * scale;
  tree.add(soil);

  // Main trunk + 3 organic branches
  const trunkMat = materials.oakWood;
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032 * scale, 0.048 * scale, 0.95 * scale, 8),
    trunkMat
  );
  trunk.position.y = potH + 0.42 * scale;
  trunk.castShadow = true;
  tree.add(trunk);

  const leafMats = [materials.leafDark, materials.leafMid, materials.leafLight];
  const branchSpecs = [
    { angle: 0, tilt: 0.35, h: 0.55, yOff: 0.72 },
    { angle: 2.1, tilt: 0.42, h: 0.62, yOff: 0.85 },
    { angle: 4.3, tilt: 0.38, h: 0.52, yOff: 0.95 },
  ];

  for (const br of branchSpecs) {
    const pivot = new THREE.Group();
    pivot.position.y = potH + br.yOff * scale;
    pivot.rotation.y = br.angle;

    const branch = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016 * scale, 0.026 * scale, br.h * scale, 7),
      trunkMat
    );
    branch.position.set(0, (br.h * scale) / 2, 0.08 * scale);
    branch.rotation.x = br.tilt;
    pivot.add(branch);

    // Foliage canopy clusters at tip
    for (let k = 0; k < 5; k++) {
      const r = (0.14 + rand() * 0.1) * scale;
      const cluster = new THREE.Mesh(
        new THREE.IcosahedronGeometry(r, 1),
        leafMats[k % leafMats.length]
      );
      cluster.position.set(
        (rand() - 0.5) * 0.24 * scale,
        (br.h + (rand() - 0.3) * 0.25) * scale,
        (0.18 + (rand() - 0.5) * 0.22) * scale
      );
      cluster.scale.set(1.15, 0.82, 1.15);
      cluster.castShadow = true;
      pivot.add(cluster);
    }
    tree.add(pivot);
  }

  // Crown canopy cluster at top
  for (let k = 0; k < 5; k++) {
    const crown = new THREE.Mesh(
      new THREE.IcosahedronGeometry((0.18 + rand() * 0.08) * scale, 1),
      leafMats[(k + 1) % leafMats.length]
    );
    crown.position.set(
      (rand() - 0.5) * 0.22 * scale,
      potH + (1.32 + rand() * 0.24) * scale,
      (rand() - 0.5) * 0.22 * scale
    );
    crown.scale.set(1.2, 0.8, 1.2);
    crown.castShadow = true;
    tree.add(crown);
  }

  return tree;
}

/**
 * Framed living green vertical garden wall with multi-tone foliage tufts.
 */
function buildLivingWall(width, height, materials, seed = 303) {
  const wall = new THREE.Group();
  const rand = seededRand(seed);

  // Dark moss backing board
  const backing = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, 0.04),
    new THREE.MeshStandardMaterial({ color: 0x14331d, roughness: 0.9 })
  );
  wall.add(backing);

  // Warm light-oak perimeter frame
  const fThick = 0.065;
  const fDepth = 0.085;
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(width + fThick * 2, fThick, fDepth), materials.oakWood);
  topBar.position.y = height / 2 + fThick / 2;
  const botBar = new THREE.Mesh(new THREE.BoxGeometry(width + fThick * 2, fThick, fDepth), materials.oakWood);
  botBar.position.y = -height / 2 - fThick / 2;
  const leftBar = new THREE.Mesh(new THREE.BoxGeometry(fThick, height, fDepth), materials.oakWood);
  leftBar.position.x = -width / 2 - fThick / 2;
  const rightBar = new THREE.Mesh(new THREE.BoxGeometry(fThick, height, fDepth), materials.oakWood);
  rightBar.position.x = width / 2 + fThick / 2;
  wall.add(topBar, botBar, leftBar, rightBar);

  // Dense multi-tone lush green tufts — kept small, dense and flat so the
  // living wall reads as moss texture, not as loose green blobs.
  const leafMats = [materials.leafDark, materials.leafMid, materials.leafLight];
  const cols = Math.max(8, Math.round(width * 7));
  const rows = Math.max(10, Math.round(height * 6.5));
  const tuftGeo = new THREE.IcosahedronGeometry(0.085, 1);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const px = -width / 2 + 0.14 + (c / Math.max(1, cols - 1)) * (width - 0.28) + (rand() - 0.5) * 0.06;
      const py = -height / 2 + 0.14 + (r / Math.max(1, rows - 1)) * (height - 0.28) + (rand() - 0.5) * 0.06;
      const tuft = new THREE.Mesh(tuftGeo, leafMats[Math.floor(rand() * leafMats.length)]);
      tuft.position.set(px, py, 0.03 + rand() * 0.02);
      const s = 0.72 + rand() * 0.55;
      tuft.scale.set(s, s * 0.88, 0.32 + rand() * 0.18);
      wall.add(tuft);
    }
  }

  return wall;
}

/**
 * Panoramic sky & sunlit city skyline window canvas (crossfades Day <-> Night).
 */
function paintWindowSky(ctx, w, h, nightFactor) {
  const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
  const topDay = new THREE.Color('#38bdf8');
  const midDay = new THREE.Color('#bae6fd');
  const horDay = new THREE.Color('#fef9c3');

  const topNight = new THREE.Color('#091326');
  const midNight = new THREE.Color('#172554');
  const horNight = new THREE.Color('#1e3a5f');

  const cTop = topDay.clone().lerp(topNight, nightFactor);
  const cMid = midDay.clone().lerp(midNight, nightFactor);
  const cHor = horDay.clone().lerp(horNight, nightFactor);

  skyGrad.addColorStop(0, `#${cTop.getHexString()}`);
  skyGrad.addColorStop(0.58, `#${cMid.getHexString()}`);
  skyGrad.addColorStop(1, `#${cHor.getHexString()}`);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, h);

  if (nightFactor < 0.65) {
    // Bright warm morning sun glow & fluffy clouds
    const sunAlpha = (1 - nightFactor / 0.65) * 0.85;
    const sunGrad = ctx.createRadialGradient(w * 0.72, h * 0.32, 10, w * 0.72, h * 0.32, 220);
    sunGrad.addColorStop(0, `rgba(255, 253, 224, ${sunAlpha})`);
    sunGrad.addColorStop(0.4, `rgba(254, 240, 138, ${sunAlpha * 0.45})`);
    sunGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = `rgba(255, 255, 255, ${sunAlpha * 0.82})`;
    const clouds = [
      [180, 115, 78, 28],
      [230, 102, 58, 24],
      [520, 145, 92, 30],
      [575, 132, 62, 24],
      [810, 95, 75, 26],
    ];
    for (const [cx, cy, rx, ry] of clouds) {
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Night stars
    ctx.fillStyle = 'rgba(226, 232, 240, 0.75)';
    for (let i = 0; i < 45; i++) {
      const sx = ((i * 197) % (w - 40)) + 20;
      const sy = ((i * 89) % (h * 0.55)) + 15;
      ctx.fillRect(sx, sy, 2.5, 2.5);
    }
  }

  // Modern architectural skyline silhouette along bottom third
  const bldgCol = nightFactor > 0.5 ? '#0f172a' : '#94a3b8';
  const bldgs = [
    [20, 120, 88],
    [118, 175, 102],
    [232, 140, 82],
    [328, 210, 115],
    [458, 155, 94],
    [568, 230, 110],
    [694, 148, 88],
    [796, 185, 116],
    [926, 132, 84],
  ];

  for (const [bx, bh, bw] of bldgs) {
    ctx.fillStyle = bldgCol;
    ctx.fillRect(bx, h - bh, bw, bh);
    // Subtle lit window dots at dusk/night
    if (nightFactor > 0.35) {
      ctx.fillStyle = `rgba(253, 224, 71, ${(nightFactor - 0.35) * 0.8})`;
      for (let wy = h - bh + 14; wy < h - 18; wy += 20) {
        for (let wx = bx + 12; wx < bx + bw - 14; wx += 18) {
          if ((wx + wy) % 3 !== 0) {
            ctx.fillRect(wx, wy, 7, 9);
          }
        }
      }
    }
  }
}

function paintWindowSpace(ctx, w, h) {
  // Deep orbital cosmos vista
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#02040d');
  bg.addColorStop(0.55, '#071128');
  bg.addColorStop(1, '#0c2348');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle purple & cyan nebula
  const neb = ctx.createRadialGradient(w * 0.25, h * 0.28, 10, w * 0.25, h * 0.28, 280);
  neb.addColorStop(0, 'rgba(139, 92, 246, 0.28)');
  neb.addColorStop(0.5, 'rgba(56, 189, 248, 0.14)');
  neb.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = neb;
  ctx.fillRect(0, 0, w, h);

  // Stars
  for (let i = 0; i < 160; i++) {
    const sx = ((i * 211 + 17) % (w - 16)) + 8;
    const sy = ((i * 113 + 29) % (h - 90)) + 8;
    const r = (i % 5 === 0) ? 2.1 : 1.1;
    ctx.fillStyle = i % 7 === 0 ? '#7dd3fc' : '#f8fafc';
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Curved glowing Earth limb along bottom right
  ctx.save();
  ctx.beginPath();
  ctx.arc(w * 0.62, h * 2.15, h * 1.48, 0, Math.PI * 2);
  const earthGrad = ctx.createLinearGradient(0, h * 0.55, 0, h);
  earthGrad.addColorStop(0, '#38bdf8');
  earthGrad.addColorStop(0.18, '#0284c7');
  earthGrad.addColorStop(1, '#082f49');
  ctx.fillStyle = earthGrad;
  ctx.fill();
  ctx.lineWidth = 10;
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.72)';
  ctx.stroke();
  ctx.restore();

  // Orbital station silhouette
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(w * 0.68, h * 0.26, 92, 8);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(w * 0.69, h * 0.2, 22, 42);
  ctx.fillRect(w * 0.74, h * 0.2, 22, 42);
}

export function createBiophilicDecor(materials) {
  const group = new THREE.Group();
  const greeneryGroup = new THREE.Group();
  group.add(greeneryGroup);

  // 1. Warm Light-Oak Wood-Slat Accent Panels flanking the Giant LED Wall on the Back Wall
  const feltMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.9 });
  const slatZones = [
    { xStart: -8.68, xEnd: -7.02 },
    { xStart: 7.02, xEnd: 8.68 },
  ];
  const slatH = 4.92;
  const slatGeo = new THREE.BoxGeometry(0.058, slatH, 0.042);

  for (const zone of slatZones) {
    const zoneW = zone.xEnd - zone.xStart;
    const midX = (zone.xStart + zone.xEnd) / 2;
    const felt = new THREE.Mesh(new THREE.BoxGeometry(zoneW, slatH, 0.016), feltMat);
    felt.position.set(midX, 0.1 + slatH / 2, -6.985);
    greeneryGroup.add(felt);

    for (let x = zone.xStart + 0.06; x <= zone.xEnd - 0.04; x += 0.125) {
      const slat = new THREE.Mesh(slatGeo, materials.oakWood);
      slat.position.set(x, 0.1 + slatH / 2, -6.96);
      slat.castShadow = true;
      slat.receiveShadow = true;
      greeneryGroup.add(slat);
    }
  }

  // 2. 4 Tall Modern Indoor Potted Trees in the 4 Open Corners
  const cornerPlants = [
    [-8.05, 0, -6.05, 1.05, 11],
    [8.05, 0, -6.05, 1.05, 22],
    [-8.05, 0, 6.95, 1.12, 33],
    [8.05, 0, 6.95, 1.12, 44],
  ];
  for (const [px, py, pz, sc, seed] of cornerPlants) {
    const plant = buildIndoorPlant(materials, sc, seed);
    plant.position.set(px, py, pz);
    greeneryGroup.add(plant);
  }

  // 3. 3 Living Green Vertical Garden Walls (zero collision with clocks, lockers, or glass door)
  const livingWallSpecs = [
    { x: -8.94, y: 2.38, z: 1.05, rotY: Math.PI / 2, w: 1.72, h: 2.35, seed: 105 },
    { x: 8.94, y: 2.38, z: -0.82, rotY: -Math.PI / 2, w: 2.05, h: 2.35, seed: 207 },
    { x: 8.94, y: 2.38, z: 4.75, rotY: -Math.PI / 2, w: 2.35, h: 2.35, seed: 309 },
  ];
  for (const lw of livingWallSpecs) {
    const garden = buildLivingWall(lw.w, lw.h, materials, lw.seed);
    garden.position.set(lw.x, lw.y, lw.z);
    garden.rotation.y = lw.rotY;
    greeneryGroup.add(garden);
  }

  // 4. Panoramic Sky / Orbital Space Observation Window on Left Forward Wall (x = -8.94, z = 4.65)
  const winW = 3.5;
  const winH = 3.0;
  const winCanvas = document.createElement('canvas');
  winCanvas.width = 1024;
  winCanvas.height = 600;
  const winCtx = winCanvas.getContext('2d');
  paintWindowSky(winCtx, winCanvas.width, winCanvas.height, 0);

  const winTex = new THREE.CanvasTexture(winCanvas);
  winTex.colorSpace = THREE.SRGBColorSpace;

  const winGroup = new THREE.Group();
  winGroup.position.set(-8.94, 2.55, 4.65);
  winGroup.rotation.y = Math.PI / 2;

  const winMat = new THREE.MeshStandardMaterial({
    map: winTex,
    emissiveMap: winTex,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.92,
    roughness: 0.15,
  });
  const winPane = new THREE.Mesh(new THREE.PlaneGeometry(winW, winH), winMat);
  winGroup.add(winPane);

  // Architectural window frame & 2 vertical mullions (3 panoramic panes)
  const frameDepth = 0.08;
  const topF = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.12, 0.07, frameDepth), materials.coveSlate);
  topF.position.y = winH / 2 + 0.03;
  const botF = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.12, 0.09, frameDepth + 0.04), materials.oakWood);
  botF.position.y = -winH / 2 - 0.04;
  const leftF = new THREE.Mesh(new THREE.BoxGeometry(0.07, winH, frameDepth), materials.coveSlate);
  leftF.position.x = -winW / 2 - 0.03;
  const rightF = new THREE.Mesh(new THREE.BoxGeometry(0.07, winH, frameDepth), materials.coveSlate);
  rightF.position.x = winW / 2 + 0.03;
  winGroup.add(topF, botF, leftF, rightF);

  for (const mx of [-winW / 6, winW / 6]) {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.045, winH, 0.05), materials.coveSlate);
    mullion.position.set(mx, 0, 0.02);
    winGroup.add(mullion);
  }
  group.add(winGroup);

  let lastBucket = -1;
  let lastNightVal = 0;
  let isSpaceMode = false;

  function redrawWindow() {
    if (isSpaceMode) {
      paintWindowSpace(winCtx, winCanvas.width, winCanvas.height);
      winTex.needsUpdate = true;
      winMat.emissiveIntensity = 0.95;
      return;
    }
    paintWindowSky(winCtx, winCanvas.width, winCanvas.height, lastNightVal);
    winTex.needsUpdate = true;
  }

  function setLightingMode(nightFactor) {
    lastNightVal = nightFactor;
    if (isSpaceMode) {
      winMat.emissiveIntensity = 0.95;
      return;
    }
    winMat.emissiveIntensity = THREE.MathUtils.lerp(0.95, 0.52, nightFactor);
    // Redraw window sky smoothly in 20 quantized steps during transition
    const bucket = Math.round(nightFactor * 20);
    if (bucket !== lastBucket) {
      lastBucket = bucket;
      paintWindowSky(winCtx, winCanvas.width, winCanvas.height, bucket / 20);
      winTex.needsUpdate = true;
    }
  }

  function setPlantsVisible(visible) {
    greeneryGroup.visible = Boolean(visible);
  }

  function setSpaceMode(enabled) {
    const next = Boolean(enabled);
    if (isSpaceMode === next) return;
    isSpaceMode = next;
    lastBucket = -1;
    redrawWindow();
  }

  return { group, setLightingMode, setPlantsVisible, setSpaceMode };
}
