#!/usr/bin/env node

function parseArgs(argv) {
  const args = {
    port: 3000,
    url: '',
    state: false,
    reset: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === '--state') {
      args.state = true;
    } else if (token === '--reset') {
      args.reset = true;
    } else if (token.startsWith('--') && i + 1 < argv.length) {
      const key = token.slice(2);
      const val = argv[i + 1];
      if (key === 'port') args.port = Number(val) || 3000;
      else if (key === 'url') args.url = String(val).replace(/\/+$/, '');
      else if (key === 'project') args.project = val;
      else if (key === 'platforms') args.platforms = val;
      else if (key === 'desc' || key === 'description') args.description = val;
      else if (key === 'stage') args.stage = val;
      else if (key === 'agent') args.agent = val;
      else if (key === 'status') args.status = val;
      else if (key === 'directive') args.directive = val;
      else if (key === 'mode') args.mode = val;
      else if (key === 'theme') args.theme = val;
      else if (key === 'focus') args.focus = val;
      else if (key === 'announce') args.announce = val;
      else if (key === 'audio-url') args.audioUrl = val;
      i += 1;
    }
  }
  return args;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const baseUrl = opts.url || `http://127.0.0.1:${opts.port}`;

  if (opts.state) {
    const res = await fetch(`${baseUrl}/api/office/state`);
    const data = await res.json();
    console.log(JSON.stringify(data, null, 2));
    if (!res.ok) process.exit(1);
    return;
  }

  if (opts.reset) {
    const res = await fetch(`${baseUrl}/api/office/reset`, { method: 'POST' });
    const data = await res.json();
    console.log(JSON.stringify(data, null, 2));
    if (!res.ok) process.exit(1);
    return;
  }

  const payload = {};
  if (opts.project) payload.project = opts.project;
  if (opts.platforms) payload.platforms = opts.platforms;
  if (opts.description) payload.description = opts.description;
  if (opts.stage !== undefined) payload.stage = opts.stage;
  if (opts.agent !== undefined) payload.agent = opts.agent;
  if (opts.status !== undefined) payload.status = opts.status;
  if (opts.directive !== undefined) payload.directive = opts.directive;
  if (opts.mode !== undefined) payload.mode = opts.mode;
  if (opts.theme !== undefined) payload.theme = opts.theme;
  if (opts.focus !== undefined) payload.focus = opts.focus;
  if (opts.announce !== undefined) payload.announce = opts.announce;
  if (opts.audioUrl !== undefined) payload.audioUrl = opts.audioUrl;

  if (Object.keys(payload).length === 0) {
    console.error(
      'Usage: node scripts/update-office.js --port 3000 [--project "..."] [--stage intake|planning|build|testing|release|warranty] [--agent AGENT-BE-12] [--status "..."] [--directive "..."] [--mode software|space] [--theme day|night] [--announce "..."] [--audio-url "..."] [--state] [--reset]'
    );
    process.exit(1);
  }

  const res = await fetch(`${baseUrl}/api/office/event`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  console.log(JSON.stringify(data, null, 2));
  if (!res.ok || data.ok === false) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(`[MRT-SOFT-HUB] update-office failed: ${err.message}`);
  process.exit(1);
});
