export const DEPARTMENTS = [
  {
    id: 'intake',
    index: 0,
    shortName: '1. Intake',
    name: '1. Intake & BA',
    badgeLabel: '1. INTAKE & BA',
    color: '#38bdf8',
    colorHex: 0x38bdf8,
    stations: [0, 1, 2],
    summary: 'Gather requirements, product discovery & UX/UI wireframing',
  },
  {
    id: 'planning',
    index: 1,
    shortName: '2. Planning',
    name: '2. Planning & Architecture',
    badgeLabel: '2. PLANNING & ARCH',
    color: '#818cf8',
    colorHex: 0x818cf8,
    stations: [3, 4, 5],
    summary: 'Cross-platform architecture design, sprint breakdown & capacity planning',
  },
  {
    id: 'build',
    index: 2,
    shortName: '3. Build',
    name: '3. Engineering & Build',
    badgeLabel: '3. ENGINEERING & CODE',
    color: '#3b82f6',
    colorHex: 0x3b82f6,
    stations: [9, 10, 11],
    summary: 'Android, Windows, Web/API implementation & CI pipeline integration',
  },
  {
    id: 'testing',
    index: 3,
    shortName: '4. QA',
    name: '4. Testing & QA',
    badgeLabel: '4. TESTING & QA',
    color: '#f59e0b',
    colorHex: 0xf59e0b,
    stations: [12, 13, 14],
    summary: 'Automated E2E verification, OWASP security audit & performance benchmarks',
  },
  {
    id: 'release',
    index: 4,
    shortName: '5. Release',
    name: '5. Packaging & Release',
    badgeLabel: '5. PACKAGING & RELEASE',
    color: '#10b981',
    colorHex: 0x10b981,
    stations: [6, 7, 8],
    summary: 'Artifact signing (.AAB, .MSIX/.EXE, Web) & CDN/Store rollout',
  },
  {
    id: 'warranty',
    index: 5,
    shortName: '6. Ops & SLA',
    name: '6. Operations & Warranty',
    badgeLabel: '6. OPS & WARRANTY SLA',
    color: '#14b8a6',
    colorHex: 0x14b8a6,
    stations: [15, 16, 17],
    summary: '24/7 SLA telemetry, customer ticket triage & hotfix dispatch',
  },
];

export const EMPLOYEES_18 = [
  // Back Row Left (0,1,2) -> Intake & BA
  { stationIndex: 0, name: 'Trang Bùi', role: 'Product Owner', deptId: 'intake', shirt: 0x1e3a5f, hair: 'bob', skin: 0xf1c29b, glasses: true, headset: false },
  { stationIndex: 1, name: 'Minh Thư', role: 'Business Analyst', deptId: 'intake', shirt: 0x0f4c5c, hair: 'bun', skin: 0xe6b58f, glasses: false, headset: true },
  { stationIndex: 2, name: 'Quốc Anh', role: 'UX/UI Researcher', deptId: 'intake', shirt: 0x263238, hair: 'short', skin: 0xdba67b, glasses: true, headset: false },

  // Back Row Center (3,4,5) -> Planning & Architecture
  { stationIndex: 3, name: 'Huy Hoàng', role: 'Solution Architect', deptId: 'planning', shirt: 0x283593, hair: 'side', skin: 0xe3b18a, glasses: true, headset: false },
  { stationIndex: 4, name: 'Tuấn Kiệt', role: 'Tech Lead', deptId: 'planning', shirt: 0x1f2937, hair: 'short', skin: 0xd9a176, glasses: false, headset: true },
  { stationIndex: 5, name: 'Hà My', role: 'Scrum Master', deptId: 'planning', shirt: 0x312e81, hair: 'bob', skin: 0xf3c6a0, glasses: false, headset: false },

  // Back Row Right (6,7,8) -> Release & Distribution
  { stationIndex: 6, name: 'Hải Yến', role: 'Release Manager', deptId: 'release', shirt: 0x064e3b, hair: 'bun', skin: 0xecc09c, glasses: true, headset: false },
  { stationIndex: 7, name: 'Minh Nguyễn', role: 'DevOps / CI-CD Eng', deptId: 'release', shirt: 0x111827, hair: 'short', skin: 0xd69e74, glasses: false, headset: true },
  { stationIndex: 8, name: 'Đức Võ', role: 'Store & Code-Sign Eng', deptId: 'release', shirt: 0x065f46, hair: 'side', skin: 0xe2af88, glasses: false, headset: false },

  // Front Row Left (9,10,11) -> Build & Engineering
  { stationIndex: 9, name: 'Phúc Thịnh', role: 'Android / Kotlin Lead', deptId: 'build', shirt: 0x1e40af, hair: 'short', skin: 0xdfa980, glasses: false, headset: true },
  { stationIndex: 10, name: 'Bảo Long', role: 'Windows / C# Desktop Lead', deptId: 'build', shirt: 0x172554, hair: 'side', skin: 0xe8b994, glasses: true, headset: false },
  { stationIndex: 11, name: 'Linh Trần', role: 'Backend / Core Lead', deptId: 'build', shirt: 0x1d4ed8, hair: 'bob', skin: 0xf1c29b, glasses: false, headset: true },

  // Front Row Center (12,13,14) -> Testing & QA
  { stationIndex: 12, name: 'Khang Đỗ', role: 'QA Automation Lead', deptId: 'testing', shirt: 0x451a03, hair: 'short', skin: 0xd9a278, glasses: true, headset: false },
  { stationIndex: 13, name: 'Quỳnh Anh', role: 'Security / PenTest Eng', deptId: 'testing', shirt: 0x3b2f1e, hair: 'bun', skin: 0xf2c5a0, glasses: false, headset: true },
  { stationIndex: 14, name: 'Tài Ngô', role: 'Performance QA', deptId: 'testing', shirt: 0x78350f, hair: 'side', skin: 0xe0ac84, glasses: true, headset: false },

  // Front Row Right (15,16,17) -> Operations & Warranty
  { stationIndex: 15, name: 'Nam Phan', role: 'SRE Support Lead', deptId: 'warranty', shirt: 0x134e4a, hair: 'short', skin: 0xdba67c, glasses: false, headset: true },
  { stationIndex: 16, name: 'Vy Trương', role: 'Customer Warranty Eng', deptId: 'warranty', shirt: 0x115e59, hair: 'bob', skin: 0xf0c19a, glasses: true, headset: true },
  { stationIndex: 17, name: 'An Phạm', role: 'Hotfix & Patch Specialist', deptId: 'warranty', shirt: 0x0f766e, hair: 'side', skin: 0xe3b189, glasses: false, headset: false },
];

