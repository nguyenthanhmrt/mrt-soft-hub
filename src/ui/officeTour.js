import * as THREE from 'three';
import { tr } from './i18n.js';

/**
 * Guided 3D Office Tour overlay controller.
 * Smoothly flies the camera across 7 key zones of the 3D AI Software Command Center.
 */
export function initOfficeTour({ flyTo, onOpenChange, onStepEnter }) {
  const cardEl = document.getElementById('office-tour-card');
  const stepPillEl = document.getElementById('tour-step-pill');
  const titleEl = document.getElementById('tour-title');
  const descEl = document.getElementById('tour-desc');
  const tipEl = document.getElementById('tour-tip');
  const dotsEl = document.getElementById('tour-dots');
  const btnPrev = document.getElementById('btn-tour-prev');
  const btnNext = document.getElementById('btn-tour-next');
  const btnAuto = document.getElementById('btn-tour-auto');
  const btnClose = document.getElementById('btn-tour-close');

  const STOPS = [
    {
      id: 'overview',
      badge: '1 / 7',
      pos: new THREE.Vector3(0, 3.85, 7.65),
      target: new THREE.Vector3(0, 1.85, -3.5),
      title: () => tr('🏢 Toàn cảnh Trung tâm Điều hành 3D', '🏢 3D Software Command Center Overview'),
      desc: () =>
        tr(
          'Không gian điều hành phần mềm thế hệ mới gồm 6 bộ phận chuyên môn, 18 AI Agent Chibi làm việc đồng bộ và tường màn hình LED 8K trực tiếp.',
          'Next-gen software command floor featuring 6 specialized departments, 18 Chibi AI Agents, and a live 8K LED wall.'
        ),
      tip: () =>
        tr(
          'Mẹo: Kéo chuột để xoay góc nhìn, cuộn để thu phóng hoặc bấm phím 1–4 để đổi góc nhanh.',
          'Tip: Drag to orbit, scroll to zoom, or press keys 1–4 for quick camera presets.'
        ),
    },
    {
      id: 'leader',
      badge: '2 / 7',
      pos: new THREE.Vector3(1.15, 2.05, -1.25),
      target: new THREE.Vector3(0, 1.35, -4.15),
      title: () => tr('👑 Bục Chỉ huy Leader MRT', '👑 Leader MRT Command Podium'),
      desc: () =>
        tr(
          'Vị trí của Leader MRT — người tiếp nhận Prompt Chỉ đạo (phím P), phân tách yêu cầu và điều phối nhiệm vụ xuống từng bộ phận.',
          'Leader MRT station — receives Supreme Directives (key P), breaks down requirements, and dispatches tasks across departments.'
        ),
      tip: () =>
        tr(
          'Mẹo: Nhấn phím M để bay thẳng tới góc nhìn Leader MRT hoặc phím P để mở bảng Chỉ đạo.',
          'Tip: Press M to jump to Leader MRT view or P to open the Supreme Directive panel.'
        ),
    },
    {
      id: 'led',
      badge: '3 / 7',
      pos: new THREE.Vector3(-0.38, 2.75, -1.35),
      target: new THREE.Vector3(-0.38, 2.75, -6.82),
      title: () => tr('📺 Tường Màn hình LED 8K', '📺 8K Operations LED Wall'),
      desc: () =>
        tr(
          'Hiển thị thời gian thực 6 giai đoạn sản xuất phần mềm (Phân tích → Kiến trúc → Code → QA → DevOps → Bàn giao), KPI và luồng dữ liệu.',
          'Real-time visualization of the 6-stage software pipeline, live KPIs, and inter-agent data streams.'
        ),
      tip: () =>
        tr(
          'Mẹo: Bấm trực tiếp vào bất kỳ màn hình LED nào hoặc nhấn phím Z để phóng to HD.',
          'Tip: Click any LED screen directly or press Z to open HD Zoom.'
        ),
    },
    {
      id: 'devs',
      badge: '4 / 7',
      pos: new THREE.Vector3(-4.4, 2.05, 4.35),
      target: new THREE.Vector3(0.2, 1.05, 0.3),
      title: () => tr('🧑‍💻 Dãy Bàn 18 Kỹ sư AI Agent Chibi', '🧑‍💻 18 Chibi AI Agent Workstations'),
      desc: () =>
        tr(
          '18 AI Agent Chibi (mỗi nhân vật có màu tóc, gương mặt và chuyên môn riêng) ngồi theo 2 dãy V-wing, gõ code và trao đổi qua tia kết nối.',
          '18 Chibi AI Agents (each with unique hair, face, and specialty) seated in two V-wing rows, coding and collaborating live.'
        ),
      tip: () =>
        tr(
          'Mẹo: Click vào bất kỳ Chibi hoặc màn hình bàn nào để xem chi tiết model AI, giọng nói và nhiệm vụ.',
          'Tip: Click any Chibi or desk monitor to inspect its AI model, voice, and live task.'
        ),
    },
    {
      id: 'coffee',
      badge: '5 / 7',
      pos: new THREE.Vector3(-4.2, 2.55, 1.35),
      target: new THREE.Vector3(0.85, 0.95, 5.75),
      title: () => tr('☕ Quầy Cà phê, Cây nước & Khu Lounge', '☕ Espresso Bar, Water & Lounge'),
      desc: () =>
        tr(
          'Khu thư giãn phía Nam gồm quầy Espresso, cây nước mát, ghế Sofa và bàn trà. Khi bật Giờ giải lao (phím G), 18 Chibi sẽ đi ra đây lấy nước và nói cười!',
          'South relaxation lounge with Espresso bar, water dispenser, sofa, and coffee table. Press G for Break Time to watch Chibis mingle!'
        ),
      tip: () =>
        tr(
          'Mẹo: Bấm nút "☕ Giải lao" (phím G) để xem các Chibi đứng dậy đi lấy cà phê và trò chuyện.',
          'Tip: Toggle "☕ Break" (key G) to watch the Chibis walk over for coffee and chat.'
        ),
    },
    {
      id: 'servers',
      badge: '6 / 7',
      pos: new THREE.Vector3(1.65, 2.15, 2.85),
      target: new THREE.Vector3(6.2, 1.35, 5.15),
      title: () => tr('🖥 Cụm Máy chủ AI 42U & Cửa kính', '🖥 Dual 42U AI Server Racks & Glass Entry'),
      desc: () =>
        tr(
          'Hệ thống tủ Rack máy chủ AI 42U nhấp nháy đèn trạng thái cung cấp hạ tầng build & inference, cạnh cửa kính ra vào hiện đại.',
          'Dual 42U AI server racks with blinking telemetry LEDs powering local builds and inference next to the tinted glass entry.'
        ),
      tip: () =>
        tr(
          'Mẹo: Nhấn phím N để chuyển chế độ Ban ngày / Ban đêm ngắm ánh sáng LED phòng máy.',
          'Tip: Press N to toggle Day / Night lighting and see the server LEDs glow.'
        ),
    },
    {
      id: 'space',
      badge: '7 / 7',
      pos: new THREE.Vector3(0, 4.95, 6.2),
      target: new THREE.Vector3(0, 0.85, -1.0),
      title: () => tr('🛰 Giám sát Flycam & Không gian Toàn cảnh', '🛰 Flycam Surveillance & Panoramic View'),
      desc: () =>
        tr(
          'Góc nhìn toàn cảnh từ trên cao giúp giám sát luồng phối hợp giữa 6 bộ phận, bản đồ Space Center và điều khiển hệ thống 24/7.',
          'Top-down panoramic view to monitor 6-department coordination, the Space Center, and 24/7 operations.'
        ),
      tip: () =>
        tr(
          'Mẹo: Nhấn phím F để bật Flycam tuần tra tự động hoặc Space để xoay toàn cảnh.',
          'Tip: Press F for Flycam patrol mode or Space to auto-orbit the office.'
        ),
    },
  ];

  let active = false;
  let stepIdx = 0;
  let autoPlay = true;
  let autoTimer = null;

  function clearTimer() {
    if (autoTimer) {
      clearTimeout(autoTimer);
      autoTimer = null;
    }
  }

  function scheduleNext() {
    clearTimer();
    if (!active || !autoPlay) return;
    autoTimer = setTimeout(() => {
      if (!active || !autoPlay) return;
      goTo((stepIdx + 1) % STOPS.length);
    }, 5800);
  }

  function render() {
    const stop = STOPS[stepIdx];
    if (stepPillEl) stepPillEl.textContent = stop.badge;
    if (titleEl) titleEl.textContent = stop.title();
    if (descEl) descEl.textContent = stop.desc();
    if (tipEl) tipEl.textContent = stop.tip();
    if (btnPrev) btnPrev.textContent = tr('◀ Trước', '◀ Prev');
    if (btnNext) {
      btnNext.textContent =
        stepIdx === STOPS.length - 1 ? tr('Hoàn tất ✓', 'Finish ✓') : tr('Tiếp ▶', 'Next ▶');
    }
    if (btnAuto) {
      btnAuto.textContent = autoPlay ? tr('⏸ Tạm dừng', '⏸ Pause') : tr('▶ Tự động', '▶ Auto');
      btnAuto.classList.toggle('active', autoPlay);
    }
    if (dotsEl) {
      dotsEl.innerHTML = STOPS.map(
        (s, idx) =>
          `<button type="button" class="tour-dot${idx === stepIdx ? ' active' : ''}" data-tour-idx="${idx}" title="${s.badge}"></button>`
      ).join('');
      dotsEl.querySelectorAll('.tour-dot').forEach((dot) => {
        dot.addEventListener('click', () => {
          const i = Number(dot.dataset.tourIdx);
          if (!Number.isNaN(i)) goTo(i);
        });
      });
    }
  }

  function goTo(idx) {
    stepIdx = (idx + STOPS.length) % STOPS.length;
    const stop = STOPS[stepIdx];
    render();
    flyTo?.(stop.pos, stop.target, 1.05);
    onStepEnter?.(stop.id);
    scheduleNext();
  }

  function open(startIdx = 0) {
    active = true;
    cardEl?.classList.remove('hidden');
    onOpenChange?.(true);
    goTo(startIdx);
  }

  function close() {
    if (!active) return;
    active = false;
    clearTimer();
    cardEl?.classList.add('hidden');
    onOpenChange?.(false);
  }

  function toggle() {
    if (active) close();
    else open(0);
  }

  btnPrev?.addEventListener('click', () => goTo(stepIdx - 1));
  btnNext?.addEventListener('click', () => {
    if (stepIdx === STOPS.length - 1) close();
    else goTo(stepIdx + 1);
  });
  btnAuto?.addEventListener('click', () => {
    autoPlay = !autoPlay;
    render();
    if (autoPlay) scheduleNext();
    else clearTimer();
  });
  btnClose?.addEventListener('click', close);

  return {
    open,
    close,
    toggle,
    isOpen: () => active,
    refreshLanguage: () => {
      if (active) render();
    },
  };
}
