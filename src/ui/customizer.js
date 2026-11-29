import {
  OPS_BOARD_THEMES,
  OPS_BOARD_MODES,
  DEFAULT_OPS_BOARD_CONFIG,
  DEFAULT_OPS_AGENDA_EN,
  DEFAULT_OPS_MARQUEE_EN,
} from '../scene/ledWall.js';
import { WALL_PANEL_PRESETS, DEFAULT_WALL_PANEL_CONFIG } from '../scene/roomDecor.js';
import { tr, isEnglish } from './i18n.js';

export const UI_THEMES = {
  fresh: {
    id: 'fresh',
    label: 'Tươi mới',
    labelEn: 'Fresh',
    isLightHud: false,
    wallTint: 0xffffff,
    floorTint: 0xffffff,
    coveColor: 0x2b3646,
    bgColor: 0x0b0f17,
  },
  cyber: {
    id: 'cyber',
    label: 'Cyber Tech',
    labelEn: 'Cyber Tech',
    isLightHud: false,
    wallTint: 0x62748e,
    floorTint: 0x8594a8,
    coveColor: 0x0f172a,
    bgColor: 0x050914,
  },
  light: {
    id: 'light',
    label: 'Sáng tối giản',
    labelEn: 'Minimal Light',
    isLightHud: true,
    wallTint: 0xfefefe,
    floorTint: 0xf8fafc,
    coveColor: 0x475569,
    bgColor: 0xe2e8f0,
  },
  gold: {
    id: 'gold',
    label: 'Hoàng kim',
    labelEn: 'Executive Gold',
    isLightHud: false,
    wallTint: 0x7c746b,
    floorTint: 0x9e9589,
    coveColor: 0x1c1917,
    bgColor: 0x120f0c,
  },
};

export const ACCENT_PRESETS = [
  { color: '#38bdf8', label: 'Xanh Cyan', labelEn: 'Cyan' },
  { color: '#10b981', label: 'Xanh Ngọc', labelEn: 'Emerald' },
  { color: '#f59e0b', label: 'Vàng Gold', labelEn: 'Gold' },
  { color: '#818cf8', label: 'Tím Indigo', labelEn: 'Indigo' },
  { color: '#f43f5e', label: 'Đỏ Rose', labelEn: 'Rose' },
];

export const DEFAULT_SETTINGS = {
  theme: 'fresh',
  accent: '#38bdf8',
  fontScale: 1,
  hudOpacity: 88,
  brandName: 'MRT SOFT HUB',
  wallColor: '#ffffff',
  floorColor: '#ffffff',
  deskColor: '#f3f6fa',
  chairColor: '#ffffff',
  trimColor: '#d9b87a',
  ceilingGlowColor: '#f9fcff',
  showGlass: true,
  showPlants: true,
  showCarpet: true,
  showLounge: true,
  showWallArt: true,
  showAmbientStrips: true,
  showBubbles: true,
  showServerRack: true,
  showCoffeeBar: true,
  showCctv: true,
  showFlycam: true,
  showLockers: true,
  showClocks: true,
  autoWalkLeader: true,
  roomLayout: 'work',
  showMeetingProps: true,
  autoMeetingBoard: true,
  autoFocusLayout: true,
  hubMode: 'software', // 'software' | 'space'
  outfitStyle: 'classic',
  outfitShirtColor: '#f8fafc',
  outfitPantsColor: '#cbd5e1',
  ...DEFAULT_OPS_BOARD_CONFIG,
  ...DEFAULT_WALL_PANEL_CONFIG,
};

const STORAGE_KEY = 'mrt_soft_hub_settings_v1';

function toHexCss(num) {
  return `#${Number(num).toString(16).padStart(6, '0')}`;
}

function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS, wallPanelTexts: [...DEFAULT_WALL_PANEL_CONFIG.wallPanelTexts] };
    const parsed = JSON.parse(raw);
    const mergedTexts = Array.isArray(parsed.wallPanelTexts) && parsed.wallPanelTexts.length === 5
      ? parsed.wallPanelTexts.map((t, i) => String(t ?? DEFAULT_WALL_PANEL_CONFIG.wallPanelTexts[i]))
      : [...DEFAULT_WALL_PANEL_CONFIG.wallPanelTexts];
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      wallPanelTexts: mergedTexts,
      theme: UI_THEMES[parsed.theme] ? parsed.theme : DEFAULT_SETTINGS.theme,
    };
  } catch {
    return { ...DEFAULT_SETTINGS, wallPanelTexts: [...DEFAULT_WALL_PANEL_CONFIG.wallPanelTexts] };
  }
}

