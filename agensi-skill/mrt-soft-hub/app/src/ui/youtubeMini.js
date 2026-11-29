export const YOUTUBE_PRESETS = [
  { id: 'jfKfPfyJRdk', label: 'Lofi Coding Chill' },
  { id: '4xDzrJKXOOY', label: 'Synthwave Radio' },
  { id: 'lCOF9LN_Zxs', label: 'Piano Thư Giãn' },
  { id: 'BHACKCNDMW8', label: 'Thiên nhiên 4K' },
];

const ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;

/**
 * Pure parser supporting watch?v=, youtu.be/, shorts/, live/, embed/, and 11-char IDs.
 */
export function parseYouTubeUrl(input) {
  const raw = (input || '').trim();
  if (!raw) return null;

  let videoId = null;
  if (ID_REGEX.test(raw)) {
    videoId = raw;
  } else {
    try {
      const normalized = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
      const url = new URL(normalized);
      const host = url.hostname.replace(/^www\./, '').toLowerCase();

      if (host === 'youtu.be') {
        const seg = url.pathname.split('/').filter(Boolean)[0];
        if (seg && ID_REGEX.test(seg)) videoId = seg;
      } else if (
        host === 'youtube.com' ||
        host === 'm.youtube.com' ||
        host === 'music.youtube.com' ||
        host === 'youtube-nocookie.com'
      ) {
        const vParam = url.searchParams.get('v');
        if (vParam && ID_REGEX.test(vParam)) {
          videoId = vParam;
        } else {
          const parts = url.pathname.split('/').filter(Boolean);
          if (parts.length >= 2 && ['shorts', 'live', 'embed', 'v'].includes(parts[0])) {
            if (ID_REGEX.test(parts[1])) videoId = parts[1];
          }
        }
      }
    } catch {
      return null;
    }
  }

  if (!videoId) return null;
  return {
    videoId,
    embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`,
  };
}

export function createYouTubeMiniPlayer({ windowEl, onStateChange }) {
  const headerEl = windowEl.querySelector('.yt-header');
  const btnMin = windowEl.querySelector('#btn-min-yt');
  const btnResize = windowEl.querySelector('#btn-resize-yt');
  const btnClose = windowEl.querySelector('#btn-close-yt');
  const presetsEl = windowEl.querySelector('#yt-presets');
  const urlForm = windowEl.querySelector('#yt-url-form');
  const urlInput = windowEl.querySelector('#yt-url-input');
  const statusEl = windowEl.querySelector('#yt-status');
  const iframeEl = windowEl.querySelector('#yt-iframe');

  let currentVideoId = YOUTUBE_PRESETS[0].id;
  let opened = false;

  function loadVideo(videoId, labelText = '') {
    currentVideoId = videoId;
    iframeEl.src = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`;
    statusEl.textContent = labelText ? `Đang phát: ${labelText}` : `Đang phát video: ${videoId}`;
    statusEl.classList.remove('yt-err');

    for (const chip of presetsEl.querySelectorAll('.yt-chip')) {
      chip.classList.toggle('active', chip.dataset.ytId === videoId);
    }
  }

  // Render preset chips
  YOUTUBE_PRESETS.forEach((preset) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'yt-chip';
    chip.dataset.ytId = preset.id;
    chip.textContent = preset.label;
    chip.addEventListener('click', () => {
      loadVideo(preset.id, preset.label);
    });
    presetsEl.appendChild(chip);
  });

  function open(optionalInput) {
    opened = true;
    windowEl.classList.remove('hidden');
    windowEl.classList.remove('minimized');
    btnMin.textContent = '–';

    if (optionalInput) {
      const parsed = parseYouTubeUrl(optionalInput);
      if (parsed) {
        loadVideo(parsed.videoId);
      }
    } else if (!iframeEl.src) {
      const preset = YOUTUBE_PRESETS.find((p) => p.id === currentVideoId) || YOUTUBE_PRESETS[0];
      loadVideo(preset.id, preset.label);
    }
    onStateChange?.(true);
  }

  function close() {
    opened = false;
    windowEl.classList.add('hidden');
    iframeEl.src = '';
    onStateChange?.(false);
  }

  function toggle() {
    if (opened) close();
    else open();
  }

  function isOpen() {
    return opened;
  }

  btnMin.addEventListener('click', (e) => {
    e.stopPropagation();
    const isMin = windowEl.classList.toggle('minimized');
    btnMin.textContent = isMin ? '+' : '–';
    btnMin.title = isMin ? 'Mở rộng YouTube Mini' : 'Thu nhỏ (vẫn phát nhạc)';
  });

  btnResize.addEventListener('click', (e) => {
    e.stopPropagation();
    const isLarge = windowEl.classList.toggle('yt-large');
    btnResize.textContent = isLarge ? 'Nhỏ' : 'Vừa';
  });

  btnClose.addEventListener('click', (e) => {
    e.stopPropagation();
    close();
  });

  urlForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const parsed = parseYouTubeUrl(urlInput.value);
    if (!parsed) {
      statusEl.textContent = 'Link hoặc ID YouTube chưa hợp lệ (hỗ trợ watch?v=, youtu.be/, shorts/, ID 11 ký tự).';
      statusEl.classList.add('yt-err');
      return;
    }
    urlInput.value = '';
    loadVideo(parsed.videoId);
  });

  // Smooth drag-by-header clamped inside viewport
  let dragState = null;
  headerEl.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    const rect = windowEl.getBoundingClientRect();
    windowEl.style.left = `${rect.left}px`;
    windowEl.style.top = `${rect.top}px`;
    windowEl.style.right = 'auto';
    windowEl.style.bottom = 'auto';
    dragState = {
      offsetX: e.clientX - rect.left,
      offsetY: e.clientY - rect.top,
    };
    headerEl.setPointerCapture(e.pointerId);
  });

  headerEl.addEventListener('pointermove', (e) => {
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
  headerEl.addEventListener('pointerup', endDrag);
  headerEl.addEventListener('pointercancel', endDrag);

  return { open, close, toggle, isOpen };
}
