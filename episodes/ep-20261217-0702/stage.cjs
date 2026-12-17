'use strict';
/* "A este motor le falta aceite. ¿Despega?" — oil consumption and its trend.
 * Relay: engine side view, magnifier on the oil sight glass with the level near MIN, "?" + ¿TÚ QUÉ DICES? →
 * a plane hops between two airports; a big sight gauge drops one step per flight →
 * engine close-up: mist puffs out of the breather (ring) →
 * the engine spins down; a technician lights the sight glass; magnifier shows the level; a stopwatch: shortly after →
 * the oil can tops the gauge up to MAX; a logbook gets one row per day →
 * re-hook (LA CLAVE): the gauge is crossed out; the rows turn into a chart: dots, a trend line, "?" for the next day →
 * 1/2: the next dot lands on the line ✓, no-leak sign, the plane takes off →
 * 2/2: the dot jumps over the red LIMIT line ✗, the plane stays (big red X) and a magnifier finds the leak. */
module.exports = ({ lib, words, tx }) => {
  const S = (q, n) => words.start(q, n), E = (q, n) => words.end(q, n);
  const { G, P, pts, circle, rect, lin, out, inn, io, back, clamp, mix, polar, drawPoly, arc, check, cross, star, burst, r2, arrow, magnifier } = lib;
  const { INK, RED, WHITE, GRAY, LIGHT, DARK } = lib;
  const OIL = '#D9962B', OILD = '#A86A12', MIST = '#9A948C', PANEL = '#EFE8DA';
  const L = Array.from({ length: 9 }, (_, i) => words.list.find(w => w.line === i).start);
  const exitOf = (t, a) => { const u = lin(t, a - .08, a + .3); return { x: -1100 * inn(u), o: 1 - u }; };

  /* ---------------- drawings ---------------- */
  // turbofan side view, intake to the left; origin = nacelle centre. glass(level 0..1) on the oil tank at local (153, 35)
  function engineSide(t, { phi = 0, spin = 1, level = .3 } = {}) {
    let s = P('M-80 -112L-40 -185L170 -185L190 -100Z', INK, 7, '#E7E1D8');
    s += P('M230 -52L320 -34L320 34L230 52Z', INK, 7, '#E4DED5') + P('M320 -26Q384 0 320 26Z', INK, 6, LIGHT);
    s += P('M-300 -118Q-318 0 -300 118L120 112Q200 100 230 40L230 -40Q200 -100 120 -112Z', INK, 9, WHITE);
    s += P('M-200 -116L-200 116M40 -113L40 113', LIGHT, 5);
    s += `<ellipse cx="-300" cy="0" rx="28" ry="118" fill="${DARK}" stroke="${INK}" stroke-width="8"/>`;
    for (let i = 0; i < 6; i++) { const a = phi + i * Math.PI / 3, y = 100 * Math.sin(a); if (Math.cos(a) > 0) s += P(`M-318 ${r2(y)}L-284 ${r2(y)}`, '#8C877F', 6, 'none', `opacity="${r2(.4 + .6 * spin)}"`); }
    s += rect(80, -10, 120, 90, PANEL, INK, 6, 14) + P('M100 -10L100 -24L120 -24L120 -10', INK, 5, LIGHT);
    s += rect(140, 0, 26, 70, WHITE, INK, 5, 6);
    const ly = 66 - 62 * clamp(level);
    s += rect(143, ly, 20, 66 - ly, OIL, 'none', 0, 3) + P('M134 12L140 12M134 54L140 54', INK, 4);
    s += P('M200 104L216 150', INK, 12) + P('M200 104L216 150', LIGHT, 5);
    return s;
  }
  const GLASS = [153, 35], VENT = [218, 154];
  // big sight gauge (tube), origin = centre; level 0..1 of the tube; MAX/MIN marks
  const MAXL = .86, MINL = .22;
  function bigGauge(t, level, { h = 480, wob = 1 } = {}) {
    const top = -h / 2, bot = h / 2, ly = bot - 12 - clamp(level) * (h - 24);
    let s = rect(-62, top, 124, h, WHITE, INK, 10, 28);
    const id = 'bg' + Math.round(h);
    s += `<defs><clipPath id="${id}"><rect x="-57" y="${top + 5}" width="114" height="${h - 10}" rx="24"/></clipPath></defs><g clip-path="url(#${id})">`;
    const w = 6 * wob * Math.sin(t * 7);
    s += `<path d="M-70 ${r2(ly + w)}Q0 ${r2(ly - w)} 70 ${r2(ly + w)}L70 ${bot + 10}L-70 ${bot + 10}Z" fill="${OIL}"/>`;
    s += P(`M-30 ${r2(ly + 30)}L-30 ${bot - 30}`, '#F0C070', 10, 'none', 'opacity=".6"') + '</g>';
    for (const [lv, lab] of [[MAXL, 'MAX'], [MINL, 'MIN']]) { const y = bot - 12 - lv * (h - 24); s += P(`M-62 ${r2(y)}L-30 ${r2(y)}M62 ${r2(y)}L84 ${r2(y)}`, INK, 6) + tx(lab, 'title', 44, INK, 94, y + 16, 'start'); }
    return s;
  }
  const gaugeY = (h, level) => h / 2 - 12 - clamp(level) * (h - 24);
  function oilCan() { return P('M-60 -40L40 -40L60 40L-60 40Z', INK, 7, RED) + P('M40 -30L120 -70L126 -60L52 -14', INK, 7, '#E4DED5') + P('M-60 -20Q-110 -20 -110 20Q-110 40 -60 30', INK, 8) + rect(-30, -56, 40, 16, DARK, INK, 5, 4); }
  function plane(k = 1) { return G(lib.plane(), { s: k }); }
  function puff(x, y, u, k = 1) {
    if (u <= 0 || u >= 1) return '';
    return G(circle(0, 0, 22, MIST, 'none', 0) + circle(-16, 10, 16, MIST, 'none', 0) + circle(14, 12, 14, MIST, 'none', 0), { x: x + 50 * u, y: y + 110 * u, s: k * (.5 + 1.4 * u), o: .85 * (1 - u) });
  }
  function stopwatch(p, sweep) {
    let s = circle(0, 0, 70, WHITE, INK, 9) + rect(-14, -98, 28, 22, INK, INK, 0, 4) + P('M-46 -60L-60 -74', INK, 9);
    if (sweep > 0) s += `<path d="M0 0L0 -58A58 58 0 0 1 ${r2(58 * Math.sin(sweep * 1.3))} ${r2(-58 * Math.cos(sweep * 1.3))}Z" fill="${RED}" opacity=".85"/>`;
    s += P(`M0 0L${r2(48 * Math.sin(sweep * 1.3))} ${r2(-48 * Math.cos(sweep * 1.3))}`, INK, 8) + circle(0, 0, 8, INK, INK, 0);
    return G(s, { s: back(p) });
  }
  function noLeak(p) { return G(P('M0 -56Q36 -6 36 20Q36 52 0 52Q-36 52 -36 20Q-36 -6 0 -56Z', INK, 7, OIL) + circle(0, 4, 74, 'none', RED, 10) + P('M-52 56L52 -48', RED, 10), { s: back(p) }); }
  // chart: days along x, oil added up the y axis
  const CH = { x0: 150, x1: 960, y0: 990, y1: 430 };
  const dayX = i => 240 + i * 108;
  const NORMAL = [820, 805, 828, 812, 818, 808];
  function axes(p) { return drawPoly([[CH.x0, CH.y1], [CH.x0, CH.y0], [CH.x1, CH.y0]], p, INK, 9) + (p > .9 ? P(`M${CH.x0 - 16} ${CH.y1 + 26}L${CH.x0} ${CH.y1}L${CH.x0 + 16} ${CH.y1 + 26}M${CH.x1 - 26} ${CH.y0 - 16}L${CH.x1} ${CH.y0}L${CH.x1 - 26} ${CH.y0 + 16}`, INK, 9) : ''); }
  function oilDot(x, y, p, c = OIL) { return p > 0 ? G(circle(0, 0, 20, c, INK, 6), { x, y, s: back(p) }) : ''; }

  /* ---------------- scene ---------------- */
  function scene(t) {
    let s = '';
    // 0. hook: engine, magnifier on the low sight glass, "?" — ¿TÚ QUÉ DICES?
    if (t < L[1] + .35) {
      const xo = exitOf(t, L[1]), tf = S('falta'), td = S('Despega');
      const EC = [520, 560], K = 1.25, phi = -t * (3 + 5 * Math.max(0, 1 - t / 2));
      let g = G(engineSide(t, { phi, spin: 1 - lin(t, 0, 2), level: .25 }), { x: EC[0], y: EC[1], s: K });
      const gw = [EC[0] + GLASS[0] * K, EC[1] + GLASS[1] * K];
      const inner = G(bigGauge(t, .27, { h: 420 }), { y: 10, s: .62 }) + (t > tf - .1 ? drawPoly(arc(0, 10 + gaugeY(420, .27) * .62, 52, -90, 270, 30), lin(t, tf - .1, tf + .25), RED, 8) : '');
      g += magnifier(300, 930, 175, inner, .8 + .2 * out(lin(t, 0, .3)), gw);
      const ar = lin(t, tf - .05, tf + .25);
      if (ar > 0) g += arrow(510, 880, 510, 990, ar, RED, 12);
      const q = back(lin(t, td - .12, td + .16));
      if (q > 0) g += G(tx('?', 'title', 260, RED, 0, 90, 'middle'), { x: 700, y: 900, s: q * (1 + .04 * Math.sin((t - td) * 9)), r: 7 * Math.sin((t - td) * 5) });
      const lab = 1 - lin(t, L[1] - .15, L[1] + .05);
      if (lab > 0) g += G(tx('¿TÚ QUÉ DICES?', 'title', 58, RED, 0, 0, 'middle') + arrow(0, 22, 0, 110, 1, RED, 9), { x: 840, y: 1040, o: lab, s: .96 + .04 * Math.sin(t * 5) });
      s += G(g, { x: xo.x, o: xo.o });
    }
    // 1. it uses a little oil every flight: flights hop, the gauge steps down
    if (t > L[1] - .15 && t < L[2] + .35) {
      const xo = exitOf(t, L[2]), e = out(lin(t, L[1] - .15, L[1] + .3)), tg = S('gasta'), tv = S('vuelo');
      let g = drawPoly([[60, 1010], [680, 1010]], 1, LIGHT, 6);
      for (const x of [120, 620]) g += rect(x - 14, 950, 28, 60, LIGHT, INK, 5, 3) + rect(x - 26, 930, 52, 24, '#9FB3C8', INK, 5, 4);
      const t0 = tg - .3, dur = Math.max(.9, (tv + .4 - t0) / 2), k = Math.floor(Math.max(0, t - t0) / dur), u = clamp((t - t0) / dur - k);
      const flights = Math.min(2, Math.max(0, t - t0) / dur), dir = k % 2 ? -1 : 1, fu = k >= 2 ? 1 : io(u);
      const px = k >= 2 ? 620 : (dir > 0 ? mix(120, 620, fu) : mix(620, 120, fu)), py = 1008 - 420 * Math.sin(Math.PI * (k >= 2 ? 1 : fu));
      const ang = k >= 2 ? 0 : -28 * Math.cos(Math.PI * fu) * dir;
      if (t > t0) g += drawPoly(Array.from({ length: 31 }, (_, i) => [mix(120, 620, i / 30), 1008 - 420 * Math.sin(Math.PI * i / 30)]), Math.min(1, flights), LIGHT, 6, 'stroke-dasharray="14 12"');
      g += G(`<g transform="scale(${dir} 1)">${plane(.55)}</g>`, { x: px, y: py, r: ang });
      const lv = .8 - .12 * Math.floor(flights + .02) - .12 * io(clamp((flights % 1) * 3 - 2));
      g += G(bigGauge(t, lv, { h: 560 }), { x: 850, y: 740 });
      for (let j = 0; j < 2; j++) { const a = t0 + dur * (j + 1) - .2, d = lin(t, a, a + .5); if (d > 0 && d < 1) g += G(P('M0 -26Q18 -2 18 10Q18 26 0 26Q-18 26 -18 10Q-18 -2 0 -26Z', INK, 5, OIL), { x: 850, y: mix(430, 520, d), o: 1 - d }); }
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 2. part of it leaves as mist through the breather
    if (t > L[2] - .15 && t < L[3] + .35) {
      const xo = exitOf(t, L[2 + 1]), e = out(lin(t, L[2] - .15, L[2] + .3)), tn = S('neblina'), tr = S('respiradero');
      const EC = [500, 600], K = 1.3;
      let g = G(engineSide(t, { phi: -t * 9, spin: 1, level: .6 }), { x: EC[0], y: EC[1], s: K });
      const vx = EC[0] + VENT[0] * K, vy = EC[1] + VENT[1] * K;
      for (let i = 0; i < 10; i++) { const a = tn - .3 + i * .22, u = (t - a) / 1.3; if (u > 0 && u < 1 && t < L[3] + .3) g += puff(vx, vy, u, 1.9); }
      const rg = lin(t, tr - .1, tr + .25);
      if (rg > 0) g += drawPoly(arc(vx, vy, 52, -90, 270, 30), rg, RED, 9) + G(tx('RESPIRADERO', 'title', 60, RED, 0, 0, 'middle'), { x: 790, y: 1110, s: back(lin(t, tr, tr + .25)) }) + arrow(760, 1060, vx + 50, vy + 30, lin(t, tr + .05, tr + .3), RED, 9);
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 3. the technician checks the level shortly after shutdown
    if (t > L[3] - .15 && t < L[4] + .35) {
      const xo = exitOf(t, L[4]), e = out(lin(t, L[3] - .15, L[3] + .3)), tt = S('técnico'), tm = S('mide'), tp = S('poco', 2), ta = S('apagarlo');
      const EC = [440, 640], K = 1.15, stop = lin(t, L[3] - .1, tt + .3), phi = -(t - L[3]) * 9 * (1 - .5 * stop) * (1 - stop);
      let g = G(engineSide(t, { phi: phi - 2, spin: 1 - stop, level: .5 }), { x: EC[0], y: EC[1], s: K });
      const gw = [EC[0] + GLASS[0] * K, EC[1] + GLASS[1] * K];
      const wi = out(lin(t, tt - .2, tm - .1)), ax = mix(1160, 780, wi), reach = io(lin(t, tm - .35, tm));
      const tgt = [gw[0] + 34, gw[1] + 34], hand = [mix(ax - 50, tgt[0], reach), mix(1000, tgt[1], reach)];
      if (wi > 0) {
        const a = lib.actor({ x: ax, feetY: 1110, s: .95, hand, walk: wi < 1 ? 1 : 0, step: t * 11, look: -.8, mouth: t > tm ? 'o' : 'smile' });
        g += a.svg + G(rect(-34, -11, 48, 22, RED, INK, 5, 6) + rect(-50, -15, 16, 30, LIGHT, INK, 5, 4), { x: a.hand[0], y: a.hand[1], r: Math.atan2(gw[1] - a.hand[1], gw[0] - a.hand[0]) * 180 / Math.PI + 180 });
        if (reach > .9) g += `<path d="M${r2(a.hand[0] - 40)} ${r2(a.hand[1])}L${r2(gw[0] - 26)} ${r2(gw[1] - 30)}L${r2(gw[0] - 26)} ${r2(gw[1] + 40)}Z" fill="#FFF2B0" opacity=".7"/>`;
      }
      const mg = lin(t, tm, tm + .3);
      if (mg > 0) g += magnifier(250, 990, 150, G(bigGauge(t, .5, { h: 420 }), { y: 10, s: .56 }), mg, gw);
      const sw = lin(t, tp - .1, tp + .2);
      if (sw > 0) g += G(stopwatch(sw, io(lin(t, tp, ta + .3)) * .9), { x: 900, y: 440 });
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 4–5. top up to MAX, log it day after day; re-hook: the gauge is crossed out, the log becomes a trend chart
    if (t > L[4] - .15 && t < L[6] + .35) {
      const xo = exitOf(t, L[6]), e = out(lin(t, L[4] - .15, L[4] + .3)), tr = S('Rellena'), ta = S('apunta'), tdia = S('día'), tn = S('nivel', 2), tc = S('clave'), tte = S('tendencia');
      let g = '';
      // phase A (line 4): the gauge and the logbook
      const toChart = io(lin(t, tte - .45, tte + .1));
      const pour = lin(t, tr - .1, tr + .25) * (1 - lin(t, ta - .2, ta));
      const lvl = mix(.5, MAXL, io(lin(t, tr + .05, ta - .1)));
      const gx = mix(250, 230, toChart), gs = mix(1, .7, io(lin(t, tc - .2, tc + .2)));
      g += G(bigGauge(t, lvl, { h: 520 }), { x: gx, y: 760, s: gs, o: 1 - lin(t, tte - .4, tte - .1) });
      if (pour > 0) {
        g += G(oilCan(), { x: 300, y: 430, r: mix(0, 38, out(pour)), o: clamp(pour * 3) });
        if (pour > .6) g += P(`M392 ${r2(410)}Q${300} ${470} ${260} 520`, OIL, 14, 'none', `opacity="${r2(clamp((pour - .6) * 4))}"`);
      }
      const xn = lin(t, tn - .1, tn + .2);
      if (xn > 0) g += G(cross(0, 0, 200, xn, RED, 22), { x: gx, y: 760, o: 1 - lin(t, tte - .4, tte - .1) });
      // logbook → chart
      const lb = out(lin(t, ta - .25, ta + .1)), bookO = 1 - toChart;
      if (lb > 0 && bookO > 0) {
        let b = rect(-200, -270, 400, 540, '#FBF7EE', INK, 10, 14) + rect(-200, -270, 400, 70, RED, INK, 10, 14);
        for (let i = 0; i < 6; i++) b += P(`M-170 ${-160 + i * 70}L170 ${-160 + i * 70}`, LIGHT, 4);
        for (let i = 0; i < 6; i++) { const a = ta + i * Math.max(.25, (tdia + .6 - ta) / 6), p = lin(t, a, a + .25); if (p > 0) b += drawPoly([[-150, -190 + i * 70], [-150 + 240 + 20 * Math.sin(i * 2.1), -190 + i * 70]], p, OIL, 16); }
        const pr = Math.min(5, Math.floor(Math.max(0, t - ta) / Math.max(.25, (tdia + .6 - ta) / 6)));
        b += G(rect(-8, -60, 16, 90, '#F6C343', INK, 5, 3) + P('M-8 30L0 50L8 30', INK, 5, INK), { x: -150 + 260, y: -210 + pr * 70, r: 30 + 8 * Math.sin(t * 20) });
        g += G(b, { x: 720, y: 760, s: lb, o: bookO });
      }
      if (toChart > 0) {
        g += axes(toChart);
        NORMAL.forEach((y, i) => { g += oilDot(dayX(i), y, lin(t, tte - .3 + i * .07, tte - .05 + i * .07)); });
        const tl = lin(t, tte, tte + .4);
        if (tl > 0) g += drawPoly([[dayX(0) - 40, 815], [dayX(5) + 40, 815]], tl, INK, 6, 'stroke-dasharray="16 12"');
        const q = back(lin(t, tte + .25, tte + .5));
        if (q > 0) g += G(tx('?', 'title', 150, RED, 0, 52, 'middle'), { x: dayX(6), y: 700, s: q * (1 + .05 * Math.sin((t - tte) * 8)) });
        g += burst(dayX(3), 815, tte + .05, t, { n: 10, r0: 60, r1: 130, c: RED, w: 7 });
      }
      s += G(g, { x: xo.x, o: xo.o });
    }
    // 6. payoff 1/2: the next dot is normal ✓, no leaks, it takes off
    if (t > L[6] - .15 && t < L[7] + .35) {
      const xo = exitOf(t, L[7]), e = out(lin(t, L[6] - .15, L[6] + .2)), tsi = S('siempre'), tf = S('fugas'), tD = S('Despega', 2);
      const up = io(lin(t, tD - .25, tD + .15));
      let c = axes(1);
      NORMAL.forEach((y, i) => { c += oilDot(dayX(i), y, 1); });
      c += P(`M${dayX(0) - 40} 815L${dayX(5) + 40} 815`, INK, 6, 'none', 'stroke-dasharray="16 12"');
      const nd = lin(t, tsi - .2, tsi + .1);
      c += oilDot(dayX(6), mix(640, 814, out(nd)), nd > 0 ? 1 : 0) + (nd > 0 ? drawPoly([[dayX(5) + 40, 815], [dayX(6) + 30, 815]], nd, INK, 6, 'stroke-dasharray="16 12"') : '');
      if (nd <= 0) c += G(tx('?', 'title', 150, RED, 0, 52, 'middle'), { x: dayX(6), y: 700 });
      c += check(dayX(6), 640, 110, lin(t, tsi, tsi + .3));
      c += G(noLeak(lin(t, tf - .1, tf + .2)), { x: 420, y: 560 });
      let g = G(c, { x: mix(0, 25, up), y: mix(0, 135, up), s: mix(1, .5, up) });
      if (up > 0) {
        g += drawPoly([[60, 1010], [1020, 1010]], up, LIGHT, 6);
        const roll = out(lin(t, tD - .2, tD + .5)), tk = lin(t, tD + .2, tD + 1.3), u2 = inn(tk);
        const x = mix(-200, 420, roll) + 760 * u2, y = 1008 - 520 * u2 * u2 - 100 * u2, r = -16 * clamp(tk * 3);
        if (tk > 0 && tk < 1) for (let i = 0; i < 3; i++) g += P(`M${r2(x - 300 - i * 40)} ${r2(y - 40 - i * 28)}L${r2(x - 420 - i * 60)} ${r2(y - 30 - i * 28 + 40 * u2)}`, LIGHT, 7, 'none', `opacity="${r2(.9 - i * .25)}"`);
        g += G(lib.plane(), { x, y, r, s: 1.05 });
        g += burst(540, 900, tD + .1, t, { n: 12, r0: 140, r1: 240, c: RED, w: 9 });
        const ck = lin(t, tD + .25, tD + .55);
        if (ck > 0) g += check(790, 520, 170, ck);
      }
      s += G(g, { x: xo.x, o: xo.o * e });
    }
    // 7–8. 2/2: the dot jumps over the LIMIT; the plane stays; a magnifier finds the leak
    if (t > L[7] - .15) {
      const e = out(lin(t, L[7] - .15, L[7] + .2)), tg = S('golpe'), tl = S('límite'), tN = S('No', 2), tc = S('causa');
      const shrink = io(lin(t, tN - .15, tN + .3));
      let c = axes(1);
      NORMAL.forEach((y, i) => { c += oilDot(dayX(i), y, 1); });
      c += P(`M${dayX(0) - 40} 815L${dayX(5) + 40} 815`, INK, 6, 'none', 'stroke-dasharray="16 12"');
      const lim = lin(t, L[7] - .05, L[7] + .35);
      if (lim > 0) c += drawPoly([[CH.x0, 560], [CH.x1, 560]], lim, RED, 9, 'stroke-dasharray="26 14"') + G(tx('LÍMITE', 'title', 56, RED, 0, 0, 'start'), { x: CH.x0 + 24, y: 530, s: back(lin(t, L[7] + .1, L[7] + .35)) });
      const jump = io(lin(t, tg - .2, tg + .15)), over = io(lin(t, S('pasa') - .05, tl + .1));
      const dy = mix(815, 640, jump) - 170 * over;
      if (jump > 0) c += drawPoly([[dayX(5), NORMAL[5]], [dayX(6), dy]], 1, RED, 9) + oilDot(dayX(6), dy, 1, RED);
      else c += G(tx('?', 'title', 150, RED, 0, 52, 'middle'), { x: dayX(6), y: 700 });
      c += burst(dayX(6), 470, tl + .1, t, { n: 10, r0: 40, r1: 100, c: RED, w: 8 });
      let g = G(c, { x: mix(0, 25, shrink), y: mix(0, 135, shrink), s: mix(1, .5, shrink) });
      if (shrink > 0) {
        g += drawPoly([[60, 1010], [760, 1010]], shrink, LIGHT, 6);
        const pin = out(lin(t, tN - .2, tN + .25));
        g += G(lib.plane(), { x: mix(-300, 330, pin), y: 1008, s: 1.05 });
        for (const x of [304 - 40, 480 - 40]) g += G(P('M0 0L22 -22L44 0Z', INK, 5, '#F6C343'), { x: x + mix(-630, 0, pin), y: 1010 });
        const xx = lin(t, tN + .05, tN + .35);
        if (xx > 0) g += cross(730, 470, 150, xx, RED, 24);
        const mgp = lin(t, tc - .15, tc + .2);
        if (mgp > 0) {
          const engW = [330 + 9 * 1.05, 1008 - 34 * 1.05];
          const inner = G(P('M-140 -60L140 -60L140 10L-140 10Z', INK, 8, WHITE) + P('M-60 10L-60 40L-20 40', INK, 10) + G(P('M0 -26Q18 -2 18 10Q18 26 0 26Q-18 26 -18 10Q-18 -2 0 -26Z', INK, 5, OIL), { x: -20, y: 70 + 40 * ((t * 1.2) % 1) }) + drawPoly(arc(-40, 50, 60, -90, 270, 30), lin(t, tc + .1, tc + .4), RED, 8), { y: 0 });
          g += magnifier(560, 765, 110, G(inner, { s: .78 }), mgp, engW);
        }
      }
      const ts = S('Sigue');
      for (const [x, y, d] of [[90, 700, 0], [560, 360, .14], [860, 560, .28], [470, 690, .42]]) { const k = lin(t, ts + d, ts + d + .3); if (k > 0) g += star(x, y, 24 * back(k) * (1 + .22 * Math.sin((t - ts - d) * 7)), 1); }
      s += G(g, { x: 900 * (1 - e), o: e });
    }
    return s;
  }

  return {
    titles: [
      { time: 0, parts: [['¿DESPEGA?', 'ink']] },
      { at: 'gasta', offset: -.3, parts: [['GASTA', 'ink'], ['ACEITE', 'red']] },
      { at: 'neblina', offset: -.3, parts: [['SALE COMO', 'ink'], ['NEBLINA', 'red']] },
      { at: 'técnico', offset: -.2, parts: [['MEDIR', 'ink'], ['EL NIVEL', 'red']] },
      { at: 'Rellena', offset: -.1, parts: [['RELLENAR Y', 'ink'], ['APUNTAR', 'red']] },
      { at: 'Pero', offset: -.1, parts: [['LA CLAVE', 'red']] },
      { at: 'tendencia', offset: -.1, parts: [['LA', 'ink'], ['TENDENCIA', 'red']] },
      { at: 'Gasta', n: 2, offset: -.1, parts: [['¿LO DE', 'ink'], ['SIEMPRE?', 'red']] },
      { at: 'Despega', n: 2, offset: -.05, parts: [['DESPEGA', 'red']] },
      { at: 'Sube', offset: -.1, parts: [['¿SUBE DE', 'ink'], ['GOLPE?', 'red']] },
      { at: 'No', n: 2, offset: -.05, parts: [['NO', 'red'], ['DESPEGA', 'ink']] },
      { at: 'Sigue', offset: -.1, parts: [['MAÑANA,', 'ink'], ['OTRO DATO', 'red']] }
    ],
    keys: ['falta', 'gasta', 'neblina', 'mide', 'apunta', 'tendencia', 'Despega', 'golpe', 'No'],
    punch: ['falta', 'respiradero', 'mide', 'clave', 'tendencia', { at: 'Despega', n: 2 }, 'límite', { at: 'No', n: 2 }],
    gestures: [
      { at: 'Despega', kind: 'palms' }, { at: 'neblina', kind: 'present' }, { at: 'Pero', kind: 'stop' },
      { at: 'tendencia', kind: 'point' }, { at: 'Despega', n: 2, kind: 'up' }, { at: 'No', n: 2, kind: 'stop' }, { at: 'Sigue', kind: 'point' }
    ],
    counter: [{ at: 'Gasta', n: 2, label: '1/2' }, { at: 'Sube', label: '2/2' }],
    moves: [
      { at: 'No', n: 2, offset: -.35, to: { x: 885, y: 1180, s: .62, pose: 'stand' } },
      { at: 'Sigue', offset: -.2, to: 'corner' }
    ],
    sfx: [
      { time: 0, sound: 'air-long', gain: -17 }, { time: .05, sound: 'whoosh-soft', gain: -16 },
      { at: 'falta', sound: 'tick', gain: -13 }, { at: 'Despega', sound: 'pop', gain: -11 },
      { at: 'Un', offset: -.15, sound: 'whoosh', gain: -14 }, { at: 'gasta', sound: 'air-short', gain: -16 }, { at: 'vuelo', sound: 'bubble', gain: -15 },
      { at: 'Una', offset: -.15, sound: 'whoosh-soft', gain: -15 }, { at: 'neblina', sound: 'air-long', gain: -14 }, { at: 'respiradero', sound: 'pop2', gain: -13 },
      { at: 'técnico', offset: -.2, sound: 'step1', gain: -19 }, { at: 'técnico', offset: .15, sound: 'step2', gain: -19 }, { at: 'mide', sound: 'switch', gain: -14 }, { at: 'poco', n: 2, sound: 'tick2', gain: -15 }, { at: 'apagarlo', sound: 'tick', gain: -15 },
      { at: 'Rellena', sound: 'splash', gain: -15 }, { at: 'apunta', sound: 'page-flip', gain: -14 }, { at: 'día', sound: 'tick3', gain: -17 },
      { at: 'Pero', sound: 'whoosh-drop', gain: -12 }, { at: 'nivel', n: 2, sound: 'error', gain: -15 }, { at: 'tendencia', sound: 'pop', gain: -12 }, { at: 'tendencia', offset: .25, sound: 'sparkle', gain: -16 },
      { at: 'Gasta', n: 2, offset: -.1, sound: 'click', gain: -14 }, { at: 'siempre', sound: 'confirm2', gain: -13 }, { at: 'fugas', sound: 'pop2', gain: -14 },
      { at: 'Despega', n: 2, offset: -.1, sound: 'air-long', gain: -12 }, { at: 'Despega', n: 2, offset: .3, sound: 'confirm', gain: -12 },
      { at: 'Sube', offset: -.1, sound: 'click', gain: -14 }, { at: 'golpe', sound: 'whoosh-short', gain: -13 }, { at: 'límite', sound: 'error', gain: -12 },
      { at: 'No', n: 2, sound: 'hit', gain: -10 }, { at: 'causa', sound: 'pop', gain: -12 },
      { at: 'Sigue', sound: 'sparkle', gain: -12 }
    ],
    tail: .7,
    scene
  };
};
