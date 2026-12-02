const STORAGE_KEY = 'mrt_agent_model_voice_v1';
const CUSTOM_MODELS_KEY = 'mrt_custom_ai_models_v1';

export const GEMINI_TTS_MODELS = [
  { id: 'gemini-2.5-flash-preview-tts', name: 'Gemini 2.5 Flash TTS (Nhanh)' },
  { id: 'gemini-2.5-pro-preview-tts', name: 'Gemini 2.5 Pro TTS (Cao cấp)' },
];

export const GEMINI_VOICE_CATALOG = [
  // 7 Female voices
  { id: 'Kore', name: 'Kore — Nữ (Mạnh mẽ, rõ nét)', gender: 'female' },
  { id: 'Aoede', name: 'Aoede — Nữ (Tự nhiên, truyền cảm)', gender: 'female' },
  { id: 'Leda', name: 'Leda — Nữ (Trẻ trung, năng lượng)', gender: 'female' },
  { id: 'Zephyr', name: 'Zephyr — Nữ (Trong trẻo, sáng)', gender: 'female' },
  { id: 'Autonoe', name: 'Autonoe — Nữ (Ấm áp, thân thiện)', gender: 'female' },
  { id: 'Callirrhoe', name: 'Callirrhoe — Nữ (Nhẹ nhàng, mượt)', gender: 'female' },
  { id: 'Despina', name: 'Despina — Nữ (Êm dịu, chuyên nghiệp)', gender: 'female' },
  // 12 Male voices
  { id: 'Charon', name: 'Charon — Nam (Trầm ấm, chuyên nghiệp)', gender: 'male' },
  { id: 'Puck', name: 'Puck — Nam (Năng động, hoạt bát)', gender: 'male' },
  { id: 'Fenrir', name: 'Fenrir — Nam (Nhiệt huyết, dứt khoát)', gender: 'male' },
  { id: 'Orus', name: 'Orus — Nam (Điềm tĩnh, vững chắc)', gender: 'male' },
  { id: 'Alnilam', name: 'Alnilam — Nam (Chắc chắn, báo cáo)', gender: 'male' },
  { id: 'Enceladus', name: 'Enceladus — Nam (Dày giọng, sâu)', gender: 'male' },
  { id: 'Iapetus', name: 'Iapetus — Nam (Rõ ràng, mạch lạc)', gender: 'male' },
  { id: 'Schedar', name: 'Schedar — Nam (Chững chạc, kỹ thuật)', gender: 'male' },
  { id: 'Umbriel', name: 'Umbriel — Nam (Êm ái, ổn định)', gender: 'male' },
  { id: 'Algenib', name: 'Algenib — Nam (Trầm, điềm đạm)', gender: 'male' },
  { id: 'Algieba', name: 'Algieba — Nam (Mượt, cân bằng)', gender: 'male' },
  { id: 'Achird', name: 'Achird — Nam (Thân thiện, dễ nghe)', gender: 'male' },
];