export const PROJECT_TEMPLATES = [
  {
    id: 'smartpos',
    label: 'SmartPOS Omnichannel',
    name: 'SmartPOS Omnichannel Suite',
    platforms: ['android', 'windows'],
    warrantyMonths: 24,
    description:
      'Cross-platform retail POS for Windows (.EXE) and Android handhelds (.APK) with real-time inventory sync, thermal ESC/POS printing, and offline-first QR checkout.',
  },
  {
    id: 'delivery',
    label: 'ExpressShip Mobile',
    name: 'ExpressShip Live Logistics',
    platforms: ['android', 'web'],
    warrantyMonths: 12,
    description:
      'Android courier app with background GPS routing, proof-of-delivery capture, and a real-time Web Operations dispatch dashboard.',
  },
  {
    id: 'win-erp',
    label: 'Windows Ledger ERP',
    name: 'NexusLedger ERP Desktop',
    platforms: ['windows'],
    warrantyMonths: 24,
    description:
      'Desktop finance & accounting suite for Windows 11 (.NET 8 WinUI 3) with automated SQLite/PostgreSQL snapshots, role-based access control, and audit trails.',
  },
  {
    id: 'ai-cskh',
    label: 'AI Agent CRM Suite',
    name: 'OmniCare AI Support Hub',
    platforms: ['android', 'windows', 'web', 'ios'],
    warrantyMonths: 24,
    description:
      'Multi-channel AI support platform across Android, Windows Desktop, iOS, and Web featuring automated ticket triage, RAG response drafting, and live SLA reporting.',
  },
];

