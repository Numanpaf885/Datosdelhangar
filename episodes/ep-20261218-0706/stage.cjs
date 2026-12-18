'use strict';
/* "¿Por qué guardan estos remaches en el congelador?" — icebox rivets (2017 / 2024).
 * Relay: an open freezer with a tray of rivets and a big red "?" →
 * a rivet drops between two sheets and the gun bucks its tail flat (✓) →
 * most rivets jump straight from the box into their holes (TAL CUAL) →
 * re-hook (OJO): one big strong rivet, a red warning sign →
 * it glows in the oven, slides out and squishes: BLANDO →
 * a stopwatch races, the rivet darkens, the bar fills to DURO →
 * a hard rivet is bucked and its tail cracks (magnifier, ✗) →
 * payoff: a cold blast from the freezer freezes the stopwatch (EL FRÍO LOS FRENA), the door closes →
 * out of the freezer, the rivet is driven before the stopwatch gets far (✓). */
module.exports = ({ lib, words, tx }) => {
  const S = (q, n) => words.start(q, n), E = (q, n) => words.end(q, n);
  const { G, about, P, pts, circle, rect, lin, out, inn, io, back, clamp, mix, polar, drawPoly, arc, check, cross, star, burst, r2, hash, magnifier, arrow } = lib;
  const { INK, RED, WHITE, GRAY, LIGHT, DARK, ORANGE, SHADE } = lib;
  const ICE = '#DCEBF7', ICE2 = '#9CC3E4', FROST = '#E8F2FB', SNOW = '#7FAFD8', CARD = '#D9B98A', CARD2 = '#C49E68', STEEL = '#5E5A55';
  const L = Array.from({ length: 10 }, (_, i) => words.list.find(w => w.line === i).start);
  const exitOf = (t, a) => { const u = lin(t, a - .08, a + .3); return { x: -1100 * inn(u), o: 1 - u }; };
  const hexMix = (a, b, u) => { u = clamp(u); const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(mix(v, B[i], u)).toString(16).padStart(2, '0')).join(''); };

  /* ---------------- drawings ---------------- */
  // rivet, side view. Origin = underside of the head (top of the sheets). Head up, shank down.
  function rivet({ hard = 0, buck = 0, crack = 0, hot = 0, len = 96, grip = 70 } = {}) {
    const base = hexMix('#EEF0F2', '#80868D', hard), fill = hot > 0 ? hexMix(base, ORANGE, hot) : base;
    const Ls = mix(len, grip, buck), th = 30 * buck, bw = mix(13, 31, buck);
    let s = P(`M-13 -4L13 -4L13 ${r2(Ls)}Q${r2(bw)} ${r2(Ls)} ${r2(bw)} ${r2(Ls + th * .5)}Q${r2(bw)} ${r2(Ls + th)} 0 ${r2(Ls + th)}Q${r2(-bw)} ${r2(Ls + th)} ${r2(-bw)} ${r2(Ls + th * .5)}Q${r2(-bw)} ${r2(Ls)} -13 ${r2(Ls)}Z`, INK, 7, fill);
    s += P('M-38 0Q-38 -32 0 -32Q38 -32 38 0Z', INK, 7, fill);
    if (hard < .5 && hot <= 0) s += P('M-22 -16Q-12 -26 4 -26', '#FFFFFF', 5);
    if (crack > 0) {
      const yb = Ls + th * .5;
      s += drawPoly([[-bw, yb - 4], [-bw * .55, yb + 4], [-bw * .3, yb - 8], [-bw * .05, yb + 2]], crack, RED, 6);
      s += drawPoly([[bw, yb + 2], [bw * .6, yb - 6], [bw * .35, yb + 6], [bw * .1, yb - 2]], clamp(crack * 1.2 - .1), RED, 6);
      s += drawPoly([[0, Ls + th], [4, Ls + th - 10], [-3, Ls + th - 18]], clamp(crack * 1.4 - .3), RED, 5);
    }
    return s;
  }
  // two sheets in cross-section, top at y=0 (local), from x0 to x1, with holes at hs (gap 30)
  function sheets(x0, x1, hs = [], { flash = 0 } = {}) {
    const cuts = [x0, ...hs.flatMap(h => [h - 15, h + 15]), x1];
    let s = '';
    for (let k = 0; k < cuts.length; k += 2) {
      const a = cuts[k], b = cuts[k + 1];
      for (const [y, f] of [[0, '#E4DED5'], [35, SHADE]]) {
        s += rect(a, y, b - a, 35, f, INK, 6, 3);
        let h = ''; for (let x = a + 8; x < b - 10; x += 26) h += `M${r2(x)} ${y + 30}L${r2(x + 12)} ${y + 6}`;
        s += P(h, LIGHT, 3);
      }
    }
    if (flash > 0) s += `<rect x="${x0 - 10}" y="-10" width="${x1 - x0 + 20}" height="90" rx="10" fill="none" stroke="${RED}" stroke-width="8" opacity="${r2(flash)}"/>`;
    return s;
  }
  // rivet gun, set tip at origin (touching the head), body up, grip to the right
  function gun() {
    let s = P('M150 -140Q230 -80 330 -150', GRAY, 10);
    s += rect(-15, -52, 30, 52, LIGHT, INK, 6, 4);
    s += rect(-46, -200, 92, 150, STEEL, INK, 7, 16) + rect(-46, -112, 92, 20, RED, INK, 5, 0);
    s += P('M38 -188L122 -178L142 -100L100 -94L88 -150L38 -154Z', INK, 7, STEEL) + P('M72 -150Q66 -128 82 -118', INK, 6);
    return s;
  }
  const bar = () => rect(-70, 0, 140, 62, '#6B6660', INK, 7, 10) + P('M-52 18H52', GRAY, 5);
  // upright freezer, front view; door hinged on the right swings toward the viewer
  function freezer(x0, y0, w, h, { open = 1, inside = '', badge = 1 } = {}) {
    let s = rect(x0 + 30, y0 + h - 6, 40, 26, DARK, INK, 5, 4) + rect(x0 + w - 70, y0 + h - 6, 40, 26, DARK, INK, 5, 4);
    s += rect(x0, y0, w, h, WHITE, INK, 10, 24);
    const cx0 = x0 + 28, cy0 = y0 + 28, cw = w - 56, ch = h - 56;
    s += rect(cx0, cy0, cw, ch, ICE, INK, 6, 14);
    for (const f of [.36, .66]) s += P(`M${cx0 + 6} ${r2(cy0 + ch * f)}L${cx0 + cw - 6} ${r2(cy0 + ch * f)}`, ICE2, 9);
    for (let i = 0; i < 4; i++) { const x = cx0 + 30 + i * (cw - 60) / 3; s += P(`M${r2(x - 10)} ${cy0 + 6}L${r2(x)} ${cy0 + 30}L${r2(x + 10)} ${cy0 + 6}`, ICE2, 5, '#FFFFFF'); }
    s += inside;
    const x1 = x0 + w, u = io(open), fx = mix(x0, x1 + w * .3, u), ft = y0 - 26 * u, fb = y0 + h + 26 * u;
    s += P(pts([[x1, y0], [fx, ft], [fx, fb], [x1, y0 + h]]) + 'Z', INK, 10, WHITE);
    const hx = mix(fx, x1, .18 + .1 * u), hm = y0 + h * .42;
    if (Math.abs(x1 - fx) > 24) s += P(`M${r2(hx)} ${r2(hm - 70)}L${r2(hx)} ${r2(hm + 70)}`, GRAY, 14);
    if (u < .2) s += about(circle(x0 + w / 2, y0 + 110, 46, ICE, SNOW, 6) + flake(x0 + w / 2, y0 + 110, 30, 1, 0), x0 + w / 2, y0 + 110, { s: badge });
    return s;
  }
  function flake(x, y, r, o = 1, rot = 0) {
    if (o <= 0 || r <= 0) return '';
    let s = '';
    for (let i = 0; i < 3; i++) { const a = rot + i * 60; const p1 = polar(x, y, r, a), p2 = polar(x, y, r, a + 180); s += P(pts([p1, p2]), SNOW, Math.max(3, r * .16)); }
    for (let i = 0; i < 6; i++) { const a = rot + i * 60, m = polar(x, y, r * .6, a); s += P(pts([polar(m[0], m[1], r * .3, a + 135), m, polar(m[0], m[1], r * .3, a - 135)]), SNOW, Math.max(2, r * .12)); }
    return `<g opacity="${r2(clamp(o))}">${s}</g>`;
  }
  function puffs(x, y, t, o = 1, dir = 1) { // cold mist drifting out
    let s = '';
    for (let i = 0; i < 6; i++) { const ph = (t * .55 + hash(i)) % 1, px = x + dir * 230 * ph, py = y - 140 * hash(i + 3) + 50 * ph, r = 26 + 46 * ph; s += `<circle cx="${r2(px)}" cy="${r2(py)}" r="${r2(r)}" fill="${FROST}" opacity="${r2(.75 * (1 - ph) * o)}"/>`; }
    return s;
  }
  function tray(x, y, n = 4, sp = 62, s = .75, { hard = 0, skip = -1 } = {}) { // tray bottom at y, centred on x
    let g = rect(x - (n * sp) / 2 - 10, y - 16, n * sp + 20, 20, LIGHT, INK, 6, 6);
    for (let i = 0; i < n; i++) if (i !== skip) g += G(rivet({ hard }), { x: x - (n - 1) * sp / 2 + i * sp, y: y - 16 - 96 * s, s });
    return g;
  }
  function stopwatch(R, ang, { ice = 0, sweep = 0, a0 = -90 } = {}) {
    let s = rect(-22, -R - 44, 44, 30, GRAY, INK, 6, 6) + rect(-34, -R - 58, 68, 20, DARK, INK, 6, 6);
    s += circle(0, 0, R + 12, '#E4DED5', INK, 9) + circle(0, 0, R, WHITE, INK, 7);
    if (sweep > 0) s += `<path d="M0 0L${pts([polar(0, 0, R - 8, a0)]).slice(1)}A${R - 8} ${R - 8} 0 ${sweep > 180 ? 1 : 0} 1 ${r2(polar(0, 0, R - 8, a0 + sweep)[0])} ${r2(polar(0, 0, R - 8, a0 + sweep)[1])}Z" fill="${RED}" opacity=".3"/>`;
    for (let i = 0; i < 12; i++) s += P(pts([polar(0, 0, R - 10, i * 30), polar(0, 0, R - (i % 3 ? 22 : 34), i * 30)]), INK, i % 3 ? 4 : 7);
    const hand = P(pts([[0, 0], polar(0, 0, R - 30, ang)]), RED, 10) + circle(0, 0, 12, INK, INK, 0);
    if (ice <= 0) s += hand;
    if (ice > 0) {
      s += `<path d="M${-R - 14} 6Q${-R - 10} ${-R - 20} 0 ${-R - 20}Q${R + 10} ${-R - 20} ${R + 14} 6Q${R * .5} ${-R * .2} 0 ${-R * .1}Q${-R * .5} ${-R * .2} ${-R - 14} 6Z" fill="${ICE}" stroke="${ICE2}" stroke-width="6" opacity="${r2(.7 * ice)}"/>`;
      for (let i = 0; i < 5; i++) { const x = -R * .7 + i * R * .35, l = (26 + 22 * hash(i + 7)) * ice; s += P(`M${r2(x - 9)} ${R + 8}L${r2(x)} ${r2(R + 8 + l)}L${r2(x + 9)} ${R + 8}`, ICE2, 5, ICE); }
      s += hand;
    }
    return s;
  }
  function thermo(level) {
    let s = rect(-20, -190, 40, 220, WHITE, INK, 7, 20) + circle(0, 46, 36, RED, INK, 7);
    s += rect(-8, mix(10, -170, level), 16, mix(10, -170, -level) + 40 + mix(-10, 170, level) - 10, RED, 'none', 0, 6);
    for (let i = 0; i < 5; i++) s += P(`M20 ${-150 + i * 36}H36`, INK, 5);
    return s;
  }
  function oven(x0, y0, w, h, glow) {
    let s = rect(x0, y0, w, h, WHITE, INK, 10, 20) + rect(x0, y0, w, 70, '#E4DED5', INK, 10, 20);
    for (let i = 0; i < 3; i++) s += circle(x0 + 60 + i * 70, y0 + 35, 17, DARK, INK, 5);
    s += circle(x0 + w - 60, y0 + 35, 14, hexMix('#8E6A55', RED, glow), INK, 5);
    s += rect(x0 + 40, y0 + 100, w - 80, h - 150, hexMix('#4A4642', '#F39A3C', glow), INK, 8, 16);
    for (let i = 0; i < 3; i++) { const x = x0 + 70 + i * (w - 140) / 2; s += P(`M${r2(x)} ${y0 + h - 70}Q${r2(x + 20)} ${y0 + h - 90} ${r2(x + 40)} ${y0 + h - 70}`, hexMix('#6B6660', '#FFD08A', glow), 6); }
    return s;
  }
  function heat(x, y, t, o) {
    if (o <= 0) return '';
    let s = '';
    for (let i = 0; i < 3; i++) { const ph = (t * .9 + i / 3) % 1, yy = y - 30 - 120 * ph, xx = x - 120 + i * 120; s += P(`M${r2(xx)} ${r2(yy + 60)}Q${r2(xx + 26)} ${r2(yy + 40)} ${r2(xx)} ${r2(yy + 20)}Q${r2(xx - 26)} ${r2(yy)} ${r2(xx)} ${r2(yy - 20)}`, ORANGE, 8, 'none', `opacity="${r2(o * (1 - ph))}"`); }
    return s;
  }
  function box() {
    let s = P('M-150 -110L-196 -168L-110 -168L-80 -110Z', INK, 7, CARD2) + P('M150 -110L196 -168L110 -168L80 -110Z', INK, 7, CARD2);
    s += P('M-150 -110L150 -110L150 60L-150 60Z', INK, 9, CARD) + P('M-150 -110L150 -110', INK, 9);
    s += P('M-120 -20H120M-120 10H60', CARD2, 6);
    return s;
  }
  function warn(p) { return G(P('M0 -100L96 66L-96 66Z', INK, 9, RED) + tx('!', 'title', 120, WHITE, 0, 50, 'middle'), { s: back(p) }); }
  function hardBar(x0, x1, y, u, { labels = 1 } = {}) {
    let s = rect(x0, y - 24, x1 - x0, 48, WHITE, INK, 7, 24);
    if (u > .01) s += rect(x0 + 6, y - 18, (x1 - x0 - 12) * clamp(u), 36, hexMix('#B9B2A8', RED, u), 'none', 0, 18);
    if (labels > 0) s += G(tx('BLANDO', 'title', 40, INK, x0, y - 40, 'start'), { o: labels }) + G(tx('DURO', 'title', 40, u > .8 ? RED : INK, x1, y - 40, 'end'), { o: labels });
    return s;
  }
  const watchAngle = (t, t0, ta, tb, rate) => { // integrated angle: full speed until ta, smooth stop at tb
    const k = Math.max(0, Math.min(t, ta) - t0) + (t > ta ? (Math.min(t, tb) - ta) - Math.pow(Math.min(t, tb) - ta, 2) / (2 * (tb - ta)) : 0);
    return -90 + rate * k;
  };

  /* ---------------- scene ---------------- */
  function scene(t) {
    let s = '';
    // 0. hook: open freezer, a tray of rivets inside, cold mist, big "?"
    if (t < L[1] + .35) {
      const xo = exitOf(t, L[1]), tc = S('congelador'), tr = S('remaches');
      const open = .68 + .3 * out(lin(t, 0, .45));
      const bump = 1 + .05 * back(lin(t, tc - .05, tc + .2)) - .05 * lin(t, tc + .2, tc + .5);
      const trayPop = 1 + .12 * back(lin(t, tr - .08, tr + .2)) - .12 * lin(t, tr + .2, tr + .5);
      const inside = about(tray(340, 853, 4, 62, .75), 340, 830, { s: trayPop }) + tray(340, 660, 3, 70, .6);
      let g = about(freezer(150, 400, 380, 700, { open, inside }), 340, 750, { s: bump });
      g += puffs(560, 940, t, 1);
      const ring = lin(t, tr - .1, tr + .25);
      if (ring > 0) g += drawPoly(arc(340, 800, 150, -90, 270, 50).map(([x, y]) => [x, 800 + (y - 800) * .62]), ring, RED, 9);
      const q = back(lin(t, .02, .3));
      g += G(tx('?', 'title', 300, RED, 0, 100, 'middle'), { x: 820, y: 560, s: Math.max(.01, q) * (1 + .05 * Math.sin(t * 7)), r: 6 * Math.sin(t * 4) });
      for (const [x, y, r, d] of [[700, 420, 26, 0], [960, 470, 22, .2], [720, 880, 30, .1], [960, 820, 24, .3]]) g += flake(x, y + 8 * Math.sin(t * 3 + d * 9), r * (1 + .25 * back(lin(t, tc - .05 + d * .3, tc + .25 + d * .3)) - .25 * lin(t, tc + .3, tc + .6)), out(lin(t, d, d + .3)), t * 40 + d * 90);
      g += burst(340, 750, tc, t, { n: 12, r0: 260, r1: 360, c: SNOW, w: 8 });
      s += G(g, { x: xo.x, o: xo.o });
    }
    // 1. a rivet joins two sheets: it drops in, the gun bucks the tail flat
    if (t > L[1] - .15 && t < L[2] + .35) {
      const xo = exitOf(t, L[2]), e = out(lin(t, L[1] - .15, L[1] + .3));
      const tr = S('remache'), tch = S('chapas'), ta = S('aplasta'), tq = S('queda'), tf = S('fijo');
      const drop = io(lin(t, tr - .15, S('une') + .05));
      const buck = io(lin(t, ta - .05, tq));
      const hitting = t > ta - .1 && t < tq;
      const jig = hitting ? 6 * Math.abs(Math.sin((t - ta) * 34)) : 0;
      const gIn = out(lin(t, S('se') - .3, ta - .08)), gOut = inn(lin(t, tf - .1, tf + .3));
      let loc = sheets(-270, 270, [0], { flash: lin(t, tch - .1, tch + .1) * (1 - lin(t, tch + .45, tch + .8)) });
      loc += G(rivet({ buck }), { y: mix(-330, 0, drop), r: mix(-25, 0, drop) });
      const barIn = out(lin(t, S('se') - .2, ta - .1));
      loc += G(bar(), { y: mix(70 + 30 * buck, 70 + 30 * buck, 1) + 4 + 300 * (1 - barIn) + 300 * gOut, o: barIn * (1 - gOut) });
      if (gIn > 0) loc += G(gun(), { y: -32 - jig - 420 * (1 - gIn) - 420 * gOut, o: 1 - gOut });
      if (hitting) for (let i = 0; i < 6; i++) { const a = 200 + i * 28, ph = ((t - ta) * 5 + i * .3) % 1; loc += P(pts([polar(0, -16, 60 + 30 * ph, a), polar(0, -16, 84 + 30 * ph, a)]), RED, 6, 'none', `opacity="${r2(1 - ph)}"`); }
      let g = G(loc, { x: 540, y: 700, s: 1.6 });
      const ck = lin(t, tf - .05, tf + .25);
      if (ck > 0) g += check(860, 520, 150, ck);
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 2. most rivets go in as they come, straight from the box
    if (t > L[2] - .15 && t < L[3] + .35) {
      const xo = exitOf(t, L[3]), e = out(lin(t, L[2] - .15, L[2] + .3));
      const tp = S('pone'), tt = S('tal'), tcu = S('cual'), tcj = S('caja');
      const holes = [600, 750, 900], PY = 800, BX = [230, 900];
      let g = G(sheets(510, 1000, holes), { y: PY });
      const cjB = 1 + .1 * back(lin(t, tcj - .06, tcj + .2)) - .1 * lin(t, tcj + .2, tcj + .5);
      let bx = '';
      for (let i = 0; i < 5; i++) if (!(i < 3 && t > tp - .1 + i * .22)) bx += G(rivet({}), { x: -110 + i * 55, y: -146, s: .7, r: -10 + 5 * i });
      g += about(G(bx + box(), { x: BX[0], y: BX[1] }), BX[0], BX[1] + 60, { s: cjB });
      holes.forEach((hx, i) => {
        const a = tp - .1 + i * .22, u = io(lin(t, a, a + .45));
        if (u <= 0) return;
        const x = mix(BX[0] - 55 + 55 * i, hx, u), y = mix(BX[1] - 150, PY, u) - 300 * 4 * u * (1 - u);
        const bk = io(lin(t, a + .45, a + .6));
        g += G(rivet({ buck: bk }), { x, y, r: (1 - u) * 300 });
        const ck = lin(t, tcu - .1 + i * .08, tcu + .2 + i * .08);
        if (ck > 0) g += check(hx, PY - 110, 70, ck, RED, 12);
      });
      const lb = back(lin(t, tt - .08, tt + .2));
      if (lb > 0) g += G(tx('TAL CUAL', 'title', 86, INK, 0, 0, 'middle'), { x: 755, y: 560, s: lb });
      const ring = lin(t, tcj - .1, tcj + .25);
      if (ring > 0) g += drawPoly(arc(BX[0], BX[1] - 40, 210, -90, 270, 50).map(([x, y]) => [x, BX[1] - 40 + (y - BX[1] + 40) * .75]), ring, RED, 9);
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 3. re-hook: the strongest rivets have a problem
    if (t > L[3] - .15 && t < L[4] + .35) {
      const xo = exitOf(t, L[3 + 1]), tm = S('más'), tf = S('fuertes'), tpr = S('problema');
      let g = '';
      const dim = 1 - .5 * lin(t, tf - .1, tf + .2);
      for (let i = 0; i < 3; i++) g += G(rivet({}), { x: 150 + i * 95, y: 860, s: .95, o: out(lin(t, L[3] - .15 + i * .06, L[3] + .15 + i * .06)) * dim });
      const big = back(lin(t, tm - .15, tm + .15)), shake = t > tpr ? 7 * Math.sin((t - tpr) * 46) * (1 - lin(t, tpr + .2, tpr + .6)) : 0;
      if (big > 0) {
        const glow = lin(t, tf - .1, tf + .2);
        let r = '';
        if (glow > 0) r += G(P('M-38 0Q-38 -32 0 -32Q38 -32 38 0Z', RED, 20, 'none') + P('M-13 0L-13 96L13 96L13 0', RED, 20), { o: glow * .55 });
        r += rivet({ hard: .15 });
        g += G(r, { x: 600 + shake, y: 590, s: 2.6 * Math.max(.01, big) });
      }
      const lb = back(lin(t, tf - .05, tf + .2));
      if (lb > 0) g += G(tx('FUERTE', 'title', 80, RED, 0, 0, 'middle'), { x: 600, y: 1000, s: lb });
      const w = lin(t, tpr - .08, tpr + .2);
      if (w > 0) g += G(warn(w), { x: 880, y: 470, r: 4 * Math.sin((t - tpr) * 6) });
      g += burst(880, 470, tpr, t, { n: 10, r0: 110, r1: 170, c: RED, w: 8 });
      s += G(g, { x: xo.x, o: xo.o });
    }
    // 4. heat treatment: oven, glowing rivet, slides out soft
    if (t > L[4] - .15 && t < L[5] + .35) {
      const xo = exitOf(t, L[5]), e = out(lin(t, L[4] - .15, L[4] + .3));
      const tc = S('calor'), te = S('están'), tb = S('blandos');
      const glow = lin(t, S('tratados') - .1, tc + .2) * (1 - .35 * lin(t, te, tb + .4));
      let g = oven(100, 470, 460, 470, lin(t, S('tratados') - .1, tc + .2));
      g += heat(330, 470, t, lin(t, tc - .2, tc + .1) * (1 - lin(t, tb, tb + .5)));
      g += drawPoly([[560, 1000], [1010, 1000]], out(lin(t, L[4], L[4] + .4)), LIGHT, 8);
      const slide = io(lin(t, te - .25, tb - .05)), rx = mix(330, 790, slide), ry = mix(690 + 134, 1000, slide) - 134 - 80 * Math.sin(Math.PI * slide);
      const sq = lin(t, tb - .05, tb + .7), wob = sq > 0 ? Math.sin(sq * 18) * (1 - sq) : 0, squash = sq > 0 ? .22 * Math.min(1, sq * 5) : 0;
      const rs = mix(1.4, 2, slide), rv = G(rivet({ hot: glow }), { s: rs }), rb = 96 * rs;
      g += `<g transform="translate(${r2(rx)} ${r2(ry + 134 - (rb - 134) * 0 )}) scale(${r2(1 + squash + .1 * wob)} ${r2(1 - squash - .1 * wob)}) translate(0 ${r2(-rb)})">${rv}</g>`;
      const lb = back(lin(t, tb - .02, tb + .25));
      if (lb > 0) g += G(tx('BLANDO', 'title', 90, RED, 0, 0, 'middle'), { x: 790, y: 650, s: lb, r: 3 * Math.sin((t - tb) * 8) });
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 5. it hardens by itself at room temperature: stopwatch races, bar fills to DURO
    if (t > L[5] - .15 && t < L[6] + .35) {
      const xo = exitOf(t, L[6]), e = out(lin(t, L[5] - .15, L[5] + .3));
      const ten = S('endurecen'), tso = S('solos'), tte = S('temperatura'), tam = S('ambiente');
      const hard = io(lin(t, ten - .15, tam + .35));
      let g = G(rivet({ hard }), { x: 330, y: 610, s: 2.4 });
      g += hardBar(150, 520, 1010, hard);
      const swP = back(lin(t, L[5] - .1, L[5] + .2)), bumpS = 1 + .08 * back(lin(t, tso - .05, tso + .2)) - .08 * lin(t, tso + .2, tso + .5);
      g += G(stopwatch(120, -90 + 900 * Math.max(0, t - L[5])), { x: 790, y: 560, s: swP * bumpS });
      const th = back(lin(t, tte - .1, tte + .2));
      if (th > 0) g += G(thermo(.5 + .03 * Math.sin(t * 3)), { x: 860, y: 950, s: .8 * th });
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 6. a hard rivet is bucked: its tail cracks
    if (t > L[6] - .15 && t < L[7] + .35) {
      const xo = exitOf(t, L[7]), e = out(lin(t, L[6] - .15, L[6] + .3));
      const tdu = S('duros'), tpu = S('pueden'), tag = S('agrietarse'), trm = S('remacharlos');
      const buck = .85 * io(lin(t, tpu - .1, tag));
      const crack = lin(t, tag - .05, tag + .35);
      const hitting = t > tpu - .15 && t < tag + .05;
      const jig = hitting ? 6 * Math.abs(Math.sin((t - tpu) * 34)) : 0;
      const gIn = out(lin(t, L[6] - .1, tpu - .15)), gOut = inn(lin(t, tag + .1, tag + .45));
      const shake = crack > 0 && crack < 1 ? 5 * Math.sin(t * 80) : 0;
      let loc = sheets(-270, 270, [0]);
      loc += G(rivet({ hard: 1, buck, crack }), { x: shake });
      loc += G(bar(), { y: 70 + 30 * buck + 4 });
      if (gIn > 0 && gOut < 1) loc += G(gun(), { y: -32 - jig - 420 * (1 - gIn) - 420 * gOut, o: 1 - gOut });
      if (hitting) for (let i = 0; i < 6; i++) { const a = 200 + i * 28, ph = ((t - tpu) * 5 + i * .3) % 1; loc += P(pts([polar(0, -16, 60 + 30 * ph, a), polar(0, -16, 84 + 30 * ph, a)]), RED, 6, 'none', `opacity="${r2(1 - ph)}"`); }
      const dark = back(lin(t, tdu - .1, tdu + .2));
      let g = G(loc, { x: 420, y: 620, s: 1.6 });
      if (dark > 0 && t < tpu) g += G(tx('DURO', 'title', 70, INK, 0, 0, 'middle'), { x: 420, y: 430, s: dark });
      const mg = lin(t, tag + .05, tag + .4);
      if (mg > 0) {
        const tailY = 620 + (70 + 30 * buck) * 1.6 + 14 * 1.6;
        const inner = G(rivet({ hard: 1, buck, crack: 1 }), { y: -(70 + 30 * buck + 14) * 4.2, s: 4.2 });
        g += magnifier(820, 900, 150, inner, mg, [460, tailY]);
      }
      g += burst(420, 620 + 115 * 1.6, tag, t, { n: 10, r0: 60, r1: 130, c: RED, w: 8 });
      const cx = lin(t, trm - .1, trm + .25);
      if (cx > 0) g += cross(860, 520, 170, cx);
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 7–9. the freezer comes back: the cold freezes the stopwatch; then a rivet comes out and is driven fast
    if (t > L[7] - .15) {
      const e = out(lin(t, L[7] - .15, L[7] + .3));
      const tfr = S('frío'), tfe = S('frena'), tco = S('congelador', 2), tsa = S('sacarlos'), tpo = S('ponerlos'), ten = S('enseguida'), tsi = S('Sigue');
      const close = io(lin(t, tco - .1, tco + .3)), reopen = io(lin(t, tsa - .25, tsa + .1));
      const open = .9 * (1 - close) + .9 * reopen;
      const taken = t > tsa - .05;
      const inside = tray(235, 853, 4, 54, .66, { skip: taken ? 3 : -1 }) + tray(235, 660, 3, 64, .56);
      const badge = 1 + .6 * back(lin(t, tco + .15, tco + .4)) - .6 * lin(t, tco + .5, tco + .9);
      let g = freezer(80, 400, 310, 700, { open, inside, badge });
      g += puffs(410, 950, t, (1 - close) + reopen);
      // the stopwatch and the hardness bar (line 7), frozen by the cold blast
      const outW = inn(lin(t, L[8] - .15, L[8] + .2));
      if (outW < 1) {
        const ice = out(lin(t, tfr + .05, tfe + .35));
        const ang = watchAngle(t, L[7] - .2, tfr + .1, tfe + .35, 900);
        const pop = back(lin(t, L[7] - .1, L[7] + .2)), hit = 1 + .08 * back(lin(t, tfe - .05, tfe + .2)) - .08 * lin(t, tfe + .2, tfe + .5);
        let w = G(stopwatch(100, ang, { ice }), { x: 628, y: 520, s: pop * hit });
        const hb = Math.min(.2, .2 * lin(t, L[7] - .1, tfe + .35));
        w += G(hardBar(522, 734, 760, hb), { o: pop });
        for (let i = 0; i < 9; i++) { // cold blast from the freezer to the stopwatch
          const a = tfr - .1 + i * .05, u = lin(t, a, a + .55);
          if (u > 0 && u < 1) w += flake(mix(400, 628 + 140 * (hash(i) - .5), out(u)), mix(760 + 260 * (hash(i + 2) - .5), 520 + 140 * (hash(i + 4) - .5), out(u)), 16 + 12 * hash(i + 5), 1 - u * u, t * 120 + i * 30);
        }
        w += burst(628, 520, tfe, t, { n: 12, r0: 130, r1: 190, c: SNOW, w: 9 });
        g += G(w, { x: 700 * outW, o: 1 - outW });
      }
      // the door closes on the rivets: snow badge + sparkles
      g += burst(235, 510, tco + .15, t, { n: 12, r0: 80, r1: 150, c: RED, w: 9 });
      // line 9: a rivet out of the freezer, the stopwatch runs, driven at once
      if (t > tsa - .3) {
        const PX = 820, PY = 900, ts0 = S('hay');
        const ent = out(lin(t, tsa - .3, tsa + .1));
        let h = G(sheets(600, 1010, [PX]), { y: PY, o: ent });
        const fly = io(lin(t, tsa - .05, tpo - .05));
        const fx = mix(340, PX, fly), fy = mix(830, PY, fly) - 260 * 4 * fly * (1 - fly);
        const bk = io(lin(t, tpo, ten - .05));
        const hitting = t > tpo - .05 && t < ten - .05, jig = hitting ? 5 * Math.abs(Math.sin((t - tpo) * 34)) : 0;
        h += G(rivet({ buck: bk }), { x: fx, y: fy, r: (1 - fly) * -260 });
        const gIn = out(lin(t, S('que', 2) - .1, tpo - .08)), gOut = inn(lin(t, ten + .05, ten + .4));
        if (gIn > 0 && gOut < 1) h += G(gun(), { x: PX, y: PY - 32 - jig - 420 * (1 - gIn) - 420 * gOut, o: 1 - gOut });
        h += G(bar(), { x: PX, y: PY + 74 + 30 * bk + 300 * (1 - gIn) + 300 * gOut, o: gIn * (1 - gOut) });
        const sw = back(lin(t, ts0 - .2, ts0 + .1)), run = Math.max(0, Math.min(t, ten) - ts0) * 120;
        if (sw > 0) h += G(stopwatch(90, -90 + run, { sweep: run }), { x: 820, y: 480, s: sw });
        const ck = lin(t, ten - .02, ten + .3);
        if (ck > 0) h += check(PX + 10, PY - 170, 120, ck);
        for (const [x, y, d] of [[620, 360, 0], [990, 640, .14], [640, 700, .28], [180, 330, .42], [980, 1110, .56]]) { const k = lin(t, tsi + d, tsi + d + .3); if (k > 0) h += star(x, y, 26 * back(k) * (1 + .22 * Math.sin((t - tsi - d) * 7)), 1); }
        g += h;
      }
      s += G(g, { x: 900 * (1 - e), o: e });
    }
    return s;
  }

  return {
    titles: [
      { time: 0, parts: [['¿REMACHES', 'ink'], ['CONGELADOS?', 'red']] },
      { at: 'remache', offset: -.2, parts: [['UNE', 'ink'], ['CHAPAS', 'red']] },
      { at: 'mayoría', offset: -.2, parts: [['TAL', 'ink'], ['CUAL', 'red']] },
      { at: 'Pero', offset: -.1, parts: [['OJO', 'red']] },
      { at: 'tratados', offset: -.2, parts: [['CON', 'ink'], ['CALOR', 'red']] },
      { at: 'endurecen', offset: -.2, parts: [['SE', 'ink'], ['ENDURECEN', 'red']] },
      { at: 'duros', offset: -.2, parts: [['DURO', 'ink'], ['SE AGRIETA', 'red']] },
      { at: 'frío', offset: -.1, parts: [['EL FRÍO', 'ink'], ['LOS FRENA', 'red']] },
      { at: 'sacarlos', offset: -.2, parts: [['FUERA,', 'ink'], ['ENSEGUIDA', 'red']] },
      { at: 'Sigue', offset: -.1, parts: [['MAÑANA,', 'ink'], ['OTRO DATO', 'red']] }
    ],
    keys: ['congelador', 'aplasta', 'tal', 'problema', 'blandos', 'solos', 'agrietarse', 'frío', 'enseguida'],
    punch: ['congelador', 'aplasta', 'fuertes', 'blandos', 'endurecen', 'agrietarse', 'frena', { at: 'congelador', n: 2 }],
    gestures: [
      { at: 'congelador', kind: 'wow' }, { at: 'aplasta', kind: 'point' }, { at: 'problema', kind: 'stop' },
      { at: 'blandos', kind: 'palms' }, { at: 'frena', kind: 'point' }, { at: 'Sigue', kind: 'point' }
    ],
    moves: [
      { at: 'frío', offset: -.35, to: { x: 905, y: 1180, s: .6, pose: 'stand' } },
      { at: 'Al', n: 3, offset: -.25, to: 'corner' }
    ],
    sfx: [
      { time: 0, sound: 'whoosh-soft', gain: -15 }, { time: .05, sound: 'air-short', gain: -17 }, { time: .1, sound: 'pop', gain: -13 },
      { at: 'remaches', sound: 'tick', gain: -15 }, { at: 'congelador', sound: 'pop2', gain: -12 }, { at: 'congelador', offset: .05, sound: 'sparkle', gain: -17 },
      { at: 'Un', offset: -.1, sound: 'whoosh', gain: -14 }, { at: 'une', sound: 'metal-click', gain: -13 }, { at: 'chapas', sound: 'tick2', gain: -16 },
      { at: 'aplasta', sound: 'metal-hit', gain: -13 }, { at: 'aplasta', offset: .14, sound: 'metal-hit', gain: -15 }, { at: 'aplasta', offset: .28, sound: 'metal-hit', gain: -15 }, { at: 'fijo', sound: 'confirm2', gain: -14 },
      { at: 'La', offset: -.1, sound: 'whoosh-soft', gain: -15 }, { at: 'pone', sound: 'pop', gain: -15 }, { at: 'pone', offset: .22, sound: 'pop2', gain: -15 }, { at: 'pone', offset: .44, sound: 'pop', gain: -15 },
      { at: 'tal', sound: 'tick', gain: -15 }, { at: 'cual', sound: 'confirm', gain: -15 }, { at: 'caja', sound: 'thud', gain: -14 },
      { at: 'Pero', offset: -.12, sound: 'whoosh-drop', gain: -12 }, { at: 'más', sound: 'pop', gain: -12 }, { at: 'fuertes', sound: 'metal-heavy', gain: -14 }, { at: 'problema', sound: 'error', gain: -13 },
      { at: 'Recién', n: 2, offset: -.1, sound: 'whoosh', gain: -14 }, { at: 'calor', sound: 'air-long', gain: -16 }, { at: 'están', sound: 'whoosh-short', gain: -15 }, { at: 'blandos', sound: 'bubble', gain: -12 },
      { at: 'pero', n: 2, offset: -.1, sound: 'whoosh-soft', gain: -15 }, { at: 'endurecen', sound: 'tick', gain: -14 }, { at: 'solos', sound: 'tick2', gain: -14 }, { at: 'temperatura', sound: 'pop2', gain: -15 }, { at: 'ambiente', sound: 'tick3', gain: -14 },
      { at: 'Y', n: 2, offset: -.1, sound: 'whoosh', gain: -14 }, { at: 'pueden', sound: 'metal-hit', gain: -13 }, { at: 'pueden', offset: .14, sound: 'metal-hit', gain: -14 }, { at: 'agrietarse', sound: 'crack', gain: -10 }, { at: 'remacharlos', sound: 'hit', gain: -12 },
      { at: 'El', n: 2, offset: -.1, sound: 'whoosh-soft', gain: -15 }, { at: 'frío', sound: 'air-long', gain: -13 }, { at: 'frena', sound: 'confirm', gain: -11 }, { at: 'frena', offset: .05, sound: 'sparkle', gain: -14 },
      { at: 'congelador', n: 2, offset: .1, sound: 'metal-latch', gain: -12 }, { at: 'congelador', n: 2, offset: .2, sound: 'sparkle', gain: -15 },
      { at: 'sacarlos', offset: -.2, sound: 'metal-latch', gain: -14 }, { at: 'sacarlos', sound: 'whoosh-short', gain: -14 }, { at: 'hay', sound: 'tick', gain: -15 },
      { at: 'ponerlos', sound: 'metal-hit', gain: -14 }, { at: 'ponerlos', offset: .14, sound: 'metal-hit', gain: -15 }, { at: 'enseguida', sound: 'confirm2', gain: -12 },
      { at: 'Sigue', sound: 'sparkle', gain: -13 }
    ],
    tail: .7,
    scene
  };
};
