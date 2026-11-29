const LANG_STORAGE_KEY = 'mrt_web_lang_v1';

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

  // Studio Drawer Tabs & Create Tab
  '.tab-btn[data-tab="create"]': { vi: 'Tạo Dự Án', en: 'Create Project' },
  '.tab-btn[data-tab="pipeline"]': { vi: 'Quy trình 6 Bước', en: '6-Stage Flow' },
  '.tab-btn[data-tab="agents"]': { vi: 'Trao đổi AI', en: 'AI Comms' },
  '.tab-btn[data-tab="factory"]': { vi: 'Xưởng Thật', en: 'Real Factory' },
  '#project-form .submit-btn': {
    vi: '⚡ Tạo Xưởng Thật & Chạy Quy Trình Công Ty',
    en: '⚡ Build Software & Run 6-Stage Flow',
  },
  '#btn-sim-pause': { vi: 'Tạm dừng', en: 'Pause' },
  '#btn-warranty-ticket': { vi: '+ Ticket Bảo Hành', en: '+ Warranty Ticket' },

  // AI Comms & Real Factory
  '#directive-form .send-btn': { vi: 'Gửi', en: 'Send' },
  '#btn-factory-local': { vi: '🖥 PC Local', en: '🖥 PC Local' },
  '#btn-factory-connect': { vi: 'Kết nối', en: 'Connect' },
  '#btn-factory-save-cloud': { vi: 'Lưu', en: 'Save' },
  '#btn-cloud-build-now': { vi: '☁ Build .APK/.EXE Cloud', en: '☁ Cloud Build .APK/.EXE' },
  '#btn-cloud-releases': { vi: '📦 Bản Cloud đã build', en: '📦 Cloud Releases' },
  '#btn-real-build': { vi: '⚡ Build Thật', en: '⚡ Build Now' },
  '#btn-open-folder': { vi: '📂 Mở Thư Mục', en: '📂 Open Folder' },
  '#btn-push-github': { vi: '🐙 Đẩy GitHub', en: '🐙 Push GitHub' },

  // Inspector & Modals
  '#btn-inspector-zoom': { vi: '🔍 Phóng to HD', en: '🔍 HD Zoom' },
  '#btn-inspector-yt': { vi: '▶ Giải trí YouTube Mini', en: '▶ YouTube Mini' },
  '#btn-back-overview': { vi: 'Quay lại toàn cảnh (ESC)', en: 'Back to Overview (ESC)' },
  '#btn-agent-run-task': { vi: '⚡ Chạy nhiệm vụ AI & Đọc', en: '⚡ Run AI Task & Speak' },
  '#agent-chat-form .send-btn': { vi: 'Hỏi', en: 'Ask' },

  // Supreme Window
  '.supreme-badge': { vi: '★ QUYỀN CAO NHẤT', en: '★ EXECUTIVE' },
  '.supreme-title': { vi: 'Lệnh Chỉ Đạo Trực Tiếp', en: 'Executive Command Prompt' },
  '.supreme-exec-btn': { vi: '⚡ THỰC THI LỆNH TỐI CAO (Ctrl+Enter)', en: '⚡ EXECUTE COMMAND (Ctrl+Enter)' },

  // Settings / Customizer
  '.settings-badge': { vi: '⚙ HỆ THỐNG', en: '⚙ SYSTEM' },
  '.settings-title': { vi: 'Tùy chỉnh Giao diện & 3D', en: '3D Office & Interface Customizer' },
  '.set-tab-btn[data-set-tab="colors"]': { vi: '🎨 Màu sắc', en: '🎨 Theme & Mode' },
  '.set-tab-btn[data-set-tab="decor"]': { vi: '🪴 Trang trí', en: '🪴 Decor & Panels' },
  '.set-tab-btn[data-set-tab="equip"]': { vi: '🖥 Thiết bị', en: '🖥 Equipment' },
  '.set-tab-btn[data-set-tab="layout"]': { vi: '🪑 Bàn họp', en: '🪑 Layout' },
  '.set-tab-btn[data-set-tab="opsboard"]': { vi: '📺 Bảng VH', en: '📺 Ops Board' },
  '.set-theme-btn[data-hub-mode="software"]': { vi: '🏢 Công ty Phần mềm', en: '🏢 Software Hub' },
  '.set-theme-btn[data-hub-mode="space"]': { vi: '🚀 Trung tâm Vũ trụ', en: '🚀 Space Command' },

  // AI Models Window
  '.aim-badge': { vi: '🧠 MODEL AI', en: '🧠 AI MODELS' },
  '.aim-title': { vi: 'Tùy chọn & Đề xuất Tối ưu', en: 'AI Model Selector & Optimizer' },
  '.set-tab-btn[data-aim-tab="optimal"]': { vi: '★ Đề xuất tối ưu', en: '★ Optimal Picks' },
  '.set-tab-btn[data-aim-tab="depts"]': { vi: '🏢 Theo phòng', en: '🏢 By Dept' },
  '.set-tab-btn[data-aim-tab="catalog"]': { vi: '📋 Danh sách Model & 19 AI', en: '📋 Catalog & 19 AI' },
  '#btn-aim-apply-all': { vi: 'Áp dụng cả 19', en: 'Apply All 19' },
  '#btn-aim-add-model': { vi: '+ Thêm', en: '+ Add' },
  '#btn-aim-reset': { vi: '↺ Khôi phục mặc định', en: '↺ Reset Defaults' },

  // Report Window
  '.report-badge': { vi: '📊 BÁO CÁO', en: '📊 REPORT' },
  '#btn-rep-customize': { vi: '⚙ Tùy chỉnh', en: '⚙ Customize' },
  '#btn-rep-speak': { vi: '🔊 Đọc báo cáo', en: '🔊 Read Report' },
  '#btn-rep-export': { vi: '⬇ Xuất .MD', en: '⬇ Export .MD' },

  // Voice & YouTube & Zoom
  '#btn-voice-speak': { vi: '🔊 Đọc ngay', en: '🔊 Speak Now' },
  '#btn-voice-cancel': { vi: '■ Dừng', en: '■ Stop' },
  '#btn-voice-convo': { vi: '🎙 Đọc hội thoại nhóm', en: '🎙 Team Dialogue' },
  '#btn-toast-open-folder': { vi: '📂 Mở thư mục', en: '📂 Open Folder' },
  '#btn-toast-open-factory': { vi: '⚙ Mở Xưởng Thật', en: '⚙ Open Factory' },
  '#btn-zoom-fit': { vi: 'Vừa khung', en: 'Fit' },
  '#btn-zoom-snapshot': { vi: '📷 Lưu ảnh', en: '📷 Snapshot' },

  // Bottom Control Dock
  '.ctrl-min-label': { vi: 'Điều khiển', en: 'Controls' },
  '.ctrl-btn[data-preset="overview"] span': { vi: 'Toàn cảnh', en: 'Overview' },
  '.ctrl-btn[data-preset="led"] span': { vi: 'Màn hình LED', en: 'LED Wall' },
  '.ctrl-btn[data-preset="devs"] span': { vi: 'Bàn Dev', en: 'Dev Desks' },
  '.ctrl-btn[data-preset="top"] span': { vi: 'Trên cao', en: 'Top View' },
  '.ctrl-btn[data-preset="mrt"] span': { vi: 'Leader MRT', en: 'Leader MRT' },
  '#btn-supreme span': { vi: '★ Chỉ đạo', en: '★ Command' },
  '#btn-open-agents span': { vi: 'Trao đổi AI', en: 'AI Comms' },
  '#btn-toggle-ticker span': { vi: '💬 AI Comms', en: '💬 Live Feed' },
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
    en: 'Enter any command... (e.g., Build Android + Windows POS app, switch to Build 4x, enable Night mode, Space mode, Flycam...)',
  },
  '#factory-cloud-token': {
    vi: 'GitHub Token (bấm 🔑 Tạo Token → Generate → dán vào đây)',
    en: 'GitHub Token (click 🔑 Create Token → Generate → paste here)',
  },
};

