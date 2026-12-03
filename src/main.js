import { installWebEngine } from './web/webEngine.js';
installWebEngine();
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createMaterials } from './scene/materials.js';
import { createRoom } from './scene/room.js';
import { createLedWall } from './scene/ledWall.js';
import { createWorkstations } from './scene/workstations.js';
import { createSurveillanceSystem } from './scene/surveillance.js';
import { createLeaderMrt } from './scene/leaderMrt.js';
import { createSpaceCenter } from './scene/spaceCenter.js';
import {
  DEPARTMENTS,
  PROJECT_TEMPLATES,
  createSoftwareCompanySim,
  applyDepartmentLanguage,
  applyProjectTemplatesLanguage,
} from './sim/softwareCompany.js';
import { createAgentNetwork, LEADER_STATION_IDX } from './sim/agentNetwork.js';
import {
  getAllModels,
  getAgentAssignment,
  updateAgentAssignment,
  filterVoicesByGender,
  resolveVoiceForStation,
  onAgentAssignmentChange,
} from './sim/agentModels.js';
import { SUPREME_QUICK_PROMPTS, getSupremeQuickPrompts, executeSupremePrompt } from './sim/supremeCommander.js';
import { WALL_PANEL_PRESETS } from './scene/roomDecor.js';
import { initWindowControls } from './ui/windowManager.js';
import { createYouTubeMiniPlayer } from './ui/youtubeMini.js';
import { createSystemCustomizer } from './ui/customizer.js';
import { createCitVoiceController } from './ui/citVoiceClient.js';
import { initAiProCard } from './ui/aiProCard.js';
import { initVoiceCommand } from './ui/voiceCommand.js';
import { createReportScreen } from './ui/reportScreen.js';
import { createScreenZoomViewer } from './ui/screenZoom.js';
import { createAiModelAdvisor } from './ui/modelAdvisor.js';
import { getEnergySnapshot, onEnergyChange } from './ui/modelEnergy.js';
import { onProviderConfigChange } from './ui/apiProviders.js';
import { initWelcomeGmailScreen, getCurrentGmail, onGmailChange, saveCurrentKeysToGmailProfile } from './ui/gmailAccount.js';
import { initOfficeTour } from './ui/officeTour.js';
import { initAiContextGuide } from './ui/aiContextGuide.js';
import { initWebI18n, getWebLang, tr, getDeptShortLabel, getDeptFullLabel } from './ui/i18n.js';
import {
  getFactoryConfig,
  setFactoryConfig,
  getActiveFactoryEngine,
  resolveFactoryAssetUrl,
  fetchFactoryStatus,
  fetchFactoryProjects,
  scaffoldRealProject,
  buildRealProject,
  pushRealProjectToGithub,
  openRealProjectFolder,
  openRealProjectInAntigravity,
  launchRealProjectTest,
  dispatchCloudViaLocalBridge,
} from './ui/factoryClient.js';
import { createFactoryWorkflowController } from './ui/factoryWorkflow.js';
import { describeBuildResult } from './ui/buildSummary.js';
import { formatHeaderProjectName, isUnreachablePreviewUrl } from './ui/titleUtils.js';
import {
  openBrowserOutputPreview,
  downloadBrowserOutput,
} from './ui/browserBuilder.js';
import {
  getCloudConfig,
  setCloudConfig,
  listCloudReleases,
  triggerCloudBuild,
  verifyCloudToken,
} from './ui/cloudBuilder.js';

const appEl = document.getElementById('app');
const tooltipEl = document.getElementById('tooltip');
const inspectorEl = document.getElementById('inspector');
const inspectorBadgeEl = document.getElementById('inspector-badge');
const inspectorTitleEl = document.getElementById('inspector-title');
const inspectorRoleEl = document.getElementById('inspector-role');
const inspectorMetricsEl = document.getElementById('inspector-metrics');
const inspectorDescEl = document.getElementById('inspector-desc');
const inspectorPreviewCanvas = document.getElementById('inspector-preview');
const inspectorPreviewCtx = inspectorPreviewCanvas.getContext('2d');

const agentChatSectionEl = document.getElementById('agent-chat-section');
const agentDoingEl = document.getElementById('agent-doing');
const agentTaskEl = document.getElementById('agent-task');
const agentPeersEl = document.getElementById('agent-peers');
const agentChatHistoryEl = document.getElementById('agent-chat-history');
const agentChatFormEl = document.getElementById('agent-chat-form');
const inputAgentQuestion = document.getElementById('input-agent-question');
const quickQButtons = Array.from(document.querySelectorAll('.quick-q-btn'));

const liveClockEl = document.getElementById('live-clock');
const headerProjectNameEl = document.getElementById('header-project-name');
// Keep the full project name in the hover tooltip (the header shows max 2 lines).
function setHeaderProjectName(name) {
  headerProjectNameEl.textContent = name;
  headerProjectNameEl.title = name;
}
const headerVersionEl = document.getElementById('header-version');
const headerStatusDotEl = document.getElementById('header-status-dot');
const opsStatusPillEl = document.getElementById('ops-status-pill');
const btnLangToggle = document.getElementById('btn-lang-toggle');

const pipelineBarEl = document.getElementById('pipeline-bar');
const pipelineStepsEl = document.getElementById('pipeline-steps');
const studioDrawerEl = document.getElementById('studio-drawer');
const btnMinStudio = document.getElementById('btn-min-studio');
const btnMinInspector = document.getElementById('btn-min-inspector');
const btnOpenStudio = document.getElementById('btn-open-studio');
const btnCloseStudio = document.getElementById('btn-close-studio');
const btnOpenAgents = document.getElementById('btn-open-agents');
const btnOpenFactory = document.getElementById('btn-open-factory');
const tabButtons = Array.from(document.querySelectorAll('.tab-btn'));
const tabCreateEl = document.getElementById('tab-create');
const tabPipelineEl = document.getElementById('tab-pipeline');
const tabAgentsEl = document.getElementById('tab-agents');
const tabFactoryEl = document.getElementById('tab-factory');

const chkRealDisk = document.getElementById('chk-real-disk');
const factoryConnBadgeEl = document.getElementById('factory-conn-badge');
const btnFactoryLocal = document.getElementById('btn-factory-local');
const factoryModeSel = document.getElementById('factory-mode-sel');
const factoryRemoteUrlInput = document.getElementById('factory-remote-url');
const btnFactoryConnect = document.getElementById('btn-factory-connect');
const factoryApiKeyInput = document.getElementById('factory-api-key');
const factoryCloudRepoInput = document.getElementById('factory-cloud-repo');
const factoryCloudTokenInput = document.getElementById('factory-cloud-token');
const btnFactorySaveCloud = document.getElementById('btn-factory-save-cloud');
const btnCloudBuildNow = document.getElementById('btn-cloud-build-now');
const btnCloudReleases = document.getElementById('btn-cloud-releases');
const factoryToolsEl = document.getElementById('factory-tools');
const factoryActiveCardEl = document.getElementById('factory-active-card');
const btnRealBuild = document.getElementById('btn-real-build');
const btnOpenFolder = document.getElementById('btn-open-folder');
const btnOpenFactoryStage = document.getElementById('btn-open-factory-stage');
const btnOpenAntigravityQuick = document.getElementById('btn-open-antigravity-quick');
const selGhVis = document.getElementById('sel-gh-vis');
const btnPushGithub = document.getElementById('btn-push-github');
const factoryConsoleEl = document.getElementById('factory-console');
const factoryProjectsListEl = document.getElementById('factory-projects-list');

const buildToastEl = document.getElementById('build-toast');
const buildToastBadgeEl = document.getElementById('build-toast-badge');
const buildToastTitleEl = document.getElementById('build-toast-title');
const buildToastSummaryEl = document.getElementById('build-toast-summary');
const buildToastLinksEl = document.getElementById('build-toast-links');
const btnCloseBuildToast = document.getElementById('btn-close-build-toast');
const btnToastOpenFolder = document.getElementById('btn-toast-open-folder');
const btnToastOpenFactory = document.getElementById('btn-toast-open-factory');

const templateSelectEl = document.getElementById('template-select');
const projectFormEl = document.getElementById('project-form');
const inputProjName = document.getElementById('input-proj-name');
const inputProjDesc = document.getElementById('input-proj-desc');
const inputWarranty = document.getElementById('input-warranty');

const btnSimPause = document.getElementById('btn-sim-pause');
const speedButtons = Array.from(document.querySelectorAll('.speed-btn'));
const btnWarrantyTicket = document.getElementById('btn-warranty-ticket');
const stageStepperEl = document.getElementById('stage-stepper');
const artifactsListEl = document.getElementById('artifacts-list');

const agentFeedEl = document.getElementById('agent-feed');
const directiveFormEl = document.getElementById('directive-form');
const inputDirective = document.getElementById('input-directive');
const agentTickerEl = document.getElementById('agent-ticker');
const agentTickerTextEl = document.getElementById('agent-ticker-text');

const btnLighting = document.getElementById('btn-lighting');
const lightingLabel = document.getElementById('lighting-label');
const btnSupreme = document.getElementById('btn-supreme');
const btnHeaderSupreme = document.getElementById('btn-header-supreme');
const supremeWindowEl = document.getElementById('supreme-window');
const btnMinSupreme = document.getElementById('btn-min-supreme');
const btnCloseSupreme = document.getElementById('btn-close-supreme');
const supremeChipsEl = document.getElementById('supreme-chips');
const supremeFormEl = document.getElementById('supreme-form');
const supremeInputEl = document.getElementById('supreme-input');
const supremeHistoryEl = document.getElementById('supreme-history');
const btnYoutube = document.getElementById('btn-youtube');
const btnVoice = document.getElementById('btn-voice');
const voiceWindowEl = document.getElementById('voice-window');
const btnAiModels = document.getElementById('btn-ai-models');
const aiModelsWindowEl = document.getElementById('ai-models-window');
const btnReport = document.getElementById('btn-report');
const reportWindowEl = document.getElementById('report-window');
const btnAgentSpeak = document.getElementById('btn-agent-speak');
const btnAgentRunTask = document.getElementById('btn-agent-run-task');
const inspectorAgentGenderEl = document.getElementById('inspector-agent-gender');
const selInspectorModel = document.getElementById('sel-inspector-model');
const selInspectorVoice = document.getElementById('sel-inspector-voice');
const btnSettings = document.getElementById('btn-settings');
const btnMeetingMode = document.getElementById('btn-meeting-mode');
const meetingModeLabel = document.getElementById('meeting-mode-label');
const btnSpaceMode = document.getElementById('btn-space-mode');
const spaceModeLabel = document.getElementById('space-mode-label');
const btnOpsBoard = document.getElementById('btn-ops-board');
const btnZoomScreen = document.getElementById('btn-zoom-screen');
const btnInspectorZoom = document.getElementById('btn-inspector-zoom');
const btnOpsZoomHd = document.getElementById('btn-ops-zoom-hd');
const screenZoomModalEl = document.getElementById('screen-zoom-modal');
const settingsWindowEl = document.getElementById('settings-window');
const btnMinSettings = document.getElementById('btn-min-settings');
const btnCloseSettings = document.getElementById('btn-close-settings');
const hudTitleEl = document.querySelector('.hud-title');
const btnInspectorYt = document.getElementById('btn-inspector-yt');
const btnFlycam = document.getElementById('btn-flycam');
const flycamHudEl = document.getElementById('flycam-hud');
const flycamTelemetryTextEl = document.getElementById('flycam-telemetry-text');
const btnFollow = document.getElementById('btn-follow');
const btnOrbit = document.getElementById('btn-orbit');
const btnAlert = document.getElementById('btn-alert');
const alertLabel = document.getElementById('alert-label');
const btnReset = document.getElementById('btn-reset');
const btnInspectorClose = document.getElementById('inspector-close');
const btnBackOverview = document.getElementById('btn-back-overview');
const presetButtons = Array.from(document.querySelectorAll('[data-preset]'));

// 1. Renderer
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
appEl.appendChild(renderer.domElement);

// 2. Scene & Responsive Camera
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b0f17);

function getResponsiveFov() {
  const aspect = window.innerWidth / Math.max(1, window.innerHeight);
  if (aspect < 1.55) {
    // Wider vertical FOV on narrow screens so the two outer department
    // signboards stay inside the frame instead of being cut off.
    return THREE.MathUtils.clamp(55 + (1.55 - aspect) * 32, 55, 74);
  }
  return 55;
}

const camera = new THREE.PerspectiveCamera(getResponsiveFov(), window.innerWidth / window.innerHeight, 0.1, 60);
const DEFAULT_POS = new THREE.Vector3(0, 3.85, 7.65);
const DEFAULT_TARGET = new THREE.Vector3(0, 1.85, -3.5);
camera.position.copy(DEFAULT_POS);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.copy(DEFAULT_TARGET);
controls.enableDamping = true;
controls.dampingFactor = 0.065;
controls.minDistance = 0.45;
controls.maxDistance = 14.0;
controls.minPolarAngle = 0.18;
controls.maxPolarAngle = Math.PI / 2 - 0.03;
controls.autoRotateSpeed = 0.55;
controls.update();

