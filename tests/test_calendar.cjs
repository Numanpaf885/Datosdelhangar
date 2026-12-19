// Tests for the upload calendar (webhook/api/calendar.js and webhook/lib/*): slot planning, numbering, the uploaded
// table, the password hash and session cookie, the GitHub loader (with a fake fetch) and HTML escaping.
//   node tests/test_calendar.cjs   → prints "ok"
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const T = s => Date.parse(s);

function ep(id, meta, channel = 'es') { return { id, channel, meta: { id, ...meta } }; }

(async () => {
  const cal = await import(path.join(ROOT, 'webhook/lib/calendar.js'));
  const auth = await import(path.join(ROOT, 'webhook/lib/auth.js'));
  const repo = await import(path.join(ROOT, 'webhook/lib/repo.js'));
  const page = await import(path.join(ROOT, 'webhook/lib/page.js'));

  // --- config.yaml: the real file gives each channel its slots ---
  const channels = cal.parseChannels(fs.readFileSync(path.join(ROOT, 'config.yaml'), 'utf8'));
  assert.deepEqual(channels.es.slots, ['18:07', '00:07']);
  assert.deepEqual(channels.ur.slots, ['07:07', '14:07']);
  assert.equal(channels.ur.enabled, true);
  assert.ok(channels.ur.label.includes('Hangar Ke Raaz'));
  const small = cal.parseChannels('a: 1\nchannels:\n  es:\n    label: "x # y"   # comment\n  zz:\n    enabled: false\n    publish_slots_utc: [\'01:00\']\nvoice:\n  es:\n    enabled: false\n');
  assert.equal(small.es.label, 'x # y');
  assert.deepEqual(small.es.slots, ['18:07', '00:07']);
  assert.equal(small.zz.enabled, false);
  assert.deepEqual(small.zz.slots, ['01:00']);
  assert.equal(small.es.enabled, true, 'keys outside channels: are ignored');

  // --- slot helpers ---
  assert.deepEqual(cal.nextSlots(['18:07', '00:07'], T('2026-12-19T10:00:00Z'), 3),
    [T('2026-12-19T18:07:00Z'), T('2026-12-20T00:07:00Z'), T('2026-12-20T18:07:00Z')]);
  assert.equal(cal.lastSlot(['18:07', '00:07'], T('2026-12-19T10:00:00Z')), T('2026-12-19T00:07:00Z'));

  // --- fixture: Spanish channel ---
  const episodes = [
    ep('ep-20261218-0700', { status: 'published', created: '2026-12-18T07:00:10Z', approved_at: '2026-12-18T07:10:00Z', published_at: '2026-12-19T00:08:13Z',
      title: 'Uno', format: 'por_que', seconds: 26.5, published: { youtube: { url: 'https://youtube.com/shorts/x', privacy: 'public' }, instagram: { url: 'https://www.instagram.com/reel/y/' } } }),
    ep('ep-20261218-0706', { status: 'approved', created: '2026-12-18T07:06:00Z', approved_at: '2026-12-18T07:16:00Z', title: 'Dos' }),
    ep('ep-20261219-0702', { status: 'approved', created: '2026-12-19T07:02:00Z', approved_at: '2026-12-19T07:35:00Z', title: 'Tres' }),
    ep('ep-20261219-0703', { status: 'pending', created: '2026-12-19T07:03:00Z', title: 'Cuatro' }),
    ep('ep-20261210-1009', { status: 'failed', created: '2026-12-10T10:09:00Z', error: 'libEGL missing', title: 'Roto' }),
    ep('ep-20261201-0101', { status: 'published', created: '2026-12-01T01:01:00Z', approved_at: '2026-12-01T02:00:00Z', published_at: '2026-12-01T18:08:00Z',
      title: 'Viejo', published: { youtube: { removed: true, removed_at: '2026-12-31T00:00:00Z' } } }),
    ep('ep-20261219-0707', { status: 'approved', created: '2026-12-19T07:07:00Z', approved_at: '2026-12-19T07:35:00Z', title: 'Urdu uno' }, 'ur'),
    { id: 'sample-descargadores', channel: 'es', meta: { status: 'sample', title: 'muestra' } },
  ];

  let d = cal.buildCalendar({ episodes, channels, now: T('2026-12-19T10:00:00Z') });
  const up = id => d.upcoming.find(r => r.id === id);
  // two approved Spanish videos take the next two Spanish slots, in approval order
  assert.equal(up('ep-20261218-0706').planned, T('2026-12-19T18:07:00Z'));
  assert.equal(up('ep-20261219-0702').planned, T('2026-12-20T00:07:00Z'));
  // the pending one gets no time
  assert.equal(up('ep-20261219-0703').planned, null);
  assert.equal(up('ep-20261219-0703').statusText, 'Waiting for your approval');
  // Urdu has its own slots (the 07:07 slot was served? no Urdu upload in the fixture, but it's 173 min ago: too late
  // to catch up, and the video was approved after it, so it is not late either): next Urdu slot is 14:07
  assert.equal(up('ep-20261219-0707').planned, T('2026-12-19T14:07:00Z'));
  assert.equal(up('ep-20261219-0707').late, null);
  // numbering per channel, by creation, counting every episode; samples are left out
  assert.equal(d.uploaded.find(r => r.id === 'ep-20261201-0101').number, 1);
  assert.equal(d.other.find(r => r.id === 'ep-20261210-1009').number, 2);
  assert.equal(d.uploaded.find(r => r.id === 'ep-20261218-0700').number, 3);
  assert.equal(up('ep-20261219-0703').number, 6);
  assert.equal(up('ep-20261219-0707').number, 1);
  assert.ok(![...d.upcoming, ...d.uploaded, ...d.other].some(r => r.id === 'sample-descargadores'));
  // the published one is in the uploaded table with its data, newest first
  const pub = d.uploaded[0];
  assert.equal(pub.id, 'ep-20261218-0700');
  assert.equal(pub.publishedAt, T('2026-12-19T00:08:13Z'));
  assert.equal(pub.links.youtube.url, 'https://youtube.com/shorts/x');
  assert.equal(pub.links.instagram.url, 'https://www.instagram.com/reel/y/');
  assert.equal(pub.waitMs, T('2026-12-19T00:08:13Z') - T('2026-12-18T07:10:00Z'));
  assert.equal(pub.seconds, 26.5);
  // YouTube link erased after 30 days → removed, no url
  const old = d.uploaded.find(r => r.id === 'ep-20261201-0101');
  assert.equal(old.links.youtube.url, null);
  assert.equal(old.links.youtube.removed, true);
  // failed before publishing → the greyed list, with its error
  assert.equal(d.other[0].id, 'ep-20261210-1009');
  assert.deepEqual(d.other[0].errors, ['libEGL missing']);
  // upcoming order: planned ones by time, then the rest
  assert.deepEqual(d.upcoming.map(r => r.id), ['ep-20261219-0707', 'ep-20261218-0706', 'ep-20261219-0702', 'ep-20261219-0703']);

  // slot passed 23 min ago and nothing went out yet → the oldest approved one is "due" (being published now)
  d = cal.buildCalendar({ episodes, channels, now: T('2026-12-19T18:30:00Z') });
  assert.equal(up('ep-20261218-0706').planned, T('2026-12-19T18:07:00Z'));
  assert.equal(up('ep-20261218-0706').note, 'due');
  assert.equal(up('ep-20261219-0702').planned, T('2026-12-20T00:07:00Z'));

  // slot missed by more than 100 min → late, and they move to the next slots
  d = cal.buildCalendar({ episodes, channels, now: T('2026-12-19T20:30:00Z') });
  assert.equal(up('ep-20261218-0706').late, T('2026-12-19T18:07:00Z'));
  assert.equal(up('ep-20261219-0702').late, T('2026-12-19T18:07:00Z'));
  assert.equal(up('ep-20261218-0706').planned, T('2026-12-20T00:07:00Z'));
  assert.equal(up('ep-20261219-0702').planned, T('2026-12-20T18:07:00Z'));

  // a slot served by an upload counts (published 2 min after it)
  const served = episodes.concat([ep('ep-20261219-0100', { status: 'published', created: '2026-12-19T01:00:00Z', approved_at: '2026-12-19T01:00:00Z', published_at: '2026-12-19T18:09:00Z', title: 'Servido' })]);
  d = cal.buildCalendar({ episodes: served, channels, now: T('2026-12-19T18:30:00Z') });
  assert.equal(up('ep-20261218-0706').note, null);
  assert.equal(up('ep-20261218-0706').planned, T('2026-12-20T00:07:00Z'));

  // a paused channel plans nothing
  d = cal.buildCalendar({ episodes, channels: { ...channels, ur: { ...channels.ur, enabled: false } }, now: T('2026-12-19T10:00:00Z') });
  assert.equal(up('ep-20261219-0707').planned, null);
  assert.equal(up('ep-20261219-0707').note, 'paused');

  // --- password hash and session cookie ---
  const stored = await auth.hashPassword('correct horse battery');
  assert.match(stored, /^scrypt\$[0-9a-f]{32}\$[0-9a-f]{64}$/);
  assert.equal(await auth.verifyPassword('correct horse battery', stored), true);
  assert.equal(await auth.verifyPassword('wrong', stored), false);
  assert.equal(await auth.verifyPassword('correct horse battery', 'not-a-hash'), false);
  assert.equal(auth.validStoredHash(''), false);
  const now = T('2026-12-19T10:00:00Z');
  const tok = auth.sessionToken(stored, now);
  assert.equal(auth.validSession(tok, stored, now + 1000), true);
  assert.equal(auth.validSession(tok, stored, now + 31 * 24 * 3600 * 1000), false, 'expires after 30 days');
  assert.equal(auth.validSession(tok.replace(/.$/, c => (c === '0' ? '1' : '0')), stored, now), false, 'tampered');
  assert.equal(auth.validSession(tok, await auth.hashPassword('another one'), now), false, 'new password logs out');
  assert.equal(auth.readCookie('a=1; cal_session=abc.def; b=2', 'cal_session'), 'abc.def');
  // pasted with quotes, spaces, a line break or "NAME=" in front still works, and signs the same sessions
  const messy = `CALENDAR_PASSWORD_HASH="${stored.slice(0, 50)}\n ${stored.slice(50)}" `;
  assert.equal(auth.hashProblem(messy), null);
  assert.equal(await auth.verifyPassword('correct horse battery', messy), true);
  assert.equal(auth.validSession(tok, messy, now + 1000), true);
  assert.equal(auth.hashProblem(''), 'missing');
  assert.equal(auth.hashProblem(undefined), 'missing');
  assert.match(auth.hashProblem('hunter2'), /has 7 characters and doesn't start with scrypt\$/);
  assert.ok(!auth.hashProblem('hunter2').includes('hunter2'), 'never shows the value');
  assert.match(page.renderLogin({ configured: false }), /Value<\/b> box \(not the comment\)/);

  // --- GitHub loader with a fake fetch ---
  const files = {
    'config.yaml': fs.readFileSync(path.join(ROOT, 'config.yaml'), 'utf8'),
    'episodes/ep-20261219-0702/meta.json': JSON.stringify({ status: 'approved', channel: 'es', approved_at: '2026-12-19T07:35:00Z', created: '2026-12-19T07:02:00Z' }),
    'episodes/ep-20261211-0933/meta.json': JSON.stringify({ status: 'published', published_at: '2026-12-12T00:02:00Z' }),
    'episodes/ep-20261211-0933/episode.json': JSON.stringify({ channel: 'ur', lines: [] }),
    'episodes/ep-20261210-1009/meta.json': '{broken',
  };
  const calls = [];
  const fakeFetch = async (url, init) => {
    assert.equal(url, 'https://api.github.com/graphql');
    assert.equal(init.headers.Authorization, 'Bearer tok');
    const q = JSON.parse(init.body).query;
    calls.push(q);
    const repository = {};
    for (const m of q.matchAll(/(\w+): object\(expression: "HEAD:([^"]+)"\)/g)) {
      const [, alias, p] = m;
      if (p === 'episodes') repository[alias] = { entries: ['ep-20261219-0702', 'ep-20261211-0933', 'ep-20261210-1009', 'ep-x'].map(name => ({ name, type: 'tree' })).concat([{ name: '.gitkeep', type: 'blob' }]) };
      else repository[alias] = p in files ? { text: files[p] } : null;
    }
    return { ok: true, json: async () => ({ data: { repository } }) };
  };
  const r = await repo.loadRepo({ repo: 'Numanpaf885/datosdelhangar', token: 'tok', fetchImpl: fakeFetch });
  assert.deepEqual(r.episodes.map(e => [e.id, e.channel]), [['ep-20261219-0702', 'es'], ['ep-20261211-0933', 'ur']]);
  assert.deepEqual(r.unreadable, ['ep-20261210-1009']);
  assert.deepEqual(r.channels.ur.slots, ['07:07', '14:07']);
  assert.equal(calls.length, 3, 'config + list, meta.json files, episode.json only for the old one without a channel');
  assert.ok(!calls[2].includes('ep-20261219-0702/episode.json'));
  await assert.rejects(repo.loadRepo({ repo: 'bad repo"', token: 'tok', fetchImpl: fakeFetch }), /owner\/name/);
  await assert.rejects(repo.loadRepo({ repo: 'a/b', token: '', fetchImpl: fakeFetch }), /GH_TOKEN/);

  // --- HTML: titles are escaped, both tables render ---
  const evil = [ep('ep-20261219-0800', { status: 'approved', approved_at: '2026-12-19T08:00:00Z', title: '<script>alert(1)</script>' })];
  const html = page.renderCalendar(cal.buildCalendar({ episodes: evil.concat(episodes), channels, now: T('2026-12-19T10:00:00Z') }), { nonce: 'n0nce' });
  assert.ok(!html.includes('<script>alert(1)</script>'));
  assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
  assert.ok(html.includes('Coming up') && html.includes('Uploaded'));
  assert.ok(html.includes('datetime="2026-12-19T18:07:00.000Z"'));
  assert.ok(html.includes('<script nonce="n0nce">'));
  assert.equal(page.duration(T('2026-12-19T00:08:13Z') - T('2026-12-18T07:10:00Z')), '16 h 58 min');

  // --- website buttons: which ones each video gets ---
  assert.deepEqual(cal.allowedActions('pending'), ['settime', 'approve', 'skip', 'resend', 'publish']);
  assert.deepEqual(cal.allowedActions('approved'), ['settime', 'skip', 'publish']);
  assert.deepEqual(cal.allowedActions('approved', { chosen: true }), ['settime', 'unschedule', 'skip', 'publish']);
  assert.deepEqual(cal.allowedActions('skipped'), ['settime', 'approve', 'resend', 'publish']);
  assert.deepEqual(cal.allowedActions('building'), []);
  assert.deepEqual(cal.allowedActions('published'), []);
  assert.deepEqual(cal.allowedActions('pending', { preview: true }), ['resend'], 'preview links only resend');
  assert.deepEqual(cal.allowedActions('approved', { preview: true }), []);
  // a website upload doesn't serve the slot (as counts_for_gap in hangar)
  const webUp = episodes.concat([ep('ep-20261219-0101', { status: 'published', created: '2026-12-19T01:01:00Z', published_at: '2026-12-19T18:00:00Z', published_via: 'web', title: 'Web' })]);
  d = cal.buildCalendar({ episodes: webUp, channels, now: T('2026-12-19T18:30:00Z') });
  assert.equal(up('ep-20261218-0706').note, 'due');
  assert.equal(d.uploaded.find(r => r.id === 'ep-20261219-0101').via, 'web');

  // --- form check (csrf) ---
  const csrf = auth.csrfToken(tok, stored);
  assert.equal(auth.validCsrf(csrf, tok, stored), true);
  assert.equal(auth.validCsrf(csrf, auth.sessionToken(stored, now + 5), stored), false, 'tied to the session');
  assert.equal(auth.validCsrf('', tok, stored), false);

  // --- page: buttons per status, confirmations, preview ---
  d = cal.buildCalendar({ episodes, channels, now: T('2026-12-19T10:00:00Z') });
  const live = page.renderCalendar(d, { nonce: 'n', csrf, preview: false });
  const rowOf = (h, id) => h.split('<tr ').find(x => x.includes(id)) || '';
  const buttons = h => [...h.matchAll(/name="action" value="(\w+)"/g)].map(m => m[1]);
  assert.deepEqual(buttons(rowOf(live, 'ep-20261219-0703')), ['settime', 'approve', 'skip', 'resend', 'publish']);
  assert.deepEqual(buttons(rowOf(live, 'ep-20261218-0706')), ['settime', 'skip', 'publish']);
  assert.ok(rowOf(live, 'ep-20261219-0703').includes('data-confirm="Publish #6 «Cuatro» on YouTube and Instagram right now? This also approves it. The 4-hour gap between Datos del Hangar videos doesn&#39;t apply to it (the other channel never counts).'));
  assert.ok(live.includes(`name="csrf" value="${csrf}"`));
  const prev = page.renderCalendar(d, { nonce: 'n', csrf, preview: true });
  assert.deepEqual(buttons(prev), ['clocktest', 'resend'], 'preview: the clock test and the pending video\'s resend button');
  assert.ok(prev.includes('Preview link'));
  assert.deepEqual(buttons(page.renderCalendar(d, { nonce: 'n' })), [], 'no buttons without a form check');
  assert.equal(buttons(live)[0], 'clocktest');

  // --- the endpoint: log in, press buttons, check what goes to GitHub ---
  const sent = [];
  const metaFiles = {
    'episodes/ep-20261219-0703/meta.json': JSON.stringify({ status: 'pending', channel: 'es', created: '2026-12-19T07:03:00Z', title: 'Cuatro' }),
    'episodes/ep-20261218-0706/meta.json': JSON.stringify({ status: 'approved', channel: 'es', approved_at: '2026-12-18T07:16:00Z', title: 'Dos' }),
    'episodes/ep-20261218-0700/meta.json': JSON.stringify({ status: 'published', channel: 'es', published_at: '2026-12-19T00:08:13Z', title: 'Uno' }),
  };
  globalThis.fetch = async (url, init) => {
    if (url.endsWith('/dispatches')) { sent.push([url, JSON.parse(init.body)]); return new Response(null, { status: 204 }); }
    const q = JSON.parse(init.body).query, repository = {};
    for (const m of q.matchAll(/(\w+): object\(expression: "HEAD:([^"]+)"\)/g)) {
      const [, alias, p] = m;
      if (p === 'episodes') repository[alias] = { entries: ['ep-20261219-0703', 'ep-20261218-0706', 'ep-20261218-0700'].map(name => ({ name, type: 'tree' })) };
      else if (p === 'config.yaml') repository[alias] = { text: files['config.yaml'] };
      else repository[alias] = metaFiles[p] ? { text: metaFiles[p] } : null;
    }
    return new Response(JSON.stringify({ data: { repository } }), { status: 200 });
  };
  Object.assign(process.env, { CALENDAR_PASSWORD_HASH: stored, GH_REPO: 'Numanpaf885/datosdelhangar', GH_TOKEN: 'tok', VERCEL_ENV: 'production' });
  const api = await import(path.join(ROOT, 'webhook/api/calendar.js'));
  const U = 'https://x.vercel.app/api/calendar';
  const post = (body, cookie) => api.POST(new Request(U, { method: 'POST', body: new URLSearchParams(body).toString(), headers: { 'content-type': 'application/x-www-form-urlencoded', ...(cookie ? { cookie } : {}) } }));
  const login = await post({ password: 'correct horse battery' });
  const cookie = login.headers.get('set-cookie').split(';')[0];
  const html1 = await (await api.GET(new Request(U, { headers: { cookie } }))).text();
  const form = html1.match(/name="csrf" value="([0-9a-f]{64})"/)[1];
  let res = await post({ csrf: form, action: 'resend', episode: 'ep-20261219-0703' }, cookie);
  assert.equal(res.status, 303);
  assert.equal(res.headers.get('location'), '/api/calendar?done=resend:ep-20261219-0703');
  assert.deepEqual(sent.pop(), ['https://api.github.com/repos/Numanpaf885/datosdelhangar/dispatches', { event_type: 'notify', client_payload: { episode: 'ep-20261219-0703', via: 'web' } }]);
  res = await post({ csrf: form, action: 'publish', episode: 'ep-20261218-0706' }, cookie);
  assert.deepEqual(sent.pop()[1], { event_type: 'publish', client_payload: { episode: 'ep-20261218-0706', via: 'web' } });
  const after = await (await api.GET(new Request(`${U}?done=publish:ep-20261218-0706`, { headers: { cookie } }))).text();
  assert.ok(after.includes('Publish now sent: the upload starts in about a minute for #'));
  // the page refreshes itself until the video shows one of these statuses, then says it's done
  assert.ok(after.includes('data-ep="ep-20261218-0706" data-want="published partial failed" data-done-text="Done: #'));
  assert.ok(after.includes('id="reload"') && after.includes('id="content"'));
  // ↻ Reload / auto-refresh: only the content part, logged in only, and the page may fetch it (CSP)
  const partRes = await api.GET(new Request(`${U}?part=content&fresh=1`, { headers: { cookie } }));
  const part = await partRes.text();
  assert.equal(partRes.status, 200);
  assert.ok(part.startsWith('<div id="content" data-now="') && !part.includes('<html'));
  assert.ok(part.includes('data-id="ep-20261219-0703" data-status="pending"'));
  assert.ok(part.includes(`name="csrf" value="${form}"`), 'buttons keep working after a refresh');
  assert.match(partRes.headers.get('content-security-policy'), /connect-src 'self'/);
  const outRes = await api.GET(new Request(`${U}?part=content`));
  assert.equal(outRes.status, 401);
  // resend changes no status: the notice just says it was sent
  const rs = await (await api.GET(new Request(`${U}?done=resend:ep-20261219-0703`, { headers: { cookie } }))).text();
  assert.ok(rs.includes('<div class="notice">Resend sent'), 'plain notice, no waiting for a status');
  // refused: wrong form check, not allowed for that status, already published, no login, preview
  res = await post({ csrf: '0'.repeat(64), action: 'approve', episode: 'ep-20261219-0703' }, cookie);
  assert.equal(res.headers.get('location'), '/api/calendar?failed=csrf');
  res = await post({ csrf: form, action: 'approve', episode: 'ep-20261218-0706' }, cookie);   // already approved
  assert.equal(res.headers.get('location'), '/api/calendar?failed=invalid');
  res = await post({ csrf: form, action: 'publish', episode: 'ep-20261218-0700' }, cookie);   // already out
  assert.equal(res.headers.get('location'), '/api/calendar?failed=invalid');
  res = await post({ csrf: form, action: 'publish', episode: 'ep-20261219-0703' });           // no cookie
  assert.equal(res.status, 401);
  process.env.VERCEL_ENV = 'preview';
  res = await post({ csrf: form, action: 'approve', episode: 'ep-20261219-0703' }, cookie);
  assert.equal(res.headers.get('location'), '/api/calendar?failed=preview');
  res = await post({ csrf: form, action: 'resend', episode: 'ep-20261219-0703' }, cookie);
  assert.equal(res.headers.get('location'), '/api/calendar?done=resend:ep-20261219-0703');
  assert.equal(sent.length, 1, 'only the preview resend went out after the refusals');

  // --- chosen upload times: Vercel wake-up, planning, page, endpoint ---
  const timer = await import(path.join(ROOT, 'webhook/lib/timer.js'));
  assert.equal(timer.utcMinute(T('2026-12-20T15:30:00Z')), '2026-12-20T15:30');
  assert.equal(timer.isoMinute(T('2026-12-20T15:30:00Z')), '2026-12-20T15:30:00Z');
  const wakes = [];
  const fakeSchedules = {
    async create(a) { wakes.push(['create', a]); if (fakeSchedules.fail) throw Object.assign(new Error('beta not enabled'), { status: 403 }); },
    async delete(a) { wakes.push(['delete', a]); throw Object.assign(new Error('nope'), { code: 'not_found', status: 404 }); },
  };
  await timer.setWakeup({ episode: 'ep-20261219-0703', at: T('2026-12-20T15:30:00Z'), tz: 'Europe/Madrid', client: fakeSchedules });
  assert.deepEqual(wakes.shift(), ['delete', { name: 'publish-ep-20261219-0703' }], 'replaces an older wake-up (none here: not_found is fine)');
  assert.deepEqual(wakes.shift(), ['create', { name: 'publish-ep-20261219-0703', target: { topic: 'publish-at' },
    expression: { type: 'single', at: '2026-12-20T15:15' }, payload: { kind: 'publish', episode: 'ep-20261219-0703', at: '2026-12-20T15:30:00Z', tz: 'Europe/Madrid' } }], '15 min early, in UTC');
  await timer.clearWakeup({ episode: 'ep-20261219-0703', client: fakeSchedules });
  assert.equal(wakes.shift()[0], 'delete');
  // what a wake-up becomes on GitHub
  const wake = { payload: { kind: 'publish', episode: 'ep-20261219-0703', at: '2026-12-20T15:30:00Z', tz: 'Europe/Madrid' } };
  assert.deepEqual(timer.forward(wake), { event: 'publish_at', payload: { episode: 'ep-20261219-0703', at: '2026-12-20T15:30:00Z', via: 'web' } });
  assert.equal(timer.forward(wake, { preview: true }), null, 'a preview deployment never publishes');
  assert.deepEqual(timer.forward({ payload: { kind: 'clocktest', at: '2026-12-20T15:30:00Z', tz: 'Europe/Madrid' } }, { preview: true, now: T('2026-12-20T15:30:41Z') }),
    { event: 'clocktest', payload: { at: '2026-12-20T15:30:00Z', tz: 'Europe/Madrid', fired: '2026-12-20T15:30:41Z', via: 'web' } });
  assert.equal(timer.forward({ payload: { kind: 'publish', episode: '../etc', at: 'x' } }), null);
  assert.equal(timer.forward(null), null);

  // planning: a chosen time takes that video out of the automatic queue; the next approved one gets the slot
  const timed = episodes.map(e => e.id === 'ep-20261218-0706' ? ep(e.id, { ...e.meta, publish_at: '2026-12-21T09:30:00Z' }) : e);
  d = cal.buildCalendar({ episodes: timed, channels, now: T('2026-12-19T10:00:00Z') });
  assert.equal(up('ep-20261218-0706').planned, T('2026-12-21T09:30:00Z'));
  assert.equal(up('ep-20261218-0706').note, 'chosen');
  assert.equal(up('ep-20261219-0702').planned, T('2026-12-19T18:07:00Z'), 'moved up into the free slot');
  d = cal.buildCalendar({ episodes: timed, channels, now: T('2026-12-21T10:00:00Z') });
  assert.equal(up('ep-20261218-0706').note, 'chosen-missed');
  d = cal.buildCalendar({ episodes: timed, channels, now: T('2026-12-19T10:00:00Z') });
  const tl = page.renderCalendar(d, { nonce: 'n', csrf, preview: false });
  assert.ok(rowOf(tl, 'ep-20261218-0706').includes('data-chosen="2026-12-21T09:30:00.000Z"'));
  assert.ok(rowOf(tl, 'ep-20261218-0706').includes('📅 Your time') && rowOf(tl, 'ep-20261218-0706').includes('📅 Change time'));
  assert.deepEqual(buttons(rowOf(tl, 'ep-20261218-0706')), ['settime', 'unschedule', 'skip', 'publish']);
  assert.ok(rowOf(tl, 'ep-20261219-0703').includes('type="datetime-local" name="local"'));

  // endpoint: set a time, change it back to automatic, the clock test, and the refusals
  timer.useClientForTests(fakeSchedules);
  process.env.VERCEL_ENV = 'production';
  const soon = Math.ceil((Date.now() + 2 * 3600000) / 60000) * 60000, soonIso = new Date(soon).toISOString();
  res = await post({ csrf: form, action: 'settime', episode: 'ep-20261219-0703', at: soonIso, tz: 'Europe/Madrid', local: 'ignored' }, cookie);
  const atIso = timer.isoMinute(soon);
  assert.equal(res.headers.get('location'), `/api/calendar?done=settime:ep-20261219-0703&at=${encodeURIComponent(atIso)}`);
  assert.deepEqual(wakes.map(c => c[0]), ['delete', 'create']);
  assert.equal(wakes[1][1].expression.at, timer.utcMinute(soon - 15 * 60000));
  wakes.length = 0;
  assert.deepEqual(sent.pop()[1], { event_type: 'settime', client_payload: { episode: 'ep-20261219-0703', via: 'web', at: atIso, tz: 'Europe/Madrid' } });
  const st = await (await api.GET(new Request(`${U}?done=settime:ep-20261219-0703&at=${encodeURIComponent(atIso)}`, { headers: { cookie } }))).text();
  assert.ok(st.includes(`data-want-chosen="${new Date(soon).toISOString()}"`), 'waits until the page shows the new time');
  // too soon, nonsense, Vercel refusing (nothing sent to GitHub), bad time zone dropped
  const n0 = sent.length;
  res = await post({ csrf: form, action: 'settime', episode: 'ep-20261219-0703', at: new Date(Date.now() + 5 * 60000).toISOString() }, cookie);
  assert.equal(res.headers.get('location'), '/api/calendar?failed=time');
  res = await post({ csrf: form, action: 'settime', episode: 'ep-20261219-0703', at: 'tomorrow' }, cookie);
  assert.equal(res.headers.get('location'), '/api/calendar?failed=time');
  fakeSchedules.fail = true;
  res = await post({ csrf: form, action: 'settime', episode: 'ep-20261219-0703', at: soonIso }, cookie);
  assert.equal(res.headers.get('location'), '/api/calendar?failed=timer');
  fakeSchedules.fail = false;
  assert.equal(sent.length, n0, 'nothing reached GitHub');
  wakes.length = 0;
  res = await post({ csrf: form, action: 'settime', episode: 'ep-20261219-0703', at: soonIso, tz: 'Mars/Olympus' }, cookie);
  assert.equal(sent.pop()[1].client_payload.tz, null);
  // without the page's script the typed time is read as UTC
  assert.equal(api.chosenTime(new URLSearchParams({ local: '2030-01-02T03:04' }), T('2029-12-31T00:00:00Z')), T('2030-01-02T03:04:00Z'));
  // back to automatic: only for a video with a chosen time
  res = await post({ csrf: form, action: 'unschedule', episode: 'ep-20261219-0703' }, cookie);
  assert.equal(res.headers.get('location'), '/api/calendar?failed=invalid', 'no chosen time yet in the stand-in repo');
  metaFiles['episodes/ep-20261218-0706/meta.json'] = JSON.stringify({ status: 'approved', channel: 'es', approved_at: '2026-12-18T07:16:00Z', title: 'Dos', publish_at: atIso });
  wakes.length = 0;
  res = await post({ csrf: form, action: 'unschedule', episode: 'ep-20261218-0706' }, cookie);
  assert.equal(res.headers.get('location'), '/api/calendar?done=unschedule:ep-20261218-0706');
  assert.deepEqual(wakes, [['delete', { name: 'publish-ep-20261218-0706' }]]);
  assert.deepEqual(sent.pop()[1], { event_type: 'settime', client_payload: { episode: 'ep-20261218-0706', via: 'web', at: null } });
  // the clock test: a wake-up in ~10 min, nothing sent to GitHub now; allowed on preview links too
  process.env.VERCEL_ENV = 'preview';
  wakes.length = 0;
  const n1 = sent.length;
  res = await post({ csrf: form, action: 'clocktest', tz: 'Europe/Madrid' }, cookie);
  assert.match(res.headers.get('location'), /^\/api\/calendar\?done=clocktest&at=\d{4}-\d{2}-\d{2}T\d{2}%3A\d{2}%3A00Z$/);
  assert.equal(wakes[0][0], 'create');
  assert.equal(wakes[0][1].payload.kind, 'clocktest');
  assert.ok(Date.parse(wakes[0][1].payload.at) - Date.now() > 9 * 60000);
  assert.equal(sent.length, n1);
  res = await post({ csrf: form, action: 'settime', episode: 'ep-20261219-0703', at: soonIso }, cookie);
  assert.equal(res.headers.get('location'), '/api/calendar?failed=preview');
  timer.useClientForTests(null);

  console.log('ok');
})().catch(e => { console.error(e); process.exit(1); });
