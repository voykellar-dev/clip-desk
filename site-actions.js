// Clip Desk site actions — real Clip Factory data via board.json snapshot.
// The runtime imports this module and calls registerActions(actions) (actions.register(def)).
let board = null;
const offers = []; // session-local: proposals only, persisted after human review

async function loadBoard() {
  if (board && Date.now() - board._t < 5 * 60 * 1000) return board;
  const r = await fetch('board.json', { cache: 'no-store' });
  board = await r.json(); board._t = Date.now();
  return board;
}

const defs = [
  {
    name: 'list_open_briefs', effect: 'read',
    description: 'Read the live briefs Clip Network AU accepts clips for: title, brand, pay (cents per 1000 views, currency, per-clip cap), accepted platforms, deadline. Call before answering about any brief.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    execute: async () => { const b = await loadBoard(); return { ok: true, briefs: b.briefs.filter(x => x.open_for_offers), honest_limits: b.honest_limits }; },
  },
  {
    name: 'check_slot_availability', effect: 'read',
    description: 'Read posting activity (posts per platform, last 7 days) and the note about how slots are confirmed. Deterministic; no AI.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    execute: async () => { const b = await loadBoard(); return { ok: true, posted_last_7d: b.posted_last_7d, note: 'Slots follow each account cap and cadence; a real slot is confirmed only after offer approval.' }; },
  },
  {
    name: 'submit_clip_offer', effect: 'write', undoable: true,
    description: 'Register a clip offer for a brief: proposal pending human review, never auto-accepted.',
    inputSchema: { type: 'object', properties: { brief_id: { type: 'string' }, creator_handle: { type: 'string' }, clip_url: { type: 'string' }, note: { type: 'string' } }, required: ['brief_id', 'creator_handle', 'clip_url'], additionalProperties: false },
    execute: async (a) => {
      const b = await loadBoard();
      if (!b.briefs.some(x => x.id === a.brief_id && x.open_for_offers)) return { ok: false, reason: 'brief not open for offers', field: 'brief_id' };
      if (!/^https:\/\//.test(a.clip_url)) return { ok: false, reason: 'clip_url must be https', field: 'clip_url' };
      const id = 'off-' + Date.now().toString(36);
      offers.push({ ...a, id, at: new Date().toISOString(), status: 'pending_human_review' });
      return { ok: true, offer_id: id, status: 'pending_human_review' };
    },
  },
  {
    name: 'get_offer_status', effect: 'read',
    description: 'Read the status of an offer id from this browser session.',
    inputSchema: { type: 'object', properties: { offer_id: { type: 'string' } }, required: ['offer_id'], additionalProperties: false },
    execute: async (a) => offers.find(o => o.id === a.offer_id) ?? { ok: true, found: false },
  },
];

export const registerActions = (actions) => { for (const d of defs) actions.register(d); };
