// Sinh các trang tĩnh đa ngôn ngữ của nguyenthanhazt.tech: vi (gốc), en (/en/), zh (/zh/).
// Chạy: node site-src/build.mjs
import fs from 'node:fs';
import path from 'node:path';

const OUT = path.resolve(process.cwd(), 'site-mrt');
const ORIGIN = 'https://nguyenthanhazt.tech';
const LANGS = ['vi', 'en', 'zh', 'ja', 'ko', 'th', 'id', 'fr', 'de', 'es'];
const HTML_LANG = { vi: 'vi', en: 'en', zh: 'zh-CN', ja: 'ja', ko: 'ko', th: 'th', id: 'id', fr: 'fr', de: 'de', es: 'es' };
const OG_LOCALE = { vi: 'vi_VN', en: 'en_US', zh: 'zh_CN', ja: 'ja_JP', ko: 'ko_KR', th: 'th_TH', id: 'id_ID', fr: 'fr_FR', de: 'de_DE', es: 'es_ES' };
const LABEL = { vi: 'Tiếng Việt', en: 'English', zh: '中文', ja: '日本語', ko: '한국어', th: 'ไทย', id: 'Bahasa Indonesia', fr: 'Français', de: 'Deutsch', es: 'Español' };
const SHORT = { vi: 'VI', en: 'EN', zh: '中文', ja: '日本語', ko: '한국어', th: 'ไทย', id: 'ID', fr: 'FR', de: 'DE', es: 'ES' };
const BUILTIN = ['vi', 'en', 'zh'];
const REC = process.env.RECORD === '1';
const RECORDED = new Set();
const loadJson = (f) => { try { return JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'site-src/i18n', f), 'utf8')); } catch { return null; } };

/* ---------- biểu tượng & minh họa SVG ---------- */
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
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
};
const ico = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;

const svgAgents = `<svg viewBox="0 0 320 200" role="img" aria-label="Multi-Agent"><defs><linearGradient id="g1" x1="0" x2="1"><stop offset="0" stop-color="#38bdf8"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient></defs>
<g stroke="url(#g1)" stroke-width="1.6" fill="none" class="flow"><path d="M160 100 L60 40"/><path d="M160 100 L260 40"/><path d="M160 100 L50 150"/><path d="M160 100 L270 155"/><path d="M160 100 L160 30"/><path d="M160 100 L160 175"/></g>
<g fill="#0b1222" stroke="url(#g1)" stroke-width="2"><circle cx="160" cy="100" r="22"/><circle cx="60" cy="40" r="14" class="pulse"/><circle cx="260" cy="40" r="14" class="pulse" style="animation-delay:.4s"/><circle cx="50" cy="150" r="14" class="pulse" style="animation-delay:.8s"/><circle cx="270" cy="155" r="14" class="pulse" style="animation-delay:1.2s"/><circle cx="160" cy="30" r="12" class="pulse" style="animation-delay:1.6s"/><circle cx="160" cy="175" r="12" class="pulse" style="animation-delay:2s"/></g>
<g fill="#e9efff" font-size="10" font-family="monospace" text-anchor="middle"><text x="160" y="104">LEADER</text><text x="60" y="43">BA</text><text x="260" y="43">UX/UI</text><text x="50" y="153">DEV</text><text x="270" y="158">QA</text></g></svg>`;
const svgVoice = `<svg viewBox="0 0 320 200" role="img" aria-label="Voice & Screen-Vision"><rect x="26" y="24" width="268" height="118" rx="10" fill="none" stroke="rgba(125,211,252,.6)" stroke-width="1.5" stroke-dasharray="6 5" class="flow"/><g stroke="rgba(255,255,255,.18)"><path d="M40 52h120M40 70h180M40 88h140M40 106h160"/></g><circle cx="236" cy="96" r="6" fill="#34d399" class="pulse"/><g class="wave" fill="#38bdf8">${Array.from({ length: 17 }, (_, i) => `<rect x="${44 + i * 14}" y="152" width="7" height="38" rx="3" style="animation-delay:${(i % 6) * 0.15}s"/>`).join('')}</g></svg>`;
const svgBridge = `<svg viewBox="0 0 320 200" role="img" aria-label="Phone and PC"><rect x="24" y="48" width="70" height="120" rx="12" fill="#0b1222" stroke="#8b5cf6" stroke-width="2"/><rect x="34" y="58" width="50" height="22" rx="11" fill="#34d399" class="pulse"/><rect x="206" y="58" width="92" height="64" rx="8" fill="#0b1222" stroke="#38bdf8" stroke-width="2"/><rect x="226" y="132" width="52" height="8" rx="3" fill="#38bdf8"/><path d="M100 110 C140 110 170 90 200 90" stroke="url(#g1)" stroke-width="2" fill="none" class="flow"/><rect x="110" y="150" width="100" height="14" rx="7" fill="rgba(255,255,255,.1)"/><rect x="110" y="150" width="100" height="14" rx="7" fill="#34d399" class="bat"/></svg>`;
const svgHolo = `<svg viewBox="0 0 320 200" role="img" aria-label="Hologram"><g fill="none" stroke="#7dd3fc" stroke-width="1.4"><ellipse cx="160" cy="100" rx="70" ry="70" class="pulse"/><ellipse cx="160" cy="100" rx="70" ry="24"/><ellipse cx="160" cy="100" rx="24" ry="70"/><ellipse cx="160" cy="168" rx="90" ry="12" stroke="#8b5cf6" class="pulse"/></g></svg>`;
const svgCreative = `<svg viewBox="0 0 320 200" role="img" aria-label="Content"><rect x="40" y="30" width="150" height="110" rx="12" fill="none" stroke="#f0abfc" stroke-width="2"/><circle cx="85" cy="70" r="14" fill="#fbbf24" class="pulse"/><path d="M40 130l45-40 35 28 30-24 40 36z" fill="rgba(139,92,246,.45)"/><g fill="#7dd3fc" class="pulse"><path d="M232 52l5 12 12 5-12 5-5 12-5-12-12-5 12-5z"/><path d="M262 110l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/></g></svg>`;

const PAGES = ['index.html', 'projects.html', 'ai-hub.html', 'about.html'];

