'use strict';
/* "A este avión le cayó un rayo. ¿Despega otra vez?" — inspection after a lightning strike.
 * Relay: storm cloud, a bolt hits the nose of an airliner in flight, ¿TÚ QUÉ DICES? ↓ → a calendar: a small
 * plane crosses the months, one bolt in the year → the plane: the bolt enters at the nose (ENTRA) and leaves
 * from the tail (SALE) → the current runs along the skin from nose to tail → on the ground: a technician with a
 * flashlight finds the entry, then the exit → close-up of the skin: magnifier finds a burn, pits, small holes →
 * mini panel + MANUAL + limits bar DENTRO | FUERA, a marker compares → 1/2 inside: ✓, the plane takes off →
 * 2/2 outside: ✗, a patch is riveted over the hole, then it flies → shine, sparkles. */
module.exports = ({ lib, words, tx }) => {
  const S = (q, n) => words.start(q, n), E = (q, n) => words.end(q, n);
  const { G, P, pts, circle, rect, lin, out, inn, io, back, clamp, mix, polar, drawPoly, arc, check, cross, star, burst, hash, r2, arrow, magnifier } = lib;
  const { INK, RED, WHITE, GRAY, LIGHT, DARK, SKY, SHADE, LINE } = lib;
  const BOLT = '#FFD34D', CLOUD = '#6A655F', METAL = '#E4DED5', BURN = '#4A3A2E';
  const L = Array.from({ length: 10 }, (_, i) => words.list.find(w => w.line === i).start);
  const exitOf = (t, a) => { const u = lin(t, a - .08, a + .3); return { x: -1100 * inn(u), o: 1 - u }; };

  /* ---------------- helpers ---------------- */
  function boltPts(x1, y1, x2, y2, seed, n = 7) {
    const ps = [[x1, y1]], dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy), nx = -dy / len, ny = dx / len;
    for (let i = 1; i < n; i++) { const u = i / n, j = (hash(seed * 13 + i) - .5) * 90; ps.push([x1 + dx * u + nx * j, y1 + dy * u + ny * j]); }
    ps.push([x2, y2]); return ps;
  }
  function bolt(x1, y1, x2, y2, seed, p = 1, o = 1) {
    if (p <= 0 || o <= 0) return '';
    const ps = boltPts(x1, y1, x2, y2, seed);
    return G(drawPoly(ps, p, INK, 26) + drawPoly(ps, p, BOLT, 16) + drawPoly(ps, p, '#FFFFFF', 5), { o });
  }
  function stormCloud(x, y, k = 1) {
    let s = '';
    for (const [cx, cy, r] of [[-170, 10, 80], [-60, -40, 110], [80, -20, 100], [190, 20, 80], [0, 40, 110]]) s += circle(cx, cy, r, CLOUD, INK, 8);
    for (const [cx, cy, r] of [[-170, 10, 74], [-60, -40, 104], [80, -20, 94], [190, 20, 74], [0, 40, 104]]) s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${CLOUD}"/>`;
    return G(s, { x, y, s: k });
  }
  const NOSE = [262, -72], TAIL = [-250, -72];
  const W = (pl, [px, py]) => [pl.x + pl.s * px, pl.y + pl.s * py];
  const SKIN_TOP = [[262, -72], [240, -100], [170, -112], [-200, -112], [-244, -96], [-250, -72]];
  const SKIN_BOT = [[262, -72], [244, -52], [170, -40], [-196, -40], [-236, -46], [-250, -72]];
  function flashlight(hx, hy, tx2, ty2, o) { // torch in the hand + beam toward a target
    if (o <= 0) return '';
    const a = Math.atan2(ty2 - hy, tx2 - hx), d = Math.hypot(tx2 - hx, ty2 - hy), w = 26 + d * .22;
    const p1 = [tx2 + Math.cos(a + Math.PI / 2) * w, ty2 + Math.sin(a + Math.PI / 2) * w], p2 = [tx2 - Math.cos(a + Math.PI / 2) * w, ty2 - Math.sin(a + Math.PI / 2) * w];
    return `<path d="M${r2(hx)} ${r2(hy)}L${r2(p1[0])} ${r2(p1[1])}L${r2(p2[0])} ${r2(p2[1])}Z" fill="#FFF3B0" opacity="${r2(.7 * o)}"/>` + G(rect(-24, -10, 48, 20, DARK, INK, 5, 5) + rect(20, -14, 12, 28, BOLT, INK, 4, 3), { x: hx, y: hy, r: a * 180 / Math.PI });
  }
  function skinPanel(t, o = {}) { // big skin close-up, frame coords 80..1000 × 380..1080
    const { burn = 0, pits = 0, holes = 0 } = o;
    let s = rect(80, 380, 920, 700, WHITE, INK, 10, 14);
    for (const y of [470, 990]) for (let x = 120; x <= 960; x += 56) s += circle(x, y, 9, WHITE, GRAY, 4);
    for (const x of [120, 960]) for (let y = 526; y <= 934; y += 56) s += circle(x, y, 9, WHITE, GRAY, 4);
    s += P('M540 390L540 1070', LINE, 5);
    if (burn > 0) s += G(`<path d="M-70 -10Q-60 -60 -10 -56Q40 -74 66 -30Q92 10 52 44Q10 70 -36 50Q-86 34 -70 -10Z" fill="${BURN}" opacity=".35"/><path d="M-40 -6Q-30 -36 0 -32Q32 -40 40 -10Q50 18 20 30Q-12 44 -32 24Q-52 12 -40 -6Z" fill="${BURN}"/>`, { x: 300, y: 620, s: back(burn) });
    if (pits > 0) for (let i = 0; i < 11; i++) { const q = clamp(pits * 3 - i * .15); if (q > 0) s += circle(650 + 70 * (hash(i + 3) - .5) * 2, 560 + 60 * (hash(i + 9) - .5) * 2, 6 + 4 * hash(i + 17), DARK, 'none', 0).replace('<circle', `<circle opacity="${r2(q)}"`); }
    if (holes > 0) for (let i = 0; i < 3; i++) { const q = back(clamp(holes * 2.5 - i * .5)); if (q > 0) s += G(circle(0, 0, 15, INK, DARK, 4) + `<circle cx="0" cy="0" r="22" fill="none" stroke="${BURN}" stroke-width="5" opacity=".5"/>`, { x: 470 + 70 * i, y: 880 - 20 * (i % 2), s: q }); }
    return s;
  }

  /* ---------------- scene ---------------- */
  function scene(t) {
    let s = '';
    const tR = S('rayo'), tY = S('rayo', 2), tEn = S('entra'), tSa = S('sale'), tC = S('corriente'), tSal = S('salida');
    // 0. the strike
    if (t < L[1] + .3) {
      const xo = exitOf(t, L[1]), pl = { x: 470 + 40 * t, y: 880, s: 1.5 };
      let g = stormCloud(560, 420, 1.05);
      g += G(lib.plane(), { x: pl.x, y: pl.y, s: pl.s });
      const nose = W(pl, NOSE);
      const b1 = t < .6 ? 1 - lin(t, .4, .6) : 0, b2 = lin(t, tR - .1, tR + .02) * (1 - lin(t, tR + .5, tR + .8));
      g += bolt(650, 500, nose[0], nose[1] - 6, 1, 1, b1) + bolt(600, 500, nose[0], nose[1] - 6, 2, lin(t, tR - .1, tR + .02), b2);
      const fl = Math.max(.45 * Math.sin(Math.PI * lin(t, .08, .3)), .7 * (1 - lin(t, tR, tR + .25)) * (t > tR ? 1 : 0));
      if (fl > 0) g += `<rect x="40" y="300" width="1000" height="890" fill="#FFFFFF" opacity="${r2(fl)}"/>`;
      const rg = lin(t, tR + .1, tR + .4);
      if (rg > 0) g += drawPoly(arc(nose[0] - 14, nose[1], 46, -90, 270, 36), rg, RED, 8);
      g += burst(nose[0], nose[1], tR, t, { n: 9, r0: 20, r1: 90, c: BOLT, w: 7 });
      // invite a guess (until line 2 starts)
      const lb = back(lin(t, .1, .35)) * (1 - lin(t, L[1] - .15, L[1] + .05));
      if (lb > 0) g += G(tx('¿TÚ QUÉ DICES?', 'title', 72, RED, 0, 0, 'middle') + arrow(0, 22, 0, 92 + 8 * Math.sin(t * 6), 1, RED, 10), { x: 330, y: 1070, s: lb });
      s += G(g, { x: xo.x, o: xo.o });
    }
    // 1. about once a year
    if (t > L[1] - .15 && t < L[2] + .3) {
      const xo = exitOf(t, L[2]), e = out(lin(t, L[1] - .15, L[1] + .25));
      let g = rect(170, 400, 740, 640, WHITE, INK, 10, 14) + rect(170, 400, 740, 92, RED, INK, 10, 14) + [300, 540, 780].map(x => rect(x - 9, 382, 18, 40, DARK, INK, 4, 6)).join('');
      const cell = k => [205 + (k % 4) * 175, 520 + Math.floor(k / 4) * 170];
      for (let k = 0; k < 12; k++) { const [x, y] = cell(k); g += rect(x, y, 150, 150, '#F4F1EC', LINE, 5, 10); }
      const pr = lin(t, S('cada') - .1, E('año') + .2) * 11.99, k0 = Math.floor(pr), f = pr - k0;
      const hitK = Math.min(11, Math.floor(lin(tY, S('cada') - .1, E('año') + .2) * 11.99));
      const hk = lin(t, tY - .05, tY + .2);
      if (hk > 0) { const [x, y] = cell(hitK); g += rect(x, y, 150, 150, '#FFF0C2', RED, 7, 10) + G(P('M-14 -40L-30 4L-2 4L-14 42L28 -10L2 -10L14 -40Z', INK, 5, BOLT), { x: x + 75, y: y + 75, s: 1.3 * back(hk) }); }
      const a = cell(Math.min(11, k0)), b = cell(Math.min(11, k0 + 1)), pp = [mix(a[0], b[0], io(f)) + 75, mix(a[1], b[1], io(f)) + 75];
      if (pr > 0) g += G(lib.plane(), { x: pp[0] - 4, y: pp[1] + 24, s: .2 });
      const yr = lin(t, S('año') - .05, S('año') + .3);
      if (yr > 0) { const [x, y] = cell(hitK); g += drawPoly(arc(x + 75, y + 75, 98, -90, 270, 40), yr, RED, 8); }
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 2–3. in flight: enters at one end, leaves at the other; the current runs along the skin
    if (t > L[2] - .15 && t < L[4] + .3) {
      const xo = exitOf(t, L[4] - .1), e = out(lin(t, L[2] - .15, L[2] + .25)), pl = { x: 530, y: 930, s: 1.65 };
      let g = stormCloud(780, 400, .8);
      g += G(lib.plane(), { x: pl.x, y: pl.y + 6 * Math.sin(t * 2), s: pl.s });
      const nose = W(pl, NOSE), tail = W(pl, TAIL);
      const pe = lin(t, tEn - .12, tEn + .05), pex = lin(t, tSa - .12, tSa + .05);
      g += bolt(800, 480, nose[0] - 6, nose[1] - 8, 5, pe, 1 - lin(t, tEn + .5, tEn + .8)) + bolt(tail[0] + 8, tail[1] + 4, tail[0] - 40, 1150, 6, pex, 1 - lin(t, tSa + .5, tSa + .8));
      const re = lin(t, tEn, tEn + .3), rx = lin(t, tSa, tSa + .3);
      if (re > 0) g += drawPoly(arc(nose[0] - 16, nose[1], 50, -90, 270, 36), re, RED, 8) + G(tx('ENTRA', 'title', 56, RED, 0, 0, 'middle'), { x: nose[0] - 30, y: nose[1] + 120, s: back(re) });
      if (rx > 0) g += drawPoly(arc(tail[0] + 14, tail[1], 50, -90, 270, 36), rx, RED, 8) + G(tx('SALE', 'title', 56, RED, 0, 0, 'middle'), { x: tail[0] + 130, y: tail[1] + 150, s: back(rx) });
      const cp = lin(t, tC - .1, tSal + .1);
      if (cp > 0) {
        const top = SKIN_TOP.map(p => W(pl, p)), bot = SKIN_BOT.map(p => W(pl, p)), dash = `stroke-dasharray="26 18" stroke-dashoffset="${r2(t * 160)}"`;
        g += drawPoly(top, cp, BOLT, 14) + drawPoly(bot, cp, BOLT, 14) + drawPoly(top, cp, RED, 6, dash) + drawPoly(bot, cp, RED, 6, dash);
      }
      if (t > tSal - .05) g += burst(tail[0], tail[1], tSal, t, { n: 9, r0: 20, r1: 90, c: BOLT, w: 7 });
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 4. on the ground: the technician finds the entry and the exit
    if (t > L[4] - .25 && t < L[5] + .3) {
      const xo = exitOf(t, L[5]), e = out(lin(t, L[4] - .25, L[4] + .2)), pl = { x: 480, y: 1040, s: 1.6 };
      let g = P('M40 1046L1040 1046', INK, 8);
      for (let x = 70; x < 1040; x += 150) g += P(`M${x} 1074L${x + 70} 1074`, LIGHT, 7);
      g += G(lib.plane(), { x: pl.x, y: pl.y, s: pl.s });
      const nose = W(pl, NOSE), tail = W(pl, TAIL), tEt = S('entrada'), tS2 = S('salida', 2);
      const walk = out(lin(t, L[4], S('técnico') + .2)), ax = mix(1180, 1000, walk);
      const aim = io(lin(t, tS2 - .35, tS2 + .05)), target = [mix(nose[0] - 10, tail[0] + 20, aim), mix(nose[1] + 8, tail[1] + 10, aim)];
      const hand = [ax - 60, 960];
      const a = lib.actor({ x: ax, feetY: 1046, s: .6, hand, look: -1, walk: walk < 1 ? 1 : 0, step: t * 11 });
      g += flashlight(a.hand[0], a.hand[1], target[0], target[1], lin(t, S('busca') - .1, S('busca') + .2)) + a.svg;
      const r1 = lin(t, tEt - .05, tEt + .25), r2_ = lin(t, tS2 - .05, tS2 + .25);
      if (r1 > 0) g += drawPoly(arc(nose[0] - 16, nose[1], 46, -90, 270, 36), r1, RED, 8) + G(P('M-10 -6Q0 -16 10 -4Q14 8 0 10Q-12 8 -10 -6Z', 'none', 0, BURN), { x: nose[0] - 16, y: nose[1], s: back(r1) * 1.4 });
      if (r2_ > 0) g += drawPoly(arc(tail[0] + 16, tail[1], 46, -90, 270, 36), r2_, RED, 8) + G(P('M-10 -6Q0 -16 10 -4Q14 8 0 10Q-12 8 -10 -6Z', 'none', 0, BURN), { x: tail[0] + 16, y: tail[1], s: back(r2_) * 1.4 });
      s += G(g, { x: xo.x, o: xo.o * e });
    }
    // 5–9. the skin close-up, then compare, then the verdicts
    if (t > L[5] - .15) {
      const e = out(lin(t, L[5] - .15, L[5] + .25)), k = io(lin(t, L[6] - .15, L[6] + .3));
      const tQ = S('quemaduras'), tP = S('picaduras'), tA = S('agujeritos');
      let panel = skinPanel(t, { burn: lin(t, tQ - .15, tQ + .15), pits: lin(t, tP - .15, tP + .25), holes: lin(t, tA - .15, tA + .25) });
      // magnifier glass moving over the skin
      const stops = [[1100, 700, L[5] - .2], [300, 620, tQ - .2], [650, 560, tP - .2], [540, 870, tA - .2]];
      let mx = stops[0][0], my = stops[0][1];
      for (let i = 1; i < stops.length; i++) { const u = io(lin(t, stops[i][2] - .2, stops[i][2] + .1)); mx = mix(mx, stops[i][0], u); my = mix(my, stops[i][1], u); }
      const mo = 1 - lin(t, L[6] - .3, L[6] - .05);
      if (mo > 0) panel += G(circle(0, 0, 110, 'none', INK, 14) + `<circle cx="0" cy="0" r="104" fill="#FFFFFF" opacity=".18"/>` + P('M78 78L170 170', INK, 26) + P('M84 84L164 164', DARK, 14), { x: mx + 20, y: my + 20, o: mo });
      for (const [x, y, tt] of [[300, 620, tQ], [650, 560, tP], [540, 870, tA]]) { const r = lin(t, tt + .15, tt + .45); if (r > 0) panel += drawPoly(arc(x, y, 92, -90, 270, 40), r, RED, 7); }
      s += G(G(panel, { x: mix(0, 24, k), y: mix(0, 159, k), s: mix(1, .45, k) }), { x: 900 * (1 - e), o: e });
      // the manual and its limits
      if (k > 0) {
        const tL = S('límites'), bi = back(lin(t, L[6], L[6] + .3));
        s += G(lib.bookCover(tx, 'MANUAL', ''), { x: 770, y: 500, s: .5 * bi, r: -4 });
        const bp = lin(t, tL - .1, tL + .4);
        s += lib.limitsBar(tx, 140, 940, 820, ['DENTRO', 'FUERA'], bp, { colors: [WHITE, RED], hatch: [false, false], labelColors: [INK, RED], labelP: lin(t, tL + .1, tL + .5) });
        const mIn = lin(t, tL + .2, tL + .45);
        if (mIn > 0) {
          let mxp = mix(180, 900, io(lin(t, tL + .2, S('manual') + .3)));
          mxp = mix(mxp, 340, io(lin(t, S('Dentro') - .1, S('Dentro') + .3)));
          mxp = mix(mxp, 740, io(lin(t, S('Fuera') - .1, S('Fuera') + .3)));
          s += G(P('M0 -6L-20 28L20 28Z', INK, 5, RED) + circle(0, 62, 26, WHITE, INK, 5) + circle(0, 62, 9, INK, 'none', 0), { x: mxp, y: 850, o: mIn });
        }
      }
      // 1/2 inside the limits: ✓ and it takes off
      const tD = S('Despega', 2), tF = L[8];
      if (t > L[7] - .1 && t < tF + .3) {
        const ck = lin(t, S('límites', 2) - .05, S('límites', 2) + .25), o2 = 1 - lin(t, tF - .1, tF + .2);
        s += G(check(220, 735, 90, ck), { o: o2 });
        const roll = out(lin(t, tD - .3, tD + .3)), up = inn(lin(t, tD + .1, tD + .9));
        const px = mix(430, 700, roll) + 480 * up, py = 1120 - 260 * up * up;
        s += G(P('M300 1124L1000 1124', LIGHT, 6) + G(lib.plane(), { x: px, y: py, s: .62, r: -14 * clamp(up * 3) }), { o: o2 * lin(t, L[7] - .1, L[7] + .2) });
      }
      // 2/2 outside the limits: ✗, a riveted patch, then it may fly
      if (t > tF - .1) {
        const tRp = S('repara'), x = lin(t, S('límites', 3) - .05, S('límites', 3) + .25);
        if (x > 0) s += G(lib.cross(880, 735, 90, x), { o: 1 });
        const pin = back(lin(t, tF + .1, tF + .45));
        let pc = rect(-170, -100, 340, 200, WHITE, INK, 8, 10) + circle(0, 0, 18, INK, DARK, 4);
        const sl = out(lin(t, tRp - .25, tRp + .1));
        if (sl > 0) pc += G(rect(-110, -66, 220, 132, METAL, INK, 7, 14), { x: 360 * (1 - sl) });
        const rv = [[-86, -42], [-28, -42], [28, -42], [86, -42], [86, 42], [28, 42], [-28, 42], [-86, 42]];
        rv.forEach(([rx, ry], i) => { const q = back(lin(t, tRp + .12 + .06 * i, tRp + .28 + .06 * i)); if (q > 0) pc += G(circle(0, 0, 9, WHITE, INK, 4), { x: rx, y: ry, s: q }); });
        const sh = lin(t, S('Sigue') - .05, S('Sigue') + .8);
        if (sh > 0 && sh < 1) { const xs = mix(-260, 220, sh); pc += `<defs><clipPath id="rpsh"><rect x="-110" y="-66" width="220" height="132" rx="14"/></clipPath></defs><g clip-path="url(#rpsh)"><path d="M${r2(xs)} 80L${r2(xs + 40)} 80L${r2(xs + 110)} -80L${r2(xs + 70)} -80Z" fill="#FFFFFF" opacity=".9"/></g>`; }
        if (pin > 0) s += G(pc, { x: 540, y: 1050, s: .85 * pin });
        const ck2 = lin(t, S('antes', 2) - .05, S('antes', 2) + .25);
        if (ck2 > 0) s += check(800, 1000, 100, ck2);
        const fv = inn(lin(t, S('volar', 2) - .1, S('volar', 2) + .9));
        if (fv > 0 && fv < 1) s += G(lib.plane(), { x: mix(330, 1180, fv), y: 1150 - 120 * fv, s: .4, r: -10 });
        for (const [xx, yy, d] of [[380, 960, 0], [700, 1130, .15], [300, 1120, .3], [760, 960, .45]]) { const q = lin(t, S('Sigue') + d, S('Sigue') + d + .3); if (q > 0) s += star(xx, yy, 24 * back(q) * (1 + .2 * Math.sin((t - S('Sigue') - d) * 7)), 1); }
      }
    }
    return s;
  }

  return {
    titles: [
      { time: 0, parts: [['¿DESPEGA', 'ink'], ['OTRA VEZ?', 'red']] },
      { at: 'estima', offset: -.3, parts: [['UN RAYO', 'ink'], ['AL AÑO', 'red']] },
      { at: 'entra', offset: -.6, parts: [['ENTRA', 'ink'], ['Y SALE', 'red']] },
      { at: 'corriente', offset: -.3, parts: [['POR LA', 'ink'], ['PIEL', 'red']] },
      { at: 'Antes', offset: -.1, parts: [['BUSCAR', 'ink'], ['LAS MARCAS', 'red']] },
      { at: 'compara', offset: -.3, parts: [['EL MANUAL', 'ink'], ['DECIDE', 'red']] },
      { at: 'Sigue', offset: -.1, parts: [['MAÑANA,', 'ink'], ['OTRO DATO', 'red']] }
    ],
    keys: ['rayo', 'año', 'punta', 'piel', 'entrada', 'quemaduras', 'manual', { at: 'Despega', n: 2 }, 'repara'],
    punch: ['rayo', 'Despega', 'entra', 'sale', 'quemaduras', 'agujeritos', { at: 'Despega', n: 2 }, 'repara'],
    gestures: [{ at: 'Despega', kind: 'palms' }, { at: 'entra', kind: 'point' }, { at: 'técnico', kind: 'present' }, { at: 'Despega', n: 2, kind: 'up' }, { at: 'repara', kind: 'rub' }, { at: 'Sigue', kind: 'point' }],
    counter: [{ at: 'Dentro', label: '1/2' }, { at: 'Fuera', label: '2/2' }],
    sfx: [
      { time: 0, sound: 'crack', gain: -12 }, { time: .05, sound: 'air-long', gain: -18 },
      { at: 'rayo', offset: -.08, sound: 'crack', gain: -9 }, { at: 'rayo', offset: .05, sound: 'hit', gain: -13 }, { at: 'Despega', sound: 'pop', gain: -13 },
      { at: 'estima', offset: -.3, sound: 'whoosh', gain: -14 }, { at: 'cada', sound: 'whoosh-soft', gain: -17 }, { at: 'rayo', n: 2, sound: 'crack', gain: -13 }, { at: 'año', sound: 'pop2', gain: -14 },
      { at: 'El', offset: -.15, sound: 'whoosh', gain: -14 }, { at: 'entra', sound: 'crack', gain: -11 }, { at: 'sale', sound: 'crack', gain: -12 },
      { at: 'corriente', sound: 'air-long', gain: -15 }, { at: 'salida', sound: 'pop', gain: -14 },
      { at: 'Antes', offset: -.2, sound: 'whoosh-drop', gain: -14 }, { at: 'técnico', sound: 'step1', gain: -19 }, { at: 'técnico', offset: .3, sound: 'step2', gain: -19 },
      { at: 'busca', sound: 'switch', gain: -15 }, { at: 'entrada', sound: 'tick', gain: -14 }, { at: 'salida', n: 2, sound: 'tick2', gain: -14 },
      { at: 'Busca', n: 2, offset: -.1, sound: 'whoosh-soft', gain: -14 }, { at: 'quemaduras', sound: 'pop2', gain: -14 }, { at: 'picaduras', sound: 'tick3', gain: -14 }, { at: 'agujeritos', sound: 'pop', gain: -14 },
      { at: 'compara', sound: 'book-place', gain: -11 }, { at: 'límites', sound: 'tick', gain: -16 }, { at: 'manual', sound: 'tick2', gain: -16 },
      { at: 'Dentro', sound: 'click', gain: -14 }, { at: 'límites', n: 2, sound: 'confirm', gain: -13 }, { at: 'Despega', n: 2, sound: 'air-long', gain: -12 },
      { at: 'Fuera', sound: 'click', gain: -14 }, { at: 'límites', n: 3, sound: 'error', gain: -13 }, { at: 'repara', offset: -.2, sound: 'whoosh-short', gain: -14 },
      { at: 'repara', offset: .2, sound: 'metal-click', gain: -15 }, { at: 'antes', n: 2, sound: 'confirm2', gain: -13 }, { at: 'volar', n: 2, sound: 'whoosh', gain: -15 }, { at: 'Sigue', sound: 'sparkle', gain: -12 }
    ],
    tail: .7,
    scene
  };
};
