import { buildUiPreviewHtml } from './uiPreview.js';
const DOMAIN_DEFS = [
  {
    id: 'gps_mock',
    label: 'GPS Mock & Location Utility',
    // Require explicit GPS/mock-location terms so "vị trí kho" or "bản đồ cửa hàng" doesn't misclassify as GPS Mock.
    keywords: [
      'gps',
      'mock location',
      'gia lap vi tri',
      'gia lap gps',
      'toa do gps',
      'latitude',
      'longitude',
      'fake gps',
      'geofence',
      'gpx',
    ],
  },
  {
    id: 'pos_sales',
    label: 'POS & Retail Sales',
    keywords: [
      'pos',
      'ban hang',
      'hoa don',
      'thu ngan',
      'tinh tien',
      'retail',
      'kho hang',
      'ton kho',
      'cafe',
      'quan an',
      'nha hang',
      'sieu thi',
    ],
  },
  {
    id: 'finance_expense',
    label: 'Tài chính & Quản lý Thu Chi',
    keywords: [
      'thu chi',
      'chi tieu',
      'tai chinh',
      'ngan sach',
      'cong no',
      'ke toan',
      'so quy',
      'expense',
      'budget',
      'finance',
      'wallet',
      'dong tien',
    ],
  },
  {
    id: 'booking_schedule',
    label: 'Đặt lịch & Quản lý Lịch hẹn',
    keywords: [
      'dat lich',
      'lich hen',
      'booking',
      'appointment',
      'thoi khoa bieu',
      'lich lam viec',
      'phong kham',
      'spa',
      'san bong',
      'lich trinh',
    ],
  },
  {
    id: 'device_bridge',
    label: 'Kết nối & Điều khiển Thiết bị (PC ↔ Mobile)',
    keywords: [
      'android pc',
      'pc android',
      'dieu khien windows',
      'dieu khien may tinh',
      'ket noi dien thoai',
      'truyen file',
      'adb',
      'remote desktop',
      'mirror',
      'screen share',
      'ban phim ao',
      'chuot ao',
    ],
  },
  {
    id: 'ai_assistant',
    label: 'Trợ lý AI & Tự động hóa',
    keywords: [
      'tro ly ai',
      'tro ly ao',
      'ai agent',
      'chatbot',
      'giong noi',
      'voice assistant',
      'tu dong hoa',
      'automation',
      'ocr',
      'gemini',
      'llm',
    ],
  },
  {
    id: 'web_landing',
    label: 'Website & Giao diện Trực tuyến',
    keywords: [
      'website',
      'landing page',
      'trang web',
      'portfolio',
      'kinh long',
      'liquid glass',
      'glassmorphism',
      'gioi thieu san pham',
      'blog',
      'web app',
    ],
  },
  {
    id: 'notes_tasks',
    label: 'Notes, Tasks & Checklist',
    keywords: [
      'ghi chu',
      'note',
      'todo',
      'checklist',
      'nhac viec',
      'cong viec',
      'task',
      'kanban',
      'nhat ky',
      'diary',
      'reminder',
    ],
  },
  {
    id: 'calculator_dialer',
    label: 'Máy tính & Gọi điện (Calculator & Dialer)',
    keywords: [
      'calculator',
      'phep tinh',
      'may tinh bo tui',
      'may tinh cam tay',
      'goi dien',
      'cuoc goi',
      'dialer',
      'quay so',
      'nghe goi',
      'phone call',
      'bam so',
      'danh ba',
    ],
  },
  {
    id: 'records_crm',
    label: 'Quản lý Hồ sơ & Vận hành (CRM/Operations)',
    keywords: [
      'quan ly',
      'nhan khau',
      'nhan su',
      'khach hang',
      'ho so',
      'cu dan',
      'sinh vien',
      'hoc sinh',
      'benh nhan',
      'phong tro',
      'crm',
      'erp',
      'hr',
      'member',
      'resident',
      'patient',
    ],
  },
];

function foldText(str) {
  return String(str || '')
    .replace(/[đĐ]/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function normalizeWords(str) {
  return ` ${foldText(str).replace(/[^a-z0-9]+/g, ' ').trim()} `;
}

function keywordHits(hay, kw) {
  // short keywords must match whole words (avoid "pos" in "posture", "hr" in "chrome")
  return kw.length <= 4 ? hay.includes(` ${kw} `) : hay.includes(kw);
}

export function detectAppDomain(name = '', description = '') {
  const nameHay = normalizeWords(name);
  const descHay = normalizeWords(description);
  let best = null;
  for (const def of DOMAIN_DEFS) {
    let score = 0;
    for (const kw of def.keywords) {
      if (keywordHits(nameHay, kw)) score += 3; // the app name is the strongest signal
      if (keywordHits(descHay, kw)) score += 2;
    }
    if (score > 0 && (!best || score > best.score)) best = { def, score };
  }
  if (best) return { domain: best.def.id, domainLabel: best.def.label };
  return { domain: 'smart_workspace', domainLabel: 'Smart Business Workspace' };
}

const REQUIREMENT_FLAG_DEFS = [
  { id: 'contacts', label: 'Danh bạ / xem liên hệ', re: /danh ba|contact|lien he|so dien thoai da luu/ },
  { id: 'customizable', label: 'Giao diện tùy chỉnh (màu / chủ đề)', re: /tuy chinh|tuy bien|customi[sz]|theme|doi mau|doi giao dien|ca nhan hoa/ },
  { id: 'dialer', label: 'Bàn phím quay số / gọi điện', re: /quay so|ban phim|goi dien|cuoc goi|dialer|keypad/ },
  { id: 'calculator', label: 'Máy tính cơ bản (+ − × ÷)', re: /may tinh|calculator|phep tinh|tinh toan/ },
  { id: 'history', label: 'Lịch sử / nhật ký', re: /lich su|nhat ky|history|log/ },
  { id: 'export', label: 'Xuất dữ liệu / báo cáo', re: /xuat|export|bao cao|report|csv/ },
  { id: 'search', label: 'Tìm kiếm nhanh', re: /tim kiem|search|loc nhanh/ },
  { id: 'offline', label: 'Lưu cục bộ / offline', re: /offline|luu cuc bo|khong can mang/ },
];

/** Extract exactly what the user asked for so analysis and UI can be traced back to the input. */
// "Không cần danh bạ", "bỏ lịch sử", "không có chức năng xuất" must NOT switch the feature on.
const NEGATION_BEFORE = /(?:^| )(?:khong|dung|bo|loai tru)(?: (?:can|co|lam|dung|bao gom|ho tro|muon|them|chuc nang|tinh nang|man hinh)){0,3} ?$/;

function isNegatedAt(hay, index) {
  return NEGATION_BEFORE.test(hay.slice(Math.max(0, index - 40), index));
}

function flagHit(def, hay) {
  const re = new RegExp(def.re.source, 'g');
  let m;
  while ((m = re.exec(hay))) {
    if (!isNegatedAt(hay, m.index)) return true;
    if (m[0].length === 0) re.lastIndex += 1;
  }
  return false;
}

export function detectRequirementFlags(name = '', description = '') {
  const hay = normalizeWords(`${name} ${description}`);
  const flags = {};
  const matched = [];
  for (const def of REQUIREMENT_FLAG_DEFS) {
    const hit = flagHit(def, hay);
    flags[def.id] = hit;
    if (hit) matched.push({ id: def.id, label: def.label });
  }
  return { flags, matched };
}

/** Extract concrete clauses directly from the user's description so analysis always stays on-topic. */
function extractRequirementClauses(name = '', description = '') {
  const raw = String(description || name || '').trim();
  if (!raw) return [];
  const parts = raw
    .split(/[\n.;•+|]+|\s*[-–—]\s+|,\s+|\s+(?:và|gồm|bao gồm|kèm|hỗ trợ|với)\s+/i)
    .map((s) => s.trim())
    .filter((s) => s.length >= 4 && s.length <= 120);
  const seen = new Set();
  const out = [];
  for (const p of parts) {
    const key = foldText(p);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(p);
    if (out.length >= 6) break;
  }
  return out;
}

export function escapeCSharp(str) {
  return String(str || '')
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/\r?\n/g, ' ');
}

export function escapeKotlin(str) {
  return String(str || '')
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/\$/g, '\\$')
    .replace(/\r?\n/g, ' ');
}

export function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function extractBullets(description) {
  const parts = String(description || '')
    .split(/[;.\n,]+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 4);
  if (parts.length > 0) return parts.slice(0, 8);
  return ['Quản lý dữ liệu cục bộ an toàn', 'Xử lý nghiệp vụ theo thời gian thực', 'Xuất báo cáo & bảo hành SLA'];
}

export async function tryEnrichSpecWithAi({ name, description, domain, geminiApiKey = '' }) {
  const key = String(geminiApiKey || process.env.GEMINI_API_KEY || '').trim();
  if (!key) return null;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    const prompt = [
      `App Name: ${name}`,
      `Domain: ${domain}`,
      `Requirements: ${description || name}`,
      'Return strict JSON with keys:',
      '{"tagline":"short 1-line summary","guideSteps":["step 1","step 2","step 3","step 4"],"presetItems":["item 1","item 2","item 3","item 4"]}',
    ].join('\n');

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(key)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.3 },
        }),
      }
    );
    clearTimeout(timer);
    if (!res.ok) return null;
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const parsed = JSON.parse(text);
    return {
      tagline: typeof parsed.tagline === 'string' ? parsed.tagline.slice(0, 120) : '',
      guideSteps: Array.isArray(parsed.guideSteps)
        ? parsed.guideSteps.map((s) => String(s || '').trim()).filter(Boolean).slice(0, 6)
        : [],
      presetItems: Array.isArray(parsed.presetItems)
        ? parsed.presetItems.map((s) => String(s || '').trim()).filter(Boolean).slice(0, 6)
        : [],
    };
  } catch {
    return null;
  }
}

export function buildAppSpec({
  name,
  slug,
  safeId,
  pkgSlug,
  description = '',
  platforms = ['windows', 'android'],
  warrantyMonths = 24,
  aiSpec = null,
  blueprint = null,
}) {
  const cleanName = String(name || 'MRT Smart App').trim();
  const cleanDesc = String(description || cleanName).trim();
  const detected = detectAppDomain(cleanName, cleanDesc);
  const resolvedDomain = blueprint?.domain || detected.domain;
  const resolvedDomainLabel = blueprint?.domainLabel || detected.domainLabel;
  const bullets = extractBullets(cleanDesc);
  const blueprintScreens = Array.isArray(blueprint?.uiSpec?.screens) ? blueprint.uiSpec.screens : [];
  const traceLabels = Array.isArray(blueprint?.requirementTrace)
    ? blueprint.requirementTrace.map((t) => t?.label).filter(Boolean)
    : [];

  const defaultGuides =
    resolvedDomain === 'gps_mock'
      ? [
          'Bước 1: Mở Cài đặt Điện thoại -> Giới thiệu điện thoại -> Chạm 7 lần vào "Số bản dựng" để bật Tùy chọn nhà phát triển.',
          'Bước 2: Vào Tùy chọn nhà phát triển -> Ứng dụng vị trí mô phỏng (Mock Location App) -> Chọn ứng dụng này.',
          'Bước 3: Cấp quyền Vị trí chính xác (ACCESS_FINE_LOCATION) và bật GPS trên thiết bị.',
          'Bước 4: Chọn thành phố mẫu hoặc nhập Lat/Lng rồi nhấn Bắt đầu Giả lập GPS; trên Windows dùng ADB để điều khiển thiết bị qua USB.',
        ]
      : resolvedDomain === 'calculator_dialer'
        ? [
            'Bước 1: Sử dụng bàn phím số 0-9 và các phép tính (+, -, ×, ÷, %) để tính toán nhanh với lịch sử tự động lưu.',
            'Bước 2: Chuyển sang tab Gọi điện (Dialer) hoặc bấm nút Gọi nhanh để quay số trực tiếp trên Android (Intent ACTION_DIAL) / Windows.',
            'Bước 3: Lưu danh bạ thường dùng để gọi 1 chạm và đồng bộ nhật ký cuộc gọi cục bộ.',
          ]
        : blueprint?.programmingDirection?.length
          ? blueprint.programmingDirection.slice(0, 6)
          : bullets;

  const uiSpec = blueprint?.uiSpec || {};
  return {
    name: cleanName,
    slug,
    safeId,
    pkgSlug: pkgSlug || slug.replace(/[^a-z0-9]/g, '').slice(0, 20) || 'mrtapp',
    description: cleanDesc,
    platforms: Array.isArray(platforms) && platforms.length > 0 ? platforms : ['windows'],
    warrantyMonths: Number(warrantyMonths) || 24,
    domain: resolvedDomain,
    domainLabel: resolvedDomainLabel,
    bullets: traceLabels.length ? traceLabels : bullets,
    tagline: aiSpec?.tagline || blueprint?.problemSummary || cleanDesc.slice(0, 110),
    guideSteps: aiSpec?.guideSteps?.length ? aiSpec.guideSteps : defaultGuides,
    presetItems: aiSpec?.presetItems?.length
      ? aiSpec.presetItems
      : blueprintScreens.length
        ? blueprintScreens
        : traceLabels.length
          ? traceLabels
          : bullets,
    theme: uiSpec.theme === 'light' ? 'light' : 'dark',
    accentColor: uiSpec.accentColor || '#38bdf8',
    layoutMode: uiSpec.layoutMode || 'standard',
    glassStyle: uiSpec.glassStyle || 'none',
    extraFeatures: Array.isArray(uiSpec.extraFeatures) ? uiSpec.extraFeatures : [],
    extraControls: Array.isArray(uiSpec.extraControls) ? uiSpec.extraControls : [],
    screens: Array.isArray(uiSpec.screens) ? uiSpec.screens : [],
    revisionNumber: Number(blueprint?.revisionNumber) || 1,
    requirementFlags: blueprint?.requirementFlags || detectRequirementFlags(cleanName, cleanDesc).flags,
    revisionSummary: blueprint?.revisionSummary || '',
    programmingDirection: Array.isArray(blueprint?.programmingDirection) ? blueprint.programmingDirection : [],
  };
}

function buildDomainBlueprintDefaults(domain, name, description, platforms) {
  const platText = platforms.map((p) => p.toUpperCase()).join(' + ');
  if (domain === 'calculator_dialer') {
    return {
      problemSummary: `Xây dựng ứng dụng "${name}" kết hợp Máy tính cá nhân chính xác và module Quay số / Thực hiện cuộc gọi (${platText}).`,
      programmingDirection: [
        'Tách Engine tính toán biểu thức (ArithmeticState + History Stack) độc lập khỏi lớp UI để dùng chung giữa Desktop & Mobile.',
        'Thiết kế màn hình chính 2 phân khu / 2 tab rõ ràng: Máy tính bấm số lớn dễ thao tác & Bàn phím gọi điện (Dialer + Danh bạ gọi nhanh).',
        'Trên Android: tích hợp Intent.ACTION_DIAL mở trình gọi hệ thống không cần xin quyền nguy hiểm, kèm lưu nhật ký cuộc gọi cục bộ bằng SharedPreferences/JSON.',
        'Trên Windows: dựng WinForms Split UI gồm Bàn phím Máy tính + Bộ quay số & Nhật ký cuộc gọi + hỗ trợ tel: URI / ADB Dial.',
        'Lưu trữ lịch sử phép tính và danh bạ gọi nhanh cục bộ (JSON / LocalStorage) để mở lại không mất dữ liệu.',
      ],
      modules: [
        { name: 'CalculatorEngine', owner: 'AGENT-TL-05 Tuấn Kiệt', detail: 'Bộ xử lý phép tính, bộ nhớ lịch sử và kiểm tra chia cho 0' },
        { name: 'Dialer & QuickCall', owner: 'AGENT-AND-10 Phúc Thịnh', detail: 'Quay số, danh bạ gọi nhanh, đồng hồ đếm thời lượng cuộc gọi' },
        { name: 'Adaptive UI Shell', owner: 'AGENT-UX-03 Quốc Anh', detail: 'Giao diện 2 tab Máy tính / Cuộc gọi tương thích cảm ứng & desktop' },
        { name: 'Local Persistence', owner: 'AGENT-BE-12 Linh Trần', detail: 'Lưu lịch sử phép tính, danh bạ & log cuộc gọi offline-first' },
      ],
      screens: ['Màn hình Máy tính (Calculator + History)', 'Màn hình Gọi điện (Dialer + Quick Contacts)', 'Nhật ký Cuộc gọi & Cài đặt'],
    };
  }
  if (domain === 'gps_mock') {
    return {
      problemSummary: `Xây dựng công cụ giả lập vị trí GPS & điều khiển tọa độ đa nền tảng (${platText}) cho "${name}".`,
      programmingDirection: [
        'Tách lớp MockLocationController quản lý tọa độ Lat/Lng, tốc độ di chuyển và lộ trình GPX.',
        'Tích hợp bản đồ trực quan, danh sách thành phố mẫu và lưu tọa độ yêu thích cục bộ.',
        'Android dùng LocationManager.setTestProviderLocation + quyền ACCESS_MOCK_LOCATION; Windows hỗ trợ xuất lệnh ADB điều khiển nhanh.',
      ],
      modules: [
        { name: 'Coordinate & Map Core', owner: 'AGENT-ARC-04 Huy Hoàng', detail: 'Xử lý Lat/Lng, preset tọa độ và xuất GPX' },
        { name: 'Mock Provider Service', owner: 'AGENT-AND-10 Phúc Thịnh', detail: 'Cấu hình Test Provider & Developer Options trên Android' },
        { name: 'ADB Desktop Bridge', owner: 'AGENT-WIN-11 Bảo Long', detail: 'Đồng bộ tọa độ từ Windows PC xuống thiết bị qua ADB' },
      ],
      screens: ['Bảng điều khiển Tọa độ & Bản đồ', 'Danh sách Tọa độ đã lưu', 'Hướng dẫn Developer Options & ADB'],
    };
  }
  if (domain === 'pos_sales') {
    return {
      problemSummary: `Xây dựng phần mềm bán hàng POS & quản lý kho cho "${name}" trên ${platText}.`,
      programmingDirection: [
        'Thiết kế mô hình Sản phẩm - Giỏ hàng - Hóa đơn - Tồn kho đồng bộ theo thời gian thực.',
        'Hỗ trợ tìm nhanh sản phẩm, tính tổng tiền tự động, xuất hóa đơn/CSV và lưu dữ liệu offline-first.',
        'Tối ưu thao tác thu ngân 1 chạm trên màn hình cảm ứng Android và bàn phím/chuột trên Windows.',
      ],
      modules: [
        { name: 'POS Checkout & Cart', owner: 'AGENT-WIN-11 Bảo Long', detail: 'Chọn món, tính tiền, chiết khấu & thanh toán' },
        { name: 'Inventory & Sync', owner: 'AGENT-BE-12 Linh Trần', detail: 'Trừ tồn kho tức thời và lưu sổ bán hàng' },
        { name: 'Mobile POS UI', owner: 'AGENT-AND-10 Phúc Thịnh', detail: 'Màn hình bán hàng gọn nhẹ trên Android' },
      ],
      screens: ['Quầy Thu ngân (POS)', 'Kho hàng & Doanh thu', 'Lịch sử Hóa đơn'],
    };
  }
  if (domain === 'notes_tasks') {
    return {
      problemSummary: `Xây dựng ứng dụng ghi chú, danh sách công việc & nhắc việc "${name}" (${platText}).`,
      programmingDirection: [
        'Xây dựng cấu trúc TaskItem (Tiêu đề, Nhóm, Ưu tiên, Trạng thái hoàn thành, Thời hạn).',
        'Cung cấp bộ lọc nhanh (Tất cả / Đang làm / Hoàn tất), tìm kiếm tức thì và lưu cục bộ.',
      ],
      modules: [
        { name: 'Task Store & Filter', owner: 'AGENT-BE-12 Linh Trần', detail: 'CRUD công việc, tìm kiếm và xuất CSV' },
        { name: 'Checklist UX', owner: 'AGENT-UX-03 Quốc Anh', detail: 'Thao tác đánh dấu hoàn thành 1 chạm' },
      ],
      screens: ['Danh sách Công việc & Ghi chú', 'Thống kê Tiến độ'],
    };
  }
  if (domain === 'finance_expense') {
    return {
      problemSummary: `Xây dựng ứng dụng Tài chính & Thu chi "${name}" theo dõi dòng tiền, ngân sách và báo cáo (${platText}).`,
      programmingDirection: [
        'Thiết kế TransactionEntity (Khoản thu/chi, Danh mục, Ví/Tài khoản, Số tiền, Ngày giao dịch, Ghi chú).',
        'Tạo màn hình Tổng quan số dư, biểu đồ thu/chi theo danh mục và bộ lọc theo tháng/tuần.',
        'Hỗ trợ nhập nhanh giao dịch trong 3 giây, cảnh báo vượt ngân sách và xuất bảng kê CSV.',
      ],
      modules: [
        { name: 'Ledger & Budget Core', owner: 'AGENT-BE-12 Linh Trần', detail: 'Sổ cái thu chi, tính số dư và cảnh báo hạn mức' },
        { name: 'Analytics & Charts', owner: 'AGENT-UX-03 Quốc Anh', detail: 'Biểu đồ cơ cấu chi tiêu & báo cáo tháng' },
        { name: 'Local Vault & CSV', owner: 'AGENT-TL-05 Tuấn Kiệt', detail: 'Lưu cục bộ an toàn & xuất file CSV' },
      ],
      screens: ['Tổng quan Số dư & Thu/Chi', 'Sổ Giao dịch & Nhập nhanh', 'Ngân sách & Báo cáo'],
    };
  }
  if (domain === 'booking_schedule') {
    return {
      problemSummary: `Xây dựng hệ thống Đặt lịch & Quản lý Lịch hẹn "${name}" (${platText}) trực quan, tránh trùng giờ.`,
      programmingDirection: [
        'Xây dựng BookingSlot (Khách hàng/Tiêu đề, Khung giờ bắt đầu–kết thúc, Trạng thái: Chờ / Xác nhận / Hoàn tất).',
        'Kiểm tra xung đột khung giờ tự động khi tạo hoặc dời lịch hẹn.',
        'Hiển thị lịch theo ngày/tuần, tìm kiếm nhanh và nhắc lịch sắp tới.',
      ],
      modules: [
        { name: 'Schedule Conflict Engine', owner: 'AGENT-TL-05 Tuấn Kiệt', detail: 'Kiểm tra trùng lịch & quản lý khung giờ' },
        { name: 'Calendar & Slot UI', owner: 'AGENT-UX-03 Quốc Anh', detail: 'Lịch ngày/tuần & đặt lịch 1 chạm' },
        { name: 'Customer & Reminder', owner: 'AGENT-BE-12 Linh Trần', detail: 'Lưu hồ sơ khách & trạng thái lịch hẹn' },
      ],
      screens: ['Lịch hẹn Hôm nay & Tuần', 'Đặt lịch mới & Kiểm tra trống', 'Danh sách Khách & Trạng thái'],
    };
  }
  if (domain === 'device_bridge') {
    return {
      problemSummary: `Xây dựng công cụ kết nối & điều khiển thiết bị "${name}" giữa Android và Windows PC (${platText}).`,
      programmingDirection: [
        'Tách lớp DeviceTransport (ADB / WebSocket / LAN HTTP) để phát hiện thiết bị và truyền lệnh độ trễ thấp.',
        'Xây dựng bảng điều khiển 2 chiều: gửi phím/chuột/lệnh nhanh, đồng bộ clipboard và truyền file.',
        'Hiển thị trạng thái kết nối thời gian thực, nhật ký lệnh và cơ chế tự kết nối lại khi rớt mạng.',
      ],
      modules: [
        { name: 'Device Bridge Transport', owner: 'AGENT-WIN-11 Bảo Long', detail: 'Kết nối ADB/LAN, gửi lệnh & truyền file' },
        { name: 'Remote Control Panel', owner: 'AGENT-UX-03 Quốc Anh', detail: 'Bàn phím điều khiển, phím tắt & clipboard' },
        { name: 'Android Companion', owner: 'AGENT-AND-10 Phúc Thịnh', detail: 'Dịch vụ nhận lệnh & phản hồi trạng thái trên Android' },
      ],
      screens: ['Kết nối Thiết bị & Trạng thái', 'Bảng Điều khiển & Phím tắt', 'Truyền File & Nhật ký Lệnh'],
    };
  }
  if (domain === 'ai_assistant') {
    return {
      problemSummary: `Xây dựng Trợ lý AI & Tự động hóa "${name}" (${platText}) bám sát yêu cầu: ${description || name}.`,
      programmingDirection: [
        'Thiết kế Prompt/Intent Router tách biệt giữa hội thoại tự nhiên và thực thi tác vụ có cấu trúc.',
        'Hỗ trợ ngữ cảnh đa lượt, phản hồi nhanh (streaming/voice) và lưu lịch sử phiên làm việc.',
        'Cung cấp cấu hình API Key / mô hình AI, nhật ký thực thi và nút chạy lại tác vụ 1 chạm.',
      ],
      modules: [
        { name: 'AI Orchestrator', owner: 'AGENT-ARC-04 Huy Hoàng', detail: 'Điều phối prompt, ngữ cảnh và gọi công cụ' },
        { name: 'Assistant Chat & Voice UI', owner: 'AGENT-UX-03 Quốc Anh', detail: 'Khung chat/giọng nói & thẻ kết quả trực quan' },
        { name: 'Session History Store', owner: 'AGENT-BE-12 Linh Trần', detail: 'Lưu hội thoại, cấu hình model & log tác vụ' },
      ],
      screens: ['Trợ lý Hội thoại & Tác vụ', 'Quy trình Tự động hóa', 'Cấu hình Model & API'],
    };
  }
  if (domain === 'web_landing') {
    return {
      problemSummary: `Xây dựng Website / Giao diện trực tuyến "${name}" (${platText}) theo đúng nội dung: ${description || name}.`,
      programmingDirection: [
        'Tổ chức bố cục rõ ràng: Hero đúng chủ đề, khu vực tính năng/sản phẩm cốt lõi, bảng giá/thông tin và CTA.',
        'Thiết kế responsive chuẩn Desktop & Mobile, hỗ trợ chuyển chủ đề (Sáng/Tối/Kính lỏng) mượt mà.',
        'Tối ưu tốc độ tải, điều hướng mượt và form liên hệ/tương tác hoạt động ngay.',
      ],
      modules: [
        { name: 'Visual Layout & Theme', owner: 'AGENT-UX-03 Quốc Anh', detail: 'Bố cục Hero, thẻ nội dung & hiệu ứng hiện đại' },
        { name: 'Interactive Sections', owner: 'AGENT-TL-05 Tuấn Kiệt', detail: 'Bộ lọc, tab, form tương tác & đa thiết bị' },
        { name: 'SEO & Export Bundle', owner: 'AGENT-BE-12 Linh Trần', detail: 'Tối ưu metadata & đóng gói HTML/CSS/JS sạch' },
      ],
      screens: ['Trang chủ & Hero đúng chủ đề', 'Khu vực Tính năng / Sản phẩm', 'Liên hệ & Cấu hình Giao diện'],
    };
  }
  if (domain === 'records_crm') {
    return {
      problemSummary: `Xây dựng hệ thống Quản lý "${name}" (${platText}) theo sát nghiệp vụ: ${description || name}.`,
      programmingDirection: [
        `Chuẩn hóa thực thể dữ liệu cho "${name}" (Mã, Tên/Tiêu đề, Phân nhóm, Trạng thái xử lý, Ghi chú, Ngày cập nhật).`,
        'Xây dựng bảng/danh sách quản lý kèm tìm kiếm tức thì, lọc theo trạng thái và thao tác Thêm/Sửa/Xóa 1 chạm.',
        'Tích hợp thẻ thống kê tổng quan theo trạng thái, lưu cục bộ an toàn và xuất báo cáo CSV.',
      ],
      modules: [
        { name: 'Records CRUD & Filter', owner: 'AGENT-BE-12 Linh Trần', detail: 'Lưu trữ hồ sơ, tìm kiếm & lọc theo trạng thái' },
        { name: 'Management Dashboard UI', owner: 'AGENT-UX-03 Quốc Anh', detail: 'Bảng quản lý, thẻ KPI & form nhập liệu nhanh' },
        { name: 'Export & Packaging', owner: 'AGENT-TL-05 Tuấn Kiệt', detail: 'Xuất CSV & đóng gói đa nền tảng' },
      ],
      screens: [`Danh sách & Quản lý ${name}`, 'Thêm / Cập nhật Hồ sơ', 'Thống kê & Xuất CSV'],
    };
  }
  const customClauses = extractRequirementClauses(name, description);
  const dynamicScreens =
    customClauses.length >= 2
      ? customClauses.slice(0, 4).map((c, i) => `${i + 1}. ${c.slice(0, 48)}`)
      : [`Không gian chính: ${name}`, 'Quản lý Dữ liệu & Tác vụ', 'Cấu hình & Báo cáo'];
  const dynamicDirections =
    customClauses.length > 0
      ? [
          `Xây dựng đúng trọng tâm "${name}" với ${customClauses.length} đầu mục từ mô tả: ${customClauses.join(' • ')}.`,
          'Tổ chức mô hình dữ liệu và luồng thao tác bám sát từng chức năng người dùng nêu, tránh thêm màn hình thừa.',
          'Hỗ trợ tìm kiếm, lưu cục bộ offline-first và đồng bộ giao diện Desktop + Mobile.',
        ]
      : [
          `Chuẩn hóa mô hình dữ liệu & nghiệp vụ cốt lõi cho "${name}".`,
          'Xây dựng giao diện trực quan gồm thao tác chính, tìm kiếm tức thì, thêm/sửa/xóa và xuất dữ liệu.',
          'Đảm bảo lưu trữ cục bộ an toàn và chạy mượt trên các nền tảng đã chọn.',
        ];
  return {
    problemSummary: `Phân tích & xây dựng "${name}" (${platText}) bám sát yêu cầu: ${description || name}.`,
    programmingDirection: dynamicDirections,
    modules: [
      { name: 'Core Domain & Storage', owner: 'AGENT-BE-12 Linh Trần', detail: `Xử lý nghiệp vụ "${name}" & lưu dữ liệu cục bộ` },
      { name: 'Interactive UI', owner: 'AGENT-UX-03 Quốc Anh', detail: 'Giao diện chính, bộ lọc và thẻ trạng thái trực quan' },
      { name: 'Platform Builders', owner: 'AGENT-TL-05 Tuấn Kiệt', detail: 'Đóng gói bản chạy Windows/Android/Web chuẩn phát hành' },
    ],
    screens: dynamicScreens,
  };
}

