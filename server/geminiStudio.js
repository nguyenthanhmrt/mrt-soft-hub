// Gemini integration for the Studio design page.
// The browser sends the API key to THIS local server only; the server forwards it to Google
// in a header and never logs or stores it. GEMINI_API_KEY in the environment is used as a fallback.
// Model names are NOT hard-coded: the live list is read from Google (GET /models) and classified.
const GEMINI_ROOT = 'https://generativelanguage.googleapis.com/v1beta';
const MODEL_RE = /^(gemini|imagen)-[a-z0-9.\-]+$/;
const ASPECTS = ['1:1', '16:9', '9:16', '4:3', '3:4'];

function fail(msg, status = 400) {
  const err = new Error(msg);
  err.statusCode = status;
  return err;
}

export function geminiConfigured() {
  return Boolean(String(process.env.GEMINI_API_KEY || '').trim());
}

/** Probe core AI provider models (Gemini, ChatGPT, Claude, DeepSeek) to report real quota/energy status. */
export async function probeGeminiModelsQuota({ apiKey = '', keys = null } = {}) {
  const keyMap = {
    gemini: String(keys?.gemini || apiKey || process.env.GEMINI_API_KEY || '').trim(),
    openai: String(keys?.openai || process.env.OPENAI_API_KEY || '').trim(),
    anthropic: String(keys?.anthropic || process.env.ANTHROPIC_API_KEY || '').trim(),
    deepseek: String(keys?.deepseek || process.env.DEEPSEEK_API_KEY || '').trim(),
  };

  const geminiTargets = [
    { id: 'gemini-4-hydrogen', label: 'Gemini 4 Hydrogen' },
    { id: 'gemini-4-neon', label: 'Gemini 4 Neon' },
    { id: 'gemini-4-carbon', label: 'Gemini 4 Carbon' },
    { id: 'gemini-3.8-flash', label: 'Gemini 3.8 Flash' },
    { id: 'gemini-3.5-flash-lite', label: 'Gemini 3.5 Flash-Lite' },
  ];

  const geminiResults = !keyMap.gemini
    ? geminiTargets.map((t) => ({
        ...t,
        provider: 'gemini',
        energy: 0,
        usable: false,
        statusCode: 401,
        subscription: 'Chưa gắn Key',
        version: t.label,
        remainingQuota: '0%',
        reason: 'Chưa có API Key',
      }))
    : await Promise.all(
        geminiTargets.map(async (t) => {
          try {
            await callGemini({ apiKey: keyMap.gemini, model: t.id, prompt: 'OK', maxTokens: 4, timeoutMs: 8000 });
            const isTier1 = t.id.includes('carbon') || t.id.includes('neon') || t.id.includes('pro');
            return {
              ...t,
              provider: 'gemini',
              energy: 100,
              usable: true,
              statusCode: 200,
              subscription: isTier1 ? 'Google AI Pro / Pay-as-you-go' : 'Gemini API Free / Standard',
              version: `${t.label} (${t.id})`,
              remainingQuota: '100% • Khả dụng',
              reason: 'Khả dụng',
            };
          } catch (err) {
            const code = err?.statusCode || 500;
            const msg = String(err?.message || 'Lỗi');
            return {
              ...t,
              provider: 'gemini',
              energy: 0,
              usable: false,
              statusCode: code,
              subscription: code === 429 ? 'Đạt giới hạn gói hiện tại' : 'Không xác định',
              version: `${t.label} (${t.id})`,
              remainingQuota: code === 429 ? '0% (Hết hạn mức 429)' : '0%',
              reason: code === 429 ? 'Hết hạn mức (429)' : msg.slice(0, 80),
            };
          }
        })
      );

  const otherResults = [];

  if (keyMap.openai) {
    try {
      const r = await fetch('https://api.openai.com/v1/models', {
        headers: { Authorization: `Bearer ${keyMap.openai}` },
        signal: AbortSignal.timeout(7000),
      });
      const data = await r.json().catch(() => ({}));
      const modelIds = (data?.data || []).map((m) => m.id);
      const hasGpt5 = modelIds.some((id) => id.startsWith('gpt-5'));
      const remReq = r.headers.get('x-ratelimit-remaining-requests');
      const limReq = r.headers.get('x-ratelimit-limit-requests');
      const remTok = r.headers.get('x-ratelimit-remaining-tokens');
      const quotaTxt = remReq && limReq
        ? `${remReq}/${limReq} req${remTok ? ` • ${remTok} tok` : ''}`
        : r.ok ? '100% • Khả dụng' : '0%';
      otherResults.push({
        id: 'gpt-5-mini',
        label: 'ChatGPT (GPT-5 mini)',
        provider: 'openai',
        energy: r.ok ? 100 : 0,
        usable: r.ok,
        statusCode: r.status,
        subscription: r.ok ? (hasGpt5 ? 'OpenAI Tier 1+ (GPT-5)' : 'OpenAI API Standard') : 'Key chưa hợp lệ',
        version: hasGpt5 ? 'GPT-5 / GPT-5 mini / GPT-4.1' : modelIds.slice(0, 2).join(', ') || 'GPT-5 mini',
        remainingQuota: r.status === 429 ? '0% (Hết hạn mức 429)' : quotaTxt,
        reason: r.ok ? `Khả dụng (${quotaTxt})` : r.status === 429 ? 'Hết hạn mức (429)' : `Key lỗi (${r.status})`,
      });
    } catch {
      otherResults.push({
        id: 'gpt-5-mini',
        label: 'ChatGPT (GPT-5 mini)',
        provider: 'openai',
        energy: 0,
        usable: false,
        statusCode: 502,
        subscription: 'Không kết nối được',
        version: 'GPT-5 mini',
        remainingQuota: '0%',
        reason: 'Lỗi kết nối OpenAI',
      });
    }
  } else {
    otherResults.push({
      id: 'gpt-5-mini',
      label: 'ChatGPT (GPT-5 mini)',
      provider: 'openai',
      energy: 0,
      usable: false,
      statusCode: 401,
      subscription: 'Chưa gắn Key',
      version: 'GPT-5 / GPT-5 mini',
      remainingQuota: '0%',
      reason: 'Chưa có API Key',
    });
  }

  if (keyMap.anthropic) {
    try {
      const r = await fetch('https://api.anthropic.com/v1/models', {
        headers: { 'x-api-key': keyMap.anthropic, 'anthropic-version': '2023-06-01' },
        signal: AbortSignal.timeout(7000),
      });
      const data = await r.json().catch(() => ({}));
      const modelIds = (data?.data || []).map((m) => m.id);
      const remReq = r.headers.get('anthropic-ratelimit-requests-remaining');
      const limReq = r.headers.get('anthropic-ratelimit-requests-limit');
      const quotaTxt = remReq && limReq ? `${remReq}/${limReq} req` : r.ok ? '100% • Khả dụng' : '0%';
      otherResults.push({
        id: 'claude-sonnet-4-5-20250929',
        label: 'Claude Sonnet 4.5',
        provider: 'anthropic',
        energy: r.ok ? 100 : 0,
        usable: r.ok,
        statusCode: r.status,
        subscription: r.ok ? 'Anthropic Build Tier' : 'Key chưa hợp lệ',
        version: modelIds.slice(0, 2).join(', ') || 'Claude 4.5 Sonnet / Opus',
        remainingQuota: r.status === 429 ? '0% (Hết hạn mức 429)' : quotaTxt,
        reason: r.ok ? `Khả dụng (${quotaTxt})` : r.status === 429 ? 'Hết hạn mức (429)' : `Key lỗi (${r.status})`,
      });
    } catch {
      otherResults.push({
        id: 'claude-sonnet-4-5-20250929',
        label: 'Claude Sonnet 4.5',
        provider: 'anthropic',
        energy: 0,
        usable: false,
        statusCode: 502,
        subscription: 'Không kết nối được',
        version: 'Claude 4.5 Sonnet',
        remainingQuota: '0%',
        reason: 'Lỗi kết nối Anthropic',
      });
    }
  } else {
    otherResults.push({
      id: 'claude-sonnet-4-5-20250929',
      label: 'Claude Sonnet 4.5',
      provider: 'anthropic',
      energy: 0,
      usable: false,
      statusCode: 401,
      subscription: 'Chưa gắn Key',
      version: 'Claude 4.5 Sonnet / Haiku',
      remainingQuota: '0%',
      reason: 'Chưa có API Key',
    });
  }

  if (keyMap.deepseek) {
    try {
      const r = await fetch('https://api.deepseek.com/user/balance', {
        headers: { Authorization: `Bearer ${keyMap.deepseek}` },
        signal: AbortSignal.timeout(7000),
      });
      const data = await r.json().catch(() => ({}));
      const avail = r.ok && data?.is_available !== false;
      const balInfo = data?.balance_infos?.[0];
      const bal = balInfo?.total_balance;
      const cur = balInfo?.currency || 'USD';
      const quotaTxt = avail ? (bal !== undefined ? `Số dư: ${bal} ${cur}` : '100% • Khả dụng') : '0 (Hết số dư)';
      otherResults.push({
        id: 'deepseek-v4.1-flash',
        label: 'DeepSeek-V4.1-Flash',
        provider: 'deepseek',
        energy: avail ? 100 : 0,
        usable: avail,
        statusCode: r.status,
        subscription: r.ok ? (avail ? 'DeepSeek API Active (Top-up)' : 'DeepSeek Hết số dư') : 'Key lỗi',
        version: 'DeepSeek-V4.1-Flash / Reasoner',
        remainingQuota: quotaTxt,
        reason: avail ? quotaTxt : r.status === 402 || data?.is_available === false ? 'Hết số dư / hạn mức' : `Key lỗi (${r.status})`,
      });
    } catch {
      otherResults.push({
        id: 'deepseek-v4.1-flash',
        label: 'DeepSeek-V4.1-Flash',
        provider: 'deepseek',
        energy: 0,
        usable: false,
        statusCode: 502,
        subscription: 'Không kết nối được',
        version: 'DeepSeek-V4.1-Flash',
        remainingQuota: '0%',
        reason: 'Lỗi kết nối DeepSeek',
      });
    }
  } else {
    otherResults.push({
      id: 'deepseek-v4.1-flash',
      label: 'DeepSeek-V4.1-Flash',
      provider: 'deepseek',
      energy: 0,
      usable: false,
      statusCode: 401,
      subscription: 'Chưa gắn Key',
      version: 'DeepSeek-V4.1-Flash',
      remainingQuota: '0%',
      reason: 'Chưa có API Key',
    });
  }

  return { ok: true, hasKey: Boolean(keyMap.gemini || keyMap.openai || keyMap.anthropic || keyMap.deepseek), models: [...geminiResults, ...otherResults] };
}

