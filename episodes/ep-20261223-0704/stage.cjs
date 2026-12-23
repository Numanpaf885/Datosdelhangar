'use strict';
/* "¿Por qué este motor lleva una espiral pintada?" — spinner spirals as a visual cue that the engine is turning
 * (KLM Blog; Rolls-Royce via Jalopnik; NTSB DCA23LA109).
 * Relay: big engine front, the fan windmills, a red ring + "?" on the spiral →
 * the engine shrinks left, a magnifier shows the CONO; a red blade and the red spiral tip turn together →
 * small engine, birds fly in and veer away, speech bubbles, stamp NO DEMOSTRADO →
 * re-hook (OJO): a jet lands on the ramp, a ground worker with ear muffs walks in →
 * the fan speeds up until its blades turn almost transparent; the spinner is now hidden under a red "?" →
 * two running engines, noise arcs, the worker looks left and right under a "?" →
 * side view: suction lines flow into the intake, a red hazard zone, the worker is pulled a step, "!" →
 * payoff: the "?" pops off the spinner, the white spiral swirls (burst), arrows turn with it, a red floor line: nobody comes closer. */
module.exports = ({ lib, words, tx }) => {
  const S = (q, n) => words.start(q, n), E = (q, n) => words.end(q, n);
  const { G, P, pts, circle, rect, lin, out, inn, io, back, clamp, mix, polar, drawPoly, arc, check, star, burst, r2, hash, magnifier } = lib;
  const { INK, RED, WHITE, GRAY, LIGHT, DARK } = lib;
  const SPIN = '#2F2C29', DISC = '#D9D3CA', MUFF = '#E2752C', VEST = '#F2C230', CORE = '#57524C';
  const L = Array.from({ length: 9 }, (_, i) => words.list.find(w => w.line === i).start);
  const exitOf = (t, a) => { const u = lin(t, a - .08, a + .3); return { x: -1100 * inn(u), o: 1 - u }; };
  function phiOf(t, w, t0 = 0) { let a = 0; const dt = 1 / 60; for (let x = t0; x < t; x += dt) a += w(x) * Math.min(dt, t - x); return a; }

  /* ---------------- drawings ---------------- */
  function bladePoly(a, R) {
    const r1 = 96, rr = R - 6, ps = [];
    for (let i = 0; i <= 10; i++) { const u = i / 10; ps.push(polar(0, 0, mix(r1, rr, u), a - 9 + 13 * u + 2 * u * u)); }
    for (let i = 10; i >= 0; i--) { const u = i / 10; ps.push(polar(0, 0, mix(r1, rr, u), a + 9 + 16 * u)); }
    return ps;
  }
  const spiralPts = phi => Array.from({ length: 41 }, (_, i) => { const u = i / 40; return polar(0, 0, mix(6, 74, u), phi + 520 * u); });
  function spinner(phi, { spiral = 1, cover = 0, dot = 0 } = {}) {
    let s = circle(0, 0, 88, SPIN, INK, 9) + circle(0, 0, 79, 'none', '#6B655E', 4);
    if (spiral > 0) s += P(pts(spiralPts(phi)), WHITE, 13, 'none', `opacity="${r2(spiral)}"`);
    if (dot > 0) { const p = spiralPts(phi)[40]; s += circle(p[0], p[1], 14 * dot, RED, WHITE, 4); }
    if (cover > .01) s += G(circle(0, 0, 98, WHITE, RED, 10) + tx('?', 'title', 132, RED, 0, 48, 'middle'), { s: cover });
    return s;
  }
  // engine seen from the front, origin = centre, fan radius R = 300 (outer lip 338)
  function engineFront(phi, { bladeO = 1, disc = 0, spiral = 1, cover = 0, mark = 0, sphi = null } = {}) {
    const R = 300;
    let s = circle(0, 0, R + 38, WHITE, INK, 12) + circle(0, 0, R + 4, '#45413C', INK, 8) + circle(0, 0, R * .62, CORE, '#2F2C29', 6);
    if (disc > 0) {
      s += circle(0, 0, R - 8, DISC, 'none', 0).replace('/>', ` opacity="${r2(.45 * disc)}"/>`);
      for (let k = 0; k < 3; k++) s += P(pts(arc(0, 0, R * (.45 + .17 * k), phi * .37 + k * 120, phi * .37 + k * 120 + 70, 12)), WHITE, 6, 'none', `opacity="${r2(.55 * disc)}"`);
    }
    let b = '';
    for (let i = 0; i < 16; i++) b += P(pts(bladePoly(phi + i * 22.5, R)) + 'Z', INK, 5, i === 0 && mark > 0 ? '#F3C9C4' : WHITE);
    if (mark > 0) b += P(pts(bladePoly(phi, R)) + 'Z', RED, 8, 'none', `opacity="${r2(mark)}"`);
    s += bladeO >= .999 ? b : `<g opacity="${r2(bladeO)}">${b}</g>`;
    return s + spinner(sphi == null ? phi : sphi, { spiral, cover, dot: mark });
  }
  function bird(flap) { const k = 16 * flap; return P(`M-34 ${r2(-k)}Q-16 ${r2(-k - 8)} 0 4Q16 ${r2(-k - 8)} 34 ${r2(-k)}`, INK, 7); }
  function bubble(x, y, p) {
    if (p <= 0) return '';
    const b = P('M-80 -46L80 -46Q96 -46 96 -30L96 22Q96 38 80 38L-10 38L-40 66L-34 38L-80 38Q-96 38 -96 22L-96 -30Q-96 -46 -80 -46Z', INK, 7, WHITE) + circle(-36, -4, 9, INK, 'none', 0) + circle(0, -4, 9, INK, 'none', 0) + circle(36, -4, 9, INK, 'none', 0);
    return G(b, { x, y, s: back(p) });
  }
  function worker({ x, feetY, s, walk = 0, step = 0, look = 0, mouth = 'smile', lean = 0 }) {
    const a = lib.actor({ x: 0, feetY: 0, s, walk, step, look, mouth });
    const hipY = -158 * s, hy = hipY - 195 * s, hr = 60 * s;
    let v = rect(-30 * s, hipY - 128 * s, 60 * s, 118 * s, VEST, INK, 5, 10 * s) + P(`M${r2(-30 * s)} ${r2(hipY - 70 * s)}L${r2(30 * s)} ${r2(hipY - 70 * s)}`, WHITE, 6 * s);
    const m = P(pts(arc(0, hy, hr + 8 * s, 200, 340, 14)), INK, 8 * s) + rect(-hr - 14 * s, hy - 24 * s, 22 * s, 48 * s, MUFF, INK, 5, 8 * s) + rect(hr - 8 * s, hy - 24 * s, 22 * s, 48 * s, MUFF, INK, 5, 8 * s);
    return G(a.svg + v + m, { x, y: feetY, r: lean });
  }
  function jetSide() { // side view, intake facing right; origin = intake centre
    let s = rect(-560, -300, 720, 40, WHITE, INK, 9, 10) + P('M-420 -262L-360 -120L-60 -120L-20 -262Z', INK, 8, LIGHT);
    s += P('M-380 -60L-470 -38L-470 38L-380 60Z', INK, 8, LIGHT);
    s += P('M0 -130Q20 0 0 130L-380 110Q-420 0 -380 -110Z', INK, 10, WHITE) + P('M-120 -125L-120 125M-250 -118L-250 118', LIGHT, 5);
    return s + P('M-6 -122Q26 0 -6 122', DARK, 16) + P('M0 -130Q34 0 0 130', INK, 10);
  }
  function noise(cx, cy, a0, a1, t, o = 1) {
    let s = '';
    for (let k = 0; k < 3; k++) { const ph = (t * 1.4 + k / 3) % 1, r = 200 + 130 * ph; s += P(pts(arc(cx, cy, r, a0, a1, 14)), GRAY, 9, 'none', `opacity="${r2(o * (1 - ph))}"`); }
    return s;
  }

  /* ---------------- scene ---------------- */
  function scene(t) {
    let s = '';
    // 0–1. hook: the engine windmills, ring + "?" on the spiral; then it shrinks left and a magnifier shows the cone turning with the blades
    if (t < L[2] + .35) {
      const xo = exitOf(t, L[2]), tsp = S('espiral'), tg = S('gira'), tco = S('cono');
      const phi = phiOf(t, x => 30 + 150 * io(lin(x, tg - .1, tg + .4)));
      const mv = io(lin(t, L[1] - .1, L[1] + .35)), mark = lin(t, S('palas') - .15, S('palas') + .15);
      const ex = mix(540, 360, mv), ey = mix(735, 800, mv), es = mix(1, .66, mv) * mix(.92, 1, out(lin(t, 0, .3)));
      let g = G(engineFront(phi, { mark }), { x: ex, y: ey, s: es });
      const ring = lin(t, tsp - .05, tsp + .3) * (1 - lin(t, L[1] - .1, L[1] + .2));
      if (ring > 0) g += drawPoly(arc(ex, ey, 112 * es, -90, 270, 50), ring, RED, 10) + burst(ex, ey, tsp + .2, t, { n: 10, r0: 130, r1: 200 });
      const q = back(lin(t, tsp - .05, tsp + .22)) * (1 - lin(t, L[1] - .1, L[1] + .2));
      if (q > .01) g += G(tx('?', 'title', 280, RED, 0, 96, 'middle'), { x: 925, y: 430, s: q * (1 + .04 * Math.sin((t - tsp) * 9)), r: 6 * Math.sin((t - tsp) * 5) });
      const mp = lin(t, tco - .25, tco + .1);
      if (mp > 0) {
        let inner = G(engineFront(phi, { mark }), { s: 1.75 });
        const ar = lin(t, tg - .05, tg + .35);
        if (ar > 0) for (let k = 0; k < 2; k++) { const a0 = phi + 180 * k; inner += lib.arrow(...polar(0, 0, 166, a0 + 20), ...polar(0, 0, 166, a0 + 80), ar, RED, 9).replace(/NaN/g, '0'); }
        g += magnifier(800, 520, 180, inner, mp, [ex, ey]);
        const lb = back(lin(t, tco - .05, tco + .2));
        if (lb > 0) g += G(tx('CONO', 'title', 70, INK, 0, 0, 'middle'), { x: 800, y: 790, s: lb });
      }
      s += G(g, { x: xo.x, o: xo.o });
    }
    // 2. birds fly in and veer away; speech bubbles; stamp NO DEMOSTRADO
    if (t > L[2] - .1 && t < L[3] + .35) {
      const xo = exitOf(t, L[3]), e = out(lin(t, L[2] - .1, L[2] + .25)), tes = S('espantar'), td = S('dice'), tm = S('mucho'), tdm = S('demostrado');
      let g = G(engineFront(40 * t), { x: 255, y: 840, s: .5 });
      const tpa = S('pájaros');
      for (let i = 0; i < 4; i++) {
        const ap = out(lin(t, L[2] - .1, tpa)), aw = io(lin(t, tpa + .05 + .07 * i, tpa + .95 + .07 * i));
        const hx = [640, 790, 920, 720][i], hy = [470, 400, 500, 560][i];
        const ax = mix(1180 + 80 * i, 520 + 70 * i, ap), ay = 610 + 70 * i - 40 * Math.sin(i);
        const x = mix(ax, hx, aw) + 14 * Math.sin(t * 2 + i) * aw, y = mix(ay, hy, aw) - 90 * Math.sin(aw * Math.PI) + 10 * Math.sin(t * 3 + i) * aw;
        g += G(bird(Math.sin(t * 13 + i * 1.7)), { x, y, s: 2 - .15 * i, r: -18 * Math.sin(aw * Math.PI) });
      }
      g += bubble(720, 1040, lin(t, td - .05, td + .2)) + bubble(930, 990, lin(t, tm - .05, tm + .2)) + bubble(500, 1070, lin(t, tm + .1, tm + .35));
      const st = lin(t, tdm - .08, tdm + .18);
      if (st > 0) {
        const k = mix(1.7, 1, out(st));
        g += G(rect(-340, -72, 680, 144, WHITE, RED, 11, 14) + rect(-322, -56, 644, 112, 'none', RED, 4, 8) + tx('NO DEMOSTRADO', 'title', 84, RED, 0, 30, 'middle'), { x: 600, y: 790, s: k, r: -7, o: clamp(st * 3) });
        g += burst(600, 790, tdm + .1, t, { n: 12, r0: 330, r1: 420 });
      }
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 3. re-hook: a jet comes down onto the ramp; a ground worker with ear muffs walks in
    if (t > L[3] - .1 && t < L[4] + .35) {
      const xo = exitOf(t, L[4]), e = out(lin(t, L[3] - .1, L[3] + .2)), tt = S('tierra'), tr = S('razón');
      let g = '';
      const down = io(lin(t, L[3] - .1, tt + .05));
      for (let i = 0; i < 4; i++) { const y = 420 + 150 * i - 520 * down + 40 * hash(i); if (y > 300 && y < 1050) g += G(circle(-40, 0, 34, WHITE, LIGHT, 6) + circle(10, -14, 42, WHITE, LIGHT, 6) + circle(60, 0, 30, WHITE, LIGHT, 6) + rect(-74, 0, 166, 30, WHITE, 'none', 0, 0), { x: 160 + 230 * i, y, s: .9 }); }
      const gl = lin(t, tt - .15, tt + .1);
      if (gl > 0) g += drawPoly([[60, 1052], [1020, 1052]], gl, INK, 9) + G(P('M120 1110L340 1110M440 1110L660 1110M760 1110L980 1110', LIGHT, 8), { o: gl });
      g += G(lib.plane(), { x: 470, y: mix(700, 1048, down), s: 1.45, r: mix(-6, 0, down) });
      if (t > tt) for (let i = 0; i < 4; i++) { const u = lin(t, tt, tt + .7); if (u < 1) g += circle(300 + 140 * i + 50 * u * (i % 2 ? 1 : -1), 1040 - 30 * u, 16 + 24 * u, '#CFCAC2', 'none', 0).replace('/>', ` opacity="${r2(.8 * (1 - u))}"/>`); }
      const wk = out(lin(t, tr - .1, tt + .3));
      g += worker({ x: mix(1150, 930, wk), feetY: 1052, s: .52, walk: 1 - lin(t, tt + .1, tt + .3), step: t * 11, look: -1 });
      s += G(g, { x: xo.x, o: xo.o * e });
    }
    // 4. running: the fan speeds up until the blades turn almost transparent; the spinner hides under a "?"
    if (t > L[4] - .1 && t < L[5] + .35) {
      const xo = exitOf(t, L[5]), e = out(lin(t, L[4] - .1, L[4] + .25)), tra = S('rápido'), ttr = S('transparentes');
      const phi = phiOf(t, x => 50 + 1500 * io(lin(x, L[4], tra + .25)), L[4] - .1);
      const blur = io(lin(t, tra - .2, ttr + .15));
      let g = G(engineFront(phi, { bladeO: mix(1, .16, blur), disc: blur, cover: back(lin(t, L[4], L[4] + .3)) }), { x: 540, y: 735, s: mix(.85, 1, e) });
      if (t > ttr) for (const [x, y, d] of [[190, 450, 0], [900, 470, .1], [930, 1020, .2], [150, 1000, .3]]) { const k = lin(t, ttr + d, ttr + d + .3); if (k > 0) g += star(x, y, 28 * back(k) * (1 + .2 * Math.sin((t - ttr) * 8))); }
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 5. two running engines, noise everywhere; which one is on? the worker looks left and right
    if (t > L[5] - .1 && t < L[6] + .35) {
      const xo = exitOf(t, L[6]), e = out(lin(t, L[5] - .1, L[5] + .25)), tru = S('ruido'), tc = S('cuesta');
      const phi = 1500 * t;
      let g = noise(280, 600, -40, 40, t, lin(t, tru - .2, tru + .1)) + noise(800, 600, 140, 220, t + .4, lin(t, tru - .2, tru + .1));
      g += G(engineFront(phi, { bladeO: .2, disc: 1, cover: 1 }), { x: 280, y: 600, s: .5 });
      g += G(engineFront(phi * 1.1 + 40, { bladeO: .2, disc: 1, cover: 1 }), { x: 800, y: 600, s: .5 });
      g += worker({ x: 540, feetY: 1120, s: .78, look: Math.sin((t - L[5]) * 3.2), mouth: t > tc ? 'o' : 'smile' });
      const q = back(lin(t, tc - .05, tc + .2));
      if (q > 0) g += G(tx('?', 'title', 170, RED, 0, 60, 'middle'), { x: 540, y: 690, s: q, r: 8 * Math.sin((t - tc) * 6) });
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 6. side view: suction lines into the intake, a red hazard zone, the worker is pulled a step
    if (t > L[6] - .1 && t < L[7] + .35) {
      const xo = exitOf(t, L[7]), e = out(lin(t, L[6] - .1, L[6] + .25)), tde = S('Delante'), ts = S('succión'), ta = S('arrastrar'), tp = S('persona');
      const IX = 470, IY = 700;
      let g = '';
      const zone = lin(t, tde - .05, tde + .4);
      if (zone > 0) {
        let h = ''; for (let k = -6; k < 16; k++) h += `M${IX + k * 30} ${IY + 300}L${IX + k * 30 + 260} ${IY - 300}`;
        g += `<defs><clipPath id="zone"><path d="M${IX} ${IY - 290}A290 290 0 0 1 ${IX} ${IY + 290}Z"/></clipPath></defs>`;
        g += `<g clip-path="url(#zone)">` + P(h, RED, 5, 'none', `opacity="${r2(.28 * zone)}"`) + '</g>';
        g += drawPoly(arc(IX, IY, 290, -90, 90, 40), zone, RED, 8, 'stroke-dasharray="18 12"');
      }
      g += drawPoly([[60, 1092], [1020, 1092]], 1, INK, 9);
      const sw = lin(t, ts - .25, ts + .1);
      if (sw > 0) for (let i = 0; i < 5; i++) {
        const y0 = 470 + 115 * i, d = `M1040 ${y0}C820 ${y0} 640 ${r2(mix(y0, IY, .5))} ${IX + 20} ${r2(IY - 70 + 35 * i)}`;
        g += P(d, '#7FA7D9', 8, 'none', `stroke-dasharray="30 24" stroke-dashoffset="${r2(t * 260)}" opacity="${r2(sw)}"`);
      }
      g += G(jetSide(), { x: IX, y: IY });
      const pull = io(lin(t, ta - .1, ta + .5));
      g += worker({ x: 850 - 55 * pull, feetY: 1092, s: .62, look: -1, lean: -9 * pull + 3 * pull * Math.sin(t * 20) * (1 - lin(t, ta + .5, ta + .8)), mouth: pull > .2 ? 'o' : 'smile' });
      if (pull > 0) for (let k = 0; k < 3; k++) g += P(`M${r2(870 - 55 * pull + 30 + 20 * k)} ${1000 + 20 * k}L${r2(870 - 55 * pull + 90 + 20 * k)} ${1000 + 20 * k}`, LIGHT, 6, 'none', `opacity="${r2(pull * (1 - lin(t, ta + .6, ta + .9)))}"`);
      const ex = back(lin(t, tp - .05, tp + .2));
      if (ex > 0) g += G(tx('!', 'title', 170, RED, 0, 60, 'middle'), { x: 930, y: 700, s: ex * (1 + .06 * Math.sin(t * 14)) });
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 7–8. payoff: the "?" pops off, the spiral swirls; arrows turn with it; a red floor line: nobody comes closer
    if (t > L[7] - .1) {
      const e = out(lin(t, L[7] - .1, L[7] + .25)), tsp = S('espiral', 2), tg = S('gira', 2), tgo = S('girando'), tac = S('acerca');
      const phi = 1500 * t, sphi = 240 * t;
      const cov = 1 - lin(t, tsp - .05, tsp + .2);
      const EX = 440, EY = 700, ES = .86;
      let g = G(engineFront(phi, { bladeO: .16, disc: 1, cover: cov, sphi }), { x: EX, y: EY, s: ES * mix(.85, 1, e) });
      g += burst(EX, EY, tsp, t, { n: 12, r0: 110, r1: 210 });
      const ring = lin(t, tsp + .05, tsp + .35);
      if (ring > 0) g += drawPoly(arc(EX, EY, 104, -90, 270, 50), ring, RED, 9);
      const ar = lin(t, tg - .05, tg + .3);
      if (ar > 0) for (let k = 0; k < 2; k++) { const a0 = sphi + 180 * k; g += lib.arrow(...polar(EX, EY, 140, a0 + 10), ...polar(EX, EY, 140, a0 + 75), ar, RED, 10).replace(/NaN/g, '0'); }
      if (t > tsp + .1) g += star(EX - 250, EY - 260, 24 * back(lin(t, tsp + .1, tsp + .4))) + star(EX + 250, EY + 250, 20 * back(lin(t, tsp + .2, tsp + .5)));
      const fl = lin(t, tac - .15, tac + .3);
      if (fl > 0) {
        g += drawPoly([[110, 1120], [840, 1120]], fl, RED, 12, 'stroke-dasharray="34 20"');
        g += check(850, 430, 170, lin(t, tac + .1, tac + .4));
      }
      const st = S('Sigue');
      if (t > st - .2) for (const [x, y, d] of [[130, 420, 0], [820, 980, .15], [110, 1000, .3], [870, 620, .45]]) { const k = lin(t, st - .2 + d, st + .1 + d); if (k > 0) g += star(x, y, 26 * back(k) * (1 + .2 * Math.sin((t - st - d) * 7))); }
      s += G(g, { o: e, x: 900 * (1 - e) });
    }
    return s;
  }

  return {
    titles: [
      { time: 0, parts: [['¿POR QUÉ LA', 'ink'], ['ESPIRAL?', 'red']] },
      { at: 'Está', offset: -.15, parts: [['GIRA CON', 'ink'], ['LAS PALAS', 'red']] },
      { at: 'Para', offset: -.15, parts: [['¿ESPANTA', 'ink'], ['PÁJAROS?', 'red']] },
      { at: 'La', offset: -.15, parts: [['OJO', 'red']] },
      { at: 'En', n: 2, offset: -.15, parts: [['CASI', 'ink'], ['INVISIBLES', 'red']] },
      { at: 'Y', offset: -.15, parts: [['TANTO', 'ink'], ['RUIDO', 'red']] },
      { at: 'Delante', offset: -.15, parts: [['ZONA DE', 'ink'], ['SUCCIÓN', 'red']] },
      { at: 'espiral', n: 2, offset: -.1, parts: [['SI GIRA,', 'ink'], ['LEJOS', 'red']] },
      { at: 'Sigue', offset: -.1, parts: [['MAÑANA,', 'ink'], ['OTRO DATO', 'red']] }
    ],
    keys: ['espiral', 'cono', 'demostrado', 'tierra', 'transparentes', 'encendido', 'arrastrar', { at: 'espiral', n: 2 }],
    punch: ['espiral', 'demostrado', 'razón', 'transparentes', 'arrastrar', { at: 'espiral', n: 2 }, 'acerca'],
    gestures: [
      { at: 'espiral', kind: 'wow' }, { at: 'demostrado', kind: 'palms' }, { at: 'razón', kind: 'up' },
      { at: 'espiral', n: 2, kind: 'point' }, { at: 'acerca', kind: 'stop' }, { at: 'Sigue', kind: 'palms' }
    ],
    moves: [
      { at: 'Por', n: 2, offset: -.35, to: { x: 945, y: 1180, s: .68, pose: 'stand' } },
      { at: 'Sigue', offset: -.2, to: 'corner' }
    ],
    sfx: [
      { time: 0, sound: 'air-long', gain: -15 }, { time: .05, sound: 'whoosh-soft', gain: -15 },
      { at: 'espiral', sound: 'pop', gain: -11 }, { at: 'espiral', offset: .2, sound: 'tick', gain: -15 },
      { at: 'Está', offset: -.1, sound: 'whoosh', gain: -14 }, { at: 'cono', sound: 'pop2', gain: -14 }, { at: 'gira', sound: 'air-short', gain: -15 }, { at: 'palas', sound: 'tick2', gain: -15 },
      { at: 'Para', offset: -.1, sound: 'whoosh', gain: -14 }, { at: 'pájaros', sound: 'whoosh-short', gain: -15 }, { at: 'espantar', sound: 'whoosh-soft', gain: -14 },
      { at: 'dice', sound: 'bubble', gain: -15 }, { at: 'mucho', sound: 'bubble', gain: -16 }, { at: 'demostrado', sound: 'hit', gain: -11 },
      { at: 'La', offset: -.12, sound: 'whoosh-drop', gain: -12 }, { at: 'tierra', sound: 'thud', gain: -12 }, { at: 'tierra', offset: .25, sound: 'step1', gain: -19 }, { at: 'tierra', offset: .5, sound: 'step2', gain: -19 },
      { at: 'En', n: 2, offset: -.1, sound: 'whoosh', gain: -14 }, { at: 'marcha', sound: 'air-long', gain: -14 }, { at: 'rápido', sound: 'whoosh-short', gain: -15 }, { at: 'transparentes', sound: 'sparkle', gain: -16 },
      { at: 'Y', offset: -.1, sound: 'whoosh', gain: -14 }, { at: 'ruido', sound: 'air-long', gain: -13 }, { at: 'cuesta', sound: 'tick3', gain: -14 },
      { at: 'Delante', offset: -.1, sound: 'whoosh', gain: -14 }, { at: 'succión', sound: 'air-long', gain: -12 }, { at: 'arrastrar', sound: 'whoosh-drop', gain: -14 }, { at: 'persona', sound: 'error', gain: -15 },
      { at: 'Por', n: 2, offset: -.1, sound: 'whoosh', gain: -14 }, { at: 'espiral', n: 2, sound: 'pop', gain: -10 }, { at: 'espiral', n: 2, offset: .15, sound: 'sparkle', gain: -14 },
      { at: 'girando', sound: 'tick2', gain: -15 }, { at: 'acerca', sound: 'confirm', gain: -12 },
      { at: 'Sigue', sound: 'sparkle', gain: -16 }
    ],
    tail: .7,
    scene
  };
};
