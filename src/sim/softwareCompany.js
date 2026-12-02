import { tr } from '../ui/i18n.js';

export const DEPARTMENTS = [
  {
    id: 'intake',
    index: 0,
    shortName: '1. Yêu cầu',
    name: '1. Yêu cầu & BA',
    badgeLabel: '1. YÊU CẦU & BA',
    color: '#38bdf8',
    colorHex: 0x38bdf8,
    stations: [0, 1, 2],
    summary: 'Tiếp nhận mô tả, phân tích nghiệp vụ & thiết kế wireframe UX/UI',
  },
  {
    id: 'planning',
    index: 1,
    shortName: '2. Kế hoạch',
    name: '2. Kế hoạch & Kiến trúc',
    badgeLabel: '2. KẾ HOẠCH & KIẾN TRÚC',
    color: '#818cf8',
    colorHex: 0x818cf8,
    stations: [3, 4, 5],
    summary: 'Thiết kế kiến trúc đa nền tảng, chia Sprint & dự trù tài nguyên',
  },
  {
    id: 'build',
    index: 2,
    shortName: '3. Xây dựng',
    name: '3. Xây dựng & Code',
    badgeLabel: '3. XÂY DỰNG & CODE',
    color: '#3b82f6',
    colorHex: 0x3b82f6,
    stations: [9, 10, 11],
    summary: 'Phát triển mã nguồn Android, Windows, Web/API & tích hợp CI',
  },
  {
    id: 'testing',
    index: 3,
    shortName: '4. Kiểm thử',
    name: '4. Kiểm thử & QA',
    badgeLabel: '4. KIỂM THỬ & QA',
    color: '#f59e0b',
    colorHex: 0xf59e0b,
    stations: [12, 13, 14],
    summary: 'Kiểm thử tự động E2E, bảo mật OWASP & hiệu năng đa thiết bị',
  },
  {
    id: 'release',
    index: 4,
    shortName: '5. Phân phối',
    name: '5. Đóng gói & Phân phối',
    badgeLabel: '5. ĐÓNG GÓI & PHÂN PHỐI',
    color: '#10b981',
    colorHex: 0x10b981,
    stations: [6, 7, 8],
    summary: 'Ký số bản cài đặt (.AAB, .MSIX/.EXE) & phát hành lên Store/CDN',
  },
  {
    id: 'warranty',
    index: 5,
    shortName: '6. Bảo hành',
    name: '6. Vận hành & Bảo hành',
    badgeLabel: '6. VẬN HÀNH & BẢO HÀNH',
    color: '#14b8a6',
    colorHex: 0x14b8a6,
    stations: [15, 16, 17],
    summary: 'Giám sát SLA 24/7, tiếp nhận ticket khách hàng & vá lỗi Hotfix',
  },
];

