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

  console.log('ok');
})().catch(e => { console.error(e); process.exit(1); });
