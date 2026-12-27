'use strict';
/* "¿Por qué este motor a reacción no puede arrancar solo?" — FAA-H-8083-32 ch. 5 (Engine Starting Systems).
 * Relay: big turbofan (side view), still; a spark flashes in its igniter window and fizzles twice, "?" →
 * a red turning arrow around the fan; the air turbine starter pops in under the engine (ARRANCADOR), air flows in,
 * its little wheel spins and the fan starts turning →
 * the plane from above: the APU at the tail lights up, air runs up a duct to the right engine (ringed) →
 * a ground air unit drives in and plugs a hose; then the left engine runs (exhaust waves) and sends air across →
 * re-hook (¿Y LA CHISPA?): back to the engine, the spark flashes and fizzles again, a big "?" covers the core →
 * payoff: the skin lifts off (cutaway): fuel sprays, a weak flicker dies; air streams in (AIRE), the compressor
 * rows turn red (COMPRESOR) and the flame roars →
 * the turbine rows turn red (TURBINA), hot gas hits them, the shaft glows back to the compressor and a red loop arrow
 * closes the circle →
 * the starter spins hard, the engine speeds up (speed bar fills); at "solo" the starter air valve shuts and the starter
 * stops while the engine keeps running (SOLO, check); El Técnico steps in and points; sparkles. */
