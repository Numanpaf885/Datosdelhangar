'use strict';
/* "¿Puede un avión caer por falta de grasa?" — Alaska Airlines 261 (MD-83, 2000), NTSB AAR-02/01.
 * Relay: a T-tail jet in cruise, a crossed-out grease drop and a big red "?" →
 * tail close-up (cutaway): a long screw turns inside a fixed nut →
 * it moves the stabilizer; then the whole plane: nose up, nose down →
 * thread cross-section: the grease disappears, the nut's teeth wear thin →
 * re-hook (LA TRAMPA): one nut, the dashed backup slot is empty (✗) →
 * the MD-83 in 2000: magnifier on the tail shows the dry, worn thread →
 * two timelines (grease, checks) whose marks spread apart →
 * payoff: in cruise the teeth strip (magnifier), the stabilizer flips and the nose drops into a dive →
 * a calm sea and 88 quiet grey figures. No wreckage, no fire. */
module.exports = ({ lib, words, tx }) => {
  const S = (q, n) => words.start(q, n), E = (q, n) => words.end(q, n);
  const { G, about, P, pts, circle, rect, lin, out, inn, io, back, clamp, mix, polar, drawPoly, arc, check, cross, star, burst, r2, hash, magnifier, arrow } = lib;
  const { INK, RED, WHITE, GRAY, LIGHT, DARK, SKY, SHADE, LINE } = lib;
  const STEELC = '#C9CDD2', BRONZE = '#D29A5C', BRONZE2 = '#B47A40', GREASE = '#E0A93B', SEA = '#9FB3C8', SEA2 = '#7E98B4';
  const L = Array.from({ length: 10 }, (_, i) => words.list.find(w => w.line === i).start);
  const exitOf = (t, a) => { const u = lin(t, a - .08, a + .3); return { x: -1100 * inn(u), o: 1 - u }; };

  /* ---------------- drawings ---------------- */
  // stabilizer airfoil: pivot (rear spar) at origin, leading edge to the right at +len, thin trailing edge at -tr
  const stab = (len, tr, th, c = INK, w = 8, fill = WHITE) => P(`M${-tr} 0L${r2(len * .72)} ${-th}Q${len} ${-th} ${len} 0Q${len} ${r2(th * .8)} ${r2(len * .72)} ${r2(th * .8)}Z`, c, w, fill);
  // T-tail jet (rear engines), side view, nose right; origin = fuselage centre. th = stabilizer angle (deg, − = leading edge up)
  function jet({ th = 0, hi = 0 } = {}) {
    let s = P('M-300 -30L-352 -190L-302 -190L-212 -34Z', INK, 7, WHITE);
    s += G(stab(140, 40, 11, hi > 0 ? RED : INK, 7, hi > 0 ? '#F6D2CE' : WHITE), { x: -330, y: -194, r: th });
    s += P('M-340 -6Q-330 -30 -280 -36L230 -36Q300 -36 330 -12Q345 0 330 12Q300 34 230 36L-250 36Q-320 30 -340 -6Z', INK, 8, WHITE);
    s += P('M255 -28Q290 -28 312 -10L268 -10Z', INK, 4, SKY);
    for (let x = -190; x <= 210; x += 32) s += `<circle cx="${x}" cy="-12" r="6" fill="${SKY}" stroke="${INK}" stroke-width="3"/>`;
    s += P('M-40 20L-150 74L-108 76L44 22Z', INK, 7, '#E7E1D8');
    s += P('M-198 -40L-172 -26', INK, 6) + P('M-270 -52Q-270 -72 -240 -72L-150 -72Q-128 -72 -128 -56Q-128 -40 -150 -40L-240 -40Q-270 -40 -270 -52Z', INK, 6, WHITE);
    s += P('M-270 -60L-270 -44', DARK, 8);
    return s;
  }
  function cloud(x, y, s = 1) {
    const cs = [[0, 0, 46], [-50, 12, 34], [52, 10, 36], [20, -26, 34]];
    let o = cs.map(([a, b, r]) => circle(a, b, r + 4, WHITE, INK, 8)).join('') + cs.map(([a, b, r]) => circle(a, b, r, WHITE, 'none', 0)).join('');
    o += rect(-84, 12, 172, 34, WHITE, 'none', 0, 0) + P('M-84 46L88 46', INK, 8);
    return G(o, { x, y, s });
  }
  function clouds(t, speed = 260, yrise = 0) {
    let s = '';
    [[200, 420, .8], [760, 360, .7], [520, 1000, .9], [980, 820, .6], [90, 860, .75]].forEach(([x, y, k], i) => {
      const xx = ((x - t * speed * k) % 1300 + 1300) % 1300 - 130, yy = ((y - yrise * k - 300) % 900 + 900) % 900 + 300;
      s += cloud(xx, yy, k);
    });
    return s;
  }
  // threaded rod (vertical), centre x, from y0 to y1; phase scrolls the threads
  function screw(x, y0, y1, phase = 0, { dry = 0 } = {}) {
    const w = 24, id = 'scr' + Math.round(x) + Math.round(y1);
    let s = rect(x - w, y0, 2 * w, y1 - y0, STEELC, INK, 7, 8);
    let h = ''; const p = 22, off = ((phase % p) + p) % p;
    for (let y = y0 - p + off; y < y1 + p; y += p) h += `M${x - w} ${r2(y + 9)}L${x + w} ${r2(y)}`;
    s += `<defs><clipPath id="${id}"><rect x="${x - w}" y="${r2(y0)}" width="${2 * w}" height="${r2(y1 - y0)}"/></clipPath></defs><g clip-path="url(#${id})">` + P(h, dry > 0 ? '#8B6B4A' : GRAY, 5) + '</g>';
    return s;
  }
  function nut(x, y, { flash = 0 } = {}) {
    let s = rect(x - 78, y - 50, 156, 100, BRONZE, INK, 8, 10);
    s += P(`M${x - 60} ${y - 26}H${x + 60}M${x - 60} ${y}H${x + 60}M${x - 60} ${y + 26}H${x + 60}`, BRONZE2, 5);
    if (flash > 0) s += `<rect x="${x - 90}" y="${y - 62}" width="180" height="124" rx="14" fill="none" stroke="${RED}" stroke-width="10" opacity="${r2(flash)}"/>`;
    return s;
  }
  // acme thread cross-section around (0,0): screw core + teeth, nut on both sides with teeth between
  function section({ wear = 0, grease = 1, strip = 0, t = 0, dust = 0, n = 6 } = {}) {
    const P0 = -n * 32, pitch = 64;
    let s = '';
    for (const k of [-1, 1]) { // nut blocks
      s += P(`M${k * 86} ${P0 - 20}L${k * 232} ${P0 - 20}L${k * 232} ${-P0 + 20}L${k * 86} ${-P0 + 20}Z`, INK, 8, BRONZE);
      for (let i = 0; i < n; i++) { // nut teeth (worn / stripped)
        const yc = P0 + i * pitch + 54, d = clamp(strip * 1.6 - i * .12), tip = mix(50, 80, wear), hh = mix(9, 3, wear), rh = mix(22, 14, wear);
        const tooth = P(pts([[k * 88, yc - rh], [k * tip, yc - hh], [k * tip, yc + hh], [k * 88, yc + rh]]) + 'Z', INK, 5, BRONZE);
        s += d <= 0 ? tooth : G(tooth, { x: k * 40 * d, y: 260 * d * d, r: k * 90 * d, o: 1 - d });
      }
      let h = ''; for (let y = P0; y < -P0; y += 36) h += `M${k * 120} ${y}L${k * 200} ${y + 26}`;
      s += P(h, BRONZE2, 4);
    }
    s += rect(-46, P0 - 40, 92, -2 * P0 + 80, STEELC, INK, 7, 6);
    for (const k of [-1, 1]) for (let i = 0; i < n + 1; i++) {
      const y0 = P0 - 22 + i * pitch;
      s += P(pts([[k * 44, y0], [k * 80, y0 + 14], [k * 80, y0 + 30], [k * 44, y0 + 44]]), INK, 5, STEELC);
    }
    if (grease > 0) for (const k of [-1, 1]) for (let i = 0; i < n; i++) { const yc = P0 + i * pitch + 54; s += `<ellipse cx="${k * 70}" cy="${yc - 15}" rx="${r2(12 * grease)}" ry="${r2(9 * grease)}" fill="${GREASE}" opacity="${r2(grease)}"/><ellipse cx="${k * 68}" cy="${yc + 16}" rx="${r2(10 * grease)}" ry="${r2(8 * grease)}" fill="${GREASE}" opacity="${r2(grease)}"/>`; }
    if (dust > 0) for (let i = 0; i < 14; i++) { const ph = (t * .8 + hash(i)) % 1, k = i % 2 ? 1 : -1; s += `<circle cx="${r2(k * (66 + 20 * hash(i + 3)))}" cy="${r2(P0 + 40 + (-2 * P0 - 40) * ph)}" r="${r2(4 + 3 * hash(i + 5))}" fill="${DARK}" opacity="${r2(dust * (1 - ph))}"/>`; }
    return s;
  }
  function drop(c = GREASE) { return P('M0 -40Q28 -6 28 10Q28 38 0 38Q-28 38 -28 10Q-28 -6 0 -40Z', INK, 7, c) + P('M-12 6Q-12 22 0 26', '#FFFFFF', 5); }
  function lens() { return circle(0, 0, 24, WHITE, INK, 7) + P('M17 17L36 36', INK, 10); }
  function waves(y, t, amp = 12) {
    const ps = []; for (let x = 30; x <= 1050; x += 20) ps.push([x, y + amp * Math.sin(x / 70 + t * 2.2)]);
    return P(pts(ps) + 'L1050 1200L30 1200Z', 'none', 0, SEA) + P(pts(ps), INK, 7) + P(pts(ps.map(([x, yy]) => [x, yy + 60 + .6 * amp * Math.sin(x / 50 - t * 1.7)])), SEA2, 5);
  }
  function person(x, y, c = GRAY) { return circle(x, y - 26, 11, WHITE, c, 5) + P(`M${x} ${y - 14}L${x} ${y + 10}M${x - 12} ${y - 4}L${x + 12} ${y - 4}M${x} ${y + 10}L${x - 9} ${y + 24}M${x} ${y + 10}L${x + 9} ${y + 24}`, c, 5); }

  /* ---------------- scene ---------------- */
  function scene(t) {
    let s = '';
    // 0. hook: the jet in cruise, a crossed-out grease drop, a big "?"
    if (t < L[1] + .35) {
      const xo = exitOf(t, L[1]), tg = S('grasa'), tf = S('falta');
      let g = clouds(t + 3, 220);
      const ring = lin(t, tg - .1, tg + .25);
      g += G(jet({ hi: ring }), { x: 545, y: 640 + 10 * Math.sin(t * 2.4), s: 1.25, r: -1 + .6 * Math.sin(t * 1.3) });
      if (ring > 0) g += drawPoly(arc(140, 400, 115, -90, 270, 50), ring, RED, 9, 'stroke-dasharray="16 12"');
      const dp = back(lin(t, .02, .3)), sl = lin(t, tf - .05, tf + .25);
      g += G(drop() + circle(0, 0, 80, 'none', RED, 12).replace('fill="none"', 'fill="none" opacity="' + r2(sl) + '"') + drawPoly([[-56, -56], [56, 56]], sl, RED, 14), { x: 260, y: 960, s: 1.25 * Math.max(.01, dp) });
      const q = back(lin(t, .08, .35));
      g += G(tx('?', 'title', 280, RED, 0, 100, 'middle'), { x: 820, y: 900, s: Math.max(.01, q) * (1 + .05 * Math.sin(t * 7)), r: 6 * Math.sin(t * 4) });
      s += G(g, { x: xo.x, o: xo.o });
    }
    // 1–2. tail close-up: the screw turns in the nut and moves the stabilizer; then the whole plane pitches
    const PV = [240, 560], ATT = 320;
    const thetaAt = t => {
      const a = -4 * io(lin(t, S('gira') - .1, S('tuerca') + .2));
      const m = lin(t, S('mueve') - .1, S('así') - .1);
      return a + (m > 0 && m < 1 ? -8 * Math.sin(m * 2 * Math.PI) : 0);
    };
    if (t > L[1] - .15 && t < S('así') + .35) {
      const xo = exitOf(t, S('así')), e = out(lin(t, L[1] - .15, L[1] + .35));
      const th = thetaAt(t), A = [PV[0] + ATT * Math.cos(th * Math.PI / 180), PV[1] + 20 + ATT * Math.sin(th * Math.PI / 180)];
      let g = P('M60 1200L200 600L640 600L820 1200Z', INK, 10, WHITE);
      g += rect(468, 612, 184, 470, '#EFEAE3', INK, 5, 10).replace('/>', ' stroke-dasharray="16 10"/>');
      g += P('M470 880L408 880M650 880L700 880', INK, 10);
      g += screw(560, A[1], A[1] + 440, (A[1] - 600) * 1.2 + 0);
      const tq = S('tuerca'), np = 1 + .12 * back(lin(t, tq - .08, tq + .2)) - .12 * lin(t, tq + .2, tq + .5);
      g += about(nut(560, 880, { flash: lin(t, tq - .1, tq + .15) * (1 - lin(t, tq + .6, tq + 1)) }), 560, 880, { s: np });
      const hi = lin(t, S('estabilizador') - .15, S('estabilizador') + .15);
      g += circle(PV[0], PV[1], 16, DARK, INK, 6) + P(`M${PV[0]} ${PV[1] + 10}L${PV[0]} 604`, INK, 10);
      g += G(stab(600, 190, 46, hi > 0 ? RED : INK, 10, hi > 0 ? '#F6D2CE' : WHITE), { x: PV[0], y: PV[1], r: th });
      g += circle(A[0], A[1], 14, DARK, INK, 6);
      const ga = lin(t, S('gira') - .15, S('gira') + .3);
      if (ga > 0) { const ps = arc(560, A[1] + 200, 70, 200, 200 + 300 * ga, 30).map(([x, y]) => [x, A[1] + 200 + (y - A[1] - 200) * .3]); g += drawPoly(ps, 1, RED, 9); if (ga > .9) g += arrow(ps[ps.length - 2][0], ps[ps.length - 2][1], ps[ps.length - 1][0], ps[ps.length - 1][1], 1, RED, 9); }
      const ar = lin(t, S('mueve') - .1, S('mueve') + .3);
      if (ar > 0) g += G(arrow(880, 600, 880, 470, ar, RED, 12) + arrow(880, 640, 880, 770, ar, RED, 12), { o: 1 - lin(t, S('así') - .3, S('así')) });
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    if (t > S('así') - .15 && t < L[3] + .35) {
      const xo = exitOf(t, L[3]), e = out(lin(t, S('así') - .15, S('así') + .3)), tsu = S('sube'), tba = S('baja');
      const pitch = -11 * io(lin(t, tsu - .2, tsu + .2)) + 22 * io(lin(t, tba - .2, tba + .25)) - 11 * io(lin(t, tba + .45, tba + .8));
      let g = clouds(t, 200);
      g += G(jet({ th: -pitch * .5 }), { x: 500, y: 760, s: 1.2, r: pitch });
      const au = lin(t, tsu - .1, tsu + .2), ad = lin(t, tba - .1, tba + .2);
      if (au > 0) g += G(arrow(985, 660, 985, 500, au, RED, 14), { o: 1 - lin(t, tba - .2, tba) });
      if (ad > 0) g += arrow(985, 860, 985, 1020, ad, RED, 14);
      const lb = back(lin(t, S('morro') - .1, S('morro') + .2));
      if (lb > 0) g += G(tx('MORRO', 'title', 70, INK, 0, 0, 'middle'), { x: 830, y: 520, s: lb });
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 3. without grease the nut's thread wears
    if (t > L[3] - .15 && t < L[4] + .35) {
      const xo = exitOf(t, L[4]), e = out(lin(t, L[3] - .15, L[3] + .3)), tgr = S('grasa', 2), tga = S('gasta');
      const grease = 1 - lin(t, tgr - .1, tgr + .4), wear = io(lin(t, tga - .35, tga + .6));
      let g = G(section({ wear, grease, t, dust: lin(t, tga - .3, tga) * (1 - lin(t, L[4] - .2, L[4])) }), { x: 380, y: 770, s: 1.2 });
      const gl = back(lin(t, L[3] - .05, L[3] + .25));
      if (gl > 0) { g += G(tx('GRASA', 'title', 64, '#B07A1E', 0, 0, 'start'), { x: 700, y: 520, s: gl }) + G(arrow(760, 545, 485, 655, gl, '#B07A1E', 8), { o: grease }); }
      g += drawPoly([[690, 506], [880, 478]], lin(t, tgr, tgr + .25), RED, 12);
      const sg = back(lin(t, tga - .05, tga + .2));
      if (sg > 0) g += G(tx('SE GASTA', 'title', 80, RED, 0, 0, 'middle'), { x: 830, y: 860, s: sg, r: -3 });
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 4. re-hook: one nut, and no backup if its thread fails
    if (t > L[4] - .15 && t < L[5] + .35) {
      const xo = exitOf(t, L[5]), e = out(lin(t, L[4] - .15, L[4] + .3)), tf = S('fallaba'), tr = S('respaldo'), tn = S('no');
      let g = screw(330, 340, 1150, 0);
      const fl = lin(t, tf - .1, tf + .1) * (.6 + .4 * Math.sin((t - tf) * 18));
      g += nut(330, 590, { flash: t > tf - .1 ? Math.abs(fl) : 0 });
      const bx = lin(t, S('trampa') - .2, S('trampa') + .3);
      if (bx > 0) g += drawPoly([[240, 830], [420, 830], [420, 950], [240, 950], [240, 830]], bx, INK, 6, 'stroke-dasharray="16 12"');
      const lb = back(lin(t, tn - .1, tn + .2));
      if (lb > 0) g += G(tx('RESPALDO', 'title', 56, INK, 0, 0, 'start'), { x: 450, y: 912, s: lb });
      const qx = back(lin(t, S('trampa') + .1, S('trampa') + .4)) * (1 - lin(t, tr - .2, tr));
      if (qx > 0) g += G(tx('?', 'title', 110, RED, 0, 40, 'middle'), { x: 330, y: 890, s: qx });
      const cx = lin(t, tr - .08, tr + .25);
      if (cx > 0) g += cross(330, 890, 150, cx);
      g += burst(330, 590, tf, t, { n: 10, r0: 110, r1: 170, c: RED, w: 8 });
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 5. the MD-83 in 2000: the screw is dry
    if (t > L[5] - .15 && t < L[6] + .35) {
      const xo = exitOf(t, L[6]), e = out(lin(t, L[5] - .15, L[5] + .35)), tm = S('MD-83'), tfa = S('faltaba');
      let g = clouds(t, 220);
      const pin = out(lin(t, L[5] - .15, tm + .1));
      g += G(jet({ hi: lin(t, tfa - .2, tfa) }), { x: mix(1500, 600, pin), y: 600 + 8 * Math.sin(t * 2.4), s: 1.3 });
      const mg = lin(t, tfa - .15, tfa + .25);
      if (mg > 0) g += magnifier(330, 960, 175, G(section({ wear: .55, grease: 0, n: 5 }), { s: .95 }) + `<circle cx="0" cy="0" r="170" fill="${'#8B6B4A'}" opacity=".08"/>`, mg, [600 - 330 * 1.3 + 30, 600 - 192 * 1.3]);
      const dp = lin(t, tfa + .1, tfa + .4);
      if (dp > 0) g += G(drop() + drawPoly([[-50, -50], [50, 50]], dp, RED, 13) + circle(0, 0, 70, 'none', RED, 11).replace('fill="none"', `fill="none" opacity="${r2(dp)}"`), { x: 800, y: 1000, s: back(dp) });
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 6. its greasing and its checks were spread further apart
    if (t > L[6] - .15 && t < L[7] + .35) {
      const xo = exitOf(t, L[7]), e = out(lin(t, L[6] - .15, L[6] + .3)), teg = S('engrases'), trv = S('revisiones'), tes = S('espaciado');
      const gap = mix(108, 300, io(lin(t, tes - .35, tes + .5)));
      let g = '';
      const l1 = back(lin(t, teg - .1, teg + .2)), l2 = back(lin(t, trv - .1, trv + .2));
      if (l1 > 0) g += G(tx('ENGRASES', 'title', 62, INK, 0, 0, 'start'), { x: 90, y: 520, s: l1 });
      if (l2 > 0) g += G(tx('REVISIONES', 'title', 62, INK, 0, 0, 'start'), { x: 90, y: 830, s: l2 });
      g += drawPoly([[70, 640], [1010, 640]], lin(t, teg - .2, teg + .3), LIGHT, 8) + drawPoly([[70, 950], [1010, 950]], lin(t, trv - .2, trv + .3), LIGHT, 8);
      for (let i = 0; i < 8; i++) {
        const x = 150 + i * gap;
        const p1 = back(lin(t, teg - .05 + i * .05, teg + .2 + i * .05)), p2 = back(lin(t, trv - .05 + i * .05, trv + .2 + i * .05));
        if (p1 > 0 && x < 1100) g += G(drop(), { x, y: 630, s: .85 * p1 });
        if (p2 > 0 && x < 1100) g += G(lens(), { x, y: 945, s: 1.2 * p2 });
      }
      const ag = lin(t, tes - .1, tes + .4);
      if (ag > 0) g += arrow(170, 1060, 150 + gap - 20, 1060, ag, RED, 10) + arrow(150 + gap - 20, 1060, 170, 1060, ag, RED, 10) + G(arrow(170, 730, 150 + gap - 20, 730, ag, RED, 10) + arrow(150 + gap - 20, 730, 170, 730, ag, RED, 10), { o: 1 });
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 7. payoff: in cruise the thread strips, the stabilizer flips, the nose drops into a dive
    if (t > L[7] - .15 && t < L[8] + .35) {
      const e = out(lin(t, L[7] - .15, L[7] + .3)), xo = { x: 0, o: 1 - lin(t, L[8] + .05, L[8] + .35) };
      const tro = S('rosca', 3), tce = S('cedió'), tmo = S('morro', 2), thu = S('hundió');
      const flip = out(lin(t, tce - .02, tce + .3)), nose = io(lin(t, tmo - .25, thu + .25)), dive = inn(lin(t, tmo - .1, E('hundió') + .7));
      const rise = 900 * dive;
      let g = clouds(t, 220 * (1 - dive) + 40, rise);
      if (dive > 0) for (let i = 0; i < 6; i++) { const x = 140 + i * 160, ph = ((t * 2.2 + hash(i)) % 1); g += P(`M${x} ${r2(1150 - 900 * ph)}L${x} ${r2(1150 - 900 * ph + 140)}`, LIGHT, 7, 'none', `opacity="${r2(dive * (1 - ph))}"`); }
      const px = 560 + 260 * dive, py = 640 + 520 * dive, pr = 32 * nose + 12 * dive, ps = 1.3 - .35 * nose;
      const shake = t > tce && t < tce + .5 ? 6 * Math.sin(t * 70) * (1 - lin(t, tce, tce + .5)) : 0;
      g += G(jet({ th: -16 * flip, hi: lin(t, tce - .1, tce + .1) }), { x: px + shake, y: py, s: ps, r: pr });
      const mg = lin(t, tro - .15, tro + .2) * (1 - lin(t, tmo - .2, tmo + .2));
      if (mg > 0) {
        const inner = G(section({ wear: .85, grease: 0, strip: lin(t, tce - .05, tce + .5), n: 5 }), { s: .9 });
        g += magnifier(330, 1000, 165, inner, mg, [560 - 330 * ps + 30, 640 - 192 * ps]);
        g += burst(330, 1000, tce, t, { n: 12, r0: 170, r1: 240, c: RED, w: 9 });
      }
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 8–9. the sea, ripples, and 88 quiet figures
    if (t > L[8] - .15) {
      const e = out(lin(t, L[8] - .15, L[8] + .35)), tma = S('mar'), tmu = S('murieron'), tbo = S('bordo');
      let g = waves(1010 + 40 * (1 - e), t, 10);
      for (let k = 0; k < 3; k++) { const u = lin(t, tma - .1 + k * .35, tma + 1.4 + k * .35); if (u > 0 && u < 1) g += `<ellipse cx="620" cy="1012" rx="${r2(40 + 300 * u)}" ry="${r2(8 + 50 * u)}" fill="none" stroke="${WHITE}" stroke-width="7" opacity="${r2(1 - u)}"/>`; }
      const span = Math.max(.6, tbo - tmu + .2);
      for (let k = 0; k < 88; k++) {
        const c = k % 11, r = Math.floor(k / 11), ap = lin(t, tmu - .05 + k * span / 88, tmu + .15 + k * span / 88);
        if (ap > 0) g += G(person(0, 0), { x: 190 + c * 70, y: 430 + r * 66, s: .72 * out(ap), o: ap });
      }
      s += G(g, { o: e });
    }
    return s;
  }

  return {
    titles: [
      { time: 0, parts: [['¿SIN', 'ink'], ['GRASA?', 'red']] },
      { at: 'cola', offset: -.25, parts: [['EN LA', 'ink'], ['COLA', 'red']] },
      { at: 'así', offset: -.15, parts: [['SUBE O', 'ink'], ['BAJA', 'red']] },
      { at: 'Sin', offset: -.15, parts: [['SE', 'ink'], ['GASTA', 'red']] },
      { at: 'trampa', offset: -.2, parts: [['LA', 'ink'], ['TRAMPA', 'red']] },
      { at: '2000', offset: -.2, parts: [['AÑO', 'ink'], ['2000', 'red']] },
      { at: 'engrases', offset: -.2, parts: [['MÁS', 'ink'], ['ESPACIADOS', 'red']] },
      { at: 'pleno', offset: -.2, parts: [['EN', 'ink'], ['VUELO', 'red']] },
      { at: 'cedió', offset: -.05, parts: [['LA ROSCA', 'ink'], ['CEDIÓ', 'red']] },
      { at: 'murieron', offset: -.1, parts: [['88', 'red'], ['PERSONAS', 'ink']] },
      { at: 'Sigue', offset: -.1, parts: [['MAÑANA,', 'ink'], ['OTRO DATO', 'red']] }
    ],
    keys: ['grasa', 'tuerca', 'estabilizador', 'gasta', 'respaldo', 'faltaba', 'espaciado', 'cedió', '88'],
    punch: ['grasa', 'tuerca', 'gasta', 'trampa', 'faltaba', 'espaciado', 'cedió', 'hundió'],
    gestures: [
      { at: 'grasa', kind: 'wow' }, { at: 'tuerca', kind: 'point' }, { at: 'gasta', kind: 'rub' },
      { at: 'respaldo', kind: 'stop' }, { at: 'cedió', kind: 'point' }, { at: 'Sigue', kind: 'palms' }
    ],
    moves: [
      { at: 'trampa', offset: -.4, to: { x: 860, y: 1180, s: .66, pose: 'stand' } },
      { at: 'En', n: 2, offset: -.3, to: 'corner' }
    ],
    sfx: [
      { time: 0, sound: 'air-long', gain: -18 }, { time: .05, sound: 'whoosh-soft', gain: -15 }, { time: .1, sound: 'pop', gain: -13 },
      { at: 'falta', sound: 'error', gain: -15 }, { at: 'grasa', sound: 'tick', gain: -14 },
      { at: 'En', offset: -.15, sound: 'whoosh', gain: -14 }, { at: 'gira', sound: 'switch', gain: -15 }, { at: 'tuerca', sound: 'metal-click', gain: -12 },
      { at: 'mueve', sound: 'metal-latch', gain: -15 }, { at: 'estabilizador', sound: 'tick2', gain: -15 },
      { at: 'así', offset: -.15, sound: 'whoosh-soft', gain: -15 }, { at: 'sube', sound: 'whoosh-short', gain: -16 }, { at: 'baja', sound: 'whoosh-short', gain: -16 },
      { at: 'Sin', offset: -.1, sound: 'whoosh', gain: -14 }, { at: 'grasa', n: 2, sound: 'pop2', gain: -14 }, { at: 'gasta', offset: -.2, sound: 'rub1', gain: -17 }, { at: 'gasta', sound: 'rub2', gain: -17 }, { at: 'gasta', offset: .25, sound: 'rub3', gain: -17 },
      { at: 'trampa', offset: -.15, sound: 'whoosh-drop', gain: -12 }, { at: 'fallaba', sound: 'tick3', gain: -13 }, { at: 'respaldo', sound: 'hit', gain: -12 },
      { at: 'En', n: 2, offset: -.15, sound: 'whoosh', gain: -14 }, { at: 'MD-83', sound: 'air-short', gain: -16 }, { at: 'faltaba', sound: 'pop2', gain: -14 }, { at: 'faltaba', offset: .25, sound: 'error', gain: -16 },
      { at: 'Sus', offset: -.1, sound: 'whoosh-soft', gain: -15 }, { at: 'engrases', sound: 'pop', gain: -15 }, { at: 'revisiones', sound: 'pop2', gain: -15 }, { at: 'espaciado', sound: 'tick', gain: -14 },
      { at: 'pleno', offset: -.3, sound: 'air-long', gain: -15 }, { at: 'rosca', n: 3, sound: 'tick', gain: -15 }, { at: 'cedió', sound: 'crack', gain: -9 }, { at: 'cedió', offset: .05, sound: 'metal-heavy', gain: -12 },
      { at: 'hundió', offset: -.2, sound: 'whoosh-drop', gain: -11 },
      { at: 'mar', sound: 'splash', gain: -20 }, { at: '88', sound: 'thud', gain: -18 }
    ],
    tail: .8,
    scene
  };
};
