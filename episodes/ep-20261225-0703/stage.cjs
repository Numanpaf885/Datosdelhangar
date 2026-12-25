'use strict';
/* "¿Por qué este avión se quedó sin sus tres motores?" — Eastern 855 (1983), chip detectors without O-rings.
 * Relay: a trijet seen from the front, three fans spinning; red rings on the three engines; big "?" →
 * side view: it rolls and takes off past a MIAMI sign; a 1983 tag; heads pop in the windows →
 * front view: an oil warning light blinks; the centre engine gets a ring and winds down (APAGADO) →
 * a U-turn arrow back to MIAMI; the right fan stops, then the left one; the plane sinks, wind streaks rising →
 * re-hook (ESPERA…): night, the plane parked, a mechanic with a flashlight under the engine, a red "?" →
 * payoff: an oil pipe; a hand swaps the plug: the new magnet goes in, metal filings stick to it; three engines →
 * the plug again, its two grooves EMPTY: dashed red rings where the rubber rings should be, a red X; it goes in
 *   and oil spurts from the joint, drips and the level falls →
 * side view: the centre engine relights (exhaust), the plane lands on the runway, a check and sparkles. */
module.exports = ({ lib, words, tx }) => {
  const S = (q, n) => words.start(q, n), E = (q, n) => words.end(q, n);
  const { G, about, P, pts, circle, rect, lin, out, inn, io, back, clamp, mix, polar, drawPoly, arc, cubic, star, burst, r2, hash, arrow, check, cross } = lib;
  const { INK, RED, WHITE, GRAY, LIGHT, DARK, SKY, SHADE } = lib;
  const OIL = '#E2B44A', OIL2 = '#A87A1E', METAL = '#E4DFD7', METAL2 = '#C9C3BA', NIGHT = '#2B3550', BEAM = '#FBE7A1';
  const exitOf = (t, a) => { const u = lin(t, a - .08, a + .3); return { x: -1100 * inn(u), o: 1 - u }; };
  const pulseAt = (t, a, k = .1) => 1 + k * back(lin(t, a - .05, a + .2)) - k * lin(t, a + .2, a + .5);
  // fan angle: steady rate until a, slowing to a stop at b (b <= a: never stops)
  const spin = (t, a, b, rate = 900) => { if (!(b > a) || t <= a) return rate * t; const tt = Math.min(t, b); return rate * a + rate * ((tt - a) - Math.pow(tt - a, 2) / (2 * (b - a))); };
  const stopped = (t, a, b) => b > a ? lin(t, a, b) : 0;

  /* ---------------- drawings ---------------- */
  function fan(cx, cy, r, phi, off = 0) {
    let s = circle(cx, cy, r, WHITE, INK, 9) + circle(cx, cy, r * .76, DARK, INK, 5);
    for (let i = 0; i < 10; i++) s += P(pts([polar(cx, cy, r * .2, phi + i * 36), polar(cx, cy, r * .72, phi + i * 36 + 14)]), off > .5 ? GRAY : LIGHT, 5);
    s += circle(cx, cy, r * .2, WHITE, INK, 5);
    if (off > 0) s += `<circle cx="${cx}" cy="${cy}" r="${r * .76}" fill="${DARK}" opacity="${r2(.35 * off)}"/>`;
    return s;
  }
  // trijet seen from the front; origin = fuselage centre. phis/offs: [left, centre, right]
  const ENG = [[-270, 70, 66], [0, -166, 56], [270, 70, 66]];
  function trijetFront(phis, offs = [0, 0, 0], rings = [0, 0, 0]) {
    let s = P('M-14 -150L-7 -370L7 -370L14 -150Z', INK, 7, RED); // fin
    s += P('M-90 -18L-460 -78L-460 -54L-90 22Z', INK, 8, WHITE) + P('M90 -18L460 -78L460 -54L90 22Z', INK, 8, WHITE); // wings (dihedral)
    s += P('M-270 2L-270 20M270 2L270 20', INK, 10); // pylons
    s += fan(ENG[1][0], ENG[1][1], ENG[1][2], phis[1], offs[1]);
    s += circle(0, 0, 112, WHITE, INK, 10);
    s += P('M-64 -44L-18 -60L-18 -30L-66 -20Z', INK, 5, SKY) + P('M64 -44L18 -60L18 -30L66 -20Z', INK, 5, SKY);
    s += fan(ENG[0][0], ENG[0][1], ENG[0][2], phis[0], offs[0]) + fan(ENG[2][0], ENG[2][1], ENG[2][2], phis[2], offs[2]);
    rings.forEach((p, i) => { if (p > 0) s += drawPoly(arc(ENG[i][0], ENG[i][1], ENG[i][2] + 22, -90, 270, 40), p, RED, 9); });
    return s;
  }
  // trijet side view, nose to the right; origin = main wheels on the ground. heads 0..1 shows people
  function trijetSide({ heads = 0, gear = 1, exhaust = 0, t = 0, ring = 0 } = {}) {
    let s = P('M-170 -78L-236 -182L-198 -182L-118 -84Z', INK, 7, RED);
    s += P('M-262 -70Q-262 -112 -206 -112L170 -112Q232 -112 262 -84Q276 -70 262 -58Q240 -40 170 -40L-206 -40Q-248 -40 -262 -70Z', INK, 8, WHITE);
    s += P('M-262 -82L-288 -82L-288 -58L-262 -58', INK, 6, METAL2); // tail exhaust of the centre engine
    s += P('M-170 -112Q-166 -140 -128 -140L-98 -140Q-90 -126 -96 -112Z', INK, 6, WHITE); // centre engine intake on top
    s += P('M210 -100Q236 -100 248 -84L214 -84Z', INK, 4, SKY);
    for (let x = -150; x <= 150; x += 34) {
      s += `<circle cx="${x}" cy="-86" r="8" fill="${SKY}" stroke="${INK}" stroke-width="3"/>`;
      if (heads > 0) s += `<circle cx="${x}" cy="${r2(-85 + 2 * (1 - heads))}" r="${r2(4.5 * back(clamp(heads * 1.5 - (x + 150) / 600)))}" fill="${INK}"/>`;
    }
    s += P('M-40 -58L-118 -10L-84 -10L40 -58Z', INK, 7, '#E7E1D8');
    s += P('M-40 -34Q-40 -48 -10 -48L40 -48Q58 -48 58 -34Q58 -20 40 -20L-10 -20Q-40 -20 -40 -34Z', INK, 6, WHITE);
    if (gear > 0) s += P('M-26 -40L-26 -6M150 -40L150 -14', INK, 6) + circle(-26, 0, 11, DARK, INK, 4) + circle(150, -6, 9, DARK, INK, 4);
    if (exhaust > 0) for (let i = 0; i < 3; i++) { const ph = (t * 2.4 + i / 3) % 1; s += P(`M${r2(-300 - 90 * ph)} ${-74 + (i - 1) * 9}L${r2(-340 - 90 * ph)} ${-74 + (i - 1) * 9}`, GRAY, 5, 'none', `opacity="${r2(exhaust * (1 - ph))}"`); }
    if (ring > 0) s += drawPoly(arc(-134, -126, 44, -90, 270, 36), ring, RED, 7);
    return s;
  }
  function oilLight(on) { // red square with an oil can, blinking
    let s = rect(-80, -80, 160, 160, on ? RED : '#7A3A34', INK, 9, 22);
    s += P('M-46 22L26 22L44 -6L-46 -6Z', WHITE, 8, 'none') + P('M44 -6L64 -22', WHITE, 8) + P('M-30 -6L-30 -24L4 -24L4 -6', WHITE, 7);
    s += P('M62 0Q70 14 62 22Q54 14 62 0Z', WHITE, 5, WHITE);
    return s;
  }
  function moon(o = 1) { return G(`<path d="M0 -70A70 70 0 1 0 56 42A56 56 0 1 1 0 -70Z" fill="#F4E7B8" stroke="${INK}" stroke-width="6"/>`, { o }); }
  // chip detector plug, tip down; origin = bottom of the magnet. rings: 1 = rubber rings fitted; ghost 0..1 = dashed red rings
  function plug({ rings = 0, ghost = 0, xMark = 0, filings = 0, ringTip = 0, t = 0 } = {}) {
    let s = rect(-62, -310, 124, 78, METAL2, INK, 8, 8) + P('M-22 -306L-22 -236M22 -306L22 -236', INK, 4, 'none', 'opacity=".5"');
    s += rect(-34, -234, 68, 160, WHITE, INK, 8, 6);
    for (const y of [-206, -172]) { s += rect(-38, y - 6, 76, 12, '#B5AEA4', INK, 4, 3); if (rings > 0) s += rect(-42, y - 9, 84, 18, '#2A2725', INK, 4, 9); }
    let th = ''; for (let y = -146; y < -80; y += 12) th += `M-32 ${y + 10}L32 ${y}`; s += P(th, GRAY, 4);
    s += rect(-20, -76, 40, 76, DARK, INK, 6, 6) + rect(-20, -48, 40, 12, RED, 'none', 0, 0);
    if (filings > 0) for (let i = 0; i < 14; i++) { const k = clamp(filings * 1.6 - i * .05); if (k <= 0) continue; const a = hash(i) * 2 - 1; s += P(`M${r2(-24 * a - 4)} ${r2(-6 - 66 * hash(i + 3))}l10 ${r2(4 * a)}`, '#5E5953', 5, 'none', `opacity="${r2(k)}"`); }
    if (ringTip > 0) s += drawPoly(arc(0, -38, 70, -90, 270, 36), ringTip, RED, 7);
    if (ghost > 0) for (const y of [-206, -172]) s += `<rect x="-50" y="${y - 11}" width="100" height="22" rx="11" fill="none" stroke="${RED}" stroke-width="6" stroke-dasharray="12 8" opacity="${r2(ghost)}"/>`;
    if (xMark > 0) s += cross(110, -190, 70, xMark, RED, 16);
    return s;
  }
  // oil pipe across the stage with a port on top at x = PX; level 0..1
  function pipe(t, y0, { level = 1, flow = 1, specks = 0, x1 = 1050 } = {}) {
    const h = 150, id = 'pp' + Math.round(y0) + '_' + Math.round(x1), W = x1 - 30;
    let s = `<defs><clipPath id="${id}"><rect x="30" y="${y0}" width="${W}" height="${h}"/></clipPath></defs>`;
    s += rect(30, y0, W, h, WHITE, 'none', 0, 0);
    const ly = y0 + h * (1 - .86 * level);
    s += `<g clip-path="url(#${id})">` + P(`M30 ${r2(ly)}Q540 ${r2(ly + 6 * Math.sin(t * 3))} ${x1} ${r2(ly)}L${x1} ${y0 + h}L30 ${y0 + h}Z`, OIL2, 5, OIL);
    for (let i = 0; i < 8; i++) { const x = 40 + ((t * 120 * flow + i * 130) % W); s += P(`M${r2(x)} ${r2(y0 + h - 30 - 14 * (i % 3))}l34 0`, OIL2, 5, 'none', 'opacity=".6"'); }
    if (specks > 0) for (let i = 0; i < 10; i++) { const x = 60 + ((t * 90 + i * 97) % (W - 60)); s += P(`M${r2(x)} ${r2(y0 + 40 + 70 * hash(i))}l9 3`, '#5E5953', 5, 'none', `opacity="${r2(specks)}"`); }
    s += '</g>';
    s += P(`M20 ${y0}L${x1} ${y0}M20 ${y0 + h}L${x1} ${y0 + h}`, INK, 10);
    if (x1 < 1040) s += rect(x1 - 4, y0 - 16, 34, h + 32, METAL2, INK, 8, 6);
    return s;
  }
  const PX = 540;
  function port(y0) { return rect(PX - 72, y0 - 44, 144, 48, METAL2, INK, 8, 6); }
  function drop(x, y, r = 12) { return P(`M${r2(x)} ${r2(y - r * 1.6)}Q${r2(x + r)} ${r2(y)} ${r2(x)} ${r2(y + r)}Q${r2(x - r)} ${r2(y)} ${r2(x)} ${r2(y - r * 1.6)}Z`, OIL2, 4, OIL); }

  /* ---------------- scene ---------------- */
  function scene(t) {
    let s = '';
    const tB = S('1983') - .05, tC = S('Se', 2) - .05, tE = S('Pero') - .05, tF = S('Cambiaron') - .05, tG = S('Los', 2) - .05, tH = S('Arrancaron') - .05;
    // 1. hook: the trijet from the front, three fans spinning; rings on the three engines; "?"
    if (t < tB + .35) {
      const xo = exitOf(t, tB), e = out(lin(t, 0, .3));
      const ttr = S('tres'), tmo = S('motores');
      const ph = 900 * t;
      let g = G(trijetFront([ph, ph + 20, ph + 40], [0, 0, 0], [lin(t, ttr - .05, ttr + .2), lin(t, ttr + .1, ttr + .35), lin(t, tmo - .05, tmo + .2)]), { x: 540, y: 770 + 8 * Math.sin(t * 2.2), s: mix(.9, 1, e) * pulseAt(t, tmo, .05) });
      const q = back(lin(t, .02, .3));
      if (q > 0) g += G(tx('?', 'title', 260, RED, 0, 90, 'middle'), { x: 905, y: 440, s: q * (1 + .05 * Math.sin(t * 7)), r: 6 * Math.sin(t * 4) });
      s += G(g, { x: xo.x, o: xo.o * clamp(e * 3) });
    }
    // 2. side view: it rolls and takes off from Miami; 1983 tag; people in the windows
    if (t > tB - .15 && t < tC + .35) {
      const xo = exitOf(t, tC), e = out(lin(t, tB - .15, tB + .25));
      const ttr = S('trimotor'), tde = S('despega'), tmi = S('Miami'), tpe = S('personas'), t72 = S('172');
      const RY = 1080;
      let g = drawPoly([[40, RY], [1040, RY]], lin(t, tB - .1, tB + .3), LIGHT, 8);
      for (let i = 0; i < 6; i++) g += P(`M${r2(80 + i * 170 - ((t * 300) % 170) * lin(t, tB, tde))} ${RY + 30}l80 0`, LIGHT, 7);
      // MIAMI sign
      const sg = back(lin(t, tmi - .08, tmi + .2));
      if (sg > 0) g += G(P('M0 0L0 -130', INK, 9) + rect(-110, -230, 220, 100, WHITE, INK, 8, 10) + tx('MIAMI', 'title', 62, INK, 0, -158, 'middle'), { x: 180, y: RY, s: sg });
      // 1983 tag
      const tg = back(lin(t, tB - .05, tB + .25));
      if (tg > 0) g += G(rect(-130, -80, 260, 160, WHITE, INK, 8, 12) + rect(-130, -80, 260, 44, RED, INK, 8, 12) + tx('1983', 'title', 84, INK, 0, 60, 'middle'), { x: 230, y: 470, s: tg, r: -4 });
      const roll = io(lin(t, tB, tde + .1)), up = io(lin(t, tde + .05, tpe + .3));
      const x = mix(480, 600, roll) + 60 * up, y = RY - 160 * up, r = -9 * clamp(up * 2.5) + 6 * up;
      g += G(trijetSide({ heads: lin(t, tpe - .05, tpe + .4), gear: 1 - lin(up, .5, .8) }), { x, y, r, s: 1.45 * pulseAt(t, tpe, .05) });
      g += burst(x + 20, y - 130, tpe, t, { n: 10, r0: 200, r1: 280, c: RED, w: 7 });
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 3–4. front view: oil warning; the centre engine shuts down; turn back; the other two stop; it sinks
    if (t > tC - .15 && t < tE + .35) {
      const xo = exitOf(t, tE), e = out(lin(t, tC - .15, tC + .25));
      const tav = S('aviso'), tac = S('aceite'), tce = S('central'), tap = S('apagan');
      const tvo = S('Volviendo'), tmi = S('Miami', 2), tpa = S('paran'), tdo = S('dos'), tpl = S('planea'), tmo = S('motores', 2);
      const a2 = tap - .05, b2 = tap + 1.1, a3 = tpa - .05, b3 = tdo + .5, a1 = tdo, b1 = tpl + .4;
      const phis = [spin(t, a1, b1), spin(t, a2, b2) + 20, spin(t, a3, b3) + 40];
      const offs = [stopped(t, a1, b1), stopped(t, a2, b2), stopped(t, a3, b3)];
      const sink = io(lin(t, tpl - .05, tE + .3));
      const PY = 800 + 110 * sink;
      let g = G(trijetFront(phis, offs, [0, lin(t, tce - .05, tce + .25) * (1 - lin(t, tvo - .1, tvo + .1)), 0]), { x: 540, y: PY + 6 * Math.sin(t * 2.2), s: .92, r: 4 * sink });
      // the oil light (blinks), with an arrow to the centre engine
      const ol = back(lin(t, tav - .08, tav + .2)) * (1 - lin(t, tvo - .1, tvo + .2));
      if (ol > 0) {
        const on = Math.floor((t - tav) * 6) % 2 === 0 || t < tav;
        g += G(oilLight(on), { x: 860, y: 450, s: ol * pulseAt(t, tac, .12) });
        const ar = lin(t, tce - .1, tce + .2);
        if (ar > 0) g += arrow(780, 500, 600, 610, ar * (1 - lin(t, tvo - .1, tvo + .2)), RED, 9);
      }
      const ap = back(lin(t, tap - .05, tap + .2)) * (1 - lin(t, tvo - .1, tvo + .2));
      if (ap > 0) g += G(rect(-150, -46, 300, 92, WHITE, RED, 9, 14) + tx('APAGADO', 'title', 60, RED, 0, 22, 'middle'), { x: 220, y: 460, s: ap, r: -5 });
      // U-turn back to Miami
      const ut = lin(t, tvo - .1, tvo + .45);
      if (ut > 0) {
        const pa = arc(250, 470, 90, 20, 200, 30);
        g += drawPoly(pa, ut, RED, 11) + (ut > .9 ? arrow(pa[29][0] + 4, pa[29][1] - 30, pa[30][0], pa[30][1] + 4, 1, RED, 11) : '');
        const mi = back(lin(t, tmi - .08, tmi + .2));
        if (mi > 0) g += G(rect(-105, -45, 210, 90, WHITE, INK, 8, 10) + tx('MIAMI', 'title', 56, INK, 0, 20, 'middle'), { x: 250, y: 620, s: mi });
      }
      // wind streaks rising while it glides
      if (sink > 0) for (let i = 0; i < 7; i++) { const ph = (t * 1.3 + i / 7) % 1, x = 90 + i * 150; g += P(`M${x} ${r2(1150 - 700 * ph)}l0 -70`, LIGHT, 7, 'none', `opacity="${r2(sink * (1 - ph))}"`); }
      g += burst(540 + ENG[2][0] * .92, PY + ENG[2][1] * .92, tpa, t, { n: 8, r0: 80, r1: 130, c: RED, w: 6 });
      g += burst(540 + ENG[0][0] * .92, PY + ENG[0][1] * .92, tdo, t, { n: 8, r0: 80, r1: 130, c: RED, w: 6 });
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 5. re-hook: that night, the plane parked, a mechanic with a flashlight; "?"
    if (t > tE - .15 && t < tF + .35) {
      const xo = exitOf(t, tF), e = out(lin(t, tE - .15, tE + .25));
      const tma = S('madrugada'), tmn = S('mantenimiento');
      const night = lin(t, tE - .1, tma + .2);
      let g = G(moon(1), { x: 880, y: 430, s: Math.max(.01, back(lin(t, tma - .08, tma + .2))) });
      for (let i = 0; i < 6; i++) { const k = lin(t, tma + i * .06, tma + .2 + i * .06); if (k > 0) g += star(120 + i * 120 + 40 * hash(i), 380 + 120 * hash(i + 7), 14 * back(k) * (1 + .2 * Math.sin(t * 6 + i)), 1, '#C9B66B'); }
      const PX0 = 420, PY0 = 1090, k = 1.35;
      g += P(`M40 ${PY0 + 12}L1040 ${PY0 + 12}`, LIGHT, 8);
      g += G(trijetSide({ heads: 0, gear: 1 }), { x: PX0, y: PY0, s: k });
      const eng = [PX0 + 58 * k, PY0 - 34 * k];
      const walkIn = out(lin(t, tE - .1, tE + .5));
      const a = lib.actor({ x: mix(1150, 900, walkIn), feetY: PY0 + 10, s: .8, hand: [eng[0] + 60, eng[1] - 40], walk: 1 - lin(t, tE + .35, tE + .5), step: t * 11, look: -.9, mouth: t > tmn ? 'o' : 'smile' });
      const fl = lin(t, tmn - .1, tmn + .2);
      if (fl > 0) g += P(`M${r2(a.hand[0] - 10)} ${r2(a.hand[1])}L${r2(eng[0] + 4)} ${r2(eng[1] - 36)}L${r2(eng[0] + 4)} ${r2(eng[1] + 34)}Z`, 'none', 0, BEAM, `opacity="${r2(.8 * fl)}"`);
      g += a.svg + G(rect(-26, -13, 52, 26, DARK, INK, 4, 6), { x: a.hand[0] - 8, y: a.hand[1] });
      g += drawPoly(arc(eng[0] - 30, eng[1], 70, -90, 270, 36), lin(t, tmn, tmn + .3), RED, 7, 'stroke-dasharray="12 9"');
      const q = back(lin(t, tmn - .08, tmn + .25));
      if (q > 0) g += G(tx('?', 'title', 240, RED, 0, 80, 'middle'), { x: 460, y: 640, s: q * (1 + .05 * Math.sin(t * 8)), r: 6 * Math.sin(t * 4) });
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 6. payoff: the plug in the oil line is swapped; the new magnet catches filings; in each engine
    if (t > tF - .15 && t < tG + .35) {
      const xo = exitOf(t, tG), e = out(lin(t, tF - .15, tF + .2));
      const tca = S('Cambiaron'), tel = S('el', 3), tim = S('imán'), tat = S('atrapa'), tli = S('limaduras'), tcd = S('cada'), tmo = S('motor', 2);
      const Y0 = 850, small = io(lin(t, tcd - .15, tcd + .3));
      let g = pipe(t, Y0, { specks: lin(t, tat - .2, tat) * (1 - lin(t, tli, tli + .6)) }) + port(Y0);
      const old = io(lin(t, tca - .05, tel + .15)), nw = io(lin(t, tel + .05, tim - .02));
      const tipY = Y0 + 110;
      if (old < 1) g += G(plug({}), { x: PX - 600 * inn(clamp((old - .45) / .55)), y: tipY - 420 * clamp(old / .45), r: -20 * inn(clamp((old - .45) / .55)), o: 1 - lin(old, .85, 1) });
      if (t > tel) {
        const py = mix(tipY - 520, tipY, nw);
        g += G(plug({ filings: lin(t, tat, tli + .5), ringTip: lin(t, tim - .05, tim + .25) * (1 - lin(t, tcd - .2, tcd)) }), { x: PX, y: py });
        // hand on the head
        const hd = [PX + 40, py - 290];
        if (nw < .98 || t < tim + .3) g += P(pts([[1060, 360], [hd[0] + 170, hd[1] - 50], hd]), INK, 18, 'none', `opacity="${r2(1 - lin(t, tim + .1, tim + .35))}"`) + circle(hd[0], hd[1], 30, WHITE, INK, 9).replace('<circle', `<circle opacity="${r2(1 - lin(t, tim + .1, tim + .35))}"`);
      }
      g += burst(PX, tipY - 40, tim, t, { n: 14, r0: 110, r1: 200, c: RED, w: 9 });
      const lb = back(lin(t, tim - .02, tim + .22));
      if (lb > 0) g += G(tx('IMÁN', 'title', 92, RED, 0, 0, 'middle'), { x: 250, y: 600, s: lb, r: -5 });
      const ar = lin(t, tim + .05, tim + .35);
      if (ar > 0) g += arrow(320, 620, PX - 70, tipY - 60, ar, RED, 9);
      let body = about(g, 540, 700, { s: 1 - .42 * small, y: -270 * small });
      // three engines, each with its plug
      if (small > 0) [250, 540, 830].forEach((cx, i) => {
        const k = back(lin(t, tcd - .1 + i * .12, tcd + .15 + i * .12)); if (k <= 0) return;
        let eg = fan(0, 0, 90, 900 * t + i * 30) + G(plug({}), { x: 0, y: 200, s: .42 }) + P('M0 92L0 110', INK, 6);
        body += G(eg, { x: cx, y: 900, s: k });
      });
      s += G(body, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 7. no rubber rings: empty grooves, dashed red rings, X; in it goes and the oil escapes
    if (t > tG - .15 && t < tH + .35) {
      const xo = exitOf(t, tH), e = out(lin(t, tG - .15, tG + .25));
      const tmo = S('montaron'), tsi = S('sin', 3), tan = S('anillos'), tgo = S('goma'), tac = S('aceite', 3), tes = S('escapó');
      const Y0 = 980, k = 1.35, PXL = 400;
      const ins = io(lin(t, tac - .25, tac + .1));
      const leak = lin(t, tac, tH + .2);
      let g = pipe(t, Y0, { level: 1 - .45 * leak, flow: 1, x1: 730 }) + G(port(Y0), { x: PXL - PX });
      const tipY = mix(Y0 - 60, Y0 + 100, ins);
      g += G(plug({ ghost: lin(t, tsi - .05, tan + .1) * (1 - .6 * ins) * (.75 + .25 * Math.sin(t * 9)), xMark: lin(t, tgo - .05, tgo + .3) * (1 - ins) }), { x: PXL, y: tipY, s: k * pulseAt(t, tan, .05) });
      // oil spurting from the joint and dripping down the pipe
      if (leak > 0) {
        for (let i = 0; i < 6; i++) { const ph = ((t - tac) * 1.6 + i / 6) % 1, side = i % 2 ? 1 : -1; const x = PXL + side * (90 + 120 * ph), y = Y0 - 50 - 90 * Math.sin(ph * Math.PI) + 160 * ph * ph; g += drop(x, y, 13 * (1 - .3 * ph)); }
        g += P(`M${PXL - 72} ${Y0 - 4}L${PXL - 72} ${r2(Y0 + 60 * leak)}M${PXL + 72} ${Y0 - 4}L${PXL + 72} ${r2(Y0 + 60 * leak)}`, OIL2, 10, 'none', 'opacity=".8"');
      }
      g += burst(PXL, Y0 - 40, tes, t, { n: 12, r0: 100, r1: 170, c: RED, w: 8 });
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 8. the centre engine relights, the plane lands; check and sparkles
    if (t > tH - .15) {
      const e = out(lin(t, tH - .15, tH + .25));
      const tmo = S('motor', 3), tce = S('central', 2), tba = S('baja'), tat = S('aterrizaron'), the = S('heridos'), tsi = S('Sigue');
      const RY = 1080;
      let g = P(`M40 ${RY}L1040 ${RY}`, LIGHT, 8);
      for (let i = 0; i < 6; i++) g += P(`M${80 + i * 170} ${RY + 30}l80 0`, LIGHT, 7);
      const land = io(lin(t, tH - .1, tat + .15)), roll = out(lin(t, tat + .1, the + .5));
      const x = mix(250, 540, land) + 90 * roll, y = mix(RY - 360, RY, land), r = mix(7, 0, lin(land, .75, 1)) - 3 * (1 - land);
      g += G(trijetSide({ heads: 1, gear: lin(t, tba - .2, tba + .2), exhaust: lin(t, tmo - .05, tmo + .2), t, ring: lin(t, tce - .05, tce + .25) * (1 - lin(t, tat - .1, tat + .1)) }), { x, y, r, s: 1.4 });
      if (land < .98) { const al = lin(t, tba - .1, tba + .3); if (al > 0) g += drawPoly([[x + 130, y + 10], [x + 130, RY - 6]], al, RED, 6, 'stroke-dasharray="12 10"'); }
      g += burst(x - 30, RY - 10, tat + .12, t, { n: 8, r0: 40, r1: 100, c: LIGHT, w: 7 });
      const ck = lin(t, the - .1, the + .25);
      if (ck > 0) g += check(800, 560, 200, ck);
      for (const [x2, y2, d] of [[930, 430, 0], [200, 480, .14], [980, 800, .28], [160, 820, .42], [620, 420, .56]]) { const kk = lin(t, tsi + d, tsi + d + .3); if (kk > 0) g += star(x2, y2, 26 * back(kk) * (1 + .22 * Math.sin((t - tsi - d) * 7)), 1); }
      s += G(g, { x: 900 * (1 - e), o: e });
    }
    return s;
  }

  return {
    titles: [
      { time: 0, parts: [['¿SIN', 'ink'], ['MOTORES?', 'red']] },
      { at: '1983', offset: -.15, parts: [['MIAMI,', 'ink'], ['1983', 'red']] },
      { at: 'Se', n: 2, offset: -.15, parts: [['AVISO DE', 'ink'], ['ACEITE', 'red']] },
      { at: 'paran', offset: -.15, parts: [['SE PARAN', 'ink'], ['LOS OTROS', 'red']] },
      { at: 'planea', offset: -.15, parts: [['SIN', 'ink'], ['MOTORES', 'red']] },
      { at: 'Pero', offset: -.1, parts: [['ESPERA…', 'red']] },
      { at: 'Cambiaron', offset: -.1, parts: [['UN', 'ink'], ['IMÁN', 'red']] },
      { at: 'cada', offset: -.15, parts: [['EN LOS', 'ink'], ['TRES', 'red']] },
      { at: 'sin', n: 3, offset: -.1, parts: [['SIN', 'ink'], ['ANILLOS', 'red']] },
      { at: 'escapó', offset: -.2, parts: [['EL ACEITE', 'ink'], ['SE ESCAPA', 'red']] },
      { at: 'Arrancaron', offset: -.1, parts: [['MOTOR', 'ink'], ['CENTRAL', 'red']] },
      { at: 'heridos', offset: -.3, parts: [['SIN', 'ink'], ['HERIDOS', 'red']] },
      { at: 'Sigue', offset: -.1, parts: [['MAÑANA,', 'ink'], ['OTRO DATO', 'red']] }
    ],
    keys: ['motores', 'trimotor', 'aceite', 'apagan', 'paran', 'madrugada', 'imán', 'limaduras', 'anillos', 'escapó', 'central', 'heridos'],
    punch: ['motores', 'despega', 'apagan', 'planea', 'Pero', 'imán', 'anillos', 'heridos'],
    gestures: [
      { at: 'motores', kind: 'wow' }, { at: 'apagan', kind: 'stop' }, { at: 'Pero', kind: 'up' },
      { at: 'imán', kind: 'wow' }, { at: 'anillos', kind: 'point' }, { at: 'heridos', kind: 'palms' }, { at: 'Sigue', kind: 'point' }
    ],
    moves: [
      { at: 'montaron', offset: -.35, to: { x: 860, y: 1180, s: .62, pose: 'stand' } },
      { at: 'Arrancaron', offset: -.3, to: 'corner' }
    ],
    sfx: [
      { time: 0, sound: 'air-long', gain: -17 }, { time: .05, sound: 'pop', gain: -13 },
      { at: 'tres', sound: 'tick', gain: -15 }, { at: 'tres', offset: .15, sound: 'tick2', gain: -15 }, { at: 'motores', sound: 'tick3', gain: -14 },
      { at: '1983', offset: -.1, sound: 'whoosh', gain: -14 }, { at: '1983', offset: .05, sound: 'pop2', gain: -15 }, { at: 'despega', offset: -.1, sound: 'air-long', gain: -12 }, { at: 'Miami', sound: 'pop', gain: -15 }, { at: 'personas', sound: 'sparkle', gain: -16 },
      { at: 'Se', n: 2, offset: -.1, sound: 'whoosh-soft', gain: -15 }, { at: 'aviso', sound: 'error', gain: -13 }, { at: 'central', sound: 'tick', gain: -14 }, { at: 'apagan', sound: 'switch', gain: -12 },
      { at: 'Volviendo', sound: 'whoosh', gain: -15 }, { at: 'paran', sound: 'switch', gain: -14 }, { at: 'dos', sound: 'switch', gain: -14 }, { at: 'planea', sound: 'air-long', gain: -14 },
      { at: 'Pero', offset: -.12, sound: 'whoosh-drop', gain: -12 }, { at: 'madrugada', sound: 'sparkle', gain: -17 }, { at: 'mantenimiento', sound: 'metal-click', gain: -14 },
      { at: 'Cambiaron', offset: -.1, sound: 'whoosh', gain: -14 }, { at: 'el', n: 3, offset: .1, sound: 'metal-latch', gain: -13 }, { at: 'imán', sound: 'pop', gain: -10 }, { at: 'imán', offset: .05, sound: 'confirm', gain: -13 },
      { at: 'limaduras', sound: 'metal-click', gain: -15 }, { at: 'cada', sound: 'pop2', gain: -15 }, { at: 'motor', n: 2, sound: 'pop2', gain: -15 },
      { at: 'Los', n: 2, offset: -.1, sound: 'whoosh', gain: -14 }, { at: 'anillos', sound: 'error', gain: -13 }, { at: 'goma', sound: 'hit', gain: -14 }, { at: 'aceite', n: 3, sound: 'metal-heavy', gain: -14 }, { at: 'escapó', sound: 'splash', gain: -12 },
      { at: 'Arrancaron', offset: -.1, sound: 'whoosh', gain: -14 }, { at: 'central', n: 2, sound: 'air-short', gain: -14 }, { at: 'aterrizaron', offset: .1, sound: 'thud', gain: -12 }, { at: 'heridos', sound: 'confirm2', gain: -12 },
      { at: 'Sigue', sound: 'sparkle', gain: -13 }
    ],
    tail: .7,
    scene
  };
};
