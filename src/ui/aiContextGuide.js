import { tr } from './i18n.js';
import { getActiveApiConfig } from './apiProviders.js';

/**
 * AI Contextual Click Guide
 * Explains any clicked UI control or 3D scene object in real time based on current simulation context,
 * and supports optional follow-up Q&A using the user's configured AI provider.
 */
export function initAiContextGuide({ getSimState, onOpenChange }) {
  const cardEl = document.getElementById('ai-context-guide');
  const badgeEl = document.getElementById('ai-guide-badge');
  const titleEl = document.getElementById('ai-guide-title');
  const bodyEl = document.getElementById('ai-guide-body');
  const nextEl = document.getElementById('ai-guide-next');
  const statusEl = document.getElementById('ai-guide-status');
  const askForm = document.getElementById('ai-guide-ask-form');
  const askInput = document.getElementById('ai-guide-ask-input');
  const btnDeep = document.getElementById('btn-ai-guide-deep');
  const btnClose = document.getElementById('btn-ai-guide-close');

  let enabled = false;
  let lastContext = null;

  const UI_GUIDE_MAP = {
    'btn-supreme': {
      tag: () => tr('ĐIỀU PHỐI TỐI CAO', 'SUPREME COMMAND'),
      title: () => tr('★ Prompt Chỉ đạo Quyền cao nhất (Phím P)', '★ Supreme Directive Prompt (Key P)'),
      desc: () =>
        tr(
          'Cho phép bạn nhập yêu cầu phần mềm bằng ngôn ngữ tự nhiên. Leader MRT sẽ phân tách chỉ thị xuống 6 bộ phận và 18 AI Agent cùng thực thi.',
          'Enter natural-language software requirements. Leader MRT decomposes your directive and dispatches it across all 6 departments and 18 AI Agents.'
        ),
      next: () => tr('Gợi ý: Nhập mô tả app muốn làm hoặc chọn 1 mẫu nhanh rồi bấm Thực thi.', 'Tip: Type your app idea or pick a quick prompt and execute.'),
    },
    'btn-break-time': {
      tag: () => tr('TRẠNG THÁI 3D CHIBI', '3D CHIBI MODE'),
      title: () => tr('☕ Giờ giải lao thư giãn (Phím G)', '☕ Break Time Mode (Key G)'),
      desc: () =>
        tr(
          '18 AI Agent Chibi sẽ đứng dậy khỏi bàn, đi ra quầy cà phê & cây nước lấy đồ uống, tụ tập quanh khu Lounge nói cười vui vẻ và đi dạo ra cửa kính.',
          'All 18 Chibi AI Agents stand up, walk to the Espresso bar & water dispenser for drinks, mingle in the lounge, and stroll by the glass entry.'
        ),
      next: () => tr('Gợi ý: Bấm lại nút ☕ Giải lao (hoặc G) để gọi toàn đội quay về bàn làm việc.', 'Tip: Click ☕ Break again (or press G) to call everyone back to work.'),
    },
    'btn-office-tour': {
      tag: () => tr('THAM QUAN 3D', '3D GUIDED TOUR'),
      title: () => tr('🧭 Hướng dẫn tham quan văn phòng (Phím H)', '🧭 Guided 3D Office Tour (Key H)'),
      desc: () =>
        tr(
          'Tự động đưa camera bay qua 7 khu vực nổi bật của văn phòng 3D: Tổng quan, Bục Leader MRT, Tường LED 8K, Bàn kỹ sư Chibi, Quầy cà phê, Cụm Server 42U và Flycam.',
          'Automatically flies the camera across 7 key zones: Overview, Leader MRT Podium, 8K LED Wall, Chibi Workstations, Espresso Lounge, 42U Servers, and Flycam.'
        ),
      next: () => tr('Gợi ý: Dùng nút ◀ Trước / Tiếp ▶ hoặc chấm tròn để nhảy tới khu vực bạn muốn xem.', 'Tip: Use Prev/Next or the progress dots to jump to any zone.'),
    },
    'btn-open-factory': {
      tag: () => tr('XƯỞNG BUILD THẬT', 'REAL FACTORY'),
      title: () => tr('🏭 Xưởng Thật — Build ra ổ cứng & GitHub', '🏭 Real Factory — Disk & Cloud Build'),
      desc: () =>
        tr(
          'Sinh mã nguồn thật vào thư mục projects/ và đóng gói file chạy thật (.APK / .EXE / Web) qua PC Local hoặc GitHub Actions.',
          'Generates real source code into projects/ and compiles real packages (.APK / .EXE / Web) via Local PC or GitHub Actions.'
        ),
      next: () => tr('Gợi ý: Kiểm tra bản xem trước Live Mockup bên trong Xưởng Thật trước khi bấm Duyệt build.', 'Tip: Review the Live Mockup inside Real Factory before approving the build.'),
    },
    'btn-open-agents': {
      tag: () => tr('GIAO TIẾP AI', 'AI COMMS'),
      title: () => tr('💬 Trao đổi giữa 18 AI Agent', '💬 Live 18-Agent Dialogue'),
      desc: () =>
        tr(
          'Theo dõi nhật ký hội thoại thời gian thực giữa Leader MRT và 18 AI Agent chuyên môn, đồng thời gửi chỉ thị trực tiếp cho từng bộ phận.',
          'Inspect real-time dialogue between Leader MRT and the 18 specialized AI Agents, or send direct instructions to any team.'
        ),
      next: () => tr('Gợi ý: Bạn có thể gõ câu lệnh ngắn vào ô Gửi để điều chỉnh luồng làm việc.', 'Tip: Type a quick directive into the Send box to steer the active team.'),
    },
    'btn-ai-models': {
      tag: () => tr('CẤU HÌNH MODEL', 'MODEL ADVISOR'),
      title: () => tr('🧠 Tùy chọn Model AI & Giọng nói (Phím A)', '🧠 AI Model Advisor & Voices (Key A)'),
      desc: () =>
        tr(
          'Gán model AI (Gemini, Claude, ChatGPT, DeepSeek-V4.1-Flash...) và giọng đọc CIT Voice riêng cho từng trong 18 AI Agent.',
          'Assign AI models (Gemini, Claude, ChatGPT, DeepSeek-V4.1-Flash...) and CIT voices individually to each of the 18 AI Agents.'
        ),
      next: () => tr('Gợi ý: Dùng nút Đề xuất cấu hình tối ưu để tự động cân bằng tốc độ & chất lượng.', 'Tip: Use Auto-Optimize to balance speed and reasoning quality.'),
    },
    'btn-report': {
      tag: () => tr('BÁO CÁO TIẾN ĐỘ', 'LIVE REPORT'),
      title: () => tr('📊 Màn hình Báo cáo Tiến độ (Phím R)', '📊 Progress Report Dashboard (Key R)'),
      desc: () =>
        tr(
          'Tổng hợp tỷ lệ hoàn thành 6 giai đoạn, hiệu suất từng bộ phận, thời gian xử lý và xuất báo cáo trực quan.',
          'Summarizes 6-stage completion rates, department throughput, elapsed timings, and visual progress metrics.'
        ),
      next: () => tr('Gợi ý: Mở khi muốn chụp ảnh báo cáo nhanh cho khách hàng hoặc quản lý.', 'Tip: Open anytime for an executive snapshot of project progress.'),
    },
    'btn-meeting-mode': {
      tag: () => tr('BỐ CỤC PHÒNG', 'ROOM LAYOUT'),
      title: () => tr('🪑 Chế độ Bàn họp / Phòng họp (Phím B)', '🪑 Meeting / Boardroom Layout (Key B)'),
      desc: () =>
        tr(
          'Chuyển đổi bố cục 18 ghế & Chibi AI Agent từ dãy bàn làm việc sang bàn họp tròn điều hành để thảo luận dự án.',
          'Smoothly morphs all 18 workstations and Chibi AI Agents into an executive boardroom layout for team syncs.'
        ),
      next: () => tr('Gợi ý: Bấm lại để đưa 18 AI Agent trở về dãy bàn lập trình.', 'Tip: Click again to return the 18 agents to their dev desks.'),
    },
    'btn-settings': {
      tag: () => tr('TÙY CHỈNH HỆ THỐNG', 'CUSTOMIZER'),
      title: () => tr('⚙ Giao diện & Tùy chỉnh 3D (Phím T)', '⚙ UI & 3D Customizer (Key T)'),
      desc: () =>
        tr(
          'Đổi ngôn ngữ toàn hệ thống (Việt/Anh/Trung/Nhật/Hàn...), giao diện Sáng/Tối, màu tường/sàn/đồng phục Chibi và nội thất 3D.',
          'Switch system language, Light/Dark theme, room wall/floor colors, Chibi uniforms, and 3D decor visibility.'
        ),
      next: () => tr('Gợi ý: Thử đổi đồng phục Chibi hoặc bật chế độ Space Mode để làm mới không gian.', 'Tip: Try changing Chibi outfits or toggling Space Mode.'),
    },
    'btn-header-gmail': {
      tag: () => tr('TÀI KHOẢN & API', 'ACCOUNT & QUOTA'),
      title: () => tr('👤 Cổng đăng nhập Email & Hạn mức AI', '👤 Email Login & AI Quota Portal'),
      desc: () =>
        tr(
          'Quản lý tài khoản Email (Gmail, Outlook, Yahoo, tên miền riêng), kết nối API Key cho Gemini/Claude/ChatGPT/DeepSeek và kiểm tra gói cước + hạn mức còn lại.',
          'Manage email profiles, connect API keys for Gemini/Claude/ChatGPT/DeepSeek, and test subscription tiers & remaining quota.'
        ),
      next: () => tr('Gợi ý: Bấm "Kiểm tra Hạn mức & Kết nối" để test trạng thái gói Subscription.', 'Tip: Click Test Quota & Connection to inspect your subscription tier.'),
    },
  };

  function renderGuide({ tag, title, desc, next, rawContext }) {
    lastContext = rawContext || { tag, title, desc };
    if (badgeEl) badgeEl.textContent = tag;
    if (titleEl) titleEl.textContent = title;
    if (bodyEl) bodyEl.textContent = desc;
    if (nextEl) nextEl.textContent = next || '';
    if (statusEl) statusEl.textContent = '';
    cardEl?.classList.remove('hidden');
  }

  function buildUiContext(el) {
    const sim = getSimState?.();
    const stageInfo = sim?.currentDept
      ? tr(
          ` (Hệ thống đang ở giai đoạn: ${sim.currentDept.name})`,
          ` (Current active stage: ${sim.currentDept.name})`
        )
      : '';

    // 1. Direct ID match
    const byId = el.closest('[id]');
    if (byId && UI_GUIDE_MAP[byId.id]) {
      const g = UI_GUIDE_MAP[byId.id];
      return {
        tag: g.tag(),
        title: g.title(),
        desc: g.desc() + stageInfo,
        next: g.next(),
        rawContext: { type: 'ui', id: byId.id, label: byId.textContent?.trim() || byId.id },
      };
    }

    // 2. Preset camera buttons
    const presetBtn = el.closest('[data-preset]');
    if (presetBtn) {
      const p = presetBtn.dataset.preset;
      return {
        tag: tr('GÓC NHÌN CAMERA', 'CAMERA PRESET'),
        title: tr(`🎥 Góc nhìn: ${presetBtn.textContent?.trim() || p}`, `🎥 View Preset: ${presetBtn.textContent?.trim() || p}`),
        desc: tr(
          'Đưa camera 3D bay mượt về góc quan sát được thiết lập sẵn để theo dõi khu vực tương ứng.',
          'Smoothly flies the 3D camera to this saved vantage point.'
        ) + stageInfo,
        next: tr('Gợi ý: Bạn vẫn có thể kéo chuột xoay tự do bất cứ lúc nào sau khi camera bay tới.', 'Tip: You can orbit freely anytime after the camera arrives.'),
        rawContext: { type: 'preset', preset: p },
      };
    }

    // 3. Studio drawer tabs
    const tabBtn = el.closest('.tab-btn[data-tab]');
    if (tabBtn) {
      const tName = tabBtn.textContent?.trim() || tabBtn.dataset.tab;
      return {
        tag: tr('BẢNG ĐIỀU HÀNH', 'STUDIO TAB'),
        title: tr(`📂 Tab: ${tName}`, `📂 Tab: ${tName}`),
        desc: tr(
          `Chuyển khu vực làm việc sang "${tName}" trong bảng điều hành bên trái để cấu hình hoặc theo dõi dữ liệu trực tiếp.`,
          `Switches the left command drawer to "${tName}" for live configuration and telemetry.`
        ) + stageInfo,
        next: tr('Gợi ý: Dùng nút thu gọn ở góc bảng nếu muốn mở rộng không gian 3D.', 'Tip: Collapse the drawer anytime for a wider 3D view.'),
        rawContext: { type: 'tab', tab: tabBtn.dataset.tab, label: tName },
      };
    }

    // 4. Fallback for any button / interactive element
    const target = el.closest('button, a, select, input, .pipe-step');
    if (!target) return null;
    const label =
      target.getAttribute('aria-label') ||
      target.getAttribute('title') ||
      target.textContent?.replace(/\s+/g, ' ').trim() ||
      target.tagName;
    if (!label || label.length > 90) return null;

    return {
      tag: tr('TRỢ LÝ NGỮ CẢNH', 'CONTEXT ASSISTANT'),
      title: `✨ ${label}`,
      desc:
        (target.getAttribute('title') ||
          tr(
            `Bạn vừa chọn "${label}". Phần tử này điều khiển trực tiếp trạng thái hoặc thao tác tương ứng trong hệ thống.`,
            `You selected "${label}". This control updates the corresponding system state or workflow.`
          )) + stageInfo,
      next: tr('Gợi ý: Bấm "✨ AI giải thích sâu" bên dưới hoặc đặt câu hỏi nếu muốn hướng dẫn chi tiết hơn.', 'Tip: Click "✨ Deep AI Explain" below or ask a question for more detail.'),
      rawContext: { type: 'ui-generic', label, title: target.getAttribute('title') || '' },
    };
  }

  function notify3DClick(hitMeta, simState) {
    if (!enabled || !hitMeta) return;
    const stageName = simState?.currentDept?.name || '';
    const isAgent = Boolean(hitMeta.isAgent);
    const isLed = String(hitMeta.id || '').includes('led');

    const title = hitMeta.title || hitMeta.kind || tr('Đối tượng 3D', '3D Object');
    const roleLine = hitMeta.role ? `${hitMeta.role}. ` : '';
    const desc =
      roleLine +
      (hitMeta.desc || '') +
      (stageName ? tr(` Hiện tại toàn hệ thống đang chạy: ${stageName}.`, ` Active pipeline stage: ${stageName}.`) : '');

    const next = isAgent
      ? tr(
          'Gợi ý: Xem model AI & nhiệm vụ ở bảng Inspector góc phải, hoặc bấm phím G để cho các Chibi đi giải lao!',
          'Tip: Check the Inspector on the right for AI model & task details, or press G for Break Time!'
        )
      : isLed
        ? tr(
            'Gợi ý: Nhấn phím Z để phóng to màn hình LED này ở độ phân giải HD và lưu ảnh chụp.',
            'Tip: Press Z to open this LED screen in HD Zoom and save a snapshot.'
          )
        : tr(
            'Gợi ý: Bạn có thể nhấn phím R để xem báo cáo tổng hợp hoặc phím H để đi tour toàn văn phòng.',
            'Tip: Press R for the summary report or H for a guided office tour.'
          );

    renderGuide({
      tag: hitMeta.kind || tr('ĐỐI TƯỢNG 3D', '3D SCENE OBJECT'),
      title: `🎯 ${title}`,
      desc,
      next,
      rawContext: { type: '3d', title, role: hitMeta.role, kind: hitMeta.kind, stageName },
    });
  }

  async function askAiDeep(questionText = '') {
    if (!lastContext) return;
    const cfg = getActiveApiConfig();
    const q =
      questionText.trim() ||
      tr(
        `Giải thích ngắn gọn cách dùng hiệu quả nhất cho "${lastContext.title || lastContext.label}" trong trung tâm điều hành 3D này.`,
        `Briefly explain the best way to use "${lastContext.title || lastContext.label}" in this 3D software command center.`
      );

    if (!cfg?.apiKey) {
      if (statusEl) {
        statusEl.textContent = tr(
          '💡 Đang dùng AI cục bộ (chưa nhập API Key ở cổng Email). Gợi ý: ' +
            (nextEl?.textContent || 'Thử kết hợp phím P (Chỉ đạo), G (Giải lao), H (Tham quan).'),
          '💡 Using local context AI (no API key configured). Tip: Try keys P (Directive), G (Break), H (Tour).'
        );
      }
      return;
    }

    if (statusEl) statusEl.textContent = tr('⏳ AI đang phân tích ngữ cảnh...', '⏳ AI analyzing context...');
    try {
      const sysPrompt = tr(
        'Bạn là trợ lý hướng dẫn sử dụng phần mềm Trung tâm Điều hành AI 3D. Trả lời thật ngắn gọn (2-3 câu), dễ hiểu bằng tiếng Việt.',
        'You are the in-app assistant for the 3D AI Command Center. Reply concisely in 2-3 sentences in English.'
      );
      const prompt = `${sysPrompt}\nContext: ${JSON.stringify(lastContext)}\nUser question: ${q}`;

      let answer = '';
      if (cfg.provider === 'gemini') {
        const model = cfg.model || 'gemini-4-hydrogen';
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(cfg.apiKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
          }
        );
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data?.error?.message || `HTTP ${res.status}`);
        answer = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      } else if (cfg.provider === 'anthropic') {
        const res = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': cfg.apiKey,
            'anthropic-version': '2023-06-01',
          },
          body: JSON.stringify({
            model: cfg.model || 'claude-sonnet-4-5-20250929',
            max_tokens: 220,
            messages: [{ role: 'user', content: prompt }],
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data?.error?.message || `HTTP ${res.status}`);
        answer = (data?.content || []).map((c) => c.text || '').join('');
      } else {
        const base = (cfg.baseUrl || (cfg.provider === 'deepseek' ? 'https://api.deepseek.com/v1' : 'https://api.openai.com/v1')).replace(/\/+$/, '');
        const url = `${base}/chat/completions`;
        const res = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${cfg.apiKey}`,
          },
          body: JSON.stringify({
            model: cfg.model || (cfg.provider === 'deepseek' ? 'deepseek-v4.1-flash' : 'gpt-5-mini'),
            messages: [{ role: 'user', content: prompt }],
            max_tokens: 220,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data?.error?.message || `HTTP ${res.status}`);
        answer = data?.choices?.[0]?.message?.content || '';
      }

      if (answer && bodyEl) {
        bodyEl.textContent = answer.trim();
        if (statusEl) statusEl.textContent = `✓ ${cfg.provider.toUpperCase()} (${cfg.model || 'AI'})`;
      } else if (statusEl) {
        statusEl.textContent = tr('✓ Đã cập nhật hướng dẫn theo ngữ cảnh hiện tại.', '✓ Context guidance updated.');
      }
    } catch (err) {
      if (statusEl) {
        statusEl.textContent = tr(
          `⚠ Không gọi được API (${err?.message || 'lỗi kết nối'}) — đang hiển thị hướng dẫn cục bộ.`,
          `⚠ API error (${err?.message || 'unreachable'}) — showing local context guidance.`
        );
      }
    }
  }

  document.addEventListener(
    'click',
    (e) => {
      if (!enabled) return;
      const target = e.target;
      if (!(target instanceof Element)) return;
      if (cardEl && cardEl.contains(target)) return;
      if (target.closest('#btn-ai-guide')) return;
      const ctx = buildUiContext(target);
      if (ctx) renderGuide(ctx);
    },
    true
  );

  btnDeep?.addEventListener('click', () => askAiDeep());
  askForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = askInput?.value || '';
    if (!val.trim()) return;
    askAiDeep(val);
    if (askInput) askInput.value = '';
  });
  btnClose?.addEventListener('click', () => setEnabled(false));

  function setEnabled(next) {
    enabled = Boolean(next);
    onOpenChange?.(enabled);
    if (enabled) {
      renderGuide({
        tag: tr('AI HƯỚNG DẪN ĐANG BẬT', 'AI GUIDE ACTIVE'),
        title: tr('🤖 Click vào bất kỳ nút hoặc nhân vật 3D nào!', '🤖 Click any button or 3D object!'),
        desc: tr(
          'Tôi sẽ tự động giải thích chức năng, ngữ cảnh hoạt động hiện tại và gợi ý bước tiếp theo cho mọi nơi bạn vừa bấm chuột.',
          'I will automatically explain what you clicked, its current live context, and suggest your next step.'
        ),
        next: tr('Thử ngay: Click vào 1 Chibi AI Agent, Tường LED, hoặc nút ☕ Giải lao / 🧭 Tham quan.', 'Try it: Click a Chibi AI Agent, the LED Wall, or ☕ Break / 🧭 Tour.'),
        rawContext: { type: 'welcome' },
      });
    } else {
      cardEl?.classList.add('hidden');
    }
  }

  return {
    toggle: () => setEnabled(!enabled),
    setEnabled,
    isEnabled: () => enabled,
    notify3DClick,
    refreshLanguage: () => {
      if (enabled) setEnabled(true);
    },
  };
}
