const LANG_STORAGE_KEY = 'mrt_office_lang_v1';

const TEXT_MAP = {
  '#btn-header-supreme': { en: '★ Command', vi: '★ Chỉ đạo' },
  '#btn-open-studio': { en: '+ Project Studio', vi: '+ Nhập Yêu Cầu' },
  '.pipe-min-label': { en: '6-Stage Pipeline', vi: 'Quy trình 6 bước' },
  '.tab-btn[data-tab="create"]': { en: 'Create Project', vi: 'Tạo Dự Án' },
  '.tab-btn[data-tab="pipeline"]': { en: '6-Stage Flow', vi: 'Quy trình 6 Bước' },
  '.tab-btn[data-tab="agents"]': { en: 'AI Comms', vi: 'Trao đổi AI' },
  '.tab-btn[data-tab="factory"]': { en: 'Real Factory', vi: 'Xưởng Thật' },
  '#btn-sim-pause': { en: 'Pause', vi: 'Tạm dừng' },
  '#btn-warranty-ticket': { en: '+ Warranty Ticket', vi: '+ Ticket Bảo Hành' },
  '.ctrl-btn[data-preset="overview"] span': { en: 'Overview', vi: 'Toàn cảnh' },
  '.ctrl-btn[data-preset="led"] span': { en: 'LED Wall', vi: 'Màn hình LED' },
  '.ctrl-btn[data-preset="devs"] span': { en: 'Dev Desks', vi: 'Bàn Dev' },
  '.ctrl-btn[data-preset="top"] span': { en: 'Top View', vi: 'Trên cao' },
  '.ctrl-btn[data-preset="mrt"] span': { en: 'Leader MRT', vi: 'Leader MRT' },
  '#btn-supreme span': { en: '★ Command', vi: '★ Chỉ đạo' },
  '#btn-open-agents span': { en: 'AI Comms', vi: 'Trao đổi AI' },
  '#btn-toggle-ticker span': { en: '💬 Live Feed', vi: '💬 AI Comms' },
  '#btn-open-factory span': { en: 'Factory', vi: 'Xưởng Thật' },
  '#btn-voice span': { en: '🔊 Voice', vi: '🔊 Giọng nói' },
  '#btn-ai-models span': { en: '🧠 AI Models', vi: '🧠 Model AI' },
  '#btn-report span': { en: '📊 Report', vi: '📊 Báo cáo' },
  '#btn-flycam span': { en: 'Flycam', vi: 'Flycam' },
  '#btn-follow span': { en: 'Follow Stage', vi: 'Theo dõi' },
  '#btn-orbit span': { en: 'Orbit', vi: 'Xoay' },
  '#btn-settings span': { en: '⚙ Customize', vi: '⚙ Giao diện' },
  '#btn-ops-board span': { en: '📺 Ops Board', vi: '📺 Bảng VH' },
  '#btn-zoom-screen span': { en: '🔍 HD Zoom', vi: '🔍 Zoom màn hình' },
  '#btn-reset span': { en: 'Reset', vi: 'Đặt lại' },
  '#btn-back-overview': { en: 'Back to Overview (ESC)', vi: 'Quay lại toàn cảnh (ESC)' },
  '#btn-inspector-yt': { en: '▶ YouTube Mini', vi: '▶ Giải trí YouTube Mini' },
  '#btn-inspector-zoom': { en: '🔍 HD Zoom', vi: '🔍 Phóng to HD' },
  '.supreme-title': { en: 'Executive Command Prompt', vi: 'Lệnh Chỉ Đạo Trực Tiếp' },
  '.supreme-exec-btn': { en: '⚡ EXECUTE COMMAND (Ctrl+Enter)', vi: '⚡ THỰC THI LỆNH TỐI CAO (Ctrl+Enter)' },
  '.settings-title': { en: '3D Office & Interface Customizer', vi: 'Tùy chỉnh Giao diện & 3D' },
  '.aim-title': { en: 'AI Model Selector & Optimizer', vi: 'Tùy chọn & Đề xuất Tối ưu' },
};

export function initOfficeI18n({ toggleBtnEl, onLangChange } = {}) {
  let currentLang = 'en';
  if (typeof localStorage !== 'undefined') {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'vi' || saved === 'en') {
      currentLang = saved;
    }
  }

  function applyDomTranslations() {
    if (typeof document === 'undefined') return;
    document.documentElement.lang = currentLang;
    for (const [selector, dict] of Object.entries(TEXT_MAP)) {
      const el = document.querySelector(selector);
      if (el && dict[currentLang]) {
        el.textContent = dict[currentLang];
      }
    }
    if (toggleBtnEl) {
      toggleBtnEl.textContent = currentLang.toUpperCase();
      toggleBtnEl.title =
        currentLang === 'en'
          ? 'Language: English (click for Tiếng Việt)'
          : 'Ngôn ngữ: Tiếng Việt (bấm để chuyển English)';
    }
  }

  function setLang(nextLang) {
    currentLang = nextLang === 'vi' ? 'vi' : 'en';
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(LANG_STORAGE_KEY, currentLang);
      } catch {
        // Ignore storage errors
      }
    }
    applyDomTranslations();
    onLangChange?.(currentLang);
  }

  toggleBtnEl?.addEventListener('click', () => {
    setLang(currentLang === 'en' ? 'vi' : 'en');
  });

  applyDomTranslations();

  return {
    getLang: () => currentLang,
    setLang,
    applyDomTranslations,
  };
}
