import * as THREE from 'three';

export const WALL_PANEL_STYLES = {
  'luxury-dark': {
    id: 'luxury-dark',
    label: '🌌 Đêm sang trọng',
    bg1: '#0b1324',
    bg2: '#172554',
    text: '#f8fafc',
    subText: '#cbd5e1',
    accent: '#38bdf8',
    border: 'rgba(217, 184, 122, 0.55)',
    isLight: false,
  },
  'ivory-gold': {
    id: 'ivory-gold',
    label: '🤍 Trắng Kem Gold',
    bg1: '#ffffff',
    bg2: '#f1f5f9',
    text: '#0f172a',
    subText: '#475569',
    accent: '#b45309',
    border: 'rgba(180, 83, 9, 0.35)',
    isLight: true,
  },
  'emerald-vip': {
    id: 'emerald-vip',
    label: '🌿 Ngọc Lục Bảo',
    bg1: '#042f2e',
    bg2: '#0f172a',
    text: '#f8fafc',
    subText: '#a7f3d0',
    accent: '#10b981',
    border: 'rgba(16, 185, 129, 0.45)',
    isLight: false,
  },
  'crimson-exec': {
    id: 'crimson-exec',
    label: '🔴 Đỏ Trắng VIP',
    bg1: '#ffffff',
    bg2: '#fef2f2',
    text: '#0f172a',
    subText: '#7f1d1d',
    accent: '#dc2626',
    border: 'rgba(220, 38, 38, 0.35)',
    isLight: true,
  },
};