export const AI_MODEL_CATALOG = [
  // ── Thế hệ Mới nhất 2026 (Google Gemini 4 & Frontier) ──────────────────
  {
    id: 'gemini-4-carbon',
    name: 'Gemini 4 Carbon',
    provider: 'Google',
    color: '#38bdf8',
    tier: 'Flagship #1',
    isNew: true,
    quality: 100,
    speed: 82,
    costEff: 68,
    costLabel: 'Cao',
    bestFor: 'Suy luận mạnh nhất, ngữ cảnh 1M token, đa phương thức, debug & kiểm toán bảo mật chuyên sâu',
  },
  {
    id: 'gemini-4-neon',
    name: 'Gemini 4 Neon',
    provider: 'Google',
    color: '#06b6d4',
    tier: 'Frontier Fast',
    isNew: true,
    quality: 99,
    speed: 91,
    costEff: 80,
    costLabel: 'Trung bình',
    bestFor: 'Suy luận frontier phản hồi nhanh, xuất sắc cho workflow đa tác vụ phức tạp & lập trình lặp',
  },
  {
    id: 'gemini-4-argon',
    name: 'Gemini 4 Argon',
    provider: 'Google',
    color: '#22d3ee',
    tier: 'Efficient Pro',
    isNew: true,
    quality: 98,
    speed: 90,
    costEff: 86,
    costLabel: 'Trung bình',
    bestFor: 'Suy luận frontier tối ưu hiệu suất cho lập trình đa bước, toán học & phân tích tài liệu dày đặc',
  },
  {
    id: 'gemini-4-hydrogen',
    name: 'Gemini 4 Hydrogen',
    provider: 'Google',
    color: '#2dd4bf',
    tier: 'Fast Agentic',
    isNew: true,
    quality: 95,
    speed: 99,
    costEff: 96,
    costLabel: 'Thấp',
    bestFor: 'Hiệu quả, siêu tốc cho lập trình hằng ngày, tác vụ agentic & vận hành liên tục 24/7',
  },
  // ── Các model Gemini 3 & Frontier khác ──────────────────────────────────
  {
    id: 'gemini-3.1-pro',
    name: 'Gemini 3.1 Pro',
    provider: 'Google',
    color: '#38bdf8',
    tier: 'Flagship 2026',
    isNew: true,
    quality: 99,
    speed: 86,
    costEff: 76,
    costLabel: 'Trung bình',
    bestFor: 'Điều phối tổng thể, ngữ cảnh dài & suy luận đa phương thức đỉnh cao',
  },
  {
    id: 'gemini-3-pro',
    name: 'Gemini 3 Pro',
    provider: 'Google',
    color: '#0ea5e9',
    tier: 'Flagship',
    isNew: true,
    quality: 98,
    speed: 85,
    costEff: 78,
    costLabel: 'Trung bình',
    bestFor: 'Phân tích nghiệp vụ BA, đặc tả SRS & xử lý đa nhiệm dự án lớn',
  },
  {
    id: 'gemini-3-flash',
    name: 'Gemini 3 Flash',
    provider: 'Google',
    color: '#14b8a6',
    tier: 'Ultra Fast',
    isNew: true,
    quality: 94,
    speed: 99,
    costEff: 96,
    costLabel: 'Thấp',
    bestFor: 'Tốc độ phản hồi tức thì, CI/CD, QA nhanh & giám sát 24/7 SLA',
  },
  {
    id: 'gemini-3.1-flash-lite',
    name: 'Gemini 3.1 Flash-Lite',
    provider: 'Google',
    color: '#2dd4bf',
    tier: 'Siêu Tiết Kiệm',
    isNew: true,
    quality: 90,
    speed: 99,
    costEff: 99,
    costLabel: 'Rất thấp',
    bestFor: 'Chạy xưởng tự động khối lượng lớn, log & ticket chi phí siêu rẻ',
  },
  {
    id: 'claude-opus-4.5',
    name: 'Claude Opus 4.5',
    provider: 'Anthropic',
    color: '#f59e0b',
    tier: 'Coding #1',
    isNew: true,
    quality: 99,
    speed: 81,
    costEff: 62,
    costLabel: 'Cao',
    bestFor: 'Kiến trúc phức tạp, code Kotlin/C#/Web chuẩn mực & kiểm toán bảo mật sâu',
  },
  {
    id: 'claude-sonnet-4.5',
    name: 'Claude Sonnet 4.5',
    provider: 'Anthropic',
    color: '#fbbf24',
    tier: 'Dev Pro',
    isNew: true,
    quality: 97,
    speed: 89,
    costEff: 76,
    costLabel: 'Trung bình',
    bestFor: 'Lập trình full-stack hàng ngày, refactor sạch & kiểm thử bảo mật OWASP',
  },
  {
    id: 'gpt-5',
    name: 'GPT-5',
    provider: 'OpenAI',
    color: '#10b981',
    tier: 'Flagship',
    isNew: true,
    quality: 99,
    speed: 85,
    costEff: 66,
    costLabel: 'Cao',
    bestFor: 'Suy luận đa lĩnh vực, lập kế hoạch Sprint chuẩn & phát triển hệ thống lớn',
  },
  {
    id: 'gpt-5-mini',
    name: 'GPT-5 Mini',
    provider: 'OpenAI',
    color: '#34d399',
    tier: 'Smart Fast',
    isNew: true,
    quality: 93,
    speed: 95,
    costEff: 92,
    costLabel: 'Thấp',
    bestFor: 'Chăm sóc khách hàng SLA, UI/UX nhanh & phân loại lỗi tức thì',
  },
  {
    id: 'o4-mini',
    name: 'o4-mini',
    provider: 'OpenAI',
    color: '#a78bfa',
    tier: 'STEM Logic',
    isNew: true,
    quality: 96,
    speed: 88,
    costEff: 84,
    costLabel: 'Trung bình',
    bestFor: 'Suy luận toán học, thiết kế Database Schema & đồng bộ Offline-First',
  },
  {
    id: 'deepseek-r2',
    name: 'DeepSeek-R2',
    provider: 'DeepSeek',
    color: '#818cf8',
    tier: 'Reasoning #',
    isNew: true,
    quality: 97,
    speed: 82,
    costEff: 94,
    costLabel: 'Thấp',
    bestFor: 'Suy luận kiến trúc hệ thống, tối ưu hiệu năng 10k RPS & giải thuật khó',
  },
  {
    id: 'deepseek-v4',
    name: 'DeepSeek-V4',
    provider: 'DeepSeek',
    color: '#6366f1',
    tier: 'Backend Pro',
    isNew: true,
    quality: 94,
    speed: 93,
    costEff: 97,
    costLabel: 'Thấp',
    bestFor: 'Xây dựng Backend API tốc độ cao, viết code nhanh & chi phí siêu rẻ',
  },
  {
    id: 'qwen3-coder',
    name: 'Qwen3-Coder Max',
    provider: 'Alibaba',
    color: '#3b82f6',
    tier: 'Fast Code',
    isNew: true,
    quality: 94,
    speed: 94,
    costEff: 96,
    costLabel: 'Thấp',
    bestFor: 'Sinh code & test tự động E2E đa nền tảng, pipeline CI/CD siêu tốc',
  },
  {
    id: 'grok-4',
    name: 'Grok 4',
    provider: 'xAI',
    color: '#e879f9',
    tier: 'Realtime',
    isNew: true,
    quality: 96,
    speed: 89,
    costEff: 74,
    costLabel: 'Trung bình',
    bestFor: 'Phân tích xu hướng thời gian thực, kiểm tra sự cố nhanh & debug trực tiếp',
  },
  {
    id: 'llama-4-maverick',
    name: 'Llama 4 Maverick',
    provider: 'Meta',
    color: '#fb7185',
    tier: 'Open Weight',
    isNew: true,
    quality: 92,
    speed: 95,
    costEff: 98,
    costLabel: 'Thấp',
    bestFor: 'Vận hành local/private bảo mật cao, ký số & xử lý tác vụ nền liên tục',
  },
  // ── Nhóm Ổn định / Thế hệ trước (Giữ tương thích ngược) ─────────────────
  {
    id: 'gemini-2.5-pro',
    name: 'Gemini 2.5 Pro',
    provider: 'Google',
    color: '#38bdf8',
    tier: 'Legacy Pro',
    quality: 95,
    speed: 82,
    costEff: 74,
    costLabel: 'Trung bình',
    bestFor: 'Điều phối ổn định, phân tích nghiệp vụ & ngữ cảnh dài',
  },
  {
    id: 'claude-3.7-sonnet',
    name: 'Claude 3.7 Sonnet',
    provider: 'Anthropic',
    color: '#f59e0b',
    tier: 'Legacy Code',
    quality: 94,
    speed: 80,
    costEff: 64,
    costLabel: 'Cao',
    bestFor: 'Viết code Kotlin/C#/Web sạch chuẩn & kiểm định bảo mật OWASP',
  },
  {
    id: 'gpt-4.1',
    name: 'GPT-4.1',
    provider: 'OpenAI',
    color: '#10b981',
    tier: 'Legacy Pro',
    quality: 93,
    speed: 84,
    costEff: 68,
    costLabel: 'Cao',
    bestFor: 'Lập kế hoạch Sprint ổn định, đặc tả Desktop Windows & phát hành',
  },
  {
    id: 'gpt-4o',
    name: 'GPT-4o',
    provider: 'OpenAI',
    color: '#22d3ee',
    tier: 'Omni',
    quality: 90,
    speed: 90,
    costEff: 78,
    costLabel: 'Trung bình',
    bestFor: 'Thiết kế UI/UX, giao tiếp khách hàng nhanh & xử lý ticket SLA',
  },
  {
    id: 'deepseek-r1',
    name: 'DeepSeek-R1',
    provider: 'DeepSeek',
    color: '#818cf8',
    tier: 'Reasoning',
    quality: 92,
    speed: 74,
    costEff: 90,
    costLabel: 'Thấp',
    bestFor: 'Suy luận kiến trúc hệ thống, tối ưu hiệu năng & giải thuật khó',
  },
  {
    id: 'deepseek-v3',
    name: 'DeepSeek-V3',
    provider: 'DeepSeek',
    color: '#6366f1',
    tier: 'Backend Pro',
    quality: 89,
    speed: 91,
    costEff: 95,
    costLabel: 'Thấp',
    bestFor: 'Backend API tốc độ cao, xử lý dữ liệu & vá lỗi chi phí siêu rẻ',
  },
  {
    id: 'qwen-2.5-coder',
    name: 'Qwen2.5-Coder 32B',
    provider: 'Alibaba',
    color: '#3b82f6',
    tier: 'Fast Code',
    quality: 88,
    speed: 93,
    costEff: 96,
    costLabel: 'Thấp',
    bestFor: 'Sinh test tự động E2E, script CI/CD & chạy xưởng Build nhanh',
  },
  {
    id: 'gemini-2.5-flash',
    name: 'Gemini 2.5 Flash',
    provider: 'Google',
    color: '#14b8a6',
    tier: 'Ultra Fast',
    quality: 88,
    speed: 98,
    costEff: 97,
    costLabel: 'Thấp',
    bestFor: 'Phản hồi tức thì, giám sát 24/7 SLA, Release checklist & tiết kiệm',
  },
  {
    id: 'o3-mini',
    name: 'o3-mini',
    provider: 'OpenAI',
    color: '#a78bfa',
    tier: 'STEM Logic',
    quality: 92,
    speed: 83,
    costEff: 80,
    costLabel: 'Trung bình',
    bestFor: 'Thiết kế Database Schema, đồng bộ Offline-First & logic phức tạp',
  },
  {
    id: 'llama-3.3-70b',
    name: 'Llama 3.3 70B',
    provider: 'Meta',
    color: '#fb7185',
    tier: 'Open Weight',
    quality: 85,
    speed: 92,
    costEff: 98,
    costLabel: 'Thấp',
    bestFor: 'Vận hành local/private ổn định, ký số & xử lý ticket nền liên tục',
  },
];