function buildPlatformPlans(platforms, domain) {
  const plans = [];
  if (platforms.includes('android')) {
    plans.push({
      platform: 'android',
      stack: 'Kotlin + Android SDK 35 + SharedPreferences/JSON',
      strategy:
        domain === 'calculator_dialer'
          ? 'Activity 2 tab (Máy tính + Quay số), dùng Intent.ACTION_DIAL gọi điện an toàn & lưu lịch sử cục bộ.'
          : 'Native Android Activity tốc độ cao, giao diện tối ưu cảm ứng và lưu trữ dữ liệu cục bộ.',
    });
  }
  if (platforms.includes('windows')) {
    plans.push({
      platform: 'windows',
      stack: 'C# .NET 10 WinForms Single-File (.EXE)',
      strategy:
        domain === 'calculator_dialer'
          ? 'WinForms TabControl (Máy tính bấm số + Bộ quay số & Danh bạ gọi nhanh) đóng gói 1 file .EXE.'
          : 'WinForms giao diện tối/sáng hiện đại, DataGridView/Controls thao tác nhanh và lưu JSON tại AppData.',
    });
  }
  if (platforms.includes('web')) {
    plans.push({
      platform: 'web',
      stack: 'HTML5 + CSS3 + ES Modules (Zero-Dependency)',
      strategy: 'Ứng dụng Web phản hồi tức thì, chạy trực tiếp tại /preview/<slug>/ và lưu trạng thái trên LocalStorage.',
    });
  }
  if (platforms.includes('ios')) {
    plans.push({
      platform: 'ios',
      stack: 'SwiftUI Starter',
      strategy: 'Khởi tạo cấu trúc SwiftUI WindowGroup đồng bộ tên gói và luồng màn hình chính.',
    });
  }
  return plans;
}

function hasAny(hay, words) {
  return words.some((w) => hay.includes(` ${w} `));
}

const UX_AGENT = 'AGENT-UX-03 Quốc Anh (UX/UI)';

function parseRevisionFeedback(feedback, previousBlueprint, platforms) {
  const raw = String(feedback || '').trim();
  // Whole-word matching on accent-free text: "đổi" must not trigger "đỏ", "tối ưu" must not trigger dark mode, "tìm" must not trigger purple.
  const hay = normalizeWords(raw);
  const hayTheme = hay.replace(/ toi uu /g, ' ');
  const prevUi = previousBlueprint?.uiSpec || {};

  const nextUi = {
    theme: prevUi.theme || 'dark',
    accentColor: prevUi.accentColor || '#38bdf8',
    layoutMode: prevUi.layoutMode || 'standard',
    glassStyle: prevUi.glassStyle || 'none',
    hideHeader: Boolean(prevUi.hideHeader),
    hideTitle: Boolean(prevUi.hideTitle),
    hideSubtitle: Boolean(prevUi.hideSubtitle),
    customTitle: prevUi.customTitle || '',
    customSubtitle: prevUi.customSubtitle || '',
    radius: prevUi.radius || 'soft',
    keySize: Number(prevUi.keySize) || 18,
    appIcon: prevUi.appIcon || '',
    screens: [...(prevUi.screens || [])],
    extraFeatures: [...(prevUi.extraFeatures || [])],
    extraControls: [...(prevUi.extraControls || [])],
  };

  const changesApplied = [];
  const agentSet = new Set();
  const ux = (msg) => {
    changesApplied.push(msg);
    agentSet.add(UX_AGENT);
  };

  if (hasAny(hay, ['tat kinh long', 'bo kinh long', 'giao dien phang', 'flat'])) {
    nextUi.glassStyle = 'none';
    ux('Tắt hiệu ứng Kính Lỏng, chuyển về giao diện phẳng tiêu chuẩn');
  } else if (hasAny(hay, ['kinh long', 'liquid glass', 'glassmorphism', 'hieu ung kinh', 'trong suot', 'frosted'])) {
    nextUi.glassStyle = 'liquid';
    if (nextUi.radius === 'square') nextUi.radius = 'soft';
    ux('Áp dụng phong cách Kính Lỏng (Liquid Glass: nền mờ đa tầng, viền sáng specular & độ tương phản cao)');
  }

  if (hasAny(hayTheme, ['sang', 'trang', 'light', 'white', 'nen sang', 'che do sang', 'giao dien sang'])) {
    nextUi.theme = 'light';
    ux('Chuyển giao diện sang chế độ Nền Sáng (Light Mode) độ tương phản cao');
  } else if (hasAny(hayTheme, ['toi', 'dem', 'dark', 'black', 'nen toi', 'che do toi', 'ban dem', 'giao dien toi'])) {
    nextUi.theme = 'dark';
    ux('Chuyển giao diện sang chế độ Nền Tối (Dark Mode)');
  }

  if (hasAny(hay, ['xanh la', 'xanh luc', 'mau luc', 'green', 'emerald', 'xanh ngoc'])) {
    nextUi.accentColor = '#10b981';
    ux('Đổi màu chủ đạo sang Xanh Ngọc / Emerald (#10b981)');
  } else if (hasAny(hay, ['mau do', 'nut do', 'do tuoi', 'red', 'mau do tuoi'])) {
    nextUi.accentColor = '#ef4444';
    ux('Đổi màu chủ đạo sang Đỏ Nổi Bật (#ef4444)');
  } else if (hasAny(hay, ['hong', 'mau hong', 'pink', 'rose'])) {
    nextUi.accentColor = '#ec4899';
    ux('Đổi màu chủ đạo sang Hồng (#ec4899)');
  } else if (hasAny(hay, ['vang', 'mau cam', 'gold', 'amber', 'orange', 'cam sang'])) {
    nextUi.accentColor = '#f59e0b';
    ux('Đổi màu chủ đạo sang Vàng Cam (#f59e0b)');
  } else if (hasAny(hay, ['mau tim', 'tim than', 'purple', 'violet', 'indigo'])) {
    nextUi.accentColor = '#8b5cf6';
    ux('Đổi màu chủ đạo sang Tím Công Nghệ (#8b5cf6)');
  } else if (hasAny(hay, ['xanh duong', 'xanh bien', 'xanh da troi', 'blue', 'cyan'])) {
    nextUi.accentColor = '#38bdf8';
    ux('Đổi màu chủ đạo sang Xanh Cyan (#38bdf8)');
  }

  const hexMatch = raw.match(/#([0-9a-fA-F]{6})\b/);
  if (hexMatch) {
    nextUi.accentColor = `#${hexMatch[1].toLowerCase()}`;
    ux(`Đặt màu nhấn theo mã màu ${nextUi.accentColor}`);
  }

  if (hasAny(hay, ['bo tron', 'bo goc tron', 'goc tron', 'tron hon', 'rounded', 'mem mai'])) {
    nextUi.radius = 'round';
    ux('Bo tròn góc nút, thẻ và ô nhập (phong cách mềm mại)');
  } else if (hasAny(hay, ['bo vua', 'bo mac dinh', 'goc mac dinh', 'bo mem vua'])) {
    nextUi.radius = 'soft';
    ux('Đặt bo góc mặc định (vừa phải)');
  } else if (hasAny(hay, ['goc vuong', 'vuong', 'sac canh', 'square', 'bo goc nho'])) {
    nextUi.radius = 'square';
    ux('Chuyển sang góc vuông / bo nhỏ (phong cách sắc nét)');
  }

  const pxMatch = raw.match(/(\d{2})\s*(px|pt)/i);
  if (pxMatch) {
    nextUi.keySize = Math.max(14, Math.min(26, Number(pxMatch[1])));
    ux(`Đặt cỡ chữ phím ${nextUi.keySize}px`);
  } else if (hasAny(hay, ['chu to', 'phim to', 'chu lon', 'phim lon', 'to hon', 'lon hon'])) {
    nextUi.keySize = Math.min(26, nextUi.keySize + 2);
    ux(`Tăng cỡ chữ phím lên ${nextUi.keySize}px`);
  } else if (hasAny(hay, ['chu nho', 'phim nho', 'nho hon'])) {
    nextUi.keySize = Math.max(14, nextUi.keySize - 2);
    ux(`Giảm cỡ chữ phím xuống ${nextUi.keySize}px`);
  }

  if (hasAny(hay, ['gon', 'gon gang', 'compact', 'toi gian', 'nho gon'])) {
    nextUi.layoutMode = 'compact';
    ux('Thu gọn khoảng cách & bố cục màn hình theo hướng tối giản');
  } else if (hasAny(hay, ['rong', 'rong rai', 'wide', 'nhieu cot', 'dashboard'])) {
    nextUi.layoutMode = 'expanded';
    ux('Mở rộng bố cục đa cột & tăng diện tích hiển thị thông tin');
  }

  if (hasAny(hay, ['goi nhanh', 'danh ba', 'contact', 'sos', 'hotline', 'speed dial'])) {
    const feat = 'Danh bạ Gọi nhanh 1 chạm (VIP / Khẩn cấp)';
    if (!nextUi.extraFeatures.includes(feat)) nextUi.extraFeatures.push(feat);
    if (!nextUi.extraControls.some((c) => c.id === 'quick-call-bar')) {
      nextUi.extraControls.push({ id: 'quick-call-bar', label: '📞 Gọi nhanh Hotline / VIP', action: 'quick_call' });
    }
    changesApplied.push('Bổ sung thanh Gọi nhanh 1 chạm & danh bạ khẩn cấp');
    agentSet.add('AGENT-ARC-04 Huy Hoàng (Kiến trúc)');
  }

  if (hasAny(hay, ['lich su', 'history', 'thong ke', 'bao cao', 'report', 'xuat', 'export', 'tim kiem', 'search'])) {
    const feat = 'Thanh Tìm kiếm, Thống kê & Xuất dữ liệu nhanh';
    if (!nextUi.extraFeatures.includes(feat)) nextUi.extraFeatures.push(feat);
    if (!nextUi.extraControls.some((c) => c.id === 'quick-export-bar')) {
      nextUi.extraControls.push({ id: 'quick-export-bar', label: '📊 Thống kê & Xuất Log nhanh', action: 'export_log' });
    }
    changesApplied.push('Bổ sung cụm Tìm kiếm, Thống kê & Xuất báo cáo nhanh');
    agentSet.add('AGENT-BE-12 Linh Trần (Backend/Core)');
  }

  if (hasAny(hay, ['hien tieu de', 'hien header', 'hien dong chu', 'bat tieu de'])) {
    nextUi.hideHeader = false;
    nextUi.hideTitle = false;
    nextUi.hideSubtitle = false;
    ux('Hiển thị lại phần tiêu đề đầu trang');
  } else if (
    hasAny(hay, ['bo', 'an', 'xoa', 'hide', 'remove']) &&
    hasAny(hay, ['dong chu', 'tieu de', 'header', 'thiet ke', 'quoc anh', 'phu de', 'ten app', 'chip', 'nut thua'])
  ) {
    const wantsSub = hasAny(hay, ['thiet ke', 'quoc anh', 'phu de', 'android', 'windows', 'dong duoi']);
    const wantsTitle = hasAny(hay, ['tieu de', 'ten app', 'header', 'smartcalc']) || !wantsSub;
    if (hasAny(hay, ['header', 'ca hai', 'tat ca']) || (wantsSub && wantsTitle)) {
      nextUi.hideHeader = true;
      ux('Đã ẩn dòng chữ tiêu đề & thiết kế ở đầu ứng dụng');
    } else if (wantsSub) {
      nextUi.hideSubtitle = true;
      ux('Đã ẩn dòng phụ đề Thiết kế / Nền tảng');
    } else if (wantsTitle) {
      nextUi.hideTitle = true;
      ux('Đã ẩn tiêu đề tên ứng dụng');
    }
    // Also clean any stale raw-prompt chips/buttons if present
    nextUi.extraControls = nextUi.extraControls.filter((c) => c.action !== 'custom_note');
    nextUi.extraFeatures = [];
  }

  if (raw && changesApplied.length === 0) {
    // Do NOT inject raw command text as fake chips/buttons on the app UI.
    const note = raw.length > 160 ? `${raw.slice(0, 157)}…` : raw;
    changesApplied.push(`Đã ghi nhận chỉ thị (${note}) — không tự chèn chữ thừa lên giao diện.`);
    agentSet.add('AGENT-ARC-04 Huy Hoàng (Kiến trúc)');
  }

  if (platforms.includes('android')) agentSet.add('AGENT-AND-10 Phúc Thịnh (Android)');
  if (platforms.includes('windows')) agentSet.add('AGENT-WIN-11 Bảo Long (Windows)');

  return {
    uiSpec: nextUi,
    changesApplied,
    revisedByAgents: Array.from(agentSet),
  };
}

/** Real-time design edit (Quốc Anh): returns the evolved uiSpec + a human readable change list. */
export function applyDesignPrompt(prompt, blueprint, platforms = ['android', 'windows']) {
  return parseRevisionFeedback(prompt, blueprint, platforms);
}

export async function analyzeRequirementSpec({
  name,
  description = '',
  platforms = ['windows', 'android'],
  warrantyMonths = 24,
  revisionNote = '',
  previousBlueprint = null,
  geminiApiKey = '',
  providerConfig = null,
} = {}) {
  const cleanName = String(name || 'MRT Smart App').trim();
  const cleanDesc = String(description || cleanName).trim();
  const platList = Array.isArray(platforms) && platforms.length > 0 ? platforms : ['windows', 'android'];
  const detected = detectAppDomain(cleanName, cleanDesc);
  const defaults = buildDomainBlueprintDefaults(detected.domain, cleanName, cleanDesc, platList);
  const nowIso = new Date().toISOString();

  let aiEnriched = null;
  let aiQuotaEvent = null;
  const prov = String(providerConfig?.provider || 'gemini').toLowerCase();
  const provModel = String(providerConfig?.model || '').trim();
  const key = String(providerConfig?.apiKey || geminiApiKey || process.env.GEMINI_API_KEY || '').trim();
  if (key) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 9000);
      const prompt = [
        `Bạn là AI Kiến trúc sư phần mềm của MRT SOFT HUB. Hãy phân tích yêu cầu và đưa hướng lập trình tiếng Việt ngắn gọn, cụ thể.`,
        `Tên phần mềm: ${cleanName}`,
        `Domain nhận diện: ${detected.domainLabel}`,
        `Nền tảng: ${platList.join(', ')}`,
        `Mô tả: ${cleanDesc}`,
        revisionNote ? `Yêu cầu chỉnh sửa từ người dùng: ${revisionNote}` : '',
        'Trả về JSON nghiêm ngặt:',
        '{"problemSummary":"...","programmingDirection":["bước 1","bước 2","bước 3","bước 4"],"screens":["màn hình 1","màn hình 2"]}',
      ]
        .filter(Boolean)
        .join('\n');

      if (prov === 'openai' || prov === 'openrouter' || prov === 'deepseek') {
        const defaultBase =
          prov === 'openai'
            ? 'https://api.openai.com/v1'
            : prov === 'deepseek'
              ? 'https://api.deepseek.com/v1'
              : 'https://openrouter.ai/api/v1';
        const base = String(providerConfig?.baseUrl || defaultBase).replace(/\/+$/, '');
        const res = await fetch(`${base}/chat/completions`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
          signal: controller.signal,
          body: JSON.stringify({
            model: provModel || (prov === 'openai' ? 'gpt-5-mini' : 'deepseek-v4.1-flash'),
            messages: [{ role: 'user', content: prompt }],
            temperature: 0.25,
          }),
        });
        clearTimeout(timer);
        if (res.ok) {
          const data = await res.json();
          const text = data?.choices?.[0]?.message?.content || '';
          const jsonMatch = text.match(/\{[\s\S]*\}/);
          if (jsonMatch) aiEnriched = JSON.parse(jsonMatch[0]);
        }
      } else if (prov === 'anthropic') {
        const res = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': key,
            'anthropic-version': '2023-06-01',
          },
          signal: controller.signal,
          body: JSON.stringify({
            model: provModel || 'claude-sonnet-4-5-20250929',
            max_tokens: 1024,
            messages: [{ role: 'user', content: prompt }],
          }),
        });
        clearTimeout(timer);
        if (res.ok) {
          const data = await res.json();
          const text = (data?.content || []).map((c) => c.text || '').join('');
          const jsonMatch = text.match(/\{[\s\S]*\}/);
          if (jsonMatch) aiEnriched = JSON.parse(jsonMatch[0]);
        }
      } else {
        const mdl = provModel || 'gemini-2.5-flash';
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(mdl)}:generateContent?key=${encodeURIComponent(key)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: controller.signal,
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: { responseMimeType: 'application/json', temperature: 0.25 },
            }),
          }
        );
        clearTimeout(timer);
        if (res.ok) {
          const data = await res.json();
          const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
          aiEnriched = JSON.parse(text);
        } else if (res.status === 429) {
          const fallbacks = ['gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-3.5-flash-lite'].filter((x) => x !== mdl);
          let switchedTo = 'offline-blueprint';
          for (const fb of fallbacks) {
            const fbRes = await fetch(
              `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(fb)}:generateContent?key=${encodeURIComponent(key)}`,
              {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  contents: [{ parts: [{ text: prompt }] }],
                  generationConfig: { responseMimeType: 'application/json', temperature: 0.25 },
                }),
              }
            ).catch(() => null);
            if (fbRes?.ok) {
              const fbData = await fbRes.json().catch(() => ({}));
              const fbText = fbData?.candidates?.[0]?.content?.parts?.[0]?.text || '';
              try {
                aiEnriched = JSON.parse(fbText);
                switchedTo = fb;
                break;
              } catch { /* ignore */ }
            }
          }
          aiQuotaEvent = { switchedFrom: mdl, switchedTo, reason: 'Hết hạn mức (429)' };
        }
      }
    } catch {
      aiEnriched = null;
    }
  }

  const reqInfo = detectRequirementFlags(cleanName, cleanDesc);
  const rf = reqInfo.flags;

  let baseScreens =
    Array.isArray(aiEnriched?.screens) && aiEnriched.screens.length > 0
      ? aiEnriched.screens.map((s) => String(s || '').trim()).filter(Boolean).slice(0, 6)
      : [...defaults.screens];

  let baseDirection =
    Array.isArray(aiEnriched?.programmingDirection) && aiEnriched.programmingDirection.length > 0
      ? aiEnriched.programmingDirection.map((s) => String(s || '').trim()).filter(Boolean).slice(0, 6)
      : [...defaults.programmingDirection];

  const extraModules = [];
  if (detected.domain === 'calculator_dialer') {
    // Screens must mirror exactly what the user asked for (not a generic template)
    baseScreens = [];
    if (rf.calculator) baseScreens.push('Máy tính cơ bản (+ − × ÷ %)');
    if (rf.dialer) baseScreens.push('Bàn phím quay số & Gọi điện');
    if (rf.contacts) baseScreens.push('Danh bạ (xem & gọi 1 chạm)');
    if (rf.customizable) baseScreens.push('Tùy chỉnh giao diện (chủ đề, màu nhấn, cỡ chữ)');
    if (rf.history || baseScreens.length < 3) baseScreens.push('Lịch sử phép tính & cuộc gọi');
  }
  if (rf.contacts) {
    baseDirection.push(
      'Danh bạ: lưu danh sách liên hệ (tên, số) cục bộ JSON/SharedPreferences; chạm vào liên hệ để điền số và gọi 1 chạm; Android dùng Intent ACTION_DIAL (không bắt buộc quyền READ_CONTACTS).'
    );
    extraModules.push({ name: 'Contacts Book', owner: 'AGENT-BE-12 Linh Trần', detail: 'Danh bạ liên hệ, tìm theo tên/số, gọi 1 chạm' });
    if (detected.domain !== 'calculator_dialer' && !baseScreens.some((s) => /danh ba/i.test(foldText(s)))) baseScreens.push('Danh bạ');
  }
  if (rf.customizable) {
    baseDirection.push(
      'Giao diện tùy chỉnh: module ThemeSettings (Tối/Sáng, màu nhấn, cỡ chữ) lưu SharedPreferences/JSON và áp dụng ngay khi bấm, không cần khởi động lại.'
    );
    extraModules.push({ name: 'Theme & Customization', owner: 'AGENT-UX-03 Quốc Anh', detail: 'Chủ đề Tối/Sáng, màu nhấn, cỡ chữ, lưu cấu hình' });
    if (detected.domain !== 'calculator_dialer' && !baseScreens.some((s) => /tuy chinh/i.test(foldText(s)))) baseScreens.push('Tùy chỉnh giao diện');
  }
  baseDirection.unshift(
    `Yêu cầu gốc cần bám sát: "${cleanDesc.slice(0, 160)}" — nhận diện: ${detected.domainLabel}.`
  );
  baseDirection = baseDirection.slice(0, 9);
  // Trace: every requirement the user wrote -> where it is implemented
  const requirementTrace = reqInfo.matched.map((m) => {
    const scr = baseScreens.find((s) => {
      const f = foldText(s);
      return (
        (m.id === 'contacts' && /danh ba/.test(f)) ||
        (m.id === 'customizable' && /tuy chinh/.test(f)) ||
        (m.id === 'dialer' && /quay so/.test(f)) ||
        (m.id === 'calculator' && /may tinh/.test(f)) ||
        (m.id === 'history' && /lich su/.test(f))
      );
    });
    return { id: m.id, label: m.label, screen: scr || baseScreens[0] || 'Tích hợp trong màn hình chính' };
  });
  if (requirementTrace.length === 0) {
    const clauses = extractRequirementClauses(cleanName, cleanDesc);
    clauses.forEach((clause, idx) => {
      requirementTrace.push({
        id: `clause-${idx + 1}`,
        label: clause,
        screen: baseScreens[idx % Math.max(1, baseScreens.length)] || 'Màn hình chính',
      });
    });
  }

  let uiSpec = previousBlueprint?.uiSpec
    ? {
        ...previousBlueprint.uiSpec,
        screens: previousBlueprint.uiSpec.screens?.length ? previousBlueprint.uiSpec.screens : baseScreens,
      }
    : {
        theme: 'dark',
        accentColor: '#38bdf8',
        layoutMode: 'standard',
        screens: baseScreens,
        extraFeatures: [],
        extraControls: [],
      };

  // Detect theme/accent hints from initial description when creating v1
  if (!previousBlueprint && !revisionNote && cleanDesc) {
    const descFold = foldText(cleanDesc);
    if (/(giao dien sang|nen trang|light mode|mau sang)/.test(descFold)) uiSpec.theme = 'light';
    if (/(xanh la|emerald|xanh ngoc)/.test(descFold)) uiSpec.accentColor = '#10b981';
    else if (/(vang|gold|amber)/.test(descFold)) uiSpec.accentColor = '#f59e0b';
  }

  const prevRev = Number(previousBlueprint?.revisionNumber) || 0;
  const revisionNumber = revisionNote ? prevRev + 1 : Math.max(1, prevRev || 1);
  let revisionSummary = 'Khởi tạo phân tích & hướng lập trình ban đầu';
  let revisedByAgents = [
    'AGENT-ARC-04 Huy Hoàng (Solution Architect)',
    'AGENT-BA-02 Minh Thư (Business Analyst)',
    'AGENT-UX-03 Quốc Anh (UX/UI)',
  ];
  const programmingDirection = [...baseDirection];

  if (revisionNote) {
    const rev = parseRevisionFeedback(revisionNote, { uiSpec }, platList);
    uiSpec = rev.uiSpec;
    revisionSummary = rev.changesApplied.join(' • ');
    revisedByAgents = rev.revisedByAgents;
    for (const ch of rev.changesApplied) {
      if (!programmingDirection.includes(ch)) {
        programmingDirection.push(`[Chỉnh sửa #${revisionNumber}] ${ch}`);
      }
    }
  } else if (!previousBlueprint && cleanDesc) {
    const descHay = foldText(cleanDesc);
    if (/(giao dien sang|nen trang|light mode|nen sang)/.test(descHay)) uiSpec.theme = 'light';
    if (/(xanh la|emerald)/.test(descHay)) uiSpec.accentColor = '#10b981';
    else if (/(vang|gold|amber)/.test(descHay)) uiSpec.accentColor = '#f59e0b';
  } else if (!previousBlueprint && cleanDesc) {
    // Also detect initial theme/accent preference from user description
    const hayDesc = foldText(cleanDesc);
    if (/(giao dien sang|nen trang|light mode|mau sang)/.test(hayDesc)) uiSpec.theme = 'light';
    if (/(xanh la|emerald|xanh ngoc)/.test(hayDesc)) uiSpec.accentColor = '#10b981';
    else if (/(vang|gold|amber)/.test(hayDesc)) uiSpec.accentColor = '#f59e0b';
    else if (/(do|red)/.test(hayDesc)) uiSpec.accentColor = '#ef4444';
  }

  const prevHistory = Array.isArray(previousBlueprint?.revisionHistory) ? previousBlueprint.revisionHistory : [];
  const revisionHistory = [
    ...prevHistory,
    {
      revision: revisionNumber,
      at: nowIso,
      note: revisionNote || 'Phân tích yêu cầu gốc',
      summary: revisionSummary,
      agents: revisedByAgents,
    },
  ];

  const problemSummary =
    (typeof aiEnriched?.problemSummary === 'string' && aiEnriched.problemSummary.trim()) || defaults.problemSummary;

  // Ghi rõ bước phân tích này dùng model AI thật hay chỉ mẫu cục bộ (rule-based),
  // để Terminal/log không ghi sai tên model khi chưa có key AI.
  const analysisModel = aiEnriched
    ? provModel ||
      (prov === 'gemini'
        ? 'gemini-2.5-flash'
        : prov === 'anthropic'
          ? 'claude-sonnet-4-5-20250929'
          : prov === 'openai'
            ? 'gpt-5-mini'
            : 'deepseek-v4.1-flash')
    : '';
  return {
    analyzedAt: nowIso,
    aiQuotaEvent,
    analysisSource: aiEnriched ? 'ai' : 'rule-based',
    analysisProvider: aiEnriched ? prov : '',
    analysisModel,
    analystAgent: {
      code: 'AGENT-BA-02',
      name: 'Minh Thư',
      role: 'Business Analyst & AI Phân Tích',
    },
    architectAgent: {
      code: 'AGENT-ARC-04',
      name: 'Huy Hoàng',
      role: 'Solution Architect AI',
    },
    uxAgent: {
      code: 'AGENT-UX-03',
      name: 'Quốc Anh',
      role: 'UX/UI Designer AI',
    },
    collaborators: [
      'AGENT-ARC-04 Huy Hoàng (Solution Architect)',
      'AGENT-UX-03 Quốc Anh (UX/UI Prototype)',
      'AGENT-TL-05 Tuấn Kiệt (Tech Lead)',
    ],
    domain: detected.domain,
    domainLabel: detected.domainLabel,
    problemSummary,
    summary: problemSummary,
    theme: uiSpec.theme,
    accentColor: uiSpec.accentColor,
    uiScreens: uiSpec.screens,
    programmingDirection,
    platformPlans: buildPlatformPlans(platList, detected.domain),
    modules: [...defaults.modules, ...extraModules],
    requirementFlags: rf,
    requirementTrace,
    uiSpec,
    warrantyMonths: Number(warrantyMonths) || 24,
    handoffPlan: [
      { step: 1, from: 'Leader MRT', to: 'AGENT-BA-02 Minh Thư & Huy Hoàng', action: 'Phân tích yêu cầu & chốt hướng code' },
      { step: 2, from: 'AGENT-UX-03 Quốc Anh', to: 'Đội Xây dựng', action: 'Bàn giao giao diện mẫu & khung mã nguồn' },
      { step: 3, from: 'Đội Xây dựng', to: 'AGENT-QA-13 Khang Đỗ & Sếp', action: 'Biên dịch & hiển thị giao diện kiểm thử' },
      { step: 4, from: 'Leader MRT', to: 'Phòng Code & Antigravity IDE', action: 'Tổng hợp giao diện + code sau nghiệm thu' },
    ],
    revisionNumber,
    revision: revisionNumber,
    revisionSummary,
    revisedByAgents,
    revisionHistory,
  };
}

