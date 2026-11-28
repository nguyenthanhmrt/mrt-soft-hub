import * as THREE from 'three';
import { createBiophilicDecor } from './biophilic.js';
import { createRoomDecor } from './roomDecor.js';

function createClockFaceTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.46;

  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(cx, cy, size / 2, 0, Math.PI * 2);
  ctx.fill();

  // Subtle dial shadow ring
  const ringGrad = ctx.createRadialGradient(cx, cy, r * 0.78, cx, cy, r);
  ringGrad.addColorStop(0, 'rgba(255,255,255,0)');
  ringGrad.addColorStop(1, 'rgba(15,23,42,0.08)');
  ctx.fillStyle = ringGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  // Minimalist ticks (12 hour + 60 minute ticks)
  for (let i = 0; i < 60; i++) {
    const angle = (i / 60) * Math.PI * 2;
    const isHour = i % 5 === 0;
    const inner = isHour ? r * 0.8 : r * 0.88;
    const outer = r * 0.94;
    ctx.strokeStyle = isHour ? '#1e293b' : '#94a3b8';
    ctx.lineWidth = isHour ? 3.5 : 1.5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
    ctx.lineTo(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPlaqueTexture(city, tzLabel) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#1e242d';
  ctx.fillRect(0, 0, 256, 64);
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 2;
  ctx.strokeRect(2, 2, 252, 60);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 22px Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(city, 128, 23);

  ctx.fillStyle = '#38bdf8';
  ctx.font = '600 15px Segoe UI, sans-serif';
  ctx.fillText(tzLabel, 128, 46);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createRoom(materials) {
  const group = new THREE.Group();
  const roomW = 18;
  const roomD = 15;
  const roomH = 5.4;
  // Room bounds: X in [-9, 9], Z in [-7, 8], Y in [0, 5.4]
  const centerZ = 0.5;

  // 1. Floor
  const floorGeo = new THREE.PlaneGeometry(roomW, roomD);
  const floor = new THREE.Mesh(floorGeo, materials.floor);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, centerZ);
  floor.receiveShadow = true;
  group.add(floor);

  // 2. Concrete Walls
  const wallBack = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomH), materials.concreteWallBack);
  wallBack.position.set(0, roomH / 2, -7);
  wallBack.receiveShadow = true;
  group.add(wallBack);

  const wallFront = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomH), materials.concreteWallBack);
  wallFront.rotation.y = Math.PI;
  wallFront.position.set(0, roomH / 2, 8);
  group.add(wallFront);

  const wallLeft = new THREE.Mesh(new THREE.PlaneGeometry(roomD, roomH), materials.concreteWallSide);
  wallLeft.rotation.y = Math.PI / 2;
  wallLeft.position.set(-9, roomH / 2, centerZ);
  wallLeft.receiveShadow = true;
  group.add(wallLeft);

  const wallRight = new THREE.Mesh(new THREE.PlaneGeometry(roomD, roomH), materials.concreteWallSide);
  wallRight.rotation.y = -Math.PI / 2;
  wallRight.position.set(9, roomH / 2, centerZ);
  wallRight.receiveShadow = true;
  group.add(wallRight);

  // Baseboard plinth around walls
  const plinthH = 0.1;
  const plinthMat = materials.coveSlate;
  const plinthBack = new THREE.Mesh(new THREE.BoxGeometry(roomW, plinthH, 0.04), plinthMat);
  plinthBack.position.set(0, plinthH / 2, -6.98);
  const plinthFront = new THREE.Mesh(new THREE.BoxGeometry(roomW, plinthH, 0.04), plinthMat);
  plinthFront.position.set(0, plinthH / 2, 7.98);
  const plinthLeft = new THREE.Mesh(new THREE.BoxGeometry(0.04, plinthH, roomD), plinthMat);
  plinthLeft.position.set(-8.98, plinthH / 2, centerZ);
  const plinthRight = new THREE.Mesh(new THREE.BoxGeometry(0.04, plinthH, roomD), plinthMat);
  plinthRight.position.set(8.98, plinthH / 2, centerZ);
  group.add(plinthBack, plinthFront, plinthLeft, plinthRight);

  // 3. Signature Luminous Stretch Ceiling + Dark Grid Mullions
  const innerW = 15.8; // x: -7.9..+7.9
  const innerD = 12.8; // z: -5.9..+6.9
  const ceilCenterZ = 0.5;
  const ceilPanel = new THREE.Mesh(new THREE.PlaneGeometry(innerW, innerD), materials.luminousCeiling);
  ceilPanel.rotation.x = Math.PI / 2;
  ceilPanel.position.set(0, 5.36, ceilCenterZ);
  group.add(ceilPanel);

  // Black grid mullions (5 cols x 4 rows matching photo)
  const cols = 5;
  const rows = 4;
  const mullionThick = 0.055;
  const mullionH = 0.06;
  for (let i = 1; i < cols; i++) {
    const x = -innerW / 2 + (innerW / cols) * i;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(mullionThick, mullionH, innerD), materials.coveSlate);
    bar.position.set(x, 5.33, ceilCenterZ);
    group.add(bar);
  }
  for (let j = 1; j < rows; j++) {
    const z = ceilCenterZ - innerD / 2 + (innerD / rows) * j;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(innerW, mullionH, mullionThick), materials.coveSlate);
    bar.position.set(0, 5.33, z);
    group.add(bar);
  }

  // Modern Slate Perimeter Soffit / Coves framing all 4 ceiling edges
  const coveH = 0.28;
  const coveY = roomH - coveH / 2;
  const coveSideW = 1.15;
  const coveLeft = new THREE.Mesh(new THREE.BoxGeometry(coveSideW, coveH, roomD), materials.coveSlate);
  coveLeft.position.set(-9 + coveSideW / 2, coveY, centerZ);

  const coveRight = new THREE.Mesh(new THREE.BoxGeometry(coveSideW, coveH, roomD), materials.coveSlate);
  coveRight.position.set(9 - coveSideW / 2, coveY, centerZ);

  const coveBack = new THREE.Mesh(new THREE.BoxGeometry(roomW, coveH, coveSideW), materials.coveSlate);
  coveBack.position.set(0, coveY, -7 + coveSideW / 2);

  const coveFront = new THREE.Mesh(new THREE.BoxGeometry(roomW, coveH, coveSideW), materials.coveSlate);
  coveFront.position.set(0, coveY, 8 - coveSideW / 2);

  group.add(coveLeft, coveRight, coveBack, coveFront);

  // Recessed Circular LED Downlights along perimeter coves
  const downlightGeo = new THREE.CircleGeometry(0.085, 20);
  const bezelGeo = new THREE.RingGeometry(0.085, 0.115, 20);
  const addDownlight = (x, z) => {
    const glow = new THREE.Mesh(downlightGeo, materials.downlightGlow);
    glow.rotation.x = Math.PI / 2;
    glow.position.set(x, roomH - coveH - 0.004, z);

    const bezel = new THREE.Mesh(bezelGeo, materials.darkMetal);
    bezel.rotation.x = Math.PI / 2;
    bezel.position.set(x, roomH - coveH - 0.003, z);

    group.add(glow, bezel);
  };

  for (let i = 0; i < 5; i++) {
    const z = -5.2 + i * 2.85;
    addDownlight(-8.42, z);
    addDownlight(8.42, z);
  }
  for (let i = 0; i < 5; i++) {
    const x = -6.0 + i * 3.0;
    addDownlight(x, -6.42);
  }

  // 4. Left Wall World Clocks (3 clocks matching photo)
  const clockFaceTex = createClockFaceTexture();
  const clockFaceMat = new THREE.MeshStandardMaterial({
    map: clockFaceTex,
    roughness: 0.35,
    metalness: 0.05,
  });
  const clocksMeta = [
    { z: -4.3, city: 'HÀ NỘI', tz: 'UTC +7', offsetHours: 7 },
    { z: -2.5, city: 'TOKYO', tz: 'UTC +9', offsetHours: 9 },
    { z: -0.7, city: 'SAN FRANCISCO', tz: 'UTC -8', offsetHours: -8 },
  ];
  const clockInstances = [];
  const clocksGroup = new THREE.Group();

  for (const cfg of clocksMeta) {
    const clockGrp = new THREE.Group();
    clockGrp.position.set(-8.93, 2.28, cfg.z);
    clockGrp.rotation.y = Math.PI / 2;

    // Chrome/silver bezel cylinder
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.05, 36), materials.chrome);
    rim.rotation.x = Math.PI / 2;
    rim.castShadow = true;
    clockGrp.add(rim);

    // Dial face
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.335, 36), clockFaceMat);
    face.position.z = 0.027;
    clockGrp.add(face);

    // Hands pivots
    const hourPivot = new THREE.Group();
    hourPivot.position.z = 0.032;
    const hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.17, 0.005), materials.matteBlack);
    hourHand.position.y = 0.075;
    hourPivot.add(hourHand);

    const minPivot = new THREE.Group();
    minPivot.position.z = 0.036;
    const minHand = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.24, 0.005), materials.matteBlack);
    minHand.position.y = 0.105;
    minPivot.add(minHand);

    const secPivot = new THREE.Group();
    secPivot.position.z = 0.04;
    const secMat = new THREE.MeshBasicMaterial({ color: 0x0ea5e9 });
    const secHand = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.26, 0.004), secMat);
    secHand.position.y = 0.1;
    secPivot.add(secHand);

    const centerPin = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.015, 16), materials.matteBlack);
    centerPin.rotation.x = Math.PI / 2;
    centerPin.position.z = 0.042;

    clockGrp.add(hourPivot, minPivot, secPivot, centerPin);

    // City plaque below clock
    const plaqueTex = createPlaqueTexture(cfg.city, cfg.tz);
    const plaqueMat = new THREE.MeshStandardMaterial({ map: plaqueTex, roughness: 0.45, metalness: 0.3 });
    const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.115, 0.018), plaqueMat);
    plaque.position.set(0, -0.49, 0.01);
    clockGrp.add(plaque);

    clocksGroup.add(clockGrp);
    clockInstances.push({ hourPivot, minPivot, secPivot, offsetHours: cfg.offsetHours });
  }
  group.add(clocksGroup);

  // 5. Right Wall Modular Metal Locker Cabinet (back-right)
  const lockerGrp = new THREE.Group();
  lockerGrp.position.set(8.72, 0, -3.55);
  const lockerW = 0.52;
  const lockerH = 1.56;
  const lockerD = 2.05;

  const lockerBody = new THREE.Mesh(new THREE.BoxGeometry(lockerW, lockerH, lockerD), materials.darkMetal);
  lockerBody.position.y = lockerH / 2;
  lockerBody.castShadow = true;
  lockerBody.receiveShadow = true;
  lockerGrp.add(lockerBody);

  // 6 columns x 4 rows of recessed compartment doors facing -X (into the room)
  const lCols = 6;
  const lRows = 4;
  const cellD = (lockerD - 0.14) / lCols;
  const cellH = (lockerH - 0.14) / lRows;
  const doorMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    roughness: 0.36,
    metalness: 0.52,
  });

  // Natural light-oak counter top on locker cabinet
  const lockerTop = new THREE.Mesh(new THREE.BoxGeometry(lockerW + 0.04, 0.035, lockerD + 0.04), materials.oakWood);
  lockerTop.position.set(-0.01, lockerH + 0.018, 0);
  lockerTop.castShadow = true;
  lockerGrp.add(lockerTop);

  for (let c = 0; c < lCols; c++) {
    for (let r = 0; r < lRows; r++) {
      const z = -lockerD / 2 + 0.07 + cellD * (c + 0.5);
      const y = 0.07 + cellH * (r + 0.5);
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.02, cellH - 0.025, cellD - 0.025), doorMat);
      door.position.set(-lockerW / 2 - 0.008, y, z);
      lockerGrp.add(door);

      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.055, 0.016), materials.chrome);
      handle.position.set(-lockerW / 2 - 0.022, y, z + cellD * 0.28);
      lockerGrp.add(handle);
    }
  }
  group.add(lockerGrp);

  // 6. Right Wall Tinted Glass Entry Door (mid-right)
  const doorGrp = new THREE.Group();
  doorGrp.position.set(8.94, 0, 1.8);
  doorGrp.rotation.y = -Math.PI / 2;

  const frameW = 1.75;
  const frameH = 2.75;
  const frameThick = 0.09;

  // Outer frame
  const leftPost = new THREE.Mesh(new THREE.BoxGeometry(frameThick, frameH, 0.14), materials.matteBlack);
  leftPost.position.set(-frameW / 2, frameH / 2, 0);
  const rightPost = new THREE.Mesh(new THREE.BoxGeometry(frameThick, frameH, 0.14), materials.matteBlack);
  rightPost.position.set(frameW / 2, frameH / 2, 0);
  const topHeader = new THREE.Mesh(new THREE.BoxGeometry(frameW + frameThick, frameThick, 0.14), materials.matteBlack);
  topHeader.position.set(0, frameH - frameThick / 2, 0);

  // Tinted glass pane
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x263240,
    roughness: 0.12,
    metalness: 0.1,
    transmission: 0.35,
    transparent: true,
    opacity: 0.88,
    reflectivity: 0.85,
  });
  const glassPane = new THREE.Mesh(new THREE.BoxGeometry(frameW - frameThick, frameH - frameThick, 0.03), glassMat);
  glassPane.position.set(0, (frameH - frameThick) / 2, 0);

  // Vertical chrome pull handle
  const doorHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.72, 16), materials.chrome);
  doorHandle.position.set(-0.55, 1.15, 0.055);

  // Subtle hallway light backing behind door glass
  const backing = new THREE.Mesh(
    new THREE.PlaneGeometry(frameW - frameThick, frameH - frameThick),
    new THREE.MeshBasicMaterial({ color: 0x3b4958 })
  );
  backing.position.set(0, (frameH - frameThick) / 2, -0.025);

  doorGrp.add(backing, glassPane, leftPost, rightPost, topHeader, doorHandle);
  group.add(doorGrp);

  // 7. Biophilic Greenery, Oak Wood Slats & Panoramic Sky Window
  const biophilic = createBiophilicDecor(materials);
  group.add(biophilic.group);

  // 8. Luxury Executive Lounge, VIP Carpets, Wall Art, Server Racks & Coffee Bar
  const roomDecor = createRoomDecor(materials);
  group.add(roomDecor.group);

  let dayCeilingColor = new THREE.Color(0xf9fcff);
  let lastNightFactor = 0;

  function updateClocks(now) {
    const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
    for (const clk of clockInstances) {
      const local = new Date(utcMs + clk.offsetHours * 3600000);
      const sec = local.getSeconds() + local.getMilliseconds() / 1000;
      const min = local.getMinutes() + sec / 60;
      const hr = (local.getHours() % 12) + min / 60;

      clk.secPivot.rotation.z = -(sec / 60) * Math.PI * 2;
      clk.minPivot.rotation.z = -(min / 60) * Math.PI * 2;
      clk.hourPivot.rotation.z = -(hr / 12) * Math.PI * 2;
    }
  }

  function setLightingMode(nightFactor) {
    lastNightFactor = nightFactor;
    // Smoothly transition luminous ceiling & perimeter downlights between Day (0) and Night (1)
    materials.luminousCeiling.emissiveIntensity = THREE.MathUtils.lerp(1.15, 0.07, nightFactor);
    const nightCol = new THREE.Color(0x1e293b);
    materials.luminousCeiling.emissive.copy(dayCeilingColor).lerp(nightCol, nightFactor);

    materials.downlightGlow.emissiveIntensity = THREE.MathUtils.lerp(1.5, 2.2, nightFactor);
    const dlDay = new THREE.Color(0xecfeff);
    const dlNight = new THREE.Color(0x38bdf8);
    materials.downlightGlow.emissive.copy(dlDay).lerp(dlNight, nightFactor);

    biophilic.setLightingMode(nightFactor);
    roomDecor.setLightingMode(nightFactor);
  }

  function setBiophilicVisible(visible) {
    biophilic.setPlantsVisible(Boolean(visible));
  }

  function setSpaceMode(enabled) {
    biophilic.setSpaceMode(Boolean(enabled));
  }

  function applySpaceTheme(themeCfg) {
    if (!themeCfg) return;
    materials.concreteWallBack.color.setHex(themeCfg.wallTint);
    materials.concreteWallSide.color.setHex(themeCfg.wallTint);
    materials.floor.color.setHex(themeCfg.floorTint);
    materials.coveSlate.color.setHex(themeCfg.coveColor);
  }

  function applyCustomColors(cfg) {
    if (!cfg) return;
    if (cfg.wallColor) {
      materials.concreteWallBack.color.set(cfg.wallColor);
      materials.concreteWallSide.color.set(cfg.wallColor);
    }
    if (cfg.floorColor) {
      materials.floor.color.set(cfg.floorColor);
    }
    if (cfg.deskColor) {
      materials.deskTop.color.set(cfg.deskColor);
    }
    if (cfg.chairColor) {
      materials.leather.color.set(cfg.chairColor);
    }
    if (cfg.trimColor) {
      materials.champagneGold.color.set(cfg.trimColor);
    }
    if (cfg.ceilingGlowColor) {
      dayCeilingColor.set(cfg.ceilingGlowColor);
      setLightingMode(lastNightFactor);
    }
  }

  function applyDecorConfig(cfg) {
    if (!cfg) return;
    roomDecor.setDecorConfig(cfg);
    if (typeof cfg.showLockers === 'boolean') lockerGrp.visible = cfg.showLockers;
    if (typeof cfg.showClocks === 'boolean') clocksGroup.visible = cfg.showClocks;
  }

  function updateDecor(elapsed) {
    roomDecor.update(elapsed);
  }

  return {
    group,
    interactables: roomDecor.interactables,
    updateClocks,
    setLightingMode,
    setBiophilicVisible,
    setSpaceMode,
    applySpaceTheme,
    applyCustomColors,
    applyDecorConfig,
    updateDecor,
  };
}