export function createSystemCustomizer({
  windowEl,
  onApply,
  onReturnPodium,
  onFocusMeeting,
  onFocusOpsBoard,
  onFocusWallPanels,
}) {
  let settings = loadSettings();

  const setTabBtns = Array.from(windowEl.querySelectorAll('[data-set-tab]'));
  const setTabPanes = {
    colors: windowEl.querySelector('#set-tab-colors'),
    decor: windowEl.querySelector('#set-tab-decor'),
    equip: windowEl.querySelector('#set-tab-equip'),
    layout: windowEl.querySelector('#set-tab-layout'),
    opsboard: windowEl.querySelector('#set-tab-opsboard'),
  };

  const themeGridEl = windowEl.querySelector('#set-themes');
  const accentRowEl = windowEl.querySelector('#set-accents');
  const scaleButtons = Array.from(windowEl.querySelectorAll('[data-font-scale]'));
  const opacityInput = windowEl.querySelector('#set-opacity');
  const opacityLabel = windowEl.querySelector('#set-opacity-val');
  const brandInput = windowEl.querySelector('#set-brand');

  const colWall = windowEl.querySelector('#col-wall');
  const colFloor = windowEl.querySelector('#col-floor');
  const colDesk = windowEl.querySelector('#col-desk');
  const colChair = windowEl.querySelector('#col-chair');
  const colTrim = windowEl.querySelector('#col-trim');
  const colCeiling = windowEl.querySelector('#col-ceiling');
  const outfitButtons = Array.from(windowEl.querySelectorAll('[data-outfit-style]'));
  const colOutfitShirt = windowEl.querySelector('#col-outfit-shirt');
  const colOutfitPants = windowEl.querySelector('#col-outfit-pants');

  const chkGlass = windowEl.querySelector('#chk-glass');
  const chkPlants = windowEl.querySelector('#chk-plants');
  const chkCarpet = windowEl.querySelector('#chk-carpet');
  const chkLounge = windowEl.querySelector('#chk-lounge');
  const chkWallArt = windowEl.querySelector('#chk-wall-art');
  const chkAmbientStrips = windowEl.querySelector('#chk-ambient-strips');
  const chkBubbles = windowEl.querySelector('#chk-bubbles');
  const chkServerRack = windowEl.querySelector('#chk-server-rack');
  const chkCoffeeBar = windowEl.querySelector('#chk-coffee-bar');
  const chkCctv = windowEl.querySelector('#chk-cctv');
  const chkFlycam = windowEl.querySelector('#chk-flycam');
  const chkLockers = windowEl.querySelector('#chk-lockers');
  const chkClocks = windowEl.querySelector('#chk-clocks');
  const chkAutowalk = windowEl.querySelector('#chk-autowalk');
  const btnReturnPodium = windowEl.querySelector('#btn-return-podium');
  const btnResetDefaults = windowEl.querySelector('#btn-reset-settings');

  // Layout & Operations Board Customizer Elements
  const layoutButtons = Array.from(windowEl.querySelectorAll('[data-room-layout]'));
  const hubModeButtons = Array.from(windowEl.querySelectorAll('[data-hub-mode]'));
  const chkMeetingProps = windowEl.querySelector('#chk-meeting-props');
  const chkAutoMeetingBoard = windowEl.querySelector('#chk-auto-meeting-board');
  const chkAutoFocusLayout = windowEl.querySelector('#chk-auto-focus-layout');
  const btnCamMeeting = windowEl.querySelector('#btn-cam-meeting');

  const opsThemesEl = windowEl.querySelector('#ops-themes');
  const opsModesEl = windowEl.querySelector('#ops-modes');
  const opsPresetButtons = Array.from(windowEl.querySelectorAll('[data-ops-preset]'));
  const opsStyleButtons = Array.from(windowEl.querySelectorAll('[data-ops-style]'));
  const opsWallScaleButtons = Array.from(windowEl.querySelectorAll('[data-ops-wall-scale]'));
  const opsBrandStyleButtons = Array.from(windowEl.querySelectorAll('[data-ops-brand-style]'));

  const chkOpsCustomColors = windowEl.querySelector('#chk-ops-custom-colors');
  const colOpsBg = windowEl.querySelector('#col-ops-bg');
  const colOpsAccent = windowEl.querySelector('#col-ops-accent');
  const colOpsText = windowEl.querySelector('#col-ops-text');
  const colOpsFrame = windowEl.querySelector('#col-ops-frame');

  const chkOpsBrandSign = windowEl.querySelector('#chk-ops-brandsign');
  const chkOpsClock = windowEl.querySelector('#chk-ops-clock');
  const chkOpsMarquee = windowEl.querySelector('#chk-ops-marquee');
  const opsMarqueeInput = windowEl.querySelector('#ops-cfg-marquee');

  const opsImageFileInput = windowEl.querySelector('#ops-cfg-image-file');
  const btnOpsUploadImg = windowEl.querySelector('#btn-ops-upload-img');
  const btnOpsClearImg = windowEl.querySelector('#btn-ops-clear-img');
  const opsImageFitSel = windowEl.querySelector('#ops-cfg-image-fit');

  const opsTitleInput = windowEl.querySelector('#ops-cfg-title');
  const opsSubtitleInput = windowEl.querySelector('#ops-cfg-subtitle');
  const opsAgendaInput = windowEl.querySelector('#ops-cfg-agenda');
  const opsBrightnessInput = windowEl.querySelector('#ops-cfg-brightness');
  const opsBrightnessVal = windowEl.querySelector('#ops-cfg-brightness-val');
  const opsScaleButtons = Array.from(windowEl.querySelectorAll('[data-ops-scale]'));
  const chkOpsLeft = windowEl.querySelector('#chk-ops-left');
  const chkOpsRight = windowEl.querySelector('#chk-ops-right');
  const chkOpsRadar = windowEl.querySelector('#chk-ops-radar');
  const chkOpsAiFeed = windowEl.querySelector('#chk-ops-aifeed');
  const chkOpsDeptGrid = windowEl.querySelector('#chk-ops-deptgrid');
  const btnCamOpsBoard = windowEl.querySelector('#btn-cam-opsboard');

  // Wall Panel Customizer Elements
  const wpPresetButtons = Array.from(windowEl.querySelectorAll('[data-wp-preset]'));
  const wpStyleButtons = Array.from(windowEl.querySelectorAll('[data-wp-style]'));
  const wpCategoryInput = windowEl.querySelector('#wp-category');
  const wpTextInputs = [0, 1, 2, 3, 4].map((idx) => windowEl.querySelector(`#wp-text-${idx}`));
  const btnCamWallPanels = windowEl.querySelector('#btn-cam-wall-panels');
  const btnWpResetService = windowEl.querySelector('#btn-wp-reset-service');

  function selectTab(target) {
    for (const b of setTabBtns) b.classList.toggle('active', b.dataset.setTab === target);
    Object.entries(setTabPanes).forEach(([k, pane]) => {
      pane?.classList.toggle('hidden', k !== target);
    });
  }

  // Wire 5 Settings Tabs
  for (const tb of setTabBtns) {
    tb.addEventListener('click', () => {
      selectTab(tb.dataset.setTab);
    });
  }

  // Build Theme Cards
  Object.values(UI_THEMES).forEach((t) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'set-theme-btn';
    btn.dataset.themeId = t.id;
    btn.textContent = tr(t.label, t.labelEn || t.label);
    btn.addEventListener('click', () => {
      settings.theme = t.id;
      settings.wallColor = toHexCss(t.wallTint);
      settings.floorColor = toHexCss(t.floorTint);
      applyAndPersist();
    });
    themeGridEl.appendChild(btn);
  });

  // Build Accent Swatches
  ACCENT_PRESETS.forEach((a) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'accent-dot-btn';
    btn.dataset.accentColor = a.color;
    btn.title = tr(a.label, a.labelEn || a.label);
    btn.style.background = a.color;
    btn.addEventListener('click', () => {
      settings.accent = a.color;
      applyAndPersist();
    });
    accentRowEl.appendChild(btn);
  });

  // Build Operations Board Themes & Modes
  if (opsThemesEl) {
    Object.values(OPS_BOARD_THEMES).forEach((ot) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'set-theme-btn';
      btn.dataset.opsTheme = ot.id;
      btn.textContent = tr(ot.label, ot.labelEn || ot.label);
      btn.addEventListener('click', () => {
        settings.opsTheme = ot.id;
        applyAndPersist();
      });
      opsThemesEl.appendChild(btn);
    });
  }

  if (opsModesEl) {
    OPS_BOARD_MODES.forEach((om) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'set-theme-btn';
      btn.dataset.opsMode = om.id;
      btn.textContent = tr(om.label, om.labelEn || om.label);
      btn.addEventListener('click', () => {
        settings.opsMode = om.id;
        applyAndPersist();
      });
      opsModesEl.appendChild(btn);
    });
  }

  function resolveWallPreset(presetId) {
    const preset = WALL_PANEL_PRESETS[presetId];
    if (!preset) return null;
    const en = isEnglish();
    return {
      id: preset.id,
      category: en && preset.categoryEn ? preset.categoryEn : preset.category,
      items: en && Array.isArray(preset.itemsEn) ? [...preset.itemsEn] : [...preset.items],
    };
  }

  function applyLayoutChange(nextLayout) {
    const prevLayout = settings.roomLayout || 'work';
    settings.roomLayout = nextLayout;
    if (settings.autoMeetingBoard) {
      if (prevLayout === 'work' && nextLayout !== 'work') {
        settings.opsMode = settings.hubMode === 'space' ? 'space' : 'meeting';
      } else if (prevLayout !== 'work' && nextLayout === 'work' && settings.opsMode === 'meeting') {
        settings.opsMode = settings.hubMode === 'space' ? 'space' : 'sdlc';
      }
    }
    applyAndPersist();
  }

  let prevSoftwareSnapshot = null;

  function applyHubMode(nextMode) {
    const mode = nextMode === 'space' ? 'space' : 'software';
    if (settings.hubMode === mode) return;

    if (mode === 'space') {
      prevSoftwareSnapshot = {
        theme: settings.theme,
        accent: settings.accent,
        brandName: settings.brandName,
        wallColor: settings.wallColor,
        floorColor: settings.floorColor,
        showPlants: settings.showPlants,
        opsTheme: settings.opsTheme,
        opsMode: settings.opsMode,
        opsScreenStyle: settings.opsScreenStyle,
        opsBrandStyle: settings.opsBrandStyle,
        wallPanelPreset: settings.wallPanelPreset,
        wallPanelCategory: settings.wallPanelCategory,
        wallPanelTexts: Array.isArray(settings.wallPanelTexts) ? [...settings.wallPanelTexts] : [...DEFAULT_WALL_PANEL_CONFIG.wallPanelTexts],
      };
      const spPreset = resolveWallPreset('space');
      Object.assign(settings, {
        hubMode: 'space',
        theme: 'cyber',
        accent: '#22d3ee',
        brandName: 'MRT SPACE COMMAND',
        wallColor: '#334155',
        floorColor: '#1e293b',
        showPlants: false,
        opsTheme: 'space',
        opsMode: 'space',
        opsScreenStyle: 'curved',
        opsBrandStyle: 'neon',
        wallPanelPreset: 'space',
        wallPanelCategory: spPreset.category,
        wallPanelTexts: [...spPreset.items],
      });
    } else {
      const svcPreset = resolveWallPreset('service');
      const snap = prevSoftwareSnapshot || {
        theme: 'fresh',
        accent: '#38bdf8',
        brandName: 'MRT SOFT HUB',
        wallColor: '#ffffff',
        floorColor: '#ffffff',
        showPlants: true,
        opsTheme: 'cyber',
        opsMode: 'sdlc',
        opsScreenStyle: 'flat',
        opsBrandStyle: 'neon',
        wallPanelPreset: 'service',
        wallPanelCategory: svcPreset.category,
        wallPanelTexts: [...svcPreset.items],
      };
      Object.assign(settings, {
        hubMode: 'software',
        ...snap,
      });
    }
    applyAndPersist();
  }

  for (const hb of hubModeButtons) {
    hb.addEventListener('click', () => {
      applyHubMode(hb.dataset.hubMode);
    });
  }

  for (const lb of layoutButtons) {
    lb.addEventListener('click', () => {
      applyLayoutChange(lb.dataset.roomLayout);
    });
  }

  function syncDom() {
    for (const btn of themeGridEl.querySelectorAll('.set-theme-btn')) {
      btn.classList.toggle('active', btn.dataset.themeId === settings.theme);
    }
    for (const btn of accentRowEl.querySelectorAll('.accent-dot-btn')) {
      btn.classList.toggle('active', btn.dataset.accentColor === settings.accent);
    }
    for (const sb of scaleButtons) {
      sb.classList.toggle('active', Number(sb.dataset.fontScale) === settings.fontScale);
    }
    opacityInput.value = String(settings.hudOpacity);
    opacityLabel.textContent = `${settings.hudOpacity}%`;
    brandInput.value = settings.brandName;

    if (colWall) colWall.value = settings.wallColor;
    if (colFloor) colFloor.value = settings.floorColor;
    if (colDesk) colDesk.value = settings.deskColor;
    if (colChair) colChair.value = settings.chairColor;
    if (colTrim) colTrim.value = settings.trimColor;
    if (colCeiling) colCeiling.value = settings.ceilingGlowColor;
    for (const ob of outfitButtons) {
      ob.classList.toggle('active', ob.dataset.outfitStyle === settings.outfitStyle);
    }
    if (colOutfitShirt) colOutfitShirt.value = settings.outfitShirtColor || '#f8fafc';
    if (colOutfitPants) colOutfitPants.value = settings.outfitPantsColor || '#cbd5e1';

    chkGlass.checked = settings.showGlass;
    chkPlants.checked = settings.showPlants;
    if (chkCarpet) chkCarpet.checked = settings.showCarpet;
    if (chkLounge) chkLounge.checked = settings.showLounge;
    if (chkWallArt) chkWallArt.checked = settings.showWallArt;
    if (chkAmbientStrips) chkAmbientStrips.checked = settings.showAmbientStrips;
    chkBubbles.checked = settings.showBubbles;
    if (chkServerRack) chkServerRack.checked = settings.showServerRack;
    if (chkCoffeeBar) chkCoffeeBar.checked = settings.showCoffeeBar;
    if (chkCctv) chkCctv.checked = settings.showCctv;
    if (chkFlycam) chkFlycam.checked = settings.showFlycam;
    if (chkLockers) chkLockers.checked = settings.showLockers;
    if (chkClocks) chkClocks.checked = settings.showClocks;
    chkAutowalk.checked = settings.autoWalkLeader;

    for (const lb of layoutButtons) {
      lb.classList.toggle('active', lb.dataset.roomLayout === settings.roomLayout);
    }
    for (const hb of hubModeButtons) {
      hb.classList.toggle('active', hb.dataset.hubMode === (settings.hubMode || 'software'));
    }
    if (chkMeetingProps) chkMeetingProps.checked = settings.showMeetingProps;
    if (chkAutoMeetingBoard) chkAutoMeetingBoard.checked = settings.autoMeetingBoard;
    if (chkAutoFocusLayout) chkAutoFocusLayout.checked = settings.autoFocusLayout;

    if (opsThemesEl) {
      for (const btn of opsThemesEl.querySelectorAll('[data-ops-theme]')) {
        btn.classList.toggle('active', btn.dataset.opsTheme === settings.opsTheme);
      }
    }
    if (opsModesEl) {
      for (const btn of opsModesEl.querySelectorAll('[data-ops-mode]')) {
        btn.classList.toggle('active', btn.dataset.opsMode === settings.opsMode);
      }
    }
    if (opsTitleInput && opsTitleInput.value !== (settings.opsTitle || '')) {
      opsTitleInput.value = settings.opsTitle || '';
    }
    if (opsSubtitleInput && opsSubtitleInput.value !== (settings.opsSubtitle || '')) {
      opsSubtitleInput.value = settings.opsSubtitle || '';
    }
    if (opsAgendaInput && opsAgendaInput.value !== (settings.opsAgenda || '')) {
      opsAgendaInput.value = settings.opsAgenda || '';
    }
    if (opsBrightnessInput) opsBrightnessInput.value = String(settings.opsBrightness);
    if (opsBrightnessVal) opsBrightnessVal.textContent = `${settings.opsBrightness}%`;
    for (const sb of opsScaleButtons) {
      sb.classList.toggle('active', Number(sb.dataset.opsScale) === Number(settings.opsTextScale));
    }
    if (chkOpsLeft) chkOpsLeft.checked = settings.opsShowLeft;
    if (chkOpsRight) chkOpsRight.checked = settings.opsShowRight;
    if (chkOpsRadar) chkOpsRadar.checked = settings.opsShowRadar;
    if (chkOpsAiFeed) chkOpsAiFeed.checked = settings.opsShowAiFeed;
    if (chkOpsDeptGrid) chkOpsDeptGrid.checked = settings.opsShowDeptGrid;

    for (const sb of opsStyleButtons) {
      sb.classList.toggle('active', sb.dataset.opsStyle === (settings.opsScreenStyle || 'flat'));
    }
    for (const wb of opsWallScaleButtons) {
      wb.classList.toggle('active', Number(wb.dataset.opsWallScale) === Number(settings.opsWallScale || 1));
    }
    for (const bb of opsBrandStyleButtons) {
      bb.classList.toggle('active', bb.dataset.opsBrandStyle === (settings.opsBrandStyle || 'neon'));
    }
    if (chkOpsCustomColors) chkOpsCustomColors.checked = Boolean(settings.opsUseCustomColors);
    if (colOpsBg) colOpsBg.value = settings.opsBgColor || '#030812';
    if (colOpsAccent) colOpsAccent.value = settings.opsAccentColor || '#38bdf8';
    if (colOpsText) colOpsText.value = settings.opsTextColor || '#f8fafc';
    if (colOpsFrame) colOpsFrame.value = settings.opsFrameColor || '#11151d';
    if (chkOpsBrandSign) chkOpsBrandSign.checked = settings.opsShowBrandSign !== false;
    if (chkOpsClock) chkOpsClock.checked = settings.opsShowClock !== false;
    if (chkOpsMarquee) chkOpsMarquee.checked = Boolean(settings.opsShowMarquee);
    if (opsMarqueeInput && opsMarqueeInput.value !== (settings.opsMarqueeText || '')) {
      opsMarqueeInput.value = settings.opsMarqueeText || '';
    }
    if (opsImageFitSel) opsImageFitSel.value = settings.opsImageFit || 'contain';

    for (const pb of wpPresetButtons) {
      pb.classList.toggle('active', pb.dataset.wpPreset === (settings.wallPanelPreset || 'service'));
    }
    for (const sb of wpStyleButtons) {
      sb.classList.toggle('active', sb.dataset.wpStyle === (settings.wallPanelStyle || 'luxury-dark'));
    }
    if (wpCategoryInput && wpCategoryInput.value !== (settings.wallPanelCategory || '')) {
      wpCategoryInput.value = settings.wallPanelCategory || '';
    }
    const texts = Array.isArray(settings.wallPanelTexts) ? settings.wallPanelTexts : DEFAULT_WALL_PANEL_CONFIG.wallPanelTexts;
    wpTextInputs.forEach((inp, idx) => {
      if (inp && inp.value !== (texts[idx] || '')) {
        inp.value = texts[idx] || '';
      }
    });
  }

  function applyToCss() {
    const root = document.documentElement;
    const theme = UI_THEMES[settings.theme] || UI_THEMES.fresh;
    const alpha = (settings.hudOpacity / 100).toFixed(2);

    root.style.setProperty('--accent-cyan', settings.accent);
    root.style.setProperty('--ui-scale', String(settings.fontScale));

    if (theme.isLightHud) {
      document.body.classList.add('theme-light');
      root.style.setProperty('--bg-glass', `rgba(248, 250, 252, ${alpha})`);
      root.style.setProperty('--bg-glass-hover', 'rgba(226, 232, 240, 0.96)');
      root.style.setProperty('--border-glass', 'rgba(15, 23, 42, 0.16)');
      root.style.setProperty('--text-main', '#0f172a');
      root.style.setProperty('--text-muted', '#475569');
    } else {
      document.body.classList.remove('theme-light');
      root.style.setProperty('--bg-glass', `rgba(11, 17, 29, ${alpha})`);
      root.style.setProperty('--bg-glass-hover', 'rgba(25, 38, 58, 0.94)');
      root.style.setProperty('--border-glass', 'rgba(148, 215, 255, 0.28)');
      root.style.setProperty('--text-main', '#f8fafc');
      root.style.setProperty('--text-muted', '#cbd5e1');
    }
  }

  function applyAndPersist() {
    syncDom();
    applyToCss();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      try {
        const slim = { ...settings, opsImageDataUrl: '' };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(slim));
      } catch {
        // Ignore storage quota issues
      }
    }
    onApply?.({ ...settings, themeCfg: UI_THEMES[settings.theme] });
  }

  for (const sb of scaleButtons) {
    sb.addEventListener('click', () => {
      settings.fontScale = Number(sb.dataset.fontScale);
      applyAndPersist();
    });
  }

  opacityInput.addEventListener('input', () => {
    settings.hudOpacity = Number(opacityInput.value);
    applyAndPersist();
  });

  brandInput.addEventListener('input', () => {
    settings.brandName = brandInput.value.trim() || 'MRT SOFT HUB';
    applyAndPersist();
  });

  const colorBindings = [
    [colWall, 'wallColor'],
    [colFloor, 'floorColor'],
    [colDesk, 'deskColor'],
    [colChair, 'chairColor'],
    [colTrim, 'trimColor'],
    [colCeiling, 'ceilingGlowColor'],
  ];
  for (const [el, key] of colorBindings) {
    el?.addEventListener('input', () => {
      settings[key] = el.value;
      applyAndPersist();
    });
  }

  for (const ob of outfitButtons) {
    ob.addEventListener('click', () => {
      settings.outfitStyle = ob.dataset.outfitStyle;
      applyAndPersist();
    });
  }
  for (const [el, key] of [
    [colOutfitShirt, 'outfitShirtColor'],
    [colOutfitPants, 'outfitPantsColor'],
  ]) {
    el?.addEventListener('input', () => {
      settings.outfitStyle = 'custom';
      settings[key] = el.value;
      applyAndPersist();
    });
  }

  const checkBindings = [
    [chkGlass, 'showGlass'],
    [chkPlants, 'showPlants'],
    [chkCarpet, 'showCarpet'],
    [chkLounge, 'showLounge'],
    [chkWallArt, 'showWallArt'],
    [chkAmbientStrips, 'showAmbientStrips'],
    [chkBubbles, 'showBubbles'],
    [chkServerRack, 'showServerRack'],
    [chkCoffeeBar, 'showCoffeeBar'],
    [chkCctv, 'showCctv'],
    [chkFlycam, 'showFlycam'],
    [chkLockers, 'showLockers'],
    [chkClocks, 'showClocks'],
    [chkAutowalk, 'autoWalkLeader'],
    [chkMeetingProps, 'showMeetingProps'],
    [chkAutoMeetingBoard, 'autoMeetingBoard'],
    [chkAutoFocusLayout, 'autoFocusLayout'],
    [chkOpsLeft, 'opsShowLeft'],
    [chkOpsRight, 'opsShowRight'],
    [chkOpsRadar, 'opsShowRadar'],
    [chkOpsAiFeed, 'opsShowAiFeed'],
    [chkOpsDeptGrid, 'opsShowDeptGrid'],
    [chkOpsCustomColors, 'opsUseCustomColors'],
    [chkOpsBrandSign, 'opsShowBrandSign'],
    [chkOpsClock, 'opsShowClock'],
    [chkOpsMarquee, 'opsShowMarquee'],
  ];
  for (const [el, key] of checkBindings) {
    el?.addEventListener('change', () => {
      settings[key] = el.checked;
      applyAndPersist();
    });
  }

  for (const pb of opsPresetButtons) {
    pb.addEventListener('click', () => {
      const pid = pb.dataset.opsPreset;
      if (pid === 'noc') {
        Object.assign(settings, {
          opsTheme: 'cyber',
          opsMode: 'sdlc',
          opsScreenStyle: 'curved',
          opsWallScale: 1,
          opsUseCustomColors: false,
          opsShowLeft: true,
          opsShowRight: true,
          opsBrandStyle: 'neon',
          opsShowMarquee: false,
          opsFrameColor: '#11151d',
        });
      } else if (pid === 'vip-meeting') {
        Object.assign(settings, {
          opsTheme: 'white-red',
          opsMode: 'meeting',
          opsScreenStyle: 'flat',
          opsWallScale: 1,
          opsUseCustomColors: false,
          opsShowLeft: true,
          opsShowRight: true,
          opsBrandStyle: 'white-red',
          opsShowMarquee: true,
          opsFrameColor: '#d9b87a',
        });
      } else if (pid === 'kpi-gold') {
        Object.assign(settings, {
          opsTheme: 'executive',
          opsMode: 'kpi',
          opsScreenStyle: 'curved',
          opsWallScale: 1.12,
          opsUseCustomColors: false,
          opsShowLeft: true,
          opsShowRight: true,
          opsBrandStyle: 'gold',
          opsShowMarquee: true,
          opsFrameColor: '#3a2c18',
        });
      } else if (pid === 'slide-cinema') {
        Object.assign(settings, {
          opsTheme: 'cyber',
          opsMode: 'media',
          opsScreenStyle: 'cinema',
          opsWallScale: 1.12,
          opsUseCustomColors: false,
          opsBrandStyle: 'neon',
          opsFrameColor: '#090d14',
        });
      }
      applyAndPersist();
    });
  }

  for (const sb of opsStyleButtons) {
    sb.addEventListener('click', () => {
      settings.opsScreenStyle = sb.dataset.opsStyle;
      applyAndPersist();
    });
  }
  for (const wb of opsWallScaleButtons) {
    wb.addEventListener('click', () => {
      settings.opsWallScale = Number(wb.dataset.opsWallScale);
      applyAndPersist();
    });
  }
  for (const bb of opsBrandStyleButtons) {
    bb.addEventListener('click', () => {
      settings.opsBrandStyle = bb.dataset.opsBrandStyle;
      applyAndPersist();
    });
  }

  for (const [el, key, enableCustom] of [
    [colOpsBg, 'opsBgColor', true],
    [colOpsAccent, 'opsAccentColor', true],
    [colOpsText, 'opsTextColor', true],
    [colOpsFrame, 'opsFrameColor', false],
  ]) {
    el?.addEventListener('input', () => {
      if (enableCustom) settings.opsUseCustomColors = true;
      settings[key] = el.value;
      applyAndPersist();
    });
  }

  opsMarqueeInput?.addEventListener('input', () => {
    settings.opsMarqueeText = opsMarqueeInput.value;
    applyAndPersist();
  });

  opsImageFitSel?.addEventListener('change', () => {
    settings.opsImageFit = opsImageFitSel.value;
    applyAndPersist();
  });

  btnOpsUploadImg?.addEventListener('click', () => {
    opsImageFileInput?.click();
  });

  opsImageFileInput?.addEventListener('change', () => {
    const file = opsImageFileInput.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const rawUrl = String(reader.result || '');
      const img = new Image();
      img.onload = () => {
        const maxW = 1600;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.width * scale));
        c.height = Math.max(1, Math.round(img.height * scale));
        const cCtx = c.getContext('2d');
        cCtx.drawImage(img, 0, 0, c.width, c.height);
        settings.opsImageDataUrl = c.toDataURL('image/jpeg', 0.86);
        settings.opsMode = 'media';
        applyAndPersist();
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
    opsImageFileInput.value = '';
  });

  btnOpsClearImg?.addEventListener('click', () => {
    settings.opsImageDataUrl = '';
    if (settings.opsMode === 'media') {
      settings.opsMode = 'sdlc';
    }
    applyAndPersist();
  });

  opsTitleInput?.addEventListener('input', () => {
    settings.opsTitle = opsTitleInput.value;
    applyAndPersist();
  });
  opsSubtitleInput?.addEventListener('input', () => {
    settings.opsSubtitle = opsSubtitleInput.value;
    applyAndPersist();
  });
  opsAgendaInput?.addEventListener('input', () => {
    settings.opsAgenda = opsAgendaInput.value;
    applyAndPersist();
  });
  opsBrightnessInput?.addEventListener('input', () => {
    settings.opsBrightness = Number(opsBrightnessInput.value);
    applyAndPersist();
  });
  for (const sb of opsScaleButtons) {
    sb.addEventListener('click', () => {
      settings.opsTextScale = Number(sb.dataset.opsScale);
      applyAndPersist();
    });
  }
  btnCamMeeting?.addEventListener('click', () => {
    onFocusMeeting?.();
  });
  btnCamOpsBoard?.addEventListener('click', () => {
    onFocusOpsBoard?.();
  });

  // Wall Panel Listeners
  for (const pb of wpPresetButtons) {
    pb.addEventListener('click', () => {
      const preset = resolveWallPreset(pb.dataset.wpPreset);
      if (!preset) return;
      settings.wallPanelPreset = preset.id;
      settings.wallPanelCategory = preset.category;
      settings.wallPanelTexts = [...preset.items];
      applyAndPersist();
    });
  }
  for (const sb of wpStyleButtons) {
    sb.addEventListener('click', () => {
      settings.wallPanelStyle = sb.dataset.wpStyle;
      applyAndPersist();
    });
  }
  wpCategoryInput?.addEventListener('input', () => {
    settings.wallPanelPreset = 'custom';
    settings.wallPanelCategory = wpCategoryInput.value;
    applyAndPersist();
  });
  wpTextInputs.forEach((inp, idx) => {
    inp?.addEventListener('input', () => {
      settings.wallPanelPreset = 'custom';
      const next = Array.isArray(settings.wallPanelTexts)
        ? [...settings.wallPanelTexts]
        : [...DEFAULT_WALL_PANEL_CONFIG.wallPanelTexts];
      next[idx] = inp.value;
      settings.wallPanelTexts = next;
      applyAndPersist();
    });
  });
  btnCamWallPanels?.addEventListener('click', () => {
    onFocusWallPanels?.();
  });
  btnWpResetService?.addEventListener('click', () => {
    const svcPreset = resolveWallPreset('service');
    settings.wallPanelPreset = 'service';
    settings.wallPanelCategory = svcPreset.category;
    settings.wallPanelTexts = [...svcPreset.items];
    applyAndPersist();
  });

  btnReturnPodium.addEventListener('click', () => {
    onReturnPodium?.();
  });

  btnResetDefaults.addEventListener('click', () => {
    const svcPreset = resolveWallPreset('service');
    settings = {
      ...DEFAULT_SETTINGS,
      wallPanelCategory: svcPreset.category,
      wallPanelTexts: [...svcPreset.items],
      opsAgenda: isEnglish() ? DEFAULT_OPS_AGENDA_EN : DEFAULT_OPS_BOARD_CONFIG.opsAgenda,
      opsMarqueeText: isEnglish() ? DEFAULT_OPS_MARQUEE_EN : DEFAULT_OPS_BOARD_CONFIG.opsMarqueeText,
    };
    applyAndPersist();
  });

  function refreshLanguage() {
    for (const btn of themeGridEl.querySelectorAll('[data-theme-id]')) {
      const t = UI_THEMES[btn.dataset.themeId];
      if (t) btn.textContent = tr(t.label, t.labelEn || t.label);
    }
    for (const btn of accentRowEl.querySelectorAll('[data-accent-color]')) {
      const a = ACCENT_PRESETS.find((x) => x.color === btn.dataset.accentColor);
      if (a) btn.title = tr(a.label, a.labelEn || a.label);
    }
    if (opsThemesEl) {
      for (const btn of opsThemesEl.querySelectorAll('[data-ops-theme]')) {
        const ot = OPS_BOARD_THEMES[btn.dataset.opsTheme];
        if (ot) btn.textContent = tr(ot.label, ot.labelEn || ot.label);
      }
    }
    if (opsModesEl) {
      for (const btn of opsModesEl.querySelectorAll('[data-ops-mode]')) {
        const om = OPS_BOARD_MODES.find((x) => x.id === btn.dataset.opsMode);
        if (om) btn.textContent = tr(om.label, om.labelEn || om.label);
      }
    }

    const preset = settings.wallPanelPreset && settings.wallPanelPreset !== 'custom'
      ? resolveWallPreset(settings.wallPanelPreset)
      : null;
    if (preset) {
      settings.wallPanelCategory = preset.category;
      settings.wallPanelTexts = [...preset.items];
    }

    if (
      settings.opsAgenda === DEFAULT_OPS_BOARD_CONFIG.opsAgenda ||
      settings.opsAgenda === DEFAULT_OPS_AGENDA_EN
    ) {
      settings.opsAgenda = isEnglish() ? DEFAULT_OPS_AGENDA_EN : DEFAULT_OPS_BOARD_CONFIG.opsAgenda;
    }
    if (
      settings.opsMarqueeText === DEFAULT_OPS_BOARD_CONFIG.opsMarqueeText ||
      settings.opsMarqueeText === DEFAULT_OPS_MARQUEE_EN
    ) {
      settings.opsMarqueeText = isEnglish() ? DEFAULT_OPS_MARQUEE_EN : DEFAULT_OPS_BOARD_CONFIG.opsMarqueeText;
    }

    syncDom();
    onApply?.({ ...settings, themeCfg: UI_THEMES[settings.theme] });
  }

  return {
    init: () => applyAndPersist(),
    getSettings: () => ({ ...settings }),
    openTab: (tabKey) => selectTab(tabKey),
    setRoomLayout: (layoutId) => applyLayoutChange(layoutId),
    toggleMeetingQuick: () => applyLayoutChange(settings.roomLayout === 'work' ? 'boardroom' : 'work'),
    setHubMode: (mode) => applyHubMode(mode),
    toggleSpaceMode: () => applyHubMode(settings.hubMode === 'space' ? 'software' : 'space'),
    refreshLanguage,
  };
}
