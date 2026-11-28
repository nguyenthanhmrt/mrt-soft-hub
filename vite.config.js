import { defineConfig } from 'vite';
import fs from 'node:fs/promises';
import path from 'node:path';
import { Readable } from 'node:stream';
import {
  DEFAULT_PROJECTS_DIR,
  getToolchainStatus,
  listProjects,
  scaffoldProject,
  buildProject,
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
  openCitVoiceStream,
} from './server/citVoiceBridge.js';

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
          res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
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
          const webRoot = path.resolve(DEFAULT_PROJECTS_DIR, slug, 'release', 'web');
          const filePath = path.resolve(webRoot, decodeURIComponent(relPart));
          if (!filePath.startsWith(webRoot + path.sep) && filePath !== webRoot) {
            return sendJson(res, 403, { ok: false, error: 'Đường dẫn bị từ chối' });
          }
          try {
            const buf = await fs.readFile(filePath);
            const ext = path.extname(filePath).toLowerCase();
            res.statusCode = 200;
            res.setHeader('Content-Type', PREVIEW_MIME[ext] || 'application/octet-stream');
            res.end(buf);
            return;
          } catch {
            return sendJson(res, 404, { ok: false, error: 'Không tìm thấy bản dựng Web để preview' });
          }
        }

        if (!isFactory && !isVoice) {
          return next();
        }
        try {
          if (isVoice) {
            if (req.method === 'GET' && route === '/api/voice/status') {
              return sendJson(res, 200, await getCitVoiceStatus());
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
            if (req.method === 'POST') {
              const body = await readJsonBody(req);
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

          if (req.method === 'GET' && route === '/api/factory/status') {
            return sendJson(res, 200, await getToolchainStatus());
          }
          if (req.method === 'GET' && route === '/api/factory/projects') {
            return sendJson(res, 200, { projects: await listProjects() });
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
            if (route === '/api/factory/scaffold') {
              return sendJson(res, 200, await scaffoldProject(body));
            }
            if (route === '/api/factory/build') {
              return sendJson(res, 200, await buildProject(body));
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
  plugins: [mrtFactoryPlugin()],
  server: {
    host: true,
    watch: {
      ignored: ['**/projects/**', '**/server/**'],
    },
  },
});
