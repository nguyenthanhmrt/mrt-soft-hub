// Web Engine: chạy chính "động cơ Xưởng Thật" (server/factoryEngine.js) ngay trong trình duyệt khi trang được
// mở từ máy chủ tĩnh (GitHub Pages / nguyenthanhazt.tech). File ảo nằm trong bộ nhớ + localStorage.
// Không build được .EXE/.APK thật (cần máy chủ localhost) — phần còn lại (phân tích, giao diện, mã nguồn,
// chỉnh sửa, prompt agent, Studio, Gemini) chạy đúng như bản localhost.

export function isStaticHost() {
  if (typeof window === 'undefined') return false;
  const h = String(window.location.hostname || '').toLowerCase();
  if (h === 'localhost' || h === '127.0.0.1' || h === '[::1]' || h === '') return false;
  if (/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(h)) return false; // mạng LAN: máy chủ dev
  try {
    const remote = JSON.parse(localStorage.getItem('mrt_factory_remote_cfg_v1') || '{}').remoteUrl;
    if (remote) return false; // đã cấu hình tunnel riêng
  } catch { /* ignore */ }
  return true;
}

let enginePromise = null;
function loadEngine() {
  if (!enginePromise) {
    enginePromise = (async () => {
      const g = globalThis;
      g.process = g.process || {};
      g.process.env = g.process.env || {};
      g.process.platform = 'linux';
      g.process.cwd = () => '/';
      const [eng, gem, fsMem] = await Promise.all([
        import('../../server/factoryEngine.js'),
        import('../../server/geminiStudio.js'),
        import('./shims/fs.js'),
      ]);
      return { eng, gem, fsMem };
    })();
  }
  return enginePromise;
}

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8' } });

async function previewHtmlFor(fsMem, slug) {
  try {
    return await fsMem.readFile(`/projects/${slug}/ui-preview/index.html`, 'utf8');
  } catch {
    return '';
  }
}

async function withPreview(fsMem, data, slugHint) {
  const slug = data?.slug || slugHint;
  if (!slug || typeof data !== 'object' || !data) return data;
  const html = await previewHtmlFor(fsMem, slug);
  if (!html) return data;
  return { ...data, previewUrl: '', previewHtml: html, meta: data.meta ? { ...data.meta, previewUrl: '' } : data.meta };
}

const NEED_LOCAL = 'Tính năng này cần chạy hub trên máy bạn (localhost) — bản web chỉ chạy phần thiết kế & mã nguồn.';

async function handle(method, url, bodyText) {
  const { fsMem: fsm } = await loadEngine();
  fsm.reload();
  try { return await handleInner(method, url, bodyText); } finally { fsm.flush(); }
}

