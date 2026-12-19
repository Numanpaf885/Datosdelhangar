// One-time wake-ups (Vercel Schedules, beta) for the upload times you choose on the calendar website.
// Each wake-up publishes a message to the Vercel Queue topic "publish-at" LEAD_MIN before the chosen time (on the
// Hobby plan a wake-up can be up to 15 min late); api/publish-at.js receives it and sends "publish_at" to GitHub,
// whose gate job waits for the exact minute. The clock test uses the same path but only sends a WhatsApp line.
// `client` is injectable so tests/test_calendar.cjs runs without Vercel.
export const TOPIC = "publish-at";
export const LEAD_MIN = 15;        // wake up this long before the chosen time
export const MIN_AHEAD_MIN = 20;   // the earliest time you can choose (sooner: use "Publish now")
export const MAX_AHEAD_DAYS = 60;
export const CLOCK_TEST_MIN = 10;  // the clock test fires this many minutes after you press it

const pad = n => String(n).padStart(2, "0");
/** "YYYY-MM-DDTHH:mm" in UTC: the form Vercel wants for a one-time schedule (no zone, no seconds). */
export const utcMinute = msv => { const d = new Date(msv); return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}T${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`; };
/** "YYYY-MM-DDTHH:mm:00Z": how meta.json stores a chosen time (hangar AT_FORMAT). */
export const isoMinute = msv => `${utcMinute(msv)}:00Z`;
export const AT_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:00Z$/;
export const EPISODE_RE = /^ep-\d{8}-\d{4}$/;
export const wakeName = episode => `publish-${episode}`;

let sdk = null;
async function schedules(client) {
  if (client) return client;
  if (!sdk) sdk = (await import("@vercel/schedules")).Schedules; // authenticates with the deployment's OIDC token
  return sdk;
}
/** Tests swap in a fake Schedules client (create/delete); null goes back to the real one. */
export function useClientForTests(client) { sdk = client; }
const notFound = e => !!e && (e.code === "not_found" || e.status === 404);
async function remove(sc, name) {
  try { await sc.delete({ name }); } catch (e) { if (!notFound(e)) throw e; }
}

/** Create (or replace) the wake-up of an episode for its chosen time `at` (ms, a whole minute, UTC). */
export async function setWakeup({ episode, at, tz = null, client = null }) {
  const sc = await schedules(client), name = wakeName(episode);
  await remove(sc, name);
  await sc.create({
    name,
    target: { topic: TOPIC },
    expression: { type: "single", at: utcMinute(at - LEAD_MIN * 60000) },
    payload: { kind: "publish", episode, at: isoMinute(at), tz },
  });
}

export async function clearWakeup({ episode, client = null }) {
  await remove(await schedules(client), wakeName(episode));
}

/** The harmless clock test: one wake-up at `at` (ms) that only makes WhatsApp say when it arrived. */
export async function setClockTest({ at, tz = null, client = null }) {
  const sc = await schedules(client);
  await sc.create({
    name: `clocktest-${utcMinute(at).replace(/\D/g, "")}`,
    target: { topic: TOPIC },
    expression: { type: "single", at: utcMinute(at) },
    payload: { kind: "clocktest", at: isoMinute(at), tz },
  });
}

/** What a wake-up message becomes on GitHub: {event, payload}, or null to drop it. Preview deployments never
 *  publish (only the clock test goes through). `now` stamps when the wake-up arrived. */
export function forward(message, { preview = false, now = Date.now() } = {}) {
  const p = (message && message.payload) || {};
  const tz = typeof p.tz === "string" && p.tz.length <= 64 ? p.tz : null;
  if (p.kind === "publish" && EPISODE_RE.test(p.episode || "") && AT_RE.test(p.at || "")) {
    return preview ? null : { event: "publish_at", payload: { episode: p.episode, at: p.at, via: "web" } };
  }
  if (p.kind === "clocktest" && AT_RE.test(p.at || "")) {
    return { event: "clocktest", payload: { at: p.at, tz, fired: new Date(now).toISOString().slice(0, 19) + "Z", via: "web" } };
  }
  return null;
}
