// Sinh các trang tĩnh của nguyenthanhazt.tech (chạy: node site-src/build.mjs). Nguồn sự thật cho nội dung & bố cục.
import fs from 'node:fs';
import path from 'node:path';

const OUT = path.resolve(process.cwd(), 'site-mrt');
const ORIGIN = 'https://nguyenthanhazt.tech';
const A = 'assets/site/';
const P = {
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  gh: '<path d="M9 19c-4 1.2-4-2-6-2m12 4v-3.5a3 3 0 0 0-.8-2.3c2.7-.3 5.5-1.3 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.3 4.3 0 0 0-.1-3.2s-1-.3-3.4 1.3a11.7 11.7 0 0 0-6 0C6.5 2.8 5.5 3.1 5.5 3.1a4.3 4.3 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.8 5.7 5.5 6a3 3 0 0 0-.8 2.3V21"/>',
  in: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 11v5M8 8v.01M12 16v-5m0 2.5a2.5 2.5 0 0 1 5 0V16"/>',
  desktop: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  agents: '<circle cx="12" cy="12" r="3"/><circle cx="5" cy="6" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="19" cy="18" r="2"/><path d="M7 7l3 3M17 7l-3 3M7 17l3-3M17 17l-3-3"/>',
  phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
  trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
  rss: '<path d="M4 11a9 9 0 0 1 9 9M4 4a16 16 0 0 1 16 16"/><circle cx="5" cy="19" r="1"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>',
  wrench: '<path d="M14.7 6.3a4 4 0 0 0-5 5L3 18l3 3 6.7-6.7a4 4 0 0 0 5-5l-2.4 2.4-2.6-.6-.6-2.6z"/>',
};
const ico = (n) => '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + P[n] + '</svg>';

/* ---------- minh họa động bằng SVG (nhẹ, không video) ---------- */
const svgAgents = `<svg viewBox="0 0 320 200" role="img" aria-label="Mạng đa tác tử">
<defs><linearGradient id="g1" x1="0" x2="1"><stop offset="0" stop-color="#38bdf8"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient></defs>
<g stroke="url(#g1)" stroke-width="1.6" fill="none" class="flow"><path d="M160 100 L60 40"/><path d="M160 100 L260 40"/><path d="M160 100 L50 150"/><path d="M160 100 L270 155"/><path d="M160 100 L160 30"/><path d="M160 100 L160 175"/></g>
<g fill="#0b1222" stroke="url(#g1)" stroke-width="2"><circle cx="160" cy="100" r="22"/><circle cx="60" cy="40" r="14" class="pulse"/><circle cx="260" cy="40" r="14" class="pulse" style="animation-delay:.4s"/><circle cx="50" cy="150" r="14" class="pulse" style="animation-delay:.8s"/><circle cx="270" cy="155" r="14" class="pulse" style="animation-delay:1.2s"/><circle cx="160" cy="30" r="12" class="pulse" style="animation-delay:1.6s"/><circle cx="160" cy="175" r="12" class="pulse" style="animation-delay:2s"/></g>
<g fill="#e9efff" font-size="10" font-family="monospace" text-anchor="middle"><text x="160" y="104">LEADER</text><text x="60" y="43">BA</text><text x="260" y="43">UX/UI</text><text x="50" y="153">DEV</text><text x="270" y="158">QA</text></g></svg>`;
const svgVoice = `<svg viewBox="0 0 320 200" role="img" aria-label="Giọng nói và Screen-Vision">
<rect x="26" y="24" width="268" height="118" rx="10" fill="none" stroke="rgba(125,211,252,.6)" stroke-width="1.5" stroke-dasharray="6 5" class="flow"/>
<g stroke="rgba(255,255,255,.18)"><path d="M40 52h120M40 70h180M40 88h140M40 106h160"/></g>
<circle cx="236" cy="96" r="6" fill="#34d399" class="pulse"/>
<g class="wave" fill="#38bdf8">${Array.from({ length: 17 }, (_, i) => `<rect x="${44 + i * 14}" y="152" width="7" height="38" rx="3" style="animation-delay:${(i % 6) * 0.15}s"/>`).join('')}</g></svg>`;
const svgBridge = `<svg viewBox="0 0 320 200" role="img" aria-label="Điện thoại và máy tính">
<rect x="24" y="48" width="70" height="120" rx="12" fill="#0b1222" stroke="#8b5cf6" stroke-width="2"/><rect x="34" y="58" width="50" height="22" rx="11" fill="#34d399" class="pulse"/>
<rect x="206" y="58" width="92" height="64" rx="8" fill="#0b1222" stroke="#38bdf8" stroke-width="2"/><rect x="226" y="132" width="52" height="8" rx="3" fill="#38bdf8"/>
<path d="M100 110 C140 110 170 90 200 90" stroke="url(#g1)" stroke-width="2" fill="none" class="flow"/>
<rect x="110" y="150" width="100" height="14" rx="7" fill="rgba(255,255,255,.1)"/><rect x="110" y="150" width="100" height="14" rx="7" fill="#34d399" class="bat"/></svg>`;
const svgHolo = `<svg viewBox="0 0 320 200" role="img" aria-label="Hologram"><g fill="none" stroke="#7dd3fc" stroke-width="1.4"><ellipse cx="160" cy="100" rx="70" ry="70" class="pulse"/><ellipse cx="160" cy="100" rx="70" ry="24"/><ellipse cx="160" cy="100" rx="24" ry="70"/><ellipse cx="160" cy="168" rx="90" ry="12" stroke="#8b5cf6" class="pulse"/></g></svg>`;
const svgCreative = `<svg viewBox="0 0 320 200" role="img" aria-label="Sáng tạo nội dung"><rect x="40" y="30" width="150" height="110" rx="12" fill="none" stroke="#f0abfc" stroke-width="2"/><circle cx="85" cy="70" r="14" fill="#fbbf24" class="pulse"/><path d="M40 130l45-40 35 28 30-24 40 36z" fill="rgba(139,92,246,.45)"/><g fill="#7dd3fc" class="pulse"><path d="M232 52l5 12 12 5-12 5-5 12-5-12-12-5 12-5z"/><path d="M262 110l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/></g></svg>`;

