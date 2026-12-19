// Password login for the upload calendar.
// The password is never stored: CALENDAR_PASSWORD_HASH (Vercel env var) holds "scrypt$<salt hex>$<hash hex>",
// made with `node webhook/tools/hash-password.mjs`. After a good login the browser gets a session cookie
// "<expiry ms>.<HMAC>" signed with a key derived from that hash, so changing the password logs every device out.
import crypto from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(crypto.scrypt);
const PARAMS = { N: 16384, r: 8, p: 1 };
const KEYLEN = 32;
export const SESSION_DAYS = 30;

export async function hashPassword(password, salt = crypto.randomBytes(16)) {
  const key = await scrypt(String(password).normalize("NFC"), salt, KEYLEN, PARAMS);
  return `scrypt$${salt.toString("hex")}$${key.toString("hex")}`;
}

/** The env value as pasted: spaces, line breaks, quotes and a leading "CALENDAR_PASSWORD_HASH=" are ignored. */
export function normalizeStored(stored) {
  return String(stored ?? "").replace(/\s+/g, "").replace(/^CALENDAR_PASSWORD_HASH=/i, "").replace(/^["']+|["']+$/g, "").toLowerCase();
}
function parseStored(stored) {
  const m = /^scrypt\$([0-9a-f]{16,})\$([0-9a-f]{64})$/.exec(normalizeStored(stored));
  return m ? { salt: Buffer.from(m[1], "hex"), key: Buffer.from(m[2], "hex") } : null;
}
export const validStoredHash = stored => parseStored(stored) !== null;
/** null when the hash is usable, "missing" when this deployment has no value, else what is wrong (never the value). */
export function hashProblem(stored) {
  const s = normalizeStored(stored);
  if (!s) return "missing";
  if (parseStored(s)) return null;
  return `CALENDAR_PASSWORD_HASH is set, but it isn't a valid hash: it should be one line starting with scrypt$ (104 characters); this one has ${s.length} characters${s.startsWith("scrypt$") ? "" : " and doesn't start with scrypt$"}.`;
}

export async function verifyPassword(password, stored) {
  const s = parseStored(stored);
  if (!s || typeof password !== "string" || !password) return false;
  const got = await scrypt(password.normalize("NFC"), s.salt, KEYLEN, PARAMS);
  return crypto.timingSafeEqual(got, s.key);
}

function sign(stored, exp) {
  const key = crypto.createHash("sha256").update("calendar-session|" + normalizeStored(stored)).digest();
  return crypto.createHmac("sha256", key).update("calendar|" + exp).digest("hex");
}
export function sessionToken(stored, now = Date.now(), days = SESSION_DAYS) {
  const exp = now + days * 24 * 3600 * 1000;
  return `${exp}.${sign(stored, exp)}`;
}
export function validSession(token, stored, now = Date.now()) {
  if (!validStoredHash(stored)) return false;
  const m = /^(\d{10,16})\.([0-9a-f]{64})$/.exec(String(token || ""));
  if (!m || Number(m[1]) <= now) return false;
  return crypto.timingSafeEqual(Buffer.from(m[2], "hex"), Buffer.from(sign(stored, m[1]), "hex"));
}

export function readCookie(header, name) {
  for (const part of String(header || "").split(";")) {
    const i = part.indexOf("=");
    if (i > 0 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
  }
  return null;
}

/** Hidden form value that proves a button was pressed on this page by this logged-in browser (not by another site). */
export function csrfToken(session, stored) {
  return crypto.createHmac("sha256", crypto.createHash("sha256").update("calendar-csrf|" + normalizeStored(stored)).digest())
    .update(String(session || "")).digest("hex");
}
export function validCsrf(given, session, stored) {
  const want = csrfToken(session, stored), got = String(given || "");
  return /^[0-9a-f]{64}$/.test(got) && crypto.timingSafeEqual(Buffer.from(got, "hex"), Buffer.from(want, "hex"));
}
