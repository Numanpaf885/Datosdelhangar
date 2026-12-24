'use strict';
/* "A este panel le falta un tornillo. ¿Despega?" — a missing screw on an access panel.
 * Relay: skin panel ringed with screws, one hole empty (its screw tumbles away), ¿TÚ QUÉ DICES? →
 * the panel lifts off: tubes and wires inside; back on, the screws count round →
 * side view in flight: a panel tears off, hits the fin, falls to the ground →
 * re-hook (OJO): three different panels pop in, a big red "?" →
 * x-ray: one panel sits on frames and stringers (ESTRUCTURA), a fairing only covers, air flows over it (CUBIERTA) →
 * El Técnico steps in; the aircraft manual opens: the panel's screw map and a bar NI UNO | ALGUNO, marker "?" →
 * 1/2 marker to NI UNO: the plane stays on chocks, a screwdriver drives the new screw in →
 * 2/2 marker to ALGUNO: one gap with its neighbours in place, the plane takes off. */
module.exports = ({ lib, words, tx }) => {
  const S = (q, n) => words.start(q, n), E = (q, n) => words.end(q, n);
  const { G, about, P, pts, circle, rect, lin, out, inn, io, back, clamp, mix, drawPoly, arc, check, cross, star, burst, r2, hash, arrow, magnifier, polar } = lib;
  const { INK, RED, WHITE, GRAY, LIGHT, DARK, SKY, SHADE, LINE } = lib;
  const SKIN = '#EDE8E1', PANEL = '#F7F4EF';
  const L = Array.from({ length: 9 }, (_, i) => words.list.find(w => w.line === i).start);
  const exitOf = (t, a) => { const u = lin(t, a - .08, a + .3); return { x: -1100 * inn(u), o: 1 - u }; };

  /* ---------------- drawings ---------------- */
  function screw(x, y, r = 14, rot = 0) {
    return circle(x, y, r, WHITE, INK, 5) + about(P(`M${r2(x - r * .55)} ${r2(y)}L${r2(x + r * .55)} ${r2(y)}M${r2(x)} ${r2(y - r * .55)}L${r2(x)} ${r2(y + r * .55)}`, INK, 4), x, y, { r: rot });
  }
  function hole(x, y, r = 14) { return circle(x, y, r * .62, DARK, INK, 4); }
  // screw positions round a rounded rectangle (inset), clockwise from the top-left
  function screwRing(cx, cy, w, h, inset = 28, step = 72) {
    const ps = [], x0 = cx - w / 2 + inset, x1 = cx + w / 2 - inset, y0 = cy - h / 2 + inset, y1 = cy + h / 2 - inset;
    const nx = Math.max(2, Math.round((x1 - x0) / step)), ny = Math.max(2, Math.round((y1 - y0) / step));
    for (let i = 0; i < nx; i++) ps.push([mix(x0, x1, i / nx), y0]);
    for (let i = 0; i < ny; i++) ps.push([x1, mix(y0, y1, i / ny)]);
    for (let i = 0; i < nx; i++) ps.push([mix(x1, x0, i / nx), y1]);
    for (let i = 0; i < ny; i++) ps.push([x0, mix(y1, y0, i / ny)]);
    return ps;
  }
  function panel(cx, cy, w, h, { miss = [], pulse = null, sr = 14, fill = PANEL, rx = 30, fo = 1 } = {}) {
    let s = rect(cx - w / 2, cy - h / 2, w, h, fill, INK, 9, rx).replace('/>', ` fill-opacity="${r2(fo)}"/>`);
    screwRing(cx, cy, w, h, sr * 2, sr * 5.2).forEach(([x, y], i) => {
      if (miss.includes(i)) { s += hole(x, y, sr); return; }
      const k = pulse ? pulse(i) : 0;
      s += k > 0 ? about(screw(x, y, sr), x, y, { s: 1 + .5 * k }) + circle(x, y, sr * (1.4 + .6 * k), 'none', RED, 4).replace('/>', ` opacity="${r2(k)}"/>`) : screw(x, y, sr);
    });
    return s;
  }
  function inside(cx, cy, w, h) { // what is behind the panel: a dark bay, a tube, a wire bundle, a box
    let s = rect(cx - w / 2, cy - h / 2, w, h, '#4A4641', INK, 9, 26);
    s += P(`M${cx - w / 2 + 20} ${cy - 40}L${cx + w / 2 - 20} ${cy - 70}`, '#C9CDD2', 26) + P(`M${cx - w / 2 + 20} ${cy - 40}L${cx + w / 2 - 20} ${cy - 70}`, INK, 4, 'none', 'opacity=".5"');
    s += P(`M${cx - w / 2 + 20} ${cy + 60}Q${cx} ${cy + 10} ${cx + w / 2 - 20} ${cy + 80}`, RED, 12) + P(`M${cx - w / 2 + 20} ${cy + 80}Q${cx} ${cy + 30} ${cx + w / 2 - 20} ${cy + 100}`, '#F28C28', 10);
    s += rect(cx + 40, cy - 20, 130, 80, LIGHT, INK, 6, 10) + circle(cx + 70, cy + 20, 10, RED, INK, 3);
    return s;
  }
  function skin(t) { // fuselage skin around the panel: rivet rows
    let s = rect(60, 430, 960, 720, SKIN, INK, 10, 40);
    for (const y of [480, 1100]) for (let x = 100; x <= 980; x += 40) s += `<circle cx="${x}" cy="${y}" r="5" fill="${GRAY}"/>`;
    for (const x of [110, 970]) for (let y = 520; y <= 1060; y += 40) s += `<circle cx="${x}" cy="${y}" r="5" fill="${GRAY}"/>`;
    return s;
  }
  function driver() { // screwdriver, tip at the origin pointing down-left
    return P('M0 0L70 -70', GRAY, 12) + P('M0 0L70 -70', INK, 3) + rect(-26, -20, 52, 130, RED, INK, 7, 20).replace('/>', ' transform="translate(96 -96) rotate(45)"/>');
  }
  function chock() { return P('M-30 22L0 -22L30 22Z', INK, 6, RED); }
  function fairing(cx, cy, k = 1) { // curved fairing, side view, with a screw line
    let s = P(`M${cx - 260 * k} ${cy + 60 * k}Q${cx - 120 * k} ${cy - 120 * k} ${cx + 120 * k} ${cy - 90 * k}Q${cx + 250 * k} ${cy - 70 * k} ${cx + 260 * k} ${cy + 60 * k}Z`, INK, 9, PANEL);
    for (let i = 0; i < 7; i++) { const u = (i + .5) / 7; s += screw(mix(cx - 230 * k, cx + 230 * k, u), cy + 38 * k, 11 * k); }
    return s;
  }
  function strip(cx, cy, k = 1) { // long thin panel
    let s = rect(cx - 220 * k, cy - 50 * k, 440 * k, 100 * k, PANEL, INK, 9, 20 * k);
    for (let i = 0; i < 6; i++) { const x = mix(cx - 180 * k, cx + 180 * k, i / 5); s += screw(x, cy - 24 * k, 11 * k) + screw(x, cy + 24 * k, 11 * k); }
    return s;
  }

  /* ---------------- scene ---------------- */
  const PC = [540, 790], PW = 700, PH = 470, SR = 18, MISS = 2; // panel, screw size, missing screw index
  const ring = screwRing(PC[0], PC[1], PW, PH, SR * 2, SR * 5.2), HOLE = ring[MISS];
  function scene(t) {
    let s = '';
    // 0–1. the panel with one empty hole; it lifts off to show the bay; the screws count round
    if (t < L[2] + .35) {
      const xo = exitOf(t, L[2]);
      let g = skin(t);
      const tr = S('tapa'), tb = S('muchos'), tt = S('tornillos');
      const lift = io(lin(t, tr - .1, tr + .45)) * (1 - io(lin(t, tb - .3, tb + .1)));
      if (lift > 0) g += inside(PC[0], PC[1], PW - 30, PH - 30);
      if (lift > .2) { const sw = lin(t, S('dentro') - .1, S('dentro') + .6); if (sw > 0 && sw < 1) g += `<circle cx="${r2(mix(330, 760, sw))}" cy="${PC[1]}" r="90" fill="#F6E7A8" opacity=".35"/>`; }
      const pulse = i => { const k = lin(t, tt - .15 + i * .045, tt + .05 + i * .045); return k > 0 && k < 1 ? Math.sin(k * Math.PI) : 0; };
      const pan = panel(PC[0], PC[1], PW, PH, { miss: [MISS], pulse, sr: SR });
      const LX = 250 * lift, LY = -250 * lift, LR = 10 * lift, LS = 1 - .3 * lift;
      g += about(pan, PC[0], PC[1], { x: LX, y: LY, r: LR, s: LS });
      // red ring on the empty hole (follows the panel when it lifts)
      const rg = lin(t, -.25, .25), hx = PC[0] + LX + LS * (HOLE[0] - PC[0]), hy = PC[1] + LY + LS * (HOLE[1] - PC[1]);
      if (rg > 0 && lift < .05) g += drawPoly(arc(hx, hy, 40 + 4 * Math.sin(t * 7), -90, 270, 40), rg, RED, 8);
      const tk = burst(hx, hy, S('tornillo') - .05, t, { n: 10, r0: 44, r1: 96, c: RED, w: 7 });
      g += tk;
      // the screw tumbles away at the start
      const f = lin(t, 0, 1.1);
      if (f < 1) g += G(screw(0, 0, SR + 2, 720 * f), { x: HOLE[0] + 160 * f, y: HOLE[1] + 480 * f * f - 80 * f, o: 1 - lin(t, .85, 1.1) });
      // ¿TÚ QUÉ DICES? until line 2
      const lab = back(lin(t, -.15, .25)) * (1 - lin(t, L[1] - .15, L[1] + .1));
      if (lab > 0) g += G(tx('¿TÚ QUÉ DICES?', 'title', 66, RED, 0, 0, 'middle') + arrow(0, 16, 0, 56 + 6 * Math.sin(t * 6), 1, RED, 8), { x: 330, y: 380, s: lab });
      const q = back(lin(t, S('Despega') - .05, S('Despega') + .2)) * (1 - lin(t, L[1] - .1, L[1] + .2));
      if (q > 0) g += G(tx('?', 'title', 230, RED, 0, 80, 'middle'), { x: 880, y: 420, s: q * (1 + .04 * Math.sin(t * 8)), r: 6 * Math.sin(t * 5) });
      s += G(g, { x: xo.x, o: xo.o });
    }
    // 2. in flight: a panel tears off, hits the fin, falls to the ground
    if (t > L[2] - .1 && t < L[3] + .35) {
      const xo = exitOf(t, L[3]), e = out(lin(t, L[2] - .1, L[2] + .3));
      const ts = S('suelta'), tg = S('golpear'), tc = S('caer'), ttl = S('tierra');
      let g = '';
      // clouds and speed lines drift left
      for (let i = 0; i < 6; i++) { const x = ((900 + i * 230 - t * 420) % 1300 + 1300) % 1300 - 150, y = 420 + 110 * (i % 3) + 40 * hash(i); g += P(`M${r2(x)} ${r2(y)}L${r2(x + 120 + 60 * hash(i + 4))} ${r2(y)}`, LIGHT, 7); }
      const gr = lin(t, tc - .3, tc + .1);
      if (gr > 0) g += drawPoly([[60, 1140], [1020, 1140]], gr, INK, 8);
      const PX = 545, PY = 780, PS = 1.8, bob = 6 * Math.sin(t * 2.2);
      const shake = t > tg && t < tg + .35 ? 6 * Math.sin(t * 80) * (1 - lin(t, tg, tg + .35)) : 0;
      g += G(lib.plane(), { x: PX + shake, y: PY + bob, s: PS });
      // the panel: on the fuselage under the wing root, then free
      const pLoc = [PX + 120 * PS, PY + bob - 60 * PS];
      const off = lin(t, ts - .05, ts + .15);
      const fin = [PX - 205 * PS, PY + bob - 120 * PS];
      let px, py, pr;
      if (t < tg) { const u = io(lin(t, ts, tg)); px = mix(pLoc[0], fin[0] + 40, u); py = mix(pLoc[1], fin[1], u) - 120 * Math.sin(u * Math.PI); pr = 400 * u; }
      else { const u = lin(t, tg, ttl + .1); px = mix(fin[0] + 40, 330, u); py = mix(fin[1], 1112, inn(u)); pr = 400 + 300 * u; }
      if (off <= 0) g += rect(pLoc[0] - 34, pLoc[1] - 16, 68, 32, PANEL, RED, 5, 6);
      else {
        g += rect(pLoc[0] - 34, pLoc[1] - 16, 68, 32, DARK, INK, 4, 6);
        g += about(rect(px - 40, py - 20, 80, 40, PANEL, INK, 6, 8) + P(`M${r2(px - 26)} ${r2(py)}L${r2(px + 26)} ${r2(py)}`, RED, 4), px, py, { r: pr });
      }
      if (t > ts - .05 && t < ts + .6) for (let i = 0; i < 3; i++) g += P(`M${r2(pLoc[0] - 20 - i * 30)} ${r2(pLoc[1] + 30 + i * 16)}L${r2(pLoc[0] - 110 - i * 40)} ${r2(pLoc[1] + 30 + i * 16)}`, RED, 5, 'none', `opacity="${r2(1 - lin(t, ts, ts + .6))}"`);
      g += burst(fin[0] + 40, fin[1], tg, t, { n: 12, r0: 40, r1: 130, c: RED, w: 8 });
      g += burst(330, 1112, ttl + .08, t, { n: 10, r0: 30, r1: 100, c: INK, w: 6 });
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 3. re-hook: three different panels, a big "?"
    const A3 = [265, 700], B3 = [790, 640], C3 = [560, 1030];
    if (t > L[3] - .1 && t < L[4] + .4) {
      const tq = S('respuesta'), td = S('depende'), tp = S('panel', 2), xo = exitOf(t, L[5]);
      const sw = io(lin(t, L[4] - .1, L[4] + .4)); // into the split of line 5
      let g = '';
      const pa = back(lin(t, td - .1, td + .2)), pb = back(lin(t, td + .1, td + .4)), pc = back(lin(t, td + .3, td + .6));
      if (pa > 0) g += about(panel(A3[0], A3[1], 380, 300, { sr: 13 }), A3[0], A3[1], { s: Math.max(.01, pa), o: 1 - sw });
      if (pb > 0) g += about(fairing(B3[0], B3[1], .95), B3[0], B3[1], { s: Math.max(.01, pb), o: 1 - sw });
      if (pc > 0) g += about(strip(C3[0], C3[1], 1.05), C3[0], C3[1], { s: Math.max(.01, pc), o: 1 - sw });
      const hl = lin(t, tp - .1, tp + .9);
      if (hl > 0 && hl < 1) { const k = Math.floor(hl * 3), c = [A3, B3, C3][k], r = [250, 270, 260][k]; g += circle(c[0], c[1], r, 'none', RED, 7).replace('/>', ` stroke-dasharray="18 14" opacity="${r2(1 - sw)}"/>`); }
      const q = back(lin(t, tq - .05, tq + .2)) * (1 - lin(t, L[4] - .2, L[4] + .1));
      if (q > 0) g += G(tx('?', 'title', 300, RED, 0, 100, 'middle'), { x: 540, y: 470, s: q * (1 + .05 * Math.sin(t * 8)), r: 6 * Math.sin(t * 4) });
      s += g;
    }
    // 4. structure vs cover
    if (t > L[4] - .1 && t < L[5] + .35) {
      const xo = exitOf(t, L[5]), e = io(lin(t, L[4] - .1, L[4] + .4));
      const te = S('estructura'), tc = S('cubren'), tf = S('forma');
      let g = '';
      // left: panel on frames and stringers (x-ray), load arrows
      const LC = [300, 750];
      let left = '';
      const xr = lin(t, te - .3, te + .2);
      left += panel(LC[0], LC[1], 400, 330, { sr: 14, fo: 1 - .75 * xr });
      if (xr > 0) {
        let fr = '';
        for (const x of [LC[0] - 120, LC[0], LC[0] + 120]) fr += P(`M${x} ${LC[1] - 215}L${x} ${LC[1] + 215}`, RED, 16);
        for (const y of [LC[1] - 80, LC[1] + 80]) fr += P(`M${LC[0] - 235} ${y}L${LC[0] + 235} ${y}`, RED, 12);
        left = `<g opacity="${r2(xr)}">${fr}</g>` + left;
        const ar = lin(t, te + .05, te + .45);
        for (const [x1, y1, x2, y2] of [[LC[0] - 270, LC[1], LC[0] - 215, LC[1]], [LC[0] + 270, LC[1], LC[0] + 215, LC[1]]]) left += arrow(x1 + (x1 < x2 ? -40 : 40) * (1 - ar), y1, x2, y2, ar, RED, 10);
        const lb = back(lin(t, te, te + .25));
        if (lb > 0) left += G(tx('ESTRUCTURA', 'title', 64, RED, 0, 0, 'middle'), { x: LC[0], y: LC[1] + 280, s: lb });
      }
      g += G(left, { x: -260 * (1 - e) });
      // right: fairing that only covers and shapes the air
      const RC = [785, 700];
      const rin = out(lin(t, tc - .35, tc + .05));
      if (rin > 0) {
        let right = fairing(RC[0], RC[1] + 40, .9);
        const fl = lin(t, tf - .2, tf + 1.2);
        if (fl > 0) for (let i = 0; i < 3; i++) {
          const ph = ((t - tf) * .9 + i * .33) % 1, yy = RC[1] - 70 - i * 40;
          const path = [[RC[0] - 230, yy + 50], [RC[0] - 120, yy + 4 - i * 4], [RC[0], yy - 26 - i * 6], [RC[0] + 150, yy - 10], [RC[0] + 250, yy + 40]];
          right += drawPoly(path, clamp(fl * 1.4), SKY, 8) + (ph > 0 ? circle(mix(RC[0] - 230, RC[0] + 250, ph), yy + 30 - 60 * Math.sin(ph * Math.PI) - i * 4, 8, SKY, INK, 3) : '');
        }
        const lb = back(lin(t, tc, tc + .25));
        if (lb > 0) right += G(tx('CUBIERTA', 'title', 64, INK, 0, 0, 'middle'), { x: RC[0], y: RC[1] + 200, s: lb });
        g += G(right, { x: 300 * (1 - rin), o: rin });
      }
      s += G(g, { x: xo.x, o: xo.o });
    }
    // 5–8. the aircraft manual: screw map and NI UNO | ALGUNO; then it shrinks to the corner
    const BAR = [190, 740, 1010];
    if (t > L[5] - .05) {
      const tIn = L[5] - .05, tOpen = S('dice') - .1, tBar = S('manual');
      const enter = out(lin(t, tIn, tIn + .35)), open = lin(t, tOpen - .05, tOpen + .3);
      const c = io(lin(t, L[6] - .05, L[6] + .3));
      let m = '';
      if (open < .5) {
        const fold = 1 - io(open * 2);
        m += `<g transform="translate(${r2(mix(-400, 400, enter))} 770) rotate(${r2(mix(-14, -3, enter))}) translate(-230 0) scale(${r2(Math.max(.02, fold))} 1) translate(230 0)">${lib.bookCover(tx, 'MANUAL', 'DEL AVIÓN')}</g>`;
      } else {
        const u = out((open - .5) * 2);
        let sp = lib.bookSpread();
        sp += panel(320, 760, 300, 220, { sr: 10, miss: [1] });
        sp += circle(320 - 150 + 20 + (300 - 40) / 4, 760 - 110 + 20, 20, 'none', RED, 5);
        sp += P('M600 860L900 860M600 900L840 900M600 940L880 940', LIGHT, 7);
        const qm = 1 - lin(t, S('admite') - .1, S('admite') + .2);
        if (qm > 0) sp += G(tx('?', 'title', 120, RED, 0, 40, 'middle'), { x: 870, y: 740, o: qm });
        m += G(G(sp, { x: 540 * (1 - mix(.7, 1, u)), y: 766 * (1 - mix(.7, 1, u)), s: mix(.7, 1, u), o: u }), { x: -20, y: 130, s: .74 });
        const b = out(lin(t, tBar - .05, tBar + .4));
        m += lib.limitsBar(tx, BAR[0], BAR[1], BAR[2], ['NI UNO', 'ALGUNO'], b, { colors: [RED, WHITE], hatch: [false, false], labelP: lin(t, tBar + .15, tBar + .55), labelColors: [RED, INK] });
        const mIn = lin(t, tBar + .3, tBar + .5);
        if (mIn > 0) {
          const c0 = BAR[0] + (BAR[1] - BAR[0]) * .25, c1 = BAR[0] + (BAR[1] - BAR[0]) * .75;
          let mx = mix(BAR[0] + 40, BAR[1] - 40, .5 + .45 * Math.sin((t - tBar) * 3) * (1 - lin(t, L[6], L[6] + .2)));
          mx = mix(mx, c0, io(lin(t, S('ni') - .1, S('ni') + .3)));
          mx = mix(mx, c1, io(lin(t, S('alguno') - .1, S('alguno') + .3)));
          m += G(P('M0 -6L-20 28L20 28Z', INK, 5, RED) + rect(-34, 46, 68, 52, WHITE, INK, 5, 8) + (t < S('ni') ? tx('?', 'title', 46, RED, 0, 90, 'middle') : screw(0, 72, 13)), { x: mx, y: BAR[2] + 30, o: mIn });
          const xx = lin(t, S('despega', 2) - .1, S('despega', 2) + .2);
          if (xx > 0) m += cross(c0, BAR[2] - 150, 110, xx, RED, 22);
          const ck = lin(t, S('despega', 3) - .1, S('despega', 3) + .2);
          if (ck > 0) m += check(c1, BAR[2] - 150, 130, ck, RED, 22);
        }
      }
      s += `<g transform="translate(${r2(mix(0, -4, c))} ${r2(mix(0, 72, c))}) scale(${r2(mix(1, .55, c))})">${m}</g>`;
    }
    // 6. 1/2 — the manual allows none: it stays on chocks until the screw is in
    if (t > L[6] - .05 && t < L[7] + .35) {
      const e = out(lin(t, L[6] - .05, L[6] + .3)), xo = exitOf(t, L[7]);
      const tn = S('despega', 2), tp = S('ponerlo');
      let g = '';
      const px = 480, py = 1092, pIn = out(lin(t, L[6] - .05, L[6] + .35));
      if (t < L[7]) s += P('M60 1100L1020 1100', LIGHT, 7) + G(lib.plane(), { x: px + 700 * (1 - pIn), y: py, s: 1.15 });
      const ar = lin(t, tn - .15, tn + .15);
      if (ar > 0) g += arrow(px - 60, py - 220, px + 40, py - 450, ar, GRAY, 10) + cross(px - 10, py - 335, 130, lin(t, tn, tn + .25), RED, 22);
      const ch = back(lin(t, tn - .05, tn + .2));
      if (ch > 0) for (const wx of [-26 - 20, -26 + 20, 150 - 18, 150 + 18]) g += G(chock(), { x: px + wx * 1.15, y: py - 8, s: ch });
      // close-up: the screwdriver drives the new screw into the hole
      const mg = lin(t, L[6] + .1, L[6] + .45);
      if (mg > 0) {
        const dr = lin(t, tp - .35, tp + .25), spin = 900 * dr;
        let inner = rect(-200, -200, 400, 400, PANEL, 'none', 0, 0) + P('M-200 -60L200 -60', LINE, 5);
        inner += screw(-90, 40, 30) + screw(90, 40, 30);
        inner += dr < .55 ? hole(0, 40, 30) : '';
        if (dr > 0) {
          const sy = mix(-120, 40, io(clamp(dr * 1.4)));
          inner += about(screw(0, sy, 30), 0, sy, { r: spin });
          inner += G(driver(), { x: 0, y: sy - 4, r: 0 });
        }
        const ok = lin(t, tp + .2, tp + .45);
        if (ok > 0) inner += check(40, -100, 110, ok, RED, 18);
        g += magnifier(790, 530, 175, inner, mg, null);
      }
      s += G(g, { o: e * (1 - lin(t, L[7] - .05, L[7] + .25)) });
    }
    // 7–8. 2/2 — the manual allows one gap, never two in a row: it takes off
    if (t > L[7] - .05) {
      const e = out(lin(t, L[7] - .05, L[7] + .3)), ta = S('alguno'), td = S('dos'), tD = S('despega', 3);
      let g = '';
      // a row of screws along the panel edge, one gap
      const sx0 = 510, sy = 520, n = 5, gap = 2, SP = 112, rowOut = lin(t, tD + .4, tD + 1);
      let row = rect(sx0 - 60, sy - 64, SP * (n - 1) + 120, 128, PANEL, INK, 8, 22);
      for (let i = 0; i < n; i++) { const x = sx0 + i * SP; row += i === gap ? hole(x, sy, 28) : screw(x, sy, 28); }
      const gr = lin(t, ta - .05, ta + .3);
      if (gr > 0) row += drawPoly(arc(sx0 + gap * SP, sy, 46, -90, 270, 40), gr, RED, 7);
      for (const i of [gap - 1, gap + 1]) { const k = back(lin(t, td - .1 + (i > gap ? .12 : 0), td + .15 + (i > gap ? .12 : 0))); if (k > 0) row += G(check(0, 0, 60, 1, RED, 12), { x: sx0 + i * SP, y: sy + 110, s: k }); }
      g += G(row, { x: 0, y: -60 * io(rowOut), s: 1, o: e * (1 - .8 * rowOut) });
      // the plane rolls and takes off
      g += P('M60 1100L1020 1100', LIGHT, 7);
      const roll = out(lin(t, L[7] + .1, tD)), up = inn(lin(t, tD - .1, tD + 1.6));
      const x = mix(480, 560, roll) + 400 * up, y = 1092 - 400 * up;
      if (up > 0 && up < 1) for (let i = 0; i < 3; i++) g += P(`M${r2(x - 280 - i * 40)} ${r2(y - 40 - i * 28)}L${r2(x - 400 - i * 60)} ${r2(y + 10 - i * 28)}`, LIGHT, 7, 'none', `opacity="${r2(.9 - i * .25)}"`);
      g += G(lib.plane(), { x, y, s: 1.15, r: -20 * clamp(up * 3) });
      g += burst(x, y - 60, tD + .05, t, { n: 12, r0: 140, r1: 230, c: RED, w: 9 });
      if (t > tD) for (const [sx, sy2, d] of [[240, 860, 0], [980, 420, .14], [600, 980, .28], [380, 760, .42]]) { const k = lin(t, tD + d, tD + d + .3); if (k > 0) g += star(sx, sy2, 28 * back(k) * (1 + .2 * Math.sin((t - tD) * 7)), 1); }
      const sh = lin(t, S('Sigue') - .1, S('Sigue') + .9);
      if (sh > 0 && sh < 1) g += `<path d="M${r2(mix(-100, 1000, sh))} 680L${r2(mix(-100, 1000, sh) + 50)} 680L${r2(mix(-100, 1000, sh) + 110)} 540L${r2(mix(-100, 1000, sh) + 60)} 540Z" fill="#FFFFFF" opacity=".8"/>`;
      s += g;
    }
    return s;
  }

  return {
    titles: [
      { time: 0, parts: [['¿DESPEGA?', 'ink']] },
      { at: 'Es', offset: -.15, parts: [['UNA TAPA', 'ink'], ['DE ACCESO', 'red']] },
      { at: 'Si', offset: -.15, parts: [['SI SE', 'ink'], ['SUELTA…', 'red']] },
      { at: 'Pero', offset: -.15, parts: [['OJO', 'red']] },
      { at: 'Unos', offset: -.15, parts: [['NO TODOS', 'ink'], ['SON IGUALES', 'red']] },
      { at: 'técnico', offset: -.2, parts: [['EL MANUAL', 'ink'], ['DECIDE', 'red']] },
      { at: 'despega', n: 2, offset: -.1, parts: [['EN', 'ink'], ['TIERRA', 'red']] },
      { at: 'despega', n: 3, offset: -.05, parts: [['DESPEGA', 'red']] },
      { at: 'Sigue', offset: -.1, parts: [['MAÑANA,', 'ink'], ['OTRO DATO', 'red']] }
    ],
    keys: ['tornillo', 'dentro', 'suelta', { at: 'panel', n: 2 }, 'estructura', 'manual', 'ponerlo', { at: 'despega', n: 3 }],
    punch: ['tornillo', 'suelta', 'golpear', 'Pero', 'estructura', { at: 'despega', n: 2 }, { at: 'despega', n: 3 }],
    gestures: [
      { at: 'tornillo', kind: 'wow' }, { at: 'golpear', kind: 'stop' }, { at: 'Pero', kind: 'up' },
      { at: 'mira', kind: 'point' }, { at: 'despega', n: 2, kind: 'stop' }, { at: 'despega', n: 3, kind: 'up' }, { at: 'Sigue', kind: 'palms' }
    ],
    counter: [{ at: 'su', n: 2, label: '1/2' }, { at: 'admite', n: 2, label: '2/2' }],
    moves: [
      { at: 'técnico', offset: -.35, to: { x: 920, y: 1180, s: .72, pose: 'stand' } },
      { at: 'su', n: 2, offset: -.3, to: 'corner' }
    ],
    sfx: [
      { time: 0, sound: 'metal-click', gain: -12 }, { time: .05, sound: 'whoosh-short', gain: -16 }, { time: .6, sound: 'tick', gain: -18 },
      { at: 'tornillo', offset: -.05, sound: 'pop', gain: -12 }, { at: 'Despega', sound: 'pop2', gain: -14 },
      { at: 'revisar', offset: -.1, sound: 'metal-latch', gain: -13 }, { at: 'dentro', sound: 'switch', gain: -16 },
      { at: 'muchos', offset: -.2, sound: 'metal-click', gain: -14 }, { at: 'tornillos', sound: 'tick', gain: -16 }, { at: 'tornillos', offset: .25, sound: 'tick2', gain: -16 }, { at: 'tornillos', offset: .5, sound: 'tick3', gain: -16 },
      { at: 'Si', offset: -.1, sound: 'air-long', gain: -15 }, { at: 'suelta', sound: 'crack', gain: -13 }, { at: 'suelta', offset: .1, sound: 'whoosh', gain: -14 },
      { at: 'golpear', sound: 'metal-hit', gain: -11 }, { at: 'caer', sound: 'whoosh-drop', gain: -15 }, { at: 'tierra', offset: .08, sound: 'thud', gain: -10 },
      { at: 'Pero', offset: -.12, sound: 'whoosh-drop', gain: -12 }, { at: 'respuesta', sound: 'pop', gain: -12 },
      { at: 'depende', sound: 'pop2', gain: -16 }, { at: 'depende', offset: .2, sound: 'pop2', gain: -16 }, { at: 'depende', offset: .4, sound: 'pop2', gain: -16 }, { at: 'panel', n: 2, sound: 'tick', gain: -16 },
      { at: 'Unos', offset: -.1, sound: 'whoosh-soft', gain: -15 }, { at: 'estructura', sound: 'metal-heavy', gain: -14 }, { at: 'cubren', sound: 'whoosh-short', gain: -15 }, { at: 'forma', sound: 'air-short', gain: -15 },
      { at: 'técnico', sound: 'step1', gain: -19 }, { at: 'técnico', offset: .3, sound: 'step2', gain: -19 }, { at: 'técnico', offset: .05, sound: 'book-place', gain: -12 },
      { at: 'dice', sound: 'book-open', gain: -10 }, { at: 'dice', offset: .15, sound: 'page-flip', gain: -14 }, { at: 'manual', sound: 'tick3', gain: -14 },
      { at: 'su', n: 2, sound: 'click', gain: -14 }, { at: 'ni', sound: 'tick', gain: -15 }, { at: 'despega', n: 2, sound: 'error', gain: -14 }, { at: 'despega', n: 2, offset: .15, sound: 'metal-heavy', gain: -16 },
      { at: 'ponerlo', offset: -.3, sound: 'rub1', gain: -18 }, { at: 'ponerlo', sound: 'metal-click', gain: -12 }, { at: 'ponerlo', offset: .25, sound: 'confirm2', gain: -15 },
      { at: 'admite', n: 2, sound: 'click', gain: -14 }, { at: 'alguno', sound: 'tick', gain: -15 }, { at: 'dos', sound: 'tick2', gain: -16 }, { at: 'seguidos', sound: 'tick3', gain: -16 },
      { at: 'despega', n: 3, offset: -.15, sound: 'air-long', gain: -12 }, { at: 'despega', n: 3, sound: 'confirm', gain: -12 },
      { at: 'Sigue', sound: 'sparkle', gain: -15 }
    ],
    tail: .7,
    scene
  };
};