/* ---------- khung chung ---------- */
const NAV = [
  ['index.html', 'Trang chủ', 'home'],
  ['projects.html', 'Sản phẩm & Dự án', 'projects'],
  ['ai-hub.html', 'AI Tech Hub', 'hub'],
  ['about.html', 'Về Nguyễn Thanh', 'about'],
];
const header = (active) => `<header class="hdr"><div class="wrap"><div class="bar glass">
<a class="brand" href="index.html" aria-label="Nguyễn Thanh — trang chủ"><i>NT</i><span>Nguyễn Thanh<small>Giải pháp IT &amp; AI · MRT SYSTEM</small></span></a>
<button class="burger" aria-label="Mở menu" aria-expanded="false">${ico('menu')}</button>
<nav class="nav" aria-label="Điều hướng chính">${NAV.map(([h, t, k]) => `<a href="${h}"${k === active ? ' aria-current="page"' : ''}>${t}</a>`).join('')}<button class="cta cta-m" data-open-chat type="button">${ico('chat')} Chat với Trợ lý AI</button></nav>
<button class="cta" data-open-chat type="button">${ico('chat')} Chat với Trợ lý AI</button></div></div></header>`;

const chatBody = (id, extra = '') => `<div class="msgs" aria-live="polite"></div>
<form class="ask" autocomplete="off"><input type="text" placeholder="Hỏi về dự án, công cụ AI, hợp tác…" aria-label="Câu hỏi của bạn" maxlength="500"><button class="btn primary sm" type="submit">Gửi</button></form>
<details class="keybox"><summary>Dùng Gemini trực tiếp (tùy chọn)</summary>
<p style="margin:8px 0 0">Dán API key Gemini của <b>bạn</b> để hỏi tự do. Key chỉ lưu trong trình duyệt này và gửi thẳng tới Google. Lấy key miễn phí tại <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener">Google AI Studio</a>.</p>
<input type="password" data-key placeholder="AIza…" autocomplete="off"><button class="btn sm" type="button" data-keysave>Lưu key</button> <button class="btn sm" type="button" data-keyclear>Xóa key</button></details>${extra}`;

