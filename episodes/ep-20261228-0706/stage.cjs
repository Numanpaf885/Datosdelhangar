'use strict';
/* "¿Por qué el avión deja escapar aire de la cabina?" — the cabin outflow valve
 * (FAA-H-8083-25 ch. 7 Pressurized Aircraft; 14 CFR 25.841; FAA AC 61-107B; SKYbrary).
 * Relay: an airliner in flight, puffs of air escape from a small door near the tail, "?" →
 * blue flow lines run from the engine into the cabin and along it (MOTOR) →
 * push-in on the door: a hinged flap, air leaving (VÁLVULA) →
 * El Técnico sits in a window seat: fresh air from the vent, the odour squiggles drift away →
 * re-hook (OJO): a red "?" in his window →
 * high above the mountains the air dots thin out; a magnifier on them (POCA), OXÍGENO struck out →
 * payoff: a cut-away cabin: air in at one end, the flap closes to a slit, the dots pile up inside, a gauge
 * needle climbs (PRESIÓN) →
 * a mountain: a stickman breathes at its top (2.400 m, MÁX.), the plane far above. */
module.exports = ({ lib, words, tx }) => {
  const S = (q, n) => words.start(q, n), E = (q, n) => words.end(q, n);
  const { G, P, pts, circle, rect, lin, out, inn, io, back, clamp, mix, polar, drawPoly, arc, cubic, check, cross, star, burst, r2, hash, arrow, about, magnifier } = lib;
  const { INK, RED, WHITE, GRAY, LIGHT, DARK, ORANGE, NAVY, SKY } = lib;
  const PALE = '#E7E1D8', STEEL = '#CFC8BE', AIR = '#5E8FC2', ODOR = '#8FA483', LIT = '#F6D365', CLOUD = '#FFFFFF';
  const NL = 9, L = Array.from({ length: NL }, (_, i) => { const w = words.list.find(x => x.line === i); return w ? w.start : 0; });
  const exitOf = (t, a) => { const u = lin(t, a - .08, a + .3); return { x: -1100 * inn(u), o: 1 - u }; };
  const enterOf = (t, a) => { const u = out(lin(t, a - .1, a + .25)); return { x: 900 * (1 - u), o: u }; };
  const label = (text, x, y, p, size = 64, c = RED, r = 0) => p > 0 ? G(tx(text, 'title', size, c, 0, size * .36, 'middle'), { x, y, s: back(p), r }) : '';

  /* ---------------- drawings ---------------- */
  const VALVE = [262, 806];                                       // outflow valve on the aft belly of the big plane
  function cloud(x, y, k = 1) {
    return G(P('M-90 20 Q-100 -20 -55 -22 Q-40 -60 5 -50 Q40 -75 70 -40 Q110 -40 105 0 Q110 30 70 30 L-60 30 Q-95 32 -90 20 Z', LIGHT, 6, CLOUD), { x, y, s: k });
  }
  function bigPlane(flap = .5) { // airliner side view, nose to the right; fuselage y 630–810
    let s = '';
    s += P('M110 690 L60 440 L150 440 L250 660 Z', INK, 9, RED);                                    // fin
    s += P('M120 650 L40 600 L80 590 L200 640 Z', INK, 7, PALE);                                    // stabiliser
    s += P('M100 700 Q90 640 170 632 L860 632 Q960 632 1010 690 Q1028 720 1006 748 Q970 806 860 808 L240 808 Q140 806 100 700 Z', INK, 10, WHITE); // fuselage
    s += P('M940 652 Q982 660 996 690 L948 690 Z', INK, 5, SKY);                                    // cockpit window
    for (let x = 300; x <= 880; x += 46) s += circle(x, 676, 11, SKY, INK, 4);
    s += P('M470 760 L330 900 L420 900 L640 772 Z', INK, 9, PALE);                                  // wing (seen below)
    s += P('M560 800 L600 840', INK, 10);                                                          // pylon
    s += rect(520, 832, 210, 76, WHITE, INK, 9, 36) + P('M712 840 L712 900', GRAY, 5);              // engine
    // the outflow valve: a small door hinged at its front edge
    const a = mix(6, 34, flap);
    s += G(rect(-42, -6, 84, 14, STEEL, INK, 6, 4), { x: VALVE[0] + 30, y: VALVE[1], r: a });
    s += P(`M${VALVE[0] - 18} ${VALVE[1] - 2} L${VALVE[0] + 76} ${VALVE[1] - 2}`, INK, 6);
    return s;
  }
  function puffs(t, x, y, k = 1, o = 1, n = 5, ang = 150) { // air curls leaving a point
    let s = '';
    for (let i = 0; i < n; i++) {
      const ph = (t * .9 + i / n) % 1, d = 30 + 200 * ph * k;
      const [px, py] = polar(x, y, d, ang + 18 * Math.sin(i * 2.1 + t));
      s += G(P('M-22 0 Q-11 -16 0 0 Q11 16 22 0', AIR, 7), { x: px, y: py, s: k * (.8 + .6 * ph), o: o * (1 - ph) });
    }
    return s;
  }
  function flowPath(ps, t, p, w = 10, c = AIR) { // dashed moving line along a polyline
    if (p <= 0) return '';
    return G(P(pts(ps), c, w, 'none', `stroke-dasharray="34 22" stroke-dashoffset="${r2(-t * 160)}"`), { o: p });
  }
  function squiggle(x, y, k, o) { return G(P('M0 60 Q-18 40 0 20 Q18 0 0 -20 Q-18 -40 0 -60', ODOR, 8), { x, y, s: k, o }); }
  function mountain(x0, x1, base, peakX, peakY) {
    return P(`M${x0} ${base} L${peakX} ${peakY} L${x1} ${base} Z`, INK, 9, '#C9C2B6') + P(`M${peakX - 60} ${peakY + 70} L${peakX} ${peakY} L${peakX + 66} ${peakY + 72} L${peakX + 30} ${peakY + 56} L${peakX} ${peakY + 80} L${peakX - 30} ${peakY + 58} Z`, INK, 6, WHITE);
  }
  function gauge(x, y, v, p) { // v 0..1 needle
    if (p <= 0) return '';
    let g = circle(0, 0, 110, WHITE, INK, 10) + drawPoly(arc(0, 0, 80, 150, 390, 40), 1, LIGHT, 14) + drawPoly(arc(0, 0, 80, 300, 360, 16), 1, RED, 14);
    const a = mix(160, 330, v);
    g += P(pts([[0, 0], polar(0, 0, 70, a)]), INK, 10) + circle(0, 0, 14, INK, 'none', 0);
    return G(g, { x, y, s: back(p) });
  }

  /* ---------------- scene ---------------- */
  const SEAT = lib.cabinSeat(450, 980, .85, { side: 'right' });
  function scene(t) {
    let s = '';
    // 1–3. the plane in flight: air escapes near the tail; flow from the engine along the cabin; push-in on the door
    if (t < L[3] + .35) {
      const xo = exitOf(t, L[3]);
      const tes = S('escapar'), ten = S('entra'), tmo = S('motores'), tpa = S('parar'), tco = S('compuerta'), tva = S('válvula'), tsa = S('salida');
      let g = '';
      for (let i = 0; i < 4; i++) { const x = 1200 - ((t * 140 + i * 330) % 1400); g += cloud(x, [420, 980, 520, 1060][i], [.9, 1.1, .7, 1][i]); }
      const bob = 8 * Math.sin(t * 1.6);
      let pl = bigPlane(.55 + .1 * Math.sin(t * 3));
      // flow lines: engine → cabin → along the cabin → out of the door
      const fl = lin(t, ten - .2, ten + .3);
      pl += flowPath([[740, 870], [600, 850], [600, 745], [880, 745]], t, fl, 10);
      pl += flowPath([[600, 745], [330, 745], [290, 790]], t, lin(t, ten + .1, tpa), 10);
      if (fl > 0) for (let i = 0; i < 3; i++) { const ph = (t * 1.2 + i / 3) % 1; pl += arrow(mix(900, 760, ph) + 40, 870, mix(900, 760, ph), 870, 1, AIR, 8).replace(/<path/g, `<path opacity="${r2(fl * (1 - ph))}"`); }
      const mr = lin(t, tmo - .15, tmo + .2) * (1 - lin(t, L[2] - .2, L[2]));
      if (mr > 0) pl += G(rect(500, 812, 250, 116, 'none', RED, 10, 50), { o: mr }) + label('MOTOR', 625, 980, mr, 64, RED);
      pl += puffs(t, VALVE[0] + 20, VALVE[1] + 14, 1, 1, 5, 140);
      // ring on the door (first frame)
      const ring = 1 - lin(t, ten - .3, ten);
      if (ring > 0) { const ph = (t * 1.5) % 1; pl += G(circle(VALVE[0] + 24, VALVE[1] + 6, 60 + 26 * ph, 'none', RED, 7), { o: ring * (1 - ph) }) + G(circle(VALVE[0] + 24, VALVE[1] + 6, 60, 'none', RED, 9), { o: ring }); }
      // push-in on the door (line 3)
      const z = io(lin(t, L[2] - .15, tco + .1));
      const k = mix(1, 2.4, z), tgt = [mix(VALVE[0], 420, z), mix(VALVE[1], 620, z)];
      g += G(`<g transform="translate(${r2(tgt[0] - k * VALVE[0])} ${r2(tgt[1] - k * VALVE[1])}) scale(${r2(k)})">${pl}</g>`, { y: bob * (1 - z) });
      const q = back(lin(t, -.3, .05)) * (1 - lin(t, ten - .2, ten + .1));
      if (q > .01) g += G(tx('?', 'title', 250, RED, 0, 90, 'middle'), { x: 870, y: 470, s: q * (1 + .05 * Math.sin(t * 6)), r: 6 * Math.sin(t * 4) });
      const vl = lin(t, tva - .05, tva + .2);
      g += label('VÁLVULA', 760, 1010, vl, 96, RED, -3);
      if (z > .5) g += G(circle(420 + 60, 620 + 12, 95, 'none', RED, 10), { o: lin(t, tco, tco + .3) });
      if (t > tsa - .1) g += arrow(680, 940, 540, 700, lin(t, tsa - .1, tsa + .2), RED, 12);
      s += G(g, { x: xo.x, o: xo.o });
    }
    // 4–5. window seat: fresh air from the vent, odours drift away; re-hook "?" in the window
    if (t > L[3] - .1 && t < L[5] + .9) {
      const en = enterOf(t, L[3]), fo = 1 - lin(t, L[5] + .45, L[5] + .85);
      const tre = S('renueva'), tol = S('olores'), tra = S('razón');
      let g = SEAT.back;
      g += rect(60, 300, 620, 56, PALE, INK, 8, 0) + rect(105, 350, 80, 30, STEEL, INK, 6, 10);        // overhead panel + vent
      const fa = lin(t, tre - .3, tre + .1);
      for (let i = 0; i < 3; i++) { const ph = (t * 1.1 + i / 3) % 1; g += G(P('M0 0 Q14 30 0 60 Q-14 90 0 120', AIR, 8), { x: 115 + 30 * i, y: 390 + 200 * ph, o: fa * (1 - ph) }); }
      const od = lin(t, L[3], L[3] + .4), gone = io(lin(t, tol - .3, tol + .6));
      for (let i = 0; i < 3; i++) g += squiggle(150 + 70 * i - 140 * gone, 820 - 30 * i - 300 * gone + 10 * Math.sin(t * 4 + i), .9, od * (1 - gone));
      g += label('AIRE NUEVO', 330, 398, lin(t, tre - .05, tre + .2) * (1 - lin(t, tra - .3, tra)), 46, AIR);
      if (gone > .5) g += check(170, 760, 110, lin(t, tol + .3, tol + .6)) ;
      const q = back(lin(t, tra - .1, tra + .2));
      if (q > 0) { const [wx, wy] = SEAT.window; g += G(tx('?', 'title', 200, RED, 0, 70, 'middle'), { x: wx, y: wy, s: q * (1 + .05 * Math.sin(t * 6)), r: 6 * Math.sin(t * 4) }) + burst(wx, wy, tra, t, { n: 10, r0: 120, r1: 190 }); }
      s += G(g, { x: en.x, o: en.o * fo });
    }
    // 6. high above the mountains the air thins out: magnifier on it (POCA), OXÍGENO struck out
    if (t > L[5] + .2 && t < L[6] + .35) {
      const xo = exitOf(t, L[6]), en = enterOf(t, L[5] + .3);
      const tal = S('alto'), tpo = S('poca'), tpr = S('presión'), tfa = S('faltaría'), tox = S('oxígeno');
      let g = mountain(40, 620, 1120, 330, 760) + mountain(420, 1040, 1120, 760, 840);
      // air dots: dense low, sparse high
      for (let i = 0; i < 70; i++) {
        const y = 1100 - 760 * Math.pow(hash(i * 3 + 1), 2.2), x = 60 + 940 * hash(i * 5 + 2);
        g += circle(x + 6 * Math.sin(t * 2 + i), y, 9, AIR, 'none', 0);
      }
      const climb = out(lin(t, L[5] + .2, tal + .4));
      const px = mix(260, 640, climb), py = mix(1000, 470, climb);
      g += G(lib.plane(), { x: px, y: py, s: .75, r: -14 * (1 - climb) });
      g += drawPoly([[90, 1100], [90, 420]], lin(t, tal - .2, tal + .3), INK, 7) + arrow(90, 600, 90, 400, lin(t, tal, tal + .3), INK, 7);
      const mg = lin(t, tpo - .15, tpo + .25);
      if (mg > 0) {
        let inner = rect(-200, -200, 400, 400, '#E8EEF4', 'none', 0, 0);
        for (let i = 0; i < 4; i++) inner += circle(-90 + 70 * i + 10 * Math.sin(t * 2 + i), -60 + 50 * ((i * 7) % 3) + 8 * Math.cos(t * 2.4 + i), 16, AIR, 'none', 0);
        g += magnifier(330, 520, 150, inner, mg, [px - 40, py - 40]);
        g += label('POCA', 330, 720, lin(t, tpr - .1, tpr + .15), 72, RED);
      }
      const ox = lin(t, tfa - .1, tfa + .2);
      if (ox > 0) g += label('OXÍGENO', 760, 690, ox, 76, INK) + drawPoly([[620, 700], [900, 672]], lin(t, tox - .05, tox + .25), RED, 16);
      s += G(g, { x: xo.x + en.x, o: xo.o * en.o });
    }
    // 7. payoff: cut-away cabin; the flap closes to a slit, the dots pile up, the gauge climbs
    if (t > L[6] - .1 && t < L[7] + .35) {
      const xo = exitOf(t, L[7]), en = enterOf(t, L[6]);
      const tva = S('válvula', 2), tju = S('justo'), tpr = S('presión', 2), tde = S('dentro');
      let g = '';
      const Y0 = 600, Y1 = 900;
      g += P(`M150 ${Y0} L900 ${Y0} Q1010 ${Y0} 1010 ${(Y0 + Y1) / 2} Q1010 ${Y1} 900 ${Y1} L150 ${Y1} Z`, INK, 12, '#F2EEE8');
      // inflow at the left end
      for (let i = 0; i < 3; i++) { const ph = (t * 1.2 + i / 3) % 1; g += G(arrow(mix(-20, 120, ph), 750, mix(60, 200, ph), 750, 1, AIR, 14), { o: 1 - ph }); }
      g += P(`M150 ${Y0} L150 700 M150 800 L150 ${Y1}`, INK, 12);
      for (let x = 240; x <= 900; x += 60) g += circle(x, Y0 + 36, 12, SKY, INK, 4);
      // valve on the belly at the right: flap angle from wide open to a slit
      const close = io(lin(t, tju - .35, tju + .2));
      const ang = mix(48, 10, close);
      g += P(`M690 ${Y1} L830 ${Y1}`, '#F2EEE8', 16);
      g += G(rect(0, -10, 140, 20, STEEL, INK, 8, 5), { x: 690, y: Y1, r: ang });
      g += circle(690, Y1, 9, INK, 'none', 0);
      g += puffs(t, 790, Y1 + 40, mix(1.2, .45, close), mix(1, .7, close), 4, 70);
      g += G(circle(760, Y1 + 20, 110, 'none', RED, 9), { o: lin(t, tva - .1, tva + .2) * (1 - lin(t, tpr, tpr + .3)) });
      g += label('VÁLVULA', 470, Y1 + 120, lin(t, tva - .05, tva + .2) * (1 - lin(t, tpr - .3, tpr)), 70, INK);
      // dots inside: more and more
      const dens = io(lin(t, tju - .1, tpr + .4)), n = Math.round(mix(14, 60, dens));
      for (let i = 0; i < n; i++) {
        const x = 190 + 780 * hash(i * 7 + 3), y = Y0 + 30 + (Y1 - Y0 - 60) * hash(i * 11 + 5);
        g += circle(x + 7 * Math.sin(t * 3 + i), y + 7 * Math.cos(t * 2.6 + i), 11, AIR, 'none', 0);
      }
      g += gauge(820, 450, mix(.15, .85, io(lin(t, tpr - .2, tde + .2))), lin(t, L[6] - .05, L[6] + .3));
      g += label('PRESIÓN', 460, 470, lin(t, tpr - .05, tpr + .2), 100, RED, -3);
      g += burst(460, 470, tpr + .1, t, { n: 12, r0: 170, r1: 260, w: 9 });
      if (t > tde) g += check(980, 330, 90, lin(t, tde, tde + .3));
      s += G(g, { x: xo.x + en.x, o: xo.o * en.o });
    }
    // 8–9. the mountain: a stickman breathes at its top (2.400 m, MÁX.); the plane far above
    if (t > L[7] - .1) {
      const en = enterOf(t, L[7]);
      const tre = S('respiras'), tme = S('metros'), tmu = S('mucho'), tsg = S('Sigue');
      let g = drawPoly([[40, 1120], [1040, 1120]], 1, LIGHT, 8);
      g += mountain(80, 860, 1120, 470, 760);
      g += G(lib.plane(), { x: 760 + 20 * Math.sin(t), y: 470, s: .8 });
      g += drawPoly([[700, 480], [520, 660]], lin(t, L[7], L[7] + .4), INK, 6, 'stroke-dasharray="16 12"');
      const a = lib.actor({ x: 470, feetY: 762, s: .55, mouth: t > tre ? 'o' : 'smile', look: .3 });
      g += a.svg;
      // breaths: soft puffs in front of the face
      if (t > tre - .1) for (let i = 0; i < 3; i++) { const ph = ((t - tre) * .9 + i / 3) % 1; g += G(P('M0 0 Q12 -12 24 0', AIR, 7), { x: 520 + 60 * ph, y: 640 - 20 * ph, o: (1 - ph) * lin(t, tre - .1, tre + .2) }); }
      g += P('M640 760 L1000 760', RED, 7, 'none', 'stroke-dasharray="18 12"');
      g += label('2.400 m', 860, 710, lin(t, tme - .3, tme), 84, RED);
      g += label('MÁX.', 860, 830, lin(t, tmu - .05, tmu + .2), 64, INK);
      g += check(330, 640, 110, lin(t, tre + .1, tre + .4));
      if (t > tsg - .2) for (const [x, y, d] of [[160, 860, 0], [980, 560, .15], [420, 450, .3], [640, 1000, .45]]) { const k = lin(t, tsg - .2 + d, tsg + .1 + d); if (k > 0) g += star(x, y, 26 * back(k) * (1 + .2 * Math.sin((t - tsg - d) * 7))); }
      s += G(g, { x: en.x, o: en.o });
    }
    return s;
  }

  return {
    titles: [
      { time: 0, parts: [['¿POR QUÉ', 'ink'], ['SUELTA AIRE?', 'red']] },
      { at: 'entra', offset: -.15, parts: [['ENTRA', 'ink'], ['AIRE', 'red']] },
      { at: 'compuerta', offset: -.3, parts: [['Y SALE', 'ink'], ['POR AQUÍ', 'red']] },
      { at: 'renueva', offset: -.2, parts: [['SE', 'ink'], ['RENUEVA', 'red']] },
      { at: 'razón', offset: -.3, parts: [['OJO', 'red']] },
      { at: 'poca', offset: -.2, parts: [['POCA', 'ink'], ['PRESIÓN', 'red']] },
      { at: 'presión', n: 2, offset: -.1, parts: [['¡LA', 'ink'], ['PRESIÓN!', 'red']] },
      { at: 'respiras', offset: -.1, parts: [['RESPIRAS', 'ink'], ['BIEN', 'red']] },
      { at: 'Sigue', offset: -.1, parts: [['MAÑANA,', 'ink'], ['OTRO DATO', 'red']] }
    ],
    keys: ['escapar', 'cabina', 'entra', 'motores', 'compuerta', 'válvula', 'renueva', 'olores', 'principal', 'alto', 'poca', 'oxígeno', 'justo', { at: 'presión', n: 2 }, 'dentro', 'respiras', 'mucho'],
    punch: ['escapar', 'motores', 'válvula', 'olores', 'razón', 'oxígeno', 'justo', { at: 'presión', n: 2 }],
    gestures: [
      { at: 'escapar', kind: 'palms' }, { at: 'motores', kind: 'point' }, { at: 'razón', kind: 'up' },
      { at: 'faltaría', kind: 'stop' }, { at: 'presión', n: 2, kind: 'wow' }, { at: 'Sigue', kind: 'palms' }
    ],
    moves: [
      { at: 'Así', offset: -.3, to: { x: 450, y: 980, s: .85, pose: 'sit' } },
      { at: 'Volando', offset: -.2, to: 'corner' }
    ],
    front: t => (t > L[3] - .1 && t < L[5] + .85) ? G(SEAT.front, { x: enterOf(t, L[3]).x, o: enterOf(t, L[3]).o * (1 - lin(t, L[5] + .45, L[5] + .85)) }) : '',
    sfx: [
      { time: 0, sound: 'air-long', gain: -15 }, { time: .1, sound: 'pop', gain: -13 },
      { at: 'escapar', sound: 'air-short', gain: -13 },
      { at: 'entra', offset: -.15, sound: 'whoosh-soft', gain: -14 }, { at: 'motores', sound: 'tick2', gain: -14 },
      { at: 'Y', offset: -.1, sound: 'whoosh', gain: -14 }, { at: 'compuerta', sound: 'metal-latch', gain: -13 }, { at: 'válvula', sound: 'pop2', gain: -12 }, { at: 'salida', sound: 'air-short', gain: -15 },
      { at: 'Así', offset: -.2, sound: 'whoosh', gain: -14 }, { at: 'renueva', sound: 'air-long', gain: -16 }, { at: 'olores', sound: 'bubble', gain: -14 }, { at: 'olores', offset: .4, sound: 'confirm2', gain: -15 },
      { at: 'Pero', offset: -.12, sound: 'whoosh-drop', gain: -12 }, { at: 'razón', sound: 'pop', gain: -11 },
      { at: 'Volando', offset: -.1, sound: 'whoosh', gain: -14 }, { at: 'poca', sound: 'tick', gain: -14 }, { at: 'presión', sound: 'tick2', gain: -14 }, { at: 'oxígeno', sound: 'error', gain: -14 },
      { at: 'La', n: 4, offset: -.1, sound: 'whoosh-soft', gain: -14 }, { at: 'justo', offset: -.2, sound: 'metal-click', gain: -12 },
      { at: 'presión', n: 2, sound: 'confirm', gain: -11 }, { at: 'dentro', sound: 'tick3', gain: -14 },
      { at: 'respiras', offset: -.15, sound: 'whoosh', gain: -14 }, { at: 'respiras', offset: .2, sound: 'air-short', gain: -17 }, { at: 'metros', sound: 'pop2', gain: -13 }, { at: 'mucho', sound: 'tick', gain: -14 },
      { at: 'Sigue', sound: 'sparkle', gain: -15 }
    ],
    tail: .7,
    scene
  };
};
