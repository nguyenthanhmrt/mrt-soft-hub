import { defineConfig } from 'vite';

const VALID_DEPARTMENTS = {
  intake: 0,
  planning: 1,
  build: 2,
  testing: 3,
  release: 4,
  warranty: 5,
};

const VALID_MODES = new Set(['software', 'space']);
const VALID_THEMES = new Set(['day', 'night']);

function createInitialOfficeState() {
  return {
    project: null,
    stageIndex: 0,
    hubMode: 'software',
    theme: 'day',
    focus: null,
    agents: {},
    directives: [],
    lastAnnouncement: null,
    recentEvents: [],
    updatedAt: null,
  };
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8').trim();
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON request body'));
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

function resolveStageIndex(stage) {
  if (typeof stage === 'number' && Number.isInteger(stage) && stage >= 0 && stage <= 5) {
    return stage;
  }
  const key = String(stage ?? '').trim().toLowerCase();
  if (/^[0-5]$/.test(key)) return Number(key);
  if (key in VALID_DEPARTMENTS) return VALID_DEPARTMENTS[key];
  return null;
}

function mrtOfficeBridgePlugin() {
  let liveState = createInitialOfficeState();
  const sseClients = new Set();

  function broadcastSse(eventName, payload) {
    const frame = `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`;
    for (const client of sseClients) {
      try {
        client.write(frame);
      } catch {
        sseClients.delete(client);
      }
    }
  }

  return {
    name: 'mrt-office-live-sync-api',
    configureServer(server) {
      const keepalive = setInterval(() => {
        for (const client of sseClients) {
          try {
            client.write(': keepalive\n\n');
          } catch {
            sseClients.delete(client);
          }
        }
      }, 20000);
      keepalive.unref?.();

      server.middlewares.use(async (req, res, next) => {
        if (!req.url) return next();
        const parsedUrl = new URL(req.url, 'http://127.0.0.1');
        const route = parsedUrl.pathname;

        if (!route.startsWith('/api/office/')) {
          return next();
        }

        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
        if (req.method === 'OPTIONS') {
          res.statusCode = 204;
          res.end();
          return;
        }

        try {
          if (req.method === 'GET' && route === '/api/office/health') {
            return sendJson(res, 200, {
              ok: true,
              service: 'mrt-soft-hub',
              version: '1.0.0',
              clients: sseClients.size,
              updatedAt: liveState.updatedAt,
            });
          }

          if (req.method === 'GET' && route === '/api/office/state') {
            return sendJson(res, 200, {
              ok: true,
              clients: sseClients.size,
              ...liveState,
            });
          }

          if (req.method === 'GET' && route === '/api/office/events') {
            res.writeHead(200, {
              'Content-Type': 'text/event-stream; charset=utf-8',
              'Cache-Control': 'no-cache, no-transform',
              Connection: 'keep-alive',
            });
            res.write(`event: state\ndata: ${JSON.stringify(liveState)}\n\n`);
            sseClients.add(res);
            req.on('close', () => {
              sseClients.delete(res);
            });
            return;
          }

          if (req.method === 'POST' && route === '/api/office/reset') {
            liveState = createInitialOfficeState();
            broadcastSse('reset', liveState);
            return sendJson(res, 200, { ok: true, state: liveState });
          }

          if (req.method === 'POST' && route === '/api/office/event') {
            const body = await readJsonBody(req);
            const now = new Date().toISOString();
            const eventRecord = {
              id: `evt-${Date.now().toString(36)}`,
              ts: now,
              type: String(body.type || 'patch'),
              payload: {},
            };

            if (body.project && typeof body.project === 'object') {
              liveState.project = {
                name: String(body.project.name || 'MRT SmartApp').slice(0, 100),
                platforms: Array.isArray(body.project.platforms)
                  ? body.project.platforms.map((p) => String(p).toLowerCase())
                  : ['web'],
                description: String(body.project.description || '').slice(0, 600),
                warrantyMonths: Number(body.project.warrantyMonths) || 24,
              };
              eventRecord.payload.project = liveState.project;
            } else if (typeof body.project === 'string' && body.project.trim()) {
              liveState.project = {
                name: body.project.trim().slice(0, 100),
                platforms: Array.isArray(body.platforms)
                  ? body.platforms.map((p) => String(p).toLowerCase())
                  : typeof body.platforms === 'string'
                    ? body.platforms
                        .split(',')
                        .map((s) => s.trim().toLowerCase())
                        .filter(Boolean)
                    : ['android', 'windows', 'web'],
                description: String(body.description || body.project).slice(0, 600),
                warrantyMonths: Number(body.warrantyMonths) || 24,
              };
              eventRecord.payload.project = liveState.project;
            }

            if (body.stage !== undefined && body.stage !== null && body.stage !== '') {
              const idx = resolveStageIndex(body.stage);
              if (idx === null) {
                return sendJson(res, 400, {
                  ok: false,
                  error: 'Invalid stage. Use 0-5 or intake|planning|build|testing|release|warranty.',
                });
              }
              liveState.stageIndex = idx;
              eventRecord.payload.stage = idx;
            }

            if (body.agent !== undefined && body.agent !== null && body.agent !== '') {
              const agentKey = String(body.agent).trim();
              const statusText = String(body.status || 'Active task updated').slice(0, 240);
              liveState.agents[agentKey] = {
                status: statusText,
                updatedAt: now,
              };
              eventRecord.payload.agent = agentKey;
              eventRecord.payload.status = statusText;
            }

            if (typeof body.directive === 'string' && body.directive.trim()) {
              const msg = body.directive.trim().slice(0, 300);
              liveState.directives = [{ text: msg, ts: now }, ...liveState.directives].slice(0, 30);
              eventRecord.payload.directive = msg;
            }

            if (body.mode !== undefined && body.mode !== null && body.mode !== '') {
              const mode = String(body.mode).trim().toLowerCase();
              if (!VALID_MODES.has(mode)) {
                return sendJson(res, 400, { ok: false, error: 'Invalid mode. Use software or space.' });
              }
              liveState.hubMode = mode;
              eventRecord.payload.mode = mode;
            }

            if (body.theme !== undefined && body.theme !== null && body.theme !== '') {
              const theme = String(body.theme).trim().toLowerCase();
              if (!VALID_THEMES.has(theme)) {
                return sendJson(res, 400, { ok: false, error: 'Invalid theme. Use day or night.' });
              }
              liveState.theme = theme;
              eventRecord.payload.theme = theme;
            }

            if (body.focus !== undefined && body.focus !== null && body.focus !== '') {
              liveState.focus = body.focus;
              eventRecord.payload.focus = body.focus;
            }

            if (body.announce || body.audioUrl) {
              liveState.lastAnnouncement = {
                text: body.announce ? String(body.announce).slice(0, 400) : '',
                audioUrl: body.audioUrl ? String(body.audioUrl).slice(0, 600) : '',
                ts: now,
              };
              eventRecord.payload.announce = liveState.lastAnnouncement.text;
              eventRecord.payload.audioUrl = liveState.lastAnnouncement.audioUrl;
            }

            liveState.updatedAt = now;
            liveState.recentEvents = [eventRecord, ...liveState.recentEvents].slice(0, 50);

            broadcastSse('office_event', eventRecord);
            return sendJson(res, 200, {
              ok: true,
              event: eventRecord,
              state: liveState,
            });
          }

          return sendJson(res, 404, { ok: false, error: `Route not found: ${route}` });
        } catch (err) {
          return sendJson(res, 500, { ok: false, error: err?.message || 'Server error' });
        }
      });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [mrtOfficeBridgePlugin()],
  server: {
    host: '127.0.0.1',
  },
});
