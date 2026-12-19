// Vercel function: the upload calendar, a password-protected page listing the videos still to go out (with the slot
// each one is planned for) and the videos already published. Its buttons (approve, skip, resend to WhatsApp, publish
// now) don't edit the repo: they send the same GitHub events as your WhatsApp taps (with via = "web"), and the
// "Approve and publish" workflow does the rest. Preview deployments can only resend the WhatsApp message.
//
// Environment variables (Vercel → Project → Settings → Environment Variables):
//   CALENDAR_PASSWORD_HASH  made with `node webhook/tools/hash-password.mjs` (the password itself is never stored)
//   GH_REPO, GH_TOKEN       the same as for whatsapp.js (the token needs "Contents: Read")
// Open https://<your-project>.vercel.app/api/calendar
import crypto from "node:crypto";
import { ACTION_EVENTS, EPISODE_ID, allowedActions, buildCalendar } from "../lib/calendar.js";
import { dispatch } from "../lib/github.js";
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
      notice: done ? actionDoneText(done, d) : null,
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
};
// The status that shows the action has been applied (the page refreshes every 10 s until it sees it).
const DONE_WHEN = {
  approve: [["approved"], "is approved"],
  skip: [["skipped"], "is skipped"],
  publish: [["published", "partial", "failed"], "has finished uploading: its result is under Uploaded"],
  resend: [[], ""],
};
function actionDoneText(done, d) {
  const [action, episode] = String(done).split(":");
  if (!DONE_TEXT[action] || !EPISODE_ID.test(episode || "")) return null;
  const r = [...d.upcoming, ...d.uploaded, ...d.other].find(x => x.id === episode);
  const what = r ? `#${r.number} «${r.title}»` : episode;
  const [want, doneText] = DONE_WHEN[action];
  return {
    text: `${DONE_TEXT[action]} for ${what}. GitHub applies it in about a minute` +
      (want.length ? "; this page updates by itself when it's done." : " and WhatsApp gets the message."),
    episode, want, doneText: `Done: ${what} ${doneText}.`,
  };
}
const FAILED_TEXT = {
  csrf: "That button press was refused because the page was too old. Reload and try again.",
  invalid: "That action isn't possible for this video any more (its status changed). Reload to see it now.",
  preview: "This is a preview link: only “Resend to WhatsApp” works here.",
  github: "GitHub didn't accept the request. Try again in a minute; Vercel → Logs shows why.",
};
const actionFailedText = k => FAILED_TEXT[k] || null;
const back = q => new Response(null, { status: 303, headers: { Location: `${PATH}?${q}`, "Cache-Control": "no-store" } });

async function handleAction(form, request, stored) {
  const session = readCookie(request.headers.get("cookie"), COOKIE);
  if (!validSession(session, stored)) return html(renderLogin({ path: PATH }), { status: 401 });
  if (!validCsrf(form.get("csrf"), session, stored)) return back("failed=csrf");
  const action = form.get("action") || "", episode = form.get("episode") || "";
  if (!ACTION_EVENTS[action] || !EPISODE_ID.test(episode)) return back("failed=invalid");
  if (isPreview() && !allowedActions("pending", { preview: true }).includes(action)) return back("failed=preview");
  let d;
  try { d = await data({ fresh: true }); } catch (e) { console.error("calendar: reading GitHub failed", e); return back("failed=github"); }
  const r = [...d.upcoming, ...d.other].find(x => x.id === episode);
  if (!r || !allowedActions(r.status, { preview: isPreview() }).includes(action)) return back("failed=invalid");
  try {
    await dispatch({ repo: process.env.GH_REPO, token: process.env.GH_TOKEN, event: ACTION_EVENTS[action], payload: { episode, via: "web" } });
  } catch (e) {
    console.error("calendar: GitHub dispatch failed", e);
    return back("failed=github");
  }
  console.log(`calendar: ${action} ${episode} sent to GitHub (${ACTION_EVENTS[action]})`);
  cache = null;
  return back(`done=${action}:${episode}`);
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
