export function makeDraggable(windowEl, handleEl, opts = {}) {
  if (!windowEl || !handleEl) return { resetPosition: () => {} };
  const { storageKey = null } = opts;
  let dragState = null;

  function clampCurrentPosition() {
    if (!windowEl.style.left || !windowEl.style.top) return;
    const rect = windowEl.getBoundingClientRect();
    const maxX = Math.max(12, window.innerWidth - rect.width - 12);
    const maxY = Math.max(12, window.innerHeight - rect.height - 12);
    const curX = parseFloat(windowEl.style.left) || rect.left;
    const curY = parseFloat(windowEl.style.top) || rect.top;
    windowEl.style.left = `${Math.min(maxX, Math.max(12, curX))}px`;
    windowEl.style.top = `${Math.min(maxY, Math.max(12, curY))}px`;
  }

  function restorePosition() {
    if (!storageKey) return;
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (typeof saved?.left === 'number' && typeof saved?.top === 'number') {
        windowEl.style.left = `${saved.left}px`;
        windowEl.style.top = `${saved.top}px`;
        windowEl.style.right = 'auto';
        windowEl.style.bottom = 'auto';
        windowEl.style.transform = 'none';
        requestAnimationFrame(clampCurrentPosition);
      }
    } catch {
      // Ignore storage errors
    }
  }

  function resetPosition() {
    windowEl.style.left = '';
    windowEl.style.top = '';
    windowEl.style.right = '';
    windowEl.style.bottom = '';
    windowEl.style.transform = '';
    if (storageKey) {
      try {
        localStorage.removeItem(storageKey);
      } catch {
        // Ignore
      }
    }
  }

  handleEl.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    const rect = windowEl.getBoundingClientRect();
    dragState = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      baseLeft: rect.left,
      baseTop: rect.top,
      offsetX: e.clientX - rect.left,
      offsetY: e.clientY - rect.top,
      moved: false,
    };
  });

  window.addEventListener('pointermove', (e) => {
    if (!dragState || e.pointerId !== dragState.pointerId) return;
    const dist = Math.hypot(e.clientX - dragState.startX, e.clientY - dragState.startY);
    if (!dragState.moved) {
      if (dist <= 4) return;
      dragState.moved = true;
      windowEl.style.left = `${dragState.baseLeft}px`;
      windowEl.style.top = `${dragState.baseTop}px`;
      windowEl.style.right = 'auto';
      windowEl.style.bottom = 'auto';
      windowEl.style.transform = 'none';
    }
    const rect = windowEl.getBoundingClientRect();
    const maxX = Math.max(12, window.innerWidth - rect.width - 12);
    const maxY = Math.max(12, window.innerHeight - rect.height - 12);
    const nextX = Math.min(maxX, Math.max(12, e.clientX - dragState.offsetX));
    const nextY = Math.min(maxY, Math.max(12, e.clientY - dragState.offsetY));
    windowEl.style.left = `${nextX}px`;
    windowEl.style.top = `${nextY}px`;
  });

  const endDrag = (e) => {
    if (!dragState || (e.pointerId !== undefined && e.pointerId !== dragState.pointerId)) return;
    const wasMoved = dragState.moved;
    dragState = null;
    if (wasMoved) {
      windowEl.dataset.justDragged = '1';
      setTimeout(() => {
        delete windowEl.dataset.justDragged;
      }, 90);
      if (storageKey) {
        try {
          localStorage.setItem(
            storageKey,
            JSON.stringify({
              left: parseFloat(windowEl.style.left) || 12,
              top: parseFloat(windowEl.style.top) || 12,
            })
          );
        } catch {
          // Ignore storage errors
        }
      }
    }
  };
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
  window.addEventListener('resize', clampCurrentPosition);

  restorePosition();
  return { resetPosition };
}