function detectInitialLang() {
  if (typeof window !== 'undefined') {
    try {
      const param = new URLSearchParams(window.location.search).get('lang');
      if (param === 'en' || param === 'vi') {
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
      if (saved === 'en' || saved === 'vi') return saved;
    } catch {
      // Ignore storage error
    }
  }
  if (typeof navigator !== 'undefined' && navigator.language) {
    return navigator.language.toLowerCase().startsWith('vi') ? 'vi' : 'en';
  }
  return 'vi';
}

let activeLang = detectInitialLang();

export function getWebLang() {
  return activeLang;
}

export function isEnglish() {
  return activeLang === 'en';
}

export function tr(viText, enText) {
  return activeLang === 'en' ? enText : viText;
}

export function getDeptShortLabel(idx) {
  const item = DEPT_LABELS[idx];
  if (!item) return `Dept ${idx + 1}`;
  return activeLang === 'en' ? item.shortEn : item.shortVi;
}

export function getDeptFullLabel(idx) {
  const item = DEPT_LABELS[idx];
  if (!item) return `Department ${idx + 1}`;
  return activeLang === 'en' ? item.fullEn : item.fullVi;
}

export function initWebI18n({ toggleBtnEl, onLangChange } = {}) {
  function applyDomTranslations() {
    if (typeof document === 'undefined') return;
    document.documentElement.lang = activeLang;
    document.title =
      activeLang === 'en'
        ? 'MRT SOFT HUB — Interactive 3D AI Software Command Center'
        : 'MRT SOFT HUB — Phòng Điều Hành Công Ty Phần Mềm 3D';

    for (const [selector, dict] of Object.entries(TEXT_MAP)) {
      const el = document.querySelector(selector);
      if (el && dict[activeLang]) {
        el.textContent = dict[activeLang];
      }
    }

    for (const [selector, dict] of Object.entries(PLACEHOLDER_MAP)) {
      const el = document.querySelector(selector);
      if (el && dict[activeLang]) {
        el.placeholder = dict[activeLang];
      }
    }

    if (toggleBtnEl) {
      toggleBtnEl.textContent = activeLang.toUpperCase();
      toggleBtnEl.title =
        activeLang === 'en'
          ? 'Language: English (click to switch to Tiếng Việt)'
          : 'Ngôn ngữ: Tiếng Việt (bấm để chuyển sang English)';
    }
  }

  function setLang(nextLang) {
    activeLang = nextLang === 'en' ? 'en' : 'vi';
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

  toggleBtnEl?.addEventListener('click', () => {
    setLang(activeLang === 'en' ? 'vi' : 'en');
  });

  applyDomTranslations();

  return {
    getLang: () => activeLang,
    setLang,
    applyDomTranslations,
  };
}
