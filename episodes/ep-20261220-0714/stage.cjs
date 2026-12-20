'use strict';
/* "¿Por qué este avión subió sin presurizar?" — Helios Airways 522 (Boeing 737-300, 2005), AAIASB report 11/2006.
 * Relay: a cutaway jet climbing, its air dots leaking out of the tail, big red "?" →
 * calendar AGOSTO 2005 + an island (CHIPRE) and a jet taking off →
 * the cutaway cabin climbs: altitude arrow up, the air dots thin out →
 * a horn sounds; two cards share the same horn: the crew picks the wrong one →
 * cockpit: two pilots' eyes close; zoom out: the jet flies on with AUTO lit, clouds streaming →
 * re-hook (ESPERA…): rewind — a clock spins back, the jet sinks back to the ground at night →
 * payoff: the pressurization panel; a hand turns the selector from AUTO to MANUAL… and leaves it there →
 * a checklist ticks three times while the selector stays on MANUAL →
 * the fuel needle falls, the jet glides down behind the hills near ATENAS, 121 quiet grey figures. No wreckage. */
module.exports = ({ lib, words, tx }) => {
  const S = (q, n) => words.start(q, n), E = (q, n) => words.end(q, n);
  const { G, about, P, pts, circle, rect, lin, out, inn, io, back, clamp, mix, polar, drawPoly, arc, check, star, burst, r2, hash, arrow } = lib;
  const { INK, RED, WHITE, GRAY, LIGHT, DARK, SKY, NAVY } = lib;
  const AIR = '#7FA7D9', CAB = '#F2EEE8', SEAT = '#B8C4D8', SEA = '#9FB3C8', SEA2 = '#7E98B4', NIGHT = '#2B3550', HILL = '#D9D3CA';
  const L = Array.from({ length: 10 }, (_, i) => words.list.find(w => w.line === i).start);
  const exitOf = (t, a) => { const u = lin(t, a - .08, a + .3); return { x: -1100 * inn(u), o: 1 - u }; };

  /* ---------------- drawings ---------------- */
  // big cutaway airliner, nose right, origin = cabin centre. dens 0..1 = how much air is inside; leak 0..1 shows air leaving the tail
  function cutaway(t, { dens = 1, leak = 0, id = 'cab' } = {}) {
    let s = P('M-330 -92L-420 -262L-346 -262L-248 -96Z', INK, 8, RED);
    s += P('M-250 70L-300 112L-262 112L-200 70Z', INK, 6, '#E7E1D8');
    const body = 'M-440 -30Q-440 -100 -340 -100L280 -100Q392 -100 436 -24Q448 6 420 36Q378 100 280 100L-300 100Q-410 92 -440 -30Z';
    s += P(body, INK, 9, WHITE);
    s += P('M336 -80Q380 -78 404 -40L344 -40Z', INK, 4, SKY);
    // inside: cabin cut open
    s += `<defs><clipPath id="${id}"><rect x="-380" y="-74" width="690" height="150" rx="30"/></clipPath></defs>`;
    s += rect(-380, -74, 690, 150, CAB, INK, 6, 30);
    let inner = P('M-380 52L310 52', LIGHT, 6);
    for (let x = -340; x <= 280; x += 70) inner += rect(x, -6, 30, 58, SEAT, INK, 4, 10);
    const n = 46;
    for (let i = 0; i < n; i++) {
      if (hash(i + 7) > dens) continue;
      const x = -360 + 650 * hash(i * 3 + 1) + 14 * Math.sin(t * 1.7 + i), y = -58 + 100 * hash(i * 5 + 2) + 8 * Math.cos(t * 2.1 + i);
      inner += circle(x, y, 9, AIR, 'none', 0);
    }
    s += `<g clip-path="url(#${id})">${inner}</g>`;
    // the outflow valve at the lower rear, air escaping
    s += rect(-372, 84, 54, 22, LIGHT, INK, 5, 6);
    if (leak > 0) for (let k = 0; k < 6; k++) {
      const ph = (t * 1.3 + k / 6) % 1, x = -345 - 160 * ph, y = 108 + 70 * ph + 20 * Math.sin(k * 2 + t * 3);
      s += circle(x, y, 9 * (1 - .5 * ph), AIR, 'none', 0).replace('/>', ` opacity="${r2(leak * (1 - ph))}"/>`);
    }
    // wing and engine
    s += P('M-20 60L-180 170L-110 172L80 64Z', INK, 7, '#E7E1D8');
    s += P('M-70 150Q-70 124 -36 124L50 124Q76 124 76 148Q76 172 50 172L-36 172Q-70 172 -70 150Z', INK, 6, WHITE);
    return s;
  }
  function cloud(x, y, k = 1) {
    const cs = [[0, 0, 46], [-50, 12, 34], [52, 10, 36], [20, -26, 34]];
    let o = cs.map(([a, b, r]) => circle(a, b, r + 4, WHITE, INK, 8)).join('') + cs.map(([a, b, r]) => circle(a, b, r, WHITE, 'none', 0)).join('');
    o += rect(-84, 12, 172, 34, WHITE, 'none', 0, 0) + P('M-84 46L88 46', INK, 8);
    return G(o, { x, y, s: k });
  }
  function clouds(t, speed = 260, list = [[200, 420, .8], [760, 380, .7], [520, 1060, .9], [980, 860, .6], [90, 900, .75]]) {
    let s = '';
    list.forEach(([x, y, k]) => { const xx = ((x - t * speed * k) % 1300 + 1300) % 1300 - 130; s += cloud(xx, y, k); });
    return s;
  }
  function waves(y, t, amp = 10) {
    const ps = []; for (let x = 30; x <= 1050; x += 20) ps.push([x, y + amp * Math.sin(x / 70 + t * 2.2)]);
    return P(pts(ps) + 'L1050 1200L30 1200Z', 'none', 0, SEA) + P(pts(ps), INK, 7) + P(pts(ps.map(([x, yy]) => [x, yy + 60 + .6 * amp * Math.sin(x / 50 - t * 1.7)])), SEA2, 5);
  }
  function person(x, y, c = GRAY) { return circle(x, y - 26, 11, WHITE, c, 5) + P(`M${x} ${y - 14}L${x} ${y + 10}M${x - 12} ${y - 4}L${x + 12} ${y - 4}M${x} ${y + 10}L${x - 9} ${y + 24}M${x} ${y + 10}L${x + 9} ${y + 24}`, c, 5); }
  function horn(t, on = 0) { // speaker horn, origin = centre
    let s = P('M-90 -40L-40 -40L40 -100L40 100L-40 40L-90 40Z', INK, 10, WHITE) + rect(-110, -46, 40, 92, DARK, INK, 8, 8);
    if (on > 0) for (let k = 0; k < 3; k++) {
      const ph = (t * 2.4 + k / 3) % 1, r = 80 + 110 * ph;
      s += P(pts(arc(40, 0, r, -40, 40, 16)), RED, 12, 'none', `opacity="${r2(on * (1 - ph))}"`);
    }
    return s;
  }
  function card(kind, t) { // 300×300 card; 'cabin' = thin air in a cabin, 'runway' = jet on a runway
    let s = rect(-150, -150, 300, 300, WHITE, INK, 9, 22);
    s += G(horn(0), { x: 0, y: -100, s: .32 });
    if (kind === 'cabin') {
      s += rect(-110, -30, 220, 130, CAB, INK, 6, 30);
      for (let i = 0; i < 4; i++) s += circle(-70 + 46 * i + 8 * Math.sin(t * 2 + i), 30 + 22 * Math.sin(i * 2.3), 10, AIR, 'none', 0);
      s += P('M-110 80L110 80', LIGHT, 5);
    } else {
      s += P('M-120 90L120 90', INK, 8) + P('M-90 90L-60 90M-20 90L10 90M50 90L80 90', WHITE, 4);
      s += G(lib.plane(), { x: 0, y: 84, s: .4 });
    }
    return s;
  }
  function nose(t, sleep = 0) { // close-up of the cockpit from the side-front: two pilots in two windows
    let s = P('M-470 320L-470 -240L40 -240Q330 -240 450 -20Q500 80 470 180Q450 260 400 320Z', INK, 10, WHITE) + P('M-470 230L430 230', LIGHT, 6);
    [[-250, -90], [90, -90]].forEach(([wx, wy], i) => {
      s += rect(wx - 120, wy - 110, 240, 220, SKY, INK, 8, 40);
      const tilt = 14 * io(sleep) * (i ? 1 : -1), hy = wy + 30;
      let h = circle(0, 0, 56, WHITE, INK, 10);
      if (sleep < .5) h += circle(-20, -8, 7, INK, 'none', 0) + circle(20, -8, 7, INK, 'none', 0);
      else h += P('M-30 -6L-12 -6M12 -6L30 -6', INK, 7);
      h += P('M-14 24L14 24', INK, 6);
      h += P('M-60 -18Q0 -80 60 -18', DARK, 10); // headset band
      s += `<defs><clipPath id="win${i}"><rect x="${wx - 116}" y="${wy - 106}" width="232" height="212" rx="36"/></clipPath></defs>`;
      s += `<g clip-path="url(#win${i})">` + G(h, { x: wx, y: hy, r: tilt }) + P(`M${wx - 60} ${wy + 110}L${wx - 40} ${hy + 60}L${wx + 40} ${hy + 60}L${wx + 60} ${wy + 110}`, INK, 10, WHITE) + '</g>';
    });
        return s;
  }
  function panel(sel, ring = 0, t = 0) { // pressurization mode panel, origin = knob centre; sel 0 = AUTO, 1 = MANUAL
    let s = rect(-300, -250, 600, 440, '#E4DED5', INK, 10, 18);
    for (const [x, y] of [[-270, -220], [270, -220], [-270, 160], [270, 160]]) s += circle(x, y, 10, LIGHT, INK, 4) + P(`M${x - 6} ${y}L${x + 6} ${y}`, INK, 3);
    s += rect(-250, 120, 500, 36, '#D3CCC1', INK, 5, 8);
    const pos = [-48, 48];
    pos.forEach(a => { const [x0, y0] = polar(0, 0, 112, a - 90), [x1, y1] = polar(0, 0, 138, a - 90); s += P(`M${r2(x0)} ${r2(y0)}L${r2(x1)} ${r2(y1)}`, INK, 8); });
    s += tx('AUTO', 'title', 54, INK, -132, -150, 'middle');
    s += tx('MANUAL', 'title', 54, sel > .5 ? RED : INK, 142, -150, 'middle');
    if (ring > 0) s += drawPoly(arc(142, -170, 118, -180, 180, 60).map(([x, y]) => [x, y + (y - -170) * -.55]), ring, RED, 9);
    const a = mix(pos[0], pos[1], io(sel));
    s += circle(0, 0, 100, WHITE, INK, 10) + G(P('M-26 40L-14 -92L14 -92L26 40Z', INK, 7, DARK) + circle(0, -70, 8, RED, 'none', 0), { r: a });
    return s;
  }
  function clipboard(ticks, t) { // 3 rows; ticks = [p1,p2,p3]
    let s = rect(-210, -270, 420, 540, '#D29A5C', INK, 9, 22) + rect(-180, -220, 360, 470, WHITE, INK, 7, 10) + rect(-70, -292, 140, 50, LIGHT, INK, 7, 12);
    for (let i = 0; i < 3; i++) {
      const y = -130 + i * 140;
      s += rect(-150, y - 30, 60, 60, WHITE, INK, 6, 8) + P(`M-60 ${y - 10}L140 ${y - 10}M-60 ${y + 18}L90 ${y + 18}`, LIGHT, 8);
      s += check(-118, y - 2, 64, ticks[i], RED, 14);
    }
    return s;
  }
  function gaugeFuel(level) { // semicircle gauge, origin = needle pivot; level 1 = full, 0 = empty (red zone on the left)
    let s = P(pts(arc(0, 0, 150, 180, 360, 40)) + 'Z', INK, 9, WHITE);
    s += drawPoly(arc(0, 0, 120, 184, 215, 12), 1, RED, 22);
    for (let a = 190; a <= 350; a += 20) { const [x0, y0] = polar(0, 0, 112, a), [x1, y1] = polar(0, 0, 134, a); s += P(`M${r2(x0)} ${r2(y0)}L${r2(x1)} ${r2(y1)}`, INK, 6); }
    // fuel drop icon
    s += P('M0 -88Q-26 -54 -26 -38Q-26 -12 0 -12Q26 -12 26 -38Q26 -54 0 -88Z', INK, 6, LIGHT);
    const a = mix(190, 340, level), [nx, ny] = polar(0, 0, 118, a);
    s += P(`M0 0L${r2(nx)} ${r2(ny)}`, RED, 12) + circle(0, 0, 18, INK, 'none', 0);
    return s;
  }
  function clock(t, spin = 0) {
    let s = circle(0, 0, 110, WHITE, INK, 10);
    for (let i = 0; i < 12; i++) { const [x0, y0] = polar(0, 0, 86, i * 30), [x1, y1] = polar(0, 0, 98, i * 30); s += P(`M${r2(x0)} ${r2(y0)}L${r2(x1)} ${r2(y1)}`, INK, 6); }
    const am = -90 - 1080 * spin, ah = -90 - 90 * spin;
    s += P(`M0 0L${r2(polar(0, 0, 80, am)[0])} ${r2(polar(0, 0, 80, am)[1])}`, RED, 9) + P(`M0 0L${r2(polar(0, 0, 54, ah + 60)[0])} ${r2(polar(0, 0, 54, ah + 60)[1])}`, INK, 11) + circle(0, 0, 10, INK, 'none', 0);
    if (spin > 0 && spin < 1) s += arrow(...polar(0, 0, 140, -40), ...polar(0, 0, 140, -150), 1, RED, 8).replace(/NaN/g, '0');
    return s;
  }
  function hangar() { return P('M-200 160L-200 -40Q0 -170 200 -40L200 160', INK, 9, '#3C4766') + P('M-150 160L-150 -10L150 -10L150 160', '#5A6585', 6) + P('M-150 50L150 50M-150 110L150 110', '#5A6585', 4); }

  /* ---------------- scene ---------------- */
  function scene(t) {
    let s = '';
    // 0. hook: the cutaway jet climbing, air leaking out of the tail, a big red "?"
    if (t < L[1] + .35) {
      const xo = exitOf(t, L[1]), e = out(lin(t, 0, .3)), tq = S('presurizar');
      let g = clouds(t + 2, 300);
      const dens = mix(1, .55, lin(t, .2, L[1]));
      g += G(cutaway(t, { dens, leak: 1, id: 'c0' }), { x: 520 + 8 * t, y: 760 - 14 * t, s: .98, r: -9 });
      const q = back(lin(t, tq - .05, tq + .22));
      if (q > 0) g += G(tx('?', 'title', 300, RED, 0, 100, 'middle'), { x: 880, y: 440, s: q * (1 + .04 * Math.sin((t - tq) * 9)), r: 6 * Math.sin((t - tq) * 5) });
      s += G(g, { x: xo.x + (1 - e) * 120, o: xo.o * e });
    }
    // 1. calendar AGOSTO 2005, the island, a jet takes off
    if (t > L[1] - .1 && t < L[2] + .35) {
      const xo = exitOf(t, L[2]), e = out(lin(t, L[1] - .1, L[1] + .25)), tb = S('Boeing'), td = S('despega'), tc = S('Chipre');
      let g = waves(1010, t, 9);
      const isl = out(lin(t, tb - .2, tb + .2));
      g += G(P('M-380 30Q-360 -60 -200 -70Q-40 -110 120 -80Q300 -70 380 20Q300 60 0 60Q-300 60 -380 30Z', INK, 8, '#E9DDBF') + P('M-300 -20L300 -40', DARK, 26) + P('M-260 -22L-200 -24M-120 -26L-60 -28M20 -30L80 -32M160 -34L220 -36', WHITE, 5), { x: 560, y: 1010, s: isl, o: isl });
      const lab = back(lin(t, tc - .05, tc + .2));
      if (lab > 0) g += G(tx('CHIPRE', 'title', 64, INK, 0, 0, 'middle'), { x: 560, y: 1120, s: lab });
      const roll = io(lin(t, tb, td + .2)), up = inn(lin(t, td, td + 1.4));
      const px = mix(330, 560, roll) + 620 * up, py = 978 - 560 * up * up - 60 * up;
      if (isl > .2) g += G(lib.plane(), { x: px, y: py, s: 1.1, r: -14 * clamp(up * 4) });
      const cp = back(lin(t, L[1] - .05, L[1] + .25)), y2005 = back(lin(t, S('2005') - .05, S('2005') + .2));
      let cal = rect(-160, -170, 320, 340, WHITE, INK, 9, 16) + rect(-160, -170, 320, 96, RED, INK, 9, 16) + circle(-90, -170, 12, WHITE, INK, 6) + circle(90, -170, 12, WHITE, INK, 6);
      cal += tx('AGOSTO', 'title', 66, WHITE, 0, -97, 'middle');
      if (y2005 > 0) cal += G(tx('2005', 'title', 130, INK, 0, 50, 'middle'), { y: 40, s: y2005 });
      g += G(cal, { x: 270, y: 560, s: cp * mix(1, .8, roll), r: -4 });
      s += G(g, { x: xo.x, o: xo.o * e });
    }
    // 2. the cabin climbs; the air inside thins out
    if (t > L[2] - .1 && t < L[3] + .35) {
      const xo = exitOf(t, L[3]), e = out(lin(t, L[2] - .1, L[2] + .3)), ts = S('subir'), tf = S('fino');
      const climb = io(lin(t, ts - .2, tf + .4));
      let g = clouds(t, 200, [[300, 1080, .9], [860, 1120, .7], [600, 400, .6]]);
      const dens = mix(1, .22, io(lin(t, ts, E('fino') + .2)));
      g += G(cutaway(t, { dens, leak: lin(t, ts, ts + .4), id: 'c2' }), { x: 610, y: mix(800, 700, climb), s: .92, r: -6 });
      g += arrow(95, 1110, 95, mix(1100, 430, climb), lin(t, ts - .1, ts + .1) > 0 ? 1 : 0, RED, 14);
      const fp = back(lin(t, tf - .05, tf + .2));
      if (fp > 0) g += G(tx('MÁS FINO', 'title', 70, RED, 0, 0, 'middle'), { x: 620, y: 470, s: fp });
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 3. the horn sounds; two cards with the same horn: they pick the wrong one
    if (t > L[3] - .1 && t < L[4] + .35) {
      const xo = exitOf(t, L[4]), e = out(lin(t, L[3] - .1, L[3] + .25)), ta = S('alarma'), tp = S('pilotos'), tc = S('confunden'), to = S('otra');
      const on = lin(t, ta - .1, ta + .1);
      let g = G(horn(t, on), { x: 540 + (on > 0 && t < tp ? 5 * Math.sin(t * 60) : 0), y: 530, s: 1.15 });
      const cIn = back(lin(t, tp - .1, tp + .25));
      if (cIn > 0) {
        g += drawPoly([[480, 640], [300, 790]], clamp(cIn), INK, 5, 'stroke-dasharray="12 10"') + drawPoly([[600, 640], [780, 790]], clamp(cIn), INK, 5, 'stroke-dasharray="12 10"');
        g += G(card('cabin', t), { x: 290, y: 930, s: cIn });
        g += G(card('runway', t), { x: 790, y: 930, s: cIn * (1 + .06 * lin(t, tc, tc + .2) * (1 - lin(t, to, to + .3))) });
      }
      const pick = lin(t, tc - .05, tc + .35);
      if (pick > 0) {
        g += drawPoly(arc(790, 930, 182, -90, 270, 60), pick, RED, 10);
        const bang = lin(t, to - .1, to + .15);
        if (bang > 0) g += G(tx('!', 'title', 150, RED, 0, 52, 'middle'), { x: 290, y: 740, s: back(bang) * (1 + .08 * Math.sin(t * 14)) });
      }
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 4. the pilots lose consciousness; zoom out: the jet flies on, AUTO lit
    if (t > L[4] - .1 && t < L[5] + .45) {
      const e = out(lin(t, L[4] - .1, L[4] + .25)), tp = S('Pierden'), tpa = S('piloto'), tv = S('volando');
      const zo = io(lin(t, tpa - .25, tpa + .45));
      const fade = lin(t, L[5] - .1, L[5] + .45);
      let g = '';
      if (zo < 1) g += G(nose(t, lin(t, tp + .1, S('conocimiento') + .3)), { x: 540, y: 760, s: mix(1, .2, zo), o: 1 - zo });
      if (zo > 0) {
        g += G(clouds(t, 380, [[200, 980, .8], [700, 1080, .9], [980, 940, .6], [450, 420, .5]]), { o: zo });
        const bob = 8 * Math.sin(t * 2.2);
        g += G(lib.plane(), { x: 560, y: 790 + bob, s: 1.75 * mix(.6, 1, zo), o: zo });
        const ap = back(lin(t, S('automático') - .05, S('automático') + .2));
        if (ap > 0) g += G(rect(-110, -50, 220, 100, RED, INK, 8, 20) + tx('AUTO', 'title', 66, WHITE, 0, 24, 'middle'), { x: 560, y: 470, s: ap * (1 + .05 * Math.sin(t * 6)) });
        if (t > tv - .2) for (let i = 0; i < 4; i++) { const ph = ((t - tv) * 1.6 + i / 4) % 1; g += P(`M${r2(140 - 40 * ph)} ${690 + i * 34}L${r2(60 - 120 * ph)} ${690 + i * 34}`, LIGHT, 7, 'none', `opacity="${r2(1 - ph)}"`); }
      }
      s += G(g, { o: e * (1 - fade), x: 900 * (1 - e) });
    }
    // 5. re-hook: rewind — clock back, the jet sinks to the ground, night, hangar
    if (t > L[5] - .1 && t < L[6] + .35) {
      const xo = exitOf(t, L[6]), e = lin(t, L[5] - .1, L[5] + .3), th = S('horas'), tt = S('tierra');
      const night = lin(t, th - .1, tt + .1);
      let g = `<rect x="70" y="330" width="940" height="840" rx="40" fill="${NIGHT}" opacity="${r2(.95 * night)}"/>`;
      if (night > 0) { g += circle(860, 450, 50, '#F4EFD8', 'none', 0).replace('/>', ` opacity="${r2(night)}"/>`); for (let i = 0; i < 9; i++) g += circle(140 + 95 * i, 400 + 70 * hash(i), 5, WHITE, 'none', 0).replace('/>', ` opacity="${r2(night * (.5 + .5 * Math.sin(t * 3 + i)))}"/>`); }
      g += P('M90 1080L990 1080', night > .5 ? '#8E98B4' : INK, 8);
      g += G(hangar(), { x: 790, y: 920, o: night });
      const down = io(lin(t, L[5], tt + .2));
      g += G(lib.plane(), { x: mix(760, 420, down), y: mix(520, 1080, down), s: 1.3, r: -16 * (1 - down) });
      const ck = back(lin(t, th - .15, th + .15));
      if (ck > 0) g += G(clock(t, io(lin(t, th, tt))), { x: 250, y: 520, s: ck * .9 });
      s += G(g, { x: xo.x, o: xo.o * e });
    }
    // 6. payoff: the panel; a hand turns the selector to MANUAL… and leaves it there
    const KN = [360, 760];
    if (t > L[6] - .1 && t < L[7] + .35) {
      const xo = exitOf(t, L[7]), e = out(lin(t, L[6] - .1, L[6] + .3)), tpu = S('pusieron'), tm = S('MANUAL'), tq = S('quedó'), ta = S('ahí');
      const sel = io(lin(t, tpu + .05, tm + .1));
      const ring = lin(t, tq - .1, tq + .3);
      let g = G(panel(sel, ring, t), { x: KN[0], y: KN[1], s: .95 });
      // the arm comes in from the lower left, holds the knob, turns it, and leaves
      const reach = io(lin(t, S('prueba') - .1, tpu)) * (1 - io(lin(t, ta - .2, ta + .3)));
      if (reach > 0) {
        const a = mix(-48, 48, io(sel)) * Math.PI / 180, grip = [KN[0] + 60 * Math.sin(a), KN[1] - 60 * Math.cos(a) + 20];
        const sh = [-40, 1260], hand = [mix(sh[0] + 60, grip[0], reach), mix(sh[1] - 60, grip[1], reach)], el = [mix(sh[0], hand[0], .5) + 40, mix(sh[1], hand[1], .5) + 60];
        g += P(pts([sh, el, hand]), INK, 22) + circle(hand[0], hand[1], 30, WHITE, INK, 10);
      }
      g += burst(KN[0] + 135, KN[1] - 162, tq, t, { n: 12, r0: 140, r1: 220, c: RED, w: 9 });
      if (t > tq) g += star(KN[0] + 300, KN[1] - 300, 26 * back(lin(t, tq + .1, tq + .4)), 1) + star(KN[0] - 20, KN[1] - 330, 20 * back(lin(t, tq + .2, tq + .5)), 1);
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 7. three checks — and the selector still on MANUAL
    if (t > L[7] - .1 && t < L[8] + .35) {
      const xo = exitOf(t, L[8]), e = out(lin(t, L[7] - .1, L[7] + .3)), tn = S('notó'), ttr = S('tres'), tr = S('revisiones');
      const ticks = [lin(t, tn - .05, tn + .25), lin(t, ttr - .05, ttr + .25), lin(t, tr - .05, tr + .25)];
      let g = G(clipboard(ticks, t), { x: 330, y: 800, s: .95 });
      const pulse = .5 + .5 * Math.sin(t * 7);
      g += G(panel(1, 1, t), { x: 720, y: 560, s: .42 });
      g += `<circle cx="780" cy="489" r="${r2(70 + 8 * pulse)}" fill="none" stroke="${RED}" stroke-width="8" opacity="${r2(.5 + .5 * pulse)}"/>`;
      const eye = back(lin(t, S('pilotos', 2) - .1, S('pilotos', 2) + .2));
      if (eye > 0) g += G(P('M-70 0Q0 -56 70 0Q0 56 -70 0Z', INK, 8, WHITE) + circle(0, 0, 20, INK, 'none', 0) + P('M-80 -60L80 60', RED, 12), { x: 720, y: 820, s: eye });
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 8–9. fuel runs out, the jet glides down behind the hills near Athens, 121 quiet figures
    if (t > L[8] - .1) {
      const e = out(lin(t, L[8] - .1, L[8] + .3)), tco = S('combustible'), tca = S('cayó'), tat = S('Atenas'), tmu = S('murieron'), tpe = E('personas');
      let g = '';
      const hills = lin(t, tca - .3, tca + .1);
      g += G(P('M40 1190L40 1110Q200 1010 380 1080Q540 990 720 1060Q880 1000 1040 1070L1040 1190Z', INK, 8, HILL), { o: hills, y: 40 * (1 - hills) });
      const gIn = back(lin(t, L[8] - .1, L[8] + .25)), gOut = lin(t, tca - .1, tca + .3);
      if (gOut < 1) g += G(gaugeFuel(1 - io(lin(t, tco - .3, tco + .5))), { x: 540, y: 760, s: 1.6 * gIn, o: 1 - gOut });
      const gl = io(lin(t, tca - .15, tat + .4));
      if (gl > 0 && gl < 1) g += G(lib.plane(), { x: mix(1000, 560, gl), y: mix(430, 1120, gl), s: .9, r: 14, o: 1 - lin(t, tat, tat + .4) });
      const at = back(lin(t, tat - .05, tat + .2));
      if (at > 0) g += G(tx('ATENAS', 'title', 64, INK, 0, 0, 'middle'), { x: 380, y: 1165, s: at * (1 - lin(t, tmu - .1, tmu + .2)) + .001 });
      const span = Math.max(.8, tpe - tmu + .3);
      for (let k = 0; k < 121; k++) {
        const c = k % 11, r = Math.floor(k / 11), ap = lin(t, tmu - .05 + k * span / 121, tmu + .2 + k * span / 121);
        if (ap > 0) g += G(person(0, 0), { x: 140 + c * 78 + (r % 2) * 39, y: 392 + r * 56, s: .86 * out(ap), o: ap });
      }
      const ln = lin(t, S('Sigue', 2) - .1, S('Sigue', 2) + .8);
      if (ln > 0) g += drawPoly([[140, 1000], [940, 1000]], ln, RED, 8);
      s += G(g, { o: e });
    }
    return s;
  }

  return {
    titles: [
      { time: 0, parts: [['¿SIN', 'ink'], ['PRESIÓN?', 'red']] },
      { at: 'Agosto', offset: -.15, parts: [['AGOSTO', 'ink'], ['2005', 'red']] },
      { at: 'Al', offset: -.15, parts: [['AIRE', 'ink'], ['MÁS FINO', 'red']] },
      { at: 'Suena', offset: -.15, parts: [['UNA', 'ink'], ['ALARMA', 'red']] },
      { at: 'Pierden', offset: -.15, parts: [['PILOTO', 'ink'], ['AUTOMÁTICO', 'red']] },
      { at: 'Pero', n: 2, offset: -.15, parts: [['ESPERA…', 'red']] },
      { at: 'MANUAL', offset: -.1, parts: [['EN', 'ink'], ['MANUAL', 'red']] },
      { at: 'Nadie', offset: -.15, parts: [['NADIE', 'ink'], ['LO NOTÓ', 'red']] },
      { at: 'murieron', offset: -.1, parts: [['121', 'red'], ['PERSONAS', 'ink']] },
      { at: 'Sigue', n: 2, offset: -.1, parts: [['MAÑANA,', 'ink'], ['OTRO DATO', 'red']] }
    ],
    keys: ['presurizar', '2005', 'fino', 'confunden', 'automático', 'tierra', 'MANUAL', 'tres', '121'],
    punch: ['presurizar', 'fino', 'confunden', { at: 'Pero', n: 2 }, 'MANUAL', 'quedó', 'tres'],
    gestures: [
      { at: 'presurizar', kind: 'wow' }, { at: 'alarma', kind: 'point' }, { at: 'Pero', n: 2, kind: 'stop' },
      { at: 'MANUAL', kind: 'point' }, { at: 'tres', kind: 'count' }, { at: 'Sigue', n: 2, kind: 'palms' }
    ],
    moves: [
      { at: 'Para', offset: -.35, to: { x: 880, y: 1180, s: .72, pose: 'stand' } },
      { at: 'Nadie', offset: -.3, to: 'corner' }
    ],
    sfx: [
      { time: 0, sound: 'air-long', gain: -16 }, { time: .05, sound: 'whoosh-soft', gain: -15 },
      { at: 'presurizar', sound: 'pop', gain: -11 },
      { at: 'Agosto', offset: -.1, sound: 'whoosh', gain: -14 }, { at: 'Agosto', offset: .1, sound: 'page-flip', gain: -14 }, { at: '2005', sound: 'pop2', gain: -14 },
      { at: 'Boeing', sound: 'whoosh-soft', gain: -16 }, { at: 'despega', sound: 'air-long', gain: -13 }, { at: 'Chipre', sound: 'tick', gain: -15 },
      { at: 'Al', offset: -.1, sound: 'whoosh', gain: -14 }, { at: 'subir', sound: 'air-short', gain: -15 }, { at: 'fino', sound: 'bubble', gain: -14 },
      { at: 'Suena', offset: -.1, sound: 'whoosh-short', gain: -15 }, { at: 'alarma', sound: 'error', gain: -12 }, { at: 'alarma', offset: .45, sound: 'error', gain: -15 },
      { at: 'pilotos', sound: 'pop2', gain: -14 }, { at: 'confunden', sound: 'tick3', gain: -13 }, { at: 'otra', sound: 'error', gain: -16 },
      { at: 'Pierden', offset: -.1, sound: 'whoosh-soft', gain: -15 }, { at: 'conocimiento', sound: 'whoosh-drop', gain: -17 },
      { at: 'piloto', sound: 'whoosh', gain: -15 }, { at: 'automático', sound: 'switch', gain: -13 }, { at: 'volando', sound: 'air-long', gain: -17 },
      { at: 'Pero', n: 2, offset: -.12, sound: 'whoosh-drop', gain: -12 }, { at: 'horas', sound: 'tick', gain: -14 }, { at: 'horas', offset: .2, sound: 'tick2', gain: -14 }, { at: 'tierra', sound: 'thud', gain: -15 },
      { at: 'Para', offset: -.1, sound: 'whoosh', gain: -14 }, { at: 'pusieron', offset: .1, sound: 'switch', gain: -11 }, { at: 'MANUAL', sound: 'metal-click', gain: -11 },
      { at: 'quedó', sound: 'hit', gain: -11 }, { at: 'quedó', offset: .15, sound: 'sparkle', gain: -15 },
      { at: 'Nadie', offset: -.1, sound: 'whoosh', gain: -14 }, { at: 'notó', sound: 'tick', gain: -13 }, { at: 'tres', sound: 'tick2', gain: -13 }, { at: 'revisiones', sound: 'tick3', gain: -13 },
      { at: 'pilotos', n: 2, sound: 'error', gain: -15 },
      { at: 'Sin', n: 2, offset: -.1, sound: 'whoosh-soft', gain: -15 }, { at: 'combustible', sound: 'air-short', gain: -16 }, { at: 'cayó', sound: 'whoosh-drop', gain: -15 },
      { at: 'murieron', sound: 'thud', gain: -20 }
    ],
    tail: .8,
    scene
  };
};
