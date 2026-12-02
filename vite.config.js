import { defineConfig } from 'vite';
import fs from 'node:fs/promises';
import path from 'node:path';
import { Readable } from 'node:stream';
import {
  DEFAULT_PROJECTS_DIR,
  getToolchainStatus,
  listProjects,
  analyzeProjectRequirement,
  scaffoldProject,
  buildProject,
  reviseProject,
  consolidateToCodeRoom,
  applyAgentPrompt,
  applyStudioPrompt,
  applyGeminiDesign,
  listGeminiModels,
  probeGeminiModelsQuota,
  testGemini,
  generateGeminiImage,
  saveProjectIcon,
  geminiChat,
  generateGeminiBrief,
  geminiConfigured,
  openProjectInAntigravity,
  getProjectCodeBundle,
  pushProjectToGithub,
  openProjectFolder,
  launchProjectTest,
  resolveReleaseFilePath,
  dispatchCloudBuildViaGh,
} from './server/factoryEngine.js';
import {
  getCitVoiceStatus,
  startCitVoiceServer,
  stopCitVoiceServer,
  proxyVoiceGenerate,
  proxyVoiceConversation,
  proxyVoiceClone,
  proxyVoiceDelete,
  openCitVoiceStream,
} from './server/citVoiceBridge.js';
import { getAiProStatus, launchAiPro, runCheckPc, stopAiPro } from './server/aiProBridge.js';

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8').trim();
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Dữ liệu JSON không hợp lệ'));
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, status, data) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
}

const PREVIEW_MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
};

