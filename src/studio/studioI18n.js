// Full-page Studio 10-language i18n helper (synced with mrt_web_lang_v1)
const LANG_KEY = 'mrt_web_lang_v1';
export const STUDIO_LANGS = [
  { id: 'vi', label: 'Tiếng Việt' },
  { id: 'en', label: 'English' },
  { id: 'zh', label: '中文' },
  { id: 'ja', label: '日本語' },
  { id: 'ko', label: '한국어' },
  { id: 'th', label: 'ไทย' },
  { id: 'id', label: 'Bahasa Indonesia' },
  { id: 'fr', label: 'Français' },
  { id: 'de', label: 'Deutsch' },
  { id: 'es', label: 'Español' },
];

const SELECTOR_DICT = {
  '.st-brand span': {
    vi: 'Build theo prompt • dán prompt từ AI', en: 'Prompt builder • paste AI briefs', zh: '提示词构建 • 粘贴 AI 需求',
    ja: 'プロンプト構築 • AI 指示貼付', ko: '프롬프트 빌드 • AI 브리프', th: 'สร้างจากพรอมต์ • วางจาก AI',
    id: 'Bangun dari prompt • tempel AI', fr: 'Builder par prompt • coller IA', de: 'Prompt-Builder • KI-Briefing', es: 'Constructor por prompt • IA',
  },
  'label[for="proj-sel"]': { vi: 'Dự án', en: 'Project', zh: '项目', ja: 'プロジェクト', ko: '프로젝트', th: 'โปรเจกต์', id: 'Proyek', fr: 'Projet', de: 'Projekt', es: 'Proyecto' },
  '.st-top-right a.st-btn': {
    vi: '🏢 Phòng điều hành', en: '🏢 Command Center', zh: '🏢 指挥中心', ja: '🏢 指令室', ko: '🏢 관제실',
    th: '🏢 ศูนย์ควบคุม', id: '🏢 Ruang Kontrol', fr: '🏢 Centre de Contrôle', de: '🏢 Kommandozentrale', es: '🏢 Centro de Control',
  },
  '[data-mode="agent"]': { vi: '💬 Nhắn AI Agent', en: '💬 Message AI Agent', zh: '💬 联系 AI 智能体', ja: '💬 AI に指示', ko: '💬 AI 에이전트', th: '💬 สั่ง AI เอเจนต์', id: '💬 Pesan Agen AI', fr: '💬 Agent IA', de: '💬 KI-Agent', es: '💬 Agente IA' },
  '[data-mode="paste"]': { vi: '📋 Dán prompt từ AI', en: '📋 Paste AI Prompt', zh: '📋 粘贴 AI 提示词', ja: '📋 AI プロンプト貼付', ko: '📋 AI 프롬프트 붙여넣기', th: '📋 วางพรอมต์ AI', id: '📋 Tempel Prompt AI', fr: '📋 Coller Prompt IA', de: '📋 KI-Prompt einfügen', es: '📋 Pegar Prompt IA' },
  '[data-mode="new"]': { vi: '🆕 Tạo app mới', en: '🆕 New App', zh: '🆕 新建应用', ja: '🆕 新規アプリ', ko: '🆕 새 앱 만들기', th: '🆕 สร้างแอปใหม่', id: '🆕 Aplikasi Baru', fr: '🆕 Nouvelle App', de: '🆕 Neue App', es: '🆕 Nueva App' },
  'label[for="agent-sel"]': { vi: 'Gửi tới AI Agent', en: 'Send to AI Agent', zh: '发送给 AI 智能体', ja: '送信先 AI エージェント', ko: '대상 AI 에이전트', th: 'ส่งถึง AI เอเจนต์', id: 'Kirim ke Agen AI', fr: 'Envoyer à l’Agent IA', de: 'An KI-Agent senden', es: 'Enviar al Agente IA' },
  '#btn-agent-send': { vi: 'Gửi cho agent ▶', en: 'Send to Agent ▶', zh: '发送给智能体 ▶', ja: 'エージェントへ送信 ▶', ko: '에이전트에게 전송 ▶', th: 'ส่งให้เอเจนต์ ▶', id: 'Kirim ke Agen ▶', fr: 'Envoyer à l’Agent ▶', de: 'An Agent senden ▶', es: 'Enviar al Agente ▶' },
  '#btn-paste': { vi: '📥 Dán từ clipboard', en: '📥 Paste from Clipboard', zh: '📥 从剪贴板粘贴', ja: '📥 クリップボード貼付', ko: '📥 클립보드 붙여넣기', th: '📥 วางจากคลิปบอร์ด', id: '📥 Tempel Clipboard', fr: '📥 Coller', de: '📥 Einfügen', es: '📥 Pegar' },
  '#btn-paste-apply': { vi: 'Áp dụng prompt ▶', en: 'Apply Prompt ▶', zh: '应用提示词 ▶', ja: 'プロンプト適用 ▶', ko: '프롬프트 적용 ▶', th: 'ใช้พรอมต์ ▶', id: 'Terapkan Prompt ▶', fr: 'Appliquer Prompt ▶', de: 'Prompt anwenden ▶', es: 'Aplicar Prompt ▶' },
  '#btn-new-create': { vi: 'Tạo & dựng giao diện ▶', en: 'Create & Build UI ▶', zh: '创建并构建界面 ▶', ja: '作成＆UI構築 ▶', ko: '생성 및 UI 빌드 ▶', th: 'สร้างและขึ้น UI ▶', id: 'Buat & Bangun UI ▶', fr: 'Créer & Construire UI ▶', de: 'Erstellen & UI bauen ▶', es: 'Crear y Construir UI ▶' },
  '[data-dev="both"]': { vi: '⇄ Song song', en: '⇄ Side-by-Side', zh: '⇄ 并排', ja: '⇄ 並列', ko: '⇄ 나란히', th: '⇄ คู่กัน', id: '⇄ Berdampingan', fr: '⇄ Côte à côte', de: '⇄ Nebeneinander', es: '⇄ Lado a lado' },
  '[data-view="design"]': { vi: '🎨 Giao diện', en: '🎨 Design UI', zh: '🎨 界面设计', ja: '🎨 デザイン UI', ko: '🎨 디자인 UI', th: '🎨 ออกแบบ UI', id: '🎨 Desain UI', fr: '🎨 Design UI', de: '🎨 Design-UI', es: '🎨 Diseño UI' },
  '#win-title': { vi: 'Windows • bản mô phỏng', en: 'Windows • Live Mockup', zh: 'Windows • 实时原型', ja: 'Windows • モックアップ', ko: 'Windows • 목업', th: 'Windows • ม็อกอัป', id: 'Windows • Mockup', fr: 'Windows • Maquette', de: 'Windows • Mockup', es: 'Windows • Maqueta' },
  '#empty b': { vi: 'Studio sẵn sàng', en: 'Studio Ready', zh: '工作室就绪', ja: 'スタジオ準備完了', ko: '스튜디오 준비됨', th: 'สตูดิโอพร้อมใช้งาน', id: 'Studio Siap', fr: 'Studio Prêt', de: 'Studio Bereit', es: 'Studio Listo' },
  '#empty p': {
    vi: 'Gõ prompt, dán brief từ AI, hoặc tạo app mới — giao diện sẽ hiện ngay tại đây.',
    en: 'Type a prompt, paste an AI brief, or create a new app — the UI renders live here.',
    zh: '输入提示词、粘贴 AI 需求或创建新应用，界面将在此实时呈现。',
    ja: 'プロンプト入力や新規作成で、ここに UI がリアルタイム表示されます。',
    ko: '프롬프트를 입력하거나 새 앱을 만들면 여기에 UI가 즉시 표시됩니다.',
    th: 'พิมพ์พรอมต์หรือสร้างแอปใหม่ หน้าจอจะแสดงที่นี่ทันที',
    id: 'Ketik prompt atau buat aplikasi baru — UI tampil langsung di sini.',
    fr: 'Saisissez un prompt ou créez une app — l’interface s’affiche ici.',
    de: 'Prompt eingeben oder neue App erstellen — die UI erscheint hier live.',
    es: 'Escribe un prompt o crea una app — la interfaz aparece aquí.',
  },
  '.st-right .st-card:nth-child(1) .st-sec-title': { vi: 'Phân tích AI', en: 'AI Analysis', zh: 'AI 分析', ja: 'AI 分析', ko: 'AI 분석', th: 'การวิเคราะห์ AI', id: 'Analisis AI', fr: 'Analyse IA', de: 'KI-Analyse', es: 'Análisis IA' },
  '.st-right .st-card:nth-child(2) .st-sec-title': { vi: 'Yêu cầu → màn hình', en: 'Requirements → Screens', zh: '需求 → 界面', ja: '要件 → 画面', ko: '요구사항 → 화면', th: 'ความต้องการ → หน้าจอ', id: 'Kebutuhan → Layar', fr: 'Exigences → Écrans', de: 'Anforderungen → Screens', es: 'Requisitos → Pantallas' },
  '.st-right .st-card:nth-child(3) .st-sec-title': { vi: 'Chỉ thị đã giao cho Agent', en: 'Agent Directives', zh: '已下达给智能体的指令', ja: 'エージェントへの指示', ko: '에이전트 지시 내역', th: 'คำสั่งที่มอบให้ AI', id: 'Arahan Agen', fr: 'Directives Agent', de: 'Agent-Anweisungen', es: 'Directivas Agente' },
  '.st-right .st-card:nth-child(4) .st-sec-title': { vi: 'Build & bàn giao', en: 'Build & Handoff', zh: '构建与交付', ja: 'ビルド＆引き継ぎ', ko: '빌드 및 전달', th: 'บิลด์และส่งมอบ', id: 'Build & Serah Terima', fr: 'Compilation & Livraison', de: 'Build & Übergabe', es: 'Compilar y Entregar' },
  '#btn-build': { vi: '🔨 Đồng bộ vào mã nguồn & Build thật', en: '🔨 Sync to Source & Build', zh: '🔨 同步源码并构建', ja: '🔨 ソース同期＆ビルド', ko: '🔨 소스 동기화 및 빌드', th: '🔨 ซิงค์โค้ดและบิลด์จริง', id: '🔨 Sinkronkan & Build', fr: '🔨 Synchroniser & Compiler', de: '🔨 Synchronisieren & Bauen', es: '🔨 Sincronizar y Compilar' },
  '#btn-copy-brief': { vi: '📋 Copy brief Antigravity', en: '📋 Copy Antigravity Brief', zh: '📋 复制 Antigravity 简报', ja: '📋 Antigravity 指示書コピー', ko: '📋 Antigravity 브리프 복사', th: '📋 คัดลอกบรีฟ Antigravity', id: '📋 Salin Brief Antigravity', fr: '📋 Copier Brief Antigravity', de: '📋 Brief kopieren', es: '📋 Copiar Brief' },
  '#btn-agy': { vi: '🚀 Mở Antigravity', en: '🚀 Open Antigravity', zh: '🚀 打开 Antigravity', ja: '🚀 Antigravity を開く', ko: '🚀 Antigravity 열기', th: '🚀 เปิด Antigravity', id: '🚀 Buka Antigravity', fr: '🚀 Ouvrir Antigravity', de: '🚀 Antigravity öffnen', es: '🚀 Abrir Antigravity' },
  '#as-send': { vi: 'Gửi ▶', en: 'Send ▶', zh: '发送 ▶', ja: '送信 ▶', ko: '전송 ▶', th: 'ส่ง ▶', id: 'Kirim ▶', fr: 'Envoyer ▶', de: 'Senden ▶', es: 'Enviar ▶' },
};

