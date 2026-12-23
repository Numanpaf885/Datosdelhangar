// Vercel function: receives your ✅ / ❌ taps from WhatsApp and tells GitHub Actions what to do.
//
// Environment variables (Vercel → Project → Settings → Environment Variables):
//   WA_VERIFY_TOKEN   any secret word; paste the same word in the Meta dashboard when you add the webhook
//   META_APP_SECRET   Meta app → Settings → Basic → App secret (used to check the request really comes from Meta)
//   OWNER_PHONE       your WhatsApp number with country code, digits only (e.g. 34600111222)
//   GH_REPO           Numanpaf885/Datosdelhangar
//   GH_TOKEN          GitHub fine-grained token for that repo with "Contents: Read and write"
import crypto from "node:crypto";

const EPISODE = /^ep-\d{8}-\d{4}$/;

export async function GET(request) {
  const url = new URL(request.url);
  const mode = url.searchParams.get("hub.mode");
  const token = url.searchParams.get("hub.verify_token");
  const challenge = url.searchParams.get("hub.challenge") || "";
  if (mode === "subscribe" && token && token === process.env.WA_VERIFY_TOKEN) {
    return new Response(challenge, { status: 200 });
  }
  return new Response("forbidden", { status: 403 });
}

function validSignature(raw, header, secret) {
  if (!secret) return true;
  const expected = "sha256=" + crypto.createHmac("sha256", secret).update(raw, "utf8").digest("hex");
  const got = header || "";
  if (got.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(got), Buffer.from(expected));
}

export function extractActions(body, owner) {
  const actions = [];
  for (const entry of body.entry || []) {
    for (const change of entry.changes || []) {
      for (const msg of (change.value && change.value.messages) || []) {
        if (owner && msg.from !== owner) continue;
        let id = null;
        if (msg.type === "interactive" && msg.interactive && msg.interactive.button_reply) {
          id = msg.interactive.button_reply.id;
        } else if (msg.type === "button" && msg.button) {
          id = msg.button.payload;
        }
        if (!id) continue;
        const [action, episode] = id.split(":");
        if (!["approve", "skip"].includes(action) || !EPISODE.test(episode || "")) continue;
        actions.push({ action, episode });
      }
    }
  }
  return actions;
}

// One log line per call (counts and episode ids only, never phone numbers), so Vercel → Logs shows what arrived.
function summary(body, owner) {
  let messages = 0, fromOwner = 0, statuses = 0;
  for (const entry of body.entry || []) {
    for (const change of entry.changes || []) {
      const v = change.value || {};
      statuses += (v.statuses || []).length;
      for (const msg of v.messages || []) {
        messages += 1;
        if (!owner || msg.from === owner) fromOwner += 1;
      }
    }
  }
  return { messages, fromOwner, statuses };
}

// Status value and error code/title of each delivery receipt (no phone numbers, no message ids).
export function statusDetails(body) {
  const out = [];
  for (const entry of body.entry || []) {
    for (const change of entry.changes || []) {
      for (const st of (change.value && change.value.statuses) || []) {
        const errs = (st.errors || []).map((e) =>
          `${e.code} ${e.title || ""}${e.error_data && e.error_data.details ? ` (${e.error_data.details})` : ""}`.trim());
        out.push(`${st.status || "?"}${errs.length ? ": " + errs.join("; ") : ""}`.slice(0, 300));
      }
    }
  }
  return out;
}

export async function POST(request) {
  const raw = await request.text();
  if (!validSignature(raw, request.headers.get("x-hub-signature-256"), process.env.META_APP_SECRET)) {
    console.warn("webhook: rejected, bad signature (META_APP_SECRET must be the secret of the app that owns this webhook)");
    return new Response("bad signature", { status: 401 });
  }
  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    console.warn("webhook: body is not JSON");
    return new Response("ok", { status: 200 });
  }
  const owner = (process.env.OWNER_PHONE || "").replace(/\D/g, "");
  const actions = extractActions(body, owner);
  const s = summary(body, owner);
  console.log(`webhook: object=${body.object || "?"} messages=${s.messages} from_owner=${s.fromOwner} ` +
              `statuses=${s.statuses} actions=${actions.map((a) => `${a.action}:${a.episode}`).join(",") || "none"}`);
  // Delivery receipts: why an approval message never arrived (e.g. failed 131047 = 24 h window closed).
  for (const st of statusDetails(body)) {
    (st.startsWith("failed") ? console.warn : console.log)(`webhook: status ${st}`);
  }
  if (s.messages > s.fromOwner) console.warn("webhook: ignored a message from a number that is not OWNER_PHONE");
  for (const a of actions) {
    const r = await fetch(`https://api.github.com/repos/${process.env.GH_REPO}/dispatches`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.GH_TOKEN}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "datosdelhangar-webhook",
      },
      body: JSON.stringify({ event_type: a.action, client_payload: { episode: a.episode } }),
    });
    if (!r.ok) console.error("GitHub dispatch failed", r.status, await r.text());
    else console.log(`webhook: dispatched ${a.action} ${a.episode} to GitHub`);
  }
  // Always answer 200 quickly, otherwise Meta retries the same message.
  return new Response("ok", { status: 200 });
}