const PLATFORM_META = {
  android: {
    label: 'Android',
    stack: 'Kotlin + Jetpack Compose + Room DB',
    buildCmd: 'gradle bundleRelease',
    qaSuite: 'Android 14 Emulator E2E + UI Automator',
    packageExt: '.aab / .apk',
    channel: 'Google Play Console & Enterprise MDM',
    ticketSamples: [
      'Sửa lỗi crash CameraX trên Android 14 Samsung OneUI',
      'Tối ưu thời lượng pin dịch vụ đồng bộ nền WorkManager',
      'Cập nhật SDK thanh toán QR ngân hàng v2.4',
    ],
  },
  windows: {
    label: 'Windows',
    stack: 'C# .NET 8 + WinUI 3 / WPF + SQLite',
    buildCmd: 'dotnet publish -c Release -r win-x64',
    qaSuite: 'Windows 11 High-DPI & Print Spooler QA',
    packageExt: '.msix / .exe',
    channel: 'Microsoft Store & Signed Auto-Updater',
    ticketSamples: [
      'Vá lỗi in hóa đơn khổ 80mm trên Windows 11 24H2',
      'Khắc phục rò rỉ bộ nhớ khi mở nhiều tab báo cáo WinUI',
      'Cập nhật chứng chỉ ký số EV Code Signing',
    ],
  },
  web: {
    label: 'Web / Cloud',
    stack: 'TypeScript + Vite + Go/Node API + PostgreSQL',
    buildCmd: 'vite build && docker build',
    qaSuite: 'Playwright E2E + k6 Load + OWASP ZAP',
    packageExt: 'Docker Image',
    channel: 'Kubernetes Production + Global CDN',
    ticketSamples: [
      'Tối ưu truy vấn báo cáo tồn kho giảm p95 từ 220ms xuống 34ms',
      'Bổ sung giới hạn tốc độ WAF chống spam webhook',
    ],
  },
  ios: {
    label: 'iOS',
    stack: 'SwiftUI + CoreData + BackgroundTasks',
    buildCmd: 'xcodebuild -scheme Release archive',
    qaSuite: 'iOS 18 Simulator + XCTest Suite',
    packageExt: '.ipa',
    channel: 'App Store Connect & TestFlight',
    ticketSamples: [
      'Sửa lỗi bố cục Dynamic Island trên iPhone 16 Pro',
      'Cập nhật quyền thông báo đẩy APNs silent push',
    ],
  },
};

function slugify(text) {
  return (text || 'software-app')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase()
    .slice(0, 28) || 'software-app';
}

function parseFeatureBullets(description, platforms) {
  const parts = (description || '')
    .split(/[;.\n,]+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 6);

  if (parts.length >= 3) {
    return parts.slice(0, 4);
  }
  const pNames = platforms.map((p) => PLATFORM_META[p]?.label || p).join(' + ');
  return [
    `Nghiệp vụ cốt lõi đa nền tảng (${pNames})`,
    'Đồng bộ dữ liệu thời gian thực & cơ chế offline-first',
    'Phân quyền bảo mật, nhật ký kiểm toán & báo cáo SLA',
  ];
}