function mrtFactoryPlugin() {
  return {
    name: 'mrt-software-factory-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url) return next();

        const parsedUrl = new URL(req.url, 'http://127.0.0.1');
        const route = parsedUrl.pathname;

        const isFactory = route.startsWith('/api/factory/');
        const isVoice = route.startsWith('/api/voice/');
        const isPreview = route.startsWith('/preview/');

        if (isFactory || isVoice || isPreview) {
          res.setHeader('Access-Control-Allow-Origin', '*');
          res.setHeader('Access-Control-Allow-Private-Network', 'true');
          res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
          res.setHeader(
            'Access-Control-Allow-Headers',
            'Content-Type, X-MRT-Factory-Key, Access-Control-Request-Private-Network'
          );
          if (req.method === 'OPTIONS') {
            res.statusCode = 204;
            res.end();
            return;
          }
          const requiredKey = process.env.MRT_FACTORY_KEY || '';
          if (isFactory && requiredKey) {
            const clientKey = String(req.headers['x-mrt-factory-key'] || '');
            if (clientKey !== requiredKey) {
              return sendJson(res, 401, { ok: false, error: 'Sai hoặc thiếu mã PIN X-MRT-Factory-Key' });
            }
          }
        }

        // Serve built project Web apps live at /preview/<slug>/
        if (req.method === 'GET' && isPreview) {
          const rest = route.slice('/preview/'.length);
          const slashIdx = rest.indexOf('/');
          const slug = (slashIdx >= 0 ? rest.slice(0, slashIdx) : rest).toLowerCase();
          if (!/^[a-z0-9][a-z0-9-_]{0,60}$/.test(slug)) {
            return sendJson(res, 400, { ok: false, error: 'Slug preview không hợp lệ' });
          }
          if (slashIdx === -1) {
            res.statusCode = 302;
            res.setHeader('Location', `/preview/${slug}/`);
            res.end();
            return;
          }
          const relPart = rest.slice(slashIdx + 1) || 'index.html';
          const releaseWebRoot = path.resolve(DEFAULT_PROJECTS_DIR, slug, 'release', 'web');
          const uiPreviewRoot = path.resolve(DEFAULT_PROJECTS_DIR, slug, 'ui-preview');
          const decodedRel = decodeURIComponent(relPart);
          const candidates = [
            { root: uiPreviewRoot, file: path.resolve(uiPreviewRoot, decodedRel) },
            { root: releaseWebRoot, file: path.resolve(releaseWebRoot, decodedRel) },
          ];

          for (const cand of candidates) {
            if (!cand.file.startsWith(cand.root + path.sep) && cand.file !== cand.root) {
              return sendJson(res, 403, { ok: false, error: 'Đường dẫn bị từ chối' });
            }
            try {
              const buf = await fs.readFile(cand.file);
              const ext = path.extname(cand.file).toLowerCase();
              res.statusCode = 200;
              res.setHeader('Content-Type', PREVIEW_MIME[ext] || 'application/octet-stream');
              res.setHeader('Cache-Control', 'no-store');
              res.end(buf);
              return;
            } catch {
              // Try next preview root
            }
          }
          return sendJson(res, 404, { ok: false, error: 'Không tìm thấy bản dựng UI để preview' });
        }

        if (!isFactory && !isVoice) {
          return next();
        }
        try {
          if (isVoice) {
            if (req.method === 'GET' && route === '/api/voice/aipro-status') {
              return sendJson(res, 200, await getAiProStatus());
            }
            if (req.method === 'GET' && route === '/api/voice/status') {
              return sendJson(res, 200, await getCitVoiceStatus());
            }
            if (req.method === 'GET' && route === '/api/voice/check-pc') {
              const mode = parsedUrl.searchParams.get('mode') || 'json';
              const notify = parsedUrl.searchParams.get('notify') === 'true';
              return sendJson(res, 200, await runCheckPc({ mode, notify }));
            }
            if (req.method === 'GET' && route === '/api/voice/stream') {
              const upstream = await openCitVoiceStream({
                text: parsedUrl.searchParams.get('text') || '',
                voice_id: parsedUrl.searchParams.get('voice_id') || '',
              });
              res.statusCode = 200;
              res.setHeader('Content-Type', upstream.headers.get('content-type') || 'audio/wav');
              res.setHeader('X-AI-Generated', 'true');
              Readable.fromWeb(upstream.body).pipe(res);
              return;
            }
            if (req.method === 'DELETE' && route.startsWith('/api/voice/clone/')) {
              const voiceId = decodeURIComponent(route.slice('/api/voice/clone/'.length));
              return sendJson(res, 200, await proxyVoiceDelete(voiceId));
            }
            if (req.method === 'POST' && route === '/api/voice/clone') {
              const chunks = [];
              for await (const ch of req) chunks.push(ch);
              const rawBuf = Buffer.concat(chunks);
              return sendJson(res, 200, await proxyVoiceClone(rawBuf, req.headers['content-type'] || ''));
            }
            if (req.method === 'POST') {
              const body = await readJsonBody(req);
              if (route === '/api/voice/aipro-launch') {
                return sendJson(res, 200, await launchAiPro());
              }
              if (route === '/api/voice/aipro-stop') {
                return sendJson(res, 200, await stopAiPro());
              }
              if (route === '/api/voice/check-pc') {
                return sendJson(res, 200, await runCheckPc(body || {}));
              }
              if (route === '/api/voice/start') {
                return sendJson(res, 200, await startCitVoiceServer());
              }
              if (route === '/api/voice/stop') {
                return sendJson(res, 200, await stopCitVoiceServer());
              }
              if (route === '/api/voice/speak') {
                const audioRes = await proxyVoiceGenerate(body);
                res.statusCode = 200;
                res.setHeader('Content-Type', audioRes.contentType);
                res.setHeader('X-AI-Generated', 'true');
                if (audioRes.duration) res.setHeader('X-Duration-Seconds', audioRes.duration);
                if (audioRes.sampleRate) res.setHeader('X-Sample-Rate', audioRes.sampleRate);
                res.end(audioRes.buffer);
                return;
              }
              if (route === '/api/voice/conversation') {
                const audioRes = await proxyVoiceConversation(body);
                res.statusCode = 200;
                res.setHeader('Content-Type', audioRes.contentType);
                res.setHeader('X-AI-Generated', 'true');
                if (audioRes.duration) res.setHeader('X-Duration-Seconds', audioRes.duration);
                res.end(audioRes.buffer);
                return;
              }
            }
            return sendJson(res, 404, { ok: false, error: `Route không tồn tại: ${route}` });
          }

          if (req.method === 'GET' && route === '/api/factory/gemini-status') {
            return sendJson(res, 200, { ok: true, serverKey: geminiConfigured() });
          }
          if (req.method === 'GET' && route === '/api/factory/status') {
            return sendJson(res, 200, await getToolchainStatus());
          }
          if (req.method === 'GET' && route === '/api/factory/projects') {
            return sendJson(res, 200, { projects: await listProjects() });
          }
          if (req.method === 'GET' && route === '/api/factory/code-bundle') {
            const slug = parsedUrl.searchParams.get('slug') || '';
            return sendJson(res, 200, await getProjectCodeBundle({ slug }));
          }
          if (req.method === 'GET' && route === '/api/factory/download') {
            const slug = parsedUrl.searchParams.get('slug') || '';
            const relFile = parsedUrl.searchParams.get('file') || '';
            const info = await resolveReleaseFilePath({ slug, relFile });
            const buf = await fs.readFile(info.fullPath);
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/octet-stream');
            res.setHeader('Content-Disposition', `attachment; filename="${info.fileName}"`);
            res.end(buf);
            return;
          }
          if (req.method === 'POST') {
            const body = await readJsonBody(req);
            if (route === '/api/factory/analyze') {
              return sendJson(res, 200, await analyzeProjectRequirement(body));
            }
            if (route === '/api/factory/scaffold') {
              return sendJson(res, 200, await scaffoldProject(body));
            }
            if (route === '/api/factory/build') {
              return sendJson(res, 200, await buildProject(body));
            }
            if (route === '/api/factory/revise') {
              return sendJson(res, 200, await reviseProject(body));
            }
            if (route === '/api/factory/ai-webapp') {
              // Ghi file HTML Web do AI sinh ra thành ui-preview/index.html (bản localhost).
              const slug = String(body.slug || '').toLowerCase();
              const html = String(body.html || '');
              if (!/^[a-z0-9][a-z0-9-_]{0,60}$/.test(slug)) {
                return sendJson(res, 400, { ok: false, error: 'Slug dự án không hợp lệ' });
              }
              if (html.length < 500 || html.length > 200000 || !html.includes('<html') || !html.includes('</html>')) {
                return sendJson(res, 400, { ok: false, error: 'HTML không hợp lệ (thiếu thẻ <html> hoặc quá dài)' });
              }
              const { injectPreviewErrorCollector } = await import('./src/ui/aiCodeGen.js');
              const withCollector = injectPreviewErrorCollector(html);
              const uiDir = path.resolve(DEFAULT_PROJECTS_DIR, slug, 'ui-preview');
              await fs.mkdir(uiDir, { recursive: true });
              await fs.writeFile(path.join(uiDir, 'index.html'), withCollector, 'utf8');
              return sendJson(res, 200, { ok: true, slug, bytes: Buffer.byteLength(withCollector, 'utf8'), source: body.source || 'ai' });
            }
            if (route === '/api/factory/consolidate') {
              return sendJson(res, 200, await consolidateToCodeRoom(body));
            }
            if (route === '/api/factory/gemini-chat') {
              return sendJson(res, 200, { ok: true, ...(await geminiChat(body)) });
            }
            if (route === '/api/factory/gemini-models') {
              return sendJson(res, 200, { ok: true, ...(await listGeminiModels(body)) });
            }
            if (route === '/api/factory/gemini-test') {
              const test = await testGemini(body);
              return sendJson(res, 200, { ...test, passed: test.ok, ok: true });
            }
            if (route === '/api/factory/gemini-image') {
              return sendJson(res, 200, { ok: true, ...(await generateGeminiImage(body)) });
            }
            if (route === '/api/factory/project-icon') {
              return sendJson(res, 200, await saveProjectIcon(body));
            }
            if (route === '/api/factory/gemini-design') {
              return sendJson(res, 200, await applyGeminiDesign(body));
            }
            if (route === '/api/factory/gemini-brief') {
              return sendJson(res, 200, { ok: true, brief: await generateGeminiBrief(body) });
            }
            if (route === '/api/factory/quota-probe') {
              return sendJson(res, 200, await probeGeminiModelsQuota(body));
            }
            if (route === '/api/factory/auth-send-otp') {
              const email = String(body.email || '').trim().toLowerCase();
              if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                return sendJson(res, 400, { ok: false, error: 'Địa chỉ email không hợp lệ (VD: ten@gmail.com hoặc ten@congty.vn).' });
              }
              const code = String(Math.floor(100000 + Math.random() * 900000));
              globalThis.__mrtOtpStore = globalThis.__mrtOtpStore || new Map();
              globalThis.__mrtOtpStore.set(email, { code, exp: Date.now() + 5 * 60 * 1000 });
              return sendJson(res, 200, { ok: true, email, expiresInSec: 300, verificationCode: code });
            }
            if (route === '/api/factory/auth-verify-otp') {
              const email = String(body.email || '').trim().toLowerCase();
              const code = String(body.code || '').trim();
              const store = globalThis.__mrtOtpStore || new Map();
              const rec = store.get(email);
              if (!rec || rec.exp < Date.now()) {
                return sendJson(res, 400, { ok: false, error: 'Mã xác nhận đã hết hạn — hãy bấm Gửi lại mã.' });
              }
              if (rec.code !== code) {
                return sendJson(res, 400, { ok: false, error: 'Mã xác nhận không đúng.' });
              }
              store.delete(email);
              return sendJson(res, 200, { ok: true, email, verified: true });
            }
            if (route === '/api/factory/studio-prompt') {
              return sendJson(res, 200, await applyStudioPrompt(body));
            }
            if (route === '/api/factory/agent-prompt') {
              return sendJson(res, 200, await applyAgentPrompt(body));
            }
            if (route === '/api/factory/open-antigravity') {
              return sendJson(res, 200, await openProjectInAntigravity(body));
            }
            if (route === '/api/factory/launch-test') {
              return sendJson(res, 200, await launchProjectTest(body));
            }
            if (route === '/api/factory/github-push') {
              return sendJson(res, 200, await pushProjectToGithub(body));
            }
            if (route === '/api/factory/open-folder') {
              return sendJson(res, 200, await openProjectFolder(body));
            }
            if (route === '/api/factory/cloud-dispatch') {
              return sendJson(res, 200, await dispatchCloudBuildViaGh(body));
            }
          }
          return sendJson(res, 404, { ok: false, error: `Route không tồn tại: ${route}` });
        } catch (err) {
          const code = Number(err?.statusCode) || 500;
          return sendJson(res, code, {
            ok: false,
            error: err?.message || 'Lỗi máy chủ',
          });
        }
      });
    },
  };
}

