// Bản rút gọn của node:path (posix) cho trình duyệt.
function normalizeArr(parts) {
  const out = [];
  for (const p of parts) {
    if (!p || p === '.') continue;
    if (p === '..') out.pop();
    else out.push(p);
  }
  return out;
}

const posix = {
  sep: '/',
  resolve(...args) {
    let resolved = '';
    for (let i = args.length - 1; i >= 0; i--) {
      const a = String(args[i] ?? '').replace(/\\/g, '/');
      if (!a) continue;
      resolved = a + (resolved ? '/' + resolved : '');
      if (a.startsWith('/')) break;
    }
    if (!resolved.startsWith('/')) resolved = '/' + resolved;
    return '/' + normalizeArr(resolved.split('/')).join('/');
  },
  join(...args) {
    const j = args.filter((a) => a !== '' && a != null).map((a) => String(a).replace(/\\/g, '/')).join('/');
    if (!j) return '.';
    const abs = j.startsWith('/');
    const n = normalizeArr(j.split('/')).join('/');
    return (abs ? '/' : '') + n || (abs ? '/' : '.');
  },
  dirname(p) {
    const s = String(p).replace(/\\/g, '/').replace(/\/+$/, '');
    const i = s.lastIndexOf('/');
    if (i < 0) return '.';
    return i === 0 ? '/' : s.slice(0, i);
  },
  basename(p, ext) {
    let b = String(p).replace(/\\/g, '/').replace(/\/+$/, '').split('/').pop() || '';
    if (ext && b.endsWith(ext)) b = b.slice(0, -ext.length);
    return b;
  },
  extname(p) {
    const b = posix.basename(p);
    const i = b.lastIndexOf('.');
    return i <= 0 ? '' : b.slice(i);
  },
  isAbsolute: (p) => String(p).startsWith('/'),
  relative(from, to) {
    const a = posix.resolve(from).split('/').filter(Boolean);
    const b = posix.resolve(to).split('/').filter(Boolean);
    while (a.length && b.length && a[0] === b[0]) { a.shift(); b.shift(); }
    return [...a.map(() => '..'), ...b].join('/');
  },
};
posix.posix = posix;

export { posix };
export const { sep, resolve, join, dirname, basename, extname, isAbsolute, relative } = posix;
export default posix;
