// Reads what the upload calendar needs from the GitHub repo, in a few GraphQL requests:
// config.yaml, the list of episodes/ folders, every meta.json, and episode.json only for old episodes whose
// meta.json has no "channel" (hangar's ep_chan falls back to it the same way).
// fetchImpl is injectable so tests/test_calendar.cjs can run it without the network.
import { channelOf, parseChannels } from "./calendar.js";

const SAFE_NAME = /^[A-Za-z0-9._-]+$/; // folder names are spliced into the query text, so only these characters pass
const CHUNK = 80;

async function graphql(query, { token, fetchImpl }) {
  const r = await fetchImpl("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "datosdelhangar-webhook",
    },
    body: JSON.stringify({ query }),
  });
  if (!r.ok) throw new Error(`GitHub answered ${r.status}`);
  const body = await r.json();
  if (body.errors && body.errors.length) throw new Error(`GitHub: ${body.errors.map(e => e.message).join("; ")}`);
  return body.data;
}

const blobField = (alias, path) => `${alias}: object(expression: ${JSON.stringify("HEAD:" + path)}) { ... on Blob { text } }`;

async function blobs(paths, repoField, opts) {
  const out = {};
  for (let i = 0; i < paths.length; i += CHUNK) {
    const part = paths.slice(i, i + CHUNK);
    const data = await graphql(`query { ${repoField} { ${part.map((p, j) => blobField(`b${j}`, p)).join("\n")} } }`, opts);
    part.forEach((p, j) => { const o = data.repository[`b${j}`]; out[p] = o && typeof o.text === "string" ? o.text : null; });
  }
  return out;
}

/** → { channels, episodes: [{id, meta, channel}], unreadable: [ids] } */
export async function loadRepo({ repo, token, fetchImpl = fetch }) {
  const [owner, name] = String(repo || "").split("/");
  if (!owner || !name || !SAFE_NAME.test(owner) || !SAFE_NAME.test(name)) throw new Error("GH_REPO must look like owner/name");
  if (!token) throw new Error("GH_TOKEN is not set");
  const opts = { token, fetchImpl };
  const repoField = `repository(owner: ${JSON.stringify(owner)}, name: ${JSON.stringify(name)})`;
  const top = await graphql(`query { ${repoField} {
    ${blobField("config", "config.yaml")}
    episodes: object(expression: "HEAD:episodes") { ... on Tree { entries { name type } } }
  } }`, opts);
  if (!top.repository) throw new Error("repository not found (check GH_REPO and the token's access)");
  const channels = parseChannels(top.repository.config ? top.repository.config.text : "");
  const dirs = ((top.repository.episodes && top.repository.episodes.entries) || [])
    .filter(e => e.type === "tree" && SAFE_NAME.test(e.name)).map(e => e.name);

  const metaText = await blobs(dirs.map(d => `episodes/${d}/meta.json`), repoField, opts);
  const episodes = [], unreadable = [];
  for (const d of dirs) {
    const text = metaText[`episodes/${d}/meta.json`];
    if (text === null) continue; // a folder without meta.json (e.g. being written) is not a video yet
    try { episodes.push({ id: d, meta: JSON.parse(text), channel: null }); } catch { unreadable.push(d); }
  }
  const needEp = episodes.filter(e => !e.meta.channel).map(e => `episodes/${e.id}/episode.json`);
  const epText = needEp.length ? await blobs(needEp, repoField, opts) : {};
  for (const e of episodes) {
    let ep = null;
    const t = epText[`episodes/${e.id}/episode.json`];
    if (t) { try { ep = JSON.parse(t); } catch { /* keep the default channel */ } }
    e.channel = channelOf(e.meta, ep);
  }
  return { channels, episodes, unreadable };
}
