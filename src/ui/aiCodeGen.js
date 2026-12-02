// AI Web App Code Generator — sinh code Web THẬT bằng model AI do người dùng cấu hình.
// Chạy hoàn toàn phía client: dùng key của chính người dùng (localStorage, qua apiProviders),
// tuyệt đối KHÔNG nhúng key server vào bundle. Không có key -> trả về lỗi 'no-key' và
// luồng Xưởng Thật giữ nguyên giao diện mẫu.
import { getActiveApiConfig } from './apiProviders.js';

const QUOTA_KEY = 'mrt_ai_codegen_quota_v1';
const CACHE_KEY = 'mrt_ai_codegen_cache_v1';

export const AI_CODEGEN_MAX_PER_DAY = 5;
export const AI_CODEGEN_MAX_HTML_CHARS = 150000;
const CACHE_MAX_ENTRIES = 3;
const MAX_OUTPUT_TOKENS = 6000;

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Bỏ qua khi localStorage đầy — quota/cache chỉ là tiện ích, không chặn luồng chính.
  }
}

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function hashKey(str) {
  let h = 5381;
  const s = String(str || '');
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
  return `h${h.toString(36)}_${s.length}`;
}

export function getAiCodegenStatus() {
  const cfg = getActiveApiConfig();
  const quota = readJson(QUOTA_KEY, {});
  const usedToday = quota.date === todayStr() ? Number(quota.count) || 0 : 0;
  const cache = readJson(CACHE_KEY, {});
  return {
    keyConfigured: Boolean(cfg.apiKey),
    provider: cfg.provider,
    providerLabel: cfg.providerLabel,
    model: cfg.model,
    usedToday,
    remaining: Math.max(0, AI_CODEGEN_MAX_PER_DAY - usedToday),
    cachedCount: Object.keys(cache).length,
  };
}

function consumeQuota() {
  const quota = readJson(QUOTA_KEY, {});
  const next = quota.date === todayStr()
    ? { date: quota.date, count: (Number(quota.count) || 0) + 1 }
    : { date: todayStr(), count: 1 };
  writeJson(QUOTA_KEY, next);
  return next.count;
}

function readCache(cacheKey) {
  const cache = readJson(CACHE_KEY, {});
  const hit = cache[cacheKey];
  if (hit && typeof hit.html === 'string' && hit.html.length > 500) return hit;
  return null;
}

function writeCache(cacheKey, entry) {
  const cache = readJson(CACHE_KEY, {});
  cache[cacheKey] = entry;
  const keys = Object.keys(cache);
  if (keys.length > CACHE_MAX_ENTRIES) {
    // Giữ lại các mục mới nhất theo thời gian lưu.
    keys
      .sort((a, b) => (cache[a].at || 0) - (cache[b].at || 0))
      .slice(0, keys.length - CACHE_MAX_ENTRIES)
      .forEach((k) => delete cache[k]);
  }
  writeJson(CACHE_KEY, cache);
}

function buildCodePrompt({ name, description, blueprint, feedback }) {
  const bp = blueprint || {};
  const screens = (bp.uiSpec?.screens || []).slice(0, 8);
  const features = (bp.programmingDirection || []).slice(0, 8);
  const theme = bp.uiSpec?.theme === 'light' ? 'sáng' : 'tối';
  const accent = bp.uiSpec?.accentColor || '#38bdf8';
  const lines = [
    'Bạn là lập trình viên front-end senior. Tạo MỘT file HTML hoàn chỉnh (HTML + CSS + JavaScript trong cùng một file) cho ứng dụng web sau. Giao diện tiếng Việt, chạy được ngay khi mở file.',
    '',
    `Tên ứng dụng: ${name}`,
    `Mô tả yêu cầu: ${description || name}`,
    screens.length ? `Màn hình cần có: ${screens.join(' | ')}` : '',
    features.length ? `Hướng lập trình: ${features.join(' | ')}` : '',
    `Chủ đề: ${theme}, màu nhấn: ${accent}.`,
    feedback ? `Yêu cầu chỉnh sửa thêm (bắt buộc áp dụng): ${feedback}` : '',
    '',
    'Yêu cầu kỹ thuật (bắt buộc):',
    '- Chỉ dùng HTML/CSS/JS thuần trong file. KHÔNG dùng thư viện ngoài, KHÔNG dùng CDN, KHÔNG dùng ảnh/video/link ngoài.',
    '- Dữ liệu mẫu phải bám sát mô tả yêu cầu, có sẵn vài bản ghi mẫu thật.',
    '- Có chức năng thêm/sửa/xóa/tìm kiếm hoạt động thật, lưu bằng localStorage (bọc mọi truy cập localStorage trong try/catch).',
    '- Bố cục responsive, hiện đại, có khu vực thống kê tổng quan.',
    '- CHỈ trả về mã HTML thuần, không giải thích, không bọc trong ```.',
  ];
  return lines.filter(Boolean).join('\n');
}