export default defineConfig({
  base: './',
  cacheDir: 'node_modules/.vite-hub',
  build: {
    rollupOptions: {
      input: { main: path.resolve(process.cwd(), 'index.html'), studio: path.resolve(process.cwd(), 'studio.html') },
      output: {
        manualChunks: { 'three-vendor': ['three'] },
      },
    },
  },
  // Bản web tĩnh chạy động cơ Xưởng Thật trong trình duyệt: thay các module Node bằng bản shim.
  resolve: {
    alias: [
      { find: /^node:fs\/promises$/, replacement: path.resolve(process.cwd(), 'src/web/shims/fs.js') },
      { find: /^node:path$/, replacement: path.resolve(process.cwd(), 'src/web/shims/path.js') },
      { find: /^node:child_process$/, replacement: path.resolve(process.cwd(), 'src/web/shims/child_process.js') },
      { find: /^node:util$/, replacement: path.resolve(process.cwd(), 'src/web/shims/util.js') },
    ],
  },
  plugins: [mrtFactoryPlugin()],
  server: {
    host: true,
    watch: {
      ignored: ['**/projects/**', '**/server/**', '**/cit voice/**', '**/ai pro/**', '**/ApkStart/**', '**/*.exe', '**/*.apk', '**/scratch_dev.log'],
    },
  },
});
