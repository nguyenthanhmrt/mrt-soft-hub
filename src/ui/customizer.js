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

export function createSystemCustomizer({ windowEl, onApply, onReturnPodium }) {
  let settings = loadSettings();

  const setTabBtns = Array.from(windowEl.querySelectorAll('[data-set-tab]'));
  const setTabPanes = {
    colors: windowEl.querySelector('#set-tab-colors'),
    decor: windowEl.querySelector('#set-tab-decor'),
    equip: windowEl.querySelector('#set-tab-equip'),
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

  // Wire 3 Settings Tabs
  for (const tb of setTabBtns) {
    tb.addEventListener('click', () => {
      const target = tb.dataset.setTab;
      for (const b of setTabBtns) b.classList.toggle('active', b === tb);
      Object.entries(setTabPanes).forEach(([k, pane]) => {
        pane?.classList.toggle('hidden', k !== target);
      });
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
  ];
  for (const [el, key] of checkBindings) {
    el?.addEventListener('change', () => {
      settings[key] = el.checked;
      applyAndPersist();
    });
  }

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
  };
}
