// Mô tả kết quả build — hàm thuần, không phụ thuộc DOM, để test được bằng Node.
// Phân biệt rõ 3 trạng thái: build lỗi / chỉ có mã nguồn + bản Web (không nhị phân)
// / đã biên dịch được file nhị phân thật (.APK/.EXE).

/** true khi outputs chứa ít nhất một file nhị phân thật đã biên dịch xong. */
export function hasRealBinary(outputs) {
  return (outputs || []).some(
    (o) => o && o.status === 'BUILT' && !o.isBrowserBuilt && (o.platform === 'android' || o.platform === 'windows')
  );
}

/**
 * Trả về { badge, summary, voice } cho toast hoàn tất build.
 * - ok=false: build lỗi.
 * - ok=true + có nhị phân thật: BUILD HOÀN TẤT.
 * - ok=true + không nhị phân: chỉ mã nguồn & bản Web sẵn sàng (không được ghi BUILD HOÀN TẤT).
 */
export function describeBuildResult(buildResult, projectName) {
  const ok = Boolean(buildResult?.ok);
  const outputs = buildResult?.outputs || [];
  const binaryBuilt = hasRealBinary(outputs);
  const name = projectName || buildResult?.meta?.name || buildResult?.slug || '';
  if (!ok) {
    return {
      badge: '⚠ BUILD CÓ LỖI',
      summary: buildResult?.error || 'Quá trình build gặp cảnh báo/lỗi. Mở Xưởng Thật để xem chi tiết log.',
      voice: `Build ${name} gặp lỗi. Sếp mở Xưởng Thật để xem chi tiết.`,
      binaryBuilt,
    };
  }
  if (binaryBuilt) {
    return {
      badge: '✅ BUILD HOÀN TẤT',
      summary: `Đã đóng gói xong tại ${buildResult.projectDir}. Chọn nền tảng bên dưới để chạy test hoặc copy đường dẫn:`,
      voice: `Đã build hoàn tất phần mềm ${name}. Sếp có thể bấm chạy test hoặc mở đường dẫn ngay trên màn hình.`,
      binaryBuilt,
    };
  }
  return {
    badge: '📦 MÃ NGUỒN & BẢN WEB SẴN SÀNG',
    summary:
      'Bản Web & mã nguồn đã sẵn sàng — CHƯA có file .APK/.EXE. Để có file nhị phân thật, dùng Cloud Build (cần bật GitHub trong Cài đặt) hoặc chạy hub trên máy Windows.',
    voice: `Mã nguồn và bản Web của ${name} đã sẵn sàng. File APK, EXE thật cần Cloud Build hoặc chạy trên máy Windows.`,
    binaryBuilt,
  };
}
