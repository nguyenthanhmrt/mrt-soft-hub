// node src/ui/i18n-packs/validate.mjs <lang>
import fs from 'node:fs'; import path from 'node:path';
const dir = path.resolve(process.cwd(), 'src/ui/i18n-packs'); const lang = process.argv[2];
const L = (f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
const en = L('en.json'), out = L(lang + '.json'); let e = 0; const err = (m) => { if (++e <= 40) console.log('ERR', m); };
const tags = (s) => (String(s).match(/<\/?[a-z][^>]*>|&[a-z#0-9]+;/gi) || []).sort().join('|');
const lead = (s) => (String(s).match(/^[^\p{L}\p{N}]*/u) || [''])[0].trim();  // biểu tượng/ký hiệu đầu chuỗi (★, ⚡ …)
const walk = (a, b, p) => {
  if (typeof a === 'string') { if (typeof b !== 'string' || !b.trim()) return err('thiếu/rỗng ' + p); if (tags(a) !== tags(b)) err('thẻ/entity lệch ' + p + '\n  EN: ' + a + '\n  ' + lang + ': ' + b); return; }
  if (Array.isArray(a)) { if (!Array.isArray(b) || b.length !== a.length) return err('mảng sai độ dài ' + p); a.forEach((x, i) => walk(x, b[i], p + '[' + i + ']')); return; }
  for (const k of Object.keys(a)) { if (!b || !(k in b)) err('thiếu khóa ' + p + '.' + k); else walk(a[k], b[k], p + '.' + k); }
  if (b) for (const k of Object.keys(b)) if (!(k in a)) err('khóa thừa ' + p + '.' + k);
};
walk(en, out, '$');
console.log(e ? lang + ': ' + e + ' lỗi' : lang + ': OK');
process.exit(e ? 1 : 0);