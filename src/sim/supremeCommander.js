import { tr, isEnglish } from '../ui/i18n.js';

export const SUPREME_QUICK_PROMPTS_VI = [
  'Tạo phần mềm Android và Windows quản lý kho thông minh, bảo hành 24 tháng',
  'Chuyển sang bước Xây dựng và tăng tốc 4x',
  'Kích hoạt ticket bảo hành và vá lỗi Hotfix ngay',
  'Bật chế độ Ban đêm và khởi động Flycam tuần tra',
  'Gọi Leader MRT báo cáo tổng thể dự án',
  'Bật nhạc YouTube Lofi giải trí cho cả văn phòng',
];

export const SUPREME_QUICK_PROMPTS_EN = [
  'Build Android and Windows smart inventory app with 24 month warranty',
  'Switch to Build stage and set speed 4x',
  'Trigger warranty ticket and ship Hotfix patch now',
  'Enable Night mode and launch Flycam patrol',
  'Call Leader MRT for full executive report',
  'Play YouTube Lofi music for the office',
];

export const SUPREME_QUICK_PROMPTS = SUPREME_QUICK_PROMPTS_VI;

export function getSupremeQuickPrompts() {
  return isEnglish() ? SUPREME_QUICK_PROMPTS_EN : SUPREME_QUICK_PROMPTS_VI;
}

