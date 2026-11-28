export function makeDraggable(windowEl, handleEl) {
  if (!windowEl || !handleEl) return;
  let dragState = null;

  handleEl.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    const rect = windowEl.getBoundingClientRect();
    windowEl.style.left = `${rect.left}px`;
    windowEl.style.top = `${rect.top}px`;
    windowEl.style.right = 'auto';
    windowEl.style.bottom = 'auto';
    windowEl.style.transform = 'none';
    dragState = {
      offsetX: e.clientX - rect.left,
      offsetY: e.clientY - rect.top,
    };
    handleEl.setPointerCapture(e.pointerId);
  });

  handleEl.addEventListener('pointermove', (e) => {
    if (!dragState) return;
    const rect = windowEl.getBoundingClientRect();
    const maxX = Math.max(12, window.innerWidth - rect.width - 12);
    const maxY = Math.max(12, window.innerHeight - rect.height - 12);
    const nextX = Math.min(maxX, Math.max(12, e.clientX - dragState.offsetX));
    const nextY = Math.min(maxY, Math.max(12, e.clientY - dragState.offsetY));
    windowEl.style.left = `${nextX}px`;
    windowEl.style.top = `${nextY}px`;
  });

  const endDrag = () => {
    dragState = null;
  };
  handleEl.addEventListener('pointerup', endDrag);
  handleEl.addEventListener('pointercancel', endDrag);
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

  const tickerEl = document.getElementById('agent-ticker');
  const closeTickerBtn = document.getElementById('btn-close-ticker');
  if (tickerEl && closeTickerBtn) {
    closeTickerBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      tickerEl.classList.add('hidden');
    });
  }

  function unminimize(el, btn) {
    if (!el) return;
    el.classList.remove('minimized');
    if (btn) btn.textContent = '–';
  }

  return { unminimize };
}
