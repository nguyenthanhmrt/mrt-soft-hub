// Tiêu đề header: tên dự án + hậu tố nền tảng, không lặp hậu tố khi tên dự án
// đã chứa sẵn (ví dụ "SmartPOS (Android + Windows)").

/** @param {string} name Tên dự án (có thể đã chứa hậu tố nền tảng) */
export function formatHeaderProjectName(name, platformLabels = []) {
  const clean = String(name || '').trim();
  const labels = (platformLabels || []).filter(Boolean);
  if (!labels.length) return clean;
  const suffix = `(${labels.join(' + ')})`;
  if (clean.includes(suffix)) return clean;
  return `${clean} ${suffix}`;
}