// 3. Lighting Rig
const hemiLight = new THREE.HemisphereLight(0xf0f9ff, 0xe6e0d6, 1.55);
scene.add(hemiLight);

const mainDirLight = new THREE.DirectionalLight(0xfffaf0, 1.45);
mainDirLight.position.set(-3.8, 5.1, 4.2);
mainDirLight.castShadow = true;
mainDirLight.shadow.mapSize.set(2048, 2048);
mainDirLight.shadow.camera.near = 0.5;
mainDirLight.shadow.camera.far = 18;
mainDirLight.shadow.camera.left = -9;
mainDirLight.shadow.camera.right = 9;
mainDirLight.shadow.camera.top = 7.5;
mainDirLight.shadow.camera.bottom = -7.5;
mainDirLight.shadow.bias = -0.0005;
scene.add(mainDirLight);

const fillLightLeft = new THREE.PointLight(0xf5fbff, 0.68, 18, 1.3);
fillLightLeft.position.set(-5.5, 4.5, 2.0);
const fillLightRight = new THREE.PointLight(0xf5fbff, 0.68, 18, 1.3);
fillLightRight.position.set(5.5, 4.5, 2.0);
scene.add(fillLightLeft, fillLightRight);

const ledGlowLeft = new THREE.PointLight(0x38bdf8, 0.25, 12, 1.5);
ledGlowLeft.position.set(-5.4, 2.8, -5.2);
const ledGlowCenter = new THREE.PointLight(0x22d3ee, 0.4, 15, 1.4);
ledGlowCenter.position.set(-0.3, 2.8, -4.6);
const ledGlowRight = new THREE.PointLight(0x38bdf8, 0.25, 12, 1.5);
ledGlowRight.position.set(5.2, 2.8, -5.2);
scene.add(ledGlowLeft, ledGlowCenter, ledGlowRight);

// 4. Build Scene, SDLC Simulation & 18-Agent Network
applyDepartmentLanguage(getWebLang());
applyProjectTemplatesLanguage(getWebLang());
const sim = createSoftwareCompanySim(PROJECT_TEMPLATES[0]);
const agentNet = createAgentNetwork(sim.getState());
const materials = createMaterials();
const room = createRoom(materials);
const ledWall = createLedWall(materials);
const leaderMrt = createLeaderMrt(materials);
const workstations = createWorkstations(materials, leaderMrt.worldPos);
const surveillance = createSurveillanceSystem(materials);
const spaceCenter = createSpaceCenter(materials);

scene.add(room.group);
scene.add(ledWall.group);
scene.add(leaderMrt.group);
scene.add(workstations.group);
scene.add(surveillance.group);
scene.add(spaceCenter.group);

const allInteractables = [
  ...ledWall.interactables,
  ...leaderMrt.interactables,
  ...workstations.interactables,
  ...surveillance.interactables,
  ...(spaceCenter.interactables || []),
  ...(room.interactables || []),
];
const stationInteractableByIdx = new Map();
for (const mesh of [...leaderMrt.interactables, ...workstations.interactables]) {
  if (mesh.userData.isAgent && !stationInteractableByIdx.has(mesh.userData.stationIndex)) {
    stationInteractableByIdx.set(mesh.userData.stationIndex, mesh);
  }
}

// 5. Camera Presets & Smooth Fly-To
const PRESETS = {
  overview: {
    pos: DEFAULT_POS.clone(),
    target: DEFAULT_TARGET.clone(),
  },
  led: {
    pos: new THREE.Vector3(-0.38, 2.78, -1.55),
    target: new THREE.Vector3(-0.38, 2.78, -6.82),
  },
  devs: {
    pos: new THREE.Vector3(-4.2, 1.95, 4.6),
    target: new THREE.Vector3(0.4, 1.05, 0.2),
  },
  top: {
    pos: new THREE.Vector3(0, 5.05, 6.2),
    target: new THREE.Vector3(0, 0.8, -1.2),
  },
  mrt: {
    pos: new THREE.Vector3(0.65, 1.9, -1.65),
    target: new THREE.Vector3(0, 1.38, -4.15),
  },
  meeting: {
    pos: new THREE.Vector3(0, 3.65, 6.95),
    target: new THREE.Vector3(0, 1.05, 0.4),
  },
  wallPanels: {
    pos: new THREE.Vector3(0, 2.65, 1.35),
    target: new THREE.Vector3(0, 2.7, 7.93),
  },
};

let flyAnim = null;
let selectedScreen = null;
let followStage = false;
let flycamMode = false;
const perAgentChatLogs = new Map();
const flycamCamPos = new THREE.Vector3();
const flycamCamTarget = new THREE.Vector3();

function toggleFlycamMode(forceState) {
  const next = typeof forceState === 'boolean' ? forceState : !flycamMode;
  flycamMode = next;
  btnFlycam.classList.toggle('active', flycamMode);
  flycamHudEl.classList.toggle('hidden', !flycamMode);

  if (flycamMode) {
    flyAnim = null;
    closeInspector(false);
    setActivePresetButton('');
    controls.enabled = false;
  } else {
    controls.enabled = true;
  }
}

function flyTo(pos, target, duration = 0.85) {
  flyAnim = {
    startPos: camera.position.clone(),
    endPos: pos.clone(),
    startTarget: controls.target.clone(),
    endTarget: target.clone(),
    elapsed: 0,
    duration,
  };
}

function setActivePresetButton(presetKey) {
  for (const btn of presetButtons) {
    btn.classList.toggle('active', btn.dataset.preset === presetKey);
  }
}

function applyPreset(presetKey) {
  if (flycamMode) toggleFlycamMode(false);
  closeInspector(false);
  if (presetKey === 'mrt') {
    const pos = new THREE.Vector3();
    const tgt = new THREE.Vector3();
    leaderMrt.getLiveCameraView(pos, tgt);
    setActivePresetButton('mrt');
    flyTo(pos, tgt);
    return;
  }
  const preset = PRESETS[presetKey];
  if (!preset) return;
  setActivePresetButton(presetKey);
  flyTo(preset.pos, preset.target);
}

function focusDepartment(deptIndex) {
  const anchor = workstations.deptAnchors[deptIndex];
  if (!anchor) return;
  if (flycamMode) toggleFlycamMode(false);
  setActivePresetButton('');
  flyTo(anchor.focusPos, anchor.focusTarget, 0.9);
}

function focusAgentStation(stationIndex) {
  const mesh = stationInteractableByIdx.get(stationIndex);
  if (mesh) {
    openInspector(mesh);
  }
}

controls.addEventListener('start', () => {
  flyAnim = null;
});

// 6. Lighting & Alert Controls
let targetNightFactor = 0;
let currentNightFactor = 0;
let alertMode = false;
let autoOrbit = false;

function updateLighting(nightFactor) {
  hemiLight.intensity = THREE.MathUtils.lerp(1.55, 0.26, nightFactor);
  mainDirLight.intensity = THREE.MathUtils.lerp(1.45, 0.18, nightFactor);
  fillLightLeft.intensity = THREE.MathUtils.lerp(0.68, 0.12, nightFactor);
  fillLightRight.intensity = THREE.MathUtils.lerp(0.68, 0.12, nightFactor);

  const ledBoost = alertMode ? 1.35 : 1.0;
  const ledCol = alertMode ? 0xf43f5e : 0x38bdf8;
  ledGlowLeft.color.setHex(ledCol);
  ledGlowCenter.color.setHex(alertMode ? 0xfb7185 : 0x22d3ee);
  ledGlowRight.color.setHex(ledCol);

  ledGlowLeft.intensity = THREE.MathUtils.lerp(0.25, 2.3 * ledBoost, nightFactor);
  ledGlowCenter.intensity = THREE.MathUtils.lerp(0.4, 3.4 * ledBoost, nightFactor);
  ledGlowRight.intensity = THREE.MathUtils.lerp(0.25, 2.3 * ledBoost, nightFactor);

  renderer.toneMappingExposure = THREE.MathUtils.lerp(1.12, 1.16, nightFactor);

  room.setLightingMode(nightFactor);
  ledWall.setLightingMode(nightFactor);
  workstations.setLightingMode(nightFactor);
}

function setNightMode(isNight) {
  targetNightFactor = isNight ? 1 : 0;
  btnLighting.classList.toggle('active', isNight);
  lightingLabel.textContent = isNight ? tr('Ban đêm', 'Night') : tr('Ban ngày', 'Day');
}

function toggleNightMode() {
  setNightMode(!(targetNightFactor > 0.5));
}

function toggleFollowMode() {
  followStage = !followStage;
  btnFollow.classList.toggle('active', followStage);
  if (followStage) {
    focusDepartment(sim.getState().stageIndex);
  }
}

function toggleAutoOrbit() {
  autoOrbit = !autoOrbit;
  controls.autoRotate = autoOrbit;
  btnOrbit.classList.toggle('active', autoOrbit);
}

function setAlertModeState(nextAlert) {
  alertMode = Boolean(nextAlert);
  btnAlert.classList.toggle('alert-active', alertMode);
  alertLabel.textContent = alertMode ? tr('Cảnh báo P1', 'Alert P1') : tr('Bình thường', 'Normal');

  headerStatusDotEl.classList.toggle('alert', alertMode);
  opsStatusPillEl.textContent = alertMode ? tr('PHÁT HIỆN CẢNH BÁO', 'ALERT DETECTED') : tr('HỆ THỐNG ỔN ĐỊNH', 'SYSTEM HEALTHY');
  opsStatusPillEl.classList.toggle('status-alert', alertMode);
  opsStatusPillEl.classList.toggle('status-healthy', !alertMode);

  if (selectedScreen) {
    renderInspectorDetails(selectedScreen);
  }
}

function toggleAlertMode() {
  setAlertModeState(!alertMode);
}

// 7. Studio Drawer, Pipeline & Agent Comms Feed
function switchDrawerTab(tabKey) {
  for (const btn of tabButtons) {
    btn.classList.toggle('active', btn.dataset.tab === tabKey);
  }
  tabCreateEl.classList.toggle('hidden', tabKey !== 'create');
  tabPipelineEl.classList.toggle('hidden', tabKey !== 'pipeline');
  tabAgentsEl.classList.toggle('hidden', tabKey !== 'agents');
  tabFactoryEl.classList.toggle('hidden', tabKey !== 'factory');
}

let prevRoomLayout = null;
let prevHubMode = null;
const windowCtrl = initWindowControls();
const customizer = createSystemCustomizer({
  windowEl: settingsWindowEl,
  onApply: (cfg) => {
    const isSpace = cfg.hubMode === 'space';
    hudTitleEl.textContent = cfg.brandName;
    if (isSpace) {
      setHeaderProjectName(tr(
        'Hệ thống Vận hành Vũ trụ • Quỹ đạo MRT-ORION VII',
        'Space Mission Control • Orbit MRT-ORION VII'
      ));
    } else if (prevHubMode === 'space') {
      setHeaderProjectName(sim.getState().project?.name || 'SmartPOS Bán Hàng Đa Chi Nhánh');
    }

    spaceCenter.setEnabled(isSpace);
    room.setSpaceMode(isSpace);
    btnSpaceMode?.classList.toggle('active', isSpace);
    if (spaceModeLabel) {
      spaceModeLabel.textContent = isSpace ? tr('🌌 Đang: Vũ trụ', '🌌 Space Active') : tr('🚀 Vũ trụ', '🚀 Space');
    }

    if (prevHubMode !== cfg.hubMode) {
      if (isSpace) {
        setNightMode(true);
      } else if (prevHubMode === 'space') {
        setNightMode(false);
      }
      prevHubMode = cfg.hubMode;
    }

    ledWall.setBrandSign(cfg.brandName, cfg.accent, cfg.opsBrandStyle);
    ledWall.setOpsBoardConfig(cfg);
    room.setBiophilicVisible(cfg.showPlants);
    room.applySpaceTheme(cfg.themeCfg);
    room.applyCustomColors(cfg);
    room.applyDecorConfig(cfg);
    surveillance.setEquipmentVisible(cfg);
    if (cfg.showFlycam === false && flycamMode) {
      toggleFlycamMode(false);
    }
    workstations.setGlassVisible(cfg.showGlass);
    workstations.setBubblesVisible(cfg.showBubbles);
    workstations.setOutfitStyle(cfg.outfitStyle, cfg);
    leaderMrt.setOutfitStyle(cfg.outfitStyle, cfg);
    workstations.setLayoutMode(cfg.roomLayout, {
      showMeetingProps: cfg.showMeetingProps,
      showGlass: cfg.showGlass,
    });

    const isMeeting = Boolean(cfg.roomLayout && cfg.roomLayout !== 'work');
    btnMeetingMode?.classList.toggle('active', isMeeting);
    if (meetingModeLabel) {
      meetingModeLabel.textContent = isMeeting ? tr('🏛 Phòng họp', '🏛 Boardroom') : tr('🪑 Bàn họp', '🪑 Meeting');
    }
    if (isMeeting) {
      leaderMrt.setAutoWalk(false);
      leaderMrt.returnToPodium();
    } else {
      leaderMrt.setAutoWalk(cfg.autoWalkLeader);
    }

    if (prevRoomLayout !== null && prevRoomLayout !== cfg.roomLayout && cfg.autoFocusLayout) {
      if (isMeeting) {
        flyTo(PRESETS.meeting.pos, PRESETS.meeting.target, 0.95);
        setActivePresetButton('');
      } else {
        applyPreset('overview');
      }
    }
    prevRoomLayout = cfg.roomLayout;

    if (cfg.themeCfg?.bgColor) {
      scene.background.setHex(cfg.themeCfg.bgColor);
    }
  },
  onReturnPodium: () => {
    leaderMrt.returnToPodium();
  },
  onFocusMeeting: () => {
    if (flycamMode) toggleFlycamMode(false);
    closeInspector(false);
    setActivePresetButton('');
    flyTo(PRESETS.meeting.pos, PRESETS.meeting.target, 0.9);
  },
  onFocusOpsBoard: () => {
    applyPreset('led');
  },
  onFocusWallPanels: () => {
    if (flycamMode) toggleFlycamMode(false);
    closeInspector(false);
    setActivePresetButton('');
    flyTo(PRESETS.wallPanels.pos, PRESETS.wallPanels.target, 0.9);
  },
});
customizer.init();

