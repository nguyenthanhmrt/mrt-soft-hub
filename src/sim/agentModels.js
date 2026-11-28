const STORAGE_KEY = 'mrt_agent_model_voice_v1';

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
  { id: 'gemini-2.5-pro', name: 'Gemini 2.5 Pro', provider: 'Google', color: '#38bdf8' },
  { id: 'claude-3.7-sonnet', name: 'Claude 3.7 Sonnet', provider: 'Anthropic', color: '#f59e0b' },
  { id: 'gpt-4.1', name: 'GPT-4.1', provider: 'OpenAI', color: '#10b981' },
  { id: 'gpt-4o', name: 'GPT-4o', provider: 'OpenAI', color: '#22d3ee' },
  { id: 'deepseek-r1', name: 'DeepSeek-R1', provider: 'DeepSeek', color: '#818cf8' },
  { id: 'deepseek-v3', name: 'DeepSeek-V3', provider: 'DeepSeek', color: '#6366f1' },
  { id: 'qwen-2.5-coder', name: 'Qwen2.5-Coder 32B', provider: 'Alibaba', color: '#3b82f6' },
  { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash', provider: 'Google', color: '#14b8a6' },
  { id: 'o3-mini', name: 'o3-mini', provider: 'OpenAI', color: '#a78bfa' },
  { id: 'llama-3.3-70b', name: 'Llama 3.3 70B', provider: 'Meta', color: '#fb7185' },
];

export const DEFAULT_AGENT_ASSIGNMENTS = {
  18: {
    gender: 'male',
    modelId: 'gemini-2.5-pro',
    voiceId: 'Hải Đăng',
    geminiVoice: 'Charon',
    mission: 'Điều phối tổng thể 6 phòng ban, duyệt mốc bàn giao & thực thi lệnh tối cao',
  },
  0: {
    gender: 'female',
    modelId: 'gemini-2.5-pro',
    voiceId: 'Mai Anh',
    geminiVoice: 'Kore',
    mission: 'Phân tích mục tiêu kinh doanh, chốt phạm vi & User Story',
  },
  1: {
    gender: 'female',
    modelId: 'claude-3.7-sonnet',
    voiceId: 'Trúc Ly',
    geminiVoice: 'Aoede',
    mission: 'Soạn đặc tả SRS, sơ đồ nghiệp vụ & hợp đồng API',
  },
  2: {
    gender: 'male',
    modelId: 'gpt-4o',
    voiceId: 'Quốc Tuấn',
    geminiVoice: 'Puck',
    mission: 'Thiết kế Wireframe, UI/UX đa màn hình & Design System',
  },
  3: {
    gender: 'male',
    modelId: 'o3-mini',
    voiceId: 'Minh Đức',
    geminiVoice: 'Orus',
    mission: 'Thiết kế kiến trúc hệ thống, Offline-First Sync & Database',
  },
  4: {
    gender: 'male',
    modelId: 'deepseek-r1',
    voiceId: 'Thiện Minh',
    geminiVoice: 'Fenrir',
    mission: 'Phân rã module kỹ thuật, chuẩn code & review kiến trúc',
  },
  5: {
    gender: 'female',
    modelId: 'gpt-4.1',
    voiceId: 'Đoan Trang',
    geminiVoice: 'Leda',
    mission: 'Lập kế hoạch 4 Sprint, điều phối Kanban & gỡ điểm nghẽn',
  },
  6: {
    gender: 'female',
    modelId: 'gemini-2.5-flash',
    voiceId: 'Thùy Dung',
    geminiVoice: 'Zephyr',
    mission: 'Phê duyệt checklist phát hành, Release Notes & Store rollout',
  },
  7: {
    gender: 'male',
    modelId: 'qwen-2.5-coder',
    voiceId: 'Phạm Tuyên',
    geminiVoice: 'Alnilam',
    mission: 'Vận hành CI/CD tự động build APK/EXE & tối ưu pipeline',
  },
  8: {
    gender: 'male',
    modelId: 'llama-3.3-70b',
    voiceId: 'Đức Trí',
    geminiVoice: 'Enceladus',
    mission: 'Ký số chứng chỉ EV Code Signing, kiểm tra SHA-256 & bảo toàn gói cài',
  },
  9: {
    gender: 'male',
    modelId: 'claude-3.7-sonnet',
    voiceId: 'Minh Triết',
    geminiVoice: 'Iapetus',
    mission: 'Lập trình Android Kotlin + Jetpack Compose + SQLite',
  },
  10: {
    gender: 'male',
    modelId: 'gpt-4.1',
    voiceId: 'Quang Sơn',
    geminiVoice: 'Schedar',
    mission: 'Lập trình Windows Desktop .NET 10 C# & đóng gói .EXE/.MSIX',
  },
  11: {
    gender: 'female',
    modelId: 'deepseek-v3',
    voiceId: 'Ngọc Linh',
    geminiVoice: 'Autonoe',
    mission: 'Xây dựng Backend API, xác thực JWT & đồng bộ dữ liệu thời gian thực',
  },
  12: {
    gender: 'male',
    modelId: 'qwen-2.5-coder',
    voiceId: 'Xuân Vĩnh',
    geminiVoice: 'Umbriel',
    mission: 'Viết & chạy kiểm thử tự động E2E đa thiết bị Android & Windows',
  },
  13: {
    gender: 'female',
    modelId: 'claude-3.7-sonnet',
    voiceId: 'Quỳnh Anh',
    geminiVoice: 'Callirrhoe',
    mission: 'Kiểm định bảo mật OWASP, rà soát lỗ hổng API & phân quyền',
  },
  14: {
    gender: 'male',
    modelId: 'deepseek-r1',
    voiceId: 'Thái Sơn',
    geminiVoice: 'Algenib',
    mission: 'Đo tải hiệu năng 10k RPS, tối ưu độ trễ p95 & bộ nhớ RAM/CPU',
  },
  15: {
    gender: 'male',
    modelId: 'gemini-2.5-flash',
    voiceId: 'Thanh Bình',
    geminiVoice: 'Algieba',
    mission: 'Giám sát Production SLA 99.98% 24/7, log & cảnh báo sớm',
  },
  16: {
    gender: 'female',
    modelId: 'gpt-4o',
    voiceId: 'Ngọc Huyền',
    geminiVoice: 'Despina',
    mission: 'Tiếp nhận ticket bảo hành, chăm sóc khách hàng & phân loại lỗi',
  },
  17: {
    gender: 'male',
    modelId: 'claude-3.7-sonnet',
    voiceId: 'Adam',
    geminiVoice: 'Achird',
    mission: 'Phát triển bản vá nóng Hotfix & phát hành cập nhật OTA',
  },
};

const MODEL_MAP = Object.fromEntries(AI_MODEL_CATALOG.map((m) => [m.id, m]));
const listeners = new Set();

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

export function getModelById(modelId) {
  return MODEL_MAP[modelId] || AI_MODEL_CATALOG[0];
}

export function getAgentAssignment(stationIndex) {
  const idx = Number(stationIndex);
  const base = DEFAULT_AGENT_ASSIGNMENTS[idx] || DEFAULT_AGENT_ASSIGNMENTS[0];
  const ov = overrides[String(idx)] || {};
  const gender = ov.gender === 'female' || ov.gender === 'male' ? ov.gender : base.gender;
  const modelId = ov.modelId && MODEL_MAP[ov.modelId] ? ov.modelId : base.modelId;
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