async function handleInner(method, url, bodyText) {
  const route = url.pathname;
  const { eng, gem, fsMem } = await loadEngine();
  let body = {};
  if (method === 'POST' && bodyText) {
    try { body = JSON.parse(bodyText); } catch { body = {}; }
  }

  if (route.startsWith('/api/voice/')) {
    if (route === '/api/voice/status') {
      return json({ ok: true, installed: false, ready: false, serverReachable: false, status: 'offline', voices: [], webDemo: true, lastError: NEED_LOCAL });
    }
    return json({ ok: false, error: NEED_LOCAL }, 503);
  }

  if (route.startsWith('/preview/')) {
    const slug = decodeURIComponent(route.split('/')[2] || '');
    const html = await previewHtmlFor(fsMem, slug);
    return html ? new Response(html, { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } }) : new Response('Chưa có giao diện', { status: 404 });
  }

  if (method === 'GET') {
    if (route === '/api/factory/status') {
      return json({
        ok: true, webEngine: true, projectsDir: 'web://bộ-nhớ-trình-duyệt', localOnly: true,
        git: { ok: false }, github: { ok: false, disabled: true }, dotnet: { ok: false }, node: { ok: false },
        androidSdk: { ok: false }, gradle: { ok: false }, antigravity: { ok: false },
      });
    }
    if (route === '/api/factory/gemini-status') return json({ ok: true, serverKey: false });
    if (route === '/api/factory/projects') return json({ projects: await eng.listProjects() });
    if (route === '/api/factory/code-bundle') {
      const slug = url.searchParams.get('slug') || '';
      return json(await withPreview(fsMem, await eng.getProjectCodeBundle({ slug }), slug));
    }
    return json({ ok: false, error: NEED_LOCAL }, 404);
  }

  switch (route) {
    case '/api/factory/analyze': return json(await eng.analyzeProjectRequirement(body));
    case '/api/factory/scaffold': return json(await withPreview(fsMem, await eng.scaffoldProject(body)));
    case '/api/factory/build': {
      let r;
      try { r = await eng.buildProject(body); } catch (e) {
        r = { ok: false, slug: body.slug, logs: [`[BUILD] Bản web không biên dịch .EXE/.APK được: ${e.message}`], outputs: [] };
      }
      // Trình duyệt không có dotnet/gradle nên không thể có file nhị phân thật.
      // ok ở đây chỉ nghĩa là "đã có mã nguồn + bản Web để xem/chạy thử" —
      // binaryBuilt mới cho biết có .APK/.EXE thật không, để toast không ghi
      // "BUILD HOÀN TẤT" khi thực ra chưa biên dịch được nhị phân nào.
      const outputs = r.outputs || [];
      r.binaryBuilt = outputs.some((o) => o.status === 'BUILT' && !o.isBrowserBuilt && o.platform !== 'web');
      r.ok = outputs.length > 0;
      r.logs = [...(r.logs || []), r.binaryBuilt
        ? '[WEB] Đã biên dịch được file nhị phân thật.'
        : '[WEB] Chạy trong trình duyệt: giao diện & mã nguồn đã sẵn sàng; build .EXE/.APK thật cần chạy hub trên máy bạn hoặc Cloud Build (GitHub).'];
      return json(await withPreview(fsMem, r, body.slug));
    }
    case '/api/factory/revise': return json(await withPreview(fsMem, await eng.reviseProject(body), body.slug));
    case '/api/factory/ai-webapp': {
      // Ghi file HTML Web do AI sinh ra thành ui-preview/index.html của dự án để
      // /preview/<slug>/ phục vụ bản thật thay cho giao diện mẫu.
      const slug = String(body.slug || '').toLowerCase();
      const html = String(body.html || '');
      if (!/^[a-z0-9][a-z0-9-_]{0,60}$/.test(slug)) {
        return json({ ok: false, error: 'Slug dự án không hợp lệ' }, 400);
      }
      if (html.length < 500 || html.length > 200000 || !html.includes('<html') || !html.includes('</html>')) {
        return json({ ok: false, error: 'HTML không hợp lệ (thiếu thẻ <html> hoặc quá dài)' }, 400);
      }
      const { injectPreviewErrorCollector } = await import('../ui/aiCodeGen.js');
      const withCollector = injectPreviewErrorCollector(html);
      const dir = `/projects/${slug}/ui-preview`;
      await fsMem.mkdir(dir, { recursive: true });
      await fsMem.writeFile(`${dir}/index.html`, withCollector, 'utf8');
      return json({ ok: true, slug, bytes: new TextEncoder().encode(withCollector).length, source: body.source || 'ai' });
    }
    case '/api/factory/consolidate': return json(await withPreview(fsMem, await eng.consolidateToCodeRoom(body), body.slug));
    case '/api/factory/studio-prompt': return json(await withPreview(fsMem, await eng.applyStudioPrompt(body), body.slug));
    case '/api/factory/agent-prompt': return json(await withPreview(fsMem, await eng.applyAgentPrompt(body), body.slug));
    case '/api/factory/gemini-design': return json(await withPreview(fsMem, await eng.applyGeminiDesign(body), body.slug));
    case '/api/factory/project-icon': return json(await withPreview(fsMem, await eng.saveProjectIcon(body), body.slug));
    case '/api/factory/gemini-chat': return json({ ok: true, ...(await eng.geminiChat(body)) });
    case '/api/factory/gemini-models': return json({ ok: true, ...(await gem.listGeminiModels(body)) });
    case '/api/factory/gemini-test': { const t = await gem.testGemini(body); return json({ ...t, passed: t.ok, ok: true }); }
    case '/api/factory/gemini-image': return json({ ok: true, ...(await gem.generateGeminiImage(body)) });
    case '/api/factory/gemini-brief': return json({ ok: true, brief: await gem.generateGeminiBrief(body) });
    case '/api/factory/quota-probe': return json(await gem.probeGeminiModelsQuota(body));
    case '/api/factory/auth-send-otp': {
      const email = String(body.email || '').trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return json({ ok: false, error: 'Địa chỉ email không hợp lệ (VD: ten@gmail.com hoặc ten@congty.vn).' }, 400);
      }
      const code = String(Math.floor(100000 + Math.random() * 900000));
      globalThis.__mrtOtpStore = globalThis.__mrtOtpStore || new Map();
      globalThis.__mrtOtpStore.set(email, { code, exp: Date.now() + 5 * 60 * 1000 });
      return json({ ok: true, email, expiresInSec: 300, verificationCode: code });
    }
    case '/api/factory/auth-verify-otp': {
      const email = String(body.email || '').trim().toLowerCase();
      const code = String(body.code || '').trim();
      const store = globalThis.__mrtOtpStore || new Map();
      const rec = store.get(email);
      if (!rec || rec.exp < Date.now()) {
        return json({ ok: false, error: 'Mã xác nhận đã hết hạn — hãy bấm Gửi lại mã.' }, 400);
      }
      if (rec.code !== code) {
        return json({ ok: false, error: 'Mã xác nhận không đúng.' }, 400);
      }
      store.delete(email);
      return json({ ok: true, email, verified: true });
    }
    default: return json({ ok: false, error: NEED_LOCAL }, 403);
  }
}

/** Gọi 1 lần ở đầu trang: nếu là máy chủ tĩnh thì chặn fetch tới /api/* và /preview/* và trả lời bằng Web Engine. */
export function installWebEngine() {
  if (!isStaticHost() || window.__MRT_WEB_ENGINE__) return false;
  window.__MRT_WEB_ENGINE__ = true;
  const realFetch = window.fetch.bind(window);
  window.fetch = async (input, init = {}) => {
    try {
      const reqUrl = typeof input === 'string' ? input : input instanceof URL ? input.href : input?.url;
      const u = new URL(reqUrl, window.location.href);
      if (u.origin === window.location.origin && /\/(api\/(factory|voice)|preview)\//.test(u.pathname)) {
        // GitHub Pages phục vụ dưới /mrt-soft-hub/ — cắt tiền tố trước /api hoặc /preview
        const m = u.pathname.match(/\/(api\/(?:factory|voice)\/.*|preview\/.*)$/);
        const clean = new URL(u.href);
        clean.pathname = '/' + m[1];
        const method = String(init.method || (typeof input === 'object' && input.method) || 'GET').toUpperCase();
        try {
          return await handle(method, clean, typeof init.body === 'string' ? init.body : '');
        } catch (err) {
          return json({ ok: false, error: err?.message || 'Lỗi Web Engine' }, Number(err?.statusCode) || 500);
        }
      }
    } catch { /* rơi xuống fetch thật */ }
    return realFetch(input, init);
  };
  return true;
}
