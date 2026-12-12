// Vercel function: the publishing clock. Vercel Schedules (webhook/vercel.json) call it 15 minutes before each
// publishing slot (config.yaml → publish_slots_utc); it sends a "slot" event to GitHub Actions, whose gate job
// waits for the exact slot minute and then publishes the oldest approved video of that slot's channel.
//
// GitHub's own cron is not used as the clock: it started this repo's runs hours late, or not at all.
//
// Environment variables: GH_REPO and GH_TOKEN (the same as for whatsapp.js). Optional: CRON_SECRET (16+ random
// characters); when it is set, Vercel sends it with every scheduled call and any other caller is refused.
// A stray call can't publish early anyway: GitHub only publishes at a slot time, or within 100 min after a missed one.

export function fromScheduler(request, secret) {
  if (secret) return request.headers.get("authorization") === `Bearer ${secret}`;
  return (request.headers.get("user-agent") || "").startsWith("vercel-cron/");
}

export async function GET(request) {
  if (!fromScheduler(request, process.env.CRON_SECRET)) {
    console.warn("slot: refused a call that did not come from Vercel's scheduler");
    return new Response("forbidden", { status: 403 });
  }
  const r = await fetch(`https://api.github.com/repos/${process.env.GH_REPO}/dispatches`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.GH_TOKEN}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "datosdelhangar-webhook",
    },
    body: JSON.stringify({
      event_type: "slot",
      client_payload: { fired_at: new Date().toISOString(), cron: request.headers.get("x-vercel-cron-schedule") || "" },
    }),
  });
  if (!r.ok) {
    console.error("slot: GitHub dispatch failed", r.status, await r.text());
    return new Response("github dispatch failed", { status: 502 });
  }
  console.log("slot: sent the slot event to GitHub");
  return new Response("ok", { status: 200 });
}
