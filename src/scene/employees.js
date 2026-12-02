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

const CHIBI_HAIR_COLORS = [
  0x7c2d12, // Nâu đỏ hạt dẻ
  0xfacc15, // Vàng nắng
  0x1e293b, // Xanh đen than
  0xf472b6, // Hồng anh đào
  0x38bdf8, // Xanh dương băng
  0x451a03, // Nâu socola
  0xa855f7, // Tím oải hương
  0xfb923c, // Cam san hô
  0xe2e8f0, // Bạch kim bạc
  0x10b981, // Xanh ngọc
  0x9f1239, // Đỏ rượu vang
  0xb45309, // Nâu mật ong
];

const CHIBI_EYE_COLORS = [
  0x7f1d1d, // Nâu đỏ
  0xb45309, // Hổ phách
  0x1d4ed8, // Xanh lam
  0x6d28d9, // Tím
  0x047857, // Xanh ngọc
  0xbe185d, // Hồng đậm
];

/**
 * Stylized seated 3D AI Agent employee positioned in local workstation coordinates.
 */
export function createStylizedEmployee(empSpec, deptColorHex) {
  const group = new THREE.Group();
  const stIdx = empSpec.stationIndex || 0;
  const phase = stIdx * 0.85;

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
  const hairColorHex = CHIBI_HAIR_COLORS[stIdx % CHIBI_HAIR_COLORS.length];
  const hairMat = new THREE.MeshStandardMaterial({
    color: hairColorHex,
    roughness: 0.68,
    metalness: 0.06,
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

  const legs = [];
  for (const sx of [-0.085, 0.085]) {
    const hipPivot = new THREE.Group();
    hipPivot.position.set(sx, 0.53, 0.63);
    hipPivot.rotation.x = Math.PI / 2; // seated default

    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.056, 0.2, 6, 10), pantsMat);
    thigh.position.set(0, -0.14, 0);
    thigh.castShadow = true;
    hipPivot.add(thigh);

    const kneePivot = new THREE.Group();
    kneePivot.position.set(0, -0.26, 0);
    kneePivot.rotation.x = -Math.PI / 2; // seated default

    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.046, 0.22, 6, 10), pantsMat);
    shin.position.set(0, -0.13, 0);
    shin.castShadow = true;
    kneePivot.add(shin);

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.055, 0.16), pantsMat);
    shoe.position.set(0, -0.25, -0.04);
    shoe.castShadow = true;
    kneePivot.add(shoe);

    hipPivot.add(kneePivot);
    group.add(hipPivot);
    legs.push({ hipPivot, kneePivot });
  }

  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, 0.56, 0.64);
  torsoGroup.rotation.x = -0.06;

  // Compact Chibi torso (pear-shaped cute proportions)
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.155, 0.27, 14), shirtMat);
  torso.position.y = 0.135;
  torso.scale.set(1.12, 1, 0.78);
  torso.castShadow = true;
  torsoGroup.add(torso);

  const lanyard = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.065, 0.014), badgeMat);
  lanyard.position.set(0.055, 0.18, -0.105);
  torsoGroup.add(lanyard);

  // Oversized Chibi Head (~1:1 with body) + Big Eyes & Rosy Cheeks
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.27, -0.01);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.05, 0.04, 10), skinMat);
  neck.position.y = 0.015;
  headGroup.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.215, 22, 18), skinMat);
  head.position.y = 0.22;
  head.scale.set(1.06, 0.96, 1.0);
  head.castShadow = true;
  headGroup.add(head);

  // Chibi Eyes (varied styles & iris colors) + Eyebrows + Catchlights + Blush Cheeks + Varied Mouth
  const faceStyle = stIdx % 6;
  const irisColorHex = CHIBI_EYE_COLORS[stIdx % CHIBI_EYE_COLORS.length];
  const eyeMat = new THREE.MeshStandardMaterial({ color: irisColorHex, roughness: 0.18, metalness: 0.18 });
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
  const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const browMat = new THREE.MeshBasicMaterial({ color: hairColorHex });
  const blushMat = new THREE.MeshBasicMaterial({
    color: faceStyle === 3 ? 0xf43f5e : 0xfb7185,
    transparent: true,
    opacity: faceStyle === 3 || faceStyle === 4 ? 0.68 : 0.45,
  });
  const eyes = [];
  const glints = [];

  for (let side = 0; side < 2; side++) {
    const ex = side === 0 ? -0.072 : 0.072;
    const sideSign = side === 0 ? -1 : 1;

    // Eyebrows with personality tilt
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.009, 0.01), browMat);
    const browTilt =
      faceStyle === 0 || faceStyle === 5
        ? sideSign * -0.18 // determined / energetic
        : faceStyle === 3
          ? sideSign * 0.2 // sweet / cute
          : faceStyle === 2
            ? 0 // calm / cool
            : sideSign * 0.08;
    brow.rotation.z = browTilt;
    brow.position.set(ex, 0.258, -0.201);
    headGroup.add(brow);

    // Wink (faceStyle 1, right eye closed) or Happy squint (faceStyle 3)
    const isClosedArc = (faceStyle === 1 && side === 1) || faceStyle === 3;
    if (isClosedArc) {
      const arcEye = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.0055, 8, 12, Math.PI), pupilMat);
      arcEye.position.set(ex, 0.212, -0.205);
      headGroup.add(arcEye);
    } else {
      const eyeScaleY = faceStyle === 2 ? 0.82 : faceStyle === 4 ? 1.28 : 1.15;
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10), eyeMat);
      eye.scale.set(0.88, eyeScaleY, 0.52);
      eye.position.set(ex, 0.215, -0.197);
      eye.userData.baseScaleY = eyeScaleY;
      headGroup.add(eye);
      eyes.push(eye);

      // Dark pupil center
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.015, 10, 8), pupilMat);
      pupil.scale.set(0.9, 1.05, 0.45);
      pupil.position.set(ex, 0.215, -0.209);
      headGroup.add(pupil);

      // Upper eyelid for Cool look (faceStyle 2)
      if (faceStyle === 2) {
        const lid = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.016, 0.018), skinMat);
        lid.position.set(ex, 0.236, -0.206);
        headGroup.add(lid);
      }

      // Main + secondary anime catchlights
      const glint = new THREE.Mesh(new THREE.SphereGeometry(0.0095, 8, 8), glintMat);
      glint.position.set(ex + 0.009, 0.229, -0.213);
      headGroup.add(glint);
      glints.push(glint);

      const glint2 = new THREE.Mesh(new THREE.SphereGeometry(0.0048, 6, 6), glintMat);
      glint2.position.set(ex - 0.009, 0.203, -0.212);
      headGroup.add(glint2);
      glints.push(glint2);
    }

    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.027, 10, 8), blushMat);
    cheek.scale.set(1.25, 0.7, 0.35);
    cheek.position.set(ex * 1.48, 0.175, -0.186);
    headGroup.add(cheek);
  }

  // Varied mouth shapes
  const mouthMat = new THREE.MeshBasicMaterial({ color: faceStyle === 0 || faceStyle === 1 ? 0xe11d48 : 0xbe123c });
  let mouth;
  if (faceStyle === 0 || faceStyle === 1) {
    // Cheerful open smile (D-shape)
    mouth = new THREE.Mesh(new THREE.CircleGeometry(0.022, 12, Math.PI, Math.PI), mouthMat);
    mouth.rotation.y = Math.PI;
    mouth.position.set(0, 0.172, -0.209);
  } else if (faceStyle === 4) {
    // Cute 'o' mouth
    mouth = new THREE.Mesh(new THREE.TorusGeometry(0.012, 0.0048, 8, 12), mouthMat);
    mouth.position.set(0, 0.165, -0.207);
  } else if (faceStyle === 2) {
    // Calm slight smirk
    mouth = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.006, 0.006), mouthMat);
    mouth.rotation.z = 0.08;
    mouth.position.set(0, 0.165, -0.207);
  } else if (faceStyle === 3) {
    // Cat smile ':3'
    mouth = new THREE.Group();
    for (const mx of [-0.011, 0.011]) {
      const mArc = new THREE.Mesh(new THREE.TorusGeometry(0.012, 0.0045, 8, 10, Math.PI), mouthMat);
      mArc.rotation.z = Math.PI;
      mArc.position.x = mx;
      mouth.add(mArc);
    }
    mouth.position.set(0, 0.166, -0.206);
  } else {
    // Classic happy smile arc
    mouth = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.0055, 8, 12, Math.PI), mouthMat);
    mouth.rotation.z = Math.PI;
    mouth.position.set(0, 0.165, -0.205);
  }
  headGroup.add(mouth);

  // Floating 3D Mood / Expression Emoji Sprite above Chibi head
  const moodCanvas = document.createElement('canvas');
  moodCanvas.width = 96;
  moodCanvas.height = 96;
  const moodCtx = moodCanvas.getContext('2d');
  const moodTex = new THREE.CanvasTexture(moodCanvas);
  moodTex.colorSpace = THREE.SRGBColorSpace;
  const moodSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: moodTex, transparent: true, depthWrite: false }));
  moodSprite.position.set(0, 0.56, 0);
  moodSprite.scale.set(0.28, 0.28, 1);
  moodSprite.visible = false;
  headGroup.add(moodSprite);
  let lastMood = '';
  const setMood = (emoji) => {
    if (!emoji) { moodSprite.visible = false; return; }
    moodSprite.visible = true;
    if (emoji === lastMood) return;
    lastMood = emoji;
    moodCtx.clearRect(0, 0, 96, 96);
    moodCtx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    moodCtx.beginPath();
    moodCtx.arc(48, 48, 40, 0, Math.PI * 2);
    moodCtx.fill();
    moodCtx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
    moodCtx.lineWidth = 4;
    moodCtx.stroke();
    moodCtx.font = '46px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
    moodCtx.textAlign = 'center';
    moodCtx.textBaseline = 'middle';
    moodCtx.fillText(emoji, 48, 51);
    moodTex.needsUpdate = true;
  };

  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.232, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.62),
    hairMat
  );
  hairCap.position.set(0, 0.238, 0.014);
  hairCap.scale.set(1.07, 0.98, 1.03);
  hairCap.rotation.x = 0.22;
  headGroup.add(hairCap);

  // Anime Chibi bangs (front hair strands)
  const bangCount = stIdx % 2 === 0 ? 5 : 4;
  for (let b = 0; b < bangCount; b++) {
    const frac = bangCount === 1 ? 0 : b / (bangCount - 1) - 0.5;
    const strand = new THREE.Mesh(new THREE.ConeGeometry(0.044, 0.13, 6), hairMat);
    strand.position.set(frac * 0.26, 0.315 - Math.abs(frac) * 0.03, -0.178 + Math.abs(frac) * 0.04);
    strand.rotation.x = Math.PI - 0.34;
    strand.rotation.z = frac * -0.45;
    strand.scale.set(1.05, 1, 0.45);
    headGroup.add(strand);
  }

  // Side locks framing face
  for (const sx of [-0.195, 0.195]) {
    const sideLock = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.19, 6), hairMat);
    sideLock.position.set(sx, 0.185, -0.075);
    sideLock.rotation.x = Math.PI - 0.12;
    sideLock.rotation.z = sx < 0 ? 0.12 : -0.12;
    sideLock.scale.set(0.85, 1, 0.65);
    headGroup.add(sideLock);
  }

  const hairVariant = stIdx % 5;
  if (empSpec.hair === 'bob' || hairVariant === 1) {
    const backHair = new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.26, 0.17), hairMat);
    backHair.position.set(0, 0.14, 0.12);
    headGroup.add(backHair);
  }
  if (empSpec.hair === 'bun' || hairVariant === 2) {
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.092, 12, 12), hairMat);
    bun.position.set(0, 0.34, 0.2);
    headGroup.add(bun);
  }
  if (hairVariant === 0) {
    // Spiky anime crown + ahoge
    for (let s = -1; s <= 1; s++) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.16, 6), hairMat);
      spike.position.set(s * 0.095, 0.46, 0.02);
      spike.rotation.z = s * -0.35;
      spike.rotation.x = -0.18;
      headGroup.add(spike);
    }
  } else if (hairVariant === 3) {
    // Twin-tails + cute ribbon clips
    const clipMat = new THREE.MeshStandardMaterial({ color: deptColorHex, roughness: 0.4 });
    for (const sx of [-0.24, 0.24]) {
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.24, 8), hairMat);
      tail.position.set(sx, 0.19, 0.08);
      tail.rotation.z = sx < 0 ? 0.28 : -0.28;
      tail.rotation.x = Math.PI + 0.12;
      headGroup.add(tail);
      const bow = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.025, 0.025), clipMat);
      bow.position.set(sx * 0.88, 0.29, 0.06);
      headGroup.add(bow);
    }
  } else if (hairVariant === 4) {
    // Cute single side ribbon / ahoge curl
    const ahoge = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 6, 10, Math.PI * 1.3), hairMat);
    ahoge.position.set(0.02, 0.455, 0);
    ahoge.rotation.z = 0.5;
    headGroup.add(ahoge);
    const clip = new THREE.Mesh(
      new THREE.BoxGeometry(0.048, 0.024, 0.018),
      new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.35 })
    );
    clip.position.set(-0.14, 0.34, -0.13);
    clip.rotation.z = 0.35;
    headGroup.add(clip);
  }

  if (empSpec.glasses) {
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2, metalness: 0.6 });
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.044, 0.018), glassMat);
    frame.position.set(0, 0.22, -0.212);
    headGroup.add(frame);
  }

  if (empSpec.headset) {
    const bandMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.5 });
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.235, 0.018, 8, 22, Math.PI), bandMat);
    band.position.set(0, 0.24, 0);
    headGroup.add(band);

    for (const ex of [-0.23, 0.23]) {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.036, 12), bandMat);
      cup.rotation.z = Math.PI / 2;
      cup.position.set(ex, 0.215, 0);
      headGroup.add(cup);
    }
  }

  torsoGroup.add(headGroup);

  const buildArm = (sideSign) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(sideSign * 0.165, 0.235, 0);

    const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.11, 6, 8), shirtMat);
    upperArm.position.set(0, -0.065, -0.045);
    upperArm.rotation.x = 0.55;
    upperArm.castShadow = true;
    shoulder.add(upperArm);

    const forearmPivot = new THREE.Group();
    forearmPivot.position.set(0, -0.125, -0.095);

    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.13, 6, 8), skinMat);
    forearm.rotation.x = Math.PI / 2 - 0.12;
    forearm.position.set(-sideSign * 0.02, -0.01, -0.085);
    forearm.castShadow = true;
    forearmPivot.add(forearm);

    shoulder.add(forearmPivot);
    torsoGroup.add(shoulder);
    return forearmPivot;
  };

  const leftForearm = buildArm(-1);
  const rightForearm = buildArm(1);

  // Cute Coffee Mug in right hand for break-time sipping
  const coffeeMug = new THREE.Group();
  const mugCup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.03, 0.068, 12),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.35 })
  );
  const mugCoffee = new THREE.Mesh(
    new THREE.CylinderGeometry(0.031, 0.031, 0.01, 12),
    new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.2 })
  );
  mugCoffee.position.y = 0.03;
  coffeeMug.add(mugCup, mugCoffee);
  coffeeMug.position.set(-0.02, 0.02, -0.16);
  coffeeMug.visible = false;
  rightForearm.add(coffeeMug);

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
    legs,
    shirtMat,
    pantsMat,
    badgeMat,
    eyes,
    glints,
    mouth,
    coffeeMug,
    moodSprite,
    setMood,
    relaxKind: ['stretch', 'coffee', 'music', 'happy'][empSpec.stationIndex % 4],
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
  let breakMode = false;
  let breakElapsed = 0;

  const COFFEE_SPOTS = [
    { x: 0.78, z: 5.75, yaw: Math.PI, emoji: '☕' },
    { x: 1.28, z: 5.72, yaw: Math.PI, emoji: '☕' },
    { x: 1.82, z: 5.74, yaw: Math.PI, emoji: '🥤' },
    { x: 2.35, z: 5.78, yaw: Math.PI, emoji: '☕' },
    { x: 2.78, z: 5.78, yaw: Math.PI, emoji: '💧' },
  ];
  const CHAT_CLUSTERS = [
    { cx: -2.15, cz: 4.85 },
    { cx: -0.45, cz: 5.15 },
    { cx: 1.35, cz: 4.55 },
    { cx: 3.15, cz: 4.85 },
  ];
  const DOOR_SPOTS = [
    { x: 7.25, z: 1.45, yaw: -Math.PI / 2 },
    { x: 7.45, z: 2.15, yaw: -Math.PI / 2 },
    { x: 8.10, z: 1.80, yaw: -Math.PI / 2 },
  ];
  const _tmpLocal = new THREE.Vector3();
  const _tmpSeatWorld = new THREE.Vector3();

  function getSeatWorldPos(rig) {
    if (rig.seatPivot) {
      return _tmpSeatWorld.copy(rig.seatPivot.position);
    }
    const idx = rig.empSpec.stationIndex;
    return _tmpSeatWorld.copy(stationWorldPositions[idx] || new THREE.Vector3());
  }

  function buildPathTo(fromX, fromZ, toX, toZ, isBackRow, toDesk = false) {
    const pts = [];
    if (!toDesk) {
      if (isBackRow && fromZ < 0.8) {
        const sideX = fromX < 0 ? -6.75 : 6.75;
        pts.push({ x: fromX, z: fromZ + 0.45 });
        pts.push({ x: sideX, z: fromZ + 0.45 });
        pts.push({ x: sideX, z: 3.65 });
      } else if (fromZ < 3.4) {
        pts.push({ x: fromX, z: 3.65 });
      }
      pts.push({ x: toX, z: toZ });
    } else {
      if (fromZ > 3.9 && toZ < 3.4) {
        const sideX = toX < 0 ? -6.75 : 6.75;
        pts.push({ x: isBackRow ? sideX : toX, z: 3.65 });
      }
      if (isBackRow) {
        const sideX = toX < 0 ? -6.75 : 6.75;
        pts.push({ x: sideX, z: toZ + 0.45 });
        pts.push({ x: toX, z: toZ + 0.45 });
      }
      pts.push({ x: toX, z: toZ });
    }
    return pts;
  }

  function initRoam(rig) {
    if (rig.roam) return rig.roam;
    const seatPos = getSeatWorldPos(rig);
    rig.roam = {
      active: false,
      state: 'seated', // 'seated' | 'to_bar' | 'at_bar' | 'to_lounge' | 'chatting' | 'to_door' | 'at_door' | 'returning'
      wx: seatPos.x,
      wz: seatPos.z,
      wyaw: rig.seatPivot ? rig.seatPivot.rotation.y : 0,
      waypoints: [],
      timer: 0,
      hasDrink: false,
      drinkEmoji: '☕',
      targetYaw: 0,
      walkCycle: rig.phase,
    };
    return rig.roam;
  }

  function assignBarTrip(rig) {
    const roam = initRoam(rig);
    const idx = rig.empSpec.stationIndex;
    const spot = COFFEE_SPOTS[(idx + Math.floor(breakElapsed)) % COFFEE_SPOTS.length];
    const isBackRow = roam.wz < 0.5;
    roam.waypoints = buildPathTo(roam.wx, roam.wz, spot.x, spot.z, isBackRow, false);
    roam.targetYaw = spot.yaw;
    roam.drinkEmoji = spot.emoji;
    roam.state = 'to_bar';
    roam.active = true;
  }

  function assignNextBreakActivity(rig) {
    const roam = initRoam(rig);
    const idx = rig.empSpec.stationIndex;
    // Some agents occasionally walk to the glass entry door ("đi ra đi vào"), others gather in lounge clusters
    const goDoor = (idx % 5 === 0) && Math.sin(breakElapsed * 0.7 + idx) > 0.1;
    if (goDoor) {
      const dSpot = DOOR_SPOTS[idx % DOOR_SPOTS.length];
      roam.waypoints = [{ x: 4.5, z: 3.65 }, { x: dSpot.x, z: dSpot.z }];
      roam.targetYaw = dSpot.yaw;
      roam.state = 'to_door';
    } else {
      const clusterIdx = (idx + Math.floor(breakElapsed * 0.12)) % CHAT_CLUSTERS.length;
      const cl = CHAT_CLUSTERS[clusterIdx];
      const slotAngle = ((idx % 4) / 4) * Math.PI * 2 + 0.35;
      const r = 0.58 + (idx % 2) * 0.16;
      const tx = cl.cx + Math.cos(slotAngle) * r;
      const tz = cl.cz + Math.sin(slotAngle) * r;
      roam.waypoints = [{ x: tx, z: tz }];
      roam.targetYaw = Math.atan2(-(cl.cx - tx), -(cl.cz - tz));
      roam.state = 'to_lounge';
    }
  }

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

  function setBreakMode(isBreak) {
    const next = Boolean(isBreak);
    if (next === breakMode) return;
    breakMode = next;
    if (breakMode) {
      meetingMode = false;
      breakElapsed = 0;
      for (const rig of employeeRigs) {
        const roam = initRoam(rig);
        const seatPos = getSeatWorldPos(rig);
        if (!roam.active) {
          roam.wx = seatPos.x;
          roam.wz = seatPos.z;
          roam.wyaw = rig.seatPivot ? rig.seatPivot.rotation.y : 0;
        }
        roam.hasDrink = false;
        roam.state = 'wait_start';
        roam.timer = rig.empSpec.stationIndex * 0.14;
      }
    } else {
      for (const rig of employeeRigs) {
        const roam = initRoam(rig);
        if (roam.active) {
          const seatPos = getSeatWorldPos(rig);
          const isBackRow = seatPos.z < 0.5;
          roam.waypoints = buildPathTo(roam.wx, roam.wz, seatPos.x, seatPos.z, isBackRow, true);
          roam.targetYaw = rig.seatPivot ? rig.seatPivot.rotation.y : 0;
          roam.state = 'returning';
        } else {
          roam.state = 'seated';
        }
      }
    }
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

  function update(elapsed, simState, agentState, delta = 0.016) {
    const dt = Math.min(0.08, Math.max(0.001, delta || 0.016));
    if (breakMode) breakElapsed += dt;
    const activeIdx = simState.stageIndex;
    const activeDept = simState.currentDept;
    const speakingStations = new Set((agentState?.activeBubbles || []).map((b) => b.stationIndex));

    // 1. Animate all 18 Chibi AI Agent employees (seated work, meeting, micro-break, or break roaming)
    for (const rig of employeeRigs) {
      const roam = initRoam(rig);
      const isTeamActive = rig.empSpec.deptId === activeDept.id;
      const isSpeaking = speakingStations.has(rig.empSpec.stationIndex);
      const microBreak =
        !breakMode && !isTeamActive && !isSpeaking && Math.sin(elapsed * 0.28 + rig.phase * 2.1) > 0.65;
      const isRelaxing = !meetingMode && (breakMode || simState?.paused || microBreak);
      const speedMul = meetingMode ? 0.75 : isRelaxing ? 0.95 : isTeamActive ? 2.4 : 1.0;
      const t = elapsed * speedMul + rig.phase;

      // Reset roaming immediately if entering meetingMode
      if (meetingMode && roam.active) {
        roam.active = false;
        roam.state = 'seated';
      }

      // Break-mode roaming state machine (walk to coffee bar, get drink, chat/laugh, walk by door, return)
      let isWalking = false;
      if (!meetingMode) {
        if (breakMode && roam.state === 'wait_start') {
          roam.timer -= dt;
          if (roam.timer <= 0) {
            assignBarTrip(rig);
          }
        }

        if (roam.active) {
          if (roam.waypoints.length > 0) {
            isWalking = true;
            const wp = roam.waypoints[0];
            const dx = wp.x - roam.wx;
            const dz = wp.z - roam.wz;
            const dist = Math.hypot(dx, dz);
            const speed = 1.48;
            if (dist <= speed * dt + 0.04) {
              roam.wx = wp.x;
              roam.wz = wp.z;
              roam.waypoints.shift();
              if (roam.waypoints.length === 0) {
                if (roam.state === 'to_bar') {
                  roam.state = 'at_bar';
                  roam.timer = 2.8 + (rig.empSpec.stationIndex % 3) * 0.7;
                } else if (roam.state === 'to_lounge') {
                  roam.state = 'chatting';
                  roam.timer = 6.5 + (rig.empSpec.stationIndex % 4) * 1.4;
                } else if (roam.state === 'to_door') {
                  roam.state = 'at_door';
                  roam.timer = 2.6 + (rig.empSpec.stationIndex % 2) * 1.1;
                } else if (roam.state === 'returning') {
                  roam.active = false;
                  roam.state = 'seated';
                  roam.hasDrink = false;
                }
              }
            } else {
              roam.wx += (dx / dist) * speed * dt;
              roam.wz += (dz / dist) * speed * dt;
              const desiredYaw = Math.atan2(-dx, -dz);
              const dYaw = ((desiredYaw - roam.wyaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
              roam.wyaw += dYaw * Math.min(1, dt * 9);
              roam.walkCycle += dt * 10.5;
            }
          } else {
            // Standing at destination (Coffee Bar, Lounge Chat Cluster, or Glass Door)
            const dYaw = ((roam.targetYaw - roam.wyaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
            roam.wyaw += dYaw * Math.min(1, dt * 6);
            roam.timer -= dt;
            if (roam.state === 'at_bar') {
              if (roam.timer < 2.0) roam.hasDrink = true;
              if (roam.timer <= 0) assignNextBreakActivity(rig);
            } else if (roam.state === 'chatting' || roam.state === 'at_door') {
              if (roam.timer <= 0) {
                if (roam.state === 'at_door' || Math.sin(elapsed + rig.phase) > 0.25) {
                  assignBarTrip(rig);
                } else {
                  assignNextBreakActivity(rig);
                }
              }
            }
          }
        }
      }

      // Apply world position & leg posture (standing/walking vs seated)
      if (roam.active && rig.seatPivot) {
        _tmpLocal.set(roam.wx, 0, roam.wz);
        rig.seatPivot.worldToLocal(_tmpLocal);
        const localYaw = roam.wyaw - rig.seatPivot.rotation.y;
        rig.group.rotation.y = localYaw;
        rig.group.position.set(
          _tmpLocal.x - Math.sin(localYaw) * 0.63,
          isWalking ? Math.abs(Math.sin(roam.walkCycle)) * 0.028 : 0,
          _tmpLocal.z - Math.cos(localYaw) * 0.63
        );
        if (rig.legs) {
          if (isWalking) {
            const swing = Math.sin(roam.walkCycle) * 0.56;
            rig.legs[0].hipPivot.rotation.x = swing;
            rig.legs[0].kneePivot.rotation.x = -Math.max(0, -swing) * 0.45;
            rig.legs[1].hipPivot.rotation.x = -swing;
            rig.legs[1].kneePivot.rotation.x = -Math.max(0, swing) * 0.45;
          } else {
            for (const leg of rig.legs) {
              leg.hipPivot.rotation.x = 0;
              leg.kneePivot.rotation.x = 0;
            }
          }
        }
      } else {
        rig.group.position.set(0, 0, -0.65);
        rig.group.rotation.y = 0;
        if (rig.legs) {
          for (const leg of rig.legs) {
            leg.hipPivot.rotation.x = Math.PI / 2;
            leg.kneePivot.rotation.x = -Math.PI / 2;
          }
        }
      }

      // Natural eye blink & expressive mouth
      const isLaughing = roam.active && roam.state === 'chatting';
      const blinkCycle = (elapsed * 0.9 + rig.phase * 1.7) % 4.2;
      const blinkMul =
        blinkCycle < 0.14
          ? 0.12
          : isLaughing
            ? 0.55 + Math.sin(elapsed * 6 + rig.phase) * 0.12
            : isRelaxing && rig.relaxKind === 'happy'
              ? 0.72
              : 1.0;
      if (rig.eyes) {
        for (const eye of rig.eyes) {
          const baseY = eye.userData?.baseScaleY || 1.15;
          eye.scale.y = baseY * blinkMul;
        }
      }
      if (rig.glints) {
        for (const gl of rig.glints) gl.visible = blinkMul > 0.3;
      }
      if (rig.mouth) {
        rig.mouth.scale.set(
          isLaughing
            ? 1.35 + Math.sin(elapsed * 9 + rig.phase) * 0.25
            : isSpeaking
              ? 1.25 + Math.sin(elapsed * 12 + rig.phase) * 0.25
              : isRelaxing
                ? 1.2
                : 0.95,
          isLaughing
            ? 1.5 + Math.abs(Math.sin(elapsed * 8 + rig.phase)) * 0.55
            : isSpeaking
              ? 1.45 + Math.abs(Math.sin(elapsed * 10 + rig.phase)) * 0.6
              : isRelaxing
                ? 1.15
                : 0.85,
          1
        );
      }

      if (rig.coffeeMug) rig.coffeeMug.visible = roam.active ? roam.hasDrink : false;
      rig.headGroup.rotation.z = 0;

      if (meetingMode) {
        // Executive meeting posture: relaxed lean, deliberate speaking gestures
        rig.torsoGroup.rotation.x = -0.02 + Math.sin(t * 1.1) * 0.022;
        rig.leftForearm.rotation.x = isSpeaking ? -0.22 + Math.sin(t * 4.2) * 0.14 : -0.14;
        rig.rightForearm.rotation.x = isSpeaking ? -0.26 + Math.cos(t * 4.5) * 0.16 : -0.12;
        rig.headGroup.rotation.x = isSpeaking ? -0.05 : Math.sin(elapsed * 0.4 + rig.phase) * 0.05;
        rig.headGroup.rotation.y = isSpeaking
          ? Math.sin(elapsed * 3.2 + rig.phase) * 0.25
          : Math.sin(elapsed * 0.55 + rig.phase) * 0.16;
        if (rig.moodSprite) {
          if (isSpeaking) {
            rig.setMood('💡');
            rig.moodSprite.visible = true;
            rig.moodSprite.position.y = 0.26 + Math.sin(elapsed * 4 + rig.phase) * 0.02;
          } else {
            rig.moodSprite.visible = false;
          }
        }
      } else if (roam.active) {
        // Roaming Break Animations: walking, getting coffee/water, chatting & laughing in lounge
        if (isWalking) {
          const armSwing = Math.sin(roam.walkCycle) * 0.45;
          rig.torsoGroup.rotation.x = -0.06;
          rig.leftForearm.rotation.x = -armSwing;
          rig.rightForearm.rotation.x = roam.hasDrink ? -0.52 : armSwing;
          rig.headGroup.rotation.x = 0.02;
          rig.headGroup.rotation.y = Math.sin(elapsed * 1.4 + rig.phase) * 0.12;
          rig.setMood?.(roam.state === 'returning' ? '💼' : roam.hasDrink ? roam.drinkEmoji : '🚶');
        } else if (roam.state === 'at_bar') {
          rig.torsoGroup.rotation.x = -0.05 + Math.sin(elapsed * 3 + rig.phase) * 0.02;
          rig.leftForearm.rotation.x = -0.12;
          rig.rightForearm.rotation.x = -0.78 + Math.sin(elapsed * 4.2 + rig.phase) * 0.14;
          rig.headGroup.rotation.x = -0.06;
          rig.headGroup.rotation.y = Math.sin(elapsed * 1.2 + rig.phase) * 0.15;
          rig.setMood?.(roam.drinkEmoji);
        } else if (roam.state === 'at_door') {
          rig.torsoGroup.rotation.x = 0.03;
          rig.leftForearm.rotation.x = -0.85 + Math.sin(elapsed * 5.2 + rig.phase) * 0.25;
          rig.rightForearm.rotation.x = roam.hasDrink ? -0.55 : -0.1;
          rig.headGroup.rotation.x = -0.04;
          rig.headGroup.rotation.y = Math.sin(elapsed * 1.5 + rig.phase) * 0.28;
          rig.setMood?.('👋');
        } else {
          // Chatting & laughing together with drinks
          const laughEmojis = ['😄', '😂', '💬', roam.drinkEmoji, '🎵', '✨'];
          const emoIdx = Math.floor(elapsed * 0.45 + rig.empSpec.stationIndex) % laughEmojis.length;
          rig.torsoGroup.rotation.x = -0.03 + Math.abs(Math.sin(elapsed * 4.2 + rig.phase)) * 0.05;
          rig.leftForearm.rotation.x = -0.28 + Math.sin(elapsed * 5.2 + rig.phase) * 0.22;
          rig.rightForearm.rotation.x = roam.hasDrink
            ? -0.52 - Math.max(0, Math.sin(elapsed * 1.8 + rig.phase)) * 0.28
            : -0.25 + Math.cos(elapsed * 4.8 + rig.phase) * 0.2;
          rig.headGroup.rotation.z = Math.sin(elapsed * 3.4 + rig.phase) * 0.12;
          rig.headGroup.rotation.x = -0.04 + Math.sin(elapsed * 6.5 + rig.phase) * 0.05;
          rig.headGroup.rotation.y = Math.sin(elapsed * 2.1 + rig.phase) * 0.24;
          rig.setMood?.(laughEmojis[emoIdx]);
        }
        if (rig.moodSprite) {
          rig.moodSprite.visible = true;
          rig.moodSprite.position.y = 0.56 + Math.sin(elapsed * 3.4 + rig.phase) * 0.028;
        }
      } else if (isRelaxing) {
        // Seated Micro-break / Paused Relax animations
        if (rig.relaxKind === 'stretch') {
          const stretchWave = 0.5 + 0.5 * Math.sin(elapsed * 1.6 + rig.phase);
          rig.torsoGroup.rotation.x = 0.08 * stretchWave;
          rig.leftForearm.rotation.x = -1.15 * stretchWave;
          rig.rightForearm.rotation.x = -1.15 * stretchWave;
          rig.headGroup.rotation.x = -0.18 * stretchWave;
          rig.headGroup.rotation.y = Math.sin(elapsed * 0.8 + rig.phase) * 0.14;
          rig.setMood?.('🙆');
        } else if (rig.relaxKind === 'coffee') {
          if (rig.coffeeMug) rig.coffeeMug.visible = true;
          const sipWave = 0.5 + 0.5 * Math.sin(elapsed * 1.9 + rig.phase);
          rig.torsoGroup.rotation.x = -0.04 + Math.sin(t * 1.0) * 0.02;
          rig.leftForearm.rotation.x = -0.08;
          rig.rightForearm.rotation.x = -0.45 - 0.35 * sipWave;
          rig.headGroup.rotation.x = -0.06 + 0.08 * sipWave;
          rig.headGroup.rotation.y = Math.sin(elapsed * 0.7 + rig.phase) * 0.12;
          rig.setMood?.('☕');
        } else if (rig.relaxKind === 'music') {
          rig.torsoGroup.rotation.x = -0.03 + Math.sin(elapsed * 3.2 + rig.phase) * 0.035;
          rig.leftForearm.rotation.x = -0.18 + Math.sin(elapsed * 3.2 + rig.phase) * 0.1;
          rig.rightForearm.rotation.x = -0.18 - Math.sin(elapsed * 3.2 + rig.phase) * 0.1;
          rig.headGroup.rotation.z = Math.sin(elapsed * 3.2 + rig.phase) * 0.14;
          rig.headGroup.rotation.x = Math.sin(elapsed * 6.4 + rig.phase) * 0.05;
          rig.headGroup.rotation.y = Math.sin(elapsed * 1.1 + rig.phase) * 0.16;
          rig.setMood?.('🎵');
        } else {
          // 'happy' cheerful chat / vibe
          rig.torsoGroup.rotation.x = -0.04 + Math.abs(Math.sin(elapsed * 3.8 + rig.phase)) * 0.04;
          rig.leftForearm.rotation.x = -0.24 + Math.sin(elapsed * 4.5 + rig.phase) * 0.16;
          rig.rightForearm.rotation.x = -0.24 + Math.cos(elapsed * 4.5 + rig.phase) * 0.16;
          rig.headGroup.rotation.z = Math.sin(elapsed * 2.2 + rig.phase) * 0.08;
          rig.headGroup.rotation.y = Math.sin(elapsed * 1.8 + rig.phase) * 0.22;
          rig.setMood?.('😊');
        }
        if (rig.moodSprite) {
          rig.moodSprite.visible = true;
          rig.moodSprite.position.y = 0.56 + Math.sin(elapsed * 3.2 + rig.phase) * 0.028;
        }
      } else {
        rig.torsoGroup.rotation.x = -0.08 + Math.sin(t * 1.1) * 0.025;
        rig.leftForearm.rotation.x = Math.sin(t * 6.5) * (isTeamActive ? 0.09 : 0.035);
        rig.rightForearm.rotation.x = Math.cos(t * 7.1) * (isTeamActive ? 0.09 : 0.035);

        const lookCycle = Math.sin(elapsed * 0.45 + rig.phase);
        rig.headGroup.rotation.x = isSpeaking ? -0.1 : lookCycle > 0.72 ? -0.16 : 0.04;
        rig.headGroup.rotation.y = isSpeaking
          ? Math.sin(elapsed * 4.5 + rig.phase) * 0.22
          : Math.sin(elapsed * 0.55 + rig.phase) * 0.08;

        if (rig.moodSprite) {
          if (isSpeaking) {
            rig.setMood?.('⚡');
            rig.moodSprite.visible = true;
            rig.moodSprite.position.y = 0.56 + Math.sin(elapsed * 5 + rig.phase) * 0.02;
          } else {
            rig.moodSprite.visible = false;
          }
        }
      }

      rig.badgeMat.emissiveIntensity = isSpeaking ? 2.6 : isRelaxing ? 1.1 : isTeamActive ? 1.8 : 0.45;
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

  return { group, update, setBubblesVisible, setMeetingMode, setBreakMode, setFloorZonesVisible, setOutfitStyle };
}