const DEPARTMENT_I18N = {
  vi: [
    {
      shortName: '1. Yêu cầu',
      name: '1. Yêu cầu & BA',
      badgeLabel: '1. YÊU CẦU & BA',
      summary: 'Tiếp nhận mô tả, phân tích nghiệp vụ & thiết kế wireframe UX/UI',
    },
    {
      shortName: '2. Kế hoạch',
      name: '2. Kế hoạch & Kiến trúc',
      badgeLabel: '2. KẾ HOẠCH & KIẾN TRÚC',
      summary: 'Thiết kế kiến trúc đa nền tảng, chia Sprint & dự trù tài nguyên',
    },
    {
      shortName: '3. Xây dựng',
      name: '3. Xây dựng & Code',
      badgeLabel: '3. XÂY DỰNG & CODE',
      summary: 'Phát triển mã nguồn Android, Windows, Web/API & tích hợp CI',
    },
    {
      shortName: '4. Kiểm thử',
      name: '4. Kiểm thử & QA',
      badgeLabel: '4. KIỂM THỬ & QA',
      summary: 'Kiểm thử tự động E2E, bảo mật OWASP & hiệu năng đa thiết bị',
    },
    {
      shortName: '5. Phân phối',
      name: '5. Đóng gói & Phân phối',
      badgeLabel: '5. ĐÓNG GÓI & PHÂN PHỐI',
      summary: 'Ký số bản cài đặt (.AAB, .MSIX/.EXE) & phát hành lên Store/CDN',
    },
    {
      shortName: '6. Bảo hành',
      name: '6. Vận hành & Bảo hành',
      badgeLabel: '6. VẬN HÀNH & BẢO HÀNH',
      summary: 'Giám sát SLA 24/7, tiếp nhận ticket khách hàng & vá lỗi Hotfix',
    },
  ],
  en: [
    {
      shortName: '1. Intake',
      name: '1. Intake & BA',
      badgeLabel: '1. INTAKE & BA',
      summary: 'Gather requirements, product specs & UX/UI wireframes',
    },
    {
      shortName: '2. Planning',
      name: '2. Planning & Architecture',
      badgeLabel: '2. PLANNING & ARCH',
      summary: 'Design cross-platform architecture, sprint split & capacity',
    },
    {
      shortName: '3. Build',
      name: '3. Engineering & Build',
      badgeLabel: '3. ENGINEERING & CODE',
      summary: 'Implement Android, Windows, Web/API & CI pipeline integration',
    },
    {
      shortName: '4. QA',
      name: '4. Testing & QA',
      badgeLabel: '4. TESTING & QA',
      summary: 'Automated E2E verification, OWASP security & performance QA',
    },
    {
      shortName: '5. Release',
      name: '5. Packaging & Release',
      badgeLabel: '5. PACKAGING & RELEASE',
      summary: 'Sign builds (.AAB, .MSIX/.EXE) & deploy to Store/CDN',
    },
    {
      shortName: '6. Ops & SLA',
      name: '6. Operations & Warranty',
      badgeLabel: '6. OPS & WARRANTY SLA',
      summary: 'Monitor 24/7 SLA telemetry, customer tickets & hotfix rollouts',
    },
  ],
};

/**
 * Mutate DEPARTMENTS in-place so 3D glass signs, LED wall, monitors, and UI stay in sync.
 */