function toggleSettingsWindow(forceOpen, tabKey = null) {
  const open = typeof forceOpen === 'boolean' ? forceOpen : settingsWindowEl.classList.contains('hidden');
  settingsWindowEl.classList.toggle('hidden', !open);
  btnSettings.classList.toggle('active', open);
  if (open) {
    windowCtrl.unminimize(settingsWindowEl, btnMinSettings);
    if (tabKey) customizer.openTab(tabKey);
  }
}

const ytMini = createYouTubeMiniPlayer({
  windowEl: document.getElementById('yt-window'),
  onStateChange: (isOpen) => {
    btnYoutube.classList.toggle('active', isOpen);
  },
});

const screenZoom = createScreenZoomViewer({
  modalEl: screenZoomModalEl,
  getScreens: () => {
    const items = [];
    const ledById = Object.fromEntries(ledWall.interactables.map((m) => [m.userData.id, m.userData]));
    if (ledById['led-center']) items.push({ ...ledById['led-center'], shortLabel: 'LED Trung Tâm' });
    if (ledById['led-left']) items.push({ ...ledById['led-left'], shortLabel: 'LED Trái' });
    if (ledById['led-right']) items.push({ ...ledById['led-right'], shortLabel: 'LED Phải' });
    const leaderConsole = leaderMrt.interactables.find((m) => m.userData.canvas);
    if (leaderConsole) items.push({ ...leaderConsole.userData, shortLabel: 'Bục Leader MRT' });
    if (selectedScreen?.userData?.canvas && !items.some((i) => i.id === selectedScreen.userData.id)) {
      items.push({ ...selectedScreen.userData, shortLabel: selectedScreen.userData.title.split('—')[0].trim() });
    }
    return items;
  },
});

const citVoice = createCitVoiceController({
  windowEl: voiceWindowEl,
  onStateChange: (vs) => {
    btnVoice?.classList.toggle('active', vs.isOpen || vs.ready);
  },
  getLatestConversationTurns: () => {
    const msgs = agentNet.getState().messages || [];
    return msgs
      .filter((m) => m.fromStation >= 0)
      .slice(-4)
      .map((m) => ({
        stationIndex: m.fromStation,
        speaker: m.fromName,
        text: m.text,
      }));
  },
});
citVoice.init();
initAiProCard();
initVoiceCommand();

const aiModelAdvisor = createAiModelAdvisor({
  windowEl: aiModelsWindowEl,
  onStateChange: (st) => {
    btnAiModels?.classList.toggle('active', st.isOpen);
  },
});
aiModelAdvisor.init();

let lastSupremeOrder = null;
const supremeReceipts = [];

function toggleSupremeWindow(forceOpen) {
  const open = typeof forceOpen === 'boolean' ? forceOpen : supremeWindowEl.classList.contains('hidden');
  supremeWindowEl.classList.toggle('hidden', !open);
  btnSupreme.classList.toggle('active', open);
  if (open) {
    windowCtrl.unminimize(supremeWindowEl, btnMinSupreme);
    setTimeout(() => supremeInputEl.focus(), 40);
  }
}

function renderSupremeHistory() {
  if (supremeReceipts.length === 0) {
    supremeHistoryEl.innerHTML =
      '<div class="receipt-card"><div class="receipt-mrt">Sẵn sàng nhận lệnh tối cao của bạn. Mọi chỉ đạo sẽ được thực thi ngay lập tức qua Leader MRT.</div></div>';
    return;
  }
  supremeHistoryEl.innerHTML = supremeReceipts
    .map(
      (r) => `
      <div class="receipt-card">
        <div class="receipt-head">
          <span>★ ${r.prompt}</span>
          <span>${r.timeStr}</span>
        </div>
        <ul class="receipt-steps">${r.executedSteps.map((s) => `<li>✅ ${s}</li>`).join('')}</ul>
        <div class="receipt-mrt">🤖 ${r.mrtReply}</div>
      </div>`
    )
    .join('');
}

function runSupremeCommand(promptText) {
  const receipt = executeSupremePrompt(promptText, {
    startProject: (cfg) => {
      launchCompanyAndFactory(cfg, true);
    },
    jumpToStage: (idx) => {
      sim.jumpToStage(idx);
      if (leaderMrt.isAutoWalkEnabled()) leaderMrt.walkToDepartment(idx);
      syncPipelineDom(true);
    },
    triggerWarranty: () => {
      const tk = sim.triggerWarrantyTicket();
      agentNet.onWarrantyTicket(tk, sim.getState());
      if (leaderMrt.isAutoWalkEnabled()) leaderMrt.walkToDepartment(5);
      syncPipelineDom(true);
      return tk;
    },
    setSpeed: (sp) => {
      sim.setSpeed(sp);
      syncPipelineDom(true);
    },
    setPaused: (val) => {
      sim.setPaused(val);
      syncPipelineDom(true);
    },
    setAlertMode: (val) => {
      setAlertModeState(val);
    },
    setNightMode: (val) => {
      setNightMode(val);
    },
    setFlycam: (val) => {
      toggleFlycamMode(val);
    },
    openYoutube: (presetOrUrl) => {
      ytMini.open(presetOrUrl);
    },
    closeYoutube: () => {
      ytMini.close();
    },
    openVoice: (startIfOffline) => {
      citVoice.toggle(true);
      citVoice.setAutoEnabled(true);
      if (startIfOffline && !citVoice.getState().ready) {
        citVoice.startServer();
      }
    },
    setVoiceEnabled: (val) => {
      citVoice.setAutoEnabled(val);
    },
    toggleReport: (val) => {
      reportScreen.toggle(val);
    },
    applyPreset: (key) => {
      applyPreset(key);
    },
    dispatchViaMrt: (prompt, steps, targetDeptIdx) => {
      if (targetDeptIdx !== null && sim.getState().stageIndex !== targetDeptIdx) {
        sim.jumpToStage(targetDeptIdx);
      }
      const res = agentNet.broadcastDirective(prompt, sim.getState());
      syncAgentFeedDom(true);
      return res?.followUp;
    },
  });

  if (!receipt) return;
  lastSupremeOrder = receipt;
  supremeReceipts.unshift(receipt);
  if (supremeReceipts.length > 10) supremeReceipts.pop();
  renderSupremeHistory();
  syncPipelineDom(true);
  if (citVoice.getState().config.autoReadSupreme && receipt.mrtReply) {
    citVoice.speakAsLeader(receipt.mrtReply);
  }
}

function renderSupremeQuickPrompts() {
  if (!supremeChipsEl) return;
  supremeChipsEl.innerHTML = '';
  getSupremeQuickPrompts().forEach((txt) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'supreme-chip';
    chip.textContent = txt;
    chip.addEventListener('click', () => runSupremeCommand(txt));
    supremeChipsEl.appendChild(chip);
  });
}
renderSupremeQuickPrompts();
renderSupremeHistory();

supremeFormEl.addEventListener('submit', (e) => {
  e.preventDefault();
  const val = supremeInputEl.value.trim();
  if (!val) return;
  supremeInputEl.value = '';
  runSupremeCommand(val);
});

supremeInputEl.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
    e.preventDefault();
    supremeFormEl.requestSubmit();
  }
});

btnSupreme.addEventListener('click', () => toggleSupremeWindow());
btnHeaderSupreme.addEventListener('click', () => toggleSupremeWindow());
btnCloseSupreme.addEventListener('click', () => toggleSupremeWindow(false));

function toggleStudio(forceOpen) {
  const open = typeof forceOpen === 'boolean' ? forceOpen : studioDrawerEl.classList.contains('hidden');
  studioDrawerEl.classList.toggle('hidden', !open);
  if (open) {
    windowCtrl.unminimize(studioDrawerEl, btnMinStudio);
  }
}

function populateTemplateForm(tpl) {
  inputProjName.value = tpl.name;
  inputProjDesc.value = tpl.description;
  inputWarranty.value = String(tpl.warrantyMonths);
  const checkboxes = projectFormEl.querySelectorAll('input[name="platform"]');
  for (const cb of checkboxes) {
    cb.checked = tpl.platforms.includes(cb.value);
  }
}

function renderTemplateChips() {
  if (!templateSelectEl) return;
  const prevId = templateSelectEl.value || PROJECT_TEMPLATES[0]?.id || '';
  templateSelectEl.innerHTML = PROJECT_TEMPLATES.map(
    (tpl, idx) => `<option value="${tpl.id}">${idx + 1}. ${tpl.label}</option>`
  ).join('');
  if (PROJECT_TEMPLATES.some((t) => t.id === prevId)) {
    templateSelectEl.value = prevId;
  }
}
templateSelectEl?.addEventListener('change', () => {
  const chosen = PROJECT_TEMPLATES.find((t) => t.id === templateSelectEl.value);
  if (chosen) populateTemplateForm(chosen);
});
renderTemplateChips();
populateTemplateForm(PROJECT_TEMPLATES[0]);

const pipeStepNodes = DEPARTMENTS.map((dept, idx) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'pipe-step';
  btn.style.setProperty('--step-color', dept.color);
  btn.innerHTML = `<span>${dept.shortName}</span><div class="pipe-progress"><div class="pipe-progress-fill"></div></div>`;
  btn.addEventListener('click', () => {
    sim.jumpToStage(idx);
    if (leaderMrt.isAutoWalkEnabled()) leaderMrt.walkToDepartment(idx);
    focusDepartment(idx);
    syncPipelineDom(true);
  });
  pipelineStepsEl.appendChild(btn);
  return {
    btn,
    fill: btn.querySelector('.pipe-progress-fill'),
  };
});

let lastDomSignature = '';
let lastFeedMsgId = '';

function syncAgentFeedDom(force = false) {
  const agState = agentNet.getState();
  const latest = agState.latestMessage;
  if (latest) {
    agentTickerTextEl.textContent = `${latest.fromName} → ${latest.toName}: "${latest.text}"`;
  }

  const latestId = latest?.id || '';
  if (!force && latestId === lastFeedMsgId) return;
  lastFeedMsgId = latestId;

  agentFeedEl.innerHTML = agState.messages
    .slice()
    .reverse()
    .map((m) => {
      const fromBtn =
        m.fromStation >= 0
          ? `<button type="button" data-focus-station="${m.fromStation}">${m.fromName}</button>`
          : m.fromName;
      const toBtn =
        m.toStation >= 0
          ? `<button type="button" data-focus-station="${m.toStation}">${m.toName}</button>`
          : m.toName;
      return `
        <div class="feed-msg" style="--msg-color: ${m.fromColor || '#38bdf8'}">
          <div class="feed-msg-head">
            <span class="feed-route">${fromBtn} → ${toBtn}</span>
            <span class="feed-time">${m.timeStr}</span>
          </div>
          <div class="feed-text">${m.text}</div>
        </div>`;
    })
    .join('');

  for (const btn of agentFeedEl.querySelectorAll('[data-focus-station]')) {
    btn.addEventListener('click', () => {
      focusAgentStation(Number(btn.dataset.focusStation));
    });
  }
}

