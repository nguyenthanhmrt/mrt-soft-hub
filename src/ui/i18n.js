const LANG_STORAGE_KEY = 'mrt_web_lang_v1';
export const SUPPORTED_LANGS = ['vi', 'en', 'zh', 'ja', 'ko', 'th', 'id', 'fr', 'de', 'es'];
export const LANG_NAMES = { vi: 'Tiếng Việt', en: 'English', zh: '中文', ja: '日本語', ko: '한국어', th: 'ไทย', id: 'Bahasa Indonesia', fr: 'Français', de: 'Deutsch', es: 'Español' };
const LANG_SHORT = { vi: 'VI', en: 'EN', zh: '中文', ja: '日本語', ko: '한국어', th: 'ไทย', id: 'ID', fr: 'FR', de: 'DE', es: 'ES' };
// Gói giao diện cho các ngôn ngữ ngoài vi/en (chỉ nạp khi dùng). Văn bản động trong mô phỏng (hội thoại agent…) dùng bản English.
const PACK_LOADERS = import.meta.glob('./i18n-packs/*.json');
const packCache = {};
async function loadPack(lang) {
  if (lang === 'vi' || lang === 'en') return null;
  if (packCache[lang]) return packCache[lang];
  const loader = PACK_LOADERS['./i18n-packs/' + lang + '.json'];
  if (!loader) return null;
  const mod = await loader();
  packCache[lang] = mod.default || mod;
  return packCache[lang];
}
let activePack = null;

const DEPT_LABELS = [
  { shortVi: '1. Yêu cầu', shortEn: '1. Intake', fullVi: '1. Yêu cầu & BA', fullEn: '1. Intake & BA' },
  { shortVi: '2. Kế hoạch', shortEn: '2. Planning', fullVi: '2. Kế hoạch & Kiến trúc', fullEn: '2. Planning & Architecture' },
  { shortVi: '3. Xây dựng', shortEn: '3. Build', fullVi: '3. Xây dựng & Code', fullEn: '3. Engineering & Build' },
  { shortVi: '4. Kiểm thử', shortEn: '4. QA', fullVi: '4. Kiểm thử & QA', fullEn: '4. Testing & QA' },
  { shortVi: '5. Phân phối', shortEn: '5. Release', fullVi: '5. Đóng gói & Phân phối', fullEn: '5. Packaging & Release' },
  { shortVi: '6. Bảo hành', shortEn: '6. Ops & SLA', fullVi: '6. Vận hành & Bảo hành', fullEn: '6. Operations & Warranty' },
];

