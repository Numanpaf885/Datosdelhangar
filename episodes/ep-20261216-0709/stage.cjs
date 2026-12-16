'use strict';
/* "¿Por qué hay que tirar de la mascarilla de oxígeno?" — the chemical oxygen generator above your row.
 * Relay: a yellow mask swinging under an open ceiling panel, a red pull arrow, "?" →
 * fuselage cross-section: air leaks out, the panels open, the masks drop and swing on their own →
 * a plane climbs an altitude bar to 11 000 M; a stopwatch fills red: < 1 MIN →
 * a big oxygen bottle, crossed out (ESPERA…) →
 * El Técnico sits in a passenger seat; the panel above him turns see-through: a can, magnified →
 * cut-away generator (the answer, held back until now): the mask is pulled, the cord pulls the pin,
 * the spring hammer strikes the cap, burst →
 * the core glows from the left, oxygen dots run down the hose into the mask, 10 A 20 MIN tag →
 * side by side: pulled ✓ (oxygen flowing) vs. not pulled ✗ (cold can) → sparkles. */
module.exports = ({ lib, words, tx }) => {
  const S = (q, n) => words.start(q, n), E = (q, n) => words.end(q, n);
  const { G, P, pts, circle, rect, lin, out, inn, io, back, clamp, mix, polar, drawPoly, arc, check, cross, star, burst, hash, r2, arrow, magnifier } = lib;
  const { INK, RED, WHITE, GRAY, LIGHT, DARK, SKY } = lib;
  const MASK = '#F2C230', MASKD = '#C9971A', BAG = '#E6EFF5', HOSE = '#CFE0EA', O2 = '#6FA8DC', CEIL = '#E9E4DC',
    BOT = '#5E9E74', CORE = '#D8D2C9', HOT = '#F28C28', STEEL = '#C9CDD2', HOUSING = '#B5BAC0', PANEL = '#F2EEE8', SEATB = '#B8C4D8';
  const L = Array.from({ length: 9 }, (_, i) => words.list.find(w => w.line === i).start);
  const exitOf = (t, a) => { const u = lin(t, a - .08, a + .3); return { x: -1100 * inn(u), o: 1 - u }; };
  const tEnd = S('Sigue') + 1.6;

  /* ---------------- drawings ---------------- */
  function mask(k = 1) { // passenger mask, front view; origin = where the hose meets the cup
    let s = P('M-62 34Q-120 -44 0 -50Q120 -44 62 34', GRAY, 4);                  // elastic band
    s += P('M-46 104Q-60 192 0 198Q60 192 46 104Z', INK, 5, BAG);                // reservoir bag
    s += P('M-68 22Q-76 112 0 118Q76 112 68 22Q62 -6 0 -8Q-62 -6 -68 22Z', INK, 7, MASK); // cup
    s += `<ellipse cx="0" cy="24" rx="46" ry="15" fill="${MASKD}"/>`;
    return G(s, { s: k });
  }
  function hose(x0, y0, x1, y1, sag = 0) {
    const d = `M${r2(x0)} ${r2(y0)}Q${r2((x0 + x1) / 2 + sag)} ${r2((y0 + y1) / 2)} ${r2(x1)} ${r2(y1)}`;
    return P(d, INK, 13) + P(d, HOSE, 6);
  }
  function dangling(px, py, len, a, k = 1) { // hose from (px,py), mask at its end, swing angle a (deg)
    const ar = a * Math.PI / 180, mx = px + len * Math.sin(ar), my = py + len * Math.cos(ar);
    return hose(px, py, mx, my, -a * 1.5) + G(mask(k), { x: mx, y: my, r: -a });
  }
  function psu(x, y, w, open = 0, { see = 0 } = {}) { // ceiling service panel, top-left (x,y), 70 tall; door hinged on the left
    let s = '';
    if (open > 0) s += rect(x + 12, y + 50, w * .55, 20, DARK, 'none', 0, 4);
    s += rect(x, y, w, 70, PANEL, INK, 8, 10);
    if (see > 0) s += G(rect(x + 10, y + 8, w * .6, 50, '#FFFFFF', 'none', 0, 6), { o: see * .9 });
    for (let i = 0; i < 3; i++) s += circle(x + w - 46 - i * 44, y + 35, 12, i ? LIGHT : '#FFE9A8', INK, 4);
    s += G(rect(0, -9, w * .55, 18, WHITE, INK, 7, 6), { x: x + 12, y: y + 70, r: 84 * open });
    return s;
  }
  function can(x, y, k = 1, glow = 0) { // small generator can (centre x,y), as seen in the panel
    let s = rect(-120, -42, 240, 84, STEEL, INK, 8, 34) + rect(-160, -32, 48, 64, HOUSING, INK, 7, 8);
    for (const dx of [-60, 0, 60]) s += P(`M${dx} -42L${dx} 42`, GRAY, 4);
    if (glow > 0) s += rect(-120, -42, 240, 84, 'none', RED, 8, 34).replace('<rect', `<rect opacity="${r2(glow)}"`);
    return G(s, { x, y, s: k });
  }
  function cloud(x, y, k) { return G('<path d="M-80 20Q-90 -20 -50 -24Q-40 -60 0 -52Q36 -70 56 -30Q96 -30 90 10Q90 30 60 30L-60 30Q-82 30 -80 20Z" fill="#FFFFFF" stroke="#D8D2C9" stroke-width="6"/>', { x, y, s: k }); }

  /* fuselage cross-section */
  const FC = { x: 500, y: 760, r: 380 };
  const SEATS = [FC.x - 270, FC.x - 160, FC.x + 160, FC.x + 270];
  function fuselage(t, { tint = 1, open = 0, leak = 0, drops = [0, 0, 0, 0] } = {}) {
    const { x: cx, y: cy, r } = FC;
    let s = circle(cx, cy, r + 16, WHITE, INK, 12);
    s += `<defs><clipPath id="fusc"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath></defs><g clip-path="url(#fusc)">`;
    s += `<rect x="${cx - r}" y="${cy - r}" width="${2 * r}" height="${2 * r}" fill="#DCEAF5" opacity="${r2(.85 * tint)}"/>`;
    s += rect(cx - r, 940, 2 * r, 300, '#EDE8E0', 'none', 0, 0) + rect(cx - r - 10, 930, 2 * r + 20, 24, LIGHT, INK, 6, 0);
    s += rect(cx - r - 30, 470, 230, 100, PANEL, INK, 8, 18) + rect(cx + r - 200, 470, 230, 100, PANEL, INK, 8, 18);
    s += psu(cx - 310, 566, 190, open) + psu(cx + 120, 566, 190, open);
    SEATS.forEach((x, i) => {
      s += rect(x - 52, 800, 104, 150, SEATB, INK, 7, 22) + rect(x - 40, 804, 80, 32, WHITE, INK, 5, 12);
      s += circle(x, 786, 32, WHITE, INK, 7);
      const d = drops[i];
      if (d > 0) s += dangling(x + (i < 2 ? 18 : -18), 636, 90 * d, d >= 1 ? 9 * Math.sin((t - 0) * 3.2 + i) * Math.exp(-Math.max(0, t - S('caen') - .4) * .4) + 3 * Math.sin(t * 2 + i) : 0, .42);
    });
    s += '</g>';
    if (leak > 0) { // air escaping through the upper right of the skin
      const p = polar(cx, cy, r + 6, -40);
      s += drawPoly(arc(p[0], p[1], 34, -90, 270, 36), clamp(leak * 2), RED, 8);
      for (let i = 0; i < 9; i++) {
        const u = ((t * .9 + i / 9) % 1), a = -40 + 22 * (hash(i) - .5);
        const q = polar(cx, cy, mix(r - 170, r + 200, u), a);
        s += circle(q[0], q[1], 10 - 4 * u, SKY, INK, 3).replace('<circle', `<circle opacity="${r2(clamp(leak * 2) * (1 - u))}"`);
      }
    }
    return s;
  }

  /* stopwatch */
  function stopwatch(cx, cy, R, u) {
    let s = rect(cx - 34, cy - R - 58, 68, 50, GRAY, INK, 8, 10) + rect(cx - 64, cy - R - 80, 128, 28, DARK, INK, 7, 10);
    s += P(pts([polar(cx, cy, R + 8, -40), polar(cx, cy, R + 42, -40)]), INK, 24);
    s += circle(cx, cy, R, WHITE, INK, 14);
    for (let i = 0; i < 12; i++) s += P(pts([polar(cx, cy, R - 20, i * 30 - 90), polar(cx, cy, R - (i % 3 ? 40 : 58), i * 30 - 90)]), INK, i % 3 ? 5 : 9);
    if (u > 0) s += `<path d="${pts([[cx, cy], ...arc(cx, cy, R - 26, -90, -90 + 360 * Math.min(u, .999), 72)])}Z" fill="${RED}" opacity=".85"/>`;
    s += P(pts([[cx, cy], polar(cx, cy, R - 44, -90 + 360 * u)]), INK, 12) + circle(cx, cy, 16, INK, INK, 0);
    return s;
  }

  /* oxygen bottle, base centre at (0,0) */
  function bottle() {
    let s = rect(-115, -540, 230, 540, BOT, INK, 10, 104);
    s += rect(-40, -606, 80, 76, GRAY, INK, 8, 10) + rect(-84, -646, 168, 42, DARK, INK, 8, 14);
    s += rect(-115, -380, 230, 120, WHITE, INK, 7, 0) + tx('O2', 'title', 90, INK, 0, -286, 'middle');
    s += P('M-74 -470Q-84 -300 -74 -70', '#FFFFFF', 12, 'none', 'opacity=".35"');
    return s;
  }

  /* the generator, cut away. Canister body from GX0 to GX1 around the centre line GY. */
  const GX0 = 200, GX1 = 780, GY = 640, GH = 100, MX = 490, MY0 = 880;
  const CX0 = GX0 + 62, CX1 = GX1 - 62;
  function gen(t, { pull = 0, pin = 0, hammer = 0, burn = 0, flow = 0, cold = 0 } = {}) {
    let s = '';
    const MY = MY0 + 70 * pull;
    // hose from the outlet to the mask
    s += hose(MX, GY + GH + 24, MX, MY - 4, 0);
    // canister: steel shell, insulation, the chlorate core
    s += rect(GX0, GY - GH, GX1 - GX0, 2 * GH, STEEL, INK, 10, 44);
    s += rect(GX0 + 28, GY - GH + 24, GX1 - GX0 - 56, 2 * GH - 48, '#EFE9DF', INK, 5, 22);
    s += rect(CX0, GY - 46, CX1 - CX0, 92, CORE, INK, 6, 14);
    for (let i = 0; i < 9; i++) s += circle(CX0 + 30 + i * 52, GY + (i % 2 ? 14 : -14), 6, '#BDB6AC', 'none', 0);
    if (burn > 0) {
      const fx = mix(CX0, CX1, burn), id = 'burnc';
      s += `<defs><clipPath id="${id}"><rect x="${CX0}" y="${GY - 46}" width="${CX1 - CX0}" height="92" rx="14"/></clipPath></defs><g clip-path="url(#${id})">`;
      s += `<rect x="${CX0}" y="${GY - 50}" width="${r2(fx - CX0)}" height="100" fill="${HOT}"/>`;
      let w = ''; for (let i = 0; i <= 8; i++) { const y = GY - 50 + i * 12.5, x = fx + 12 * Math.sin(t * 11 + i * 1.7); w += `${i ? 'L' : 'M'}${r2(x)} ${r2(y)}`; }
      s += P(w, RED, 7) + `<rect x="${CX0}" y="${GY - 50}" width="${r2(Math.max(0, fx - CX0 - 30))}" height="100" fill="#C96A1E" opacity=".45"/>`;
      s += '</g>';
    }
    s += rect(MX - 16, GY + GH - 6, 32, 34, GRAY, INK, 5, 4); // outlet nipple
    // initiator housing on the left end, cut away: spring, hammer, cap
    s += rect(70, GY - 72, 142, 144, HOUSING, INK, 9, 14) + rect(80, GY - 42, 122, 84, '#E8E4DE', INK, 4, 8);
    const hx = mix(98, 156, hammer);
    let zz = `M84 ${GY}`; for (let i = 1; i <= 8; i++) zz += `L${r2(mix(84, hx, i / 8))} ${GY + (i % 2 ? -22 : 22)}`;
    s += P(zz + `L${r2(hx)} ${GY}`, DARK, 5);
    s += rect(hx, GY - 26, 32, 52, RED, INK, 6, 6);
    s += circle(198, GY, 10, '#8A5A2B', INK, 4);
    // the pin (with its ring) and the cord to the mask
    const pu = io(pin), px = 150 * pu, py = 210 * pu, pr = -40 * pu;
    const ring = [140 + px, GY + 106 + py], hand = [MX - 58, MY + 30];
    const taut = Math.max(pull, pin);
    s += P(`M${r2(ring[0])} ${r2(ring[1] + 14)}Q${r2((ring[0] + hand[0]) / 2)} ${r2((ring[1] + hand[1]) / 2 + 70 * (1 - taut))} ${r2(hand[0])} ${r2(hand[1])}`, RED, 5);
    s += G(rect(-6, -190, 12, 176, cold ? GRAY : '#9AA0A6', INK, 5, 4) + circle(0, 0, 16, 'none', INK, 6), { x: ring[0], y: ring[1], r: pr });
    s += G(mask(1.05), { x: MX, y: MY });
    // oxygen out of the outlet and down the hose
    if (flow > 0) {
      const path = [[CX0 + 200, GY], [MX, GY + 40], [MX, GY + GH + 30], [MX, MY - 6], [MX, MY + 40]];
      for (let i = 0; i < 10; i++) {
        const u = (t * .8 + i / 10) % 1, q = lib.partial(path, u), p = q[q.length - 1];
        if (!p) continue;
        s += `<circle cx="${r2(p[0])}" cy="${r2(p[1])}" r="11" fill="${O2}" stroke="${INK}" stroke-width="3" opacity="${r2(flow * Math.min(1, (1 - u) * 5))}"/>`;
      }
    }
    return s;
  }

  /* seat scene (line 5) */
  const SEAT = { x: 430, y: 1010, s: .7 };
  const seat = lib.cabinSeat(SEAT.x, SEAT.y, SEAT.s, { side: 'right' });

  /* ---------------- scene ---------------- */
  function layers(t) {
    let s = '', front = '';
    // 0. hook: a mask swinging under an open panel, pull arrow, "?"
    if (t < L[1] + .35) {
      const xo = exitOf(t, L[1]), tT = S('tirar');
      let g = rect(40, 300, 1000, 104, CEIL, 'none', 0, 0) + P('M40 404L1040 404', INK, 8);
      g += psu(250, 380, 420, 1);
      const tug = 40 * io(lin(t, tT - .1, tT + .15)) * (1 - io(lin(t, tT + .3, tT + .7)));
      g += dangling(340, 450, 330 + tug, 11 * Math.sin(t * 2.6 + .6), 1.5);
      const ap = lin(t, tT - .2, tT + .2), pulse = .5 + .5 * Math.sin(Math.max(0, t - tT) * 6);
      if (ap > 0) g += G(arrow(620, 760, 620, 1010, ap, RED, 14), { y: 14 * pulse * (ap >= 1 ? 1 : 0) });
      const q = back(lin(t, S('mascarilla') - .1, S('mascarilla') + .18));
      if (q > 0) g += G(tx('?', 'title', 260, RED, 0, 90, 'middle'), { x: 850, y: 560, s: q * (1 + .04 * Math.sin((t - S('mascarilla')) * 9)), r: 7 * Math.sin((t - S('mascarilla')) * 5) });
      s += G(g, { x: xo.x, y: (1 - out(lin(t, 0, .3))) * -30, o: xo.o });
    }
    // 1. the cabin loses pressure: the masks drop on their own
    if (t > L[1] - .15 && t < L[2] + .35) {
      const xo = exitOf(t, L[2]), e = out(lin(t, L[1] - .15, L[1] + .25)), tP = S('presión'), tC = S('caen');
      const leak = lin(t, tP - .3, tP + .2), tint = 1 - lin(t, tP, tC + .2), open = out(lin(t, tC - .12, tC + .12));
      const drops = SEATS.map((_, i) => back(lin(t, tC + .05 + i * .06, tC + .4 + i * .06)));
      let g = fuselage(t, { tint, open, leak, drops });
      const ss = back(lin(t, S('solas') - .05, S('solas') + .2));
      if (ss > 0) g += G(tx('SOLAS', 'title', 64, RED, 0, 0, 'middle'), { x: 500, y: 700, s: ss });
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 2. 11 000 m: less than a minute to act
    if (t > L[2] - .15 && t < L[3] + .35) {
      const xo = exitOf(t, L[2 + 1]), e = out(lin(t, L[2] - .15, L[2] + .25)), tM = S('metros');
      let g = P('M120 1120L360 1120', INK, 8) + drawPoly([[240, 1110], [240, 440]], lin(t, L[2] - .1, L[2] + .4), GRAY, 6, 'stroke-dasharray="16 14"');
      for (let i = 0; i < 5; i++) g += P(`M224 ${1040 - i * 140}L256 ${1040 - i * 140}`, GRAY, 5);
      const cl = io(lin(t, L[2], tM + .25));
      g += G(lib.plane(), { x: 240, y: mix(1100, 530, cl), s: .4, r: -70 * (cl > 0 && cl < 1 ? 1 : cl >= 1 ? .2 : 0) - 0 });
      const tag = back(lin(t, tM - .1, tM + .2));
      if (tag > 0) g += G(rect(-150, -54, 300, 108, WHITE, INK, 9, 14) + tx('11 000 M', 'title', 66, RED, 0, 24, 'middle'), { x: 330, y: 390, s: tag, r: -3 });
      const sw = back(lin(t, S('oxígeno', 2) - .2, S('oxígeno', 2) + .15));
      const u = clamp(lin(t, S('menos') - .1, S('minuto') + .25));
      const shake = t > S('actuar') - .05 ? 7 * Math.sin(t * 60) * (1 - lin(t, S('actuar'), S('actuar') + .5)) : 0;
      if (sw > 0) g += G(stopwatch(0, 0, 220, io(u)), { x: 690 + shake, y: 760, s: sw });
      const lb = back(lin(t, S('minuto') - .05, S('minuto') + .2));
      if (lb > 0) g += G(tx('< 1 MIN', 'title', 84, RED, 0, 0, 'middle'), { x: 690, y: 1110, s: lb });
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 3. re-hook: not from a bottle
    if (t > L[3] - .15 && t < L[4] + .35) {
      const xo = exitOf(t, L[4]), e = back(lin(t, L[3] - .15, L[3] + .25)), tB = S('botella');
      const x = lin(t, tB - .05, tB + .3), wob = 3 * Math.sin(t * 5);
      let g = G(bottle(), { x: 480, y: 1120, r: wob * (1 - x) - 8 * out(x), s: mix(1, .92, out(x)) });
      g += cross(480, 800, 400, x);
      g += burst(480, 800, tB + .15, t, { n: 10, r0: 220, r1: 330, c: RED, w: 8 });
      s += G(g, { x: xo.x, y: 600 * (1 - e), o: xo.o * clamp(e * 2) });
    }
    // 4. El Técnico sits; the panel above his row hides a can: the generator
    const t4 = L[4] - .15, t4x = L[5];
    if (t > t4 && t < t4x + .35) {
      const xo = exitOf(t, t4x), e = out(lin(t, t4, t4 + .35)), tL = S('lata');
      const see = lin(t, tL - .1, tL + .2);
      let g = rect(40, 300, 1000, 120, CEIL, 'none', 0, 0) + P('M40 420L1040 420', INK, 8);
      g += seat.back;
      g += psu(200, 390, 440, 1, { see });
      if (see > 0) g += G(can(310, 422, .5, lin(t, tL + .1, tL + .4)), { o: see });
      g += dangling(232, 460, 190, 6 * Math.sin(t * 2.4), .66);
      const mg = lin(t, tL + .05, tL + .4);
      if (mg > 0) {
        const glow = lin(t, S('generador') - .1, S('generador') + .3);
        const inner = rect(-200, -200, 400, 400, PANEL, 'none', 0, 0) + P('M-200 -70L200 -70', INK, 8) + rect(-200, -200, 400, 130, CEIL, 'none', 0, 0)
          + hose(-70, 40, -90, 190, 0) + hose(0, 40, 0, 190, 0) + hose(70, 40, 90, 190, 0) + can(16, 0, .8, glow);
        g += magnifier(810, 470, 150, inner, mg, [330, 430]);
        const gl = back(lin(t, S('químico') - .1, S('químico') + .2));
        if (gl > 0) g += G(rect(-150, -40, 300, 80, WHITE, INK, 7, 12) + tx('GENERADOR', 'title', 48, RED, 0, 17, 'middle'), { x: 810, y: 660, s: gl });
      }
      s += G(g, { x: xo.x, y: 0, o: xo.o * e });
      front += G(seat.front, { x: xo.x, o: xo.o * e });
    }
    // 5–7. the generator, cut away: the pull fires it; oxygen for 10–20 minutes; side by side at the end
    const t5 = L[5] - .15;
    if (t > t5) {
      const e = out(lin(t, t5, t5 + .4)), tH = S('percutor');
      const st = {
        pull: io(lin(t, S('tirar', 2) - .15, S('tirar', 2) + .3)),
        pin: lin(t, S('quita') - .1, S('pasador') + .25),
        hammer: out(lin(t, tH - .12, tH + .04)),
        burn: .22 * out(lin(t, S('enciende') - .1, S('reacción') + .3)) + .78 * lin(t, S('reacción') + .3, tEnd),
        flow: lin(t, S('oxígeno', 3) - .25, S('oxígeno', 3) + .3)
      };
      let g = gen(t, st);
      // pull arrow beside the mask
      const ap = lin(t, S('tirar', 2) - .25, S('tirar', 2) + .1) * (1 - lin(t, S('pasador'), S('pasador') + .3));
      if (ap > 0) g += arrow(MX + 140, MY0 - 20, MX + 140, MY0 + 150, ap, RED, 14);
      // the strike: flash + burst at the cap
      if (t > tH - .02 && t < tH + .7) g += burst(198, GY, tH + .02, t, { n: 12, r0: 20, r1: 120, c: HOT, w: 8, dur: .55 }) + burst(198, GY, tH + .06, t, { n: 7, r0: 30, r1: 90, c: RED, w: 6, dur: .5 });
      const fl = lin(t, tH, tH + .08) * (1 - lin(t, tH + .1, tH + .4));
      if (fl > 0) g += circle(198, GY, 70, '#FFE9A8', 'none', 0).replace('<circle', `<circle opacity="${r2(fl * .8)}"`);
      // 10 A 20 MIN
      const tg = back(lin(t, S('minutos') - .1, S('minutos') + .2)), tgo = 1 - lin(t, L[7] - .2, L[7] + .1);
      if (tg > 0 && tgo > 0) g += G(rect(-150, -48, 300, 96, WHITE, INK, 8, 14) + tx('10 A 20 MIN', 'title', 54, RED, 0, 19, 'middle'), { x: 230, y: 1060, s: tg, o: tgo });
      // end: shrink to the left, a second can that nobody pulled on the right
      const k = io(lin(t, L[7] - .1, L[7] + .4));
      const T = { x: mix(0, 20, k), y: mix(0, 330, k), s: mix(1, .52, k) };
      s += G(g, { x: 900 * (1 - e) + T.x, y: T.y, s: T.s, o: e });
      if (k > 0) {
        const ci = out(lin(t, S('sin', 2) - .35, S('sin', 2) + .1));
        if (ci > 0) s += G(gen(t, { cold: 1 }), { x: 500 + 600 * (1 - ci), y: 330, s: .52 });
        const ck = lin(t, S('tirar', 3) - .05, S('tirar', 3) + .25);
        if (ck > 0) s += check(250, 1010, 130, ck);
        const lb1 = back(lin(t, S('tirar', 3) - .1, S('tirar', 3) + .15)), lb2 = back(lin(t, S('tirón') - .1, S('tirón') + .15));
        if (lb1 > 0) s += G(tx('TIRÓN', 'title', 60, INK, 0, 0, 'middle'), { x: 230, y: 1130, s: lb1 });
        if (lb2 > 0) s += G(tx('SIN TIRÓN', 'title', 60, RED, 0, 0, 'middle'), { x: 720, y: 1130, s: lb2 });
        const cr = lin(t, S('arranca') - .1, S('arranca') + .3);
        if (cr > 0) s += cross(720, 780, 230, cr);
        const tsg = S('Sigue');
        for (const [x, y, d] of [[110, 520, 0], [420, 470, .14], [900, 500, .28], [600, 1010, .42], [990, 900, .56]]) { const q = lin(t, tsg + d, tsg + d + .3); if (q > 0) s += star(x, y, 26 * back(q) * (1 + .22 * Math.sin((t - tsg - d) * 7)), 1); }
      }
    }
    return { back: s, front };
  }

  return {
    titles: [
      { time: 0, parts: [['¿POR QUÉ', 'ink'], ['TIRAR?', 'red']] },
      { at: 'Si', offset: -.1, parts: [['CAEN', 'ink'], ['SOLAS', 'red']] },
      { at: 'A', offset: -.1, parts: [['MENOS DE', 'ink'], ['UN MINUTO', 'red']] },
      { at: 'Pero', offset: -.1, parts: [['ESPERA…', 'red']] },
      { at: 'Lo', offset: -.1, parts: [['UNA LATA', 'ink'], ['SOBRE TI', 'red']] },
      { at: 'generador', offset: -.1, parts: [['GENERADOR', 'ink'], ['QUÍMICO', 'red']] },
      { at: 'Al', offset: -.1, parts: [['AL', 'ink'], ['TIRAR…', 'red']] },
      { at: 'percutor', offset: -.05, parts: [['EL TIRÓN', 'ink'], ['LO ENCIENDE', 'red']] },
      { at: 'oxígeno', n: 3, offset: -.1, parts: [['OXÍGENO', 'ink'], ['10 A 20 MIN', 'red']] },
      { at: 'Por', n: 2, offset: -.1, parts: [['SIN TIRÓN,', 'ink'], ['NO ARRANCA', 'red']] },
      { at: 'Sigue', offset: -.1, parts: [['MAÑANA,', 'ink'], ['OTRO DATO', 'red']] }
    ],
    keys: ['tirar', 'presión', 'minuto', 'botella', 'lata', 'pasador', 'percutor', 'reacción', 'tirón'],
    punch: ['tirar', 'caen', 'minuto', 'botella', 'lata', 'percutor', 'reacción', 'arranca'],
    gestures: [
      { at: 'tirar', kind: 'palms' }, { at: 'Pero', kind: 'stop' }, { at: 'lata', kind: 'up' },
      { at: 'percutor', kind: 'point' }, { at: 'arranca', kind: 'palms' }, { at: 'Sigue', kind: 'point' }
    ],
    moves: [
      { at: 'Lo', offset: -.45, to: { x: SEAT.x, y: SEAT.y, s: SEAT.s, pose: 'sit' } },
      { at: 'Al', offset: -.3, to: { x: 945, y: 1178, s: .56, pose: 'stand' } },
      { at: 'Por', n: 2, offset: -.35, to: 'corner' }
    ],
    sfx: [
      { time: 0, sound: 'air-short', gain: -16 }, { time: .1, sound: 'pop2', gain: -17 },
      { at: 'tirar', sound: 'whoosh-short', gain: -14 }, { at: 'mascarilla', sound: 'pop', gain: -12 },
      { at: 'Si', offset: -.15, sound: 'whoosh', gain: -14 }, { at: 'presión', offset: -.2, sound: 'air-long', gain: -13 },
      { at: 'caen', sound: 'click', gain: -13 }, { at: 'caen', offset: .15, sound: 'pop2', gain: -14 }, { at: 'solas', sound: 'pop', gain: -15 },
      { at: 'A', offset: -.15, sound: 'whoosh-soft', gain: -14 }, { at: 'metros', sound: 'tick2', gain: -14 },
      { at: 'menos', sound: 'tick', gain: -15 }, { at: 'minuto', sound: 'tick3', gain: -13 }, { at: 'actuar', sound: 'error', gain: -14 },
      { at: 'Pero', sound: 'whoosh-drop', gain: -12 }, { at: 'aviones', sound: 'metal-heavy', gain: -15 }, { at: 'botella', sound: 'hit', gain: -11 },
      { at: 'Lo', offset: -.3, sound: 'step1', gain: -19 }, { at: 'fabrica', sound: 'step2', gain: -19 },
      { at: 'lata', sound: 'pop', gain: -12 }, { at: 'generador', sound: 'pop2', gain: -14 }, { at: 'químico', sound: 'sparkle', gain: -16 },
      { at: 'Al', offset: -.2, sound: 'whoosh', gain: -14 }, { at: 'tirar', n: 2, sound: 'whoosh-short', gain: -13 },
      { at: 'quita', sound: 'metal-click', gain: -12 }, { at: 'pasador', sound: 'metal-latch', gain: -12 },
      { at: 'percutor', sound: 'metal-hit', gain: -10 }, { at: 'percutor', offset: .08, sound: 'pop', gain: -12 },
      { at: 'enciende', sound: 'air-long', gain: -14 }, { at: 'oxígeno', n: 3, sound: 'bubble', gain: -14 }, { at: 'minutos', sound: 'pop2', gain: -14 },
      { at: 'Por', n: 2, offset: -.2, sound: 'whoosh-soft', gain: -14 }, { at: 'tirar', n: 3, sound: 'confirm', gain: -13 },
      { at: 'sin', n: 2, offset: -.2, sound: 'whoosh-short', gain: -15 }, { at: 'arranca', sound: 'error', gain: -13 }, { at: 'Sigue', sound: 'sparkle', gain: -12 }
    ],
    tail: .7,
    scene: t => layers(t).back,
    front: t => layers(t).front
  };
};