export const DEPT_STATION_GROUPS = [
  {
    id: 'leader',
    label: 'Leader MRT (Điều phối tổng)',
    shortLabel: 'Leader',
    stations: [18],
    optimalReason: 'Cần tầm nhìn toàn cục & ngữ cảnh dài để chỉ đạo 6 phòng ban',
  },
  {
    id: 'intake',
    label: '1. Tiếp nhận & Phân tích BA',
    shortLabel: '1. BA',
    stations: [0, 1, 2],
    optimalReason: 'Cần hiểu rõ nghiệp vụ & chuyển hóa yêu cầu thành SRS chuẩn',
  },
  {
    id: 'planning',
    label: '2. Lập kế hoạch & Kiến trúc',
    shortLabel: '2. Kiến trúc',
    stations: [3, 4, 5],
    optimalReason: 'Ưu tiên mô hình suy luận sâu cho kiến trúc, Database & Sprint',
  },
  {
    id: 'build',
    label: '3. Lập trình Android / Win / Web',
    shortLabel: '3. Lập trình',
    stations: [9, 10, 11],
    optimalReason: 'Ưu tiên model lập trình mạnh nhất để code sạch, ít lỗi biên dịch',
  },
  {
    id: 'testing',
    label: '4. Kiểm thử QA & Bảo mật',
    shortLabel: '4. QA',
    stations: [12, 13, 14],
    optimalReason: 'Cân bằng tốc độ viết test E2E và rà soát lỗ hổng chính xác',
  },
  {
    id: 'release',
    label: '5. Đóng gói & Xuất bản',
    shortLabel: '5. Xuất bản',
    stations: [6, 7, 8],
    optimalReason: 'Tốc độ nhanh cho CI/CD, Release Notes & kiểm tra gói cài đặt',
  },
  {
    id: 'warranty',
    label: '6. Vận hành & Bảo hành SLA',
    shortLabel: '6. Bảo hành',
    stations: [15, 16, 17],
    optimalReason: 'Phản hồi ticket 24/7 mượt mà, chính xác và tối ưu chi phí',
  },
];

