// HTML for the upload calendar: the login form and the calendar itself (upcoming + uploaded tables).
// Server-rendered; one small inline script (allowed by a per-response nonce) turns UTC times into the device's time.
import { STATUS_TEXT, allowedActions } from "./calendar.js";

export const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const FORMATS = {
  apto_no_apto: "¿Despega?", por_que: "¿Por qué?", caso_real: "Caso real",
  pieza_pequena: "Pieza pequeña", asi_se_hace: "Así se hace", cada_cuanto: "Cada cuánto",
};
const fmtName = f => FORMATS[f] || f || "";
const iso = t => new Date(t).toISOString();
const utcText = t => iso(t).slice(0, 16).replace("T", " ") + " UTC";
/** A time the browser rewrites into the device's time zone (the UTC text stays as the no-script fallback). */
const time = (t, { rel = false } = {}) => t === null || t === undefined ? "—"
  : `<time datetime="${iso(t)}" title="${utcText(t)}"${rel ? " data-rel" : ""}>${utcText(t)}</time>`;
export function duration(msv) {
  if (msv === null || msv === undefined || msv < 0) return "—";
  const m = Math.round(msv / 60000), d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), mi = m % 60;
  if (d >= 2) return `${d} d ${h} h`;
  if (m >= 60) return `${Math.floor(m / 60)} h ${mi} min`;
  return `${m} min`;
}
const badge = (status, text) => `<span class="badge b-${esc(status)}">${esc(text || STATUS_TEXT[status] || status)}</span>`;
const who = r => `<span class="num"><span class="flag">${esc(r.channelLabel.split(" ")[0])}</span>#${esc(r.number)}</span><span class="eid">${esc(r.id)}</span>`;
const titleCell = r => `<span class="title">${esc(r.title)}</span>${r.format ? `<span class="fmt">${esc(fmtName(r.format))}</span>` : ""}`;

function planned(r) {
  if (r.note === "paused") return `<span class="muted">Channel paused in config.yaml</span>`;
  if (r.note === "no-slots") return `<span class="muted">No publishing slots set</span>`;
  if (r.status !== "approved") {
    const why = { pending: "After you approve it", building: "After render + your approval", scripted: "After render + your approval", writing: "After render + your approval" };
    return `<span class="muted">${esc(why[r.status] || "Not planned")}</span>`;
  }
  let s = r.planned !== null ? `${time(r.planned, { rel: true })}` : "—";
  if (r.note === "chosen") s += `<span class="chosen">📅 Your time</span>`;
  if (r.note === "chosen-missed") s += `<span class="late">Vercel's wake-up didn't arrive: the hourly check publishes it within the hour</span>`;
  if (r.note === "due") s += ` <span class="due">publishing now</span>`;
  if (r.late !== null) s += `<span class="late">Missed the ${time(r.late)} slot</span>`;
  return s;
}

const LABELS = { approve: "✅ Approve", skip: "❌ Skip", resend: "📨 Resend to WhatsApp", publish: "🚀 Publish now", unschedule: "↩ Automatic time" };
const CONFIRM = {
  unschedule: r => `Give #${r.number} «${r.title}» back to the automatic upload times? It goes out at its channel's next free slot.`,
  skip: r => `Skip #${r.number} «${r.title}»? It won't be published.`,
  publish: r => `Publish #${r.number} «${r.title}» on YouTube and Instagram right now?` +
    (r.status !== "approved" ? " This also approves it." : "") +
    ` The 4-hour gap between ${r.channelLabel.replace(/^\S+\s/, "")} videos doesn't apply to it (the other channel never counts).`,
};
/** One small form per button: POST to the calendar with the hidden form check (csrf), the action and the episode. */
const hidden = (o, a, r) => `<input type="hidden" name="csrf" value="${esc(o.csrf)}"><input type="hidden" name="action" value="${a}">` +
  `<input type="hidden" name="episode" value="${esc(r.id)}">`;
/** "📅 Set time": a small editor that opens in place. The browser turns your local date and time into UTC (at) and
 *  adds your time zone (tz) for the WhatsApp confirmation; without JavaScript the time is read as UTC. */
