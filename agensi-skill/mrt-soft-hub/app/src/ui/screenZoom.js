export function createScreenZoomViewer({ modalEl, getScreens }) {
  const titleEl = modalEl.querySelector('#zoom-title');
  const subtitleEl = modalEl.querySelector('#zoom-subtitle');
  const switcherEl = modalEl.querySelector('#zoom-switcher');
  const stageEl = modalEl.querySelector('#zoom-stage');
  const canvasEl = modalEl.querySelector('#zoom-canvas');
  const ctx = canvasEl.getContext('2d');

  const btnOut = modalEl.querySelector('#btn-zoom-out');
  const zoomLabelEl = modalEl.querySelector('#zoom-level-label');
  const btnIn = modalEl.querySelector('#btn-zoom-in');
  const btnFit = modalEl.querySelector('#btn-zoom-fit');
  const btn200 = modalEl.querySelector('#btn-zoom-200');
  const btnSnap = modalEl.querySelector('#btn-zoom-snapshot');
  const btnClose = modalEl.querySelector('#btn-zoom-close');

  let activeScreen = null;
  let zoom = 1;
  let panX = 0;
  let panY = 0;
  let dragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let panStartX = 0;
  let panStartY = 0;
  let refreshAccum = 0;

  function applyTransform() {
    canvasEl.style.transform = `translate(${panX}px, ${panY}px) scale(${zoom})`;
    if (zoomLabelEl) {
      zoomLabelEl.textContent = `${Math.round(zoom * 100)}%`;
    }
  }

  function clampZoom(val) {
    return Math.min(3.5, Math.max(0.75, Number(val) || 1));
  }

  function setZoom(nextZoom, resetPan = false) {
    zoom = clampZoom(nextZoom);
    if (resetPan || zoom <= 1.01) {
      panX = 0;
      panY = 0;
    }
    applyTransform();
  }

  function drawFrame() {
    const src = activeScreen?.canvas;
    if (!src) return;
    if (canvasEl.width !== src.width || canvasEl.height !== src.height) {
      canvasEl.width = src.width;
      canvasEl.height = src.height;
    }
    ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
    ctx.drawImage(src, 0, 0, canvasEl.width, canvasEl.height);
  }

  function renderSwitcher() {
    if (!switcherEl) return;
    const screens = getScreens?.() || [];
    switcherEl.innerHTML = screens
      .map(
        (sc) => `
        <button type="button" class="mini-ctrl-btn zoom-sw-btn ${activeScreen?.id === sc.id ? 'active' : ''}" data-zoom-id="${sc.id}">
          ${sc.shortLabel || sc.title}
        </button>`
      )
      .join('');

    for (const btn of switcherEl.querySelectorAll('[data-zoom-id]')) {
      btn.addEventListener('click', () => {
        const target = screens.find((s) => s.id === btn.dataset.zoomId);
        if (target) open(target);
      });
    }
  }

  function open(screenMetaOrId) {
    const screens = getScreens?.() || [];
    let resolved = null;
    if (typeof screenMetaOrId === 'string') {
      resolved = screens.find((s) => s.id === screenMetaOrId) || screens[0] || null;
    } else if (screenMetaOrId?.canvas) {
      resolved = screenMetaOrId;
    } else {
      resolved = screens[0] || null;
    }
    if (!resolved || !resolved.canvas) return;

    activeScreen = resolved;
    if (titleEl) titleEl.textContent = resolved.title || 'Màn hình chi tiết';
    if (subtitleEl) {
      const resTxt = `${resolved.canvas.width}×${resolved.canvas.height}px`;
      subtitleEl.textContent = resolved.role ? `${resTxt} • ${resolved.role}` : resTxt;
    }

    setZoom(1, true);
    renderSwitcher();
    drawFrame();
    modalEl.classList.remove('hidden');
  }

  function close() {
    modalEl.classList.add('hidden');
    dragging = false;
  }

  function isOpen() {
    return !modalEl.classList.contains('hidden');
  }

  function toggle(defaultScreenMetaOrId) {
    if (isOpen()) {
      close();
    } else {
      open(defaultScreenMetaOrId);
    }
  }

  function update(delta) {
    if (!isOpen() || !activeScreen) return;
    refreshAccum += delta;
    if (refreshAccum < 1 / 15) return;
    refreshAccum = 0;
    drawFrame();
  }

  btnOut?.addEventListener('click', () => setZoom(zoom - 0.25));
  btnIn?.addEventListener('click', () => setZoom(zoom + 0.25));
  btnFit?.addEventListener('click', () => setZoom(1, true));
  btn200?.addEventListener('click', () => setZoom(2, false));
  btnClose?.addEventListener('click', close);

  btnSnap?.addEventListener('click', () => {
    if (!activeScreen?.canvas) return;
    drawFrame();
    const a = document.createElement('a');
    a.href = canvasEl.toDataURL('image/png');
    a.download = `${activeScreen.id || 'mrt-screen'}-hd.png`;
    a.click();
  });

  modalEl.addEventListener('click', (e) => {
    if (e.target === modalEl) close();
  });

  stageEl?.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      const step = e.deltaY < 0 ? 0.22 : -0.22;
      setZoom(zoom + step);
    },
    { passive: false }
  );

  stageEl?.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    dragging = true;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    panStartX = panX;
    panStartY = panY;
    stageEl.classList.add('dragging');
  });

  window.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    panX = panStartX + (e.clientX - dragStartX);
    panY = panStartY + (e.clientY - dragStartY);
    applyTransform();
  });

  window.addEventListener('pointerup', () => {
    if (!dragging) return;
    dragging = false;
    stageEl?.classList.remove('dragging');
  });

  stageEl?.addEventListener('dblclick', () => {
    if (zoom > 1.2) {
      setZoom(1, true);
    } else {
      setZoom(2, false);
    }
  });

  return { open, close, toggle, isOpen, update };
}