export const AI_OPTIMAL_PROFILES = [
  {
    id: 'balanced',
    label: '🏆 Tối ưu Cân bằng (Gemini 4 — Khuyên dùng)',
    desc: 'Phối hợp dòng Gemini 4 mới nhất theo sở trường: Gemini 4 Carbon điều phối, Neon BA, Argon kiến trúc, Claude Sonnet 4.5 lập trình & Hydrogen QA/xuất bản.',
    deptModels: {
      leader: 'gemini-4-carbon',
      intake: 'gemini-4-neon',
      planning: 'gemini-4-argon',
      build: 'claude-sonnet-4.5',
      testing: 'gemini-4-hydrogen',
      release: 'gemini-4-hydrogen',
      warranty: 'gpt-5-mini',
    },
  },
  {
    id: 'gemini-suite',
    label: '✨ Hệ sinh thái Google Gemini 4',
    desc: 'Đồng bộ 100% Google Gemini 4: Carbon điều phối 1M-token, Neon xử lý BA & Lập trình, Argon kiến trúc & QA, Hydrogen xuất bản & bảo hành siêu tốc.',
    deptModels: {
      leader: 'gemini-4-carbon',
      intake: 'gemini-4-neon',
      planning: 'gemini-4-argon',
      build: 'gemini-4-neon',
      testing: 'gemini-4-argon',
      release: 'gemini-4-hydrogen',
      warranty: 'gemini-4-hydrogen',
    },
  },
  {
    id: 'max-quality',
    label: '🧠 Flagship Tối đa (Gemini 4 Carbon)',
    desc: 'Dùng các model mạnh nhất hành tinh (Gemini 4 Carbon, Neon, Argon, Claude Opus 4.5, GPT-5, Grok 4) cho dự án lớn đòi hỏi chuẩn xác tuyệt đối.',
    deptModels: {
      leader: 'gemini-4-carbon',
      intake: 'gemini-4-neon',
      planning: 'gemini-4-carbon',
      build: 'claude-opus-4.5',
      testing: 'gemini-4-argon',
      release: 'gpt-5',
      warranty: 'grok-4',
    },
  },
  {
    id: 'fast-budget',
    label: '⚡ Siêu tốc & Tiết kiệm 24/7',
    desc: 'Tối ưu tốc độ phản hồi và chi phí siêu thấp (~90% tiết kiệm) với Gemini 4 Hydrogen, DeepSeek-V4, Qwen3-Coder, Gemini 3.1 Flash-Lite và Llama 4 Maverick.',
    deptModels: {
      leader: 'gemini-4-hydrogen',
      intake: 'gemini-4-hydrogen',
      planning: 'deepseek-v4',
      build: 'gemini-4-hydrogen',
      testing: 'qwen3-coder',
      release: 'gemini-3.1-flash-lite',
      warranty: 'llama-4-maverick',
    },
  },
  {
    id: 'code-master',
    label: '💻 Chuyên Code & Bảo mật Sâu',
    desc: 'Tập trung tối đa năng lực lập trình và kiểm toán OWASP từ Gemini 4 Carbon/Neon/Argon kết hợp Claude Opus 4.5 và DeepSeek-V4.',
    deptModels: {
      leader: 'gemini-4-carbon',
      intake: 'gemini-4-neon',
      planning: 'gemini-4-argon',
      build: 'claude-opus-4.5',
      testing: 'gemini-4-carbon',
      release: 'gemini-4-hydrogen',
      warranty: 'deepseek-v4',
    },
  },
];

