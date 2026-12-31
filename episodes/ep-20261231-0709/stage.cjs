'use strict';
/* "¿De qué avisa esta aletita en el morro del avión?" — the angle-of-attack vane.
 * Sources: FAA-H-8083-31A vol. 2 ch. 10; BEA final report D-AXLA (A320, 2008).
 * Relay: a big airliner nose (nose left), the little vane ringed in red, magnifier on it, red "?" →
 * close-up: the vane spins freely on its base, a rooftop weathervane swings, air arrows arrive, it settles →
 * a whole jet pitched up, horizontal air arrows, red arc between the jet's axis and the air (ÁNGULO) →
 * the nose on the ground: a hose sprays, a cover with a red streamer drops onto the vane; magnifier: a drop
 * inside the base turns to ice →
 * re-hook (OJO…): the jet rolls, rotates and climbs into the clouds →
 * payoff (¡PÉRDIDA!): a big wing section, smooth air lines and a big lift arrow; the angle grows, the arc turns
 * red, the lift arrow shrinks, the air peels off in swirls and the wing drops →
 * El Técnico sits in the cockpit: an angle gauge climbs, the warning light and PÉRDIDA flash before the red zone. */
module.exports = ({ lib, words, tx }) => {
  const S = (q, n) => words.start(q, n), E = (q, n) => words.end(q, n);
  const { G, about, P, pts, circle, rect, lin, out, inn, io, back, clamp, mix, polar, drawPoly, arc, cubic, check, star, burst, r2, hash, magnifier, arrow } = lib;
  const { INK, RED, WHITE, GRAY, LIGHT, DARK, SKY, SHADE, LINE } = lib;
  const METAL = '#D6D0C7', PALE = '#E7E1D8', GLASS = '#4A5A78', WATER = '#7FA8D6', ICE = '#DDEBF7', SKIN = '#F3F0EA';
  const NL = 8, L = Array.from({ length: NL }, (_, i) => words.list.find(w => w.line === i).start);
  const LE = i => { const ws = words.list.filter(w => w.line === i); return ws[ws.length - 1].end; };
  const exitOf = (t, a) => { const u = lin(t, a - .08, a + .3); return { x: -1100 * inn(u), o: 1 - u }; };
  const enterOf = (t, a) => { const u = out(lin(t, a - .12, a + .25)); return { x: 1000 * (1 - u), o: u }; };
  const label = (text, x, y, p, size = 64, c = RED, r = 0) => p > 0 ? G(tx(text, 'title', size, c, 0, size * .36, 'middle'), { x, y, s: Math.max(.01, back(p)), r }) : '';
  const qmark = (x, y, p, t0, t) => p > 0 ? G(tx('?', 'title', 260, RED, 0, 90, 'middle'), { x, y, s: Math.max(.01, back(p)) * (1 + .04 * Math.sin((t - t0) * 9)), r: 6 * Math.sin((t - t0) * 5) }) : '';
  let uid = 0; const nid = p => p + (uid++ % 1000);

  /* ---------------- the vane: rounded leading edge at the pivot, tail trailing downstream (+x) ---------------- */
  const blade = (len, th, fill = WHITE, w = 6) => { const h = th / 2; return P(`M0 ${-h}C${-h * 1.3} ${-h} ${-h * 1.3} ${h} 0 ${h}L${len} 3L${len} -3Z`, INK, w, fill); };
  function vaneSmall(x, y, a, k = 1) {
    return G(circle(0, 0, 22, PALE, INK, 5) + G(blade(76, 26), { r: a }) + circle(0, 0, 7, DARK, INK, 3), { x, y, s: k });
  }

  /* ---------------- airliner nose, side view (nose LEFT) ---------------- */
  const VANE = [420, 690];
  const NOSE_D = 'M1140 430L520 430C360 430 220 500 120 620Q88 662 120 704C200 820 350 880 530 884L1140 884Z';
  function nose(vaneA = 0, { cover = 0 } = {}) {
    let s = P(NOSE_D, INK, 10, WHITE);
    s += P('M236 508Q196 660 236 840', LINE, 6);
    s += P('M276 546L322 512L392 508L388 560L284 566Z', INK, 6, GLASS) + P('M408 506L478 504L478 560L404 560Z', INK, 6, GLASS) + P('M494 504L556 504L556 558L494 558Z', INK, 6, GLASS);
    s += rect(650, 520, 110, 260, 'none', LINE, 6, 24) + circle(735, 650, 8, LINE, 'none', 0);
    for (let x = 830; x < 1140; x += 62) s += circle(x, 560, 14, SKY, INK, 4);
    s += P('M300 830L1140 830', LINE, 5);
    s += vaneSmall(VANE[0], VANE[1], vaneA, 1.2);
    if (cover > 0) { // protective cover with a red streamer
      const c = G(P('M-40 -30Q-40 -44 -26 -44L96 -44Q118 -44 118 -22L118 22Q118 44 96 44L-26 44Q-40 44 -40 30Z', INK, 6, '#ECE6DD') +
        P('M100 40Q110 110 92 180L124 180Q130 110 118 40Z', INK, 5, RED), { x: VANE[0], y: VANE[1] - 140 * (1 - out(cover)), o: clamp(cover * 3) });
      s += c;
    }
    return s;
  }

  /* ---------------- simple twin jet, side view, nose LEFT; origin = fuselage centre ---------------- */
  function jet(vaneRel = 0, { vaneMark = 1 } = {}) {
    let s = P('M290 -30L360 -170L398 -170L372 -30Z', INK, 7, WHITE);
    s += P('M300 -10L400 -2L392 12L290 8Z', INK, 6, WHITE);
    s += P('M-340 0C-340 -30 -300 -44 -250 -44L300 -44Q360 -40 400 -12L400 10Q360 40 300 44L-250 44C-300 44 -340 30 -340 0Z', INK, 9, WHITE);
    s += P('M-322 -14L-292 -32L-250 -32L-252 -12Z', INK, 4, GLASS);
    for (let x = -200; x <= 280; x += 34) s += `<circle cx="${x}" cy="-12" r="6" fill="${SKY}" stroke="${INK}" stroke-width="2.5"/>`;
    s += P('M-20 24L110 84L72 86L-70 26Z', INK, 7, PALE);
    s += P('M-30 52Q-30 38 -6 38L70 38Q90 38 90 54Q90 70 70 70L-6 70Q-30 70 -30 56Z', INK, 6, WHITE);
    if (vaneMark > 0) s += G(circle(0, 0, 7, PALE, INK, 3) + G(P('M0 -6C-8 -6 -8 6 0 6L30 1L30 -1Z', INK, 3, WHITE), { r: vaneRel }), { x: -262, y: 12, o: vaneMark });
    return s;
  }
  function gear(k = 1) { return G(P('M-260 40L-260 70M40 40L40 72', INK, 7) + circle(-260, 78, 11, DARK, INK, 4) + circle(40, 80, 13, DARK, INK, 4), { o: k }); }
  function cloud(x, y, k = 1, o = 1) { return G(`<path d="M-90 20Q-96 -14 -60 -18Q-50 -52 -10 -46Q14 -70 46 -44Q90 -50 92 -10Q118 4 96 24Z" fill="${WHITE}" stroke="${LINE}" stroke-width="6"/>`, { x, y, s: k, o }); }

  /* ---------------- wing section (nose LEFT), pivot at (0,0) ---------------- */
  const FOIL = 'M-300 0C-300 -64 -170 -86 -30 -80L340 -8L340 6L-30 40C-180 50 -300 44 -300 0Z';
  const rot = (p, a) => { const r = a * Math.PI / 180; return [p[0] * Math.cos(r) - p[1] * Math.sin(r), p[0] * Math.sin(r) + p[1] * Math.cos(r)]; };

  /* ---------------- scene ---------------- */
  function scene(t) {
    let s = '';
    const flow = (y0, x0, x1, ph, c = LINE, w = 6) => { let g = ''; for (let i = 0; i < 4; i++) { const u = ((ph + i / 4) % 1); const x = mix(x0, x1, u); g += P(`M${r2(x)} ${y0}L${r2(x + 90)} ${y0}`, c, w) + P(`M${r2(x + 74)} ${y0 - 12}L${r2(x + 92)} ${y0}L${r2(x + 74)} ${y0 + 12}`, c, w); } return g; };

    // ---------- 1. hook: the nose, the vane ringed, magnifier, "?" ----------
    if (t < L[1] + .3) {
      const xo = exitOf(t, L[1]), wig = 14 * Math.sin(t * 5.5) * (1 - .5 * clamp(t / 3));
      let g = G(nose(wig) + drawPoly(arc(VANE[0] + 30, VANE[1], 92, -90, 270, 50), lin(t, -.35, .3), RED, 9), { x: -60, y: -40, s: 1.15 });
      const VW = [VANE[0] * 1.15 - 60, VANE[1] * 1.15 - 40];
      const mp = lin(t, -.25, .25);
      if (mp > 0) {
        let inner = rect(-200, -200, 400, 400, SKIN, 'none', 0, 0) + P('M-200 120L200 120', LINE, 5);
        for (let x = -170; x <= 170; x += 56) inner += circle(x, 150, 6, LINE, 'none', 0);
        inner += circle(0, 0, 70, PALE, INK, 7) + G(blade(170, 56), { r: wig }) + circle(0, 0, 16, DARK, INK, 5);
        g += magnifier(800, 1015, 168, inner, Math.min(1, mp), [VW[0] + 70, VW[1] + 40]);
      }
      g += qmark(230, 1060, lin(t, S('avión') - .1, S('avión') + .2), S('avión'), t);
      s += G(g, { x: xo.x, y: (1 - out(lin(t, 0, .3))) * -30, o: xo.o });
    }

    // ---------- 2. it spins freely like a weathervane and lines up with the air ----------
    if (t > L[1] - .15 && t < L[2] + .3) {
      const en = enterOf(t, L[1]), xo = exitOf(t, L[2]);
      let g = rect(40, 560, 1000, 420, SKIN, INK, 8, 0);
      for (let x = 70; x < 1040; x += 60) g += circle(x, 600, 6, LINE, 'none', 0) + circle(x, 940, 6, LINE, 'none', 0);
      const C = [540, 770];
      const sp = out(lin(t, L[1], E('libre') + .4)), tAl = S('alinea');
      let a = 35 - 900 * (1 - sp) + 30 * Math.sin((t - L[1]) * 4) * (1 - lin(t, E('libre'), tAl));
      a = mix(a, 0, io(lin(t, tAl - .15, tAl + .45))) + 4 * Math.sin(t * 6) * lin(t, tAl + .45, tAl + .8);
      g += circle(C[0], C[1], 120, PALE, INK, 8);
      for (let i = 0; i < 6; i++) { const [x, y] = polar(C[0], C[1], 96, i * 60 + 30); g += circle(x, y, 9, LIGHT, INK, 3); }
      g += G(blade(380, 96), { x: C[0], y: C[1], r: a }) + circle(C[0], C[1], 26, DARK, INK, 6);
      if (t < E('libre') + .3) for (let i = 0; i < 2; i++) g += drawPoly(arc(C[0], C[1], 300 + i * 30, a - 40 - i * 20, a - 4 - i * 20, 16), .9, LIGHT, 8);
      // weathervane icon
      const wv = back(lin(t, S('veleta') - .1, S('veleta') + .2)), wa = 26 * Math.sin((t - S('veleta')) * 4) * (1 - lin(t, tAl, tAl + .5));
      if (wv > 0) g += G(P('M0 0L0 180', INK, 8) + P('M-40 180L40 180', INK, 8) + G(P('M-90 0L60 0', INK, 8) + P('M-90 0L-66 -16L-66 16Z', INK, 5, RED) + P('M40 -26L70 0L40 26L54 0Z', INK, 5, WHITE), { r: wa }) + circle(0, 0, 9, DARK, INK, 3), { x: 200, y: 370, s: 1.25 * wv });
      // the air arrives from the left
      const ai = lin(t, tAl - .2, tAl + .2);
      if (ai > 0) for (const [y, d] of [[470, 0], [620, .3], [930, .6], [1080, .15]]) g += G(flow(y, 40, 980, (t * .9 + d) % 1, SKY, 8), { o: ai });
      s += G(g, { x: xo.x + en.x, o: xo.o * en.o });
    }

    // ---------- 3. it measures the angle between the air and the plane ----------
    if (t > L[2] - .15 && t < L[3] + .3) {
      const en = enterOf(t, L[2]), xo = exitOf(t, L[3]);
      const th = 14 * io(lin(t, S('ángulo') - .1, S('ángulo') + .45));
      const J = [650, 800], k = 1.0;
      let g = '';
      const ai = lin(t, S('llega') - .15, S('llega') + .25);
      for (const [y, d] of [[440, 0], [560, .5], [1000, .25], [1110, .75]]) g += G(flow(y, 40, 980, (t * .9 + d) % 1, SKY, 8), { o: ai });
      g += G(jet(-th), { x: J[0], y: J[1], r: th, s: k });
      // nose tip and the angle
      const Nt = [J[0] + rot([-340 * k, 0], th)[0], J[1] + rot([-340 * k, 0], th)[1]];
      const ax = lin(t, S('mide') - .1, S('mide') + .3);
      if (ax > 0) g += drawPoly([Nt, [Nt[0] - 260 * Math.cos(th * Math.PI / 180), Nt[1] - 260 * Math.sin(th * Math.PI / 180)]], ax, INK, 6, 'stroke-dasharray="16 12"');
      const air = lin(t, S('aire', 2) - .2, S('aire', 2) + .2);
      if (air > 0) g += arrow(Nt[0] - 280, Nt[1], Nt[0] - 10, Nt[1], air, SKY, 10);
      const arcP = lin(t, S('ángulo', 2) - .1, S('ángulo', 2) + .35);
      if (arcP > 0 && th > 1) g += `<path d="${pts([Nt, ...arc(Nt[0], Nt[1], 240, 180, 180 + th * clamp(arcP * 1.4), 20)])}Z" fill="${RED}" opacity="${r2(.22 * arcP)}"/>` + drawPoly(arc(Nt[0], Nt[1], 240, 180, 180 + th, 20), arcP, RED, 12);
      g += label('ÁNGULO', Nt[0] - 110, Nt[1] - 170, lin(t, S('ataque') - .15, S('ataque') + .1), 66);
      s += G(g, { x: xo.x + en.x, o: xo.o * en.o });
    }

    // ---------- 4. on the ground: washing, the cover, water that could freeze inside ----------
    if (t > L[3] - .15 && t < L[4] + .3) {
      const en = enterOf(t, L[3]), xo = exitOf(t, L[4]);
      const tLa = S('lavar'), tTa = S('tapa'), tAg = S('agua'), tCo = S('congelarse');
      const cover = lin(t, tTa - .15, tTa + .2);
      let g = P('M40 1120L1040 1120', INK, 8) + nose(0, { cover });
      // hose
      const hz = out(lin(t, tLa - .2, tLa + .2)), spray = lin(t, tLa, tLa + .2) * (1 - lin(t, tAg + .2, tAg + .5));
      g += G(P('M0 0L120 60', INK, 26) + P('M0 0L120 60', '#5B6B86', 16) + P('M120 60Q220 110 260 220', INK, 16), { x: 300 + 400 * (1 - hz), y: 980, o: hz });
      if (spray > 0) for (let i = 0; i < 14; i++) {
        const ph = ((t - tLa) * 1.8 + hash(i)) % 1, tgt = cover > .5 ? [VANE[0] + 40, VANE[1] + 40] : [VANE[0] + 20, VANE[1] + 20];
        let x = mix(300, tgt[0] + 60 * (hash(i + 3) - .5), ph), y = mix(980, tgt[1] + 60 * (hash(i + 5) - .5), ph) - 80 * Math.sin(Math.PI * ph);
        if (cover > .5 && ph > .8) { const b = (ph - .8) * 5; x += 120 * b * (hash(i + 7) - .3); y += 140 * b; }
        g += G(P('M0 -14Q10 4 0 10Q-10 4 0 -14Z', INK, 3, WATER), { x, y, o: spray * (1 - ph * .5) });
      }
      if (cover > .95) g += check(VANE[0] + 170, VANE[1] - 110, 110, lin(t, tTa + .15, tTa + .45));
      // magnifier: inside the vane base, a drop pools and freezes
      const mp = lin(t, tAg - .2, tAg + .15);
      if (mp > 0) {
        const dr = lin(t, tAg, S('dentro') + .3), fr = lin(t, tCo - .05, tCo + .45);
        let inner = rect(-220, -220, 440, 130, SKIN, INK, 7, 0);
        inner += rect(-120, -96, 240, 230, PALE, INK, 8, 10) + rect(-20, -150, 40, 260, LIGHT, INK, 6, 4) + rect(-150, -110, 300, 22, DARK, INK, 5, 4);
        inner += G(blade(170, 50), { x: -60, y: -170 });
        const dy = mix(-120, 90, inn(dr));
        if (dr > 0 && dr < 1) inner += G(P('M0 -22Q16 6 0 16Q-16 6 0 -22Z', INK, 4, WATER), { x: 60, y: dy });
        if (dr >= 1) inner += P('M-110 96Q0 80 110 96L110 126L-110 126Z', INK, 5, fr > 0 ? mix_c(fr) : WATER);
        if (fr > 0) { for (let i = 0; i < 6; i++) inner += G(P(pts([[0, 0], polar(0, 0, 44, i * 60)]), WHITE, 7) + P(pts([polar(0, 0, 26, i * 60), polar(0, 0, 40, i * 60 + 20)]), WHITE, 5), { x: 0, y: 60, s: back(fr), o: 1 }); }
        g += magnifier(800, 980, 190, inner, Math.min(1, mp), [VANE[0] + 40, VANE[1] + 30]);
      }
      s += G(g, { x: xo.x + en.x, o: xo.o * en.o });
    }
    function mix_c(u) { return u > .5 ? ICE : WATER; }

    // ---------- 5. re-hook: the real job is in flight ----------
    if (t > L[4] - .15 && t < L[5] + .3) {
      const en = enterOf(t, L[4]), xo = exitOf(t, L[5]);
      const roll = Math.max(0, t - L[4]), tUp = S('trabajo'), tVu = S('vuelo');
      const up = io(lin(t, tUp - .2, tUp + .3)), climb = io(lin(t, tUp, tVu + .5));
      let g = '';
      const gy = 1060 + 500 * climb;
      g += P(`M40 ${gy}L1040 ${gy}`, INK, 8);
      for (let i = 0; i < 6; i++) { const x = ((i * 200 + 600 * roll * (1 + roll * .5)) % 1200) - 100; g += rect(1040 - x, gy + 20, 110, 14, LIGHT, 'none', 0, 4); }
      for (const [x, y, k, d] of [[260, 430, 1.1, 0], [820, 520, .9, .3], [480, 700, .8, .6]]) { const c = out(lin(t, tUp + d * .4, tUp + d * .4 + .4)); if (c > 0) g += cloud(x + 300 * (t - tUp) * .4, y + 400 * (1 - c), k, c); }
      const jx = 560 - 80 * climb, jy = mix(1060 - 85, 720, climb), jr = 12 * up;
      g += G(jet(0, { vaneMark: 0 }) + gear(1 - lin(t, tVu - .3, tVu)), { x: jx, y: jy, r: jr, s: .85 });
      for (let i = 0; i < 3; i++) g += P(`M${r2(jx + 380 + i * 30)} ${r2(jy - 20 + i * 26)}L${r2(jx + 520 + i * 40)} ${r2(jy - 20 + i * 26)}`, LIGHT, 7, 'none', `opacity="${r2(.8 - i * .2)}"`);
      s += G(g, { x: xo.x + en.x, o: xo.o * en.o });
    }

    // ---------- 6. payoff: the angle grows, the wing loses lift and stalls ----------
    if (t > L[5] - .15 && t < L[6] + .3) {
      const en = enterOf(t, L[5]), xo = exitOf(t, L[6]);
      const tCr = S('crece'), tDe = S('demasiado'), tPi = S('pierde'), tPe = S('pérdida');
      const a = mix(4, 12, io(lin(t, tCr - .15, tCr + .4))) + mix(0, 10, io(lin(t, tDe - .1, tDe + .35)));
      const st = lin(t, tPi - .1, S('sustentación') + .4), drop = io(lin(t, tPe - .1, tPe + .45));
      const shake = t > tPe - .1 && t < tPe + .6 ? 5 * Math.sin(t * 60) : 0;
      const W0 = [560, 780 + 170 * drop + shake];
      let g = '';
      // air lines
      for (const [y0, k] of [[560, -2], [640, -1], [880, 1], [960, 2]]) {
        const ph = (t * 1.1 + k * .17) % 1;
        if (k < 0 && st > .1) { // upper lines peel off into swirls
          const ps = cubic([40, y0], [300, y0], [420, y0 - 30 * st], [600, y0 - 40 * st], 16);
          g += P(pts(ps), '#7E98B4', 8, 'none', `stroke-dasharray="40 22" stroke-dashoffset="${r2(-ph * 124)}"`);
          for (let j = 0; j < 3; j++) { const cx = 640 + j * 130 + 30 * Math.sin(t * 3 + j), cy = W0[1] - 120 + k * 40 + 20 * Math.cos(t * 4 + j), rr = 30 + 10 * j; g += G(drawPoly(arc(cx, cy, rr, t * 300 + j * 90, t * 300 + j * 90 + 300, 20), 1, '#7E98B4', 7), { o: st }); }
        } else {
          const lead = rot([-300, 0], a), yL = W0[1] + lead[1] + (k < 0 ? -40 : 30) * Math.abs(k), yT = W0[1] + rot([340, 0], a)[1] + (k < 0 ? -24 : 26) * Math.abs(k);
          const ps = cubic([40, y0], [W0[0] - 340, y0], [W0[0] - 200, yL], [W0[0] + 120, mix(yL, yT, .6)], 14).concat(cubic([W0[0] + 120, mix(yL, yT, .6)], [W0[0] + 300, yT], [W0[0] + 420, y0 + (W0[1] - 780)], [1040, y0 + (W0[1] - 780)], 10).slice(1));
          g += P(pts(ps), '#7E98B4', 8, 'none', `stroke-dasharray="40 22" stroke-dashoffset="${r2(-ph * 124)}"`);
        }
      }
      // the wing
      g += G(P(FOIL, INK, 10, WHITE) + P('M-200 -20L260 -10', LINE, 5), { x: W0[0], y: W0[1], r: a });
      // angle arc (chord vs air)
      const arcC = [W0[0] - 300, W0[1]], ap = lin(t, tCr - .25, tCr + .1);
      if (ap > 0) {
        const hot = lin(t, tDe - .1, tDe + .2), c = hot > .5 ? RED : INK;
        g += P(`M${arcC[0] - 220} ${arcC[1]}L${arcC[0] + 40} ${arcC[1]}`, INK, 5, 'none', `stroke-dasharray="14 10" opacity="${r2(ap)}"`);
        const ang = arc(W0[0], W0[1], 300, 180, 180 + a, 16);
        g += drawPoly(ang, ap, c, 12 + 4 * hot * (1 + Math.sin(t * 16)) * .5);
      }
      // lift arrow
      const lp = out(lin(t, L[5] - .05, L[5] + .35)), len = mix(250, 60, io(st)) * lp;
      if (lp > 0) g += arrow(W0[0] - 40, W0[1] - 70, W0[0] - 40, W0[1] - 70 - len, 1, st > .5 ? GRAY : INK, 14);
      if (t > tPe - .05) g += burst(W0[0], W0[1], tPe, t, { n: 12, r0: 60, r1: 260, w: 10 });
      s += G(g, { x: xo.x + en.x, o: xo.o * en.o });
    }

    // ---------- 7. cockpit (back part; the nose skin and the warning are in front()) ----------
    if (t > L[6] - .25) {
      const en = enterOf(t, L[6] - .1);
      s += G(lib.cockpitSeat(490, 980, .8).back, { x: en.x, o: en.o });
    }
    return s;
  }

  function front(t) {
    if (t < L[6] - .25) return '';
    const en = enterOf(t, L[6] - .1), tAv = S('avisa', 2), tAn = S('antes'), tAl = S('alarma');
    let g = lib.cockpitSeat(490, 980, .8).front;
    // angle gauge on the nose skin: a pointer climbs and stops just below the red zone
    const gx = 905, gy0 = 1150, gy1 = 920;
    g += rect(gx - 34, gy1 - 10, 68, gy0 - gy1 + 20, WHITE, INK, 7, 10) + rect(gx - 30, gy1 - 6, 60, 60, RED, 'none', 0, 6);
    for (let y = gy1 + 70; y < gy0; y += 30) g += P(`M${gx - 30} ${y}L${gx - 12} ${y}`, INK, 4);
    const pv = mix(gy0 - 30, gy1 + 66, io(lin(t, tAv - .1, tAn + .2))) + 3 * Math.sin(t * 9) * lin(t, tAn + .2, tAn + .4);
    g += P(`M${gx + 40} ${r2(pv)}L${gx + 70} ${r2(pv - 18)}L${gx + 70} ${r2(pv + 18)}Z`, INK, 5, INK) + P(`M${gx - 30} ${r2(pv)}L${gx + 40} ${r2(pv)}`, INK, 6);
    // warning light on the glareshield + PÉRDIDA on the nose
    const on = t > tAn + .15, blink = on ? (Math.sin((t - tAn) * 14) > -.2 ? 1 : .35) : 0;
    g += rect(580, 846, 130, 32, on ? RED : DARK, INK, 4, 8);
    if (on) { g += G(rect(560, 830, 170, 64, 'none', RED, 6, 14), { o: .6 * blink }); g += burst(645, 862, tAn + .15, t, { n: 10, r0: 50, r1: 150, w: 8 }); }
    const lab = lin(t, tAl - .1, tAl + .15);
    if (lab > 0) g += G(label('PÉRDIDA', 0, 0, lab, 96), { x: 430, y: 1010, o: blink || 1 });
    const sg = S('Sigue');
    for (const [x, y, d] of [[300, 900, 0], [760, 960, .15], [600, 1120, .3], [200, 1100, .45]]) { const k = lin(t, sg + d, sg + d + .3); if (k > 0) g += star(x, y, 26 * back(k) * (1 + .2 * Math.sin((t - sg - d) * 7)), 1); }
    return G(g, { x: en.x, o: en.o });
  }

  return {
    titles: [
      { time: 0, parts: [['¿DE QUÉ', 'ink'], ['AVISA?', 'red']] },
      { at: 'Gira', offset: -.15, parts: [['UNA', 'ink'], ['VELETA', 'red']] },
      { at: 'mide', offset: -.2, parts: [['MIDE EL', 'ink'], ['ÁNGULO', 'red']] },
      { at: 'lavar', offset: -.2, parts: [['AL LAVAR,', 'ink'], ['SE TAPA', 'red']] },
      { at: 'Pero', offset: -.1, parts: [['OJO…', 'red']] },
      { at: 'crece', offset: -.3, parts: [['¿Y SI', 'ink'], ['CRECE?', 'red']] },
      { at: 'pérdida', offset: -.1, parts: [['¡PÉRDIDA!', 'red']] },
      { at: 'Ella', offset: -.1, parts: [['AVISA', 'ink'], ['ANTES', 'red']] },
      { at: 'Sigue', offset: -.1, parts: [['MAÑANA,', 'ink'], ['OTRO DATO', 'red']] }
    ],
    keys: ['aletita', 'veleta', 'ángulo', 'tapa', 'congelarse', 'vuelo', 'demasiado', 'pérdida', 'alarma', 'mañana'],
    punch: ['aletita', 'Gira', 'ataque', 'tapa', 'gran', 'demasiado', 'pérdida', 'alarma'],
    gestures: [{ at: 'aletita', kind: 'palms' }, { at: 'veleta', kind: 'present' }, { at: 'tapa', kind: 'point' }, { at: 'gran', kind: 'up' }, { at: 'pérdida', kind: 'wow' }, { at: 'Sigue', kind: 'palms' }],
    moves: [{ at: 'Ella', offset: -.45, to: { x: 490, y: 980, s: .8, pose: 'sit' } }, { at: 'Sigue', offset: .1, to: 'corner' }],
    front,
    sfx: [
      { time: 0, sound: 'air-short', gain: -16 }, { time: .1, sound: 'pop2', gain: -15 },
      { at: 'aletita', sound: 'tick', gain: -14 }, { at: 'avión', sound: 'pop', gain: -12 },
      { at: 'Gira', offset: -.1, sound: 'whoosh', gain: -14 }, { at: 'libre', sound: 'whoosh-short', gain: -16 },
      { at: 'veleta', sound: 'pop2', gain: -15 }, { at: 'alinea', sound: 'air-long', gain: -15 }, { at: 'aire', offset: .1, sound: 'click', gain: -16 },
      { at: 'mide', offset: -.1, sound: 'whoosh-soft', gain: -15 }, { at: 'ángulo', sound: 'tick2', gain: -15 }, { at: 'llega', sound: 'air-short', gain: -16 },
      { at: 'ataque', sound: 'pop', gain: -13 },
      { at: 'lavar', offset: -.1, sound: 'splash', gain: -13 }, { at: 'tapa', sound: 'metal-latch', gain: -12 }, { at: 'tapa', offset: .3, sound: 'confirm2', gain: -15 },
      { at: 'agua', sound: 'bubble', gain: -14 }, { at: 'congelarse', sound: 'crack', gain: -15 }, { at: 'congelarse', offset: .1, sound: 'sparkle', gain: -17 },
      { at: 'Pero', offset: -.05, sound: 'whoosh-drop', gain: -13 }, { at: 'gran', sound: 'tick', gain: -14 }, { at: 'trabajo', sound: 'air-long', gain: -12 },
      { at: 'vuelo', sound: 'whoosh-soft', gain: -15 },
      { at: 'crece', sound: 'tick', gain: -15 }, { at: 'demasiado', sound: 'tick3', gain: -13 }, { at: 'pierde', sound: 'whoosh-soft', gain: -14 },
      { at: 'pérdida', offset: -.04, sound: 'whoosh-drop', gain: -11 }, { at: 'pérdida', offset: .08, sound: 'hit', gain: -12 },
      { at: 'Ella', offset: -.2, sound: 'whoosh-soft', gain: -15 }, { at: 'avisa', n: 2, sound: 'tick', gain: -15 },
      { at: 'antes', offset: .15, sound: 'error', gain: -11 }, { at: 'alarma', sound: 'error', gain: -12 }, { at: 'pilotos', sound: 'pop2', gain: -15 },
      { at: 'Sigue', sound: 'sparkle', gain: -13 }
    ],
    tail: .7,
    scene
  };
};
