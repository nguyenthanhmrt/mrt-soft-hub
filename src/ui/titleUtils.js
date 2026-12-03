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

// Đường xem trước /preview/<slug>/ chỉ có máy chủ thật (PC Local / Tunnel)
// mới phục vụ được. Trên web tĩnh, iframe KHÔNG đi qua Web Engine (chỉ
// fetch() mới được chặn lại) nên đường này mở ra trang 404 của GitHub Pages.
// Hàm thuần (không chạm DOM) để test được trong Node: gọi với
// isStaticHost = true khi trang đang chạy trên web tĩnh (Web Engine).
export function isUnreachablePreviewUrl(url, isStaticHost = false) {
  if (!url || !isStaticHost) return false;
  const raw = String(url);
  // URL tuyệt đối khác origin (VD link xem trước công khai của Worker) vẫn mở được.
  if (/^https?:\/\//i.test(raw)) {
    try {
      if (new URL(raw).origin !== globalThis.location?.origin) return false;
    } catch {
      return false;
    }
  }
  let p = raw;
  try {
    p = new URL(raw, 'https://x.invalid/').pathname;
  } catch {
    // Giữ nguyên chuỗi gốc.
  }
  return /(^|\/)preview\/[^/]+\/?$/.test(p);
}
