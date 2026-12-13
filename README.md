# Clip Desk — an agent site for a real clipping business

Clip Desk is the agent-facing front of Clip Network AU, an active short-form clipping operation. Visitors and their agents can ask ordinary business questions and get answers from **real data**: live brand briefs with pay rates copied verbatim from signed briefs, posts per platform over the last 7 days, and consent-gated offer submission that lands in a human review queue. Built for the [Open Agentic Web Challenge](https://cognizant-agenticweb.devpost.com) (deadline 2027-01-11), conforming to MVP Profile 0.3.

## Try it locally

```bash
node agentic-web/skills/agentify-website/scripts/serve_site.mjs clipdesk-site --host 127.0.0.1 --port 8093
# open http://127.0.0.1:8093/ — the manifest ships with the keyless `browser://mock` router,
# so a full round-trip works with no API keys: query → Deadline Desk consent card → real board data.
```

Refresh the data snapshot any time (read-only against the Clip Factory DB):

```bash
node tools/export_board.mjs   # rewrites clipdesk-site/board.json
```

## Layout

| Path | What it is |
|---|---|
| `clipdesk-site/` | Deployable static bundle: `index.html`, `runtime/`, `agent-manifest.json`, `clipdesk.hocon` + resolved `clipdesk.network.json`, `site-actions.js` (the four page actions), `board.json`, `bridge/`, `.well-known/`. No backend. |
| `tools/export_board.mjs` | DB → `board.json` exporter (safe fields only). Run before every deploy. |
| `check_upstream.sh` | Spec-drift guard: reports upstream commits past our pin **and** auto-validates the build against newest tooling in a throwaway worktree. Exit 0 = clean. |
| `demo/` | Demo kit: 2:00 script, narration (macOS `say`), synth bed, B-roll cut from real masters. |
| `submission-copy.md` | Judge-facing copy (Devpost/AICD forms). |
| `agentic-web/` | Pinned upstream clone (spec + runtime at `f977c398`, 2026-12-11). Spec moves fast — see guard. |

## Validate / keep current

```bash
./check_upstream.sh
# manual equivalent against a chosen tooling version:
node agentic-web/skills/agentify-website/scripts/build_network.mjs \
  clipdesk-site/clipdesk.hocon --runtime clipdesk-site/runtime \
  --manifest clipdesk-site/agent-manifest.json
```

As of 2026-12-12 the build is **OK with zero warnings against upstream `0fcb116`** (433 commits ahead of our pin) — static files aged well.

## Design notes (things that were learned the hard way)

- **Mock router**: `llm_router.base_url` must be exactly `browser://mock`; any other fake URL fails with a CORS error. Swap to the BYOK router for real-LLM demos.
- **Site actions contract**: `site-actions.js` must be an ES module exporting `registerActions(actions)`; the runtime imports it itself — window globals don't work.
- **Peer tools**: a peer's generated tool id derives from the network file's *filename* (`deadline_desk.network.json` → `deadline_desk_network_json`); instructions must name that id. Peer origins need both `allowed_peers` and an actual tool call, or the validator complains.
- **Insecure origins**: `crypto.randomUUID` is missing on plain http — `site.js` polyfills it via `crypto.getRandomValues`.
- **Honesty rule inherited from the pipeline**: money fields are never invented; anything not readable in a brief stays *missing* and forces human review.

## Status

Local build complete and validated; demo kit pre-staged (all audio/script/B-roll rendered). Remaining steps are gated on owner approval: platform registration, GitHub Pages deploy (publish), submission.
