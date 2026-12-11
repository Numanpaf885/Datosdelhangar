'use strict';
/* El Técnico: voice-driven mouth, blinks, breathing, weight shifts, a small hand beat on
 * every new script line, gestures placed by the stage (`gestures: [{at, kind}]`), and
 * moves (`moves: [{at, to}]`): he walks from his corner into the scene, stands or sits
 * there, and walks back (`to: 'corner'`). */
const path = require('path');
const { makeRig } = require('./rig.cjs');
const rig = makeRig(path.join(__dirname, '..', 'assets', 'rig', 'tecnico.svg'));
const POS = { x: 800, y: 1400, s: .62 };                       // head centre in the corner
const CORNER = { x: 800, y: 1753, s: .62, pose: 'stand' };     // same spot as a move target (y = feet line)
const FEET = 570, HIP = 433;                                     // rig units from head centre to feet / hip
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, u) => a + (b - a) * u;
const pulse = (t, c, w) => Math.exp(-Math.pow((t - c) / w, 2));
const ease = u => { u = clamp(u); return u * u * (3 - 2 * u); };
const REST = { left: [535, 760], right: [780, 765], leftStyle: 'fist', rightStyle: 'fist', leftRotation: -8, rightRotation: 8 };
/* Gesture kinds (hand targets in rig space). */
const KINDS = {
  palms: { left: [492, 640], right: [807, 640], leftStyle: 'palm', rightStyle: 'palm', leftRotation: -24, rightRotation: 22, hold: .45 },
  point: { left: [470, 585], leftStyle: 'point', leftRotation: -30, hold: .5 },          // points up-left
  'point-right': { right: [846, 585], rightStyle: 'point', rightRotation: 30, hold: .5 }, // points up-right
  present: { left: [478, 640], leftStyle: 'palm', leftRotation: -40, hold: .4 },        // open palm toward the stage
  up: { right: [812, 590], rightStyle: 'point', rightRotation: 6, hold: .5 },           // index up: idea / take-off
  rub: { right: [800, 660], rightStyle: 'fist', rightRotation: 20, hold: .7, rub: true }, // fist rubbing: filing, cleaning
  stop: { right: [815, 610], rightStyle: 'palm', rightRotation: 10, hold: .5 },          // palm out: no / stop
  count: { right: [805, 600], rightStyle: 'point', rightRotation: -10, hold: .4 },
  wow: { left: [455, 505], right: [818, 500], leftStyle: 'palm', rightStyle: 'palm', leftRotation: -12, rightRotation: 12, hold: .6, o: true } // hands to cheeks, mouth O
};
/* Small automatic beats on each new line (not for the stage to use). */
const BEATS = [
  { right: [748, 668], rightStyle: 'palm', rightRotation: -14, hold: .28 },
  { left: [560, 664], leftStyle: 'palm', leftRotation: 14, hold: .28 },
  { left: [522, 690], right: [792, 690], leftStyle: 'palm', rightStyle: 'palm', leftRotation: -16, rightRotation: 16, hold: .28 }
];
const at = (k, a) => ({ ...k, start: a - .14, peak: a + .12, holdEnd: a + .12 + k.hold, end: a + .12 + k.hold + .28 });

function target(to) {
  if (to === 'corner') return CORNER;
  if (!to || typeof to !== 'object') throw Error(`move "to" must be 'corner' or {x, y, s, pose}`);
  const p = { x: to.x, y: to.y, s: to.s ?? .8, pose: to.pose ?? 'stand' };
  if (!['stand', 'sit'].includes(p.pose)) throw Error(`move pose "${p.pose}" (use stand or sit)`);
  if (!(p.x >= 60 && p.x <= 1020 && p.y >= 300 && p.y <= 1800)) throw Error(`move to x ${p.x}, y ${p.y} is off the frame`);
  if (!(p.s >= .35 && p.s <= 1.3)) throw Error(`move scale ${p.s} (use .35–1.3)`);
  return p;
}
const head = p => ({ x: p.x, y: p.y - (p.pose === 'sit' ? HIP : FEET) * p.s, s: p.s, sit: p.pose === 'sit' ? 1 : 0 });