export const WALL_PANEL_PRESETS = {
  service: {
    id: 'service',
    label: '🤝 Dịch vụ & CSKH',
    labelEn: '🤝 Customer Service',
    category: '2. DỊCH VỤ, TƯ VẤN & CHĂM SÓC KHÁCH HÀNG',
    categoryEn: '2. CUSTOMER SERVICE, ADVISORY & CARE',
    items: [
      'Tận tâm từ những điều nhỏ nhất.',
      'Đồng hành cùng sự thịnh vượng của bạn.',
      'Trao niềm tin, nhận giá trị.',
      'Luôn lắng nghe, luôn thấu hiểu, luôn đồng hành.',
      'Sự hài lòng của bạn là thước đo thành công của chúng tôi.',
    ],
    itemsEn: [
      'Dedicated care in every detail.',
      'Partnering in your lasting prosperity.',
      'Build trust, deliver real value.',
      'Always listening, understanding, and supporting.',
      'Your satisfaction is our measure of success.',
    ],
  },
  tech: {
    id: 'tech',
    label: '💻 Công nghệ & AI',
    labelEn: '💻 Tech & AI',
    category: '1. CÔNG NGHỆ LÕI & ĐỔI MỚI SÁNG TẠO',
    categoryEn: '1. CORE TECHNOLOGY & AI INNOVATION',
    items: [
      'Tiên phong ứng dụng AI vào vận hành thực tế.',
      'Kiến trúc bền vững — Hiệu năng vượt trội.',
      'Tối giản thao tác, tối đa giá trị sử dụng.',
      'Bảo mật đa tầng, an toàn dữ liệu tuyệt đối.',
      'Chất lượng chuẩn mực trong từng dòng code.',
    ],
    itemsEn: [
      'Pioneering practical AI in live operations.',
      'Resilient architecture — peak performance.',
      'Minimal friction, maximum utility.',
      'Multi-layered security for total data protection.',
      'Engineering excellence in every line of code.',
    ],
  },
  culture: {
    id: 'culture',
    label: '🏆 Văn hóa Đội ngũ',
    labelEn: '🏆 Team Culture',
    category: '3. VĂN HÓA DOANH NGHIỆP & CON NGƯỜI',
    categoryEn: '3. TEAM CULTURE & ENGINEERING PRIDE',
    items: [
      'Kỷ luật tạo nên sức mạnh đột phá.',
      'Chủ động trách nhiệm, không ngừng học hỏi.',
      'Phối hợp nhịp nhàng — Về đích đúng hẹn.',
      'Minh bạch trong công việc, tôn trọng cá nhân.',
      'Cùng nhau kiến tạo những sản phẩm tự hào.',
    ],
    itemsEn: [
      'Discipline fuels breakthrough performance.',
      'Own outcomes, never stop learning.',
      'Seamless collaboration — on-time delivery.',
      'Radical transparency, mutual respect.',
      'Building software products we are proud of.',
    ],
  },
  sales: {
    id: 'sales',
    label: '🚀 Tăng trưởng & Đối tác',
    labelEn: '🚀 Growth & Partners',
    category: '4. CHIẾN LƯỢC TĂNG TRƯỞNG & HỢP TÁC',
    categoryEn: '4. GROWTH STRATEGY & PARTNERSHIPS',
    items: [
      'Giải pháp đúng nhu cầu, hiệu quả đo lường rõ.',
      'Cam kết tiến độ, bảo hành dài hạn 24/7.',
      'Đồng hành chuyển đổi số toàn diện cho doanh nghiệp.',
      'Tốc độ triển khai nhanh, chi phí tối ưu nhất.',
      'Thành công của đối tác chính là thành công của MRT.',
    ],
    itemsEn: [
      'Right-fit solutions with measurable ROI.',
      'Committed timelines backed by 24/7 SLA.',
      'End-to-end digital transformation partner.',
      'Rapid deployment at optimal total cost.',
      'Our partners’ success is MRT’s success.',
    ],
  },
  global: {
    id: 'global',
    label: '🌐 AI Engineering',
    labelEn: '🌐 AI Engineering',
    category: 'MRT AI ENGINEERING & MISSION EXCELLENCE',
    categoryEn: 'MRT AI ENGINEERING & MISSION EXCELLENCE',
    items: [
      'Pioneering AI agents for real-world software delivery.',
      'Resilient architecture, measurable performance.',
      'Dedicated from the smallest commit to full release.',
      'Transparent workflows, accountable engineering.',
      'Your satisfaction defines our mission success.',
    ],
    itemsEn: [
      'Pioneering AI agents for real-world software delivery.',
      'Resilient architecture, measurable performance.',
      'Dedicated from the smallest commit to full release.',
      'Transparent workflows, accountable engineering.',
      'Your satisfaction defines our mission success.',
    ],
  },
  space: {
    id: 'space',
    label: '🚀 Sứ mệnh Vũ trụ',
    labelEn: '🚀 Space Mission',
    category: 'TRUNG TÂM ĐIỀU HÀNH KHÔNG GIAN — MRT SPACE COMMAND',
    categoryEn: 'SPACE MISSION CONTROL — MRT SPACE COMMAND',
    items: [
      'Chinh phục quỹ đạo bằng trí tuệ AI.',
      'An toàn tuyệt đối trong từng giây đếm ngược.',
      'Kết nối Trái Đất và không gian sâu 24/7.',
      'Chính xác đến từng mili-giây quỹ đạo.',
      'Vươn tới những chân trời mới của nhân loại.',
    ],
    itemsEn: [
      'Conquering orbit with autonomous AI.',
      'Uncompromising safety across every countdown.',
      'Connecting Earth and deep space 24/7.',
      'Millisecond precision across orbital telemetry.',
      'Reaching humanity’s next frontier.',
    ],
  },
};

export const DEFAULT_WALL_PANEL_CONFIG = {
  wallPanelPreset: 'service',
  wallPanelStyle: 'luxury-dark',
  wallPanelCategory: WALL_PANEL_PRESETS.service.category,
  wallPanelTexts: [...WALL_PANEL_PRESETS.service.items],
};

