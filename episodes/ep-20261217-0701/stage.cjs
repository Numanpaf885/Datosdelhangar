'use strict';
/* "Tu avión tiene una cita en el hangar. ¿Cada cuánto?" — the A check.
 * Relay: a plane rolls toward a closed hangar, a calendar card with a big red "?" →
 * daytime: someone walks around the plane with a flashlight (dashed loop, ✓) →
 * night falls, the hangar doors open, badge "A", the plane rolls in →
 * inside: zones ringed one by one (✓), a red pending tag on the engine is fixed with a wrench (tag → ✓) →
 * re-hook (EL TRUCO): three dials pop (hours, take-offs, months) →
 * labels on each word; the needles race; one hits the red zone first (burst) →
 * payoff: the calendar card again, the "?" flips off: 3–4 MESES; a year strip gets a red ring every 3–4 months. */
module.exports = ({ lib, words, tx }) => {
  const S = (q, n) => words.start(q, n), E = (q, n) => words.end(q, n);
  const { G, P, pts, circle, rect, lin, out, inn, io, back, clamp, mix, polar, drawPoly, arc, check, star, burst, r2, arrow } = lib;
  const { INK, RED, WHITE, GRAY, LIGHT, DARK, NAVY } = lib;
  const LAMP = '#F6E3A1', WARM = '#F3EAD3', FLOOR = '#CFC6B8', BEAM = '#FFF2B0';
  const L = Array.from({ length: 8 }, (_, i) => words.list.find(w => w.line === i).start);
  const exitOf = (t, a) => { const u = lin(t, a - .08, a + .3); return { x: -1100 * inn(u), o: 1 - u }; };

  /* ---------------- drawings ---------------- */
  // hangar, side view: ground at gy, from x0 to x1; door opening on the left side (doors slide up = open)
  function hangar(x0, x1, gy, h, { open = 0, lit = 0 } = {}) {
    const top = gy - h, dx0 = x0 + 40, dx1 = x1 - 40, dh = h * .62;
    let s = P(`M${x0} ${gy}L${x0} ${top + h * .3}Q${(x0 + x1) / 2} ${top - h * .18} ${x1} ${top + h * .3}L${x1} ${gy}Z`, INK, 10, WHITE);
    for (let i = 1; i < 6; i++) { const x = mix(x0, x1, i / 6); s += P(`M${r2(x)} ${r2(top + h * .1 + 30 * Math.abs(i - 3) / 3)}L${r2(x)} ${r2(gy - dh - 20)}`, LIGHT, 5); }
    s += rect(dx0, gy - dh, dx1 - dx0, dh, lit > 0 ? LAMP : DARK, INK, 8, 4);
    if (lit > 0) s += rect(dx0, gy - dh, dx1 - dx0, dh, DARK, 'none', 0, 4).replace('/>', ` opacity="${r2(1 - lit)}"/>`);
    // doors: panels that slide up into the roof
    const dy = dh * io(open), n = 4, pw = (dx1 - dx0) / n;
    if (dy < dh - 2) {
      const id = 'hgd' + Math.round(x0 + gy);
      s += `<defs><clipPath id="${id}"><rect x="${dx0}" y="${gy - dh}" width="${dx1 - dx0}" height="${dh}"/></clipPath></defs><g clip-path="url(#${id})">`;
      for (let i = 0; i < n; i++) s += rect(dx0 + i * pw, gy - dh - dy, pw, dh, '#E4DED5', INK, 6, 0) + P(`M${r2(dx0 + i * pw + pw / 2)} ${r2(gy - dh - dy + 20)}L${r2(dx0 + i * pw + pw / 2)} ${r2(gy - dy - 20)}`, LIGHT, 5);
      s += '</g>';
    }
    return s;
  }
  // calendar card centred at (0,0), 300×320; content: '?' (with wobble) or the answer
  function calCard(t, { q = 1, ans = 0, tq = 0 } = {}) {
    let s = rect(-150, -150, 300, 320, WHITE, INK, 10, 16) + rect(-150, -150, 300, 76, RED, INK, 10, 16) + rect(-145, -96, 290, 24, RED, 'none', 0, 0);
    for (const x of [-80, 80]) s += rect(x - 9, -176, 18, 50, LIGHT, INK, 6, 8);
    if (ans <= 0) for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) s += circle(-104 + c * 52, -32 + r * 50, 9, LIGHT, 'none', 0);
    if (q > 0) s += G(tx('?', 'title', 230, RED, 0, 80, 'middle'), { y: 20, s: q * (1 + .05 * Math.sin((t - tq) * 8)), r: 6 * Math.sin((t - tq) * 4), o: clamp(q * 1.5) });
    if (ans > 0) s += G(tx('3–4', 'title', 150, RED, 0, 40, 'middle'), { y: 10, s: back(ans) }) + G(tx('MESES', 'title', 64, INK, 0, 0, 'middle'), { y: 130, s: back(clamp(ans * 1.4 - .3)) });
    return s;
  }
  function flashlight(a) { return rect(-34, -11, 48, 22, RED, INK, 5, 6) + rect(12, -15, 16, 30, LIGHT, INK, 5, 4); }
  function beam(hx, hy, tx_, ty_, o) {
    if (o <= 0) return '';
    const a = Math.atan2(ty_ - hy, tx_ - hx), d = Math.hypot(tx_ - hx, ty_ - hy), w = d * .32;
    const p1 = [tx_ + Math.cos(a + Math.PI / 2) * w, ty_ + Math.sin(a + Math.PI / 2) * w], p2 = [tx_ - Math.cos(a + Math.PI / 2) * w, ty_ - Math.sin(a + Math.PI / 2) * w];
    return `<path d="${pts([[hx, hy], p1, p2])}Z" fill="${BEAM}" opacity="${r2(.75 * o)}"/>`;
  }
  function wrench() { return rect(-9, -4, 18, 74, GRAY, INK, 5, 6) + P('M-24 -10Q-24 -34 0 -36Q24 -34 24 -10L10 -4L10 -22L-10 -22L-10 -4Z', INK, 6, GRAY); }
  // a dial: arc gauge with a red zone at the end; icon in the middle
  const A0 = 150, A1 = 390; // degrees (clockwise from +x): from lower-left round to lower-right
  function dial(R, u, icon, { hot = 0 } = {}) {
    let s = circle(0, 0, R + 16, '#E4DED5', INK, 10) + circle(0, 0, R, WHITE, INK, 8);
    s += P(pts(arc(0, 0, R - 26, A1 - 40, A1, 16)), RED, 22);
    for (let i = 0; i <= 8; i++) { const a = mix(A0, A1, i / 8); s += P(pts([polar(0, 0, R - 14, a), polar(0, 0, R - (i % 2 ? 30 : 42), a)]), INK, i % 2 ? 4 : 7); }
    s += icon;
    const a = mix(A0, A1, clamp(u));
    s += P(pts([[0, 0], polar(0, 0, R - 40, a)]), RED, 12) + circle(0, 0, 14, INK, INK, 0);
    if (hot > 0) s += `<circle cx="0" cy="0" r="${R + 30}" fill="none" stroke="${RED}" stroke-width="12" opacity="${r2(hot)}"/>`;
    return s;
  }
  const iconPlane = G(P('M-44 4L36 4Q52 4 54 -4Q52 -12 36 -12L-36 -12L-50 -30L-60 -30L-52 -6Z', INK, 5, WHITE) + P('M-6 -4L-24 14L-12 14L10 -4Z', INK, 4, WHITE), { y: 58, s: .9 });
  const iconTakeoff = G(G(P('M-44 4L36 4Q52 4 54 -4Q52 -12 36 -12L-36 -12L-50 -30L-60 -30L-52 -6Z', INK, 5, WHITE) + P('M-6 -4L-24 14L-12 14L10 -4Z', INK, 4, WHITE), { r: -22 }) + P('M-56 34L56 34', INK, 6), { y: 50, s: .9 });
  const iconCal = G(rect(-34, -28, 68, 60, WHITE, INK, 5, 6) + rect(-34, -28, 68, 18, RED, INK, 5, 6) + P('M-18 10H-6M6 10H18M-18 22H-6', INK, 5), { y: 62 });
  // a small hangar icon for the year strip
  function hIcon(p) { return G(P('M-30 22L-30 -6Q0 -30 30 -6L30 22Z', INK, 5, WHITE) + rect(-18, 2, 36, 20, DARK, INK, 4, 2), { s: back(p) }); }

  /* ---------------- scene ---------------- */
  const GY0 = 1000;
  function scene(t) {
    let s = '';
    // 0. hook: plane rolls toward a closed hangar; calendar card with "?"
    if (t < L[1] + .35) {
      const xo = exitOf(t, L[1]);
      let g = drawPoly([[40, GY0], [1040, GY0]], 1, LIGHT, 6);
      g += hangar(600, 1010, GY0, 420, { open: 0 });
      const roll = out(lin(t, 0, L[1])), px = mix(270, 350, roll);
      g += G(lib.plane(), { x: px, y: GY0, s: .85 });
      const tc = S('cita'), pc = back(lin(t, tc - .12, tc + .2));
      const ring = lin(t, S('hangar') - .1, S('hangar') + .3);
      if (ring > 0) g += drawPoly(arc(805, 870, 150, -90, 270, 50), ring, RED, 9);
      const tq = S('cuánto'), qq = 1 + .35 * back(lin(t, tq - .1, tq + .2)) - .35 * (t < tq - .1 ? 1 : 0);
      g += G(calCard(t, { q: qq, tq }), { x: 290, y: 560, s: (1.02 + .14 * pc) * (.92 + .08 * out(lin(t, 0, .3))), r: -4 + 3 * Math.sin(t * 2.2) });
      s += G(g, { x: xo.x, o: xo.o });
    }
    // 1. every day: someone walks around the plane with a flashlight
    if (t > L[1] - .15 && t < L[2] + .35) {
      const xo = exitOf(t, L[2]), e = out(lin(t, L[1] - .15, L[1] + .3)), td = S('día'), tv = S('vuelta'), tm = S('mira');
      let g = drawPoly([[40, GY0], [1040, GY0]], 1, LIGHT, 6);
      const sun = out(lin(t, td - .2, td + .4));
      if (sun > 0) { g += circle(170, mix(560, 420, sun), 58, '#F6C343', INK, 8); for (let i = 0; i < 8; i++) { const a = i * 45 + 20 * t; g += P(pts([polar(170, mix(560, 420, sun), 76, a), polar(170, mix(560, 420, sun), 100, a)]), '#E0A21A', 8, 'none', `opacity="${r2(sun)}"`); } }
      g += G(lib.plane(), { x: 560, y: GY0 - 20, s: 1.45 });
      const loop = lin(t, tv - .3, tm);
      if (loop > 0) g += drawPoly(arc(560, 870, 430, 200, 200 + 330 * 1, 60).map(([x, y]) => [x, 870 + (y - 870) * .42]), loop, RED, 7, 'stroke-dasharray="18 14"');
      const walk = io(lin(t, L[1] + .1, tm - .05)), wx = mix(150, 700, walk), feet = 1140;
      const target = t < tm - .05 ? [wx + 150, 960] : [mix(wx + 150, 640, out(lin(t, tm - .05, tm + .2))), mix(960, 940, out(lin(t, tm - .05, tm + .2)))];
      const hand = [wx + 70, 1000];
      const a = lib.actor({ x: wx, feetY: feet, s: .8, hand, walk: walk > 0 && walk < 1 ? 1 : 0, step: t * 11, look: .8, mouth: t > tm ? 'o' : 'smile' });
      g += beam(a.hand[0] + 20, a.hand[1] - 6, target[0], target[1], lin(t, L[1] + .1, L[1] + .4));
      g += a.svg + G(flashlight(), { x: a.hand[0], y: a.hand[1], r: Math.atan2(target[1] - a.hand[1], target[0] - a.hand[0]) * 180 / Math.PI });
      const ck = lin(t, tm, tm + .3);
      if (ck > 0) g += check(700, 760, 120, ck);
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 2. night: the hangar opens, badge "A", the plane rolls in
    if (t > L[2] - .15 && t < L[3] + .35) {
      const xo = exitOf(t, L[3]), e = out(lin(t, L[2] - .15, L[2] + .3)), to = S('otra'), tA = S('A'), tn = S('noche'), th = S('hangar', 2);
      const night = lin(t, L[2] - .1, tn + .1);
      let g = rect(40, 300, 1000, 890, NAVY, 'none', 0, 0).replace('/>', ` opacity="${r2(.92 * night)}"/>`);
      const moon = back(lin(t, tn - .15, tn + .2));
      if (moon > 0) g += G(circle(0, 0, 50, '#F4EBC9', INK, 6) + circle(26, -14, 44, NAVY, 'none', 0), { x: 900, y: 400, s: moon });
      for (let i = 0; i < 7; i++) { const st = lin(t, tn + i * .06, tn + .25 + i * .06); if (st > 0) g += star(120 + i * 120 + 30 * Math.sin(i * 7), 360 + 60 * ((i * 37) % 3), 13 * (.8 + .2 * Math.sin(t * 6 + i)), st, '#F4EBC9'); }
      g += drawPoly([[40, 1060], [1040, 1060]], 1, night > .5 ? '#56607A' : LIGHT, 6);
      g += hangar(420, 1020, 1060, 470, { open: lin(t, to - .1, tA - .05), lit: lin(t, to, tA + .1) });
      const roll = io(lin(t, th - .6, th + .5)), px = mix(250, 720, roll);
      g += G(lib.plane(), { x: px, y: 1060, s: .82 });
      const pa = back(lin(t, tA - .1, tA + .18));
      if (pa > 0) g += G(circle(0, 0, 92, RED, INK, 9) + tx('A', 'title', 130, WHITE, 0, 47, 'middle'), { x: 300, y: 520, s: pa * (1 + .04 * Math.sin((t - tA) * 7)) }) + burst(300, 520, tA, t, { n: 10, r0: 110, r1: 170, c: RED, w: 8 });
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 3. inside: zones checked one by one; a pending tag on the engine is fixed
    if (t > L[3] - .15 && t < L[4] + .35) {
      const xo = exitOf(t, L[4]), e = out(lin(t, L[3] - .15, L[3] + .3)), ti = S('inspeccionan'), tz = S('zonas'), tr = S('arreglos'), tp = S('pendientes');
      let g = rect(40, 300, 1000, 890, WARM, 'none', 0, 0);
      for (let i = 0; i < 5; i++) g += P(`M${100 + i * 220} 300L${210 + i * 220} 380L${320 + i * 220} 300`, LIGHT, 6);
      for (let i = 0; i < 4; i++) g += G(P('M-40 0L40 0L24 24L-24 24Z', INK, 5, LAMP) + `<path d="M-24 24L24 24L70 120L-70 120Z" fill="${BEAM}" opacity=".35"/>`, { x: 210 + i * 220, y: 380 });
      g += rect(40, 985, 1000, 205, FLOOR, 'none', 0, 0) + drawPoly([[40, 985], [1040, 985]], 1, GRAY, 6);
      const PO = [535, 985], SC = 1.76, wp = (x, y) => [PO[0] + x * SC, PO[1] + y * SC];
      g += G(lib.plane(), { x: PO[0], y: PO[1], s: SC });
      const zones = [wp(-200, -138), wp(-120, -86), wp(120, -86), wp(250, -72), wp(-60, -25)];
      const t0 = ti - .15, t1 = tz + .15;
      zones.forEach(([x, y], i) => {
        const a = t0 + (t1 - t0) * i / zones.length, p = lin(t, a, a + .3);
        if (p > 0) g += drawPoly(arc(x, y, 46, -90, 270, 30), p, RED, 7, 'stroke-dasharray="12 9"') + check(x + 46, y - 52, 46, lin(t, a + .2, a + .45), RED, 10);
      });
      // the pending tag hangs from the engine; the technician fixes it
      const eng = wp(9, -34), tagP = back(lin(t, tz, tz + .25)), fixed = lin(t, tp - .05, tp + .2);
      const wi = out(lin(t, tz - .2, tr - .1)), ax = mix(1180, 770, wi);
      const tgt = [eng[0] + 78 + 10 * Math.sin((t - tr) * 18) * (t > tr && t < tp ? 1 : 0), eng[1] + 6];
      const reach = io(lin(t, tr - .35, tr - .05));
      const handT = [mix(ax - 40, tgt[0], reach), mix(1010, tgt[1], reach)];
      if (tagP > 0) {
        const tag = fixed < .5 ? rect(-34, 0, 68, 80, RED, INK, 6, 8) + tx('!', 'title', 64, WHITE, 0, 64, 'middle') : rect(-34, 0, 68, 80, WHITE, INK, 6, 8) + check(0, 40, 44, 1, RED, 9);
        g += P(`M${eng[0] - 10} ${eng[1] + 14}L${eng[0] - 10} ${eng[1] + 40}`, INK, 4) + G(tag, { x: eng[0] - 10, y: eng[1] + 40, s: fixed > 0 && fixed < 1 ? Math.abs(Math.cos(fixed * Math.PI)) * tagP + .02 : tagP, r: 4 * Math.sin(t * 3) });
        g += burst(eng[0] - 10, eng[1] + 80, tp + .05, t, { n: 9, r0: 60, r1: 110, c: RED, w: 7 });
      }
      if (wi > 0) {
        const a = lib.actor({ x: ax, feetY: 1160, s: .9, hand: handT, walk: wi < 1 ? 1 : 0, step: t * 11, look: -.8, mouth: t > tp ? 'o' : 'smile' });
        g += a.svg + G(wrench(), { x: a.hand[0], y: a.hand[1], r: -70 });
      }
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 4–5. re-hook: three dials; then they race, one hits the red zone first
    const D3 = [[230, 640, iconPlane, 'HORAS'], [540, 640, iconTakeoff, 'DESPEGUES'], [850, 640, iconCal, 'MESES']];
    if (t > L[4] - .15 && t < L[6] + .35) {
      const xo = exitOf(t, L[6]), tt = S('tres'), tr = S('relojes'), tm = S('manda'), ta = S('antes');
      let g = '';
      const race = lin(t, tm - .1, ta + .05), speeds = [1, .78, .62];
      D3.forEach(([x, y, icon, lab], i) => {
        const ta0 = S('aquí') - .1, p = back(lin(t, ta0 + i * .14, ta0 + .3 + i * .14)) * (1 + .12 * Math.sin(Math.PI * lin(t, tt - .1 + i * .12, tt + .2 + i * .12)));
        if (p <= 0) return;
        const spin = t < tr + .5 ? .5 + .45 * Math.sin((t - tt) * (5 + i)) * lin(t, tr - .2, tr + .1) : 0;
        const u = t < tm - .1 ? (t < tr + .5 ? spin : .05) : mix(.05, .92 * speeds[i] + (i === 0 ? .08 : 0), io(race));
        const hot = i === 0 ? lin(t, ta - .05, ta + .15) : 0;
        g += G(dial(118, u, icon, { hot }), { x, y, s: p * (hot > 0 ? 1 + .08 * back(lin(t, ta - .05, ta + .25)) - .08 * lin(t, ta + .25, ta + .6) : 1) });
        const words3 = ['Horas', 'despegues', 'meses'], lp = back(lin(t, S(words3[i]) - .1, S(words3[i]) + .2));
        if (lp > 0) g += G(tx(lab, 'title', lab.length > 6 ? 54 : 60, i === 0 && hot > .5 ? RED : INK, 0, 0, 'middle'), { x, y: y + 200, s: lp });
        if (t < tm - .1) { const qp = lin(t, S('truco') - .05, S('truco') + .25) * (1 - lin(t, tm - .3, tm - .1)); if (qp > 0) g += G(tx('?', 'title', 90, RED, 0, 30, 'middle'), { x: x + 98, y: y - 120, s: back(qp) }); }
      });
      g += burst(230, 640, ta, t, { n: 12, r0: 150, r1: 230, c: RED, w: 9 });
      const fl = lin(t, ta + .05, ta + .35);
      if (fl > 0) g += G(arrow(230, 890, 230, 1000, fl, RED, 10) + G(hIcon(lin(t, ta + .25, ta + .5)), { x: 230, y: 1070, s: 1.7 }), { o: 1 - lin(t, L[6] - .3, L[6]) });
      s += G(g, { x: xo.x, o: xo.o });
    }
    // 6–7. payoff: the calendar card again; "?" flips off: 3–4 MESES; a year strip with a ring every 3–4 months
    if (t > L[6] - .15) {
      const e = out(lin(t, L[6] - .15, L[6] + .3)), t3 = S('3'), tme = S('meses', 2);
      const flip = lin(t, t3 - .15, t3 + .1), q = 1 - flip, ans = lin(t, t3 - .02, t3 + .3);
      let g = G(calCard(t, { q: Math.max(0, q), ans, tq: L[6] }), { x: 330, y: 560, s: 1.25 * (1 + .05 * back(lin(t, t3, t3 + .3)) - .05 * lin(t, t3 + .3, t3 + .6)), r: -2 + 1.5 * Math.sin(t * 1.8) });
      g += burst(330, 560, t3 + .05, t, { n: 12, r0: 230, r1: 320, c: RED, w: 9 });
      // year strip: 12 months, a hangar visit every 3–4 months
      const x0 = 90, cw = 50, y0 = 1000, sp = lin(t, S('típico') - .2, S('típico') + .4);
      for (let i = 0; i < 12; i++) { const p = clamp(sp * 12 - i); if (p > 0) g += G(rect(-22, -24, 44, 48, WHITE, INK, 5, 6), { x: x0 + i * cw + cw / 2, y: y0, s: back(p) }); }
      [3, 6, 10].forEach((m, k) => {
        const a = tme - .05 + k * .2, p = lin(t, a, a + .3), cx = x0 + m * cw + cw / 2;
        if (p > 0) g += drawPoly(arc(cx, y0, 34, -90, 270, 30), p, RED, 7) + G(hIcon(p), { x: cx, y: y0 - 76 });
      });
      const ts = S('Sigue');
      for (const [x, y, d] of [[130, 360, 0], [560, 400, .14], [600, 760, .28], [110, 800, .42], [420, 1110, .56]]) { const k = lin(t, ts + d, ts + d + .3); if (k > 0) g += star(x, y, 26 * back(k) * (1 + .22 * Math.sin((t - ts - d) * 7)), 1); }
      s += G(g, { x: 900 * (1 - e), o: e });
    }
    return s;
  }

  return {
    titles: [
      { time: 0, parts: [['¿CADA', 'ink'], ['CUÁNTO?', 'red']] },
      { at: 'día', offset: -.35, parts: [['CADA', 'ink'], ['DÍA', 'red']] },
      { at: 'otra', offset: -.1, parts: [['LA', 'ink'], ['REVISIÓN A', 'red']] },
      { at: 'técnicos', offset: -.2, parts: [['MIRAR Y', 'ink'], ['ARREGLAR', 'red']] },
      { at: 'aquí', offset: -.25, parts: [['EL TRUCO', 'red']] },
      { at: 'manda', offset: -.1, parts: [['MANDA EL', 'ink'], ['PRIMERO', 'red']] },
      { at: '3', offset: -.05, parts: [['CADA', 'ink'], ['3–4 MESES', 'red']] },
      { at: 'Sigue', offset: -.1, parts: [['MAÑANA,', 'ink'], ['OTRO DATO', 'red']] }
    ],
    keys: ['cita', 'día', 'A', 'pendientes', 'truco', 'antes', '3'],
    punch: ['cuánto', 'vuelta', 'A', 'pendientes', 'truco', 'antes', '3'],
    gestures: [
      { at: 'cuánto', kind: 'wow' }, { at: 'día', kind: 'present' }, { at: 'noche', kind: 'point' },
      { at: 'truco', kind: 'up' }, { at: 'antes', kind: 'palms' }, { at: '3', kind: 'point' }, { at: 'Sigue', kind: 'point' }
    ],
    moves: [
      { at: 'En', n: 3, offset: -.3, to: { x: 820, y: 1180, s: .72, pose: 'stand' } },
      { at: 'Sigue', offset: -.2, to: 'corner' }
    ],
    sfx: [
      { time: 0, sound: 'whoosh-soft', gain: -15 }, { time: .05, sound: 'air-short', gain: -18 },
      { at: 'cita', sound: 'pop2', gain: -14 }, { at: 'hangar', sound: 'tick', gain: -15 }, { at: 'cuánto', sound: 'pop', gain: -11 },
      { at: 'día', offset: -.3, sound: 'whoosh', gain: -14 }, { at: 'día', sound: 'sparkle', gain: -18 },
      { at: 'vuelta', offset: -.2, sound: 'step1', gain: -20 }, { at: 'vuelta', offset: .15, sound: 'step2', gain: -20 }, { at: 'mira', sound: 'switch', gain: -15 }, { at: 'mira', offset: .2, sound: 'confirm2', gain: -15 },
      { at: 'Pero', offset: -.15, sound: 'whoosh', gain: -14 }, { at: 'otra', sound: 'metal-latch', gain: -14 }, { at: 'A', sound: 'hit', gain: -11 }, { at: 'noche', sound: 'sparkle', gain: -15 }, { at: 'hangar', n: 2, offset: -.4, sound: 'air-long', gain: -16 },
      { at: 'técnicos', offset: -.2, sound: 'whoosh-soft', gain: -15 }, { at: 'inspeccionan', sound: 'tick', gain: -16 }, { at: 'muchas', sound: 'tick2', gain: -16 }, { at: 'zonas', sound: 'tick3', gain: -16 },
      { at: 'arreglos', sound: 'metal-click', gain: -13 }, { at: 'arreglos', offset: .25, sound: 'metal-click', gain: -14 }, { at: 'pendientes', sound: 'confirm', gain: -13 },
      { at: 'aquí', offset: -.2, sound: 'whoosh-drop', gain: -12 }, { at: 'tres', sound: 'pop', gain: -13 }, { at: 'tres', offset: .12, sound: 'pop2', gain: -14 }, { at: 'tres', offset: .24, sound: 'pop', gain: -14 }, { at: 'relojes', sound: 'tick3', gain: -13 },
      { at: 'Horas', sound: 'tick', gain: -15 }, { at: 'despegues', sound: 'tick2', gain: -15 }, { at: 'meses', sound: 'tick', gain: -15 },
      { at: 'manda', sound: 'whoosh-soft', gain: -15 }, { at: 'antes', sound: 'hit', gain: -11 },
      { at: 'En', n: 3, offset: -.2, sound: 'whoosh', gain: -14 }, { at: '3', offset: -.1, sound: 'page-flip', gain: -12 }, { at: '3', sound: 'confirm', gain: -11 },
      { at: 'meses', n: 2, sound: 'pop', gain: -14 }, { at: 'meses', n: 2, offset: .2, sound: 'pop2', gain: -14 }, { at: 'meses', n: 2, offset: .4, sound: 'pop', gain: -14 },
      { at: 'Sigue', sound: 'sparkle', gain: -12 }
    ],
    tail: .7,
    scene
  };
};