function formatTime(date = new Date()) {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

function extractPlatforms(lower) {
  const plats = [];
  if (lower.includes('android') || lower.includes('apk') || lower.includes('aab') || lower.includes('di động') || lower.includes('mobile')) {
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
  const m = raw.match(/(\d{1,2})\s*(?:tháng|months?|m\b)/i);
  if (m) {
    const val = Number(m[1]);
    if (val >= 6 && val <= 60) return val;
  }
  return 24;
}

function deriveProjectName(raw) {
  let clean = raw
    .replace(/(yêu cầu|tạo|làm|xây dựng|phát triển|khởi tạo|thiết kế|viết|build|create|make|develop|launch|new)\s*(dự án|phần mềm|app|ứng dụng|hệ thống|project|software|application)?/gi, ' ')
    .replace(/(?:^|[\s,.;:]+)(?:android|windows|web|ios|đa nền tảng)(?=$|[\s,.;:]+)/gi, ' ')
    .replace(/(?:bảo hành\s*\d+\s*tháng|with\s*\d+\s*months?\s*(?:warranty|sla))/gi, ' ')
    .replace(/(?:^|[\s,.;:]+)(?:và|cho|bằng|với|mới|ngay|and|for|with|new|now)(?=$|[\s,.;:]+)/gi, ' ')
    .replace(/[,.;:]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  clean = clean.replace(/^(?:và|cho|bằng|với|mới|ngay|and|for|with|new|now)\s+/i, '').trim();

  if (clean.length < 4) {
    return tr('Dự Án Phần Mềm Tối Cao', 'Executive Software Project');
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
 * Parses a Vietnamese or English executive command prompt and executes real hub actions.
 */
export function executeSupremePrompt(rawPrompt, actions) {
  const prompt = (rawPrompt || '').trim();
  if (!prompt) return null;

  const lower = prompt.toLowerCase();
  const executedSteps = [];
  let targetDeptIdx = null;

  const isCreateIntent =
    /(tạo|khởi tạo|phát triển|xây dựng phần mềm|làm phần mềm|làm app|tạo app|dự án mới|yêu cầu làm|yêu cầu tạo|viết phần mềm|viết app|build phần mềm|build app|tạo mới|create|build app|build .* app|develop|new project|make an? app)/i.test(lower);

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
    executedSteps.push(
      tr(
        `Khởi chạy dự án "${name}" (${platforms.map((p) => p.toUpperCase()).join(' + ')}, bảo hành ${warrantyMonths} tháng)`,
        `Launched "${name}" (${platforms.map((p) => p.toUpperCase()).join(' + ')}, ${warrantyMonths}M warranty)`
      )
    );
    targetDeptIdx = 0;
  }

  const hasStageVerb = /(chuyển|nhảy|sang bước|sang giai đoạn|tới bước|bước \d|giai đoạn \d|mở bước|switch|jump|stage|step)/i.test(lower);
  if (!isCreateIntent || hasStageVerb) {
    let stageIdx = null;
    if (/(bước 1|giai đoạn 1|yêu cầu|phân tích|\bba\b|intake|stage 1|step 1)/i.test(lower) && hasStageVerb) stageIdx = 0;
    else if (/(bước 2|giai đoạn 2|kế hoạch|kiến trúc|sprint|planning|stage 2|step 2)/i.test(lower)) stageIdx = 1;
    else if (/(bước 3|giai đoạn 3|xây dựng|lập trình|\bcode\b|build stage|stage 3|step 3)/i.test(lower) && hasStageVerb) stageIdx = 2;
    else if (/(bước 4|giai đoạn 4|kiểm thử|\bqa\b|test|stage 4|step 4)/i.test(lower)) stageIdx = 3;
    else if (/(bước 5|giai đoạn 5|phân phối|đóng gói|release|xuất bản|stage 5|step 5)/i.test(lower)) stageIdx = 4;
    else if (/(bước 6|giai đoạn 6|stage 6|step 6|warranty)/i.test(lower)) stageIdx = 5;

    if (stageIdx !== null) {
      actions.jumpToStage?.(stageIdx);
      executedSteps.push(tr(`Chuyển quy trình sang giai đoạn ${stageIdx + 1}/6`, `Switched pipeline to Stage ${stageIdx + 1}/6`));
      targetDeptIdx = stageIdx;
    }
  }

  if (!isCreateIntent && /(ticket|báo lỗi|vá lỗi|hotfix|kích hoạt bảo hành|xử lý bảo hành|warranty)/i.test(lower)) {
    const tk = actions.triggerWarranty?.();
    executedSteps.push(
      tr(
        `Kích hoạt xử lý bảo hành ${tk?.id || ''} & vá lỗi Hotfix ${tk?.version || ''}`.trim(),
        `Triggered warranty ticket ${tk?.id || ''} & Hotfix ${tk?.version || ''}`.trim()
      )
    );
    targetDeptIdx = 5;
  }

  if (/(4x|tốc độ 4|tối đa|chạy nhanh|nhanh nhất|tăng tốc|speed 4|fastest)/i.test(lower)) {
    actions.setSpeed?.(4);
    executedSteps.push(tr('Đặt tốc độ vận hành 4x', 'Set simulation speed to 4x'));
  } else if (/(2x|tốc độ 2|speed 2)/i.test(lower)) {
    actions.setSpeed?.(2);
    executedSteps.push(tr('Đặt tốc độ vận hành 2x', 'Set simulation speed to 2x'));
  } else if (/(1x|tốc độ 1|tốc độ chuẩn|speed 1|normal speed)/i.test(lower)) {
    actions.setSpeed?.(1);
    executedSteps.push(tr('Đặt tốc độ vận hành 1x', 'Set simulation speed to 1x'));
  }

  if (/(tạm dừng|ngưng|dừng lại|pause|freeze)/i.test(lower)) {
    actions.setPaused?.(true);
    executedSteps.push(tr('Tạm dừng tiến trình mô phỏng', 'Paused pipeline simulation'));
  } else if (/(tiếp tục|chạy tiếp|khởi chạy lại|resume|unpause)/i.test(lower)) {
    actions.setPaused?.(false);
    executedSteps.push(tr('Tiếp tục chạy mô phỏng', 'Resumed pipeline simulation'));
  }

  if (/(tắt cảnh báo|hết sự cố|trở lại bình thường|bình thường hóa|clear alert|normal mode|healthy)/i.test(lower)) {
    actions.setAlertMode?.(false);
    executedSteps.push(tr('Khôi phục trạng thái SYSTEM HEALTHY', 'Restored SYSTEM HEALTHY status'));
  } else if (/(bật cảnh báo|cảnh báo p1|báo động|mô phỏng sự cố|trigger alert|alert p1)/i.test(lower)) {
    actions.setAlertMode?.(true);
    executedSteps.push(tr('Kích hoạt trạng thái CẢNH BÁO P1 toàn tường LED', 'Activated P1 ALERT across LED wall'));
  }

  if (/(ban đêm|tắt đèn|chế độ đêm|ánh sáng đêm|night mode|dark mode|lights off)/i.test(lower)) {
    actions.setNightMode?.(true);
    executedSteps.push(tr('Chuyển phòng điều hành sang ánh sáng Ban đêm', 'Switched room lighting to Night Mode'));
  } else if (/(ban ngày|bật đèn|chế độ ngày|sáng lên|day mode|lights on)/i.test(lower)) {
    actions.setNightMode?.(false);
    executedSteps.push(tr('Chuyển phòng điều hành sang ánh sáng Ban ngày', 'Switched room lighting to Day Mode'));
  }

  if (/(tắt flycam|thoát flycam|dừng flycam|stop flycam|exit flycam)/i.test(lower)) {
    actions.setFlycam?.(false);
    executedSteps.push(tr('Thoát góc nhìn Flycam về điều khiển tự do', 'Exited Flycam POV'));
  } else if (/(flycam|tuần tra|drone|patrol)/i.test(lower)) {
    actions.setFlycam?.(true);
    executedSteps.push(tr('Bật góc nhìn trực tiếp từ Flycam tuần tra', 'Activated Flycam Patrol POV'));
  }

  if (/(tắt youtube|đóng youtube|tắt nhạc|close youtube|stop music)/i.test(lower)) {
    actions.closeYoutube?.();
    executedSteps.push(tr('Đóng trình phát YouTube Mini', 'Closed YouTube Mini player'));
  } else if (/(youtube|nghe nhạc|bật nhạc|lofi|giải trí|synthwave|piano|play music|music)/i.test(lower)) {
    const customUrl = extractYoutubeInput(prompt);
    let presetOrUrl = customUrl;
    if (!presetOrUrl) {
      if (lower.includes('synthwave')) presetOrUrl = '4xDzrJKXOOY';
      else if (lower.includes('piano')) presetOrUrl = 'lCOF9LN_Zxs';
      else if (lower.includes('thiên nhiên') || lower.includes('nature')) presetOrUrl = 'BHACKCNDMW8';
      else presetOrUrl = 'jfKfPfyJRdk';
    }
    actions.openYoutube?.(presetOrUrl);
    executedSteps.push(tr('Mở trình phát giải trí YouTube Mini', 'Opened YouTube Mini player'));
  }

  if (!/(flycam|tuần tra|drone|patrol)/i.test(lower) || /(tắt flycam|thoát flycam|stop flycam|exit flycam)/i.test(lower)) {
    if (/(gọi leader|gọi mrt|leader mrt|báo cáo tổng thể|xem mrt|call leader|executive report)/i.test(lower)) {
      actions.applyPreset?.('mrt');
      executedSteps.push(tr('Đưa camera tới Leader MRT & mở báo cáo', 'Focused camera on Leader MRT'));
    } else if (/(màn hình led|tường led|xem led|led wall)/i.test(lower)) {
      actions.applyPreset?.('led');
      executedSteps.push(tr('Đưa camera tới tường LED MRT SOFT HUB', 'Focused camera on LED Wall'));
    } else if (/(toàn cảnh|quay lại phòng|overview)/i.test(lower)) {
      actions.applyPreset?.('overview');
      executedSteps.push(tr('Đưa camera về góc nhìn Toàn cảnh', 'Switched to Overview camera'));
    } else if (/(bàn dev|nhân viên|phòng ban|dev desks)/i.test(lower)) {
      actions.applyPreset?.('devs');
      executedSteps.push(tr('Đưa camera tới khu vực Bàn Dev', 'Focused on Dev Desks'));
    } else if (/(trên cao|từ trên|top view)/i.test(lower)) {
      actions.applyPreset?.('top');
      executedSteps.push(tr('Đưa camera lên góc nhìn Trên cao', 'Switched to Top View camera'));
    }
  }

  if (/(tắt giọng nói|tắt cit voice|im lặng|ngừng đọc|mute voice|stop voice)/i.test(lower)) {
    actions.setVoiceEnabled?.(false);
    executedSteps.push(tr('Tắt tự động đọc giọng nói AI', 'Disabled auto AI voice narration'));
  } else if (/(bật giọng nói|kết nối cit voice|mở cit voice|bật cit voice|khởi động giọng nói|enable voice|open voice)/i.test(lower)) {
    actions.openVoice?.(true);
    executedSteps.push(tr('Mở & kết nối bảng Giọng nói AI', 'Opened AI Voice panel'));
  }

  if (/(đóng báo cáo|tắt báo cáo|ẩn báo cáo|close report|hide report)/i.test(lower)) {
    actions.toggleReport?.(false);
    executedSteps.push(tr('Đóng màn hình Báo cáo Tiến độ', 'Closed Live Report window'));
  } else if (/(mở báo cáo|màn hình báo cáo|màn hình tiến độ|xem tiến độ|bảng báo cáo|open report|show report)/i.test(lower)) {
    actions.toggleReport?.(true);
    executedSteps.push(tr('Mở màn hình Báo cáo Tiến độ', 'Opened Live Report window'));
  }

  const mrtResult = actions.dispatchViaMrt?.(prompt, executedSteps, targetDeptIdx);
  if (executedSteps.length === 0) {
    executedSteps.push(
      tr(
        'Truyền lệnh trực tiếp qua Leader MRT tới bộ phận đang vận hành',
        'Dispatched directive via Leader MRT to active department'
      )
    );
  }

  return {
    id: `cmd-${++cmdCounter}`,
    timeStr: formatTime(),
    prompt,
    executedSteps,
    mrtReply:
      mrtResult?.text ||
      tr(
        `Leader MRT đã tiếp nhận & thực thi lệnh tối cao: "${prompt}".`,
        `Leader MRT executed executive directive: "${prompt}".`
      ),
  };
}
