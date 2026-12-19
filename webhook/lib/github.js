// Sends an event to the repo's GitHub Actions (repository_dispatch), the same way the WhatsApp webhook does.
export async function dispatch({ repo, token, event, payload, fetchImpl = fetch }) {
  const r = await fetchImpl(`https://api.github.com/repos/${repo}/dispatches`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "datosdelhangar-webhook",
    },
    body: JSON.stringify({ event_type: event, client_payload: payload }),
  });
  if (!r.ok) throw new Error(`GitHub answered ${r.status}: ${(await r.text()).slice(0, 200)}`);
}
