import {
  getAllModels,
  GEMINI_TTS_MODELS,
  GEMINI_VOICE_CATALOG,
  getAgentAssignment,
  updateAgentAssignment,
  resetAllAgentAssignments,
  filterVoicesByGender,
  resolveVoiceForStation,
  resolveGeminiVoiceForStation,
  onAgentAssignmentChange,
} from '../sim/agentModels.js';
import {
  AGENT_PROFILES_18,
  LEADER_PROFILE,
  LEADER_STATION_IDX,
} from '../sim/agentNetwork.js';
import { markModelQuotaExhausted, markModelHealthy, getEnergySnapshot, autoSwitchOnQuotaExhausted, consumeModelEnergy } from './modelEnergy.js';

const STORAGE_KEY = 'mrt_cit_voice_cfg_v1';
const LOCAL_DIRECT_CANDIDATES = ['http://127.0.0.1:8002', 'http://127.0.0.1:8001'];

const DEFAULT_CONFIG = {
  enabled: true,
  speed: 1.05,
  autoReadSupreme: true,
  autoReadAgent: true,
  autoReadStage: false,
  engineMode: 'auto', // 'auto' | 'gemini' | 'cit' | 'browser'
  geminiModel: GEMINI_TTS_MODELS[0].id,
  geminiApiKey: '',
  remoteUrl: '',
};

function loadConfig() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_CONFIG };
    return { ...DEFAULT_CONFIG, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_CONFIG };
  }
}

function saveConfig(cfg) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
  } catch {
    // Ignore storage quota issues
  }
}

function normalizeBaseUrl(raw) {
  return String(raw || '')
    .trim()
    .replace(/\/+$/, '');
}

function pcmBase64ToAudioBlob(base64Data, mimeType = '') {
  const binStr = atob(base64Data);
  const bytes = new Uint8Array(binStr.length);
  for (let i = 0; i < binStr.length; i++) {
    bytes[i] = binStr.charCodeAt(i);
  }

  const lowerMime = String(mimeType || '').toLowerCase();
  if (
    lowerMime &&
    !lowerMime.includes('l16') &&
    !lowerMime.includes('pcm') &&
    (lowerMime.includes('wav') || lowerMime.includes('mpeg') || lowerMime.includes('mp3') || lowerMime.includes('ogg'))
  ) {
    return new Blob([bytes], { type: mimeType });
  }

  const rateMatch = lowerMime.match(/rate=(\d+)/);
  const sampleRate = rateMatch ? Number(rateMatch[1]) : 24000;
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = sampleRate * numChannels * (bitsPerSample / 8);
  const blockAlign = numChannels * (bitsPerSample / 8);
  const dataSize = bytes.length;

  const wavBuf = new ArrayBuffer(44 + dataSize);
  const view = new DataView(wavBuf);

  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // AudioFormat = 1 (PCM)
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  new Uint8Array(wavBuf, 44).set(bytes);
  return new Blob([wavBuf], { type: 'audio/wav' });
}

function encodeMonoWav(samples, sampleRate) {
  const dataSize = samples.length * 2;
  const buf = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buf);
  const writeStr = (off, s) => {
    for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i));
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);
  let off = 44;
  for (let i = 0; i < samples.length; i++, off += 2) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(off, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  return new Blob([buf], { type: 'audio/wav' });
}

function getBrowserVietnameseVoice(gender) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const all = window.speechSynthesis.getVoices() || [];
  const viVoices = all.filter((v) => String(v.lang || '').toLowerCase().startsWith('vi'));
  if (viVoices.length === 0) return null;

  const femaleHints = ['hoaimy', 'hoài my', 'linh', 'mai', 'anh', 'ngọc', 'female', 'woman', 'an'];
  const maleHints = ['namminh', 'nam minh', 'minh', 'tuấn', 'hải', 'male', 'man', 'nam'];
  const hints = gender === 'female' ? femaleHints : maleHints;

  const exact = viVoices.find((v) => {
    const n = `${v.name} ${v.voiceURI}`.toLowerCase();
    return hints.some((h) => n.includes(h));
  });
  return exact || viVoices[0];
}

const ALL_PROFILES = [LEADER_PROFILE, ...AGENT_PROFILES_18];