function buildProjectPlan(input) {
  const platforms = Array.isArray(input.platforms) && input.platforms.length > 0
    ? input.platforms.filter((p) => PLATFORM_META[p])
    : ['android', 'windows'];
  const name = (input.name || 'SmartPOS Bán Hàng').trim();
  const slug = slugify(name);
  const warrantyMonths = Number(input.warrantyMonths) || 24;
  const description = (input.description || PROJECT_TEMPLATES[0].description).trim();
  const features = parseFeatureBullets(description, platforms);

  const platformLabels = platforms.map((p) => PLATFORM_META[p].label);
  const stacks = platforms.map((p) => `${PLATFORM_META[p].label}: ${PLATFORM_META[p].stack}`);
  const buildCmds = platforms.map((p) => PLATFORM_META[p].buildCmd);
  const qaSuites = platforms.map((p) => PLATFORM_META[p].qaSuite);
  const channels = platforms.map((p) => PLATFORM_META[p].channel);

  const artifacts = [
    { name: `${slug}-SRS-v1.pdf`, stage: 0, platform: 'Docs' },
    { name: `${slug}-Arch-Blueprint.fig`, stage: 1, platform: 'Design' },
  ];
  if (platforms.includes('android')) {
    artifacts.push({ name: `${slug}-v1.0.0.aab`, stage: 4, platform: 'Android' });
    artifacts.push({ name: `${slug}-pos-v1.0.0.apk`, stage: 4, platform: 'Android' });
  }
  if (platforms.includes('windows')) {
    artifacts.push({ name: `${slug}-win-x64.msix`, stage: 4, platform: 'Windows' });
    artifacts.push({ name: `${slug}-Setup-x64.exe`, stage: 4, platform: 'Windows' });
  }
  if (platforms.includes('web')) {
    artifacts.push({ name: `${slug}-web:1.0.0`, stage: 4, platform: 'Web' });
  }
  if (platforms.includes('ios')) {
    artifacts.push({ name: `${slug}-v1.0.0.ipa`, stage: 4, platform: 'iOS' });
  }
  artifacts.push({ name: `${slug}-QA-Report.html`, stage: 3, platform: 'QA' });
  artifacts.push({ name: `${slug}-Warranty-SLA-${warrantyMonths}M.pdf`, stage: 5, platform: 'SLA' });

  const stageDetails = [
    {
      index: 0,
      title: 'Tiếp nhận Yêu cầu & Phân tích BA',
      summary: `Thu thập mô tả cho "${name}" trên ${platformLabels.join(' + ')}, tách ${features.length} module nghiệp vụ chính.`,
      deliverables: [
        `Tài liệu đặc tả ${slug}-SRS-v1.pdf`,
        ...features.map((f) => `User Story: ${f}`),
      ],
      logs: [
        `[BA] Khởi tạo hồ sơ dự án: "${name}"`,
        `[PO] Xác định nền tảng mục tiêu: ${platformLabels.join(', ')}`,
        `[UX] Hoàn thiện wireframe luồng màn hình chính & bảng màu hệ thống`,
      ],
    },
    {
      index: 1,
      title: 'Lên Kế hoạch & Kiến trúc Hệ thống',
      summary: `Chọn tech stack (${platformLabels.join(' / ')}), lập lịch Sprint & thiết kế DB/API Sync.`,
      deliverables: [
        ...stacks,
        'Biểu đồ kiến trúc Event-Driven & Offline Sync',
        'Kế hoạch 4 Sprint + Ma trận rủi ro kỹ thuật',
      ],
      logs: [
        `[ARCH] Chốt kiến trúc: ${stacks[0]}`,
        ...(stacks[1] ? [`[ARCH] Chốt client thứ 2: ${stacks[1]}`] : []),
        `[SCRUM] Phân rã backlog 48 story points cho đội Xây dựng & QA`,
      ],
    },
    {
      index: 2,
      title: 'Xây dựng & Lập trình Đa Nền Tảng',
      summary: `Biên dịch đồng thời mã nguồn ${platformLabels.join(' & ')} với pipeline CI tích hợp liên tục.`,
      deliverables: [
        ...buildCmds.map((c) => `Build Pipeline: ${c}`),
        'Module đồng bộ API Real-time & mã hóa lưu trữ cục bộ',
      ],
      logs: [
        ...buildCmds.map((c) => `[DEV] Đang chạy: ${c} -> SUCCESS`),
        `[CORE] Tích hợp Auth SSO & Telemetry Agent hoàn tất`,
      ],
    },
    {
      index: 3,
      title: 'Kiểm thử Tự động, Bảo mật & Hiệu năng',
      summary: `Chạy toàn bộ test suite trên giả lập Android/Windows/Web, kiểm tra bảo mật & tải cao.`,
      deliverables: [
        ...qaSuites,
        `Báo cáo chất lượng ${slug}-QA-Report.html (Coverage 94.6%)`,
        'Kiểm định lỗ hổng OWASP Top 10: 0 Critical',
      ],
      logs: [
        ...qaSuites.map((q) => `[QA] ${q} -> 148/148 PASSED`),
        `[SEC] Quét bảo mật & hiệu năng p95 đạt ngưỡng phát hành`,
      ],
    },
    {
      index: 4,
      title: 'Đóng gói, Ký số & Phân phối Sản phẩm',
      summary: `Ký số chứng chỉ phát hành và đẩy gói cài đặt lên ${channels.join(' + ')}.`,
      deliverables: [
        ...artifacts.filter((a) => a.stage === 4).map((a) => `Gói phát hành: ${a.name}`),
        ...channels.map((ch) => `Kênh phân phối: ${ch}`),
      ],
      logs: [
        `[REL] Ký số chứng chỉ doanh nghiệp & kiểm tra checksum SHA-256`,
        ...channels.map((ch) => `[DIST] Xuất bản thành công tới ${ch}`),
      ],
    },
    {
      index: 5,
      title: `Vận hành 24/7 & Bảo hành (${warrantyMonths} tháng)`,
      summary: `Theo dõi sức khỏe production theo SLA 99.98%, tiếp nhận ticket khách hàng và phát hành Hotfix tự động.`,
      deliverables: [
        `Hợp đồng bảo hành ${warrantyMonths} tháng (SLA 99.98%)`,
        'Kênh tiếp nhận lỗi 24/7 & cảnh báo Crashlytics/Sentry',
        'Quy trình vá lỗi nóng Hotfix OTA / Auto-Updater < 2 giờ',
      ],
      logs: [
        `[SRE] Kích hoạt giám sát Production & bảo hành ${warrantyMonths} tháng`,
        `[SLA] Uptime 99.98% • Chế độ hỗ trợ khách hàng đang hoạt động`,
      ],
    },
  ];

  return {
    name,
    slug,
    platforms,
    platformLabels,
    warrantyMonths,
    description,
    features,
    artifacts,
    stageDetails,
  };
}