export async function analyzeRequirementPlan(opts = {}) {
  return analyzeRequirementSpec({
    ...opts,
    previousBlueprint: opts.previousBlueprint || opts.previousPlan || null,
  });
}

function buildCsCommonPreamble(spec) {
  return `using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;
using System.Windows.Forms;

namespace ${spec.safeId};
`;
}

function buildCsUiHelpers(spec) {
  return `
    private static readonly Color BgDark = Color.FromArgb(11, 17, 32);
    private static readonly Color CardDark = Color.FromArgb(17, 28, 51);
    private static readonly Color SubDark = Color.FromArgb(24, 38, 68);
    private static readonly Color AccentCyan = Color.FromArgb(56, 189, 248);
    private static readonly Color AccentGreen = Color.FromArgb(16, 185, 129);
    private static readonly Color AccentAmber = Color.FromArgb(245, 158, 11);
    private static readonly Color AccentRed = Color.FromArgb(239, 68, 68);
    private static readonly Color TextMain = Color.FromArgb(248, 250, 252);
    private static readonly Color TextMuted = Color.FromArgb(148, 163, 184);

    private readonly string _dataDir = Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
        "${spec.safeId}");

    private string DataFile(string name)
    {
        Directory.CreateDirectory(_dataDir);
        return Path.Combine(_dataDir, name);
    }

    private Button MakeBtn(string text, Color bg, int w = 180, int h = 36)
    {
        var b = new Button
        {
            Text = text,
            Size = new Size(w, h),
            BackColor = bg,
            ForeColor = Color.White,
            FlatStyle = FlatStyle.Flat,
            Font = new Font("Segoe UI", 9.5F, FontStyle.Bold),
            Cursor = Cursors.Hand
        };
        b.FlatAppearance.BorderSize = 0;
        return b;
    }

    private void StyleGrid(DataGridView g)
    {
        g.BackgroundColor = CardDark;
        g.BorderStyle = BorderStyle.None;
        g.GridColor = Color.FromArgb(40, 56, 86);
        g.EnableHeadersVisualStyles = false;
        g.ColumnHeadersDefaultCellStyle.BackColor = SubDark;
        g.ColumnHeadersDefaultCellStyle.ForeColor = AccentCyan;
        g.ColumnHeadersDefaultCellStyle.Font = new Font("Segoe UI", 9.5F, FontStyle.Bold);
        g.ColumnHeadersHeight = 34;
        g.DefaultCellStyle.BackColor = CardDark;
        g.DefaultCellStyle.ForeColor = TextMain;
        g.DefaultCellStyle.SelectionBackColor = Color.FromArgb(14, 116, 144);
        g.DefaultCellStyle.SelectionForeColor = Color.White;
        g.RowTemplate.Height = 30;
        g.AllowUserToAddRows = false;
        g.ReadOnly = true;
        g.SelectionMode = DataGridViewSelectionMode.FullRowSelect;
        g.AutoSizeColumnsMode = DataGridViewAutoSizeColumnsMode.Fill;
    }

    private void OpenSystemUri(string uri)
    {
        try
        {
            Process.Start(new ProcessStartInfo { FileName = uri, UseShellExecute = true });
        }
        catch (Exception ex)
        {
            MessageBox.Show("Không thể mở liên kết: " + ex.Message, "${escapeCSharp(spec.name)}", MessageBoxButtons.OK, MessageBoxIcon.Warning);
        }
    }

    private Panel BuildHeaderBar(string subtitleText, out Label clockLbl)
    {
        var header = new Panel { Dock = DockStyle.Top, Height = 72, BackColor = Color.FromArgb(9, 14, 27), Padding = new Padding(18, 10, 18, 8) };
        var title = new Label
        {
            Text = "${escapeCSharp(spec.name)}",
            Font = new Font("Segoe UI", 15F, FontStyle.Bold),
            ForeColor = AccentCyan,
            AutoSize = true,
            Location = new Point(18, 10)
        };
        var sub = new Label
        {
            Text = subtitleText,
            Font = new Font("Segoe UI", 9F),
            ForeColor = TextMuted,
            AutoSize = true,
            Location = new Point(20, 41)
        };
        clockLbl = new Label
        {
            Text = DateTime.Now.ToString("HH:mm:ss"),
            Font = new Font("Consolas", 13F, FontStyle.Bold),
            ForeColor = AccentGreen,
            AutoSize = true,
            Anchor = AnchorStyles.Top | AnchorStyles.Right,
            Location = new Point(840, 22)
        };
        header.Controls.AddRange(new Control[] { title, sub, clockLbl });
        return header;
    }
`;
}

function generateWindowsGpsMockCs(spec) {
  const pkgName = `com.mrtsofthub.${spec.pkgSlug}`;
  const guideLines = spec.guideSteps.map((s) => `"${escapeCSharp(s)}"`).join(', ');
  return `${buildCsCommonPreamble(spec)}
public class SavedLocation
{
    public string Name { get; set; } = "";
    public double Lat { get; set; }
    public double Lng { get; set; }
    public double Alt { get; set; } = 15.0;
}

public class MainForm : Form
{
${buildCsUiHelpers(spec)}
    private readonly Label _clockLabel;
    private readonly Label _statusLabel;
    private readonly TextBox _txtLat;
    private readonly TextBox _txtLng;
    private readonly TextBox _txtAlt;
    private readonly TextBox _txtLabel;
    private readonly CheckBox _chkDrift;
    private readonly Button _btnMockToggle;
    private readonly Panel _mapCanvas;
    private readonly DataGridView _gridSaved;
    private readonly TextBox _adbLog;
    private readonly System.Windows.Forms.Timer _mockTimer;
    private readonly Random _rng = new();
    private List<SavedLocation> _saved = new();
    private bool _mockActive = false;
    private double _curLat = 21.028511;
    private double _curLng = 105.804817;
    private double _curAlt = 12.0;

    public MainForm()
    {
        Text = "${escapeCSharp(spec.name)} — GPS Mock & Settings Hub";
        Size = new Size(980, 670);
        MinimumSize = new Size(840, 560);
        StartPosition = FormStartPosition.CenterScreen;
        BackColor = BgDark;
        ForeColor = TextMain;
        Font = new Font("Segoe UI", 9.5F);

        var header = BuildHeaderBar("GPS Mock Controller • Hướng dẫn thiết lập • Cài đặt hệ thống & ADB • Bảo hành ${spec.warrantyMonths} tháng", out _clockLabel);
        var tabs = new TabControl { Dock = DockStyle.Fill };

        // Tab 1: Interactive Mock Radar + Presets + Coordinates
        var tabMock = new TabPage("📍 Giả lập GPS") { BackColor = BgDark, Padding = new Padding(12) };
        var split1 = new SplitContainer { Dock = DockStyle.Fill, SplitterDistance = 470, FixedPanel = FixedPanel.None };

        _mapCanvas = new Panel { Dock = DockStyle.Fill, BackColor = Color.FromArgb(10, 22, 42), Cursor = Cursors.Cross };
        _mapCanvas.Paint += MapCanvas_Paint;
        _mapCanvas.MouseClick += MapCanvas_MouseClick;
        split1.Panel1.Controls.Add(_mapCanvas);

        var ctrlPanel = new Panel { Dock = DockStyle.Fill, BackColor = CardDark, Padding = new Padding(14), AutoScroll = true };
        var lblForm = new Label { Text = "ĐIỀU KHIỂN TỌA ĐỘ GPS", Font = new Font("Segoe UI", 10.5F, FontStyle.Bold), ForeColor = AccentCyan, Location = new Point(14, 12), AutoSize = true };
        var lblPresets = new Label { Text = "Chọn nhanh vị trí mẫu:", ForeColor = TextMuted, Location = new Point(14, 42), AutoSize = true };

        var flowPresets = new FlowLayoutPanel { Location = new Point(14, 64), Size = new Size(430, 74) };
        var presets = new (string Name, double Lat, double Lng)[]
        {
            ("Hà Nội", 21.028511, 105.804817),
            ("TP.HCM", 10.776889, 106.700806),
            ("Đà Nẵng", 16.054407, 108.202167),
            ("Nha Trang", 12.238791, 109.196749),
            ("Singapore", 1.352083, 103.819836),
            ("Tokyo", 35.676192, 139.650311),
            ("London", 51.507351, -0.127758),
            ("New York", 40.712776, -74.005974),
        };
        foreach (var p in presets)
        {
            var pb = MakeBtn(p.Name, SubDark, 96, 30);
            pb.Font = new Font("Segoe UI", 8.5F, FontStyle.Bold);
            pb.Click += (_, _) => ApplyCoords(p.Lat, p.Lng, _curAlt, p.Name);
            flowPresets.Controls.Add(pb);
        }

        _txtLabel = new TextBox { Location = new Point(14, 172), Width = 420, BackColor = SubDark, ForeColor = TextMain, Text = "Hà Nội — Trung tâm" };
        var lLbl = new Label { Text = "Tên địa điểm:", ForeColor = TextMuted, Location = new Point(14, 150), AutoSize = true };

        var lLat = new Label { Text = "Vĩ độ (Latitude):", ForeColor = TextMuted, Location = new Point(14, 206), AutoSize = true };
        _txtLat = new TextBox { Location = new Point(14, 226), Width = 132, BackColor = SubDark, ForeColor = TextMain, Text = _curLat.ToString("F6", CultureInfo.InvariantCulture) };

        var lLng = new Label { Text = "Kinh độ (Longitude):", ForeColor = TextMuted, Location = new Point(158, 206), AutoSize = true };
        _txtLng = new TextBox { Location = new Point(158, 226), Width = 132, BackColor = SubDark, ForeColor = TextMain, Text = _curLng.ToString("F6", CultureInfo.InvariantCulture) };

        var lAlt = new Label { Text = "Độ cao (m):", ForeColor = TextMuted, Location = new Point(302, 206), AutoSize = true };
        _txtAlt = new TextBox { Location = new Point(302, 226), Width = 132, BackColor = SubDark, ForeColor = TextMain, Text = "12.0" };

        _chkDrift = new CheckBox { Text = "Mô phỏng di chuyển nhẹ tự nhiên (Drift GPS)", ForeColor = TextMain, Location = new Point(14, 264), AutoSize = true, Checked = true };

        _btnMockToggle = MakeBtn("▶ Bắt đầu Giả lập GPS", AccentGreen, 205, 40);
        _btnMockToggle.Location = new Point(14, 298);
        _btnMockToggle.Click += (_, _) => ToggleMock();

        var btnMaps = MakeBtn("🗺 Mở Google Maps", Color.FromArgb(2, 132, 199), 205, 40);
        btnMaps.Location = new Point(229, 298);
        btnMaps.Click += (_, _) =>
        {
            if (ReadInputs()) OpenSystemUri(string.Format(CultureInfo.InvariantCulture, "https://www.google.com/maps?q={0:F6},{1:F6}", _curLat, _curLng));
        };

        var btnSave = MakeBtn("💾 Lưu tọa độ yêu thích", AccentAmber, 205, 36);
        btnSave.Location = new Point(14, 348);
        btnSave.Click += (_, _) => SaveCurrentCoord();

        var btnPushAdb = MakeBtn("📱 Đẩy Mock tới Android", Color.FromArgb(99, 102, 241), 205, 36);
        btnPushAdb.Location = new Point(229, 348);
        btnPushAdb.Click += async (_, _) => await PushCoordToAndroidAsync();

        _statusLabel = new Label
        {
            Text = "Trạng thái: Sẵn sàng — chọn điểm trên bản đồ radar hoặc nhập tọa độ.",
            ForeColor = Color.FromArgb(110, 231, 183),
            Location = new Point(14, 400),
            Size = new Size(424, 56),
            Font = new Font("Segoe UI", 9.5F, FontStyle.Bold)
        };

        ctrlPanel.Controls.AddRange(new Control[] { lblForm, lblPresets, flowPresets, lLbl, _txtLabel, lLat, _txtLat, lLng, _txtLng, lAlt, _txtAlt, _chkDrift, _btnMockToggle, btnMaps, btnSave, btnPushAdb, _statusLabel });
        split1.Panel2.Controls.Add(ctrlPanel);
        tabMock.Controls.Add(split1);

        // Tab 2: Guide & Real Windows / Android Settings Links
        var tabGuide = new TabPage("⚙ Hướng dẫn & Cài đặt") { BackColor = BgDark, Padding = new Padding(14) };
        var guideCard = new Panel { Dock = DockStyle.Top, Height = 205, BackColor = CardDark, Padding = new Padding(14) };
        var guideTitle = new Label { Text = "HƯỚNG DẪN THIẾT LẬP GIẢ LẬP VỊ TRÍ (MOCK LOCATION)", Font = new Font("Segoe UI", 10.5F, FontStyle.Bold), ForeColor = AccentCyan, Location = new Point(14, 12), AutoSize = true };
        var guideList = new ListBox
        {
            Location = new Point(14, 40),
            Size = new Size(905, 148),
            Anchor = AnchorStyles.Top | AnchorStyles.Left | AnchorStyles.Right,
            BackColor = SubDark,
            ForeColor = TextMain,
            BorderStyle = BorderStyle.None,
            Font = new Font("Segoe UI", 10F),
            ItemHeight = 28
        };
        guideList.Items.AddRange(new object[] { ${guideLines} });
        guideCard.Controls.AddRange(new Control[] { guideTitle, guideList });

        var settingsBar = new FlowLayoutPanel { Dock = DockStyle.Top, Height = 96, Padding = new Padding(0, 10, 0, 6) };
        var bWinLoc = MakeBtn("📍 Cài đặt Vị trí Windows", Color.FromArgb(14, 165, 233), 210, 38);
        bWinLoc.Click += (_, _) => OpenSystemUri("ms-settings:privacy-location");
        var bWinDev = MakeBtn("⚙ Chế độ Nhà phát triển Win", Color.FromArgb(79, 70, 229), 220, 38);
        bWinDev.Click += (_, _) => OpenSystemUri("ms-settings:developers");
        var bAdbCheck = MakeBtn("📱 Kiểm tra Android (ADB)", AccentGreen, 210, 38);
        bAdbCheck.Click += async (_, _) => await RunAdbAsync("devices");
        var bAdbDev = MakeBtn("🔧 Mở Dev Options Android", AccentAmber, 220, 38);
        bAdbDev.Click += async (_, _) => await RunAdbAsync("shell am start -a android.settings.APPLICATION_DEVELOPMENT_SETTINGS");
        var bAdbLoc = MakeBtn("📡 Mở Cài đặt GPS Android", Color.FromArgb(20, 184, 166), 210, 38);
        bAdbLoc.Click += async (_, _) => await RunAdbAsync("shell am start -a android.settings.LOCATION_SOURCE_SETTINGS");
        var bAdbAllow = MakeBtn("✅ Cấp Mock Location (ADB)", Color.FromArgb(217, 119, 6), 220, 38);
        bAdbAllow.Click += async (_, _) => await RunAdbAsync("shell appops set ${pkgName} android:mock_location allow");
        settingsBar.Controls.AddRange(new Control[] { bWinLoc, bWinDev, bAdbCheck, bAdbDev, bAdbLoc, bAdbAllow });

        _adbLog = new TextBox
        {
            Dock = DockStyle.Fill,
            Multiline = true,
            ReadOnly = true,
            ScrollBars = ScrollBars.Vertical,
            BackColor = Color.FromArgb(6, 10, 20),
            ForeColor = Color.FromArgb(134, 239, 172),
            Font = new Font("Consolas", 9.5F),
            Text = "[HỆ THỐNG] Sẵn sàng mở Cài đặt Windows hoặc kết nối điện thoại Android qua ADB."
        };
        tabGuide.Controls.AddRange(new Control[] { _adbLog, settingsBar, guideCard });

        // Tab 3: Saved Bookmarks & GPX/CSV Export
        var tabSaved = new TabPage("💾 Tọa độ đã lưu & GPX") { BackColor = BgDark, Padding = new Padding(12) };
        _gridSaved = new DataGridView { Dock = DockStyle.Fill };
        StyleGrid(_gridSaved);
        var savedActions = new FlowLayoutPanel { Dock = DockStyle.Bottom, Height = 52, Padding = new Padding(0, 8, 0, 0) };
        var bApplyRow = MakeBtn("▶ Áp dụng tọa độ đang chọn", AccentGreen, 220, 36);
        bApplyRow.Click += (_, _) => ApplySelectedSaved(tabs);
        var bDelRow = MakeBtn("🗑 Xóa dòng", AccentRed, 130, 36);
        bDelRow.Click += (_, _) => DeleteSelectedSaved();
        var bExpGpx = MakeBtn("⬇ Xuất file .GPX", Color.FromArgb(14, 165, 233), 160, 36);
        bExpGpx.Click += (_, _) => ExportLocationsGpx();
        var bOpenData = MakeBtn("📂 Mở thư mục dữ liệu", SubDark, 185, 36);
        bOpenData.Click += (_, _) => OpenSystemUri(_dataDir);
        savedActions.Controls.AddRange(new Control[] { bApplyRow, bDelRow, bExpGpx, bOpenData });
        tabSaved.Controls.AddRange(new Control[] { _gridSaved, savedActions });

        tabs.TabPages.AddRange(new[] { tabMock, tabGuide, tabSaved });
        Controls.AddRange(new Control[] { tabs, header });

        LoadLocations();
        RefreshGrid();

        var clockTimer = new System.Windows.Forms.Timer { Interval = 1000 };
        clockTimer.Tick += (_, _) => _clockLabel.Text = DateTime.Now.ToString("HH:mm:ss");
        clockTimer.Start();

        _mockTimer = new System.Windows.Forms.Timer { Interval = 1200 };
        _mockTimer.Tick += (_, _) => TickMock();
    }

    private void MapCanvas_Paint(object? sender, PaintEventArgs e)
    {
        var g = e.Graphics;
        g.SmoothingMode = SmoothingMode.AntiAlias;
        int w = _mapCanvas.Width, h = _mapCanvas.Height;
        using var gridPen = new Pen(Color.FromArgb(30, 56, 189, 248), 1);
        for (int x = 0; x < w; x += Math.Max(28, w / 10)) g.DrawLine(gridPen, x, 0, x, h);
        for (int y = 0; y < h; y += Math.Max(28, h / 8)) g.DrawLine(gridPen, 0, y, w, y);

        float px = (float)(((_curLng + 180.0) / 360.0) * w);
        float py = (float)(((90.0 - _curLat) / 180.0) * h);
        px = Math.Clamp(px, 12, w - 12);
        py = Math.Clamp(py, 12, h - 12);

        using var ringPen = new Pen(_mockActive ? AccentGreen : AccentCyan, 2);
        g.DrawEllipse(ringPen, px - 22, py - 22, 44, 44);
        g.DrawEllipse(ringPen, px - 10, py - 10, 20, 20);
        using var dotBrush = new SolidBrush(_mockActive ? AccentGreen : AccentAmber);
        g.FillEllipse(dotBrush, px - 5, py - 5, 10, 10);

        var badge = string.Format(CultureInfo.InvariantCulture, "LAT {0:F6}  |  LNG {1:F6}  |  {2}",
            _curLat, _curLng, _mockActive ? "MOCKING LIVE" : "STANDBY");
        using var textBrush = new SolidBrush(TextMain);
        using var bgBrush = new SolidBrush(Color.FromArgb(190, 11, 17, 32));
        g.FillRectangle(bgBrush, 10, 10, Math.Min(w - 20, 390), 28);
        g.DrawString(badge, new Font("Consolas", 9.5F, FontStyle.Bold), textBrush, 16, 16);
        g.DrawString("Bấm bất kỳ đâu trên radar để chọn tọa độ mới", new Font("Segoe UI", 8.5F), new SolidBrush(TextMuted), 12, h - 24);
    }

    private void MapCanvas_MouseClick(object? sender, MouseEventArgs e)
    {
        double lng = ((double)e.X / Math.Max(1, _mapCanvas.Width)) * 360.0 - 180.0;
        double lat = 90.0 - ((double)e.Y / Math.Max(1, _mapCanvas.Height)) * 180.0;
        ApplyCoords(Math.Clamp(lat, -85.0, 85.0), Math.Clamp(lng, -180.0, 180.0), _curAlt, "Tọa độ chọn trên Radar");
    }

    private void ApplyCoords(double lat, double lng, double alt, string label)
    {
        _curLat = lat;
        _curLng = lng;
        _curAlt = alt;
        _txtLat.Text = lat.ToString("F6", CultureInfo.InvariantCulture);
        _txtLng.Text = lng.ToString("F6", CultureInfo.InvariantCulture);
        _txtAlt.Text = alt.ToString("F1", CultureInfo.InvariantCulture);
        if (!string.IsNullOrWhiteSpace(label)) _txtLabel.Text = label;
        _statusLabel.Text = string.Format(CultureInfo.InvariantCulture, "Đã chọn: {0} ({1:F6}, {2:F6})", _txtLabel.Text, _curLat, _curLng);
        _mapCanvas.Invalidate();
    }

    private bool ReadInputs()
    {
        var sLat = _txtLat.Text.Trim().Replace(',', '.');
        var sLng = _txtLng.Text.Trim().Replace(',', '.');
        var sAlt = _txtAlt.Text.Trim().Replace(',', '.');
        if (!double.TryParse(sLat, NumberStyles.Any, CultureInfo.InvariantCulture, out double lat) || lat < -90 || lat > 90 ||
            !double.TryParse(sLng, NumberStyles.Any, CultureInfo.InvariantCulture, out double lng) || lng < -180 || lng > 180)
        {
            MessageBox.Show("Vui lòng nhập Latitude [-90..90] và Longitude [-180..180] hợp lệ.", "${escapeCSharp(spec.name)}");
            return false;
        }
        double.TryParse(sAlt, NumberStyles.Any, CultureInfo.InvariantCulture, out double alt);
        _curLat = lat;
        _curLng = lng;
        _curAlt = alt;
        _mapCanvas.Invalidate();
        return true;
    }

    private void ToggleMock()
    {
        if (!_mockActive)
        {
            if (!ReadInputs()) return;
            _mockActive = true;
            _btnMockToggle.Text = "■ Dừng Giả lập GPS";
            _btnMockToggle.BackColor = AccentRed;
            _mockTimer.Start();
            _statusLabel.Text = string.Format(CultureInfo.InvariantCulture, "ĐANG GIẢ LẬP LIVE: {0:F6}, {1:F6}", _curLat, _curLng);
        }
        else
        {
            _mockActive = false;
            _mockTimer.Stop();
            _btnMockToggle.Text = "▶ Bắt đầu Giả lập GPS";
            _btnMockToggle.BackColor = AccentGreen;
            _statusLabel.Text = "Đã dừng giả lập tọa độ.";
        }
        _mapCanvas.Invalidate();
    }

    private void TickMock()
    {
        if (_chkDrift.Checked)
        {
            _curLat += (_rng.NextDouble() - 0.5) * 0.00018;
            _curLng += (_rng.NextDouble() - 0.5) * 0.00018;
            _txtLat.Text = _curLat.ToString("F6", CultureInfo.InvariantCulture);
            _txtLng.Text = _curLng.ToString("F6", CultureInfo.InvariantCulture);
        }
        _statusLabel.Text = string.Format(CultureInfo.InvariantCulture, "LIVE MOCK • {0:HH:mm:ss} • Lat {1:F6}, Lng {2:F6}", DateTime.Now, _curLat, _curLng);
        _mapCanvas.Invalidate();
    }

    private async Task PushCoordToAndroidAsync()
    {
        if (!ReadInputs()) return;
        string cmd = string.Format(CultureInfo.InvariantCulture,
            "shell am broadcast -a com.mrtsofthub.MOCK_LOCATION --ef lat {0:F6} --ef lng {1:F6}", _curLat, _curLng);
        await RunAdbAsync(cmd);
    }

    private async Task RunAdbAsync(string args)
    {
        _adbLog.AppendText("\\r\\n> adb " + args + "\\r\\n");
        try
        {
            var psi = new ProcessStartInfo("adb", args)
            {
                RedirectStandardOutput = true,
                RedirectStandardError = true,
                UseShellExecute = false,
                CreateNoWindow = true
            };
            using var proc = Process.Start(psi);
            if (proc == null) { _adbLog.AppendText("[LỖI] Không khởi chạy được adb.\\r\\n"); return; }
            string stdout = await proc.StandardOutput.ReadToEndAsync();
            string stderr = await proc.StandardError.ReadToEndAsync();
            await proc.WaitForExitAsync();
            _adbLog.AppendText((stdout + "\\r\\n" + stderr).Trim() + "\\r\\n");
        }
        catch (Exception ex)
        {
            _adbLog.AppendText("[ADB] Chưa thấy adb.exe trong PATH (" + ex.Message + "). Mở app APK trực tiếp trên Android hoặc cài Android Platform Tools.\\r\\n");
        }
    }

    private void LoadLocations()
    {
        var path = DataFile("locations.json");
        if (File.Exists(path))
        {
            try
            {
                var loaded = JsonSerializer.Deserialize<List<SavedLocation>>(File.ReadAllText(path));
                if (loaded != null && loaded.Count > 0) { _saved = loaded; return; }
            }
            catch { }
        }
        _saved = new List<SavedLocation>
        {
            new() { Name = "Hồ Hoàn Kiếm — Hà Nội", Lat = 21.028511, Lng = 105.852020, Alt = 12 },
            new() { Name = "Bến Thành — TP.HCM", Lat = 10.772110, Lng = 106.698278, Alt = 8 },
            new() { Name = "Cầu Rồng — Đà Nẵng", Lat = 16.061044, Lng = 108.227319, Alt = 6 },
        };
    }

    private void SaveLocationsFile() => File.WriteAllText(DataFile("locations.json"), JsonSerializer.Serialize(_saved, new JsonSerializerOptions { WriteIndented = true }));

    private void RefreshGrid()
    {
        _gridSaved.DataSource = null;
        _gridSaved.DataSource = _saved.Select(x => new { DiaDiem = x.Name, Latitude = x.Lat, Longitude = x.Lng, Altitude = x.Alt }).ToList();
    }

    private void SaveCurrentCoord()
    {
        if (!ReadInputs()) return;
        var label = string.IsNullOrWhiteSpace(_txtLabel.Text) ? "Vị trí " + (_saved.Count + 1) : _txtLabel.Text.Trim();
        _saved.Insert(0, new SavedLocation { Name = label, Lat = _curLat, Lng = _curLng, Alt = _curAlt });
        SaveLocationsFile();
        RefreshGrid();
        _statusLabel.Text = "Đã lưu tọa độ: " + label;
    }

    private void ApplySelectedSaved(TabControl tabs)
    {
        if (_gridSaved.SelectedRows.Count == 0) return;
        int idx = _gridSaved.SelectedRows[0].Index;
        if (idx >= 0 && idx < _saved.Count)
        {
            var item = _saved[idx];
            ApplyCoords(item.Lat, item.Lng, item.Alt, item.Name);
            tabs.SelectedIndex = 0;
        }
    }

    private void DeleteSelectedSaved()
    {
        if (_gridSaved.SelectedRows.Count == 0) return;
        int idx = _gridSaved.SelectedRows[0].Index;
        if (idx >= 0 && idx < _saved.Count)
        {
            _saved.RemoveAt(idx);
            SaveLocationsFile();
            RefreshGrid();
        }
    }

    private void ExportLocationsGpx()
    {
        var sb = new StringBuilder();
        sb.AppendLine("<?xml version=\\"1.0\\" encoding=\\"UTF-8\\"?>");
        sb.AppendLine("<gpx version=\\"1.1\\" creator=\\"MRT SOFT HUB\\">");
        foreach (var l in _saved)
        {
            sb.AppendFormat(CultureInfo.InvariantCulture, "  <wpt lat=\\"{0:F6}\\" lon=\\"{1:F6}\\"><name>{2}</name></wpt>\\n",
                l.Lat, l.Lng, System.Security.SecurityElement.Escape(l.Name));
        }
        sb.AppendLine("</gpx>");
        var outPath = DataFile("${spec.slug}-locations.gpx");
        File.WriteAllText(outPath, sb.ToString(), Encoding.UTF8);
        MessageBox.Show("Đã xuất GPX tại:\\n" + outPath, "${escapeCSharp(spec.name)}");
    }
}
`;
}