function wrapCanvasText(ctx, text, maxWidth) {
  const clean = String(text || '').trim();
  if (!clean) return ['(Chưa có nội dung)'];
  const words = clean.split(/\s+/);
  const lines = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.length > 0 ? lines : [clean];
}

function drawWallPanelCanvas(ctx, { index, total, category, text, brandName, styleCfg, accentOverride }) {
  const w = 1024;
  const h = 640;
  const style = styleCfg || WALL_PANEL_STYLES['luxury-dark'];
  const accent = accentOverride && style.id === 'luxury-dark' ? accentOverride : style.accent;

  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, style.bg1);
  grad.addColorStop(1, style.bg2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Decorative subtle geometric rings
  ctx.save();
  ctx.strokeStyle = accent;
  ctx.globalAlpha = style.isLight ? 0.14 : 0.22;
  ctx.lineWidth = 3;
  for (let r = 68; r <= 240; r += 44) {
    ctx.beginPath();
    ctx.arc(w * 0.84, h * 0.48, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // Outer & inner metallic border
  ctx.strokeStyle = style.border;
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 24, w - 48, h - 48);
  ctx.strokeStyle = style.isLight ? 'rgba(15, 23, 42, 0.08)' : 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(36, 36, w - 72, h - 72);

  // Top accent pill + Panel number
  const numStr = String(index + 1).padStart(2, '0');
  const totalStr = String(total).padStart(2, '0');
  ctx.fillStyle = accent;
  ctx.fillRect(68, 66, 72, 7);

  ctx.font = '700 22px Segoe UI, sans-serif';
  ctx.fillStyle = accent;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const catLabel = String(category || 'THÔNG ĐIỆP').trim().toUpperCase();
  ctx.fillText(catLabel.slice(0, 56), 68, 108);

  ctx.textAlign = 'right';
  ctx.font = '800 32px Consolas, Segoe UI, monospace';
  ctx.fillStyle = style.isLight ? 'rgba(15, 23, 42, 0.22)' : 'rgba(248, 250, 252, 0.22)';
  ctx.fillText(`${numStr} / ${totalStr}`, w - 68, 106);

  // Decorative opening quote mark
  ctx.textAlign = 'left';
  ctx.font = 'bold 96px Georgia, serif';
  ctx.fillStyle = accent;
  ctx.globalAlpha = style.isLight ? 0.26 : 0.35;
  ctx.fillText('“', 64, 210);
  ctx.globalAlpha = 1;

  // Main slogan text with adaptive sizing + Vietnamese-safe word wrap
  const cleanText = String(text || '').trim() || 'Chưa có nội dung';
  const fontSize = cleanText.length > 52 ? 42 : cleanText.length > 34 ? 48 : 54;
  const lineHeight = Math.round(fontSize * 1.36);
  ctx.font = `700 ${fontSize}px Segoe UI, Arial, sans-serif`;
  ctx.fillStyle = style.text;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  const lines = wrapCanvasText(ctx, cleanText, w - 160).slice(0, 5);
  const blockH = lines.length * lineHeight;
  const startY = Math.max(230, 345 - blockH / 2 + lineHeight * 0.35);

  for (let li = 0; li < lines.length; li++) {
    ctx.fillText(lines[li], 74, startY + li * lineHeight);
  }

  // Footer hairline & Brand name
  ctx.fillStyle = style.isLight ? 'rgba(15, 23, 42, 0.12)' : 'rgba(255, 255, 255, 0.14)';
  ctx.fillRect(68, h - 102, w - 136, 2);

  ctx.font = '600 21px Consolas, Segoe UI, monospace';
  ctx.fillStyle = style.subText;
  ctx.textAlign = 'left';
  ctx.fillText(`${String(brandName || 'MRT SOFT HUB').toUpperCase()}  •  PANEL #${numStr}`, 68, h - 72);

  ctx.textAlign = 'right';
  ctx.fillStyle = accent;
  ctx.fillText('Bấm xem / Zoom HD', w - 68, h - 72);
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

  // 3. Customizable 5 Wall Slogan & Mission Panels (Left, Right above Lockers, and 3 South Wall)
  const wallArtGroup = new THREE.Group();
  const interactables = [];
  const wallPanels = [];
  const panelSpecs = [
    {
      id: 'wall-panel-1',
      locLabel: 'Tường Trái',
      pos: [-8.94, 3.55, -5.65],
      rotY: Math.PI / 2,
      w: 2.15,
      h: 1.28,
      focusPos: [-6.1, 3.25, -5.65],
      focusTarget: [-8.94, 3.5, -5.65],
    },
    {
      id: 'wall-panel-2',
      locLabel: 'Tường Phải (trên tủ)',
      pos: [8.94, 3.25, -3.55],
      rotY: -Math.PI / 2,
      w: 2.25,
      h: 1.32,
      focusPos: [5.95, 3.05, -3.55],
      focusTarget: [8.94, 3.25, -3.55],
    },
    {
      id: 'wall-panel-3',
      locLabel: 'Tường Sau Trái (Sofa)',
      pos: [-4.2, 2.75, 7.93],
      rotY: Math.PI,
      w: 2.45,
      h: 1.42,
      focusPos: [-4.2, 2.65, 4.95],
      focusTarget: [-4.2, 2.75, 7.93],
    },
    {
      id: 'wall-panel-4',
      locLabel: 'Tường Sau Giữa (Trung tâm)',
      pos: [0, 2.75, 7.93],
      rotY: Math.PI,
      w: 2.75,
      h: 1.52,
      focusPos: [0, 2.65, 4.75],
      focusTarget: [0, 2.75, 7.93],
    },
    {
      id: 'wall-panel-5',
      locLabel: 'Tường Sau Phải',
      pos: [4.2, 2.75, 7.93],
      rotY: Math.PI,
      w: 2.45,
      h: 1.42,
      focusPos: [4.2, 2.65, 4.95],
      focusTarget: [4.2, 2.75, 7.93],
    },
  ];

  panelSpecs.forEach((spec, idx) => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 640;
    const ctx = canvas.getContext('2d');
    const initialText = DEFAULT_WALL_PANEL_CONFIG.wallPanelTexts[idx] || '';

    drawWallPanelCanvas(ctx, {
      index: idx,
      total: panelSpecs.length,
      category: DEFAULT_WALL_PANEL_CONFIG.wallPanelCategory,
      text: initialText,
      brandName: 'MRT SOFT HUB',
      styleCfg: WALL_PANEL_STYLES[DEFAULT_WALL_PANEL_CONFIG.wallPanelStyle],
    });

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;

    const art = new THREE.Group();
    art.position.set(...spec.pos);
    art.rotation.y = spec.rotY;

    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(spec.w + 0.09, spec.h + 0.09, 0.036),
      materials.champagneGold
    );
    frame.castShadow = true;

    const panelMat = new THREE.MeshStandardMaterial({
      map: tex,
      emissiveMap: tex,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.28,
      roughness: 0.3,
      metalness: 0.06,
    });
    const canvasMesh = new THREE.Mesh(new THREE.PlaneGeometry(spec.w, spec.h), panelMat);
    canvasMesh.position.z = 0.022;

    canvasMesh.userData = {
      id: spec.id,
      kind: 'PANEL TƯỜNG',
      title: `Panel #0${idx + 1} — ${spec.locLabel}`,
      role: DEFAULT_WALL_PANEL_CONFIG.wallPanelCategory,
      desc: initialText,
      canvas,
      focusPos: new THREE.Vector3(...spec.focusPos),
      focusTarget: new THREE.Vector3(...spec.focusTarget),
      getMetrics: () => [
        { label: 'Vị trí treo', value: spec.locLabel, tone: 'accent' },
        { label: 'Chuyên mục', value: 'Dịch vụ & CSKH', tone: 'good' },
        { label: 'Số thứ tự', value: `Panel #0${idx + 1} / 05`, tone: 'accent' },
        { label: 'Tùy chỉnh', value: 'Sửa trong ⚙ Giao diện', tone: 'good' },
      ],
    };

    art.add(frame, canvasMesh);
    wallArtGroup.add(art);
    interactables.push(canvasMesh);
    wallPanels.push({ idx, spec, canvas, ctx, tex, mat: panelMat, mesh: canvasMesh });
  });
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
  // Water Dispenser next to Coffee Bar (local x=-1.22 -> world x=2.77, z=6.55)
  const dispenserGrp = new THREE.Group();
  dispenserGrp.position.set(-1.22, 0, 0);
  const dispBase = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.92, 0.36), materials.ceramicWhite);
  dispBase.position.y = 0.46;
  dispBase.castShadow = true;
  const dispTap = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.08), materials.darkMetal);
  dispTap.position.set(0, 0.72, 0.17);
  const waterJugMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    roughness: 0.12,
    metalness: 0.05,
    transparent: true,
    opacity: 0.72,
  });
  const waterJug = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.42, 16), waterJugMat);
  waterJug.position.y = 1.14;
  waterJug.castShadow = true;
  dispenserGrp.add(dispBase, dispTap, waterJug);

  coffeeBarGroup.add(barCounter, barTrim, barTop, machineBody, grinder, dispenserGrp);
  group.add(coffeeBarGroup);

  let lastWallPanelSig = '';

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

    const styleCfg = WALL_PANEL_STYLES[cfg.wallPanelStyle] || WALL_PANEL_STYLES['luxury-dark'];
    const category = cfg.wallPanelCategory ?? DEFAULT_WALL_PANEL_CONFIG.wallPanelCategory;
    const texts = Array.isArray(cfg.wallPanelTexts) && cfg.wallPanelTexts.length === 5
      ? cfg.wallPanelTexts
      : DEFAULT_WALL_PANEL_CONFIG.wallPanelTexts;
    const brandName = cfg.brandName || 'MRT SOFT HUB';
    const accentOverride = cfg.accent || '';

    const sig = JSON.stringify([styleCfg.id, category, texts, brandName, accentOverride]);
    if (sig !== lastWallPanelSig) {
      lastWallPanelSig = sig;
      for (const wp of wallPanels) {
        const text = texts[wp.idx] ?? '';
        drawWallPanelCanvas(wp.ctx, {
          index: wp.idx,
          total: wallPanels.length,
          category,
          text,
          brandName,
          styleCfg,
          accentOverride,
        });
        wp.tex.needsUpdate = true;
        wp.mesh.userData.role = category;
        wp.mesh.userData.desc = text;
        wp.mesh.userData.getMetrics = () => [
          { label: 'Vị trí treo', value: wp.spec.locLabel, tone: 'accent' },
          { label: 'Chuyên mục', value: category.slice(0, 26), tone: 'good' },
          { label: 'Phong cách', value: styleCfg.label, tone: 'accent' },
          { label: 'Số thứ tự', value: `Panel #0${wp.idx + 1} / 05`, tone: 'good' },
        ];
      }
    }
  }

  function setLightingMode(nightFactor) {
    const intensity = THREE.MathUtils.lerp(0.28, 0.72, nightFactor);
    for (const wp of wallPanels) {
      wp.mat.emissiveIntensity = intensity;
    }
  }

  function update(elapsed) {
    if (!serverRackGroup.visible) return;
    for (const item of serverLeds) {
      const pulse = Math.sin(elapsed * 4.5 + item.phase);
      item.mat.color.setHex(pulse > 0.2 ? 0x22c55e : pulse < -0.55 ? 0xf59e0b : 0x38bdf8);
    }
  }

  return { group, interactables, setDecorConfig, setLightingMode, update };
}