const setTimeForm = (r, o) => `<details class="settime"><summary class="btn btn-settime">📅 ${r.chosenAt !== null ? "Change time" : "Set time"}</summary>` +
  `<form method="post" action="${esc(o.path)}" class="timeform">${hidden(o, "settime", r)}<input type="hidden" name="at" value=""><input type="hidden" name="tz" value="">` +
  `<label>Upload on <input type="datetime-local" name="local" step="60" required${r.chosenAt !== null ? ` data-current="${iso(r.chosenAt)}"` : ""}></label>` +
  `<button type="submit" class="btn btn-publish">Save time</button><span class="hint">Your time zone · at least 20 min from now · it approves the video</span></form></details>`;
/** One small form per button: POST to the calendar with the hidden form check (csrf), the action and the episode. */
function actionsCell(r, o) {
  const acts = o.csrf ? allowedActions(r.status, { preview: o.preview, chosen: r.chosenAt !== null }) : [];
  if (!acts.length) return `<span class="muted">—</span>`;
  return `<div class="acts">${acts.map(a => a === "settime" ? setTimeForm(r, o)
    : `<form method="post" action="${esc(o.path)}"${CONFIRM[a] ? ` data-confirm="${esc(CONFIRM[a](r))}"` : ""}>` +
      `${hidden(o, a, r)}<button type="submit" class="btn btn-${a}">${LABELS[a]}</button></form>`).join("")}</div>`;
}

function upcomingTable(rows, o) {
  if (!rows.length) return `<p class="empty">Nothing waiting. The next scripts arrive with the daily task.</p>`;
  return `<table class="cal"><thead><tr><th>Video</th><th>Title</th><th>Status</th><th>Planned upload</th><th>Actions</th></tr></thead><tbody>
${rows.map(r => `<tr data-id="${esc(r.id)}" data-status="${esc(r.status)}" data-chosen="${r.chosenAt !== null ? iso(r.chosenAt) : ""}">
  <td data-label="Video"><div class="v">${who(r)}</div></td>
  <td data-label="Title"><div class="v">${titleCell(r)}</div></td>
  <td data-label="Status"><div class="v">${badge(r.status, r.statusText)}${r.flags.length ? `<span class="flagnote" title="${esc(r.flags.join(" | "))}">⚑ ${esc(r.flags.length)} note${r.flags.length > 1 ? "s" : ""}</span>` : ""}</div></td>
  <td data-label="Planned upload"><div class="v">${planned(r)}</div></td>
  <td data-label="Actions"><div class="v">${actionsCell(r, o)}</div></td>
</tr>`).join("\n")}
</tbody></table>`;
}

function linksCell(r) {
  const out = [];
  const yt = r.links.youtube, ig = r.links.instagram;
  if (yt && yt.url) out.push(`<a href="${esc(yt.url)}" rel="noopener noreferrer" target="_blank">YouTube</a>${yt.privacy && yt.privacy !== "public" ? ` <span class="muted">(${esc(yt.privacy)})</span>` : ""}`);
  else if (yt && yt.removed) out.push(`<span class="muted" title="Erased from meta.json 30 days after upload (YouTube API rule)">YouTube —</span>`);
  if (ig && ig.url) out.push(`<a href="${esc(ig.url)}" rel="noopener noreferrer" target="_blank">Instagram</a>`);
  return out.length ? out.join("<br>") : `<span class="muted">—</span>`;
}