async function callChatModel({ provider, model, apiKey, baseUrl, prompt }) {
  if (provider === 'gemini') {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { maxOutputTokens: MAX_OUTPUT_TOKENS, temperature: 0.4 },
        }),
      }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data?.error?.message || `Gemini HTTP ${res.status}`);
    return data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
  }
  if (provider === 'anthropic') {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model,
        max_tokens: MAX_OUTPUT_TOKENS,
        messages: [{ role: 'user', content: prompt }],
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data?.error?.message || `Anthropic HTTP ${res.status}`);
    return (data?.content || []).map((c) => c.text || '').join('');
  }
  const base = String(baseUrl || 'https://api.openai.com/v1').replace(/\/+$/, '');
  const res = await fetch(`${base}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model,
      messages: [{ role: 'user', content: prompt }],
      max_tokens: MAX_OUTPUT_TOKENS,
      temperature: 0.4,
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error?.message || `HTTP ${res.status}`);
  return data?.choices?.[0]?.message?.content || '';
}

/** Tách mã HTML thuần từ output của model (bỏ markdown fence / lời dẫn). */
export function extractHtml(raw) {
  let text = String(raw || '').trim();
  if (!text) return '';
  const fence = text.match(/```(?:html)?\s*([\s\S]*?)```/i);
  if (fence) text = fence[1].trim();
  const start = text.search(/<!doctype html|<html/i);
  if (start > 0) text = text.slice(start);
  const end = text.toLowerCase().lastIndexOf('</html>');
  if (end >= 0) text = text.slice(0, end + 7);
  return text.trim();
}

/** Làm sạch: gỡ tài nguyên ngoài (script/link/img từ CDN) khỏi HTML sinh ra. */
export function sanitizeGeneratedHtml(html) {
  let out = String(html || '');
  out = out.replace(/<script[^>]+src=["']https?:[^"']*["'][^>]*>\s*<\/script\s*>/gi, '');
  out = out.replace(/<script[^>]+src=["']https?:[^"']*["'][^>]*\/?>/gi, '');
  out = out.replace(/<link[^>]+href=["']https?:[^"']*["'][^>]*>/gi, '');
  out = out.replace(/<img([^>]*)\s+src=["']https?:[^"']*["']/gi, '<img$1');
  return out;
}

function extractInlineScripts(html) {
  const scripts = [];
  const re = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script\s*>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    if (m[1] && m[1].trim()) scripts.push(m[1]);
  }
  return scripts;
}

/**
 * Kiểm thử thật tối thiểu trên HTML: đo kích thước, kiểm tra cú pháp JS nội tuyến.
 * Trả về { ok, bytes, scriptCount, syntaxErrors[] } — KHÔNG dùng số liệu giả.
 */
export function checkAiWebAppHtml(html) {
  const text = String(html || '');
  const bytes = new TextEncoder().encode(text).length;
  const scripts = extractInlineScripts(text);
  const syntaxErrors = [];
  for (const code of scripts) {
    try {
      // Chỉ kiểm tra cú pháp, không thực thi.
      new Function(code); // eslint-disable-line no-new-func
    } catch (err) {
      syntaxErrors.push(String(err?.message || err).slice(0, 200));
      if (syntaxErrors.length >= 3) break;
    }
  }
  return {
    ok: text.includes('<html') && text.includes('</html>') && syntaxErrors.length === 0,
    bytes,
    scriptCount: scripts.length,
    syntaxErrors,
  };
}

/** Chèn bộ thu lỗi console vào HTML preview để đo lỗi runtime thật qua postMessage. */
export function injectPreviewErrorCollector(html) {
  const collector = `<script>(function(){function rep(m){try{window.parent.postMessage({type:'mrt-preview-error',message:String(m).slice(0,300)},'*');}catch(e){}}window.addEventListener('error',function(e){rep(e.message||'JS error');});window.addEventListener('unhandledrejection',function(e){rep(e.reason&&e.reason.message?e.reason.message:e.reason);});})();</script>`;
  const text = String(html || '');
  if (text.includes('mrt-preview-error')) return text;
  const headIdx = text.search(/<head[^>]*>/i);
  if (headIdx >= 0) {
    const end = text.indexOf('>', headIdx) + 1;
    return text.slice(0, end) + collector + text.slice(end);
  }
  return collector + text;
}

/**
 * Sinh code Web thật bằng AI. Trả về:
 * { ok, html, model, provider, cached, bytes, syntaxErrors, error, errorCode }
 * errorCode: 'no-key' | 'quota' | 'invalid' | 'api' | 'empty'
 */
export async function generateAiWebApp({ name, description, blueprint, feedback = '' }) {
  const cleanName = String(name || 'MRT SmartApp').trim();
  const cleanDesc = String(description || cleanName).trim();
  const rev = Number(blueprint?.revisionNumber) || 1;
  const cacheKey = hashKey([cleanName, cleanDesc, rev, String(feedback || '')].join('\n'));

  const cached = readCache(cacheKey);
  if (cached) {
    const check = checkAiWebAppHtml(cached.html);
    return {
      ok: true,
      html: cached.html,
      model: cached.model,
      provider: cached.provider,
      cached: true,
      bytes: check.bytes,
      syntaxErrors: check.syntaxErrors,
    };
  }

  const cfg = getActiveApiConfig();
  if (!cfg.apiKey) {
    return { ok: false, error: 'Chưa nhập API Key AI — dán key ở cổng cấu hình AI để sinh code Web thật.', errorCode: 'no-key' };
  }
  const status = getAiCodegenStatus();
  if (status.remaining <= 0) {
    return { ok: false, error: `Đã hết ${AI_CODEGEN_MAX_PER_DAY} lượt sinh code AI hôm nay trên trình duyệt này (giới hạn để giữ quota miễn phí). Thử lại ngày mai.`, errorCode: 'quota' };
  }

  const prompt = buildCodePrompt({ name: cleanName, description: cleanDesc, blueprint, feedback });
  let raw;
  try {
    raw = await callChatModel({ provider: cfg.provider, model: cfg.model, apiKey: cfg.apiKey, baseUrl: cfg.baseUrl, prompt });
  } catch (err) {
    return { ok: false, error: `Không gọi được model AI (${cfg.providerLabel} ${cfg.model}): ${err?.message || err}`, errorCode: 'api' };
  }

  let html = sanitizeGeneratedHtml(extractHtml(raw));
  if (!html || html.length < 500 || !html.includes('<html') || !html.includes('</html>')) {
    return { ok: false, error: 'Model AI trả về nội dung không phải file HTML hoàn chỉnh — giữ nguyên giao diện mẫu.', errorCode: 'invalid' };
  }
  if (html.length > AI_CODEGEN_MAX_HTML_CHARS) {
    return { ok: false, error: `Code AI sinh ra quá dài (${Math.round(html.length / 1024)} KB, giới hạn ${Math.round(AI_CODEGEN_MAX_HTML_CHARS / 1024)} KB) — giữ nguyên giao diện mẫu.`, errorCode: 'invalid' };
  }

  const check = checkAiWebAppHtml(html);
  if (check.syntaxErrors.length > 0) {
    return { ok: false, error: `Code AI sinh ra lỗi cú pháp JS (${check.syntaxErrors[0]}) — giữ nguyên giao diện mẫu.`, errorCode: 'invalid', syntaxErrors: check.syntaxErrors };
  }

  consumeQuota();
  writeCache(cacheKey, { html, model: cfg.model, provider: cfg.provider, at: Date.now() });
  return {
    ok: true,
    html,
    model: cfg.model,
    provider: cfg.provider,
    cached: false,
    bytes: check.bytes,
    syntaxErrors: [],
  };
}
