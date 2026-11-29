---
name: mrt-soft-hub
description: Launch an interactive Three.js 3D AI software office and Space Mission Control visualizer with 6 glass-walled departments, 18 AI agents, live task sync over local HTTP/SSE, and optional voice briefings via Agensi ElevenLabs/MiniMax/HeyGen tools. Use when the user wants a 3D agent visualizer, live coding office dashboard, or audio department status updates.
license: MIT
compatibility: Requires Node.js 18+ and a WebGL-capable browser. Works on macOS, Linux, and Windows.
metadata:
  author: nguyenthanhmrt
  version: "1.0.0"
  homepage: https://github.com/nguyenthanhmrt/mrt-soft-hub
---

# MRT Soft Hub — Interactive 3D AI Software Office & Agent Visualizer

Transform your AI coding session into a live 3D Three.js command center featuring **6 glass-walled departments**, **18 specialized AI agents** (plus **Leader MRT**), an ultra-wide live operations LED wall, **Space Mission Control mode**, and real-time HTTP/SSE event synchronization.

## Prerequisites & Local Runtime Requirements

This skill runs **100% locally on the user's machine** (no external hosted server required):

- **Runtime**: **Node.js `>= 18.0.0`** (`node -v`) and **npm `>= 9.0.0`** (`npm -v`)
- **Browser**: Any modern WebGL-capable browser (Chrome, Edge, Safari, Firefox)
- **OS Support**: macOS, Linux, and Windows
- **Bridge Startup Command**: `node scripts/start-office.js --port 3000`
- **Local Bind & Ports**: Binds to `127.0.0.1` (`http://localhost:3000` by default; auto-falls back to `5173` or `3001–3020` if port `3000` is occupied)
- **Hosted Voice Tools (Agensi)**: Supports **ElevenLabs**, **MiniMax**, and **HeyGen** attached via Agensi's tool catalog (`agensi.io/tools`), with automatic browser Web Speech API fallback when no audio URL is supplied.

---

## Execution Workflow

### 1. Start the 3D Office Server

Run the cross-platform launcher from the root of this skill directory. On the first run, it automatically installs npm dependencies (`three` and `vite`) inside `app/`, binds to `3000` (or falls back to `5173` / `3001-3020` if busy), and starts both the 3D web app and the Live Agent Sync API:

```bash
node scripts/start-office.js --port 3000
```

Wait until stdout prints:
```text
MRT_OFFICE_READY=true
MRT_OFFICE_URL=http://localhost:3000
MRT_OFFICE_API=http://localhost:3000/api/office/event
```

> Run this command in the background (or a separate terminal) so the server stays alive while you push updates.

---

### 2. Sync Active Coding / Research Tasks to the 3D Office

Use `scripts/update-office.js` whenever you start a new task, switch phases, assign work to an agent, or send an executive directive. Every call immediately updates the 3D workstations, agent speech bubbles, LED wall metrics, and Leader MRT walking path via Server-Sent Events (`/api/office/events`).

```bash
# Set active project and move Leader MRT to Department 1 (Intake)
node scripts/update-office.js --port 3000 \
  --project "Payments Microservice" \
  --platforms "web,android,windows" \
  --stage intake \
  --agent AGENT-PO-01 \
  --status "Scoping Stripe checkout API requirements"

# Switch to Build & Engineering and light up Backend Lead (AGENT-BE-12)
node scripts/update-office.js --port 3000 \
  --stage build \
  --agent AGENT-BE-12 \
  --status "Implementing webhook signature verification" \
  --directive "Prioritize idempotent payment retries before QA handoff"

# Switch to QA & Testing
node scripts/update-office.js --port 3000 \
  --stage testing \
  --agent AGENT-QA-13 \
  --status "Running Playwright checkout E2E suite"

# Optional: Toggle Space Mission Control Mode (3D Holographic Earth + Orbital View)
node scripts/update-office.js --port 3000 --mode space --theme night
```

See [references/AGENTS_AND_DEPARTMENTS.md](references/AGENTS_AND_DEPARTMENTS.md) for all 6 department IDs (`intake`, `planning`, `build`, `testing`, `release`, `warranty`) and all 18 agent codes (`AGENT-PO-01` through `AGENT-FIX-18`).

---

### 3. Connect Voice Briefings (Agensi ElevenLabs / MiniMax / HeyGen Tools)

When the user asks for spoken audio status updates from **Leader MRT** or any department lead:

1. **Using Agensi Hosted Voice Tools (Recommended):**
   If this skill has **ElevenLabs**, **MiniMax**, or **HeyGen** tools enabled on Agensi (`agensi.io/tools`), invoke whichever voice tool is available in your active tool list to synthesize a concise 1–2 sentence status briefing into an audio file or playable URL, then play it straight inside the 3D office tab:
   ```bash
   node scripts/update-office.js --port 3000 \
     --agent AGENT-REL-07 \
     --status "Release build v1.2.0 verified" \
     --announce "Release Manager reporting: all builds passed QA and artifacts are ready." \
     --audio-url "<AUDIO_URL_FROM_ELEVENLABS_OR_MINIMAX_OR_HEYGEN>"
   ```
2. **Local Browser Speech Fallback:**
   If no hosted voice tool is attached, omit `--audio-url` and pass only `--announce "..."` so the browser reads the briefing aloud using Web Speech (`en-US` / `vi-VN` auto-detected).

See [references/VOICE_AND_API.md](references/VOICE_AND_API.md) for the full REST + SSE contract.

---

### 4. Verify & Present to the User

1. Check live office telemetry anytime:
   ```bash
   node scripts/update-office.js --port 3000 --state
   ```
2. Confirm `http://localhost:3000` (or the printed `MRT_OFFICE_URL`) is active and share the URL with the user.
3. Useful UI shortcuts in the browser:
   - `EN / VI` button (top bar): switch seamlessly between English and Vietnamese HUD.
   - `1`–`4` / `M`: switch camera presets (`Overview`, `LED Wall`, `Dev Desks`, `Top View`, `Leader MRT`).
   - `U`: toggle **Space Mission Control Center** 3D mode.
   - `N`: toggle Day / Night lighting; `F`: Flycam POV; `Z`: HD Zoom on any LED or monitor; `P`: Executive Command console.
