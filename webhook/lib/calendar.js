// Upload calendar data: which videos are still to go out (with the slot each one is planned for) and which already
// went out. Pure functions, no network: api/calendar.js feeds them what it read from GitHub, tests/test_calendar.cjs
// feeds them fixtures.
//
// The planning copies the publish workflow (hangar/__main__.py → next_approved, due_channels): at each of a channel's
// slots (config.yaml → channels.<id>.publish_slots_utc) the channel's oldest approved video (by approved_at) goes
// out; a slot missed by up to CATCH_UP_MIN is still caught up; a video published up to SERVED_MARGIN_MIN before a
// slot counts for it. Slots are at least 6 h apart, so the 4 h minimum gap between videos never moves a slot.

export const CATCH_UP_MIN = 100;
export const CHOSEN_GRACE_MIN = 20; // hangar OVERDUE_MIN: after this the hourly safety net publishes it late
export const SERVED_MARGIN_MIN = 30;
export const DEFAULT_CHANNEL = "es";
const MIN = 60 * 1000;
const DEFAULT_SLOTS = { es: ["18:07", "00:07"] };

export const STATUS_TEXT = {
  writing: "Being written",
  scripted: "Queued for voice + render",
  building: "Rendering",
  pending: "Waiting for your approval",
  approved: "Approved",
  published: "Published",
  partial: "Partly published",
  failed: "Failed",
  skipped: "Skipped",
};

/* ---------- config.yaml → channels (only the keys the calendar needs; not a general YAML parser) ---------- */