export const DEFAULT_AGENT_ASSIGNMENTS = {
  18: {
    gender: 'male',
    modelId: 'gemini-4-carbon',
    voiceId: 'Hải Đăng',
    geminiVoice: 'Charon',
    mission: 'Điều phối tổng thể 6 phòng ban, duyệt mốc bàn giao & thực thi lệnh tối cao',
  },
  0: {
    gender: 'female',
    modelId: 'gemini-4-neon',
    voiceId: 'Mai Anh',
    geminiVoice: 'Kore',
    mission: 'Phân tích mục tiêu kinh doanh, chốt phạm vi & User Story',
  },
  1: {
    gender: 'female',
    modelId: 'claude-sonnet-4.5',
    voiceId: 'Trúc Ly',
    geminiVoice: 'Aoede',
    mission: 'Soạn đặc tả SRS, sơ đồ nghiệp vụ & hợp đồng API',
  },
  2: {
    gender: 'male',
    modelId: 'gpt-5-mini',
    voiceId: 'Quốc Tuấn',
    geminiVoice: 'Puck',
    mission: 'Thiết kế Wireframe, UI/UX đa màn hình & Design System',
  },
  3: {
    gender: 'male',
    modelId: 'gemini-4-argon',
    voiceId: 'Minh Đức',
    geminiVoice: 'Orus',
    mission: 'Thiết kế kiến trúc hệ thống, Offline-First Sync & Database',
  },
  4: {
    gender: 'male',
    modelId: 'deepseek-r2',
    voiceId: 'Thiện Minh',
    geminiVoice: 'Fenrir',
    mission: 'Phân rã module kỹ thuật, chuẩn code & review kiến trúc',
  },
  5: {
    gender: 'female',
    modelId: 'gpt-5',
    voiceId: 'Đoan Trang',
    geminiVoice: 'Leda',
    mission: 'Lập kế hoạch 4 Sprint, điều phối Kanban & gỡ điểm nghẽn',
  },
  6: {
    gender: 'female',
    modelId: 'gemini-4-hydrogen',
    voiceId: 'Thùy Dung',
    geminiVoice: 'Zephyr',
    mission: 'Phê duyệt checklist phát hành, Release Notes & Store rollout',
  },
  7: {
    gender: 'male',
    modelId: 'qwen3-coder',
    voiceId: 'Phạm Tuyên',
    geminiVoice: 'Alnilam',
    mission: 'Vận hành CI/CD tự động build APK/EXE & tối ưu pipeline',
  },
  8: {
    gender: 'male',
    modelId: 'llama-4-maverick',
    voiceId: 'Đức Trí',
    geminiVoice: 'Enceladus',
    mission: 'Ký số chứng chỉ EV Code Signing, kiểm tra SHA-256 & bảo toàn gói cài',
  },
  9: {
    gender: 'male',
    modelId: 'claude-opus-4.5',
    voiceId: 'Minh Triết',
    geminiVoice: 'Iapetus',
    mission: 'Lập trình Android Kotlin + Jetpack Compose + SQLite',
  },
  10: {
    gender: 'male',
    modelId: 'gpt-5',
    voiceId: 'Quang Sơn',
    geminiVoice: 'Schedar',
    mission: 'Lập trình Windows Desktop .NET 10 C# & đóng gói .EXE/.MSIX',
  },
  11: {
    gender: 'female',
    modelId: 'deepseek-v4',
    voiceId: 'Ngọc Linh',
    geminiVoice: 'Autonoe',
    mission: 'Xây dựng Backend API, xác thực JWT & đồng bộ dữ liệu thời gian thực',
  },
  12: {
    gender: 'male',
    modelId: 'qwen3-coder',
    voiceId: 'Xuân Vĩnh',
    geminiVoice: 'Umbriel',
    mission: 'Viết & chạy kiểm thử tự động E2E đa thiết bị Android & Windows',
  },
  13: {
    gender: 'female',
    modelId: 'claude-sonnet-4.5',
    voiceId: 'Quỳnh Anh',
    geminiVoice: 'Callirrhoe',
    mission: 'Kiểm định bảo mật OWASP, rà soát lỗ hổng API & phân quyền',
  },
  14: {
    gender: 'male',
    modelId: 'gemini-4-argon',
    voiceId: 'Thái Sơn',
    geminiVoice: 'Algenib',
    mission: 'Đo tải hiệu năng 10k RPS, tối ưu độ trễ p95 & bộ nhớ RAM/CPU',
  },
  15: {
    gender: 'male',
    modelId: 'gemini-4-hydrogen',
    voiceId: 'Thanh Bình',
    geminiVoice: 'Algieba',
    mission: 'Giám sát Production SLA 99.98% 24/7, log & cảnh báo sớm',
  },
  16: {
    gender: 'female',
    modelId: 'gpt-5-mini',
    voiceId: 'Ngọc Huyền',
    geminiVoice: 'Despina',
    mission: 'Tiếp nhận ticket bảo hành, chăm sóc khách hàng & phân loại lỗi',
  },
  17: {
    gender: 'male',
    modelId: 'grok-4',
    voiceId: 'Adam',
    geminiVoice: 'Achird',
    mission: 'Phát triển bản vá nóng Hotfix & phát hành cập nhật OTA',
  },
};