const drawer = `<aside id="chat-drawer" class="drawer glass" aria-label="Trợ lý AI"><div class="dh"><b>${ico('chat')} Trợ lý AI của Nguyễn Thanh</b><span class="badge" data-mode>Trả lời có sẵn</span><button class="x" aria-label="Đóng">${ico('close')}</button></div>
<div class="suggest" style="margin:6px 0 10px"><button class="sg" type="button" data-q="Gợi ý công cụ AI tối ưu quy trình làm việc">Công cụ AI cho quy trình</button><button class="sg" type="button" data-q="Kiến trúc Multi-Agent hoạt động ra sao?">Multi-Agent hoạt động ra sao?</button></div>
${chatBody('d')}<p class="keybox" style="margin-top:8px">Muốn trao đổi trực tiếp? <a href="https://zalo.me/0918499779" data-contact="zalo" target="_blank" rel="noopener" style="color:var(--a);text-decoration:underline">Nhắn Zalo ngay</a></p></aside>`;

const ctaCard = `<section class="rv"><div class="wrap"><div class="cta-card glass"><h2>Cần phần mềm hoặc trợ lý AI làm theo yêu cầu?</h2>
<p>Mình nhận phát triển phần mềm Windows/Android/Web, trợ lý AI và tự động hóa may đo — từ ý tưởng, bản xem trước giao diện đến bàn giao &amp; bảo hành.</p>
<div class="links-row"><a class="btn primary" data-contact="zalo">${ico('chat')} Nhắn Zalo ngay</a><a class="btn" data-contact="linkedin">${ico('in')} LinkedIn Nguyễn Thanh</a><a class="btn" data-contact="github">${ico('gh')} GitHub</a><a class="btn" data-contact="email">${ico('mail')} Email</a></div></div></div></section>`;

const footer = `<footer class="ftr"><div class="wrap"><div class="row"><span>© <span id="yr">2026</span> Nguyễn Thanh · MRT SYSTEM · TP. Hồ Chí Minh</span><span><a href="projects.html">Dự án</a> · <a href="ai-hub.html">AI Tech Hub</a> · <a href="about.html">Hợp tác</a> · <a data-contact="zalo">Zalo <span data-phone></span></a></span></div></div></footer>`;

function page({ file, title, desc, active, body, scripts = ['hologram'], jsonld = '' }) {
  const url = `${ORIGIN}/${file === 'index.html' ? '' : file}`;
  const html = `<!doctype html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${title}</title><meta name="description" content="${desc}"><meta name="theme-color" content="#060a14"><link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:locale" content="vi_VN"><meta property="og:site_name" content="Nguyễn Thanh · MRT SYSTEM"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:url" content="${url}"><meta property="og:image" content="${ORIGIN}/${A}img/avatar.jpg">
<meta name="twitter:card" content="summary"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"><link rel="stylesheet" href="${A}css/site.css"><script src="${A}js/theme.js"></script>${jsonld}</head>
<body>${header(active)}<main id="main">${body}</main>${footer}${drawer}<noscript><p class="noscript-note">Trang hoạt động đầy đủ khi bật JavaScript.</p></noscript>
<script src="${A}js/config.js"></script><script src="${A}js/site.js" defer></script><script src="${A}js/assistant.js" defer></script>${scripts.map((s) => `<script src="${A}js/${s}.js" defer></script>`).join('')}
</body></html>`;
  fs.writeFileSync(path.join(OUT, file), html, 'utf8');
}

/* ---------- TRANG CHỦ ---------- */
const flagship = (cls, id, title, line, viz, tags, links) => `<article class="card glass ${cls} rv" id="f-${id}"><div class="viz">${viz}</div><div><h3>${title}</h3><p>${line}</p></div><div class="tags">${tags.map((t) => `<span class="chip">${t}</span>`).join('')}</div><div class="foot">${links}</div></article>`;