const TEXT_MAP = {
  // Topbar & Pipeline
  '#btn-header-supreme': { vi: '★ Chỉ đạo', en: '★ Command' },
  '#btn-open-studio': { vi: '+ Nhập Yêu Cầu', en: '+ Project Studio' },
  '#link-agensi-skill': { vi: '⚡ Cài trên Agensi', en: '⚡ Agensi Skill' },
  '.pipe-min-label': { vi: 'Quy trình 6 bước', en: '6-Stage Pipeline' },
  '.welcome-head span': { vi: '🌐 MRT SOFT HUB • TÀI KHOẢN & HẠN MỨC AI', en: '🌐 MRT SOFT HUB • ACCOUNT & AI QUOTA' },
  '.fs-badge': { vi: '⚙ XƯỞNG THẬT • QUY TRÌNH AI', en: '⚙ REAL FACTORY • AI PIPELINE' },
  '[data-fs-tab="analysis"]': { vi: '🧠 Phân tích & Hướng Code', en: '🧠 Analysis & Plan' },
  '[data-fs-tab="timeline"]': { vi: '⏱ Thời gian Bàn giao', en: '⏱ Handoff Timeline' },
  '[data-fs-tab="agents"]': { vi: '🤖 AI Agent & Prompt', en: '🤖 AI Agents & Prompt' },
  '[data-fs-tab="coderoom"]': { vi: '🏛 Phòng Code (Leader)', en: '🏛 Code Room (Leader)' },
  '#btn-fs-view-preview': { vi: '👁 Giao diện hoàn chỉnh', en: '👁 Complete UI' },
  '#btn-fs-view-code': { vi: '</> Mã nguồn thật', en: '</> Real Source Code' },
  '#btn-fs-view-design': { vi: '🎨 Thiết kế Demo', en: '🎨 Design Demo' },
  '#btn-fs-studio-page': { vi: '🪟 Đưa Demo qua Studio toàn trang', en: '🪟 Send Demo to Full Studio' },
  '#btn-fs-both': { vi: '⇄ Song song', en: '⇄ Side-by-Side' },
  '#btn-fs-mobile': { vi: '📱 Mobile', en: '📱 Mobile' },
  '#btn-fs-desktop': { vi: '🖥 Desktop', en: '🖥 Desktop' },
  '#btn-fs-revise': { vi: '🛠 Chưa OK — AI Agent sửa lại', en: '🛠 Revise — Ask AI Agents' },
  '#btn-fs-focus-coderoom': { vi: '👁 Xem Phòng Code 3D', en: '👁 View 3D Code Room' },
  '#btn-fs-copy-prompt': { vi: '📋 Copy Prompt', en: '📋 Copy Prompt' },
  '#btn-fs-open-studio-gate': { vi: '🪟 Đưa Demo qua Studio toàn trang', en: '🪟 Edit in Full Studio' },
  '#btn-fs-antigravity': { vi: '🚀 Tiếp tục Code trên Antigravity', en: '🚀 Continue on Antigravity' },
  '#btn-fs-approve': { vi: '✓ Đạt yêu cầu → Build & Tổng hợp Phòng Code', en: '✓ Approve → Build & Send to Code Room' },
  '#btn-break-time span': { vi: '☕ Giải lao', en: '☕ Break' },
  '#btn-office-tour span': { vi: '🧭 Tham quan', en: '🧭 Tour' },
  '#btn-ai-guide span': { vi: '🤖 AI Hướng dẫn', en: '🤖 AI Guide' },
  '#btn-ai-guide-deep': { vi: '✨ AI sâu', en: '✨ Deep AI' },
  '#ai-guide-ask-form button[type="submit"]': { vi: 'Hỏi', en: 'Ask' },
  '.fs-chip-label': { vi: 'Góp ý nhanh cho AI Agent:', en: 'Quick AI Agent Feedback:' },
  '#ds-send': { vi: 'Gửi ▶', en: 'Send ▶' },
  '#ds-sync': { vi: '🔨 Đồng bộ vào mã nguồn & build lại', en: '🔨 Sync to Source & Rebuild' },
  '#fs-project-title': { vi: 'Dự án Xưởng Thật', en: 'Real Factory Project' },
  '#fs-status-pill': { vi: 'SẴN SÀNG', en: 'READY' },
  '.fs-dev-app-title': { vi: 'Windows • Ứng dụng', en: 'Windows • App' },
  '#ds-state': { vi: 'Sẵn sàng nhận chỉ thị thiết kế', en: 'Ready for design directives' },
  '#ds-bar-title': { vi: 'Windows • bản mô phỏng', en: 'Windows • Live Mockup' },
  '#fs-footer-status': { vi: 'Kiểm tra giao diện khi build rồi chọn duyệt hoặc yêu cầu AI sửa.', en: 'Review the UI, then approve to build or request AI revisions.' },
  '#fs-code-viewer': { vi: '// Chưa có mã nguồn.', en: '// No source code yet.' },
  '#ds-chips button:nth-child(1)': { vi: '🟣 Tím + bo tròn', en: '🟣 Purple + Round' },
  '#ds-chips button:nth-child(2)': { vi: '☀ Sáng + chữ to', en: '☀ Light + Large Text' },
  '#ds-chips button:nth-child(3)': { vi: '🟢 Xanh lá + gọn', en: '🟢 Green + Compact' },
  '#ds-chips button:nth-child(4)': { vi: '🌙 Tối + hồng + vuông', en: '🌙 Dark + Pink + Square' },
  '#ds-chips button:nth-child(5)': { vi: '↺ Mặc định', en: '↺ Default' },
  '.fs-rev-chips-row button:nth-child(2)': { vi: '☀ Giao diện sáng', en: '☀ Light Theme' },
  '.fs-rev-chips-row button:nth-child(3)': { vi: '🔍 Tìm kiếm & lọc nhanh', en: '🔍 Quick Search & Filter' },
  '.fs-rev-chips-row button:nth-child(4)': { vi: '📊 Thêm thống kê & lịch sử', en: '📊 Add Stats & History' },
  '.fs-rev-chips-row button:nth-child(5)': { vi: '📱 Tối ưu Mobile gọn', en: '📱 Compact Mobile UI' },

  // Studio Drawer Tabs & Create Tab
  '.tab-btn[data-tab="create"]': { vi: 'Tạo Dự Án', en: 'Create Project' },
  '.tab-btn[data-tab="pipeline"]': { vi: 'Quy trình 6 Bước', en: '6-Stage Flow' },
  '.tab-btn[data-tab="agents"]': { vi: 'Trao đổi AI', en: 'AI Comms' },
  '.tab-btn[data-tab="factory"]': { vi: 'Xưởng Thật', en: 'Real Factory' },
  '#tab-create > .field-block .field-label': { vi: 'Mẫu dự án nhanh (10 mẫu)', en: 'Quick Project Presets (10)' },
  '#project-form > .field-block:nth-child(1) .field-label': { vi: 'Tên phần mềm', en: 'Software Name' },
  '#project-form > .field-block:nth-child(2) .field-label': { vi: 'Nền tảng đầu ra', en: 'Target Platforms' },
  '#project-form > .field-block:nth-child(3) .field-label': { vi: 'Mô tả yêu cầu đầu vào', en: 'Requirements & Specs' },
  '#project-form > .field-block:nth-child(4) .field-label': { vi: 'Gói bảo hành & SLA', en: 'Warranty & SLA Plan' },
  '#input-warranty option[value="12"]': {
    vi: '12 tháng — Tiêu chuẩn (8x5 Support)',
    en: '12 Months — Standard (8x5 Support)',
  },
  '#input-warranty option[value="24"]': {
    vi: '24 tháng — Doanh nghiệp (SLA 99.98% 24/7)',
    en: '24 Months — Enterprise (99.98% 24/7 SLA)',
  },
  '.real-disk-check span': {
    vi: 'Tạo mã nguồn & build thật trên ổ cứng (projects/)',
    en: 'Generate source code & build real binaries (projects/)',
  },
  '#project-form .submit-btn': {
    vi: '⚡ Tạo Xưởng Thật & Chạy Quy Trình Công Ty',
    en: '⚡ Build Software & Run 6-Stage Flow',
  },
  '#btn-sim-pause': { vi: 'Tạm dừng', en: 'Pause' },
  '#btn-warranty-ticket': { vi: '+ Ticket Bảo Hành', en: '+ Warranty Ticket' },
  '#tab-pipeline .artifacts-box .field-label': { vi: 'Sản phẩm đầu ra & Gói cài đặt', en: 'Build Deliverables & Installers' },

  // AI Comms & Real Factory
  '#tab-agents > .field-label': {
    vi: 'Luồng trao đổi giữa 18 AI Agent (Tiếng Việt)',
    en: 'Live Inter-Agent Dialogue Feed (18 AI Agents)',
  },
  '#directive-form .send-btn': { vi: 'Gửi', en: 'Send' },
  '#btn-factory-local': { vi: '🖥 PC Local', en: '🖥 PC Local' },
  '#tab-factory .voice-conn-card > .field-label': {
    vi: 'Chế độ Build & Kết nối Server (Tunnel / Local)',
    en: 'Build Mode & Server Connection (Tunnel / Local)',
  },
  '#factory-mode-sel option[value="auto"]': {
    vi: 'Tự động (PC Local → Cloud → Web)',
    en: 'Auto (PC Local → Cloud → Web)',
  },
  '#factory-mode-sel option[value="cloud"]': {
    vi: '☁ Cloud Build GitHub (.APK / .EXE — 0đ)',
    en: '☁ GitHub Cloud Build (.APK / .EXE — Free)',
  },
  '#factory-mode-sel option[value="browser"]': {
    vi: '🌐 Build trên Trình duyệt (Chạy 24/7)',
    en: '🌐 Browser Web App Builder (24/7)',
  },
  '#factory-mode-sel option[value="remote"]': {
    vi: '🖥 Chỉ dùng Server Local / Tunnel (.EXE/.APK)',
    en: '🖥 Local / Tunnel Build Server Only (.EXE/.APK)',
  },
  '#btn-factory-connect': { vi: 'Kết nối', en: 'Connect' },
  '#factory-cloud-card .field-label': {
    vi: '☁ Cloud Build GitHub (.APK & .EXE miễn phí)',
    en: '☁ GitHub Cloud Build (Free .APK & .EXE)',
  },
  '#factory-cloud-card a': { vi: '🔑 Tạo Token', en: '🔑 Create Token' },
  '#btn-factory-save-cloud': { vi: 'Lưu', en: 'Save' },
  '#btn-cloud-build-now': { vi: '☁ Build .APK/.EXE Cloud', en: '☁ Cloud Build .APK/.EXE' },
  '#btn-cloud-releases': { vi: '📦 Bản Cloud đã build', en: '📦 Cloud Releases' },
  '#tab-factory > .field-label:nth-child(3)': {
    vi: 'Công cụ Build & Trạng thái Xưởng',
    en: 'Build Toolchain & Factory Status',
  },
  '#btn-real-build': { vi: '⚡ Build Thật', en: '⚡ Build Now' },
  '#btn-open-folder': { vi: '📂 Mở Thư Mục', en: '📂 Open Folder' },
  '#btn-push-github': { vi: '🐙 Đẩy GitHub', en: '🐙 Push GitHub' },
  '#tab-factory > .field-label:nth-child(8)': {
    vi: 'Terminal Build Thật',
    en: 'Live Build Terminal',
  },
  '#tab-factory > .field-label:nth-child(10)': {
    vi: 'Dự án đã lưu trong projects/',
    en: 'Saved Projects in projects/',
  },

  // Inspector & Quick Questions
  '#btn-inspector-zoom': { vi: '🔍 Phóng to HD', en: '🔍 HD Zoom' },
  '.agent-detail-box > div:nth-child(1) .detail-tag': { vi: 'Đang làm gì:', en: 'Doing now:' },
  '.agent-detail-box > div:nth-child(2) .detail-tag': { vi: 'Nhiệm vụ:', en: 'Assigned task:' },
  '.agent-detail-box > div:nth-child(3) .detail-tag': { vi: 'Phối hợp với:', en: 'Collaborating with:' },
  '.inspector-ai-head .detail-tag': { vi: 'Cấu hình Model AI & Giọng', en: 'AI Model & Voice Config' },
  '#btn-inspector-yt': { vi: '▶ Giải trí YouTube Mini', en: '▶ YouTube Mini' },
  '#btn-back-overview': { vi: 'Quay lại toàn cảnh (ESC)', en: 'Back to Overview (ESC)' },
  '#btn-agent-run-task': { vi: '⚡ Chạy nhiệm vụ AI & Đọc', en: '⚡ Run AI Task & Speak' },
  '#btn-agent-speak': { vi: '🔊 Đọc phản hồi', en: '🔊 Speak Reply' },
  '#agent-chat-form .send-btn': { vi: 'Hỏi', en: 'Ask' },

  // Supreme Window
  '.supreme-badge': { vi: '★ QUYỀN CAO NHẤT', en: '★ EXECUTIVE' },
  '.supreme-title': { vi: 'Lệnh Chỉ Đạo Trực Tiếp', en: 'Executive Command Prompt' },
  '#supreme-window .supreme-body > .supreme-label:nth-child(1)': {
    vi: 'Lệnh thực thi nhanh (1 chạm)',
    en: '1-Click Quick Commands',
  },
  '.supreme-exec-btn': { vi: '⚡ THỰC THI LỆNH TỐI CAO (Ctrl+Enter)', en: '⚡ EXECUTE COMMAND (Ctrl+Enter)' },
  '#supreme-window .supreme-body > .supreme-label:nth-child(4)': {
    vi: 'Nhật ký thực thi trực tiếp',
    en: 'Live Execution Log',
  },

  // Settings / Customizer (All 5 Tabs)
  '.settings-badge': { vi: '⚙ HỆ THỐNG', en: '⚙ SYSTEM' },
  '.settings-title': { vi: 'Tùy chỉnh Giao diện & 3D', en: '3D Office & Interface Customizer' },
  '.set-tab-btn[data-set-tab="colors"]': { vi: '🎨 Màu sắc', en: '🎨 Theme & Mode' },
  '.set-tab-btn[data-set-tab="decor"]': { vi: '🪴 Trang trí', en: '🪴 Decor & Panels' },
  '.set-tab-btn[data-set-tab="equip"]': { vi: '🖥 Thiết bị', en: '🖥 Equipment' },
  '.set-tab-btn[data-set-tab="layout"]': { vi: '🪑 Bàn họp', en: '🪑 Layout' },
  '.set-tab-btn[data-set-tab="opsboard"]': { vi: '📺 Bảng VH', en: '📺 Ops Board' },
  '#set-tab-colors > .field-block:nth-child(1) > .field-label': {
    vi: '🌌 Mô hình Trung tâm Vận hành (1 chạm)',
    en: '🌌 1-Click Operations Hub Mode',
  },
  '.set-theme-btn[data-hub-mode="software"]': { vi: '🏢 Công ty Phần mềm', en: '🏢 Software Hub' },
  '.set-theme-btn[data-hub-mode="space"]': { vi: '🚀 Trung tâm Vũ trụ', en: '🚀 Space Command' },
  '#set-tab-colors > .field-block:nth-child(2) > .field-label': {
    vi: 'Chủ đề không gian & giao diện',
    en: 'Space & Interface Theme',
  },
  '#set-tab-colors > .field-block:nth-child(3) > .field-label': {
    vi: 'Màu nhấn chủ đạo & LED trần',
    en: 'Primary Accent & Ceiling LED',
  },
  '#set-tab-colors > .field-block:nth-child(4) > .field-label': {
    vi: 'Tùy chỉnh màu chi tiết phòng 3D',
    en: '3D Office Detailed Colors',
  },
  '#set-tab-colors > .field-block:nth-child(5) > .field-label': {
    vi: 'Trang phục nhân sự & Leader MRT',
    en: 'Staff & Leader MRT Outfits',
  },
  '[data-outfit-style="classic"]': { vi: '👔 Công sở tối', en: '👔 Classic Dark' },
  '[data-outfit-style="light"]': { vi: '✨ Màu sáng', en: '✨ Light Style' },
  '[data-outfit-style="white-uniform"]': { vi: '🤍 Đồng phục trắng', en: '🤍 White Uniform' },
  '[data-outfit-style="pastel-dept"]': { vi: '🎨 Pastel phòng', en: '🎨 Dept Pastel' },
  '#set-tab-colors > .field-block:nth-child(6) > .field-label': {
    vi: 'Cỡ chữ giao diện',
    en: 'Interface Font Size',
  },
  '[data-font-scale="0.92"]': { vi: 'Nhỏ 92%', en: 'Small 92%' },
  '[data-font-scale="1"]': { vi: 'Chuẩn 100%', en: 'Standard 100%' },
  '[data-font-scale="1.12"]': { vi: 'Lớn 112%', en: 'Large 112%' },
  '#set-tab-colors > label.field-block:nth-child(8) > .field-label': {
    vi: 'Tên thương hiệu trên tường đèn LED',
    en: 'Brand Name on LED Wall',
  },

  // Settings Tab 2: Decor & Wall Panels
  '#set-tab-decor > .field-block:nth-child(1) > .field-label': {
    vi: 'Trang trí nội thất & mảng xanh 3D',
    en: '3D Interior Decor & Greenery',
  },
  '#set-tab-decor > .field-block:nth-child(2) > .field-label': {
    vi: '🖼 Panel khẩu hiệu treo tường (5 bảng — sửa trực tiếp)',
    en: '🖼 Wall Slogan Panels (5 live editable boards)',
  },
  '[data-wp-preset="service"]': { vi: '🤝 Dịch vụ & CSKH', en: '🤝 Customer Service' },
  '[data-wp-preset="tech"]': { vi: '💻 Công nghệ & AI', en: '💻 Tech & AI' },
  '[data-wp-preset="culture"]': { vi: '🏆 Văn hóa Đội ngũ', en: '🏆 Team Culture' },
  '[data-wp-preset="sales"]': { vi: '🚀 Tăng trưởng', en: '🚀 Growth' },
  '[data-wp-style="luxury-dark"]': { vi: '🌌 Đêm sang trọng', en: '🌌 Luxury Dark' },
  '[data-wp-style="ivory-gold"]': { vi: '🤍 Trắng Kem Gold', en: '🤍 Ivory Gold' },
  '[data-wp-style="emerald-vip"]': { vi: '🌿 Ngọc Lục Bảo', en: '🌿 Emerald VIP' },
  '[data-wp-style="crimson-exec"]': { vi: '🔴 Đỏ Trắng VIP', en: '🔴 Crimson VIP' },
  '#set-tab-decor label.field-block > .field-label': {
    vi: 'Tiêu đề chuyên mục trên các panel',
    en: 'Category Heading on Panels',
  },
  '#btn-cam-wall-panels': { vi: '🎥 Xem tường Panel (3D)', en: '🎥 View Wall Panels (3D)' },
  '#btn-wp-reset-service': { vi: '↺ Mẫu Dịch vụ CSKH', en: '↺ Reset Default Preset' },

  // Settings Tab 3: Equipment
  '#set-tab-equip > .field-block > .field-label': {
    vi: 'Trang thiết bị & hạ tầng công ty',
    en: 'Office Equipment & Infrastructure',
  },

  // Settings Tab 4: Room Layout
  '#set-tab-layout > .field-block:nth-child(1) > .field-label': {
    vi: 'Bố trí bàn ghế & phòng họp (18 nhân sự + Leader MRT)',
    en: 'Desks & Meeting Layout (18 Agents + Leader MRT)',
  },
  '[data-room-layout="work"]': { vi: '💻 Làm việc (6 Phòng)', en: '💻 Workstations (6 Depts)' },
  '[data-room-layout="boardroom"]': { vi: '🏛 Họp Hội Đồng', en: '🏛 Boardroom' },
  '[data-room-layout="u_shape"]': { vi: '📐 Họp Chữ U', en: '📐 U-Shape Meeting' },
  '[data-room-layout="roundtable"]': { vi: '⭕ Họp Bàn Tròn', en: '⭕ Roundtable' },
  '#set-tab-layout > .field-block:nth-child(2) > .field-label': {
    vi: 'Tùy chọn phòng họp & chuyển đổi',
    en: 'Meeting & Transition Options',
  },
  '#btn-cam-meeting': { vi: '🎥 Xem góc toàn cảnh Phòng Họp', en: '🎥 View Meeting Room (3D)' },

  // Settings Tab 5: Ops Board (LED Wall)
  '#set-tab-opsboard > .field-block:nth-child(1) > .field-label': {
    vi: 'Cài nhanh 1 chạm (Presets Màn hình LED)',
    en: '1-Click LED Board Presets',
  },
  '[data-ops-preset="noc"]': { vi: '⚡ Vận hành NOC', en: '⚡ NOC Operations' },
  '[data-ops-preset="vip-meeting"]': { vi: '🏛 Họp Trắng Đỏ', en: '🏛 White-Red Meeting' },
  '[data-ops-preset="kpi-gold"]': { vi: '📊 KPI Hoàng Kim', en: '📊 Executive Gold KPI' },
  '[data-ops-preset="slide-cinema"]': { vi: '🖼 Chiếu Slide Rộng', en: '🖼 Wide Cinema Slide' },
  '#set-tab-opsboard > .field-block:nth-child(2) > .field-label': {
    vi: 'Kiểu màn hình 3D & Kích thước',
    en: '3D Screen Style & Size',
  },
  '[data-ops-style="flat"]': { vi: 'Phẳng 3 tấm', en: 'Flat 3-Panel' },
  '[data-ops-style="curved"]': { vi: 'Cong 3D', en: '3D Curved' },
  '[data-ops-style="cinema"]': { vi: 'Rộng 1 tấm', en: 'Wide Cinema' },
  '[data-ops-wall-scale="0.88"]': { vi: 'Nhỏ 88%', en: 'Small 88%' },
  '[data-ops-wall-scale="1"]': { vi: 'Chuẩn 100%', en: 'Standard 100%' },
  '[data-ops-wall-scale="1.12"]': { vi: 'Lớn 112%', en: 'Large 112%' },
  '#set-tab-opsboard > .field-block:nth-child(3) > .field-label': {
    vi: 'Giao diện Bảng Vận Hành 3D',
    en: '3D Operations Board Theme',
  },
  '#set-tab-opsboard > .field-block:nth-child(4) > .field-label': {
    vi: 'Màu sắc tự chọn cho Màn hình LED & Khung',
    en: 'Custom LED & Frame Palette',
  },
  '#set-tab-opsboard > .field-block:nth-child(5) > .field-label': {
    vi: 'Chế độ hiển thị nội dung chính',
    en: 'Main Display Content Mode',
  },
  '#set-tab-opsboard > .field-block:nth-child(6) > .field-label': {
    vi: 'Trình chiếu Ảnh / Slide lên Màn hình LED',
    en: 'Project Image / Slide on LED Wall',
  },
  '#btn-ops-upload-img': { vi: '📁 Tải ảnh lên LED', en: '📁 Upload Image to LED' },
  '#btn-ops-clear-img': { vi: '✕ Xóa ảnh', en: '✕ Clear Image' },
  '#ops-cfg-image-fit option[value="contain"]': { vi: 'Vừa khung', en: 'Fit Frame' },
  '#ops-cfg-image-fit option[value="cover"]': { vi: 'Phủ đầy', en: 'Fill Cover' },
  '#set-tab-opsboard > .field-block:nth-child(7) > .field-label': {
    vi: 'Biển LED Tên Công Ty (Phía trên)',
    en: 'Top LED Brand Sign',
  },
  '[data-ops-brand-style="neon"]': { vi: 'Neon', en: 'Neon' },
  '[data-ops-brand-style="white-red"]': { vi: 'Trắng Đỏ', en: 'White & Red' },
  '[data-ops-brand-style="gold"]': { vi: 'Hoàng Kim', en: 'Gold' },
  '#set-tab-opsboard > label.field-block:nth-child(8) > .field-label': {
    vi: 'Tiêu đề tùy chỉnh trên Bảng Vận Hành (để trống = theo dự án)',
    en: 'Custom Board Title (leave blank for project name)',
  },
  '#set-tab-opsboard > label.field-block:nth-child(9) > .field-label': {
    vi: 'Khẩu hiệu / Trạng thái góc phải trên bảng',
    en: 'Top-Right Status / Slogan Text',
  },
  '#set-tab-opsboard > label.field-block:nth-child(10) > .field-label': {
    vi: 'Nội dung Nghị sự / Thông báo họp (mỗi dòng 1 mục)',
    en: 'Meeting Agenda / Announcements (1 item per line)',
  },
  '#set-tab-opsboard > .rep-custom-grid .field-block:nth-child(2) > .field-label': {
    vi: 'Cỡ chữ bảng',
    en: 'Board Font Size',
  },
  '[data-ops-scale="0.9"]': { vi: 'Nhỏ', en: 'Small' },
  '[data-ops-scale="1"]': { vi: 'Chuẩn', en: 'Normal' },
  '[data-ops-scale="1.15"]': { vi: 'Lớn', en: 'Large' },
  '#set-tab-opsboard > .field-block:nth-child(13) > .field-label': {
    vi: 'Bật / tắt khung trên Bảng Vận Hành',
    en: 'Toggle Ops Board Panels',
  },
  '#btn-cam-opsboard': { vi: '🎥 Phóng to Bảng 3D', en: '🎥 Zoom 3D Board' },
  '#btn-ops-zoom-hd': { vi: '🔍 Xem HD Toàn Màn Hình', en: '🔍 Fullscreen HD View' },
  '#btn-return-podium': { vi: 'Gọi MRT về bục chỉ huy', en: 'Recall MRT to Podium' },
  '#btn-reset-settings': { vi: 'Khôi phục mặc định', en: 'Reset Defaults' },

  // AI Models Window
  '.aim-badge': { vi: '🧠 MODEL AI', en: '🧠 AI MODELS' },
  '.aim-title': { vi: 'Tùy chọn & Đề xuất Tối ưu', en: 'AI Model Selector & Optimizer' },
  '.set-tab-btn[data-aim-tab="optimal"]': { vi: '★ Đề xuất tối ưu', en: '★ Optimal Picks' },
  '.set-tab-btn[data-aim-tab="depts"]': { vi: '🏢 Theo phòng', en: '🏢 By Dept' },
  '.set-tab-btn[data-aim-tab="catalog"]': { vi: '📋 Danh sách Model & 19 AI', en: '📋 Catalog & 19 AI' },
  '#aim-tab-optimal > .field-block:nth-child(2) > .field-label': {
    vi: 'Chọn mục tiêu của bạn để hệ thống đề xuất cấu hình tối ưu',
    en: 'Choose your goal for tailored fleet recommendations',
  },
  '[data-aim-goal="complex-app"]': { vi: '📱 App Đa Nền Tảng', en: '📱 Cross-Platform' },
  '[data-aim-goal="single-gemini"]': { vi: '✨ Chỉ dùng Gemini', en: '✨ Gemini Only' },
  '[data-aim-goal="budget-247"]': { vi: '⚡ Nhanh & Tiết kiệm', en: '⚡ Fast & Budget' },
  '[data-aim-goal="security-perf"]': { vi: '🛡 Code & Bảo mật', en: '🛡 Code & Security' },
  '#aim-tab-optimal > .field-block:nth-child(3) > .field-label': {
    vi: '5 Gói Cấu Hình Đề Xuất (Áp dụng 1 chạm)',
    en: '5 Recommended Fleet Profiles (1-Click Apply)',
  },
  '#aim-tab-depts .aim-bulk-card > .field-label': {
    vi: 'Áp dụng nhanh 1 Model cho toàn bộ 19 AI Agent',
    en: 'Bulk Apply 1 Model to All 19 AI Agents',
  },
  '#aim-tab-catalog > .field-block:nth-child(1) > .field-label': {
    vi: '➕ Thêm Model AI mới tùy chỉnh',
    en: '➕ Add Custom AI Model',
  },
  '#aim-tab-catalog > .field-block:nth-child(3) > .field-label': {
    vi: 'Chỉnh từng nhân sự AI (19 Agent)',
    en: 'Per-Agent Model Assignment (19 Agents)',
  },
  '[data-aim-filter="all"]': { vi: 'Tất cả', en: 'All' },
  '[data-aim-filter="new"]': { vi: '★ Mới nhất', en: '★ Latest' },
  '[data-aim-filter="other"]': { vi: 'Khác', en: 'Other' },
  '#btn-aim-apply-all': { vi: 'Áp dụng cả 19', en: 'Apply All 19' },
  '#btn-aim-add-model': { vi: '+ Thêm', en: '+ Add' },
  '#btn-aim-reset': { vi: '↺ Khôi phục mặc định', en: '↺ Reset Defaults' },

  // Report Window
  '.report-badge': { vi: '📊 BÁO CÁO', en: '📊 REPORT' },
  '#btn-rep-customize': { vi: '⚙ Tùy chỉnh', en: '⚙ Customize' },
  '#rep-custom-panel > label.field-block:nth-child(1) > .field-label': {
    vi: 'Tiêu đề màn hình báo cáo',
    en: 'Report Screen Title',
  },
  '#rep-custom-panel > .rep-custom-grid:nth-child(2) > .field-block:nth-child(1) > .field-label': {
    vi: 'Chủ đề màu sắc',
    en: 'Color Theme',
  },
  '#rep-custom-panel > .rep-custom-grid:nth-child(2) > .field-block:nth-child(2) > .field-label': {
    vi: 'Màu nhấn',
    en: 'Accent Color',
  },
  '#rep-custom-panel > .rep-custom-grid:nth-child(3) > .field-block:nth-child(1) > .field-label': {
    vi: 'Bố cục cột',
    en: 'Column Layout',
  },
  '#rep-custom-panel > .rep-custom-grid:nth-child(3) > .field-block:nth-child(2) > .field-label': {
    vi: 'Cỡ chữ báo cáo',
    en: 'Report Font Size',
  },
  '#rep-custom-panel > .field-block:nth-child(5) > .field-label': {
    vi: 'Thành phần hiển thị',
    en: 'Visible Sections',
  },
  '[data-rep-scale="0.92"]': { vi: 'Nhỏ', en: 'Small' },
  '[data-rep-scale="1"]': { vi: 'Chuẩn', en: 'Normal' },
  '[data-rep-scale="1.12"]': { vi: 'Lớn', en: 'Large' },
  '#rep-sec-stages > .field-label': {
    vi: 'Tiến độ 6 phòng ban (Bấm để xem 3D)',
    en: '6-Department Progress (Click for 3D Focus)',
  },
  '#rep-sec-agents > .field-label': {
    vi: 'AI Agent đang phụ trách',
    en: 'Assigned AI Agents',
  },
  '#rep-sec-outputs > .field-label': {
    vi: 'Sản phẩm Xưởng Thật & Nhật ký',
    en: 'Factory Deliverables & Execution Log',
  },
  '#rep-sec-memo > .field-label': {
    vi: 'Ghi chú & Kết luận báo cáo (được đọc kèm giọng AI)',
    en: 'Executive Notes & Takeaways (included in voice readout)',
  },
  '#btn-rep-speak': { vi: '🔊 Đọc báo cáo', en: '🔊 Read Report' },
  '#btn-rep-export': { vi: '⬇ Xuất .MD', en: '⬇ Export .MD' },
  '#btn-rep-reset': { vi: '↺ Khôi phục mặc định', en: '↺ Reset Defaults' },
  '[data-rep-layout="2col"]': { vi: '2 Cột', en: '2 Cols' },
  '[data-rep-layout="1col"]': { vi: '1 Cột', en: '1 Col' },

  // Voice & YouTube & Toast & Zoom
  '.voice-title': { vi: 'Giọng nói AI (CIT • Gemini • Web)', en: 'AI Voice System (CIT • Gemini • Web)' },
  '.voice-engine-row > .field-label': { vi: 'Động cơ đọc giọng AI', en: 'AI Speech Engine' },
  '#voice-engine-mode option[value="auto"]': {
    vi: '⚡ Tự động (CIT → Gemini → Web)',
    en: '⚡ Auto (CIT → Gemini → Web)',
  },
  '#voice-engine-mode option[value="gemini"]': {
    vi: '✨ Model Gemini TTS (24 kHz)',
    en: '✨ Gemini TTS Model (24 kHz)',
  },
  '#voice-engine-mode option[value="cit"]': {
    vi: '🎙 CIT Voice Clone (48 kHz)',
    en: '🎙 CIT Voice Clone (48 kHz)',
  },
  '#voice-engine-mode option[value="browser"]': {
    vi: '🌐 Giọng Nam/Nữ Trình Duyệt (Web)',
    en: '🌐 Browser Neural/Web Voices',
  },
  '#voice-gemini-card .detail-tag': { vi: '✨ CẤU HÌNH GEMINI TTS', en: '✨ GEMINI TTS CONFIG' },
  '#btn-voice-save-gemini': { vi: 'Lưu', en: 'Save' },
  '#btn-voice-connect-url': { vi: 'Kết nối', en: 'Connect' },
  '#btn-voice-start': { vi: '▶ Bật CIT Voice', en: '▶ Start CIT Voice' },
  '#btn-voice-stop': { vi: '■ Tắt', en: '■ Stop' },
  '#btn-voice-refresh': { vi: '↻ Kiểm tra', en: '↻ Check' },
  '.voice-roster-head > .field-label': {
    vi: '19 AI Agent: Model • Nhiệm vụ • Giọng theo giới tính',
    en: '19 AI Agents: Model • Role • Gender-Matched Voice',
  },
  '#btn-voice-reset-roster': { vi: '↺ Mặc định', en: '↺ Reset' },
  '#btn-voice-speak': { vi: '🔊 Đọc thử', en: '🔊 Speak Test' },
  '#btn-voice-cancel': { vi: '■ Dừng', en: '■ Stop' },
  '#btn-voice-convo': { vi: '🎙 Đọc hội thoại nhóm', en: '🎙 Team Dialogue' },
  '.voice-ai-note': {
    vi: 'Giọng đọc được tạo bằng AI • CIT Voice Studio / Model Gemini TTS / Web Speech API',
    en: 'AI-Synthesized Speech • CIT Voice Studio / Gemini TTS / Web Speech API',
  },
  '.yt-title': { vi: 'Giải trí & Nhạc Lofi', en: 'Lofi & Focus Audio' },
  '#yt-url-form .send-btn': { vi: 'Phát', en: 'Play' },
  '#btn-toast-open-folder': { vi: '📂 Mở thư mục', en: '📂 Open Folder' },
  '#btn-toast-open-factory': { vi: '⚙ Mở Xưởng Thật', en: '⚙ Open Factory' },
  '#btn-zoom-fit': { vi: 'Vừa khung', en: 'Fit' },
  '#btn-zoom-snapshot': { vi: '📷 Lưu ảnh', en: '📷 Snapshot' },
  '.zoom-footer-hint': {
    vi: 'Cuộn chuột để phóng to / thu nhỏ (75%–350%) • Kéo chuột để di chuyển vùng xem • Nhấn đúp để bật/tắt 200% • Nhấn ESC để đóng',
    en: 'Scroll to zoom (75%–350%) • Drag to pan • Double-click to toggle 200% • Press ESC to close',
  },

  // Bottom Control Dock
  '.ctrl-min-label': { vi: 'Điều khiển', en: 'Controls' },
  '.ctrl-btn[data-preset="overview"] span': { vi: 'Toàn cảnh', en: 'Overview' },
  '.ctrl-btn[data-preset="led"] span': { vi: 'Màn hình LED', en: 'LED Wall' },
  '.ctrl-btn[data-preset="devs"] span': { vi: 'Bàn Dev', en: 'Dev Desks' },
  '.ctrl-btn[data-preset="top"] span': { vi: 'Trên cao', en: 'Top View' },
  '.ctrl-btn[data-preset="mrt"] span': { vi: 'Leader MRT', en: 'Leader MRT' },
  '#btn-supreme span': { vi: '★ Chỉ đạo', en: '★ Command' },
  '#btn-open-agents span': { vi: 'Trao đổi AI', en: 'AI Comms' },
  '#btn-toggle-ticker span': { vi: '💬 Trao đổi AI', en: '💬 Live Feed' },
  '.ticker-badge': { vi: 'TRAO ĐỔI AI', en: 'AI COMMS' },
  '#ai-guide-badge': { vi: 'HƯỚNG DẪN AI', en: 'AI GUIDE' },
  '#btn-open-factory span': { vi: 'Xưởng Thật', en: 'Real Factory' },
  '#btn-voice span': { vi: '🔊 Giọng nói', en: '🔊 Voice' },
  '#btn-ai-models span': { vi: '🧠 Model AI', en: '🧠 AI Models' },
  '#btn-report span': { vi: '📊 Báo cáo', en: '📊 Report' },
  '#btn-youtube span': { vi: 'YouTube', en: 'YouTube' },
  '#btn-flycam span': { vi: 'Flycam', en: 'Flycam' },
  '#btn-follow span': { vi: 'Theo dõi', en: 'Follow' },
  '#btn-orbit span': { vi: 'Xoay', en: 'Orbit' },
  '#btn-settings span': { vi: '⚙ Giao diện', en: '⚙ Customize' },
  '#btn-ops-board span': { vi: '📺 Bảng VH', en: '📺 Ops Board' },
  '#btn-zoom-screen span': { vi: '🔍 Zoom màn hình', en: '🔍 HD Zoom' },
  '#btn-reset span': { vi: 'Đặt lại', en: 'Reset' },
};