const PH_DICT = {
  '#agent-text': {
    vi: 'Gõ yêu cầu chỉnh sửa hoặc tùy biến…', en: 'Type UI edit or customization prompt…', zh: '输入界面修改或自定义需求…',
    ja: 'UI 修正やカスタマイズ指示を入力…', ko: 'UI 수정 또는 커스텀 요청 입력…', th: 'พิมพ์คำสั่งแก้ไขหรือปรับแต่ง…',
    id: 'Ketik perintah ubah UI atau kustomisasi…', fr: 'Saisissez une modification UI…', de: 'UI-Änderung eingeben…', es: 'Escribe cambios de UI…',
  },
  '#paste-text': {
    vi: 'Dán prompt từ AI vào đây…', en: 'Paste AI prompt here…', zh: '将 AI 提示词粘贴到此处…',
    ja: 'AI プロンプトをここに貼付…', ko: 'AI 프롬프트를 여기에 붙여넣기…', th: 'วางพรอมต์จาก AI ที่นี่…',
    id: 'Tempel prompt AI di sini…', fr: 'Collez le prompt IA ici…', de: 'KI-Prompt hier einfügen…', es: 'Pega el prompt aquí…',
  },
  '#as-input': {
    vi: 'Nhắn cho Gemini… (Enter để gửi, Shift+Enter xuống dòng)', en: 'Message AI… (Enter to send, Shift+Enter newline)',
    zh: '给 AI 发消息… (Enter 发送，Shift+Enter 换行)', ja: 'AI にメッセージ… (Enter で送信)', ko: 'AI에게 메시지… (Enter 전송)',
    th: 'ส่งข้อความถึง AI… (Enter เพื่อส่ง)', id: 'Pesan ke AI… (Enter kirim)', fr: 'Message à l’IA… (Entrée envoyer)',
    de: 'Nachricht an KI… (Enter senden)', es: 'Mensaje a IA… (Enter enviar)',
  },
};

export function getStudioLang() {
  try {
    const q = new URLSearchParams(location.search).get('lang');
    if (q && STUDIO_LANGS.some((l) => l.id === q)) return q;
    const saved = localStorage.getItem(LANG_KEY);
    if (saved && STUDIO_LANGS.some((l) => l.id === saved)) return saved;
  } catch { /* ignore */ }
  return 'vi';
}

export function setStudioLang(lang) {
  try { localStorage.setItem(LANG_KEY, lang); } catch { /* ignore */ }
  applyStudioI18n(lang);
}

export function stTr(viText, enText, lang = getStudioLang()) {
  if (lang === 'vi') return viText;
  return enText;
}

export function applyStudioI18n(lang = getStudioLang()) {
  document.documentElement.lang = lang;
  for (const [sel, map] of Object.entries(SELECTOR_DICT)) {
    const el = document.querySelector(sel);
    if (el && (map[lang] || map.en)) el.textContent = map[lang] || map.en;
  }
  for (const [sel, map] of Object.entries(PH_DICT)) {
    const el = document.querySelector(sel);
    if (el && (map[lang] || map.en)) el.placeholder = map[lang] || map.en;
  }
  const selEl = document.getElementById('studio-lang');
  if (selEl) selEl.value = lang;
}