page({
  file: 'index.html', active: 'home',
  title: 'Nguyễn Thanh — Trợ lý AI, hệ thống Multi-Agent & phần mềm may đo',
  desc: 'Nguyễn Thanh (MRT SYSTEM): xây trợ lý AI Desktop, hệ thống đa tác tử biên dịch ứng dụng đa nền tảng và tiện ích mobile. Xem dự án, thử trợ lý AI và AI Tech Hub.',
  jsonld: `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Person', name: 'Nguyễn Thanh', url: ORIGIN, jobTitle: 'Cung cấp giải pháp CNTT & Trí tuệ nhân tạo', telephone: '+84918499779', address: { '@type': 'PostalAddress', addressLocality: 'TP. Hồ Chí Minh', addressCountry: 'VN' }, sameAs: ['https://github.com/nguyenthanhmrt'] })}</script>`,
  body: `
<section class="hero"><div class="wrap hero-grid">
<div><span class="eyebrow">Nguyễn Thanh · MRT SYSTEM</span>
<h1>Cung cấp giải pháp <span class="grad">AI</span> và phần mềm cho công việc của bạn.</h1>
<p class="lead">Mình làm ra các công cụ dùng được ngay: <b>trợ lý nói tiếng Việt để điều khiển máy tính Windows</b>, <b>nhóm AI tự viết ứng dụng theo yêu cầu</b>, và <b>tiện ích nối điện thoại Android với máy tính</b>. Có bản làm sẵn, cũng nhận làm riêng theo nhu cầu của bạn.</p>
<div class="actions"><a class="btn primary" href="projects.html">Khám phá Dự án AI →</a><a class="btn" href="ai-hub.html#ranking">Bảng xếp hạng AI</a></div>
<div class="trust"><span><b>10+</b>năm CNTT &amp; hệ thống</span><span><b>35+</b>dự án AI &amp; số hóa</span><span><b>3</b>sản phẩm mũi nhọn</span></div></div>
<div class="holo glass"><div class="screen"><canvas id="holo" aria-label="Mô hình hologram 3D xoay"></canvas><span class="tag">J.A.R.V.I.S. · hologram preview</span></div>
<div class="chips"><span class="chip on">Hologram 3D</span><span class="chip">Giọng nói tiếng Việt</span><span class="chip">Screen-Vision</span><span class="chip">Multi-Agent</span></div></div>
</div></section>

<section id="featured"><div class="wrap"><div class="sec-head rv"><div><span class="eyebrow">Dự án mũi nhọn</span><h2 class="h2">3 sản phẩm tiêu biểu</h2><p class="lead">Mỗi sản phẩm giải một bài toán cụ thể — xem chi tiết hoặc dùng thử ngay.</p></div><a class="btn sm" href="projects.html">Xem tất cả dự án</a></div>
<div class="bento">
${flagship('b1', 'multi-agent', 'Multi-Agent AI Pipeline', 'Văn phòng 3D với nhiều AI Agent phân tích, thiết kế, viết code và QA — bạn nghiệm thu giao diện thật rồi mới bàn giao.', svgAgents, ['19 AI Agent', 'Three.js', 'Windows · Android · Web', 'Gemini'], `<a class="btn primary sm" href="projects.html#multi-agent">Xem chi tiết</a><a class="btn sm" href="mrt-soft-hub/">Dùng thử demo</a>`)}
${flagship('b2', 'desktop-ai', 'Trợ lý AI Desktop', 'Ra lệnh bằng tiếng Việt, AI nhìn màn hình và tự thao tác trên Windows.', svgVoice, ['Screen-Vision', 'Giọng nói', 'Tauri'], `<a class="btn primary sm" href="projects.html#desktop-ai">Xem chi tiết</a>`)}
${flagship('b3', 'originos', 'OriginOS &amp; Pin Android–PC', 'Cầu nối Đảo nguyên tử và công cụ quản lý pin giữa điện thoại với máy tính.', svgBridge, ['OriginOS', 'Android', 'PC'], `<a class="btn primary sm" href="projects.html#originos">Xem chi tiết</a>`)}
</div></div></section>

<section id="ask"><div class="wrap rv"><div class="ai-bar glass" id="ai-bar">
<div class="ai-top"><div><span class="eyebrow">Trải nghiệm AI trực tiếp</span><h2 class="h2" style="margin-top:8px">Hỏi thẳng Trợ lý AI của Nguyễn Thanh</h2><p class="lead" style="font-size:15px">Bấm một gợi ý bên dưới hoặc tự đặt câu hỏi. Dán key Gemini của bạn để trò chuyện tự do.</p></div><span class="badge" data-mode>Trả lời có sẵn</span></div>
<div class="suggest"><button class="sg" type="button" data-q="Gợi ý công cụ AI tối ưu quy trình làm việc">${ico('bulb')} Gợi ý công cụ AI tối ưu quy trình</button><button class="sg" type="button" data-q="Kiến trúc Multi-Agent hoạt động ra sao?">${ico('agents')} Kiến trúc Multi-Agent hoạt động ra sao?</button><button class="sg" type="button" data-q="Nguyễn Thanh nhận làm phần mềm may đo như thế nào?">${ico('wrench')} Nhận làm phần mềm may đo thế nào?</button></div>
${chatBody('b')}</div></div></section>

<section id="hub" data-lazy-script="${A}js/hub.js"><div class="wrap"><div class="sec-head rv"><div><span class="eyebrow">AI Tech Hub</span><h2 class="h2">Cập nhật mỗi ngày</h2><p class="lead">Công cụ AI đáng thử và những gì đang nổi trên GitHub &amp; tin AI.</p></div><span data-feed-stamp class="stamp"></span></div>
<div class="two">
<div class="panel glass rv"><h3>Top 5 công cụ AI nổi bật <a class="btn sm" href="ai-hub.html#ranking">Xem tất cả</a></h3><ol class="rank" id="tools-top"><li class="skel"></li><li class="skel"></li><li class="skel"></li></ol></div>
<div class="panel glass rv"><h3>GitHub Trending &amp; Tin AI <a class="btn sm" href="ai-hub.html#feed">Xem thêm</a></h3><ul class="feed" id="gh-feed" data-max="3"></ul><div style="height:12px"></div><ul class="feed" id="news-feed" data-max="3"></ul></div>
</div></div></section>
${ctaCard}`,
});

