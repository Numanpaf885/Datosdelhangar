'use strict';
/* "¿Cómo se prueba algo que solo sale en una emergencia?" — ram air turbine (RAT) ground test.
 * Relay: airliner in flight, red dashed ring on a closed belly door + "?" → main power lost (windows go
 * dark, crossed bolt) → the door opens, the RAT swings out and spins in the wind → front view: the turbine
 * drives a pump and a generator, power flows to the controls and the instruments → hangar 1/4: the people
 * step clear, a keep-clear ring, the RAT deploys, magnifier: the lock pin goes in ✓ → 2/4: a hydraulic
 * ground cart rolls in, hoses to a test motor, the turbine spins "like the wind" → 3/4: the scene shrinks,
 * pressure needle into its band, generator wave ✓ → 4/4: cart leaves, the RAT folds up, door shuts ✓, zzz, shine. */
module.exports = ({ lib, words, tx }) => {
  const S = (q, n) => words.start(q, n), E = (q, n) => words.end(q, n);
  const { G, P, pts, circle, rect, lin, out, inn, io, back, clamp, mix, polar, drawPoly, arc, cubic, check, cross, star, burst, hash, r2, arrow, magnifier } = lib;
  const { INK, RED, WHITE, GRAY, LIGHT, DARK, SKY, SHADE, LINE } = lib;
  const METAL = '#E4DED5', LIT = '#FFE6A0', OFF = '#6E6A64', GROUND = '#B98B5A';
  const L = Array.from({ length: 8 }, (_, i) => words.list.find(w => w.line === i).start);
  const exitOf = (t, a) => { const u = lin(t, a - .08, a + .3); return { x: -1100 * inn(u), o: 1 - u }; };
  const integ = (v, a, t, dt = .02) => { let s = 0; for (let x = a; x < t; x += dt) s += v(x) * Math.min(dt, t - x); return s; };

  /* ---------------- the RAT in side view ---------------- */
  const blade = () => 'M-24 -46L-16 -196Q0 -214 16 -196L24 -46Z';
  function propFront(cx, cy, R, phi, spin, hub = true) { // two-blade turbine drawn facing the viewer, R = blade tip radius
    const k = R / 214; let s = '';
    if (spin > .05) s += `<circle cx="${r2(cx)}" cy="${r2(cy)}" r="${r2(R)}" fill="${LIGHT}" opacity="${r2(.3 * spin)}"/>`;
    for (const b of [0, 180]) s += G(P(blade(), INK, 8 / k, WHITE) + P('M0 -60L0 -186', LINE, 5 / k), { x: cx, y: cy, r: phi + b, s: k });
    if (hub) s += circle(cx, cy, 46 * k + 6, RED, INK, 6) + circle(cx, cy, 12 * k + 3, INK, INK, 2);
    return s;
  }
  function ratSide(hx, hy, Ls, R, d, phi, spin) {
    const a = (180 - 90 * d) * Math.PI / 180, hub = [hx + Ls * Math.cos(a), hy + Ls * Math.sin(a)];
    let s = P(`M${hx} ${hy}L${r2(hub[0])} ${r2(hub[1])}`, INK, 24) + P(`M${hx} ${hy}L${r2(hub[0])} ${r2(hub[1])}`, METAL, 11);
    const pod = Math.max(24, R * .3) * clamp(d * 2.5); if (pod > 1) s += circle(hub[0], hub[1], pod, METAL, INK, 7);
    const pr = R * clamp((d - .35) / .5);
    if (pr > 2) s += propFront(hub[0], hub[1], pr, phi, spin);
    return { svg: s, hub };
  }
  const flap = (x0, x1, y, open) => { const a = (180 - 75 * open) * Math.PI / 180, Ld = x1 - x0; return P(`M${x1} ${y}L${r2(x1 + Ld * Math.cos(a))} ${r2(y + Ld * Math.sin(a))}`, INK, 10); };

  /* ---------------- 0–1. in flight ---------------- */
  const FUS = 'M100 692L330 640L900 640Q1008 646 1012 760Q1006 872 900 880L432 880Q300 864 100 722Z';
  const FIN = 'M168 680L124 404L206 404L344 642Z';
  const vF = t => 1500 * out(lin(t, S('viento') - .1, S('viento') + .7));
  function flight(t, end = false) {
    const tP = S('pierde'), tEn = S('energía'), tTu = S('turbina'), tSa = S('sale', 2), tV = S('viento');
    let s = '';
    for (let i = 0; i < 9; i++) { const y = 360 + 92 * i, x = ((hash(i) * 1300 - t * (700 + 300 * hash(i + 5))) % 1300 + 1300) % 1300 - 160; s += P(`M${r2(x)} ${y}L${r2(x + 110 + 60 * hash(i + 2))} ${y}`, LINE, 6); }
    const d = end ? 0 : out(lin(t, tSa - .15, tSa + .45)), open = end ? 0 : out(lin(t, tTu - .05, tTu + .25)) * 1 + .25 * Math.sin(Math.PI * lin(t, S('sale') - .05, S('sale') + .3)) * (t < tTu - .05 ? 1 : 0);
    const r = ratSide(850, 872, 150, 112, d, end ? 0 : integ(vF, 0, t), end ? 0 : clamp(vF(t) / 1500));
    s += r.svg;
    s += G(P(FIN, INK, 8, RED) + P('M188 664L152 420', '#F2A39C', 5), {});
    s += P(FUS, INK, 10, WHITE);
    if (open > .02) s += rect(790, 866, 100, 14, DARK, 'none', 0, 0);
    s += P('M790 880L890 880', LINE, 4);
    for (let i = 0; i < 11; i++) { const x = 460 + 42 * i, off = end ? 0 : lin(t, tP + (10 - i) * .03, tP + (10 - i) * .03 + .12); s += circle(x, 700, 10, off >= 1 ? OFF : off > 0 ? '#B7A77A' : LIT, INK, 4); }
    s += P('M940 688Q982 700 996 734L944 734Z', INK, 4, !end && lin(t, tP, tP + .2) >= 1 ? OFF : SKY);
    s += P('M150 712L64 748L108 754L262 716Z', INK, 7, WHITE);
    s += P('M500 832L720 828L660 860L450 864Z', INK, 7, '#E7E1D8');
    const eng = (x, y) => P(`M${x} ${y}L${x + 110} ${y}Q${x + 130} ${y} ${x + 130} ${y + 20}Q${x + 130} ${y + 40} ${x + 110} ${y + 40}L${x} ${y + 40}Q${x - 12} ${y + 20} ${x} ${y}Z`, INK, 6, WHITE) + P(`M${x + 60} ${y}L${x + 66} ${y - 26}`, INK, 6);
    s += eng(470, 888) + eng(610, 900);
    const run = end ? 1 : 1 - lin(t, tEn - .1, tEn + .3); // exhaust streaks while the engines give power
    if (run > 0) for (const [x, y] of [[470, 908], [610, 920]]) for (let k = 0; k < 2; k++) { const ph = ((t * 2.4 + k * .5) % 1); s += P(`M${r2(x - 20 - 70 * ph)} ${y + 6 * k}l-46 0`, GRAY, 5, 'none', `opacity="${r2(run * (1 - ph))}"`); }
    s += flap(790, 890, 880, open);
    // hook: the hidden door, ringed, with a question
    const hk = 1 - lin(t, L[1] - .1, L[1] + .2);
    if (!end && hk > 0) {
      const pu = 1 + .08 * Math.sin(t * 6) + .15 * Math.exp(-Math.pow((t - S('emergencia')) / .15, 2));
      s += G(drawPoly(arc(0, 0, 92, -90, 270, 50), clamp(t / .3 + .55), RED, 8, 'stroke-dasharray="16 12"'), { x: 840, y: 884, s: pu, o: hk });
      const qe = S('emergencia'), jig = t > qe - .05 && t < qe + .4 ? 8 * Math.sin(t * 40) : 0;
      s += G(tx('?', 'title', 210, RED, 0, 74, 'middle'), { x: 982 + jig, y: 1000, s: 1 + .04 * Math.sin(t * 7), r: 6 * Math.sin(t * 4), o: hk });
    }
    // main power lost
    const bo = back(lin(t, tEn - .05, tEn + .2)), bx = 1 - lin(t, tTu + .2, tTu + .5);
    if (!end && bo > 0 && bx > 0) s += G(P('M-26 -70L-50 6L-4 6L-24 74L48 -18L2 -18L22 -70Z', INK, 8, '#FFD34D') + cross(0, 0, 150, clamp(lin(t, tEn + .1, tEn + .4)), RED, 20), { x: 880, y: 500, s: bo, o: bx });
    const ws = end ? 0 : lin(t, tV - .1, tV + .3); // wind on the turbine
    if (ws > 0) for (let i = 0; i < 4; i++) { const ph = (t * 1.8 + i * .25) % 1, y = r.hub[1] - 90 + 60 * i; s += P(`M${r2(1040 - 420 * ph)} ${r2(y)}l-90 0`, INK, 6, 'none', `opacity="${r2(ws * (1 - ph))}"`); }
    if (end) { // stowed, hidden, ready: the ring again, now solid, and a check
      const tE = S('esperando'), rg = lin(t, tE + .2, tE + .6), ck = lin(t, S('nunca') - .1, S('nunca') + .2);
      s += drawPoly(arc(840, 884, 92, -90, 270, 50), rg, RED, 9);
      if (ck > 0) s += check(950, 1010, 110, ck);
      for (const [x, y, dd] of [[720, 980, 0], [960, 820, .15], [640, 560, .3], [1000, 1110, .45]]) { const k = lin(t, S('Sigue') + dd, S('Sigue') + dd + .3); if (k > 0) s += star(x, y, 26 * back(k) * (1 + .2 * Math.sin((t - S('Sigue') - dd) * 7)), 1); }
    }
    return s;
  }

  /* ---------------- 2. front view: what it drives ---------------- */
  function yoke() { return P('M-60 -20L-60 20M60 -20L60 20M-60 0L60 0', INK, 14) + P('M0 0L0 70', INK, 14) + rect(-16, 64, 32, 24, DARK, INK, 5, 4); }
  function horizon(id) {
    return `<defs><clipPath id="${id}"><circle cx="0" cy="0" r="62"/></clipPath></defs><g clip-path="url(#${id})"><rect x="-70" y="-70" width="140" height="70" fill="${SKY}"/><rect x="-70" y="0" width="140" height="70" fill="${GROUND}"/></g>` +
      circle(0, 0, 66, 'none', INK, 9) + P('M-40 0L-12 0M12 0L40 0M0 -4L0 4', '#FFD34D', 8);
  }
  function frontView(t) {
    const phi = 360 * t, tB = S('bomba'), tGn = S('generador'), tEs = S('esencial'), tM = S('mueve');
    let s = P('M40 300L1040 300L1040 322Q540 372 40 322Z', INK, 8, WHITE);
    s += rect(302, 318, 36, 340, METAL, INK, 7, 6) + circle(320, 730, 78, METAL, INK, 8);
    s += propFront(320, 730, 262, phi, .8);
    const run = (ps, a) => drawPoly(ps, lin(t, a, a + .35), INK, 9);
    s += run([[400, 730], [520, 730], [520, 560], [606, 560]], tM - .05) + run([[520, 730], [520, 900], [626, 900]], tM + .1);
    const pb = back(lin(t, tB - .08, tB + .2));
    if (pb > 0) s += G(rect(-90, -60, 180, 120, WHITE, INK, 8, 16) + P('M-30 -30Q-56 6 -30 30Q-4 6 -30 -30Z', INK, 5, '#7A5CC4') + P('M10 -20L54 -20M10 0L54 0M10 20L44 20', GRAY, 6) + tx('BOMBA', 'title', 44, INK, 0, 112, 'middle'), { x: 696, y: 560, s: pb });
    const pg = back(lin(t, tGn - .08, tGn + .2));
    if (pg > 0) s += G(circle(0, 0, 72, WHITE, INK, 8) + P(pts(Array.from({ length: 25 }, (_, i) => [-44 + 88 * i / 24, -22 * Math.sin(i / 24 * Math.PI * 2)])), RED, 8) + tx('GENERADOR', 'title', 44, INK, 0, 122, 'middle'), { x: 698, y: 900, s: pg });
    // power flows to what matters
    const fl = lin(t, tEs - .25, tEs);
    if (fl > 0) for (const y of [560, 900]) s += drawPoly([[786, y], [846, y]], fl, RED, 9, `stroke-dasharray="16 10" stroke-dashoffset="${r2(-t * 120)}"`);
    const ey = back(lin(t, tEs - .05, tEs + .2)), eh = back(lin(t, tEs + .08, tEs + .33));
    if (ey > 0) s += G(yoke(), { x: 935, y: 540, s: ey * 1.15 });
    if (eh > 0) s += G(horizon('rathz'), { x: 935, y: 900, s: eh * 1.1, r: 8 * Math.sin(t * 2) });
    return s;
  }

  /* ---------------- 3–6. in the hangar ---------------- */
  const BELLY = 640, HX = 600, LS = 196, PR = 170, FLOOR = 1120;
  const vH = t => 1300 * out(lin(t, S('girar') - .1, S('girar') + .5)) * (1 - lin(t, S('final') - .1, S('recoge') - .1));
  function cart() { // origin = floor under its middle
    return rect(-110, -210, 220, 160, WHITE, INK, 8, 12) + rect(-110, -210, 220, 34, RED, INK, 8, 12) +
      circle(-40, -110, 34, WHITE, INK, 6) + P('M-40 -110L-20 -132', RED, 6) + rect(16, -140, 70, 60, SHADE, INK, 5, 6) +
      P('M110 -180L150 -236', INK, 10) + circle(-66, -30, 30, DARK, INK, 6) + circle(66, -30, 30, DARK, INK, 6);
  }
  function lockClose(t) { // magnifier content: the strut lug, the bracket, the lock pin
    const tQ = S('quede'), pin = io(lin(t, tQ - .1, tQ + .25));
    let s = rect(-200, -200, 400, 400, WHITE, 'none', 0, 0) + P('M-200 -110L200 -110', INK, 10) + rect(-200, -200, 400, 90, WHITE, 'none', 0, 0) + P('M-200 -110L200 -110', INK, 10);
    s += rect(-110, -110, 220, 120, METAL, INK, 8, 12);                    // bracket on the aircraft
    s += G(rect(-40, -60, 80, 300, SHADE, INK, 8, 30) + circle(0, 0, 26, WHITE, INK, 6), { y: 0 }); // strut lug, down
    s += circle(-70, -50, 18, WHITE, INK, 5) + circle(70, -50, 18, WHITE, INK, 5);
    s += G(rect(-150, -14, 190, 28, RED, INK, 6, 10) + rect(30, -24, 26, 48, RED, INK, 6, 6), { x: mix(230, 26, pin), y: 0 });
    const ck = lin(t, S('bloqueada') - .05, S('bloqueada') + .25);
    if (ck > 0) s += check(70, 110, 110, ck, RED, 18);
    return s;
  }
  function hangar(t, opt = {}) {
    const { d = 1, open = 1, phi = 0, spin = 0 } = opt;
    let s = P(`M40 ${FLOOR}L1040 ${FLOOR}`, INK, 8);
    for (let x = 70; x < 1040; x += 130) s += P(`M${x} ${FLOOR + 30}L${x + 60} ${FLOOR + 30}`, LIGHT, 7);
    const zone = lin(t, S('lejos') - .1, S('lejos') + .35) * (1 - lin(t, L[4] - .2, L[4] + .2));
    if (zone > 0) s += drawPoly(arc(HX, FLOOR - 4, 1, 0, 360, 60).map(([x, y], i) => [HX + 300 * Math.cos(i / 60 * 2 * Math.PI), FLOOR - 8 + 26 * Math.sin(i / 60 * 2 * Math.PI)]), zone, RED, 7, 'stroke-dasharray="18 12"');
    const r = ratSide(HX, BELLY - 8, LS, PR, d, phi, spin);
    s += r.svg;
    s += P(`M40 300L1040 300L1040 ${BELLY - 22}Q1040 ${BELLY} 1018 ${BELLY}L62 ${BELLY}Q40 ${BELLY} 40 ${BELLY - 22}Z`, INK, 10, WHITE);
    for (let x = 110; x < 1000; x += 72) s += circle(x, 430, 13, SKY, INK, 4);
    s += P('M48 520L1032 520', LINE, 5);
    if (open > .02) s += rect(500, BELLY - 16, 200, 16, DARK, 'none', 0, 0);
    s += P(`M500 ${BELLY}L700 ${BELLY}`, LINE, 4) + flap(500, 700, BELLY, open);
    return { svg: s, hub: r.hub };
  }
  function hangarScene(t) {
    const tD = S('despliega'), tR = S('recoge');
    const d = out(lin(t, tD - .1, tD + .45)) * (1 - io(lin(t, tR - .05, tR + .55)));
    const open = clamp(out(lin(t, tD - .25, tD)) * (1 - io(lin(t, tR + .45, tR + .75))));
    const spin = clamp(vH(t) / 1300), phi = integ(vH, L[4] - .3, t) + 40;
    const h = hangar(t, { d, open, phi, spin });
    let s = '';
    // wind-like streaks while the ground equipment spins it
    const ws = lin(t, S('viento', 2) - .15, S('viento', 2) + .2) * (1 - lin(t, L[5] - .1, L[5] + .3));
    if (ws > 0) for (let i = 0; i < 5; i++) { const ph = (t * 1.6 + i * .2) % 1, y = h.hub[1] - 100 + 50 * i; s += P(`M${r2(1000 - 600 * ph)} ${r2(y)}l-110 0`, INK, 6, 'none', `opacity="${r2(ws * (1 - ph) * .8)}"`); }
    s += h.svg;
    // people step clear
    const tW = S('todos') - .1, walk = lin(t, tW, tW + 1.0), ppl = t < tW + 1.1;
    if (ppl) for (const [x0, dir] of [[400, -1], [820, 1]]) { const x = x0 + dir * 700 * inn(walk) ; const a = lib.actor({ x, feetY: FLOOR, s: .8, walk: walk > 0 && walk < 1 ? 1 : 0, step: (t - tW) * 12, look: dir * .8, hand: walk <= 0 ? [x - dir * 60, 900] : null }); s += a.svg; }
    // the lock pin, seen up close
    const mp = lin(t, S('comprueba') - .2, S('comprueba') + .1) * (1 - lin(t, L[4] - .25, L[4] + .05));
    if (mp > 0) s += magnifier(870, 820, 165, lockClose(t), Math.min(1, mp), [HX + 4, BELLY + 10]);
    // ground hydraulic cart, hoses, test motor
    const tL = L[4], tEq = S('equipo'), tF = S('final');
    const cin = out(lin(t, tL - .05, tEq - .05)), cout = inn(lin(t, tF - .1, tF + .6));
    if (cin > 0 && cout < 1) {
      const cx = mix(1260, 880, cin) + 500 * cout, mot = back(lin(t, tEq - .15, tEq + .1)) * (1 - lin(t, tF - .1, tF + .15));
      const hp = lin(t, tEq, S('tierra') + .15) * (1 - lin(t, tF - .1, tF + .1));
      const hb = h.hub;
      if (hp > 0) for (const [dy, c] of [[-12, RED], [12, DARK]]) s += drawPoly(cubic([cx - 110, FLOOR - 170 + dy], [cx - 230, FLOOR - 40 + dy], [hb[0] + 220, hb[1] + 140 + dy], [hb[0] + 30, hb[1] + dy], 24), hp, c, 10);
      if (mot > 0) s += G(circle(0, 0, 48, DARK, INK, 7) + circle(0, 0, 22, GRAY, INK, 5) + P('M-14 -14L14 14M14 -14L-14 14', INK, 4), { x: hb[0], y: hb[1], s: mot });
      s += G(cart(), { x: cx, y: FLOOR });
    }
    // stowed and ready
    const ck = lin(t, S('lista') - .05, S('lista') + .25);
    if (ck > 0) s += check(800, 730, 140, ck);
    return s;
  }

  /* ---------------- 5. the readings ---------------- */
  function readings(t) {
    const tPr = S('presión'), tEl = S('electricidad'), tDb = S('debe');
    let s = '';
    const gi = back(lin(t, L[5] - .1, L[5] + .2)), mi = back(lin(t, L[5] + .05, L[5] + .35));
    if (gi > 0) {
      const R = 150, frac = .06 + .72 * io(lin(t, tPr - .1, tPr + .5)) + .012 * Math.sin(t * 14) * lin(t, tPr + .5, tPr + .7);
      let g = circle(0, 0, R, WHITE, INK, 12) + P(pts(arc(0, 0, R - 30, 135 + 270 * .68, 135 + 270 * .86, 14)), RED, 18, 'none', 'opacity=".35"');
      for (let i = 0; i <= 10; i++) { const a = 135 + 27 * i; g += P(pts([polar(0, 0, R - 16, a), polar(0, 0, R - (i % 5 ? 38 : 54), a)]), INK, i % 5 ? 5 : 9); }
      const a = 135 + 270 * frac; g += P(pts([polar(0, 0, -24, a), polar(0, 0, R - 56, a)]), RED, 12) + circle(0, 0, 20, DARK, INK, 6);
      g += tx('PRESIÓN', 'title', 48, INK, 0, R + 64, 'middle');
      s += G(g, { x: 380, y: 860, s: gi });
    }
    if (mi > 0) {
      let m = rect(-190, -130, 380, 240, DARK, INK, 10, 18) + rect(-160, -100, 320, 180, '#2B2F2A', INK, 4, 8);
      const w = lin(t, tEl - .1, tEl + .5), ph = t * 6;
      m += drawPoly(Array.from({ length: 41 }, (_, i) => [-140 + 280 * i / 40, -10 - 50 * Math.sin(i / 40 * Math.PI * 4 + ph)]), w, '#FFD34D', 8);
      m += G(P('M-26 -70L-50 6L-4 6L-24 74L48 -18L2 -18L22 -70Z', INK, 6, '#FFD34D'), { x: 130, y: -70, s: .55 * back(lin(t, tEl - .05, tEl + .2)) });
      m += tx('ELECTRICIDAD', 'title', 48, INK, 0, 174, 'middle');
      s += G(m, { x: 790, y: 860, s: mi });
    }
    const ck = lin(t, tDb - .05, tDb + .25);
    if (ck > 0) s += check(540, 750, 100, ck) + check(965, 740, 100, clamp(lin(t, tDb + .1, tDb + .4)));
    return s;
  }

  /* ---------------- scene ---------------- */
  function scene(t) {
    let s = '';
    if (t < L[2] + .3) { const x = exitOf(t, L[2]); s += G(flight(t), { x: x.x, o: x.o }); }
    if (t > L[2] - .15 && t < L[3] + .3) { const x = exitOf(t, L[3]), e = out(lin(t, L[2] - .15, L[2] + .25)); s += G(frontView(t), { x: x.x + 1000 * (1 - e), o: x.o * e }); }
    const tEs = S('esperando');
    if (t > L[3] - .15 && t < tEs + .3) {
      const e = out(lin(t, L[3] - .15, L[3] + .25)), xo = exitOf(t, tEs);
      const k = io(lin(t, L[5] - .15, L[5] + .25)) * (1 - io(lin(t, L[6] - .2, L[6] + .2)));
      s += G(G(hangarScene(t), { x: mix(0, 20, k), y: mix(0, 150, k), s: mix(1, .5, k) }), { x: 1000 * (1 - e) + xo.x, o: e * xo.o });
      const ro = 1 - lin(t, L[6] - .2, L[6] + .15);
      if (t > L[5] - .15 && ro > 0) s += G(readings(t), { o: ro, y: 300 * inn(lin(t, L[6] - .2, L[6] + .15)) });
    }
    if (t > tEs - .15) { const e = out(lin(t, tEs - .15, tEs + .25)); s += G(flight(t, true), { x: 1000 * (1 - e), y: 6 * Math.sin(t * 2), o: e }); }
    return s;
  }

  return {
    titles: [
      { time: 0, parts: [['¿CÓMO SE', 'ink'], ['PRUEBA?', 'red']] },
      { at: 'Si', offset: -.1, parts: [['SIN', 'ink'], ['ENERGÍA', 'red']] },
      { at: 'turbina', offset: -.2, parts: [['SALE LA', 'ink'], ['RAT', 'red']] },
      { at: 'Gira', offset: -.1, parts: [['MUEVE', 'ink'], ['LO ESENCIAL', 'red']] },
      { at: 'Primero', offset: -.1, parts: [['DESPLEGAR Y', 'ink'], ['BLOQUEAR', 'red']] },
      { at: 'Luego', offset: -.1, parts: [['HACERLA', 'ink'], ['GIRAR', 'red']] },
      { at: 'mide', offset: -.35, parts: [['MEDIR', 'ink'], ['LO QUE DA', 'red']] },
      { at: 'final', offset: -.3, parts: [['RECOGER', 'ink'], ['Y LISTA', 'red']] },
      { at: 'Sigue', offset: -.1, parts: [['MAÑANA,', 'ink'], ['OTRO DATO', 'red']] }
    ],
    keys: ['emergencia', 'energía', 'turbina', 'bomba', 'generador', 'lejos', 'bloqueada', 'girar', 'presión', 'electricidad', 'recoge', 'nunca'],
    punch: ['emergencia', 'turbina', 'viento', 'despliega', 'bloqueada', 'girar', 'presión', 'recoge'],
    gestures: [{ at: 'emergencia', kind: 'palms' }, { at: 'turbina', kind: 'point' }, { at: 'lejos', kind: 'stop' }, { at: 'girar', kind: 'present' }, { at: 'lista', kind: 'up' }, { at: 'Sigue', kind: 'point' }],
    counter: [{ at: 'Primero', label: '1/4' }, { at: 'Luego', label: '2/4' }, { at: 'mide', offset: -.35, label: '3/4' }, { at: 'final', offset: -.3, label: '4/4' }],
    sfx: [
      { time: 0, sound: 'air-long', gain: -18 }, { time: .05, sound: 'pop', gain: -14 },
      { at: 'sale', sound: 'metal-click', gain: -16 }, { at: 'emergencia', sound: 'error', gain: -15 },
      { at: 'pierde', sound: 'switch', gain: -12 }, { at: 'energía', sound: 'whoosh-drop', gain: -15 },
      { at: 'turbina', offset: -.05, sound: 'metal-latch', gain: -13 }, { at: 'sale', n: 2, offset: -.1, sound: 'whoosh', gain: -12 }, { at: 'viento', sound: 'air-long', gain: -12 },
      { at: 'Gira', offset: -.1, sound: 'whoosh-soft', gain: -14 }, { at: 'mueve', sound: 'tick', gain: -16 }, { at: 'bomba', sound: 'pop2', gain: -14 }, { at: 'hidráulica', sound: 'bubble', gain: -16 },
      { at: 'generador', sound: 'pop', gain: -14 }, { at: 'esencial', sound: 'confirm2', gain: -14 },
      { at: 'Primero', offset: -.1, sound: 'whoosh-soft', gain: -14 }, { at: 'todos', sound: 'step1', gain: -18 }, { at: 'todos', offset: .3, sound: 'step2', gain: -18 },
      { at: 'lejos', sound: 'tick', gain: -15 }, { at: 'despliega', offset: -.05, sound: 'whoosh-drop', gain: -12 }, { at: 'despliega', offset: .35, sound: 'metal-heavy', gain: -13 },
      { at: 'quede', sound: 'metal-latch', gain: -12 }, { at: 'bloqueada', sound: 'confirm', gain: -13 },
      { at: 'Luego', sound: 'rub1', gain: -20 }, { at: 'equipo', sound: 'metal-click', gain: -14 }, { at: 'tierra', sound: 'click', gain: -15 },
      { at: 'girar', sound: 'air-long', gain: -12 }, { at: 'viento', n: 2, sound: 'whoosh', gain: -15 },
      { at: 'mide', offset: -.3, sound: 'whoosh-soft', gain: -14 }, { at: 'presión', sound: 'tick2', gain: -14 }, { at: 'electricidad', sound: 'switch', gain: -14 }, { at: 'debe', sound: 'confirm2', gain: -12 },
      { at: 'final', sound: 'whoosh-short', gain: -15 }, { at: 'recoge', sound: 'metal-heavy', gain: -13 }, { at: 'recoge', offset: .5, sound: 'metal-latch', gain: -13 },
      { at: 'lista', sound: 'confirm', gain: -13 }, { at: 'esperando', offset: -.1, sound: 'air-long', gain: -16 }, { at: 'nunca', sound: 'confirm2', gain: -14 }, { at: 'Sigue', sound: 'sparkle', gain: -12 }
    ],
    tail: .7,
    scene
  };
};
