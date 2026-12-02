import {
  getAllModels,
  addCustomModel,
  removeCustomModel,
  AI_OPTIMAL_PROFILES,
  DEPT_STATION_GROUPS,
  getModelById,
  getAgentAssignment,
  updateAgentAssignment,
  resetAllAgentAssignments,
  applyOptimalProfile,
  applyModelToDepartment,
  getRecommendedModelForStation,
  evaluateCurrentFleet,
  recommendProfileForGoal,
  onAgentAssignmentChange,
} from '../sim/agentModels.js';
import {
  AGENT_PROFILES_18,
  LEADER_PROFILE,
  LEADER_STATION_IDX,
} from '../sim/agentNetwork.js';
import { tr } from './i18n.js';
import { renderEnergyBarHtml, probeApiKeyEnergy, onEnergyChange } from './modelEnergy.js';
import { renderProviderSwitcherHtml, bindProviderSwitcher, getProviderConfig, onProviderConfigChange } from './apiProviders.js';

const ALL_PROFILES = [LEADER_PROFILE, ...AGENT_PROFILES_18];

export function createAiModelAdvisor({ windowEl, onStateChange }) {
  const btnClose = document.getElementById('btn-close-aim');
  const btnReset = document.getElementById('btn-aim-reset');
  const summaryEl = document.getElementById('aim-active-summary');

  const tabBtns = Array.from(windowEl.querySelectorAll('[data-aim-tab]'));
  const tabPanes = {
    optimal: document.getElementById('aim-tab-optimal'),
    depts: document.getElementById('aim-tab-depts'),
    catalog: document.getElementById('aim-tab-catalog'),
  };

  const fleetScoreEl = document.getElementById('aim-fleet-score');
  const goalBtns = Array.from(windowEl.querySelectorAll('[data-aim-goal]'));
  const goalAdviceEl = document.getElementById('aim-goal-advice');
  const profilesListEl = document.getElementById('aim-profiles-list');

  const bulkModelSel = document.getElementById('aim-bulk-model');
  const btnApplyAll = document.getElementById('btn-aim-apply-all');
  const deptListEl = document.getElementById('aim-dept-list');

  const customModelForm = document.getElementById('aim-custom-model-form');
  const newModelNameInput = document.getElementById('aim-new-model-name');
  const newModelProvInput = document.getElementById('aim-new-model-provider');
  const modelCountEl = document.getElementById('aim-model-count');
  const filterBtns = Array.from(windowEl.querySelectorAll('[data-aim-filter]'));
  const catalogGridEl = document.getElementById('aim-catalog-grid');
  const agentsListEl = document.getElementById('aim-agents-list');

  let activeGoalId = 'complex-app';
  let activeFilter = 'all';

  function isOpen() {
    return Boolean(windowEl && !windowEl.classList.contains('hidden'));
  }

  function notify() {
    onStateChange?.({ isOpen: isOpen() });
  }

  function selectTab(tabKey) {
    for (const b of tabBtns) {
      b.classList.toggle('active', b.dataset.aimTab === tabKey);
    }
    Object.entries(tabPanes).forEach(([k, pane]) => {
      pane?.classList.toggle('hidden', k !== tabKey);
    });
  }

  function renderOptimalTab() {
    const fleet = evaluateCurrentFleet();

    if (fleetScoreEl) {
      const badgeText = fleet.matchedProfile
        ? `★ ${tr('Đang khớp:', 'Matched:')} ${fleet.matchedProfile.label}`
        : tr(`Tùy chỉnh • ${fleet.uniqueModelsCount} Model đang chạy`, `Custom • ${fleet.uniqueModelsCount} active models`);

      fleetScoreEl.innerHTML = `
        <div class="aim-score-top">
          <div>
            <div class="aim-score-kicker">${badgeText}</div>
            <div class="aim-score-big">${fleet.overallScore}<span>/100 ${tr('điểm tối ưu', 'optimal score')}</span></div>
          </div>
          <button type="button" data-apply-recommended="1" class="mini-ctrl-btn send-btn">${tr('🏆 Bật Tối ưu Cân bằng', '🏆 Enable Balanced Optimal')}</button>
        </div>
        <div class="aim-bars-grid">
          <div class="aim-bar-item">
            <span>${tr('Chất lượng:', 'Quality:')} <strong>${fleet.avgQuality}</strong></span>
            <div class="aim-bar-track"><div class="aim-bar-fill q" style="width:${fleet.avgQuality}%"></div></div>
          </div>
          <div class="aim-bar-item">
            <span>${tr('Tốc độ:', 'Speed:')} <strong>${fleet.avgSpeed}</strong></span>
            <div class="aim-bar-track"><div class="aim-bar-fill s" style="width:${fleet.avgSpeed}%"></div></div>
          </div>
          <div class="aim-bar-item">
            <span>${tr('Tiết kiệm:', 'Cost Eff.:')} <strong>${fleet.avgCostEff}</strong></span>
            <div class="aim-bar-track"><div class="aim-bar-fill c" style="width:${fleet.avgCostEff}%"></div></div>
          </div>
        </div>
        <div class="aim-advice-line">${fleet.adviceText}</div>
        ${renderProviderSwitcherHtml()}
        ${renderEnergyBarHtml()}
      `;

      bindProviderSwitcher(fleetScoreEl, () => renderOptimalTab());
      fleetScoreEl.querySelector('[data-apply-recommended]')?.addEventListener('click', () => {
        applyOptimalProfile('balanced');
      });
      fleetScoreEl.querySelector('[data-probe-energy]')?.addEventListener('click', async (e) => {
        const btn = e.currentTarget;
        btn.disabled = true;
        btn.textContent = '⏳ Đang kiểm tra...';
        const cfg = getProviderConfig();
        try {
          await probeApiKeyEnergy(cfg.keys?.gemini || '', cfg.keys);
        } finally {
          btn.disabled = false;
          renderOptimalTab();
        }
      });
    }

    for (const gb of goalBtns) {
      gb.classList.toggle('active', gb.dataset.aimGoal === activeGoalId);
    }

    const rec = recommendProfileForGoal(activeGoalId);
    if (goalAdviceEl && rec) {
      const recProf = AI_OPTIMAL_PROFILES.find((p) => p.id === rec.profileId);
      goalAdviceEl.innerHTML = `
        <div class="aim-goal-head">
          <strong>${rec.headline}</strong>
          <button type="button" class="mini-ctrl-btn send-btn" data-apply-rec-profile="${rec.profileId}">${tr('✨ Áp dụng đề xuất', '✨ Apply Pick')}</button>
        </div>
        <p>${rec.explanation}</p>
        ${recProf ? `<div class="aim-goal-sub">${tr('Gói đề xuất:', 'Recommended Preset:')} <strong>${recProf.label}</strong></div>` : ''}
      `;
      goalAdviceEl.querySelector('[data-apply-rec-profile]')?.addEventListener('click', (e) => {
        applyOptimalProfile(e.currentTarget.dataset.applyRecProfile);
      });
    }

    if (profilesListEl) {
      profilesListEl.innerHTML = AI_OPTIMAL_PROFILES.map((prof) => {
        const isCurrent = fleet.matchedProfile?.id === prof.id;
        const isHighlighted = rec?.profileId === prof.id;
        const tagsHtml = Object.entries(prof.deptModels)
          .slice(0, 4)
          .map(([dk, mid]) => {
            const grp = DEPT_STATION_GROUPS.find((g) => g.id === dk);
            const mdl = getModelById(mid);
            return `<span class="aim-mini-chip">${grp?.shortLabel || dk}: ${mdl.name}</span>`;
          })
          .join('');

        return `
          <div class="aim-profile-card ${isCurrent ? 'current' : ''} ${isHighlighted ? 'highlighted' : ''}">
            <div class="aim-profile-head">
              <div>
                <div class="aim-profile-title">${prof.label}</div>
                <div class="aim-profile-desc">${prof.desc}</div>
              </div>
              <button type="button" class="mini-ctrl-btn ${isCurrent ? '' : 'send-btn'}" data-apply-profile="${prof.id}" ${isCurrent ? 'disabled' : ''}>
                ${isCurrent ? tr('✓ Đang dùng', '✓ Active') : tr('Áp dụng', 'Apply')}
              </button>
            </div>
            <div class="aim-mini-chips">${tagsHtml}</div>
          </div>
        `;
      }).join('');

      for (const btn of profilesListEl.querySelectorAll('[data-apply-profile]')) {
        btn.addEventListener('click', () => {
          applyOptimalProfile(btn.dataset.applyProfile);
        });
      }
    }
  }

  function renderDeptsTab() {
    const allModels = getAllModels();
    if (bulkModelSel) {
      const prevVal = bulkModelSel.value;
      bulkModelSel.innerHTML = allModels
        .map(
          (m) =>
            `<option value="${m.id}">${m.isNew ? '★ ' : ''}${m.name} (${m.provider} • Q:${m.quality} S:${m.speed})</option>`
        )
        .join('');
      if (prevVal && allModels.some((m) => m.id === prevVal)) {
        bulkModelSel.value = prevVal;
      }
    }

    if (!deptListEl) return;
    const balanced = AI_OPTIMAL_PROFILES.find((p) => p.id === 'balanced');

    deptListEl.innerHTML = DEPT_STATION_GROUPS.map((grp) => {
      const firstAssign = getAgentAssignment(grp.stations[0]);
      const allSame = grp.stations.every((st) => getAgentAssignment(st).modelId === firstAssign.modelId);
      const recModelId = balanced?.deptModels[grp.id] || firstAssign.modelId;
      const recModel = getModelById(recModelId);

      const opts = allModels
        .map(
          (m) => `<option value="${m.id}" ${allSame && m.id === firstAssign.modelId ? 'selected' : ''}>${m.name}</option>`
        )
        .join('');

      return `
        <div class="aim-dept-row">
          <div class="aim-dept-info">
            <div class="aim-dept-name">${grp.label} <span class="aim-dept-count">(${grp.stations.length} Agent)</span></div>
            <div class="aim-dept-rec">★ ${tr('Tối ưu đề xuất:', 'Recommended:')} <strong>${recModel.name}</strong> — ${grp.optimalReason}</div>
          </div>
          <div class="aim-dept-ctrl">
            <select data-dept-model-sel="${grp.id}">${allSame ? '' : `<option value="" selected disabled>${tr('-- Đang phối nhiều model --', '-- Mixed Models --')}</option>`}${opts}</select>
            <button type="button" class="mini-ctrl-btn" data-dept-opt="${grp.id}" title="${recModel.name}">★ ${tr('Tối ưu', 'Optimize')}</button>
          </div>
        </div>
      `;
    }).join('');

    for (const sel of deptListEl.querySelectorAll('[data-dept-model-sel]')) {
      sel.addEventListener('change', () => {
        if (sel.value) {
          applyModelToDepartment(sel.dataset.deptModelSel, sel.value);
        }
      });
    }

    for (const btn of deptListEl.querySelectorAll('[data-dept-opt]')) {
      btn.addEventListener('click', () => {
        const gid = btn.dataset.deptOpt;
        const recModelId = balanced?.deptModels[gid];
        if (recModelId) applyModelToDepartment(gid, recModelId);
      });
    }
  }

  function renderCatalogTab() {
    const allModels = getAllModels();
    if (modelCountEl) {
      modelCountEl.textContent = String(allModels.length);
    }

    for (const fb of filterBtns) {
      fb.classList.toggle('active', fb.dataset.aimFilter === activeFilter);
    }

    const filteredModels = allModels.filter((m) => {
      if (activeFilter === 'all') return true;
      if (activeFilter === 'new') return Boolean(m.isNew);
      if (activeFilter === 'other') {
        return m.provider !== 'Google' && m.provider !== 'Anthropic' && m.provider !== 'OpenAI';
      }
      return m.provider === activeFilter;
    });

    if (catalogGridEl) {
      catalogGridEl.innerHTML = filteredModels
        .map(
          (m) => `
          <div class="aim-model-card">
            <div class="aim-model-head">
              <span class="aim-model-name" style="color:${m.color}">${m.name}${m.isNew ? `<span class="aim-new-tag">${tr('MỚI', 'NEW')}</span>` : ''}</span>
              <span class="aim-model-prov">
                ${m.provider} • ${tr('Chi phí:', 'Cost:')} ${m.costLabel}
                ${m.isCustom ? `<button type="button" class="aim-del-custom" data-del-custom-model="${m.id}" title="${tr('Xóa model tùy chỉnh', 'Remove custom model')}">✕</button>` : ''}
              </span>
            </div>
            <div class="aim-model-best">${m.bestFor}</div>
            <div class="aim-model-stats">
              <span>${tr('Chất lượng', 'Quality')} <b>${m.quality}</b></span>
              <span>${tr('Tốc độ', 'Speed')} <b>${m.speed}</b></span>
              <span>${tr('Tiết kiệm', 'Cost Eff.')} <b>${m.costEff}</b></span>
            </div>
          </div>
        `
        )
        .join('');

      for (const delBtn of catalogGridEl.querySelectorAll('[data-del-custom-model]')) {
        delBtn.addEventListener('click', () => {
          removeCustomModel(delBtn.dataset.delCustomModel);
        });
      }
    }

    if (agentsListEl) {
      agentsListEl.innerHTML = ALL_PROFILES.map((p) => {
        const assign = getAgentAssignment(p.stationIndex);
        const rec = getRecommendedModelForStation(p.stationIndex);
        const isOpt = assign.modelId === rec.modelId;
        const deptName = p.stationIndex === LEADER_STATION_IDX ? tr('Điều hành', 'Executive') : p.dept.shortName;

        const opts = allModels
          .map((m) => `<option value="${m.id}" ${m.id === assign.modelId ? 'selected' : ''}>${m.name}</option>`)
          .join('');

        return `
          <div class="aim-agent-row">
            <div class="aim-agent-meta">
              <span class="aim-agent-name">${p.name}</span>
              <span class="aim-agent-role">${deptName} • ${p.role}</span>
            </div>
            <div class="aim-agent-sel-wrap">
              <select data-aim-agent="${p.stationIndex}">${opts}</select>
              <button type="button" class="mini-ctrl-btn ${isOpt ? 'active' : ''}" data-aim-opt-agent="${p.stationIndex}" title="${rec.model.name}">
                ${isOpt ? '★' : tr('Tối ưu', 'Optimize')}
              </button>
            </div>
          </div>
        `;
      }).join('');

      for (const sel of agentsListEl.querySelectorAll('[data-aim-agent]')) {
        sel.addEventListener('change', () => {
          updateAgentAssignment(Number(sel.dataset.aimAgent), { modelId: sel.value });
        });
      }

      for (const btn of agentsListEl.querySelectorAll('[data-aim-opt-agent]')) {
        btn.addEventListener('click', () => {
          const stIdx = Number(btn.dataset.aimOptAgent);
          const rec = getRecommendedModelForStation(stIdx);
          updateAgentAssignment(stIdx, { modelId: rec.modelId });
        });
      }
    }
  }

  function renderAll() {
    renderOptimalTab();
    renderDeptsTab();
    renderCatalogTab();

    if (summaryEl) {
      const fleet = evaluateCurrentFleet();
      summaryEl.textContent = `${tr('Điểm tối ưu:', 'Optimal Score:')} ${fleet.overallScore}/100 • ${fleet.uniqueModelsCount} ${tr('Model', 'Models')}`;
    }
  }

  function toggle(forceOpen) {
    if (!windowEl) return;
    const nextOpen = typeof forceOpen === 'boolean' ? forceOpen : windowEl.classList.contains('hidden');
    windowEl.classList.toggle('hidden', !nextOpen);
    if (nextOpen) {
      windowEl.classList.remove('minimized');
      const minBtn = document.getElementById('btn-min-aim');
      if (minBtn) minBtn.textContent = '–';
      renderAll();
    }
    notify();
  }

  function init() {
    for (const tb of tabBtns) {
      tb.addEventListener('click', () => selectTab(tb.dataset.aimTab));
    }

    for (const gb of goalBtns) {
      gb.addEventListener('click', () => {
        activeGoalId = gb.dataset.aimGoal;
        renderOptimalTab();
      });
    }

    for (const fb of filterBtns) {
      fb.addEventListener('click', () => {
        activeFilter = fb.dataset.aimFilter;
        renderCatalogTab();
      });
    }

    customModelForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = newModelNameInput?.value.trim();
      if (!name) return;
      const provider = newModelProvInput?.value.trim() || 'Tùy chỉnh';
      activeFilter = 'all';
      addCustomModel({ name, provider });
      if (newModelNameInput) newModelNameInput.value = '';
      if (newModelProvInput) newModelProvInput.value = '';
    });

    btnApplyAll?.addEventListener('click', () => {
      if (bulkModelSel?.value) {
        applyModelToDepartment('all', bulkModelSel.value);
      }
    });

    btnReset?.addEventListener('click', () => {
      resetAllAgentAssignments();
    });

    btnClose?.addEventListener('click', () => toggle(false));

    onAgentAssignmentChange(() => renderAll());
    onEnergyChange(() => renderOptimalTab());
    onProviderConfigChange(() => renderOptimalTab());
    renderAll();
  }

  return { init, toggle, isOpen, refresh: renderAll };
}