export function createSoftwareCompanySim(initialTemplate = PROJECT_TEMPLATES[0]) {
  let project = buildProjectPlan(initialTemplate);
  let stageIndex = 0;
  let stageProgress = 0.08;
  let speed = 1;
  let paused = false;
  let patchNumber = 0;
  let warrantyTickets = [];
  let activeLogs = [...project.stageDetails[0].logs];
  const stageDurationSec = 9.5; // ~9.5s per stage at 1x speed

  function pushLog(line) {
    activeLogs.push(line);
    if (activeLogs.length > 14) {
      activeLogs = activeLogs.slice(activeLogs.length - 14);
    }
  }

  function startProject(input) {
    project = buildProjectPlan(input);
    stageIndex = 0;
    stageProgress = 0.05;
    paused = false;
    patchNumber = 0;
    warrantyTickets = [];
    activeLogs = [...project.stageDetails[0].logs];
    return getState();
  }

  function jumpToStage(targetIdx) {
    const clamped = Math.max(0, Math.min(5, targetIdx));
    stageIndex = clamped;
    stageProgress = clamped === 5 ? 0.5 : 0.12;
    activeLogs = [];
    for (let i = 0; i <= clamped; i++) {
      for (const line of project.stageDetails[i].logs) {
        pushLog(line);
      }
    }
    return getState();
  }

  function triggerWarrantyTicket() {
    if (stageIndex < 5) {
      jumpToStage(5);
    }
    patchNumber += 1;
    const platKey = project.platforms[(patchNumber - 1) % project.platforms.length];
    const platMeta = PLATFORM_META[platKey] || PLATFORM_META.android;
    const title = platMeta.ticketSamples[(patchNumber - 1) % platMeta.ticketSamples.length];
    const ticketId = `WAR-${String(100 + patchNumber)}`;
    const version = `v1.0.${patchNumber}`;

    const ticket = {
      id: ticketId,
      platform: platMeta.label,
      title,
      version,
      status: 'ĐÃ VÁ HOTFIX',
      eta: '28 phút',
    };
    warrantyTickets = [ticket, ...warrantyTickets].slice(0, 5);
    pushLog(`[TICKET ${ticketId}] ${platMeta.label}: ${title}`);
    pushLog(`[HOTFIX ${version}] Đã kiểm thử & đẩy bản vá OTA/Updater thành công`);
    return ticket;
  }

  function setPaused(val) {
    paused = Boolean(val);
  }

  function setSpeed(val) {
    speed = [1, 2, 4].includes(val) ? val : 1;
  }

  function update(delta) {
    if (paused) return false;
    let stageChanged = false;

    if (stageIndex < 5) {
      stageProgress += (delta * speed) / stageDurationSec;
      if (stageProgress >= 1) {
        stageIndex += 1;
        stageProgress = stageIndex === 5 ? 0.2 : 0.02;
        stageChanged = true;
        for (const line of project.stageDetails[stageIndex].logs) {
          pushLog(line);
        }
      }
    } else {
      // Warranty stage stays continuously active (oscillates smoothly in 0.25..1.0)
      stageProgress = Math.min(1, stageProgress + (delta * speed) / (stageDurationSec * 1.5));
    }
    return stageChanged;
  }

  function getState() {
    const overallProgress =
      stageIndex === 5 && stageProgress >= 0.99
        ? 1
        : Math.min(1, (stageIndex + stageProgress) / 6);

    const stageStatus = DEPARTMENTS.map((_, idx) => {
      if (idx < stageIndex) return 'done';
      if (idx === stageIndex) return idx === 5 && stageProgress >= 0.99 ? 'active' : 'active';
      return 'pending';
    });

    return {
      project,
      stageIndex,
      stageProgress,
      overallProgress,
      stageStatus,
      currentDept: DEPARTMENTS[stageIndex],
      currentStageDetail: project.stageDetails[stageIndex],
      activeLogs: [...activeLogs],
      artifacts: project.artifacts.map((a) => ({
        ...a,
        ready: stageIndex > a.stage || (stageIndex === a.stage && stageProgress >= 0.65),
      })),
      warrantyTickets: [...warrantyTickets],
      version: `v1.0.${patchNumber}`,
      paused,
      speed,
    };
  }

  return {
    startProject,
    jumpToStage,
    triggerWarrantyTicket,
    setPaused,
    setSpeed,
    update,
    getState,
  };
}