function syncPipelineDom(forceFull = false) {
  const st = sim.getState();
  setHeaderProjectName(formatHeaderProjectName(st.project.name, st.project.platformLabels));
  headerVersionEl.textContent = st.version;

  DEPARTMENTS.forEach((_, idx) => {
    const node = pipeStepNodes[idx];
    const lblSpan = node.btn.querySelector('span');
    if (lblSpan) lblSpan.textContent = getDeptShortLabel(idx);
    const status = st.stageStatus[idx];
    node.btn.classList.toggle('active', status === 'active');
    node.btn.classList.toggle('done', status === 'done');
    const pct = status === 'done' ? 100 : status === 'active' ? Math.round(st.stageProgress * 100) : 0;
    node.fill.style.width = `${pct}%`;
  });

  syncAgentFeedDom(forceFull);
  reportScreen.update(st, agentNet.getState(), alertMode);

  const sig = `${st.project.slug}:${st.stageIndex}:${st.version}:${st.paused}:${st.speed}:${st.warrantyTickets.length}`;
  if (!forceFull && sig === lastDomSignature) return;
  lastDomSignature = sig;

  btnSimPause.textContent = st.paused ? tr('Tiếp tục', 'Resume') : tr('Tạm dừng', 'Pause');
  for (const sb of speedButtons) {
    sb.classList.toggle('active', Number(sb.dataset.speed) === st.speed);
  }

  stageStepperEl.innerHTML = st.project.stageDetails
    .map((detail, idx) => {
      const status = st.stageStatus[idx];
      const statusLabel =
        status === 'done'
          ? tr('HOÀN TẤT', 'DONE')
          : status === 'active'
            ? tr('ĐANG CHẠY', 'ACTIVE')
            : tr('CHỜ', 'PENDING');
      const delivs = detail.deliverables
        .slice(0, 3)
        .map((d) => `<li>${d}</li>`)
        .join('');
      return `
        <div class="stage-card ${status}" data-stage-idx="${idx}">
          <div class="stage-card-head">
            <span>${getDeptFullLabel(idx)}</span>
            <span class="stage-card-status">${statusLabel}</span>
          </div>
          <div class="stage-card-summary">${detail.summary}</div>
          <ul class="stage-deliverables">${delivs}</ul>
        </div>`;
    })
    .join('');

  for (const card of stageStepperEl.querySelectorAll('.stage-card')) {
    card.addEventListener('click', () => {
      const idx = Number(card.dataset.stageIdx);
      sim.jumpToStage(idx);
      if (leaderMrt.isAutoWalkEnabled()) leaderMrt.walkToDepartment(idx);
      focusDepartment(idx);
      syncPipelineDom(true);
    });
  }

  artifactsListEl.innerHTML = st.artifacts
    .map(
      (a) => `
      <div class="artifact-item ${a.ready ? 'ready' : ''}">
        <span>${a.name}</span>
        <span>${a.ready ? tr('SẴN SÀNG', 'READY') : tr('CHỜ', 'PENDING')}</span>
      </div>`
    )
    .join('');
}

function launchCompanyAndFactory(cfg, fromSupremePrompt = false) {
  const nextState = sim.startProject(cfg);
  sim.setPaused(false);
  agentNet.resetForProject(nextState);
  windowCtrl.unminimize(pipelineBarEl, document.getElementById('btn-min-pipeline'));

  if (leaderMrt.isAutoWalkEnabled()) leaderMrt.walkToDepartment(0);

  // Switch to Xưởng Thật & run both Real Factory Build and 3D Company Workflow
  toggleStudio(true);
  switchDrawerTab('factory');
  if (chkRealDisk) chkRealDisk.checked = true;

  syncPipelineDom(true);
  if (!fromSupremePrompt) {
    focusDepartment(0);
  }
  triggerRealFactoryPipeline(cfg);
}

projectFormEl.addEventListener('submit', (e) => {
  e.preventDefault();
  const checkedPlatforms = Array.from(
    projectFormEl.querySelectorAll('input[name="platform"]:checked')
  ).map((el) => el.value);

  if (checkedPlatforms.length === 0) {
    checkedPlatforms.push('android');
  }

  launchCompanyAndFactory({
    name: inputProjName.value,
    platforms: checkedPlatforms,
    description: inputProjDesc.value,
    warrantyMonths: Number(inputWarranty.value),
  });
});

// Real Disk Software Factory Integration
let activeRealProject = null;
let realProjectsCache = [];

const reportScreen = createReportScreen({
  windowEl: reportWindowEl,
  onStateChange: (isOpen) => {
    btnReport?.classList.toggle('active', isOpen);
  },
  onSelectDepartment: (deptIdx) => {
    focusDepartment(deptIdx);
    if (leaderMrt.isAutoWalkEnabled()) leaderMrt.walkToDepartment(deptIdx);
  },
  onSpeakReport: (summaryText, turns) => {
    if (Array.isArray(turns) && turns.length > 1) {
      citVoice.playConversation(turns);
    } else {
      citVoice.speakAsLeader(summaryText, true);
    }
  },
  getRealProjects: () => realProjectsCache,
  hasFactoryStarted: () => factoryWorkflow.getState().status !== 'idle',
  getFactoryProgress: () => factoryWorkflow.getState().progressPct,
});
reportScreen.init();

function appendFactoryLog(lines) {
  const arr = Array.isArray(lines) ? lines : [lines];
  const prev = factoryConsoleEl.textContent === 'Sẵn sàng ghi mã nguồn ra ổ cứng & biên dịch...' ? '' : factoryConsoleEl.textContent + '\n';
  factoryConsoleEl.textContent = (prev + arr.join('\n')).split('\n').slice(-40).join('\n');
  factoryConsoleEl.scrollTop = factoryConsoleEl.scrollHeight;
}

async function copyPathToClipboard(text, btnEl) {
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    if (btnEl) {
      const prev = btnEl.textContent;
      btnEl.textContent = '✓ Đã copy';
      setTimeout(() => {
        btnEl.textContent = prev;
      }, 1500);
    }
  } catch {
    appendFactoryLog(`[COPY] Đường dẫn: ${text}`);
  }
}