function generateWindowsPosSalesCs(spec) {
  return `${buildCsCommonPreamble(spec)}
public class ProductItem
{
    public string Code { get; set; } = "";
    public string Name { get; set; } = "";
    public decimal Price { get; set; }
    public int Stock { get; set; }
}

public class CartLine
{
    public string Code { get; set; } = "";
    public string Name { get; set; } = "";
    public decimal Price { get; set; }
    public int Qty { get; set; }
    public decimal Subtotal => Price * Qty;
}

public class OrderRecord
{
    public string OrderId { get; set; } = "";
    public string CreatedAt { get; set; } = "";
    public int ItemCount { get; set; }
    public decimal Total { get; set; }
}

public class MainForm : Form
{
${buildCsUiHelpers(spec)}
    private readonly Label _clockLabel;
    private readonly DataGridView _gridCatalog;
    private readonly DataGridView _gridCart;
    private readonly DataGridView _gridOrders;
    private readonly TextBox _txtSearch;
    private readonly TextBox _txtNewName;
    private readonly TextBox _txtNewPrice;
    private readonly Label _lblCartTotal;
    private readonly Label _lblRevenue;
    private List<ProductItem> _catalog = new();
    private readonly List<CartLine> _cart = new();
    private List<OrderRecord> _orders = new();

    public MainForm()
    {
        Text = "${escapeCSharp(spec.name)} — POS & Bán Hàng";
        Size = new Size(1020, 660);
        MinimumSize = new Size(860, 560);
        StartPosition = FormStartPosition.CenterScreen;
        BackColor = BgDark;
        ForeColor = TextMain;
        Font = new Font("Segoe UI", 9.5F);

        var header = BuildHeaderBar("Bán hàng đa kênh • Hóa đơn & Tồn kho • Bảo hành ${spec.warrantyMonths} tháng", out _clockLabel);
        var tabs = new TabControl { Dock = DockStyle.Fill };

        var tabPos = new TabPage("🛒 Thu ngân & Hóa đơn") { BackColor = BgDark, Padding = new Padding(10) };
        var split = new SplitContainer { Dock = DockStyle.Fill, SplitterDistance = 520 };

        var leftTop = new Panel { Dock = DockStyle.Top, Height = 44, BackColor = BgDark };
        _txtSearch = new TextBox { Location = new Point(0, 8), Width = 300, BackColor = SubDark, ForeColor = TextMain, PlaceholderText = "Tìm tên hoặc mã sản phẩm..." };
        _txtSearch.TextChanged += (_, _) => RefreshCatalog();
        var bAddCart = MakeBtn("+ Thêm vào giỏ", AccentCyan, 150, 32);
        bAddCart.Location = new Point(310, 6);
        bAddCart.Click += (_, _) => AddSelectedToCart();
        leftTop.Controls.AddRange(new Control[] { _txtSearch, bAddCart });

        _gridCatalog = new DataGridView { Dock = DockStyle.Fill };
        StyleGrid(_gridCatalog);
        _gridCatalog.CellDoubleClick += (_, _) => AddSelectedToCart();
        split.Panel1.Controls.AddRange(new Control[] { _gridCatalog, leftTop });

        var rightBot = new Panel { Dock = DockStyle.Bottom, Height = 128, BackColor = CardDark, Padding = new Padding(12) };
        _lblCartTotal = new Label { Text = "Tổng thanh toán: 0 đ", Font = new Font("Segoe UI", 14F, FontStyle.Bold), ForeColor = AccentGreen, Location = new Point(12, 12), AutoSize = true };
        var bQtyPlus = MakeBtn("+1 SL", SubDark, 78, 34); bQtyPlus.Location = new Point(12, 54); bQtyPlus.Click += (_, _) => ChangeCartQty(1);
        var bQtyMinus = MakeBtn("-1 SL", SubDark, 78, 34); bQtyMinus.Location = new Point(98, 54); bQtyMinus.Click += (_, _) => ChangeCartQty(-1);
        var bClearCart = MakeBtn("Xóa giỏ", AccentRed, 92, 34); bClearCart.Location = new Point(184, 54); bClearCart.Click += (_, _) => { _cart.Clear(); RefreshCart(); };
        var bCheckout = MakeBtn("💳 THANH TOÁN", AccentGreen, 175, 42); bCheckout.Location = new Point(286, 50); bCheckout.Click += (_, _) => CheckoutCart();
        rightBot.Controls.AddRange(new Control[] { _lblCartTotal, bQtyPlus, bQtyMinus, bClearCart, bCheckout });

        _gridCart = new DataGridView { Dock = DockStyle.Fill };
        StyleGrid(_gridCart);
        split.Panel2.Controls.AddRange(new Control[] { _gridCart, rightBot });
        tabPos.Controls.Add(split);

        var tabOrders = new TabPage("📊 Doanh thu & Kho hàng") { BackColor = BgDark, Padding = new Padding(12) };
        var topStats = new Panel { Dock = DockStyle.Top, Height = 96, BackColor = CardDark, Padding = new Padding(12) };
        _lblRevenue = new Label { Text = "Doanh thu hôm nay: 0 đ", Font = new Font("Segoe UI", 13F, FontStyle.Bold), ForeColor = AccentAmber, Location = new Point(12, 10), AutoSize = true };
        _txtNewName = new TextBox { Location = new Point(12, 48), Width = 240, BackColor = SubDark, ForeColor = TextMain, PlaceholderText = "Tên sản phẩm mới..." };
        _txtNewPrice = new TextBox { Location = new Point(260, 48), Width = 140, BackColor = SubDark, ForeColor = TextMain, PlaceholderText = "Giá bán (VD: 55000)" };
        var bNewProd = MakeBtn("+ Nhập hàng mới", AccentCyan, 160, 32); bNewProd.Location = new Point(410, 46); bNewProd.Click += (_, _) => AddNewProduct();
        var bExpCsv = MakeBtn("⬇ Xuất CSV đơn hàng", AccentGreen, 180, 32); bExpCsv.Location = new Point(580, 46); bExpCsv.Click += (_, _) => ExportOrdersCsv();
        topStats.Controls.AddRange(new Control[] { _lblRevenue, _txtNewName, _txtNewPrice, bNewProd, bExpCsv });

        _gridOrders = new DataGridView { Dock = DockStyle.Fill };
        StyleGrid(_gridOrders);
        tabOrders.Controls.AddRange(new Control[] { _gridOrders, topStats });

        tabs.TabPages.AddRange(new[] { tabPos, tabOrders });
        Controls.AddRange(new Control[] { tabs, header });

        LoadPosData();
        RefreshCatalog();
        RefreshCart();
        RefreshOrders();

        var clockTimer = new System.Windows.Forms.Timer { Interval = 1000 };
        clockTimer.Tick += (_, _) => _clockLabel.Text = DateTime.Now.ToString("HH:mm:ss");
        clockTimer.Start();
    }

    private void LoadPosData()
    {
        var pFile = DataFile("catalog.json");
        if (File.Exists(pFile))
        {
            try { _catalog = JsonSerializer.Deserialize<List<ProductItem>>(File.ReadAllText(pFile)) ?? new(); } catch { }
        }
        if (_catalog.Count == 0)
        {
            _catalog = new List<ProductItem>
            {
                new() { Code = "SP01", Name = "Gói dịch vụ Tiêu chuẩn", Price = 150000, Stock = 99 },
                new() { Code = "SP02", Name = "Gói Doanh nghiệp Pro", Price = 490000, Stock = 50 },
                new() { Code = "SP03", Name = "Phụ kiện & Thiết bị POS", Price = 320000, Stock = 35 },
                new() { Code = "SP04", Name = "Cà phê / Đồ uống đặc biệt", Price = 45000, Stock = 120 },
            };
        }
        var oFile = DataFile("orders.json");
        if (File.Exists(oFile))
        {
            try { _orders = JsonSerializer.Deserialize<List<OrderRecord>>(File.ReadAllText(oFile)) ?? new(); } catch { }
        }
    }

    private void SavePosData()
    {
        File.WriteAllText(DataFile("catalog.json"), JsonSerializer.Serialize(_catalog, new JsonSerializerOptions { WriteIndented = true }));
        File.WriteAllText(DataFile("orders.json"), JsonSerializer.Serialize(_orders, new JsonSerializerOptions { WriteIndented = true }));
    }

    private void RefreshCatalog()
    {
        var q = _txtSearch.Text.Trim().ToLowerInvariant();
        _gridCatalog.DataSource = _catalog
            .Where(x => string.IsNullOrEmpty(q) || x.Name.ToLowerInvariant().Contains(q) || x.Code.ToLowerInvariant().Contains(q))
            .Select(x => new { Ma = x.Code, TenSanPham = x.Name, Gia = x.Price.ToString("N0"), TonKho = x.Stock })
            .ToList();
    }

    private void RefreshCart()
    {
        _gridCart.DataSource = _cart.Select(c => new { SanPham = c.Name, SL = c.Qty, ThanhTien = c.Subtotal.ToString("N0") }).ToList();
        decimal total = _cart.Sum(c => c.Subtotal);
        _lblCartTotal.Text = "Tổng thanh toán: " + total.ToString("N0") + " đ";
    }

    private void RefreshOrders()
    {
        _gridOrders.DataSource = _orders.Select(o => new { MaHD = o.OrderId, ThoiGian = o.CreatedAt, SoMon = o.ItemCount, TongTien = o.Total.ToString("N0") }).ToList();
        decimal rev = _orders.Sum(o => o.Total);
        _lblRevenue.Text = "Tổng doanh thu: " + rev.ToString("N0") + " đ (" + _orders.Count + " đơn)";
    }

    private void AddSelectedToCart()
    {
        if (_gridCatalog.SelectedRows.Count == 0) return;
        string code = Convert.ToString(_gridCatalog.SelectedRows[0].Cells[0].Value) ?? "";
        var prod = _catalog.FirstOrDefault(p => p.Code == code);
        if (prod == null || prod.Stock <= 0) return;
        var existing = _cart.FirstOrDefault(c => c.Code == code);
        if (existing != null) existing.Qty++;
        else _cart.Add(new CartLine { Code = prod.Code, Name = prod.Name, Price = prod.Price, Qty = 1 });
        RefreshCart();
    }

    private void ChangeCartQty(int delta)
    {
        if (_gridCart.SelectedRows.Count == 0) return;
        int idx = _gridCart.SelectedRows[0].Index;
        if (idx < 0 || idx >= _cart.Count) return;
        _cart[idx].Qty += delta;
        if (_cart[idx].Qty <= 0) _cart.RemoveAt(idx);
        RefreshCart();
    }

    private void CheckoutCart()
    {
        if (_cart.Count == 0) { MessageBox.Show("Giỏ hàng đang trống."); return; }
        decimal total = _cart.Sum(c => c.Subtotal);
        int count = _cart.Sum(c => c.Qty);
        foreach (var line in _cart)
        {
            var prod = _catalog.FirstOrDefault(p => p.Code == line.Code);
            if (prod != null) prod.Stock = Math.Max(0, prod.Stock - line.Qty);
        }
        var rec = new OrderRecord { OrderId = "HD-" + DateTime.Now.ToString("HHmmss"), CreatedAt = DateTime.Now.ToString("dd/MM/yyyy HH:mm"), ItemCount = count, Total = total };
        _orders.Insert(0, rec);
        _cart.Clear();
        SavePosData();
        RefreshCatalog();
        RefreshCart();
        RefreshOrders();
        MessageBox.Show("Thanh toán thành công hóa đơn " + rec.OrderId + "\\nTổng tiền: " + total.ToString("N0") + " đ", "${escapeCSharp(spec.name)}");
    }

    private void AddNewProduct()
    {
        var name = _txtNewName.Text.Trim();
        if (string.IsNullOrEmpty(name) || !decimal.TryParse(_txtNewPrice.Text.Trim(), out decimal price)) return;
        _catalog.Insert(0, new ProductItem { Code = "SP" + (_catalog.Count + 1).ToString("D2"), Name = name, Price = price, Stock = 50 });
        _txtNewName.Clear(); _txtNewPrice.Clear();
        SavePosData();
        RefreshCatalog();
    }

    private void ExportOrdersCsv()
    {
        var sb = new StringBuilder("MaHD,ThoiGian,SoMon,TongTien\\n");
        foreach (var o in _orders) sb.AppendLine($"{o.OrderId},{o.CreatedAt},{o.ItemCount},{o.Total}");
        var p = DataFile("orders.csv");
        File.WriteAllText(p, sb.ToString(), new UTF8Encoding(true));
        MessageBox.Show("Đã xuất báo cáo tại:\\n" + p);
    }
}
`;
}

