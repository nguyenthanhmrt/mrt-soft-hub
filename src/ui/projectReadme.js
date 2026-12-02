// README cho file .ZIP project — hàm thuần, không phụ thuộc DOM, để test được
// bằng Node. Mọi số liệu đều lấy từ kết quả đo/gọi thật truyền vào, không hardcode.

/**
 * @param {object} opts
 * @param {string} opts.name Tên dự án
 * @param {string} opts.description Mô tả yêu cầu
 * @param {string[]} opts.platforms Nền tảng
 * @param {number} opts.warrantyMonths Tháng bảo hành SLA
 * @param {string} opts.workerPreviewUrl Link xem trước công khai (Worker/R2) — '' nếu chưa có
 * @param {object|null} opts.qa Báo cáo kiểm thử thật (state.qaReport) — null nếu chưa có
 * @param {object|null} opts.factoryQuota { used, limit, fromCache } — null nếu không sinh bằng Worker
 */
export function buildProjectReadme({
  name,
  description = '',
  platforms = [],
  warrantyMonths = 24,
  workerPreviewUrl = '',
  qa = null,
  factoryQuota = null,
} = {}) {
  const title = String(name || 'MRT Project').trim();
  const lines = [
    `# ${title} — MRT SOFT HUB`,
    '',
    `Mô tả: ${description || title}`,
    `Nền tảng: ${(platforms || []).join(', ') || 'web'}`,
    `Bảo hành SLA: ${warrantyMonths || 24} tháng`,
    '',
    '## Cách chạy bản Web',
    '- Mở file index.html bằng trình duyệt (chạy offline được).',
  ];
  if (workerPreviewUrl) lines.push(`- Bản xem trước công khai: ${workerPreviewUrl}`);
  if (factoryQuota && typeof factoryQuota.used === 'number') {
    lines.push(
      `- Quota MRT Factory hôm nay: ${factoryQuota.used}/${factoryQuota.limit || 5}${factoryQuota.fromCache ? ' (số lượt cuối đã biết trong ngày — lần này dùng bản cache, không tốn lượt mới)' : ''}`
    );
  }
  lines.push(
    '',
    '## Kiểm thử thật (đo được lúc build)',
    qa
      ? `- ${qa.files} file • ${(qa.bytes / 1024).toFixed(1)} KB • Cú pháp JS: ${qa.syntaxOk ? 'OK' : 'LỖI'} • Lỗi console khi chạy preview: ${qa.consoleMeasured ? `${qa.consoleErrors.length} lỗi` : 'chưa đo được'} • Nguồn code: ${qa.aiGenerated ? `AI thật (${qa.model})` : 'Giao diện mẫu'}`
      : '- Chưa có kết quả kiểm thử.',
    '',
    '## Lưu ý',
    '- File .APK/.EXE thật cần build qua Cloud Build (GitHub Actions) hoặc chạy hub trên máy Windows — bản Web này không tự biên dịch nhị phân.',
    ''
  );
  return lines.join('\n');
}