async function handleTestOutput(slug, platform, testUrl, isBrowserBuilt = false) {
  if (isBrowserBuilt) {
    const opened = openBrowserOutputPreview(slug, platform);
    appendFactoryLog(
      opened
        ? `[WEB-BUILDER] Đã mở bản chạy thử ${platform.toUpperCase()} trên tab mới.`
        : `[LỖI] Không tìm thấy bản dựng trình duyệt cho ${slug}.`
    );
    return;
  }
  if (/^https?:\/\/github\.com\//i.test(testUrl || '')) {
    window.open(testUrl, '_blank', 'noopener');
    appendFactoryLog(`[CLOUD] Đang tải / mở sản phẩm từ GitHub Release: ${testUrl}`);
    return;
  }
  if (platform === 'web' && testUrl) {
    // Trên web tĩnh, đường /preview/<slug>/ mở ra 404 GitHub Pages (tab mới
    // không qua được Web Engine như fetch): mở bản HTML đang chạy trong
    // Xưởng bằng blob URL thay vì điều hướng vào đường chết.
    if (isUnreachablePreviewUrl(testUrl, typeof window !== 'undefined' && Boolean(window.__MRT_WEB_ENGINE__))) {
      const html = factoryWorkflow.getState().aiHtml || factoryWorkflow.getState().previewHtmlFallback;
      if (html) {
        window.open(URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' })), '_blank', 'noopener');
        appendFactoryLog('[TEST WEB] Đã mở bản chạy thử (blob) — đường /preview/ không phục vụ được trên web tĩnh.');
      } else {
        appendFactoryLog('[TEST WEB] ⚠ Chưa có giao diện để mở — hãy chạy Xưởng Thật trước.');
      }
      return;
    }
    const absUrl = resolveFactoryAssetUrl(testUrl);
    window.open(absUrl, '_blank', 'noopener');
    appendFactoryLog(`[TEST WEB] Đã mở bản chạy thử tại ${absUrl}`);
    return;
  }
  try {
    appendFactoryLog(`[TEST ${platform.toUpperCase()}] Đang mở bản dựng để kiểm thử...`);
    const res = await launchRealProjectTest({ slug, platform });
    appendFactoryLog(`[TEST] ${res.message}`);
    if (res.action === 'open_url' && res.testUrl) {
      window.open(resolveFactoryAssetUrl(res.testUrl), '_blank', 'noopener');
    }
  } catch (err) {
    appendFactoryLog(`[LỖI TEST] ${err.message}`);
  }
}

function buildOutputCardHtml(slug, o, cardClass = 'build-out-card') {
  const sizeLabel = o.sizeBytes > 0 ? `${Math.round(o.sizeBytes / 1024)} KB` : o.status;
  const webAbs = !o.isBrowserBuilt && o.platform === 'web' && o.testUrl ? resolveFactoryAssetUrl(o.testUrl) : '';
  const rawBinaryUrl =
    !o.isBrowserBuilt && o.platform !== 'web' && o.status === 'BUILT'
      ? o.testUrl || `/api/factory/download?slug=${encodeURIComponent(slug)}&file=${encodeURIComponent(o.file || '')}`
      : '';
  const dlAbs = rawBinaryUrl ? resolveFactoryAssetUrl(rawBinaryUrl) : '';
  const fileName = String(o.file || '').split('/').pop() || `${slug}-${o.platform}`;
  const binaryLabel = o.platform === 'android' ? '⬇ Tải file .APK' : o.platform === 'windows' ? '⬇ Tải file .EXE' : '⬇ Tải về';
  const pathToCopy = webAbs || dlAbs || o.fullPath || o.file;
  const testLabel = o.isBrowserBuilt
    ? o.platform === 'web'
      ? '🌐 Chạy thử App'
      : '📄 Xem mã nguồn'
    : o.platform === 'web'
      ? '🌐 Mở Web Test'
      : o.platform === 'windows'
        ? '▶ Chạy thử .EXE'
        : '📱 Mở / Cài APK';
  const browserWarn =
    o.isBrowserBuilt && (o.platform === 'android' || o.platform === 'windows')
      ? '<div class="build-out-path" style="color:#fbbf24;">⚠ Trình duyệt chỉ xuất mã nguồn mẫu (.txt). Để biên dịch &amp; tải file .APK/.EXE thật, mở bản Local (localhost:5173) hoặc dán URL Server Tunnel ở trên.</div>'
      : '';
  return `
    <div class="${cardClass}">
      <div class="build-out-head">
        <span>${o.platform.toUpperCase()} • ${o.status}</span>
        <span>${sizeLabel}</span>
      </div>
      <div class="build-out-path">${o.fullPath || o.file}</div>
      ${browserWarn}
      ${webAbs ? `<a class="build-out-url" href="${webAbs}" target="_blank" rel="noopener">${webAbs}</a>` : ''}
      <div class="build-out-actions">
        ${dlAbs ? `<a class="mini-ctrl-btn send-btn" href="${dlAbs}" download="${fileName}">${binaryLabel}</a>` : ''}
        <button type="button" class="mini-ctrl-btn ${dlAbs ? '' : 'send-btn'}" data-test-slug="${slug}" data-test-plat="${o.platform}" data-test-url="${o.testUrl || ''}" data-test-browser="${o.isBrowserBuilt ? '1' : '0'}">${testLabel}</button>
        ${
          o.isBrowserBuilt
            ? `<button type="button" class="mini-ctrl-btn" data-dl-browser-slug="${slug}" data-dl-browser-plat="${o.platform}">⬇ Tải về máy</button>`
            : `<button type="button" class="mini-ctrl-btn" data-copy-path="${pathToCopy}">📋 Copy đường dẫn</button>`
        }
      </div>
    </div>
  `;
}

function bindOutputActionButtons(containerEl) {
  if (!containerEl) return;
  for (const btn of containerEl.querySelectorAll('[data-test-slug]')) {
    btn.addEventListener('click', () => {
      handleTestOutput(
        btn.dataset.testSlug,
        btn.dataset.testPlat,
        btn.dataset.testUrl,
        btn.dataset.testBrowser === '1'
      );
    });
  }
  for (const btn of containerEl.querySelectorAll('[data-dl-browser-slug]')) {
    btn.addEventListener('click', () => {
      downloadBrowserOutput(btn.dataset.dlBrowserSlug, btn.dataset.dlBrowserPlat);
      appendFactoryLog(`[TẢI VỀ] Đã tải gói ${btn.dataset.dlBrowserPlat.toUpperCase()} về máy.`);
    });
  }
  for (const btn of containerEl.querySelectorAll('[data-copy-path]')) {
    btn.addEventListener('click', () => {
      copyPathToClipboard(btn.dataset.copyPath, btn);
    });
  }
}

let lastToastSlug = '';

function showBuildCompleteToast(buildResult, projectName) {
  if (!buildToastEl || !buildResult) return;
  const ok = Boolean(buildResult.ok);
  const slug = buildResult.slug || '';
  lastToastSlug = slug;
  // Badge/summary nói đúng những gì build ra: chỉ ghi "BUILD HOÀN TẤT" khi
  // thật sự có file nhị phân (.APK/.EXE); nếu chỉ có mã nguồn + bản Web thì
  // ghi rõ như vậy, không được ngụ ý đã có file nhị phân.
  const desc = describeBuildResult(buildResult, projectName);

  buildToastEl.classList.toggle('toast-err', !ok);
  if (buildToastBadgeEl) {
    buildToastBadgeEl.textContent = desc.badge;
  }
  if (buildToastTitleEl) {
    buildToastTitleEl.textContent = projectName || buildResult.meta?.name || slug;
  }
  if (buildToastSummaryEl) {
    buildToastSummaryEl.textContent = desc.summary;
  }

  const outputs = buildResult.outputs || [];
  if (buildToastLinksEl) {
    buildToastLinksEl.innerHTML =
      outputs.length > 0
        ? outputs.map((o) => buildOutputCardHtml(slug, o, 'build-out-card')).join('')
        : `<div class="build-out-path">${buildResult.projectDir || ''}</div>`;
    bindOutputActionButtons(buildToastLinksEl);
  }

  buildToastEl.classList.remove('hidden');

  if (ok && citVoice.getState().ready) {
    citVoice.speakAsLeader(desc.voice, false);
  }
}

btnCloseBuildToast?.addEventListener('click', () => {
  buildToastEl?.classList.add('hidden');
});

btnToastOpenFolder?.addEventListener('click', async () => {
  const slug = lastToastSlug || activeRealProject?.slug;
  if (!slug) return;
  try {
    await openRealProjectFolder(slug);
  } catch (err) {
    appendFactoryLog(`[LỖI] ${err.message}`);
  }
});

btnToastOpenFactory?.addEventListener('click', () => {
  toggleStudio(true);
  switchDrawerTab('factory');
  refreshFactoryState();
});

function renderActiveRealProject() {
  if (!activeRealProject) {
    factoryActiveCardEl.innerHTML =
      '<div class="factory-card-title">Chưa chọn dự án trên ổ cứng</div><div class="factory-card-path">Tạo dự án mới ở tab "Tạo Dự Án" hoặc chọn bên dưới.</div>';
    return;
  }
  const outputsHtml = (activeRealProject.outputs || [])
    .map((o) => buildOutputCardHtml(activeRealProject.slug, o, 'factory-out-row'))
    .join('');
  const ghHtml = activeRealProject.githubUrl
    ? `<a class="factory-gh-link" href="${activeRealProject.githubUrl}" target="_blank" rel="noopener">GitHub: ${activeRealProject.githubUrl}</a>`
    : '';
  factoryActiveCardEl.innerHTML = `
    <div class="factory-card-title">${activeRealProject.name}</div>
    ${activeRealProject.domainLabel ? `<div class="factory-card-path" style="color:#38bdf8;">⚙ ${activeRealProject.domainLabel}</div>` : ''}
    <div class="factory-card-path">${activeRealProject.projectDir || ''}</div>
    ${outputsHtml || '<div class="factory-card-outputs">Mã nguồn đã sẵn sàng — bấm ⚡ Build Thật</div>'}
    ${ghHtml}
  `;
  bindOutputActionButtons(factoryActiveCardEl);
}

function renderRealProjectsList() {
  if (realProjectsCache.length === 0) {
    factoryProjectsListEl.innerHTML = '<div class="factory-card-path">Chưa có dự án nào trong projects/</div>';
    return;
  }
  factoryProjectsListEl.innerHTML = realProjectsCache
    .map(
      (p) => `
      <button type="button" class="factory-proj-item ${activeRealProject?.slug === p.slug ? 'active' : ''}" data-real-slug="${p.slug}">
        <strong>${p.name}</strong> (${(p.platforms || []).join(', ')})
      </button>`
    )
    .join('');

  for (const btn of factoryProjectsListEl.querySelectorAll('[data-real-slug]')) {
    btn.addEventListener('click', () => {
      const found = realProjectsCache.find((p) => p.slug === btn.dataset.realSlug);
      if (found) {
        activeRealProject = found;
        renderActiveRealProject();
        renderRealProjectsList();
      }
    });
  }
}

let lastVerifiedCloudKey = '';
let lastVerifiedCloudStatus = null;

async function getCachedCloudTokenCheck(cCfg) {
  const key = `${cCfg.repo}|${cCfg.token || ''}`;
  if (key === lastVerifiedCloudKey && lastVerifiedCloudStatus) {
    return lastVerifiedCloudStatus;
  }
  const status = await verifyCloudToken(cCfg);
  lastVerifiedCloudKey = key;
  lastVerifiedCloudStatus = status;
  return status;
}

async function refreshFactoryState(opts = {}) {
  const fCfg = getFactoryConfig();
  const cCfg = getCloudConfig();
  if (factoryModeSel) factoryModeSel.value = fCfg.mode || 'auto';
  if (factoryRemoteUrlInput && document.activeElement !== factoryRemoteUrlInput) {
    factoryRemoteUrlInput.value = fCfg.remoteUrl || '';
  }
  if (factoryApiKeyInput && document.activeElement !== factoryApiKeyInput) {
    factoryApiKeyInput.value = fCfg.apiKey || '';
  }
  if (factoryCloudRepoInput && document.activeElement !== factoryCloudRepoInput) {
    factoryCloudRepoInput.value = cCfg.repo || 'nguyenthanhmrt/mrt-soft-hub';
  }
  if (factoryCloudTokenInput && document.activeElement !== factoryCloudTokenInput) {
    factoryCloudTokenInput.value = cCfg.token || '';
  }

  try {
    // Run status probe first so activeEngineCache & autoDetectedBaseUrl resolve before fetching projects
    const status = await fetchFactoryStatus(opts);
    const listRes = await fetchFactoryProjects();

    // Auto-sync select box & dynamic option label to reflect connected engine
    if (factoryModeSel) {
      const autoOpt = factoryModeSel.querySelector('option[value="auto"]');
      if (autoOpt) {
        autoOpt.textContent =
          status.engineMode === 'server'
            ? status.isRemote
              ? '✨ Tự động → Tunnel Server (.APK/.EXE)'
              : '✨ Tự động → PC Local (.APK/.EXE)'
            : status.engineMode === 'cloud'
              ? '✨ Tự động → Cloud Build GitHub (.APK/.EXE)'
              : '✨ Tự động → Web Builder (Trình duyệt 24/7)';
      }
      if (status.selectedModeValue && factoryModeSel.value !== status.selectedModeValue) {
        factoryModeSel.value = status.selectedModeValue;
      }
    }

    // Auto-select "web" platform when running in pure Browser Builder mode
    if (status.engineMode === 'browser') {
      const webCb = projectFormEl?.querySelector('input[name="platform"][value="web"]');
      if (webCb && !webCb.checked) webCb.checked = true;
    }

    if (factoryConnBadgeEl) {
      factoryConnBadgeEl.classList.remove('online', 'loading', 'offline');
      factoryConnBadgeEl.classList.add('online');
      if (status.engineMode === 'cloud') {
        factoryConnBadgeEl.textContent = '● ĐÃ KẾT NỐI: CLOUD BUILD';
      } else if (status.engineMode === 'browser') {
        factoryConnBadgeEl.textContent = '● SẴN SÀNG: WEB BUILDER (24/7)';
      } else if (status.isRemote) {
        factoryConnBadgeEl.textContent = '● ĐÃ KẾT NỐI: TUNNEL SERVER';
      } else {
        factoryConnBadgeEl.textContent = '● ĐÃ KẾT NỐI: PC LOCAL (.APK/.EXE)';
      }
    }

    if (status.engineMode === 'cloud') {
      const tokenCheck = await getCachedCloudTokenCheck(cCfg);
      const tokenPill = tokenCheck.ok
        ? `<span class="tool-pill">✓ ${tokenCheck.message}</span>`
        : `<span class="tool-pill off">⚠ ${tokenCheck.message}</span>`;
      const isLocalOrigin = ['localhost', '127.0.0.1'].includes(window.location.hostname);
      factoryToolsEl.innerHTML = [
        '<span class="tool-pill">☁ GitHub Actions Cloud Build (0đ/tháng)</span>',
        tokenPill,
        ...(isLocalOrigin ? ['<span class="tool-pill">🖥 Có cầu nối PC Local (gh CLI)</span>'] : []),
        '<span class="tool-pill">📱 Xuất .APK + .EXE + Web trực tiếp</span>',
      ].join('');
    } else if (status.engineMode === 'browser') {
      factoryToolsEl.innerHTML = [
        '<span class="tool-pill">🌐 Web App Builder (Trình duyệt • 24/7)</span>',
        '<span class="tool-pill">⬇ Xuất .HTML &amp; Mã nguồn</span>',
      ].join('');
    } else {
      const pills = [
        ...(status.isRemote ? [['🔗 Tunnel Online', true]] : status.isLocalBridge ? [['🖥 Cầu nối PC Local', true]] : []),
        ['.NET ' + (status.dotnet?.version || ''), status.dotnet?.ok],
        ['Android SDK', status.androidSdk?.ok],
        ['Antigravity IDE', status.antigravity?.ok],
        ...(status.localOnly
          ? [['🔒 Chỉ localhost — GitHub đã ngắt', true]]
          : [[status.github?.user ? `GH: ${status.github.user}` : 'GitHub CLI', status.github?.ok]]),
        ['Node ' + (status.node?.version || ''), status.node?.ok],
      ];
      factoryToolsEl.innerHTML = pills
        .map(([lbl, ok]) => `<span class="tool-pill ${ok ? '' : 'off'}">${ok ? '✓' : '✕'} ${lbl}</span>`)
        .join('');
    }

    realProjectsCache = listRes.projects || [];
    const matchingExisting = activeRealProject?.slug
      ? realProjectsCache.find((p) => p.slug === activeRealProject.slug)
      : null;
    if (matchingExisting) {
      activeRealProject = matchingExisting;
    } else if (realProjectsCache.length > 0) {
      // Auto-select latest project in active engine list
      activeRealProject = realProjectsCache[0];
    } else {
      activeRealProject = null;
    }
    renderActiveRealProject();
    renderRealProjectsList();
  } catch (err) {
    if (factoryConnBadgeEl) {
      factoryConnBadgeEl.classList.remove('online', 'loading', 'offline');
      factoryConnBadgeEl.classList.add('offline');
      factoryConnBadgeEl.textContent = '○ CHƯA KẾT NỐI SERVER';
    }
    factoryToolsEl.innerHTML = `<span class="tool-pill off">Server offline: ${err.message}</span>`;
  }
}

btnFactoryLocal?.addEventListener('click', () => {
  const isLocalOrigin = ['localhost', '127.0.0.1'].includes(window.location.hostname);
  setFactoryConfig({
    mode: 'auto',
    remoteUrl: isLocalOrigin ? '' : 'http://localhost:5173',
  });
  appendFactoryLog('[FACTORY] Đang kết nối tới Xưởng Thật trên PC (http://localhost:5173)...');
  refreshFactoryState();
});

factoryModeSel?.addEventListener('change', () => {
  setFactoryConfig({ mode: factoryModeSel.value });
  refreshFactoryState();
});

btnFactoryConnect?.addEventListener('click', () => {
  const remoteUrl = factoryRemoteUrlInput?.value.trim() || '';
  const apiKey = factoryApiKeyInput?.value.trim() || '';
  setFactoryConfig({
    remoteUrl,
    apiKey,
    mode: remoteUrl ? (factoryModeSel?.value === 'browser' ? 'auto' : factoryModeSel?.value || 'auto') : 'auto',
  });
  refreshFactoryState();
});

let remoteUrlDebounce = null;
factoryRemoteUrlInput?.addEventListener('input', () => {
  clearTimeout(remoteUrlDebounce);
  const val = factoryRemoteUrlInput.value.trim();
  if (!val || /^https?:\/\/.{3,}/i.test(val)) {
    remoteUrlDebounce = setTimeout(() => {
      setFactoryConfig({ remoteUrl: val, mode: 'auto' });
      refreshFactoryState();
    }, 450);
  }
});

function syncCloudInputsToStorage() {
  const repo = factoryCloudRepoInput?.value.trim() || 'nguyenthanhmrt/mrt-soft-hub';
  const token = factoryCloudTokenInput?.value.trim() || '';
  const saved = setCloudConfig({ repo, token });
  if (factoryCloudRepoInput && document.activeElement !== factoryCloudRepoInput) {
    factoryCloudRepoInput.value = saved.repo;
  }
  return saved;
}

let cloudTokenVerifyTimer = null;
factoryCloudRepoInput?.addEventListener('change', () => {
  lastVerifiedCloudKey = '';
  syncCloudInputsToStorage();
  refreshFactoryState();
});
factoryCloudTokenInput?.addEventListener('change', syncCloudInputsToStorage);
factoryCloudTokenInput?.addEventListener('input', () => {
  clearTimeout(cloudTokenVerifyTimer);
  const val = factoryCloudTokenInput.value.trim();
  if (val.length >= 20) {
    cloudTokenVerifyTimer = setTimeout(async () => {
      const saved = syncCloudInputsToStorage();
      lastVerifiedCloudKey = '';
      setFactoryConfig({ mode: 'cloud' });
      const check = await getCachedCloudTokenCheck(saved);
      appendFactoryLog(`[CLOUD] ${check.ok ? '✓' : '⚠'} ${check.message}`);
      refreshFactoryState();
    }, 450);
  }
});

let lastAutoReconnectAt = 0;
function triggerAutoReconnect() {
  const now = Date.now();
  if (now - lastAutoReconnectAt < 4000) return;
  if (getFactoryConfig().mode === 'auto' && getActiveFactoryEngine() !== 'server') {
    lastAutoReconnectAt = now;
    refreshFactoryState({ allowAutoRecover: true });
  }
}
window.addEventListener('focus', triggerAutoReconnect);
window.addEventListener('online', triggerAutoReconnect);

btnFactorySaveCloud?.addEventListener('click', async () => {
  const saved = syncCloudInputsToStorage();
  lastVerifiedCloudKey = '';
  setFactoryConfig({ mode: 'cloud' });
  const check = await getCachedCloudTokenCheck(saved);
  appendFactoryLog(`[CLOUD] Đã lưu repo ${saved.repo} — ${check.message}`);
  refreshFactoryState();
});

async function runCloudBuildFlow(cfg) {
  syncCloudInputsToStorage();
  const prevBuildBtnText = btnRealBuild.textContent;
  const prevCloudBtnText = btnCloudBuildNow?.textContent || '☁ Build .APK/.EXE Cloud';
  try {
    btnRealBuild.disabled = true;
    btnRealBuild.textContent = '☁ Đang Cloud Build...';
    if (btnCloudBuildNow) {
      btnCloudBuildNow.disabled = true;
      btnCloudBuildNow.textContent = '⏳ Đang build Cloud...';
    }

    sim.jumpToStage(2);
    if (leaderMrt.isAutoWalkEnabled()) leaderMrt.walkToDepartment(2);
    syncPipelineDom(true);

    const built = await triggerCloudBuild({
      ...cfg,
      onLog: (line) => appendFactoryLog(line),
      localDispatchFn: dispatchCloudViaLocalBridge,
    });

    if (built.ok) {
      sim.jumpToStage(4);
      if (leaderMrt.isAutoWalkEnabled()) leaderMrt.walkToDepartment(4);
    }

    activeRealProject = { ...built.meta, projectDir: built.projectDir };
    agentNet.broadcastDirective(
      `Đã Cloud Build "${cfg.name}" thành công (${built.outputs.map((o) => o.file).join(', ')})`,
      sim.getState()
    );
    syncAgentFeedDom(true);
    syncPipelineDom(true);
    setFactoryConfig({ mode: 'cloud' });
    await refreshFactoryState();
    showBuildCompleteToast(built, cfg.name);
  } catch (err) {
    appendFactoryLog(`[LỖI CLOUD] ${err.message}`);
    showBuildCompleteToast(
      { ok: false, slug: cfg.name, projectDir: '', outputs: [], error: err.message },
      cfg.name
    );
  } finally {
    btnRealBuild.disabled = false;
    btnRealBuild.textContent = prevBuildBtnText;
    if (btnCloudBuildNow) {
      btnCloudBuildNow.disabled = false;
      btnCloudBuildNow.textContent = prevCloudBtnText;
    }
  }
}

btnCloudBuildNow?.addEventListener('click', () => {
  const checkedPlatforms = Array.from(
    projectFormEl.querySelectorAll('input[name="platform"]:checked')
  ).map((el) => el.value);
  const cfg = {
    name: activeRealProject?.name || inputProjName.value || 'SmartPOS Cloud App',
    platforms: activeRealProject?.platforms?.length ? activeRealProject.platforms : (checkedPlatforms.length ? checkedPlatforms : ['android', 'windows', 'web']),
    description: activeRealProject?.description || inputProjDesc.value || '',
    warrantyMonths: Number(activeRealProject?.warrantyMonths || inputWarranty.value) || 24,
  };
  runCloudBuildFlow(cfg);
});

btnCloudReleases?.addEventListener('click', async () => {
  try {
    setFactoryConfig({ mode: 'cloud' });
    appendFactoryLog('[CLOUD] Đang tải danh sách bản build từ GitHub Releases...');
    await refreshFactoryState();
    appendFactoryLog(`[CLOUD] Đã tải ${realProjectsCache.length} bản Cloud Release.`);
  } catch (err) {
    appendFactoryLog(`[LỖI CLOUD] ${err.message}`);
  }
});

const factoryWorkflow = createFactoryWorkflowController({
  sim,
  agentNet,
  leaderMrt,
  workstations,
  citVoice,
  focusDepartment,
  appendFactoryLog,
  refreshFactoryState,
  showBuildCompleteToast,
  getActiveRealProject: () => activeRealProject,
  setActiveRealProject: (proj) => {
    activeRealProject = proj;
    renderActiveRealProject();
    renderRealProjectsList();
  },
});

async function triggerRealFactoryPipeline(cfg) {
  const prevBuildBtnText = btnRealBuild.textContent;
  try {
    btnRealBuild.disabled = true;
    btnRealBuild.textContent = '⏳ Đang chạy quy trình...';
    await factoryWorkflow.startWorkflow(cfg);
    syncAgentFeedDom(true);
    syncPipelineDom(true);
  } finally {
    btnRealBuild.disabled = false;
    btnRealBuild.textContent = prevBuildBtnText;
  }
}

btnRealBuild.addEventListener('click', async () => {
  const checkedPlatforms = Array.from(
    projectFormEl.querySelectorAll('input[name="platform"]:checked')
  ).map((el) => el.value);
  const fallbackCfg = {
    name: activeRealProject?.name || inputProjName.value || 'SmartPOS Bán Hàng',
    platforms: activeRealProject?.platforms?.length
      ? activeRealProject.platforms
      : checkedPlatforms.length
        ? checkedPlatforms
        : ['android', 'windows', 'web'],
    description: activeRealProject?.description || inputProjDesc.value || '',
    warrantyMonths: Number(activeRealProject?.warrantyMonths || inputWarranty.value) || 24,
  };

  if (getFactoryConfig().mode === 'cloud' || getActiveFactoryEngine() === 'cloud') {
    await runCloudBuildFlow(fallbackCfg);
    return;
  }

  if (!activeRealProject || activeRealProject.isCloudRelease) {
    await triggerRealFactoryPipeline(fallbackCfg);
    return;
  }

  try {
    btnRealBuild.disabled = true;
    appendFactoryLog(`[BUILD] Đang build lại ${activeRealProject.slug}...`);
    const res = await buildRealProject(activeRealProject.slug);
    appendFactoryLog(res.logs);
    activeRealProject = { ...res.meta, projectDir: res.projectDir };
    renderActiveRealProject();
    await refreshFactoryState();
    showBuildCompleteToast(res, activeRealProject.name);
  } catch (err) {
    appendFactoryLog(`[LỖI BUILD] ${err.message}`);
    showBuildCompleteToast(
      { ok: false, slug: activeRealProject?.slug || '', projectDir: '', outputs: [], error: err.message },
      activeRealProject?.name || 'Build Thật'
    );
  } finally {
    btnRealBuild.disabled = false;
  }
});

btnOpenFolder.addEventListener('click', async () => {
  if (!activeRealProject) return;
  try {
    const res = await openRealProjectFolder(activeRealProject.slug);
    appendFactoryLog(`[EXPLORER] Đã mở thư mục: ${res.projectDir}`);
  } catch (err) {
    appendFactoryLog(`[LỖI] ${err.message}`);
  }
});

btnOpenFactoryStage?.addEventListener('click', () => {
  if (activeRealProject) {
    factoryWorkflow.loadExistingProject(activeRealProject);
  } else {
    factoryWorkflow.openWindow();
  }
  // Dù cửa sổ đã mở sẵn, vẫn đưa lên trước + nhấp nháy để sếp thấy nút có tác dụng.
  factoryWorkflow.revealWindow();
});

document.getElementById('btn-open-studio-page')?.addEventListener('click', () => {
  const q = activeRealProject?.slug ? `?slug=${encodeURIComponent(activeRealProject.slug)}` : '';
  window.open(resolveFactoryAssetUrl(`/studio.html${q}`), '_blank', 'noopener');
});

btnOpenAntigravityQuick?.addEventListener('click', async () => {
  if (!activeRealProject) return;
  try {
    const res = await openRealProjectInAntigravity(activeRealProject.slug);
    if (res.antigravityPrompt) {
      navigator.clipboard?.writeText(res.antigravityPrompt).catch(() => {});
    }
    appendFactoryLog(`[ANTIGRAVITY] ${res.message}`);
  } catch (err) {
    appendFactoryLog(`[LỖI ANTIGRAVITY] ${err.message}`);
  }
});

btnPushGithub.addEventListener('click', async () => {
  if (!activeRealProject) return;
  try {
    btnPushGithub.disabled = true;
    appendFactoryLog(`[GITHUB] Đang đẩy "${activeRealProject.slug}" lên GitHub (${selGhVis.value})...`);
    const res = await pushRealProjectToGithub({
      slug: activeRealProject.slug,
      visibility: selGhVis.value,
    });
    appendFactoryLog(res.logs);
    activeRealProject = { ...res.meta, projectDir: activeRealProject.projectDir };
    renderActiveRealProject();
    agentNet.broadcastDirective(
      `Đã đẩy dự án "${activeRealProject.name}" lên GitHub: ${res.githubUrl || 'thành công'}`,
      sim.getState()
    );
    syncAgentFeedDom(true);
    await refreshFactoryState();
  } catch (err) {
    appendFactoryLog(`[LỖI GITHUB] ${err.message}`);
  } finally {
    btnPushGithub.disabled = false;
  }
});

btnOpenFactory.addEventListener('click', () => {
  toggleStudio(true);
  switchDrawerTab('factory');
  refreshFactoryState({ allowAutoRecover: true });
});

refreshFactoryState({ allowAutoRecover: true });

directiveFormEl.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = inputDirective.value.trim();
  if (!text) return;
  const st = sim.getState();
  agentNet.broadcastDirective(text, st);
  if (leaderMrt.isAutoWalkEnabled()) leaderMrt.walkToDepartment(st.stageIndex);
  inputDirective.value = '';
  syncAgentFeedDom(true);
});