function uploadedTable(rows) {
  if (!rows.length) return `<p class="empty">No uploads yet.</p>`;
  return `<table class="cal"><thead><tr><th>Video</th><th>Title</th><th>Uploaded</th><th>Result</th><th>Links</th><th>Length</th><th>Timeline</th></tr></thead><tbody>
${rows.map(r => `<tr data-id="${esc(r.id)}" data-status="${esc(r.status)}">
  <td data-label="Video"><div class="v">${who(r)}</div></td>
  <td data-label="Title"><div class="v">${titleCell(r)}</div></td>
  <td data-label="Uploaded"><div class="v">${time(r.publishedAt)}</div></td>
  <td data-label="Result"><div class="v">${badge(r.status, r.statusText)}${r.via === "web" ? `<span class="tl">Started from the website</span>` : ""}${r.errors.map(e => `<span class="err">${esc(e.slice(0, 300))}</span>`).join("")}</div></td>
  <td data-label="Links"><div class="v">${linksCell(r)}</div></td>
  <td data-label="Length"><div class="v">${r.seconds !== null ? `${esc(r.seconds.toFixed(1))} s` : "—"}</div></td>
  <td data-label="Timeline"><div class="v"><span class="tl">Created ${time(r.created)}</span>${r.approvedAt !== null ? `<span class="tl">Approved ${time(r.approvedAt)}</span>` : ""}${r.waitMs !== null ? `<span class="tl">Waited ${esc(duration(r.waitMs))} after approval</span>` : ""}</div></td>
</tr>`).join("\n")}
</tbody></table>`;
}

function otherList(rows, o) {
  if (!rows.length) return "";
  return `<details class="other"><summary>Skipped and failed (${rows.length})</summary><ul>
${rows.map(r => `<li data-id="${esc(r.id)}" data-status="${esc(r.status)}">${who(r)} ${badge(r.status, r.statusText)} <span class="title">${esc(r.title)}</span>${r.errors.length ? `<span class="err">${esc(r.errors[0].slice(0, 200))}</span>` : ""}${allowedActions(r.status, { preview: o.preview }).length && o.csrf ? actionsCell(r, o) : ""}</li>`).join("\n")}
</ul></details>`;
}

function channelSummary(data) {
  return data.channels.map(c => {
    const queued = data.upcoming.filter(r => r.channel === c.id && r.status === "approved");
    const next = queued.find(r => r.planned !== null);
    const waiting = data.upcoming.filter(r => r.channel === c.id && r.status === "pending").length;
    return `<div class="chan"><span class="chan-name">${esc(c.label)}</span>
<span>${c.enabled ? `Next upload: ${next ? time(next.planned, { rel: true }) : "<span class=\"muted\">nothing approved</span>"}` : `<span class="muted">Paused</span>`}</span>
<span class="muted">${queued.length} approved · ${waiting} waiting for you · slots ${esc(c.slots.join(", ") || "none")} UTC</span>
<span class="muted">At least 4 h between this channel's videos; the other channel doesn't count.</span></div>`;
  }).join("\n");
}