const listeners = new Set();

function loadCustomModels() {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(CUSTOM_MODELS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

let customModels = loadCustomModels();

function saveCustomModels() {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(CUSTOM_MODELS_KEY, JSON.stringify(customModels));
  } catch {
    // Ignore storage quota errors
  }
}

export function getAllModels() {
  return [...customModels, ...AI_MODEL_CATALOG];
}

function findModel(modelId) {
  if (!modelId) return null;
  return getAllModels().find((m) => m.id === modelId) || null;
}

function loadOverrides() {
  if (typeof localStorage === 'undefined') return {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

let overrides = loadOverrides();

function saveOverrides() {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(overrides));
  } catch {
    // Ignore storage quota errors
  }
}

function notifyListeners(stationIndex) {
  for (const cb of listeners) {
    try {
      cb(stationIndex);
    } catch {
      // Isolate listener errors
    }
  }
}

export function addCustomModel({
  id,
  name,
  provider = 'Tùy chỉnh',
  quality = 94,
  speed = 90,
  costEff = 85,
  bestFor = 'Model AI tùy chỉnh do người dùng thêm trực tiếp',
} = {}) {
  const cleanName = String(name || '').trim();
  if (!cleanName) return null;
  const slug = cleanName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'model';
  let candidateId = String(id || `custom-${slug}`).trim();
  if (findModel(candidateId)) {
    candidateId = `${candidateId}-${Date.now().toString(36).slice(-4)}`;
  }

  const q = Number(quality) || 94;
  const s = Number(speed) || 90;
  const c = Number(costEff) || 85;
  const newModel = {
    id: candidateId,
    name: cleanName,
    provider: String(provider || 'Tùy chỉnh').trim() || 'Tùy chỉnh',
    color: '#c084fc',
    tier: 'Tùy chỉnh',
    isNew: true,
    isCustom: true,
    quality: q,
    speed: s,
    costEff: c,
    costLabel: c >= 85 ? 'Thấp' : c >= 70 ? 'Trung bình' : 'Cao',
    bestFor,
  };

  customModels = [newModel, ...customModels];
  saveCustomModels();
  notifyListeners(-1);
  return newModel;
}

export function removeCustomModel(modelId) {
  const prevLen = customModels.length;
  customModels = customModels.filter((m) => m.id !== modelId);
  if (customModels.length === prevLen) return false;
  saveCustomModels();

  let changedOverrides = false;
  const next = { ...overrides };
  for (const [k, v] of Object.entries(next)) {
    if (v?.modelId === modelId) {
      const rest = { ...v };
      delete rest.modelId;
      next[k] = rest;
      changedOverrides = true;
    }
  }
  if (changedOverrides) {
    overrides = next;
    saveOverrides();
  }
  notifyListeners(-1);
  return true;
}

export function getModelById(modelId) {
  return findModel(modelId) || getAllModels()[0];
}

export function getAgentAssignment(stationIndex) {
  const idx = Number(stationIndex);
  const base = DEFAULT_AGENT_ASSIGNMENTS[idx] || DEFAULT_AGENT_ASSIGNMENTS[0];
  const ov = overrides[String(idx)] || {};
  const gender = ov.gender === 'female' || ov.gender === 'male' ? ov.gender : base.gender;
  const modelId = ov.modelId && findModel(ov.modelId) ? ov.modelId : base.modelId;
  const voiceId = ov.voiceId || base.voiceId;
  const geminiVoice = ov.geminiVoice || base.geminiVoice || (gender === 'female' ? 'Kore' : 'Charon');
  const mission = ov.mission || base.mission;
  return {
    stationIndex: idx,
    gender,
    genderLabel: gender === 'female' ? 'Nữ' : 'Nam',
    modelId,
    model: getModelById(modelId),
    voiceId,
    geminiVoice,
    mission,
  };
}

export function updateAgentAssignment(stationIndex, patch = {}) {
  const key = String(Number(stationIndex));
  const cur = overrides[key] || {};
  overrides = {
    ...overrides,
    [key]: { ...cur, ...patch },
  };
  saveOverrides();
  notifyListeners(Number(stationIndex));
  return getAgentAssignment(stationIndex);
}

export function resetAllAgentAssignments() {
  overrides = {};
  saveOverrides();
  if (typeof localStorage !== 'undefined') {
    try { localStorage.removeItem('mrt_agent_voices'); } catch { /* ignore */ }
  }
  notifyListeners(-1);
}

export function onAgentAssignmentChange(cb) {
  if (typeof cb !== 'function') return () => {};
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function isVoiceGenderCompatible(voiceObj, targetGender) {
  if (!voiceObj) return false;
  const g = String(voiceObj.gender || '').toLowerCase();
  const desc = String(voiceObj.description || '').toLowerCase();
  if (targetGender === 'female') {
    return g === 'female' || g === 'nữ' || desc.startsWith('nữ');
  }
  return g === 'male' || g === 'nam' || desc.startsWith('nam');
}

export function filterVoicesByGender(allVoices, gender) {
  if (!Array.isArray(allVoices) || allVoices.length === 0) return [];
  const filtered = allVoices.filter((v) => isVoiceGenderCompatible(v, gender));
  return filtered.length > 0 ? filtered : allVoices;
}

export function resolveVoiceForStation(stationIndex, allVoices) {
  const assign = getAgentAssignment(stationIndex);
  if (!Array.isArray(allVoices) || allVoices.length === 0) {
    return assign.voiceId;
  }
  const exact = allVoices.find((v) => v.id === assign.voiceId || v.name === assign.voiceId);
  if (exact && isVoiceGenderCompatible(exact, assign.gender)) {
    return exact.id;
  }
  const pool = filterVoicesByGender(allVoices, assign.gender);
  if (pool.length === 0) return assign.voiceId;
  const slot = Math.abs(Number(stationIndex) || 0) % pool.length;
  return pool[slot].id;
}

export function resolveGeminiVoiceForStation(stationIndex) {
  const assign = getAgentAssignment(stationIndex);
  const exact = GEMINI_VOICE_CATALOG.find(
    (v) => v.id === assign.geminiVoice && v.gender === assign.gender
  );
  if (exact) return exact.id;
  const pool = GEMINI_VOICE_CATALOG.filter((v) => v.gender === assign.gender);
  if (pool.length === 0) return assign.geminiVoice || 'Charon';
  const slot = Math.abs(Number(stationIndex) || 0) % pool.length;
  return pool[slot].id;
}

export function applyOptimalProfile(profileId) {
  const prof = AI_OPTIMAL_PROFILES.find((p) => p.id === profileId) || AI_OPTIMAL_PROFILES[0];
  const next = { ...overrides };
  for (const grp of DEPT_STATION_GROUPS) {
    const modelId = prof.deptModels[grp.id];
    if (!modelId || !findModel(modelId)) continue;
    for (const st of grp.stations) {
      const key = String(st);
      next[key] = { ...(next[key] || {}), modelId };
    }
  }
  overrides = next;
  saveOverrides();
  notifyListeners(-1);
  return prof;
}

export function applyModelToDepartment(deptId, modelId) {
  if (!findModel(modelId)) return;
  const targetStations =
    deptId === 'all'
      ? Array.from({ length: 19 }, (_, i) => i)
      : DEPT_STATION_GROUPS.find((g) => g.id === deptId)?.stations || [];
  if (targetStations.length === 0) return;

  const next = { ...overrides };
  for (const st of targetStations) {
    const key = String(st);
    next[key] = { ...(next[key] || {}), modelId };
  }
  overrides = next;
  saveOverrides();
  notifyListeners(-1);
}

export function getRecommendedModelForStation(stationIndex) {
  const idx = Number(stationIndex);
  const balanced = AI_OPTIMAL_PROFILES[0];
  const grp = DEPT_STATION_GROUPS.find((g) => g.stations.includes(idx)) || DEPT_STATION_GROUPS[0];
  const modelId = balanced.deptModels[grp.id] || 'gemini-4-carbon';
  return {
    modelId,
    model: getModelById(modelId),
    reason: grp.optimalReason,
  };
}

export function evaluateCurrentFleet() {
  let sumQ = 0;
  let sumS = 0;
  let sumC = 0;
  const usedModels = new Set();

  for (let i = 0; i <= 18; i++) {
    const assign = getAgentAssignment(i);
    const m = assign.model;
    sumQ += m.quality || 85;
    sumS += m.speed || 85;
    sumC += m.costEff || 80;
    usedModels.add(m.id);
  }

  const avgQuality = Math.round(sumQ / 19);
  const avgSpeed = Math.round(sumS / 19);
  const avgCostEff = Math.round(sumC / 19);
  const overallScore = Math.round(avgQuality * 0.45 + avgSpeed * 0.3 + avgCostEff * 0.25);

  const matchedProfile =
    AI_OPTIMAL_PROFILES.find((prof) =>
      DEPT_STATION_GROUPS.every((grp) => {
        const expected = prof.deptModels[grp.id];
        return grp.stations.every((st) => getAgentAssignment(st).modelId === expected);
      })
    ) || null;

  let adviceText = 'Cấu hình ổn định cho quy trình 6 phòng ban.';
  if (matchedProfile?.id === 'balanced') {
    adviceText = 'Đang chạy Tối ưu Cân bằng (Gemini 4): phối hợp Gemini 4 Carbon, Neon, Argon, Hydrogen & Claude Sonnet 4.5.';
  } else if (usedModels.size === 1) {
    adviceText = 'Bạn đang dùng 1 model duy nhất cho cả 19 Agent. Đề xuất chuyển sang "Tối ưu Cân bằng (Gemini 4)" để tận dụng sở trường từng phòng.';
  } else if (avgCostEff < 74) {
    adviceText = 'Đội ngũ ưu tiên Flagship chất lượng tối đa (Gemini 4 Carbon / Claude Opus 4.5); muốn giảm chi phí hãy thử "Tối ưu Cân bằng".';
  } else if (avgQuality < 92) {
    adviceText = 'Tốc độ cao & rất tiết kiệm; với dự án lớn nên nâng phòng điều phối lên Gemini 4 Carbon / Neon và Lập trình lên Claude Opus 4.5.';
  }

  return {
    avgQuality,
    avgSpeed,
    avgCostEff,
    overallScore,
    matchedProfile,
    uniqueModelsCount: usedModels.size,
    adviceText,
  };
}

export function recommendProfileForGoal(goalId) {
  const map = {
    'complex-app': {
      profileId: 'balanced',
      headline: 'Đề xuất: Tối ưu Cân bằng Gemini 4 (Khuyên dùng)',
      explanation: 'Phối hợp dòng Gemini 4 mới nhất: Carbon (1M context) điều phối, Neon phân tích BA, Argon kiến trúc, Claude Sonnet 4.5 lập trình & Hydrogen QA/xuất bản siêu tốc.',
    },
    'single-gemini': {
      profileId: 'gemini-suite',
      headline: 'Đề xuất: Hệ sinh thái Google Gemini 4',
      explanation: 'Chỉ cần 1 API Key Google Gemini duy nhất cho cả 19 nhân sự: Carbon điều phối, Neon xử lý BA & Code, Argon kiến trúc & QA, Hydrogen vận hành 24/7.',
    },
    'budget-247': {
      profileId: 'fast-budget',
      headline: 'Đề xuất: Siêu tốc & Tiết kiệm 24/7',
      explanation: 'Tốc độ phản hồi cực nhanh và tiết kiệm chi phí nhất nhờ Gemini 4 Hydrogen, DeepSeek-V4, Qwen3-Coder, Gemini 3.1 Flash-Lite và Llama 4 Maverick.',
    },
    'security-perf': {
      profileId: 'code-master',
      headline: 'Đề xuất: Chuyên Code & Bảo mật Sâu',
      explanation: 'Tối đa hóa chất lượng code & rà soát bảo mật OWASP nhờ Gemini 4 Carbon (1M context), Neon, Argon kết hợp Claude Opus 4.5 và DeepSeek-V4.',
    },
  };
  return map[goalId] || map['complex-app'];
}