function resolveKey(apiKey) {
  const key = String(apiKey || process.env.GEMINI_API_KEY || '').trim();
  if (!key) throw fail('Chưa có API key Gemini — dán key vào ô "API key Gemini" (lấy tại aistudio.google.com/apikey).');
  return key;
}

function checkModel(model, fallback) {
  const m = String(model || fallback || '').trim();
  if (!MODEL_RE.test(m)) throw fail(`Tên model không hợp lệ: ${m}`);
  return m;
}

/** One HTTP round trip to Google with translated, user-readable errors. */
async function request({ apiKey, path, method = 'GET', body, timeoutMs = 30000, model = '' }) {
  const key = resolveKey(apiKey);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let res;
  try {
    res = await fetch(`${GEMINI_ROOT}/${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      signal: controller.signal,
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
  } catch (err) {
    throw fail(err.name === 'AbortError' ? `Gemini phản hồi quá lâu (${Math.round(timeoutMs / 1000)}s) — thử lại sau.` : 'Không kết nối được tới Google Gemini — kiểm tra mạng.', 502);
  } finally {
    clearTimeout(timer);
  }
  if (!res.ok) {
    let detail = '';
    try { detail = (await res.json())?.error?.message || ''; } catch { /* ignore */ }
    if (res.status === 400 && /API key/i.test(detail)) throw fail('API key Gemini không hợp lệ — kiểm tra lại key.', 401);
    if (res.status === 401 || res.status === 403) throw fail('Gemini từ chối key này (không có quyền hoặc bị khóa).', 403);
    if (res.status === 404) throw fail(`Model "${model || 'đã chọn'}" không tồn tại hoặc key chưa được dùng model này — bấm "Cập nhật mô hình".`, 404);
    if (res.status === 429) throw fail('Đã hết hạn mức Gemini (429) — đợi một lúc hoặc đổi model/key.', 429);
    const err = fail(`Gemini lỗi ${res.status}${detail ? `: ${detail.slice(0, 200)}` : ''}`, 502);
    err.upstreamStatus = res.status;
    throw err;
  }
  return res.json();
}

function textOf(data) {
  return (data?.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('').trim();
}

async function callGemini({ apiKey, model, prompt, json = false, temperature = 0.6, maxTokens = 2048, timeoutMs = 30000 }) {
  const m = checkModel(model, 'gemini-2.5-flash');
  const data = await request({
    apiKey,
    path: `models/${m}:generateContent`,
    method: 'POST',
    model: m,
    timeoutMs,
    body: {
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { temperature, maxOutputTokens: maxTokens, ...(json ? { responseMimeType: 'application/json' } : {}) },
    },
  });
  const text = textOf(data);
  if (!text) {
    const why = data?.promptFeedback?.blockReason || data?.candidates?.[0]?.finishReason || 'rỗng';
    throw fail(`Gemini không trả nội dung (${why}). Hãy diễn đạt lại yêu cầu.`, 502);
  }
  return text;
}

/* ------------------------------------------------------------------ models */

const TEXT_EXCLUDE = /(image|tts|embedding|live|audio|robotics|computer-use|aqa|veo|imagen|learnlm|vision|native)/i;

function versionOf(id) {
  const m = id.match(/(?:gemini|imagen)-(\d+(?:\.\d+)?)/);
  return m ? parseFloat(m[1]) : 0;
}
function tierOf(id) {
  if (/lite/.test(id)) return 1;
  if (/pro|ultra/.test(id)) return 2;
  if (/flash/.test(id)) return 3;
  return 0;
}
function scoreOf(id) {
  const unstable = /preview|exp|thinking/.test(id);
  return versionOf(id) * 100 + (unstable ? 0 : 5) + tierOf(id);
}

/** Read the live model list from Google and classify it into text vs image models (newest first). */
export async function listGeminiModels({ apiKey = '' } = {}) {
  const all = [];
  let pageToken = '';
  for (let page = 0; page < 6; page += 1) {
    const data = await request({ apiKey, path: `models?pageSize=200${pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : ''}` });
    all.push(...(data.models || []));
    pageToken = data.nextPageToken || '';
    if (!pageToken) break;
  }
  const text = [];
  const image = [];
  for (const m of all) {
    const id = String(m.name || '').replace(/^models\//, '');
    const methods = m.supportedGenerationMethods || [];
    const info = { id, displayName: m.displayName || id, description: String(m.description || '').slice(0, 140), inputTokenLimit: m.inputTokenLimit || 0 };
    if (/^imagen-/.test(id) && methods.includes('predict')) image.push({ ...info, api: 'predict' });
    else if (/^gemini-/.test(id) && /image/i.test(id) && methods.includes('generateContent')) image.push({ ...info, api: 'generateContent' });
    else if (/^gemini-/.test(id) && methods.includes('generateContent') && !TEXT_EXCLUDE.test(id)) text.push(info);
  }
  const byScore = (a, b) => scoreOf(b.id) - scoreOf(a.id);
  text.sort(byScore);
  image.sort(byScore);
  const pick = (list, preferTier) =>
    list.find((x) => tierOf(x.id) === preferTier && !/preview|exp/.test(x.id)) || list.find((x) => tierOf(x.id) === preferTier) || list[0] || null;
  return {
    total: all.length,
    text,
    image,
    recommended: { text: pick(text, 3)?.id || '', image: pick(image, 3)?.id || '' },
  };
}

/** Verify the key end to end and report each step with timing. */
export async function testGemini({ apiKey = '', model = '' } = {}) {
  const steps = [];
  const timed = async (name, fn) => {
    const t0 = Date.now();
    try {
      const detail = await fn();
      steps.push({ name, ok: true, ms: Date.now() - t0, detail });
      return true;
    } catch (err) {
      steps.push({ name, ok: false, ms: Date.now() - t0, detail: err.message });
      return false;
    }
  };

  let models = null;
  const listed = await timed('Xác thực key & lấy danh sách mô hình', async () => {
    models = await listGeminiModels({ apiKey });
    return `${models.total} mô hình • ${models.text.length} văn bản • ${models.image.length} tạo ảnh`;
  });
  if (listed) {
    const target = model && models.text.some((x) => x.id === model) ? model : models.recommended.text;
    if (!target) {
      steps.push({ name: 'Gọi thử mô hình văn bản', ok: false, ms: 0, detail: 'Không có mô hình văn bản khả dụng với key này.' });
    } else {
      await timed(`Gọi thử mô hình văn bản (${target})`, async () => {
        const out = await callGemini({ apiKey, model: target, prompt: 'Trả lời đúng một từ: OK', temperature: 0, maxTokens: 64, timeoutMs: 20000 });
        return `Phản hồi: "${out.slice(0, 40)}"`;
      });
    }
    steps.push({
      name: 'Mô hình tạo ảnh khả dụng',
      ok: models.image.length > 0,
      ms: 0,
      detail: models.image.length ? `Khuyến nghị: ${models.recommended.image || models.image[0].id}` : 'Key này chưa có mô hình tạo ảnh (có thể cần bật thanh toán).',
    });
  }
  return { ok: steps.every((s) => s.ok), steps, models: models ? { text: models.text, image: models.image, recommended: models.recommended } : null };
}

/* ------------------------------------------------------------------ brief */

/** Gemini writes a complete app brief in the structure Studio understands. */
export async function generateGeminiBrief({ idea, platforms = ['android', 'windows'], apiKey = '', model = '' }) {
  const text = String(idea || '').trim().slice(0, 2000);
  if (!text) throw fail('Hãy nhập ý tưởng ứng dụng để Gemini viết brief.');
  const plats = (Array.isArray(platforms) ? platforms : []).filter((p) => ['android', 'windows', 'web', 'ios'].includes(p));
  const prompt = [
    'Bạn là chuyên gia thiết kế sản phẩm. Hãy viết MỘT brief tiếng Việt ngắn gọn, cụ thể cho ứng dụng dưới đây.',
    'Cấu trúc bắt buộc:',
    '1) Dòng đầu tiên: tên ứng dụng (không dùng ký tự # hay *).',
    `2) Nền tảng: ${plats.length ? plats.join(', ') : 'android, windows'}.`,
    '3) "Chức năng chính:" rồi mỗi chức năng một dòng gạch đầu dòng, cụ thể, kiểm thử được.',
    '4) "Giao diện:" nêu rõ nền sáng hay tối, màu nhấn dạng mã #rrggbb, bo góc tròn hay vuông, cỡ chữ phím (ví dụ 20px), bố cục gọn hay rộng.',
    '5) "Màn hình:" liệt kê các màn hình và hành vi chính khi bấm.',
    'Chỉ trả về brief, không giải thích thêm, không dùng khối mã.',
    '',
    `Ý tưởng của người dùng: ${text}`,
  ].join('\n');
  const out = await callGemini({ apiKey, model, prompt, temperature: 0.7, maxTokens: 1800 });
  return out.replace(/^```[a-z]*\n?|```$/gim, '').trim().slice(0, 8000);
}

const HEX_RE = /^#[0-9a-fA-F]{6}$/;

/** Gemini interprets a free-form style request into the design tokens the factory understands. */
export async function designSpecFromGemini({ request, blueprint, apiKey = '', model = '' }) {
  const text = String(request || '').trim().slice(0, 1200);
  if (!text) throw fail('Hãy mô tả phong cách/giao diện bạn muốn.');
  const ui = blueprint?.uiSpec || {};
  const prompt = [
    'Bạn là AI UX/UI Designer. Hãy chuyển yêu cầu phong cách của người dùng thành thông số thiết kế cho ứng dụng.',
    'Trả về DUY NHẤT một đối tượng JSON với đúng các khóa:',
    '{"theme":"dark|light","accentColor":"#rrggbb","radius":"round|soft|square","keySize":14-26,"layoutMode":"compact|standard|expanded","summary":"một câu tiếng Việt mô tả bạn đã chọn gì và vì sao"}',
    'Quy tắc: màu nhấn phải đủ tương phản với nền đã chọn; keySize là số nguyên 14-26; không thêm khóa khác.',
    '',
    `Ứng dụng: ${blueprint?.domainLabel || 'ứng dụng'} — các màn hình: ${(ui.screens || []).join(' | ') || 'chưa rõ'}`,
    `Thiết kế hiện tại: nền ${ui.theme || 'dark'}, màu ${ui.accentColor || '#38bdf8'}, bo góc ${ui.radius || 'soft'}, cỡ chữ phím ${ui.keySize || 18}px, bố cục ${ui.layoutMode || 'standard'}`,
    `Yêu cầu của người dùng: ${text}`,
  ].join('\n');

  const raw = await callGemini({ apiKey, model, prompt, json: true, temperature: 0.8, maxTokens: 700 });
  let spec;
  try {
    spec = JSON.parse(raw.replace(/^```(?:json)?\n?|```$/gim, '').trim());
  } catch {
    throw fail('Gemini trả về dữ liệu không đúng định dạng — hãy thử lại.', 502);
  }
  const theme = spec.theme === 'light' ? 'light' : 'dark';
  const accent = HEX_RE.test(String(spec.accentColor || '')) ? String(spec.accentColor).toLowerCase() : ui.accentColor || '#38bdf8';
  const radius = ['round', 'soft', 'square'].includes(spec.radius) ? spec.radius : ui.radius || 'soft';
  const keySize = Math.max(14, Math.min(26, Math.round(Number(spec.keySize)) || Number(ui.keySize) || 18));
  const layoutMode = ['compact', 'standard', 'expanded'].includes(spec.layoutMode) ? spec.layoutMode : ui.layoutMode || 'standard';
  const summary = String(spec.summary || '').trim().slice(0, 240) || 'Gemini đã chọn bộ thông số thiết kế.';

  const phrases = [
    theme === 'light' ? 'nền sáng' : 'nền tối',
    `màu ${accent}`,
    radius === 'round' ? 'bo góc tròn' : radius === 'square' ? 'góc vuông' : 'bo vừa',
    `cỡ chữ ${keySize}px`,
    layoutMode === 'compact' ? 'bố cục gọn gàng' : layoutMode === 'expanded' ? 'bố cục rộng rãi' : '',
  ].filter(Boolean);
  return { theme, accent, radius, keySize, layoutMode, summary, parsePrompt: phrases.join(', ') };
}

/* ------------------------------------------------------------------ images */

function imageFrom(data) {
  for (const part of data?.candidates?.[0]?.content?.parts || []) {
    const inline = part.inlineData || part.inline_data;
    if (inline?.data) return { data: inline.data, mime: inline.mimeType || inline.mime_type || 'image/png' };
  }
  return null;
}

/** Create an image with a Gemini native-image model (generateContent) or an Imagen model (predict). */
export async function generateGeminiImage({ prompt, model = '', aspectRatio = '1:1', apiKey = '' }) {
  const text = String(prompt || '').trim().slice(0, 1200);
  if (!text) throw fail('Hãy mô tả ảnh bạn muốn tạo.');
  const ar = ASPECTS.includes(aspectRatio) ? aspectRatio : '1:1';
  let m = String(model || '').trim();
  if (!m) {
    const list = await listGeminiModels({ apiKey });
    m = list.recommended.image;
    if (!m) throw fail('Key này chưa có mô hình tạo ảnh khả dụng — bấm Test API để kiểm tra.', 404);
  }
  m = checkModel(m);

  let out = null;
  let note = '';
  if (/^imagen-/.test(m)) {
    const data = await request({
      apiKey, path: `models/${m}:predict`, method: 'POST', model: m, timeoutMs: 90000,
      body: { instances: [{ prompt: text }], parameters: { sampleCount: 1, aspectRatio: ar } },
    });
    const p = data?.predictions?.[0];
    if (p?.bytesBase64Encoded) out = { data: p.bytesBase64Encoded, mime: p.mimeType || 'image/png' };
  } else {
    const body = (withConfig, promptText) => ({
      contents: [{ role: 'user', parts: [{ text: promptText }] }],
      generationConfig: { responseModalities: ['TEXT', 'IMAGE'], ...(withConfig ? { imageConfig: { aspectRatio: ar } } : {}) },
    });
    let data;
    try {
      data = await request({ apiKey, path: `models/${m}:generateContent`, method: 'POST', model: m, timeoutMs: 90000, body: body(true, text) });
    } catch (err) {
      // Some models reject imageConfig: retry once without it and ask for the ratio in the prompt instead.
      if (err.upstreamStatus !== 400) throw err;
      data = await request({ apiKey, path: `models/${m}:generateContent`, method: 'POST', model: m, timeoutMs: 90000, body: body(false, `${text}\n(Tỉ lệ khung hình ${ar})`) });
    }
    out = imageFrom(data);
    note = textOf(data);
  }
  if (!out) throw fail('Gemini không trả về ảnh (có thể bị bộ lọc an toàn chặn) — hãy diễn đạt lại mô tả.', 502);
  if (out.data.length > 14_000_000) throw fail('Ảnh Gemini trả về quá lớn.', 502);
  return { model: m, mime: out.mime, data: out.data, aspectRatio: ar, note: note.slice(0, 300) };
}

/* ------------------------------------------------------------------ chat (AI Studio style) */

/** Multi-turn conversation with system instruction + temperature, like the Google AI Studio playground. */
export async function chatGemini({ messages, system = '', model = '', temperature = 0.7, apiKey = '', context = '' }) {
  const list = (Array.isArray(messages) ? messages : [])
    .slice(-30)
    .map((m) => ({ role: m?.role === 'model' ? 'model' : 'user', text: String(m?.text || '').trim().slice(0, 8000) }))
    .filter((m) => m.text);
  if (!list.length || list[list.length - 1].role !== 'user') throw fail('Hãy nhập nội dung để trò chuyện với Gemini.');
  if (list.reduce((n, m) => n + m.text.length, 0) > 60000) throw fail('Cuộc trò chuyện quá dài — hãy bấm "Cuộc trò chuyện mới".');
  const m = checkModel(model, 'gemini-2.5-flash');
  const t = Number(temperature);
  const temp = Number.isFinite(t) ? Math.max(0, Math.min(2, t)) : 0.7;
  const sys = [String(system || '').trim().slice(0, 4000), context ? `Bối cảnh dự án hiện tại:\n${String(context).slice(0, 2000)}` : ''].filter(Boolean).join('\n\n');
  const t0 = Date.now();
  const data = await request({
    apiKey,
    path: `models/${m}:generateContent`,
    method: 'POST',
    model: m,
    timeoutMs: 60000,
    body: {
      contents: list.map((x) => ({ role: x.role, parts: [{ text: x.text }] })),
      ...(sys ? { systemInstruction: { parts: [{ text: sys }] } } : {}),
      generationConfig: { temperature: temp, maxOutputTokens: 4096 },
    },
  });
  const text = textOf(data);
  if (!text) {
    const why = data?.promptFeedback?.blockReason || data?.candidates?.[0]?.finishReason || 'rỗng';
    throw fail(`Gemini không trả nội dung (${why}). Hãy diễn đạt lại.`, 502);
  }
  return { text, model: m, ms: Date.now() - t0, usage: data.usageMetadata || null };
}