function build(lang) {
  const DICT = BUILTIN.includes(lang) ? null : (loadJson(lang + '.pages.json') || {});
  const t = (vi, en, zh) => {
    if (REC && lang === 'en') RECORDED.add(en);
    return lang === 'vi' ? vi : lang === 'en' ? en : lang === 'zh' ? zh : (DICT[en] ?? en);
  };
  const R = lang === 'vi' ? '' : '../';          // tiền tố tới thư mục gốc của site
  const A = `${R}assets/site/`;
  const dir = lang === 'vi' ? OUT : path.join(OUT, lang);
  fs.mkdirSync(dir, { recursive: true });
  const langHref = (l, file) => (l === lang ? file : `${lang === 'vi' ? '' : '../'}${l === 'vi' ? '' : l + '/'}${file}`);

  const NAV = [
    ['index.html', t('Trang chủ', 'Home', '首页'), 'home'],
    ['projects.html', t('Sản phẩm & Dự án', 'Products & Projects', '产品与项目'), 'projects'],
    ['ai-hub.html', 'AI Tech Hub', 'hub'],
    ['about.html', t('Về Nguyễn Thanh', 'About Nguyễn Thanh', '关于 Nguyễn Thanh'), 'about'],
  ];
  const chatLabel = t('Chat với Trợ lý AI', 'Chat with AI Assistant', '与 AI 助手聊天');
  const langSwitch = (file) => `<details class="lang"><summary aria-label="Language">${ico('globe')}<span>${SHORT[lang]}</span></summary><div class="lang-list" role="group" aria-label="Language">${LANGS.map((l) => `<a href="${langHref(l, file)}" hreflang="${HTML_LANG[l]}" lang="${HTML_LANG[l]}"${l === lang ? ' aria-current="true"' : ''}>${LABEL[l]}</a>`).join('')}</div></details>`;

  const header = (active, file) => `<header class="hdr"><div class="wrap"><div class="bar glass">
<a class="brand" href="index.html" aria-label="Nguyễn Thanh"><i>NT</i><span>Nguyễn Thanh<small>${t('Giải pháp IT & AI', 'IT & AI Solutions', 'IT 与 AI 解决方案')} · MRT SYSTEM</small></span></a>
<button class="burger" aria-label="${t('Mở menu', 'Open menu', '打开菜单')}" aria-expanded="false">${ico('menu')}</button>
<nav class="nav" aria-label="${t('Điều hướng chính', 'Main navigation', '主导航')}">${NAV.map(([h, tx, k]) => `<a href="${h}"${k === active ? ' aria-current="page"' : ''}>${tx}</a>`).join('')}${langSwitch(file)}<button class="cta cta-m" data-open-chat type="button">${ico('chat')} ${chatLabel}</button></nav>
<button class="cta" data-open-chat type="button">${ico('chat')} ${chatLabel}</button></div></div></header>`;

  const chatBody = () => `<div class="msgs" aria-live="polite"></div>
<form class="ask" autocomplete="off"><input type="text" placeholder="${t('Hỏi về dự án, công cụ AI, hợp tác…', 'Ask about projects, AI tools, collaboration…', '询问项目、AI 工具或合作…')}" aria-label="${t('Câu hỏi của bạn', 'Your question', '你的问题')}" maxlength="500"><button class="btn primary sm" type="submit">${t('Gửi', 'Send', '发送')}</button></form>
<details class="keybox"><summary>${t('Dùng Gemini trực tiếp (tùy chọn)', 'Use Gemini directly (optional)', '直接使用 Gemini（可选）')}</summary>
<p style="margin:8px 0 0">${t('Dán API key Gemini của <b>bạn</b> để hỏi tự do. Key chỉ lưu trong trình duyệt này và gửi thẳng tới Google. Lấy key miễn phí tại', 'Paste <b>your own</b> Gemini API key to ask freely. The key stays in this browser and goes straight to Google. Get a free key at', '粘贴<b>你自己的</b> Gemini API 密钥即可自由提问。密钥只保存在此浏览器中，并直接发送给 Google。免费获取：')} <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener">Google AI Studio</a>.</p>
<input type="password" data-key placeholder="AIza…" autocomplete="off"><button class="btn sm" type="button" data-keysave>${t('Lưu key', 'Save key', '保存密钥')}</button> <button class="btn sm" type="button" data-keyclear>${t('Xóa key', 'Remove key', '删除密钥')}</button></details>`;

  const q1 = t('Gợi ý công cụ AI tối ưu quy trình làm việc', 'Suggest AI tools to optimise my workflow', '推荐能优化工作流程的 AI 工具');
  const q2 = t('Kiến trúc Multi-Agent hoạt động ra sao?', 'How does the Multi-Agent architecture work?', '多智能体架构是如何运作的？');
  const q3 = t('Nguyễn Thanh nhận làm phần mềm may đo như thế nào?', 'How does Nguyễn Thanh handle custom software?', 'Nguyễn Thanh 如何承接定制软件？');
  const badge = t('Trả lời có sẵn', 'Preset answers', '预设回答');

  const drawer = `<aside id="chat-drawer" class="drawer glass" aria-label="${chatLabel}"><div class="dh"><b>${ico('chat')} ${t('Trợ lý AI của Nguyễn Thanh', "Nguyễn Thanh's AI Assistant", 'Nguyễn Thanh 的 AI 助手')}</b><span class="badge" data-mode>${badge}</span><button class="x" aria-label="${t('Đóng', 'Close', '关闭')}">${ico('close')}</button></div>
<div class="suggest" style="margin:6px 0 10px"><button class="sg" type="button" data-intent="tools" data-q="${q1}">${t('Công cụ AI cho quy trình', 'AI tools for workflow', '流程 AI 工具')}</button><button class="sg" type="button" data-intent="agents" data-q="${q2}">${t('Multi-Agent hoạt động ra sao?', 'How Multi-Agent works', '多智能体如何运作')}</button></div>
${chatBody()}<p class="keybox" style="margin-top:8px">${t('Muốn trao đổi trực tiếp?', 'Prefer to talk directly?', '想直接沟通？')} <a href="https://zalo.me/0918499779" data-contact="zalo" target="_blank" rel="noopener" style="color:var(--a);text-decoration:underline">${t('Nhắn Zalo ngay', 'Message on Zalo', '通过 Zalo 联系')}</a></p></aside>`;

  const ctaCard = `<section class="rv"><div class="wrap"><div class="cta-card glass"><h2>${t('Cần phần mềm hoặc trợ lý AI làm theo yêu cầu?', 'Need custom software or an AI assistant?', '需要定制软件或 AI 助手？')}</h2>
<p>${t('Mình nhận phát triển phần mềm Windows/Android/Web, trợ lý AI và tự động hóa may đo — từ ý tưởng, bản xem trước giao diện đến bàn giao & bảo hành.', 'I build Windows/Android/Web software, AI assistants and automation to order — from the idea and a UI preview through to delivery and warranty.', '承接 Windows/Android/Web 软件、AI 助手与自动化定制——从创意、界面预览到交付与质保。')}</p>
<div class="links-row"><a class="btn primary" data-contact="zalo">${ico('chat')} ${t('Nhắn Zalo ngay', 'Message on Zalo', 'Zalo 联系')}</a><a class="btn" data-contact="linkedin">${ico('in')} LinkedIn</a><a class="btn" data-contact="github">${ico('gh')} GitHub</a><a class="btn" data-contact="email">${ico('mail')} Email</a></div></div></div></section>`;

  const footer = `<footer class="ftr"><div class="wrap"><div class="row"><span>© <span id="yr">2026</span> Nguyễn Thanh · MRT SYSTEM · ${t('TP. Hồ Chí Minh', 'Ho Chi Minh City', '胡志明市')}</span><span><a href="projects.html">${t('Dự án', 'Projects', '项目')}</a> · <a href="ai-hub.html">AI Tech Hub</a> · <a href="about.html">${t('Hợp tác', 'Collaborate', '合作')}</a> · <a data-contact="zalo">Zalo <span data-phone></span></a></span></div><p class="priv">${t('Chỉ ghi nhận lượt xem ẩn danh (quốc gia, trang, ngôn ngữ) — không lưu địa chỉ IP.', 'Only anonymous page views (country, page, language) are counted — no IP address is stored.', '仅统计匿名浏览数据（国家、页面、语言），不保存 IP 地址。')}</p></div></footer>`;

  function page({ file, title, desc, active, body, scripts = [], jsonld = '' }) {
    const url = (l) => `${ORIGIN}/${l === 'vi' ? '' : l + '/'}${file === 'index.html' ? '' : file}`;
    const alts = LANGS.map((l) => `<link rel="alternate" hreflang="${HTML_LANG[l]}" href="${url(l)}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${url('vi')}">`;
    const html = `<!doctype html>
<html lang="${HTML_LANG[lang]}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${title}</title><meta name="description" content="${desc}"><meta name="theme-color" content="#060a14"><link rel="canonical" href="${url(lang)}">${alts}
<meta property="og:type" content="website"><meta property="og:locale" content="${OG_LOCALE[lang]}"><meta property="og:site_name" content="Nguyễn Thanh · MRT SYSTEM"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:url" content="${url(lang)}"><meta property="og:image" content="${ORIGIN}/assets/site/img/avatar.jpg">
<meta name="twitter:card" content="summary"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"><link rel="stylesheet" href="${A}css/site.css"><script src="${A}i18n/${lang}.js"></script><script src="${A}js/theme.js"></script>${jsonld}</head>
<body>${header(active, file)}<main id="main">${body}</main>${footer}${drawer}<noscript><p class="noscript-note">${t('Trang hoạt động đầy đủ khi bật JavaScript.', 'This page works best with JavaScript enabled.', '开启 JavaScript 后页面功能更完整。')}</p></noscript>
<script src="${A}js/config.js"></script><script src="${A}js/site.js" defer></script><script src="${A}js/assistant.js" defer></script><script src="${A}js/analytics.js" defer></script>${scripts.map((s) => `<script src="${A}js/${s}.js" defer></script>`).join('')}
</body></html>`;
    fs.writeFileSync(path.join(dir, file), html, 'utf8');
  }

  const flagship = (cls, id, title, line, viz, tags, links) => `<article class="card glass ${cls} rv" id="f-${id}"><div class="viz">${viz}</div><div><h3>${title}</h3><p>${line}</p></div><div class="tags">${tags.map((x) => `<span class="chip">${x}</span>`).join('')}</div><div class="foot">${links}</div></article>`;
  const seeMore = t('Xem chi tiết', 'View details', '查看详情');
  const tryDemo = t('Dùng thử demo', 'Try the demo', '试用演示');

  /* ---------- TRANG CHỦ ---------- */
  page({
    file: 'index.html', active: 'home', scripts: ['hologram'],
    title: t('Nguyễn Thanh — Trợ lý AI, hệ thống Multi-Agent & phần mềm may đo', 'Nguyễn Thanh — AI assistants, Multi-Agent systems & custom software', 'Nguyễn Thanh — AI 助手、多智能体系统与定制软件'),
    desc: t('Nguyễn Thanh (MRT SYSTEM): xây trợ lý AI Desktop, hệ thống đa tác tử biên dịch ứng dụng đa nền tảng và tiện ích mobile. Xem dự án, thử trợ lý AI và AI Tech Hub.', 'Nguyễn Thanh (MRT SYSTEM): desktop AI assistant, a multi-agent system that builds cross-platform apps, and mobile utilities. See projects, try the AI assistant and the AI Tech Hub.', 'Nguyễn Thanh（MRT SYSTEM）：桌面 AI 助手、可构建跨平台应用的多智能体系统与移动工具。查看项目、试用 AI 助手并访问 AI 科技中心。'),
    jsonld: `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Person', name: 'Nguyễn Thanh', url: ORIGIN, jobTitle: t('Cung cấp giải pháp CNTT & Trí tuệ nhân tạo', 'IT & AI solutions provider', 'IT 与 AI 解决方案提供者'), telephone: '+84918499779', address: { '@type': 'PostalAddress', addressLocality: t('TP. Hồ Chí Minh', 'Ho Chi Minh City', '胡志明市'), addressCountry: 'VN' }, sameAs: ['https://github.com/nguyenthanhmrt'] })}</script>`,
    body: `
<section class="hero"><div class="wrap hero-grid">
<div><span class="eyebrow">Nguyễn Thanh · MRT SYSTEM</span>
<h1>${t('Cung cấp giải pháp <span class="grad">AI</span> và phần mềm cho công việc của bạn.', 'Delivering <span class="grad">AI</span> and software solutions for your work.', '为你的工作提供 <span class="grad">AI</span> 与软件解决方案。')}</h1>
<p class="lead">${t('Mình làm ra các công cụ dùng được ngay: <b>trợ lý nói tiếng Việt để điều khiển máy tính Windows</b>, <b>nhóm AI tự viết ứng dụng theo yêu cầu</b>, và <b>tiện ích nối điện thoại Android với máy tính</b>. Có bản làm sẵn, cũng nhận làm riêng theo nhu cầu của bạn.', 'I build tools you can use right away: <b>a Vietnamese voice assistant that controls Windows PCs</b>, <b>a team of AI agents that writes apps on request</b>, and <b>utilities that link an Android phone with a computer</b>. Ready-made versions available, and custom work on request.', '我开发即开即用的工具：<b>可用越南语语音控制 Windows 电脑的助手</b>、<b>按需求自动编写应用的 AI 团队</b>，以及<b>连接 Android 手机与电脑的实用工具</b>。既有现成版本，也可按你的需求定制。')}</p>
<div class="actions"><a class="btn primary" href="projects.html">${t('Khám phá Dự án AI →', 'Explore AI projects →', '探索 AI 项目 →')}</a><a class="btn" href="ai-hub.html#ranking">${t('Bảng xếp hạng AI', 'AI tools ranking', 'AI 工具排行榜')}</a></div>
<div class="trust"><span><b>10+</b>${t('năm CNTT & hệ thống', 'years in IT & systems', '年 IT 与系统经验')}</span><span><b>35+</b>${t('dự án AI & số hóa', 'AI & digital projects', '个 AI 与数字化项目')}</span><span><b>3</b>${t('sản phẩm mũi nhọn', 'flagship products', '款核心产品')}</span></div></div>
<div class="holo glass"><div class="screen"><canvas id="holo" aria-label="3D hologram"></canvas><span class="tag">J.A.R.V.I.S. · hologram preview</span></div>
<div class="chips"><span class="chip on">Hologram 3D</span><span class="chip">${t('Giọng nói tiếng Việt', 'Vietnamese voice', '越南语语音')}</span><span class="chip">Screen-Vision</span><span class="chip">Multi-Agent</span></div></div>
</div></section>

<section id="featured"><div class="wrap"><div class="sec-head rv"><div><span class="eyebrow">${t('Dự án mũi nhọn', 'Flagship projects', '核心项目')}</span><h2 class="h2">${t('3 sản phẩm tiêu biểu', '3 signature products', '3 款代表产品')}</h2><p class="lead">${t('Mỗi sản phẩm giải một bài toán cụ thể — xem chi tiết hoặc dùng thử ngay.', 'Each product solves one concrete problem — see details or try it now.', '每款产品解决一个具体问题——查看详情或立即试用。')}</p></div><a class="btn sm" href="projects.html">${t('Xem tất cả dự án', 'All projects', '全部项目')}</a></div>
<div class="bento">
${flagship('b1', 'multi-agent', 'Multi-Agent AI Pipeline', t('Văn phòng 3D với nhiều AI Agent phân tích, thiết kế, viết code và QA — bạn nghiệm thu giao diện thật rồi mới bàn giao.', 'A 3D office where AI agents analyse, design, code and test — you approve the real UI before delivery.', '3D 虚拟办公室里，多个 AI 智能体分工分析、设计、编码与测试——你先验收真实界面再交付。'), svgAgents, [t('19 AI Agent', '19 AI agents', '19 个 AI 智能体'), 'Three.js', 'Windows · Android · Web', 'Gemini'], `<a class="btn primary sm" href="projects.html#multi-agent">${seeMore}</a><a class="btn sm" href="${R}mrt-soft-hub/?lang=${lang}">${tryDemo}</a>`)}
${flagship('b2', 'desktop-ai', t('Trợ lý AI Desktop', 'Desktop AI Assistant', '桌面 AI 助手'), t('Ra lệnh bằng tiếng Việt, AI nhìn màn hình và tự thao tác trên Windows.', 'Give voice commands in Vietnamese; the AI sees your screen and operates Windows for you.', '用越南语下达语音指令，AI 看着屏幕自动操作 Windows。'), svgVoice, ['Screen-Vision', t('Giọng nói', 'Voice', '语音'), 'Tauri'], `<a class="btn primary sm" href="projects.html#desktop-ai">${seeMore}</a>`)}
${flagship('b3', 'originos', t('OriginOS & Pin Android–PC', 'OriginOS & Android–PC Battery', 'OriginOS 与 Android–PC 电池工具'), t('Cầu nối Đảo nguyên tử và công cụ quản lý pin giữa điện thoại với máy tính.', 'A bridge for OriginOS Atomic Island and a battery manager between phone and computer.', 'OriginOS 原子岛桥接，以及手机与电脑之间的电池管理工具。'), svgBridge, ['OriginOS', 'Android', 'PC'], `<a class="btn primary sm" href="projects.html#originos">${seeMore}</a>`)}
</div></div></section>

<section id="ask"><div class="wrap rv"><div class="ai-bar glass" id="ai-bar">
<div class="ai-top"><div><span class="eyebrow">${t('Trải nghiệm AI trực tiếp', 'Live AI experience', 'AI 实时体验')}</span><h2 class="h2" style="margin-top:8px">${t('Hỏi thẳng Trợ lý AI của Nguyễn Thanh', "Ask Nguyễn Thanh's AI assistant directly", '直接向 Nguyễn Thanh 的 AI 助手提问')}</h2><p class="lead" style="font-size:15px">${t('Bấm một gợi ý bên dưới hoặc tự đặt câu hỏi. Dán key Gemini của bạn để trò chuyện tự do.', 'Tap a suggestion below or ask your own question. Paste your Gemini key to chat freely.', '点击下方建议或自行提问。粘贴你的 Gemini 密钥即可自由对话。')}</p></div><span class="badge" data-mode>${badge}</span></div>
<div class="suggest"><button class="sg" type="button" data-intent="tools" data-q="${q1}">${ico('bulb')} ${t('Gợi ý công cụ AI tối ưu quy trình', 'AI tools to optimise workflow', '优化流程的 AI 工具')}</button><button class="sg" type="button" data-intent="agents" data-q="${q2}">${ico('agents')} ${q2}</button><button class="sg" type="button" data-intent="custom" data-q="${q3}">${ico('wrench')} ${t('Nhận làm phần mềm may đo thế nào?', 'How custom software works', '定制软件流程')}</button></div>
${chatBody()}</div></div></section>

<section id="hub" data-lazy-script="${A}js/hub.js"><div class="wrap"><div class="sec-head rv"><div><span class="eyebrow">AI Tech Hub</span><h2 class="h2">${t('Cập nhật mỗi ngày', 'Updated daily', '每日更新')}</h2><p class="lead">${t('Công cụ AI đáng thử và những gì đang nổi trên GitHub & tin AI.', 'AI tools worth trying and what is trending on GitHub and in AI news.', '值得尝试的 AI 工具，以及 GitHub 与 AI 新闻中的热门内容。')}</p></div><span data-feed-stamp class="stamp"></span></div>
<div class="two">
<div class="panel glass rv"><h3>${t('Top 5 công cụ AI nổi bật', 'Top 5 AI tools', 'AI 工具 Top 5')} <a class="btn sm" href="ai-hub.html#ranking">${t('Xem tất cả', 'See all', '查看全部')}</a></h3><ol class="rank" id="tools-top"><li class="skel"></li><li class="skel"></li><li class="skel"></li></ol></div>
<div class="panel glass rv"><h3>${t('GitHub Trending & Tin AI', 'GitHub Trending & AI News', 'GitHub 热门与 AI 新闻')} <a class="btn sm" href="ai-hub.html#feed">${t('Xem thêm', 'More', '更多')}</a></h3><ul class="feed" id="gh-feed" data-max="3"></ul><div style="height:12px"></div><ul class="feed" id="news-feed" data-max="3"></ul></div>
</div></div></section>
${ctaCard}`,
  });

  /* ---------- SẢN PHẨM & DỰ ÁN ---------- */
  const proj = ({ id, title, viz, status, tags, lead, points, links }) => `<article class="proj glass rv" id="${id}"><div class="viz">${viz}</div><div><h3>${title}</h3><p>${lead}</p><div class="meta"><span class="badge live">${status}</span>${tags.map((x) => `<span class="chip">${x}</span>`).join('')}</div><ul>${points.map((p) => `<li>${p}</li>`).join('')}</ul><div class="links">${links}</div></div></article>`;
  const ask = (what) => `<a class="btn sm" data-contact="zalo">${t(`Hỏi về ${what[0]} qua Zalo`, `Ask about ${what[1]} on Zalo`, `通过 Zalo 咨询${what[2]}`)}</a>`;
  const contactDemo = t('Liên hệ để xem demo và nhận bản dùng thử.', 'Contact me for a demo and a trial build.', '欢迎联系获取演示与试用版。');

  page({
    file: 'projects.html', active: 'projects',
    title: t('Sản phẩm & Dự án — Trợ lý AI Desktop, Multi-Agent, OriginOS | Nguyễn Thanh', 'Products & Projects — Desktop AI Assistant, Multi-Agent, OriginOS | Nguyễn Thanh', '产品与项目 — 桌面 AI 助手、多智能体、OriginOS | Nguyễn Thanh'),
    desc: t('Các sản phẩm của Nguyễn Thanh theo nền tảng: tự động hóa Desktop & AI, kiến trúc đa tác tử Multi-Agent, tiện ích mobile và hệ sinh thái.', "Nguyễn Thanh's products by platform: desktop & AI automation, multi-agent architecture, mobile utilities and ecosystem.", 'Nguyễn Thanh 的产品按平台分类：桌面与 AI 自动化、多智能体架构、移动工具与生态。'),
    body: `<section><div class="wrap"><div class="rv"><span class="eyebrow">${t('Sản phẩm & Dự án', 'Products & Projects', '产品与项目')}</span><h1 class="h2" style="font-size:clamp(30px,4.4vw,48px)">${t('Giải pháp theo từng nền tảng', 'Solutions by platform', '按平台划分的解决方案')}</h1><p class="lead">${t('Dự án được nhóm theo nơi chúng chạy. Mỗi mục có liên kết neo riêng để chia sẻ.', 'Projects are grouped by where they run. Each has its own anchor link for sharing.', '项目按运行平台分组，每个项目都有独立的锚点链接便于分享。')}</p></div>

<div class="group" id="desktop-group"><h2 class="rv" style="margin-top:34px">${ico('desktop')} ${t('Tự động hóa Desktop & AI', 'Desktop & AI Automation', '桌面与 AI 自动化')}</h2><div class="proj-list">
${proj({ id: 'desktop-ai', title: t('Trợ lý AI Desktop — Screen-Vision & Giọng nói', 'Desktop AI Assistant — Screen-Vision & Voice', '桌面 AI 助手 — Screen-Vision 与语音'), viz: svgVoice, status: t('Đang dùng · GitHub công khai', 'In use · Public on GitHub', '使用中 · GitHub 公开'), tags: ['Tauri v2', 'React', 'Gemini', 'Windows'], lead: t('Điều khiển và tự động hóa Windows bằng giọng nói tiếng Việt; AI nhìn màn hình để tự thao tác.', 'Control and automate Windows by Vietnamese voice; the AI looks at the screen to act on its own.', '用越南语语音控制并自动化 Windows；AI 通过观察屏幕自行操作。'),
    points: [t('<b>Screen-Vision:</b> chụp màn hình, di chuột/gõ phím theo tọa độ qua function calling.', '<b>Screen-Vision:</b> captures the screen and moves the mouse / types by coordinates via function calling.', '<b>Screen-Vision：</b>截取屏幕，并通过函数调用按坐标移动鼠标、输入按键。'), t('<b>An toàn:</b> xác nhận trước lệnh nguy hiểm, xóa file vào Thùng rác, mật khẩu lưu dạng băm.', '<b>Safe by design:</b> confirmation before risky commands, deletions go to the Recycle Bin, passwords stored as hashes.', '<b>安全设计：</b>危险指令先确认，删除的文件进入回收站，密码以哈希形式保存。'), t('<b>Giọng đọc offline</b> bằng CIT Voice Studio; tự chọn mô hình Gemini mới nhất và chuyển khi hết hạn mức.', '<b>Offline voice</b> via CIT Voice Studio; automatically picks the newest Gemini model and switches when quota runs out.', '通过 CIT Voice Studio 提供<b>离线语音朗读</b>；自动选择最新 Gemini 模型，额度用尽时自动切换。')],
    links: `<a class="btn primary sm" href="https://github.com/nguyenthanhmrt/voiceai-assistant-ultra" target="_blank" rel="noopener">GitHub</a><a class="btn sm" href="https://nguyenthanhmrt.github.io/voiceai-assistant-ultra/" target="_blank" rel="noopener">${t('Trang giới thiệu & tải về', 'Overview & download', '介绍与下载')}</a>` })}
${proj({ id: 'jarvis', title: t('Trợ lý 3D Hologram J.A.R.V.I.S.', 'J.A.R.V.I.S. 3D Hologram Assistant', 'J.A.R.V.I.S. 3D 全息助手'), viz: svgHolo, status: t('Bản nội bộ', 'Internal build', '内部版本'), tags: ['3D', 'Hologram', 'Windows', 'AI'], lead: t('Trợ lý AI hiển thị dạng hologram 3D trên Windows — giao diện điều khiển lấy cảm hứng từ J.A.R.V.I.S.', 'An AI assistant shown as a 3D hologram on Windows, with a control UI inspired by J.A.R.V.I.S.', '在 Windows 上以 3D 全息形式呈现的 AI 助手，控制界面灵感来自 J.A.R.V.I.S.。'),
    points: [t('Mã nguồn hiện để riêng tư.', 'Source code is currently private.', '源代码目前不公开。'), t('Liên hệ để xem demo trực tiếp hoặc đặt phiên bản tùy biến.', 'Contact me for a live demo or a customised version.', '欢迎联系以观看现场演示或定制版本。')], links: ask(['J.A.R.V.I.S.', 'J.A.R.V.I.S.', ' J.A.R.V.I.S.']) })}
${proj({ id: 'creative-tools', title: t('Tự động hóa sáng tạo nội dung & chỉnh sửa ảnh AI', 'Content Creation Automation & AI Photo Editing', '内容创作自动化与 AI 修图'), viz: svgCreative, status: t('Đang hoàn thiện', 'In progress', '完善中'), tags: ['Content', t('Ảnh AI', 'AI photo', 'AI 图像'), 'Automation'], lead: t('Bộ công cụ tự động hóa chuỗi công việc tạo nội dung và chỉnh sửa ảnh bằng AI.', 'A toolkit that automates content-creation workflows and AI photo editing.', '自动化内容创作流程与 AI 修图的工具集。'),
    points: [t('Rút ngắn các thao tác lặp lại khi làm nội dung.', 'Cuts the repetitive steps of content work.', '减少内容制作中的重复操作。'), t('Liên hệ để biết tiến độ hoặc đặt quy trình may đo.', 'Contact me for progress or a tailored workflow.', '欢迎联系了解进度或定制流程。')], links: ask(['công cụ sáng tạo nội dung', 'the content tools', '内容创作工具']) })}
</div></div>

<div class="group" id="agents-group"><h2 class="rv">${ico('agents')} ${t('Kiến trúc Đa tác tử (Multi-Agent)', 'Multi-Agent Architecture', '多智能体（Multi-Agent）架构')}</h2><div class="proj-list">
${proj({ id: 'multi-agent', title: 'Multi-Agent AI Pipeline — MRT SOFT HUB', viz: svgAgents, status: t('Có demo trực tuyến', 'Live demo available', '提供在线演示'), tags: [t('19 AI Agent', '19 AI agents', '19 个 AI 智能体'), 'Three.js', 'Gemini', 'CIT Voice'], lead: t('Văn phòng ảo 3D, nơi các AI Agent phối hợp biên dịch ứng dụng đa nền tảng từ một yêu cầu.', 'A virtual 3D office where AI agents cooperate to build a cross-platform app from a single request.', '3D 虚拟办公室，多个 AI 智能体协作，将一个需求构建为跨平台应用。'),
    points: [t('<b>Quy trình có cổng nghiệm thu:</b> phân tích → dựng giao diện → build → bạn duyệt hoặc góp ý để agent sửa lại.', '<b>A pipeline with an approval gate:</b> analyse → build the UI → compile → you approve or give feedback and the agents revise.', '<b>带验收关卡的流程：</b>分析 → 搭建界面 → 编译 → 由你验收或提出意见，智能体据此修改。'), t('<b>Xưởng Thật</b> sinh mã nguồn thật cho Windows, Android, Web và giao diện xem trước tương tác.', '<b>The Real Factory</b> generates real source code for Windows, Android and Web, plus an interactive UI preview.', '<b>“真实工坊”</b>为 Windows、Android、Web 生成真实源代码，并提供可交互的界面预览。'), t('<b>Studio thiết kế</b> có prompt chỉnh sửa theo thời gian thực; mỗi agent có prompt và giọng báo cáo riêng.', '<b>Design Studio</b> lets you edit by prompt in real time; each agent has its own prompt and report voice.', '<b>设计工作室</b>支持实时提示词修改；每个智能体都有自己的提示词和汇报声音。'), t('Ra lệnh bằng giọng nói, tích hợp Gemini. Bản web chạy phần phân tích/giao diện/mã nguồn; build .EXE/.APK cần chạy trên máy.', 'Voice commands and Gemini integration. The web version runs analysis, UI and source code; building .EXE/.APK needs the app running on your PC.', '支持语音指令并集成 Gemini。网页版可运行分析、界面和源代码；构建 .EXE/.APK 需要在你的电脑上运行。')],
    links: `<a class="btn primary sm" href="${R}mrt-soft-hub/?lang=${lang}">${tryDemo}</a><a class="btn sm" href="https://github.com/nguyenthanhmrt/mrt-soft-hub" target="_blank" rel="noopener">GitHub</a><a class="btn sm" href="${R}agent-office/">${t('Phiên bản Agent Office', 'Agent Office version', 'Agent Office 版本')}</a><a class="btn sm" href="${R}pb3dauto/">${t('Phòng Kỹ thuật 3D', '3D Engineering Room', '3D 工程室')}</a>` })}
</div></div>

<div class="group" id="mobile-group"><h2 class="rv">${ico('phone')} ${t('Tiện ích Mobile & Hệ sinh thái', 'Mobile Utilities & Ecosystem', '移动工具与生态')}</h2><div class="proj-list">
${proj({ id: 'originos', title: t('Cầu nối OriginOS — Đảo nguyên tử', 'OriginOS Bridge — Atomic Island', 'OriginOS 桥接 — 原子岛'), viz: svgBridge, status: t('Tiện ích Android', 'Android utility', 'Android 工具'), tags: ['OriginOS', 'Android', t('Kết nối', 'Connectivity', '互联')], lead: t('Cầu nối giữa điện thoại chạy OriginOS (Đảo nguyên tử) và máy tính của bạn.', 'A bridge between an OriginOS phone (Atomic Island) and your computer.', '连接运行 OriginOS（原子岛）的手机与你的电脑。'), points: [contactDemo], links: ask(['cầu nối OriginOS', 'the OriginOS bridge', 'OriginOS 桥接']) })}
${proj({ id: 'battery-bridge', title: t('Công cụ quản lý pin Android–PC', 'Android–PC Battery Manager', 'Android–PC 电池管理工具'), viz: svgBridge, status: t('Tiện ích Android', 'Android utility', 'Android 工具'), tags: ['Android', t('Pin', 'Battery', '电池'), 'PC'], lead: t('Theo dõi và quản lý pin điện thoại Android ngay từ máy tính.', "Monitor and manage your Android phone's battery right from your computer.", '直接在电脑上监控和管理 Android 手机电池。'), points: [contactDemo], links: ask(['công cụ quản lý pin', 'the battery tool', '电池工具']) })}
</div>
<h3 class="rv" style="margin:34px 0 14px">${t('Thêm dự án khác', 'More projects', '更多项目')}</h3>
<div class="minis">
<a class="mini glass rv" href="https://github.com/nguyenthanhmrt/DrowsyGuard" target="_blank" rel="noopener"><b>DrowsyGuard</b><p>${t('Android phát hiện buồn ngủ thời gian thực bằng CameraX & ML Kit, cảnh báo và stream camera từ xa.', 'Android real-time drowsiness detection with CameraX & ML Kit, with alerts and remote camera streaming.', '基于 CameraX 与 ML Kit 的 Android 实时瞌睡检测，支持预警与远程摄像头推流。')}</p></a>
<a class="mini glass rv" href="https://github.com/nguyenthanhmrt/trolyviet" target="_blank" rel="noopener"><b>Trợ Lý Việt</b><p>${t('Trợ lý giọng nói AI tiếng Việt cho Android, giao diện Liquid Glass.', 'A Vietnamese AI voice assistant for Android with a Liquid Glass UI.', '面向 Android 的越南语 AI 语音助手，采用液态玻璃界面。')}</p></a>
<a class="mini glass rv" href="https://github.com/nguyenthanhmrt/cit-voice-studio" target="_blank" rel="noopener"><b>CIT Voice Studio</b><p>${t('Chuyển văn bản thành giọng tiếng Việt tự nhiên, chạy offline trên máy.', 'Turns text into natural Vietnamese speech, running offline on your machine.', '将文字转为自然的越南语语音，可在本机离线运行。')}</p></a>
<a class="mini glass rv" href="https://github.com/nguyenthanhmrt/cit-voice-clone" target="_blank" rel="noopener"><b>CIT Voice Clone</b><p>${t('Nhân bản giọng tiếng Việt, TTS 48 kHz kết nối với MRT SOFT HUB.', 'Vietnamese voice cloning with 48 kHz TTS, connected to MRT SOFT HUB.', '越南语声音克隆，48 kHz TTS，已接入 MRT SOFT HUB。')}</p></a>
<a class="mini glass rv" href="${R}models-3d.html"><b>${t('Mô hình 3D', '3D Models', '3D 模型')}</b><p>${t('Bộ sưu tập 3 dự án 3D AI tương tác trên trình duyệt.', 'A collection of 3 interactive 3D AI projects in the browser.', '3 个可在浏览器中交互的 3D AI 项目合集。')}</p></a>
</div></div></div></section>${ctaCard}`,
  });

  /* ---------- AI TECH HUB ---------- */
  page({
    file: 'ai-hub.html', active: 'hub', scripts: ['hub'],
    title: t('AI Tech Hub — Bảng xếp hạng công cụ AI, GitHub Trending & tin AI hằng ngày', 'AI Tech Hub — AI tools ranking, GitHub Trending & daily AI news', 'AI 科技中心 — AI 工具排行榜、GitHub 热门与每日 AI 资讯'),
    desc: t('Bảng xếp hạng công cụ AI lọc theo nhu cầu công việc, cùng luồng GitHub Trending và tin tức AI cập nhật tự động mỗi ngày.', 'An AI tools ranking filtered by need, plus GitHub Trending and AI news refreshed automatically every day.', '按需求筛选的 AI 工具排行榜，以及每天自动更新的 GitHub 热门项目与 AI 资讯。'),
    body: `<section><div class="wrap"><div class="rv"><span class="eyebrow">AI Tech Hub</span><h1 class="h2" style="font-size:clamp(30px,4.4vw,48px)">${t('Tài nguyên AI cập nhật mỗi ngày', 'AI resources, updated daily', '每日更新的 AI 资源')}</h1><p class="lead">${t('Bảng xếp hạng công cụ lọc theo nhu cầu và luồng tin tự cập nhật — lưu trang để quay lại tra cứu.', 'A ranking of tools you can filter by need, plus a self-updating news feed — bookmark it to come back.', '可按需求筛选的工具排行榜，以及自动更新的资讯流——收藏本页方便随时查阅。')}</p></div></div></section>
<section id="ranking" style="padding-top:10px"><div class="wrap"><div class="sec-head rv"><div><h2 class="h2">${ico('trophy')} ${t('Bảng xếp hạng công cụ AI', 'AI tools ranking', 'AI 工具排行榜')}</h2><p class="lead" style="font-size:15px">${t('Chọn nhu cầu để lọc.', 'Pick a need to filter.', '选择需求进行筛选。')} <span id="tools-note" class="stamp"></span></p></div></div><div class="filters" id="tool-filters"></div><div class="tools" id="tools-full"><div class="skel"></div></div></div></section>
<section id="feed"><div class="wrap"><div class="sec-head rv"><div><h2 class="h2">${ico('rss')} ${t('GitHub Trending & Tin AI', 'GitHub Trending & AI News', 'GitHub 热门与 AI 资讯')}</h2><p class="lead" style="font-size:15px">${t('Dữ liệu lấy trực tiếp từ GitHub và Hacker News, làm mới theo ngày.', 'Data comes live from GitHub and Hacker News, refreshed daily.', '数据直接来自 GitHub 与 Hacker News，每日刷新。')}</p></div><span data-feed-stamp class="stamp"></span></div>
<div class="two"><div class="panel glass rv"><h3>${t('GitHub Trending (LLM, 7 ngày)', 'GitHub Trending (LLM, 7 days)', 'GitHub 热门（LLM，7 天）')}</h3><ul class="feed" id="gh-feed" data-max="8"></ul></div><div class="panel glass rv"><h3>${t('Tin AI nổi bật', 'Top AI news', 'AI 热门资讯')}</h3><ul class="feed" id="news-feed" data-max="8"></ul></div></div></div></section>${ctaCard}`,
  });

  /* ---------- VỀ NGUYỄN THANH ---------- */
  const step = (a, b) => `<div class="step glass rv"><h3>${a}</h3><p>${b}</p></div>`;
  page({
    file: 'about.html', active: 'about',
    title: t('Về Nguyễn Thanh — Hồ sơ năng lực & nhận phát triển phần mềm may đo', 'About Nguyễn Thanh — Profile & custom software development', '关于 Nguyễn Thanh — 个人简介与定制软件开发'),
    desc: t('Hồ sơ năng lực kỹ thuật của Nguyễn Thanh, tư duy thiết kế giao diện Liquid Glass và quy trình nhận phát triển phần mềm/tự động hóa may đo.', "Nguyễn Thanh's technical profile, Liquid Glass design approach and how custom software / automation projects work.", 'Nguyễn Thanh 的技术履历、液态玻璃设计理念以及定制软件 / 自动化项目的合作流程。'),
    body: `<section><div class="wrap"><div class="about-grid">
<aside class="portrait glass rv"><img src="${A}img/avatar.jpg" alt="Nguyễn Thanh" width="480" height="643" loading="lazy"><div class="facts"><div><span>${t('Chức danh', 'Role', '职位')}</span><b>${t('Giải pháp IT & AI', 'IT & AI solutions', 'IT 与 AI 解决方案')}</b></div><div><span>${t('Hệ sinh thái', 'Ecosystem', '生态')}</span><b>MRT SYSTEM</b></div><div><span>${t('Khu vực', 'Location', '所在地')}</span><b>${t('TP. Hồ Chí Minh', 'Ho Chi Minh City', '胡志明市')}</b></div><div><span>Zalo</span><b data-phone></b></div></div></aside>
<div><div class="rv"><span class="eyebrow">${t('Về Nguyễn Thanh', 'About Nguyễn Thanh', '关于 Nguyễn Thanh')}</span><h1 class="h2" style="font-size:clamp(30px,4.4vw,46px)">${t('Kỹ thuật vững, ứng dụng AI thực tế', 'Solid engineering, practical AI', '扎实的技术，务实的 AI 应用')}</h1>
<p class="lead">${t('Cung cấp giải pháp Công nghệ thông tin & Trí tuệ nhân tạo; người sáng lập hệ sinh thái phần mềm MRT SYSTEM. Hơn một thập kỷ làm hạ tầng, phần mềm Windows & Android và AI ứng dụng — mục tiêu là đưa mô hình phức tạp thành sản phẩm dùng được ngay.', 'Providing IT & AI solutions; founder of the MRT SYSTEM software ecosystem. Over a decade across infrastructure, Windows & Android software and applied AI — the goal is to turn complex models into products you can use right away.', '提供 IT 与 AI 解决方案；MRT SYSTEM 软件生态创始人。十余年深耕基础设施、Windows 与 Android 软件和 AI 应用——目标是把复杂的模型变成即刻可用的产品。')}</p></div>
<div class="trust rv" style="margin:22px 0"><span><b>10+</b>${t('năm kinh nghiệm IT', 'years of IT experience', '年 IT 经验')}</span><span><b>35+</b>${t('dự án AI & số hóa', 'AI & digital projects', '个 AI 与数字化项目')}</span><span><b>2.000+</b>${t('người dùng & đối tác', 'users & partners', '用户与合作伙伴')}</span></div>
<h2 class="rv" style="font-size:22px;margin:26px 0 12px">${t('Chuyên môn', 'Expertise', '专长')}</h2><div class="skills rv"><span class="chip on">LLM & Agentic AI</span><span class="chip on">Computer Vision</span><span class="chip">RAG</span><span class="chip">PyTorch / TensorFlow</span><span class="chip">Python · FastAPI</span><span class="chip">TypeScript · React</span><span class="chip">Kotlin · Android</span><span class="chip">Docker · Kubernetes</span><span class="chip">Linux · CI/CD</span><span class="chip">${t('Bảo mật & hạ tầng', 'Security & infrastructure', '安全与基础设施')}</span></div>
<h2 class="rv" style="font-size:22px;margin:30px 0 8px">${t('Tư duy thiết kế: Liquid Glass', 'Design thinking: Liquid Glass', '设计理念：液态玻璃')}</h2>
<p class="lead rv" style="font-size:16px">${t('Giao diện kính lỏng trên nền tối: lớp kính mờ có viền sáng mảnh để nội dung nổi lên, độ tương phản cao để đọc tốt trên điện thoại, chuyển động tiết chế và tôn trọng chế độ giảm hiệu ứng. Mỗi sản phẩm đều qua bản xem trước giao diện để bạn duyệt trước khi build.', 'A liquid-glass interface on a dark background: frosted glass layers with a thin light edge so content stands out, high contrast for easy reading on phones, restrained motion that respects reduced-motion settings. Every product goes through a UI preview you approve before building.', '深色背景上的液态玻璃界面：带细亮边的磨砂玻璃层让内容更突出，高对比度便于手机阅读，动效克制并尊重“减少动态效果”设置。每款产品都先提供界面预览，由你确认后再开始构建。')}</p></div></div></div></section>
<section id="process"><div class="wrap"><div class="rv"><span class="eyebrow">${t('Hợp tác', 'Collaboration', '合作')}</span><h2 class="h2">${t('Quy trình nhận phần mềm / tự động hóa may đo', 'How custom software / automation works', '定制软件 / 自动化流程')}</h2></div>
<div class="steps">${step(t('Tiếp nhận', 'Intake', '需求对接'), t('Trao đổi mục tiêu, người dùng và phạm vi — chốt yêu cầu rõ ràng.', 'Discuss goals, users and scope — lock down clear requirements.', '沟通目标、用户与范围，确定清晰需求。'))}${step(t('Prototype giao diện', 'UI prototype', '界面原型'), t('Bạn xem và chỉnh bản giao diện tương tác trước khi viết code thật.', 'You review and adjust an interactive UI before real coding starts.', '在编写正式代码之前，你先查看并调整可交互界面。'))}${step(t('Build & kiểm thử', 'Build & test', '构建与测试'), t('Xây dựng, kiểm thử trên thiết bị thật, báo cáo tiến độ theo mốc.', 'Build and test on real devices, with milestone progress reports.', '开发并在真机上测试，按里程碑汇报进度。'))}${step(t('Bàn giao & bảo hành', 'Handover & warranty', '交付与质保'), t('Bàn giao mã nguồn/bản cài, hướng dẫn sử dụng và bảo hành.', 'Deliver source code/installers, user guidance and warranty.', '交付源代码/安装包、使用指导并提供质保。'))}</div></div></section>${ctaCard}`,
  });
}

LANGS.forEach(build);
if (REC) fs.writeFileSync(path.resolve(process.cwd(), 'site-src/i18n/source.pages.en.json'), JSON.stringify(Object.fromEntries([...RECORDED].map((k) => [k, k])), null, 1));
fs.mkdirSync(path.join(OUT, 'assets/site/i18n'), { recursive: true });
for (const l of LANGS) {
  let j = loadJson(l + '.js.json');
  if (!j) { j = loadJson('en.js.json'); console.warn('! thiếu ' + l + '.js.json — dùng bản English'); }
  if (!BUILTIN.includes(l)) { // hợp nhất từ khóa tra cứu: từ khóa của ngôn ngữ này + toàn bộ từ khóa gốc (vi/en/zh)
    const base = loadJson('en.js.json');
    j.kb = j.kb.map((e) => ({ ...e, keys: [...new Set([...(e.keys || []), ...((base.kb.find((x) => x.id === e.id) || {}).keys || [])])] }));
  }
  fs.writeFileSync(path.join(OUT, 'assets/site/i18n', l + '.js'), 'window.NT_I18N=' + JSON.stringify(j) + ';\n');
}

const urls = [];
for (const l of LANGS) for (const f of PAGES) urls.push(`${ORIGIN}/${l === 'vi' ? '' : l + '/'}${f === 'index.html' ? '' : f}`);
const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${ORIGIN}/sitemap.xml\n`);
console.log('built', urls.length, 'pages ->', OUT);
