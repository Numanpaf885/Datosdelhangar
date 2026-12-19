// Vercel function: the upload calendar, a password-protected page listing the videos still to go out (with the slot
// each one is planned for) and the videos already published. Its buttons (approve, skip, resend to WhatsApp, publish
// now, set/change the upload time, back to automatic) don't edit the repo: they send the same GitHub events as your
// WhatsApp taps (with via = "web"), and the "Approve and publish" workflow does the rest. A chosen time also gets a
// one-time Vercel wake-up (lib/timer.js → api/publish-at.js). Preview deployments can only resend and test the clock.
//
// Environment variables (Vercel → Project → Settings → Environment Variables):
//   CALENDAR_PASSWORD_HASH  made with `node webhook/tools/hash-password.mjs` (the password itself is never stored)
//   GH_REPO, GH_TOKEN       the same as for whatsapp.js (the token needs "Contents: Read")
// Open https://<your-project>.vercel.app/api/calendar
import crypto from "node:crypto";
import { ACTION_EVENTS, EPISODE_ID, allowedActions, buildCalendar } from "../lib/calendar.js";
import { dispatch } from "../lib/github.js";
import { AT_RE, CLOCK_TEST_MIN, MAX_AHEAD_DAYS, MIN_AHEAD_MIN, clearWakeup, isoMinute, setClockTest, setWakeup } from "../lib/timer.js";
import { loadRepo } from "../lib/repo.js";
import { csrfToken, hashProblem, readCookie, sessionToken, validCsrf, validSession, verifyPassword, SESSION_DAYS } from "../lib/auth.js";
import { renderCalendar, renderContent, renderError, renderLogin } from "../lib/page.js";

const PATH = "/api/calendar";
const COOKIE = "cal_session";
const CACHE_MS = 10 * 1000; // only the 30-second auto-refresh uses it; opening the page and ↻ Reload read GitHub afresh
let cache = null; // { at, data } per function instance; never cached by the CDN (the page is private)

function html(body, { status = 200, nonce = null, headers = {} } = {}) {
  const csp = ["default-src 'none'", "style-src 'unsafe-inline'", nonce ? `script-src 'nonce-${nonce}'` : "script-src 'none'",
    "img-src data:", "connect-src 'self'", "form-action 'self'", "base-uri 'none'", "frame-ancestors 'none'"].join("; ");
  return new Response(body, {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "private, no-store",
      "Content-Security-Policy": csp,
      "X-Robots-Tag": "noindex, nofollow",
      "Referrer-Policy": "no-referrer",
      "X-Content-Type-Options": "nosniff",
      ...headers,
    },
  });
}
const cookie = (value, maxAge) => `${COOKIE}=${value}; Path=${PATH}; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Lax`;

const isPreview = () => process.env.VERCEL_ENV !== "production"; // preview and local runs never change a video

async function data({ fresh = false } = {}) {
  if (!fresh && cache && Date.now() - cache.at < CACHE_MS) return cache.data;
  const repo = await loadRepo({ repo: process.env.GH_REPO, token: process.env.GH_TOKEN });
  const d = buildCalendar({ episodes: repo.episodes, channels: repo.channels, now: Date.now() });
  d.unreadable = repo.unreadable;
  cache = { at: Date.now(), data: d };
  return d;
}

export async function GET(request) {
  const stored = process.env.CALENDAR_PASSWORD_HASH;
  const problem = hashProblem(stored);
  if (problem) return html(renderLogin({ configured: false, problem, path: PATH }), { status: 503 });
  const url = new URL(request.url);
  if (url.searchParams.has("logout")) {
    return new Response(null, { status: 303, headers: { Location: PATH, "Set-Cookie": cookie("", 0), "Cache-Control": "no-store" } });
  }
  const session = readCookie(request.headers.get("cookie"), COOKIE);
  const part = url.searchParams.get("part") === "content";
  if (!validSession(session, stored)) {
    return part ? new Response("logged out", { status: 401, headers: { "Cache-Control": "no-store" } })
      : html(renderLogin({ path: PATH }), { status: 401 });
  }
  const nonce = crypto.randomBytes(16).toString("base64");
  try {
    // the whole page and ↻ Reload (fresh=1) always read GitHub; the 30-second auto-refresh may reuse a 10-second copy
    const d = await data({ fresh: !part || url.searchParams.has("fresh") });
    const warning = d.unreadable && d.unreadable.length ? `Couldn't read meta.json of: ${d.unreadable.join(", ")}` : null;
    const opts = { path: PATH, csrf: csrfToken(session, stored), preview: isPreview(), warning };
    if (part) return html(renderContent(d, opts));
    const done = url.searchParams.get("done"), failed = url.searchParams.get("failed");
    return html(renderCalendar(d, {
      ...opts, nonce,
      error: failed ? actionFailedText(failed) : null,
      notice: done ? actionDoneText(done, d, url.searchParams.get("at")) : null,
    }), { nonce });
  } catch (e) {
    console.error("calendar: reading GitHub failed", e);
    return html(renderError(`Couldn't read the repo from GitHub: ${e.message}`, { nonce, path: PATH }), { status: 502, nonce });
  }
}

