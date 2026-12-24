'use strict';
/* "Puede salvarte la vida. ¿Cada cuánto prueban este tobogán?" — how often evacuation slides are tested.
 * Relay: an open door, a person slides down the inflated slide; a small calendar with a red "?" (kept until the payoff) →
 * the door with the folded pack at its foot: the door opens, the slide drops and inflates →
 * the gas bottle and its gauge: El Técnico walks in and points, the needle swings into the green, check →
 * re-hook (OJO): the gauge stays green, but the closed pack gets a big red "?" →
 * cutaway: a fold packed wrong (red), then a seam that splits and leaks: the slide sags, X →
 * the plane in the hangar: one door ringed, its slide deploys for a test, PRUEBA, check →
 * the workshop: the slide lies on the floor and inflates, a seam is checked; the calendar flips to 3 AÑOS →
 * a +15 AÑOS tag: the calendar flips to CADA AÑO; shine and sparkles to the end. */
module.exports = ({ lib, words, tx }) => {
  const S = (q, n) => words.start(q, n), E = (q, n) => words.end(q, n);
  const { G, about, P, pts, circle, rect, lin, out, inn, io, back, clamp, mix, drawPoly, arc, check, cross, star, burst, r2, hash, arrow, magnifier, polar } = lib;
  const { INK, RED, WHITE, GRAY, LIGHT, DARK, SKY, SHADE, LINE } = lib;
  const YEL = '#F2C14E', YEL2 = '#D9A42C', SKIN = '#EDE8E1', GREEN = '#5FA35A', BAG = '#B9B2A8';
  const L = Array.from({ length: 9 }, (_, i) => words.list.find(w => w.line === i).start);
  const exitOf = (t, a) => { const u = lin(t, a - .08, a + .3); return { x: -1100 * inn(u), o: 1 - u }; };

  /* ---------------- drawings ---------------- */
  // inflated slide from the sill edge [A0,A1] to the foot edge [B0,B1]; p = inflation 0..1
  function slide(A0, A1, B0, B1, p = 1, { seam = 0, sag = 0 } = {}) {
    if (p <= 0) return '';
    const q = out(p), b0 = [mix(A0[0], B0[0], q), mix(A0[1], B0[1], q) + sag * 60], b1 = [mix(A1[0], B1[0], q), mix(A1[1], B1[1], q) + sag * 110];
    const w = 8 + 26 * q;
    let s = P(pts([A0, A1, b1, b0]) + 'Z', INK, 7, YEL);
    for (let i = 1; i < 4; i++) { const u = i / 4; s += P(pts([[mix(A0[0], b0[0], u), mix(A0[1], b0[1], u)], [mix(A1[0], b1[0], u), mix(A1[1], b1[1], u)]]), YEL2, 5); }
    for (const [a, b] of [[A0, b0], [A1, b1]]) s += P(pts([a, b]), INK, w + 10) + P(pts([a, b]), YEL, w);
    s += P(pts([A0, A1]), INK, w + 10) + P(pts([A0, A1]), YEL, w) + P(pts([b0, b1]), INK, w + 6) + P(pts([b0, b1]), YEL, w - 4);
    if (seam > 0) { const m = [mix(A1[0], b1[0], .55), mix(A1[1], b1[1], .55)]; s += drawPoly([[m[0] - 30, m[1] - 18], [m[0] - 10, m[1] - 4], [m[0] + 6, m[1] - 14], [m[0] + 26, m[1] + 2]], seam, RED, 7); }
    return s;
  }
  function pack(x, y, w, h, folds = 0) { // folded slide pack (bag) with zig-zag folds visible when folds > 0
    let s = rect(x, y, w, h, BAG, INK, 8, 22);
    if (folds > 0) { let z = []; for (let i = 0; i <= 10; i++) z.push([x + 24 + (w - 48) * i / 10, y + h / 2 + (i % 2 ? -1 : 1) * (h / 2 - 22)]); s += drawPoly(z, folds, YEL2, 9); }
    return s;
  }
  function door(x, y, w, h, o = 0) { // door panel seen from outside, sliding right as it opens
    const dx = w * 1.05 * io(o);
    let s = rect(x, y, w, h, '#3B3833', INK, 9, 26); // the opening
    s += rect(x + dx, y, w, h, WHITE, INK, 9, 26) + rect(x + dx + w * .3, y + 50, w * .4, w * .48, SKY, INK, 6, w * .2);
    s += rect(x + dx + w - 46, y + h * .5 - 14, 30, 28, LIGHT, INK, 5, 6);
    return s;
  }
  function gaugeFace(cx, cy, R, ang) { // dial, red / green bands, needle at ang (deg, -210 .. 30)
    let s = circle(cx, cy, R, WHITE, INK, 10);
    s += P(pts(arc(cx, cy, R - 22, -210, -120, 20)), RED, 16) + P(pts(arc(cx, cy, R - 22, -100, 30, 24)), GREEN, 16);
    for (let a = -210; a <= 30; a += 30) s += P(pts([polar(cx, cy, R - 8, a), polar(cx, cy, R - 38, a)]), INK, 5);
    s += P(pts([[cx, cy], polar(cx, cy, R - 30, ang)]), INK, 9) + circle(cx, cy, 14, INK, INK, 2);
    return s;
  }
  function bottle(cx, cy, k = 1, ang = -200) { // gas cylinder lying horizontal, gauge on top
    let s = P(`M${cx - 260 * k} ${cy - 90 * k}L${cx + 170 * k} ${cy - 90 * k}Q${cx + 260 * k} ${cy - 90 * k} ${cx + 260 * k} ${cy}Q${cx + 260 * k} ${cy + 90 * k} ${cx + 170 * k} ${cy + 90 * k}L${cx - 260 * k} ${cy + 90 * k}Q${cx - 300 * k} ${cy + 90 * k} ${cx - 300 * k} ${cy}Q${cx - 300 * k} ${cy - 90 * k} ${cx - 260 * k} ${cy - 90 * k}Z`, INK, 9, '#D7DADF');
    s += P(`M${cx - 200 * k} ${cy - 50 * k}L${cx + 150 * k} ${cy - 50 * k}`, WHITE, 12 * k, 'none', 'opacity=".8"');
    s += rect(cx - 90 * k, cy - 150 * k, 60 * k, 62 * k, LIGHT, INK, 7, 8) + rect(cx + 270 * k, cy - 30 * k, 60 * k, 60 * k, LIGHT, INK, 7, 8);
    s += gaugeFace(cx - 60 * k, cy - 245 * k, 115 * k, ang);
    return s;
  }
  function calendar(cx, cy, k, body, flip = 0) { // body: svg drawn centred at (0, 30)
    let s = rect(-110, -100, 220, 220, WHITE, INK, 9, 22) + rect(-110, -100, 220, 62, RED, INK, 9, 22) + rect(-102, -60, 204, 24, RED, 'none', 0, 0);
    s += P('M-55 -122L-55 -78M55 -122L55 -78', INK, 12);
    s += body;
    if (flip > 0 && flip < 1) { const h = 190 * Math.sin(flip * Math.PI); s += P(`M-104 -34L104 -34L104 ${r2(-34 + h)}L-104 ${r2(-34 + h)}Z`, INK, 6, WHITE); }
    return G(s, { x: cx, y: cy, s: k });
  }
  const T = (str, size, c = INK, y = 0) => tx(str, 'title', size, c, 0, y, 'middle');
  function fuselageWall() { let s = rect(40, 330, 1000, 760, SKIN, 'none', 0, 0); for (const y of [370, 1050]) for (let x = 70; x <= 1010; x += 40) s += `<circle cx="${x}" cy="${y}" r="5" fill="${GRAY}"/>`; return s; }

  /* ---------------- scene ---------------- */
  function scene(t) {
    let s = '';
    // 0. hook: an open door high up, a person slides down to the ground
    if (t < L[1] + .35) {
      const xo = exitOf(t, L[1]);
      let g = P('M40 1140L1040 1140', INK, 8);
      g += P('M40 340L700 340Q780 340 780 420L780 700Q780 740 740 740L40 740Z', INK, 10, WHITE);
      for (let x = 120; x <= 360; x += 80) g += circle(x, 480, 24, SKY, INK, 6);
      g += rect(480, 410, 170, 300, '#3B3833', INK, 9, 24) + rect(660, 400, 90, 300, WHITE, INK, 8, 20).replace('/>', ' transform="skewY(-8) translate(0 96)"/>');
      const A0 = [480, 706], A1 = [650, 706], B0 = [790, 1132], B1 = [1010, 1100];
      g += slide(A0, A1, B0, B1, 1);
      // the sliding passenger (loops down the slide)
      const u = ((t + .35) / 1.6) % 1, k = clamp(t / 3.2);
      const px = mix(560, 860, u), py = mix(720, 1090, u);
      const a = lib.actor({ x: 0, feetY: 0, s: .72, look: .6, mouth: 'o' });
      g += G(G(a.svg, { r: -36 }), { x: px + 40, y: py - 10, o: u < .9 ? 1 : 1 - (u - .9) * 10 });
      if (t < 2.4) for (let i = 0; i < 3; i++) g += P(`M${r2(px - 60 - i * 28)} ${r2(py - 80 - i * 6)}L${r2(px - 120 - i * 36)} ${r2(py - 160 - i * 8)}`, LIGHT, 6, 'none', `opacity="${r2(.8 - i * .2)}"`);
      const life = back(lin(t, S('vida') - .1, S('vida') + .2));
      if (life > 0) g += G(P('M0 26L-40 -10Q-56 -40 -30 -52Q-10 -58 0 -34Q10 -58 30 -52Q56 -40 40 -10Z', INK, 7, RED), { x: 330, y: 930, s: 1.8 * life * (1 + .08 * Math.sin(t * 9)) });
      s += G(g, { x: xo.x, o: xo.o });
    }
    // the calendar with "?" (the answer, hidden until the payoff), top-right from "Cada cuánto" until line 7
    const tC = S('Cada'), t7 = S('tres'), tAn = S('cada', 3);
    if (t > tC - .1) {
      const pop = back(lin(t, tC - .1, tC + .2));
      const big = io(lin(t, L[6] - .1, L[6] + .45)); // grows into the payoff
      const cx = mix(930, 590, big), cy = mix(410, 530, big), k = mix(.55, 1.2, big) * Math.max(.01, pop);
      const f1 = lin(t, t7 - .25, t7 + .1), f2 = lin(t, tAn - .25, tAn + .1);
      let body;
      if (t < t7 - .1) body = T('?', 150, RED, 95) ;
      else if (t < tAn - .1) body = T('3', 120, INK, 70) + T('AÑOS', 46, RED, 112);
      else body = T('CADA', 52, INK, 22) + T('AÑO', 74, RED, 98);
      const wob = t < L[6] ? 3 * Math.sin(t * 4) : 0;
      s += G(calendar(0, 0, k, body, t < tAn ? f1 : f2), { x: cx, y: cy, r: wob });
      s += burst(cx, cy, t7 + .05, t, { n: 14, r0: 170, r1: 260, c: RED, w: 9 }) + burst(cx, cy, tAn + .05, t, { n: 14, r0: 170, r1: 260, c: RED, w: 9 });
    }
    // 1. the door with the folded pack; it opens and the slide inflates by itself
    if (t > L[1] - .1 && t < L[2] + .35) {
      const xo = exitOf(t, L[2]), e = out(lin(t, L[1] - .1, L[1] + .3));
      const td = S('doblado'), te = S('emergencia'), ti = S('infla');
      let g = fuselageWall() + P('M40 1150L1040 1150', INK, 8);
      const op = lin(t, te - .1, te + .5);
      const DX = 170, DY = 380, DW = 250, DH = 440;
      g += door(DX, DY, DW, DH, op);
      // the pack sits at the foot of the door, folds show on "doblado"
      const pk = out(lin(t, ti - .25, ti + .05));
      const fo = lin(t, td - .1, td + .4);
      if (pk < 1) g += G(pack(DX + 10, DY + DH - 120, DW - 20, 100, fo), { x: 120 * io(op), y: 60 * pk, o: 1 - pk });
      const A0 = [DX + 14, DY + DH - 6], A1 = [DX + DW - 14, DY + DH - 6], B0 = [DX + 470, 1142], B1 = [DX + 800, 1110];
      const inf = lin(t, ti - .15, ti + .9);
      g += slide(A0, A1, B0, B1, inf);
      if (inf > 0 && inf < 1) for (let i = 0; i < 5; i++) { const a = -60 + i * 30; g += P(pts([polar(A1[0], A1[1], 40 + 120 * inf, a), polar(A1[0], A1[1], 80 + 140 * inf, a)]), LIGHT, 6, 'none', `opacity="${r2(1 - inf)}"`); }
      const lab = back(lin(t, S('solo') - .05, S('solo') + .2));
      if (lab > 0) g += G(T('¡SOLO!', 70, RED), { x: 800, y: 560, s: lab });
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 2. the gas bottle and its gauge; El Técnico checks the pressure
    const BC = [380, 900];
    if (t > L[2] - .1 && t < L[4] + .35) {
      const xo = exitOf(t, L[4]), e = out(lin(t, L[2] - .1, L[2] + .3));
      const tg = S('gas'), tp = S('presión'), tp2 = S('presión', 2);
      const needle = mix(-200, -35, out(lin(t, tp - .3, tp + .45))) + (t > tp + .45 ? 2 * Math.sin(t * 9) : 0);
      const sh = io(lin(t, L[3] - .1, L[3] + .4)); // re-hook: bottle shrinks left
      let g = '';
      let b = bottle(BC[0], BC[1], 1, needle);
      // gas puffs from the valve on "gas"
      const gp = lin(t, tg - .1, tg + .9);
      if (gp > 0 && gp < 1) for (let i = 0; i < 4; i++) { const u = (gp * 1.6 + i * .25) % 1; b += circle(BC[0] + 300 + 160 * u, BC[1] - 10 - 60 * u + 20 * Math.sin(i * 2), 14 + 28 * u, WHITE, LIGHT, 4).replace('/>', ` opacity="${r2(1 - u)}"/>`); }
      const ck = lin(t, tp + .3, tp + .6);
      if (ck > 0) b += check(BC[0] + 130, BC[1] - 320, 120, ck, GREEN, 20);
      const ring = lin(t, tp - .2, tp + .2);
      if (ring > 0) b += drawPoly(arc(BC[0] - 60, BC[1] - 245, 140, -90, 270, 50), ring * (1 - sh), RED, 7);
      g += about(b, BC[0], BC[1], { s: mix(1, .62, sh), x: mix(0, -150, sh), y: mix(0, -260, sh) });
      // re-hook: the closed pack and a big "?"
      if (sh > 0) {
        const pin = out(lin(t, L[3] - .05, L[3] + .4));
        let pkg = pack(470, 800, 440, 190, 0) + P('M500 830L880 830', LIGHT, 6);
        const q = back(lin(t, S('todo') - .15, S('todo') + .15));
        if (q > 0) pkg += G(T('?', 260, RED, 90), { x: 690, y: 690, s: q * (1 + .05 * Math.sin(t * 8)), r: 6 * Math.sin(t * 4) });
        g += G(pkg, { x: 500 * (1 - pin), o: pin });
      }
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 4. what can fail: a wrong fold, then a weak seam that leaks
    if (t > L[4] - .1 && t < L[5] + .35) {
      const xo = exitOf(t, L[5]), e = out(lin(t, L[4] - .1, L[4] + .3));
      const tm = S('mal'), tc = S('costura'), tf = S('fallar');
      let g = '';
      // cutaway of the pack, one fold twisted (red)
      const cut = out(lin(t, L[4] - .05, L[4] + .35)), cutOut = io(lin(t, tc - .35, tc + .1));
      if (cutOut < 1) {
        let c = rect(100, 500, 820, 260, BAG, INK, 9, 30) + rect(130, 530, 760, 200, '#E9E4DC', INK, 5, 18);
        for (let i = 0; i < 6; i++) { const y = 550 + i * 30; c += P(`M180 ${y}L${i === 3 ? 520 : 900} ${y}`, YEL2, 14); }
        const bad = lin(t, tm - .1, tm + .3);
        if (bad > 0) c += drawPoly([[520, 640], [600, 600], [680, 680], [760, 600], [840, 680], [880, 640]], bad, RED, 14);
        if (bad > .6) c += drawPoly(arc(700, 640, 150, -90, 270, 40), lin(t, tm + .1, tm + .4), RED, 7);
        g += G(c, { y: -80 * cutOut + 60 * (1 - cut), o: cut * (1 - cutOut) });
      }
      // the inflated slide with a seam that splits: it sags, X
      const sl = out(lin(t, tc - .35, tc + .1));
      if (sl > 0) {
        const seam = lin(t, S('débil') - .1, S('débil') + .35), sag = io(lin(t, tf - .3, tf + .5));
        let z = rect(80, 470, 60, 260, LIGHT, INK, 8, 10);
        z += slide([140, 520], [140, 720], [900, 1000], [960, 1120], 1, { seam, sag });
        if (seam > .5) for (let i = 0; i < 5; i++) { const u = ((t - S('débil')) * 1.3 + i * .2) % 1, m = [mix(140, 960, .55), mix(720, 1120, .55)]; z += P(`M${r2(m[0] + 20 + 60 * u)} ${r2(m[1] + 10 + 30 * u)}l${r2(30 + 20 * u)} ${r2(8)}`, SKY, 7, 'none', `opacity="${r2(1 - u)}"`); }
        const xx = lin(t, tf - .05, tf + .25);
        if (xx > 0) z += cross(560, 640, 170, xx, RED, 26);
        g += G(z, { x: 600 * (1 - sl), o: sl });
      }
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 5. the plane in the hangar: one door ringed, its slide deploys as a test
    if (t > L[5] - .1 && t < L[6] + .35) {
      const xo = exitOf(t, L[6]), e = out(lin(t, L[5] - .1, L[5] + .3));
      const ta = S('algunos'), td = S('despliegan'), tpr = S('prueba');
      let g = P('M40 1130L1040 1130', INK, 8) + P('M40 340L1040 340', LIGHT, 6);
      for (let x = 80; x <= 1000; x += 115) g += P(`M${x} 340L${x + 60} 380`, LIGHT, 5);
      // fuselage (nose to the right), three doors
      g += P('M40 520L820 520Q960 520 1010 610Q1030 650 1000 690Q960 760 820 760L40 760Z', INK, 10, WHITE);
      g += P('M890 560Q950 560 985 620L900 620Z', INK, 5, SKY);
      for (let x = 120; x <= 720; x += 60) if (x < 260 || x > 340) g += circle(x, 600, 13, SKY, INK, 4);
      const doors = [[260, 560], [760, 560]];
      for (const [x, y] of doors) g += rect(x, y, 80, 150, WHITE, INK, 6, 16);
      g += P('M500 760L500 1060M780 760L780 1080', INK, 10) + circle(500, 1090, 34, DARK, INK, 6) + circle(780, 1094, 28, DARK, INK, 6);
      const rg = lin(t, ta - .1, ta + .25);
      if (rg > 0) g += drawPoly(arc(300, 635, 110, -90, 270, 40), rg, RED, 8);
      const inf = lin(t, td - .1, td + .9);
      if (inf > 0) g += rect(260, 560, 80, 150, '#3B3833', INK, 6, 16);
      g += slide([262, 708], [338, 708], [60, 1124], [220, 1124], inf);
      const lab = back(lin(t, tpr - .05, tpr + .2));
      if (lab > 0) g += G(T('PRUEBA', 70, RED), { x: 610, y: 440, s: lab });
      const ck = lin(t, tpr + .3, tpr + .6);
      if (ck > 0) g += check(420, 950, 150, ck, RED, 22);
      if (inf > .95) for (const [sx, sy, d] of [[140, 900, 0], [380, 1060, .15]]) { const k = lin(t, td + .9 + d, td + 1.2 + d); if (k > 0) g += star(sx, sy, 22 * back(k), 1 - lin(t, L[6] - .2, L[6])); }
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 6–8. the workshop: the slide on the floor inflates and is checked; +15 years tag
    if (t > L[6] - .1) {
      const e = out(lin(t, L[6] - .1, L[6] + .3));
      const tt = S('taller'), ti = S('infla', 3), tr = S('revisa', 2), t15 = S('quince');
      let g = P('M40 1130L1040 1130', INK, 8) + P('M40 1130L1040 1130', LIGHT, 20, 'none', 'opacity=".4"');
      // bench sign TALLER
      const sg = back(lin(t, tt - .1, tt + .15));
      if (sg > 0) g += G(rect(-120, -40, 240, 80, WHITE, INK, 7, 12) + T('TALLER', 54, INK, 20), { x: 240, y: 410, s: sg });
      // the slide lying on the floor, seen at an angle: inflates from flat
      const inf = lin(t, ti - .2, ti + 1);
      const flat = 1 - out(inf);
      const A0 = [100, 1010], A1 = [240, 1100], B0 = [560, 850 + 120 * flat], B1 = [720, 940 + 80 * flat];
      g += slide(A0, A1, B0, B1, mix(.15, 1, out(inf)));
      // the hose to the test bottle
      g += P('M80 1060Q60 1120 40 1120', INK, 8) ;
      // seam check: magnifier with a smooth seam and a check
      const mg = lin(t, tr - .15, tr + .2) * (1 - lin(t, t15 - .3, t15));
      if (mg > 0) {
        let inner = rect(-200, -200, 400, 400, YEL, 'none', 0, 0) + P('M-200 10Q0 -10 200 10', YEL2, 10) + P('M-200 10Q0 -10 200 10', INK, 3, 'none', 'stroke-dasharray="14 10"');
        inner += check(0, -70, 120, lin(t, tr + .1, tr + .4), RED, 18);
        g += magnifier(290, 690, 140, inner, mg, [mix(A0[0], B0[0], .6), mix(A0[1], B0[1], .6)]);
      }
      // +15 AÑOS tag on the slide, the fabric shows its age
      const tg = back(lin(t, t15 - .1, t15 + .2));
      if (tg > 0) {
        for (let i = 0; i < 5; i++) g += circle(mix(220, 600, hash(i)), mix(930, 1040, hash(i + 3)), 14 + 10 * hash(i + 7), '#C7B184', 'none', 0).replace('/>', ` opacity="${r2(.6 * clamp(tg))}"/>`);
        g += G(rect(-130, -46, 260, 92, WHITE, RED, 7, 14) + T('+15 AÑOS', 54, RED, 20) + P('M-130 0L-200 70', INK, 5), { x: 300, y: 790, s: tg, r: -6 });
      }
      // final shine on the slide and sparkles
      const tS = S('Sigue'), shn = lin(t, tS - .1, tS + .9);
      if (shn > 0 && shn < 1) { const x = mix(80, 760, shn); g += `<path d="M${r2(x)} 1110L${r2(x + 40)} 1110L${r2(x + 130)} 860L${r2(x + 90)} 860Z" fill="#FFFFFF" opacity=".75"/>`; }
      if (t > tS) for (const [sx, sy, d] of [[620, 820, 0], [180, 900, .15], [940, 760, .3]]) { const k = lin(t, tS + d, tS + d + .3); if (k > 0) g += star(sx, sy, 26 * back(k) * (1 + .2 * Math.sin((t - tS) * 7)), 1); }
      s = G(g, { o: e, y: 40 * (1 - e) }) + s; // under the calendar
    }
    return s;
  }

  return {
    titles: [
      { time: 0, parts: [['¿CADA', 'ink'], ['CUÁNTO?', 'red']] },
      { at: 'Va', offset: -.15, parts: [['SE INFLA', 'ink'], ['SOLO', 'red']] },
      { at: 'Lo', offset: -.15, parts: [['LA', 'ink'], ['PRESIÓN', 'red']] },
      { at: 'Pero', offset: -.15, parts: [['OJO', 'red']] },
      { at: 'Un', offset: -.15, parts: [['LO QUE', 'ink'], ['FALLA', 'red']] },
      { at: 'Por', offset: -.15, parts: [['PRUEBA EN', 'ink'], ['EL AVIÓN', 'red']] },
      { at: 'tres', offset: -.1, parts: [['CADA', 'ink'], ['3 AÑOS', 'red']] },
      { at: 'cada', n: 3, offset: -.1, parts: [['+15:', 'ink'], ['CADA AÑO', 'red']] },
      { at: 'Sigue', offset: -.1, parts: [['MAÑANA,', 'ink'], ['OTRO DATO', 'red']] }
    ],
    keys: ['vida', 'infla', 'presión', 'todo', 'costura', 'prueba', 'tres', 'año'],
    punch: ['vida', 'infla', 'presión', 'Pero', 'costura', 'despliegan', 'tres', { at: 'cada', n: 3 }],
    gestures: [
      { at: 'Cada', kind: 'wow' }, { at: 'presión', kind: 'point' }, { at: 'Pero', kind: 'stop' },
      { at: 'fallar', kind: 'stop' }, { at: 'despliegan', kind: 'point' }, { at: 'tres', kind: 'up' }, { at: 'Sigue', kind: 'palms' }
    ],
    moves: [
      { at: 'técnico', offset: -.35, to: { x: 820, y: 1180, s: .85, pose: 'stand' } },
      { at: 'Pero', offset: -.2, to: 'corner' },
      { at: 'taller', offset: -.3, to: { x: 935, y: 1180, s: .72, pose: 'stand' } }
    ],
    sfx: [
      { time: 0, sound: 'whoosh', gain: -14 }, { time: .2, sound: 'air-short', gain: -16 },
      { at: 'vida', sound: 'pop', gain: -12 }, { at: 'Cada', sound: 'pop2', gain: -13 }, { at: 'tobogán', sound: 'whoosh-short', gain: -16 },
      { at: 'Va', offset: -.1, sound: 'whoosh-soft', gain: -15 }, { at: 'doblado', sound: 'page-flip', gain: -15 },
      { at: 'emergencia', sound: 'metal-latch', gain: -12 }, { at: 'infla', offset: -.15, sound: 'air-long', gain: -11 }, { at: 'solo', sound: 'pop', gain: -13 },
      { at: 'Lo', offset: -.1, sound: 'whoosh-soft', gain: -15 }, { at: 'gas', sound: 'air-short', gain: -14 },
      { at: 'técnico', sound: 'step1', gain: -19 }, { at: 'técnico', offset: .3, sound: 'step2', gain: -19 },
      { at: 'presión', offset: -.2, sound: 'tick', gain: -15 }, { at: 'presión', offset: .3, sound: 'confirm2', gain: -14 },
      { at: 'Pero', offset: -.12, sound: 'whoosh-drop', gain: -12 }, { at: 'todo', sound: 'pop', gain: -12 },
      { at: 'Un', offset: -.05, sound: 'whoosh-soft', gain: -15 }, { at: 'mal', sound: 'error', gain: -16 },
      { at: 'costura', offset: -.2, sound: 'whoosh-short', gain: -15 }, { at: 'débil', sound: 'crack', gain: -14 }, { at: 'débil', offset: .3, sound: 'air-long', gain: -16 },
      { at: 'fallar', sound: 'hit', gain: -12 },
      { at: 'Por', offset: -.1, sound: 'whoosh-soft', gain: -15 }, { at: 'algunos', sound: 'tick', gain: -15 },
      { at: 'despliegan', offset: -.1, sound: 'metal-latch', gain: -13 }, { at: 'despliegan', sound: 'air-long', gain: -11 }, { at: 'prueba', sound: 'pop2', gain: -13 }, { at: 'prueba', offset: .35, sound: 'confirm', gain: -14 },
      { at: 'taller', offset: -.1, sound: 'whoosh-soft', gain: -15 }, { at: 'taller', sound: 'pop2', gain: -15 },
      { at: 'infla', n: 3, sound: 'air-long', gain: -12 }, { at: 'revisa', n: 2, sound: 'tick2', gain: -15 },
      { at: 'tres', offset: -.2, sound: 'page-flip', gain: -13 }, { at: 'tres', sound: 'confirm', gain: -11 },
      { at: 'quince', sound: 'pop', gain: -13 }, { at: 'cada', n: 3, offset: -.2, sound: 'page-flip', gain: -13 }, { at: 'cada', n: 3, sound: 'confirm2', gain: -12 },
      { at: 'Sigue', sound: 'sparkle', gain: -15 }
    ],
    tail: .7,
    scene
  };
};
