// Trình duyệt không chạy được công cụ hệ thống (git, gradle, dotnet…): luôn báo "không có".
function unavailable(cmd) {
  const e = new Error(`Không thể chạy "${cmd}" trong trình duyệt — bản web chỉ tạo mã nguồn & giao diện.`);
  e.code = 'ENOENT';
  return e;
}
export function execFile(cmd, args, opts, cb) {
  const done = typeof opts === 'function' ? opts : cb;
  setTimeout(() => done?.(unavailable(cmd), { stdout: '', stderr: '' }), 0);
  return { on() {}, kill() {} };
}
export function spawn(cmd) {
  const handlers = {};
  setTimeout(() => handlers.error?.(unavailable(cmd)), 0);
  return { pid: 0, on(ev, fn) { handlers[ev] = fn; return this; }, unref() {}, kill() {}, stdout: null, stderr: null };
}
export default { execFile, spawn };