function generateWindowsNotesCs(spec) {
  const seedNotes = spec.presetItems
    .slice(0, 4)
    .map(
      (b, idx) =>
        `new() { Id = "${idx + 1}", Title = "${escapeCSharp(b)}", Category = "${idx === 0 ? 'Ưu tiên' : 'Công việc'}", Content = "${escapeCSharp(b)}\\r\\nChi tiết: ${escapeCSharp(spec.description)}", Done = ${idx === 0 ? 'true' : 'false'}, UpdatedAt = DateTime.Now.ToString("dd/MM HH:mm") }`
    )
    .join(', ');
  return `${buildCsCommonPreamble(spec)}
public class NoteItem
{
    public string Id { get; set; } = "";
    public string Title { get; set; } = "";
    public string Category { get; set; } = "Công việc";
    public string Content { get; set; } = "";
    public bool Done { get; set; }
    public string UpdatedAt { get; set; } = "";
}

public class MainForm : Form
{
${buildCsUiHelpers(spec)}
    private readonly Label _clockLabel;
    private readonly TextBox _txtSearch;
    private readonly ListBox _listNotes;
    private readonly TextBox _txtTitle;
    private readonly ComboBox _cmbCat;
    private readonly CheckBox _chkDone;
    private readonly TextBox _txtBody;
    private List<NoteItem> _notes = new();
    private List<NoteItem> _filtered = new();

    public MainForm()
    {
        Text = "${escapeCSharp(spec.name)} — Ghi chú & Checklist";
        Size = new Size(940, 620);
        StartPosition = FormStartPosition.CenterScreen;
        BackColor = BgDark;
        ForeColor = TextMain;
        Font = new Font("Segoe UI", 9.5F);

        var header = BuildHeaderBar("Quản lý Ghi chú • Nhắc việc • Xuất Markdown offline", out _clockLabel);
        var split = new SplitContainer { Dock = DockStyle.Fill, SplitterDistance = 320 };

        var leftTop = new Panel { Dock = DockStyle.Top, Height = 82, BackColor = BgDark, Padding = new Padding(8) };
        _txtSearch = new TextBox { Location = new Point(8, 8), Width = 296, BackColor = SubDark, ForeColor = TextMain, PlaceholderText = "Tìm ghi chú..." };
        _txtSearch.TextChanged += (_, _) => RefreshList();
        var bNew = MakeBtn("+ Ghi chú mới", AccentCyan, 142, 32); bNew.Location = new Point(8, 42); bNew.Click += (_, _) => CreateNewNote();
        var bExp = MakeBtn("⬇ Xuất .MD", AccentAmber, 142, 32); bExp.Location = new Point(162, 42); bExp.Click += (_, _) => ExportMd();
        leftTop.Controls.AddRange(new Control[] { _txtSearch, bNew, bExp });

        _listNotes = new ListBox { Dock = DockStyle.Fill, BackColor = CardDark, ForeColor = TextMain, BorderStyle = BorderStyle.None, Font = new Font("Segoe UI", 10F), ItemHeight = 30 };
        _listNotes.SelectedIndexChanged += (_, _) => LoadSelectedToEditor();
        split.Panel1.Controls.AddRange(new Control[] { _listNotes, leftTop });

        var editorTop = new Panel { Dock = DockStyle.Top, Height = 104, BackColor = CardDark, Padding = new Padding(14) };
        _txtTitle = new TextBox { Location = new Point(14, 12), Width = 560, BackColor = SubDark, ForeColor = TextMain, Font = new Font("Segoe UI", 11F, FontStyle.Bold) };
        _cmbCat = new ComboBox { Location = new Point(14, 54), Width = 160, BackColor = SubDark, ForeColor = TextMain, DropDownStyle = ComboBoxStyle.DropDownList };
        _cmbCat.Items.AddRange(new object[] { "Ưu tiên", "Công việc", "Ý tưởng", "Cá nhân" });
        _cmbCat.SelectedIndex = 1;
        _chkDone = new CheckBox { Text = "Đã hoàn thành", ForeColor = AccentGreen, Location = new Point(190, 56), AutoSize = true };
        var bSave = MakeBtn("💾 Lưu thay đổi", AccentGreen, 130, 32); bSave.Location = new Point(330, 50); bSave.Click += (_, _) => SaveCurrentEditor();
        var bDel = MakeBtn("🗑 Xóa", AccentRed, 95, 32); bDel.Location = new Point(470, 50); bDel.Click += (_, _) => DeleteCurrent();
        editorTop.Controls.AddRange(new Control[] { _txtTitle, _cmbCat, _chkDone, bSave, bDel });

        _txtBody = new TextBox { Dock = DockStyle.Fill, Multiline = true, ScrollBars = ScrollBars.Vertical, BackColor = Color.FromArgb(14, 22, 40), ForeColor = TextMain, BorderStyle = BorderStyle.None, Font = new Font("Segoe UI", 10.5F), Padding = new Padding(12) };
        split.Panel2.Controls.AddRange(new Control[] { _txtBody, editorTop });

        Controls.AddRange(new Control[] { split, header });
        LoadNotes();
        RefreshList();
        if (_filtered.Count > 0) _listNotes.SelectedIndex = 0;

        var clockTimer = new System.Windows.Forms.Timer { Interval = 1000 };
        clockTimer.Tick += (_, _) => _clockLabel.Text = DateTime.Now.ToString("HH:mm:ss");
        clockTimer.Start();
    }

    private void LoadNotes()
    {
        var p = DataFile("notes.json");
        if (File.Exists(p))
        {
            try { _notes = JsonSerializer.Deserialize<List<NoteItem>>(File.ReadAllText(p)) ?? new(); } catch { }
        }
        if (_notes.Count == 0) _notes = new List<NoteItem> { ${seedNotes} };
    }

    private void Persist() => File.WriteAllText(DataFile("notes.json"), JsonSerializer.Serialize(_notes, new JsonSerializerOptions { WriteIndented = true }));

    private void RefreshList()
    {
        var q = _txtSearch.Text.Trim().ToLowerInvariant();
        _filtered = _notes.Where(n => string.IsNullOrEmpty(q) || n.Title.ToLowerInvariant().Contains(q) || n.Content.ToLowerInvariant().Contains(q)).ToList();
        _listNotes.Items.Clear();
        foreach (var n in _filtered) _listNotes.Items.Add((n.Done ? "[✓] " : "[ ] ") + n.Title);
    }

    private void LoadSelectedToEditor()
    {
        int i = _listNotes.SelectedIndex;
        if (i < 0 || i >= _filtered.Count) return;
        var n = _filtered[i];
        _txtTitle.Text = n.Title;
        _cmbCat.SelectedItem = _cmbCat.Items.Contains(n.Category) ? n.Category : "Công việc";
        _chkDone.Checked = n.Done;
        _txtBody.Text = n.Content;
    }

    private void CreateNewNote()
    {
        var n = new NoteItem { Id = Guid.NewGuid().ToString("N")[..6], Title = "Ghi chú mới " + (_notes.Count + 1), Category = "Công việc", Content = "", Done = false, UpdatedAt = DateTime.Now.ToString("dd/MM HH:mm") };
        _notes.Insert(0, n);
        Persist();
        RefreshList();
        _listNotes.SelectedIndex = 0;
    }

    private void SaveCurrentEditor()
    {
        int i = _listNotes.SelectedIndex;
        if (i < 0 || i >= _filtered.Count) { CreateNewNote(); return; }
        var n = _filtered[i];
        n.Title = string.IsNullOrWhiteSpace(_txtTitle.Text) ? "Không tiêu đề" : _txtTitle.Text.Trim();
        n.Category = Convert.ToString(_cmbCat.SelectedItem) ?? "Công việc";
        n.Done = _chkDone.Checked;
        n.Content = _txtBody.Text;
        n.UpdatedAt = DateTime.Now.ToString("dd/MM HH:mm");
        Persist();
        RefreshList();
        if (i < _listNotes.Items.Count) _listNotes.SelectedIndex = i;
    }

    private void DeleteCurrent()
    {
        int i = _listNotes.SelectedIndex;
        if (i < 0 || i >= _filtered.Count) return;
        _notes.Remove(_filtered[i]);
        Persist();
        RefreshList();
    }

    private void ExportMd()
    {
        var sb = new StringBuilder("# ${escapeCSharp(spec.name)}\\n\\n");
        foreach (var n in _notes) sb.AppendLine($"## {(n.Done ? "[x]" : "[ ]")} {n.Title} ({n.Category})\\n{n.Content}\\n");
        var p = DataFile("${spec.slug}-notes.md");
        File.WriteAllText(p, sb.ToString(), Encoding.UTF8);
        MessageBox.Show("Đã xuất Markdown tại:\\n" + p);
    }
}
`;
}

function generateWindowsCrudCs(spec) {
  const seedRows = spec.presetItems
    .slice(0, 5)
    .map(
      (b, i) =>
        `new() { Code = "HS-${101 + i}", Title = "${escapeCSharp(b)}", Group = "${i === 0 ? 'Trọng tâm' : 'Nghiệp vụ'}", Status = "${i === 0 ? 'Hoàn tất' : 'Đang xử lý'}", Notes = "Khởi tạo từ MRT SOFT HUB" }`
    )
    .join(', ');
  return `${buildCsCommonPreamble(spec)}
public class DataRowItem
{
    public string Code { get; set; } = "";
    public string Title { get; set; } = "";
    public string Group { get; set; } = "";
    public string Status { get; set; } = "Đang xử lý";
    public string Notes { get; set; } = "";
}

public class MainForm : Form
{
${buildCsUiHelpers(spec)}
    private readonly Label _clockLabel;
    private readonly Label _kpiLabel;
    private readonly TextBox _txtSearch;
    private readonly TextBox _txtTitle;
    private readonly TextBox _txtGroup;
    private readonly ComboBox _cmbStatus;
    private readonly TextBox _txtNotes;
    private readonly DataGridView _grid;
    private List<DataRowItem> _rows = new();

    public MainForm()
    {
        Text = "${escapeCSharp(spec.name)} — ${escapeCSharp(spec.domainLabel)}";
        Size = new Size(980, 640);
        StartPosition = FormStartPosition.CenterScreen;
        BackColor = BgDark;
        ForeColor = TextMain;
        Font = new Font("Segoe UI", 9.5F);

        var header = BuildHeaderBar("${escapeCSharp(spec.tagline)} • Bảo hành ${spec.warrantyMonths} tháng", out _clockLabel);
        var tabs = new TabControl { Dock = DockStyle.Fill };

        // Tab 1: CRUD Manager
        var tabData = new TabPage("📋 Quản lý dữ liệu") { BackColor = BgDark, Padding = new Padding(10) };
        var topForm = new Panel { Dock = DockStyle.Top, Height = 128, BackColor = CardDark, Padding = new Padding(12) };
        _kpiLabel = new Label { Text = "KPI: 0 hồ sơ", Font = new Font("Segoe UI", 10F, FontStyle.Bold), ForeColor = AccentGreen, Location = new Point(12, 10), AutoSize = true };
        _txtSearch = new TextBox { Location = new Point(540, 8), Width = 380, BackColor = SubDark, ForeColor = TextMain, PlaceholderText = "Tìm kiếm nhanh theo mã, tên, nhóm..." };
        _txtSearch.TextChanged += (_, _) => RefreshGrid();

        _txtTitle = new TextBox { Location = new Point(12, 42), Width = 280, BackColor = SubDark, ForeColor = TextMain, PlaceholderText = "Tên bản ghi / Tiêu đề..." };
        _txtGroup = new TextBox { Location = new Point(300, 42), Width = 170, BackColor = SubDark, ForeColor = TextMain, PlaceholderText = "Phân nhóm / Khu vực..." };
        _cmbStatus = new ComboBox { Location = new Point(478, 42), Width = 140, BackColor = SubDark, ForeColor = TextMain, DropDownStyle = ComboBoxStyle.DropDownList };
        _cmbStatus.Items.AddRange(new object[] { "Đang xử lý", "Hoàn tất", "Cần rà soát" });
        _cmbStatus.SelectedIndex = 0;
        _txtNotes = new TextBox { Location = new Point(626, 42), Width = 294, BackColor = SubDark, ForeColor = TextMain, PlaceholderText = "Ghi chú chi tiết..." };

        var bAdd = MakeBtn("+ Thêm mới", AccentCyan, 135, 34); bAdd.Location = new Point(12, 82); bAdd.Click += (_, _) => AddRecord();
        var bToggle = MakeBtn("✓ Đổi trạng thái", AccentGreen, 150, 34); bToggle.Location = new Point(155, 82); bToggle.Click += (_, _) => ToggleStatus();
        var bDel = MakeBtn("🗑 Xóa dòng", AccentRed, 120, 34); bDel.Location = new Point(313, 82); bDel.Click += (_, _) => DeleteRecord();
        var bCsv = MakeBtn("⬇ Xuất CSV", AccentAmber, 130, 34); bCsv.Location = new Point(441, 82); bCsv.Click += (_, _) => ExportCsv();
        topForm.Controls.AddRange(new Control[] { _kpiLabel, _txtSearch, _txtTitle, _txtGroup, _cmbStatus, _txtNotes, bAdd, bToggle, bDel, bCsv });

        _grid = new DataGridView { Dock = DockStyle.Fill };
        StyleGrid(_grid);
        tabData.Controls.AddRange(new Control[] { _grid, topForm });

        // Tab 2: Checklist & Settings
        var tabTools = new TabPage("⚙ Nghiệp vụ & Hệ thống") { BackColor = BgDark, Padding = new Padding(14) };
        var chkList = new CheckedListBox { Dock = DockStyle.Top, Height = 280, BackColor = CardDark, ForeColor = TextMain, BorderStyle = BorderStyle.None, Font = new Font("Segoe UI", 10.5F), CheckOnClick = true };
        foreach (var step in new[] { ${spec.guideSteps.map((s) => `"${escapeCSharp(s)}"`).join(', ')} }) chkList.Items.Add(step, false);

        var toolsFlow = new FlowLayoutPanel { Dock = DockStyle.Top, Height = 64, Padding = new Padding(0, 12, 0, 0) };
        var bOpenDir = MakeBtn("📂 Mở thư mục dữ liệu", AccentCyan, 200, 38); bOpenDir.Click += (_, _) => OpenSystemUri(_dataDir);
        var bWinApps = MakeBtn("⚙ Cài đặt Hệ thống Win", SubDark, 200, 38); bWinApps.Click += (_, _) => OpenSystemUri("ms-settings:appsfeatures");
        toolsFlow.Controls.AddRange(new Control[] { bOpenDir, bWinApps });
        tabTools.Controls.AddRange(new Control[] { toolsFlow, chkList });

        tabs.TabPages.AddRange(new[] { tabData, tabTools });
        Controls.AddRange(new Control[] { tabs, header });

        LoadRows();
        RefreshGrid();

        var clockTimer = new System.Windows.Forms.Timer { Interval = 1000 };
        clockTimer.Tick += (_, _) => _clockLabel.Text = DateTime.Now.ToString("HH:mm:ss");
        clockTimer.Start();
    }

    private void LoadRows()
    {
        var p = DataFile("records.json");
        if (File.Exists(p))
        {
            try { _rows = JsonSerializer.Deserialize<List<DataRowItem>>(File.ReadAllText(p)) ?? new(); } catch { }
        }
        if (_rows.Count == 0) _rows = new List<DataRowItem> { ${seedRows} };
    }

    private void Persist() => File.WriteAllText(DataFile("records.json"), JsonSerializer.Serialize(_rows, new JsonSerializerOptions { WriteIndented = true }));

    private void RefreshGrid()
    {
        var q = _txtSearch.Text.Trim().ToLowerInvariant();
        var view = _rows.Where(r => string.IsNullOrEmpty(q) || r.Title.ToLowerInvariant().Contains(q) || r.Code.ToLowerInvariant().Contains(q) || r.Group.ToLowerInvariant().Contains(q)).ToList();
        _grid.DataSource = view.Select(r => new { Ma = r.Code, TieuDe = r.Title, Nhom = r.Group, TrangThai = r.Status, GhiChu = r.Notes }).ToList();
        int done = _rows.Count(r => r.Status == "Hoàn tất");
        _kpiLabel.Text = $"Tổng: {_rows.Count} bản ghi  •  Hoàn tất: {done}  •  Đang xử lý: {_rows.Count - done}";
    }

    private void AddRecord()
    {
        if (string.IsNullOrWhiteSpace(_txtTitle.Text)) return;
        _rows.Insert(0, new DataRowItem
        {
            Code = "HS-" + (_rows.Count + 101),
            Title = _txtTitle.Text.Trim(),
            Group = string.IsNullOrWhiteSpace(_txtGroup.Text) ? "Chung" : _txtGroup.Text.Trim(),
            Status = Convert.ToString(_cmbStatus.SelectedItem) ?? "Đang xử lý",
            Notes = _txtNotes.Text.Trim()
        });
        _txtTitle.Clear(); _txtNotes.Clear();
        Persist(); RefreshGrid();
    }

    private void ToggleStatus()
    {
        if (_grid.SelectedRows.Count == 0) return;
        string code = Convert.ToString(_grid.SelectedRows[0].Cells[0].Value) ?? "";
        var row = _rows.FirstOrDefault(r => r.Code == code);
        if (row == null) return;
        row.Status = row.Status == "Hoàn tất" ? "Đang xử lý" : "Hoàn tất";
        Persist(); RefreshGrid();
    }

    private void DeleteRecord()
    {
        if (_grid.SelectedRows.Count == 0) return;
        string code = Convert.ToString(_grid.SelectedRows[0].Cells[0].Value) ?? "";
        _rows.RemoveAll(r => r.Code == code);
        Persist(); RefreshGrid();
    }

    private void ExportCsv()
    {
        var sb = new StringBuilder("Ma,TieuDe,Nhom,TrangThai,GhiChu\\n");
        foreach (var r in _rows) sb.AppendLine($"\\"{r.Code}\\",\\"{r.Title.Replace("\\"", "\\"\\"")}\\",\\"{r.Group}\\",\\"{r.Status}\\",\\"{r.Notes.Replace("\\"", "\\"\\"")}\\"");
        var p = DataFile("${spec.slug}-records.csv");
        File.WriteAllText(p, sb.ToString(), new UTF8Encoding(true));
        MessageBox.Show("Đã xuất CSV tại:\\n" + p);
    }
}
`;
}

