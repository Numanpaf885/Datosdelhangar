'use strict';
/* "¿Por qué la mayoría de los aviones son blancos?" — four reasons, one picture each.
 * Relay: three white airliners in a row + big ? → 1/4 the sun's rays hit a big white plane and bounce back
 * (one is absorbed) → the white plane rises, a dark one slides in below: heat waves, its thermometer climbs →
 * carbon-fibre panel + MANUAL + five paint cans: the dark ones crossed, heat rising, the white one ticked →
 * 2/4 a dark and a white skin panel: the same purple leak and crack, only visible on white (El Técnico walks
 * in and points) → 3/4 a red and a white tail fin under a passing sun: the red one fades, the white one stays →
 * 4/4 a white plane taxis in, a roller repaints only its fin, a BARATO tag → payoff: the plane with three icons
 * (cool thermometer, magnifier, tag), a shine and a check on "blanco", sparkles on "Sigue". */
module.exports = ({ lib, words, tx }) => {
  const S = (q, n) => words.start(q, n), E = (q, n) => words.end(q, n);
  const { G, P, pts, circle, rect, lin, out, inn, io, back, clamp, mix, polar, drawPoly, arc, check, cross, star, hash, r2, arrow } = lib;
  const { INK, RED, WHITE, GRAY, LIGHT, DARK, NAVY, ORANGE, SKY, LINE } = lib;
  const SUN = '#FFD34D', NIGHT = '#2E3440', PURPLE = '#8E5BB5', COOL = '#5B8DD6';
  const L = Array.from({ length: 9 }, (_, i) => words.list.find(w => w.line === i).start);
  const exitOf = (t, a) => { const u = lin(t, a - .08, a + .3); return { x: -1100 * inn(u), o: 1 - u }; };
  const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const mixC = (a, b, u) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(mix(v, B[i], clamp(u))).toString(16).padStart(2, '0')).join(''); };

  /* ---------------- drawings ---------------- */
  const FIN = 'M-170 -78L-232 -178L-196 -178L-118 -84Z';
  const BODY = 'M-250 -70Q-250 -112 -200 -112L170 -112Q232 -112 262 -84Q276 -70 262 -58Q240 -40 170 -40L-196 -40Q-236 -40 -250 -70Z';
  /** Airliner side view (lib.plane geometry), nose right, origin at the main wheels. */
  function jet({ body = WHITE, fin = RED, fin2 = null, fin2p = 0, id = 'jf', shine = -1 } = {}) {
    const dark = body !== WHITE;
    let s = P(FIN, INK, 7, fin);
    if (fin2 && fin2p > 0) { // repainted from the top down
      const yc = mix(-186, -70, clamp(fin2p));
      s += `<defs><clipPath id="${id}"><rect x="-245" y="-190" width="140" height="${r2(yc + 190)}"/></clipPath></defs><g clip-path="url(#${id})">${P(FIN, INK, 7, fin2)}</g>`;
    }
    s += P(BODY, INK, 8, body);
    if (shine >= 0 && shine <= 1) { const x = mix(-330, 330, shine); s += `<defs><clipPath id="${id}s"><path d="${BODY}"/></clipPath></defs><g clip-path="url(#${id}s)"><path d="M${r2(x)} -30L${r2(x + 34)} -30L${r2(x + 84)} -120L${r2(x + 50)} -120Z" fill="#FFFFFF" opacity=".9"/></g>`; }
    s += P('M210 -100Q236 -100 248 -84L214 -84Z', INK, 4, SKY);
    for (let x = -150; x <= 150; x += 34) s += circle(x, -86, 7, SKY, INK, 3);
    s += P('M-40 -58L-118 -10L-84 -10L40 -58Z', INK, 7, dark ? '#4A5160' : '#E7E1D8');
    s += P('M-40 -34Q-40 -48 -10 -48L40 -48Q58 -48 58 -34Q58 -20 40 -20L-10 -20Q-40 -20 -40 -34Z', INK, 6, dark ? '#4A5160' : WHITE);
    s += P('M-26 -40L-26 -6M150 -40L150 -14', INK, 6) + circle(-26, 0, 11, DARK, INK, 4) + circle(150, -6, 9, DARK, INK, 4);
    return s;
  }
  function sun(x, y, r, t, o = 1) {
    let s = '';
    for (let i = 0; i < 12; i++) { const a = i * 30 + t * 25; s += P(pts([polar(x, y, r + 16, a), polar(x, y, r + 40, a)]), INK, 12) + P(pts([polar(x, y, r + 16, a), polar(x, y, r + 40, a)]), SUN, 6); }
    s += circle(x, y, r, SUN, INK, 8) + P(pts(arc(x, y, r * .62, 200, 280, 12)), '#FFFFFF', 7, 'none', 'opacity=".8"');
    return G(s, { o });
  }
  function ray(ps, p, o = 1) { // fat sunbeam with an arrow head
    if (p <= 0 || o <= 0) return '';
    let s = drawPoly(ps, p, INK, 16) + drawPoly(ps, p, SUN, 9);
    if (p > .98) { const [a, b] = ps.slice(-2), ang = Math.atan2(b[1] - a[1], b[0] - a[0]); s += P(pts([polar(b[0], b[1], 28, ang * 180 / Math.PI + 150), b, polar(b[0], b[1], 28, ang * 180 / Math.PI - 150)]), INK, 9); }
    return G(s, { o });
  }
  function thermo(x, y, level, hot = 0) { // y = bulb centre; tube 230 tall
    const top = y - 250, fillTop = mix(y - 20, top + 14, clamp(level)), c = mixC(COOL, RED, hot);
    let s = rect(x - 22, top, 44, 250, WHITE, INK, 8, 22) + circle(x, y, 38, c, INK, 8);
    s += rect(x - 10, fillTop, 20, y - fillTop, c, 'none', 0, 8);
    for (let i = 1; i < 5; i++) s += P(`M${x + 22} ${top + i * 44}L${x + 40} ${top + i * 44}`, INK, 5);
    return s;
  }
  function heatWaves(x0, x1, y, t, o) { // wavy lines rising over a hot surface
    if (o <= 0) return '';
    let s = '';
    for (let i = 0; i < 4; i++) {
      const x = mix(x0, x1, i / 3), ph = (t * 1.3 + hash(i)) % 1, ps = [];
      for (let k = 0; k <= 10; k++) ps.push([x + 12 * Math.sin(k * 1.1 + t * 6 + i), y - k * 7 - 30 * ph]);
      s += P(pts(ps), RED, 6, 'none', `opacity="${r2(o * (1 - ph * .7))}"`);
    }
    return s;
  }
  function weave(x, y, w, h, id) { // carbon-fibre panel: dark checker inside a rounded frame
    let s = `<defs><clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="26"/></clipPath></defs>` + rect(x, y, w, h, '#2C2C2E', INK, 10, 26) + `<g clip-path="url(#${id})">`;
    for (let i = 0; i * 30 < w; i++) for (let j = 0; j * 30 < h; j++) if ((i + j) % 2) s += `<rect x="${x + i * 30 + 3}" y="${y + j * 30 + 3}" width="24" height="24" rx="3" fill="#4D4D52"/>`; else s += P(`M${x + i * 30 + 5} ${y + j * 30 + 15}L${x + i * 30 + 25} ${y + j * 30 + 15}`, '#58585E', 5);
    s += `<path d="M${x - 20} ${y + h}L${x + 90} ${y - 10}L${x + 150} ${y - 10}L${x + 40} ${y + h}Z" fill="#FFFFFF" opacity=".12"/></g>` + rect(x, y, w, h, 'none', INK, 10, 26);
    return s;
  }
  function can(x, y, color, o = 1) { // paint can, base centre (x,y)
    if (o <= 0) return '';
    let s = rect(x - 64, y - 170, 128, 170, '#EDE8E1', INK, 8, 10) + rect(x - 64, y - 128, 128, 84, color, INK, 7, 0);
    s += P(`M${x - 64} ${y - 170}Q${x} ${y - 196} ${x + 64} ${y - 170}`, INK, 8, '#D8D2C9');
    s += P(`M${x - 40} ${y - 172}Q${x - 70} ${y - 250} ${x} ${y - 252}Q${x + 70} ${y - 250} ${x + 40} ${y - 172}`, GRAY, 6);
    s += P(`M${x + 30} ${y - 128}L${x + 30} ${y - 104}`, color === WHITE ? LIGHT : color, 12);
    return G(s, { o });
  }
  function skin(x, y, w, h, fill) { // fuselage skin panel with rivet rows
    let s = rect(x, y, w, h, fill, INK, 10, 12), rc = fill === WHITE ? LIGHT : '#4F5766';
    for (let k = 0; k < 9; k++) { const yy = y + 40 + k * (h - 80) / 8; s += circle(x + 32, yy, 8, 'none', rc, 4) + circle(x + w - 32, yy, 8, 'none', rc, 4); }
    for (let k = 1; k < 5; k++) { const xx = x + 32 + k * (w - 64) / 5; s += circle(xx, y + 32, 8, 'none', rc, 4); }
    return s;
  }
  function leak(x, y, p, color, o) { // a drip running down from a fastener
    if (p <= 0) return '';
    const ps = []; for (let k = 0; k <= 24; k++) ps.push([x + 9 * Math.sin(k * .7), y + k * 14]);
    return drawPoly(ps, p, color, 14, `opacity="${r2(o)}"`) + circle(x, y, 13, color, 'none', 0).replace('<circle', `<circle opacity="${r2(o)}"`) + (p > .95 ? circle(ps[24][0], ps[24][1] + 12, 11, color, 'none', 0).replace('<circle', `<circle opacity="${r2(o)}"`) : '');
  }
  const crackPts = (x, y) => [[x, y], [x + 16, y + 22], [x + 2, y + 44], [x + 22, y + 68], [x + 8, y + 92], [x + 26, y + 112]];
  function bigFin(x, y, color, k = 3.3) { // tail fin + a stub of fuselage, base centre (x,y)
    const fin = 'M-60 0L-130 -330L-40 -330L60 0Z';
    let s = P(fin, INK, 10, color) + rect(-170, -10, 340, 90, WHITE, INK, 10, 30);
    return G(s, { x, y, s: k / 3.3 });
  }
  function roller(x, y) { // paint roller, roll centre at (x,y), handle up-right
    return P(`M${x + 90} ${y}L${x + 120} ${y}L${x + 120} ${y - 60}L${x + 250} ${y - 130}`, INK, 9) + rect(x + 240, y - 160, 44, 90, RED, INK, 7, 16).replace('<rect', `<rect transform="rotate(-28 ${x + 262} ${y - 115})"`) + rect(x - 96, y - 22, 192, 44, '#F2EEE8', INK, 8, 20);
  }
  function tag(x, y, s, label) { // price tag with a hole
    const b = P('M-150 -60L110 -60L170 0L110 60L-150 60Z', INK, 9, WHITE) + circle(110, 0, 12, 'none', INK, 6) + tx(label, 'title', 58, RED, -30, 22, 'middle');
    return G(b, { x, y, s, r: -8 });
  }
  function magIcon(x, y, s) { return G(circle(0, 0, 54, '#FFFFFF', INK, 12) + P('M40 40L94 94', INK, 22) + P(pts(arc(0, 0, 32, 200, 260, 10)), LIGHT, 7), { x, y, s }); }

  /* ---------------- scene ---------------- */
  function scene(t) {
    let s = '';
    // 0. hook: three white airliners in a row and a big ?
    if (t < L[1] + .35) {
      const xo = exitOf(t, L[1]), tb = S('blancos');
      let g = '';
      [[390, 560, RED, 0], [700, 805, NAVY, .07], [400, 1055, ORANGE, .14]].forEach(([x, y, fin, d], i) => {
        const e = out(lin(t, d - .3, d + .3));
        g += G(jet({ fin, id: 'h' + i, shine: lin(t, tb - .1 + d, tb + .5 + d) }), { x: x + 260 * (1 - e), y: y + 5 * Math.sin(t * 3 + i * 2), s: .95 });
      });
      const q = back(lin(t, tb - .04, tb + .22));
      if (q > 0) g += G(tx('?', 'title', 250, RED, 0, 86, 'middle'), { x: 880, y: 440, s: Math.max(.01, q) * (1 + .04 * Math.sin((t - tb) * 9)), r: 8 * Math.sin((t - tb) * 4) });
      s += G(g, { x: xo.x, o: xo.o });
    }
    // 1–2. the sun: white reflects, dark heats up
    const t1 = L[1] - .15, tR = S('refleja');
    if (t > t1 && t < L[3] + .35) {
      const xo = exitOf(t, L[3]), e = out(lin(t, t1, t1 + .35)), d = io(lin(t, L[2] - .15, L[2] + .35));
      let g = sun(mix(210, 150, d), mix(450, 400, d), mix(70, 54, d), t);
      const pw = { x: mix(560, 470, d), y: mix(1060, 645, d), s: mix(1.45, .95, d) };
      g += G(jet({ id: 'w1' }), pw);
      // rays from the sun: three bounce back, one is absorbed (la mayor parte)
      const ro = 1 - lin(t, L[2] - .3, L[2]);
      if (ro > 0) [380, 520, 660, 800].forEach((x, i) => {
        const hit = [x, 1060 - 112 * 1.45 + 4], st = polar(210, 450, 105, Math.atan2(hit[1] - 450, x - 210) * 180 / Math.PI);
        const pin = lin(t, tR - .55 + i * .06, tR - .1 + i * .06);
        g += ray([st, hit], pin, ro);
        if (i < 3) { const pout = lin(t, tR + i * .07, tR + .4 + i * .07), dx = hit[0] - st[0], dy = hit[1] - st[1], k = 330 / Math.hypot(dx, dy); g += ray([hit, [hit[0] + dx * k, hit[1] - dy * k]], pout, ro); }
        else { const ab = lin(t, S('parte') - .1, S('parte') + .2); if (ab > 0) g += G(circle(0, 0, 26, ORANGE, RED, 6), { x: hit[0], y: hit[1] + 14, s: back(ab), o: ro * .9 }); }
      });
      // the dark plane slides in below; heat waves and the thermometers
      const dk = out(lin(t, S('oscuro') - .35, S('oscuro') + .1));
      if (dk > 0) {
        const tc = S('calienta'), hot = io(lin(t, tc - .1, S('más') + .3));
        g += heatWaves(310, 640, 812, t, lin(t, tc - .15, tc + .2));
        g += G(jet({ body: NIGHT, fin: NIGHT, id: 'd1' }), { x: 470 + 700 * (1 - dk), y: 1005, s: .95 });
        g += G(thermo(880, 645, .28 + .04 * Math.sin(t * 2), 0), { o: d });
        g += G(thermo(880, 1010, mix(.28, .95, hot), hot), { x: 300 * (1 - dk) });
        const rg = lin(t, S('mucho') - .05, S('mucho') + .3);
        if (rg > 0) g += drawPoly(arc(880, 880, 150, -90, 270, 50), rg, RED, 9);
      }
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 3. carbon fibre: the manual limits the colours that heat up most
    const t3 = L[3] - .15;
    if (t > t3 && t < L[4] + .35) {
      const xo = exitOf(t, L[4]);
      let g = '';
      const wp = out(lin(t, S('fibra') - .3, S('fibra') + .1));
      if (wp > 0) g += G(weave(90, 380, 400, 270, 'cf3') + tx('FIBRA DE CARBONO', 'title', 44, INK, 290, 710, 'middle'), { x: -560 * (1 - wp) });
      const bk = back(lin(t, S('manual') - .12, S('manual') + .2));
      if (bk > 0) g += G(lib.bookCover(tx, 'MANUAL', ''), { x: 790, y: 500, s: .44 * bk, r: -4 });
      const cans = [[150, WHITE], [330, LIGHT], [510, RED], [690, NAVY], [870, '#262629']];
      cans.forEach(([x, c], i) => { const p = back(lin(t, S('limita') - .3 + i * .06, S('limita') - .05 + i * .06)); if (p > 0) g += G(can(0, 0, c), { x, y: 1025, s: p }); });
      const tc = S('colores'), tk = S('calientan');
      [3, 4].forEach((i, j) => { const p = lin(t, tc + j * .12, tc + .3 + j * .12); if (p > 0) g += cross(cans[i][0], 920, 120, p); });
      g += heatWaves(660, 900, 775, t, lin(t, tk - .15, tk + .2));
      g += check(150, 925, 120, lin(t, tk + .05, tk + .35));
      s += G(g, { x: xo.x, o: xo.o });
    }
    // 4. a leak and a crack: easy to see on white, hidden on dark
    const t4 = L[4] - .15;
    if (t > t4 && t < L[5] + .35) {
      const xo = exitOf(t, L[5]), e = out(lin(t, t4, t4 + .35)), tf = S('fuga'), tg = S('grieta');
      let g = skin(70, 390, 280, 600, NIGHT) + skin(390, 390, 280, 600, WHITE);
      const lp = lin(t, tf - .15, tf + .45);
      g += leak(210, 470, lp, PURPLE, .32) + leak(530, 470, lp, PURPLE, 1);
      const cp = lin(t, tg - .1, tg + .25);
      g += drawPoly(crackPts(180, 800), cp, '#262B35', 7) + drawPoly(crackPts(500, 800), cp, INK, 7);
      const r1 = lin(t, tf + .3, tf + .6), r2_ = lin(t, tg + .2, tg + .5);
      if (r1 > 0) g += drawPoly(arc(538, 620, 118, -90, 270, 50), r1, RED, 9);
      if (r2_ > 0) g += drawPoly(arc(516, 858, 86, -90, 270, 40), r2_, RED, 9);
      const qx = lin(t, tg + .3, tg + .55);
      if (qx > 0) g += G(tx('?', 'title', 110, LIGHT, 0, 38, 'middle'), { x: 210, y: 690, s: back(qx) });
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 5. colours fade in the sun; white holds
    const t5 = L[5] - .15;
    if (t > t5 && t < L[6] + .35) {
      const xo = exitOf(t, L[6]), e = out(lin(t, t5, t5 + .35)), td = S('destiñen');
      const fade = io(lin(t, td - .1, S('blanco', 3)));
      const su = lin(t, td - .3, S('blanco', 3) + .2), sp = (su * 2) % 1;
      let g = '';
      if (su > 0 && su < 1) g += sun(mix(120, 960, sp), 470 - 110 * Math.sin(Math.PI * sp), 50, t);
      g += bigFin(300, 940, mixC(RED, '#EBC4BE', fade));
      if (fade > 0) { let pt = ''; for (let i = 0; i < 7; i++) pt += circle(250 + 70 * (hash(i + 3) - .5) * 2 - 20, 900 - 270 * hash(i + 7), 18 + 14 * hash(i + 11), '#F6E3DF', 'none', 0).replace('<circle', `<circle opacity="${r2(fade * .8)}"`); g += `<defs><clipPath id="fin5r"><path d="M240 940L170 610L260 610L360 940Z"/></clipPath></defs><g clip-path="url(#fin5r)">${pt}</g>` + P('M240 940L170 610L260 610L360 940', INK, 10); }
      g += bigFin(740, 940, WHITE);
      const ta = S('aguanta'), sh = lin(t, ta - .1, ta + .6);
      if (sh > 0 && sh < 1) { const x = mix(560, 940, sh); g += `<defs><clipPath id="fin5"><path d="M680 940L610 610L700 610L800 940Z"/></clipPath></defs><g clip-path="url(#fin5)"><path d="M${r2(x)} 950L${r2(x + 40)} 950L${r2(x + 120)} 600L${r2(x + 80)} 600Z" fill="#FFFFFF"/></g>`; }
      g += check(910, 580, 130, lin(t, ta - .05, ta + .25));
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 6–8. a new airline: only the fin is repainted; then the payoff
    const t6 = L[6] - .15;
    if (t > t6) {
      const tin = out(lin(t, t6, S('aerolínea'))), tp = S('repinta'), pay = io(lin(t, L[7] - .15, L[7] + .35));
      const fp = lin(t, tp - .05, tp + .7);
      const pl = { x: mix(mix(-400, 560, tin), 540, pay), y: mix(1000, 960, pay), s: mix(1.5, 1.35, pay) };
      const tb5 = S('blanco', 5);
      let sh = -1;
      for (const [a, b] of [[S('blanco', 4) - .1, S('blanco', 4) + .5], [tb5 - .1, tb5 + .55], [S('Sigue') + .1, S('Sigue') + .9]]) { const u = lin(t, a, b); if (u > 0 && u < 1) sh = u; }
      s += G(jet({ fin: NAVY, fin2: ORANGE, fin2p: fp, id: 'r6', shine: sh }), pl);
      const ra = lin(t, S('aerolínea') - .05, S('aerolínea') + .3), rao = 1 - lin(t, tp - .3, tp - .05);
      if (ra > 0 && rao > 0) s += G(drawPoly(arc(pl.x - 175 * pl.s, pl.y - 130 * pl.s, 120, -90, 270, 40), ra, RED, 9), { o: rao });
      // the roller comes in, rolls down the fin, leaves
      const rin = out(lin(t, tp - .35, tp - .05)), rout = inn(lin(t, tp + .7, tp + 1));
      if (rin > 0 && rout < 1) { const fx = pl.x - 175 * pl.s, fy = pl.y + mix(-186, -70, clamp(fp)) * pl.s; s += G(roller(fx, fy), { x: 500 * (1 - rin) + 600 * rout, o: 1 - rout }); }
      const tg = back(lin(t, S('barato') - .1, S('barato') + .2)), tgo = 1 - pay;
      if (tg > 0 && tgo > 0) s += G(tag(820, 500, 1, 'BARATO'), { s: Math.max(.01, tg), o: tgo, x: 820 * (1 - tg), y: 500 * (1 - tg) });
      // payoff icons
      if (t > L[7] - .1) {
        const icons = [[230, 480, 'Fresco'], [540, 470, 'revisar'], [850, 480, 'barato']];
        icons.forEach(([x, y, w], i) => {
          const p = back(lin(t, S(w, w === 'barato' ? 2 : 1) - .1, S(w, w === 'barato' ? 2 : 1) + .2));
          if (p <= 0) return;
          const bob = 6 * Math.sin((t - L[7]) * 3 + i);
          if (i === 0) s += G(G(thermo(0, 90, .22, 0), { s: .62 }) + `<path d="M58 -50L58 -10M38 -40L78 -20M38 -20L78 -40" stroke="${COOL}" stroke-width="7" stroke-linecap="round"/>`, { x, y: y + bob, s: p });
          if (i === 1) s += magIcon(x, y + bob, p);
          if (i === 2) s += G(tag(0, 0, .62, 'BARATO'), { x, y: y + bob, s: p });
        });
        s += check(870, 690, 120, lin(t, tb5 - .05, tb5 + .25));
        const tsg = S('Sigue');
        for (const [x, y, d] of [[260, 680, 0], [700, 640, .12], [930, 900, .24], [420, 990, .36], [180, 880, .48]]) { const q = lin(t, tsg + d, tsg + d + .3); if (q > 0) s += star(x, y, 26 * back(q) * (1 + .22 * Math.sin((t - tsg - d) * 7)), 1); }
      }
    }
    return s;
  }

  return {
    titles: [
      { time: 0, parts: [['¿POR QUÉ', 'ink'], ['BLANCOS?', 'red']] },
      { at: 'blanco', offset: -.35, parts: [['EL BLANCO', 'ink'], ['REFLEJA', 'red']] },
      { at: 'oscuro', offset: -.4, parts: [['OSCURO,', 'ink'], ['MÁS CALOR', 'red']] },
      { at: 'fibra', offset: -.4, parts: [['EL MANUAL', 'ink'], ['LIMITA', 'red']] },
      { at: 'Sobre', offset: -.1, parts: [['SOBRE BLANCO,', 'ink'], ['SE VE', 'red']] },
      { at: 'colores', n: 2, offset: -.1, parts: [['EL COLOR', 'ink'], ['SE DESTIÑE', 'red']] },
      { at: 'cambia', offset: -.3, parts: [['SE REPINTA', 'ink'], ['MÁS BARATO', 'red']] },
      { at: 'Fresco', offset: -.1, parts: [['POR ESO,', 'ink'], ['BLANCO', 'red']] },
      { at: 'Sigue', offset: -.1, parts: [['MAÑANA,', 'ink'], ['OTRO DATO', 'red']] }
    ],
    keys: ['blancos', 'refleja', 'calienta', 'limita', 'fuga', 'destiñen', 'repinta', { at: 'blanco', n: 5 }],
    punch: ['blancos', 'refleja', 'calienta', 'limita', 'grieta', 'destiñen', 'repinta', { at: 'blanco', n: 5 }],
    gestures: [{ at: 'blancos', kind: 'wow' }, { at: 'manual', kind: 'present' }, { at: 'grieta', kind: 'point' }, { at: 'aguanta', kind: 'up' }, { at: 'barato', kind: 'palms' }, { at: 'Sigue', kind: 'point' }],
    counter: [{ at: 'blanco', label: '1/4' }, { at: 'Sobre', label: '2/4' }, { at: 'colores', n: 2, label: '3/4' }, { at: 'cambia', label: '4/4' }],
    moves: [
      { at: 'técnico', offset: -.4, to: { x: 905, y: 1176, s: .72, pose: 'stand' } },
      { at: 'colores', n: 2, offset: -.45, to: 'corner' }
    ],
    sfx: [
      { time: 0, sound: 'whoosh', gain: -13 }, { time: .12, sound: 'whoosh-soft', gain: -17 }, { at: 'blancos', sound: 'pop', gain: -12 },
      { at: 'blanco', offset: -.3, sound: 'whoosh', gain: -14 }, { at: 'refleja', offset: -.35, sound: 'air-short', gain: -17 }, { at: 'refleja', sound: 'sparkle', gain: -15 }, { at: 'parte', sound: 'pop2', gain: -16 },
      { at: 'oscuro', offset: -.3, sound: 'whoosh-short', gain: -14 }, { at: 'calienta', sound: 'air-long', gain: -15 }, { at: 'mucho', sound: 'tick', gain: -15 },
      { at: 'fibra', offset: -.3, sound: 'whoosh', gain: -14 }, { at: 'manual', sound: 'book-place', gain: -11 }, { at: 'limita', offset: -.2, sound: 'pop2', gain: -15 },
      { at: 'colores', sound: 'error', gain: -14 }, { at: 'calientan', offset: .1, sound: 'confirm2', gain: -15 },
      { at: 'Sobre', offset: -.15, sound: 'whoosh', gain: -14 }, { at: 'técnico', offset: -.2, sound: 'step1', gain: -18 }, { at: 'técnico', offset: .15, sound: 'step2', gain: -18 },
      { at: 'fuga', sound: 'bubble', gain: -14 }, { at: 'grieta', sound: 'crack', gain: -12 },
      { at: 'colores', n: 2, offset: -.15, sound: 'whoosh', gain: -14 }, { at: 'destiñen', sound: 'whoosh-soft', gain: -15 }, { at: 'aguanta', sound: 'confirm', gain: -13 },
      { at: 'cambia', offset: -.3, sound: 'whoosh', gain: -14 }, { at: 'aerolínea', sound: 'pop2', gain: -15 },
      { at: 'repinta', offset: -.2, sound: 'whoosh-short', gain: -16 }, { at: 'repinta', sound: 'rub1', gain: -16 }, { at: 'repinta', offset: .25, sound: 'rub2', gain: -16 }, { at: 'repinta', offset: .5, sound: 'rub3', gain: -16 },
      { at: 'barato', sound: 'pop', gain: -13 },
      { at: 'Fresco', sound: 'pop2', gain: -15 }, { at: 'revisar', sound: 'pop2', gain: -15 }, { at: 'barato', n: 2, sound: 'pop2', gain: -15 },
      { at: 'blanco', n: 5, sound: 'confirm2', gain: -12 }, { at: 'Sigue', sound: 'sparkle', gain: -12 }
    ],
    tail: .7,
    scene
  };
};