btnOpenStudio.addEventListener('click', () => toggleStudio());
btnCloseStudio.addEventListener('click', () => toggleStudio(false));
btnOpenAgents.addEventListener('click', () => {
  toggleStudio(true);
  switchDrawerTab('agents');
  syncAgentFeedDom(true);
});
agentTickerEl.addEventListener('click', (e) => {
  if (agentTickerEl.dataset.justDragged === '1') return;
  if (e.target.closest('#btn-close-ticker') || e.target.closest('.drag-grip')) return;
  toggleStudio(true);
  switchDrawerTab('agents');
  syncAgentFeedDom(true);
});
for (const tb of tabButtons) {
  tb.addEventListener('click', () => switchDrawerTab(tb.dataset.tab));
}

btnSimPause.addEventListener('click', () => {
  const cur = sim.getState().paused;
  sim.setPaused(!cur);
  syncPipelineDom(true);
});

for (const sb of speedButtons) {
  sb.addEventListener('click', () => {
    sim.setSpeed(Number(sb.dataset.speed));
    syncPipelineDom(true);
  });
}

btnWarrantyTicket.addEventListener('click', () => {
  const ticket = sim.triggerWarrantyTicket();
  agentNet.onWarrantyTicket(ticket, sim.getState());
  if (leaderMrt.isAutoWalkEnabled()) leaderMrt.walkToDepartment(5);
  syncPipelineDom(true);
  focusDepartment(5);
});

// 8. Inspector UI, Direct Vietnamese AI Agent Chat & Raycasting
function renderAgentChatHistory(stationIndex) {
  const logs = perAgentChatLogs.get(stationIndex) || [];
  agentChatHistoryEl.innerHTML = logs
    .map((item) => `<div class="chat-bubble ${item.who}">${item.text}</div>`)
    .join('');
  agentChatHistoryEl.scrollTop = agentChatHistoryEl.scrollHeight;
}