function generateWindowsCalculatorDialerCs(spec) {
  const rf = spec.requirementFlags || {};
  const hasContacts = Boolean(rf.contacts);
  const hasCustom = Boolean(rf.customizable);
  const startLight = spec.theme === 'light';

  const contactsBlock = hasContacts
    ? `
        var contactsPanel = new Panel { Dock = DockStyle.Top, Height = 78, Padding = new Padding(0, 4, 0, 4) };
        var lblContacts = new Label { Text = "Danh bạ (chọn để điền số):", Dock = DockStyle.Top, Height = 20, ForeColor = TextMuted };
        _cmbContacts = new ComboBox { Dock = DockStyle.Top, DropDownStyle = ComboBoxStyle.DropDownList, Font = new Font("Segoe UI", 10F) };
        _cmbContacts.SelectedIndexChanged += (_, _) =>
        {
            if (_cmbContacts.SelectedIndex >= 0 && _cmbContacts.SelectedIndex < _contacts.Count)
                _txtPhone.Text = _contacts[_cmbContacts.SelectedIndex].Number;
        };
        var saveRow = new FlowLayoutPanel { Dock = DockStyle.Top, Height = 32, WrapContents = false };
        _txtContactName = new TextBox { Width = 160, PlaceholderText = "Tên liên hệ mới" };
        var btnSaveContact = MakeBtn("+ Lưu số vào danh bạ", AccentCyan, 170, 26);
        btnSaveContact.Click += (_, _) => AddContactFromInputs();
        saveRow.Controls.AddRange(new Control[] { _txtContactName, btnSaveContact });
        contactsPanel.Controls.AddRange(new Control[] { saveRow, _cmbContacts, lblContacts });
`
    : '';
  const contactsAdd = hasContacts ? 'contactsPanel, ' : '';
  const themeBtn = hasCustom
    ? `
        var btnTheme = MakeBtn("Đổi Sáng/Tối", Color.FromArgb(99, 102, 241), 120, 36);
        btnTheme.Click += (_, _) => { _light = !_light; ApplyTheme(_light); SaveSettings(); };
        quickFlow.Controls.Add(btnTheme);
`
    : '';

  return `${buildCsCommonPreamble(spec)}
public class CallRecord
{
    public string Time { get; set; } = "";
    public string Number { get; set; } = "";
    public string Note { get; set; } = "";
}

public class ContactItem
{
    public string Name { get; set; } = "";
    public string Number { get; set; } = "";
}

public class AppSettings
{
    public bool Light { get; set; }
}

public class MainForm : Form
{
${buildCsUiHelpers(spec)}
    private readonly Label _clockLabel;
    private readonly TextBox _txtCalcDisplay;
    private readonly TextBox _txtPhone;
    private readonly ListBox _lstCalcHistory;
    private readonly ListBox _lstCallHistory;
    private readonly Label _lblCallStatus;
    private ComboBox? _cmbContacts;
    private TextBox? _txtContactName;
    private readonly List<ContactItem> _contacts = new();
    private bool _light = ${startLight ? 'true' : 'false'};
    private double _acc = 0;
    private string _op = "";
    private bool _freshEntry = true;
    private readonly List<CallRecord> _calls = new();

    public MainForm()
    {
        Text = "${escapeCSharp(spec.name)} — Máy tính & Gọi điện";
        Size = new Size(1000, 680);
        MinimumSize = new Size(880, 600);
        StartPosition = FormStartPosition.CenterScreen;
        BackColor = BgDark;
        ForeColor = TextMain;

        var header = BuildHeaderBar("Máy tính cơ bản + Bàn phím quay số${hasContacts ? ' + Danh bạ' : ''}${hasCustom ? ' + Giao diện tùy chỉnh' : ''} (v${spec.revisionNumber || 1})", out _clockLabel);
        var mainSplit = new TableLayoutPanel
        {
            Dock = DockStyle.Fill,
            ColumnCount = 2,
            RowCount = 1,
            Padding = new Padding(14)
        };
        mainSplit.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 50));
        mainSplit.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 50));

        // Left: Calculator
        var calcPanel = new Panel { Dock = DockStyle.Fill, BackColor = CardDark, Padding = new Padding(14), Margin = new Padding(0, 0, 8, 0) };
        var lblCalcTitle = new Label { Text = "MÁY TÍNH CƠ BẢN", Dock = DockStyle.Top, Height = 26, Font = new Font("Segoe UI", 11F, FontStyle.Bold), ForeColor = AccentCyan };
        _txtCalcDisplay = new TextBox
        {
            Dock = DockStyle.Top,
            Height = 48,
            Text = "0",
            ReadOnly = true,
            TextAlign = HorizontalAlignment.Right,
            Font = new Font("Consolas", 22F, FontStyle.Bold),
            BackColor = SubDark,
            ForeColor = TextMain,
            BorderStyle = BorderStyle.FixedSingle
        };

        var padGrid = new TableLayoutPanel { Dock = DockStyle.Top, Height = 260, ColumnCount = 4, RowCount = 5, Padding = new Padding(0, 10, 0, 10) };
        for (int c = 0; c < 4; c++) padGrid.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 25));
        for (int r = 0; r < 5; r++) padGrid.RowStyles.Add(new RowStyle(SizeType.Percent, 20));
        string[,] keys = {
            { "C", "⌫", "%", "/" },
            { "7", "8", "9", "*" },
            { "4", "5", "6", "-" },
            { "1", "2", "3", "+" },
            { "0", ".", "CALL", "=" }
        };
        for (int r = 0; r < 5; r++)
        {
            for (int c = 0; c < 4; c++)
            {
                string k = keys[r, c];
                Color btnColor = k == "=" ? AccentGreen : k == "CALL" ? Color.FromArgb(14, 165, 233) : ("/*-+%".Contains(k) ? Color.FromArgb(51, 65, 85) : Color.FromArgb(30, 41, 59));
                var btn = MakeBtn(k == "CALL" ? "Gọi số" : k, btnColor, 60, 42);
                btn.Dock = DockStyle.Fill;
                btn.Margin = new Padding(4);
                btn.Click += (_, _) => OnCalcKey(k);
                padGrid.Controls.Add(btn, c, r);
            }
        }

        var lblHist = new Label { Text = "Lịch sử phép tính:", Dock = DockStyle.Top, Height = 22, ForeColor = TextMuted };
        _lstCalcHistory = new ListBox { Dock = DockStyle.Fill, BackColor = SubDark, ForeColor = TextMain, BorderStyle = BorderStyle.None, Font = new Font("Consolas", 10F) };
        calcPanel.Controls.AddRange(new Control[] { _lstCalcHistory, lblHist, padGrid, _txtCalcDisplay, lblCalcTitle });

        // Right: Phone Dialer, Contacts & Call Log
        var dialPanel = new Panel { Dock = DockStyle.Fill, BackColor = CardDark, Padding = new Padding(14), Margin = new Padding(8, 0, 0, 0) };
        var lblDialTitle = new Label { Text = "BÀN PHÍM QUAY SỐ & CUỘC GỌI", Dock = DockStyle.Top, Height = 26, Font = new Font("Segoe UI", 11F, FontStyle.Bold), ForeColor = AccentGreen };
        _txtPhone = new TextBox
        {
            Dock = DockStyle.Top,
            Height = 40,
            Text = "0901234567",
            Font = new Font("Consolas", 17F, FontStyle.Bold),
            BackColor = SubDark,
            ForeColor = TextMain,
            BorderStyle = BorderStyle.FixedSingle
        };

        var quickFlow = new FlowLayoutPanel { Dock = DockStyle.Top, Height = 88, Padding = new Padding(0, 8, 0, 8) };
        var btnCallNow = MakeBtn("Gọi ngay (tel:)", AccentGreen, 165, 36);
        btnCallNow.Click += (_, _) => StartPhoneCall(_txtPhone.Text);
        var btnClearPhone = MakeBtn("Xóa số", Color.FromArgb(71, 85, 105), 95, 36);
        btnClearPhone.Click += (_, _) => _txtPhone.Clear();
        var btnSos = MakeBtn("Khẩn cấp 115", AccentAmber, 130, 36);
        btnSos.Click += (_, _) => { _txtPhone.Text = "115"; StartPhoneCall("115"); };
        quickFlow.Controls.AddRange(new Control[] { btnCallNow, btnClearPhone, btnSos });
${themeBtn}${contactsBlock}
        _lblCallStatus = new Label
        {
            Text = "Sẵn sàng quay số qua trình gọi mặc định Windows (tel:) hoặc kết nối điện thoại.",
            Dock = DockStyle.Top,
            Height = 36,
            ForeColor = AccentCyan,
            Font = new Font("Segoe UI", 9.5F, FontStyle.Bold)
        };
        var lblCallHist = new Label { Text = "Nhật ký cuộc gọi gần đây:", Dock = DockStyle.Top, Height = 22, ForeColor = TextMuted };
        _lstCallHistory = new ListBox { Dock = DockStyle.Fill, BackColor = SubDark, ForeColor = TextMain, BorderStyle = BorderStyle.None, Font = new Font("Segoe UI", 9.5F) };
        dialPanel.Controls.AddRange(new Control[] { _lstCallHistory, lblCallHist, _lblCallStatus, ${contactsAdd}quickFlow, _txtPhone, lblDialTitle });

        mainSplit.Controls.Add(calcPanel, 0, 0);
        mainSplit.Controls.Add(dialPanel, 1, 0);
        Controls.AddRange(new Control[] { mainSplit, header });

        var t = new System.Windows.Forms.Timer { Interval = 1000 };
        t.Tick += (_, _) => _clockLabel.Text = DateTime.Now.ToString("HH:mm:ss");
        t.Start();
        LoadSettings();
        LoadContacts();
        LoadCallHistory();
        ApplyTheme(_light);
    }

    private void ApplyTheme(bool light)
    {
        Color bg = light ? Color.FromArgb(241, 245, 249) : BgDark;
        Color card = light ? Color.White : CardDark;
        Color sub = light ? Color.FromArgb(226, 232, 240) : SubDark;
        Color txt = light ? Color.FromArgb(15, 23, 42) : TextMain;
        BackColor = bg;
        ForeColor = txt;
        void Walk(Control.ControlCollection items)
        {
            foreach (Control c in items)
            {
                if (c is TextBox || c is ListBox || c is ComboBox)
                {
                    c.BackColor = sub;
                    c.ForeColor = txt;
                }
                else if (c is Panel || c is TableLayoutPanel || c is FlowLayoutPanel)
                {
                    c.BackColor = c.Parent == this ? bg : card;
                }
                if (c.HasChildren) Walk(c.Controls);
            }
        }
        Walk(Controls);
    }

    private string SettingsPath() => DataFile("${spec.slug}-settings.json");
    private void LoadSettings()
    {
        try
        {
            if (File.Exists(SettingsPath()))
            {
                var s = JsonSerializer.Deserialize<AppSettings>(File.ReadAllText(SettingsPath()));
                if (s != null) _light = s.Light;
            }
        }
        catch { }
    }
    private void SaveSettings()
    {
        try { File.WriteAllText(SettingsPath(), JsonSerializer.Serialize(new AppSettings { Light = _light })); } catch { }
    }

    private void LoadContacts()
    {
        var p = DataFile("${spec.slug}-contacts.json");
        if (File.Exists(p))
        {
            try
            {
                var list = JsonSerializer.Deserialize<List<ContactItem>>(File.ReadAllText(p));
                if (list != null) _contacts.AddRange(list);
            }
            catch { }
        }
        if (_contacts.Count == 0)
        {
            _contacts.Add(new ContactItem { Name = "Hỗ trợ Kỹ thuật", Number = "0901234567" });
            _contacts.Add(new ContactItem { Name = "Khách hàng VIP", Number = "0988777666" });
            _contacts.Add(new ContactItem { Name = "Cấp cứu", Number = "115" });
        }
        RefreshContacts();
    }

    private void SaveContacts()
    {
        File.WriteAllText(DataFile("${spec.slug}-contacts.json"), JsonSerializer.Serialize(_contacts));
    }

    private void RefreshContacts()
    {
        if (_cmbContacts == null) return;
        _cmbContacts.Items.Clear();
        foreach (var c in _contacts) _cmbContacts.Items.Add(c.Name + "  —  " + c.Number);
    }

    private void AddContactFromInputs()
    {
        string name = (_txtContactName?.Text ?? "").Trim();
        string num = _txtPhone.Text.Trim();
        if (string.IsNullOrEmpty(name) || string.IsNullOrEmpty(num))
        {
            MessageBox.Show("Nhập tên liên hệ và số điện thoại trước khi lưu.", "${escapeCSharp(spec.name)}");
            return;
        }
        _contacts.Insert(0, new ContactItem { Name = name, Number = num });
        SaveContacts();
        RefreshContacts();
        _txtContactName?.Clear();
    }

    private void OnCalcKey(string k)
    {
        if (k == "CALL")
        {
            _txtPhone.Text = _txtCalcDisplay.Text.Replace(".", "");
            StartPhoneCall(_txtPhone.Text);
            return;
        }
        if (k == "C") { _txtCalcDisplay.Text = "0"; _acc = 0; _op = ""; _freshEntry = true; return; }
        if (k == "⌫")
        {
            _txtCalcDisplay.Text = _txtCalcDisplay.Text.Length > 1 ? _txtCalcDisplay.Text[..^1] : "0";
            return;
        }
        if (k == "%")
        {
            if (double.TryParse(_txtCalcDisplay.Text, NumberStyles.Any, CultureInfo.InvariantCulture, out var v))
                _txtCalcDisplay.Text = (v / 100.0).ToString(CultureInfo.InvariantCulture);
            return;
        }
        if ("+-*/".Contains(k))
        {
            if (double.TryParse(_txtCalcDisplay.Text, NumberStyles.Any, CultureInfo.InvariantCulture, out var cur)) _acc = cur;
            _op = k;
            _freshEntry = true;
            return;
        }
        if (k == "=")
        {
            if (!double.TryParse(_txtCalcDisplay.Text, NumberStyles.Any, CultureInfo.InvariantCulture, out var rhs) || string.IsNullOrEmpty(_op)) return;
            double res = _op switch
            {
                "+" => _acc + rhs,
                "-" => _acc - rhs,
                "*" => _acc * rhs,
                "/" => Math.Abs(rhs) < 1e-12 ? 0 : _acc / rhs,
                _ => rhs
            };
            string expr = $"{_acc} {_op} {rhs} = {res}";
            _lstCalcHistory.Items.Insert(0, expr);
            _txtCalcDisplay.Text = res.ToString(CultureInfo.InvariantCulture);
            _op = "";
            _freshEntry = true;
            return;
        }
        if (_freshEntry) { _txtCalcDisplay.Text = k == "." ? "0." : k; _freshEntry = false; }
        else if (!(k == "." && _txtCalcDisplay.Text.Contains('.'))) _txtCalcDisplay.Text += k;
    }

    private void StartPhoneCall(string rawNumber)
    {
        string num = new string((rawNumber ?? "").Where(ch => char.IsDigit(ch) || ch == '+' || ch == '*' || ch == '#').ToArray());
        if (string.IsNullOrWhiteSpace(num))
        {
            MessageBox.Show("Vui lòng nhập số điện thoại hợp lệ.", "${escapeCSharp(spec.name)}");
            return;
        }
        _lblCallStatus.Text = $"Đang gọi tới {num} lúc {DateTime.Now:HH:mm:ss}...";
        _calls.Insert(0, new CallRecord { Time = DateTime.Now.ToString("HH:mm:ss"), Number = num, Note = "Khởi tạo từ Windows Dialer" });
        SaveCallHistory();
        RefreshCallList();
        OpenSystemUri("tel:" + num);
    }

    private void LoadCallHistory()
    {
        var p = DataFile("${spec.slug}-calls.json");
        if (File.Exists(p))
        {
            try
            {
                var list = JsonSerializer.Deserialize<List<CallRecord>>(File.ReadAllText(p));
                if (list != null) _calls.AddRange(list);
            }
            catch { }
        }
        RefreshCallList();
    }

    private void SaveCallHistory()
    {
        File.WriteAllText(DataFile("${spec.slug}-calls.json"), JsonSerializer.Serialize(_calls));
    }

    private void RefreshCallList()
    {
        _lstCallHistory.Items.Clear();
        foreach (var c in _calls) _lstCallHistory.Items.Add($"[{c.Time}]  {c.Number}  —  {c.Note}");
    }
}
`;
}

export function generateWindowsWinFormsCode(spec) {
  if (spec.domain === 'gps_mock') return generateWindowsGpsMockCs(spec);
  if (spec.domain === 'pos_sales') return generateWindowsPosSalesCs(spec);
  if (spec.domain === 'notes_tasks') return generateWindowsNotesCs(spec);
  if (spec.domain === 'calculator_dialer') return generateWindowsCalculatorDialerCs(spec);
  return generateWindowsCrudCs(spec);
}

function generateAndroidGpsMockKt(spec) {
  const pkg = `com.mrtsofthub.${spec.pkgSlug}`;
  const manifestXml = `<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:tools="http://schemas.android.com/tools">
  <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
  <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
  <uses-permission android:name="android.permission.ACCESS_MOCK_LOCATION" tools:ignore="MockLocation" />
  <application android:label="@string/app_name">
    <activity android:name=".MainActivity" android:exported="true" android:windowSoftInputMode="adjustResize">
      <intent-filter>
        <action android:name="android.intent.action.MAIN" />
        <category android:name="android.intent.category.LAUNCHER" />
      </intent-filter>
    </activity>
  </application>
</manifest>
`;

  const stringsXml = `<resources>\n  <string name="app_name">${escapeHtml(spec.name)}</string>\n</resources>\n`;
  const guideItems = spec.guideSteps.map((s) => `"${escapeKotlin(s)}"`).join(',\n      ');

  const mainActivityKt = `package ${pkg}

import android.Manifest
import android.app.Activity
import android.app.AlertDialog
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.location.Location
import android.location.LocationManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.provider.Settings
import android.text.InputType
import android.view.Gravity
import android.view.View
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import android.widget.Toast
import org.json.JSONArray
import org.json.JSONObject
import java.util.Locale

class MainActivity : Activity() {
  private lateinit var statusTv: TextView
  private lateinit var permBadgeTv: TextView
  private lateinit var mockToggleBtn: Button
  private lateinit var etLabel: EditText
  private lateinit var etLat: EditText
  private lateinit var etLng: EditText
  private lateinit var etAlt: EditText
  private lateinit var savedContainer: LinearLayout
  private lateinit var tabMockPane: LinearLayout
  private lateinit var tabGuidePane: LinearLayout
  private lateinit var tabSavedPane: LinearLayout

  private val handler = Handler(Looper.getMainLooper())
  private var isMocking = false
  private var mockLat = 21.028511
  private var mockLng = 105.804817
  private var mockAlt = 12.0

  private val mockTicker = object : Runnable {
    override fun run() {
      if (!isMocking) return
      val ok = pushSingleMockLocation(mockLat, mockLng, mockAlt)
      if (ok) {
        statusTv.text = String.format(Locale.US, "ĐANG GIẢ LẬP LIVE\\nLat: %.6f  |  Lng: %.6f  |  Alt: %.1fm", mockLat, mockLng, mockAlt)
        handler.postDelayed(this, 1500)
      }
    }
  }

  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)

    val root = LinearLayout(this).apply {
      orientation = LinearLayout.VERTICAL
      setBackgroundColor(Color.parseColor("#0B1120"))
      setPadding(dp(14), dp(36), dp(14), dp(14))
    }

    val titleTv = TextView(this).apply {
      text = "${escapeKotlin(spec.name)}"
      textSize = 20f
      setTypeface(null, Typeface.BOLD)
      setTextColor(Color.parseColor("#38BDF8"))
    }
    val subTv = TextView(this).apply {
      text = "GPS Mock Engine • Cài đặt nhanh & Hướng dẫn chi tiết"
      textSize = 12.5f
      setTextColor(Color.parseColor("#94A3B8"))
      setPadding(0, dp(2), 0, dp(10))
    }
    root.addView(titleTv)
    root.addView(subTv)

    val tabBar = LinearLayout(this).apply {
      orientation = LinearLayout.HORIZONTAL
      setPadding(0, 0, 0, dp(10))
    }
    val btnT1 = makeTabBtn("📍 Giả lập")
    val btnT2 = makeTabBtn("⚙ Cài đặt & HD")
    val btnT3 = makeTabBtn("💾 Đã lưu")
    tabBar.addView(btnT1, weightParams())
    tabBar.addView(btnT2, weightParams())
    tabBar.addView(btnT3, weightParams())
    root.addView(tabBar)

    val scroll = ScrollView(this)
    val content = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
    scroll.addView(content)
    root.addView(scroll, LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, 0, 1f))

    // --- Tab 1: Mock Control ---
    tabMockPane = makeCard()
    statusTv = TextView(this).apply {
      text = "Trạng thái: Đang chờ — chọn vị trí mẫu hoặc nhập Lat/Lng"
      textSize = 13.5f
      setTypeface(null, Typeface.BOLD)
      setTextColor(Color.parseColor("#6EE7B7"))
      setPadding(0, 0, 0, dp(8))
    }
    permBadgeTv = TextView(this).apply {
      text = ""
      textSize = 12f
      setTextColor(Color.parseColor("#FCD34D"))
      setPadding(0, 0, 0, dp(10))
    }
    tabMockPane.addView(statusTv)
    tabMockPane.addView(permBadgeTv)

    val presetLbl = makeMutedLabel("Chọn nhanh thành phố mẫu:")
    tabMockPane.addView(presetLbl)
    val presetGrid = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
    val rowA = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
    val rowB = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
    rowA.addView(makePresetBtn("Hà Nội", 21.028511, 105.804817), weightParams())
    rowA.addView(makePresetBtn("TP.HCM", 10.776889, 106.700806), weightParams())
    rowA.addView(makePresetBtn("Đà Nẵng", 16.054407, 108.202167), weightParams())
    rowB.addView(makePresetBtn("Singapore", 1.352083, 103.819836), weightParams())
    rowB.addView(makePresetBtn("Tokyo", 35.676192, 139.650311), weightParams())
    rowB.addView(makePresetBtn("New York", 40.712776, -74.005974), weightParams())
    presetGrid.addView(rowA)
    presetGrid.addView(rowB)
    tabMockPane.addView(presetGrid)

    etLabel = makeInput("Tên vị trí (VD: Văn phòng)", "Hà Nội — Trung tâm", false)
    etLat = makeInput("Latitude (-90..90)", "21.028511", true)
    etLng = makeInput("Longitude (-180..180)", "105.804817", true)
    etAlt = makeInput("Altitude (m)", "12.0", true)
    tabMockPane.addView(makeMutedLabel("Tên địa điểm:"))
    tabMockPane.addView(etLabel)
    tabMockPane.addView(makeMutedLabel("Vĩ độ (Latitude):"))
    tabMockPane.addView(etLat)
    tabMockPane.addView(makeMutedLabel("Kinh độ (Longitude):"))
    tabMockPane.addView(etLng)
    tabMockPane.addView(makeMutedLabel("Độ cao (Altitude):"))
    tabMockPane.addView(etAlt)

    mockToggleBtn = makeActionBtn("▶ Bắt đầu Giả lập GPS", "#10B981") { toggleMockEngine() }
    val openMapsBtn = makeActionBtn("🗺 Xem trên Bản đồ", "#0284C7") {
      if (readCoordInputs()) {
        val uri = Uri.parse(String.format(Locale.US, "geo:%.6f,%.6f?q=%.6f,%.6f", mockLat, mockLng, mockLat, mockLng))
        safeStartActivity(Intent(Intent.ACTION_VIEW, uri), "Không tìm thấy ứng dụng bản đồ trên thiết bị.")
      }
    }
    val saveLocBtn = makeActionBtn("💾 Lưu tọa độ này", "#D97706") { saveCurrentBookmark() }
    tabMockPane.addView(mockToggleBtn)
    tabMockPane.addView(openMapsBtn)
    tabMockPane.addView(saveLocBtn)

    // --- Tab 2: Guide & Direct Android Settings Links ---
    tabGuidePane = makeCard()
    tabGuidePane.addView(TextView(this).apply {
      text = "HƯỚNG DẪN CÀI ĐẶT MOCK LOCATION"
      textSize = 14f
      setTypeface(null, Typeface.BOLD)
      setTextColor(Color.parseColor("#38BDF8"))
      setPadding(0, 0, 0, dp(8))
    })
    val steps = listOf(
      ${guideItems}
    )
    steps.forEach { s ->
      tabGuidePane.addView(TextView(this).apply {
        text = "• " + s
        textSize = 13f
        setTextColor(Color.parseColor("#E2E8F0"))
        setPadding(0, dp(4), 0, dp(6))
      })
    }
    tabGuidePane.addView(TextView(this).apply {
      text = "LIÊN KẾT NHANH TỚI CÀI ĐẶT HỆ THỐNG:"
      textSize = 13f
      setTypeface(null, Typeface.BOLD)
      setTextColor(Color.parseColor("#38BDF8"))
      setPadding(0, dp(12), 0, dp(6))
    })
    tabGuidePane.addView(makeActionBtn("⚙ Mở Tùy chọn Nhà phát triển", "#6366F1") { openDeveloperSettings() })
    tabGuidePane.addView(makeActionBtn("📍 Mở Cài đặt Vị trí (GPS)", "#0EA5E9") {
      safeStartActivity(Intent(Settings.ACTION_LOCATION_SOURCE_SETTINGS), "Không mở được Cài đặt vị trí.")
    })
    tabGuidePane.addView(makeActionBtn("🔐 Cấp quyền Vị trí Chính xác", "#10B981") {
      requestPermissions(arrayOf(Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION), 1001)
    })
    tabGuidePane.addView(makeActionBtn("🔧 Mở Cài đặt Chi tiết Ứng dụng", "#475569") {
      safeStartActivity(Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + packageName)), "Không mở được chi tiết ứng dụng.")
    })

    // --- Tab 3: Saved Bookmarks ---
    tabSavedPane = makeCard()
    tabSavedPane.addView(TextView(this).apply {
      text = "TỌA ĐỘ ĐÃ LƯU (CHẠM ĐỂ ÁP DỤNG)"
      textSize = 14f
      setTypeface(null, Typeface.BOLD)
      setTextColor(Color.parseColor("#38BDF8"))
      setPadding(0, 0, 0, dp(8))
    })
    savedContainer = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
    tabSavedPane.addView(savedContainer)

    content.addView(tabMockPane)
    content.addView(tabGuidePane)
    content.addView(tabSavedPane)
    setContentView(root)

    fun switchTab(idx: Int) {
      tabMockPane.visibility = if (idx == 0) View.VISIBLE else View.GONE
      tabGuidePane.visibility = if (idx == 1) View.VISIBLE else View.GONE
      tabSavedPane.visibility = if (idx == 2) View.VISIBLE else View.GONE
      listOf(btnT1, btnT2, btnT3).forEachIndexed { i, b ->
        b.setBackgroundDrawable(roundBg(if (i == idx) "#0EA5E9" else "#1E293B", 8))
      }
      if (idx == 2) renderSavedList()
    }
    btnT1.setOnClickListener { switchTab(0) }
    btnT2.setOnClickListener { switchTab(1) }
    btnT3.setOnClickListener { switchTab(2) }
    switchTab(0)
    refreshPermissionBanner()
    ensureDefaultBookmarks()
  }

  override fun onRequestPermissionsResult(requestCode: Int, permissions: Array<out String>, grantResults: IntArray) {
    super.onRequestPermissionsResult(requestCode, permissions, grantResults)
    refreshPermissionBanner()
  }

  override fun onDestroy() {
    super.onDestroy()
    stopMockEngine()
  }

  private fun refreshPermissionBanner() {
    val fineGranted = checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
    permBadgeTv.text = if (fineGranted) "✓ Quyền vị trí: ĐÃ CẤP (Nhớ chọn app này trong Mock Location App)"
    else "⚠ Chưa cấp quyền GPS — chạm tab '⚙ Cài đặt & HD' để cấp quyền & bật Mock App"
  }

  private fun readCoordInputs(): Boolean {
    val la = etLat.text.toString().trim().replace(',', '.').toDoubleOrNull()
    val ln = etLng.text.toString().trim().replace(',', '.').toDoubleOrNull()
    val al = etAlt.text.toString().trim().replace(',', '.').toDoubleOrNull() ?: 12.0
    if (la == null || ln == null || la < -90 || la > 90 || ln < -180 || ln > 180) {
      Toast.makeText(this, "Tọa độ Lat [-90..90] hoặc Lng [-180..180] không hợp lệ", Toast.LENGTH_SHORT).show()
      return false
    }
    mockLat = la
    mockLng = ln
    mockAlt = al
    return true
  }

  private fun toggleMockEngine() {
    if (isMocking) {
      stopMockEngine()
    } else {
      if (!readCoordInputs()) return
      isMocking = true
      if (!pushSingleMockLocation(mockLat, mockLng, mockAlt)) {
        isMocking = false
        return
      }
      mockToggleBtn.text = "■ Dừng Giả lập GPS"
      mockToggleBtn.setBackgroundDrawable(roundBg("#EF4444", 10))
      handler.postDelayed(mockTicker, 1500)
    }
  }

  private fun stopMockEngine() {
    isMocking = false
    handler.removeCallbacks(mockTicker)
    try {
      val lm = getSystemService(Context.LOCATION_SERVICE) as LocationManager
      lm.removeTestProvider(LocationManager.GPS_PROVIDER)
    } catch (_: Exception) {}
    mockToggleBtn.text = "▶ Bắt đầu Giả lập GPS"
    mockToggleBtn.setBackgroundDrawable(roundBg("#10B981", 10))
    statusTv.text = "Đã dừng giả lập GPS."
  }

  private fun pushSingleMockLocation(lat: Double, lng: Double, alt: Double): Boolean {
    val lm = getSystemService(Context.LOCATION_SERVICE) as LocationManager
    try {
      try { lm.removeTestProvider(LocationManager.GPS_PROVIDER) } catch (_: Exception) {}
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
        val props = android.location.provider.ProviderProperties.Builder()
          .setHasAltitudeSupport(true)
          .setPowerUsage(android.location.provider.ProviderProperties.POWER_USAGE_LOW)
          .setAccuracy(android.location.provider.ProviderProperties.ACCURACY_FINE)
          .build()
        lm.addTestProvider(LocationManager.GPS_PROVIDER, props)
      } else {
        @Suppress("DEPRECATION")
        lm.addTestProvider(LocationManager.GPS_PROVIDER, false, false, false, false, true, true, true, 1, 1)
      }
      lm.setTestProviderEnabled(LocationManager.GPS_PROVIDER, true)
      val loc = Location(LocationManager.GPS_PROVIDER).apply {
        latitude = lat
        longitude = lng
        altitude = alt
        accuracy = 3.0f
        time = System.currentTimeMillis()
        elapsedRealtimeNanos = SystemClock.elapsedRealtimeNanos()
      }
      lm.setTestProviderLocation(LocationManager.GPS_PROVIDER, loc)
      statusTv.text = String.format(Locale.US, "ĐANG GIẢ LẬP LIVE\\nLat: %.6f  |  Lng: %.6f", lat, lng)
      return true
    } catch (se: SecurityException) {
      statusTv.text = "⚠ Thiết bị chưa cho phép Mock Location từ ứng dụng này!"
      AlertDialog.Builder(this)
        .setTitle("Cần chọn Ứng dụng vị trí mô phỏng")
        .setMessage("Vào Tùy chọn nhà phát triển -> 'Chọn ứng dụng vị trí mô phỏng' -> Chọn '${escapeKotlin(spec.name)}'.")
        .setPositiveButton("Mở Cài đặt Ngay") { _, _ -> openDeveloperSettings() }
        .setNegativeButton("Đóng", null)
        .show()
      return false
    } catch (e: Exception) {
      statusTv.text = "Lỗi Mock GPS: " + (e.message ?: "unknown")
      return false
    }
  }

  private fun openDeveloperSettings() {
    try {
      startActivity(Intent(Settings.ACTION_APPLICATION_DEVELOPMENT_SETTINGS))
    } catch (_: Exception) {
      Toast.makeText(this, "Hãy bật Chế độ Nhà phát triển trong Giới thiệu điện thoại -> chạm Số bản dựng 7 lần.", Toast.LENGTH_LONG).show()
      safeStartActivity(Intent(Settings.ACTION_DEVICE_INFO_SETTINGS), "Hãy mở Cài đặt -> Giới thiệu điện thoại.")
    }
  }

  private fun safeStartActivity(intent: Intent, fallbackMsg: String) {
    try { startActivity(intent) } catch (_: Exception) {
      Toast.makeText(this, fallbackMsg, Toast.LENGTH_LONG).show()
    }
  }

  private fun prefs() = getSharedPreferences("mrt_gps_bookmarks", Context.MODE_PRIVATE)

  private fun ensureDefaultBookmarks() {
    val p = prefs()
    if (p.contains("list")) return
    val arr = JSONArray().apply {
      put(JSONObject().put("name", "Hồ Hoàn Kiếm — Hà Nội").put("lat", 21.028511).put("lng", 105.852020).put("alt", 12.0))
      put(JSONObject().put("name", "Bến Thành — TP.HCM").put("lat", 10.772110).put("lng", 106.698278).put("alt", 8.0))
      put(JSONObject().put("name", "Cầu Rồng — Đà Nẵng").put("lat", 16.061044).put("lng", 108.227319).put("alt", 6.0))
    }
    p.edit().putString("list", arr.toString()).apply()
  }

  private fun saveCurrentBookmark() {
    if (!readCoordInputs()) return
    val p = prefs()
    val arr = try { JSONArray(p.getString("list", "[]")) } catch (_: Exception) { JSONArray() }
    val name = etLabel.text.toString().trim().ifEmpty { "Điểm #" + (arr.length() + 1) }
    val next = JSONArray()
    next.put(JSONObject().put("name", name).put("lat", mockLat).put("lng", mockLng).put("alt", mockAlt))
    for (i in 0 until arr.length()) next.put(arr.getJSONObject(i))
    p.edit().putString("list", next.toString()).apply()
    Toast.makeText(this, "Đã lưu: " + name, Toast.LENGTH_SHORT).show()
  }

  private fun renderSavedList() {
    savedContainer.removeAllViews()
    val arr = try { JSONArray(prefs().getString("list", "[]")) } catch (_: Exception) { JSONArray() }
    for (i in 0 until arr.length()) {
      val obj = arr.getJSONObject(i)
      val name = obj.optString("name", "Location")
      val lat = obj.optDouble("lat", 0.0)
      val lng = obj.optDouble("lng", 0.0)
      val alt = obj.optDouble("alt", 12.0)
      val row = LinearLayout(this).apply {
        orientation = LinearLayout.HORIZONTAL
        setBackgroundDrawable(roundBg("#172542", 10))
        setPadding(dp(10), dp(10), dp(10), dp(10))
      }
      val info = TextView(this).apply {
        text = String.format(Locale.US, "%s\\n%.6f, %.6f", name, lat, lng)
        setTextColor(Color.WHITE)
        textSize = 13f
      }
      val btnUse = Button(this).apply {
        text = "Chọn"
        setTextColor(Color.WHITE)
        setBackgroundDrawable(roundBg("#10B981", 8))
        setOnClickListener {
          etLabel.setText(name)
          etLat.setText(String.format(Locale.US, "%.6f", lat))
          etLng.setText(String.format(Locale.US, "%.6f", lng))
          etAlt.setText(String.format(Locale.US, "%.1f", alt))
          Toast.makeText(this@MainActivity, "Đã nạp tọa độ: " + name, Toast.LENGTH_SHORT).show()
        }
      }
      val btnDel = Button(this).apply {
        text = "✕"
        setTextColor(Color.WHITE)
        setBackgroundDrawable(roundBg("#EF4444", 8))
        setOnClickListener {
          val filtered = JSONArray()
          for (j in 0 until arr.length()) if (j != i) filtered.put(arr.getJSONObject(j))
          prefs().edit().putString("list", filtered.toString()).apply()
          renderSavedList()
        }
      }
      row.addView(info, LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f))
      row.addView(btnUse, LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, dp(36)).apply { leftMargin = dp(6) })
      row.addView(btnDel, LinearLayout.LayoutParams(dp(40), dp(36)).apply { leftMargin = dp(6) })
      savedContainer.addView(row, LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply { bottomMargin = dp(8) })
    }
  }

  private fun makePresetBtn(label: String, lat: Double, lng: Double) = Button(this).apply {
    text = label
    textSize = 12f
    setTextColor(Color.WHITE)
    setBackgroundDrawable(roundBg("#1E293B", 8))
    setOnClickListener {
      etLabel.setText(label)
      etLat.setText(String.format(Locale.US, "%.6f", lat))
      etLng.setText(String.format(Locale.US, "%.6f", lng))
      mockLat = lat
      mockLng = lng
    }
  }

  private fun dp(v: Int) = (v * resources.displayMetrics.density).toInt()
  private fun roundBg(hex: String, radiusDp: Int) = GradientDrawable().apply {
    setColor(Color.parseColor(hex))
    cornerRadius = dp(radiusDp).toFloat()
  }
  private fun makeCard() = LinearLayout(this).apply {
    orientation = LinearLayout.VERTICAL
    setBackgroundDrawable(roundBg("#111C33", 12))
    setPadding(dp(14), dp(14), dp(14), dp(14))
  }
  private fun weightParams() = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f).apply {
    setMargins(dp(3), dp(3), dp(3), dp(3))
  }
  private fun makeTabBtn(title: String) = Button(this).apply {
    text = title
    textSize = 12.5f
    setTypeface(null, Typeface.BOLD)
    setTextColor(Color.WHITE)
    setBackgroundDrawable(roundBg("#1E293B", 8))
  }
  private fun makeMutedLabel(t: String) = TextView(this).apply {
    text = t
    textSize = 12f
    setTextColor(Color.parseColor("#94A3B8"))
    setPadding(0, dp(8), 0, dp(2))
  }
  private fun makeInput(hintTxt: String, initVal: String, isNum: Boolean) = EditText(this).apply {
    hint = hintTxt
    setText(initVal)
    setTextColor(Color.WHITE)
    setHintTextColor(Color.parseColor("#64748B"))
    setBackgroundDrawable(roundBg("#172542", 8))
    setPadding(dp(10), dp(8), dp(10), dp(8))
    if (isNum) inputType = InputType.TYPE_CLASS_NUMBER or InputType.TYPE_NUMBER_FLAG_DECIMAL or InputType.TYPE_NUMBER_FLAG_SIGNED
  }
  private fun makeActionBtn(label: String, hex: String, onClick: () -> Unit) = Button(this).apply {
    text = label
    textSize = 13.5f
    setTypeface(null, Typeface.BOLD)
    setTextColor(Color.WHITE)
    gravity = Gravity.CENTER
    setBackgroundDrawable(roundBg(hex, 10))
    layoutParams = LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(44)).apply { topMargin = dp(8) }
    setOnClickListener { onClick() }
  }
}
`;

  return { manifestXml, stringsXml, mainActivityKt };
}