const DONE_TEXT = {
  approve: "Approve sent",
  skip: "Skip sent",
  resend: "Resend sent: the approval message is on its way to WhatsApp",
  publish: "Publish now sent: the upload starts in about a minute",
  settime: "New upload time sent",
  unschedule: "Back-to-automatic sent",
};
// What shows the action has been applied (the page refreshes every 10 s until it sees it, for up to 3 minutes).
const DONE_WHEN = {
  approve: [["approved"], "is approved"],
  skip: [["skipped"], "is skipped"],
  publish: [["published", "partial", "failed"], "has finished uploading: its result is under Uploaded"],
  resend: [[], ""],
  settime: [[], "has its new upload time (Vercel wakes up 15 min before it)"],
  unschedule: [[], "is back on the automatic times"],
};
function actionDoneText(done, d, at = null) {
  const [action, episode] = String(done).split(":");
  if (action === "clocktest") {
    if (!AT_RE.test(at || "")) return null;
    return `Clock test set for ${at.slice(11, 16)} UTC (in about ${CLOCK_TEST_MIN} minutes). If the clock works, WhatsApp gets one ` +
      "“🧪 Prueba del reloj” message a minute or two after that, saying when Vercel woke up. Nothing is published or changed.";
  }
  if (!DONE_TEXT[action] || !EPISODE_ID.test(episode || "")) return null;
  const r = [...d.upcoming, ...d.uploaded, ...d.other].find(x => x.id === episode);
  const what = r ? `#${r.number} «${r.title}»` : episode;
  const [want, doneText] = DONE_WHEN[action];
  const n = {
    text: `${DONE_TEXT[action]} for ${what}. GitHub applies it in about a minute` +
      (action === "resend" ? " and WhatsApp gets the message." : "; this page updates by itself when it's done."),
    episode, want, doneText: `Done: ${what} ${doneText}.`,
  };
  if (action === "settime" && AT_RE.test(at || "")) n.wantChosen = `${at.slice(0, 16)}:00.000Z`;
  if (action === "unschedule") n.wantChosen = "";
  return n;
}
const FAILED_TEXT = {
  csrf: "That button press was refused because the page was too old. Reload and try again.",
  invalid: "That action isn't possible for this video any more (its status changed). Reload to see it now.",
  preview: "This is a preview link: only “Resend to WhatsApp” and the clock test work here.",
  github: "GitHub didn't accept the request. Try again in a minute; Vercel → Logs shows why.",
  time: `Choose a time at least ${MIN_AHEAD_MIN} minutes from now and at most ${MAX_AHEAD_DAYS} days ahead. For sooner, use “Publish now”.`,
  timer: "Vercel didn't accept the wake-up for that time (Vercel Schedules is a beta feature), so nothing was changed. Vercel → Logs shows why.",
};
const actionFailedText = k => FAILED_TEXT[k] || null;
const back = q => new Response(null, { status: 303, headers: { Location: `${PATH}?${q}`, "Cache-Control": "no-store" } });