export function applyDepartmentLanguage(lang = 'vi') {
  const dict = DEPARTMENT_I18N[lang === 'vi' ? 'vi' : 'en'];
  DEPARTMENTS.forEach((dept, idx) => {
    const trDept = dict[idx];
    if (trDept) {
      dept.shortName = trDept.shortName;
      dept.name = trDept.name;
      dept.badgeLabel = trDept.badgeLabel;
      dept.summary = trDept.summary;
    }
  });
}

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
    label: 'SmartPOS Bán Hàng',
    name: 'SmartPOS Bán Hàng Đa Chi Nhánh',
    platforms: ['android', 'windows'],
    warrantyMonths: 24,
    description:
      'Quản lý bán hàng tại quầy trên máy Windows (.EXE) và máy POS cầm tay Android (.APK); đồng bộ tồn kho thời gian thực, in hóa đơn nhiệt ESC/POS và quét mã QR thanh toán offline-first.',
  },
  {
    id: 'delivery',
    label: 'App Android Giao Hàng',
    name: 'ExpressShip Giao Hàng Tức Thời',
    platforms: ['android', 'web'],
    warrantyMonths: 12,
    description:
      'Ứng dụng tài xế Android theo dõi GPS nền, chụp ảnh POD giao hàng, tối ưu lộ trình và trang quản trị điều phối Web Dashboard thời gian thực.',
  },
  {
    id: 'win-erp',
    label: 'Windows Kế Toán ERP',
    name: 'VietLedger ERP Desktop',
    platforms: ['windows'],
    warrantyMonths: 24,
    description:
      'Phần mềm kế toán nội bộ trên Windows 11 (.NET 8 WinUI 3), xuất hóa đơn điện tử, ký số USB Token, phân quyền chi tiết và sao lưu SQLite/PostgreSQL tự động.',
  },
  {
    id: 'ai-cskh',
    label: 'AI CSKH Đa Nền Tảng',
    name: 'OmniCare AI Assistant Suite',
    platforms: ['android', 'windows', 'web', 'ios'],
    warrantyMonths: 24,
    description:
      'Trợ lý CSKH AI đa kênh đồng bộ trên Android, Windows Desktop, iOS và Web; định tuyến ticket tự động, gợi ý câu trả lời RAG và báo cáo SLA theo thời gian thực.',
  },
  {
    id: 'expense-wallet',
    label: 'Quản Lý Thu Chi Cá Nhân',
    name: 'Ví Thông Minh Thu Chi',
    platforms: ['android', 'windows'],
    warrantyMonths: 24,
    description:
      'Ứng dụng quản lý thu chi cá nhân, đặt ngân sách tháng, cảnh báo vượt hạn mức, biểu đồ dòng tiền theo danh mục và xuất báo cáo CSV cục bộ.',
  },
  {
    id: 'booking-clinic',
    label: 'Đặt Lịch Hẹn & Phòng Khám',
    name: 'BookCare Quản Lý Lịch Hẹn',
    platforms: ['android', 'web'],
    warrantyMonths: 18,
    description:
      'Hệ thống đặt lịch hẹn phòng khám và spa; kiểm tra trùng khung giờ tự động, quản lý hồ sơ khách hàng và nhắc lịch sắp tới.',
  },
  {
    id: 'android-pc-bridge',
    label: 'Điều Khiển PC Từ Android',
    name: 'MRT Bridge Android ↔ PC',
    platforms: ['windows', 'android'],
    warrantyMonths: 24,
    description:
      'Tiện ích kết nối Android và máy tính Windows qua LAN/ADB; gửi bàn phím, chuột, phím tắt nhanh, đồng bộ clipboard và truyền file 2 chiều.',
  },
  {
    id: 'liquid-glass-web',
    label: 'Website Kính Lỏng Hiện Đại',
    name: 'LiquidGlass Studio Landing',
    platforms: ['web'],
    warrantyMonths: 12,
    description:
      'Website giới thiệu sản phẩm phong cách kính lỏng (Liquid Glass), hỗ trợ chuyển chủ đề Sáng/Tối, bố cục responsive Desktop & Mobile và form liên hệ.',
  },
  {
    id: 'calc-dialer',
    label: 'Máy Tính & Quay Số Nhanh',
    name: 'SmartCalc & QuickDial',
    platforms: ['android', 'windows'],
    warrantyMonths: 24,
    description:
      'Ứng dụng máy tính bỏ túi kết hợp bàn phím quay số gọi điện 1 chạm, lưu danh bạ yêu thích, nhật ký phép tính và tùy chỉnh màu giao diện.',
  },
  {
    id: 'notes-kanban',
    label: 'Ghi Chú & Công Việc Kanban',
    name: 'FlowNote Checklist Pro',
    platforms: ['android', 'windows', 'web'],
    warrantyMonths: 12,
    description:
      'Ứng dụng ghi chú nhanh, danh sách công việc theo mức ưu tiên, nhắc việc hằng ngày, tìm kiếm tức thì và lưu trữ offline-first.',
  },
];

