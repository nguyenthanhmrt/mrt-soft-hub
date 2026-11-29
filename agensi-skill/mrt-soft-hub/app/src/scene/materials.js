import * as THREE from 'three';

function createCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function seededRandom(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Bright warm-white architectural plaster wall panels with delicate reveal lines.
 */
function createPlasterWallTextures() {
  const size = 1024;
  const colorCanvas = createCanvas(size, size);
  const bumpCanvas = createCanvas(size, size);
  const cCtx = colorCanvas.getContext('2d');
  const bCtx = bumpCanvas.getContext('2d');
  const rand = seededRandom(4207);

  // Fresh bright warm-white architectural plaster
  cCtx.fillStyle = '#eceff3';
  cCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Soft airy mottling
  for (let i = 0; i < 200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 35 + rand() * 115;
    const shade = Math.floor(228 + rand() * 20);
    const alpha = 0.04 + rand() * 0.04;
    cCtx.fillStyle = `rgba(${shade}, ${shade + 2}, ${shade + 4}, ${alpha})`;
    cCtx.beginPath();
    cCtx.arc(x, y, r, 0, Math.PI * 2);
    cCtx.fill();
  }

  // Fine plaster texture grain
  for (let i = 0; i < 4200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const w = 1 + rand() * 1.8;
    const v = rand() > 0.5 ? 246 : 214;
    cCtx.fillStyle = `rgba(${v}, ${v + 1}, ${v + 2}, 0.055)`;
    cCtx.fillRect(x, y, w, w);

    const bv = rand() > 0.5 ? 142 : 112;
    bCtx.fillStyle = `rgba(${bv}, ${bv}, ${bv}, 0.08)`;
    bCtx.fillRect(x, y, w, w);
  }

  // Crisp subtle panel reveal seams
  const cols = 4;
  const rows = 2;
  cCtx.strokeStyle = 'rgba(182, 190, 200, 0.72)';
  cCtx.lineWidth = 2.5;
  bCtx.strokeStyle = 'rgb(44, 44, 44)';
  bCtx.lineWidth = 3;

  for (let c = 1; c < cols; c++) {
    const x = (size / cols) * c;
    cCtx.beginPath();
    cCtx.moveTo(x, 0);
    cCtx.lineTo(x, size);
    cCtx.stroke();

    bCtx.beginPath();
    bCtx.moveTo(x, 0);
    bCtx.lineTo(x, size);
    bCtx.stroke();
  }

  for (let r = 1; r < rows; r++) {
    const y = (size / rows) * r;
    cCtx.beginPath();
    cCtx.moveTo(0, y);
    cCtx.lineTo(size, y);
    cCtx.stroke();

    bCtx.beginPath();
    bCtx.moveTo(0, y);
    bCtx.lineTo(size, y);
    bCtx.stroke();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = 4;

  return { map, bumpMap };
}

/**
 * Bright light-terrazzo / ivory stone tile floor texture.
 */
function createTerrazzoFloorTextures() {
  const size = 1024;
  const colorCanvas = createCanvas(size, size);
  const roughCanvas = createCanvas(size, size);
  const cCtx = colorCanvas.getContext('2d');
  const rCtx = roughCanvas.getContext('2d');
  const rand = seededRandom(9131);

  cCtx.fillStyle = '#e8edf2';
  cCtx.fillRect(0, 0, size, size);

  rCtx.fillStyle = '#686868';
  rCtx.fillRect(0, 0, size, size);

  const tiles = 4;
  const tileSize = size / tiles;

  for (let ty = 0; ty < tiles; ty++) {
    for (let tx = 0; tx < tiles; tx++) {
      const delta = Math.floor((rand() - 0.5) * 6);
      const base = 232 + delta;
      cCtx.fillStyle = `rgb(${base}, ${base + 3}, ${base + 6})`;
      cCtx.fillRect(tx * tileSize, ty * tileSize, tileSize, tileSize);

      const rVal = 96 + Math.floor(rand() * 20);
      rCtx.fillStyle = `rgb(${rVal}, ${rVal}, ${rVal})`;
      rCtx.fillRect(tx * tileSize, ty * tileSize, tileSize, tileSize);
    }
  }

  // Delicate warm-gray & sage terrazzo mineral chips
  const chipColors = ['#cbd5e1', '#d6ccc2', '#94a3b8', '#a7c4b5', '#e2d9ce'];
  for (let i = 0; i < 1600; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 1.2 + rand() * 3.2;
    cCtx.fillStyle = chipColors[Math.floor(rand() * chipColors.length)];
    cCtx.globalAlpha = 0.25 + rand() * 0.25;
    cCtx.beginPath();
    cCtx.arc(x, y, r, 0, Math.PI * 2);
    cCtx.fill();
  }
  cCtx.globalAlpha = 1;

  // Clean subtle grout lines
  cCtx.strokeStyle = 'rgba(186, 195, 206, 0.72)';
  cCtx.lineWidth = 2.5;
  rCtx.strokeStyle = 'rgb(190, 190, 190)';
  rCtx.lineWidth = 3;

  for (let i = 0; i <= tiles; i++) {
    const pos = i * tileSize;
    cCtx.beginPath();
    cCtx.moveTo(pos, 0);
    cCtx.lineTo(pos, size);
    cCtx.stroke();

    cCtx.beginPath();
    cCtx.moveTo(0, pos);
    cCtx.lineTo(size, pos);
    cCtx.stroke();

    rCtx.beginPath();
    rCtx.moveTo(pos, 0);
    rCtx.lineTo(pos, size);
    rCtx.stroke();

    rCtx.beginPath();
    rCtx.moveTo(0, pos);
    rCtx.lineTo(size, pos);
    rCtx.stroke();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(4.5, 3.75);
  map.anisotropy = 8;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(4.5, 3.75);

  return { map, roughnessMap };
}

/**
 * Natural Scandinavian light-oak wood grain texture.
 */
function createOakWoodTexture() {
  const size = 512;
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');
  const rand = seededRandom(5519);

  ctx.fillStyle = '#d4a373';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 240; i++) {
    const x = rand() * size;
    const w = 1 + rand() * 3.5;
    const tone = rand() > 0.5 ? '#c6925e' : '#e0b487';
    ctx.fillStyle = tone;
    ctx.globalAlpha = 0.14 + rand() * 0.16;
    ctx.fillRect(x, 0, w, size);
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Eames-style ribbed leather texture + bump map for chairs.
 */
function createRibbedLeatherTextures() {
  const size = 512;
  const colorCanvas = createCanvas(size, size);
  const bumpCanvas = createCanvas(size, size);
  const cCtx = colorCanvas.getContext('2d');
  const bCtx = bumpCanvas.getContext('2d');

  const ribs = 10;
  const ribH = size / ribs;

  for (let i = 0; i < ribs; i++) {
    const y = i * ribH;
    const grad = cCtx.createLinearGradient(0, y, 0, y + ribH);
    grad.addColorStop(0, '#181d25');
    grad.addColorStop(0.18, '#28303d');
    grad.addColorStop(0.5, '#313a49');
    grad.addColorStop(0.82, '#242b37');
    grad.addColorStop(1, '#141920');
    cCtx.fillStyle = grad;
    cCtx.fillRect(0, y, size, ribH);

    const bGrad = bCtx.createLinearGradient(0, y, 0, y + ribH);
    bGrad.addColorStop(0, '#262626');
    bGrad.addColorStop(0.25, '#c8c8c8');
    bGrad.addColorStop(0.5, '#f2f2f2');
    bGrad.addColorStop(0.75, '#c8c8c8');
    bGrad.addColorStop(1, '#262626');
    bCtx.fillStyle = bGrad;
    bCtx.fillRect(0, y, size, ribH);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = 4;

  return { map, bumpMap };
}

/**
 * Architectural tempered glass sheen + etched privacy pinstripe band texture.
 */
function createLuxuryGlassSheenTexture() {
  const size = 512;
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, size, size);

  // Subtle diagonal crystal reflection sweeps
  const diag = ctx.createLinearGradient(0, 0, size, size);
  diag.addColorStop(0.0, 'rgba(255, 255, 255, 0.22)');
  diag.addColorStop(0.18, 'rgba(224, 247, 255, 0.04)');
  diag.addColorStop(0.45, 'rgba(255, 255, 255, 0.16)');
  diag.addColorStop(0.65, 'rgba(224, 247, 255, 0.02)');
  diag.addColorStop(1.0, 'rgba(255, 255, 255, 0.14)');
  ctx.fillStyle = diag;
  ctx.fillRect(0, 0, size, size);

  // Architectural soft frosted band in mid-section (52% - 64% height)
  const bandY = Math.round(size * 0.52);
  const bandH = Math.round(size * 0.12);
  const frost = ctx.createLinearGradient(0, bandY, 0, bandY + bandH);
  frost.addColorStop(0, 'rgba(255, 255, 255, 0.0)');
  frost.addColorStop(0.2, 'rgba(241, 248, 255, 0.34)');
  frost.addColorStop(0.5, 'rgba(255, 255, 255, 0.44)');
  frost.addColorStop(0.8, 'rgba(241, 248, 255, 0.34)');
  frost.addColorStop(1, 'rgba(255, 255, 255, 0.0)');
  ctx.fillStyle = frost;
  ctx.fillRect(0, bandY, size, bandH);

  // Delicate etched horizontal pinstripes
  ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
  ctx.fillRect(0, bandY + Math.round(bandH * 0.22), size, 2);
  ctx.fillRect(0, bandY + Math.round(bandH * 0.5), size, 3);
  ctx.fillRect(0, bandY + Math.round(bandH * 0.78), size, 2);

  // Subtle vertical bevel sheen along left & right edges
  const leftEdge = ctx.createLinearGradient(0, 0, 26, 0);
  leftEdge.addColorStop(0, 'rgba(224, 247, 255, 0.45)');
  leftEdge.addColorStop(1, 'rgba(224, 247, 255, 0)');
  ctx.fillStyle = leftEdge;
  ctx.fillRect(0, 0, 26, size);

  const rightEdge = ctx.createLinearGradient(size - 26, 0, size, 0);
  rightEdge.addColorStop(0, 'rgba(224, 247, 255, 0)');
  rightEdge.addColorStop(1, 'rgba(224, 247, 255, 0.45)');
  ctx.fillStyle = rightEdge;
  ctx.fillRect(size - 26, 0, 26, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createMaterials() {
  const plasterBack = createPlasterWallTextures();
  plasterBack.map.repeat.set(3, 1.5);
  plasterBack.bumpMap.repeat.set(3, 1.5);

  const plasterSide = createPlasterWallTextures();
  plasterSide.map.repeat.set(2.5, 1.5);
  plasterSide.bumpMap.repeat.set(2.5, 1.5);

  const floorTex = createTerrazzoFloorTextures();
  const oakTex = createOakWoodTexture();
  const leatherTex = createRibbedLeatherTextures();
  const glassSheenTex = createLuxuryGlassSheenTexture();

  return {
    concreteWallBack: new THREE.MeshStandardMaterial({
      map: plasterBack.map,
      bumpMap: plasterBack.bumpMap,
      bumpScale: 0.008,
      roughness: 0.82,
      metalness: 0.02,
    }),
    concreteWallSide: new THREE.MeshStandardMaterial({
      map: plasterSide.map,
      bumpMap: plasterSide.bumpMap,
      bumpScale: 0.008,
      roughness: 0.82,
      metalness: 0.02,
    }),
    floor: new THREE.MeshStandardMaterial({
      map: floorTex.map,
      roughnessMap: floorTex.roughnessMap,
      roughness: 0.42,
      metalness: 0.04,
    }),
    oakWood: new THREE.MeshStandardMaterial({
      map: oakTex,
      roughness: 0.56,
      metalness: 0.04,
    }),
    chrome: new THREE.MeshStandardMaterial({
      color: 0xe6ebf2,
      metalness: 0.9,
      roughness: 0.15,
    }),
    deskTop: new THREE.MeshStandardMaterial({
      color: 0xf3f6fa,
      roughness: 0.38,
      metalness: 0.05,
    }),
    deskEdge: new THREE.MeshStandardMaterial({
      color: 0xd4a373,
      roughness: 0.52,
      metalness: 0.05,
    }),
    coveSlate: new THREE.MeshStandardMaterial({
      color: 0x2b3646,
      roughness: 0.55,
      metalness: 0.18,
    }),
    matteBlack: new THREE.MeshStandardMaterial({
      color: 0x1e2530,
      roughness: 0.62,
      metalness: 0.14,
    }),
    darkMetal: new THREE.MeshStandardMaterial({
      color: 0x3b4454,
      roughness: 0.4,
      metalness: 0.68,
    }),
    leather: new THREE.MeshStandardMaterial({
      map: leatherTex.map,
      bumpMap: leatherTex.bumpMap,
      bumpScale: 0.022,
      roughness: 0.52,
      metalness: 0.06,
    }),
    luminousCeiling: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xf9fcff,
      emissiveIntensity: 1.15,
      roughness: 0.22,
      metalness: 0.0,
    }),
    downlightGlow: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xecfeff,
      emissiveIntensity: 1.5,
      roughness: 0.2,
    }),
    ceramicWhite: new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.28,
      metalness: 0.04,
    }),
    soilDark: new THREE.MeshStandardMaterial({
      color: 0x3f2e21,
      roughness: 0.92,
      metalness: 0.0,
    }),
    leafDark: new THREE.MeshStandardMaterial({
      color: 0x15803d,
      roughness: 0.68,
      metalness: 0.02,
    }),
    leafMid: new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      roughness: 0.62,
      metalness: 0.02,
    }),
    leafLight: new THREE.MeshStandardMaterial({
      color: 0x4ade80,
      roughness: 0.58,
      metalness: 0.02,
    }),
    champagneGold: new THREE.MeshStandardMaterial({
      color: 0xd9b87a,
      metalness: 0.88,
      roughness: 0.22,
    }),
    luxuryGlass: new THREE.MeshPhysicalMaterial({
      color: 0xeef9ff,
      transparent: true,
      opacity: 0.2,
      roughness: 0.03,
      metalness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      ior: 1.52,
      reflectivity: 1.0,
      specularIntensity: 1.0,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    luxuryGlassEdge: new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      emissive: 0x7dd3fc,
      emissiveIntensity: 0.16,
      transparent: true,
      opacity: 0.48,
      roughness: 0.06,
      metalness: 0.1,
      depthWrite: false,
    }),
    luxuryGlassSheen: new THREE.MeshBasicMaterial({
      map: glassSheenTex,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  };
}
