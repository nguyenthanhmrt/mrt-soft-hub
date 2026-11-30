// Kiểm tra bản dịch: node site-src/i18n/validate.mjs <lang>
import fs from 'node:fs';
import path from 'node:path';
const dir = path.resolve(process.cwd(), 'site-src/i18n');
const lang = process.argv[2];
if (!lang) { console.error('usage: node site-src/i18n/validate.mjs <lang>'); process.exit(2); }
const load = (f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
let errors = 0;
const err = (m) => { errors++; if (errors <= 40) console.log('ERR', m); };
const tags = (s) => (String(s).match(/<\/?[a-z][^>]*>|&[a-z#0-9]+;/gi) || []).map((x) => x.toLowerCase()).sort().join('|');
const toks = (s) => (String(s).match(/\{[A-Z]+\}|\*\*|https?:\/\/\S+|\/[a-z0-9\-]+\.html(?:#[\w-]+)?|\/mrt-soft-hub\//g) || []).sort().join('|');

// 1) pages
const srcP = load('source.pages.en.json'), outP = load(`${lang}.pages.json`);
for (const k of Object.keys(srcP)) {
  if (!(k in outP)) { err(`pages: thiếu khóa "${k.slice(0, 60)}"`); continue; }
  if (typeof outP[k] !== 'string' || !outP[k].trim()) err(`pages: rỗng "${k.slice(0, 60)}"`);
  else if (tags(k) !== tags(outP[k])) err(`pages: thẻ HTML/entity không khớp\n   EN: ${k}\n   ${lang.toUpperCase()}: ${outP[k]}`);
}
for (const k of Object.keys(outP)) if (!(k in srcP)) err(`pages: khóa thừa "${k.slice(0, 60)}"`);
// 2) js bundle
const srcJ = load('en.js.json'), outJ = load(`${lang}.js.json`);
const walk = (a, b, p) => {
  if (typeof a === 'string') { if (typeof b !== 'string' || !b.trim()) err(`js: thiếu/rỗng ${p}`); else if (toks(a) !== toks(b)) err(`js: token (placeholder/link/**) không khớp tại ${p}\n   EN: ${a}\n   ${lang.toUpperCase()}: ${b}`); return; }
  if (Array.isArray(a)) { if (!Array.isArray(b)) return err(`js: ${p} phải là mảng`); a.forEach((x, i) => walk(x, b[i], `${p}[${i}]`)); return; }
  if (a && typeof a === 'object') { if (!b || typeof b !== 'object') return err(`js: ${p} phải là object`); for (const k of Object.keys(a)) { if (k === 'keys' && Array.isArray(a[k])) { if (!Array.isArray(b[k]) || b[k].length < 4) err(`js: ${p}.keys cần >= 4 từ khóa`); continue; } if (k === 'lang') { if (b.lang !== lang) err(`js: lang phải là "${lang}"`); continue; } if (k === 'sys' || k === 'loc' || k === 'updEnd') { if (typeof b[k] !== 'string' || !b[k]) err(`js: thiếu ${p}.${k}`); continue; } if (!(k in b)) err(`js: thiếu khóa ${p}.${k}`); else walk(a[k], b[k], `${p}.${k}`); } }
};
walk(srcJ, outJ, '$');
console.log(errors ? `${lang}: ${errors} lỗi` : `${lang}: OK (${Object.keys(srcP).length} chuỗi trang + bundle JS)`);
process.exit(errors ? 1 : 0);
