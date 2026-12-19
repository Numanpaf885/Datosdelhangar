// Vercel function: the upload calendar, a password-protected page listing the videos still to go out (with the slot
// each one is planned for) and the videos already published. It only reads the repo; it never changes anything.
//
// Environment variables (Vercel → Project → Settings → Environment Variables):
//   CALENDAR_PASSWORD_HASH  made with `node webhook/tools/hash-password.mjs` (the password itself is never stored)
//   GH_REPO, GH_TOKEN       the same as for whatsapp.js (the token needs "Contents: Read")
// Open https://<your-project>.vercel.app/api/calendar
import crypto from "node:crypto";
import { buildCalendar } from "../lib/calendar.js";
import { loadRepo } from "../lib/repo.js";
import { hashProblem, readCookie, sessionToken, validSession, verifyPassword, SESSION_DAYS } from "../lib/auth.js";
import { renderCalendar, renderError, renderLogin } from "../lib/page.js";

const PATH = "/api/calendar";
const COOKIE = "cal_session";
const CACHE_MS = 60 * 1000;
let cache = null; // { at, data } per function instance; never cached by the CDN (the page is private)

function html(body, { status = 200, nonce = null, headers = {} } = {}) {
  const csp = ["default-src 'none'", "style-src 'unsafe-inline'", nonce ? `script-src 'nonce-${nonce}'` : "script-src 'none'",
    "img-src data:", "form-action 'self'", "base-uri 'none'", "frame-ancestors 'none'"].join("; ");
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

async function data() {
  if (cache && Date.now() - cache.at < CACHE_MS) return cache.data;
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
  if (!validSession(readCookie(request.headers.get("cookie"), COOKIE), stored)) {
    return html(renderLogin({ path: PATH }), { status: 401 });
  }
  const nonce = crypto.randomBytes(16).toString("base64");
  try {
    const d = await data();
    const note = d.unreadable && d.unreadable.length ? `Couldn't read meta.json of: ${d.unreadable.join(", ")}` : null;
    return html(renderCalendar(d, { nonce, error: note, path: PATH }), { nonce });
  } catch (e) {
    console.error("calendar: reading GitHub failed", e);
    return html(renderError(`Couldn't read the repo from GitHub: ${e.message}`, { nonce, path: PATH }), { status: 502, nonce });
  }
}

export async function POST(request) {
  const stored = process.env.CALENDAR_PASSWORD_HASH;
  const problem = hashProblem(stored);
  if (problem) return html(renderLogin({ configured: false, problem, path: PATH }), { status: 503 });
  let password = "";
  try { password = new URLSearchParams(await request.text()).get("password") || ""; } catch { /* empty */ }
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