/* ---------- SẢN PHẨM & DỰ ÁN ---------- */
const proj = ({ id, title, viz, status, tags, lead, points, links }) => `<article class="proj glass rv" id="${id}"><div class="viz">${viz}</div><div><h3>${title}</h3><p>${lead}</p><div class="meta"><span class="badge live">${status}</span>${tags.map((t) => `<span class="chip">${t}</span>`).join('')}</div><ul>${points.map((p) => `<li>${p}</li>`).join('')}</ul><div class="links">${links}</div></div></article>`;
const ask = (what) => `<a class="btn sm" data-contact="zalo">Hỏi về ${what} qua Zalo</a>`;

page({
  file: 'projects.html', active: 'projects', scripts: [],
  title: 'Sản phẩm & Dự án — Trợ lý AI Desktop, Multi-Agent, OriginOS | Nguyễn Thanh',
  desc: 'Các sản phẩm của Nguyễn Thanh theo nền tảng: tự động hóa Desktop & AI, kiến trúc đa tác tử Multi-Agent, tiện ích mobile và hệ sinh thái.',
  body: `<section><div class="wrap"><div class="rv"><span class="eyebrow">Sản phẩm &amp; Dự án</span><h1 class="h2" style="font-size:clamp(30px,4.4vw,48px)">Giải pháp theo từng nền tảng</h1><p class="lead">Dự án được nhóm theo nơi chúng chạy. Mỗi mục có liên kết neo riêng để chia sẻ.</p></div>

<div class="group" id="desktop-group"><h2 class="rv" style="margin-top:34px">${ico('desktop')} Tự động hóa Desktop &amp; AI</h2><div class="proj-list">
${proj({ id: 'desktop-ai', title: 'Trợ lý AI Desktop — Screen-Vision &amp; Giọng nói', viz: svgVoice, status: 'Đang dùng · GitHub công khai', tags: ['Tauri v2', 'React', 'Gemini', 'Windows'], lead: 'Điều khiển và tự động hóa Windows bằng giọng nói tiếng Việt; AI nhìn màn hình để tự thao tác.',
  points: ['<b>Screen-Vision:</b> chụp màn hình, di chuột/gõ phím theo tọa độ qua function calling.', '<b>An toàn:</b> xác nhận trước lệnh nguy hiểm, xóa file vào Thùng rác, mật khẩu lưu dạng băm.', '<b>Giọng đọc offline</b> bằng CIT Voice Studio; tự chọn mô hình Gemini mới nhất và chuyển khi hết hạn mức.'],
  links: `<a class="btn primary sm" href="https://github.com/nguyenthanhmrt/voiceai-assistant-ultra" target="_blank" rel="noopener">GitHub</a><a class="btn sm" href="https://nguyenthanhmrt.github.io/voiceai-assistant-ultra/" target="_blank" rel="noopener">Trang giới thiệu &amp; tải về</a>` })}
${proj({ id: 'jarvis', title: 'Trợ lý 3D Hologram J.A.R.V.I.S.', viz: svgHolo, status: 'Bản nội bộ', tags: ['3D', 'Hologram', 'Windows', 'AI'], lead: 'Trợ lý AI hiển thị dạng hologram 3D trên Windows — giao diện điều khiển lấy cảm hứng từ J.A.R.V.I.S.',
  points: ['Mã nguồn hiện để riêng tư.', 'Liên hệ để xem demo trực tiếp hoặc đặt phiên bản tùy biến.'], links: ask('J.A.R.V.I.S.') })}
${proj({ id: 'creative-tools', title: 'Tự động hóa sáng tạo nội dung &amp; chỉnh sửa ảnh AI', viz: svgCreative, status: 'Đang hoàn thiện', tags: ['Content', 'Ảnh AI', 'Automation'], lead: 'Bộ công cụ tự động hóa chuỗi công việc tạo nội dung và chỉnh sửa ảnh bằng AI.',
  points: ['Rút ngắn các thao tác lặp lại khi làm nội dung.', 'Liên hệ để biết tiến độ hoặc đặt quy trình may đo.'], links: ask('công cụ sáng tạo nội dung') })}
</div></div>

<div class="group" id="agents-group"><h2 class="rv">${ico('agents')} Kiến trúc Đa tác tử (Multi-Agent)</h2><div class="proj-list">
${proj({ id: 'multi-agent', title: 'Multi-Agent AI Pipeline — MRT SOFT HUB', viz: svgAgents, status: 'Có demo trực tuyến', tags: ['19 AI Agent', 'Three.js', 'Gemini', 'CIT Voice'], lead: 'Văn phòng ảo 3D, nơi các AI Agent phối hợp biên dịch ứng dụng đa nền tảng từ một yêu cầu.',
  points: ['<b>Quy trình có cổng nghiệm thu:</b> phân tích → dựng giao diện → build → bạn duyệt hoặc góp ý để agent sửa lại.', '<b>Xưởng Thật</b> sinh mã nguồn thật cho Windows, Android, Web và giao diện xem trước tương tác.', '<b>Studio thiết kế</b> có prompt chỉnh sửa theo thời gian thực; mỗi agent có prompt và giọng báo cáo riêng.', 'Ra lệnh bằng giọng nói, tích hợp Gemini. Bản web chạy phần phân tích/giao diện/mã nguồn; build .EXE/.APK cần chạy trên máy.'],
  links: `<a class="btn primary sm" href="mrt-soft-hub/">Dùng thử demo</a><a class="btn sm" href="https://github.com/nguyenthanhmrt/mrt-soft-hub" target="_blank" rel="noopener">GitHub</a><a class="btn sm" href="agent-office/">Phiên bản Agent Office</a><a class="btn sm" href="pb3dauto/">Phòng Kỹ thuật 3D</a>` })}
</div></div>

<div class="group" id="mobile-group"><h2 class="rv">${ico('phone')} Tiện ích Mobile &amp; Hệ sinh thái</h2><div class="proj-list">
${proj({ id: 'originos', title: 'Cầu nối OriginOS — Đảo nguyên tử', viz: svgBridge, status: 'Tiện ích Android', tags: ['OriginOS', 'Android', 'Kết nối'], lead: 'Cầu nối giữa điện thoại chạy OriginOS (Đảo nguyên tử) và máy tính của bạn.',
  points: ['Liên hệ để xem demo và nhận bản dùng thử.'], links: ask('cầu nối OriginOS') })}
${proj({ id: 'battery-bridge', title: 'Công cụ quản lý pin Android–PC', viz: svgBridge, status: 'Tiện ích Android', tags: ['Android', 'Pin', 'PC'], lead: 'Theo dõi và quản lý pin điện thoại Android ngay từ máy tính.',
  points: ['Liên hệ để xem demo và nhận bản dùng thử.'], links: ask('công cụ quản lý pin') })}
</div>
<h3 class="rv" style="margin:34px 0 14px">Thêm dự án khác</h3>
<div class="minis">
<a class="mini glass rv" href="https://github.com/nguyenthanhmrt/DrowsyGuard" target="_blank" rel="noopener"><b>DrowsyGuard</b><p>Android phát hiện buồn ngủ thời gian thực bằng CameraX &amp; ML Kit, cảnh báo và stream camera từ xa.</p></a>
<a class="mini glass rv" href="https://github.com/nguyenthanhmrt/trolyviet" target="_blank" rel="noopener"><b>Trợ Lý Việt</b><p>Trợ lý giọng nói AI tiếng Việt cho Android, giao diện Liquid Glass.</p></a>
<a class="mini glass rv" href="https://github.com/nguyenthanhmrt/cit-voice-studio" target="_blank" rel="noopener"><b>CIT Voice Studio</b><p>Chuyển văn bản thành giọng tiếng Việt tự nhiên, chạy offline trên máy.</p></a>
<a class="mini glass rv" href="https://github.com/nguyenthanhmrt/cit-voice-clone" target="_blank" rel="noopener"><b>CIT Voice Clone</b><p>Nhân bản giọng tiếng Việt, TTS 48 kHz kết nối với MRT SOFT HUB.</p></a>
<a class="mini glass rv" href="models-3d.html"><b>Mô hình 3D</b><p>Bộ sưu tập 3 dự án 3D AI tương tác trên trình duyệt.</p></a>
</div></div></div></section>${ctaCard}`,
});

