'use strict';
/* "Esta hélice tocó el suelo. ¿Basta con cambiarla?" — what is checked after a propeller strike.
 * Relay: a light plane lands, the nose gear folds, the propeller tip hits the runway (sparks), "?" →
 * 1/4 front view of the propeller: a lens sweeps the blades, GOLPE / GRIETA / PUNTA appear →
 * 2/4 side view of the nose: a block under the tips, the good tip is marked, the bent one misses the mark (close-up) →
 * 3/4 the propeller flies into the TALLER, the door rolls down →
 * re-hook (OJO): the closed engine cowling, a lens finds nothing, "?" →
 * x-ray: the crankshaft turns; the impact wave runs down it and stops it; CIGÜEÑAL →
 * the front of the crankshaft bends, a gear cracks; the cowling closes again and looks perfect →
 * 4/4 NO BASTA: a new propeller alone gets an X; the engine opens: case halves apart, crankshaft out, lens on it. */
module.exports = ({ lib, words, tx }) => {
  const S = (q, n) => words.start(q, n), E = (q, n) => words.end(q, n);
  const { G, about, P, pts, circle, rect, lin, out, inn, io, back, clamp, mix, drawPoly, arc, check, cross, star, burst, r2, hash, arrow, magnifier, polar } = lib;
  const { INK, RED, WHITE, GRAY, LIGHT, DARK, SKY, ORANGE, LINE, SHADE } = lib;
  const METAL = '#C9C3BA', COWL = '#F4F1EC', WOOD = '#C99A5B';
  const L = Array.from({ length: 9 }, (_, i) => words.list.find(w => w.line === i).start);
  const exitOf = (t, a) => { const u = lin(t, a - .08, a + .3); return { x: -1100 * inn(u), o: 1 - u }; };
  const rot = ([x, y], a) => { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180); return [x * c - y * s, x * s + y * c]; };

  /* ---------------- drawings ---------------- */
  const HUB = [236, -160], PR = 130; // propeller hub and radius in the light plane's local units
  function bladeSide(hx, hy, R, phi, bent, w = 13) { // one blade seen edge-on; phi 0 = pointing down
    const c = Math.cos(phi), tipY = hy + R * c, k = bent * Math.sign(c || 1);
    const ps = [];
    for (let i = 0; i <= 10; i++) { const u = i / 10, bend = u > .7 ? -k * 26 * Math.pow((u - .7) / .3, 2) * Math.abs(c) : 0; ps.push([hx + bend, mix(hy, tipY, u)]); }
    return P(pts(ps), INK, w + 8) + P(pts(ps), METAL, w) + (bent ? P(pts(ps.slice(7)), RED, w * .7) : '');
  }
  function propSide(hx, hy, R, phi, { blur = 0, bent = -1, w = 13 } = {}) {
    let s = '';
    if (blur > 0) s += `<ellipse cx="${r2(hx + 4)}" cy="${r2(hy)}" rx="${r2(10 + 8 * blur)}" ry="${r2(R)}" fill="${LIGHT}" opacity="${r2(.5 * blur)}"/>`;
    const bo = 1 - .7 * blur;
    s += `<g opacity="${r2(bo)}">` + bladeSide(hx, hy, R, phi, bent === 0 ? 1 : 0, w) + bladeSide(hx, hy, R, phi + Math.PI, bent === 1 ? 1 : 0, w) + '</g>';
    s += P(`M${hx - 10} ${hy - 26}Q${hx + 30} ${hy} ${hx - 10} ${hy + 26}Z`, INK, 6, RED);
    return s;
  }
  function lightPlane({ phi = 0, blur = 0, bent = -1, prop = true, noseGear = 1 } = {}) { // low-wing light plane, nose right, origin at the main wheel
    let s = '';
    s += P('M-360 -190L-378 -300L-334 -300L-280 -200Z', INK, 7, RED);
    s += P('M-394 -186L-300 -186', INK, 12);
    s += P('M10 -112L0 -18', INK, 8) + P(`M182 -116L${r2(mix(140, 190, noseGear))} ${r2(mix(-100, -16, noseGear))}`, INK, 8);
    s += P('M-360 -190Q-360 -208 -330 -206L120 -214Q196 -212 226 -182Q240 -160 226 -138Q196 -108 120 -110L-250 -150Q-330 -160 -360 -190Z', INK, 8, WHITE);
    s += P('M8 -212Q60 -272 132 -246L160 -212Z', INK, 6, SKY);
    s += P('M156 -210L156 -112', INK, 5) + P('M178 -128L214 -128', INK, 4);
    s += P('M-120 -124Q-120 -138 -90 -138L120 -138Q146 -138 146 -124Q146 -110 120 -110L-90 -110Q-120 -110 -120 -124Z', INK, 6, '#E7E1D8');
    s += circle(0, -16, 16, DARK, INK, 5) + (noseGear > .5 ? circle(190, -13, 13, DARK, INK, 5) : circle(140, -100, 13, DARK, INK, 5));
    if (prop) s += propSide(HUB[0], HUB[1], PR, phi, { blur, bent });
    else s += rect(HUB[0] - 6, HUB[1] - 34, 18, 68, METAL, INK, 6, 4);
    return s;
  }
  function chord(u) { return 1.6 * (mix(64, 40, u) + 34 * Math.sin(Math.PI * Math.min(1, u * 1.4)) * (1 - .4 * u)); }
  function bladeFront(dir, { nick = 0, crack = 0, bend = 0 } = {}) { // horizontal blade from the hub, dir ±1; local at hub
    const top = [], bot = [];
    for (let i = 0; i <= 24; i++) {
      const u = i / 24, r = 60 + 340 * u, c = chord(u), curl = u > .8 ? -70 * bend * Math.pow((u - .8) / .2, 2) : 0;
      top.push([dir * r, -c * .55 + curl]); bot.push([dir * r, c * .45 + curl]);
    }
    const tip = top[24], tipB = bot[24], tipC = [tip[0] + dir * 22, (tip[1] + tipB[1]) / 2];
    let s = P(pts([...top, tipC, ...bot.reverse()]) + 'Z', INK, 8, METAL);
    s += P(pts(top.slice(2, 22).map(([x, y], i) => [x, y + chord(i / 24) * .5])), '#B3ACA2', 4);
    if (bend > 0) s += P(pts(top.slice(19)), RED, 8) + P(pts(bot.slice(0, 6).reverse()), RED, 8);
    if (nick > 0) { const r = 60 + 340 * .45, y = chord(.45) * .45; s += P(`M${dir * (r - 16)} ${y}L${dir * r} ${y - 16}L${dir * (r + 16)} ${y}`, RED, 6, DARK, `opacity="${r2(nick)}"`); }
    if (crack > 0) { const r = 60 + 340 * .62, y = -chord(.62) * .55; s += drawPoly([[dir * r, y], [dir * (r + 10), y + 14], [dir * (r - 4), y + 28], [dir * (r + 8), y + 42]], crack, RED, 6); }
    return s;
  }
  function propFront({ nick = 0, crack = 0, bend = 0 } = {}) {
    return bladeFront(1, { nick, bend }) + bladeFront(-1, { crack }) + circle(0, 0, 78, RED, INK, 9) + circle(0, 0, 22, WHITE, INK, 6);
  }
  function lens(x, y, r = 62) { return G(P(`M${r * .7} ${r * .7}L${r * 1.5} ${r * 1.5}`, INK, 18) + `<circle cx="0" cy="0" r="${r}" fill="#FFFFFF" fill-opacity=".3" stroke="${INK}" stroke-width="10"/>`, { x, y }); }
  function label(text, x, y, c, k, size = 58) { return k > 0 ? G(tx(text, 'title', size, c, 0, size * .36, 'middle'), { x, y, s: Math.max(.01, k) }) : ''; }
  // big nose of the plane for the engine scenes; crank axis at y 690, flange at x ~760
  const AX = 690, ENG = g => about(g, 400, AX, { s: 1.22, x: 10, y: 60 }), ENGX = g => about(g, 400, AX, { s: 1.1, x: -40, y: 60 });
  function noseShape() { return 'M40 520L560 530Q690 540 738 630Q756 690 738 750Q690 840 560 850L40 870Z'; }
  function nose(fill = 1, xray = 0) {
    let s = P('M300 528Q360 440 470 452L540 532Z', INK, 7, SKY) + P(noseShape(), INK, 10, COWL, `fill-opacity="${r2(fill)}"` + (xray > 0 ? ` stroke-dasharray="${r2(24 * xray)} ${r2(16 * xray)}"` : ''));
    if (fill > .05) s += `<g opacity="${r2(fill)}">` + P('M560 532Q600 690 560 848', INK, 5) + P('M640 610L700 610M640 770L700 770', INK, 5) + [0, 1, 2, 3, 4].map(i => circle(120 + i * 90, 560, 5, GRAY, 'none', 0)).join('') + '</g>';
    return s;
  }
  function crankshaft(phi, { bend = 0, glow = -1, hi = 0 } = {}) { // side view: rear x 220 → front flange x 760
    const R = 58, throws = [[260, 0], [380, Math.PI], [500, Math.PI], [620, 0]];
    let s = '', front = '';
    const J = (x0, x1, c = METAL) => P(`M${x0} ${AX}L${x1} ${AX}`, INK, 32) + P(`M${x0} ${AX}L${x1} ${AX}`, c, 18);
    s += J(200, 690);
    for (const [x, ph] of throws) {
      const py = AX + R * Math.cos(phi + ph);
      s += P(`M${x - 26} ${AX}L${x - 26} ${r2(py)}M${x + 26} ${AX}L${x + 26} ${r2(py)}`, INK, 26) + P(`M${x - 26} ${AX}L${x - 26} ${r2(py)}M${x + 26} ${AX}L${x + 26} ${r2(py)}`, '#B3ACA2', 12);
      s += P(`M${x - 26} ${r2(py)}L${x + 26} ${r2(py)}`, INK, 30) + P(`M${x - 26} ${r2(py)}L${x + 26} ${r2(py)}`, METAL, 16);
    }
    front += J(680, 742, bend > 0 ? '#E8B4AE' : METAL) + rect(738, AX - 66, 26, 132, bend > 0 ? '#E8B4AE' : METAL, bend > 0 ? RED : INK, 7, 5);
    s += about(front, 680, AX, { r: -7 * bend });
    if (hi > 0) s += P(`M200 ${AX}L760 ${AX}`, RED, 6, 'none', `opacity="${r2(hi * .7)}" stroke-dasharray="18 12"`);
    if (glow >= 0 && glow <= 1) { const x = mix(770, 190, glow); s += `<ellipse cx="${r2(x)}" cy="${AX}" rx="70" ry="90" fill="${RED}" opacity="${r2(.45 * Math.sin(glow * Math.PI))}"/>`; }
    return s;
  }
  function gear(cx, cy, r, a = 0, crack = 0) {
    const n = 18, ps = [];
    for (let i = 0; i < n * 2; i++) { const ang = a + i * 180 / n, rr = i % 2 ? r : r + 14; ps.push(polar(cx, cy, rr, ang - 4), polar(cx, cy, rr, ang + 4)); }
    let s = P(pts(ps) + 'Z', INK, 6, METAL) + circle(cx, cy, r * .35, LIGHT, INK, 5);
    if (crack > 0) s += drawPoly([polar(cx, cy, r + 14, -60), polar(cx, cy, r * .8, -50), polar(cx, cy, r * .62, -66), polar(cx, cy, r * .42, -54)], crack, RED, 7);
    return s;
  }
  function caseHalf(up) { // one half of the crankcase, open side facing the crankshaft
    const y = up ? -1 : 1;
    return P(`M200 ${AX}L200 ${AX + y * 70}Q200 ${AX + y * 110} 250 ${AX + y * 110}L660 ${AX + y * 110}Q710 ${AX + y * 110} 710 ${AX + y * 70}L710 ${AX}Z`, INK, 9, '#D9D3CA') +
      [300, 420, 540].map(x => P(`M${x} ${AX + y * 18}L${x} ${AX + y * 92}`, '#B3ACA2', 6)).join('');
  }
  function workshop(doorP) {
    let s = P('M620 660L780 560L940 660Z', INK, 9, RED);
    s += rect(640, 650, 280, 400, WHITE, INK, 9, 6);
    s += rect(690, 800, 180, 250, DARK, INK, 8, 4);
    const dh = 250 * clamp(doorP);
    if (dh > 0) { s += rect(690, 800, 180, dh, '#D9D3CA', INK, 8, 4); for (let y = 830; y < 800 + dh - 10; y += 30) s += P(`M700 ${y}L860 ${y}`, '#B3ACA2', 5); }
    s += rect(670, 690, 220, 80, WHITE, INK, 6, 10) + tx('TALLER', 'title', 54, INK, 780, 750, 'middle');
    return s;
  }

  /* ---------------- scene ---------------- */
  function scene(t) {
    let s = '';
    // 1. the nose gear folds, the propeller tip hits the runway; "?"
    if (t < L[1] + .35) {
      const xo = exitOf(t, L[1]), PX = 590, PY = 1040, SC = 1.45;
      const th = mix(3.5, 7.2, out(lin(t, 0, .22)));
      const hit = .2, spin = lin(t, hit, hit + .45);
      const phiStop = Math.ceil(hit * 40 / (2 * Math.PI)) * 2 * Math.PI, ph = t < hit ? t * 40 : mix(hit * 40, phiStop, out(spin));
      const shake = t > hit && t < hit + .4 ? 7 * Math.sin(t * 90) * (1 - lin(t, hit, hit + .4)) : 0;
      let g = drawPoly([[60, PY], [1020, PY]], 1, LIGHT, 8);
      for (let i = 0; i < 5; i++) g += P(`M${100 + i * 200} ${PY + 30}L${170 + i * 200} ${PY + 30}`, LIGHT, 7);
      const bent = t > hit + .1 ? 0 : -1;
      const pl = lightPlane({ phi: ph, blur: 1 - lin(t, hit, hit + .35), bent, noseGear: 1 - lin(t, .02, .16) });
      g += G(G(pl, { r: th }), { x: PX + shake + 40 * (1 - out(lin(t, 0, .3))), y: PY, s: SC });
      const tip = rot([HUB[0], HUB[1] + PR], th), C = [PX + tip[0] * SC, PY + tip[1] * SC];
      if (t > hit - .02 && t < hit + .8) for (let i = 0; i < 9; i++) {
        const u = lin(t, hit + i * .03, hit + .45 + i * .03), a = 190 + 70 * hash(i), Lr = 40 + 110 * u;
        if (u > 0 && u < 1) g += P(pts([polar(C[0], C[1] - 4, Lr * .5, a), polar(C[0], C[1] - 4, Lr, a)]), i % 2 ? ORANGE : RED, 6, 'none', `opacity="${r2(1 - u)}"`);
      }
      for (let i = 0; i < 4; i++) { const u = lin(t, hit + .05 + i * .05, hit + 1.1 + i * .05); if (u > 0 && u < 1) g += circle(C[0] + 40 + 70 * u * (i - 1.2), C[1] - 20 - 50 * u, 18 + 30 * u, SHADE, 'none', 0).replace('/>', ` opacity="${r2(.8 * (1 - u))}"/>`); }
      const rg = lin(t, S('suelo') - .2, S('suelo') + .2);
      if (rg > 0) g += drawPoly(arc(C[0], C[1] - 10, 58 + 4 * Math.sin(t * 7), -90, 270, 40), rg, RED, 8);
      const q = back(lin(t, S('Basta') - .05, S('Basta') + .2));
      if (q > 0) g += G(tx('?', 'title', 240, RED, 0, 84, 'middle'), { x: 860, y: 520, s: q * (1 + .04 * Math.sin(t * 8)), r: 6 * Math.sin(t * 5) });
      s += G(g, { x: xo.x, o: xo.o });
    }
    // 2. 1/4 — the blades: a lens sweeps, GOLPE / GRIETA / PUNTA
    if (t > L[1] - .1 && t < L[2] + .35) {
      const xo = exitOf(t, L[2]), e = out(lin(t, L[1] - .1, L[1] + .3)), H = [540, 740];
      const tg = S('golpes'), tc = S('grietas'), tp = S('puntas');
      const st = { nick: lin(t, tg - .1, tg + .15), crack: lin(t, tc - .05, tc + .35), bend: io(lin(t, tp - .1, tp + .4)) };
      const PRR = -18, at = (x, y) => { const q = rot([x, y], PRR); return [H[0] + q[0], H[1] + q[1]]; };
      let g = G(propFront(st), { x: H[0], y: H[1], r: mix(-50, PRR, e) });
      const pG = at(213, 190), pC = at(-271, -170), pT = at(360, -190);
      g += label('GOLPE', pG[0], pG[1], RED, back(lin(t, tg, tg + .25)));
      g += label('GRIETA', pC[0], pC[1], RED, back(lin(t, tc + .1, tc + .35)));
      g += label('PUNTA', pT[0], pT[1], RED, back(lin(t, tp + .2, tp + .45)));
      // the lens: right blade out to the tip, back, then the left blade
      const lp = lin(t, S('pala') - .3, tp + .4);
      if (lp > 0 && lp < 1) {
        const path = [[100, 0], [400, 0], [80, 0], [-120, 0], [-400, 0], [80, -20], [400, -60]].map(([x, y]) => at(x, y));
        const u = lp * (path.length - 1), i = Math.min(path.length - 2, Math.floor(u)), f = io(u - i);
        g += lens(mix(path[i][0], path[i + 1][0], f), mix(path[i][1], path[i + 1][1], f) - 10, 64);
      }
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 3. 2/4 — tracking: a block under the tips; the bent tip misses the mark
    if (t > L[2] - .1 && t < L[3] + .35) {
      const xo = exitOf(t, L[3]), e = out(lin(t, L[2] - .1, L[2] + .3)), SC = 2.4, X0 = 38, Y0 = 1104;
      const tpu = S('punta'), tb = S('bloque'), tf = S('fijo'), tco = S('coincidir');
      const turn = io(lin(t, tf - .2, tco - .05)), phi = Math.PI * turn;
      const HX = X0 + HUB[0] * SC, HY = Y0 + HUB[1] * SC, R = PR * SC;
      let g = '';
      g += P(`M40 ${Y0}L1040 ${Y0}`, LIGHT, 8);
      let pl = lightPlane({ prop: false });
      g += G(pl, { x: X0, y: Y0, s: SC });
      g += propSide(HX, HY, R, phi, { bent: 1, w: 18 });
      // the block on the ground under the tips, its mark, and the bent tip's miss
      const bk = back(lin(t, L[2], L[2] + .3)), BX = HX - 50, BY = Y0 - 58;
      if (bk > 0) g += about(rect(BX - 40, BY, 230, 58, WOOD, INK, 8, 6) + P(`M${BX - 30} ${BY + 22}L${BX + 180} ${BY + 22}`, '#A97C42', 5), BX + 75, Y0, { s: Math.max(.01, bk) });
      const mk = lin(t, tpu - .05, tpu + .25);
      if (mk > 0) g += drawPoly([[HX, BY - 4], [HX, BY + 40]], mk, INK, 7) + burst(HX, BY - 10, tpu + .05, t, { n: 8, r0: 20, r1: 56, c: INK, w: 5 });
      const miss = lin(t, tco - .1, tco + .2), tipX = HX - 26 * SC;
      if (miss > 0) g += arrow(HX + 40, BY - 40, tipX - 4, BY - 40, miss, RED, 8) + arrow(tipX - 40, BY - 40, HX + 4, BY - 40, miss, RED, 8);
      // close-up of the tip over the block
      const mg = lin(t, tco - .05, tco + .25);
      if (mg > 0) {
        let inner = rect(-220, 70, 440, 200, WOOD, INK, 8, 0) + P('M0 70L0 270', INK, 10);
        inner += P('M0 40L0 -220', GRAY, 30, 'none', 'stroke-dasharray="22 16" opacity=".55"');
        inner += P('M-80 40Q-74 -60 -24 -220', INK, 36) + P('M-80 40Q-74 -60 -24 -220', METAL, 22) + P('M-80 40Q-76 -10 -60 -70', RED, 14);
        inner += arrow(-70, 56, 0, 56, 1, RED, 7) + arrow(-8, 56, -78, 56, 1, RED, 7);
        g += magnifier(330, 560, 165, inner, mg, [HX - 20, BY - 10]);
        const xk = lin(t, tco + .25, tco + .5);
        if (xk > 0) g += cross(500, 400, 90, xk, RED, 18);
      }
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 4. 3/4 — the propeller goes to a specialised workshop
    if (t > L[3] - .1 && t < L[4] + .35) {
      const xo = exitOf(t, L[4]), e = out(lin(t, L[3] - .1, L[3] + .3)), tt = S('taller'), te = S('especializado');
      let g = G(workshop(lin(t, te - .1, te + .45)), { x: 400 * (1 - e) });
      const fly = io(lin(t, tt - .5, tt + .2));
      if (fly < 1 || t < te) {
        const x = mix(300, 780, fly), y = mix(760, 930, fly) - 200 * Math.sin(fly * Math.PI), sc = mix(.62, .26, fly);
        g += G(propFront({ nick: 1, crack: 1, bend: 1 }), { x, y, s: sc, r: mix(-10, 200, fly) });
      }
      const ck = lin(t, te + .35, te + .6);
      if (ck > 0) g += check(380, 620, 150, ck, RED, 22);
      g += burst(780, 930, tt + .2, t, { n: 10, r0: 60, r1: 130, c: RED, w: 7 });
      s += G(g, { x: xo.x, o: xo.o * e });
    }
    // 5–7. the engine: closed cowling, "?" → x-ray crankshaft → impact wave, stop → bend, cracked gear → cowling closes
    if (t > L[4] - .1 && t < S('abrir') + .25) {
      const e = out(lin(t, L[4] - .1, L[4] + .3)), tq = S('daño'), tv = S('verse');
      const ti = S('impacto'), tfr = S('frena'), tcg = S('cigüeñal'), td = S('doblarlo'), tgr = S('engranajes'), tfu = S('fuera');
      const xr = io(lin(t, L[5] - .1, L[5] + .35)) * (1 - io(lin(t, tfu - .15, tfu + .3)));
      const stopT = tfr + .1, phi = t < stopT ? t * 9 : stopT * 9 + .15 * Math.sin(lin(t, stopT, stopT + .3) * Math.PI * 3) * (1 - lin(t, stopT, stopT + .3));
      const shake = t > ti && t < ti + .45 ? 6 * Math.sin(t * 80) * (1 - lin(t, ti, ti + .45)) : 0;
      // the nose and what is inside
      let g = '';
      if (xr > 0) {
        g += `<g opacity="${r2(xr)}">` + P(`M200 ${AX - 110}L710 ${AX - 110}L710 ${AX + 110}L200 ${AX + 110}Z`, '#8E877E', 6, '#EFEBE5', 'stroke-dasharray="16 12"');
        g += gear(176, AX, 52, phi * 57.3 * .5, lin(t, tgr - .05, tgr + .35));
        g += crankshaft(phi, { bend: io(lin(t, td - .1, td + .35)), glow: lin(t, ti - .05, ti + .7), hi: lin(t, tcg - .1, tcg + .2) * (1 - lin(t, td, td + .3)) }) + '</g>';
        g += label('CIGÜEÑAL', 470, 900, RED, back(lin(t, tcg, tcg + .25)) * (1 - lin(t, td - .1, td + .1)));
        g += label('ENGRANAJE', 300, 900, RED, back(lin(t, tgr + .1, tgr + .35)) * (1 - lin(t, tfu - .2, tfu + .1)));
        if (t > tfr && t < tfr + .5) for (let i = 0; i < 3; i++) g += P(`M${790 + i * 22} ${AX - 60 + i * 60}L${830 + i * 22} ${AX - 60 + i * 60}`, RED, 7, 'none', `opacity="${r2(1 - lin(t, tfr, tfr + .5))}"`);
      }
      const nf = 1 - .88 * xr;
      g = nose(nf, xr) + g;
      // the flange stub at the front (no propeller: it went to the shop)
      if (xr < .05) g += rect(738, AX - 66, 26, 132, METAL, INK, 7, 5);
      // 5. a lens sweeps the closed cowling and finds nothing; "?"
      const lp = lin(t, L[4] + .1, tv);
      if (lp > 0 && lp < 1 && xr < .1) g += lens(mix(180, 640, io(lp)), AX - 40 + 60 * Math.sin(lp * Math.PI * 2), 70);
      const q = back(lin(t, tv - .1, tv + .15)) * (1 - lin(t, L[5] - .15, L[5] + .1));
      if (q > 0) g += G(tx('?', 'title', 260, RED, 0, 90, 'middle'), { x: 880, y: 520, s: q * (1 + .05 * Math.sin(t * 8)), r: 6 * Math.sin(t * 4) });
      // 7. looks perfect from outside: a shine sweeps the closed cowling
      const sw = lin(t, tfu + .2, tfu + 1);
      if (sw > 0 && sw < 1) { const x = mix(40, 760, sw); g += `<defs><clipPath id="nsc"><path d="${noseShape()}"/></clipPath></defs><g clip-path="url(#nsc)"><path d="M${r2(x)} 880L${r2(x + 60)} 880L${r2(x + 150)} 500L${r2(x + 90)} 500Z" fill="#FFFFFF" opacity=".9"/></g>`; }
      s += G(ENG(g), { x: shake + 900 * (1 - e), o: e * (1 - lin(t, S('abrir') - .15, S('abrir') + .2)) });
    }
    // 8. 4/4 — NO BASTA: a new propeller alone gets an X; the engine opens up
    if (t > L[7] - .1) {
      const tb = S('basta', 2), tfa = S('fabricante'), ta = S('abrir'), tvo = S('volar');
      let g = '';
      const pi = back(lin(t, L[7] + .05, L[7] + .35)), po = 1 - lin(t, ta - .2, ta + .15);
      if (pi > 0 && po > 0) {
        g += G(propFront(), { x: 840, y: 410, s: .34 * Math.max(.01, pi), o: po });
        g += G(cross(840, 410, 200, lin(t, tb - .05, tb + .25), RED, 26), { o: po });
      }
      const op = io(lin(t, ta - .15, ta + .5));
      if (op > 0) {
        let en = '';
        en += G(caseHalf(true), { y: -150 * op });
        en += G(caseHalf(false), { y: 170 * op });
        en += G(crankshaft(0, { bend: 1 }), { y: -10 * op });
        en += G(gear(176, AX, 52, 0, 1), { x: 30 * op, y: 40 * op });
        // inspection: a lens moves along the crankshaft and stops on the bent flange
        const lp = lin(t, ta + .5, tvo + .4);
        if (lp > 0) en += lens(mix(260, 700, io(lp)), AX - 6, 66);
        g += G(ENGX(en), { o: clamp(op * 2) });
        if (t > tvo) for (const [x, y, d] of [[260, 470, 0], [700, 470, .14], [180, 1000, .28], [760, 1010, .42]]) { const k = lin(t, tvo + d, tvo + d + .3); if (k > 0) g += star(x, y, 26 * back(k) * (1 + .2 * Math.sin((t - tvo) * 7)), 1); }
        const sh = lin(t, S('Sigue') - .1, S('Sigue') + .9);
        if (sh > 0 && sh < 1) { const x = mix(120, 820, sh); g += `<path d="M${r2(x)} 830L${r2(x + 40)} 830L${r2(x + 100)} 680L${r2(x + 60)} 680Z" fill="#FFFFFF" opacity=".85"/>`; }
      }
      g += burst(400, 750, ta + .05, t, { n: 14, r0: 220, r1: 330, c: RED, w: 9 });
      s += g;
    }
    return s;
  }

  return {
    titles: [
      { time: 0, parts: [['¿BASTA CON', 'ink'], ['CAMBIARLA?', 'red']] },
      { at: 'Primero', offset: -.15, parts: [['REVISAR', 'ink'], ['PALAS', 'red']] },
      { at: 'Luego', offset: -.15, parts: [['¿PUNTAS', 'ink'], ['IGUALES?', 'red']] },
      { at: 'Si', offset: -.15, parts: [['AL', 'ink'], ['TALLER', 'red']] },
      { at: 'Pero', offset: -.15, parts: [['OJO', 'red']] },
      { at: 'impacto', offset: -.2, parts: [['EL GOLPE', 'ink'], ['LLEGA DENTRO', 'red']] },
      { at: 'Así', offset: -.15, parts: [['NO', 'ink'], ['BASTA', 'red']] },
      { at: 'abrir', offset: -.1, parts: [['SE ABRE', 'ink'], ['EL MOTOR', 'red']] },
      { at: 'Sigue', offset: -.1, parts: [['MAÑANA,', 'ink'], ['OTRO DATO', 'red']] }
    ],
    keys: ['suelo', 'pala', 'coincidir', 'taller', 'peligroso', 'cigüeñal', 'engranajes', { at: 'basta', n: 2 }, 'abrir'],
    punch: ['suelo', 'puntas', 'coincidir', 'Pero', 'impacto', 'doblarlo', { at: 'basta', n: 2 }, 'abrir'],
    gestures: [
      { at: 'suelo', kind: 'wow' }, { at: 'Basta', kind: 'palms' }, { at: 'pala', kind: 'present' }, { at: 'coincidir', kind: 'point' },
      { at: 'Pero', kind: 'stop' }, { at: 'agrietar', kind: 'wow' }, { at: 'abrir', kind: 'point' }, { at: 'Sigue', kind: 'palms' }
    ],
    counter: [{ at: 'Primero', label: '1/4' }, { at: 'Luego', label: '2/4' }, { at: 'Si', label: '3/4' }, { at: 'Así', label: '4/4' }],
    moves: [
      { at: 'pasa', offset: -.35, to: { x: 905, y: 1180, s: .72, pose: 'stand' } },
      { at: 'Si', offset: -.35, to: 'corner' },
      { at: 'abrir', offset: -.15, to: { x: 965, y: 1180, s: .6, pose: 'stand' } },
      { at: 'Sigue', offset: -.2, to: 'corner' }
    ],
    sfx: [
      { time: 0, sound: 'air-long', gain: -15 }, { time: .14, sound: 'metal-heavy', gain: -12 }, { time: .2, sound: 'crack', gain: -10 }, { time: .26, sound: 'metal-hit', gain: -12 },
      { at: 'suelo', sound: 'tick', gain: -16 }, { at: 'Basta', sound: 'pop', gain: -12 },
      { at: 'Primero', offset: -.1, sound: 'whoosh-soft', gain: -15 }, { at: 'pala', offset: -.2, sound: 'whoosh-short', gain: -17 },
      { at: 'golpes', sound: 'pop2', gain: -14 }, { at: 'grietas', offset: .05, sound: 'crack', gain: -15 }, { at: 'puntas', offset: .1, sound: 'metal-click', gain: -14 },
      { at: 'Luego', offset: -.1, sound: 'whoosh-soft', gain: -15 }, { at: 'Luego', offset: .2, sound: 'thud', gain: -15 },
      { at: 'pasa', sound: 'step1', gain: -19 }, { at: 'pasa', offset: .3, sound: 'step2', gain: -19 }, { at: 'punta', sound: 'tick', gain: -14 },
      { at: 'fijo', offset: -.1, sound: 'rub1', gain: -18 }, { at: 'fijo', offset: .3, sound: 'rub2', gain: -18 }, { at: 'coincidir', sound: 'error', gain: -14 },
      { at: 'Si', offset: -.1, sound: 'whoosh-short', gain: -15 }, { at: 'taller', offset: -.3, sound: 'whoosh', gain: -14 }, { at: 'taller', offset: .2, sound: 'thud', gain: -14 },
      { at: 'especializado', sound: 'metal-latch', gain: -13 }, { at: 'especializado', offset: .4, sound: 'confirm2', gain: -15 },
      { at: 'Pero', offset: -.12, sound: 'whoosh-drop', gain: -12 }, { at: 'verse', sound: 'pop', gain: -12 },
      { at: 'impacto', offset: -.25, sound: 'switch', gain: -15 }, { at: 'impacto', sound: 'metal-heavy', gain: -11 }, { at: 'frena', offset: .1, sound: 'hit', gain: -12 },
      { at: 'cigüeñal', sound: 'pop2', gain: -14 }, { at: 'doblarlo', sound: 'metal-hit', gain: -13 }, { at: 'engranajes', sound: 'crack', gain: -12 },
      { at: 'fuera', offset: -.1, sound: 'metal-latch', gain: -14 }, { at: 'fuera', offset: .25, sound: 'sparkle', gain: -17 },
      { at: 'Así', offset: -.1, sound: 'whoosh-soft', gain: -15 }, { at: 'basta', n: 2, sound: 'error', gain: -12 },
      { at: 'abrir', offset: -.1, sound: 'metal-heavy', gain: -12 }, { at: 'abrir', offset: .15, sound: 'whoosh-drop', gain: -14 }, { at: 'volar', sound: 'confirm', gain: -13 },
      { at: 'Sigue', sound: 'sparkle', gain: -14 }
    ],
    tail: .7,
    scene
  };
};