export function createCitVoiceController({
  windowEl,
  onStateChange,
  getLatestConversationTurns,
}) {
  const statusBadgeEl = document.getElementById('voice-status-badge');
  const engineInfoEl = document.getElementById('voice-engine-info');
  const dirPathEl = document.getElementById('voice-dir-path');
  const btnStart = document.getElementById('btn-voice-start');
  const btnStop = document.getElementById('btn-voice-stop');
  const btnRefresh = document.getElementById('btn-voice-refresh');
  const btnOpenStudio = document.getElementById('btn-voice-open-studio');
  const btnClose = document.getElementById('btn-close-voice');

  const cloneCountEl = document.getElementById('voice-clone-count');
  const cloneForm = document.getElementById('voice-clone-form');
  const cloneNameInput = document.getElementById('voice-clone-name');
  const cloneGenderSel = document.getElementById('voice-clone-gender');
  const cloneRegionSel = document.getElementById('voice-clone-region');
  const cloneFileInput = document.getElementById('voice-clone-file');
  const btnRecord = document.getElementById('btn-voice-record');
  const cloneRefTextInput = document.getElementById('voice-clone-ref-text');
  const btnCloneSubmit = document.getElementById('btn-voice-clone-submit');
  const cloneStatusEl = document.getElementById('voice-clone-status');
  const cloneListEl = document.getElementById('voice-clone-list');

  const engineModeSel = document.getElementById('voice-engine-mode');
  const geminiModelSel = document.getElementById('voice-gemini-model');
  const geminiKeyInput = document.getElementById('voice-gemini-key');
  const btnSaveGemini = document.getElementById('btn-voice-save-gemini');
  const remoteUrlInput = document.getElementById('voice-remote-url');
  const btnConnectUrl = document.getElementById('btn-voice-connect-url');

  const rosterEl = document.getElementById('voice-agent-roster');
  const btnResetRoster = document.getElementById('btn-voice-reset-roster');
  const speedSlider = document.getElementById('voice-speed');
  const speedValEl = document.getElementById('voice-speed-val');

  const chkSupreme = document.getElementById('chk-voice-supreme');
  const chkAgent = document.getElementById('chk-voice-agent');
  const chkStage = document.getElementById('chk-voice-stage');

  const testForm = document.getElementById('voice-test-form');
  const testInput = document.getElementById('voice-test-input');
  const btnSpeak = document.getElementById('btn-voice-speak');
  const btnCancel = document.getElementById('btn-voice-cancel');
  const btnConvo = document.getElementById('btn-voice-convo');
  const speakingStatusEl = document.getElementById('voice-speaking-status');
  const audioPlayer = document.getElementById('voice-audio-player');

  const config = loadConfig();
  let detectedDirectUrl = '';
  let hasLocalBridge = false;
  let serverState = {
    installed: false,
    serverReachable: false,
    ready: false,
    status: 'offline',
    voices: [],
    health: null,
    dir: 'cit voice (http://127.0.0.1:8001)',
  };
  let activeAbort = null;
  let currentObjectUrl = null;
  let pollTimer = null;
  let speechSessionToken = 0;
  let autoStartAttempted = false;
  let webAudioCtx = null;
  let webAudioSource = null;
  let recordedCloneBlob = null;
  let isRecordingSample = false;

  function unlockAudioPlayback() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) {
        if (!webAudioCtx || webAudioCtx.state === 'closed') webAudioCtx = new Ctx();
        if (webAudioCtx.state === 'suspended') void webAudioCtx.resume();
      }
    } catch {
      // Ignore AudioContext unlock error
    }
  }

  const isBrowserTtsSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';

  function isOpen() {
    return Boolean(windowEl && !windowEl.classList.contains('hidden'));
  }

  function resolveActiveEngine() {
    const mode = config.engineMode || 'auto';
    if (mode === 'cit') return 'cit';
    if (mode === 'gemini') {
      if (String(config.geminiApiKey || '').trim()) return 'gemini';
      if (serverState.ready) return 'cit';
      return 'gemini';
    }
    if (mode === 'browser') return 'browser';
    if (serverState.ready) return 'cit';
    if (String(config.geminiApiKey || '').trim()) return 'gemini';
    return 'browser';
  }

  function isAnyEngineReady() {
    const eng = resolveActiveEngine();
    if (eng === 'cit') return Boolean(serverState.ready);
    if (eng === 'gemini') return Boolean(String(config.geminiApiKey || '').trim());
    return isBrowserTtsSupported;
  }

  function notifyState() {
    onStateChange?.({
      isOpen: isOpen(),
      ready: isAnyEngineReady(),
      citReady: serverState.ready,
      activeEngine: resolveActiveEngine(),
      status: serverState.status,
      enabled: config.enabled,
    });
  }

  function renderRoster() {
    if (!rosterEl) return;
    const allCitVoices = serverState.voices || [];
    const activeEng = resolveActiveEngine();
    const canSpeak = isAnyEngineReady();

    rosterEl.innerHTML = ALL_PROFILES.map((p) => {
      const assign = getAgentAssignment(p.stationIndex);
      const genderBadge = assign.gender === 'female' ? '♀ Nữ' : '♂ Nam';
      const deptLabel = p.stationIndex === LEADER_STATION_IDX ? 'Điều hành' : p.dept.shortName;

      const modelOpts = getAllModels().map(
        (m) => `<option value="${m.id}" ${m.id === assign.modelId ? 'selected' : ''}>${m.name}</option>`
      ).join('');

      let voiceOpts = '';
      if (activeEng === 'gemini') {
        const gVoices = GEMINI_VOICE_CATALOG.filter((v) => v.gender === assign.gender);
        const resolvedGemini = resolveGeminiVoiceForStation(p.stationIndex);
        voiceOpts = gVoices
          .map(
            (v) =>
              `<option value="gemini:${v.id}" ${v.id === resolvedGemini ? 'selected' : ''}>✨ ${v.id} (${assign.genderLabel})</option>`
          )
          .join('');
      } else {
        const citVoices = filterVoicesByGender(allCitVoices, assign.gender);
        const resolvedCit = resolveVoiceForStation(p.stationIndex, allCitVoices);
        voiceOpts =
          citVoices.length > 0
            ? citVoices
                .map(
                  (v) =>
                    `<option value="cit:${v.id}" ${v.id === resolvedCit ? 'selected' : ''}>${v.name || v.id} (${assign.genderLabel})</option>`
                )
                .join('')
            : `<option value="cit:${assign.voiceId}" selected>${assign.voiceId} (${assign.genderLabel})</option>`;
      }

      return `
        <div class="voice-roster-row">
          <div class="voice-roster-top">
            <span class="voice-roster-name">${p.name}</span>
            <span class="voice-roster-role">${deptLabel} • ${p.role}</span>
            <span class="gender-pill ${assign.gender}">${genderBadge}</span>
            <button type="button" class="mini-ctrl-btn voice-play-agent" data-test-station="${p.stationIndex}" title="Nghe ${p.name} báo cáo nhiệm vụ" ${canSpeak ? '' : 'disabled'}>▶</button>
          </div>
          <div class="voice-roster-mission">${assign.mission}</div>
          <div class="voice-roster-selects">
            <select data-model-station="${p.stationIndex}" title="Chọn AI Model cho ${p.name}">${modelOpts}</select>
            <select data-voice-station="${p.stationIndex}" title="Chọn giọng ${assign.genderLabel} cho ${p.name}">${voiceOpts}</select>
          </div>
        </div>
      `;
    }).join('');

    for (const sel of rosterEl.querySelectorAll('[data-model-station]')) {
      sel.addEventListener('change', () => {
        updateAgentAssignment(Number(sel.dataset.modelStation), { modelId: sel.value });
      });
    }

    for (const sel of rosterEl.querySelectorAll('[data-voice-station]')) {
      sel.addEventListener('change', () => {
        const stIdx = Number(sel.dataset.voiceStation);
        const val = sel.value || '';
        if (val.startsWith('gemini:')) {
          updateAgentAssignment(stIdx, { geminiVoice: val.slice('gemini:'.length) });
        } else if (val.startsWith('cit:')) {
          updateAgentAssignment(stIdx, { voiceId: val.slice('cit:'.length) });
        } else {
          updateAgentAssignment(stIdx, { voiceId: val });
        }
      });
    }

    for (const btn of rosterEl.querySelectorAll('[data-test-station]')) {
      btn.addEventListener('click', () => {
        unlockAudioPlayback();
        const stIdx = Number(btn.dataset.testStation);
        const profile = ALL_PROFILES.find((item) => item.stationIndex === stIdx) || LEADER_PROFILE;
        const assign = getAgentAssignment(stIdx);
        const sample = `Xin chào, tôi là ${profile.name}, phụ trách ${profile.role}, vận hành bằng mô hình ${assign.model.name}. Nhiệm vụ cụ thể của tôi là ${assign.mission}.`;
        speakAsStation(stIdx, sample, true);
      });
    }
  }

  function renderStatus() {
    if (!statusBadgeEl) return;
    const activeEng = resolveActiveEngine();
    const canSpeak = isAnyEngineReady();
    const remote = normalizeBaseUrl(config.remoteUrl);

    statusBadgeEl.classList.remove('online', 'loading', 'offline');
    if (serverState.ready) {
      statusBadgeEl.classList.add('online');
      const isClone = detectedDirectUrl.endsWith(':8002') || String(serverState.dir || '').includes('cit-voice-clone');
      statusBadgeEl.textContent = remote ? '● CIT TUNNEL' : isClone ? '● CIT CLONE' : '● CIT VOICE';
    } else if (serverState.status === 'loading' || serverState.status === 'starting') {
      statusBadgeEl.classList.add('loading');
      statusBadgeEl.textContent =
        serverState.status === 'loading' ? '◐ ĐANG NẠP MODEL...' : '◐ ĐANG KHỞI ĐỘNG...';
    } else if (activeEng === 'gemini' && String(config.geminiApiKey || '').trim()) {
      statusBadgeEl.classList.add('online');
      statusBadgeEl.textContent = '✨ GEMINI TTS';
    } else if (activeEng === 'browser' && isBrowserTtsSupported) {
      statusBadgeEl.classList.add('online');
      statusBadgeEl.textContent = '🌐 WEB VOICE';
    } else {
      statusBadgeEl.classList.add('offline');
      statusBadgeEl.textContent = '○ CHƯA SẴN SÀNG';
    }

    if (dirPathEl) {
      dirPathEl.textContent = remote || detectedDirectUrl || serverState.dir || 'cit voice (127.0.0.1:8001)';
    }

    if (engineInfoEl) {
      if (activeEng === 'cit' && serverState.ready && serverState.health) {
        const h = serverState.health;
        const srKhz = h.sample_rate ? `${Math.round(h.sample_rate / 1000)} kHz` : '48 kHz';
        const modeLabel = remote ? 'Tunnel' : detectedDirectUrl ? 'Direct Local' : 'Local';
        engineInfoEl.textContent = `${h.engine || 'CIT Voice Clone'} • ${srKhz} • ${(serverState.voices || []).length} giọng (${modeLabel})`;
      } else if (serverState.status === 'loading' || serverState.status === 'starting') {
        engineInfoEl.textContent =
          serverState.health?.message || 'Đang tải VieNeu-TTS vào RAM, vui lòng chờ vài giây...';
      } else if (activeEng === 'gemini') {
        const hasKey = Boolean(String(config.geminiApiKey || '').trim());
        engineInfoEl.textContent = hasKey
          ? `Đang dùng ${config.geminiModel} (24 kHz • 19 giọng Nam/Nữ theo nhân sự)`
          : 'Hãy dán Gemini API Key ở trên (hoặc chuyển sang Tự động / Web Voice).';
      } else if (activeEng === 'browser') {
        engineInfoEl.textContent = isBrowserTtsSupported
          ? 'Đang dùng Giọng Nam/Nữ Trình Duyệt (chạy ngay trên web • có thể kết nối CIT / Gemini bất cứ lúc nào).'
          : 'Trình duyệt không hỗ trợ SpeechSynthesis.';
      } else {
        engineInfoEl.textContent = remote
          ? `Không kết nối được CIT Server tại ${remote}`
          : !hasLocalBridge
            ? 'Chưa thấy CIT Voice Clone (127.0.0.1:8002). Hãy mở E:\\New\\SOFT\\cit-voice-clone\\run.bat trên máy rồi bấm ↻ Kiểm tra.'
            : 'Chưa bật CIT Voice Local (hoặc hãy dùng Gemini / Web Voice).';
      }
    }

    const isRemote = Boolean(remote);
    if (btnStart) btnStart.disabled = isRemote || !hasLocalBridge || serverState.ready || serverState.status === 'starting';
    if (btnStop) btnStop.disabled = isRemote || !hasLocalBridge || !serverState.managedByHub;
    if (btnSpeak) btnSpeak.disabled = !canSpeak;
    if (btnConvo) btnConvo.disabled = !canSpeak;

    renderCloneList();
    renderRoster();
    notifyState();
  }

  function renderCloneList() {
    const customVoices = (serverState.voices || []).filter((v) => v.preset === false);
    if (cloneCountEl) {
      cloneCountEl.textContent = `${customVoices.length} giọng clone`;
    }
    if (!cloneListEl) return;
    if (customVoices.length === 0) {
      cloneListEl.innerHTML = '';
      return;
    }
    cloneListEl.innerHTML = customVoices
      .map((v) => {
        const f0 = v.f0_hz ? ` • F0 ${v.f0_hz}Hz` : '';
        const meta = `${v.gender === 'female' ? '♀ Nữ' : '♂ Nam'} • ${v.region || 'VN'}${f0}`;
        return `
          <div class="voice-clone-item">
            <div class="voice-clone-item-meta">
              <b>🧬 ${v.name || v.id}</b>
              <span>${meta}</span>
            </div>
            <div class="voice-clone-item-btns">
              <button type="button" class="mini-ctrl-btn send-btn" data-clone-play="${v.id}" title="Nghe thử giọng clone này">▶</button>
              <button type="button" class="mini-ctrl-btn" data-clone-leader="${v.id}" title="Gán cho Leader MRT">👑</button>
              <button type="button" class="mini-ctrl-btn" data-clone-del="${v.id}" title="Xóa giọng clone">🗑</button>
            </div>
          </div>`;
      })
      .join('');

    for (const btn of cloneListEl.querySelectorAll('[data-clone-play]')) {
      btn.addEventListener('click', () => {
        unlockAudioPlayback();
        const vid = btn.dataset.clonePlay;
        const txt = testInput?.value.trim() || 'Xin chào Sếp, đây là giọng tiếng Việt đã được clone.';
        playCitEndpoint('speak', { text: txt, voice_id: vid, speed: config.speed, format: 'wav' }, vid);
      });
    }
    for (const btn of cloneListEl.querySelectorAll('[data-clone-leader]')) {
      btn.addEventListener('click', () => {
        const vid = btn.dataset.cloneLeader;
        updateAgentAssignment(LEADER_STATION_IDX, { voiceId: vid });
        renderRoster();
        if (cloneStatusEl) cloneStatusEl.textContent = `✓ Đã gán "${vid}" cho Leader MRT.`;
      });
    }
    for (const btn of cloneListEl.querySelectorAll('[data-clone-del]')) {
      btn.addEventListener('click', async () => {
        const vid = btn.dataset.cloneDel;
        const remote = normalizeBaseUrl(config.remoteUrl);
        const directBase = remote || detectedDirectUrl;
        const url = directBase
          ? `${directBase}/api/voices/${encodeURIComponent(vid)}`
          : `/api/voice/clone/${encodeURIComponent(vid)}`;
        try {
          const r = await fetch(url, { method: 'DELETE' });
          if (!r.ok) throw new Error(`HTTP ${r.status}`);
          if (cloneStatusEl) cloneStatusEl.textContent = `Đã xóa giọng "${vid}".`;
          await refreshStatus();
        } catch (err) {
          if (cloneStatusEl) cloneStatusEl.textContent = `Lỗi xóa: ${err.message}`;
        }
      });
    }
  }

  function schedulePolling() {
    if (pollTimer) clearInterval(pollTimer);
    const intervalMs =
      serverState.status === 'starting' || serverState.status === 'loading' ? 2500 : 20000;
    pollTimer = setInterval(() => {
      if (isOpen() || serverState.status === 'starting' || serverState.status === 'loading') {
        refreshStatus();
      }
    }, intervalMs);
  }

  async function fetchDirectVoices(baseUrl) {
    try {
      const vRes = await fetch(`${baseUrl}/voices`);
      if (vRes.ok) {
        const vData = await vRes.json();
        if (Array.isArray(vData)) return vData;
        if (Array.isArray(vData?.voices)) return vData.voices;
      }
    } catch {
      // fallback below
    }
    try {
      const apiRes = await fetch(`${baseUrl}/api/voices`);
      if (apiRes.ok) {
        const apiData = await apiRes.json();
        if (Array.isArray(apiData)) return apiData;
        if (Array.isArray(apiData?.voices)) return apiData.voices;
      }
    } catch {
      // ignore
    }
    return [];
  }

  async function refreshStatus() {
    const remote = normalizeBaseUrl(config.remoteUrl);
    try {
      if (remote) {
        hasLocalBridge = false;
        detectedDirectUrl = '';
        const healthRes = await fetch(`${remote}/health`);
        if (!healthRes.ok) throw new Error(`HTTP ${healthRes.status}`);
        const health = await healthRes.json();
        const ready = health?.status === 'ok';
        const voices = ready ? await fetchDirectVoices(remote) : [];
        serverState = {
          installed: true,
          serverReachable: true,
          ready,
          status: health?.status || 'ok',
          managedByHub: false,
          dir: remote,
          health,
          voices,
        };
        renderStatus();
        return serverState;
      }

      try {
        const res = await fetch('/api/voice/status');
        const ctype = res.headers.get('content-type') || '';
        if (res.ok && ctype.includes('application/json')) {
          const data = await res.json();
          if (data && typeof data === 'object' && 'serverReachable' in data) {
            hasLocalBridge = true;
            detectedDirectUrl = '';
            const prevStatus = serverState.status;
            serverState = data;
            renderStatus();
            if (
              !autoStartAttempted &&
              data.installed &&
              !data.serverReachable &&
              data.status === 'offline' &&
              (config.engineMode === 'auto' || config.engineMode === 'cit')
            ) {
              autoStartAttempted = true;
              void startServer();
            }
            if (prevStatus !== serverState.status) {
              schedulePolling();
            }
            return serverState;
          }
        }
      } catch {
        // Static hosted site (e.g., https://nguyenthanhazt.tech/mrt-soft-hub/) has no /api/voice/status
      }

      hasLocalBridge = false;
      for (const candidate of LOCAL_DIRECT_CANDIDATES) {
        try {
          const healthRes = await fetch(`${candidate}/health`);
          if (!healthRes.ok) continue;
          const health = await healthRes.json();
          if (!health || typeof health !== 'object') continue;
          detectedDirectUrl = candidate;
          const ready = health.status === 'ok';
          const voices = ready ? await fetchDirectVoices(candidate) : [];
          const prevStatus = serverState.status;
          serverState = {
            installed: true,
            serverReachable: true,
            ready,
            status: health.status || 'ok',
            managedByHub: false,
            dir: candidate,
            health,
            voices,
          };
          renderStatus();
          if (prevStatus !== serverState.status) {
            schedulePolling();
          }
          return serverState;
        } catch {
          // Try next local candidate
        }
      }

      detectedDirectUrl = '';
      serverState.ready = false;
      serverState.serverReachable = false;
      serverState.status = 'offline';
      serverState.voices = [];
      renderStatus();
    } catch {
      detectedDirectUrl = '';
      serverState.ready = false;
      serverState.serverReachable = false;
      serverState.status = 'offline';
      renderStatus();
    }
    return serverState;
  }

  async function startServer() {
    if (normalizeBaseUrl(config.remoteUrl)) {
      refreshStatus();
      return;
    }
    if (speakingStatusEl) {
      speakingStatusEl.textContent = 'Đang khởi động CIT Voice Studio (lần đầu nạp model ~15–30s)...';
    }
    try {
      const res = await fetch('/api/voice/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{}',
      });
      const data = await res.json();
      if (!res.ok || data.ok === false) {
        throw new Error(data.error || `HTTP ${res.status}`);
      }
      serverState = data;
      renderStatus();
      schedulePolling();
      if (speakingStatusEl) {
        speakingStatusEl.textContent = data.ready
          ? 'CIT Voice Studio đã sẵn sàng phát giọng nói!'
          : 'Đã bật máy chủ CIT Voice — đang nạp mô hình giọng nói...';
      }
    } catch (err) {
      if (speakingStatusEl) speakingStatusEl.textContent = `Lỗi bật server: ${err.message}`;
    }
  }

  async function stopServer() {
    stopSpeaking();
    try {
      const res = await fetch('/api/voice/stop', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{}',
      });
      const data = await res.json();
      serverState = data;
      renderStatus();
      if (speakingStatusEl) speakingStatusEl.textContent = 'Đã tắt máy chủ CIT Voice.';
    } catch (err) {
      if (speakingStatusEl) speakingStatusEl.textContent = `Lỗi dừng server: ${err.message}`;
    }
  }

  function revokeCurrentUrl() {
    if (currentObjectUrl) {
      URL.revokeObjectURL(currentObjectUrl);
      currentObjectUrl = null;
    }
  }

  function stopAudioElements() {
    if (audioPlayer) {
      audioPlayer.onended = null;
      audioPlayer.onerror = null;
      audioPlayer.pause();
      audioPlayer.removeAttribute('src');
      audioPlayer.load();
    }
    if (webAudioSource) {
      try {
        webAudioSource.onended = null;
        webAudioSource.stop();
      } catch {
        // ignore
      }
      webAudioSource = null;
    }
    revokeCurrentUrl();
  }

  function stopSpeaking() {
    speechSessionToken += 1;
    if (activeAbort) {
      activeAbort.abort();
      activeAbort = null;
    }
    if (isBrowserTtsSupported) {
      window.speechSynthesis.cancel();
    }
    stopAudioElements();
    if (speakingStatusEl) speakingStatusEl.textContent = 'Đã dừng phát âm thanh.';
  }

  async function playBlobAudio(blob, speakerLabel, durationSec = '', waitForEnd = false, playbackRateOverride = null) {
    stopAudioElements();
    currentObjectUrl = URL.createObjectURL(blob);
    if (!audioPlayer) return true;

    const effectiveRate = playbackRateOverride !== null ? Number(playbackRateOverride) || 1.0 : Number(config.speed) || 1.0;
    audioPlayer.src = currentObjectUrl;
    audioPlayer.playbackRate = effectiveRate;

    if (speakingStatusEl) {
      speakingStatusEl.textContent = durationSec
        ? `Đang phát: ${speakerLabel} (${durationSec}s • Giọng AI)`
        : `Đang phát: ${speakerLabel} (Giọng AI)`;
    }

    return new Promise((resolve) => {
      let settled = false;
      const done = (ok) => {
        if (settled) return;
        settled = true;
        resolve(ok);
      };
      audioPlayer.onended = () => {
        if (speakingStatusEl) speakingStatusEl.textContent = `Đã đọc xong (${speakerLabel}).`;
        done(true);
      };
      audioPlayer.onerror = () => done(false);
      audioPlayer
        .play()
        .then(() => {
          if (!waitForEnd) done(true);
        })
        .catch(async () => {
          // Fallback to Web Audio API if <audio>.play() was blocked after async fetch
          try {
            const Ctx = window.AudioContext || window.webkitAudioContext;
            if (Ctx) {
              if (!webAudioCtx || webAudioCtx.state === 'closed') webAudioCtx = new Ctx();
              if (webAudioCtx.state === 'suspended') await webAudioCtx.resume();
              const arrBuf = await blob.arrayBuffer();
              const decoded = await webAudioCtx.decodeAudioData(arrBuf);
              const src = webAudioCtx.createBufferSource();
              src.buffer = decoded;
              src.playbackRate.value = effectiveRate;
              src.connect(webAudioCtx.destination);
              webAudioSource = src;
              src.onended = () => {
                if (webAudioSource === src) webAudioSource = null;
                if (speakingStatusEl) speakingStatusEl.textContent = `Đã đọc xong (${speakerLabel}).`;
                done(true);
              };
              src.start(0);
              if (!waitForEnd) done(true);
              return;
            }
          } catch {
            // Fall through to manual play hint
          }
          if (speakingStatusEl) {
            speakingStatusEl.textContent = `Đã tạo audio (${speakerLabel}) — bấm ▶ trên trình phát để nghe.`;
          }
          done(true);
        });
    });
  }

  async function playCitEndpoint(pathSuffix, payload, speakerLabel) {
    if (!serverState.ready) {
      await refreshStatus();
      if (!serverState.ready) return false;
    }

    if (activeAbort) activeAbort.abort();
    const controller = new AbortController();
    activeAbort = controller;

    if (speakingStatusEl) {
      speakingStatusEl.textContent = `Đang tổng hợp CIT Voice "${speakerLabel}"...`;
    }

    const remote = normalizeBaseUrl(config.remoteUrl);
    const directBase = remote || detectedDirectUrl;
    const url = directBase
      ? `${directBase}${pathSuffix === 'speak' ? '/api/tts/generate' : '/api/tts/conversation'}`
      : `/api/voice/${pathSuffix}`;

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.detail || errJson.error || `HTTP ${res.status}`);
      }

      const blob = await res.blob();
      if (controller.signal.aborted) return false;

      const dur = res.headers.get('X-Duration-Seconds') || '';
      return await playBlobAudio(blob, speakerLabel, dur, false, 1.0);
    } catch (err) {
      if (err?.name === 'AbortError') return false;
      if (speakingStatusEl) speakingStatusEl.textContent = `Lỗi tạo giọng CIT: ${err.message}`;
      return false;
    } finally {
      if (activeAbort === controller) activeAbort = null;
    }
  }

  async function speakViaGemini(text, stationIndex, speakerLabel, waitForEnd = false) {
    const apiKey = String(config.geminiApiKey || '').trim();
    if (!apiKey) {
      if (speakingStatusEl) {
        speakingStatusEl.textContent = 'Chưa có Gemini API Key. Hãy nhập Key trong cửa sổ 🔊 AI Voice.';
      }
      return false;
    }

    if (activeAbort) activeAbort.abort();
    const controller = new AbortController();
    activeAbort = controller;

    const voiceName = resolveGeminiVoiceForStation(stationIndex);
    const modelId = config.geminiModel || GEMINI_TTS_MODELS[0].id;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelId)}:generateContent?key=${encodeURIComponent(apiKey)}`;

    if (speakingStatusEl) {
      speakingStatusEl.textContent = `✨ Đang tổng hợp ${modelId} (${voiceName}) cho "${speakerLabel}"...`;
    }

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `Đọc tự nhiên bằng tiếng Việt rõ ràng, truyền cảm, đúng nhịp điệu chuyên nghiệp: ${text}`,
                },
              ],
            },
          ],
          generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: {
                  voiceName,
                },
              },
            },
          },
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = data?.error?.message || `HTTP ${res.status}`;
        if (res.status === 429 || /quota|resource_exhausted/i.test(msg)) {
          const nextModel = autoSwitchOnQuotaExhausted(modelId);
          if (nextModel && nextModel.id.startsWith('gemini-') && nextModel.id !== modelId) {
            config.geminiModel = nextModel.id;
            saveConfig(config);
          }
          const usable = getEnergySnapshot().filter((m) => m.usable).map((m) => m.label).join(', ');
          throw new Error(`Hết hạn mức ${modelId} (429) — đã tự chuyển sang ${nextModel?.label || 'CIT Voice'}. Dùng được: ${usable}`);
        }
        throw new Error(msg);
      }
      consumeModelEnergy(modelId, 10);

      const parts = data?.candidates?.[0]?.content?.parts || [];
      const audioPart = parts.find((p) => p?.inlineData?.data);
      if (!audioPart) {
        throw new Error('Gemini không trả về dữ liệu audio (kiểm tra model TTS hỗ trợ AUDIO).');
      }

      if (controller.signal.aborted) return false;
      const blob = pcmBase64ToAudioBlob(audioPart.inlineData.data, audioPart.inlineData.mimeType);
      return await playBlobAudio(blob, `${speakerLabel} • ${voiceName}`, '', waitForEnd);
    } catch (err) {
      if (err?.name === 'AbortError') return false;
      if (speakingStatusEl) speakingStatusEl.textContent = `Lỗi Gemini TTS: ${err.message}`;
      return false;
    } finally {
      if (activeAbort === controller) activeAbort = null;
    }
  }

  function speakViaBrowser(text, stationIndex, speakerLabel) {
    if (!isBrowserTtsSupported) {
      if (speakingStatusEl) speakingStatusEl.textContent = 'Trình duyệt không hỗ trợ đọc giọng nói.';
      return Promise.resolve(false);
    }

    const assign = getAgentAssignment(stationIndex);
    const token = speechSessionToken;
    window.speechSynthesis.cancel();

    return new Promise((resolve) => {
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'vi-VN';
      utter.rate = Math.min(1.6, Math.max(0.7, Number(config.speed) || 1.05));
      utter.pitch = assign.gender === 'female' ? 1.12 : 0.86;
      const picked = getBrowserVietnameseVoice(assign.gender);
      if (picked) utter.voice = picked;

      if (speakingStatusEl) {
        speakingStatusEl.textContent = `🌐 Đang đọc Web Voice (${assign.genderLabel}): ${speakerLabel}`;
      }

      utter.onend = () => {
        if (speechSessionToken === token && speakingStatusEl) {
          speakingStatusEl.textContent = `Đã đọc xong (${speakerLabel}).`;
        }
        resolve(true);
      };
      utter.onerror = () => resolve(false);
      window.speechSynthesis.speak(utter);
    });
  }

  function speak(text, { voiceId = serverState.voices?.[0]?.id || 'Giọng của tôi', speakerLabel = 'Leader MRT', stationIndex = LEADER_STATION_IDX } = {}) {
    const clean = String(text || '').trim();
    if (!clean) return Promise.resolve(false);

    const eng = resolveActiveEngine();
    if (eng === 'cit') {
      return playCitEndpoint(
        'speak',
        {
          text: clean,
          voice_id: voiceId,
          speed: config.speed,
          format: 'wav',
        },
        speakerLabel
      );
    }
    if (eng === 'gemini') {
      return speakViaGemini(clean, stationIndex, speakerLabel, false);
    }
    return speakViaBrowser(clean, stationIndex, speakerLabel);
  }

  function speakAsStation(stationIndex, text, force = false) {
    if (!force && (!config.enabled || !isAnyEngineReady())) return Promise.resolve(false);
    const idx = Number(stationIndex);
    const profile = ALL_PROFILES.find((p) => p.stationIndex === idx) || LEADER_PROFILE;
    const assign = getAgentAssignment(idx);
    const activeEng = resolveActiveEngine();
    const voiceId =
      activeEng === 'gemini'
        ? resolveGeminiVoiceForStation(idx)
        : resolveVoiceForStation(idx, serverState.voices);
    const speakerTitle = idx === LEADER_STATION_IDX ? 'Leader MRT' : profile.name;

    return speak(text, {
      voiceId,
      stationIndex: idx,
      speakerLabel: `${speakerTitle} • ${assign.model.name} (${voiceId} • ${assign.genderLabel})`,
    });
  }

  function speakAsLeader(text, force = false) {
    return speakAsStation(LEADER_STATION_IDX, text, force);
  }

  function speakAsAgent(agentName, text, force = false) {
    const lower = String(agentName || '').toLowerCase();
    const matched = ALL_PROFILES.find((p) => p.name.toLowerCase() === lower);
    return speakAsStation(matched ? matched.stationIndex : 0, text, force);
  }

  async function playConversation(turns) {
    if (!Array.isArray(turns) || turns.length === 0) return false;
    const mapped = turns.map((t) => {
      let stIdx = Number.isInteger(t.stationIndex) ? t.stationIndex : null;
      if (stIdx === null || stIdx < 0) {
        const lower = String(t.speaker || '').toLowerCase();
        const found = ALL_PROFILES.find((p) => lower.includes(p.name.toLowerCase()));
        stIdx = found ? found.stationIndex : LEADER_STATION_IDX;
      }
      return {
        stationIndex: stIdx,
        speaker: t.speaker || 'AI',
        text: t.text,
        voice_id: t.voice_id || resolveVoiceForStation(stIdx, serverState.voices),
      };
    });

    const eng = resolveActiveEngine();
    if (eng === 'cit') {
      return playCitEndpoint(
        'conversation',
        {
          turns: mapped.map(({ speaker, text, voice_id }) => ({ speaker, text, voice_id })),
          silence_duration: 0.35,
          speed: config.speed,
          format: 'wav',
        },
        `Hội thoại ${mapped.length} AI Agent`
      );
    }

    stopSpeaking();
    const token = ++speechSessionToken;
    for (const turn of mapped) {
      if (speechSessionToken !== token) return false;
      const assign = getAgentAssignment(turn.stationIndex);
      if (eng === 'gemini') {
        const ok = await speakViaGemini(turn.text, turn.stationIndex, `${turn.speaker} (${assign.genderLabel})`, true);
        if (!ok || speechSessionToken !== token) return false;
      } else {
        await speakViaBrowser(turn.text, turn.stationIndex, `${turn.speaker} (${assign.genderLabel})`);
      }
    }
    return true;
  }

  function toggle(forceOpen) {
    if (!windowEl) return;
    const nextOpen = typeof forceOpen === 'boolean' ? forceOpen : windowEl.classList.contains('hidden');
    windowEl.classList.toggle('hidden', !nextOpen);
    if (nextOpen) {
      windowEl.classList.remove('minimized');
      const minBtn = document.getElementById('btn-min-voice');
      if (minBtn) minBtn.textContent = '–';
      refreshStatus();
    }
    notifyState();
  }

  function setAutoEnabled(val) {
    config.enabled = Boolean(val);
    saveConfig(config);
    if (!config.enabled) stopSpeaking();
    notifyState();
  }

  function init() {
    if (speedSlider) speedSlider.value = String(config.speed);
    if (speedValEl) speedValEl.textContent = `${Number(config.speed).toFixed(2)}x`;
    if (chkSupreme) chkSupreme.checked = Boolean(config.autoReadSupreme);
    if (chkAgent) chkAgent.checked = Boolean(config.autoReadAgent);
    if (chkStage) chkStage.checked = Boolean(config.autoReadStage);

    if (engineModeSel) engineModeSel.value = config.engineMode || 'auto';
    if (geminiModelSel) geminiModelSel.value = config.geminiModel || GEMINI_TTS_MODELS[0].id;
    if (geminiKeyInput) geminiKeyInput.value = config.geminiApiKey || '';
    if (remoteUrlInput) remoteUrlInput.value = config.remoteUrl || '';

    engineModeSel?.addEventListener('change', () => {
      config.engineMode = engineModeSel.value;
      saveConfig(config);
      renderStatus();
    });

    geminiModelSel?.addEventListener('change', () => {
      config.geminiModel = geminiModelSel.value;
      saveConfig(config);
      renderStatus();
    });

    btnSaveGemini?.addEventListener('click', () => {
      config.geminiApiKey = (geminiKeyInput?.value || '').trim();
      saveConfig(config);
      if (config.geminiApiKey && config.engineMode === 'browser') {
        config.engineMode = 'gemini';
        if (engineModeSel) engineModeSel.value = 'gemini';
        saveConfig(config);
      }
      renderStatus();
      if (speakingStatusEl) {
        speakingStatusEl.textContent = config.geminiApiKey
          ? `Đã lưu Gemini API Key (${config.geminiModel}). Sẵn sàng đọc!`
          : 'Đã xóa Gemini API Key khỏi trình duyệt.';
      }
    });

    btnConnectUrl?.addEventListener('click', () => {
      config.remoteUrl = normalizeBaseUrl(remoteUrlInput?.value || '');
      saveConfig(config);
      refreshStatus();
    });

    speedSlider?.addEventListener('input', () => {
      config.speed = Number(speedSlider.value) || 1.05;
      if (speedValEl) speedValEl.textContent = `${config.speed.toFixed(2)}x`;
      if (audioPlayer && !audioPlayer.paused) {
        audioPlayer.playbackRate = config.speed;
      }
      saveConfig(config);
    });

    chkSupreme?.addEventListener('change', () => {
      config.autoReadSupreme = chkSupreme.checked;
      saveConfig(config);
    });
    chkAgent?.addEventListener('change', () => {
      config.autoReadAgent = chkAgent.checked;
      saveConfig(config);
    });
    chkStage?.addEventListener('change', () => {
      config.autoReadStage = chkStage.checked;
      saveConfig(config);
    });

    btnStart?.addEventListener('click', startServer);
    btnStop?.addEventListener('click', stopServer);
    btnRefresh?.addEventListener('click', refreshStatus);
    btnOpenStudio?.addEventListener('click', async () => {
      const targetUrl = normalizeBaseUrl(config.remoteUrl) || detectedDirectUrl || serverState.url || 'http://127.0.0.1:8001';
      if (!serverState.ready && !normalizeBaseUrl(config.remoteUrl) && hasLocalBridge) {
        await startServer();
      }
      window.open(targetUrl.replace(/\/+$/, '') + '/', '_blank', 'noopener');
    });

    btnRecord?.addEventListener('click', async () => {
      if (isRecordingSample) return;
      if (!navigator.mediaDevices?.getUserMedia) {
        if (cloneStatusEl) cloneStatusEl.textContent = '⚠ Trình duyệt không hỗ trợ thu micro.';
        return;
      }
      isRecordingSample = true;
      btnRecord.disabled = true;
      btnRecord.textContent = '⏺ 5s...';
      if (cloneStatusEl) cloneStatusEl.textContent = '🎙 Đang thu âm mẫu 5 giây — hãy nói 1 câu tiếng Việt rõ ràng...';
      let stream = null;
      let ctx = null;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const Ctx = window.AudioContext || window.webkitAudioContext;
        ctx = new Ctx();
        const src = ctx.createMediaStreamSource(stream);
        const proc = ctx.createScriptProcessor(4096, 1, 1);
        const chunks = [];
        proc.onaudioprocess = (ev) => {
          chunks.push(new Float32Array(ev.inputBuffer.getChannelData(0)));
        };
        src.connect(proc);
        proc.connect(ctx.destination);
        for (let sec = 5; sec > 0; sec--) {
          btnRecord.textContent = `⏺ ${sec}s...`;
          await new Promise((r) => setTimeout(r, 1000));
        }
        proc.disconnect();
        src.disconnect();
        const total = chunks.reduce((acc, c) => acc + c.length, 0);
        const merged = new Float32Array(total);
        let pos = 0;
        for (const c of chunks) {
          merged.set(c, pos);
          pos += c.length;
        }
        recordedCloneBlob = encodeMonoWav(merged, ctx.sampleRate || 44100);
        if (cloneFileInput) cloneFileInput.value = '';
        if (cloneStatusEl) cloneStatusEl.textContent = '✓ Đã thu xong 5s WAV — nhập tên giọng rồi bấm "Tạo & Lưu Giọng Clone"!';
      } catch (err) {
        if (cloneStatusEl) cloneStatusEl.textContent = `⚠ Lỗi micro: ${err.message}`;
      } finally {
        stream?.getTracks().forEach((t) => t.stop());
        ctx?.close().catch(() => {});
        isRecordingSample = false;
        btnRecord.disabled = false;
        btnRecord.textContent = '🎙 Thu 5s';
      }
    });

    cloneFileInput?.addEventListener('change', () => {
      if (cloneFileInput.files?.length) {
        recordedCloneBlob = null;
        if (cloneStatusEl) cloneStatusEl.textContent = `Đã chọn: ${cloneFileInput.files[0].name}`;
      }
    });

    cloneForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      unlockAudioPlayback();
      const name = (cloneNameInput?.value || '').trim();
      const file = cloneFileInput?.files?.[0] || null;
      const audioBlob = file || recordedCloneBlob;
      if (!name) {
        if (cloneStatusEl) cloneStatusEl.textContent = '⚠ Hãy nhập tên giọng clone.';
        return;
      }
      if (!audioBlob) {
        if (cloneStatusEl) cloneStatusEl.textContent = '⚠ Hãy chọn file âm thanh (.wav/.mp3) hoặc bấm "Thu 5s".';
        return;
      }
      if (!serverState.ready && hasLocalBridge) {
        await startServer();
      }
      const fd = new FormData();
      fd.append('name', name);
      fd.append('gender', cloneGenderSel?.value || 'male');
      fd.append('region', cloneRegionSel?.value || 'Bắc');
      fd.append('ref_text', (cloneRefTextInput?.value || '').trim());
      fd.append('description', 'Giọng clone từ MRT SOFT HUB');
      fd.append('audio', audioBlob, file ? file.name : 'recorded-sample.wav');

      if (btnCloneSubmit) btnCloneSubmit.disabled = true;
      if (cloneStatusEl) cloneStatusEl.textContent = '⏳ Đang phân tích & lưu giọng clone...';
      try {
        const remote = normalizeBaseUrl(config.remoteUrl);
        const directBase = remote || detectedDirectUrl;
        const url = directBase ? `${directBase}/api/voices/clone` : '/api/voice/clone';
        const res = await fetch(url, { method: 'POST', body: fd });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || data.ok === false) {
          throw new Error(data.detail || data.error || `HTTP ${res.status}`);
        }
        const created = data.voice;
        recordedCloneBlob = null;
        if (cloneNameInput) cloneNameInput.value = '';
        if (cloneRefTextInput) cloneRefTextInput.value = '';
        if (cloneFileInput) cloneFileInput.value = '';
        if (cloneStatusEl) {
          cloneStatusEl.textContent = `✅ Đã tạo "${created.name}" (F0 ${created.f0_hz || '?'}Hz) — đang đọc thử...`;
        }
        await refreshStatus();
        const sampleTxt = testInput?.value.trim() || `Xin chào Sếp, đây là giọng clone ${name} vừa tạo thành công.`;
        await playCitEndpoint('speak', { text: sampleTxt, voice_id: created.id, speed: config.speed, format: 'wav' }, created.name);
      } catch (err) {
        if (cloneStatusEl) cloneStatusEl.textContent = `⚠ Lỗi clone: ${err.message}`;
      } finally {
        if (btnCloneSubmit) btnCloneSubmit.disabled = false;
      }
    });

    btnClose?.addEventListener('click', () => toggle(false));
    btnCancel?.addEventListener('click', stopSpeaking);
    btnResetRoster?.addEventListener('click', () => {
      resetAllAgentAssignments();
      renderRoster();
    });

    testForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      unlockAudioPlayback();
      const txt = testInput?.value.trim();
      if (!txt) return;
      speakAsLeader(txt, true);
    });

    btnConvo?.addEventListener('click', () => {
      unlockAudioPlayback();
      const turns = getLatestConversationTurns?.() || [];
      if (turns.length === 0) {
        if (speakingStatusEl) speakingStatusEl.textContent = 'Chưa có lượt hội thoại nào giữa các AI Agent.';
        return;
      }
      playConversation(turns);
    });

    onAgentAssignmentChange(() => renderRoster());

    if (isBrowserTtsSupported) {
      window.speechSynthesis.onvoiceschanged = () => {
        if (resolveActiveEngine() === 'browser') renderStatus();
      };
    }

    refreshStatus();
    schedulePolling();
  }

  return {
    init,
    toggle,
    startServer,
    stopServer,
    refreshStatus,
    speak,
    speakAsStation,
    speakAsLeader,
    speakAsAgent,
    playConversation,
    stopSpeaking,
    setAutoEnabled,
    getAvailableVoices: () => [...(serverState.voices || [])],
    getState: () => ({
      ...serverState,
      activeEngine: resolveActiveEngine(),
      ready: isAnyEngineReady(),
      config: { ...config },
    }),
  };
}