const QUICK_Q_I18N = [
  { viLabel: 'Đang làm gì?', enLabel: 'What are you doing?', viQ: 'Bạn đang làm gì?', enQ: 'What are you doing?' },
  { viLabel: 'Nhiệm vụ gì?', enLabel: 'Your task?', viQ: 'Nhiệm vụ của bạn là gì?', enQ: 'What is your task?' },
  { viLabel: 'Trao đổi với ai?', enLabel: 'Talking to whom?', viQ: 'Bạn đang trao đổi với ai?', enQ: 'Who are you talking to?' },
];

const PLACEHOLDER_MAP = {
  '#input-proj-name': { vi: 'VD: SmartPOS Bán Hàng', en: 'e.g., SmartPOS Omnichannel' },
  '#input-proj-desc': {
    vi: 'Mô tả tính năng cần xây dựng, quy trình nghiệp vụ, đồng bộ dữ liệu...',
    en: 'Describe features, workflows, sync requirements...',
  },
  '#input-directive': {
    vi: 'Gửi chỉ đạo tiếng Việt cho các AI Agent...',
    en: 'Send a live directive to the 18 AI Agents...',
  },
  '#input-agent-question': {
    vi: 'Hỏi AI Agent bằng tiếng Việt...',
    en: 'Ask this AI Agent anything...',
  },
  '#supreme-input': {
    vi: 'Nhập prompt chỉ đạo bất kỳ bằng tiếng Việt... (VD: Tạo app Android + Windows bán hàng, chuyển bước Xây dựng 4x, bật Ban đêm, bật Flycam, mở YouTube...)',
    en: 'Enter any command... (e.g., Build Android + Windows POS app, switch to Build 4x, enable Night mode, Flycam, open YouTube...)',
  },
  '#factory-cloud-token': {
    vi: 'GitHub Token (bấm 🔑 Tạo Token → Generate → dán vào đây)',
    en: 'GitHub Token (click 🔑 Create Token → Generate → paste here)',
  },
  '#aim-new-model-name': {
    vi: 'Tên Model (VD: Claude 5, GPT-6, Ollama...)',
    en: 'Model Name (e.g., Claude 5, GPT-6, Ollama...)',
  },
  '#aim-new-model-provider': {
    vi: 'Hãng (VD: OpenAI)',
    en: 'Provider (e.g., OpenAI)',
  },
  '#ds-input': {
    vi: 'Nhắn cho Quốc Anh để chỉnh giao diện ngay — VD: đổi màu cam, bo góc tròn, chữ phím to hơn',
    en: 'Message Quoc Anh to edit UI live — e.g., orange accent, rounded corners, larger text',
  },
  '#fs-revision-input': {
    vi: 'Nếu chưa OK: nhập yêu cầu để các AI Agent chỉnh sửa lại giao diện & code...',
    en: 'Need changes? Enter feedback for AI Agents to revise UI & code...',
  },
  '#ai-guide-ask-input': {
    vi: 'Hỏi thêm AI về mục này...',
    en: 'Ask AI about this item...',
  },
  '#rep-memo-input': {
    vi: 'Nhập ghi chú điều hành hoặc kết luận cuộc họp...',
    en: 'Enter executive notes or briefing conclusions...',
  },
  '#yt-url-input': {
    vi: 'Dán link YouTube (watch?v=, youtu.be/, shorts/)...',
    en: 'Paste YouTube link (watch?v=, youtu.be/, shorts/)...',
  },
  '#factory-remote-url': {
    vi: 'URL Server Xưởng (Tunnel hoặc http://localhost:5173)',
    en: 'Factory Server URL (Tunnel or http://localhost:5173)',
  },
  '#factory-api-key': {
    vi: 'Mã PIN Server (tùy chọn, nếu bật MRT_FACTORY_KEY)',
    en: 'Server PIN (optional, if MRT_FACTORY_KEY is set)',
  },
  '#factory-cloud-repo': {
    vi: 'owner/repo (VD: nguyenthanhmrt/mrt-soft-hub)',
    en: 'owner/repo (e.g., nguyenthanhmrt/mrt-soft-hub)',
  },
  '#set-brand': {
    vi: 'VD: MRT SOFT HUB',
    en: 'e.g., MRT SOFT HUB',
  },
  '#wp-category': {
    vi: 'VD: 2. Dịch vụ, Tư vấn & Chăm sóc khách hàng',
    en: 'e.g., 2. CUSTOMER SERVICE, ADVISORY & CARE',
  },
  '#ops-cfg-title': {
    vi: 'VD: PHIÊN HỌP CHIẾN LƯỢC Q4 // MRT',
    en: 'e.g., Q4 STRATEGY REVIEW // MRT',
  },
  '#ops-cfg-subtitle': {
    vi: 'VD: MỤC TIÊU TUẦN: HOÀN THÀNH ANDROID + WINDOWS',
    en: 'e.g., WEEKLY GOAL: SHIP ANDROID + WINDOWS RELEASE',
  },
  '#ops-cfg-agenda': {
    vi: '1. Rà soát tiến độ 6 phòng ban...',
    en: '1. Review progress across all 6 departments...',
  },
  '#ops-cfg-marquee': {
    vi: 'Nội dung chữ chạy dưới đáy màn hình LED...',
    en: 'Bottom scrolling LED ticker text...',
  },
  '#voice-gemini-key': {
    vi: 'Dán Gemini API Key (chỉ lưu cục bộ trình duyệt)...',
    en: 'Paste Gemini API Key (stored locally in browser only)...',
  },
  '#voice-remote-url': {
    vi: 'URL CIT Voice Clone (trống = Tự dò 127.0.0.1:8002, hoặc Tunnel https://...)',
    en: 'CIT Voice Clone URL (blank = auto-detect 127.0.0.1:8002, or Tunnel https://...)',
  },
  '#voice-test-input': {
    vi: 'Nhập câu tiếng Việt để Leader MRT đọc thử...',
    en: 'Enter text for Leader MRT to speak...',
  },
  '#rep-cfg-title': {
    vi: 'VD: BÁO CÁO TIẾN ĐỘ DỰ ÁN — MRT SOFT HUB',
    en: 'e.g., PROJECT PROGRESS REPORT — MRT SOFT HUB',
  },
};

