'use strict';
/* "¿Por qué este avión se quedó sin combustible?" — Air Transat 236 (Airbus A330-243 C-GITS, 24-8-2001),
 * GPIAA final report 22/ACCID/2001.
 * Relay: night ocean, the jet flies on while the fuel gauge falls to empty, big red "?" →
 * calendar AGOSTO 2001 + a map: the jet crosses the ATLÁNTICO →
 * a tank fills past the MÍNIMO line ("?" → check) →
 * night ocean again: the tank drains fast, the line flashes →
 * front view of the jet: one fan stops (puff), then the other; the jet sinks →
 * re-hook (LA TRAMPA): a calendar marker hops back several days, a hangar, a crane lowers an engine under a "?" →
 * engine change: old engine out, new one in; the hydraulic pump rises to its seat and hits the fuel tube: NO ENCAJA →
 * payoff: parts from two bins A and B; the blue hydraulic hose presses on the orange fuel tube, shakes, rubs…
 * and the tube cracks, fuel drips out →
 * night: the silent jet glides down to the AZORES runway (19 MIN ring) → 306 small figures appear, arms up, big check. */
module.exports = ({ lib, words, tx }) => {
  const S = (q, n) => words.start(q, n), E = (q, n) => words.end(q, n);
  const { G, P, pts, circle, rect, lin, out, inn, io, back, clamp, mix, polar, drawPoly, arc, cubic, check, star, burst, r2, hash } = lib;
  const { INK, RED, WHITE, GRAY, LIGHT, DARK, SKY } = lib;
  const NIGHT = '#2B3550', SEA = '#3E5478', SEA2 = '#6A82AA', FUEL = '#E9B44C', FUEL2 = '#B97A14', HYD = '#4E79C9', MOON = '#F4EFD8',
    STEEL = '#E4DED5', SAND = '#E9DDBF', MAPSEA = '#CFDDEE';
  const L = Array.from({ length: 10 }, (_, i) => words.list.find(w => w.line === i).start);
  const exitOf = (t, a) => { const u = lin(t, a - .08, a + .3); return { x: -1100 * inn(u), o: 1 - u }; };

  /* ---------------- drawings ---------------- */
  function nightBox(id, inner, t, o = 1, moon = [930, 400]) {
    if (o <= .001) return '';
    let s = `<rect x="60" y="320" width="960" height="860" rx="40" fill="${NIGHT}"/>`;
    s += circle(moon[0], moon[1], 40, MOON, 'none', 0);
    for (let i = 0; i < 12; i++) {
      const x = 110 + 78 * i + 24 * hash(i + 3), y = 360 + 200 * hash(i + 11);
      if (Math.hypot(x - moon[0], y - moon[1]) < 70) continue;
      s += `<circle cx="${r2(x)}" cy="${r2(y)}" r="4" fill="${WHITE}" opacity="${r2(.45 + .45 * Math.sin(t * 3 + i * 1.7))}"/>`;
    }
    return G(`<defs><clipPath id="${id}"><rect x="60" y="320" width="960" height="860" rx="40"/></clipPath></defs><g clip-path="url(#${id})">${s}${inner}</g>`, { o });
  }
  function sea(y, t, amp = 9) {
    const ps = []; for (let x = 40; x <= 1040; x += 20) ps.push([x, y + amp * Math.sin(x / 70 + t * 2.2)]);
    return P(pts(ps) + 'L1040 1200L40 1200Z', 'none', 0, SEA) + P(pts(ps), '#8FA6C8', 6) +
      P(pts(ps.map(([x, yy]) => [x, yy + 70 + .6 * amp * Math.sin(x / 50 - t * 1.7)])), SEA2, 5);
  }
  function jet(t, on = 1) { // lib.plane with exhaust streaks while the engines run; origin = wheels
    let s = '';
    if (on > 0) for (let k = 0; k < 3; k++) {
      const ph = (t * 2.2 + k / 3) % 1, x = -60 - 150 * ph;
      s += P(`M${r2(x)} ${-40 + 9 * k}L${r2(x - 60)} ${-40 + 9 * k}`, LIGHT, 6, 'none', `opacity="${r2(on * (1 - ph))}"`);
    }
    return s + lib.plane();
  }
  function gaugeFuel(level) { // origin = needle pivot; level 1 full → 0 empty (red zone on the left)
    let s = rect(-190, -190, 380, 250, WHITE, INK, 9, 24);
    s += P(pts(arc(0, 0, 150, 180, 360, 40)), INK, 9);
    s += drawPoly(arc(0, 0, 122, 184, 218, 12), 1, RED, 22);
    for (let a = 190; a <= 350; a += 20) { const [x0, y0] = polar(0, 0, 108, a), [x1, y1] = polar(0, 0, 132, a); s += P(`M${r2(x0)} ${r2(y0)}L${r2(x1)} ${r2(y1)}`, INK, 6); }
    s += P('M0 -96Q-26 -62 -26 -46Q-26 -20 0 -20Q26 -20 26 -46Q26 -62 0 -96Z', INK, 6, FUEL);
    const a = mix(192, 342, clamp(level)), [nx, ny] = polar(0, 0, 124, a);
    return s + P(`M0 0L${r2(nx)} ${r2(ny)}`, RED, 12) + circle(0, 0, 18, INK, 'none', 0);
  }
  function calendar(y2001 = 1) { // origin = centre, 320×340
    let s = rect(-160, -170, 320, 340, WHITE, INK, 9, 16) + rect(-160, -170, 320, 96, RED, INK, 9, 16) + circle(-90, -170, 12, WHITE, INK, 6) + circle(90, -170, 12, WHITE, INK, 6);
    s += tx('AGOSTO', 'title', 66, WHITE, 0, -97, 'middle');
    if (y2001 > 0) s += G(tx('2001', 'title', 130, INK, 0, 50, 'middle'), { y: 40, s: y2001 });
    return s;
  }
  const ROUTE = cubic([235, 930], [420, 740], [660, 740], [845, 930], 40);
  function routeAt(p) { const i = clamp(p) * 40, k = Math.min(39, Math.floor(i)), u = i - k, a = ROUTE[k], b = ROUTE[k + 1]; return { x: mix(a[0], b[0], u), y: mix(a[1], b[1], u), r: Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI }; }
  function map(t, prog, lab) {
    let s = `<defs><clipPath id="mapc"><rect x="80" y="720" width="920" height="400" rx="30"/></clipPath></defs><g clip-path="url(#mapc)">`;
    s += rect(80, 720, 920, 400, MAPSEA, 'none', 0, 30);
    for (let i = 0; i < 9; i++) { const x = 330 + 70 * (i % 5) + 30 * hash(i), y = 1000 - 70 * Math.floor(i / 5) + 20 * hash(i + 4); s += P(`M${r2(x)} ${r2(y)}q14 -10 28 0t28 0`, '#9FB3C8', 5); }
    s += P('M60 700L250 700Q220 800 262 860Q228 950 270 1030Q240 1080 252 1140L60 1140Z', INK, 8, SAND);
    s += P('M1020 700L840 700Q872 790 830 850Q872 930 822 1010Q862 1070 850 1140L1020 1140Z', INK, 8, SAND);
    s += '</g>' + rect(80, 720, 920, 400, 'none', INK, 9, 30);
    s += drawPoly(ROUTE, prog, INK, 6, 'stroke-dasharray="16 14"');
    if (lab > 0) s += G(tx('ATLÁNTICO', 'title', 64, INK, 0, 0, 'middle'), { x: 545, y: 1085, s: lab });
    return s;
  }
  function tank(level, t, id, { line = 1, warn = 0 } = {}) { // origin = centre, 280×560; level 0..1; the MÍNIMO line at .45
    const H = 560, W = 280, top = -H / 2, y = H / 2 - H * clamp(level);
    const ps = []; for (let x = -W / 2 - 10; x <= W / 2 + 10; x += 14) ps.push([x, y + 7 * Math.sin(x / 26 + t * 4)]);
    let s = rect(-W / 2, top, W, H, WHITE, INK, 10, 40) + rect(-40, top - 34, 80, 34, LIGHT, INK, 7, 6);
    s += `<defs><clipPath id="${id}"><rect x="${-W / 2 + 5}" y="${top + 5}" width="${W - 10}" height="${H - 10}" rx="36"/></clipPath></defs>`;
    s += `<g clip-path="url(#${id})">` + P(pts(ps) + `L${W / 2 + 10} ${H / 2}L${-W / 2 - 10} ${H / 2}Z`, 'none', 0, FUEL) + P(pts(ps), FUEL2, 6) + '</g>';
    s += rect(-W / 2, top, W, H, 'none', INK, 10, 40);
    const ym = H / 2 - H * .45;
    if (line > 0) s += drawPoly([[-W / 2 - 34, ym], [W / 2 + 34, ym]], line, RED, 9, 'stroke-dasharray="20 12"');
    if (warn > 0) s += rect(-W / 2 - 24, top - 24, W + 48, H + 48, 'none', RED, 10, 56).replace('/>', ` opacity="${r2(warn)}"/>`);
    return s;
  }
  function nozzle() { // origin = tip, pointing down; hose to the upper right
    return P('M34 -96Q150 -110 230 -260', INK, 26) + P('M34 -96Q150 -110 230 -260', DARK, 12) + P('M0 0L0 -44', INK, 20) + rect(-36, -124, 72, 86, RED, INK, 8, 14);
  }
  function spinPhi(t, stopAt, w = 640, T = .9) { // fan angle: spins at w deg/s, then coasts to a stop after stopAt
    if (t < stopAt) return w * t;
    const d = Math.min(t - stopAt, T); return w * stopAt + w * (d - d * d / (2 * T));
  }
  function frontJet(t, phiL, phiR, offL, offR) { // origin = fuselage centre; L = engine on the viewer's left
    let s = P('M-18 -120L-12 -330L12 -330L18 -120Z', INK, 8, RED);
    s += P('M-215 -150L-24 -118M24 -118L215 -150', INK, 18) + P('M-215 -150L-24 -118M24 -118L215 -150', WHITE, 6);
    s += P('M-110 26L-470 -46L-470 -20L-110 62Z', INK, 8, WHITE) + P('M110 26L470 -46L470 -20L110 62Z', INK, 8, WHITE);
    s += circle(0, 0, 130, WHITE, INK, 10) + P('M-92 -44L-42 -76L42 -76L92 -44L62 -22L-62 -22Z', INK, 6, SKY) + P('M0 -76L0 -22', INK, 5);
    [[-250, phiL, offL], [250, phiR, offR]].forEach(([x, phi, off]) => {
      s += rect(x - 16, 2, 32, 60, LIGHT, INK, 6, 6);
      s += G(lib.fanFront(0, 0, 330, phi), { x, y: 150, s: .27 });
      if (off > 0) s += circle(x, 150, 92, DARK, 'none', 0).replace('/>', ` opacity="${r2(.35 * off)}"/>`);
    });
    return s;
  }
  function puff(x, y, t0, t) { // grey smoke puffs rising from a stopped engine
    let s = ''; if (t < t0) return s;
    for (let i = 0; i < 4; i++) { const u = lin(t, t0 + i * .12, t0 + i * .12 + 1.1); if (u <= 0 || u >= 1) continue; s += circle(x + 30 * (hash(i + 2) - .5) + 40 * u * (i % 2 ? 1 : -1), y - 60 - 160 * out(u), 18 + 26 * u, '#CFCAC2', 'none', 0).replace('/>', ` opacity="${r2(.85 * (1 - u))}"/>`); }
    return s;
  }
  function calGrid(cell) { // month card: 4 rows × 7 days, red ring on cell (0-based)
    let s = rect(-190, -170, 380, 330, WHITE, INK, 9, 16) + rect(-190, -170, 380, 74, RED, INK, 9, 16);
    s += tx('AGOSTO', 'title', 50, WHITE, 0, -114, 'middle');
    for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) s += rect(-166 + c * 48, -76 + r * 56, 40, 42, '#EFEAE3', 'none', 0, 6);
    const r = Math.floor(cell / 7), c = cell % 7;
    return s + circle(-146 + c * 48, -55 + r * 56, 28, 'none', RED, 8);
  }
  function hangarBack() { return P('M-330 0L-330 -330Q0 -520 330 -330L330 0Z', INK, 10, '#E9E4DC') + P('M-330 0L330 0', INK, 10); }
  function hangarFront() { return P('M-330 0L-330 -330Q0 -520 330 -330L330 0', INK, 12) + P('M-330 -330L-390 -300L-390 0M330 -330L390 -300L390 0', INK, 8) + P('M-390 -260L-330 -280M-390 -150L-330 -170M330 -280L390 -260M330 -170L390 -150', LIGHT, 6); }
  function engineSmall() { return rect(-52, -30, 104, 60, WHITE, INK, 7, 26) + P('M-36 -30Q-50 0 -36 30', INK, 5) + P('M40 -22L62 -12L62 12L40 22', INK, 6, STEEL); }
  /* engine change close-up (local coords around the core axis) */
  const FT = 'M-330 236C-180 272 -20 268 120 246S300 214 340 150';
  function engineSide(old = 0) {
    let s = rect(-350, -330, 820, 52, WHITE, INK, 9, 10) + P('M-150 -280L-90 -150L230 -110L260 -280Z', INK, 8, LIGHT);
    s += P('M-210 -150L290 -104L400 -44L400 44L290 104L-210 150Z', INK, 9, STEEL) + P('M-110 -141L-110 141M0 -131L0 131M110 -121L110 121M210 -112L210 112', LIGHT, 5) + P('M290 -104L290 104', INK, 6);
    s += rect(-420, -235, 220, 470, WHITE, INK, 10, 60) + P('M-385 -205L-385 205M-350 -220L-350 220', LIGHT, 6);
    s += rect(-130, 140, 330, 52, LIGHT, INK, 7, 12);
    if (old > 0) s += P('M-420 -235L-210 -150L290 -104L400 -44L400 44L290 104L-210 150L-420 235Z', 'none', 0, DARK, `opacity="${r2(.22 * old)}"`);
    return s;
  }
  const fuelTube = d => P(d, INK, 30) + P(d, FUEL, 16);
  function pump() { return rect(-60, -44, 120, 88, '#C9D3E2', INK, 8, 14) + circle(0, 0, 24, WHITE, INK, 6) + rect(-26, -62, 52, 20, LIGHT, INK, 6, 4); }
  /* payoff close-up: straight fuel tube + flexible hydraulic hose; yLow = lowest point of the hose */
  const TUBE = { x0: 90, x1: 740, y: 700 }, CX = 420;
  function tubeBig() {
    const d = `M${TUBE.x0} ${TUBE.y}L${TUBE.x1} ${TUBE.y}`;
    let s = P(d, INK, 50) + P(d, FUEL, 34) + P(`M${TUBE.x0 + 10} ${TUBE.y - 8}L${TUBE.x1 - 10} ${TUBE.y - 8}`, '#F6D48E', 6);
    for (const x of [TUBE.x0, TUBE.x1]) s += rect(x - 26, TUBE.y - 36, 52, 72, LIGHT, INK, 8, 8);
    return s;
  }
  function hosePts(yLow) { return [...cubic([790, 440], [570, 440], [530, yLow], [CX, yLow], 16), ...cubic([CX, yLow], [310, yLow], [270, 450], [80, 450], 16).slice(1)]; }
  function hoseBig(yLow) {
    const d = pts(hosePts(yLow));
    let s = P(d, INK, 44) + P(d, HYD, 28);
    s += P(d, '#9DB8E6', 5, 'none', 'stroke-dasharray="10 16"');
    return s + rect(766, 404, 52, 72, LIGHT, INK, 8, 8) + rect(54, 414, 52, 72, LIGHT, INK, 8, 8);
  }
  function bin(letter, fill) { return P('M-120 -64L120 -64L96 64L-96 64Z', INK, 9, fill) + circle(0, 4, 40, WHITE, INK, 7) + tx(letter, 'title', 58, INK, 0, 26, 'middle'); }
  function drop(x, y, k = 1) { return P(`M${r2(x)} ${r2(y - 16 * k)}Q${r2(x - 11 * k)} ${r2(y)} ${r2(x)} ${r2(y + 8 * k)}Q${r2(x + 11 * k)} ${r2(y)} ${r2(x)} ${r2(y - 16 * k)}Z`, INK, 3, FUEL); }
  function island(t) {
    let s = P('M600 1012Q640 940 760 930Q900 920 1000 950L1060 1012Z', INK, 8, '#7E8C6A');
    s += P('M690 952L1000 952', DARK, 20) + P('M710 952L740 952M780 952L810 952M850 952L880 952M920 952L950 952', WHITE, 4);
    for (let i = 0; i < 6; i++) s += circle(700 + 58 * i, 966, 4, '#FFE7A0', 'none', 0).replace('/>', ` opacity="${r2(.6 + .4 * Math.sin(t * 6 + i))}"/>`);
    return s;
  }
  function person(x, y, up = 0, c = INK) {
    const ay = mix(-4, -26, up), ax = mix(12, 10, up);
    return circle(x, y - 26, 11, WHITE, c, 5) + P(`M${x} ${y - 14}L${x} ${y + 10}M${r2(x - ax)} ${r2(y + ay)}L${x} ${y - 6}L${r2(x + ax)} ${r2(y + ay)}M${x} ${y + 10}L${x - 9} ${y + 24}M${x} ${y + 10}L${x + 9} ${y + 24}`, c, 5);
  }

  /* ---------------- scene ---------------- */
  function scene(t) {
    let s = '';
    // 0. hook: night ocean, the jet flies on, the fuel needle falls to empty, big "?"
    if (t < L[1] + .35) {
      const xo = exitOf(t, L[1]), tq = S('combustible');
      let inner = sea(1030, t);
      inner += G(jet(t, 1), { x: 540 + 22 * t, y: 840 + 9 * Math.sin(t * 2.1), s: 1.45, r: -2 });
      const lvl = mix(.72, .02, io(lin(t, 0, tq + .35)));
      inner += G(gaugeFuel(lvl), { x: 285, y: 500, s: .85 * mix(.9, 1, out(lin(t, 0, .3))) });
      if (lvl < .12) inner += circle(285, 500 - 40, 150 + 8 * Math.sin(t * 10), 'none', RED, 8).replace('/>', ` opacity="${r2(.5 + .5 * Math.sin(t * 10))}"/>`);
      const q = back(lin(t, tq - .05, tq + .22));
      if (q > 0) inner += G(tx('?', 'title', 300, RED, 0, 100, 'middle'), { x: 790, y: 470, s: q * (1 + .04 * Math.sin((t - tq) * 9)), r: 6 * Math.sin((t - tq) * 5) });
      s += G(nightBox('n0', inner, t, 1, [960, 380]), { x: xo.x, o: xo.o });
    }
    // 1. calendar AGOSTO 2001 + map: the jet crosses the Atlantic
    if (t > L[1] - .1 && t < L[2] + .35) {
      const xo = exitOf(t, L[2]), e = out(lin(t, L[1] - .1, L[1] + .25)), ta = S('Airbus'), tat = S('Atlántico');
      const prog = io(lin(t, ta - .2, tat + .5));
      let g = map(t, prog, back(lin(t, tat - .05, tat + .2)));
      const p = routeAt(prog), pin = back(lin(t, ta - .25, ta + .05));
      if (pin > 0) g += G(G(lib.plane(), { y: 76 }), { x: p.x, y: p.y, s: .45 * pin, r: p.r });
      const tag = back(lin(t, S('A330') - .05, S('A330') + .2));
      if (tag > 0) g += G(rect(-96, -40, 192, 80, RED, INK, 7, 16) + tx('A330', 'title', 58, WHITE, 0, 21, 'middle'), { x: p.x, y: p.y - 100, s: tag });
      g += G(calendar(back(lin(t, S('2001') - .05, S('2001') + .2))), { x: 285, y: 520, s: .85 * back(lin(t, L[1] - .05, L[1] + .25)), r: -4 });
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 2. loaded wrong? the tank fills past the MÍNIMO line; "?" becomes a check
    if (t > L[2] - .1 && t < L[3] + .35) {
      const xo = exitOf(t, L[3]), e = out(lin(t, L[2] - .1, L[2] + .25)), tm = S('mal'), tn = S('No'), tma = S('más'), tmi = S('mínimo');
      const lvl = mix(.12, .5, io(lin(t, L[2], tma + .1))) + .3 * io(lin(t, tma + .1, E('mínimo') + .3));
      const fill = lin(t, L[2] - .1, L[2] + .1) * (1 - lin(t, E('mínimo'), E('mínimo') + .3));
      let g = '';
      if (fill > 0) { const top = 790 + 280 - 560 * lvl; g += P(`M380 482L380 ${r2(top)}`, FUEL, 14, 'none', `opacity="${r2(fill)}"`); }
      g += G(tank(lvl, t, 'tk2', { line: lin(t, tma - .3, tma) }), { x: 380, y: 790 });
      g += G(nozzle(), { x: 380, y: 440 - 30 * (1 - fill), o: .3 + .7 * fill });
      const mp = back(lin(t, tmi - .1, tmi + .15));
      if (mp > 0) g += G(tx('MÍNIMO', 'title', 60, RED, 0, 0, 'start'), { x: 560, y: 840, s: mp });
      const q = back(lin(t, tm - .05, tm + .2)) * (1 - lin(t, tn - .05, tn + .12));
      if (q > .01) g += G(tx('?', 'title', 240, RED, 0, 80, 'middle'), { x: 760, y: 500, s: q, r: 6 * Math.sin((t - tm) * 6) });
      const ck = lin(t, tn, tn + .3);
      if (ck > 0) g += check(770, 520, 220, ck) + burst(770, 520, tn + .2, t, { n: 10, r0: 130, r1: 200 });
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 3. in mid-ocean the fuel starts to disappear: the tank drains past the line
    if (t > L[3] - .1 && t < L[4] + .35) {
      const xo = exitOf(t, L[4]), e = out(lin(t, L[3] - .1, L[3] + .25)), tc = S('combustible', 2), td = S('desaparecer');
      const lvl = mix(.8, .08, io(lin(t, tc - .2, E('desaparecer') + .5)));
      let inner = sea(1020, t);
      inner += G(jet(t, 1), { x: 400, y: 840 + 8 * Math.sin(t * 2.1), s: 1.12 });
      const warn = lvl < .45 ? .55 + .45 * Math.sin(t * 12) : 0;
      inner += G(tank(lvl, t, 'tk3', { warn }), { x: 845, y: 700, s: .62 });
      inner += burst(845, 700, td, t, { n: 10, r0: 220, r1: 300 });
      s += G(nightBox('n3', inner, t, 1, [150, 400]), { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 4. one engine stops… then the other (front view); the jet sinks
    if (t > L[4] - .1 && t < L[5] + .35) {
      const xo = exitOf(t, L[4 + 1]), e = out(lin(t, L[4] - .1, L[4] + .25)), ta = S('apaga'), to = S('otro');
      const offL = lin(t, ta, ta + .5), offR = lin(t, to, to + .5);
      const sink = io(lin(t, to + .2, L[5] + .3));
      let g = G(frontJet(t, spinPhi(t, ta), spinPhi(t, to), offL, offR), { x: 540, y: 660 + 70 * sink, s: 1, r: 2 * Math.sin(t * 1.5) });
      g += puff(290, 810 + 70 * sink, ta, t) + puff(790, 810 + 70 * sink, to, t);
      g += drawPoly(arc(290, 810, 118, -90, 270, 50), lin(t, ta + .1, ta + .45), RED, 9) + drawPoly(arc(790, 810, 118, -90, 270, 50), lin(t, to + .1, to + .45), RED, 9);
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 5. re-hook: the calendar marker hops back several days; a hangar; a crane lowers an engine under a "?"
    if (t > L[5] - .1 && t < L[6] + .35) {
      const xo = exitOf(t, L[6]), e = out(lin(t, L[5] - .1, L[5] + .25)), tdi = S('días'), tan = S('antes'), tmo = S('montó');
      const k = io(lin(t, tdi - .15, E('antes') + .1)), hop = Math.min(6, Math.floor(k * 6.999)), cell = 23 - hop;
      const hp = 1 + .12 * Math.sin(clamp((k * 6.999 - hop)) * Math.PI);
      let g = G(hangarBack(), { x: 700, y: 1110 });
      g += G(lib.plane(), { x: mix(1150, 690, out(lin(t, L[5] - .1, S('trampa') + .3))), y: 1100, s: .95 });
      const low = io(lin(t, tmo - .25, tan + .25)), ey = mix(800, 1055, low);
      g += P(`M708 720L708 ${r2(ey - 30)}`, INK, 6) + P(`M690 ${r2(ey - 44)}L708 ${r2(ey - 30)}L726 ${r2(ey - 44)}`, INK, 6);
      g += G(engineSmall(), { x: 708, y: ey, s: 1.1 });
      g += G(hangarFront(), { x: 700, y: 1110 });
      const q = back(lin(t, tmo - .05, tmo + .2));
      if (q > 0) g += G(tx('?', 'title', 170, RED, 0, 60, 'middle'), { x: 840, y: 640, s: q, r: 6 * Math.sin((t - tmo) * 6) });
      g += G(calGrid(cell), { x: 270, y: 520, s: .9 * back(lin(t, L[5] - .1, L[5] + .2)) * (hop > 0 ? hp : 1), r: -3 });
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 6. engine change: old one out, new one in; the hydraulic pump rises and hits the fuel tube
    if (t > L[6] - .1 && t < L[7] + .35) {
      const xo = exitOf(t, L[7]), e = out(lin(t, L[6] - .1, L[6] + .25)), tc = S('cambiarle'), tb = S('bomba'), te = S('encajaba');
      const gone = inn(lin(t, tc - .1, tc + .35)), come = out(lin(t, tc + .2, S('motor', 2) + .35));
      let g = '';
      if (gone < 1) g += G(engineSide(1), { x: 520 + 1000 * gone, y: 650, s: .95 });
      if (come > 0) {
        let eng = engineSide(0);
        const seat = lin(t, tb - .1, tb + .2);
        if (seat > 0) eng += rect(55, 194, 120, 88, 'none', RED, 6, 14).replace('/>', ` stroke-dasharray="14 10" opacity="${r2(seat)}"/>`);
        eng += fuelTube(FT);
        const rise = out(lin(t, tb - .2, te - .02)), hit = lin(t, te - .02, te + .45);
        const shake = hit > 0 && hit < 1 ? 7 * Math.sin(t * 70) * (1 - hit) : 0;
        const py = mix(560, 319, rise) + 26 * out(hit) + shake;
        const pin = lin(t, tb - .3, tb - .05);
        if (pin > 0) eng += G(pump(), { x: 115 + shake * .6, y: py, o: pin });
        const lb = back(lin(t, tb - .05, tb + .2));
        if (lb > 0) eng += G(tx('BOMBA', 'title', 50, INK, 0, 0, 'middle'), { x: 115, y: py + 100, s: lb });
        if (hit > 0) eng += drawPoly(arc(115, 252, 66, -90, 270, 40), clamp(hit * 2), RED, 9) + burst(115, 252, te, t, { n: 10, r0: 70, r1: 130 });
        g += G(eng, { x: 520 - 1000 * (1 - come), y: 650, s: .95 });
        const ne = back(lin(t, te + .05, te + .3));
        if (ne > 0) g += G(rect(-180, -48, 360, 96, RED, INK, 8, 18) + tx('NO ENCAJA', 'title', 64, WHITE, 0, 23, 'middle'), { x: 290, y: 1050, s: ne, r: -4 });
      }
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 7. payoff: parts of two versions (bins A, B); the hydraulic hose presses on the fuel tube, rubs… and cracks it
    if (t > L[7] - .1 && t < L[8] + .8) {
      const xo = exitOf(t, L[8] + .45), e = out(lin(t, L[7] - .1, L[7] + .25)), tp = S('piezas'), tv = S('versiones'), th = S('hidráulico'), tr = S('rozaba'), ta = S('agrietarlo');
      let g = '';
      const binsIn = back(lin(t, L[7] + .1, L[7] + .4)), binsOut = lin(t, S('tubo') - .1, S('tubo') + .35);
      if (binsOut < 1) g += G(G(bin('A', '#E4DED5'), { x: 250, y: 1060, s: binsIn }) + G(bin('B', WHITE), { x: 640, y: 1060, s: binsIn }), { y: 300 * inn(binsOut), o: 1 - binsOut });
      const ft = out(lin(t, tp - .1, tp + .4)), ho = out(lin(t, tv - .2, tv + .35));
      if (ft > 0) g += G(tubeBig(), { x: mix(250 - 450 * .3, 0, ft), y: mix(1040 - 700 * .3, 0, ft), s: mix(.3, 1, ft), o: clamp(ft * 3) });
      const press = io(lin(t, th - .1, tr + .15)), yLow = mix(590, 655, press);
      const vib = t > tr ? 5 * Math.sin(t * 58) * (1 - .4 * lin(t, ta + .6, ta + 1.2)) : 0;
      if (ho > 0) g += G(hoseBig(yLow), { x: mix(640 - 465 * .3, 0, ho) + vib, y: mix(1040 - 445 * .3, 0, ho) + vib * .3, s: mix(.3, 1, ho), o: clamp(ho * 3) });
      const lc = back(lin(t, tp + .1, tp + .35)), lh = back(lin(t, th - .05, th + .2));
      if (lc > 0) g += G(tx('COMBUSTIBLE', 'title', 56, FUEL2, 0, 0, 'middle'), { x: 420, y: 820, s: lc });
      if (lh > 0) g += G(tx('HIDRÁULICO', 'title', 56, HYD, 0, 0, 'middle'), { x: 420, y: 390, s: lh });
      const rub = lin(t, tr, ta);
      if (rub > 0) for (let i = 0; i < 7; i++) { const k = clamp(rub * 7 - i); if (k > 0) g += P(`M${CX - 42 + 13 * i} ${TUBE.y - 22}l8 -6`, DARK, 4, 'none', `opacity="${r2(k)}"`); }
      if (t > tr && t < ta + .2) g += drawPoly(arc(CX, TUBE.y - 22, 56, -90, 270, 40), lin(t, tr, tr + .3), RED, 7);
      const ck = lin(t, ta - .05, ta + .3);
      if (ck > 0) {
        g += drawPoly([[CX - 16, TUBE.y - 28], [CX + 10, TUBE.y - 12], [CX - 12, TUBE.y + 2], [CX + 14, TUBE.y + 16], [CX - 6, TUBE.y + 30]], ck, RED, 11);
        g += drawPoly(arc(CX, TUBE.y, 74, -90, 270, 40), ck, RED, 8);
        g += burst(CX, TUBE.y, ta, t, { n: 12, r0: 80, r1: 170 });
        for (let i = 0; i < 14; i++) {
          const ph = ((t - ta - .15) * 1.3 + i / 14) % 1; if (t < ta + .15 + i * .04) continue;
          g += G(drop(CX + (hash(i) - .5) * 90 * ph, TUBE.y + 40 + 400 * ph * ph, 1.5 + .6 * hash(i + 5)), { o: 1 - .5 * ph });
        }
        if (t > ta + .3) g += star(250, 560, 22 * back(lin(t, ta + .3, ta + .6))) + star(680, 860, 18 * back(lin(t, ta + .4, ta + .7)));
      }
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 8–9. night glide to the Azores runway (19 MIN), then 306 people, arms up, big check
    if (t > L[8] - .1) {
      const e = out(lin(t, L[8] + .3, L[8] + .65)), tpl = S('Planeó') + .35, taz = S('Azores'), t306 = S('306'), tso = S('sobrevivieron');
      const fade = lin(t, t306 - .25, t306 + .3);
      if (fade < 1) {
        let inner = sea(1012, t) + island(t);
        const gl = io(lin(t, tpl - .1, taz + .3)), roll = out(lin(t, taz + .3, taz + 1.1));
        const x = mix(170, 760, gl) + 130 * roll, y = mix(520, 952, gl), r = mix(10, 0, lin(t, taz, taz + .35));
        inner += G(jet(t, 0), { x, y, s: .78, r });
        const tm = back(lin(t, S('19') - .05, S('19') + .2));
        if (tm > 0) {
          let c = circle(0, 0, 92, WHITE, INK, 9) + drawPoly(arc(0, 0, 70, -90, 270, 50), lin(t, S('19'), taz + .3), RED, 14);
          c += tx('19', 'title', 66, INK, 0, 10, 'middle') + tx('MIN', 'title', 32, INK, 0, 46, 'middle');
          inner += G(c, { x: 230, y: 860, s: tm });
        }
        const az = back(lin(t, taz - .05, taz + .2));
        if (az > 0) inner += G(tx('AZORES', 'title', 64, WHITE, 0, 0, 'middle'), { x: 830, y: 1110, s: az });
        s += G(nightBox('n8', inner, t, 1, [900, 410]), { x: 900 * (1 - e), o: e * (1 - fade) });
      }
      if (t > t306 - .1) {
        let g = '';
        const span = Math.max(.7, tso - t306 + .1), up = out(lin(t, tso, tso + .35));
        for (let k = 0; k < 306; k++) {
          const c = k % 18, rr = Math.floor(k / 18), ap = lin(t, t306 - .1 + k * span / 306, t306 + .1 + k * span / 306);
          if (ap > 0) g += G(person(0, 0, up), { x: 128 + c * 48.5, y: 420 + rr * 37, s: .62 * out(ap), o: ap });
        }
        const ck = lin(t, tso + .05, tso + .4);
        if (ck > 0) g += G(check(0, 0, 300, ck, RED, 34), { x: 560, y: 760 });
        const st = S('Sigue');
        if (t > st - .2) for (const [x, y, d] of [[150, 380, 0], [930, 420, .15], [990, 900, .3], [110, 1060, .45], [700, 1100, .6]]) { const k = lin(t, st - .2 + d, st + .1 + d); if (k > 0) g += star(x, y, 30 * back(k) * (1 + .2 * Math.sin((t - st - d) * 7))); }
        s += g;
      }
    }
    return s;
  }

  return {
    titles: [
      { time: 0, parts: [['¿SIN', 'ink'], ['COMBUSTIBLE?', 'red']] },
      { at: 'Agosto', offset: -.15, parts: [['AGOSTO', 'ink'], ['2001', 'red']] },
      { at: 'Lo', offset: -.15, parts: [['¿MAL', 'ink'], ['CARGADO?', 'red']] },
      { at: 'En', offset: -.15, parts: [['EN PLENO', 'ink'], ['OCÉANO', 'red']] },
      { at: 'Se', n: 2, offset: -.15, parts: [['MOTORES', 'ink'], ['APAGADOS', 'red']] },
      { at: 'Pero', offset: -.15, parts: [['LA TRAMPA', 'red']] },
      { at: 'Al', offset: -.15, parts: [['CAMBIO DE', 'ink'], ['MOTOR', 'red']] },
      { at: 'Mezclaron', offset: -.15, parts: [['DOS', 'ink'], ['VERSIONES', 'red']] },
      { at: 'agrietarlo', offset: -.1, parts: [['TUBO', 'ink'], ['AGRIETADO', 'red']] },
      { at: 'Planeó', offset: -.15, parts: [['19', 'red'], ['MINUTOS', 'ink']] },
      { at: 'sobrevivieron', offset: -.1, parts: [['306', 'ink'], ['A SALVO', 'red']] },
      { at: 'Sigue', offset: -.1, parts: [['MAÑANA,', 'ink'], ['OTRO DATO', 'red']] }
    ],
    keys: ['combustible', '2001', 'mal', 'desaparecer', 'otro', 'trampa', 'encajaba', 'agrietarlo', '306'],
    punch: ['combustible', 'mal', 'desaparecer', 'otro', 'Pero', 'encajaba', 'rozaba', 'agrietarlo'],
    gestures: [
      { at: 'combustible', kind: 'wow' }, { at: 'mal', kind: 'palms' }, { at: 'Pero', kind: 'stop' },
      { at: 'agrietarlo', kind: 'wow' }, { at: 'sobrevivieron', kind: 'up' }, { at: 'Sigue', kind: 'palms' }
    ],
    moves: [
      { at: 'Mezclaron', offset: -.35, to: { x: 945, y: 1180, s: .68, pose: 'stand' } },
      { at: 'Planeó', offset: .15, to: 'corner' }
    ],
    sfx: [
      { time: 0, sound: 'air-long', gain: -16 }, { time: .05, sound: 'whoosh-soft', gain: -15 },
      { at: 'combustible', sound: 'error', gain: -14 }, { at: 'combustible', offset: .05, sound: 'pop', gain: -12 },
      { at: 'Agosto', offset: -.1, sound: 'whoosh', gain: -14 }, { at: 'Agosto', offset: .1, sound: 'page-flip', gain: -14 }, { at: '2001', sound: 'pop2', gain: -14 },
      { at: 'A330', sound: 'tick', gain: -15 }, { at: 'cruza', sound: 'air-short', gain: -16 }, { at: 'Atlántico', sound: 'tick2', gain: -15 },
      { at: 'Lo', offset: -.1, sound: 'whoosh', gain: -14 }, { at: 'cargaron', sound: 'bubble', gain: -16 }, { at: 'mal', sound: 'pop', gain: -13 },
      { at: 'No', sound: 'tick2', gain: -13 }, { at: 'mínimo', sound: 'confirm', gain: -13 },
      { at: 'En', offset: -.1, sound: 'whoosh-soft', gain: -15 }, { at: 'combustible', n: 2, sound: 'bubble', gain: -16 }, { at: 'desaparecer', sound: 'whoosh-drop', gain: -13 },
      { at: 'Se', n: 2, offset: -.1, sound: 'whoosh', gain: -14 }, { at: 'apaga', sound: 'switch', gain: -12 }, { at: 'apaga', offset: .2, sound: 'air-short', gain: -16 },
      { at: 'otro', sound: 'switch', gain: -11 }, { at: 'otro', offset: .2, sound: 'whoosh-drop', gain: -15 },
      { at: 'Pero', offset: -.12, sound: 'whoosh-drop', gain: -12 }, { at: 'días', sound: 'tick', gain: -14 }, { at: 'antes', sound: 'tick2', gain: -14 }, { at: 'montó', sound: 'metal-latch', gain: -13 },
      { at: 'Al', offset: -.1, sound: 'whoosh', gain: -14 }, { at: 'cambiarle', sound: 'metal-heavy', gain: -14 }, { at: 'bomba', sound: 'whoosh-short', gain: -15 },
      { at: 'encajaba', sound: 'metal-hit', gain: -11 }, { at: 'encajaba', offset: .25, sound: 'error', gain: -15 },
      { at: 'Mezclaron', offset: -.1, sound: 'whoosh', gain: -14 }, { at: 'piezas', sound: 'metal-click', gain: -14 }, { at: 'versiones', sound: 'metal-click', gain: -14 },
      { at: 'rozaba', sound: 'rub1', gain: -17 }, { at: 'rozaba', offset: .3, sound: 'rub2', gain: -17 }, { at: 'combustible', n: 3, sound: 'rub3', gain: -17 },
      { at: 'agrietarlo', sound: 'crack', gain: -10 }, { at: 'agrietarlo', offset: .2, sound: 'splash', gain: -15 },
      { at: 'Planeó', offset: -.1, sound: 'whoosh-soft', gain: -14 }, { at: 'minutos', sound: 'air-long', gain: -15 }, { at: 'Azores', offset: .3, sound: 'thud', gain: -14 },
      { at: '306', sound: 'pop2', gain: -13 }, { at: 'sobrevivieron', sound: 'confirm2', gain: -12 }, { at: 'sobrevivieron', offset: .3, sound: 'sparkle', gain: -14 },
      { at: 'Sigue', sound: 'sparkle', gain: -16 }
    ],
    tail: .7,
    scene
  };
};