/* ---------- AI TECH HUB ---------- */
page({
  file: 'ai-hub.html', active: 'hub', scripts: ['hub'],
  title: 'AI Tech Hub — Bảng xếp hạng công cụ AI, GitHub Trending & tin AI hằng ngày',
  desc: 'Bảng xếp hạng công cụ AI lọc theo nhu cầu công việc, cùng luồng GitHub Trending và tin tức AI cập nhật tự động mỗi ngày.',
  body: `<section><div class="wrap"><div class="rv"><span class="eyebrow">AI Tech Hub</span><h1 class="h2" style="font-size:clamp(30px,4.4vw,48px)">Tài nguyên AI cập nhật mỗi ngày</h1><p class="lead">Bảng xếp hạng công cụ lọc theo nhu cầu và luồng tin tự cập nhật — lưu trang để quay lại tra cứu.</p></div></div></section>
<section id="ranking" style="padding-top:10px"><div class="wrap"><div class="sec-head rv"><div><h2 class="h2">${ico('trophy')} Bảng xếp hạng công cụ AI</h2><p class="lead" style="font-size:15px">Chọn nhu cầu để lọc. <span id="tools-note" class="stamp"></span></p></div></div><div class="filters" id="tool-filters"></div><div class="tools" id="tools-full"><div class="skel"></div></div></div></section>
<section id="feed"><div class="wrap"><div class="sec-head rv"><div><h2 class="h2">${ico('rss')} GitHub Trending &amp; Tin AI</h2><p class="lead" style="font-size:15px">Dữ liệu lấy trực tiếp từ GitHub và Hacker News, làm mới theo ngày.</p></div><span data-feed-stamp class="stamp"></span></div>
<div class="two"><div class="panel glass rv"><h3>GitHub Trending (LLM, 7 ngày)</h3><ul class="feed" id="gh-feed" data-max="8"></ul></div><div class="panel glass rv"><h3>Tin AI nổi bật</h3><ul class="feed" id="news-feed" data-max="8"></ul></div></div></div></section>${ctaCard}`,
});