const INPUT_LABEL_SPAN_MAP = {
  // Settings Tab 1: Room & Outfit Color Cards
  '#col-wall': { vi: 'Màu tường', en: 'Wall Color' },
  '#col-floor': { vi: 'Màu sàn', en: 'Floor Color' },
  '#col-desk': { vi: 'Mặt bàn dev', en: 'Dev Desk Top' },
  '#col-chair': { vi: 'Da ghế & Sofa', en: 'Chairs & Sofa' },
  '#col-trim': { vi: 'Khung kính/Vàng', en: 'Glass/Gold Trim' },
  '#col-ceiling': { vi: 'Ánh sáng trần', en: 'Ceiling Light' },
  '#col-outfit-shirt': { vi: 'Áo / Vest', en: 'Shirt / Suit' },
  '#col-outfit-pants': { vi: 'Quần', en: 'Pants' },

  // Settings Tab 2: Decor Checkboxes & Wall Panel Badges
  '#chk-plants': { vi: 'Cây xanh & tường cây', en: 'Plants & Green Wall' },
  '#chk-carpet': { vi: 'Thảm trải sàn VIP', en: 'VIP Floor Rug' },
  '#chk-lounge': { vi: 'Sofa tiếp khách & bàn trà', en: 'Lounge Sofa & Coffee Table' },
  '#chk-wall-art': { vi: 'Tranh nghệ thuật treo tường', en: 'Framed Wall Art' },
  '#chk-ambient-strips': { vi: 'Đèn LED viền trần', en: 'Ceiling LED Strips' },
  '#chk-bubbles': { vi: 'Bong bóng thoại 3D', en: '3D Speech Bubbles' },
  '#wp-text-0': { vi: '01 Trái', en: '01 Left' },
  '#wp-text-1': { vi: '02 Phải', en: '02 Right' },
  '#wp-text-2': { vi: '03 Sau-T', en: '03 Back-L' },
  '#wp-text-3': { vi: '04 Giữa', en: '04 Center' },
  '#wp-text-4': { vi: '05 Sau-P', en: '05 Back-R' },

  // Settings Tab 3: Equipment Checkboxes
  '#chk-glass': { vi: 'Vách kính phòng ban', en: 'Glass Dept Partitions' },
  '#chk-server-rack': { vi: 'Tủ Rack Server AI', en: 'AI Server Rack' },
  '#chk-coffee-bar': { vi: 'Quầy Coffee Bar', en: 'Coffee Bar' },
  '#chk-cctv': { vi: '4 Camera CCTV trần', en: '4 Ceiling CCTV Cameras' },
  '#chk-flycam': { vi: 'Flycam tuần tra', en: 'Patrol Flycam' },
  '#chk-lockers': { vi: 'Tủ đồ Locker', en: 'Staff Lockers' },
  '#chk-clocks': { vi: '3 Đồng hồ thế giới', en: '3 World Clocks' },
  '#chk-autowalk': { vi: 'MRT tự đi giao việc', en: 'Auto-Walking Leader MRT' },

  // Settings Tab 4: Meeting Layout Checkboxes
  '#chk-meeting-props': { vi: 'Laptop, Micro & Hologram họp', en: 'Laptops, Mics & Hologram' },
  '#chk-auto-meeting-board': { vi: 'Tự chuyển Bảng VH sang Họp', en: 'Auto-Switch LED to Meeting' },
  '#chk-auto-focus-layout': { vi: 'Tự xoay camera khi đổi bố trí', en: 'Auto-Focus Camera on Switch' },

  // Settings Tab 5: Ops Board Color Cards & Checkboxes
  '#chk-ops-custom-colors': { vi: 'Dùng bảng màu LED tự chọn', en: 'Use Custom LED Palette' },
  '#col-ops-bg': { vi: 'Nền LED', en: 'LED Background' },
  '#col-ops-accent': { vi: 'Màu nhấn LED', en: 'LED Accent' },
  '#col-ops-text': { vi: 'Màu chữ LED', en: 'LED Text' },
  '#col-ops-frame': { vi: 'Viền khung 3D', en: '3D Frame Trim' },
  '#chk-ops-brandsign': { vi: 'Hiện biển tên phía trên', en: 'Show Top Brand Sign' },
  '#chk-ops-clock': { vi: 'Đồng hồ số trên LED', en: 'Digital Clock on LED' },
  '#chk-ops-marquee': { vi: 'Chữ chạy dưới đáy', en: 'Bottom Marquee Ticker' },
  '#chk-ops-left': { vi: 'Màn hình LED Trái', en: 'Left LED Panel' },
  '#chk-ops-right': { vi: 'Màn hình LED Phải', en: 'Right LED Panel' },
  '#chk-ops-radar': { vi: 'Radar 6 bộ phận', en: '6-Dept Radar' },
  '#chk-ops-aifeed': { vi: 'Luồng trao đổi AI', en: 'AI Comms Feed' },
  '#chk-ops-deptgrid': { vi: '6 Thẻ phòng ban', en: '6 Dept Cards' },

  // Voice Window Checkboxes
  '#chk-voice-supreme': { vi: 'Tự đọc lệnh Chỉ đạo Tối Cao', en: 'Auto-Speak Executive Orders' },
  '#chk-voice-agent': { vi: 'Tự đọc câu trả lời AI Agent', en: 'Auto-Speak Agent Replies' },
  '#chk-voice-stage': { vi: 'Tự báo cáo khi chuyển giai đoạn SDLC', en: 'Auto-Announce SDLC Transitions' },

  // Report Window Checkboxes
  '#chk-rep-kpi': { vi: 'Chỉ số KPI', en: 'KPI Metrics' },
  '#chk-rep-stages': { vi: '6 Phòng ban', en: '6 Departments' },
  '#chk-rep-agents': { vi: 'AI Agents', en: 'AI Agents' },
  '#chk-rep-outputs': { vi: 'Build & Log', en: 'Build & Logs' },
  '#chk-rep-memo': { vi: 'Ghi chú sếp', en: 'Executive Notes' },
};