const CSS = `
:root{--ink:#1E1C1A;--paper:#F4F1EB;--card:#FFFFFF;--red:#D7372C;--muted:#7A746C;--line:#E2DBD0;--ok:#2F7D4E;--warn:#B7791F;--blue:#3B6E9E}
*{box-sizing:border-box}
body{margin:0;background:var(--paper);color:var(--ink);font:15px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
main{max-width:1180px;margin:0 auto;padding:20px 16px 60px}
header{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:8px;margin-bottom:14px}
h1{font-size:26px;line-height:1.1;margin:0;letter-spacing:-.01em}
h1 span{color:var(--red)}
.meta{color:var(--muted);font-size:13px}
.meta a{color:var(--muted)}
h2{font-size:18px;margin:28px 0 10px;display:flex;align-items:center;gap:8px}
h2 .count{font-size:13px;font-weight:600;color:var(--muted);background:var(--card);border:1px solid var(--line);border-radius:99px;padding:1px 9px}
.chans{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px}
.chan{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px;display:flex;flex-direction:column;gap:3px}
.chan-name{font-weight:700}
table.cal{width:100%;border-collapse:separate;border-spacing:0;background:var(--card);border:1px solid var(--line);border-radius:12px;overflow:hidden}
.cal th{text-align:left;font-size:12px;text-transform:uppercase;letter-spacing:.05em;color:var(--muted);font-weight:600;padding:10px 12px;border-bottom:1px solid var(--line);background:#FBFAF7}
.cal td{padding:11px 12px;border-bottom:1px solid var(--line);vertical-align:top}
.cal tr:last-child td{border-bottom:0}
.num{display:block;font-weight:700;white-space:nowrap}
.flag{margin-right:4px}
.eid{display:block;color:var(--muted);font-size:11.5px;font-family:ui-monospace,Menlo,monospace;white-space:nowrap}
time{white-space:nowrap}
.title{display:block;font-weight:600}
.fmt{display:inline-block;margin-top:3px;font-size:12px;color:var(--muted)}
.badge{display:inline-block;font-size:12px;font-weight:700;padding:2px 9px;border-radius:99px;border:1px solid currentColor;white-space:nowrap}
.b-approved{color:var(--ink)}.b-pending{color:var(--warn)}.b-building,.b-scripted,.b-writing{color:var(--blue)}
.b-published{color:var(--ok)}.b-partial{color:var(--warn)}.b-failed{color:var(--red)}.b-skipped{color:var(--muted)}
time[data-rel]::after{content:attr(data-rel-text);display:block;color:var(--muted);font-size:12.5px}
.due{display:inline-block;margin-left:6px;font-size:12px;font-weight:700;color:var(--red)}
.late{display:block;color:var(--red);font-size:12.5px;font-weight:600}
.err{display:block;color:var(--red);font-size:12.5px;margin-top:4px;word-break:break-word}
.flagnote{display:block;color:var(--warn);font-size:12px;margin-top:4px;cursor:help}
.tl{display:block;font-size:12.5px;color:var(--muted)}
.muted{color:var(--muted)}
a{color:var(--red);font-weight:600}
.empty{background:var(--card);border:1px dashed var(--line);border-radius:12px;padding:16px;color:var(--muted)}
.other{margin-top:26px;color:var(--muted)}
.other summary{cursor:pointer;font-weight:600}
.other ul{list-style:none;padding:0;margin:10px 0 0;display:grid;gap:8px}
.other li{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:8px 12px;opacity:.8}
.other .num,.other .eid,.other .title{display:inline;margin-right:6px}
.banner{background:#FDECEA;border:1px solid #F3B9B3;color:#8F2219;border-radius:10px;padding:10px 14px;margin:10px 0}
.notice{background:#E8F3EC;border:1px solid #B5D8C1;color:#1F5A37;border-radius:10px;padding:10px 14px;margin:10px 0}
.notice.done{background:#D5EDDD;font-weight:600}
.meta{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px}
.btn.reload{text-decoration:none;font-size:13px;display:inline-flex;align-items:center;gap:5px;color:var(--ink)}
.reload .ico{display:inline-block;font-size:15px;line-height:1}
.reload.spin .ico{animation:spin .8s linear infinite}
.reload.spin{pointer-events:none;opacity:.7}
@keyframes spin{to{transform:rotate(360deg)}}
.info{color:var(--muted);font-size:13px;margin:8px 0 0}
.acts{display:flex;flex-wrap:wrap;gap:6px}
.acts form{margin:0}
.btn{font:inherit;font-size:12.5px;font-weight:700;padding:5px 10px;border-radius:8px;border:1px solid var(--line);background:#FBFAF7;color:var(--ink);cursor:pointer;white-space:nowrap}
.btn:hover{border-color:var(--ink)}
.btn:disabled{opacity:.5;cursor:default}
.btn-publish{background:var(--ink);color:#fff;border-color:var(--ink)}
.btn-skip{color:var(--red)}
.other .acts{margin-top:6px}
.chosen{display:inline-block;margin-top:3px;font-size:12px;font-weight:700;color:var(--blue)}
.settime{display:inline-block}
.settime>summary{list-style:none;display:inline-block}
.settime>summary::-webkit-details-marker{display:none}
.settime[open]{display:block;width:100%}
.timeform{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:8px 0 4px;padding:10px;border:1px solid var(--line);border-radius:10px;background:#FBFAF7}
.timeform label{font-size:12.5px;font-weight:600;display:flex;align-items:center;gap:6px}
.timeform input[type=datetime-local]{font:inherit;padding:5px 8px;border:1px solid var(--line);border-radius:8px;background:#fff}
.timeform .hint{flex-basis:100%;font-size:12px;color:var(--muted)}
.btn-settime{color:var(--blue)}
.acts.clock{display:inline-flex}
.locked{opacity:.55;pointer-events:none}
.waiting{display:block;font-size:12px;font-weight:700;color:var(--blue);margin-top:4px}
@media (max-width:760px){
  .cal thead{display:none}
  table.cal,.cal tbody,.cal tr,.cal td{display:block;width:100%}
  table.cal{background:none;border:0}
  .cal tr{background:var(--card);border:1px solid var(--line);border-radius:12px;margin-bottom:10px;padding:4px 0}
  .cal td{border:0;padding:5px 14px;display:flex;gap:10px}
  .cal td::before{content:attr(data-label);flex:0 0 84px;font-size:11px;text-transform:uppercase;letter-spacing:.05em;color:var(--muted);font-weight:600;padding-top:3px}
  .cal td .v{flex:1;min-width:0}
  .cal td[data-label="Video"] .v{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}
  .cal td[data-label="Video"] .num,.cal td[data-label="Video"] .eid{display:inline}
}`;

