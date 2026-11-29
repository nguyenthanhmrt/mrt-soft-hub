// Hệ thống file ảo trong bộ nhớ (lưu vào localStorage) để "Xưởng Thật" chạy ngay trong trình duyệt.
import { posix as P } from './path.js';

const KEY = 'mrt_webfs_v1';
const files = new Map(); // path -> string
const dirs = new Set(['/']);
let saveTimer = null;

function norm(p) { return P.resolve('/', String(p)); }

function load() {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(KEY) : null;
    if (!raw) return;
    const d = JSON.parse(raw);
    for (const [k, v] of Object.entries(d.files || {})) files.set(k, v);
    for (const k of d.dirs || []) dirs.add(k);
  } catch { /* ignore */ }
}
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ files: Object.fromEntries(files), dirs: [...dirs] }));
    } catch { /* quota — bỏ qua, dữ liệu vẫn còn trong phiên */ }
  }, 300);
}
load();

// Hub và Studio là hai tài liệu riêng dùng chung localStorage: nạp lại trước khi đọc, ghi ngay sau khi xử lý.
export function reload() { files.clear(); dirs.clear(); dirs.add('/'); load(); }
export function flush() { clearTimeout(saveTimer); try { localStorage.setItem(KEY, JSON.stringify({ files: Object.fromEntries(files), dirs: [...dirs] })); } catch { /* quota */ } }

function enoent(p) {
  const e = new Error(`ENOENT: no such file or directory, '${p}'`);
  e.code = 'ENOENT';
  return e;
}
function mkdirp(p) {
  let cur = '';
  for (const part of norm(p).split('/').filter(Boolean)) {
    cur += '/' + part;
    dirs.add(cur);
  }
}
const isDir = (p) => dirs.has(p);
const dirent = (name, dir) => ({ name, isDirectory: () => dir, isFile: () => !dir });

export async function access(p) {
  const n = norm(p);
  if (files.has(n) || dirs.has(n)) return;
  throw enoent(p);
}
export async function mkdir(p) { mkdirp(p); save(); }
export async function writeFile(p, data) {
  const n = norm(p);
  mkdirp(P.dirname(n));
  files.set(n, typeof data === 'string' ? data : String(data ?? ''));
  save();
}
export async function appendFile(p, data) {
  const n = norm(p);
  mkdirp(P.dirname(n));
  files.set(n, (files.get(n) || '') + String(data ?? ''));
  save();
}
export async function readFile(p, enc) {
  const n = norm(p);
  if (!files.has(n)) throw enoent(p);
  const s = files.get(n);
  return enc ? s : new TextEncoder().encode(s);
}
export async function readdir(p, opts) {
  const n = norm(p);
  if (!isDir(n)) throw enoent(p);
  const prefix = n === '/' ? '/' : n + '/';
  const seen = new Map();
  for (const f of files.keys()) if (f.startsWith(prefix)) { const r = f.slice(prefix.length).split('/'); seen.set(r[0], r.length > 1); }
  for (const d of dirs) if (d.startsWith(prefix) && d !== n) { const r = d.slice(prefix.length).split('/'); if (!seen.has(r[0])) seen.set(r[0], true); else if (r.length > 1) seen.set(r[0], true); }
  const names = [...seen.keys()].sort();
  return opts?.withFileTypes ? names.map((nm) => dirent(nm, seen.get(nm))) : names;
}
export async function stat(p) {
  const n = norm(p);
  if (files.has(n)) return { isFile: () => true, isDirectory: () => false, size: files.get(n).length, mtimeMs: Date.now(), mtime: new Date() };
  if (dirs.has(n)) return { isFile: () => false, isDirectory: () => true, size: 0, mtimeMs: Date.now(), mtime: new Date() };
  throw enoent(p);
}
export async function rm(p, opts = {}) {
  const n = norm(p);
  const exists = files.has(n) || dirs.has(n);
  if (!exists) { if (opts.force) return; throw enoent(p); }
  files.delete(n);
  const prefix = n + '/';
  for (const f of [...files.keys()]) if (f.startsWith(prefix)) files.delete(f);
  for (const d of [...dirs]) if (d === n || d.startsWith(prefix)) dirs.delete(d);
  save();
}
export async function copyFile(src, dest) {
  const s = norm(src);
  if (!files.has(s)) throw enoent(src);
  await writeFile(dest, files.get(s));
}
export async function cp(src, dest) {
  const s = norm(src), d = norm(dest), prefix = s + '/';
  mkdirp(d);
  for (const [k, v] of [...files]) {
    if (k === s) files.set(d, v);
    else if (k.startsWith(prefix)) { const t = d + '/' + k.slice(prefix.length); mkdirp(P.dirname(t)); files.set(t, v); }
  }
  save();
}

export function resetWebFs() { files.clear(); dirs.clear(); dirs.add('/'); try { localStorage.removeItem(KEY); } catch { /* ignore */ } }

export default { access, mkdir, writeFile, appendFile, readFile, readdir, stat, rm, copyFile, cp };