const PREFIX_TEXT_MAP = [
  {
    selector: '#set-opacity',
    closest: 'label',
    target: '.field-label',
    prefix: { vi: 'Độ mờ nền kính HUD: ', en: 'HUD Glass Opacity: ' },
  },
  {
    selector: '#ops-cfg-brightness',
    closest: 'label',
    target: '.field-label',
    prefix: { vi: 'Độ sáng LED: ', en: 'LED Brightness: ' },
  },
  {
    selector: '#voice-speed',
    closest: 'label',
    target: '.field-label',
    prefix: { vi: 'Tốc độ đọc: ', en: 'Speech Speed: ' },
  },
  {
    selector: '#rep-cfg-opacity',
    closest: 'label',
    target: '.field-label',
    prefix: { vi: 'Độ mờ nền báo cáo: ', en: 'Report Opacity: ' },
  },
  {
    selector: '#aim-model-count',
    closest: '.field-label',
    target: null,
    prefix: { vi: 'So sánh nhanh Model AI (', en: 'Compare AI Models (' },
    suffix: { vi: ' model)', en: ' models)' },
  },
];

function detectInitialLang() {
  if (typeof window !== 'undefined') {
    try {
      const param = new URLSearchParams(window.location.search).get('lang');
      if (SUPPORTED_LANGS.includes(param)) {
        localStorage.setItem(LANG_STORAGE_KEY, param);
        return param;
      }
    } catch {
      // Ignore query parse error
    }
  }
  if (typeof localStorage !== 'undefined') {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (SUPPORTED_LANGS.includes(saved)) return saved;
    } catch {
      // Ignore storage error
    }
  }
  if (typeof navigator !== 'undefined' && navigator.language) {
    const nav = navigator.language.toLowerCase().slice(0, 2);
    return SUPPORTED_LANGS.includes(nav) ? nav : 'en';
  }
  return 'vi';
}