module.exports = ({ lib, words, tx }) => {
  const S = (q, n) => words.start(q, n), E = (q, n) => words.end(q, n);
  const { G, P, pts, circle, rect, lin, out, inn, io, back, clamp, mix, polar, drawPoly, arc, check, cross, star, burst, r2, hash, arrow } = lib;
  const { INK, RED, WHITE, GRAY, LIGHT, DARK, SKY, SHADE, LINE, ORANGE } = lib;
  const PALE = '#E7E1D8', METAL = '#CFC8BE', COOL = '#5E8FD0', LIT = '#F6D365';
  const NL = 9, L = Array.from({ length: NL }, (_, i) => { const w = words.list.find(x => x.line === i); return w ? w.start : 0; });
  const exitOf = (t, a) => { const u = lin(t, a - .08, a + .3); return { x: -1100 * inn(u), o: 1 - u }; };
  const enterOf = (t, a) => { const u = out(lin(t, a - .1, a + .25)); return { x: 900 * (1 - u), o: u }; };
  const label = (text, x, y, p, size = 64, c = RED, r = 0) => p > 0 ? G(tx(text, 'title', size, c, 0, size * .36, 'middle'), { x, y, s: back(p), r }) : '';

  /* ---------------- engine speed (integrated so the blades never jump) ---------------- */
  const T = {};
  function speed(t) {
    let v = 0;
    v += .35 * lin(t, T.air1, T.air1 + .8);                 // L1: the starter cranks it
    v *= 1 - lin(t, T.l2 - .2, T.l2);                       // stops for the top view / re-hook
    v += .55 * lin(t, T.aire3 - .3, T.aire3 + .4);          // L5: compressor turning
    v += .95 * lin(t, T.arr2, T.arr2 + 1.6);                // L7: starter spins it faster
    v += .4 * lin(t, T.solo2 - .1, T.solo2 + .6);           // runs by itself, a bit faster
    return v;
  }
  const PH = [0];
  function phase(t) { // cycles of blade ticks
    const dt = .01, n = Math.max(0, Math.floor(t / dt));
    while (PH.length <= n + 1) { const i = PH.length; PH.push(PH[i - 1] + speed(i * dt) * dt * 2.2); }
    const i = Math.min(n, PH.length - 2), f = t / dt - i;
    return mix(PH[i], PH[i + 1], clamp(f));
  }
  function starterSpeed(t) {
    let v = 1.6 * lin(t, T.air1 - .1, T.air1 + .4) * (1 - lin(t, T.l2 - .2, T.l2));
    v += 1.0 * lin(t, T.aire3 - .3, T.aire3 + .3) * (1 - lin(t, T.solo2 - .05, T.solo2 + .5));
    v += 1.4 * lin(t, T.arr2 - .2, T.arr2 + .4) * (1 - lin(t, T.solo2 - .05, T.solo2 + .5));
    return v;
  }
  const SPH = [0];
  function sphase(t) { const dt = .01, n = Math.max(0, Math.floor(t / dt)); while (SPH.length <= n + 1) { const i = SPH.length; SPH.push(SPH[i - 1] + starterSpeed(i * dt) * dt); } return SPH[Math.min(n, SPH.length - 1)]; }

  /* ---------------- engine, side view (intake left, exhaust right) ---------------- */
  const CY = 700, X0 = 110, X1 = 900, RN = 175;
  const NAC = `M${X0} ${CY - RN + 20} Q${X0} ${CY - RN} ${X0 + 34} ${CY - RN} L740 ${CY - RN} Q830 ${CY - RN + 6} ${X1} ${CY - 85} L${X1} ${CY + 85} Q830 ${CY + RN - 6} 740 ${CY + RN} L${X0 + 34} ${CY + RN} Q${X0} ${CY + RN} ${X0} ${CY + RN - 20} Z`;
  function ticksRow(x, h, ph, k = 1, c = INK, w = 5, n = 6) { // a blade row seen from the side: ticks slide = it turns
    let s = P(`M${x} ${CY - h} L${x} ${CY + h}`, LIGHT, 4);
    for (let i = 0; i < n; i++) { const y = CY - h + (((i / n + ph * k) % 1 + 1) % 1) * 2 * h; s += P(`M${x - 10} ${r2(y - 5)} L${x + 10} ${r2(y + 5)}`, c, w); }
    return s;
  }
  function rowBar(x, h, ph, hl = 0, n = 5) { // one blade row: a bar whose ticks slide while it turns
    let s = rect(x - 11, CY - h, 22, 2 * h, hl > 0 ? '#F6CFC9' : WHITE, hl > 0 ? RED : INK, hl > 0 ? 5 : 4, 6);
    for (let i = 0; i < n; i++) { const y = CY - h + 8 + (((i / n + ph) % 1 + 1) % 1) * (2 * h - 16); s += P(`M${x - 7} ${r2(y - 5)} L${x + 7} ${r2(y + 5)}`, hl > 0 ? RED : INK, 4); }
    return s;
  }
  const COMP = [330, 366, 402, 438, 474, 510], COMPH = [86, 80, 74, 68, 62, 57];
  const TURB = [694, 724, 754, 784], TURBH = [56, 62, 68, 74];
  const IGN = [600, CY]; // igniter window (combustor)
  function spark(x, y, p, k = 1) {
    if (p <= 0) return '';
    const ps = [[-30, -40], [6, -8], [-10, -4], [28, 40]].map(([a, b]) => [x + a * k, y + b * k]);
    return G(drawPoly(ps, 1, ORANGE, 14 * k) + drawPoly(ps, 1, LIT, 6 * k), { o: p });
  }
  function flame(x, y, h, t, seed = 0, horiz = true) {
    if (h <= 1) return '';
    const hh = h * (1 + .14 * Math.sin(t * 17 + seed * 3)), w = h * .45, sway = 5 * Math.sin(t * 11 + seed);
    const body = P(`M0 ${r2(-w)} Q${r2(hh * .55)} ${r2(-w * 1.1)} ${r2(hh)} ${r2(sway)} Q${r2(hh * .55)} ${r2(w * 1.1)} 0 ${r2(w)} Z`, RED, 5, ORANGE)
      + P(`M0 ${r2(-w * .45)} Q${r2(hh * .35)} ${r2(-w * .5)} ${r2(hh * .6)} ${r2(sway * .6)} Q${r2(hh * .35)} ${r2(w * .5)} 0 ${r2(w * .45)} Z`, ORANGE, 3, LIT);
    return G(body, { x, y });
  }
  function puff(x, y, u) { if (u <= 0 || u >= 1) return ''; let s = ''; for (let i = 0; i < 3; i++) s += `<circle cx="${r2(x + 30 * i - 30 + 20 * u)}" cy="${r2(y - 40 * u - 10 * i)}" r="${r2(14 + 22 * u)}" fill="${LIGHT}" opacity="${r2(.7 * (1 - u))}"/>`; return s; }
  function starterUnit(sp, o = 1, air = 0, t = 0, valve = 0) { // air turbine starter + gearbox + air pipe, under the engine
    let s = rect(400, CY + RN + 4, 150, 54, METAL, INK, 7, 10); // gearbox
    for (let i = 0; i < 4; i++) s += circle(425 + i * 34, CY + RN + 31, 9, LIGHT, INK, 3);
    s += P(`M60 ${CY + RN + 150} L250 ${CY + RN + 150} Q300 ${CY + RN + 150} 312 ${CY + RN + 100}`, INK, 34) + P(`M60 ${CY + RN + 150} L250 ${CY + RN + 150} Q300 ${CY + RN + 150} 312 ${CY + RN + 100}`, WHITE, 20);
    if (air > 0) s += P(`M60 ${CY + RN + 150} L250 ${CY + RN + 150} Q300 ${CY + RN + 150} 312 ${CY + RN + 100}`, COOL, 9, 'none', `opacity="${r2(air)}" stroke-dasharray="26 18" stroke-dashoffset="${r2(-t * 260)}"`);
    if (valve > 0) s += G(rect(160, CY + RN + 118, 18, 64, RED, INK, 5, 4), { o: valve });
    const cx = 350, cy = CY + RN + 70;
    s += circle(cx, cy, 52, WHITE, INK, 8);
    for (let i = 0; i < 6; i++) { const a = sp * 360 + i * 60; s += P(pts([polar(cx, cy, 10, a), polar(cx, cy, 42, a + 28)]), INK, 6); }
    s += circle(cx, cy, 10, DARK, INK, 3) + P(`M${cx + 50} ${cy - 22} L400 ${CY + RN + 30}`, INK, 10);
    return G(s, { o });
  }
  function engine(t, { open = 0, ph = 0, cover = 0, coverPop = 0, hlC = 0, hlT = 0, fl = 0, fuel = 0, airIn = 0, hot = 0, shaft = 0, loop = 0, sparkP = 0, ring = 0 } = {}) {
    let s = '';
    // ---- open view (cutaway) underneath ----
    if (open > 0) {
      let c = P(NAC, INK, 10, '#F4F1EC');
      c += P(`M300 ${CY - 72} Q300 ${CY - 96} 340 ${CY - 96} L800 ${CY - 70} L880 ${CY - 30} L880 ${CY + 30} L800 ${CY + 70} L340 ${CY + 96} Q300 ${CY + 96} 300 ${CY + 72} Z`, INK, 7, WHITE); // core
      c += P(`M200 ${CY} L860 ${CY}`, shaft > 0 ? RED : GRAY, shaft > 0 ? 10 : 7) ;
      if (shaft > 0) c += drawPoly([[800, CY], [300, CY]], shaft, RED, 12);
      c += P(`M880 ${CY - 30} L960 ${CY} L880 ${CY + 30} Z`, INK, 7, LIGHT); // exhaust cone
      c += rowBar(200, RN - 24, ph, 0, 8);
      COMP.forEach((x, i) => { c += rowBar(x, COMPH[i], ph * 1.2, hlC); });
      c += rect(540, CY - 46, 128, 92, '#FBE9D2', INK, 6, 30); // combustor
      TURB.forEach((x, i) => { c += rowBar(x, TURBH[i], ph * 1.2, hlT); });
      if (fuel > 0) for (let i = 0; i < 5; i++) { const u = ((t * 2.4 + i / 5) % 1); c += circle(552 + 70 * u, CY - 20 + 40 * hash(i + 2) - 6, 6, '#C9A227', 'none', 0).replace('/>', ` opacity="${r2(fuel * (1 - u))}"/>`); }
      if (fl > 0) c += flame(560, CY, 100 * fl, t, 1) ;
      if (airIn > 0) for (let k = 0; k < 4; k++) { // air arrows from the intake into the core
        const ph2 = ((t * 1.2 + k / 4) % 1), x = mix(40, 520, ph2), y = CY + (k - 1.5) * 50 * (1 - .6 * ph2);
        c += G(P(`M-34 0 L18 0 M4 -14 L22 0 L4 14`, COOL, 9), { x, y, o: airIn * Math.sin(Math.PI * ph2) });
      }
      if (hot > 0) for (let k = 0; k < 3; k++) { // hot gas from the flame to the turbine and out
        const ph2 = ((t * 1.6 + k / 3) % 1), x = mix(640, 950, ph2), y = CY + (k - 1) * 28;
        c += G(P(`M-30 0 Q-15 -10 0 0 Q15 10 30 0`, ORANGE, 8), { x, y, o: hot * Math.sin(Math.PI * ph2) });
      }
      if (loop > 0) { // the circle: compressor → fire → turbine (top), turbine → compressor along the shaft (bottom)
        const ell = a => [590 + 300 * Math.cos(a * Math.PI / 180), CY + 140 * Math.sin(a * Math.PI / 180)];
        const ps = Array.from({ length: 81 }, (_, i) => ell(180 + 360 * i / 80));
        c += drawPoly(ps, loop, RED, 11);
        for (const [a, at] of [[320, .39], [500, .89]]) if (loop > at) {
          const q = ell(a), d = [-300 * Math.sin(a * Math.PI / 180), 140 * Math.cos(a * Math.PI / 180)], ang = Math.atan2(d[1], d[0]);
          c += P(pts([[q[0] - 32 * Math.cos(ang - .5), q[1] - 32 * Math.sin(ang - .5)], q, [q[0] - 32 * Math.cos(ang + .5), q[1] - 32 * Math.sin(ang + .5)]]), RED, 11);
        }
      }
      s += G(c, { o: clamp(open * 1.5) });
    }
    // ---- closed skin ----
    if (open < 1) {
      let k = P(NAC, INK, 10, WHITE);
      k += P(`M260 ${CY - RN} L260 ${CY + RN}M760 ${CY - RN + 2} L760 ${CY + RN - 2}`, LINE, 6) + P(`M${X0 + 40} ${CY - 60} L860 ${CY - 60}`, LINE, 5);
      k = P(`M430 ${CY - RN - 64} L700 ${CY - RN - 64} L740 ${CY - RN + 2} L450 ${CY - RN + 2} Z`, INK, 8, PALE) + k;
      k += `<ellipse cx="${X0 + 10}" cy="${CY}" rx="52" ry="${RN - 10}" fill="${DARK}" stroke="${INK}" stroke-width="9"/>`;
      for (let i = 0; i < 12; i++) { const a = (ph * 360 * .5 + i * 30) * Math.PI / 180; k += P(`M${X0 + 10} ${CY} L${r2(X0 + 10 + 44 * Math.cos(a))} ${r2(CY + (RN - 20) * Math.sin(a))}`, '#E9E4DC', 7); }
      k += `<ellipse cx="${X0 + 10}" cy="${CY}" rx="14" ry="34" fill="${WHITE}" stroke="${INK}" stroke-width="5"/>`;
      k += P(`M880 ${CY - 30} L960 ${CY} L880 ${CY + 30} Z`, INK, 7, LIGHT);
      // igniter window
      k += circle(IGN[0], IGN[1], 58, DARK, INK, 8) + circle(IGN[0], IGN[1], 70, 'none', LIGHT, 5);
      k += spark(IGN[0], IGN[1], sparkP, .9);
      const lift = out(open);
      s += G(k, { y: -520 * lift, r: 0, o: 1 - lin(open, .4, 1) });
    }
    if (cover > 0) s += G(circle(0, 0, 110, WHITE, RED, 12) + tx('?', 'title', 150, RED, 0, 54, 'middle'), { x: 470, y: CY, s: (1 + .5 * out(coverPop)) * (1 + .03 * Math.sin(t * 8)), o: cover * (1 - coverPop) });
    if (ring > 0) s += drawPoly(arc(X0 + 6, CY, RN + 30, -90, 270, 60), ring, RED, 10, 'stroke-dasharray="24 16"');
    return s;
  }
  function partialEnd(ps, p) { const q = lib.partial(ps, p); return q.length ? q[q.length - 1] : ps[0]; }

  /* ---------------- plane seen from above (nose up) ---------------- */
  const EL = [320, 700], ER = [760, 700]; // engine fan faces (left / right)
  function planTop(t, { apu = 0, leftRun = 0 } = {}) {
    let s = '';
    s += P('M478 640 L110 850 L110 892 L478 790 Z', INK, 8, PALE) + P('M602 640 L970 850 L970 892 L602 790 Z', INK, 8, PALE);
    s += P('M484 1030 L360 1112 L360 1138 L484 1104 Z', INK, 7, PALE) + P('M596 1030 L720 1112 L720 1138 L596 1104 Z', INK, 7, PALE);
    s += P('M540 330 Q604 340 606 430 L606 1060 Q602 1130 540 1172 Q478 1130 474 1060 L474 430 Q476 340 540 330 Z', INK, 9, WHITE);
    s += P('M512 380 Q540 366 568 380 L562 400 Q540 392 518 400 Z', INK, 4, SKY);
    for (const [x, y] of [EL, ER]) { s += rect(x - 36, y - 6, 72, 150, WHITE, INK, 8, 22) + rect(x - 30, y - 12, 60, 18, DARK, INK, 5, 8); }
    // APU in the tail cone
    s += G(rect(518, 1098, 44, 54, apu > 0 ? '#FBE9D2' : 'none', apu > 0 ? RED : LIGHT, 6, 8), { o: mix(.6, 1, apu) });
    if (apu > 0) for (let k = 0; k < 2; k++) { const u = (t * 1.4 + k / 2) % 1; s += P(`M${540 - 14 + 28 * k} ${r2(1168 + 4)} q-6 ${r2(10 + 14 * u)} 0 ${r2(20 + 20 * u)}`, ORANGE, 6, 'none', `opacity="${r2(apu * (1 - u))}"`); }
    if (leftRun > 0) for (let k = 0; k < 3; k++) { const u = (t * 1.5 + k / 3) % 1; s += P(`M${EL[0] - 18 + 18 * k} ${r2(860 + 120 * u)} q10 18 0 36`, ORANGE, 7, 'none', `opacity="${r2(leftRun * (1 - u))}"`); }
    return s;
  }
  function flow(ps, p, t, o = 1) { // air running along a path (dashes move)
    if (p <= 0) return '';
    return G(drawPoly(ps, p, INK, 22) + drawPoly(ps, p, WHITE, 12) + drawPoly(ps, p, COOL, 8, `stroke-dasharray="22 16" stroke-dashoffset="${r2(-t * 220)}"`), { o });
  }
  function spinMark(x, y, t, o, r = 46) { // small circular arrow: it turns
    if (o <= 0) return '';
    const a0 = t * 300, ps = arc(x, y, r, a0, a0 + 250, 24), e = ps[ps.length - 1], b = ps[ps.length - 3];
    const ang = Math.atan2(e[1] - b[1], e[0] - b[0]);
    return G(P(pts(ps), RED, 8) + P(pts([[e[0] - 20 * Math.cos(ang - .5), e[1] - 20 * Math.sin(ang - .5)], e, [e[0] - 20 * Math.cos(ang + .5), e[1] - 20 * Math.sin(ang + .5)]]), RED, 8), { o });
  }
  function spinEll(cx, cy, rx, ry, t, o) { // turning arrow drawn as an ellipse around the fan face
    if (o <= 0) return '';
    const a0 = 200 + 120 * t, ell = a => [cx + rx * Math.cos(a * Math.PI / 180), cy + ry * Math.sin(a * Math.PI / 180)];
    const ps = Array.from({ length: 31 }, (_, i) => ell(a0 + 250 * i / 30)), a = a0 + 250, q = ps[30];
    const d = [-rx * Math.sin(a * Math.PI / 180), ry * Math.cos(a * Math.PI / 180)], ang = Math.atan2(d[1], d[0]);
    return G(P(pts(ps), RED, 11) + P(pts([[q[0] - 34 * Math.cos(ang - .5), q[1] - 34 * Math.sin(ang - .5)], q, [q[0] - 34 * Math.cos(ang + .5), q[1] - 34 * Math.sin(ang + .5)]]), RED, 11), { o });
  }
  function cart(x, y, k = 1) { // ground air unit seen from above
    let s = rect(-80, -55, 160, 110, '#F2C230', INK, 7, 14) + rect(-60, -38, 70, 76, WHITE, INK, 5, 8);
    for (let i = 0; i < 4; i++) s += P(`M24 ${-34 + i * 22} L64 ${-34 + i * 22}`, INK, 5);
    s += rect(-96, -66, 26, 34, DARK, INK, 4, 6) + rect(-96, 32, 26, 34, DARK, INK, 4, 6) + rect(70, -66, 26, 34, DARK, INK, 4, 6) + rect(70, 32, 26, 34, DARK, INK, 4, 6);
    return G(s, { x, y, s: k });
  }
  function speedBar(x, y, p, o) {
    if (o <= 0) return '';
    let s = rect(x - 170, y - 22, 340, 44, WHITE, INK, 7, 20);
    s += rect(x - 164, y - 16, 328 * clamp(p), 32, RED, 'none', 0, 16);
    return G(s, { o });
  }

  /* ---------------- scene ---------------- */
  function scene(t) {
    T.air1 = S('aire', 1); T.l2 = L[2]; T.aire3 = S('aire', 3); T.arr2 = S('arrancador', 2); T.solo2 = S('solo', 2);
    let s = '';
    const ph = phase(t), sp = sphase(t);
    // 0–1. hook: the engine, still; spark fizzles; "?" — then the starter turns it with air
    if (t < L[2] + .35) {
      const xo = exitOf(t, L[2]), e = out(lin(t, 0, .3)), tar = S('arrancar'), tso = S('solo', 1);
      const tpr = S('Primero'), tgi = S('girarlo'), tad = S('arrancador', 1), tai = S('aire', 1);
      const sp1 = Math.max(lin(t, .08, .14) * (1 - lin(t, .3, .45)), lin(t, tar - .04, tar + .02) * (1 - lin(t, tar + .2, tar + .4)));
      const jig = (t > .14 && t < .5 ? 3 : 0) * Math.sin(t * 60) + (t > tar && t < tar + .4 ? 3 * Math.sin(t * 60) : 0);
      let g = G(engine(t, { ph: ph + .006 * Math.sin(t * 40) * (jig ? 1 : 0), sparkP: sp1 }), { x: jig });
      g += puff(IGN[0] + 60, IGN[1] - 60, lin(t, .35, 1.2)) + puff(IGN[0] + 60, IGN[1] - 60, lin(t, tar + .25, tar + 1.1));
      const q = back(lin(t, tso - .25, tso + .05)) * (1 - lin(t, tpr - .1, tpr + .2));
      if (q > .01) g += G(tx('?', 'title', 240, RED, 0, 84, 'middle'), { x: 880, y: 420, s: q * (1 + .04 * Math.sin((t - tso) * 9)), r: 6 * Math.sin((t - tso) * 5) });
      // L1: turning arrow around the fan, starter pops in, air drives it
      const ra = lin(t, tgi - .2, tgi + .4);
      if (ra > 0) g += spinEll(X0 + 10, CY, 86, RN + 26, t, ra);
      const st = back(lin(t, tad - .1, tad + .2));
      if (st > 0) g += G(starterUnit(sp, 1, lin(t, tai - .2, tai + .2), t), { y: 60 * (1 - Math.min(1, st)), o: clamp(st * 2) });
      if (st > 0) g += drawPoly(arc(350, CY + RN + 70, 78, -90, 270, 50), lin(t, tad, tad + .3), RED, 9) + label('ARRANCADOR', 640, CY + RN + 120, lin(t, tad + .05, tad + .3), 62, RED);
      g += label('AIRE', 120, CY + RN + 90, lin(t, tai - .05, tai + .2), 62, COOL);
      s += G(g, { x: xo.x, y: (1 - e) * -20, o: xo.o * mix(.8, 1, e) });
    }
    // 2–3. the plane from above: APU, ground unit, the other engine
    if (t > L[2] - .1 && t < L[4] + .35) {
      const xo = exitOf(t, L[4]), en = enterOf(t, L[2]);
      const tap = S('APU'), tco = S('cola'), teq = S('equipo'), tti = S('tierra'), tot = S('otro'), tenc = S('encendido');
      const apu = lin(t, tap - .15, tap + .15), left = lin(t, tot - .1, tot + .3);
      let g = planTop(t, { apu, leftRun: left });
      g += drawPoly(arc(ER[0], ER[1] + 66, 112, -90, 270, 50), lin(t, L[2], L[2] + .4), RED, 9, 'stroke-dasharray="22 14"');
      // APU air: tail → up the fuselage → out along the right wing
      const ductA = [[540, 1090], [540, 760], [640, 760], [ER[0] - 40, 760]];
      g += flow(ductA, lin(t, tap + .05, tco + .2), t, 1 - .5 * lin(t, teq - .2, teq + .2));
      g += label('APU', 770, 1148, lin(t, tap - .05, tap + .2), 64, RED);
      g += burst(540, 1125, tap, t, { n: 10, r0: 40, r1: 100 });
      g += drawPoly(arc(540, 1125, 62, -90, 270, 40), lin(t, tco - .15, tco + .2), RED, 8);
      // ground unit drives in, hose to the belly
      const cu = out(lin(t, teq - .25, teq + .3));
      if (cu > 0) {
        g += cart(mix(1200, 860, cu), 960, 1);
        g += flow([[780, 960], [690, 930], [606, 900], [570, 870], [570, 780]], lin(t, tti - .2, tti + .4), t);
        g += label('TIERRA', 860, 1062, lin(t, tti - .05, tti + .2), 56, INK);
      }
      // the other engine runs and sends air across
      if (left > 0) {
        g += spinMark(EL[0], EL[1] + 60, t, left, 70);
        g += flow([[EL[0] + 40, 740], [520, 740], [ER[0] - 40, 740]], lin(t, tenc - .2, tenc + .4), t);
        g += label('ENCENDIDO', EL[0], 560, lin(t, tenc - .05, tenc + .2), 56, RED);
      }
      // the right engine starts turning once air arrives
      g += spinMark(ER[0], ER[1] + 60, t, lin(t, tco, tco + .3) * (1 - lin(t, L[4] - .3, L[4])), 70);
      s += G(g, { x: xo.x + en.x, o: xo.o * en.o });
    }
    // 4–8. back to the engine: re-hook (spark fizzles, "?"), payoff (cutaway), the circle, the starter lets go
    if (t > L[4] - .1) {
      const en = enterOf(t, L[4]);
      const tch = S('chispa'), tqu = S('quemar'), tcb = S('combustible'), tai = S('aire', 3), tcp = S('compresor', 1);
      const tmu = S('mueve'), ttu = S('turbina'), tfu = S('fuego'), tar = S('arrancador', 2), tgi = S('gira'), tse = S('seguir'), tso = S('solo', 2), tsi = S('Sigue');
      const sparkP = lin(t, tch - .05, tch + .02) * (1 - lin(t, tch + .25, tch + .45));
      const cover = lin(t, S('no', 2) - .2, S('no', 2) + .1);
      const open = lin(t, tqu - .1, tqu + .35);
      const fl = Math.max(.35 * lin(t, tcb, tcb + .2) * (1 - lin(t, tcb + .45, tcb + .8)), out(lin(t, tcp - .1, tcp + .4)) * (1 + .1 * Math.sin(t * 9)));
      const opts = {
        open, ph, cover, coverPop: lin(t, tqu - .1, tqu + .2), sparkP,
        fuel: lin(t, tcb - .2, tcb + .1), fl, airIn: lin(t, tai - .2, tai + .2), hlC: t > tcp - .05 && t < S('compresor', 2) + .9 ? 1 : 0,
        hlT: t > ttu - .05 && t < tfu + .9 ? 1 : 0, hot: lin(t, tfu - .4, tfu), shaft: lin(t, tmu - .1, tmu + .45) * (1 - lin(t, tar - .2, tar)), loop: lin(t, tfu - .05, tfu + .5) * (1 - lin(t, tar - .2, tar))
      };
      // L7–8: shift the engine left to make room for El Técnico
      const sh = io(lin(t, tar - .4, tar + .2)) * (1 - .6 * io(lin(t, tsi - .1, tsi + .6)));
      let eng = engine(t, opts);
      if (open > 0) eng += G(starterUnit(sp, 1, lin(t, tai - .3, tai) * (1 - lin(t, tso - .05, tso + .2)), t, lin(t, tso - .05, tso + .15)), {});
      let g = lib.about(eng, 540, 760, { s: mix(1, .8, sh), x: -120 * sh });
      g += puff(IGN[0] + 60, IGN[1] - 60, lin(t, tch + .2, tch + 1));
      g += burst(470, CY, tqu, t, { n: 14, r0: 100, r1: 220 });
      g += label('AIRE', 150, 470, lin(t, tai - .05, tai + .2), 72, COOL);
      g += label('COMPRESOR', 400, 440, lin(t, tcp - .05, tcp + .2) * (1 - lin(t, tar - .3, tar)), 64, RED);
      g += label('TURBINA', 790, 440, lin(t, ttu - .05, ttu + .2) * (1 - lin(t, tar - .3, tar)), 64, RED);
      if (open > 0 && t < tar) g += burst(600, CY, tcp + .1, t, { n: 10, r0: 70, r1: 160, c: ORANGE });
      // speed bar: the starter brings it up to the speed where it keeps going alone
      const bo = lin(t, tar - .1, tar + .2), bp = mix(.12, .7, io(lin(t, tar, tse))) + .3 * out(lin(t, tse, tso + .3));
      g += speedBar(470, 400, bp, bo);
      const so = lin(t, tso - .05, tso + .25);
      g += label('SOLO', 580, 1112, so, 90, RED, -4);
      if (so > 0) g += check(410, 1112, 110, lin(t, tso + .1, tso + .4));
      g += burst(640, 400, tso, t, { n: 10, r0: 60, r1: 140 });
      if (t > tsi - .2) for (const [x, y, d] of [[140, 420, 0], [930, 600, .15], [300, 1120, .3], [720, 340, .45]]) { const k = lin(t, tsi - .2 + d, tsi + .1 + d); if (k > 0) g += star(x, y, 26 * back(k) * (1 + .2 * Math.sin((t - tsi - d) * 7))); }
      s += G(g, { x: en.x, o: en.o });
    }
    return s;
  }

  return {
    titles: [
      { time: 0, parts: [['¿NO ARRANCA', 'ink'], ['SOLO?', 'red']] },
      { at: 'Primero', offset: -.15, parts: [['PRIMERO,', 'ink'], ['GIRARLO', 'red']] },
      { at: 'Ese', offset: -.15, parts: [['AIRE DE', 'ink'], ['LA APU', 'red']] },
      { at: 'O', offset: -.15, parts: [['O DE', 'ink'], ['TIERRA', 'red']] },
      { at: 'otro', offset: -.15, parts: [['O DE', 'ink'], ['OTRO MOTOR', 'red']] },
      { at: 'Pero', offset: -.12, parts: [['¿Y LA', 'ink'], ['CHISPA?', 'red']] },
      { at: 'aire', n: 3, offset: -.1, parts: [['NECESITA', 'ink'], ['AIRE', 'red']] },
      { at: 'fuego', offset: -.1, parts: [['UN', 'ink'], ['CÍRCULO', 'red']] },
      { at: 'solo', n: 2, offset: -.1, parts: [['¡YA VA', 'ink'], ['SOLO!', 'red']] },
      { at: 'Sigue', offset: -.1, parts: [['MAÑANA,', 'ink'], ['OTRO DATO', 'red']] }
    ],
    keys: ['arrancar', 'girarlo', 'arrancador', 'APU', 'cola', 'tierra', 'encendido', 'chispa', 'combustible', 'aire', 'compresor', 'turbina', 'fuego', 'solo'],
    punch: ['arrancar', 'arrancador', 'APU', 'chispa', 'quemar', 'compresor', 'fuego', { at: 'solo', n: 2 }],
    gestures: [
      { at: 'solo', kind: 'palms' }, { at: 'APU', kind: 'point-right' }, { at: 'chispa', kind: 'stop' },
      { at: 'compresor', kind: 'wow' }, { at: 'arrancador', n: 2, kind: 'point' }, { at: 'Sigue', kind: 'palms' }
    ],
    moves: [
      { at: 'arrancador', n: 2, offset: -.35, to: { x: 930, y: 1180, s: .62, pose: 'stand' } },
      { at: 'Sigue', offset: -.2, to: 'corner' }
    ],
    sfx: [
      { time: 0, sound: 'whoosh-soft', gain: -15 }, { time: .08, sound: 'click', gain: -12 }, { time: .1, sound: 'crack', gain: -18 }, { time: .4, sound: 'air-short', gain: -19 },
      { at: 'arrancar', offset: -.05, sound: 'click', gain: -12 }, { at: 'arrancar', sound: 'crack', gain: -18 }, { at: 'solo', offset: -.2, sound: 'pop', gain: -11 },
      { at: 'Primero', offset: -.05, sound: 'whoosh-short', gain: -15 }, { at: 'girarlo', sound: 'tick', gain: -14 },
      { at: 'arrancador', offset: -.05, sound: 'pop2', gain: -12 }, { at: 'aire', sound: 'air-long', gain: -13 },
      { at: 'Ese', offset: -.1, sound: 'whoosh', gain: -14 }, { at: 'APU', sound: 'switch', gain: -12 }, { at: 'cola', sound: 'air-short', gain: -15 },
      { at: 'equipo', offset: -.2, sound: 'whoosh-soft', gain: -14 }, { at: 'tierra', sound: 'metal-latch', gain: -13 },
      { at: 'otro', sound: 'air-long', gain: -14 }, { at: 'encendido', sound: 'tick2', gain: -14 },
      { at: 'Pero', offset: -.12, sound: 'whoosh-drop', gain: -12 }, { at: 'chispa', offset: -.05, sound: 'crack', gain: -14 }, { at: 'chispa', offset: .2, sound: 'tick3', gain: -15 },
      { at: 'quemar', offset: -.08, sound: 'pop', gain: -9 }, { at: 'quemar', offset: .05, sound: 'whoosh', gain: -13 }, { at: 'combustible', sound: 'bubble', gain: -15 },
      { at: 'aire', n: 3, sound: 'air-long', gain: -12 }, { at: 'compresor', sound: 'whoosh-short', gain: -12 }, { at: 'compresor', offset: .15, sound: 'confirm', gain: -14 },
      { at: 'mueve', sound: 'tick', gain: -14 }, { at: 'turbina', sound: 'pop2', gain: -13 }, { at: 'fuego', sound: 'whoosh', gain: -13 }, { at: 'fuego', offset: .3, sound: 'sparkle', gain: -15 },
      { at: 'arrancador', n: 2, offset: -.05, sound: 'air-long', gain: -12 }, { at: 'gira', sound: 'tick2', gain: -15 }, { at: 'seguir', sound: 'tick', gain: -15 },
      { at: 'solo', n: 2, offset: -.05, sound: 'metal-click', gain: -12 }, { at: 'solo', n: 2, offset: .15, sound: 'confirm2', gain: -12 },
      { at: 'Sigue', sound: 'sparkle', gain: -16 }
    ],
    tail: .7,
    scene
  };
};