function generateAndroidWorkspaceKt(spec) {
  const pkg = `com.mrtsofthub.${spec.pkgSlug}`;
  const manifestXml = `<manifest xmlns:android="http://schemas.android.com/apk/res/android">
  <application android:label="@string/app_name">
    <activity android:name=".MainActivity" android:exported="true" android:windowSoftInputMode="adjustResize">
      <intent-filter>
        <action android:name="android.intent.action.MAIN" />
        <category android:name="android.intent.category.LAUNCHER" />
      </intent-filter>
    </activity>
  </application>
</manifest>
`;
  const stringsXml = `<resources>\n  <string name="app_name">${escapeHtml(spec.name)}</string>\n</resources>\n`;
  const seedsJson = escapeKotlin(
    JSON.stringify(
      spec.presetItems.slice(0, 5).map((b, idx) => ({
        id: idx + 1,
        title: b,
        note: spec.domain === 'pos_sales' ? `${(idx + 1) * 120000} đ` : spec.tagline,
        done: idx === 0,
      }))
    )
  );
  const guideItems = spec.guideSteps.map((s) => `"${escapeKotlin(s)}"`).join(',\n      ');

  const mainActivityKt = `package ${pkg}

import android.app.Activity
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Bundle
import android.provider.Settings
import android.view.View
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import android.widget.Toast
import org.json.JSONArray
import org.json.JSONObject

class MainActivity : Activity() {
  private lateinit var kpiTv: TextView
  private lateinit var etTitle: EditText
  private lateinit var etNote: EditText
  private lateinit var rowsContainer: LinearLayout
  private lateinit var tabMain: LinearLayout
  private lateinit var tabGuide: LinearLayout

  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)

    val root = LinearLayout(this).apply {
      orientation = LinearLayout.VERTICAL
      setBackgroundColor(Color.parseColor("#0B1120"))
      setPadding(dp(14), dp(36), dp(14), dp(14))
    }

    root.addView(TextView(this).apply {
      text = "${escapeKotlin(spec.name)}"
      textSize = 20f
      setTypeface(null, Typeface.BOLD)
      setTextColor(Color.parseColor("#38BDF8"))
    })
    root.addView(TextView(this).apply {
      text = "${escapeKotlin(spec.domainLabel)} • SLA ${spec.warrantyMonths} tháng"
      textSize = 12.5f
      setTextColor(Color.parseColor("#94A3B8"))
      setPadding(0, dp(2), 0, dp(10))
    })

    val tabs = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; setPadding(0, 0, 0, dp(10)) }
    val bT1 = makeTabBtn("📋 Dữ liệu & Tác vụ")
    val bT2 = makeTabBtn("⚙ Hướng dẫn & Cài đặt")
    tabs.addView(bT1, LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f).apply { rightMargin = dp(4) })
    tabs.addView(bT2, LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f).apply { leftMargin = dp(4) })
    root.addView(tabs)

    val scroll = ScrollView(this)
    val content = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
    scroll.addView(content)
    root.addView(scroll, LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, 0, 1f))

    tabMain = makeCard()
    kpiTv = TextView(this).apply {
      textSize = 13.5f
      setTypeface(null, Typeface.BOLD)
      setTextColor(Color.parseColor("#6EE7B7"))
      setPadding(0, 0, 0, dp(10))
    }
    etTitle = makeInput("${spec.domain === 'pos_sales' ? 'Tên sản phẩm / Đơn hàng...' : 'Tên mục / Công việc...'}")
    etNote = makeInput("${spec.domain === 'pos_sales' ? 'Giá / Số lượng / Ghi chú...' : 'Mô tả chi tiết...'}")
    val addBtn = makeActionBtn("+ Thêm & Lưu dữ liệu", "#0EA5E9") { addRow() }
    val shareBtn = makeActionBtn("📤 Chia sẻ / Xuất báo cáo", "#10B981") { shareSummary() }
    rowsContainer = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(0, dp(10), 0, 0) }
    tabMain.addView(kpiTv)
    tabMain.addView(etTitle)
    tabMain.addView(etNote, LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply { topMargin = dp(8) })
    tabMain.addView(addBtn)
    tabMain.addView(shareBtn)
    tabMain.addView(rowsContainer)

    tabGuide = makeCard()
    tabGuide.addView(TextView(this).apply {
      text = "QUY TRÌNH & TÍNH NĂNG CỐT LÕI"
      textSize = 14f
      setTypeface(null, Typeface.BOLD)
      setTextColor(Color.parseColor("#38BDF8"))
      setPadding(0, 0, 0, dp(8))
    })
    listOf(
      ${guideItems}
    ).forEach { s ->
      tabGuide.addView(TextView(this).apply {
        text = "• " + s
        textSize = 13f
        setTextColor(Color.WHITE)
        setPadding(0, dp(4), 0, dp(6))
      })
    }
    tabGuide.addView(makeActionBtn("⚙ Mở Cài đặt Ứng dụng Android", "#6366F1") {
      try { startActivity(Intent(Settings.ACTION_SETTINGS)) } catch (_: Exception) {}
    })

    content.addView(tabMain)
    content.addView(tabGuide)
    setContentView(root)

    fun switchTab(idx: Int) {
      tabMain.visibility = if (idx == 0) View.VISIBLE else View.GONE
      tabGuide.visibility = if (idx == 1) View.VISIBLE else View.GONE
      bT1.setBackgroundDrawable(roundBg(if (idx == 0) "#0EA5E9" else "#1E293B", 8))
      bT2.setBackgroundDrawable(roundBg(if (idx == 1) "#0EA5E9" else "#1E293B", 8))
    }
    bT1.setOnClickListener { switchTab(0) }
    bT2.setOnClickListener { switchTab(1) }
    switchTab(0)
    ensureSeed()
    renderRows()
  }

  private fun prefs() = getSharedPreferences("mrt_ws_${spec.pkgSlug}", Context.MODE_PRIVATE)
  private fun loadArr(): JSONArray = try { JSONArray(prefs().getString("rows", "[]")) } catch (_: Exception) { JSONArray() }
  private fun saveArr(arr: JSONArray) = prefs().edit().putString("rows", arr.toString()).apply()

  private fun ensureSeed() {
    if (prefs().contains("rows")) return
    prefs().edit().putString("rows", "${seedsJson}").apply()
  }

  private fun addRow() {
    val t = etTitle.text.toString().trim()
    if (t.isEmpty()) { Toast.makeText(this, "Vui lòng nhập tiêu đề", Toast.LENGTH_SHORT).show(); return }
    val arr = loadArr()
    val next = JSONArray()
    next.put(JSONObject().put("id", System.currentTimeMillis()).put("title", t).put("note", etNote.text.toString().trim()).put("done", false))
    for (i in 0 until arr.length()) next.put(arr.getJSONObject(i))
    saveArr(next)
    etTitle.setText("")
    etNote.setText("")
    renderRows()
  }

  private fun renderRows() {
    rowsContainer.removeAllViews()
    val arr = loadArr()
    var doneCount = 0
    for (i in 0 until arr.length()) if (arr.getJSONObject(i).optBoolean("done")) doneCount++
    kpiTv.text = "Tổng: " + arr.length() + " mục  •  Hoàn tất: " + doneCount + "  •  Đang xử lý: " + (arr.length() - doneCount)

    for (i in 0 until arr.length()) {
      val o = arr.getJSONObject(i)
      val done = o.optBoolean("done")
      val row = LinearLayout(this).apply {
        orientation = LinearLayout.HORIZONTAL
        setBackgroundDrawable(roundBg("#172542", 10))
        setPadding(dp(10), dp(10), dp(10), dp(10))
      }
      val info = TextView(this).apply {
        text = (if (done) "✓ " else "• ") + o.optString("title") + "\\n" + o.optString("note")
        setTextColor(if (done) Color.parseColor("#6EE7B7") else Color.WHITE)
        textSize = 13f
      }
      val bDone = Button(this).apply {
        text = "✓"
        setTextColor(Color.WHITE)
        setBackgroundDrawable(roundBg(if (done) "#475569" else "#10B981", 8))
        setOnClickListener {
          o.put("done", !done)
          saveArr(arr)
          renderRows()
        }
      }
      val bDel = Button(this).apply {
        text = "✕"
        setTextColor(Color.WHITE)
        setBackgroundDrawable(roundBg("#EF4444", 8))
        setOnClickListener {
          val nArr = JSONArray()
          for (j in 0 until arr.length()) if (j != i) nArr.put(arr.getJSONObject(j))
          saveArr(nArr)
          renderRows()
        }
      }
      row.addView(info, LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f))
      row.addView(bDone, LinearLayout.LayoutParams(dp(42), dp(38)).apply { leftMargin = dp(6) })
      row.addView(bDel, LinearLayout.LayoutParams(dp(42), dp(38)).apply { leftMargin = dp(6) })
      rowsContainer.addView(row, LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply { bottomMargin = dp(8) })
    }
  }

  private fun shareSummary() {
    val arr = loadArr()
    val sb = StringBuilder("${escapeKotlin(spec.name)}\\n")
    for (i in 0 until arr.length()) {
      val o = arr.getJSONObject(i)
      sb.append("- ").append(if (o.optBoolean("done")) "[x] " else "[ ] ").append(o.optString("title")).append("\\n")
    }
    val intent = Intent(Intent.ACTION_SEND).apply {
      type = "text/plain"
      putExtra(Intent.EXTRA_TEXT, sb.toString())
    }
    startActivity(Intent.createChooser(intent, "Chia sẻ dữ liệu"))
  }

  private fun dp(v: Int) = (v * resources.displayMetrics.density).toInt()
  private fun roundBg(hex: String, r: Int) = GradientDrawable().apply { setColor(Color.parseColor(hex)); cornerRadius = dp(r).toFloat() }
  private fun makeCard() = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setBackgroundDrawable(roundBg("#111C33", 12)); setPadding(dp(14), dp(14), dp(14), dp(14)) }
  private fun makeTabBtn(t: String) = Button(this).apply { text = t; setTextColor(Color.WHITE); textSize = 12.5f; setBackgroundDrawable(roundBg("#1E293B", 8)) }
  private fun makeInput(h: String) = EditText(this).apply { hint = h; setTextColor(Color.WHITE); setHintTextColor(Color.parseColor("#64748B")); setBackgroundDrawable(roundBg("#172542", 8)); setPadding(dp(10), dp(8), dp(10), dp(8)) }
  private fun makeActionBtn(t: String, hex: String, fn: () -> Unit) = Button(this).apply {
    text = t; setTextColor(Color.WHITE); textSize = 13f; setBackgroundDrawable(roundBg(hex, 10))
    layoutParams = LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(42)).apply { topMargin = dp(8) }
    setOnClickListener { fn() }
  }
}
`;

  return { manifestXml, stringsXml, mainActivityKt };
}

