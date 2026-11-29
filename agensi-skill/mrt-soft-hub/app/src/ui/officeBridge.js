const DEPT_INDEX_BY_KEY = {
  intake: 0,
  planning: 1,
  build: 2,
  testing: 3,
  release: 4,
  warranty: 5,
};

const AGENT_INDEX_BY_CODE = {
  'AGENT-PO-01': 0,
  'AGENT-BA-02': 1,
  'AGENT-UX-03': 2,
  'AGENT-ARC-04': 3,
  'AGENT-TL-05': 4,
  'AGENT-SM-06': 5,
  'AGENT-REL-07': 6,
  'AGENT-OPS-08': 7,
  'AGENT-SIG-09': 8,
  'AGENT-AND-10': 9,
  'AGENT-WIN-11': 10,
  'AGENT-BE-12': 11,
  'AGENT-QA-13': 12,
  'AGENT-SEC-14': 13,
  'AGENT-PRF-15': 14,
  'AGENT-SRE-16': 15,
  'AGENT-WAR-17': 16,
  'AGENT-FIX-18': 17,
  'AGENT-CEO-MRT': 18,
  LEADER: 18,
  MRT: 18,
};

function resolveStage(val) {
  if (typeof val === 'number' && Number.isInteger(val) && val >= 0 && val <= 5) return val;
  const k = String(val ?? '').trim().toLowerCase();
  if (/^[0-5]$/.test(k)) return Number(k);
  if (k in DEPT_INDEX_BY_KEY) return DEPT_INDEX_BY_KEY[k];
  return null;
}

function resolveAgentIndex(val) {
  if (typeof val === 'number' && Number.isInteger(val) && val >= 0 && val <= 18) return val;
  const str = String(val ?? '').trim();
  if (/^(?:[0-9]|1[0-8])$/.test(str)) return Number(str);
  const upper = str.toUpperCase();
  if (upper in AGENT_INDEX_BY_CODE) return AGENT_INDEX_BY_CODE[upper];
  return null;
}

/**
 * Connects the 3D office simulation & UI to `/api/office/events` (SSE) and `/api/office/state`
 * so external AI coding agents (Claude Code, Codex, Cursor, Antigravity) update the office live.
 */
export function createOfficeLiveBridge({
  sim,
  agentNet,
  leaderMrt,
  customizer,
  onFocusDepartment,
  onApplyPreset,
  onSetNightMode,
  onSyncDom,
  onSyncAgentFeed,
  onSyncStatusPill,
}) {
  let eventSource = null;
  let audioEl = null;

  function playAnnouncement({ announce, audioUrl }) {
    if (audioUrl) {
      try {
        if (!audioEl) audioEl = new Audio();
        audioEl.pause();
        audioEl.src = audioUrl;
        audioEl.play().catch(() => {});
        return;
      } catch {
        // Fallback to Web Speech API below
      }
    }
    if (announce && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(String(announce));
        utter.lang = /[\u00C0-\u1EF9]/.test(announce) ? 'vi-VN' : 'en-US';
        utter.rate = 1.02;
        window.speechSynthesis.speak(utter);
      } catch {
        // Ignore speech synthesis errors on restricted headless browsers
      }
    }
  }

  function applyPayload(payload = {}) {
    if (!payload || typeof payload !== 'object') return;

    if (payload.project && payload.project.name) {
      const nextState = sim.startProject({
        name: payload.project.name,
        platforms: payload.project.platforms || ['web'],
        description: payload.project.description || payload.project.name,
        warrantyMonths: Number(payload.project.warrantyMonths) || 24,
      });
      sim.setPaused(false);
      agentNet.resetForProject(nextState);
    }

    if (payload.stage !== undefined && payload.stage !== null) {
      const idx = resolveStage(payload.stage);
      if (idx !== null) {
        sim.jumpToStage(idx);
        if (leaderMrt?.isAutoWalkEnabled?.()) {
          leaderMrt.walkToDepartment(idx);
        }
      }
    }

    if (payload.agent !== undefined && payload.agent !== null) {
      const stIdx = resolveAgentIndex(payload.agent);
      if (stIdx !== null) {
        agentNet.postExternalAgentUpdate(stIdx, payload.status || 'Active task updated');
      }
    }

    if (payload.directive) {
      agentNet.broadcastDirective(String(payload.directive), sim.getState());
    }

    if (payload.mode === 'space' || payload.mode === 'software') {
      customizer?.setHubMode?.(payload.mode);
    }

    if (payload.theme === 'night' || payload.theme === 'day') {
      onSetNightMode?.(payload.theme === 'night');
    }

    if (payload.focus !== undefined && payload.focus !== null) {
      const deptIdx = resolveStage(payload.focus);
      if (deptIdx !== null) {
        onFocusDepartment?.(deptIdx);
      } else {
        onApplyPreset?.(String(payload.focus));
      }
    }

    if (payload.announce || payload.audioUrl) {
      playAnnouncement({ announce: payload.announce, audioUrl: payload.audioUrl });
    }

    onSyncAgentFeed?.(true);
    onSyncDom?.(true);
  }

  function hydrateFromState(state) {
    if (!state || !state.updatedAt) return;
    applyPayload({
      project: state.project,
      stage: state.stageIndex,
      mode: state.hubMode,
      theme: state.theme,
      focus: state.focus,
    });
    if (state.agents && typeof state.agents === 'object') {
      for (const [agentKey, info] of Object.entries(state.agents)) {
        const idx = resolveAgentIndex(agentKey);
        if (idx !== null && info?.status) {
          agentNet.postExternalAgentUpdate(idx, info.status);
        }
      }
    }
    if (Array.isArray(state.directives) && state.directives[0]?.text) {
      agentNet.broadcastDirective(state.directives[0].text, sim.getState());
    }
    onSyncAgentFeed?.(true);
    onSyncDom?.(true);
  }

  async function init() {
    onSyncStatusPill?.(false);
    try {
      const res = await fetch('/api/office/state');
      if (res.ok) {
        const state = await res.json();
        hydrateFromState(state);
      }
    } catch {
      return;
    }

    if (typeof EventSource === 'undefined') return;
    try {
      eventSource = new EventSource('/api/office/events');
      eventSource.addEventListener('open', () => {
        onSyncStatusPill?.(true);
      });
      eventSource.addEventListener('office_event', (evt) => {
        try {
          const parsed = JSON.parse(evt.data);
          applyPayload(parsed?.payload || parsed);
          onSyncStatusPill?.(true);
        } catch {
          // Ignore malformed event payloads
        }
      });
      eventSource.addEventListener('reset', () => {
        sim.jumpToStage(0);
        agentNet.resetForProject(sim.getState());
        onSyncAgentFeed?.(true);
        onSyncDom?.(true);
      });
      eventSource.addEventListener('error', () => {
        onSyncStatusPill?.(false);
      });
    } catch {
      onSyncStatusPill?.(false);
    }
  }

  return {
    init,
    applyPayload,
    disconnect: () => eventSource?.close(),
  };
}
