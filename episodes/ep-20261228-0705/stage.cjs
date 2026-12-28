'use strict';
/* "¿Cómo encuentran la caja negra en el fondo del mar?" — flight recorders and their underwater beacon
 * (TSB Canada backgrounder; CAAS AS-2 3.1, 3.2(b), 4.1–4.2; AAIB; SKYbrary ULB; Acron 90-day beacon).
 * Relay: underwater, a dark box sinks to the seabed, a ship passes above, "?" →
 * the box on paper: NEGRA struck out, an orange paint sweep, debris around it and a ring →
 * the water rises over it and the lights go out, "?" →
 * re-hook (ESPERA…): a hangar drops in, a rewind clock (ANTES) →
 * the box on a bench, a cable to a laptop: data packets run, a trace draws, REC blinks, check →
 * close-up of the beacon cylinder: its battery slides out, a new one in, a calendar with a circled day →
 * payoff: back on the dark seabed, the beacon wakes on contact with water and sends a red ring every second (PIP) →
 * 90 DÍAS; a ship tows a hydrophone down, the rings reach it, it lights up, a dashed arrow finds the box.
 * El Técnico walks to the bench for the hangar work and goes back to the corner for the payoff. */
module.exports = ({ lib, words, tx }) => {
  const S = (q, n) => words.start(q, n), E = (q, n) => words.end(q, n);
  const { G, P, pts, circle, rect, lin, out, inn, io, back, clamp, mix, polar, drawPoly, arc, cubic, check, cross, star, burst, r2, hash, arrow } = lib;
  const { INK, RED, WHITE, GRAY, LIGHT, DARK, ORANGE, NAVY, SKY } = lib;
  const BLACKBOX = '#2B2927', WATER = '#B4CADB', DEEP = '#8FACC4', SAND = '#D8CBAE', STEEL = '#CFC8BE', PALE = '#E7E1D8', LIT = '#F6D365';
  const NL = 9, L = Array.from({ length: NL }, (_, i) => { const w = words.list.find(x => x.line === i); return w ? w.start : 0; });
  const exitOf = (t, a) => { const u = lin(t, a - .08, a + .3); return { x: -1100 * inn(u), o: 1 - u }; };
  const enterOf = (t, a) => { const u = out(lin(t, a - .1, a + .25)); return { x: 900 * (1 - u), o: u }; };
  const label = (text, x, y, p, size = 64, c = RED, r = 0) => p > 0 ? G(tx(text, 'title', size, c, 0, size * .36, 'middle'), { x, y, s: back(p), r }) : '';

  /* ---------------- drawings ---------------- */
  // flight recorder, origin = centre of the box; the beacon cylinder sticks out to the left (tip at local -340, 0)
  function recorder(fill, { glow = 0, stripes = fill !== BLACKBOX } = {}) {
    let g = rect(-196, 100, 420, 26, LIGHT, INK, 7, 6);                         // mounting tray
    g += rect(-150, -105, 340, 205, fill, INK, 10, 18);                        // box
    if (stripes) g += rect(-150, -62, 340, 24, WHITE, INK, 5, 0) + rect(-150, 22, 340, 24, WHITE, INK, 5, 0); // reflective tape
    g += P('M-30 -105 L-30 -142 L90 -142 L90 -105', INK, 11);                  // handle
    g += rect(-198, -46, 52, 92, STEEL, INK, 7, 8);                             // front plate
    g += rect(-318, -34, 126, 68, PALE, INK, 8, 30);                            // beacon cylinder
    g += P('M-282 -34 L-282 34 M-232 -34 L-232 34', GRAY, 4);
    g += rect(-348, -20, 34, 40, DARK, INK, 6, 8);                               // water-switch end
    if (glow > 0) g += G(circle(-340, 0, 22, LIT, RED, 6), { o: glow });
    return g;
  }
  function seaBG(t, level = 380) {
    let s = rect(40, level, 1000, 1190 - level, WATER, 'none', 0, 0) + rect(40, 760, 1000, 430, DEEP, 'none', 0, 0) + `<rect x="40" y="${level}" width="1000" height="${760 - level}" fill="${DEEP}" opacity=".35"/>`;
    const wave = []; for (let i = 0; i <= 40; i++) { const x = 40 + i * 25; wave.push([x, level + 9 * Math.sin(i * .7 + t * 2.4)]); }
    s += P(pts(wave), INK, 8);
    const bed = []; for (let i = 0; i <= 20; i++) { const x = 40 + i * 50; bed.push([x, 1075 + 14 * Math.sin(i * 1.3) + 8 * Math.cos(i * 2.1)]); }
    s += P(pts(bed) + ' L1040 1200 L40 1200 Z', INK, 8, SAND);
    for (let i = 0; i < 5; i++) s += P(`M${120 + i * 210} 1130 q14 -10 28 0`, '#B9A985', 5);
    return s;
  }
  function ship(x, y, s = 1, t = 0) { // hull on the waterline at (x,y), bow to the right, A-frame at the stern (left)
    const bob = 4 * Math.sin(t * 2.2);
    let g = P('M-190 -40 L200 -40 L170 22 L-170 22 Z', INK, 9, WHITE) + P('M-182 -14 L192 -14', RED, 8);
    g += rect(-40, -120, 150, 80, WHITE, INK, 8, 8) + rect(0, -160, 80, 40, WHITE, INK, 7, 6);
    for (const wx of [-20, 30, 80]) g += rect(wx - 2, -100, 26, 24, SKY, INK, 4, 4);
    g += P('M-176 -40 L-150 -130 L-120 -40', INK, 9);                            // A-frame
    return G(g, { x, y: y + bob, s, r: 1.5 * Math.sin(t * 1.7) });
  }
  const STERN = (x, y, s) => [x - 150 * s, y - 130 * s];
  function towfish(glow = 0) { // origin = centre, nose to the right
    let g = P('M-80 0 Q-80 -30 -40 -30 L50 -30 Q95 -30 95 0 Q95 30 50 30 L-40 30 Q-80 30 -80 0 Z', INK, 8, ORANGE);
    g += P('M-80 0 L-112 -34 L-112 34 Z', INK, 7, WHITE) + rect(-10, -30, 26, 60, WHITE, INK, 5, 0);
    if (glow > 0) g += G(circle(70, 0, 16, LIT, RED, 5), { o: glow });
    return g;
  }
  function debris(i) { // jagged grey wreckage piece
    const n = 6, ps = []; for (let k = 0; k < n; k++) { const a = k * 360 / n + 25 * hash(i * 7 + k), r = 34 + 30 * hash(i * 3 + k); ps.push(polar(0, 0, r, a)); }
    return P(pts(ps) + 'Z', INK, 6, i % 3 ? LIGHT : GRAY);
  }
  function hangar(t) {
    let g = P('M120 1100 L120 640 Q120 430 540 430 Q960 430 960 640 L960 1100', INK, 12, WHITE);
    g += P('M170 640 Q170 480 540 480 Q910 480 910 640', LIGHT, 6);
    g += rect(230, 700, 620, 400, '#DCD6CC', INK, 9, 0);                         // open door
    g += G(lib.plane(), { x: 520, y: 1094, s: 1.05 });                        // a plane parked inside
    g += P('M40 1100 L1040 1100', INK, 8);
    return g;
  }
  function clockBack(x, y, p, t, t0) { // a clock with a counter-clockwise arrow (rewind)
    if (p <= 0) return '';
    const a = -90 - 360 * out(lin(t, t0, t0 + .9));
    let g = circle(0, 0, 80, WHITE, INK, 9) + P(pts([[0, 0], polar(0, 0, 54, a)]), INK, 9) + P(pts([[0, 0], polar(0, 0, 36, a * .2 - 20)]), INK, 9) + circle(0, 0, 8, INK, 'none', 0);
    g += drawPoly(arc(0, 0, 112, 20, -230, 30), 1, RED, 12) + P(pts([polar(0, 0, 112, -230), polar(0, 0, 140, -205)]), RED, 12) + P(pts([polar(0, 0, 112, -230), polar(0, 0, 86, -205)]), RED, 12);
    return G(g, { x, y, s: back(p) });
  }
  function laptop(x, y) { // base front-left corner at (x,y)
    return rect(x + 16, y - 190, 200, 150, WHITE, INK, 9, 10) + rect(x + 32, y - 176, 168, 118, '#EEF2F5', INK, 4, 4) + P(`M${x} ${y} L${x + 232} ${y} L${x + 216} ${y - 40} L${x + 16} ${y - 40} Z`, INK, 8, STEEL);
  }
  function battery(x, y, fill = '#E4DED5', shine = -1) { // battery lying horizontally, centred at (x,y), + terminal to the right
    let g = rect(x - 130, y - 40, 260, 80, fill, INK, 8, 18) + rect(x + 130, y - 16, 18, 32, DARK, INK, 5, 4);
    g += P(`M${x + 70} ${y} L${x + 100} ${y} M${x + 85} ${y - 15} L${x + 85} ${y + 15}`, INK, 6) + P(`M${x - 100} ${y} L${x - 70} ${y}`, INK, 6);
    if (shine >= 0 && shine <= 1) { const sx = mix(x - 170, x + 170, shine); g += `<path d="M${r2(sx)} ${y - 40} L${r2(sx + 30)} ${y - 40} L${r2(sx + 10)} ${y + 40} L${r2(sx - 20)} ${y + 40} Z" fill="#FFFFFF" opacity=".85"/>`; }
    return g;
  }
  function calendar(x, y, p, ring) {
    if (p <= 0) return '';
    let g = rect(-110, -100, 220, 200, WHITE, INK, 9, 12) + rect(-110, -100, 220, 50, RED, INK, 9, 12);
    g += P('M-60 -118 L-60 -82 M60 -118 L60 -82', INK, 10);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) g += rect(-92 + c * 47, -36 + r * 42, 32, 28, PALE, INK, 3, 4);
    g += drawPoly(arc(-92 + 2 * 47 + 16, -36 + 2 * 42 + 14, 30, -90, 270, 30), ring, RED, 8);
    return G(g, { x, y, s: back(p) });
  }

  /* ---------------- scene ---------------- */
  function scene(t) {
    let s = '';
    // 1. underwater: a dark box sinks to the seabed; a ship passes above; "?"
    if (t < L[1] + .35) {
      const xo = exitOf(t, L[1]);
      let g = seaBG(t, 380);
      g += ship(mix(200, 430, lin(t, 0, L[1] + .3)), 380, .75, t);
      const land = S('fondo') + .15, sink = out(lin(t, -.4, land));
      const bx = 620, by = mix(700, 985, sink), br = mix(-12, 3, sink) + (sink < 1 ? 3 * Math.sin(t * 4) : 0);
      for (let i = 0; i < 6; i++) { const ph = (t * .7 + hash(i)) % 1; g += circle(bx - 120 + 50 * i + 14 * Math.sin(t * 3 + i), by - 120 - 380 * ph, 8 + 6 * hash(i + 4), WHITE, INK, 4).replace('/>', ` opacity="${r2(1 - ph)}"/>`); }
      g += G(recorder(BLACKBOX), { x: bx, y: by, s: .75, r: br });
      if (t > land) for (let i = 0; i < 6; i++) { const u = lin(t, land, land + .8), sx = i < 3 ? bx - 330 - 60 * i : bx + 200 + 60 * (i - 3); if (u > 0 && u < 1) g += circle(sx, 1060 - 60 * out(u) * (1 + .4 * hash(i)), 18 + 22 * u, SAND, INK, 4).replace('/>', ` opacity="${r2(.9 * (1 - u))}"/>`); }
      const q = back(lin(t, -.3, .05));
      g += G(tx('?', 'title', 250, RED, 0, 90, 'middle'), { x: 880, y: 640, s: Math.max(.01, q) * (1 + .05 * Math.sin(t * 6)), r: 6 * Math.sin(t * 4) });
      s += G(g, { x: xo.x, o: xo.o });
    }
    // 2–3. on paper: NEGRA struck out, the paint sweep to orange, debris around it; then water and darkness
    if (t > L[1] - .1 && t < L[3] + .35) {
      const xo = exitOf(t, L[3]), en = enterOf(t, L[1]);
      const tng = S('negra', 2), tna = S('naranja'), ten = S('encontrarla'), tre = S('restos');
      const tfo = S('fondo', 2), tos = S('oscuras'), tba = S('basta');
      let g = '';
      const zo = io(lin(t, ten - .2, ten + .35));                       // zoom out among the wreckage
      const bx = 540, by = mix(720, 900, zo), bs = mix(1.25, .7, zo);
      // water rises over everything (line 3)
      const wl = mix(1200, 400, io(lin(t, L[2] - .1, tfo + .3)));
      g += drawPoly([[40, 1062], [1040, 1062]], zo, LIGHT, 8);
      for (let i = 0; i < 9; i++) {
        const p = back(lin(t, ten - .05 + i * .06, ten + .25 + i * .06));
        const [dx, dy] = [[180, 1010], [330, 1035], [760, 1020], [900, 1000], [250, 900], [830, 880], [120, 1045], [960, 1050], [640, 1045]][i];
        if (p > 0) g += G(debris(i), { x: dx, y: dy, s: p * (.8 + .5 * hash(i + 11)), r: 40 * hash(i + 2) });
      }
      // the recorder: black, then the orange sweep from left to right
      const sw = io(lin(t, tna - .1, tna + .45));
      const box = G(recorder(ORANGE), { x: bx, y: by, s: bs });
      const blk = G(recorder(BLACKBOX), { x: bx, y: by, s: bs });
      const cx = mix(bx - 380 * bs, bx + 260 * bs, sw);
      g += box + `<defs><clipPath id="paint1"><rect x="${r2(cx)}" y="300" width="1100" height="900"/></clipPath></defs><g clip-path="url(#paint1)">${blk}</g>`;
      if (sw > 0 && sw < 1) g += P(`M${r2(cx)} ${r2(by - 170 * bs)} L${r2(cx)} ${r2(by + 140 * bs)}`, ORANGE, 26) + P(`M${r2(cx)} ${r2(by - 170 * bs)} L${r2(cx)} ${r2(by + 140 * bs)}`, INK, 6);
      if (sw >= 1) g += burst(bx, by, tna + .45, t, { n: 10, r0: 220 * bs, r1: 320 * bs, c: ORANGE, w: 9 });
      // NEGRA, struck out
      const nl = lin(t, L[1] - .05, L[1] + .2) * (1 - lin(t, tna + .3, tna + .6));
      if (nl > 0) g += G(label('NEGRA', 540, 430, 1, 96, INK) + drawPoly([[400, 440], [680, 410]], lin(t, tng, tng + .3), RED, 16), { o: nl });
      // the ring among the wreckage
      const rg = lin(t, tre - .15, tre + .25);
      if (rg > 0) { const pul = 1 + .05 * Math.sin((t - tre) * 8); g += G(drawPoly(arc(0, 0, 250, -90, 270, 60), rg, RED, 10), { x: bx, y: by - 20, s: pul }) + arrow(860, 600, bx + 190, by - 120, lin(t, tre, tre + .3), RED, 10); }
      // water level and darkness (line 3)
      if (wl < 1190) {
        const wave = []; for (let i = 0; i <= 40; i++) wave.push([40 + i * 25, wl + 9 * Math.sin(i * .7 + t * 2.4)]);
        g += `<path d="${pts(wave)} L1040 1200 L40 1200 Z" fill="${WATER}" opacity=".72"/>` + P(pts(wave), INK, 8);
      }
      const dk = io(lin(t, tos - .25, tos + .35));
      if (dk > 0) g += rect(40, 300, 1000, 900, NAVY, 'none', 0, 0).replace('/>', ` opacity="${r2(.9 * dk)}"/>`);
      if (dk > 0) g += G(recorder(ORANGE), { x: bx, y: by, s: bs, o: .25 * dk * (1 - lin(t, tba, tba + .4)) });
      const q = back(lin(t, tba - .1, tba + .2));
      if (q > 0) g += G(tx('?', 'title', 300, RED, 0, 100, 'middle'), { x: 540, y: 640, s: q * (1 + .05 * Math.sin(t * 6)), r: 6 * Math.sin(t * 4) });
      s += G(g, { x: xo.x + en.x, o: xo.o * en.o });
    }
    // 4. re-hook: the hangar drops in; a rewind clock (ANTES)
    if (t > L[3] - .1 && t < L[4] + .35) {
      const xo = exitOf(t, L[3 + 1]);
      const drop = back(lin(t, L[3] - .1, L[3] + .35));
      const tha = S('hangar'), tan = S('antes');
      let g = G(hangar(t), { y: (1 - drop) * -800 });
      g += label('HANGAR', 540, 600, lin(t, tha - .05, tha + .2), 80, INK);
      g += clockBack(860, 470, lin(t, tan - .2, tan + .1), t, tan - .1);
      g += label('ANTES', 860, 640, lin(t, tan, tan + .25), 70, RED, -4);
      if (t > tan) for (const [x, y, d] of [[200, 420, 0], [760, 420, .12], [330, 1000, .24]]) { const k = lin(t, tan + d, tan + d + .3); if (k > 0) g += star(x, y, 26 * back(k) * (1 + .2 * Math.sin((t - tan - d) * 7))); }
      s += G(g, { x: xo.x, o: xo.o });
    }
    // 5. the box on a bench: data packets run to a laptop, a trace draws, REC blinks, check
    if (t > L[4] - .1 && t < L[5] + .35) {
      const xo = exitOf(t, L[5]), en = enterOf(t, L[4]);
      const tde = S('descargan'), tda = S('datos'), tgr = S('graba'), tbi = S('bien');
      let g = rect(50, 900, 620, 34, PALE, INK, 9, 6) + P('M90 934 L90 1150 M630 934 L630 1150', INK, 14) + P('M90 1100 L630 1100', INK, 8);
      g += G(recorder(ORANGE), { x: 262, y: 826, s: .58 });
      g += laptop(420, 900);
      const a = [262 + 190 * .58, 826], b = [420, 880];
      const cp = cubic(a, [a[0] + 40, a[1] + 120], [b[0] - 60, b[1] + 60], b, 24);
      g += P(pts(cp), INK, 9) + P(pts(cp), RED, 4);
      const dl = lin(t, tde - .1, tgr + .1);
      if (dl > 0 && dl < 1) for (let k = 0; k < 4; k++) { const u = ((t - tde) * 1.4 + k / 4) % 1, i = Math.floor(clamp(u) * (cp.length - 1)); if (u >= 0) g += rect(cp[i][0] - 14, cp[i][1] - 14, 28, 28, LIT, RED, 5, 4); }
      const tr = lin(t, tda - .1, tgr + .3), scr = [[452, 790], [480, 770], [500, 805], [530, 750], [555, 785], [580, 745], [605, 795], [630, 760], [650, 780]];
      g += drawPoly(scr, tr, RED, 7);
      if (t > tgr - .05) { const on = Math.floor((t - tgr) * 3) % 2 === 0 || t > tbi; g += circle(465, 740, 12, on ? RED : WHITE, INK, 4) + tx('REC', 'title', 30, INK, 490, 751, 'start'); }
      g += label('DATOS', 250, 640, lin(t, tda - .05, tda + .2), 72, INK);
      g += check(540, 590, 130, lin(t, tbi - .05, tbi + .3));
      g += burst(540, 590, tbi + .2, t, { n: 10, r0: 90, r1: 150 });
      s += G(g, { x: xo.x + en.x, o: xo.o * en.o });
    }
    // 6. the beacon cylinder up close: the old battery slides out, a new one in; calendar with a circled day
    if (t > L[5] - .1 && t < L[6] + .35) {
      const xo = exitOf(t, L[6]), en = enterOf(t, L[5]);
      const tpi = S('pila'), tci = S('cilindro'), tca = S('cambia'), tcd = S('caducar');
      const Y = 760;
      let g = '';
      // cylinder body with a cut-away window
      g += rect(50, Y - 70, 80, 140, STEEL, INK, 9, 10);                                 // mount (left)
      g += rect(120, Y - 105, 470, 210, PALE, INK, 10, 60);
      g += rect(190, Y - 66, 330, 132, '#B9C3CC', INK, 6, 12);                             // window
      const capOff = io(lin(t, tca - .3, tca)) * (1 - io(lin(t, tca + 1.0, tca + 1.3)));
      const outU = io(lin(t, tca - .05, tca + .45)), inU = io(lin(t, tca + .5, tca + 1.0));
      const oldX = mix(355, 1200, outU), newX = mix(1200, 355, inU);
      g += `<defs><clipPath id="win1"><rect x="190" y="${Y - 66}" width="${r2(330 + 800 * capOff)}" height="132"/></clipPath></defs><g clip-path="url(#win1)">`;
      if (outU < 1) g += battery(oldX, Y, '#9E978D');
      if (inU > 0) g += battery(newX, Y, '#F2EEE8', lin(t, tca + 1.0, tca + 1.6));
      g += '</g>';
      g += G(rect(0, -95, 70, 190, STEEL, INK, 9, 18) + P('M20 -80 L20 80 M45 -80 L45 80', GRAY, 4), { x: 590 + 220 * capOff, y: Y, r: 25 * capOff });   // end cap
      if (outU > .6 && outU < 1) g += G(battery(0, 0, '#9E978D') + cross(0, 0, 120, 1, RED, 18), { x: oldX, y: Y + 260 * inn((outU - .6) / .4), o: 1 - (outU - .6) / .4 });
      // the "?" on the cylinder until the payoff
      const q = back(lin(t, tci - .2, tci + .1));
      if (q > 0) g += G(tx('?', 'title', 170, RED, 0, 60, 'middle'), { x: 110, y: 560, s: q * (1 + .05 * Math.sin(t * 6)), r: 6 * Math.sin(t * 4) });
      // labels and ring
      const rr = lin(t, tpi - .1, tpi + .25) * (1 - lin(t, tca - .3, tca - .1));
      if (rr > 0) g += G(rect(174, Y - 84, 362, 168, 'none', RED, 12, 20), { o: rr });
      g += G(label('PILA', 355, Y - 175, lin(t, tpi - .05, tpi + .2), 80, RED), { o: 1 - lin(t, tcd - .3, tcd) });
      g += calendar(380, 470, lin(t, tcd - .2, tcd + .1), lin(t, tcd + .1, tcd + .5));
      g += check(355, Y + 190, 110, lin(t, tcd + .4, tcd + .7));
      s += G(g, { x: xo.x + en.x, o: xo.o * en.o });
    }
    // 7–9. payoff: the dark seabed; the beacon wakes and pings every second; 90 DÍAS; a ship listens and finds it
    if (t > L[6] - .1) {
      const en = enterOf(t, L[6]);
      const tmo = S('mojarse'), tpt = S('pita'), t90 = S('90'), tbc = S('barcos'), toy = S('oyen'), tmi = S('micrófonos'), tsu = S('submarinos'), tsg = S('Sigue');
      let g = seaBG(t, 380);
      g += rect(40, 380, 1000, 820, NAVY, 'none', 0, 0).replace('/>', ` opacity="${r2(.62 - .25 * lin(t, tsu, tsu + .6))}"/>`);
      const bx = 680, by = 990, bs = .75, tip = [bx - 340 * bs, by];
      // the ship and its towed hydrophone
      const shU = out(lin(t, tbc - .35, tbc + .35));
      const sx = mix(-300, 700, shU);
      const st = STERN(sx, 380, .75);
      const fish = [mix(st[0] - 80, 360, shU), mix(st[1] + 60, 700, shU)];
      if (shU > 0) {
        g += P(pts(cubic(st, [st[0] - 60, st[1] + 120], [fish[0] + 120, fish[1] - 160], [fish[0] + 90, fish[1]], 18)), INK, 5);
        const fg = t > toy ? (Math.floor((t - toy) * 4) % 2 === 0 ? 1 : .4) : 0;
        g += G(towfish(fg), { x: fish[0], y: fish[1], s: .85, r: 8 });
        g += ship(sx, 380, .75, t);
      }
      // the recorder on the seabed
      g += G(recorder(ORANGE, { glow: lin(t, tmo, tmo + .25) }), { x: bx, y: by, s: bs });
      // splash of bubbles when it gets wet
      for (let i = 0; i < 8; i++) { const u = lin(t, tmo - .05 + .04 * i, tmo + .9 + .04 * i); if (u > 0 && u < 1) g += circle(tip[0] - 30 + 60 * hash(i), tip[1] - 30 - 260 * out(u), 8 + 10 * hash(i + 3), WHITE, INK, 4).replace('/>', ` opacity="${r2(1 - u)}"/>`); }
      // the pings: one red ring every second from "pita" on
      if (t > tpt - .05) {
        for (let k = 0; k < 40; k++) {
          const t0 = tpt - .05 + k; if (t0 > t) break;
          const u = (t - t0) / 2.6; if (u >= 1) continue;
          g += G(circle(tip[0], tip[1], 30 + 720 * u, 'none', RED, 10 * (1 - u) + 2), { o: 1 - u });
        }
        const k = Math.floor(t - tpt + .05), u = (t - tpt + .05) - k;
        if (t < tsg + .5) g += G(tx('PIP', 'title', 76, WHITE, 0, 26, 'middle'), { x: tip[0] + (k % 2 ? 70 : -40), y: tip[1] - 180 - 40 * u, s: back(clamp(u * 4)) * .9 + .1, o: 1 - u });
        g += burst(tip[0], tip[1], tpt, t, { n: 12, r0: 60, r1: 150, w: 9 });
      }
      // 90 DÍAS
      const d9 = lin(t, t90 - .05, t90 + .25);
      if (d9 > 0) g += G(label('90 DÍAS', 0, 0, 1, 110, WHITE) , { x: 820, y: 560, s: back(d9) * (1 + .03 * Math.sin(t * 5)) });
      // the hydrophone hears it; dashed arrow down to the box
      if (t > toy - .1 && shU > 0) {
        for (let i = 0; i < 3; i++) { const ph = ((t - toy) * 2 + i / 3) % 1; g += G(drawPoly(arc(fish[0] + 70, fish[1], 40 + 50 * ph, 120, 240, 16), 1, LIT, 8), { o: 1 - ph }); }
        g += label('MICRÓFONO', fish[0] - 20, fish[1] - 120, lin(t, tmi - .05, tmi + .2), 64, WHITE);
      }
      const ar = lin(t, tsu - .1, tsu + .35);
      if (ar > 0) g += drawPoly([[fish[0] + 20, fish[1] + 50], [tip[0] + 30, tip[1] - 70]], ar, LIT, 9, 'stroke-dasharray="20 14"') + G(drawPoly(arc(bx - 40, by - 10, 210, -90, 270, 50), lin(t, tsu + .2, tsu + .6), LIT, 10), {});
      g += check(bx + 160, by - 230, 120, lin(t, tsu + .4, tsu + .75), LIT, 20);
      if (t > tsg - .2) for (const [x, y, d] of [[150, 860, 0], [930, 840, .15], [560, 760, .3], [960, 1080, .45]]) { const k = lin(t, tsg - .2 + d, tsg + .1 + d); if (k > 0) g += star(x, y, 28 * back(k) * (1 + .2 * Math.sin((t - tsg - d) * 7)), 1, LIT); }
      s += G(g, { x: en.x, o: en.o });
    }
    return s;
  }

  return {
    titles: [
      { time: 0, parts: [['¿CÓMO LA', 'ink'], ['ENCUENTRAN?', 'red']] },
      { at: 'No', offset: -.1, parts: [['NO ES', 'ink'], ['NEGRA', 'red']] },
      { at: 'naranja', offset: -.1, parts: [['ES', 'ink'], ['NARANJA', 'red']] },
      { at: 'oscuras', offset: -.2, parts: [['A', 'ink'], ['OSCURAS', 'red']] },
      { at: 'clave', offset: -.3, parts: [['ESPERA…', 'red']] },
      { at: 'Allí', offset: -.1, parts: [['¿GRABA', 'ink'], ['BIEN?', 'red']] },
      { at: 'pila', offset: -.1, parts: [['LA', 'ink'], ['PILA', 'red']] },
      { at: 'pita', offset: -.05, parts: [['¡PITA!', 'red']] },
      { at: 'barcos', offset: -.1, parts: [['Y LOS BARCOS', 'ink'], ['LO OYEN', 'red']] },
      { at: 'Sigue', offset: -.1, parts: [['MAÑANA,', 'ink'], ['OTRO DATO', 'red']] }
    ],
    keys: ['encuentran', 'mar', { at: 'negra', n: 2 }, 'naranja', 'restos', 'oscuras', 'basta', 'clave', 'hangar', 'descargan', 'bien', 'pila', 'caducar', 'pita', 'segundo', 'días', 'oyen', 'submarinos'],
    punch: ['encuentran', 'naranja', 'basta', 'clave', 'descargan', 'pila', 'pita', 'oyen'],
    gestures: [
      { at: 'encuentran', kind: 'palms' }, { at: 'naranja', kind: 'point' }, { at: 'clave', kind: 'stop' },
      { at: 'pita', kind: 'wow' }, { at: 'oyen', kind: 'point' }, { at: 'Sigue', kind: 'palms' }
    ],
    moves: [
      { at: 'Allí', offset: -.3, to: { x: 905, y: 1180, s: .68, pose: 'stand' } },
      { at: 'Porque', offset: -.3, to: 'corner' }
    ],
    sfx: [
      { time: 0, sound: 'splash', gain: -15 }, { time: .05, sound: 'bubble', gain: -14 }, { time: .2, sound: 'pop', gain: -13 },
      { at: 'fondo', offset: .15, sound: 'thud', gain: -14 },
      { at: 'No', offset: -.1, sound: 'whoosh', gain: -14 }, { at: 'negra', n: 2, sound: 'error', gain: -15 },
      { at: 'naranja', offset: -.05, sound: 'whoosh-short', gain: -14 }, { at: 'naranja', offset: .4, sound: 'sparkle', gain: -15 },
      { at: 'encontrarla', sound: 'metal-hit', gain: -17 }, { at: 'restos', sound: 'pop2', gain: -13 },
      { at: 'fondo', n: 2, offset: -.2, sound: 'splash', gain: -14 }, { at: 'oscuras', offset: -.1, sound: 'switch', gain: -12 }, { at: 'basta', sound: 'pop', gain: -12 },
      { at: 'La', n: 2, offset: -.12, sound: 'whoosh-drop', gain: -12 }, { at: 'La', n: 2, offset: .25, sound: 'metal-heavy', gain: -14 },
      { at: 'hangar', sound: 'tick', gain: -15 }, { at: 'antes', offset: -.15, sound: 'tick2', gain: -14 }, { at: 'antes', offset: .1, sound: 'tick3', gain: -14 },
      { at: 'Allí', offset: -.1, sound: 'whoosh', gain: -14 }, { at: 'descargan', sound: 'click', gain: -14 }, { at: 'datos', sound: 'tick', gain: -16 },
      { at: 'graba', sound: 'switch', gain: -15 }, { at: 'bien', sound: 'confirm2', gain: -13 },
      { at: 'Y', offset: -.1, sound: 'whoosh', gain: -14 }, { at: 'pila', sound: 'pop2', gain: -14 }, { at: 'cambia', offset: -.3, sound: 'metal-click', gain: -13 },
      { at: 'cambia', offset: .1, sound: 'whoosh-short', gain: -15 }, { at: 'cambia', offset: .6, sound: 'metal-latch', gain: -12 }, { at: 'caducar', sound: 'page-flip', gain: -14 }, { at: 'caducar', offset: .45, sound: 'confirm', gain: -14 },
      { at: 'Porque', offset: -.1, sound: 'whoosh-soft', gain: -14 }, { at: 'mojarse', sound: 'bubble', gain: -12 }, { at: 'mojarse', offset: .1, sound: 'splash', gain: -15 },
      { at: 'pita', offset: -.05, sound: 'pop', gain: -10 }, { at: 'pita', offset: .95, sound: 'tick', gain: -15 }, { at: 'pita', offset: 1.95, sound: 'tick', gain: -15 },
      { at: '90', offset: -.05, sound: 'pop2', gain: -12 }, { at: 'barcos', offset: -.3, sound: 'whoosh', gain: -14 },
      { at: 'oyen', sound: 'tick2', gain: -14 }, { at: 'micrófonos', sound: 'tick', gain: -15 }, { at: 'submarinos', sound: 'confirm', gain: -12 },
      { at: 'Sigue', sound: 'sparkle', gain: -15 }
    ],
    tail: .7,
    scene
  };
};
