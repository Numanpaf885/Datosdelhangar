'use strict';
/* "¿Por qué este avión no cruza océanos por cualquier ruta?" — ETOPS.
 * Relay: an ocean map, a twin-jet on a straight dashed route between two coasts, other routes flash, "?" →
 * close-up of the twin from above: two engines ringed; one stops (puff, ✗) and it keeps flying ✓ →
 * a permit sheet: ETOPS stamp slams on it →
 * two engines; a mechanic works on one; an error "!" tries to jump to the other and is blocked ✗, the other ✓ →
 * re-hook (OJO): a big clock, hands spinning →
 * the map again (El Técnico steps in below it): mid-ocean an engine fails, the jet turns to the nearest airport →
 * circles around every airport: 60 MIN (small, gaps), then ETOPS (bigger) →
 * the straight route leaves the circles (red, ✗); the bent route stays inside them, the jet flies it ✓ → sparkles. */
module.exports = ({ lib, words, tx }) => {
  const S = (q, n) => words.start(q, n), E = (q, n) => words.end(q, n);
  const { G, P, pts, circle, rect, lin, out, inn, io, back, clamp, mix, polar, drawPoly, arc, cubic, check, cross, star, burst, hash, r2, arrow } = lib;
  const { INK, RED, WHITE, GRAY, LIGHT, DARK } = lib;
  const SEA = '#D6E8F5', WAVE = '#A9CBE4', LAND = '#E8DFC9', LANDL = '#C9BC9C', SMOKE = '#9A948C', PAPER2 = '#FBF7EE';
  const L = Array.from({ length: 9 }, (_, i) => words.list.find(w => w.line === i).start);
  const exitOf = (t, a) => { const u = lin(t, a - .08, a + .3); return { x: -1100 * inn(u), o: 1 - u }; };

  /* ---------------- drawings ---------------- */
  function jetTop(t, { fail = 0, k = 1 } = {}) { // twin-jet from above, nose to +x; engines at y = ∓92
    let s = '';
    [[-92, 1 - fail], [92, 1]].forEach(([y, on]) => {
      if (on > .02) for (let i = 0; i < 2; i++) s += P(`M-44 ${y + (i ? 7 : -7)}L-190 ${y + (i ? 7 : -7)}`, LIGHT, 6, 'none', `stroke-dasharray="20 14" stroke-dashoffset="${r2(t * 320 + i * 11)}" opacity="${r2(on)}"`);
    });
    s += P('M34 -22L-36 -205L-82 -205L-30 -22Z', INK, 7, '#E7E1D8') + P('M34 22L-36 205L-82 205L-30 22Z', INK, 7, '#E7E1D8');
    s += P('M-146 -12L-188 -78L-210 -78L-186 -10Z', INK, 6, '#E7E1D8') + P('M-146 12L-188 78L-210 78L-186 10Z', INK, 6, '#E7E1D8');
    s += P('M-214 0Q-214 -25 -172 -27L150 -27Q206 -27 228 0Q206 27 150 27L-172 27Q-214 25 -214 0Z', INK, 8, WHITE);
    s += P('M170 -15Q198 -11 210 0Q198 11 170 15', INK, 4);
    [[-92, fail], [92, 0]].forEach(([y, f]) => { s += rect(-44, y - 17, 76, 34, f > .5 ? '#CFCAC2' : WHITE, INK, 6, 15) + P(`M30 ${y - 12}L30 ${y + 12}`, f > .5 ? GRAY : INK, 5); });
    return G(s, { s: k });
  }
  function puff(x, y, u, k = 1) {
    if (u <= 0 || u >= 1) return '';
    return G(circle(0, 0, 22, SMOKE, 'none', 0) + circle(-18, 8, 16, SMOKE, 'none', 0) + circle(-30, -6, 12, SMOKE, 'none', 0), { x: x - 80 * u, y, s: k * (.6 + 1.4 * u), o: .8 * (1 - u) });
  }
  function waves(t, speed, rows, x0 = 40, x1 = 1040) { // drifting wave marks
    let s = '';
    rows.forEach(([y, ph], j) => { for (let i = 0; i < 7; i++) { const x = ((i * 170 + ph - t * speed) % 1190 + 1190) % 1190 - 80; if (x < x0 - 60 || x > x1) continue; s += P(`M${r2(x)} ${y}q16 -14 32 0t32 0`, WAVE, 6); } });
    return s;
  }
  // ---- the map ----
  const A = [150, 660], B = [930, 660], I1 = [390, 430], I2 = [690, 420], PORTS = [A, B, I1, I2];
  const ROUTE = cubic(A, [300, 400], [780, 400], B, 48);
  const STRAIGHT = Array.from({ length: 49 }, (_, i) => [mix(A[0], B[0], i / 48), A[1]]);
  const R60 = 105, RE = 200;
  const near = p => Math.min(...PORTS.map(a => Math.hypot(p[0] - a[0], p[1] - a[1])));
  const GAP = STRAIGHT.filter(p => near(p) > RE);
  function port(x, y, p = 1) { // airport: runway + tower
    if (p <= 0) return '';
    return G(rect(-44, -9, 88, 18, DARK, INK, 4, 6) + P('M-30 0L-14 0M2 0L18 0', WHITE, 4) + rect(26, -40, 14, 30, LIGHT, INK, 4, 3) + rect(20, -52, 26, 14, '#9FB3C8', INK, 4, 4), { x, y, s: back(p) * .95, r: -18 });
  }
  function island(x, y, r) { return P(`M${x - r} ${y + 6}Q${x - r} ${y - r * .8} ${x - 6} ${y - r * .75}Q${x + r * 1.1} ${y - r * .9} ${x + r} ${y + 4}Q${x + r * .9} ${y + r * .8} ${x} ${y + r * .7}Q${x - r * 1.05} ${y + r * .75} ${x - r} ${y + 6}Z`, INK, 6, LAND); }
  function map(t, { ports = 1 } = {}) {
    let s = rect(40, 300, 1000, 890, SEA, 'none', 0, 0);
    s += waves(t, 18, [[520, 0], [800, 90], [960, 40], [1110, 130], [360, 60]], 230, 860);
    s += P('M40 300L250 300Q215 420 245 520Q280 640 225 760Q185 880 240 1010Q265 1110 215 1190L40 1190Z', INK, 7, LAND);
    s += P('M1040 300L835 300Q875 420 845 520Q810 640 860 760Q900 880 845 1010Q820 1110 870 1190L1040 1190Z', INK, 7, LAND);
    s += island(I1[0], I1[1] + 6, 70) + island(I2[0], I2[1] + 6, 64);
    PORTS.forEach(([x, y], i) => { s += port(x, y, typeof ports === 'number' ? ports : ports[i]); });
    return s;
  }
  function onPath(ps, u) { const q = lib.partial(ps, Math.max(.001, u)); const p = q[q.length - 1], p0 = q[Math.max(0, q.length - 2)]; return { p, a: Math.atan2(p[1] - p0[1], p[0] - p0[0]) * 180 / Math.PI }; }

  function paper(t) { // permit sheet, centre (0,0), 560×700
    let s = rect(-280, -350, 560, 700, PAPER2, INK, 10, 16) + rect(-250, -320, 500, 640, 'none', LIGHT, 4, 10);
    s += G(jetTop(t, {}), { x: 0, y: -200, s: .5 });
    for (let i = 0; i < 6; i++) s += P(`M-200 ${-40 + i * 46}L${i % 2 ? 140 : 200} ${-40 + i * 46}`, LIGHT, 9);
    s += P('M80 270Q120 240 150 268T220 262', INK, 5);
    return s;
  }
  function clock(R, a1, a2) {
    let s = circle(0, 0, R + 18, '#E4DED5', INK, 12) + circle(0, 0, R, WHITE, INK, 10);
    for (let i = 0; i < 12; i++) s += P(pts([polar(0, 0, R - 18, i * 30), polar(0, 0, R - (i % 3 ? 40 : 60), i * 30)]), INK, i % 3 ? 5 : 10);
    s += P(pts([[0, 0], polar(0, 0, R * .5, a1)]), INK, 16) + P(pts([[0, 0], polar(0, 0, R * .8, a2)]), RED, 10) + circle(0, 0, 18, INK, INK, 0);
    return s;
  }
  function warn(p) { return G(P('M0 -70L66 46L-66 46Z', INK, 8, RED) + tx('!', 'title', 84, WHITE, 0, 36, 'middle'), { s: back(p) }); }

  /* ---------------- scene ---------------- */
  function scene(t) {
    let s = '';
    // 0. hook: the map, a twin on a straight route, other routes flash, "?"
    if (t < L[1] + .35) {
      const xo = exitOf(t, L[1]), tC = S('cualquier');
      let g = map(t, { ports: 1 });
      const u = clamp(.16 + t / 9);
      g += drawPoly(STRAIGHT, Math.min(1, u + .25), INK, 7, 'stroke-dasharray="20 16"');
      for (const [k, ctrl] of [[0, [[350, 950], [700, 980]]], [1, [[380, 300], [660, 330]]]]) {
        const p = lin(t, tC - .1 + k * .2, tC + .25 + k * .2), o = 1 - lin(t, L[1] - .3, L[1]);
        if (p > 0 && o > 0) g += G(drawPoly(cubic(A, ctrl[0], ctrl[1], B, 30), p, GRAY, 6, 'stroke-dasharray="12 14"'), { o });
      }
      const pl = onPath(STRAIGHT, u);
      g += G(jetTop(t, {}), { x: pl.p[0], y: pl.p[1], s: .56, r: pl.a });
      const q = back(lin(t, S('cruza') - .12, S('cruza') + .16));
      if (q > 0) g += G(tx('?', 'title', 250, RED, 0, 88, 'middle'), { x: 560, y: 900, s: q * (1 + .04 * Math.sin((t - S('cruza')) * 9)), r: 7 * Math.sin((t - S('cruza')) * 5) });
      s += G(g, { x: xo.x, o: xo.o });
    }
    // 1. two engines; it can fly on one
    if (t > L[1] - .15 && t < L[2] + .35) {
      const xo = exitOf(t, L[2]), e = out(lin(t, L[1] - .15, L[1] + .3)), tD = S('dos'), tU = S('uno');
      const fail = lin(t, tU - .15, tU + .2);
      let g = rect(40, 300, 1000, 890, SEA, 'none', 0, 0) + waves(t, 260, [[420, 0], [560, 80], [930, 30], [1060, 140], [1150, 60]]);
      const bob = 6 * Math.sin(t * 2.4);
      g += G(jetTop(t, { fail }), { x: 560, y: 740 + bob, s: 1.55 });
      [[-92, 0], [92, 1]].forEach(([y, i]) => {
        const p = lin(t, tD - .05 + i * .18, tD + .25 + i * .18), cx = 560 - 6 * 1.55, cy = 740 + bob + y * 1.55;
        if (p > 0) g += drawPoly(arc(cx, cy, 82, -90, 270, 40), p, RED, 9) + G(tx(String(i + 1), 'title', 70, RED, 0, 0, 'middle'), { x: cx + 140, y: cy + 26, s: back(p) });
      });
      g += puff(500, 740 + bob - 92 * 1.55, lin(t, tU - .05, tU + .9), 1.6) + puff(500, 740 + bob - 92 * 1.55, lin(t, tU + .4, tU + 1.4), 1.3);
      const xx = lin(t, tU + .05, tU + .3);
      if (xx > 0) g += cross(380, 740 + bob - 92 * 1.55, 70, xx, RED, 14);
      const ck = lin(t, S('solo') - .05, S('solo') + .3);
      if (ck > 0) g += check(860, 470, 150, ck);
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 2. a special permit: ETOPS
    if (t > L[2] - .15 && t < L[3] + .35) {
      const xo = exitOf(t, L[3]), e = out(lin(t, L[2] - .15, L[2] + .3)), tE = S('ETOPS');
      let g = G(paper(t), { x: 470, y: 760 + 500 * (1 - e), r: -3 + 2 * Math.sin(t * 1.5) });
      const st = lin(t, tE - .12, tE + .08);
      if (st > 0) g += G(rect(-210, -72, 420, 144, 'none', RED, 14, 18) + tx('ETOPS', 'title', 120, RED, 0, 44, 'middle'), { x: 500, y: 860, s: mix(1.8, 1, out(st)), r: -9, o: clamp(st * 3) });
      g += burst(500, 860, tE + .06, t, { n: 10, r0: 220, r1: 320, c: RED, w: 8 });
      const pm = back(lin(t, S('permiso') - .1, S('permiso') + .2));
      if (pm > 0) g += G(circle(0, 0, 54, RED, INK, 6) + star(0, 0, 30, 1, WHITE), { x: 660, y: 1000, s: pm });
      s += G(g, { x: xo.x, o: xo.o });
    }
    // 3. special maintenance: an error must not reach both engines
    if (t > L[3] - .15 && t < L[4] + .35) {
      const xo = exitOf(t, L[4]), e = out(lin(t, L[3] - .15, L[3] + .3)), tR = S('error'), tL = S('llegue');
      const F1 = [300, 620], F2 = [790, 620], RF = 135;
      let g = '';
      [F1, F2].forEach(([x, y], i) => { g += rect(x - 24, y - RF - 70, 48, 50, GRAY, INK, 6, 6) + P(`M${x - 260} ${y - RF - 70}L${x + 260} ${y - RF - 76}`, INK, 10) + lib.fanFront(x, y, RF, 20 + i * 9, { blades: 12 }); });
      // the mechanic at the left engine, wrench on its lower lip
      const wi = out(lin(t, L[3] - .1, L[3] + .5)), reach = io(lin(t, S('mantenimiento') - .1, S('mantenimiento') + .3));
      const ax = mix(-120, 470, wi), hand = [mix(ax - 60, F1[0] + 60, reach), mix(1000, F1[1] + RF + 30 + 10 * Math.sin(t * 9) * (reach >= 1 ? 1 : 0), reach)];
      const a = lib.actor({ x: ax, feetY: 1150, s: 1, hand, look: -.7, walk: wi < 1 ? 1 : 0, step: t * 11, mouth: t > tR ? 'o' : 'smile' });
      g += a.svg + G(rect(-10, -66, 20, 70, GRAY, INK, 5, 6) + P('M-22 -74Q0 -96 22 -74', INK, 8), { x: a.hand[0], y: a.hand[1], r: -30 });
      const w = lin(t, tR - .1, tR + .2);
      if (w > 0) g += G(warn(w), { x: F1[0], y: F1[1] - 10 });
      const jp = lin(t, tL - .3, tL + .25), wall = back(lin(t, tL + .05, tL + .3));
      if (jp > 0) g += drawPoly([[F1[0] + 150, F1[1] - 40], [545, F1[1] - 150], [F2[0] - 150, F1[1] - 40]], jp * .52, RED, 9, 'stroke-dasharray="18 12"');
      if (wall > 0) g += G(rect(-16, -150, 32, 300, RED, INK, 6, 8), { x: 545, y: 520, s: wall }) + cross(545, 470, 90, lin(t, tL + .2, tL + .45), RED, 16);
      const ck = lin(t, S('ambos') - .05, S('ambos') + .3);
      if (ck > 0) g += check(F2[0], F2[1], 150, ck);
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 4. re-hook: a clock decides
    if (t > L[4] - .15 && t < L[5] + .35) {
      const xo = exitOf(t, L[5]), e = back(lin(t, L[4] - .15, L[4] + .25)), tc = S('decide');
      const spin = 720 * io(lin(t, tc - .2, S('reloj') + .3)) + 30 * Math.max(0, t - S('reloj') - .3);
      let g = G(clock(230, -90 + spin / 12, -90 + spin), { x: 540, y: 750, s: e, r: 3 * Math.sin(t * 3) });
      g += burst(540, 750, S('reloj'), t, { n: 12, r0: 270, r1: 360, c: RED, w: 8 });
      s += G(g, { x: xo.x, o: xo.o });
    }
    // 5–8. the map: an engine fails mid-ocean → nearest airport; the circles; the route that stays inside them
    if (t > L[5] - .15) {
      const e = out(lin(t, L[5] - .15, L[5] + .3)), tF = S('falla'), tA = S('aeropuerto');
      let g = map(t, { ports: 1 });
      // circles: 60 MIN, then ETOPS
      const c60 = out(lin(t, S('60') - .15, S('60') + .3)), cE = io(lin(t, S('ETOPS', 2) - .25, S('ETOPS', 2) + .35));
      const R = mix(R60, RE, cE) * c60;
      if (R > 2) PORTS.forEach(([x, y]) => { g += `<circle cx="${x}" cy="${y}" r="${r2(R)}" fill="#FFFFFF" opacity=".45"/>` + `<circle cx="${x}" cy="${y}" r="${r2(R)}" fill="none" stroke="${INK}" stroke-width="6" stroke-dasharray="16 12"/>`; });
      const l60 = back(lin(t, S('minutos') - .1, S('minutos') + .2)) * (1 - lin(t, S('ETOPS', 2) - .2, S('ETOPS', 2)));
      if (l60 > 0) g += G(rect(-110, -42, 220, 84, WHITE, INK, 7, 12) + tx('60 MIN', 'title', 56, INK, 0, 20, 'middle'), { x: 330, y: 1040, s: l60 });
      const lE = back(lin(t, S('ETOPS', 2) - .05, S('ETOPS', 2) + .25)) * (1 - lin(t, L[7] + .2, L[7] + .5));
      if (lE > 0) g += G(rect(-120, -42, 240, 84, WHITE, RED, 8, 12) + tx('ETOPS', 'title', 60, RED, 0, 22, 'middle'), { x: 330, y: 1040, s: lE });
      // the jet: mid-ocean, an engine fails, it turns to the nearest airport (I1)
      const tEnd8 = L[7] - .2;
      if (t < tEnd8 + .3) {
        const o = 1 - lin(t, tEnd8, tEnd8 + .3);
        const cruise = [mix(430, 540, lin(t, L[5] - .2, tF)), 560];
        const turn = io(lin(t, S('llegar') - .3, tA + .1));
        const path = cubic(cruise, [640, 560], [560, 400], [I1[0] + 60, I1[1] + 20], 30);
        const pos = turn > 0 ? onPath(path, turn) : { p: cruise, a: 0 };
        if (turn > 0) g += G(drawPoly(path, Math.min(1, turn + .35), RED, 7, 'stroke-dasharray="16 12"'), { o });
        g += G(jetTop(t, { fail: lin(t, tF - .05, tF + .25) }), { x: pos.p[0], y: pos.p[1], s: .4, r: pos.a, o });
        if (t < tF + 1.6) g += puff(pos.p[0] - 20, pos.p[1] - 36, lin(t, tF, tF + 1.1), .9);
        const rg = lin(t, tA - .05, tA + .25);
        if (rg > 0) g += G(drawPoly(arc(I1[0], I1[1], 62, -90, 270, 40), rg, RED, 9) + burst(I1[0], I1[1], tA, t, { n: 9, r0: 70, r1: 130, c: RED, w: 7 }), { o: 1 - lin(t, S('60') - .2, S('60')) });
      }
      // the payoff picture: the straight route leaves the circles (✗); the bent one stays inside (✓)
      const t8 = L[7];
      const sp = lin(t, t8 - .1, t8 + .5);
      if (sp > 0) {
        g += drawPoly(STRAIGHT, sp, INK, 7, 'stroke-dasharray="20 16"');
        const gr = lin(t, S('aleja') - .2, S('aleja') + .2);
        if (gr > 0) g += drawPoly(GAP, gr, RED, 12) + cross(540, 660, 110, lin(t, S('aleja'), S('aleja') + .3));
        const rp = lin(t, S('tiempo', 2) - .3, S('aeropuerto', 2) + .2);
        if (rp > 0) {
          g += drawPoly(ROUTE, rp, RED, 10);
          const fp = onPath(ROUTE, io(lin(t, S('tiempo', 2) - .1, S('Sigue') + .6)));
          g += G(jetTop(t, {}), { x: fp.p[0], y: fp.p[1], s: .36, r: fp.a });
        }
        const ck = lin(t, S('aeropuerto', 2) - .05, S('aeropuerto', 2) + .3);
        if (ck > 0) g += check(560, 300 + 60, 120, ck);
        const tsg = S('Sigue');
        for (const [x, y, d] of [[300, 360, 0], [820, 380, .14], [130, 900, .28], [960, 930, .42], [560, 1100, .56]]) { const q = lin(t, tsg + d, tsg + d + .3); if (q > 0) g += star(x, y, 26 * back(q) * (1 + .22 * Math.sin((t - tsg - d) * 7)), 1); }
      }
      s += G(g, { x: 900 * (1 - e), o: e });
    }
    return s;
  }

  return {
    titles: [
      { time: 0, parts: [['¿CUALQUIER', 'ink'], ['RUTA?', 'red']] },
      { at: 'Tiene', offset: -.1, parts: [['DOS', 'ink'], ['MOTORES', 'red']] },
      { at: 'Para', offset: -.1, parts: [['PERMISO', 'ink'], ['ETOPS', 'red']] },
      { at: 'mantenimiento', offset: -.3, parts: [['MANTENIMIENTO', 'ink'], ['ESPECIAL', 'red']] },
      { at: 'Pero', offset: -.1, parts: [['OJO', 'red']] },
      { at: 'reloj', offset: -.1, parts: [['UN', 'ink'], ['RELOJ', 'red']] },
      { at: 'Si', offset: -.1, parts: [['SI FALLA', 'ink'], ['UN MOTOR…', 'red']] },
      { at: 'aeropuerto', offset: -.1, parts: [['A UN', 'ink'], ['AEROPUERTO', 'red']] },
      { at: '60', offset: -.1, parts: [['TIEMPO', 'ink'], ['MÁXIMO', 'red']] },
      { at: 'Por', n: 3, offset: -.1, parts: [['CERCA DE', 'ink'], ['UN AEROPUERTO', 'red']] },
      { at: 'Sigue', offset: -.1, parts: [['MAÑANA,', 'ink'], ['OTRO DATO', 'red']] }
    ],
    keys: ['cualquier', 'dos', 'ETOPS', 'error', 'reloj', 'falla', 'máximo', 'nunca'],
    punch: ['ruta', 'solo', 'ETOPS', 'error', 'reloj', 'aeropuerto', 'minutos', 'nunca'],
    gestures: [
      { at: 'ruta', kind: 'palms' }, { at: 'dos', kind: 'count' }, { at: 'Pero', kind: 'stop' },
      { at: 'aeropuerto', kind: 'point' }, { at: 'aleja', kind: 'palms' }, { at: 'Sigue', kind: 'point' }
    ],
    moves: [
      { at: 'Si', offset: -.4, to: { x: 560, y: 1180, s: .5, pose: 'stand' } },
      { at: 'Sigue', offset: -.3, to: 'corner' }
    ],
    sfx: [
      { time: 0, sound: 'air-long', gain: -16 }, { time: .1, sound: 'pop2', gain: -17 },
      { at: 'cualquier', sound: 'whoosh-soft', gain: -15 }, { at: 'ruta', sound: 'pop', gain: -12 },
      { at: 'Tiene', offset: -.15, sound: 'whoosh', gain: -14 }, { at: 'dos', sound: 'tick', gain: -14 }, { at: 'dos', offset: .18, sound: 'tick2', gain: -14 },
      { at: 'uno', sound: 'whoosh-drop', gain: -13 }, { at: 'solo', sound: 'confirm2', gain: -13 },
      { at: 'Para', offset: -.15, sound: 'whoosh', gain: -14 }, { at: 'permiso', sound: 'page-flip', gain: -14 }, { at: 'ETOPS', sound: 'hit', gain: -10 },
      { at: 'mantenimiento', offset: -.4, sound: 'step1', gain: -19 }, { at: 'mantenimiento', offset: -.1, sound: 'step2', gain: -19 }, { at: 'mantenimiento', offset: .25, sound: 'metal-click', gain: -14 },
      { at: 'error', sound: 'error', gain: -12 }, { at: 'llegue', sound: 'whoosh-short', gain: -14 }, { at: 'llegue', offset: .2, sound: 'metal-hit', gain: -12 }, { at: 'ambos', sound: 'confirm', gain: -13 },
      { at: 'Pero', sound: 'whoosh-drop', gain: -12 }, { at: 'decide', sound: 'tick', gain: -14 }, { at: 'decide', offset: .25, sound: 'tick2', gain: -14 }, { at: 'reloj', sound: 'tick3', gain: -12 },
      { at: 'Si', offset: -.2, sound: 'whoosh', gain: -14 }, { at: 'falla', sound: 'whoosh-drop', gain: -13 }, { at: 'llegar', sound: 'air-short', gain: -15 }, { at: 'aeropuerto', sound: 'pop', gain: -11 },
      { at: '60', sound: 'bubble', gain: -14 }, { at: 'minutos', sound: 'pop2', gain: -14 }, { at: 'ETOPS', n: 2, sound: 'whoosh-soft', gain: -13 }, { at: 'ETOPS', n: 2, offset: .2, sound: 'pop', gain: -13 },
      { at: 'Por', n: 3, offset: -.15, sound: 'whoosh-short', gain: -15 }, { at: 'aleja', sound: 'error', gain: -13 },
      { at: 'tiempo', n: 2, sound: 'air-long', gain: -15 }, { at: 'aeropuerto', n: 2, sound: 'confirm', gain: -12 }, { at: 'Sigue', sound: 'sparkle', gain: -12 }
    ],
    tail: .7,
    scene
  };
};