function sendQuestionToSelectedAgent(questionText) {
  if (!selectedScreen || !selectedScreen.userData.isAgent) return;
  const idx = selectedScreen.userData.stationIndex;
  const res = agentNet.askAgent(idx, questionText, sim.getState());
  const logs = perAgentChatLogs.get(idx) || [];
  logs.push({ who: 'user', text: questionText });
  logs.push({ who: 'agent', text: res.reply });
  perAgentChatLogs.set(idx, logs.slice(-10));
  renderAgentChatHistory(idx);
  syncAgentFeedDom(true);
  if (citVoice.getState().config.autoReadAgent && res?.reply) {
    citVoice.speakAsStation(idx, res.reply);
  }
}

btnAgentSpeak?.addEventListener('click', () => {
  if (!selectedScreen || !selectedScreen.userData.isAgent) return;
  const idx = selectedScreen.userData.stationIndex;
  const logs = perAgentChatLogs.get(idx) || [];
  const lastAgentMsg = [...logs].reverse().find((m) => m.who === 'agent');
  const agStatus = agentNet.getAgentStatus(idx, sim.getState());
  const textToSpeak = lastAgentMsg?.text || agStatus.currentAction;
  citVoice.speakAsStation(idx, textToSpeak, true);
});

btnAgentRunTask?.addEventListener('click', () => {
  if (!selectedScreen || !selectedScreen.userData.isAgent) return;
  const idx = selectedScreen.userData.stationIndex;
  const taskRes = agentNet.runAgentTask(idx, sim.getState());
  const logs = perAgentChatLogs.get(idx) || [];
  logs.push({ who: 'agent', text: taskRes.report });
  perAgentChatLogs.set(idx, logs.slice(-10));
  renderAgentChatHistory(idx);
  syncAgentFeedDom(true);
  renderInspectorDetails(selectedScreen);
  citVoice.speakAsStation(idx, taskRes.speechText, true);
});

function populateInspectorAiControls(stationIndex) {
  const assign = getAgentAssignment(stationIndex);
  if (inspectorAgentGenderEl) {
    inspectorAgentGenderEl.classList.remove('male', 'female');
    inspectorAgentGenderEl.classList.add(assign.gender);
    inspectorAgentGenderEl.textContent = assign.gender === 'female' ? '♀ Nữ' : '♂ Nam';
  }
  if (selInspectorModel) {
    selInspectorModel.innerHTML = getAllModels().map(
      (m) => `<option value="${m.id}" ${m.id === assign.modelId ? 'selected' : ''}>${m.name}</option>`
    ).join('');
  }
  if (selInspectorVoice) {
    const allVoices = citVoice.getAvailableVoices();
    const genderVoices = filterVoicesByGender(allVoices, assign.gender);
    const resolvedVoice = resolveVoiceForStation(stationIndex, allVoices);
    selInspectorVoice.innerHTML =
      genderVoices.length > 0
        ? genderVoices
            .map(
              (v) =>
                `<option value="${v.id}" ${v.id === resolvedVoice ? 'selected' : ''}>${v.name || v.id} (${assign.genderLabel})</option>`
            )
            .join('')
        : `<option value="${assign.voiceId}" selected>${assign.voiceId} (${assign.genderLabel})</option>`;
  }
}

selInspectorModel?.addEventListener('change', () => {
  if (!selectedScreen || !selectedScreen.userData.isAgent) return;
  updateAgentAssignment(selectedScreen.userData.stationIndex, { modelId: selInspectorModel.value });
  renderInspectorDetails(selectedScreen);
});

selInspectorVoice?.addEventListener('change', () => {
  if (!selectedScreen || !selectedScreen.userData.isAgent) return;
  updateAgentAssignment(selectedScreen.userData.stationIndex, { voiceId: selInspectorVoice.value });
  renderInspectorDetails(selectedScreen);
});

onAgentAssignmentChange(() => {
  if (selectedScreen?.userData.isAgent && !inspectorEl.classList.contains('hidden')) {
    renderInspectorDetails(selectedScreen);
  }
});

for (const qb of quickQButtons) {
  qb.addEventListener('click', () => {
    sendQuestionToSelectedAgent(qb.dataset.q);
  });
}

agentChatFormEl.addEventListener('submit', (e) => {
  e.preventDefault();
  const q = inputAgentQuestion.value.trim();
  if (!q) return;
  inputAgentQuestion.value = '';
  sendQuestionToSelectedAgent(q);
});

function renderInspectorDetails(mesh) {
  const data = mesh.userData;
  const st = sim.getState();
  inspectorBadgeEl.textContent = data.kind;
  inspectorTitleEl.textContent = data.title;
  inspectorRoleEl.textContent = data.role;
  inspectorDescEl.textContent = data.desc;

  const metrics = data.getMetrics(alertMode, st, agentNet);
  inspectorMetricsEl.innerHTML = metrics
    .map(
      (m) => `
      <div class="metric-card">
        <div class="metric-label">${m.label}</div>
        <div class="metric-value ${m.tone}">${m.value}</div>
      </div>`
    )
    .join('');

  if (data.isAgent) {
    const agStatus = agentNet.getAgentStatus(data.stationIndex, st);
    agentDoingEl.textContent = agStatus.currentAction;
    agentTaskEl.textContent = agStatus.concreteMission || agStatus.assignedTask;
    agentPeersEl.textContent = agStatus.workingWith;
    populateInspectorAiControls(data.stationIndex);
    agentChatSectionEl.classList.remove('hidden');

    if (!perAgentChatLogs.has(data.stationIndex)) {
      perAgentChatLogs.set(data.stationIndex, [
        {
          who: 'agent',
          text: `Xin chào! Mình là ${agStatus.name} (${agStatus.code} • ${agStatus.modelName}). Hiện mình ${agStatus.currentAction.toLowerCase()}.`,
        },
      ]);
    }
    renderAgentChatHistory(data.stationIndex);
  } else {
    agentChatSectionEl.classList.add('hidden');
  }

  if (data.canvas) {
    inspectorPreviewCtx.clearRect(0, 0, inspectorPreviewCanvas.width, inspectorPreviewCanvas.height);
    inspectorPreviewCtx.drawImage(
      data.canvas,
      0,
      0,
      inspectorPreviewCanvas.width,
      inspectorPreviewCanvas.height
    );
  }
}

function openInspector(mesh) {
  if (mesh.userData.isFlycam) {
    toggleFlycamMode(true);
    return;
  }
  if (flycamMode) toggleFlycamMode(false);
  selectedScreen = mesh;
  tooltipEl.classList.add('hidden');
  renderInspectorDetails(mesh);
  inspectorEl.classList.remove('hidden');
  windowCtrl.unminimize(inspectorEl, btnMinInspector);
  setActivePresetButton('');
  flyTo(mesh.userData.focusPos, mesh.userData.focusTarget, 0.85);
  aiContextGuide.notify3DClick(mesh.userData, sim.getState());
}

function closeInspector(returnOverview = true) {
  selectedScreen = null;
  inspectorEl.classList.add('hidden');
  if (returnOverview) {
    if (flycamMode) toggleFlycamMode(false);
    setActivePresetButton('overview');
    flyTo(PRESETS.overview.pos, PRESETS.overview.target, 0.85);
  }
}

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let downPos = { x: 0, y: 0 };
let hoveredMesh = null;

function isObjectVisibleInHierarchy(obj) {
  let cur = obj;
  while (cur) {
    if (!cur.visible) return false;
    cur = cur.parent;
  }
  return true;
}

function updateHover(clientX, clientY) {
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(allInteractables, false).filter((h) => isObjectVisibleInHierarchy(h.object));
  if (hits.length > 0) {
    const hit = hits[0].object;
    hoveredMesh = hit;
    renderer.domElement.style.cursor = 'pointer';
    if (hit.userData.isAgent) {
      const ag = agentNet.getAgentStatus(hit.userData.stationIndex, sim.getState());
      tooltipEl.innerHTML = `${hit.userData.title}<small>${ag.currentAction}</small>`;
    } else {
      tooltipEl.innerHTML = `${hit.userData.title}<small>${hit.userData.kind} • Bấm để phóng to</small>`;
    }
    tooltipEl.style.left = `${clientX}px`;
    tooltipEl.style.top = `${clientY}px`;
    tooltipEl.classList.remove('hidden');
  } else {
    hoveredMesh = null;
    renderer.domElement.style.cursor = 'grab';
    tooltipEl.classList.add('hidden');
  }
}

renderer.domElement.addEventListener('pointermove', (e) => {
  updateHover(e.clientX, e.clientY);
});

renderer.domElement.addEventListener('pointerdown', (e) => {
  downPos = { x: e.clientX, y: e.clientY };
});

renderer.domElement.addEventListener('pointerup', (e) => {
  const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
  if (dist > 5) return;
  updateHover(e.clientX, e.clientY);
  if (hoveredMesh) {
    openInspector(hoveredMesh);
  }
});

renderer.domElement.addEventListener('dblclick', (e) => {
  updateHover(e.clientX, e.clientY);
  if (hoveredMesh?.userData?.canvas) {
    screenZoom.open(hoveredMesh.userData);
  }
});

// 9. Wire Bottom Controls & Keyboard Shortcuts
for (const btn of presetButtons) {
  btn.addEventListener('click', () => applyPreset(btn.dataset.preset));
}
btnLighting.addEventListener('click', toggleNightMode);
btnSettings.addEventListener('click', () => toggleSettingsWindow());
btnMeetingMode?.addEventListener('click', () => {
  customizer.toggleMeetingQuick();
});
btnSpaceMode?.addEventListener('click', () => {
  customizer.toggleSpaceMode();
});
btnOpsBoard?.addEventListener('click', () => {
  toggleSettingsWindow(true, 'opsboard');
  applyPreset('led');
});
btnZoomScreen?.addEventListener('click', () => {
  screenZoom.toggle(selectedScreen?.userData?.canvas ? selectedScreen.userData : 'led-center');
});
btnInspectorZoom?.addEventListener('click', () => {
  if (selectedScreen?.userData?.canvas) {
    screenZoom.open(selectedScreen.userData);
  }
});
inspectorPreviewCanvas?.addEventListener('click', () => {
  if (selectedScreen?.userData?.canvas) {
    screenZoom.open(selectedScreen.userData);
  }
});
btnOpsZoomHd?.addEventListener('click', () => {
  screenZoom.open('led-center');
});
btnCloseSettings.addEventListener('click', () => toggleSettingsWindow(false));
btnYoutube.addEventListener('click', () => ytMini.toggle());
btnVoice?.addEventListener('click', () => citVoice.toggle());
btnAiModels?.addEventListener('click', () => aiModelAdvisor.toggle());
const btnHeaderEnergy = document.getElementById('btn-header-energy');
function renderHeaderEnergyPill(snapshot = getEnergySnapshot()) {
  if (!btnHeaderEnergy) return;
  const usable = snapshot.filter((m) => m.usable);
  const exhausted = snapshot.filter((m) => !m.usable);
  const nearLimit = snapshot.filter((m) => m.usable && m.energy <= 25);
  const avg = Math.round(snapshot.reduce((acc, m) => acc + (Number(m.energy) || 0), 0) / Math.max(1, snapshot.length));
  if (exhausted.length) {
    btnHeaderEnergy.textContent = tr(`⚠ Hết hạn mức • Còn ${usable.length} model`, `⚠ Quota 0 • ${usable.length} usable`);
    btnHeaderEnergy.style.borderColor = 'rgba(239,68,68,.75)';
    btnHeaderEnergy.style.color = '#fca5a5';
  } else if (nearLimit.length) {
    btnHeaderEnergy.textContent = tr(`🟡 Gần hết hạn mức (${nearLimit[0].energy}%)`, `🟡 Low quota (${nearLimit[0].energy}%)`);
    btnHeaderEnergy.style.borderColor = 'rgba(245,158,11,.75)';
    btnHeaderEnergy.style.color = '#fcd34d';
  } else {
    btnHeaderEnergy.textContent = tr(`⚡ Mô hình: ${avg}%`, `⚡ Models: ${avg}%`);
    btnHeaderEnergy.style.borderColor = 'rgba(16,185,129,.55)';
    btnHeaderEnergy.style.color = '#6ee7b7';
  }
}
btnHeaderEnergy?.addEventListener('click', () => {
  document.getElementById('btn-ai-models')?.click();
});
onEnergyChange(renderHeaderEnergyPill);
renderHeaderEnergyPill();

