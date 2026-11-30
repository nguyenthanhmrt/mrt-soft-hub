// mrt-analytics — bộ đếm lượt truy cập ẩn danh cho nguyenthanhazt.tech (Cloudflare Worker + D1).
// Không đọc, không lưu địa chỉ IP. Quốc gia lấy từ request.cf.country do Cloudflare cung cấp.
const ORIGINS = new Set([
  'https://nguyenthanhazt.tech',
  'https://www.nguyenthanhazt.tech',
  'https://nguyenthanhmrt.github.io',
]);
const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|pingdom|uptime|monitor|facebookexternalhit|curl|wget|python-requests|httpclient/i;
const clip = (s, n) => String(s ?? '').slice(0, n);
const json = (o, status = 200, extra = {}) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extra } });

function corsHeaders(req) {
  const o = req.headers.get('Origin') || '';
  return ORIGINS.has(o)
    ? { 'Access-Control-Allow-Origin': o, 'Access-Control-Allow-Methods': 'POST, GET, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type, Authorization', 'Access-Control-Max-Age': '86400', Vary: 'Origin' }
    : { Vary: 'Origin' };
}

function authorized(req, env) {
  const key = env.STATS_KEY || '';
  if (!key) return false;
  const h = req.headers.get('Authorization') || '';
  const got = h.startsWith('Bearer ') ? h.slice(7) : '';
  if (got.length !== key.length) return false;
  let diff = 0;
  for (let i = 0; i < key.length; i++) diff |= got.charCodeAt(i) ^ key.charCodeAt(i);
  return diff === 0;
}

async function recordHit(req, env) {
  const ua = req.headers.get('User-Agent') || '';
  if (!ua || BOT.test(ua)) return;
  let b = {};
  try { b = JSON.parse(await req.text()); } catch { return; }
  const path = clip(b.p, 200).replace(/[?#].*$/, '') || '/';
  if (!path.startsWith('/')) return;
  const lang = clip(b.l, 8).replace(/[^A-Za-z-]/g, '');
  const ref = clip(b.r, 100).replace(/[^A-Za-z0-9.\-]/g, '');
  const vid = clip(b.v, 40).replace(/[^A-Za-z0-9]/g, '');
  const device = /iPad|Tablet/i.test(ua) ? 'tablet' : /Mobi|Android|iPhone/i.test(ua) ? 'mobile' : 'desktop';
  const country = /^[A-Z]{2}$/.test(req.cf?.country || '') ? req.cf.country : 'XX';
  const ts = Date.now();
  const day = new Date(ts + 7 * 3600e3).toISOString().slice(0, 10);
  await env.DB.prepare('INSERT INTO hits (ts, day, path, lang, country, ref, device, vid) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
    .bind(ts, day, path, lang, country, ref, device, vid).run();
}

async function stats(env, days) {
  const since = Date.now() - days * 86400e3;
  const q = (sql, ...a) => env.DB.prepare(sql).bind(...a).all().then((r) => r.results || []);
  const [tot, daily, countries, pages, langs, refs, devices, last24] = await Promise.all([
    q('SELECT COUNT(*) AS views, COUNT(DISTINCT vid) AS visitors FROM hits WHERE ts >= ?', since),
    q('SELECT day, COUNT(*) AS views, COUNT(DISTINCT vid) AS visitors FROM hits WHERE ts >= ? GROUP BY day ORDER BY day', since),
    q('SELECT country, COUNT(*) AS views, COUNT(DISTINCT vid) AS visitors FROM hits WHERE ts >= ? GROUP BY country ORDER BY views DESC LIMIT 40', since),
    q('SELECT path, COUNT(*) AS views FROM hits WHERE ts >= ? GROUP BY path ORDER BY views DESC LIMIT 20', since),
    q("SELECT lang, COUNT(*) AS views FROM hits WHERE ts >= ? AND lang <> '' GROUP BY lang ORDER BY views DESC LIMIT 12", since),
    q("SELECT ref, COUNT(*) AS views FROM hits WHERE ts >= ? AND ref <> '' GROUP BY ref ORDER BY views DESC LIMIT 15", since),
    q('SELECT device, COUNT(*) AS views FROM hits WHERE ts >= ? GROUP BY device ORDER BY views DESC', since),
    q('SELECT COUNT(*) AS views, COUNT(DISTINCT vid) AS visitors FROM hits WHERE ts >= ?', Date.now() - 86400e3),
  ]);
  return { days, generatedAt: new Date().toISOString(), total: tot[0], last24h: last24[0], daily, countries, pages, langs, refs, devices };
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const cors = corsHeaders(req);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });

    if (url.pathname === '/hit' && (req.method === 'POST' || req.method === 'GET')) {
      try { if (req.method === 'POST') await recordHit(req, env); } catch { /* không để lỗi ghi ảnh hưởng trang chính */ }
      return new Response(null, { status: 204, headers: cors });
    }
    if (url.pathname === '/api/stats') {
      if (!authorized(req, env)) return json({ ok: false, error: 'unauthorized' }, 401, cors);
      const days = Math.min(365, Math.max(1, parseInt(url.searchParams.get('days') || '30', 10) || 30));
      return json({ ok: true, ...(await stats(env, days)) }, 200, cors);
    }
    if (url.pathname === '/' || url.pathname === '/report') {
      return new Response(DASH, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'no-referrer' } });
    }
    return new Response('Not found', { status: 404 });
  },
};