function stripComment(line) {
  let q = null;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) { if (c === q) q = null; continue; }
    if (c === '"' || c === "'") q = c;
    else if (c === "#" && (i === 0 || /\s/.test(line[i - 1]))) return line.slice(0, i).trimEnd();
  }
  return line.trimEnd();
}
const unquote = v => { v = v.trim(); return /^(["']).*\1$/.test(v) ? v.slice(1, -1) : v; };
function parseList(v) {
  v = v.trim();
  try { const a = JSON.parse(v.replace(/'/g, '"')); if (Array.isArray(a)) return a.map(String); } catch { /* fall through */ }
  return v.replace(/^\[|\]$/g, "").split(",").map(unquote).filter(Boolean);
}
export function parseHM(s) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(s).trim());
  if (!m || +m[1] > 23 || +m[2] > 59) return null;
  return [+m[1], +m[2]];
}

/** { es: {id, name, label, enabled, slots: ["18:07", …]}, ur: {…} } from the text of config.yaml. */
export function parseChannels(yamlText) {
  const out = {};
  let inChannels = false, cur = null;
  for (const raw of String(yamlText || "").split(/\r?\n/)) {
    const line = stripComment(raw);
    if (!line.trim()) continue;
    const indent = line.length - line.trimStart().length;
    if (indent === 0) { inChannels = /^channels:\s*$/.test(line); cur = null; continue; }
    if (!inChannels) continue;
    if (indent === 2) {
      const m = /^([A-Za-z0-9_-]+):\s*$/.exec(line.trim());
      cur = m ? (out[m[1]] = { id: m[1] }) : null;
      continue;
    }
    if (indent !== 4 || !cur) continue;
    const m = /^([A-Za-z_]+):\s*(.+)$/.exec(line.trim());
    if (!m) continue;
    const [, k, v] = m;
    if (k === "publish_slots_utc") cur.slots = parseList(v);
    else if (k === "enabled") cur.enabled = !/^false$/i.test(v.trim());
    else if (k === "name" || k === "label") cur[k] = unquote(v);
  }
  if (!out[DEFAULT_CHANNEL]) out[DEFAULT_CHANNEL] = { id: DEFAULT_CHANNEL };
  for (const c of Object.values(out)) {
    c.slots = (c.slots || DEFAULT_SLOTS[c.id] || []).filter(s => parseHM(s));
    c.enabled = c.enabled !== false;
    c.label = c.label || c.name || c.id;
  }
  return out;
}

/* ---------- slots ---------- */

const dayStart = t => { const d = new Date(t); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); };

/** The most recent slot at or before now (ms), or null. */
export function lastSlot(slots, now) {
  let best = null;
  for (const s of slots) {
    const [h, m] = parseHM(s);
    let t = dayStart(now) + (h * 60 + m) * MIN;
    if (t > now) t -= 24 * 60 * MIN;
    if (best === null || t > best) best = t;
  }
  return best;
}

/** The next `count` slots strictly after now (ms), in order. */
export function nextSlots(slots, now, count) {
  const out = [];
  if (!slots.length || count <= 0) return out;
  for (let d = 0; out.length < count && d < 3660; d++) {
    const day = [];
    for (const s of slots) {
      const [h, m] = parseHM(s);
      const t = dayStart(now) + d * 24 * 60 * MIN + (h * 60 + m) * MIN;
      if (t > now) day.push(t);
    }
    out.push(...day.sort((a, b) => a - b));
  }
  return out.slice(0, count);
}

/* ---------- episodes ---------- */

const ms = iso => { const t = Date.parse(iso || ""); return Number.isFinite(t) ? t : null; };
/** Creation key: meta.created, else the date in the id (ep-20261219-0702 → 2026-12-19T07:02). */
function createdKey(e) {
  if (e.meta.created) return e.meta.created;
  const m = /^ep-(\d{4})(\d{2})(\d{2})-(\d{2})(\d{2})/.exec(e.id);
  return m ? `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:00Z` : e.id;
}
/** Channel of an episode, as hangar's ep_chan: meta.json, else episode.json, else Spanish. */
export function channelOf(meta, episode) {
  return (meta && meta.channel) || (episode && episode.channel) || DEFAULT_CHANNEL;
}

function links(meta) {
  const p = meta.published || {};
  const yt = p.youtube || null, ig = p.instagram || null;
  return {
    youtube: yt ? { url: yt.removed ? null : yt.url || null, removed: !!yt.removed, privacy: yt.privacy || null } : null,
    instagram: ig ? { url: ig.url || null } : null,
  };
}

/**
 * episodes: [{ id, meta, channel }] (meta = parsed meta.json); channels: parseChannels(); now: ms.
 * Returns { now, channels, upcoming, uploaded, other }:
 *   upcoming: not published yet; approved ones carry `planned` (ms) or a `note` ("due" | "paused" | "no-slots"),
 *             and `late` (ms of a missed slot) when a slot passed unserved while they were waiting;
 *   uploaded: has published_at (published, partial, or a failed publish), newest first;
 *   other:    skipped, or failed before publishing.
 */
export function buildCalendar({ episodes, channels, now = Date.now() }) {
  const eps = (episodes || []).filter(e => e && e.meta && /^ep-/.test(e.id) && e.meta.status !== "sample");
  const groups = {};
  for (const e of eps) (groups[e.channel] = groups[e.channel] || []).push(e);
  const number = {};
  for (const list of Object.values(groups)) {
    list.sort((a, b) => createdKey(a).localeCompare(createdKey(b)) || a.id.localeCompare(b.id));
    list.forEach((e, i) => { number[e.id] = i + 1; });
  }
  const chan = id => channels[id] || { id, label: id, enabled: true, slots: DEFAULT_SLOTS[id] || [] };
  const row = e => {
    const m = e.meta, approvedAt = ms(m.approved_at), publishedAt = ms(m.published_at);
    return {
      id: e.id, channel: e.channel, channelLabel: chan(e.channel).label, number: number[e.id],
      title: m.title || m.topic || e.id, format: m.format || "", status: m.status || "?",
      statusText: STATUS_TEXT[m.status] || m.status || "?", seconds: typeof m.seconds === "number" ? m.seconds : null,
      created: ms(createdKey(e)), approvedAt, publishedAt,
      waitMs: approvedAt !== null && publishedAt !== null ? publishedAt - approvedAt : null,
      links: links(m), errors: [].concat(m.errors || [], m.error ? [m.error] : []).map(String),
      flags: Array.isArray(m.flags) ? m.flags.map(String) : [],
      via: m.published_via === "web" ? "web" : null,
      chosenAt: m.status === "approved" && m.publish_at ? ms(m.publish_at) : null,   // a time you chose on the website
      planned: null, note: null, late: null,
    };
  };

  const upcoming = [], uploaded = [], other = [];
  const lastPub = {};
  for (const e of eps) {
    const r = row(e), st = r.status;
    if (r.publishedAt !== null) {
      uploaded.push(r);
      // as counts_for_gap in hangar: uploads started from the website don't serve a slot
      if ((st === "published" || st === "partial") && r.via !== "web" && (lastPub[r.channel] === undefined || r.publishedAt > lastPub[r.channel])) lastPub[r.channel] = r.publishedAt;
    } else if (st === "skipped" || st === "failed") other.push(r);
    else upcoming.push(r);
  }

  // videos with a time you chose go out then (hangar: publish_at) and leave the automatic slot queue
  for (const r of upcoming) if (r.chosenAt !== null) {
    r.planned = r.chosenAt;
    r.note = now - r.chosenAt > CHOSEN_GRACE_MIN * MIN ? "chosen-missed" : "chosen";
  }
  for (const id of new Set(upcoming.map(r => r.channel))) {
    const c = chan(id);
    const queue = upcoming.filter(r => r.channel === id && r.status === "approved" && r.chosenAt === null)
      .sort((a, b) => (a.approvedAt ?? -1) - (b.approvedAt ?? -1) || a.id.localeCompare(b.id)); // as next_approved
    if (!c.enabled) { queue.forEach(r => { r.note = "paused"; }); continue; }
    if (!c.slots.length) { queue.forEach(r => { r.note = "no-slots"; }); continue; }
    const last = lastSlot(c.slots, now);
    const served = lastPub[id] !== undefined && lastPub[id] >= last - SERVED_MARGIN_MIN * MIN;
    let rest = queue;
    if (last !== null && !served && queue.length) {
      if (now - last <= CATCH_UP_MIN * MIN) { queue[0].planned = last; queue[0].note = "due"; rest = queue.slice(1); }
      else for (const r of queue) if (r.approvedAt !== null && r.approvedAt <= last) r.late = last;
    }
    nextSlots(c.slots, now, rest.length).forEach((t, i) => { rest[i].planned = t; });
  }

  const order = { approved: 0, pending: 1, building: 2, scripted: 3, writing: 4 };
  upcoming.sort((a, b) =>
    (a.planned === null) - (b.planned === null) || (a.planned ?? 0) - (b.planned ?? 0) ||
    (order[a.status] ?? 9) - (order[b.status] ?? 9) || (a.created ?? 0) - (b.created ?? 0) || a.id.localeCompare(b.id));
  uploaded.sort((a, b) => b.publishedAt - a.publishedAt);
  other.sort((a, b) => (b.created ?? 0) - (a.created ?? 0));
  return { now, channels: Object.values(channels), upcoming, uploaded, other };
}

/* ---------- website actions ---------- */

// What each button sends to GitHub (repository_dispatch event type; client_payload.via = "web").
export const ACTION_EVENTS = { approve: "approve", skip: "skip", resend: "notify", publish: "publish", settime: "settime", unschedule: "settime" };
const BY_STATUS = {
  pending: ["settime", "approve", "skip", "resend", "publish"],
  approved: ["settime", "skip", "publish"],
  skipped: ["settime", "approve", "resend", "publish"],
};
/** The buttons a video gets ("unschedule" = back to the automatic times, only for a video with a chosen time).
 *  Preview deployments can only resend the WhatsApp message (they never change a video). */
export function allowedActions(status, { preview = false, chosen = false } = {}) {
  let list = BY_STATUS[status] || [];
  if (chosen && status === "approved") list = ["settime", "unschedule", "skip", "publish"];
  return preview ? list.filter(a => a === "resend") : list;
}
export const EPISODE_ID = /^ep-\d{8}-\d{4}$/;
