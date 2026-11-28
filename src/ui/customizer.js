import { OPS_BOARD_THEMES, OPS_BOARD_MODES, DEFAULT_OPS_BOARD_CONFIG } from '../scene/ledWall.js';

export const UI_THEMES = {
  fresh: {
    id: 'fresh',
    label: 'Tươi mới',
    isLightHud: false,
    wallTint: 0xffffff,
    floorTint: 0xffffff,
    coveColor: 0x2b3646,
    bgColor: 0x0b0f17,
  },
  cyber: {
    id: 'cyber',
    label: 'Cyber Tech',
    isLightHud: false,
    wallTint: 0x62748e,
    floorTint: 0x8594a8,
    coveColor: 0x0f172a,
    bgColor: 0x050914,
  },
  light: {
    id: 'light',
    label: 'Sáng tối giản',
    isLightHud: true,
    wallTint: 0xfefefe,
    floorTint: 0xf8fafc,
    coveColor: 0x475569,
    bgColor: 0xe2e8f0,
  },
  gold: {
    id: 'gold',
    label: 'Hoàng kim',
    isLightHud: false,
    wallTint: 0x7c746b,
    floorTint: 0x9e9589,
    coveColor: 0x1c1917,
    bgColor: 0x120f0c,
  },
};

export const ACCENT_PRESETS = [
  { color: '#38bdf8', label: 'Xanh Cyan' },
  { color: '#10b981', label: 'Xanh Ngọc' },
  { color: '#f59e0b', label: 'Vàng Gold' },
  { color: '#818cf8', label: 'Tím Indigo' },
  { color: '#f43f5e', label: 'Đỏ Rose' },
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
  ...DEFAULT_OPS_BOARD_CONFIG,
};

const STORAGE_KEY = 'mrt_soft_hub_settings_v1';

function toHexCss(num) {
  return `#${Number(num).toString(16).padStart(6, '0')}`;
}

function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      theme: UI_THEMES[parsed.theme] ? parsed.theme : DEFAULT_SETTINGS.theme,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function createSystemCustomizer({ windowEl, onApply, onReturnPodium, onFocusMeeting, onFocusOpsBoard }) {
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
  const chkMeetingProps = windowEl.querySelector('#chk-meeting-props');
  const chkAutoMeetingBoard = windowEl.querySelector('#chk-auto-meeting-board');
  const chkAutoFocusLayout = windowEl.querySelector('#chk-auto-focus-layout');
  const btnCamMeeting = windowEl.querySelector('#btn-cam-meeting');

  const opsThemesEl = windowEl.querySelector('#ops-themes');
  const opsModesEl = windowEl.querySelector('#ops-modes');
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
    btn.textContent = t.label;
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
    btn.title = a.label;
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
      btn.textContent = ot.label;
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
      btn.textContent = om.label;
      btn.addEventListener('click', () => {
        settings.opsMode = om.id;
        applyAndPersist();
      });
      opsModesEl.appendChild(btn);
    });
  }

  function applyLayoutChange(nextLayout) {
    const prevLayout = settings.roomLayout || 'work';
    settings.roomLayout = nextLayout;
    if (settings.autoMeetingBoard) {
      if (prevLayout === 'work' && nextLayout !== 'work') {
        settings.opsMode = 'meeting';
      } else if (prevLayout !== 'work' && nextLayout === 'work' && settings.opsMode === 'meeting') {
        settings.opsMode = 'sdlc';
      }
    }
    applyAndPersist();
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
      // Ignore storage quota issues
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
  ];
  for (const [el, key] of checkBindings) {
    el?.addEventListener('change', () => {
      settings[key] = el.checked;
      applyAndPersist();
    });
  }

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

  btnReturnPodium.addEventListener('click', () => {
    onReturnPodium?.();
  });

  btnResetDefaults.addEventListener('click', () => {
    settings = { ...DEFAULT_SETTINGS };
    applyAndPersist();
  });

  return {
    init: () => applyAndPersist(),
    getSettings: () => ({ ...settings }),
    openTab: (tabKey) => selectTab(tabKey),
    setRoomLayout: (layoutId) => applyLayoutChange(layoutId),
    toggleMeetingQuick: () => applyLayoutChange(settings.roomLayout === 'work' ? 'boardroom' : 'work'),
  };
}
