// Vercel Queue consumer (topic "publish-at", see vercel.json): receives the one-time wake-ups that the calendar
// website set with Vercel Schedules (webhook/lib/timer.js) and passes them to GitHub Actions:
//   a chosen upload time → "publish_at" (the gate job waits for the exact minute, then the video is published);
//   the clock test       → "clocktest" (one WhatsApp line saying when the wake-up arrived; nothing else).
// Only Vercel's queue can call this function. If GitHub refuses, it throws and the queue delivers it again later;
// a repeated delivery is harmless (the publish run checks the video still has that time and isn't out yet).
// Environment variables: GH_REPO and GH_TOKEN (the same as for whatsapp.js).
import { handleCallback } from "@vercel/queue";
import { dispatch } from "../lib/github.js";
import { forward } from "../lib/timer.js";

export const POST = handleCallback(async (message) => {
  const ev = forward(message, { preview: process.env.VERCEL_ENV !== "production" });
  if (!ev) {
    console.warn("publish-at: dropped a wake-up", JSON.stringify((message && message.payload) || {}).slice(0, 200));
    return;
  }
  await dispatch({ repo: process.env.GH_REPO, token: process.env.GH_TOKEN, event: ev.event, payload: ev.payload });
  console.log(`publish-at: sent ${ev.event} ${ev.payload.episode || ""} ${ev.payload.at} to GitHub`);
});