const SCRIPT = `(function(){
var main=document.querySelector('main[data-path]'),PATH=main?main.getAttribute('data-path'):location.pathname;
var tz;try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone}catch(e){}
var f=new Intl.DateTimeFormat(undefined,{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
var fs=new Intl.DateTimeFormat(undefined,{hour:'2-digit',minute:'2-digit',second:'2-digit'});
function rel(ms){var m=Math.round(Math.abs(ms)/60000),d=Math.floor(m/1440),h=Math.floor(m%1440/60),mi=m%60;
var s=d>=2?d+' d '+h+' h':m>=60?Math.floor(m/60)+' h '+mi+' min':m+' min';return ms>=0?'in '+s:s+' ago'}
function times(root){root.querySelectorAll('time[datetime]').forEach(function(t){var d=new Date(t.getAttribute('datetime'));if(isNaN(d))return;
t.textContent=f.format(d);if(t.hasAttribute('data-rel'))t.setAttribute('data-rel-text',rel(d-Date.now()))})}
function stamp(){var c=document.getElementById('content'),u=document.getElementById('updated');if(!c||!u)return;
var d=new Date(c.getAttribute('data-now'));if(!isNaN(d))u.textContent=fs.format(d)}
times(document);stamp();
var z=document.getElementById('tz');if(z&&tz)z.textContent=tz;
if(main&&location.search&&history.replaceState)history.replaceState(null,'',PATH);
var busy=false,sending=false,btn=document.getElementById('reload'),state=document.getElementById('refresh-state');
var watch=document.querySelector('.notice[data-ep]'),fastUntil=watch?Date.now()+180000:0;
function lstr(d){var p=function(n){return String(n).padStart(2,'0')};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+'T'+p(d.getHours())+':'+p(d.getMinutes())}
document.addEventListener('toggle',function(e){var dt=e.target;if(!dt.classList||!dt.classList.contains('settime')||!dt.open)return;
var i=dt.querySelector('[name=local]');if(!i)return;var soon=new Date(Date.now()+21*60000);i.min=lstr(soon);
if(!i.value){var cur=i.getAttribute('data-current'),d=cur?new Date(cur):new Date(Math.ceil((Date.now()+3600000)/3600000)*3600000);i.value=lstr(d<soon?soon:d)}i.focus()},true);
document.addEventListener('submit',function(e){var fm=e.target;if(!fm.closest||!fm.closest('.acts'))return;
var loc=fm.querySelector('[name=local]');if(loc){var d=new Date(loc.value);
if(isNaN(d)){e.preventDefault();alert('Pick a date and a time.');return}
if(d-Date.now()<20*60000){e.preventDefault();alert('Choose a time at least 20 minutes from now. For sooner, use \u201cPublish now\u201d.');return}
fm.querySelector('[name=at]').value=d.toISOString()}
var tzf=fm.querySelector('[name=tz]');if(tzf&&!tzf.value)tzf.value=tz||'';
var m=fm.getAttribute('data-confirm');if(m&&!confirm(m)){e.preventDefault();return}
sending=true;var b=fm.querySelector('button');setTimeout(function(){document.querySelectorAll('.acts button').forEach(function(x){x.disabled=true});if(b)b.textContent='Sending\u2026'},0)});
function check(){if(!watch)return;var el=document.querySelector('[data-id="'+watch.getAttribute('data-ep')+'"]'),st=el&&el.getAttribute('data-status');
var wc=watch.getAttribute('data-want-chosen'),ok=wc!==null?(el&&el.getAttribute('data-chosen')===wc):(st&&watch.getAttribute('data-want').split(' ').indexOf(st)>=0);
if(ok){watch.textContent=watch.getAttribute('data-done-text');watch.classList.add('done');watch=null;fastUntil=0;return}
if(el&&Date.now()<fastUntil){el.querySelectorAll('.acts').forEach(function(a){a.classList.add('locked')});
var v=el.querySelector('td[data-label=Actions] .v, .acts');if(v&&!el.querySelector('.waiting')){var w=document.createElement('span');w.className='waiting';w.textContent='Waiting for GitHub\u2026';v.appendChild(w)}}}
function editing(){return !!document.querySelector('#content details.settime[open]')}
function refresh(fresh){if(busy||sending)return;busy=true;if(btn)btn.classList.add('spin');
fetch(PATH+'?part=content'+(fresh?'&fresh=1':''),{credentials:'same-origin',cache:'no-store'}).then(function(r){
if(r.status===401){location.replace(PATH);return null}if(!r.ok)throw new Error('HTTP '+r.status);return r.text()}).then(function(h){
if(h===null)return;var c=document.getElementById('content');if(c)c.outerHTML=h;times(document);stamp();check();if(state)state.textContent=''
}).catch(function(){if(state)state.textContent='Couldn\u2019t reload, trying again soon'}).then(function(){busy=false;if(btn)btn.classList.remove('spin')})}
if(btn)btn.addEventListener('click',function(e){e.preventDefault();refresh(true)});
setInterval(function(){if(!document.hidden&&!editing()&&Date.now()<fastUntil)refresh(true)},10000);
setInterval(function(){if(!document.hidden&&!editing()&&Date.now()>=fastUntil)refresh(false)},30000);
document.addEventListener('visibilitychange',function(){if(!document.hidden&&!editing())refresh(false)});
check();
})();`;