const welcomeGmail = initWelcomeGmailScreen({
  modalEl: document.getElementById('welcome-modal'),
});
const btnHeaderGmail = document.getElementById('btn-header-gmail');
function renderHeaderGmailBtn(email = getCurrentGmail()) {
  if (!btnHeaderGmail) return;
  if (email) {
    const shortName = email.split('@')[0];
    btnHeaderGmail.textContent = `👤 ${shortName}`;
    btnHeaderGmail.title = `Đang đăng nhập: ${email} (Bấm để đổi Gmail hoặc xem hạn mức AI)`;
    btnHeaderGmail.style.borderColor = 'rgba(56,189,248,.65)';
  } else {
    btnHeaderGmail.textContent = tr('👤 Đăng nhập Email', '👤 Sign In Email');
    btnHeaderGmail.title = tr('Đăng nhập Email để nhận diện hạn mức ChatGPT, Claude, Gemini, DeepSeek', 'Sign in to check ChatGPT, Claude, Gemini, DeepSeek quotas');
  }
}
btnHeaderGmail?.addEventListener('click', () => welcomeGmail.open());
onGmailChange((em) => renderHeaderGmailBtn(em));
onProviderConfigChange(() => saveCurrentKeysToGmailProfile());
renderHeaderGmailBtn();

const btnBreakTime = document.getElementById('btn-break-time');
let breakMode = false;
function toggleBreakMode() {
  breakMode = !breakMode;
  workstations.setBreakMode(breakMode);
  btnBreakTime?.classList.toggle('active', breakMode);
  if (breakMode) {
    if (flycamMode) toggleFlycamMode(false);
    if (autoOrbit) toggleAutoOrbit();
    flyTo(new THREE.Vector3(-4.2, 2.55, 1.35), new THREE.Vector3(0.85, 0.95, 5.75), 0.95);
  } else {
    flyTo(PRESETS.overview.pos, PRESETS.overview.target, 0.9);
  }
}
btnBreakTime?.addEventListener('click', toggleBreakMode);

const btnOfficeTour = document.getElementById('btn-office-tour');
const officeTour = initOfficeTour({
  flyTo: (pos, target, dur) => {
    if (flycamMode) toggleFlycamMode(false);
    if (autoOrbit) toggleAutoOrbit();
    flyTo(pos, target, dur);
  },
  onOpenChange: (isOpen) => {
    btnOfficeTour?.classList.toggle('active', isOpen);
  },
});
btnOfficeTour?.addEventListener('click', () => officeTour.toggle());

const btnAiGuide = document.getElementById('btn-ai-guide');
const aiContextGuide = initAiContextGuide({
  getSimState: () => sim.getState(),
  onOpenChange: (isOn) => {
    btnAiGuide?.classList.toggle('active', isOn);
  },
});
btnAiGuide?.addEventListener('click', () => aiContextGuide.toggle());

btnReport?.addEventListener('click', () => reportScreen.toggle());
btnInspectorYt.addEventListener('click', () => ytMini.open());
btnFlycam.addEventListener('click', () => toggleFlycamMode());
btnFollow.addEventListener('click', toggleFollowMode);
btnOrbit.addEventListener('click', toggleAutoOrbit);
btnAlert.addEventListener('click', toggleAlertMode);
btnReset.addEventListener('click', () => closeInspector(true));
btnInspectorClose.addEventListener('click', () => closeInspector(true));
btnBackOverview.addEventListener('click', () => closeInspector(true));

window.addEventListener('keydown', (e) => {
  const tag = document.activeElement?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
    if (e.key === 'Escape') {
      document.activeElement.blur();
    }
    return;
  }

  if (e.key === '1') applyPreset('overview');
  else if (e.key === '2') applyPreset('led');
  else if (e.key === '3') applyPreset('devs');
  else if (e.key === '4') applyPreset('top');
  else if (e.key.toLowerCase() === 'm') applyPreset('mrt');
  else if (e.key.toLowerCase() === 'p') toggleSupremeWindow();
  else if (e.key.toLowerCase() === 't') toggleSettingsWindow();
  else if (e.key.toLowerCase() === 'b') customizer.toggleMeetingQuick();
  else if (e.key.toLowerCase() === 'u') customizer.toggleSpaceMode();
  else if (e.key.toLowerCase() === 'o') {
    toggleSettingsWindow(true, 'opsboard');
    applyPreset('led');
  }
  else if (e.key.toLowerCase() === 'y') ytMini.toggle();
  else if (e.key.toLowerCase() === 'z') {
    screenZoom.toggle(selectedScreen?.userData?.canvas ? selectedScreen.userData : 'led-center');
  }
  else if (e.key.toLowerCase() === 'v') citVoice.toggle();
  else if (e.key.toLowerCase() === 'a') aiModelAdvisor.toggle();
  else if (e.key.toLowerCase() === 'r') reportScreen.toggle();
  else if (e.key.toLowerCase() === 'g') toggleBreakMode();
  else if (e.key.toLowerCase() === 'h') officeTour.toggle();
  else if (e.key.toLowerCase() === 'i') aiContextGuide.toggle();
  else if (e.key.toLowerCase() === 'f') toggleFlycamMode();
  else if (e.key.toLowerCase() === 'n') toggleNightMode();
  else if (e.code === 'Space') {
    e.preventDefault();
    toggleAutoOrbit();
  } else if (e.key === 'Escape') {
    if (officeTour.isOpen()) {
      officeTour.close();
      return;
    }
    if (screenZoom.isOpen()) {
      screenZoom.close();
      return;
    }
    closeInspector(true);
  }
});

window.addEventListener('resize', () => {
  camera.fov = getResponsiveFov();
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// 10. Animation Loop
const clock = new THREE.Clock();
let bootSplashHidden = false;
let inspectorRefreshAccum = 0;
let domSyncAccum = 0;

function easeInOutCubic(x) {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.1);
  const elapsed = clock.getElapsedTime();

  // Advance Software Company 6-stage simulation & 18-Agent Vietnamese dialogue
  const stageChanged = factoryWorkflow.isGateLocked?.() ? false : sim.update(delta);
  const simState = sim.getState();
  agentNet.update(delta, simState, stageChanged);
  const agentState = agentNet.getState();

  if (stageChanged) {
    if (leaderMrt.isAutoWalkEnabled()) {
      leaderMrt.walkToDepartment(simState.stageIndex);
    }
    if (followStage && !selectedScreen) {
      focusDepartment(simState.stageIndex);
    }
    const factoryActive = factoryWorkflow.getState().status !== 'idle';
    if (factoryActive && citVoice.getState().config.autoReadStage) {
      citVoice.speakAsLeader(`Chuyển sang giai đoạn ${simState.stageIndex + 1}: ${simState.currentDept.name}.`);
    }
  }

  // Smooth Day/Night transition
  if (Math.abs(currentNightFactor - targetNightFactor) > 0.001) {
    currentNightFactor = THREE.MathUtils.lerp(currentNightFactor, targetNightFactor, Math.min(1, delta * 5.5));
    updateLighting(currentNightFactor);
  }

  // Smooth Camera Fly-To or Live Flycam POV
  if (flycamMode) {
    surveillance.getFlycamView(flycamCamPos, flycamCamTarget);
    camera.position.lerp(flycamCamPos, Math.min(1, delta * 8));
    controls.target.lerp(flycamCamTarget, Math.min(1, delta * 6));
    camera.lookAt(controls.target);

    const tel = surveillance.getTelemetry();
    flycamTelemetryTextEl.textContent = `REC • FLYCAM-01 • ALT ${tel.y}m • ${simState.currentDept.shortName.toUpperCase()} • MRT SOFT HUB`;
  } else {
    if (flyAnim) {
      flyAnim.elapsed += delta;
      const rawT = Math.min(1, flyAnim.elapsed / flyAnim.duration);
      const k = easeInOutCubic(rawT);
      camera.position.lerpVectors(flyAnim.startPos, flyAnim.endPos, k);
      controls.target.lerpVectors(flyAnim.startTarget, flyAnim.endTarget, k);
      if (rawT >= 1) {
        flyAnim = null;
      }
    }

    controls.update();

    // Clamp camera & target inside room bounds
    camera.position.x = THREE.MathUtils.clamp(camera.position.x, -8.3, 8.3);
    camera.position.y = THREE.MathUtils.clamp(camera.position.y, 0.7, 5.05);
    camera.position.z = THREE.MathUtils.clamp(camera.position.z, -6.45, 7.65);

    controls.target.x = THREE.MathUtils.clamp(controls.target.x, -7.8, 7.8);
    controls.target.y = THREE.MathUtils.clamp(controls.target.y, 0.3, 4.4);
    controls.target.z = THREE.MathUtils.clamp(controls.target.z, -6.85, 6.5);
  }

  // Live wall clocks, HUD clock & room decor LEDs
  const now = new Date();
  room.updateClocks(now);
  room.updateDecor(elapsed);
  liveClockEl.textContent = now.toLocaleTimeString('vi-VN', { hour12: false });

  // Sync LED wall, Leader MRT, 18 workstations, 18 AI Agents & Surveillance Flycam
  ledWall.update(elapsed, delta, alertMode, simState, agentState, lastSupremeOrder);
  leaderMrt.update(elapsed, delta, alertMode, simState, agentState, workstations.deptAnchors, lastSupremeOrder);
  workstations.update(elapsed, delta, alertMode, simState, agentState, agentNet);
  surveillance.update(elapsed, delta, simState, currentNightFactor);
  spaceCenter.update(elapsed, delta, alertMode, simState);
  screenZoom.update(delta);

  domSyncAccum += delta;
  if (domSyncAccum >= 0.25 || stageChanged) {
    domSyncAccum = 0;
    syncPipelineDom(stageChanged);
  }

  if (selectedScreen) {
    inspectorRefreshAccum += delta;
    if (inspectorRefreshAccum >= 0.35) {
      inspectorRefreshAccum = 0;
      const c = selectedScreen.userData.canvas;
      if (c) {
        inspectorPreviewCtx.drawImage(c, 0, 0, inspectorPreviewCanvas.width, inspectorPreviewCanvas.height);
      }
      if (selectedScreen.userData.isAgent) {
        const ag = agentNet.getAgentStatus(selectedScreen.userData.stationIndex, simState);
        agentDoingEl.textContent = ag.currentAction;
        agentTaskEl.textContent = ag.assignedTask;
      }
    }
  }

  renderer.render(scene, camera);

  // Hide the boot splash after the first 3D frame renders.
  if (!bootSplashHidden) {
    bootSplashHidden = true;
    const splash = document.getElementById('mrt-boot-splash');
    if (splash) {
      splash.classList.add('done');
      setTimeout(() => splash.remove(), 420);
    }
  }
}

const webI18n = initWebI18n({
  toggleBtnEl: btnLangToggle,
  onLangChange: (nextLang) => {
    applyDepartmentLanguage(nextLang);
    applyProjectTemplatesLanguage(nextLang);
    sim.refreshLanguage();
    agentNet.resetForProject(sim.getState());
    workstations.refreshLanguage();
    leaderMrt.refreshLanguage();
    renderTemplateChips();
    renderSupremeQuickPrompts();
    aiModelAdvisor.refresh?.();
    customizer.refreshLanguage?.();
    reportScreen.refreshLanguage?.();
    officeTour.refreshLanguage?.();
    aiContextGuide.refreshLanguage?.();
    factoryWorkflow.refreshLanguage?.();
    renderHeaderEnergyPill();
    renderHeaderGmailBtn();
    welcomeGmail.render?.();
    if (selectedScreen) {
      inspectorBadgeEl.textContent = selectedScreen.userData.kind;
      inspectorRoleEl.textContent = selectedScreen.userData.role || '';
      inspectorDescEl.textContent = selectedScreen.userData.desc || '';
    }
    const curCfg = customizer.getSettings();
    setNightMode(targetNightFactor > 0.5);
    setAlertModeState(alertMode);
    if (curCfg.hubMode === 'space') {
      setHeaderProjectName(tr(
        'Hệ thống Vận hành Vũ trụ • Quỹ đạo MRT-ORION VII',
        'Space Mission Control • Orbit MRT-ORION VII'
      ));
    }
    if (spaceModeLabel) {
      spaceModeLabel.textContent =
        curCfg.hubMode === 'space' ? tr('🌌 Đang: Vũ trụ', '🌌 Space Active') : tr('🚀 Vũ trụ', '🚀 Space');
    }
    if (meetingModeLabel) {
      const isMeeting = Boolean(curCfg.roomLayout && curCfg.roomLayout !== 'work');
      meetingModeLabel.textContent = isMeeting ? tr('🏛 Phòng họp', '🏛 Boardroom') : tr('🪑 Bàn họp', '🪑 Meeting');
    }
    syncAgentFeedDom(true);
    syncPipelineDom(true);
  },
});

if (getWebLang() !== 'vi') {
  customizer.refreshLanguage?.();
  reportScreen.refreshLanguage?.();
}

syncPipelineDom(true);
updateLighting(0);
webI18n.applyDomTranslations();
setNightMode(false);
setAlertModeState(false);
if (leaderMrt.isAutoWalkEnabled()) {
  leaderMrt.walkToDepartment(0);
}
animate();