const PROJECT_TEMPLATE_I18N = {
  vi: {
    smartpos: {
      label: 'SmartPOS Bán Hàng',
      name: 'SmartPOS Bán Hàng Đa Chi Nhánh',
      description:
        'Quản lý bán hàng tại quầy trên máy Windows (.EXE) và máy POS cầm tay Android (.APK); đồng bộ tồn kho thời gian thực, in hóa đơn nhiệt ESC/POS và quét mã QR thanh toán offline-first.',
    },
    delivery: {
      label: 'App Android Giao Hàng',
      name: 'ExpressShip Giao Hàng Tức Thời',
      description:
        'Ứng dụng tài xế Android theo dõi GPS nền, chụp ảnh POD giao hàng, tối ưu lộ trình và trang quản trị điều phối Web Dashboard thời gian thực.',
    },
    'win-erp': {
      label: 'Windows Kế Toán ERP',
      name: 'VietLedger ERP Desktop',
      description:
        'Phần mềm kế toán nội bộ trên Windows 11 (.NET 8 WinUI 3), xuất hóa đơn điện tử, ký số USB Token, phân quyền chi tiết và sao lưu SQLite/PostgreSQL tự động.',
    },
    'ai-cskh': {
      label: 'AI CSKH Đa Nền Tảng',
      name: 'OmniCare AI Assistant Suite',
      description:
        'Trợ lý CSKH AI đa kênh đồng bộ trên Android, Windows Desktop, iOS và Web; định tuyến ticket tự động, gợi ý câu trả lời RAG và báo cáo SLA theo thời gian thực.',
    },
    'expense-wallet': {
      label: 'Quản Lý Thu Chi Cá Nhân',
      name: 'Ví Thông Minh Thu Chi',
      description:
        'Ứng dụng quản lý thu chi cá nhân, đặt ngân sách tháng, cảnh báo vượt hạn mức, biểu đồ dòng tiền theo danh mục và xuất báo cáo CSV cục bộ.',
    },
    'booking-clinic': {
      label: 'Đặt Lịch Hẹn & Phòng Khám',
      name: 'BookCare Quản Lý Lịch Hẹn',
      description:
        'Hệ thống đặt lịch hẹn phòng khám và spa; kiểm tra trùng khung giờ tự động, quản lý hồ sơ khách hàng và nhắc lịch sắp tới.',
    },
    'android-pc-bridge': {
      label: 'Điều Khiển PC Từ Android',
      name: 'MRT Bridge Android ↔ PC',
      description:
        'Tiện ích kết nối Android và máy tính Windows qua LAN/ADB; gửi bàn phím, chuột, phím tắt nhanh, đồng bộ clipboard và truyền file 2 chiều.',
    },
    'liquid-glass-web': {
      label: 'Website Kính Lỏng Hiện Đại',
      name: 'LiquidGlass Studio Landing',
      description:
        'Website giới thiệu sản phẩm phong cách kính lỏng (Liquid Glass), hỗ trợ chuyển chủ đề Sáng/Tối, bố cục responsive Desktop & Mobile và form liên hệ.',
    },
    'calc-dialer': {
      label: 'Máy Tính & Quay Số Nhanh',
      name: 'SmartCalc & QuickDial',
      description:
        'Ứng dụng máy tính bỏ túi kết hợp bàn phím quay số gọi điện 1 chạm, lưu danh bạ yêu thích, nhật ký phép tính và tùy chỉnh màu giao diện.',
    },
    'notes-kanban': {
      label: 'Ghi Chú & Công Việc Kanban',
      name: 'FlowNote Checklist Pro',
      description:
        'Ứng dụng ghi chú nhanh, danh sách công việc theo mức ưu tiên, nhắc việc hằng ngày, tìm kiếm tức thì và lưu trữ offline-first.',
    },
  },
  en: {
    smartpos: {
      label: 'SmartPOS Omnichannel',
      name: 'SmartPOS Omnichannel Suite',
      description:
        'Multi-branch point-of-sale across Windows (.EXE) and Android POS handhelds (.APK) with real-time inventory sync, thermal ESC/POS receipts, and offline-first QR payments.',
    },
    delivery: {
      label: 'ExpressShip Delivery',
      name: 'ExpressShip Live Logistics',
      description:
        'Android courier app featuring background GPS routing, photo POD capture, route optimization, and a real-time Web Operations dispatch dashboard.',
    },
    'win-erp': {
      label: 'Windows ERP Desktop',
      name: 'NexusLedger ERP Desktop',
      description:
        'Enterprise desktop accounting on Windows 11 (.NET 8 WinUI 3) with e-invoicing, hardware token signing, RBAC permissions, and automated SQLite/PostgreSQL backups.',
    },
    'ai-cskh': {
      label: 'AI Support Suite',
      name: 'OmniCare AI Assistant Suite',
      description:
        'Omnichannel AI customer care across Android, Windows Desktop, iOS, and Web featuring automated ticket routing, RAG reply drafting, and live SLA telemetry.',
    },
    'expense-wallet': {
      label: 'Personal Expense Tracker',
      name: 'SmartWallet Finance',
      description:
        'Personal income and expense tracker with monthly budgets, overspending alerts, category cash-flow charts, and local CSV export.',
    },
    'booking-clinic': {
      label: 'Appointment & Clinic Booking',
      name: 'BookCare Scheduler',
      description:
        'Clinic and spa appointment booking system with automatic slot-conflict detection, customer records, and upcoming reminders.',
    },
    'android-pc-bridge': {
      label: 'Android ↔ PC Remote Bridge',
      name: 'MRT Bridge Android ↔ PC',
      description:
        'Android and Windows PC companion over LAN/ADB for remote keyboard, mouse, quick shortcuts, clipboard sync, and two-way file transfer.',
    },
    'liquid-glass-web': {
      label: 'Liquid Glass Website',
      name: 'LiquidGlass Studio Landing',
      description:
        'Modern Liquid Glass product landing website with Light/Dark theme switch, responsive Desktop & Mobile layout, and contact form.',
    },
    'calc-dialer': {
      label: 'Calculator & Quick Dialer',
      name: 'SmartCalc & QuickDial',
      description:
        'Pocket calculator paired with one-tap phone dialer, favorite contacts, calculation history, and customizable UI themes.',
    },
    'notes-kanban': {
      label: 'Notes & Kanban Tasks',
      name: 'FlowNote Checklist Pro',
      description:
        'Fast note-taking and priority task checklist with daily reminders, instant search, and offline-first local storage.',
    },
  },
};