const validTz = tz => { if (!tz || tz.length > 64) return null; try { new Intl.DateTimeFormat("en", { timeZone: tz }); return tz; } catch { return null; } };
/** The chosen time from the form: "at" (UTC, set by the page's script) or else "local" read as UTC. → ms or null. */
export function chosenTime(form, now = Date.now()) {
  let t = Date.parse(form.get("at") || "");
  if (!Number.isFinite(t)) t = Date.parse(`${form.get("local") || ""}Z`);
  if (!Number.isFinite(t)) return null;
  t = Math.floor(t / 60000) * 60000;
  if (t < now + MIN_AHEAD_MIN * 60000 - 60000 || t > now + MAX_AHEAD_DAYS * 86400000) return null;
  return t;
}

async function handleAction(form, request, stored) {
  const session = readCookie(request.headers.get("cookie"), COOKIE);
  if (!validSession(session, stored)) return html(renderLogin({ path: PATH }), { status: 401 });
  if (!validCsrf(form.get("csrf"), session, stored)) return back("failed=csrf");
  const action = form.get("action") || "", episode = form.get("episode") || "", tz = validTz(form.get("tz"));
  if (action === "clocktest") {   // works on preview links too: it only sends one WhatsApp line
    const at = Math.ceil((Date.now() + CLOCK_TEST_MIN * 60000) / 60000) * 60000;
    try { await setClockTest({ at, tz }); } catch (e) { console.error("calendar: clock test refused by Vercel", e); return back("failed=timer"); }
    console.log(`calendar: clock test set for ${isoMinute(at)}`);
    return back(`done=clocktest&at=${encodeURIComponent(isoMinute(at))}`);
  }
  if (!ACTION_EVENTS[action] || !EPISODE_ID.test(episode)) return back("failed=invalid");
  if (isPreview() && !allowedActions("pending", { preview: true }).includes(action)) return back("failed=preview");
  let d;
  try { d = await data({ fresh: true }); } catch (e) { console.error("calendar: reading GitHub failed", e); return back("failed=github"); }
  const r = [...d.upcoming, ...d.other].find(x => x.id === episode);
  if (!r || !allowedActions(r.status, { preview: isPreview(), chosen: r.chosenAt !== null }).includes(action)) return back("failed=invalid");
  const payload = { episode, via: "web" };
  let at = null;
  if (action === "settime") {   // first the wake-up on Vercel, then the time in the repo
    at = chosenTime(form);
    if (at === null) return back("failed=time");
    try { await setWakeup({ episode, at, tz }); } catch (e) { console.error("calendar: wake-up refused by Vercel", e); return back("failed=timer"); }
    Object.assign(payload, { at: isoMinute(at), tz });
  } else if (action === "unschedule") {
    try { await clearWakeup({ episode }); } catch (e) { console.error("calendar: removing the wake-up failed", e); return back("failed=timer"); }
    payload.at = null;
  }
  try {
    await dispatch({ repo: process.env.GH_REPO, token: process.env.GH_TOKEN, event: ACTION_EVENTS[action], payload });
  } catch (e) {
    console.error("calendar: GitHub dispatch failed", e);
    if (action === "settime") await clearWakeup({ episode }).catch(() => {});   // no stray wake-up for a time not saved
    return back("failed=github");
  }
  console.log(`calendar: ${action} ${episode}${at !== null ? " " + isoMinute(at) : ""} sent to GitHub (${ACTION_EVENTS[action]})`);
  cache = null;
  return back(`done=${action}:${episode}` + (at !== null ? `&at=${encodeURIComponent(isoMinute(at))}` : ""));
}

export async function POST(request) {
  const stored = process.env.CALENDAR_PASSWORD_HASH;
  const problem = hashProblem(stored);
  if (problem) return html(renderLogin({ configured: false, problem, path: PATH }), { status: 503 });
  let form = new URLSearchParams();
  try { form = new URLSearchParams(await request.text()); } catch { /* empty */ }
  if (form.has("action")) return handleAction(form, request, stored);
  const password = form.get("password") || "";
  if (password.length > 0 && password.length <= 512 && await verifyPassword(password, stored)) {
    return new Response(null, {
      status: 303,
      headers: { Location: PATH, "Set-Cookie": cookie(sessionToken(stored), SESSION_DAYS * 24 * 3600), "Cache-Control": "no-store" },
    });
  }
  await new Promise(r => setTimeout(r, 600)); // slows down guessing
  console.warn("calendar: wrong password");
  return html(renderLogin({ error: "Wrong password.", path: PATH }), { status: 401 });
}
