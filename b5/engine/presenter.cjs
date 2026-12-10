'use strict';
/* Presenter at the bottom right: voice-driven mouth, blinks, a slight sway, and
 * gestures placed on words by the stage (`gestures: [{at, kind}]`). */
const path = require('path');
const { makeRig } = require('./rig.cjs');
const rig = makeRig(path.join(__dirname, '..', 'assets', 'rig', 'tecnico.svg'));
const POS = { x: 800, y: 1400, s: .62 };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, u) => a + (b - a) * u;
const pulse = (t, c, w) => Math.exp(-Math.pow((t - c) / w, 2));
const REST = { left: [535, 760], right: [780, 765], leftStyle: 'fist', rightStyle: 'fist', leftRotation: -8, rightRotation: 8 };
/* Gesture kinds (hand targets in rig space). */
const KINDS = {
  palms: { left: [492, 640], right: [807, 640], leftStyle: 'palm', rightStyle: 'palm', leftRotation: -24, rightRotation: 22, hold: .45 },
  point: { left: [470, 585], leftStyle: 'point', leftRotation: -30, hold: .5 },          // points up-left at the stage
  present: { left: [478, 640], leftStyle: 'palm', leftRotation: -40, hold: .4 },        // open palm toward the stage
  up: { right: [812, 590], rightStyle: 'point', rightRotation: 6, hold: .5 },           // index up: idea / take-off
  rub: { right: [800, 660], rightStyle: 'fist', rightRotation: 20, hold: .7, rub: true }, // fist rubbing: filing, cleaning
  stop: { right: [815, 610], rightStyle: 'palm', rightRotation: 10, hold: .5 },          // palm out: no / stop
  count: { right: [805, 600], rightStyle: 'point', rightRotation: -10, hold: .4 }
};
function makePresenter({ words, levels, fps, duration, gestures = [], emphasis = [] }) {
  const list = words.list, nf = Math.round(fps * duration);
  const evs = gestures.map(g => {
    const k = KINDS[g.kind]; if (!k) throw Error(`unknown gesture kind "${g.kind}" (use ${Object.keys(KINDS).join(', ')})`);
    const a = g.t != null ? g.t : words.start(g.at, g.n);
    return { ...k, start: a - .14, peak: a + .12, holdEnd: a + .12 + k.hold, end: a + .12 + k.hold + .28 };
  });
  const blinks = []; { let seed = 9127; for (let t = 1.6; t < duration;) { blinks.push(t); seed = (1664525 * seed + 1013904223) >>> 0; t += 2.2 + seed / 4294967296 * 1.8; } }
  const emph = emphasis.map(i => list[i] ? list[i].start + .1 : null).filter(x => x != null);
  function pose(t) {
    const g = evs.find(e => t >= e.start && t < e.end), p = { ...REST, left: [...REST.left], right: [...REST.right] };
    if (!g) return p;
    const ease = u => { u = clamp(u); return u * u * (3 - 2 * u); };
    const u = t < g.peak ? ease((t - g.start) / (g.peak - g.start)) : t <= g.holdEnd ? 1 : 1 - ease((t - g.holdEnd) / (g.end - g.holdEnd));
    for (const side of ['left', 'right']) {
      if (!g[side]) continue;
      const target = [...g[side]]; if (g.rub && t > g.peak && t < g.holdEnd) target[0] += 22 * Math.sin((t - g.peak) * 2 * Math.PI * 1.7);
      p[side] = REST[side].map((v, i) => mix(v, target[i], u));
      p[side + 'Rotation'] = mix(REST[side + 'Rotation'], g[side + 'Rotation'], u);
      p[side + 'Style'] = u > .3 ? g[side + 'Style'] : REST[side + 'Style'];
    }
    return p;
  }
  function talking(t) {
    const w = list.find(w => t >= w.start && t < w.end), phase = w ? (t - w.start) / Math.max(.01, w.end - w.start) : 0;
    let amp = levels ? (levels[Math.min(nf - 1, Math.max(0, Math.floor(t * fps)))] || 0) : (w ? .35 + .3 * Math.abs(Math.sin(t * 17)) : 0);
    if (w && /^[¿¡]?[bmp]/i.test(w.text) && phase < .13) amp *= .1;
    if (!w && list.every(w => t < w.start - .035 || t > w.end + .07)) amp = 0;
    return { amp, w, phase };
  }
  return function presenter(t) {
    const sp = talking(t), blink = Math.max(0, ...blinks.map(c => pulse(t, c, .045)));
    const e = emph.length ? Math.max(...emph.map(c => pulse(t, c, .2))) : 0;
    const round = sp.amp > .1 && sp.w && /^[¿¡]?(o|u|lo|uno|una)/i.test(sp.w.text) && sp.phase > .15 && sp.phase < .7;
    return rig('narrator', { x: POS.x, y: POS.y - 5 * e, s: POS.s, tilt: 1.2 * Math.sin(t * 1.6) - 3 * e, amp: sp.amp, round, blink, ...pose(t) });
  };
}
module.exports = { makePresenter, KINDS, POS };
