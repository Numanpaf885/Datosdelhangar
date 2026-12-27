'use strict';
/* "Esta luz del ala no se enciende. ¿Despega de noche?" — an inoperative navigation light and the MEL.
 * Relay: night, top view of an airliner, the green wingtip light flickers and dies, ¿TÚ QUÉ DICES? →
 * paper diagram: red sector left, green right, white tail →
 * a cockpit window at night: three lights in the distance show where the other plane is heading →
 * re-hook (ESPERA…): the plane on the ground, "?", a red INOP sticker →
 * the MEL page flies in, its rows draw, ✓/✗ marks; El Técnico steps in, a red frame finds the lamp row, "?" →
 * 1/2 day: sun, the plane takes off; close-up of the NAV switch, an INOP sticker; card: sun ✓ →
 * 2/2 night falls: the plane stays on chocks, big X; close-up: the lamp is repaired and glows green; card: moon ✗. */
module.exports = ({ lib, words, tx, textWidth }) => {
  const S = (q, n) => words.start(q, n), E = (q, n) => words.end(q, n);
  const { G, about, P, pts, circle, rect, lin, out, inn, io, back, clamp, mix, drawPoly, arc, check, cross, star, burst, r2, hash, arrow, magnifier, polar } = lib;
  const { INK, RED, WHITE, GRAY, LIGHT, DARK, NAVY, SKY, ORANGE, LINE } = lib;
  const GREEN = '#2FA84F', LAMPW = '#FFF3C4', PANELC = '#4A4641';
  const L = Array.from({ length: 9 }, (_, i) => words.list.find(w => w.line === i).start);
  const exitOf = (t, a) => { const u = lin(t, a - .08, a + .3); return { x: -1100 * inn(u), o: 1 - u }; };

  /* ---------------- drawings ---------------- */
  function planeTop() { // airliner seen from above, nose up; local units, wingtips at x ±424, y 92
    let s = '';
    s += rect(-226, -72, 52, 124, '#E7E1D8', INK, 7, 20) + rect(174, -72, 52, 124, '#E7E1D8', INK, 7, 20);
    s += P('M-40 -40L-420 72L-420 112L-40 70Z', INK, 8, WHITE) + P('M40 -40L420 72L420 112L40 70Z', INK, 8, WHITE);
    s += P('M-34 222L-180 296L-180 322L-34 290Z', INK, 7, WHITE) + P('M34 222L180 296L180 322L34 290Z', INK, 7, WHITE);
    s += P('M0 -340C38 -330 46 -270 46 -210L46 250Q42 318 0 338Q-42 318 -46 250L-46 -210C-46 -270 -38 -330 0 -340Z', INK, 9, WHITE);
    s += P('M-26 -272Q0 -286 26 -272L22 -250Q0 -258 -22 -250Z', INK, 4, SKY);
    s += P('M0 196L0 326', INK, 7);
    return s;
  }
  function lamp(x, y, c, k, r = 16) { // k = 0 off … 1 fully lit
    let s = '';
    if (k > .02) s += `<circle cx="${r2(x)}" cy="${r2(y)}" r="${r2(r * 4.2)}" fill="${c}" opacity="${r2(.16 * k)}"/><circle cx="${r2(x)}" cy="${r2(y)}" r="${r2(r * 2.4)}" fill="${c}" opacity="${r2(.34 * k)}"/>`;
    s += circle(x, y, r, k > .5 ? c : DARK, INK, 5);
    if (k > .5) s += circle(x - r * .32, y - r * .32, r * .3, '#FFFFFF', 'none', 0);
    return s;
  }
  function stars(t, y0, y1, n = 22) {
    let s = '';
    for (let i = 0; i < n; i++) {
      const x = 110 + hash(i + 3) * 860, y = y0 + 30 + hash(i + 40) * (y1 - y0 - 60), tw = .45 + .55 * Math.abs(Math.sin(t * (1.5 + hash(i) * 2) + i));
      s += circle(x, y, 3 + 3 * hash(i + 7), '#FFFFFF', 'none', 0).replace('/>', ` opacity="${r2(tw)}"/>`);
    }
    return s;
  }
  function moon(x, y, r) {
    const id = 'mn' + Math.round(x) + Math.round(y);
    return `<defs><mask id="${id}"><rect x="${x - r - 4}" y="${y - r - 4}" width="${2 * r + 8}" height="${2 * r + 8}" fill="#fff"/><circle cx="${r2(x + r * .45)}" cy="${r2(y - r * .25)}" r="${r2(r * .85)}" fill="#000"/></mask></defs>` +
      `<circle cx="${x}" cy="${y}" r="${r}" fill="#F6E7A8" mask="url(#${id})"/>`;
  }
  function sun(x, y, r, t, k = 1) {
    let s = '';
    for (let i = 0; i < 10; i++) { const a = i * 36 + t * 30; s += P(pts([polar(x, y, r * 1.3, a), polar(x, y, r * 1.75, a)]), ORANGE, Math.max(2, r * .16)); }
    return s + circle(x, y, r, '#F6C445', INK, Math.max(3, r * .12));
  }
  function wedge(cx, cy, r, a0, a1, c, p, o = .5) {
    if (p <= 0) return '';
    const ps = [[cx, cy], ...arc(cx, cy, r, a0, mix(a0, a1, p), 30)];
    return P(pts(ps) + 'Z', INK, 5, c, `fill-opacity="${r2(o)}" stroke-dasharray="14 10"`);
  }
  function label(text, x, y, c, k, size = 62) { return k > 0 ? G(tx(text, 'title', size, c, 0, size * .36, 'middle'), { x, y, s: Math.max(.01, k) }) : ''; }
  function pill(text, x, y, k, size = 62) {
    if (k <= 0) return '';
    const w = textWidth(text, 'title', size) + 56;
    return G(rect(-w / 2, -size * .78, w, size * 1.4, WHITE, INK, 6, size * .7) + tx(text, 'title', size, RED, 0, size * .36, 'middle'), { x, y, s: Math.max(.01, k) });
  }
  function sticker(k, r = -6) { // red INOP sticker, centred at the origin
    if (k <= 0) return '';
    const s = rect(-92, -36, 184, 72, RED, INK, 6, 10) + tx('INOP', 'title', 54, WHITE, 0, 19, 'middle');
    return G(s, { s: mix(1.7, 1, clamp(k)) * Math.max(.01, Math.min(1, k * 3)), r, o: clamp(k * 3) });
  }
  function chock() { return P('M-28 22L0 -20L28 22Z', INK, 6, RED); }
  function driver() { // screwdriver, tip at the origin pointing down-left
    return P('M0 0L70 -70', GRAY, 12) + P('M0 0L70 -70', INK, 3) + rect(-26, -20, 52, 130, RED, INK, 7, 20).replace('/>', ' transform="translate(96 -96) rotate(45)"/>');
  }
  // generic icons for the MEL rows (centred at the origin, ~70 px)
  const ICON = {
    wheel: () => circle(0, 0, 30, DARK, INK, 5) + circle(0, 0, 12, LIGHT, INK, 4),
    fan: () => circle(0, 0, 30, WHITE, INK, 5) + [0, 120, 240].map(a => P(pts([polar(0, 0, 6, a), polar(0, 0, 26, a + 30)]), INK, 7)).join(''),
    lamp: (k = 0) => lamp(0, -6, GREEN, k, 20) + rect(-12, 14, 24, 16, LIGHT, INK, 4, 4),
    drop: () => P('M0 -32Q24 0 18 14Q12 30 0 30Q-12 30 -18 14Q-24 0 0 -32Z', INK, 5, SKY),
    dial: () => circle(0, 0, 30, WHITE, INK, 5) + P('M0 0L16 -16', RED, 6) + circle(0, 0, 5, INK, 'none', 0)
  };
  const ROWS = ['wheel', 'fan', 'lamp', 'drop', 'dial'], MARK = ['ok', 'no', null, 'ok', 'no'];
  const PG = { x: 80, y: 380, w: 620, h: 740 }; // the MEL page
  const rowY = i => PG.y + 160 + i * 112;
  function melPage(t, { rows = 1, marks = 0, frame = -1, q = 0, lampK = 0 } = {}) {
    let s = rect(PG.x + 14, PG.y + 14, PG.w, PG.h, '#CFC8BE', 'none', 0, 18);
    s += rect(PG.x, PG.y, PG.w, PG.h, WHITE, INK, 9, 18);
    s += rect(PG.x, PG.y, PG.w, 100, RED, INK, 9, 18) + rect(PG.x + 5, PG.y + 70, PG.w - 10, 26, RED, 'none', 0, 0);
    s += tx('MEL', 'title', 76, WHITE, PG.x + PG.w / 2, PG.y + 78, 'middle');
    for (let i = 0; i < ROWS.length; i++) {
      const k = clamp(rows * ROWS.length - i); if (k <= 0) continue;
      const y = rowY(i);
      let r = P(`M${PG.x + 30} ${y + 52}L${PG.x + PG.w - 30} ${y + 52}`, LINE, 4);
      r += G(ROWS[i] === 'lamp' ? ICON.lamp(lampK) : ICON[ROWS[i]](), { x: PG.x + 75, y });
      r += P(`M${PG.x + 140} ${y - 14}L${PG.x + 140 + 260 - 40 * (i % 2)} ${y - 14}M${PG.x + 140} ${y + 18}L${PG.x + 140 + 180 + 30 * (i % 3)} ${y + 18}`, LIGHT, 9);
      r += rect(PG.x + PG.w - 150, y - 36, 110, 72, WHITE, INK, 6, 10);
      s += G(r, { x: 60 * (1 - out(k)), o: out(k) });
      const m = MARK[i], mk = clamp(marks * 4 - [0, 1, 0, 2, 3][i]);
      if (m && mk > 0) s += m === 'ok' ? check(PG.x + PG.w - 95, y, 56, mk, RED, 11) : cross(PG.x + PG.w - 95, y, 44, mk, RED, 11);
    }
    if (frame >= 0) { const y = mix(rowY(0), rowY(2), io(frame)); s += rect(PG.x + 14, y - 50, PG.w - 28, 100, 'none', RED, 8, 14); }
    if (q > 0) s += G(tx('?', 'title', 76, RED, 0, 27, 'middle'), { x: PG.x + PG.w - 95, y: rowY(2), s: Math.max(.01, back(q)) * (1 + .06 * Math.sin(t * 8)) });
    return s;
  }
  function wingtipClose(k) { // magnifier content: wingtip from above with its lamp; k = lamp light
    let s = rect(-200, -200, 400, 400, NAVY, 'none', 0, 0) + stars(0, -200, 200, 8).replace(/cx="(\d+(\.\d+)?)"/g, (m, v) => `cx="${r2(+v - 540)}"`);
    s += P('M-220 -70L40 -36Q86 -34 86 0Q86 34 40 36L-220 70Z', INK, 8, WHITE);
    s += lamp(84, 0, GREEN, k, 34);
    return s;
  }

  /* ---------------- scene ---------------- */
  function scene(t) {
    let s = '';
    // 1. night: the green wingtip light flickers and dies; ¿TÚ QUÉ DICES?
    if (t < L[1] + .35) {
      const xo = exitOf(t, L[1]), PT = { x: 540, y: 800, s: .95 };
      let g = rect(70, 330, 940, 820, NAVY, INK, 10, 40) + stars(t, 330, 1150) + moon(170, 440, 44);
      const gk = t < .12 ? 1 : t < 1.05 ? (hash(Math.floor(t * 13) + 5) > .45 ? 1 : .08) * (1 - lin(t, .8, 1.05)) : 0;
      let pl = planeTop() + lamp(-424, 92, RED, .85 + .15 * Math.sin(t * 6), 18) + lamp(0, 346, LAMPW, 1, 16) + lamp(424, 92, GREEN, gk, 18);
      g += G(pl, { x: PT.x, y: PT.y + 30 * (1 - out(lin(t, 0, .35))), s: PT.s });
      const DX = PT.x + 424 * PT.s, DY = PT.y + 92 * PT.s;
      const rg = lin(t, S('enciende') - .2, S('enciende') + .2);
      if (rg > 0) g += drawPoly(arc(DX, DY, 48 + 4 * Math.sin(t * 7), -90, 270, 40), rg, RED, 8);
      g += burst(DX, DY, S('enciende'), t, { n: 10, r0: 56, r1: 110, c: RED, w: 7 });
      const lab = back(lin(t, -.15, .25)) * (1 - lin(t, L[1] - .15, L[1] + .1));
      if (lab > 0) g += pill('¿TÚ QUÉ DICES?', 540, 392, lab, 58) + G(arrow(0, 0, 0, 40 + 6 * Math.sin(t * 6), 1, RED, 8), { x: 540, y: 442, o: lab });
      const q = back(lin(t, S('Despega') - .05, S('Despega') + .2));
      if (q > 0) g += G(tx('?', 'title', 230, RED, 0, 80, 'middle'), { x: 880, y: 560, s: q * (1 + .04 * Math.sin(t * 8)), r: 6 * Math.sin(t * 5) });
      s += G(g, { x: xo.x, o: xo.o });
    }
    // 2–3. paper diagram: red left, green right, white tail; then it slides left for the window
    if (t > L[1] - .1 && t < L[3] + .35) {
      const xo = exitOf(t, L[3]), e = out(lin(t, L[1] - .1, L[1] + .3)), C = [540, 720], k = .62;
      const tr = S('roja'), tv = S('verde'), tb = S('blanca'), ta = S('así');
      const LT = [C[0] - 424 * k, C[1] + 92 * k], RT = [C[0] + 424 * k, C[1] + 92 * k], TT = [C[0], C[1] + 346 * k];
      let d = '';
      d += wedge(LT[0], LT[1], 210, -90, -200, RED, out(lin(t, tr - .1, tr + .35)), .42);
      d += wedge(RT[0], RT[1], 210, -90, 20, GREEN, out(lin(t, tv - .1, tv + .35)), .42);
      d += wedge(TT[0], TT[1], 190, 20, 160, LAMPW, out(lin(t, tb - .1, tb + .35)), .9);
      d += G(planeTop(), { x: C[0], y: C[1], s: k });
      const pr = lin(t, tr - .1, tr + .15), pv = lin(t, tv - .1, tv + .15), pb = lin(t, tb - .1, tb + .15);
      d += lamp(LT[0], LT[1], RED, pr, 14) + lamp(RT[0], RT[1], GREEN, pv, 14) + lamp(TT[0], TT[1], LAMPW, pb, 13);
      const lo = 1 - lin(t, ta - .2, ta + .1);
      d += label('ROJA', 150, 520, RED, back(lin(t, tr, tr + .25)) * lo);
      d += label('VERDE', 925, 520, GREEN, back(lin(t, tv, tv + .25)) * lo);
      d += label('BLANCA', 790, 1110, INK, back(lin(t, tb, tb + .25)) * lo);
      d += burst(LT[0], LT[1], tr, t, { n: 8, r0: 24, r1: 70, c: RED, w: 6 }) + burst(RT[0], RT[1], tv, t, { n: 8, r0: 24, r1: 70, c: GREEN, w: 6 }) + burst(TT[0], TT[1], tb, t, { n: 8, r0: 24, r1: 70, c: ORANGE, w: 6 });
      const sl = io(lin(t, ta - .15, ta + .35));
      s += G(about(d, C[0], C[1], { s: mix(1, .55, sl), x: mix(0, -300, sl) }), { x: xo.x + 900 * (1 - e), o: xo.o * e });
      // the window: another pilot sees the three lights and knows where that plane is heading
      const wi = back(lin(t, ta - .05, ta + .3));
      if (wi > 0) {
        const tp = S('pilotos'), td = S('dónde'), W = [770, 740];
        const fr = 'M-210 -230L210 -230Q240 -230 236 -200L214 200Q210 230 180 230L-180 230Q-210 230 -214 200L-236 -200Q-240 -230 -210 -230Z';
        let w = `<defs><clipPath id="win1"><path d="${fr}"/></clipPath></defs>` + P(fr, INK, 18, NAVY);
        let inner = stars(t, -230, 230, 10).replace(/cx="(\d+(\.\d+)?)"/g, (m, v) => `cx="${r2((+v - 540) * .45)}"`);
        const away = io(lin(t, td - .1, td + 1.2)), ks = mix(1, .55, away), oy = mix(30, -70, away);
        const lk = lin(t, ta + .1, ta + .4), sil = .3 * lin(t, tp - .1, tp + .2) + .7 * lin(t, td - .15, td + .2);
        let p = P('M-160 0L160 0', '#A9B4CA', 14) + circle(0, 0, 34, '#55617C', '#A9B4CA', 7) + P('M0 -34L0 -92', '#A9B4CA', 12) + P('M-60 -10L60 -10', '#A9B4CA', 8);
        inner += G(`<g opacity="${r2(sil)}">${p}</g>` + lamp(-164, 0, RED, lk, 18) + lamp(164, 0, GREEN, lk, 18) + lamp(0, -96, LAMPW, lk, 15), { y: oy, s: ks });
        if (sil > 0) inner += arrow(0, 150, 0, mix(150, -10, out(lin(t, td, td + .5))), lin(t, td, td + .5), RED, 10);
        w += `<g clip-path="url(#win1)">${inner}</g>` + P(fr, INK, 18);
        s += G(w, { x: W[0] + xo.x, y: W[1], s: Math.max(.01, wi), o: xo.o });
      }
    }
    // 4. re-hook: the plane on the ground; "?" and a red INOP sticker
    if (t > L[3] - .1 && t < L[4] + .35) {
      const xo = exitOf(t, L[4]), e = out(lin(t, L[3] - .1, L[3] + .3)), tv = S('volar'), ta = S('averiado');
      let g = drawPoly([[70, 880], [1010, 880]], lin(t, L[3] - .1, L[3] + .25), LIGHT, 7);
      const bob = t > tv && t < tv + .6 ? -10 * Math.sin(lin(t, tv, tv + .6) * Math.PI) : 0;
      g += G(lib.plane(), { x: 540 + 900 * (1 - e), y: 880 + bob, s: 1.6 });
      g += G(sticker(lin(t, ta - .05, ta + .25)), { x: 470 + 900 * (1 - e), y: 880 - 76 * 1.6 + bob });
      g += burst(470, 880 - 76 * 1.6, ta + .05, t, { n: 10, r0: 110, r1: 170, c: RED, w: 7 });
      const q = back(lin(t, tv - .1, tv + .15));
      if (q > 0) g += G(tx('?', 'title', 240, RED, 0, 84, 'middle'), { x: 820, y: 500, s: q * (1 + .04 * Math.sin(t * 8)), r: 6 * Math.sin(t * 4) });
      s += G(g, { x: xo.x, o: xo.o });
    }
    // 5–6. the MEL page: rows, marks; the red frame finds the lamp row; then it shrinks into the corner card
    if (t > L[4] - .1 && t < L[6] + .4) {
      const tIn = L[4] - .1, enter = out(lin(t, tIn, tIn + .4)), tr = S('averías'), tp = S('permiten');
      const sh = io(lin(t, L[6] - .1, L[6] + .35));
      const st = {
        rows: lin(t, S('MEL') - .1, tr + .2), marks: lin(t, tp - .1, tp + .6),
        frame: t > S('busca') - .1 ? lin(t, S('busca'), S('luz', 3)) : -1,
        q: lin(t, S('avión', 2) - .1, S('avión', 2) + .2), lampK: 0
      };
      let pg = melPage(t, st);
      const pulse = lin(t, S('luz', 3), S('luz', 3) + .5);
      if (pulse > 0 && pulse < 1) pg += circle(PG.x + 75, rowY(2) - 6, 40 + 40 * pulse, 'none', RED, 6).replace('/>', ` opacity="${r2(1 - pulse)}"/>`);
      const g = `<g transform="translate(${r2(mix(0, -30, sh))} ${r2(mix(0, -40, sh))})">` + about(pg, PG.x, PG.y, { s: mix(1, .35, sh), r: mix(12, 0, enter) }) + '</g>';
      s += G(g, { x: 900 * (1 - enter), o: (1 - lin(t, L[6] + .15, L[6] + .4)) });
    }
    // 7. 1/2 — day: the plane takes off; close-up of the NAV switch, the INOP sticker
    if (t > L[6] - .05 && t < L[7] + .35) {
      const xo = exitOf(t, L[7]), td = S('día'), tg = S('despegar'), tm = S('marcada'), ti = S('inoperativa');
      let g = drawPoly([[70, 1040], [1010, 1040]], lin(t, L[6], L[6] + .3), LIGHT, 7);
      const sk = back(lin(t, td - .1, td + .2));
      if (sk > 0) g += G(sun(0, 0, 54, t), { x: 900, y: 470, s: Math.max(.01, sk) });
      const roll = out(lin(t, L[6], tg)), up = inn(lin(t, tg - .1, tg + 1.3));
      const x = mix(-300, 400, roll) + 900 * up, y = 1040 - 560 * up * up - 100 * up;
      if (up > 0 && up < 1) for (let i = 0; i < 3; i++) g += P(`M${r2(x - 300 - i * 40)} ${r2(y - 40 - i * 28)}L${r2(x - 420 - i * 60)} ${r2(y + 10 - i * 28)}`, LIGHT, 7, 'none', `opacity="${r2(.9 - i * .25)}"`);
      if (up < 1) g += G(lib.plane(), { x, y, s: 1.25, r: -16 * clamp(up * 3) });
      const mg = lin(t, tm - .3, tm + .05);
      if (mg > 0) {
        let inner = rect(-200, -200, 400, 400, PANELC, 'none', 0, 0) + P('M-200 -150L200 -150', '#5A554F', 6);
        inner += tx('NAV', 'title', 64, WHITE, 0, -78, 'middle');
        inner += circle(0, 10, 44, LIGHT, INK, 6) + P('M0 10L0 -40', '#E7E1D8', 18) + circle(0, -44, 16, WHITE, INK, 5);
        inner += G(sticker(lin(t, ti - .08, ti + .22), -7), { x: 0, y: 112 });
        g += magnifier(540, 740, 210, inner, mg, null);
        const ck = lin(t, ti + .25, ti + .5);
        if (ck > 0) g += check(860, 560, 130, ck, RED, 20);
      }
      s += G(g, { x: xo.x, o: xo.o });
    }
    // 8. 2/2 — night falls: chocks, X; close-up: the lamp is repaired and glows green
    if (t > L[7] - .05) {
      const cu = io(lin(t, L[7] - .05, L[7] + .35)), tn = S('No'), tr = S('repararla');
      let g = rect(70, 330, 940, 820, NAVY, INK, 10, 40) + stars(t, 330, 1150) + moon(920, 450, 46);
      g += P('M90 1020L990 1020', '#55617C', 7);
      const fixed = lin(t, tr + .25, tr + .45);
      let pl = lib.plane() + lamp(-100, -12, GREEN, fixed, 8);
      g += G(pl, { x: 520, y: 1020, s: 1.25 });
      const ch = back(lin(t, tn - .05, tn + .2));
      if (ch > 0) for (const wx of [-26 - 20, -26 + 20, 150 - 18, 150 + 18]) g += G(chock(), { x: 520 + wx * 1.25, y: 1012, s: ch });
      const ar = lin(t, tn - .1, tn + .2);
      if (ar > 0) g += arrow(690, 860, 900, 640, ar, '#8E9BB5', 10) + cross(795, 750, 150, lin(t, tn + .05, tn + .3), RED, 26);
      const mg = lin(t, tr - .35, tr - .05);
      if (mg > 0) {
        let inner = wingtipClose(fixed);
        const dr = lin(t, tr - .2, tr + .3), wig = dr > 0 && dr < 1 ? 14 * Math.sin(dr * Math.PI * 6) : 0, gone = lin(t, tr + .35, tr + .65);
        if (gone < 1) inner += G(driver(), { x: 110 + 200 * gone, y: -28 - 200 * gone, r: wig, o: 1 - gone });
        inner += burst(84, 0, tr + .3, t, { n: 10, r0: 50, r1: 110, c: GREEN, w: 7 });
        if (t > S('Sigue')) for (const [sx, sy, d] of [[-60, -110, 0], [130, -120, .15], [-120, 100, .3], [140, 110, .45]]) { const k = lin(t, S('Sigue') + d, S('Sigue') + d + .3); if (k > 0) inner += star(sx, sy, 22 * back(k) * (1 + .2 * Math.sin((t - S('Sigue')) * 7)), 1, '#F6E7A8'); }
        g += magnifier(330, 640, 175, inner, mg, [520 - 100 * 1.25, 1020 - 12 * 1.25]);
      }
      s += G(g, { y: -900 * (1 - cu) });
    }
    // corner card from the payoff on: the lamp row and its answer
    if (t > L[6] + .1) {
      const ci = out(lin(t, L[6] + .1, L[6] + .4)), td = S('día'), tn = S('noche', 2);
      let c = rect(70, 330, 300, 118, WHITE, INK, 7, 16) + G(ICON.lamp(t > S('repararla') + .3 ? 1 : 0), { x: 128, y: 392 });
      c += P('M186 352L186 428', LINE, 4);
      if (t < td) c += G(tx('?', 'title', 70, RED, 0, 25, 'middle'), { x: 278, y: 389, s: 1 + .06 * Math.sin(t * 8) });
      else if (t < tn) { const k = back(lin(t, td - .05, td + .2)); c += G(sun(0, 0, 22, t), { x: 232, y: 389, s: Math.max(.01, k) }) + check(318, 392, 50, lin(t, td + .1, td + .35), RED, 10); }
      else { const k = back(lin(t, tn - .05, tn + .2)); c += G(moon(0, 0, 26), { x: 236, y: 389, s: Math.max(.01, k) }) + cross(318, 389, 40, lin(t, tn + .1, tn + .35), RED, 10); }
      s += G(c, { o: ci });
    }
    return s;
  }

  return {
    titles: [
      { time: 0, parts: [['¿DESPEGA?', 'ink']] },
      { at: 'Es', offset: -.15, parts: [['LUCES DE', 'ink'], ['NAVEGACIÓN', 'red']] },
      { at: 'Pero', offset: -.15, parts: [['ESPERA…', 'red']] },
      { at: 'lista', offset: -.35, parts: [['LA LISTA', 'ink'], ['MEL', 'red']] },
      { at: 'técnico', offset: -.2, parts: [['¿QUÉ', 'ink'], ['DICE?', 'red']] },
      { at: 'día', offset: -.15, parts: [['DE DÍA,', 'ink'], ['DESPEGA', 'red']] },
      { at: 'noche', n: 2, offset: -.15, parts: [['DE NOCHE,', 'ink'], ['NO', 'red']] },
      { at: 'Sigue', offset: -.1, parts: [['MAÑANA,', 'ink'], ['OTRO DATO', 'red']] }
    ],
    keys: ['enciende', 'navegación', 'dónde', 'averiado', 'MEL', { at: 'luz', n: 3 }, 'despegar', 'repararla'],
    punch: ['enciende', 'roja', 'Pero', 'MEL', { at: 'luz', n: 3 }, 'día', { at: 'despega', n: 2 }, 'repararla'],
    gestures: [
      { at: 'enciende', kind: 'wow' }, { at: 'navegación', kind: 'present' }, { at: 'Pero', kind: 'stop' },
      { at: 'busca', kind: 'point' }, { at: 'despegar', kind: 'up' }, { at: 'despega', n: 2, kind: 'stop' }, { at: 'Sigue', kind: 'palms' }
    ],
    counter: [{ at: 'día', offset: -.15, label: '1/2' }, { at: 'noche', n: 2, offset: -.15, label: '2/2' }],
    moves: [
      { at: 'técnico', offset: -.35, to: { x: 905, y: 1180, s: .72, pose: 'stand' } },
      { at: 'día', offset: -.45, to: 'corner' }
    ],
    sfx: [
      { time: 0, sound: 'switch', gain: -12 }, { time: .05, sound: 'whoosh-short', gain: -17 }, { time: .35, sound: 'tick', gain: -19 }, { time: .7, sound: 'tick2', gain: -19 },
      { at: 'enciende', offset: -.05, sound: 'error', gain: -14 }, { at: 'Despega', sound: 'pop', gain: -12 },
      { at: 'Es', offset: -.1, sound: 'whoosh-soft', gain: -15 }, { at: 'roja', sound: 'pop2', gain: -14 }, { at: 'verde', sound: 'pop2', gain: -14 },
      { at: 'blanca', sound: 'pop2', gain: -14 }, { at: 'así', sound: 'whoosh-short', gain: -15 }, { at: 'pilotos', sound: 'sparkle', gain: -17 }, { at: 'dónde', sound: 'air-short', gain: -16 },
      { at: 'Pero', offset: -.12, sound: 'whoosh-drop', gain: -12 }, { at: 'volar', sound: 'pop', gain: -13 }, { at: 'averiado', sound: 'metal-latch', gain: -12 },
      { at: 'lista', offset: -.1, sound: 'whoosh-soft', gain: -14 }, { at: 'lista', offset: .25, sound: 'book-place', gain: -12 },
      { at: 'averías', offset: -.2, sound: 'page-flip', gain: -14 }, { at: 'permiten', sound: 'tick', gain: -15 }, { at: 'permiten', offset: .15, sound: 'tick2', gain: -15 }, { at: 'permiten', offset: .3, sound: 'tick3', gain: -15 },
      { at: 'técnico', sound: 'step1', gain: -19 }, { at: 'técnico', offset: .3, sound: 'step2', gain: -19 },
      { at: 'busca', sound: 'tick', gain: -17 }, { at: 'luz', n: 3, sound: 'click', gain: -13 }, { at: 'avión', n: 2, sound: 'pop', gain: -13 },
      { at: 'día', offset: -.1, sound: 'whoosh-short', gain: -15 }, { at: 'día', offset: .05, sound: 'confirm2', gain: -15 },
      { at: 'despegar', offset: -.2, sound: 'air-long', gain: -12 }, { at: 'marcada', offset: -.25, sound: 'pop2', gain: -15 },
      { at: 'inoperativa', sound: 'metal-latch', gain: -12 }, { at: 'inoperativa', offset: .3, sound: 'confirm', gain: -14 },
      { at: 'noche', n: 2, offset: -.15, sound: 'whoosh-drop', gain: -12 }, { at: 'No', sound: 'error', gain: -13 }, { at: 'No', offset: .1, sound: 'metal-heavy', gain: -16 },
      { at: 'repararla', offset: -.2, sound: 'rub1', gain: -18 }, { at: 'repararla', offset: .1, sound: 'metal-click', gain: -13 }, { at: 'repararla', offset: .3, sound: 'switch', gain: -13 },
      { at: 'Sigue', sound: 'sparkle', gain: -14 }
    ],
    tail: .7,
    scene
  };
};