/* ---------- VỀ NGUYỄN THANH ---------- */
page({
  file: 'about.html', active: 'about', scripts: [],
  title: 'Về Nguyễn Thanh — Hồ sơ năng lực & nhận phát triển phần mềm may đo',
  desc: 'Hồ sơ năng lực kỹ thuật của Nguyễn Thanh, tư duy thiết kế giao diện Liquid Glass và quy trình nhận phát triển phần mềm/tự động hóa may đo.',
  body: `<section><div class="wrap"><div class="about-grid">
<aside class="portrait glass rv"><img src="${A}img/avatar.jpg" alt="Nguyễn Thanh" width="480" height="643" loading="lazy"><div class="facts"><div><span>Chức danh</span><b>Giải pháp IT &amp; AI</b></div><div><span>Hệ sinh thái</span><b>MRT SYSTEM</b></div><div><span>Khu vực</span><b>TP. Hồ Chí Minh</b></div><div><span>Zalo</span><b data-phone></b></div></div></aside>
<div><div class="rv"><span class="eyebrow">Về Nguyễn Thanh</span><h1 class="h2" style="font-size:clamp(30px,4.4vw,46px)">Kỹ thuật vững, ứng dụng AI thực tế</h1>
<p class="lead">Cung cấp giải pháp Công nghệ thông tin &amp; Trí tuệ nhân tạo; người sáng lập hệ sinh thái phần mềm MRT SYSTEM. Hơn một thập kỷ làm hạ tầng, phần mềm Windows &amp; Android và AI ứng dụng — mục tiêu là đưa mô hình phức tạp thành sản phẩm dùng được ngay.</p></div>
<div class="trust rv" style="margin:22px 0"><span><b>10+</b>năm kinh nghiệm IT</span><span><b>35+</b>dự án AI &amp; số hóa</span><span><b>2.000+</b>người dùng &amp; đối tác</span></div>
<h2 class="rv" style="font-size:22px;margin:26px 0 12px">Chuyên môn</h2><div class="skills rv"><span class="chip on">LLM &amp; Agentic AI</span><span class="chip on">Computer Vision</span><span class="chip">RAG</span><span class="chip">PyTorch / TensorFlow</span><span class="chip">Python · FastAPI</span><span class="chip">TypeScript · React</span><span class="chip">Kotlin · Android</span><span class="chip">Docker · Kubernetes</span><span class="chip">Linux · CI/CD</span><span class="chip">Bảo mật &amp; hạ tầng</span></div>
<h2 class="rv" style="font-size:22px;margin:30px 0 8px">Tư duy thiết kế: Liquid Glass</h2>
<p class="lead rv" style="font-size:16px">Giao diện kính lỏng trên nền tối: lớp kính mờ có viền sáng mảnh để nội dung nổi lên, độ tương phản cao để đọc tốt trên điện thoại, chuyển động tiết chế và tôn trọng chế độ giảm hiệu ứng. Mỗi sản phẩm đều qua bản xem trước giao diện để bạn duyệt trước khi build.</p></div></div></div></section>
<section id="process"><div class="wrap"><div class="rv"><span class="eyebrow">Hợp tác</span><h2 class="h2">Quy trình nhận phần mềm / tự động hóa may đo</h2></div>
<div class="steps"><div class="step glass rv"><h3>Tiếp nhận</h3><p>Trao đổi mục tiêu, người dùng và phạm vi — chốt yêu cầu rõ ràng.</p></div><div class="step glass rv"><h3>Prototype giao diện</h3><p>Bạn xem và chỉnh bản giao diện tương tác trước khi viết code thật.</p></div><div class="step glass rv"><h3>Build &amp; kiểm thử</h3><p>Xây dựng, kiểm thử trên thiết bị thật, báo cáo tiến độ theo mốc.</p></div><div class="step glass rv"><h3>Bàn giao &amp; bảo hành</h3><p>Bàn giao mã nguồn/bản cài, hướng dẫn sử dụng và bảo hành.</p></div></div></div></section>${ctaCard}`,
});

/* ---------- sitemap + robots ---------- */
const pages = ['', 'projects.html', 'ai-hub.html', 'about.html'];
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `<url><loc>${ORIGIN}/${p}</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${ORIGIN}/sitemap.xml\n`);
console.log('built', pages.length, 'pages ->', OUT);
