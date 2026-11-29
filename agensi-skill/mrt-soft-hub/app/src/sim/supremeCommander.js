export const SUPREME_QUICK_PROMPTS = [
  'Tạo phần mềm Android và Windows quản lý kho thông minh, bảo hành 24 tháng',
  'Chuyển sang bước Xây dựng và tăng tốc 4x',
  'Kích hoạt ticket bảo hành và vá lỗi Hotfix ngay',
  'Bật chế độ Ban đêm và khởi động Flycam tuần tra',
  'Gọi Leader MRT báo cáo tổng thể dự án',
  'Bật nhạc YouTube Lofi giải trí cho cả văn phòng',
];

function formatTime(date = new Date()) {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

function extractPlatforms(lower) {
  const plats = [];
  if (lower.includes('android') || lower.includes('apk') || lower.includes('aab') || lower.includes('di động')) {
    plats.push('android');
  }
  if (lower.includes('windows') || lower.includes('win') || lower.includes('exe') || lower.includes('msix') || lower.includes('desktop') || lower.includes('pc')) {
    plats.push('windows');
  }
  if (lower.includes('web') || lower.includes('cloud') || lower.includes('website') || lower.includes('saas')) {
    plats.push('web');
  }
  if (lower.includes('ios') || lower.includes('iphone') || lower.includes('ipad') || lower.includes('ipa')) {
    plats.push('ios');
  }
  return plats.length > 0 ? plats : ['android', 'windows'];
}

function extractWarrantyMonths(raw) {
  const m = raw.match(/(\d{1,2})\s*tháng/i);
  if (m) {
    const val = Number(m[1]);
    if (val >= 6 && val <= 60) return val;
  }
  return 24;
}

function deriveProjectName(raw) {
  let clean = raw
    .replace(/(yêu cầu|tạo|làm|xây dựng|phát triển|khởi tạo|thiết kế|viết|build)\s*(dự án|phần mềm|app|ứng dụng|hệ thống)?/gi, ' ')
    .replace(/(?:^|[\s,.;:]+)(?:android|windows|web|ios|đa nền tảng)(?=$|[\s,.;:]+)/gi, ' ')
    .replace(/(?:bảo hành\s*\d+\s*tháng)/gi, ' ')
    .replace(/(?:^|[\s,.;:]+)(?:và|cho|bằng|với|mới|ngay)(?=$|[\s,.;:]+)/gi, ' ')
    .replace(/[,.;:]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  // Strip any leftover leading connector words
  clean = clean.replace(/^(?:và|cho|bằng|với|mới|ngay)\s+/i, '').trim();

  if (clean.length < 4) {
    return 'Dự Án Phần Mềm Tối Cao';
  }
  return clean.charAt(0).toUpperCase() + clean.slice(1, 46);
}

function extractYoutubeInput(raw) {
  const urlMatch = raw.match(/(https?:\/\/(?:www\.)?(?:youtube\.com|youtu\.be|m\.youtube\.com)\/[^\s]+)/i);
  if (urlMatch) return urlMatch[1];
  return null;
}

let cmdCounter = 0;

/**
 * Parses a Vietnamese supreme command prompt and executes real system actions.
 */
export function executeSupremePrompt(rawPrompt, actions) {
  const prompt = (rawPrompt || '').trim();
  if (!prompt) return null;

  const lower = prompt.toLowerCase();
  const executedSteps = [];
  let targetDeptIdx = null;

  const isCreateIntent =
    /(tạo|khởi tạo|phát triển|xây dựng phần mềm|làm phần mềm|làm app|tạo app|dự án mới|yêu cầu làm|yêu cầu tạo|viết phần mềm|viết app|build phần mềm|build app|tạo mới)/i.test(lower);

  // 1. New Software Project Creation (takes precedence so "bảo hành 24 tháng" isn't confused with ticket)
  if (isCreateIntent) {
    const platforms = extractPlatforms(lower);
    const warrantyMonths = extractWarrantyMonths(prompt);
    const name = deriveProjectName(prompt);
    actions.startProject?.({
      name,
      platforms,
      description: prompt,
      warrantyMonths,
    });
    executedSteps.push(`Khởi chạy dự án "${name}" (${platforms.map((p) => p.toUpperCase()).join(' + ')}, bảo hành ${warrantyMonths} tháng)`);
    targetDeptIdx = 0;
  }

  // 2. Stage Jump (only when not a project creation prompt, or when explicit stage/step verb is used)
  const hasStageVerb = /(chuyển|nhảy|sang bước|sang giai đoạn|tới bước|bước \d|giai đoạn \d|mở bước)/i.test(lower);
  if (!isCreateIntent || hasStageVerb) {
    let stageIdx = null;
    if (/(bước 1|giai đoạn 1|yêu cầu|phân tích|\bba\b)/i.test(lower) && hasStageVerb) stageIdx = 0;
    else if (/(bước 2|giai đoạn 2|kế hoạch|kiến trúc|sprint)/i.test(lower)) stageIdx = 1;
    else if (/(bước 3|giai đoạn 3|xây dựng|lập trình|\bcode\b)/i.test(lower) && hasStageVerb) stageIdx = 2;
    else if (/(bước 4|giai đoạn 4|kiểm thử|\bqa\b|test)/i.test(lower)) stageIdx = 3;
    else if (/(bước 5|giai đoạn 5|phân phối|đóng gói|release|xuất bản)/i.test(lower)) stageIdx = 4;
    else if (/(bước 6|giai đoạn 6)/i.test(lower)) stageIdx = 5;

    if (stageIdx !== null) {
      actions.jumpToStage?.(stageIdx);
      executedSteps.push(`Chuyển quy trình sang giai đoạn ${stageIdx + 1}/6`);
      targetDeptIdx = stageIdx;
    }
  }

  // 3. Warranty Ticket & Hotfix Execution
  if (!isCreateIntent && /(ticket|báo lỗi|vá lỗi|hotfix|kích hoạt bảo hành|xử lý bảo hành)/i.test(lower)) {
    const tk = actions.triggerWarranty?.();
    executedSteps.push(`Kích hoạt xử lý bảo hành ${tk?.id || ''} & vá lỗi Hotfix ${tk?.version || ''}`.trim());
    targetDeptIdx = 5;
  }

  // 4. Simulation Speed & Pause/Resume
  if (/(4x|tốc độ 4|tối đa|chạy nhanh|nhanh nhất|tăng tốc)/i.test(lower)) {
    actions.setSpeed?.(4);
    executedSteps.push('Đặt tốc độ vận hành 4x');
  } else if (/(2x|tốc độ 2)/i.test(lower)) {
    actions.setSpeed?.(2);
    executedSteps.push('Đặt tốc độ vận hành 2x');
  } else if (/(1x|tốc độ 1|tốc độ chuẩn)/i.test(lower)) {
    actions.setSpeed?.(1);
    executedSteps.push('Đặt tốc độ vận hành 1x');
  }

  if (/(tạm dừng|ngưng|dừng lại)/i.test(lower)) {
    actions.setPaused?.(true);
    executedSteps.push('Tạm dừng tiến trình mô phỏng');
  } else if (/(tiếp tục|chạy tiếp|khởi chạy lại)/i.test(lower)) {
    actions.setPaused?.(false);
    executedSteps.push('Tiếp tục chạy mô phỏng');
  }

  // 5. Alert Mode Control
  if (/(tắt cảnh báo|hết sự cố|trở lại bình thường|bình thường hóa)/i.test(lower)) {
    actions.setAlertMode?.(false);
    executedSteps.push('Khôi phục trạng thái SYSTEM HEALTHY');
  } else if (/(bật cảnh báo|cảnh báo p1|báo động|mô phỏng sự cố)/i.test(lower)) {
    actions.setAlertMode?.(true);
    executedSteps.push('Kích hoạt trạng thái CẢNH BÁO P1 toàn tường LED');
  }

  // 6. Room Lighting (Day / Night)
  if (/(ban đêm|tắt đèn|chế độ đêm|ánh sáng đêm)/i.test(lower)) {
    actions.setNightMode?.(true);
    executedSteps.push('Chuyển phòng điều hành sang ánh sáng Ban đêm');
  } else if (/(ban ngày|bật đèn|chế độ ngày|sáng lên)/i.test(lower)) {
    actions.setNightMode?.(false);
    executedSteps.push('Chuyển phòng điều hành sang ánh sáng Ban ngày');
  }

  // 7. Flycam Patrol POV
  if (/(tắt flycam|thoát flycam|dừng flycam)/i.test(lower)) {
    actions.setFlycam?.(false);
    executedSteps.push('Thoát góc nhìn Flycam về điều khiển tự do');
  } else if (/(flycam|tuần tra|drone)/i.test(lower)) {
    actions.setFlycam?.(true);
    executedSteps.push('Bật góc nhìn trực tiếp từ Flycam tuần tra');
  }

  // 8. YouTube Mini Entertainment
  if (/(tắt youtube|đóng youtube|tắt nhạc)/i.test(lower)) {
    actions.closeYoutube?.();
    executedSteps.push('Đóng trình phát YouTube Mini');
  } else if (/(youtube|nghe nhạc|bật nhạc|lofi|giải trí|synthwave|piano)/i.test(lower)) {
    const customUrl = extractYoutubeInput(prompt);
    let presetOrUrl = customUrl;
    if (!presetOrUrl) {
      if (lower.includes('synthwave')) presetOrUrl = '4xDzrJKXOOY';
      else if (lower.includes('piano')) presetOrUrl = 'lCOF9LN_Zxs';
      else if (lower.includes('thiên nhiên')) presetOrUrl = 'BHACKCNDMW8';
      else presetOrUrl = 'jfKfPfyJRdk';
    }
    actions.openYoutube?.(presetOrUrl);
    executedSteps.push('Mở trình phát giải trí YouTube Mini');
  }

  // 9. Camera Presets (only if Flycam wasn't explicitly turned on in same prompt)
  if (!/(flycam|tuần tra|drone)/i.test(lower) || /(tắt flycam|thoát flycam)/i.test(lower)) {
    if (/(gọi leader|gọi mrt|leader mrt|báo cáo tổng thể|xem mrt)/i.test(lower)) {
      actions.applyPreset?.('mrt');
      executedSteps.push('Đưa camera tới Leader MRT & mở báo cáo');
    } else if (/(màn hình led|tường led|xem led)/i.test(lower)) {
      actions.applyPreset?.('led');
      executedSteps.push('Đưa camera tới tường LED MRT SOFT HUB');
    } else if (/(toàn cảnh|quay lại phòng)/i.test(lower)) {
      actions.applyPreset?.('overview');
      executedSteps.push('Đưa camera về góc nhìn Toàn cảnh');
    } else if (/(bàn dev|nhân viên|phòng ban)/i.test(lower)) {
      actions.applyPreset?.('devs');
      executedSteps.push('Đưa camera tới khu vực Bàn Dev');
    } else if (/(trên cao|từ trên)/i.test(lower)) {
      actions.applyPreset?.('top');
      executedSteps.push('Đưa camera lên góc nhìn Trên cao');
    }
  }

  // 9b. CIT Voice Studio Control
  if (/(tắt giọng nói|tắt cit voice|im lặng|ngừng đọc)/i.test(lower)) {
    actions.setVoiceEnabled?.(false);
    executedSteps.push('Tắt tự động đọc giọng nói AI');
  } else if (/(bật giọng nói|kết nối cit voice|mở cit voice|bật cit voice|khởi động giọng nói)/i.test(lower)) {
    actions.openVoice?.(true);
    executedSteps.push('Mở & kết nối CIT Voice Studio');
  }

  // 9c. Progress & Report Screen Control
  if (/(đóng báo cáo|tắt báo cáo|ẩn báo cáo)/i.test(lower)) {
    actions.toggleReport?.(false);
    executedSteps.push('Đóng màn hình Báo cáo Tiến độ');
  } else if (/(mở báo cáo|màn hình báo cáo|màn hình tiến độ|xem tiến độ|bảng báo cáo)/i.test(lower)) {
    actions.toggleReport?.(true);
    executedSteps.push('Mở màn hình Báo cáo Tiến độ');
  }

  // 10. Always dispatch & execute via Leader MRT (highest authority chain)
  const mrtResult = actions.dispatchViaMrt?.(prompt, executedSteps, targetDeptIdx);
  if (executedSteps.length === 0) {
    executedSteps.push('Truyền lệnh trực tiếp qua Leader MRT tới bộ phận đang vận hành');
  }

  return {
    id: `cmd-${++cmdCounter}`,
    timeStr: formatTime(),
    prompt,
    executedSteps,
    mrtReply:
      mrtResult?.text ||
      `Leader MRT đã tiếp nhận & thực thi lệnh tối cao: "${prompt}".`,
  };
}
