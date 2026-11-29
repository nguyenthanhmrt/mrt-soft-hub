# Live Sync HTTP / SSE API & Voice Integration

When running via `node scripts/start-office.js --port 3000`, the Vite middleware exposes a local real-time API under `/api/office/`.

## Endpoints

- `GET /api/office/health` — Returns `{ ok: true, service: "mrt-soft-hub", clients, updatedAt }`.
- `GET /api/office/state` — Returns full current office state snapshot.
- `GET /api/office/events` — Server-Sent Events stream (`event: state`, `event: office_event`, `event: reset`).
- `POST /api/office/event` — Broadcasts an update to every open 3D office tab.
- `POST /api/office/reset` — Resets live external overrides back to clean state.

### Example `POST /api/office/event` JSON Body

```json
{
  "project": {
    "name": "Realtime Analytics SaaS",
    "platforms": ["web", "android"],
    "description": "Streaming dashboard with mobile alerts",
    "warrantyMonths": 24
  },
  "stage": "build",
  "agent": "AGENT-BE-12",
  "status": "Implementing WebSocket telemetry broadcaster",
  "directive": "Prepare load-test benchmark before QA handoff",
  "mode": "software",
  "theme": "day",
  "focus": 2,
  "announce": "Engineering lead is implementing WebSocket telemetry.",
  "audioUrl": "https://example.com/agensi-voice-briefing.mp3"
}
```

Every field is optional — send only what changed.

## Voice Integration via Agensi Tool Keys

On Agensi.io, connected agents can invoke hosted voice tools (**ElevenLabs**, **MiniMax**, or **HeyGen**) without requiring the end user to configure personal API keys:

1. Generate a concise 1–2 sentence status briefing from the coding agent using ElevenLabs or MiniMax.
2. Pass the returned playable audio URL (or base64 data URI) to `--audio-url` along with `--announce` text.
3. The browser's `officeBridge.js` plays the audio directly in the active 3D office tab (subject to standard browser autoplay policy; users can interact once on the page to unlock audio playback).