export function initWindowControls() {
  const bindings = [
    {
      el: document.querySelector('.hud-header'),
      btn: document.getElementById('btn-min-header'),
      collapseTitle: 'Thu nhỏ thanh tiêu đề',
      expandTitle: 'Mở rộng thanh tiêu đề',
    },
    {
      el: document.getElementById('pipeline-bar'),
      btn: document.getElementById('btn-min-pipeline'),
      collapseTitle: 'Thu nhỏ thanh quy trình 6 bước',
      expandTitle: 'Mở rộng thanh quy trình 6 bước',
    },
    {
      el: document.getElementById('studio-drawer'),
      btn: document.getElementById('btn-min-studio'),
      collapseTitle: 'Thu nhỏ Studio',
      expandTitle: 'Mở rộng Studio',
    },
    {
      el: document.getElementById('inspector'),
      btn: document.getElementById('btn-min-inspector'),
      collapseTitle: 'Thu nhỏ bảng chi tiết',
      expandTitle: 'Mở rộng bảng chi tiết',
    },
    {
      el: document.getElementById('supreme-window'),
      btn: document.getElementById('btn-min-supreme'),
      collapseTitle: 'Thu nhỏ bảng Chỉ đạo tối cao',
      expandTitle: 'Mở rộng bảng Chỉ đạo tối cao',
    },
    {
      el: document.getElementById('settings-window'),
      btn: document.getElementById('btn-min-settings'),
      collapseTitle: 'Thu nhỏ Tùy chỉnh hệ thống',
      expandTitle: 'Mở rộng Tùy chỉnh hệ thống',
    },
    {
      el: document.getElementById('voice-window'),
      btn: document.getElementById('btn-min-voice'),
      collapseTitle: 'Thu nhỏ CIT Voice Studio',
      expandTitle: 'Mở rộng CIT Voice Studio',
    },
    {
      el: document.getElementById('report-window'),
      btn: document.getElementById('btn-min-report'),
      collapseTitle: 'Thu nhỏ Màn hình Báo cáo Tiến độ',
      expandTitle: 'Mở rộng Màn hình Báo cáo Tiến độ',
    },
    {
      el: document.getElementById('ai-models-window'),
      btn: document.getElementById('btn-min-aim'),
      collapseTitle: 'Thu nhỏ bảng Model AI',
      expandTitle: 'Mở rộng bảng Model AI',
    },
    {
      el: document.getElementById('factory-stage-window'),
      btn: document.getElementById('btn-min-factory-stage'),
      collapseTitle: 'Thu nhỏ Xưởng Thật & Nghiệm thu',
      expandTitle: 'Mở rộng Xưởng Thật & Nghiệm thu',
    },
    {
      el: document.querySelector('.hud-controls'),
      btn: document.getElementById('btn-min-controls'),
      collapseTitle: 'Thu nhỏ thanh điều khiển',
      expandTitle: 'Mở rộng thanh điều khiển',
    },
  ];

  for (const item of bindings) {
    if (!item.el || !item.btn) continue;
    item.btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isMin = item.el.classList.toggle('minimized');
      item.btn.textContent = isMin ? '+' : '–';
      item.btn.title = isMin ? item.expandTitle : item.collapseTitle;
    });
  }

  const supremeWin = document.getElementById('supreme-window');
  const supremeHandle = supremeWin?.querySelector('.supreme-header');
  if (supremeWin && supremeHandle) {
    makeDraggable(supremeWin, supremeHandle);
  }

  const settingsWin = document.getElementById('settings-window');
  const settingsHandle = settingsWin?.querySelector('.settings-header');
  if (settingsWin && settingsHandle) {
    makeDraggable(settingsWin, settingsHandle);
  }

  const voiceWin = document.getElementById('voice-window');
  const voiceHandle = voiceWin?.querySelector('.voice-header');
  if (voiceWin && voiceHandle) {
    makeDraggable(voiceWin, voiceHandle);
  }

  const reportWin = document.getElementById('report-window');
  const reportHandle = reportWin?.querySelector('.report-header');
  if (reportWin && reportHandle) {
    makeDraggable(reportWin, reportHandle);
  }

  const aimWin = document.getElementById('ai-models-window');
  const aimHandle = aimWin?.querySelector('.aim-header');
  if (aimWin && aimHandle) {
    makeDraggable(aimWin, aimHandle);
  }

  const fsWin = document.getElementById('factory-stage-window');
  const fsHandle = fsWin?.querySelector('.fs-header');
  if (fsWin && fsHandle) {
    makeDraggable(fsWin, fsHandle);
  }

  const tickerEl = document.getElementById('agent-ticker');
  const closeTickerBtn = document.getElementById('btn-close-ticker');
  const toggleTickerBtn = document.getElementById('btn-toggle-ticker');
  const TICKER_VIS_KEY = 'mrt_aicomms_visible_v1';

  if (tickerEl) {
    makeDraggable(tickerEl, tickerEl, { storageKey: 'mrt_aicomms_pos_v1' });
  }

  function setTickerVisible(visible) {
    if (!tickerEl) return;
    const show = Boolean(visible);
    tickerEl.classList.toggle('hidden', !show);
    toggleTickerBtn?.classList.toggle('active', show);
    try {
      localStorage.setItem(TICKER_VIS_KEY, show ? '1' : '0');
    } catch {
      // Ignore
    }
  }

  try {
    const savedVis = localStorage.getItem(TICKER_VIS_KEY);
    setTickerVisible(savedVis !== '0');
  } catch {
    setTickerVisible(true);
  }

  if (closeTickerBtn) {
    closeTickerBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setTickerVisible(false);
    });
  }
  toggleTickerBtn?.addEventListener('click', () => {
    const hidden = tickerEl?.classList.contains('hidden');
    setTickerVisible(hidden);
  });

  const controlsEl = document.querySelector('.hud-controls');
  const ctrlDragHandle = document.getElementById('ctrl-drag-handle');
  const orientControlsBtn = document.getElementById('btn-orient-controls');
  const CTRL_ORIENT_KEY = 'mrt_controls_orient_v1';

  let controlsDragApi = { resetPosition: () => {} };

  function setControlsVertical(isVertical, resetPos = false) {
    if (!controlsEl) return;
    const vert = Boolean(isVertical);
    controlsEl.classList.toggle('vertical', vert);
    if (orientControlsBtn) {
      orientControlsBtn.textContent = vert ? '⇄' : '⇅';
      orientControlsBtn.title = vert
        ? 'Chuyển bảng điều khiển thành hàng ngang'
        : 'Chuyển bảng điều khiển thành hàng dọc';
    }
    if (resetPos) {
      controlsDragApi.resetPosition();
    }
    try {
      localStorage.setItem(CTRL_ORIENT_KEY, vert ? 'vertical' : 'horizontal');
    } catch {
      // Ignore
    }
  }

  try {
    const savedOrient = localStorage.getItem(CTRL_ORIENT_KEY);
    setControlsVertical(savedOrient === 'vertical', false);
  } catch {
    setControlsVertical(false, false);
  }

  if (controlsEl && ctrlDragHandle) {
    controlsDragApi = makeDraggable(controlsEl, ctrlDragHandle, {
      storageKey: 'mrt_controls_pos_v1',
    });
  }

  orientControlsBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    setControlsVertical(!controlsEl?.classList.contains('vertical'), true);
  });

  function unminimize(el, btn) {
    if (!el) return;
    el.classList.remove('minimized');
    if (btn) btn.textContent = '–';
  }

  return { unminimize, setTickerVisible, setControlsVertical };
}