export function applyProjectTemplatesLanguage(lang = 'vi') {
  const dict = PROJECT_TEMPLATE_I18N[lang === 'vi' ? 'vi' : 'en'];
  PROJECT_TEMPLATES.forEach((tpl) => {
    const item = dict[tpl.id];
    if (item) {
      tpl.label = item.label;
      tpl.name = item.name;
      tpl.description = item.description;
    }
  });
}

const PLATFORM_META = {
  android: {
    label: 'Android',
    stack: 'Kotlin + Android SDK 35 (Views) + SharedPreferences',
    buildCmd: 'gradle bundleRelease',
    qaSuite: 'Android 14 Emulator E2E + UI Automator',
    packageExt: '.aab / .apk',
    channel: 'Google Play Console & Enterprise MDM',
    ticketSamples: [
      'Sửa lỗi crash CameraX trên Android 14 Samsung OneUI',
      'Tối ưu thời lượng pin dịch vụ đồng bộ nền WorkManager',
      'Cập nhật SDK thanh toán QR ngân hàng v2.4',
    ],
    ticketSamplesEn: [
      'Fix CameraX crash on Android 14 Samsung OneUI',
      'Optimize WorkManager background sync battery usage',
      'Upgrade bank QR payment SDK to v2.4',
    ],
  },
  windows: {
    label: 'Windows',
    stack: 'C# .NET 10 WinForms (Single-File .EXE) + JSON',
    buildCmd: 'dotnet publish -c Release -r win-x64',
    qaSuite: 'Windows 11 High-DPI & Print Spooler QA',
    packageExt: '.msix / .exe',
    channel: 'Microsoft Store & Signed Auto-Updater',
    ticketSamples: [
      'Vá lỗi in hóa đơn khổ 80mm trên Windows 11 24H2',
      'Khắc phục rò rỉ bộ nhớ khi mở nhiều tab báo cáo WinUI',
      'Cập nhật chứng chỉ ký số EV Code Signing',
    ],
    ticketSamplesEn: [
      'Patch 80mm thermal receipt printing on Windows 11 24H2',
      'Fix memory leak when switching multiple WinUI report tabs',
      'Renew EV Code Signing publisher certificate',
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
    ticketSamplesEn: [
      'Optimize inventory query reducing p95 latency from 220ms to 34ms',
      'Add WAF rate limiting to protect webhook ingestion endpoints',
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
    ticketSamplesEn: [
      'Fix Dynamic Island safe-area layout on iPhone 16 Pro',
      'Update APNs silent push background entitlement',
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

function parseFeatureBullets(description, platforms, override = null) {
  if (Array.isArray(override) && override.length > 0) {
    return override.map((s) => String(s || '').trim()).filter(Boolean).slice(0, 6);
  }
  const parts = (description || '')
    .split(/[;.\n,]+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 6);

  if (parts.length >= 3) {
    return parts.slice(0, 4);
  }
  const pNames = platforms.map((p) => PLATFORM_META[p]?.label || p).join(' + ');
  return [
    tr(`Nghiệp vụ cốt lõi đa nền tảng (${pNames})`, `Core cross-platform workflows (${pNames})`),
    tr('Đồng bộ dữ liệu thời gian thực & cơ chế offline-first', 'Real-time data sync & offline-first engine'),
    tr('Phân quyền bảo mật, nhật ký kiểm toán & báo cáo SLA', 'Role-based security, audit logs & SLA reports'),
  ];
}

function buildProjectPlan(input) {
  const platforms = Array.isArray(input.platforms) && input.platforms.length > 0
    ? input.platforms.filter((p) => PLATFORM_META[p])
    : ['android', 'windows'];
  const templateId = input.id || null;
  const name = (input.name || tr('SmartPOS Bán Hàng', 'SmartPOS Omnichannel Suite')).trim();
  const slug = slugify(name);
  const warrantyMonths = Number(input.warrantyMonths) || 24;
  const description = (input.description || PROJECT_TEMPLATES[0].description).trim();
  const features = parseFeatureBullets(description, platforms, input.features);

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
      title: tr('Tiếp nhận Yêu cầu & Phân tích BA', 'Intake & Business Analysis'),
      summary: tr(
        `Thu thập mô tả cho "${name}" trên ${platformLabels.join(' + ')}, tách ${features.length} module nghiệp vụ chính.`,
        `Scoped "${name}" across ${platformLabels.join(' + ')}, split into ${features.length} core modules.`
      ),
      deliverables: [
        tr(`Tài liệu đặc tả ${slug}-SRS-v1.pdf`, `SRS specification ${slug}-SRS-v1.pdf`),
        ...features.map((f) => `User Story: ${f}`),
      ],
      logs: [
        tr(`[BA] Khởi tạo hồ sơ dự án: "${name}"`, `[BA] Initialized project brief: "${name}"`),
        tr(`[PO] Xác định nền tảng mục tiêu: ${platformLabels.join(', ')}`, `[PO] Target platforms: ${platformLabels.join(', ')}`),
        tr('[UX] Hoàn thiện wireframe luồng màn hình chính & bảng màu hệ thống', '[UX] Completed core screen flows & design tokens'),
      ],
    },
    {
      index: 1,
      title: tr('Lên Kế hoạch & Kiến trúc Hệ thống', 'Planning & System Architecture'),
      summary: tr(
        `Chọn tech stack (${platformLabels.join(' / ')}), lập lịch Sprint & thiết kế DB/API Sync.`,
        `Selected tech stack (${platformLabels.join(' / ')}), sprint roadmap & Offline-Sync DB schema.`
      ),
      deliverables: [
        ...stacks,
        tr('Biểu đồ kiến trúc Event-Driven & Offline Sync', 'Event-Driven & Offline-First Sync Blueprint'),
        tr('Kế hoạch 4 Sprint + Ma trận rủi ro kỹ thuật', '4-Sprint Roadmap + Risk Matrix'),
      ],
      logs: [
        tr(`[ARCH] Chốt kiến trúc: ${stacks[0]}`, `[ARCH] Architecture locked: ${stacks[0]}`),
        ...(stacks[1] ? [tr(`[ARCH] Chốt client thứ 2: ${stacks[1]}`, `[ARCH] Secondary client: ${stacks[1]}`)] : []),
        tr('[SCRUM] Phân rã backlog 48 story points cho đội Xây dựng & QA', '[SCRUM] Broke down 48 story points for Build & QA'),
      ],
    },
    {
      index: 2,
      title: tr('Xây dựng & Lập trình Đa Nền Tảng', 'Multi-Platform Engineering & Build'),
      summary: tr(
        `Biên dịch đồng thời mã nguồn ${platformLabels.join(' & ')} với pipeline CI tích hợp liên tục.`,
        `Parallel compilation for ${platformLabels.join(' & ')} wired with continuous CI pipelines.`
      ),
      deliverables: [
        ...buildCmds.map((c) => `Build Pipeline: ${c}`),
        tr('Module đồng bộ API Real-time & mã hóa lưu trữ cục bộ', 'Real-time API sync & encrypted local storage'),
      ],
      logs: [
        ...buildCmds.map((c) => tr(`[DEV] Đang chạy: ${c} -> SUCCESS`, `[DEV] Running: ${c} -> SUCCESS`)),
        tr('[CORE] Tích hợp Auth SSO & Telemetry Agent hoàn tất', '[CORE] Integrated SSO Auth & Telemetry Agent'),
      ],
    },
    {
      index: 3,
      title: tr('Kiểm thử Tự động, Bảo mật & Hiệu năng', 'Automated QA, Security & Load Testing'),
      summary: tr(
        'Chạy toàn bộ test suite trên giả lập Android/Windows/Web, kiểm tra bảo mật & tải cao.',
        'Executing full E2E matrix on Android/Windows/Web plus OWASP security & load checks.'
      ),
      deliverables: [
        ...qaSuites,
        input.realQa
          ? tr(
              `Báo cáo kiểm thử thật: ${input.realQa.files} file • ${(Number(input.realQa.bytes) / 1024).toFixed(1)} KB • Cú pháp JS ${input.realQa.syntaxOk ? 'OK' : 'LỖI'} • Lỗi console: ${input.realQa.consoleMeasured ? `${input.realQa.consoleErrors.length} lỗi` : 'chưa đo được'}${input.realQa.aiGenerated ? ` • Code do AI thật (${input.realQa.model || ''})` : ' • Giao diện mẫu'}`,
              `Real QA report: ${input.realQa.files} file(s) • ${(Number(input.realQa.bytes) / 1024).toFixed(1)} KB • JS syntax ${input.realQa.syntaxOk ? 'OK' : 'FAIL'} • Console errors: ${input.realQa.consoleMeasured ? `${input.realQa.consoleErrors.length}` : 'not measured'}`
            )
          : tr('Báo cáo kiểm thử thật (chưa chạy — xem kết quả đo được trong Xưởng Thật)', 'Real QA report (not run yet — see measured results in Real Factory)'),
        tr('Kiểm định OWASP Top 10: chưa đo tự động', 'OWASP Top 10 scan: not auto-measured'),
      ],
      logs: [
        ...(input.realQa
          ? [
              `[QA] Kiểm thử thật: ${input.realQa.files} file • Cú pháp JS ${input.realQa.syntaxOk ? 'OK' : 'LỖI'}${input.realQa.syntaxErrors?.length ? ` (${input.realQa.syntaxErrors[0]})` : ''}`,
              `[QA] Lỗi console khi chạy preview: ${input.realQa.consoleMeasured ? `${input.realQa.consoleErrors.length} lỗi` : 'chưa đo được'}`,
            ]
          : qaSuites.map((q) => `[QA] ${q} -> chờ kết quả kiểm thử thật từ Xưởng Thật`)),
        tr('[SEC] Quét bảo mật & hiệu năng p95: chưa đo tự động', '[SEC] Security & p95 latency scan: not auto-measured'),
      ],
    },
    {
      index: 4,
      title: tr('Đóng gói, Ký số & Phân phối Sản phẩm', 'Packaging, Code-Signing & Release'),
      summary: tr(
        `Ký số chứng chỉ phát hành và đẩy gói cài đặt lên ${channels.join(' + ')}.`,
        `Signed production installers and published artifacts to ${channels.join(' + ')}.`
      ),
      deliverables: [
        ...artifacts.filter((a) => a.stage === 4).map((a) => tr(`Gói phát hành: ${a.name}`, `Release artifact: ${a.name}`)),
        ...channels.map((ch) => tr(`Kênh phân phối: ${ch}`, `Channel: ${ch}`)),
      ],
      logs: [
        tr('[REL] Ký số chứng chỉ doanh nghiệp & kiểm tra checksum SHA-256', '[REL] EV code-signed & SHA-256 verified'),
        ...channels.map((ch) => tr(`[DIST] Xuất bản thành công tới ${ch}`, `[DIST] Published successfully to ${ch}`)),
      ],
    },
    {
      index: 5,
      title: tr(`Vận hành 24/7 & Bảo hành (${warrantyMonths} tháng)`, `24/7 Operations & Warranty (${warrantyMonths}M SLA)`),
      summary: tr(
        'Theo dõi sức khỏe production theo SLA 99.98%, tiếp nhận ticket khách hàng và phát hành Hotfix tự động.',
        'Monitoring 99.98% SLA production telemetry, customer support tickets & automated OTA hotfixes.'
      ),
      deliverables: [
        tr(`Hợp đồng bảo hành ${warrantyMonths} tháng (SLA 99.98%)`, `${warrantyMonths}-month Enterprise SLA (99.98% uptime)`),
        tr('Kênh tiếp nhận lỗi 24/7 & cảnh báo Crashlytics/Sentry', '24/7 incident intake & Crashlytics/Sentry alerts'),
        tr('Quy trình vá lỗi nóng Hotfix OTA / Auto-Updater < 2 giờ', 'OTA / Auto-Updater hotfix SLA under 2 hours'),
      ],
      logs: [
        tr(`[SRE] Kích hoạt giám sát Production & bảo hành ${warrantyMonths} tháng`, `[SRE] Activated Production & ${warrantyMonths}M warranty SLA`),
        tr('[SLA] Uptime 99.98% • Chế độ hỗ trợ khách hàng đang hoạt động', '[SLA] Uptime 99.98% • Customer support online'),
      ],
    },
  ];

  return {
    templateId,
    name,
    slug,
    platforms,
    platformLabels,
    warrantyMonths,
    description,
    features,
    featuresOverride: Array.isArray(input.features) && input.features.length ? input.features : null,
    domainLabel: input.domainLabel || '',
    artifacts,
    stageDetails,
  };
}

export function createSoftwareCompanySim(initialTemplate = PROJECT_TEMPLATES[0]) {
  let project = buildProjectPlan(initialTemplate);
  let realQaReport = null; // Kết quả kiểm thử thật từ Xưởng Thật (null = chưa đo, không dùng số mẫu)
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
    const samples = tr(platMeta.ticketSamples, platMeta.ticketSamplesEn || platMeta.ticketSamples);
    const title = samples[(patchNumber - 1) % samples.length];
    const ticketId = `WAR-${String(100 + patchNumber)}`;
    const version = `v1.0.${patchNumber}`;

    const ticket = {
      id: ticketId,
      platform: platMeta.label,
      title,
      version,
      status: tr('ĐÃ VÁ HOTFIX', 'HOTFIX PATCHED'),
      eta: tr('28 phút', '28 mins'),
    };
    warrantyTickets = [ticket, ...warrantyTickets].slice(0, 5);
    pushLog(`[TICKET ${ticketId}] ${platMeta.label}: ${title}`);
    pushLog(
      tr(
        `[HOTFIX ${version}] Đã kiểm thử & đẩy bản vá OTA/Updater thành công`,
        `[HOTFIX ${version}] Verified & rolled out OTA/Updater patch`
      )
    );
    return ticket;
  }

  function applyBlueprint(bp) {
    // Align the 3D company with what the AI analyst actually concluded for THIS requirement
    const screens = bp?.uiSpec?.screens;
    project = buildProjectPlan({
      name: project.name,
      platforms: project.platforms,
      description: project.description,
      warrantyMonths: project.warrantyMonths,
      features: screens,
      domainLabel: bp?.domainLabel || '',
      realQa: realQaReport,
    });
    activeLogs = [];
    for (let i = 0; i <= stageIndex; i++) {
      for (const line of project.stageDetails[i].logs) {
        pushLog(line);
      }
    }
    return getState();
  }

  function refreshLanguage() {
    const matchedTpl = project.templateId
      ? PROJECT_TEMPLATES.find((t) => t.id === project.templateId)
      : null;
    const planInput = matchedTpl
      ? matchedTpl
      : {
          name: project.name,
          platforms: project.platforms,
          description: project.description,
          warrantyMonths: project.warrantyMonths,
          features: project.featuresOverride,
          domainLabel: project.domainLabel,
        };
    project = buildProjectPlan({ ...planInput, realQa: realQaReport });
    activeLogs = [];
    for (let i = 0; i <= stageIndex; i++) {
      for (const line of project.stageDetails[i].logs) {
        pushLog(line);
      }
    }
    return getState();
  }

  /** Cập nhật giai đoạn Kiểm thử trong mô phỏng 3D bằng kết quả đo thật từ Xưởng Thật. */
  function setRealQaReport(report) {
    realQaReport = report || null;
    project = buildProjectPlan({
      name: project.name,
      platforms: project.platforms,
      description: project.description,
      warrantyMonths: project.warrantyMonths,
      features: project.featuresOverride,
      domainLabel: project.domainLabel,
      realQa: realQaReport,
    });
    activeLogs = [];
    for (let i = 0; i <= stageIndex; i++) {
      for (const line of project.stageDetails[i].logs) {
        pushLog(line);
      }
    }
    return getState();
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
    refreshLanguage,
    applyBlueprint,
    setRealQaReport,
    setPaused,
    setSpeed,
    update,
    getState,
  };
}