const DASH = `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Báo cáo truy cập — nguyenthanhazt.tech</title>
<style>
:root{--bg:#060a14;--ink:#e9efff;--ink2:#b4c0dd;--ink3:#8391b3;--line:rgba(255,255,255,.14);--a:#38bdf8;--b:#8b5cf6}
*{box-sizing:border-box}body{margin:0;font-family:"Segoe UI",system-ui,sans-serif;background:radial-gradient(900px 500px at 10% -10%,rgba(56,189,248,.2),transparent 60%),radial-gradient(800px 500px at 95% 0,rgba(139,92,246,.22),transparent 60%),var(--bg);color:var(--ink);min-height:100vh}
.wrap{max-width:1100px;margin:0 auto;padding:22px 16px 60px}
h1{font-size:24px;margin:0 0 4px}.sub{color:var(--ink3);font-size:13px}
.glass{background:rgba(10,16,32,.7);border:1px solid var(--line);border-radius:18px;backdrop-filter:blur(16px);padding:18px}
.top{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:16px}
select,input,button{font:inherit;color:var(--ink);background:rgba(2,6,16,.7);border:1px solid var(--line);border-radius:10px;padding:8px 12px}
button{cursor:pointer;background:linear-gradient(135deg,var(--a),#a5f3fc);color:#04121f;font-weight:700;border:0}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin-bottom:14px}
.card b{display:block;font-size:30px}.card span{color:var(--ink3);font-size:13px}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:14px}@media(max-width:800px){.grid{grid-template-columns:1fr}}
h2{font-size:16px;margin:0 0 12px}
table{width:100%;border-collapse:collapse;font-size:14px}td,th{padding:7px 6px;text-align:left;border-bottom:1px solid rgba(255,255,255,.07)}th{color:var(--ink3);font-weight:600;font-size:12px}
td.n{text-align:right;font-variant-numeric:tabular-nums}
.bar{height:6px;border-radius:4px;background:linear-gradient(90deg,var(--a),var(--b));margin-top:4px}
.cc{display:inline-block;min-width:28px;padding:1px 6px;margin-right:8px;border-radius:6px;background:rgba(255,255,255,.08);font-size:11.5px;font-weight:700;text-align:center;color:var(--a)}
.err{color:#fca5a5}.muted{color:var(--ink3)}
#chart svg{width:100%;height:190px;display:block}
</style></head><body><div class="wrap">
<div class="top"><div><h1>Báo cáo truy cập</h1><div class="sub">nguyenthanhazt.tech · ẩn danh · không lưu IP · <span id="gen"></span></div></div>
<div><select id="days"><option value="1">24 giờ</option><option value="7">7 ngày</option><option value="30" selected>30 ngày</option><option value="90">90 ngày</option><option value="365">365 ngày</option></select> <button id="reload">Làm mới</button></div></div>
<div id="login" class="glass" hidden><h2>Nhập khóa xem báo cáo</h2><form id="lf"><input id="key" type="password" placeholder="Khóa báo cáo" autocomplete="current-password" style="min-width:260px"> <button>Xem</button></form><p id="lerr" class="err"></p></div>
<div id="app" hidden>
<div class="cards"><div class="glass card"><b id="v">–</b><span>Lượt xem</span></div><div class="glass card"><b id="u">–</b><span>Khách (ước tính)</span></div><div class="glass card"><b id="v24">–</b><span>Lượt xem 24 giờ qua</span></div><div class="glass card"><b id="nc">–</b><span>Quốc gia</span></div></div>
<div class="glass" id="chart"><h2>Lượt xem theo ngày</h2><div id="svg"></div></div>
<div class="grid"><div class="glass"><h2>Quốc gia</h2><table id="tc"></table></div><div class="glass"><h2>Trang được xem</h2><table id="tp"></table></div>
<div class="glass"><h2>Ngôn ngữ trang</h2><table id="tl"></table></div><div class="glass"><h2>Nguồn giới thiệu</h2><table id="tr"></table></div>
<div class="glass"><h2>Thiết bị</h2><table id="td"></table></div><div class="glass"><h2>Ghi chú</h2><p class="muted" style="margin:0;font-size:13.5px;line-height:1.6">Quốc gia do Cloudflare suy ra từ kết nối (mã “XX” = không xác định). Số “khách” đếm theo mã ngẫu nhiên lưu trong trình duyệt của người xem nên chỉ là ước tính. Bot/crawler và người bật Do Not Track không được đếm. Hệ thống không lưu địa chỉ IP.</p></div></div>
</div></div>
<script>
const $=id=>document.getElementById(id);const K='mrt_stats_key';
const rn=new Intl.DisplayNames(['vi'],{type:'region'});const nm=c=>{try{return c==='XX'?'Không xác định':rn.of(c)}catch{return c}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fmt=n=>Number(n||0).toLocaleString('vi-VN');
function table(el,rows,cols,max){el.innerHTML='<tr>'+cols.map(c=>'<th'+(c.n?' style="text-align:right"':'')+'>'+c.h+'</th>').join('')+'</tr>'+(rows.length?rows.map(r=>'<tr>'+cols.map(c=>'<td'+(c.n?' class="n"':'')+'>'+c.f(r,max)+'</td>').join('')+'</tr>').join(''):'<tr><td colspan="'+cols.length+'" class="muted">Chưa có dữ liệu</td></tr>');}
function chart(daily){const W=1000,H=190,P=24;if(!daily.length){$('svg').innerHTML='<p class="muted">Chưa có dữ liệu</p>';return;}const mx=Math.max(...daily.map(d=>d.views),1),bw=(W-P*2)/daily.length;
 $('svg').innerHTML='<svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#38bdf8"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient></defs>'+daily.map((d,i)=>{const h=(H-P-18)*d.views/mx;return '<rect x="'+(P+i*bw+bw*.12)+'" y="'+(H-P-h)+'" width="'+bw*.76+'" height="'+Math.max(h,1)+'" rx="3" fill="url(#g)"><title>'+d.day+': '+d.views+' lượt xem, '+d.visitors+' khách</title></rect>'}).join('')+'<text x="'+P+'" y="'+(H-6)+'" fill="#8391b3" font-size="13">'+daily[0].day+'</text><text x="'+(W-P)+'" y="'+(H-6)+'" fill="#8391b3" font-size="13" text-anchor="end">'+daily[daily.length-1].day+'</text><text x="'+P+'" y="14" fill="#8391b3" font-size="13">tối đa '+mx+'/ngày</text></svg>';}
async function load(){const key=localStorage.getItem(K)||'';if(!key){$('login').hidden=false;$('app').hidden=true;return;}
 const r=await fetch('/api/stats?days='+$('days').value,{headers:{Authorization:'Bearer '+key}});
 if(r.status===401){localStorage.removeItem(K);$('login').hidden=false;$('app').hidden=true;$('lerr').textContent='Khóa không đúng.';return;}
 const d=await r.json();$('login').hidden=true;$('app').hidden=false;
 $('v').textContent=fmt(d.total.views);$('u').textContent=fmt(d.total.visitors);$('v24').textContent=fmt(d.last24h.views);$('nc').textContent=fmt(d.countries.filter(c=>c.country!=='XX').length);$('gen').textContent='cập nhật '+new Date(d.generatedAt).toLocaleString('vi-VN');
 chart(d.daily);const mxC=d.countries[0]?d.countries[0].views:1;
 table($('tc'),d.countries,[{h:'Quốc gia',f:(r)=>'<span class="cc">'+esc(r.country)+'</span>'+esc(nm(r.country))+'<div class="bar" style="width:'+Math.max(4,100*r.views/mxC)+'%"></div>'},{h:'Lượt xem',n:1,f:r=>fmt(r.views)},{h:'Khách',n:1,f:r=>fmt(r.visitors)}]);
 table($('tp'),d.pages,[{h:'Trang',f:r=>esc(r.path)},{h:'Lượt xem',n:1,f:r=>fmt(r.views)}]);
 table($('tl'),d.langs,[{h:'Ngôn ngữ',f:r=>esc(r.lang)},{h:'Lượt xem',n:1,f:r=>fmt(r.views)}]);
 table($('tr'),d.refs,[{h:'Nguồn',f:r=>esc(r.ref)},{h:'Lượt xem',n:1,f:r=>fmt(r.views)}]);
 table($('td'),d.devices,[{h:'Thiết bị',f:r=>({desktop:'Máy tính',mobile:'Điện thoại',tablet:'Máy tính bảng'}[r.device]||esc(r.device))},{h:'Lượt xem',n:1,f:r=>fmt(r.views)}]);}
$('lf').addEventListener('submit',e=>{e.preventDefault();localStorage.setItem(K,$('key').value.trim());$('key').value='';load();});
$('days').addEventListener('change',load);$('reload').addEventListener('click',load);load();
</script></body></html>`;