function makePresenter({ words, levels, fps, duration, gestures = [], emphasis = [], moves = [] }) {
  const list = words.list, nf = Math.round(fps * duration);
  const evs = gestures.map(g => {
    const k = KINDS[g.kind]; if (!k) throw Error(`unknown gesture kind "${g.kind}" (use ${Object.keys(KINDS).join(', ')})`);
    return at(k, g.t != null ? g.t : words.start(g.at, g.n));
  });
  // a beat on each new line that has no stage gesture nearby
  const lineStarts = list.filter((w, i) => i > 0 && w.line !== list[i - 1].line).map(w => w.start);
  lineStarts.forEach((s, i) => { if (!evs.some(e => Math.abs(e.peak - (s + .12)) < .9)) evs.push(at(BEATS[i % BEATS.length], s + .04)); });
  evs.sort((a, b) => a.start - b.start);

  // moves → walk segments between key poses
  const segs = []; let from = head(CORNER);
  for (const m of [...moves].sort((a, b) => a.t - b.t)) {
    const to = head(target(m.to)), dist = Math.hypot(to.x - from.x, to.y - from.y);
    const d = clamp(.45 + dist / 1500, .55, 1.0);
    const t0 = Math.max(m.t, segs.length ? segs[segs.length - 1].t1 : -1); // a move waits for the previous walk to end
    segs.push({ t0, t1: t0 + d, from, to, steps: Math.max(2, Math.round(dist / 160)) });
    from = to;
  }
  const C = head(CORNER);
  function place(t) { // where he is: head x/y, scale, sit 0..1, walk envelope, step phase
    let p = { ...C, walk: 0, phase: 0 };
    for (const g of segs) {
      if (t < g.t0) break;
      if (t >= g.t1) { p = { ...g.to, walk: 0, phase: 0 }; continue; }
      const u = (t - g.t0) / (g.t1 - g.t0), e = ease(u);
      const sit = g.from.sit && !g.to.sit ? 1 - ease(u / .3) : !g.from.sit && g.to.sit ? ease((u - .7) / .3) : g.to.sit;
      p = { x: mix(g.from.x, g.to.x, e), y: mix(g.from.y, g.to.y, e), s: mix(g.from.s, g.to.s, e), sit,
        walk: Math.sin(Math.PI * u) * (1 - sit), phase: u * g.steps * Math.PI };
    }
    return p;
  }

  const blinks = []; { let seed = 9127; for (let t = 1.6; t < duration;) { blinks.push(t); seed = (1664525 * seed + 1013904223) >>> 0; t += 2.2 + seed / 4294967296 * 1.8; } }
  const emph = emphasis.map(i => list[i] ? list[i].start + .1 : null).filter(x => x != null);
  function pose(t) {
    const g = evs.find(e => t >= e.start && t < e.end), p = { ...REST, left: [...REST.left], right: [...REST.right], o: false };
    if (!g) return p;
    const u = t < g.peak ? ease((t - g.start) / (g.peak - g.start)) : t <= g.holdEnd ? 1 : 1 - ease((t - g.holdEnd) / (g.end - g.holdEnd));
    for (const side of ['left', 'right']) {
      if (!g[side]) continue;
      const tg = [...g[side]]; if (g.rub && t > g.peak && t < g.holdEnd) tg[0] += 22 * Math.sin((t - g.peak) * 2 * Math.PI * 1.7);
      p[side] = REST[side].map((v, i) => mix(v, tg[i], u));
      p[side + 'Rotation'] = mix(REST[side + 'Rotation'], g[side + 'Rotation'], u);
      p[side + 'Style'] = u > .3 ? g[side + 'Style'] : REST[side + 'Style'];
    }
    p.o = !!g.o && u > .3;
    return p;
  }
  function talking(t) {
    const w = list.find(w => t >= w.start && t < w.end), phase = w ? (t - w.start) / Math.max(.01, w.end - w.start) : 0;
    let amp = levels ? (levels[Math.min(nf - 1, Math.max(0, Math.floor(t * fps)))] || 0) : (w ? .35 + .3 * Math.abs(Math.sin(t * 17)) : 0);
    if (w && /^[¿¡]?[bmp]/i.test(w.text) && phase < .13) amp *= .1;
    if (!w && list.every(w => t < w.start - .035 || t > w.end + .07)) amp = 0;
    return { amp, w, phase };
  }
  function presenter(t) {
    const sp = talking(t), blink = Math.max(0, ...blinks.map(c => pulse(t, c, .045)));
    const e = emph.length ? Math.max(...emph.map(c => pulse(t, c, .2))) : 0;
    const pl = place(t), hp = pose(t), { o, ...hands } = hp;
    const round = o || (sp.amp > .1 && sp.w && /^[¿¡]?(o|u|lo|uno|una)/i.test(sp.w.text) && sp.phase > .15 && sp.phase < .7);
    const amp = o ? Math.max(sp.amp, .55) : sp.amp;
    const k = pl.s / CORNER.s;                                       // keep motion sizes in proportion
    const shift = Math.sin(2 * Math.PI * t / 4.3 + 1);               // slow weight shift
    const breath = 4 * k * Math.sin(2 * Math.PI * t / 3.1) * (1 - pl.walk);
    const bob = 14 * k * Math.abs(Math.sin(pl.phase)) * pl.walk;      // up-down while walking
    const pop = t < .4 ? mix(.9, 1, 1 + 2.7 * Math.pow(t / .4 - 1, 3) + 1.7 * Math.pow(t / .4 - 1, 2)) : 1; // pop-in at the start
    const lift = 44 * pl.walk;
    return rig('narrator', {
      x: pl.x + 5 * k * shift * (1 - pl.sit), y: pl.y - 5 * e * k + breath - bob, s: pl.s * pop,
      tilt: 1.2 * Math.sin(t * 1.6) - 3 * e + 2.5 * Math.sin(pl.phase) * pl.walk, amp, round, blink,
      legs: (.15 + .08 * shift) * (1 - pl.walk), liftL: lift * Math.max(0, Math.sin(pl.phase)), liftR: lift * Math.max(0, -Math.sin(pl.phase)),
      sit: pl.sit, ...hands
    });
  }
  /** 0 in the corner, 1 once he has walked into the scene (the renderer applies the camera punch to him then). */
  presenter.scene = t => { const p = place(t); return clamp(Math.hypot(p.x - C.x, p.y - C.y) / 120); };
  return presenter;
}
module.exports = { makePresenter, KINDS, POS, CORNER };