function generateAndroidCalculatorDialerKt(spec) {
  const pkg = `com.mrtsofthub.${spec.pkgSlug}`;
  const rf = spec.requirementFlags || {};
  const hasContacts = Boolean(rf.contacts);
  const hasCustom = Boolean(rf.customizable);
  const defLight = spec.theme === 'light' ? 'light' : 'dark';
  const defAccent = spec.accentColor || '#38BDF8';

  const manifestXml = `<manifest xmlns:android="http://schemas.android.com/apk/res/android">
  <application android:label="@string/app_name">
    <activity android:name=".MainActivity" android:exported="true" android:windowSoftInputMode="adjustResize">
      <intent-filter>
        <action android:name="android.intent.action.MAIN" />
        <category android:name="android.intent.category.LAUNCHER" />
      </intent-filter>
    </activity>
  </application>
</manifest>
`;
  const stringsXml = `<resources>\n  <string name="app_name">${escapeHtml(spec.name)}</string>\n</resources>\n`;

  const contactsPaneKt = hasContacts
    ? `
  private fun buildContactsPane(): LinearLayout {
    val card = makeCard()
    etSearch = makeInput("Tìm tên hoặc số...")
    etSearch.addTextChangedListener(object : TextWatcher {
      override fun afterTextChanged(s: Editable?) { renderContacts() }
      override fun beforeTextChanged(s: CharSequence?, st: Int, c: Int, a: Int) {}
      override fun onTextChanged(s: CharSequence?, st: Int, b: Int, c: Int) {}
    })
    card.addView(etSearch)
    contactsContainer = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
    card.addView(contactsContainer, LinearLayout.LayoutParams(MP, WC).apply { topMargin = dp(8) })
    etCtName = makeInput("Tên liên hệ mới")
    etCtNum = makeInput("Số điện thoại").apply { inputType = InputType.TYPE_CLASS_PHONE }
    card.addView(etCtName, LinearLayout.LayoutParams(MP, WC).apply { topMargin = dp(8) })
    card.addView(etCtNum, LinearLayout.LayoutParams(MP, WC).apply { topMargin = dp(6) })
    card.addView(makeActionBtn("+ Lưu vào danh bạ", "#0EA5E9") { addContact() })
    return card
  }

  private fun loadContacts(): JSONArray {
    val raw = prefs().getString("contacts", null)
    if (raw != null) return try { JSONArray(raw) } catch (_: Exception) { JSONArray() }
    val seed = JSONArray()
    seed.put(JSONObject().put("n", "Hỗ trợ Kỹ thuật").put("p", "0901234567"))
    seed.put(JSONObject().put("n", "Khách hàng VIP").put("p", "0988777666"))
    seed.put(JSONObject().put("n", "Cấp cứu").put("p", "115"))
    return seed
  }

  private fun saveContacts(arr: JSONArray) = prefs().edit().putString("contacts", arr.toString()).apply()

  private fun addContact() {
    val n = etCtName.text.toString().trim()
    val p = etCtNum.text.toString().trim()
    if (n.isEmpty() || p.isEmpty()) { Toast.makeText(this, "Nhập tên và số điện thoại", Toast.LENGTH_SHORT).show(); return }
    val arr = loadContacts()
    val next = JSONArray()
    next.put(JSONObject().put("n", n).put("p", p))
    for (i in 0 until arr.length()) next.put(arr.getJSONObject(i))
    saveContacts(next)
    etCtName.setText("")
    etCtNum.setText("")
    renderContacts()
  }

  private fun renderContacts() {
    contactsContainer.removeAllViews()
    val q = etSearch.text.toString().trim().lowercase()
    val arr = loadContacts()
    for (i in 0 until arr.length()) {
      val o = arr.getJSONObject(i)
      val n = o.optString("n")
      val p = o.optString("p")
      if (q.isNotEmpty() && !(n + " " + p).lowercase().contains(q)) continue
      val row = LinearLayout(this).apply {
        orientation = LinearLayout.HORIZONTAL
        gravity = Gravity.CENTER_VERTICAL
        setBackgroundDrawable(roundBg(cSub, 10))
        setPadding(dp(10), dp(8), dp(10), dp(8))
      }
      val info = TextView(this).apply {
        text = n + "\\n" + p
        textSize = 13.5f
        setTextColor(Color.parseColor(cTxt))
      }
      val bCall = Button(this).apply {
        text = "📞"
        setTextColor(Color.WHITE)
        setBackgroundDrawable(roundBg("#10B981", 8))
        setOnClickListener { etPhone.setText(p); startDial(p) }
      }
      val bDel = Button(this).apply {
        text = "✕"
        setTextColor(Color.WHITE)
        setBackgroundDrawable(roundBg("#EF4444", 8))
        setOnClickListener {
          val nArr = JSONArray()
          for (j in 0 until arr.length()) if (j != i) nArr.put(arr.getJSONObject(j))
          saveContacts(nArr)
          renderContacts()
        }
      }
      row.addView(info, LinearLayout.LayoutParams(0, WC, 1f))
      row.addView(bCall, LinearLayout.LayoutParams(dp(46), dp(40)).apply { leftMargin = dp(6) })
      row.addView(bDel, LinearLayout.LayoutParams(dp(46), dp(40)).apply { leftMargin = dp(6) })
      contactsContainer.addView(row, LinearLayout.LayoutParams(MP, WC).apply { bottomMargin = dp(6) })
    }
    if (contactsContainer.childCount == 0) {
      contactsContainer.addView(TextView(this).apply { text = "Không có liên hệ phù hợp."; setTextColor(Color.parseColor("#64748B")) })
    }
  }
`
    : '';

  const customPaneKt = hasCustom
    ? `
  private fun buildCustomPane(): LinearLayout {
    val card = makeCard()
    card.addView(sectionTitle("Chủ đề"))
    val rowTheme = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
    val bDark = makeActionBtn("🌙 Tối", "#334155") { setThemePref("dark") }
    val bLight = makeActionBtn("☀ Sáng", "#F59E0B") { setThemePref("light") }
    rowTheme.addView(bDark, LinearLayout.LayoutParams(0, dp(44), 1f).apply { rightMargin = dp(6) })
    rowTheme.addView(bLight, LinearLayout.LayoutParams(0, dp(44), 1f))
    card.addView(rowTheme)
    card.addView(sectionTitle("Màu nhấn"))
    val rowAcc = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
    listOf("#38BDF8", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6").forEach { hex ->
      val sw = Button(this).apply {
        setBackgroundDrawable(roundBg(hex, 20))
        setOnClickListener { prefs().edit().putString("accent", hex).putInt("tab", tabIndex).apply(); recreate() }
      }
      rowAcc.addView(sw, LinearLayout.LayoutParams(dp(44), dp(44)).apply { rightMargin = dp(8) })
    }
    card.addView(rowAcc)
    card.addView(sectionTitle("Cỡ chữ phím"))
    val seek = SeekBar(this).apply {
      max = 13
      progress = (keySize - 13f).toInt().coerceIn(0, 13)
      setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
        override fun onProgressChanged(sb: SeekBar?, p: Int, fromUser: Boolean) {
          keySize = 13f + p
          for (b in keypadButtons) b.textSize = keySize
          prefs().edit().putFloat("keysize", keySize).apply()
        }
        override fun onStartTrackingTouch(sb: SeekBar?) {}
        override fun onStopTrackingTouch(sb: SeekBar?) {}
      })
    }
    card.addView(seek)
    return card
  }

  private fun setThemePref(t: String) {
    prefs().edit().putString("theme", t).putInt("tab", tabIndex).apply()
    recreate()
  }

  private fun sectionTitle(t: String) = TextView(this).apply {
    text = t
    textSize = 12f
    setTypeface(null, Typeface.BOLD)
    setTextColor(Color.parseColor("#94A3B8"))
    setPadding(0, dp(12), 0, dp(6))
  }
`
    : '';

  const mainActivityKt = `package ${pkg}

import android.app.Activity
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.net.Uri
import android.os.Bundle
import android.text.Editable
import android.text.InputType
import android.text.TextWatcher
import android.view.Gravity
import android.view.View
import android.widget.*
import org.json.JSONArray
import org.json.JSONObject

class MainActivity : Activity() {
  private val MP = LinearLayout.LayoutParams.MATCH_PARENT
  private val WC = LinearLayout.LayoutParams.WRAP_CONTENT

  private lateinit var tvDisplay: TextView
  private lateinit var etPhone: EditText
  private lateinit var tvCallStatus: TextView
  private lateinit var historyContainer: LinearLayout
  private lateinit var contactsContainer: LinearLayout
  private lateinit var etSearch: EditText
  private lateinit var etCtName: EditText
  private lateinit var etCtNum: EditText
  private val keypadButtons = ArrayList<Button>()
  private val panes = ArrayList<LinearLayout>()
  private val tabButtons = ArrayList<Button>()
  private var tabIndex = 0

  private var acc = 0.0
  private var op = ""
  private var fresh = true

  private var cBg = "#0B1120"
  private var cCard = "#111C33"
  private var cSub = "#172542"
  private var cTxt = "#FFFFFF"
  private var cAccent = "${defAccent}"
  private var keySize = 17f

  private fun loadTheme() {
    val light = prefs().getString("theme", "${defLight}") == "light"
    cBg = if (light) "#F1F5F9" else "#0B1120"
    cCard = if (light) "#FFFFFF" else "#111C33"
    cSub = if (light) "#E2E8F0" else "#172542"
    cTxt = if (light) "#0F172A" else "#FFFFFF"
    cAccent = prefs().getString("accent", "${defAccent}") ?: "${defAccent}"
    keySize = prefs().getFloat("keysize", 17f)
  }

  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    loadTheme()

    val root = LinearLayout(this).apply {
      orientation = LinearLayout.VERTICAL
      setBackgroundColor(Color.parseColor(cBg))
      setPadding(dp(14), dp(14), dp(14), dp(14))
    }
    root.addView(TextView(this).apply {
      text = "${escapeKotlin(spec.name)}"
      textSize = 20f
      setTypeface(null, Typeface.BOLD)
      setTextColor(Color.parseColor(cAccent))
    })
    root.addView(TextView(this).apply {
      text = "Máy tính cơ bản + Bàn phím quay số${hasContacts ? ' + Danh bạ' : ''}${hasCustom ? ' + Giao diện tùy chỉnh' : ''} (v${spec.revisionNumber || 1})"
      textSize = 12f
      setTextColor(Color.parseColor("#64748B"))
      setPadding(0, dp(2), 0, dp(10))
    })

    val tabScroll = HorizontalScrollView(this)
    val tabRow = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
    tabScroll.addView(tabRow)
    root.addView(tabScroll, LinearLayout.LayoutParams(MP, WC).apply { bottomMargin = dp(10) })

    val scroll = ScrollView(this)
    val content = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
    scroll.addView(content)
    root.addView(scroll, LinearLayout.LayoutParams(MP, 0, 1f))

    val names = ArrayList<String>()
    panes.add(buildCalcPane()); names.add("🧮 Máy tính")
    panes.add(buildDialPane()); names.add("📞 Quay số")
${hasContacts ? '    panes.add(buildContactsPane()); names.add("👥 Danh bạ")' : ''}
${hasCustom ? '    panes.add(buildCustomPane()); names.add("🎨 Tùy chỉnh")' : ''}
    for (i in panes.indices) {
      val b = makeTabBtn(names[i])
      b.setOnClickListener { switchTab(i) }
      tabRow.addView(b, LinearLayout.LayoutParams(WC, dp(40)).apply { rightMargin = dp(6) })
      tabButtons.add(b)
      content.addView(panes[i])
    }
    setContentView(root)
    switchTab(prefs().getInt("tab", 0).coerceIn(0, panes.size - 1))
    renderHistory()
${hasContacts ? '    renderContacts()' : ''}
  }

  private fun switchTab(idx: Int) {
    tabIndex = idx
    for (i in panes.indices) {
      panes[i].visibility = if (i == idx) View.VISIBLE else View.GONE
      tabButtons[i].setBackgroundDrawable(roundBg(if (i == idx) cAccent else "#1E293B", 8))
    }
  }

  private fun buildCalcPane(): LinearLayout {
    val card = makeCard()
    tvDisplay = TextView(this).apply {
      text = "0"
      textSize = 28f
      gravity = Gravity.END or Gravity.CENTER_VERTICAL
      setTypeface(Typeface.MONOSPACE, Typeface.BOLD)
      setTextColor(Color.parseColor(cTxt))
      setBackgroundDrawable(roundBg(cSub, 10))
      setPadding(dp(14), dp(14), dp(14), dp(14))
    }
    card.addView(tvDisplay, LinearLayout.LayoutParams(MP, dp(68)).apply { bottomMargin = dp(10) })
    val rows = listOf(
      listOf("C", "⌫", "%", "/"),
      listOf("7", "8", "9", "*"),
      listOf("4", "5", "6", "-"),
      listOf("1", "2", "3", "+"),
      listOf("0", ".", "📞", "=")
    )
    rows.forEach { rowKeys ->
      val rLayout = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
      rowKeys.forEach { k ->
        val hex = when (k) {
          "=" -> "#10B981"
          "📞" -> "#0EA5E9"
          "C", "⌫" -> "#475569"
          "+", "-", "*", "/", "%" -> "#334155"
          else -> "#1E293B"
        }
        val b = Button(this).apply {
          text = k
          textSize = keySize
          setTextColor(Color.WHITE)
          setBackgroundDrawable(roundBg(hex, 8))
          setOnClickListener { onCalcKey(k) }
        }
        keypadButtons.add(b)
        rLayout.addView(b, LinearLayout.LayoutParams(0, dp(52), 1f).apply { setMargins(dp(3), dp(3), dp(3), dp(3)) })
      }
      card.addView(rLayout)
    }
    return card
  }

  private fun buildDialPane(): LinearLayout {
    val card = makeCard()
    etPhone = makeInput("Nhập số điện thoại...").apply {
      setText("0901234567")
      inputType = InputType.TYPE_CLASS_PHONE
      textSize = 20f
    }
    card.addView(etPhone)
    val digits = listOf(
      listOf("1", "2", "3"),
      listOf("4", "5", "6"),
      listOf("7", "8", "9"),
      listOf("*", "0", "#")
    )
    digits.forEach { rowKeys ->
      val r = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
      rowKeys.forEach { k ->
        val b = Button(this).apply {
          text = k
          textSize = 18f
          setTextColor(Color.WHITE)
          setBackgroundDrawable(roundBg("#1E293B", 10))
          setOnClickListener { etPhone.append(k) }
        }
        r.addView(b, LinearLayout.LayoutParams(0, dp(50), 1f).apply { setMargins(dp(3), dp(3), dp(3), dp(3)) })
      }
      card.addView(r)
    }
    card.addView(makeActionBtn("⌫ Xóa 1 số", "#475569") {
      val s = etPhone.text.toString()
      if (s.isNotEmpty()) etPhone.setText(s.dropLast(1))
    })
    card.addView(makeActionBtn("📞 Quay số & Gọi ngay", "#10B981") { startDial(etPhone.text.toString()) })
    card.addView(makeActionBtn("🚑 Gọi nhanh 115", "#D97706") { etPhone.setText("115"); startDial("115") })
    tvCallStatus = TextView(this).apply {
      text = "Nhấn Quay số để mở trình gọi điện hệ thống."
      textSize = 12.5f
      setTextColor(Color.parseColor(cAccent))
      setPadding(0, dp(10), 0, dp(8))
    }
    card.addView(tvCallStatus)
    historyContainer = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
    card.addView(historyContainer)
    return card
  }
${contactsPaneKt}${customPaneKt}
  private fun onCalcKey(k: String) {
    if (k == "📞") {
      val digits = tvDisplay.text.toString().replace(".", "")
      etPhone.setText(digits)
      switchTab(1)
      startDial(digits)
      return
    }
    if (k == "C") { tvDisplay.text = "0"; acc = 0.0; op = ""; fresh = true; return }
    if (k == "⌫") {
      val s = tvDisplay.text.toString()
      tvDisplay.text = if (s.length > 1) s.dropLast(1) else "0"
      return
    }
    if (k == "%") {
      val v = tvDisplay.text.toString().toDoubleOrNull() ?: 0.0
      tvDisplay.text = (v / 100.0).toString().removeSuffix(".0")
      return
    }
    if (k in listOf("+", "-", "*", "/")) {
      acc = tvDisplay.text.toString().toDoubleOrNull() ?: 0.0
      op = k; fresh = true; return
    }
    if (k == "=") {
      val rhs = tvDisplay.text.toString().toDoubleOrNull() ?: return
      val res = when (op) {
        "+" -> acc + rhs
        "-" -> acc - rhs
        "*" -> acc * rhs
        "/" -> if (rhs == 0.0) 0.0 else acc / rhs
        else -> rhs
      }
      tvDisplay.text = res.toString().removeSuffix(".0")
      op = ""; fresh = true
      return
    }
    if (fresh) {
      tvDisplay.text = if (k == ".") "0." else k
      fresh = false
    } else if (!(k == "." && tvDisplay.text.toString().contains("."))) {
      tvDisplay.text = tvDisplay.text.toString() + k
    }
  }

  private fun startDial(raw: String) {
    val clean = raw.filter { it.isDigit() || it in "+*#" }
    if (clean.isEmpty()) {
      Toast.makeText(this, "Nhập số điện thoại hợp lệ", Toast.LENGTH_SHORT).show()
      return
    }
    saveCall(clean)
    renderHistory()
    tvCallStatus.text = "Đang chuyển số " + clean + " tới trình gọi điện..."
    try {
      startActivity(Intent(Intent.ACTION_DIAL, Uri.parse("tel:" + clean)))
    } catch (e: Exception) {
      Toast.makeText(this, "Không mở được trình gọi: " + e.message, Toast.LENGTH_LONG).show()
    }
  }

  private fun prefs() = getSharedPreferences("mrt_calc_${spec.pkgSlug}", Context.MODE_PRIVATE)
  private fun saveCall(num: String) {
    val arr = try { JSONArray(prefs().getString("calls", "[]")) } catch (_: Exception) { JSONArray() }
    val next = JSONArray()
    next.put(JSONObject().put("num", num).put("ts", System.currentTimeMillis()))
    for (i in 0 until minOf(arr.length(), 15)) next.put(arr.getJSONObject(i))
    prefs().edit().putString("calls", next.toString()).apply()
  }

  private fun renderHistory() {
    historyContainer.removeAllViews()
    val arr = try { JSONArray(prefs().getString("calls", "[]")) } catch (_: Exception) { JSONArray() }
    for (i in 0 until arr.length()) {
      val num = arr.getJSONObject(i).optString("num")
      val tv = TextView(this).apply {
        text = "📞 " + num + " (Chạm để gọi lại)"
        textSize = 13.5f
        setTextColor(Color.parseColor(cTxt))
        setBackgroundDrawable(roundBg(cSub, 8))
        setPadding(dp(10), dp(10), dp(10), dp(10))
        setOnClickListener { etPhone.setText(num); startDial(num) }
      }
      historyContainer.addView(tv, LinearLayout.LayoutParams(MP, WC).apply { bottomMargin = dp(6) })
    }
  }

  private fun dp(v: Int) = (v * resources.displayMetrics.density).toInt()
  private fun roundBg(hex: String, r: Int) = GradientDrawable().apply { setColor(Color.parseColor(hex)); cornerRadius = dp(r).toFloat() }
  private fun makeCard() = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setBackgroundDrawable(roundBg(cCard, 12)); setPadding(dp(14), dp(14), dp(14), dp(14)) }
  private fun makeTabBtn(t: String) = Button(this).apply { text = t; setTextColor(Color.WHITE); textSize = 12.5f; setBackgroundDrawable(roundBg("#1E293B", 8)) }
  private fun makeInput(h: String) = EditText(this).apply {
    hint = h; setTextColor(Color.parseColor(cTxt)); setHintTextColor(Color.parseColor("#64748B"))
    setBackgroundDrawable(roundBg(cSub, 8)); setPadding(dp(10), dp(8), dp(10), dp(8))
  }
  private fun makeActionBtn(t: String, hex: String, fn: () -> Unit) = Button(this).apply {
    text = t; setTextColor(Color.WHITE); textSize = 13.5f; setBackgroundDrawable(roundBg(hex, 10))
    layoutParams = LinearLayout.LayoutParams(MP, dp(44)).apply { topMargin = dp(8) }
    setOnClickListener { fn() }
  }
}
`;

  return { manifestXml, stringsXml, mainActivityKt };
}

export function generateAndroidKotlinProject(spec) {
  if (spec.domain === 'gps_mock') return generateAndroidGpsMockKt(spec);
  if (spec.domain === 'calculator_dialer') return generateAndroidCalculatorDialerKt(spec);
  return generateAndroidWorkspaceKt(spec);
}

export function generateWebAppFiles(spec) {
  const safeName = escapeHtml(spec.name);
  const safeDesc = escapeHtml(spec.description);
  const pkgName = `com.mrtsofthub.${spec.pkgSlug}`;

  const stylesCss = `* { box-sizing: border-box; }
body { font-family: 'Segoe UI', system-ui, sans-serif; background: #0b1120; color: #f8fafc; margin: 0; padding: 24px; }
.app-shell { max-width: 1020px; margin: 0 auto; display: flex; flex-direction: column; gap: 16px; }
.card { background: #111c33; border: 1px solid rgba(56,189,248,0.28); border-radius: 14px; padding: 18px; }
.badge { display: inline-block; padding: 4px 10px; border-radius: 999px; background: rgba(56,189,248,0.18); color: #7dd3fc; font-size: 11px; font-weight: 700; }
h1 { margin: 8px 0 4px; font-size: 22px; }
.muted { color: #94a3b8; font-size: 13px; margin: 0; }
.grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 16px; }
.row { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; align-items: center; }
input, button, select { font: inherit; padding: 8px 12px; border-radius: 8px; border: 1px solid rgba(148,163,184,0.3); background: #172542; color: #f8fafc; }
button { background: #0ea5e9; border: none; font-weight: 700; cursor: pointer; }
button.good { background: #10b981; }
button.warn { background: #d97706; }
button.sec { background: #334155; }
.item { display: flex; justify-content: space-between; align-items: center; gap: 10px; background: #172542; padding: 10px 12px; border-radius: 10px; margin-top: 8px; }
iframe { width: 100%; height: 280px; border: 1px solid rgba(56,189,248,0.25); border-radius: 10px; background: #0f172a; }
code { background: #020617; padding: 6px 10px; border-radius: 6px; display: block; margin-top: 6px; font-size: 12px; color: #6ee7b7; overflow-x: auto; }
`;

  if (spec.domain === 'gps_mock') {
    const indexHtml = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeName} — GPS Mock & Settings Web</title>
  <link rel="stylesheet" href="./styles.css" />
</head>
<body>
  <main class="app-shell">
    <header class="card">
      <span class="badge">MRT SOFT HUB • GPS MOCK SUITE</span>
      <h1>${safeName}</h1>
      <p class="muted">${safeDesc}</p>
    </header>
    <section class="grid-2">
      <div class="card">
        <h3>📍 Chọn & Giả lập Tọa độ</h3>
        <div class="row" id="city-presets"></div>
        <div class="row">
          <input id="in-label" type="text" placeholder="Tên địa điểm..." value="Hồ Hoàn Kiếm — Hà Nội" style="flex:1" />
        </div>
        <div class="row">
          <input id="in-lat" type="text" value="21.028511" placeholder="Latitude" style="flex:1" />
          <input id="in-lng" type="text" value="105.852020" placeholder="Longitude" style="flex:1" />
        </div>
        <div class="row">
          <button id="btn-apply" class="good">▶ Cập nhật Bản đồ & Tọa độ</button>
          <button id="btn-save" class="warn">💾 Lưu tọa độ</button>
          <button id="btn-gpx" class="sec">⬇ Xuất .GPX</button>
        </div>
        <p id="mock-status" class="muted" style="margin-top:10px;color:#6ee7b7;"></p>
      </div>
      <div class="card">
        <h3>🗺 Xem trước Bản đồ</h3>
        <iframe id="map-frame" title="OpenStreetMap Preview"></iframe>
      </div>
    </section>
    <section class="grid-2">
      <div class="card">
        <h3>⚙ Hướng dẫn Cài đặt & Lệnh ADB nhanh</h3>
        <ol style="padding-left:18px;line-height:1.65;color:#cbd5e1;font-size:13px;">
          ${spec.guideSteps.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
        </ol>
        <p class="muted">Lệnh ADB mở trực tiếp Tùy chọn nhà phát triển & cấp Mock Location:</p>
        <code id="adb-cmd">adb shell am start -a android.settings.APPLICATION_DEVELOPMENT_SETTINGS &amp;&amp; adb shell appops set ${pkgName} android:mock_location allow</code>
        <div class="row">
          <button id="btn-copy-adb">📋 Copy lệnh ADB</button>
          <a href="https://maps.google.com/?q=21.028511,105.852020" id="gmaps-link" target="_blank" rel="noopener" style="color:#38bdf8;font-size:13px;font-weight:700;">Mở Google Maps ↗</a>
        </div>
      </div>
      <div class="card">
        <h3>💾 Tọa độ đã lưu</h3>
        <div id="saved-list"></div>
      </div>
    </section>
  </main>
  <script type="module" src="./app.js"></script>
</body>
</html>
`;

    const appJs = `const KEY = 'mrt_gps_web_${spec.slug}';
const PRESETS = [
  ['Hà Nội', 21.028511, 105.852020],
  ['TP.HCM', 10.772110, 106.698278],
  ['Đà Nẵng', 16.061044, 108.227319],
  ['Tokyo', 35.676192, 139.650311],
  ['New York', 40.712776, -74.005974],
];
let saved = [];
try { saved = JSON.parse(localStorage.getItem(KEY) || 'null') || PRESETS.slice(0, 3).map(([name, lat, lng]) => ({ name, lat, lng })); } catch { saved = []; }

const latEl = document.getElementById('in-lat');
const lngEl = document.getElementById('in-lng');
const lblEl = document.getElementById('in-label');
const mapFrame = document.getElementById('map-frame');
const statusEl = document.getElementById('mock-status');
const listEl = document.getElementById('saved-list');
const gmapsLink = document.getElementById('gmaps-link');

function updateMap() {
  const lat = Number(String(latEl.value).replace(',', '.'));
  const lng = Number(String(lngEl.value).replace(',', '.'));
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
  const d = 0.015;
  mapFrame.src = \`https://www.openstreetmap.org/export/embed.html?bbox=\${lng - d}%2C\${lat - d}%2C\${lng + d}%2C\${lat + d}&layer=mapnik&marker=\${lat}%2C\${lng}\`;
  gmapsLink.href = \`https://www.google.com/maps?q=\${lat.toFixed(6)},\${lng.toFixed(6)}\`;
  statusEl.textContent = \`Tọa độ đang chọn: \${lat.toFixed(6)}, \${lng.toFixed(6)} (\${lblEl.value})\`;
}

function renderSaved() {
  listEl.innerHTML = saved.map((s, idx) => \`
    <div class="item">
      <div><strong>\${s.name}</strong><div class="muted">\${Number(s.lat).toFixed(6)}, \${Number(s.lng).toFixed(6)}</div></div>
      <div class="row" style="margin:0"><button type="button" data-use="\${idx}" class="good">Chọn</button><button type="button" data-del="\${idx}" class="sec">✕</button></div>
    </div>\`).join('') || '<p class="muted">Chưa có tọa độ lưu.</p>';
  listEl.querySelectorAll('[data-use]').forEach((b) => b.addEventListener('click', () => {
    const it = saved[Number(b.dataset.use)];
    lblEl.value = it.name; latEl.value = it.lat; lngEl.value = it.lng; updateMap();
  }));
  listEl.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => {
    saved.splice(Number(b.dataset.del), 1);
    localStorage.setItem(KEY, JSON.stringify(saved));
    renderSaved();
  }));
}

const presetsWrap = document.getElementById('city-presets');
PRESETS.forEach(([name, lat, lng]) => {
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'sec'; btn.textContent = name;
  btn.addEventListener('click', () => { lblEl.value = name; latEl.value = lat; lngEl.value = lng; updateMap(); });
  presetsWrap.appendChild(btn);
});

document.getElementById('btn-apply').addEventListener('click', updateMap);
document.getElementById('btn-save').addEventListener('click', () => {
  const lat = Number(String(latEl.value).replace(',', '.'));
  const lng = Number(String(lngEl.value).replace(',', '.'));
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
  saved.unshift({ name: lblEl.value.trim() || 'Điểm mới', lat, lng });
  localStorage.setItem(KEY, JSON.stringify(saved));
  renderSaved(); updateMap();
});
document.getElementById('btn-gpx').addEventListener('click', () => {
  const gpx = \`<?xml version="1.0" encoding="UTF-8"?><gpx version="1.1">\${saved.map(s => \`<wpt lat="\${s.lat}" lon="\${s.lng}"><name>\${s.name}</name></wpt>\`).join('')}</gpx>\`;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([gpx], { type: 'application/gpx+xml' }));
  a.download = '${spec.slug}-locations.gpx';
  a.click();
});
document.getElementById('btn-copy-adb').addEventListener('click', () => {
  navigator.clipboard?.writeText(document.getElementById('adb-cmd').textContent || '');
  statusEl.textContent = '✓ Đã copy lệnh ADB vào clipboard.';
});

updateMap();
renderSaved();
`;
    return { indexHtml, stylesCss, appJs };
  }

  const seedItems = spec.presetItems.slice(0, 4).map((b, i) => ({
    id: `REC-${101 + i}`,
    title: b,
    note: spec.tagline,
    done: i === 0,
  }));

  const indexHtml = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeName}</title>
  <link rel="stylesheet" href="./styles.css" />
</head>
<body>
  <main class="app-shell">
    <header class="card">
      <span class="badge">MRT SOFT HUB • ${escapeHtml(spec.domainLabel.toUpperCase())}</span>
      <h1>${safeName}</h1>
      <p class="muted">${safeDesc}</p>
    </header>
    <section class="grid-2">
      <div class="card">
        <h3>📋 Quản lý dữ liệu</h3>
        <div class="row">
          <input id="in-search" type="search" placeholder="Tìm nhanh..." style="flex:1" />
          <button id="btn-csv" class="sec">⬇ Xuất CSV</button>
        </div>
        <form id="add-form" class="row">
          <input id="in-title" type="text" placeholder="Tên mục / đơn hàng / công việc..." required style="flex:1" />
          <input id="in-note" type="text" placeholder="Ghi chú..." style="flex:1" />
          <button type="submit" class="good">+ Thêm</button>
        </form>
        <p id="kpi-txt" class="muted" style="margin-top:8px;color:#6ee7b7;"></p>
        <div id="rows-list"></div>
      </div>
      <div class="card">
        <h3>✅ Quy trình & Yêu cầu</h3>
        <ul style="padding-left:18px;line-height:1.7;color:#cbd5e1;font-size:13px;">
          ${spec.guideSteps.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
        </ul>
      </div>
    </section>
  </main>
  <script type="module" src="./app.js"></script>
</body>
</html>
`;

  const appJs = `const KEY = 'mrt_web_app_${spec.slug}';
let rows = [];
try { rows = JSON.parse(localStorage.getItem(KEY) || 'null') || ${JSON.stringify(seedItems)}; } catch { rows = []; }
const listEl = document.getElementById('rows-list');
const searchEl = document.getElementById('in-search');
const kpiEl = document.getElementById('kpi-txt');

function save() { try { localStorage.setItem(KEY, JSON.stringify(rows)); } catch {} }
function render() {
  const q = (searchEl.value || '').trim().toLowerCase();
  const filtered = rows.filter((r) => !q || (r.title + ' ' + r.note).toLowerCase().includes(q));
  const done = rows.filter((r) => r.done).length;
  kpiEl.textContent = \`Tổng: \${rows.length}  •  Hoàn tất: \${done}  •  Đang xử lý: \${rows.length - done}\`;
  listEl.innerHTML = filtered.map((r) => \`
    <div class="item">
      <div><strong>\${r.title}</strong><div class="muted">\${r.id} • \${r.note || '—'}</div></div>
      <div class="row" style="margin:0">
        <button type="button" data-tog="\${r.id}" class="\${r.done ? 'sec' : 'good'}">\${r.done ? '✓ Xong' : 'Xử lý'}</button>
        <button type="button" data-del="\${r.id}" class="warn">✕</button>
      </div>
    </div>\`).join('') || '<p class="muted">Chưa có dữ liệu.</p>';
  listEl.querySelectorAll('[data-tog]').forEach((b) => b.addEventListener('click', () => {
    const it = rows.find((x) => x.id === b.dataset.tog);
    if (it) { it.done = !it.done; save(); render(); }
  }));
  listEl.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => {
    rows = rows.filter((x) => x.id !== b.dataset.del);
    save(); render();
  }));
}

document.getElementById('add-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const title = document.getElementById('in-title').value.trim();
  const note = document.getElementById('in-note').value.trim();
  if (!title) return;
  rows.unshift({ id: 'REC-' + (100 + rows.length + 1), title, note, done: false });
  document.getElementById('in-title').value = '';
  document.getElementById('in-note').value = '';
  save(); render();
});
searchEl.addEventListener('input', render);
document.getElementById('btn-csv').addEventListener('click', () => {
  const csv = 'ID,Title,Note,Done\\n' + rows.map((r) => [r.id, r.title, r.note, r.done].map((v) => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
  a.download = '${spec.slug}-data.csv';
  a.click();
});
render();
`;

  return { indexHtml, stylesCss, appJs };
}

// UI preview now lives in uiPreview.js (mobile-app-ui-design system + Lucian UX/UI elements).
export function generateUiPreviewHtml(spec, blueprint = null) {
  return buildUiPreviewHtml(spec, blueprint);
}
