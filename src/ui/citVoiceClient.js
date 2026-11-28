import {
  AI_MODEL_CATALOG,
  getAgentAssignment,
  updateAgentAssignment,
  resetAllAgentAssignments,
  filterVoicesByGender,
  resolveVoiceForStation,
  onAgentAssignmentChange,
} from '../sim/agentModels.js';
import {
  AGENT_PROFILES_18,
  LEADER_PROFILE,
  LEADER_STATION_IDX,
} from '../sim/agentNetwork.js';

const STORAGE_KEY = 'mrt_cit_voice_cfg_v1';

const DEFAULT_CONFIG = {
  enabled: true,
  speed: 1.05,
  autoReadSupreme: true,
  autoReadAgent: true,
  autoReadStage: false,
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
  const btnClose = document.getElementById('btn-close-voice');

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
  let serverState = {
    installed: false,
    serverReachable: false,
    ready: false,
    status: 'offline',
    voices: [],
    health: null,
    dir: 'E:\\New\\SOFT\\cit voice',
  };
  let activeAbort = null;
  let currentObjectUrl = null;
  let pollTimer = null;

  function isOpen() {
    return Boolean(windowEl && !windowEl.classList.contains('hidden'));
  }

  function notifyState() {
    onStateChange?.({
      isOpen: isOpen(),
      ready: serverState.ready,
      status: serverState.status,
      enabled: config.enabled,
    });
  }

  function renderRoster() {
    if (!rosterEl) return;
    const allVoices = serverState.voices || [];

    rosterEl.innerHTML = ALL_PROFILES.map((p) => {
      const assign = getAgentAssignment(p.stationIndex);
      const genderVoices = filterVoicesByGender(allVoices, assign.gender);
      const resolvedVoice = resolveVoiceForStation(p.stationIndex, allVoices);
      const genderBadge = assign.gender === 'female' ? '♀ Nữ' : '♂ Nam';
      const deptLabel = p.stationIndex === LEADER_STATION_IDX ? 'Điều hành' : p.dept.shortName;

      const modelOpts = AI_MODEL_CATALOG.map(
        (m) => `<option value="${m.id}" ${m.id === assign.modelId ? 'selected' : ''}>${m.name}</option>`
      ).join('');

      const voiceOpts =
        genderVoices.length > 0
          ? genderVoices
              .map(
                (v) =>
                  `<option value="${v.id}" ${v.id === resolvedVoice ? 'selected' : ''}>${v.name || v.id} (${assign.genderLabel})</option>`
              )
              .join('')
          : `<option value="${assign.voiceId}" selected>${assign.voiceId} (${assign.genderLabel})</option>`;

      return `
        <div class="voice-roster-row">
          <div class="voice-roster-top">
            <span class="voice-roster-name">${p.name}</span>
            <span class="voice-roster-role">${deptLabel} • ${p.role}</span>
            <span class="gender-pill ${assign.gender}">${genderBadge}</span>
            <button type="button" class="mini-ctrl-btn voice-play-agent" data-test-station="${p.stationIndex}" title="Nghe ${p.name} báo cáo nhiệm vụ" ${serverState.ready ? '' : 'disabled'}>▶</button>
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
        updateAgentAssignment(Number(sel.dataset.voiceStation), { voiceId: sel.value });
      });
    }

    for (const btn of rosterEl.querySelectorAll('[data-test-station]')) {
      btn.addEventListener('click', () => {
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
    statusBadgeEl.classList.remove('online', 'loading', 'offline');
    if (serverState.ready) {
      statusBadgeEl.classList.add('online');
      statusBadgeEl.textContent = '● ĐÃ KẾT NỐI';
    } else if (serverState.status === 'loading' || serverState.status === 'starting') {
      statusBadgeEl.classList.add('loading');
      statusBadgeEl.textContent =
        serverState.status === 'loading' ? '◐ ĐANG NẠP MODEL...' : '◐ ĐANG KHỞI ĐỘNG...';
    } else {
      statusBadgeEl.classList.add('offline');
      statusBadgeEl.textContent = '○ CHƯA BẬT';
    }

    if (dirPathEl) {
      dirPathEl.textContent = serverState.dir || 'E:\\New\\SOFT\\cit voice';
    }

    if (engineInfoEl) {
      if (serverState.ready && serverState.health) {
        const h = serverState.health;
        const srKhz = h.sample_rate ? `${Math.round(h.sample_rate / 1000)} kHz` : '';
        engineInfoEl.textContent = `${h.engine || 'CIT Voice Studio'} • ${srKhz} • ${(serverState.voices || []).length} giọng đọc`;
      } else if (serverState.status === 'loading' || serverState.status === 'starting') {
        engineInfoEl.textContent =
          serverState.health?.message || 'Đang tải VieNeu-TTS vào RAM, vui lòng chờ vài giây...';
      } else if (!serverState.installed) {
        engineInfoEl.textContent = 'Không tìm thấy thư mục E:\\New\\SOFT\\cit voice (.venv)';
      } else {
        engineInfoEl.textContent = 'Sẵn sàng khởi động CIT Voice Studio tại cổng 8001';
      }
    }

    if (btnStart) btnStart.disabled = serverState.ready || serverState.status === 'starting';
    if (btnStop) btnStop.disabled = !serverState.managedByHub;
    if (btnSpeak) btnSpeak.disabled = !serverState.ready;
    if (btnConvo) btnConvo.disabled = !serverState.ready;

    renderRoster();
    notifyState();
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

  async function refreshStatus() {
    try {
      const res = await fetch('/api/voice/status');
      const data = await res.json();
      if (res.ok && data.ok !== false) {
        const prevStatus = serverState.status;
        serverState = data;
        renderStatus();
        if (prevStatus !== serverState.status) {
          schedulePolling();
        }
      }
    } catch {
      serverState.ready = false;
      serverState.status = 'offline';
      renderStatus();
    }
    return serverState;
  }

  async function startServer() {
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

  function stopSpeaking() {
    if (activeAbort) {
      activeAbort.abort();
      activeAbort = null;
    }
    if (audioPlayer) {
      audioPlayer.pause();
      audioPlayer.removeAttribute('src');
      audioPlayer.load();
    }
    revokeCurrentUrl();
    if (speakingStatusEl) speakingStatusEl.textContent = 'Đã dừng phát âm thanh.';
  }

  async function playAudioEndpoint(endpoint, payload, speakerLabel) {
    if (!serverState.ready) {
      await refreshStatus();
      if (!serverState.ready) return false;
    }

    if (activeAbort) {
      activeAbort.abort();
    }
    const controller = new AbortController();
    activeAbort = controller;

    if (speakingStatusEl) {
      speakingStatusEl.textContent = `Đang tổng hợp giọng "${speakerLabel}"...`;
    }

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || `HTTP ${res.status}`);
      }

      const blob = await res.blob();
      if (controller.signal.aborted) return false;

      revokeCurrentUrl();
      currentObjectUrl = URL.createObjectURL(blob);
      if (audioPlayer) {
        audioPlayer.src = currentObjectUrl;
        audioPlayer.onended = () => {
          if (speakingStatusEl) speakingStatusEl.textContent = `Đã đọc xong (${speakerLabel}).`;
        };
        await audioPlayer.play().catch(() => {
          if (speakingStatusEl) {
            speakingStatusEl.textContent = `Đã tạo audio (${speakerLabel}) — bấm ▶ trên trình phát để nghe.`;
          }
        });
      }

      const dur = res.headers.get('X-Duration-Seconds');
      if (speakingStatusEl) {
        speakingStatusEl.textContent = dur
          ? `Đang phát: ${speakerLabel} (${dur}s • Giọng AI)`
          : `Đang phát: ${speakerLabel} (Giọng AI)`;
      }
      return true;
    } catch (err) {
      if (err?.name === 'AbortError') return false;
      if (speakingStatusEl) speakingStatusEl.textContent = `Lỗi tạo giọng: ${err.message}`;
      return false;
    } finally {
      if (activeAbort === controller) {
        activeAbort = null;
      }
    }
  }

  function speak(text, { voiceId = 'Hải Đăng', speakerLabel = 'Leader MRT' } = {}) {
    const clean = String(text || '').trim();
    if (!clean) return Promise.resolve(false);
    return playAudioEndpoint(
      '/api/voice/speak',
      {
        text: clean,
        voice_id: voiceId,
        speed: config.speed,
        format: 'wav',
      },
      speakerLabel
    );
  }

  function speakAsStation(stationIndex, text, force = false) {
    if (!force && (!config.enabled || !serverState.ready)) return Promise.resolve(false);
    const idx = Number(stationIndex);
    const profile = ALL_PROFILES.find((p) => p.stationIndex === idx) || LEADER_PROFILE;
    const assign = getAgentAssignment(idx);
    const voiceId = resolveVoiceForStation(idx, serverState.voices);
    const speakerTitle = idx === LEADER_STATION_IDX ? 'Leader MRT' : profile.name;
    return speak(text, {
      voiceId,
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

  function playConversation(turns) {
    if (!Array.isArray(turns) || turns.length === 0) return Promise.resolve(false);
    const mapped = turns.map((t) => {
      let stIdx = Number.isInteger(t.stationIndex) ? t.stationIndex : null;
      if (stIdx === null || stIdx < 0) {
        const lower = String(t.speaker || '').toLowerCase();
        const found = ALL_PROFILES.find((p) => lower.includes(p.name.toLowerCase()));
        stIdx = found ? found.stationIndex : LEADER_STATION_IDX;
      }
      return {
        speaker: t.speaker || 'AI',
        text: t.text,
        voice_id: t.voice_id || resolveVoiceForStation(stIdx, serverState.voices),
      };
    });
    return playAudioEndpoint(
      '/api/voice/conversation',
      {
        turns: mapped,
        silence_duration: 0.35,
        speed: config.speed,
        format: 'wav',
      },
      `Hội thoại ${mapped.length} AI Agent`
    );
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

    speedSlider?.addEventListener('input', () => {
      config.speed = Number(speedSlider.value) || 1.05;
      if (speedValEl) speedValEl.textContent = `${config.speed.toFixed(2)}x`;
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
    btnClose?.addEventListener('click', () => toggle(false));
    btnCancel?.addEventListener('click', stopSpeaking);
    btnResetRoster?.addEventListener('click', () => {
      resetAllAgentAssignments();
      renderRoster();
    });

    testForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const txt = testInput?.value.trim();
      if (!txt) return;
      speakAsLeader(txt, true);
    });

    btnConvo?.addEventListener('click', () => {
      const turns = getLatestConversationTurns?.() || [];
      if (turns.length === 0) {
        if (speakingStatusEl) speakingStatusEl.textContent = 'Chưa có lượt hội thoại nào giữa các AI Agent.';
        return;
      }
      playConversation(turns);
    });

    onAgentAssignmentChange(() => renderRoster());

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
    getState: () => ({ ...serverState, config: { ...config } }),
  };
}