let activeLang = detectInitialLang();

export function getWebLang() {
  return activeLang;
}

// "isEnglish" = đang không dùng tiếng Việt: các ngôn ngữ khác tạm dùng văn bản động bằng English.
export function isEnglish() {
  return activeLang !== 'vi';
}

export function tr(viText, enText) {
  if (activeLang === 'vi') return viText;
  if (activeLang === 'en') return enText;
  return activePack?.tr?.[enText] || activePack?.tr?.[viText] || enText;
}

export function getDeptShortLabel(idx) {
  const item = DEPT_LABELS[idx];
  if (!item) return `Dept ${idx + 1}`;
  if (activeLang === 'vi') return item.shortVi;
  return activePack?.dept?.[idx]?.short || item.shortEn;
}

export function getDeptFullLabel(idx) {
  const item = DEPT_LABELS[idx];
  if (!item) return `Department ${idx + 1}`;
  if (activeLang === 'vi') return item.fullVi;
  return activePack?.dept?.[idx]?.full || item.fullEn;
}

export function initWebI18n({ toggleBtnEl, onLangChange } = {}) {
  const builtin = (l) => l === 'vi' || l === 'en';
  const pick = (dict, section, selector) => (builtin(activeLang) ? dict?.[activeLang] : (activePack?.[section]?.[selector] ?? dict?.en));

  function applyDomTranslations() {
    if (typeof document === 'undefined') return;
    document.documentElement.lang = activeLang;
    document.title = activeLang === 'vi'
      ? 'MRT SOFT HUB — Phòng Điều Hành Công Ty Phần Mềm 3D'
      : (builtin(activeLang) ? 'MRT SOFT HUB — Interactive 3D AI Software Command Center' : (activePack?.title || 'MRT SOFT HUB — Interactive 3D AI Software Command Center'));

    for (const [selector, dict] of Object.entries(TEXT_MAP)) {
      const el = document.querySelector(selector);
      const v = pick(dict, 'text', selector);
      if (el && v) el.textContent = v;
    }

    for (const [selector, dict] of Object.entries(PLACEHOLDER_MAP)) {
      const el = document.querySelector(selector);
      const v = pick(dict, 'placeholder', selector);
      if (el && v) el.placeholder = v;
    }

    for (const [selector, dict] of Object.entries(INPUT_LABEL_SPAN_MAP)) {
      const span = document.querySelector(selector)?.closest('label')?.querySelector('span');
      const v = pick(dict, 'label', selector);
      if (span && v) span.textContent = v;
    }

    PREFIX_TEXT_MAP.forEach((spec, i) => {
      const baseEl = document.querySelector(spec.selector)?.closest(spec.closest);
      const labelEl = spec.target ? baseEl?.querySelector(spec.target) : baseEl;
      if (!labelEl) return;
      const pre = builtin(activeLang) ? spec.prefix?.[activeLang] : (activePack?.prefix?.[i]?.prefix ?? spec.prefix?.en);
      const suf = builtin(activeLang) ? spec.suffix?.[activeLang] : (activePack?.prefix?.[i]?.suffix ?? spec.suffix?.en);
      if (pre && labelEl.firstChild && labelEl.firstChild.nodeType === 3) labelEl.firstChild.nodeValue = pre;
      if (suf && labelEl.lastChild && labelEl.lastChild.nodeType === 3) labelEl.lastChild.nodeValue = suf;
    });

    const qButtons = Array.from(document.querySelectorAll('.quick-q-btn[data-q]'));
    qButtons.forEach((btn, idx) => {
      const row = QUICK_Q_I18N[idx];
      if (!row) return;
      btn.textContent = activeLang === 'vi' ? row.viLabel : (builtin(activeLang) ? row.enLabel : (activePack?.quick?.[idx]?.label || row.enLabel));
      btn.dataset.q = activeLang === 'vi' ? row.viQ : row.enQ; // câu hỏi gửi cho agent giữ vi/en để bộ trả lời hiểu
    });

    const voiceTestEl = document.querySelector('#voice-test-input');
    const VOICE_SAMPLE_VI = 'Xin chào sếp! Phòng điều hành MRT SOFT HUB đã kết nối thành công với CIT Voice Studio.';
    const VOICE_SAMPLE_EN = 'Hello Boss! MRT SOFT HUB Command Center is connected and ready to speak.';
    const knownSamples = new Set([VOICE_SAMPLE_VI, VOICE_SAMPLE_EN, ...Object.values(packCache).map((p) => p.voiceSample)]);
    if (voiceTestEl && knownSamples.has(voiceTestEl.value)) {
      voiceTestEl.value = activeLang === 'vi' ? VOICE_SAMPLE_VI : (builtin(activeLang) ? VOICE_SAMPLE_EN : (activePack?.voiceSample || VOICE_SAMPLE_EN));
    }

    if (toggleBtnEl) {
      toggleBtnEl.textContent = LANG_SHORT[activeLang] || activeLang.toUpperCase();
      toggleBtnEl.title = (LANG_NAMES[activeLang] || activeLang) + ' ▾';
    }
  }

  async function setLang(nextLang) {
    const next = SUPPORTED_LANGS.includes(nextLang) ? nextLang : 'vi';
    activePack = await loadPack(next).catch(() => null);
    activeLang = next;
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(LANG_STORAGE_KEY, activeLang);
      } catch {
        // Ignore storage errors
      }
    }
    applyDomTranslations();
    onLangChange?.(activeLang);
  }

  // Menu chọn ngôn ngữ (10 ngôn ngữ)
  let menuEl = null;
  function closeMenu() {
    menuEl?.remove();
    menuEl = null;
  }
  function openMenu() {
    closeMenu();
    if (!toggleBtnEl) return;
    menuEl = document.createElement('div');
    menuEl.className = 'lang-menu';
    menuEl.setAttribute('role', 'menu');
    menuEl.innerHTML = SUPPORTED_LANGS.map((l) => `<button type="button" role="menuitem" data-lang="${l}"${l === activeLang ? ' class="on"' : ''}>${LANG_NAMES[l]}</button>`).join('');
    const r = toggleBtnEl.getBoundingClientRect();
    menuEl.style.top = r.bottom + 6 + 'px';
    menuEl.style.right = Math.max(8, window.innerWidth - r.right) + 'px';
    menuEl.addEventListener('click', (e) => {
      const b = e.target.closest('[data-lang]');
      if (b) {
        closeMenu();
        setLang(b.dataset.lang);
      }
    });
    document.body.appendChild(menuEl);
  }
  toggleBtnEl?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (menuEl) closeMenu();
    else openMenu();
  });
  document.addEventListener('click', (e) => {
    if (menuEl && !menuEl.contains(e.target)) closeMenu();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuEl) closeMenu();
  });

  // Ngôn ngữ đã lưu thuộc nhóm "gói" → nạp gói rồi áp dụng
  if (!builtin(activeLang)) {
    loadPack(activeLang).then((p) => {
      activePack = p;
      applyDomTranslations();
      onLangChange?.(activeLang);
    }).catch(() => {});
  }
  applyDomTranslations();

  return {
    getLang: () => activeLang,
    setLang,
    applyDomTranslations,
  };
}