function shell(title, body, nonce) {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>${esc(title)}</title><style>${CSS}</style></head>
<body>${body}${nonce ? `<script nonce="${esc(nonce)}">${SCRIPT}</script>` : ""}</body></html>`;
}

/** The part of the page the ↻ Reload button and the auto-refresh replace (GET …?part=content). */
export function renderContent(data, { csrf = null, preview = false, path = "/api/calendar", warning = null } = {}) {
  const o = { csrf, preview, path };
  return `<div id="content" data-now="${iso(data.now)}">
${warning ? `<div class="banner">${esc(warning)}</div>` : ""}
<div class="chans">${channelSummary(data)}</div>
<h2>Coming up <span class="count">${data.upcoming.length}</span></h2>
${preview ? `<p class="info">Preview link: only “Resend to WhatsApp” works here. Approve, skip and publish on the main address.</p>` : ""}
${upcomingTable(data.upcoming, o)}
<h2>Uploaded <span class="count">${data.uploaded.length}</span></h2>
${uploadedTable(data.uploaded)}
${otherList(data.other, o)}
</div>`;
}

/** notice: a text, or {text, episode, want: [statuses], doneText}: the page refreshes every 10 s until the video
 *  reaches one of `want` (then it shows doneText), for up to 3 minutes. */
export function renderCalendar(data, { nonce, error = null, warning = null, notice = null, csrf = null, preview = false, path = "/api/calendar" } = {}) {
  const n = typeof notice === "string" ? { text: notice } : notice;
  const waits = n && n.episode && ((n.want && n.want.length) || typeof n.wantChosen === "string");
  const noticeHtml = !n ? "" : `<div class="notice"${waits ? ` data-ep="${esc(n.episode)}" data-want="${esc((n.want || []).join(" "))}"` +
    (typeof n.wantChosen === "string" ? ` data-want-chosen="${esc(n.wantChosen)}"` : "") + ` data-done-text="${esc(n.doneText || "")}"` : ""}>${esc(n.text)}</div>`;
  const clock = csrf ? `<div class="acts clock"><form method="post" action="${esc(path)}" data-confirm="Test the clock: Vercel wakes up in 10 minutes and WhatsApp gets one test message saying when it arrived. Nothing is published or changed.">` +
    `<input type="hidden" name="csrf" value="${esc(csrf)}"><input type="hidden" name="action" value="clocktest"><input type="hidden" name="tz" value="">` +
    `<button type="submit" class="btn btn-clock">🧪 Test the clock</button></form></div>` : "";
  const body = `<main data-path="${esc(path)}">
<header><h1>Upload <span>calendar</span></h1>
<div class="meta"><a id="reload" class="btn reload" href="${esc(path)}" title="Load the latest state from GitHub"><span class="ico">↻</span> Reload</a>
<span>Updated <span id="updated">${time(data.now)}</span> · refreshes every 30 s · times in <span id="tz">UTC</span> · <a href="${esc(path)}?logout=1">Log out</a></span>
<span id="refresh-state" class="muted"></span>${clock}</div></header>
${error ? `<div class="banner">${esc(error)}</div>` : ""}${noticeHtml}
${renderContent(data, { csrf, preview, path, warning })}
</main>`;
  return shell("Upload calendar · Datos del Hangar", body, nonce);
}

export function renderError(message, { nonce, path = "/api/calendar" } = {}) {
  return shell("Upload calendar", `<main><header><h1>Upload <span>calendar</span></h1>
<div class="meta"><a href="${esc(path)}?logout=1">Log out</a></div></header><div class="banner">${esc(message)}</div></main>`, nonce);
}

export function renderLogin({ error = null, configured = true, problem = "missing", path = "/api/calendar" } = {}) {
  const LOGIN_CSS = `.login{max-width:360px;margin:12vh auto 0;background:var(--card);border:1px solid var(--line);border-radius:16px;padding:26px 24px}
.login h1{margin-bottom:6px}.login p{color:var(--muted);margin:0 0 18px}
.login label{display:block;font-size:13px;font-weight:600;margin-bottom:6px}
.login input{width:100%;font:inherit;padding:11px 12px;border:1px solid var(--line);border-radius:10px;background:#FBFAF7}
.login input:focus{outline:2px solid var(--ink);outline-offset:1px}
.login button{margin-top:14px;width:100%;font:inherit;font-weight:700;padding:11px;border:0;border-radius:10px;background:var(--ink);color:#fff;cursor:pointer}
.login .banner{margin:0 0 14px}`;
  const body = `<style>${LOGIN_CSS}</style><main><div class="login">
<h1>Upload <span>calendar</span></h1><p>Datos del Hangar · Hangar Ke Raaz</p>
${!configured ? `<div class="banner">${problem && problem !== "missing" ? esc(problem) + " Make a new one with webhook/tools/hash-password.mjs and paste it in the Value box."
      : "Not set up yet: this deployment can't see CALENDAR_PASSWORD_HASH. In Vercel → Project → Settings → Environment Variables, paste the hash in its <b>Value</b> box (not the comment), tick <b>Production</b> and <b>Preview</b>, save, then redeploy this deployment."}</div>`
    : `${error ? `<div class="banner">${esc(error)}</div>` : ""}<form method="post" action="${esc(path)}">
<label for="pw">Password</label><input id="pw" name="password" type="password" autocomplete="current-password" required autofocus>
<button type="submit">Open calendar</button></form>`}
</div></main>`;
  return shell("Upload calendar · log in", body, null);
}
