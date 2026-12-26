'use strict';
/* "Antes de cargar combustible, conectan este cable. ¿Para qué?" — the bonding cable at fueling
 * (NFPA 407 4.2.5; Flight Safety Foundation 1991; Phoenix Sky Harbor fuel-handler guide).
 * Relay: fuel truck under a wing, the cable's red clip pulses; the clip travels and snaps onto the gear, "?" →
 * a pulse runs along the cable truck→plane (ANTES); then the hose climbs to the wing adapter →
 * the hose comes off and retracts, then the clip unsnaps last (ÚLTIMO) →
 * re-hook (OJO): a big eye with a red slash →
 * a cutaway hose: fuel flows through a filter and the hose, red "+" charges pile up (ESTÁTICA) →
 * payoff: close-up, the cable lies crossed out, the nozzle rises to the wing port and a spark jumps (burst) →
 * fuel vapours drift around the port and burst into flame →
 * truck and plane joined by the cable: two charge bars level out, the nozzle connects, crossed-out spark + check;
 * El Técnico steps in and points. */
module.exports = ({ lib, words, tx }) => {
  const S = (q, n) => words.start(q, n), E = (q, n) => words.end(q, n);
  const { G, P, pts, circle, rect, lin, out, inn, io, back, clamp, mix, polar, drawPoly, arc, check, cross, star, burst, r2, hash, arrow, cubic } = lib;
  const { INK, RED, WHITE, GRAY, LIGHT, DARK, ORANGE, SKY } = lib;
  const PALE = '#E7E1D8', FUEL = '#E8C46A', LIT = '#F6D365', VAP = '#B7C9A8', STEEL = '#CFC8BE';
  const NL = 9, L = Array.from({ length: NL }, (_, i) => { const w = words.list.find(x => x.line === i); return w ? w.start : 0; });
  const exitOf = (t, a) => { const u = lin(t, a - .08, a + .3); return { x: -1100 * inn(u), o: 1 - u }; };
  const enterOf = (t, a) => { const u = out(lin(t, a - .1, a + .25)); return { x: 900 * (1 - u), o: u }; };
  const label = (text, x, y, p, size = 64, c = RED, r = 0) => p > 0 ? G(tx(text, 'title', size, c, 0, size * .36, 'middle'), { x, y, s: back(p), r }) : '';

  /* ---------------- drawings ---------------- */
  const GY = 1085; // ground line of the wide shot
  function truck() { // fuel truck, cab to the left; local origin = ground under the middle; spans x -210..210
    let s = '';
    s += rect(-200, -70, 410, 26, DARK, INK, 6, 6);                      // chassis
    s += P('M-205 -44 L-205 -170 Q-205 -186 -189 -186 L-140 -186 L-112 -130 L-112 -44 Z', INK, 8, WHITE); // cab
    s += P('M-192 -172 L-146 -172 L-124 -132 L-192 -132 Z', INK, 5, SKY);
    s += rect(-100, -214, 300, 150, WHITE, INK, 9, 60);                  // tank
    s += P('M-70 -170 L170 -170', LINE, 6) + P('M-70 -112 L170 -112', LINE, 6);
    s += rect(186, -128, 30, 64, PALE, INK, 6, 6);                      // rear cabinet (reels)
    for (const x of [-150, 60, 150]) s += circle(x, -34, 34, DARK, INK, 6) + circle(x, -34, 12, STEEL, INK, 4);
    return s;
  }
  const LINE = '#D4CEC5';
  const TRUCK = { x: 250, y: GY, s: 1 };
  const REEL = [TRUCK.x + 216, GY - 98];        // where the bonding cable leaves the truck
  const HOSE0 = [TRUCK.x + 150, GY - 214];       // hose reel on the tank top
  const TAB = [690, 808];                        // bonding point on the gear leg
  const PORT = [470, 600];                       // underwing fuel adapter (bottom)
  function wing() {
    let s = '';
    s += P('M520 300 L1040 300 L1040 452 L650 452 Q556 452 530 380 Z', INK, 9, WHITE);       // fuselage belly
    for (let x = 700; x < 1040; x += 62) s += circle(x, 352, 12, SKY, INK, 4);
    s += P('M300 486 Q300 466 330 464 L1040 444 L1040 540 L330 560 Q300 560 300 540 Z', INK, 9, PALE); // wing (lower surface)
    s += rect(448, 556, 44, 40, STEEL, INK, 6, 6) + rect(456, 590, 28, 12, DARK, INK, 4, 3);           // fuel adapter
    s += P('M700 545 L700 990', INK, 22) + P('M700 545 L700 990', STEEL, 10);                         // gear leg
    s += P('M700 640 L640 760 L700 860', INK, 8);                                                       // side brace
    s += rect(680, 796, 22, 26, STEEL, INK, 5, 4);                                                      // bonding tab
    s += circle(700, 1020, 64, DARK, INK, 8) + circle(700, 1020, 26, STEEL, INK, 6);
    return s;
  }
  function cablePts(a, b, sag) { return cubic(a, [mix(a[0], b[0], .3), Math.max(a[1], b[1]) + sag], [mix(a[0], b[0], .7), Math.max(a[1], b[1]) + sag * .8], b, 28); }
  function clip(x, y, r = 0, s = 1) {
    return G(P('M-14 -30 L14 -30 L20 10 L-20 10 Z', INK, 6, RED) + P('M-12 10 L-16 34 M12 10 L16 34', INK, 7), { x, y, r, s });
  }
  function nozzle(x, y, s = 1, r = 0) { // pressure-fueling nozzle pointing up, origin = its top face
    return G(rect(-34, 0, 68, 70, STEEL, INK, 7, 10) + rect(-26, 70, 52, 30, DARK, INK, 6, 6) + rect(-70, 20, 36, 18, RED, INK, 5, 6), { x, y, s, r });
  }
  function plus(x, y, sz, p, c = RED) { if (p <= 0) return ''; return G(P(`M${-sz} 0 L${sz} 0 M0 ${-sz} L0 ${sz}`, c, sz * .45), { x, y, s: back(p) }); }
  function minus(x, y, sz, p, c = SKY) { if (p <= 0) return ''; return G(P(`M${-sz} 0 L${sz} 0`, c, sz * .45), { x, y, s: back(p) }); }
  function sparkBolt(x0, y0, x1, y1, p, t) {
    if (p <= 0) return '';
    const n = 7, ps = [];
    for (let i = 0; i <= n; i++) { const u = i / n, j = (i % 2 ? 1 : -1) * (i && i < n ? 22 + 10 * Math.sin(t * 40 + i) : 0); ps.push([mix(x0, x1, u) + j, mix(y0, y1, u)]); }
    return drawPoly(ps, p, RED, 20) + drawPoly(ps, p, LIT, 8);
  }
  function vapour(x, y, r, t, seed, o) {
    if (o <= 0) return '';
    const dy = -30 * ((t * .5 + seed) % 1), k = 1 + .08 * Math.sin(t * 3 + seed * 5);
    return G(P(`M${-r} 0 Q${-r} ${-r * .8} ${-r * .3} ${-r * .7} Q0 ${-r * 1.3} ${r * .4} ${-r * .7} Q${r} ${-r * .8} ${r} 0 Q${r * .5} ${r * .5} 0 ${r * .3} Q${-r * .5} ${r * .5} ${-r} 0 Z`, '#8FA483', 5, VAP), { x: x + 10 * Math.sin(t * 2 + seed), y: y + dy, s: k, o: o * .85 });
  }
  function flame(x, y, h, t, seed = 0) {
    if (h <= 1) return '';
    const hh = h * (1 + .14 * Math.sin(t * 17 + seed * 3)), w = h * .42, sway = 8 * Math.sin(t * 11 + seed);
    return P(`M${r2(x - w)} ${r2(y)} Q${r2(x - w * 1.1)} ${r2(y - hh * .55)} ${r2(x + sway)} ${r2(y - hh)} Q${r2(x + w * 1.1)} ${r2(y - hh * .55)} ${r2(x + w)} ${r2(y)} Z`, RED, 6, ORANGE)
      + P(`M${r2(x - w * .45)} ${r2(y)} Q${r2(x - w * .5)} ${r2(y - hh * .35)} ${r2(x + sway * .6)} ${r2(y - hh * .6)} Q${r2(x + w * .5)} ${r2(y - hh * .35)} ${r2(x + w * .45)} ${r2(y)} Z`, ORANGE, 3, LIT);
  }
  function eye(p, slash) {
    if (p <= 0) return '';
    let s = P('M-230 0 Q0 -190 230 0 Q0 190 -230 0 Z', INK, 12, WHITE) + circle(0, 0, 78, SKY, INK, 10) + circle(0, 0, 32, INK, 'none', 0) + circle(18, -20, 12, WHITE, 'none', 0);
    s += drawPoly([[-240, 170], [240, -170]], slash, RED, 26);
    return G(s, { x: 540, y: 740, s: back(p) });
  }

  /* ---------------- scene ---------------- */
  function scene(t) {
    let s = '';
    // 0–2. wide shot: truck under the wing; the clip snaps on; the hose; then hose off, clip off last
    if (t < L[3] + .35) {
      const xo = exitOf(t, L[3]), e = out(lin(t, 0, .3));
      const tco = S('conectan'), tca = S('cable'), tpq = S('qué');
      const tun = S('Une'), tav = S('avión'), tan = S('antes', 2), tma = S('manguera');
      const tte = S('terminar'), tul = S('último'), tqu = S('quita');
      let g = drawPoly([[40, GY + 2], [1040, GY + 2]], 1, LIGHT, 8);
      g += wing();
      // hose: climbs to the adapter on "manguera", comes off on "terminar"
      const hUp = io(lin(t, S('pone') - .15, tma + .1)), hDown = io(lin(t, tte - .1, tte + .5));
      const hk = hUp * (1 - hDown);
      if (hk > .01) {
        const top = [PORT[0], mix(HOSE0[1] - 20, PORT[1], hk)];
        const hp = cubic(HOSE0, [HOSE0[0] - 40, HOSE0[1] - 120], [top[0], top[1] + 200], [top[0], top[1] + 100], 24);
        g += P(pts(hp), INK, 26) + P(pts(hp), DARK, 14);
        g += nozzle(top[0], top[1], .8);
        if (hUp > .95 && hDown < .05) g += label('MANGUERA', 250, 690, lin(t, tma - .05, tma + .2), 58, INK);
      }
      // bonding cable: the clip travels to the gear on "conectan", unsnaps on "último"
      const go = io(lin(t, tco - .1, tco + .45)), back_ = io(lin(t, tul - .05, tul + .5));
      const k = go * (1 - back_);
      const rest = [REEL[0] + 34, GY - 62];
      const end = [mix(rest[0], TAB[0], k), mix(rest[1], TAB[1] + 30, k) - 120 * Math.sin(Math.PI * k)];
      const sag = mix(10, 90, k) + 6 * Math.sin(t * 3) * (1 - k);
      g += P(pts(cablePts(REEL, end, sag)), INK, 9) + P(pts(cablePts(REEL, end, sag)), RED, 4);
      g += clip(end[0], end[1], mix(30, 0, k) + 8 * Math.sin(t * 5) * (1 - go), mix(1.7, 1.2, k));
      if (go >= 1 && t < tul) g += burst(TAB[0], TAB[1], tco + .35, t, { n: 8, r0: 40, r1: 90 });
      // pulsing ring around the clip from frame 0, until it is connected
      const ringO = 1 - lin(t, tco + .3, tco + .5);
      if (ringO > 0) { const ph = (t * 1.6) % 1; g += G(circle(end[0], end[1], 80 + 30 * ph, 'none', RED, 7), { o: ringO * (1 - ph) }) + G(circle(end[0], end[1], 80, 'none', RED, 9), { o: ringO * clamp(t / .3) }); }
      const q = back(lin(t, tpq - .3, tpq)) * (1 - lin(t, tun - .2, tun + .1));
      if (q > .01) g += G(tx('?', 'title', 260, RED, 0, 90, 'middle'), { x: 880, y: 650, s: q * (1 + .04 * Math.sin((t - tpq) * 9)), r: 6 * Math.sin((t - tpq) * 5) }) + arrow(840, 760, TAB[0] + 40, TAB[1] - 30, lin(t, tpq - .15, tpq + .15), RED, 9);
      // a pulse runs truck → plane on "Une … avión"
      const pu = lin(t, tun - .05, tav + .3);
      if (pu > 0 && pu < 1 && go >= 1) { const cp = cablePts(REEL, end, sag), i = Math.min(cp.length - 1, Math.floor(pu * cp.length)); g += circle(cp[i][0], cp[i][1], 16, LIT, RED, 5); }
      g += label('ANTES', 880, 680, lin(t, tan - .05, tan + .2) * (1 - lin(t, tte - .2, tte)), 80, RED, -4);
      g += label('ÚLTIMO', 880, 680, lin(t, tul - .05, tul + .2), 84, RED, -4);
      if (t > tqu) g += check(880, 860, 130, lin(t, tqu, tqu + .3));
      const enter = (1 - e) * -60;
      g += G(truck(), { x: TRUCK.x + enter, y: TRUCK.y });
      const zs = mix(1.35, 1, io(lin(t, .15, tco + .3)));
      s += G(lib.about(g, 620, 880, { s: zs }), { x: xo.x, o: xo.o * mix(.3, 1, e) });
    }
    // 3. re-hook: a big eye with a red slash — invisible
    if (t > L[3] - .1 && t < L[4] + .35) {
      const xo = exitOf(t, L[4]), tpe = S('peligro'), tin = S('invisible');
      s += G(eye(lin(t, L[3] - .1, L[3] + .25), lin(t, tin - .15, tin + .2)) + burst(540, 740, tin + .05, t, { n: 12, r0: 250, r1: 330 }), { x: xo.x, o: xo.o });
      s += G(label('?', 540, 470, lin(t, tpe - .05, tpe + .25), 150, RED, 8 * Math.sin(t * 5)), { x: xo.x, o: xo.o * (1 - lin(t, tin - .1, tin + .1)) });
    }
    // 4. cutaway hose: fuel runs through a filter and the hose; "+" charges pile up
    if (t > L[4] - .1 && t < L[5] + .35) {
      const xo = exitOf(t, L[5]), en = enterOf(t, L[4]);
      const tcr = S('correr'), tfi = S('filtros'), tma = S('mangueras'), tcg = S('carga'), tes = S('estática');
      const Y = 760;
      let g = '';
      g += rect(60, Y - 50, 960, 100, WHITE, INK, 9, 50);                         // hose / pipe body
      g += rect(260, Y - 140, 210, 280, PALE, INK, 9, 16);                         // filter housing
      for (let x = 280; x < 460; x += 22) g += P(`M${x} ${Y - 110} L${x + 11} ${Y - 90} L${x} ${Y - 70} L${x + 11} ${Y - 50} L${x} ${Y - 30} L${x + 11} ${Y - 10} L${x} ${Y + 10} L${x + 11} ${Y + 30} L${x} ${Y + 50} L${x + 11} ${Y + 70} L${x} ${Y + 90}`, GRAY, 4);
      const fl = lin(t, tcr - .3, tcr + .1);
      if (fl > 0) for (let k = 0; k < 3; k++) {
        const y = Y - 26 + 26 * k;
        g += P(`M70 ${y} L1010 ${y}`, FUEL, 12, 'none', `opacity="${r2(fl)}" stroke-dasharray="54 26" stroke-dashoffset="${r2(-t * 420 - k * 30)}"`);
      }
      g += G(rect(260, Y - 140, 210, 280, 'none', RED, 12, 16), { o: lin(t, tfi - .1, tfi + .1) * (1 - lin(t, tfi + .5, tfi + .8)) });
      g += G(rect(500, Y - 62, 510, 124, 'none', RED, 12, 56), { o: lin(t, tma - .1, tma + .1) * (1 - lin(t, tma + .5, tma + .8)) });
      g += label('FILTRO', 365, Y - 200, lin(t, tfi - .05, tfi + .2), 58, INK);
      g += label('MANGUERA', 760, Y - 175, lin(t, tma - .05, tma + .2), 58, INK);
      const ch = lin(t, tcg - .2, tes + .3);
      for (let i = 0; i < 12; i++) { const x = 520 + 42 * i, y = Y + (i % 2 ? -96 : 96) + 6 * Math.sin(t * 6 + i); g += plus(x, y, 22, clamp(ch * 12 - i) * 1); }
      for (let i = 0; i < 4; i++) g += plus(300 + 50 * i, Y + 190, 20, clamp(ch * 6 - i - 2));
      g += label('ESTÁTICA', 760, Y + 230, lin(t, tes - .05, tes + .25), 72, RED);
      s += G(g, { x: xo.x + en.x, o: xo.o * en.o });
    }
    // 5–6. payoff: no cable; the nozzle rises to the port, a spark jumps; vapours drift, they burst into flame
    if (t > L[5] - .1 && t < L[7] + .35) {
      const xo = exitOf(t, L[7]), en = enterOf(t, L[5]);
      const tsi = S('Sin'), tcb = S('cable', 2), tcn = S('conectar'), tch = S('chispa'), tva = S('vapores'), tar = S('arder');
      let g = '';
      // wing underside and the port, big
      g += P('M40 300 L1040 300 L1040 450 L40 470 Z', INK, 10, PALE);
      g += rect(570, 446, 120, 90, STEEL, INK, 9, 10) + rect(590, 530, 80, 26, DARK, INK, 7, 6);
      g += label('AVIÓN', 860, 380, 1, 60, INK);
      // the cable, unplugged and crossed out
      const cO = lin(t, tsi - .1, tsi + .2);
      if (cO > 0) {
        g += G(P(pts(cubic([80, 1120], [200, 1000], [260, 1160], [330, 1080], 20)), INK, 9) + P(pts(cubic([80, 1120], [200, 1000], [260, 1160], [330, 1080], 20)), RED, 4) + clip(340, 1060, 40), { o: cO });
        g += cross(220, 1080, 150, lin(t, tcb - .05, tcb + .3), RED, 22);
      }
      // nozzle rises toward the port; charges on both
      const up = io(lin(t, tcn - .2, tch - .1));
      const ny = mix(1000, 600, up);
      const hp = cubic([300, 1200], [400, 1150], [630, ny + 330], [630, ny + 100], 20);
      g += P(pts(hp), INK, 30) + P(pts(hp), DARK, 16) + nozzle(630, ny, 1.15);
      const cp = lin(t, tcn - .1, tcn + .3);
      for (let i = 0; i < 3; i++) g += plus(520 - 6 * i, ny + 40 + 40 * i, 18, clamp(cp * 3 - i));
      for (let i = 0; i < 3; i++) g += minus(745 + 52 * i, 505, 24, clamp(cp * 3 - i), lib.NAVY);
      // the spark
      const sp = lin(t, tch - .08, tch + .08);
      const sparkOn = sp > 0 && t < tar + .1;
      if (sparkOn) g += sparkBolt(630, 556, 630, ny - 2, sp, t) + G(circle(630, (556 + ny) / 2, 90, LIT, 'none', 0), { o: .35 * (1 - lin(t, tch, tch + .4)) });
      g += burst(630, (556 + ny) / 2, tch, t, { n: 12, r0: 70, r1: 170, w: 9 });
      // vapours around the port
      const vo = lin(t, tva - .3, tva + .2);
      for (let i = 0; i < 6; i++) g += vapour(430 + 80 * i + (i % 2) * 20, 640 + 70 * (i % 3), 46 + 8 * (i % 2), t, i * .17, vo * (1 - lin(t, tar, tar + .3)));
      // they ignite
      const fi = out(lin(t, tar - .1, tar + .3));
      if (fi > 0) {
        for (let i = 0; i < 6; i++) g += flame(450 + 70 * i, 760 + 30 * (i % 2), (120 + 60 * hash(i + 2)) * fi, t, i);
        g += burst(630, 640, tar, t, { n: 14, r0: 160, r1: 300, w: 10 });
        g += label('FUEGO', 860, 1000, lin(t, tar, tar + .25), 90, RED, -6);
      }
      s += G(g, { x: xo.x + en.x, o: xo.o * en.o });
    }
    // 7–8. truck and plane joined: the charge bars level out, the nozzle connects with no spark
    if (t > L[7] - .1) {
      const en = enterOf(t, L[7]);
      const tig = S('iguala'), tel = S('eléctricamente'), tni = S('ninguna'), tch2 = S('chispa', 2), st = S('Sigue');
      let g = drawPoly([[40, 1080], [760, 1080]], 1, LIGHT, 8);
      // small truck (left) and gear + wing stub (right of centre)
      g += G(truck(), { x: 210, y: 1080, s: .8 });
      g += P('M420 632 L760 620 L760 686 L420 698 Z', INK, 8, PALE) + P('M640 690 L640 975', INK, 20) + P('M640 690 L640 975', STEEL, 9) + circle(640, 1010, 56, DARK, INK, 7) + circle(640, 1010, 22, STEEL, INK, 5);
      g += rect(625, 850, 20, 24, STEEL, INK, 5, 4);
      const a = [210 + 216 * .8, 1080 - 98 * .8], b = [630, 878];
      const cps = cablePts(a, b, 70);
      g += P(pts(cps), INK, 10) + P(pts(cps), RED, 5) + clip(b[0], b[1] + 10, 0, .9);
      // current pulses back and forth along the cable
      const pl = lin(t, tig - .2, tel + .5);
      if (pl > 0 && pl < 1) for (let k = 0; k < 3; k++) { const u = (t * 1.6 + k / 3) % 1, i = Math.floor(u * (cps.length - 1)); g += circle(cps[i][0], cps[i][1], 12, LIT, RED, 4); }
      // charge bars: truck high, plane low → equal
      const eq = io(lin(t, tig - .1, tel + .4));
      const BB = 580, bar = (x, h, c) => rect(x - 34, BB - 240, 68, 240, WHITE, INK, 7, 10) + rect(x - 26, BB - 8 - h, 52, h, c, 'none', 0, 6);
      g += bar(210, mix(210, 115, eq), RED) + bar(640, mix(24, 115, eq), RED);
      g += P(`M150 ${BB - 8 - 115} L700 ${BB - 8 - 115}`, INK, 5, 'none', `stroke-dasharray="14 10" opacity="${r2(eq)}"`);
      g += label('=', 425, 440, lin(t, tel, tel + .3), 120, RED);
      // the nozzle connects under the wing stub: no spark
      const nk = io(lin(t, tni - .4, tni));
      const ny = mix(880, 700, nk);
      const hp = cubic([330, 912], [360, 840], [520, ny + 260], [520, ny + 90], 18);
      g += P(pts(hp), INK, 22) + P(pts(hp), DARK, 12) + nozzle(520, ny, .7);
      const ns = lin(t, tch2 - .1, tch2 + .2);
      if (ns > 0) { g += G(sparkBolt(0, -60, 0, 60, 1, 0) + circle(0, 0, 92, 'none', RED, 12) + P('M-65 65 L65 -65', RED, 12), { x: 880, y: 470, s: back(ns) * .85 }); }
      g += check(520, 560, 110, lin(t, tch2 + .15, tch2 + .45));
      if (t > st - .2) for (const [x, y, d] of [[110, 640, 0], [780, 760, .15], [420, 1140, .3], [760, 330, .45]]) { const k = lin(t, st - .2 + d, st + .1 + d); if (k > 0) g += star(x, y, 26 * back(k) * (1 + .2 * Math.sin((t - st - d) * 7))); }
      s += G(g, { x: en.x, o: en.o });
    }
    return s;
  }

  return {
    titles: [
      { time: 0, parts: [['¿Y ESTE', 'ink'], ['CABLE?', 'red']] },
      { at: 'Une', offset: -.15, parts: [['PRIMERO,', 'ink'], ['EL CABLE', 'red']] },
      { at: 'terminar', offset: -.3, parts: [['Y SALE', 'ink'], ['EL ÚLTIMO', 'red']] },
      { at: 'peligro', offset: -.3, parts: [['OJO', 'red']] },
      { at: 'correr', offset: -.6, parts: [['CARGA', 'ink'], ['ESTÁTICA', 'red']] },
      { at: 'Sin', offset: -.15, parts: [['SIN', 'ink'], ['CABLE…', 'red']] },
      { at: 'chispa', offset: -.1, parts: [['UNA', 'ink'], ['CHISPA', 'red']] },
      { at: 'arder', offset: -.1, parts: [['¡FUEGO!', 'red']] },
      { at: 'iguala', offset: -.1, parts: [['LOS', 'ink'], ['IGUALA', 'red']] },
      { at: 'ninguna', offset: -.1, parts: [['SIN', 'ink'], ['CHISPA', 'red']] },
      { at: 'Sigue', offset: -.1, parts: [['MAÑANA,', 'ink'], ['OTRO DATO', 'red']] }
    ],
    keys: ['cable', 'Para', 'Une', { at: 'antes', n: 2 }, 'último', 'invisible', 'filtros', 'estática', { at: 'cable', n: 2 }, 'chispa', 'vapores', 'arder', 'iguala', 'ninguna'],
    punch: ['conectan', 'último', 'invisible', 'estática', 'chispa', 'arder', 'iguala', 'ninguna'],
    gestures: [
      { at: 'qué', kind: 'palms' }, { at: 'antes', n: 2, kind: 'count' }, { at: 'peligro', kind: 'stop' },
      { at: 'chispa', kind: 'wow' }, { at: 'iguala', kind: 'point' }, { at: 'Sigue', kind: 'palms' }
    ],
    moves: [
      { at: 'El', n: 6, offset: -.3, to: { x: 935, y: 1180, s: .68, pose: 'stand' } },
      { at: 'Sigue', offset: -.2, to: 'corner' }
    ],
    sfx: [
      { time: 0, sound: 'whoosh-soft', gain: -15 }, { time: .05, sound: 'metal-click', gain: -17 },
      { at: 'conectan', sound: 'whoosh-short', gain: -15 }, { at: 'conectan', offset: .35, sound: 'metal-latch', gain: -11 },
      { at: 'qué', offset: -.3, sound: 'pop', gain: -11 },
      { at: 'Une', sound: 'tick', gain: -15 }, { at: 'avión', sound: 'tick2', gain: -15 }, { at: 'antes', n: 2, sound: 'pop2', gain: -14 },
      { at: 'manguera', offset: -.45, sound: 'whoosh-soft', gain: -15 }, { at: 'manguera', sound: 'metal-click', gain: -12 },
      { at: 'terminar', sound: 'whoosh-short', gain: -15 }, { at: 'último', sound: 'metal-latch', gain: -12 }, { at: 'quita', sound: 'confirm2', gain: -15 },
      { at: 'Y', n: 2, offset: -.12, sound: 'whoosh-drop', gain: -12 }, { at: 'peligro', sound: 'pop', gain: -13 }, { at: 'invisible', sound: 'switch', gain: -12 },
      { at: 'El', n: 4, offset: -.1, sound: 'whoosh', gain: -14 }, { at: 'correr', sound: 'splash', gain: -17 }, { at: 'filtros', sound: 'tick', gain: -15 }, { at: 'mangueras', sound: 'tick2', gain: -15 },
      { at: 'carga', sound: 'bubble', gain: -15 }, { at: 'estática', sound: 'tick3', gain: -13 },
      { at: 'Sin', offset: -.1, sound: 'whoosh', gain: -14 }, { at: 'cable', n: 2, sound: 'error', gain: -15 }, { at: 'conectar', sound: 'whoosh-soft', gain: -15 },
      { at: 'chispa', offset: -.05, sound: 'crack', gain: -9 },
      { at: 'vapores', sound: 'air-long', gain: -15 }, { at: 'arder', sound: 'whoosh-drop', gain: -11 }, { at: 'arder', offset: .05, sound: 'hit', gain: -12 },
      { at: 'El', n: 6, offset: -.1, sound: 'whoosh', gain: -14 }, { at: 'iguala', sound: 'click', gain: -14 }, { at: 'eléctricamente', sound: 'tick2', gain: -15 },
      { at: 'ninguna', sound: 'metal-click', gain: -13 }, { at: 'chispa', n: 2, sound: 'confirm', gain: -12 },
      { at: 'Sigue', sound: 'sparkle', gain: -16 }
    ],
    tail: .7,
    scene
  };
};
