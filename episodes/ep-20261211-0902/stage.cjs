'use strict';
/* "¿Puede una reparación fallar siete años después?" — Japan Air Lines 123 (1985), aft pressure bulkhead.
 * Relay: riveted repair patch + calendar 1978→1985 + crack "?" → the 747 lands nose-high, tail strike
 * sparks and a scrape → fuselage cutaway: the lower half of the dome slides in, the cabin fills up to it →
 * magnifier on the joint: two rivet rows → one row (the plate edge drops) → sealant bead hides the gap ✓ →
 * pressure pulses flight after flight, cracks run along the single row → 1985: the dome bursts, the air
 * rushes into the tail and the fin tears away → hydraulic gauge drops, 32-minute clock, mourning ribbon →
 * the approved plan = the joint, APROBADO stamp, shine. */
module.exports = ({ lib, words, tx }) => {
  const S = (q, n) => words.start(q, n), E = (q, n) => words.end(q, n);
  const { G, P, pts, circle, rect, lin, out, inn, io, back, clamp, mix, polar, drawPoly, arc, cubic, check, star, burst, hash, r2, arrow, magnifier } = lib;
  const { INK, RED, WHITE, GRAY, LIGHT, DARK, SKY, SHADE, LINE, ORANGE } = lib;
  const METAL = '#E4DED5', NEW = '#F1ECE4', AIR = '#CFE0EE', PLAN = '#DCE7F1', SEAL = '#9C968E';
  const L = Array.from({ length: 10 }, (_, i) => words.list.find(w => w.line === i).start);
  const END = words.last;
  const exitOf = (t, a) => { const u = lin(t, a - .08, a + .3); return { x: -1100 * inn(u), o: 1 - u, done: u >= 1 }; };
  const rivet = (x, y, r = 12, c = INK, fill = WHITE) => `<circle cx="${r2(x)}" cy="${r2(y)}" r="${r}" fill="${fill}" stroke="${c}" stroke-width="5"/>`;

  /* ---------------- 0. the repair patch, the calendar and the crack ---------------- */
  function rivetGun() { // origin = nozzle tip, body above
    return rect(-9, -64, 18, 64, DARK, INK, 5, 4) + rect(-40, -232, 80, 172, METAL, INK, 8, 18) +
      P('M40 -205L136 -184L136 -134L40 -146Z', INK, 8, RED) + P('M-22 -200L22 -200M-22 -172L22 -172', GRAY, 4);
  }
  function calendar(t) {
    const a = S('siete') - .05, b = S('después') + .1, f = lin(t, a, b) * 7, k = Math.min(7, Math.floor(f)), u = f - k;
    const yr = y => tx(String(y), 'title', 78, INK, 885, 630, 'middle');
    let s = rect(780, 440, 210, 250, WHITE, INK, 8, 10) + yr(1978 + Math.min(7, k + (u > 0 && k < 7 ? 1 : 0)));
    if (k < 7 && u > 0) { const sy = Math.max(.02, 1 - io(u)); s += `<g transform="translate(0 494) scale(1 ${r2(sy)}) translate(0 -494)">${rect(784, 494, 202, 192, WHITE, INK, 4, 6)}${yr(1978 + k)}</g>`; }
    s += rect(780, 440, 210, 54, RED, INK, 8, 10) + [820, 885, 950].map(x => rect(x - 7, 424, 14, 36, DARK, INK, 3, 6)).join('');
    return s;
  }
  const XB = [260, 318, 376, 434, 492, 550], tG = k => .02 + k * .19;
  function patchScene(t) {
    const sd = S('después'), crackP = lin(t, sd - .05, sd + .3);
    const shake = crackP > 0 && crackP < 1 ? 5 * Math.sin(t * 80) : 0;
    let s = rect(100, 430, 620, 620, WHITE, INK, 10, 12);
    for (const y of [540, 960]) s += P(`M112 ${y}L708 ${y}`, LINE, 5);
    let p = rect(220, 560, 370, 340, METAL, INK, 8, 14);
    for (let x = 260; x <= 550; x += 58) p += rivet(x, 600);
    for (const y of [670, 740, 810]) p += rivet(260, y) + rivet(550, y);
    XB.forEach((x, k) => { const q = back(lin(t, tG(k) + .05, tG(k) + .2)); if (q > 0) p += G(rivet(0, 0), { x, y: 860, s: q }); });
    p += drawPoly([[376, 848], [400, 806], [382, 766], [424, 728], [408, 690], [450, 650], [476, 612]], crackP, RED, 10);
    s += G(p, { x: shake });
    const pos = clamp((t - .02) / .19, 0, 5), i0 = Math.floor(pos), f = pos - i0;
    const gx = mix(XB[i0], XB[Math.min(5, i0 + 1)], io(clamp((f - .55) / .45)));
    const gone = inn(lin(t, tG(5) + .25, tG(5) + .7)), buzz = f < .55 && t < tG(5) + .25 ? 2.5 * Math.sin(t * 90) : 0;
    s += G(rivetGun(), { x: gx + 300 * gone + buzz, y: 846 - 420 * gone, o: 1 - gone });
    s += calendar(t);
    const tq = E('después'), q = back(lin(t, tq - .12, tq + .14));
    if (q > 0) s += G(tx('?', 'title', 250, RED, 0, 90, 'middle'), { x: 885, y: 850, s: q * (1 + .04 * Math.sin((t - tq) * 9)), r: 6 * Math.sin((t - tq) * 5) });
    return s;
  }

  /* ---------------- 1. tail strike on landing ---------------- */
  const GY = 1040, PS = 1.6;
  function pose(t) {
    const tT = S('golpeó'), tC = S('cola'), a0 = L[1] - .1;
    const xP = mix(-420, 520, out(lin(t, a0, tT - .15))) + 90 * out(lin(t, tT - .15, L[2] + .3));
    const h = 260 * (1 - io(lin(t, a0, tT - .3)));
    let pitch = mix(-2, -11.6, io(lin(t, tT - .75, tT + .02)));
    pitch = mix(pitch, 0, io(lin(t, tC + .3, tC + .95)));
    return { xP, h, pitch };
  }
  const W = ({ xP, h, pitch }, px, py) => { const a = pitch * Math.PI / 180; return [xP + PS * (px * Math.cos(a) - py * Math.sin(a)), GY - h + PS * (px * Math.sin(a) + py * Math.cos(a))]; };
  function landing(t) {
    const tT = S('golpeó'), tC = S('cola'), ps = pose(t), cp = W(ps, -215, -43);
    let s = P(`M60 ${GY + 8}L1020 ${GY + 8}`, INK, 8);
    for (let x = 90; x < 1000; x += 150) s += P(`M${x} ${GY + 34}L${x + 70} ${GY + 34}`, LIGHT, 8);
    // scrape mark: from the first contact to where the tail lifts again
    const tEnd = tC + .45, sc = lin(t, tT, tEnd);
    if (sc > 0) { const x0 = W(pose(tT), -215, -43)[0], x1 = W(pose(Math.min(t, tEnd)), -215, -43)[0]; s += P(`M${r2(x0)} ${GY + 2}L${r2(x1)} ${GY + 2}`, RED, 9); }
    if (ps.h > 20) for (let i = 0; i < 3; i++) { const b = W(ps, -270, -70 + i * 24); s += P(`M${r2(b[0] - 40)} ${r2(b[1])}L${r2(b[0] - 170 - i * 30)} ${r2(b[1] + 10)}`, LIGHT, 7, 'none', `opacity="${r2(clamp(ps.h / 120) * (.9 - i * .2))}"`); }
    const jit = t > tT && t < tT + .5 ? 3 * Math.sin(t * 70) : 0;
    s += G(lib.plane(), { x: ps.xP, y: GY - ps.h + jit, r: ps.pitch, s: PS });
    for (const [d, c] of [[0, RED], [.17, ORANGE], [.34, RED], [tC - tT, ORANGE]]) s += burst(cp[0], cp[1] - 4, tT + d, t, { n: 7, r0: 12, r1: 80, c, w: 7, dur: .4 });
    if (t > tT && t < tEnd) for (let i = 0; i < 5; i++) { const ph = ((t - tT) * 3.2 + hash(i)) % 1; s += P(`M${r2(cp[0] - 20 - 160 * ph)} ${r2(cp[1] - 6 - 50 * ph * hash(i + 3))}l-22 4`, i % 2 ? ORANGE : RED, 6, 'none', `opacity="${r2(1 - ph)}"`); }
    const ring = lin(t, tC - .05, tC + .3);
    if (ring > 0) s += drawPoly(arc(cp[0], cp[1] - 10, 78, -90, 270, 50), ring, RED, 9);
    const y = back(lin(t, S('1978') - .06, S('1978') + .2));
    if (y > 0) s += G(tx('1978', 'title', 110, INK, 0, 0, 'start'), { x: 90, y: 470, s: y });
    return s;
  }

  /* ---------------- 2/6. fuselage cutaway (nose right), the dome = aft pressure bulkhead ---------------- */
  const FUS = 'M100 692L330 640L900 640Q1008 646 1012 760Q1006 872 900 880L432 880Q300 864 100 722Z';
  const CABIN = 'M398 646L900 646Q1000 652 1004 760Q1000 866 900 874L398 874Q292 760 398 646Z';
  const FIN = 'M168 680L124 404L206 404L344 642Z';
  const UP = 'M398 646Q345 703 345 760', LOW = 'M345 760Q345 817 398 874';
  function bigPlane(o = {}) {
    const { cabin = 1, cabinO = 1, lower = 1, red = 0, air = 0, broken = false, fin = {}, ghost = 0, cabLabel = 0 } = o;
    let s = '';
    if (fin) s += G(P(FIN, INK, 8, WHITE) + P('M188 664L152 420', LINE, 5), fin);
    s += P(FUS, INK, 10, WHITE);
    if (cabin > 0) s += `<defs><clipPath id="jlcab"><rect x="${r2(mix(1012, 280, cabin))}" y="600" width="800" height="320"/></clipPath></defs><g clip-path="url(#jlcab)">${P(CABIN, 'none', 0, AIR, `opacity="${r2(cabinO)}"`)}</g>`;
    if (air > 0) { const ax = mix(350, 90, air); s += `<defs><clipPath id="jlair"><path d="${FUS}"/></clipPath></defs><g clip-path="url(#jlair)"><rect x="${r2(ax)}" y="600" width="${r2(400 - ax)}" height="320" fill="${AIR}"/></g>`; }
    for (let x = 470; x <= 880; x += 42) s += circle(x, 700, 10, SKY, INK, 4);
    s += P('M940 688Q982 700 996 734L944 734Z', INK, 4, SKY);
    s += P('M150 712L64 748L108 754L262 716Z', INK, 7, WHITE);
    s += P('M500 832L720 828L660 860L450 864Z', INK, 7, '#E7E1D8');
    const eng = (x, y) => P(`M${x} ${y}L${x + 110} ${y}Q${x + 130} ${y} ${x + 130} ${y + 20}Q${x + 130} ${y + 40} ${x + 110} ${y + 40}L${x} ${y + 40}Q${x - 12} ${y + 20} ${x} ${y}Z`, INK, 6, WHITE) + P(`M${x + 60} ${y}L${x + 66} ${y - 26}`, INK, 6);
    s += eng(470, 888) + eng(610, 900);
    if (!broken) {
      s += P(UP, INK, 12);
      if (lower < 1) s += P(LOW, LIGHT, 6, 'none', 'stroke-dasharray="12 10"');
      if (lower > 0) s += G(P(LOW, INK, 12), { y: 150 * (1 - lower), o: clamp(lower * 3) });
      if (red > 0) s += P(UP + LOW.replace('M345 760', ''), RED, 14, 'none', `opacity="${r2(red)}"`);
    } else {
      s += P('M398 646Q352 692 347 728', INK, 12) + P('M347 728L364 740L344 752', RED, 8);
      s += P('M346 794Q350 834 398 874', INK, 12) + P('M346 794L330 780L348 770', RED, 8);
    }
    if (ghost > 0) s += P(FIN, RED, 6, 'none', `stroke-dasharray="16 12" opacity="${r2(ghost)}"`);
    if (cabLabel > 0) s += G(tx('CABINA', 'title', 56, INK, 0, 20, 'middle'), { x: 700, y: 780, s: cabLabel });
    return s;
  }
  function mamparoLabel(p) { return p > 0 ? G(P('M300 948L352 880', INK, 5) + tx('MAMPARO', 'title', 56, RED, 280, 1006, 'middle'), { o: clamp(p) }) : ''; }

  /* ---------------- 3–5. the joint, seen through the magnifier (local coords, R = 330) ---------------- */
  const RX = k => -260 + 65 * k, YA = -86, YB = -24;
  function joint(t) {
    const tQ = S('Quedó'), tS = S('sola'), tSe = S('sellador'), tTp = E('tapaba'), tV = L[5], tGr = S('grietas');
    const drop = io(lin(t, tQ, tQ + .35)), topY = mix(-118, -52, drop);
    let s = rect(-400, -400, 800, 400, WHITE, 'none', 0, 0) + rect(-400, 0, 800, 400, NEW, 'none', 0, 0);
    for (const x of [-200, 0, 200]) s += P(`M${x} -400L${x} 400`, LINE, 6);
    s += P('M-400 0L400 0', INK, 5);
    if (drop > 0) s += P(`M-400 ${r2(topY - 6)}L400 ${r2(topY - 6)}`, DARK, 7, 'none', `opacity="${r2(drop)}"`);
    s += P(`M-400 ${r2(topY)}L400 ${r2(topY)}L400 118L-400 118Z`, INK, 7, METAL);
    for (const y of [40, 86]) for (let k = 0; k < 9; k++) s += rivet(RX(k), y, 9, LIGHT, METAL);
    // row A: planned, then lost; row B: the one that stayed
    for (let k = 0; k < 9; k++) {
      const pin = back(lin(t, S('dos') + .04 * k, S('dos') + .2 + .04 * k)), u = inn(lin(t, tQ + .02 * k, tQ + .4 + .02 * k));
      if (pin > 0 && u < 1) s += G(rivet(0, 0, 13), { x: RX(k) + 30 * u * (k % 2 ? 1 : -1), y: YA - 150 * u, s: pin, o: 1 - u, r: 90 * u });
      const pb = back(lin(t, S('filas') + .04 * k, S('filas') + .2 + .04 * k));
      if (pb > 0) s += G(rivet(0, 0, 13), { x: RX(k), y: YB, s: pb });
    }
    // red band on the single row: after "sola", hidden by the sealant, back with the cracks
    const band = lin(t, tS - .05, tS + .2) * (1 - lin(t, tSe, tTp)) + lin(t, tGr - .1, tGr + .2);
    if (band > 0) s += rect(-310, YB - 30, 620, 60, 'none', RED, 7, 30).replace('<rect', `<rect opacity="${r2(clamp(band))}"`);
    // sealant bead along the plate edge
    const q = io(lin(t, tSe - .1, tTp));
    if (q > 0) { const xe = mix(-360, 360, q); s += P(`M-360 ${r2(topY - 4)}L${r2(xe)} ${r2(topY - 4)}`, INK, 32) + P(`M-360 ${r2(topY - 4)}L${r2(xe)} ${r2(topY - 4)}`, SEAL, 21); }
    const nIn = out(lin(t, tSe - .3, tSe)), nOut = inn(lin(t, tTp + .05, tTp + .4));
    if (nIn > 0 && nOut < 1) {
      const nz = P('M0 0L30 -84L62 -70Z', INK, 6, WHITE) + G(rect(-34, -210, 68, 210, '#EFE6D2', INK, 7, 10) + rect(-18, -244, 36, 36, DARK, INK, 5, 4), { x: 46, y: -77, r: 24 });
      s += G(nz, { x: mix(-360, 360, q) + 300 * (1 - nIn) + 200 * nOut, y: topY - 8 - 300 * nOut, o: 1 - nOut });
    }
    // flashlight sweep + "looks fine"
    const sw = lin(t, S('parecía') - .15, S('hecha') + .1);
    if (sw > 0 && sw < 1) { const cx = mix(320, -320, io(sw)); s += `<path d="M${r2(cx + 260)} -420L${r2(cx + 330)} -420L${r2(cx + 70)} 200L${r2(cx - 110)} 200Z" fill="#FFF3C4" opacity=".6"/>`; }
    const ck = lin(t, S('hecha') - .05, S('hecha') + .25), ckO = 1 - lin(t, tV, tV + .3);
    if (ck > 0 && ckO > 0) s += G(check(150, -230, 170, ck, INK, 20), { o: ckO });
    // flight after flight: the joint is pulled, again and again
    if (t > tV - .05 && t < L[6] + .1) {
      const ph = Math.max(0, (t - tV) / .48), amp = t < tGr ? Math.sin(Math.PI * (ph % 1)) : 0, o2 = 1 - lin(t, L[6] - .2, L[6]);
      for (const x of [-170, 0, 170]) s += G(arrow(x, -160, x, -160 - 110 * amp - 10, clamp(amp * 3), RED, 10) + arrow(x, 160, x, 170 + 110 * amp, clamp(amp * 3), RED, 10), { o: o2 });
    }
    for (let k = 0; k < 8; k++) {
      const p = lin(t, tGr + .04 * k, tGr + .32 + .04 * k), x = RX(k);
      s += drawPoly([[x + 13, YB], [x + 22, YB - 9], [x + 32, YB + 5], [x + 42, YB - 7], [x + 52, YB]], p, RED, 6);
    }
    return s;
  }
  const MAG = { cx: 620, cy: 820, R: 330 }, MINI = { x: 30, y: 170, s: .38 };

  /* ---------------- 7. no hydraulics, 32 minutes, a quiet ribbon ---------------- */
  function dial(cx, cy, R, frac) {
    let s = circle(cx, cy, R, WHITE, INK, 12);
    for (let i = 0; i <= 10; i++) { const a = 135 + 27 * i; s += P(pts([polar(cx, cy, R - 18, a), polar(cx, cy, R - (i % 5 ? 42 : 60), a)]), INK, i % 5 ? 5 : 9); }
    s += P(pts(arc(cx, cy, R - 30, 135, 165, 10)), RED, 12);
    const a = 135 + 270 * frac;
    return s + P(pts([polar(cx, cy, -28, a), polar(cx, cy, R - 62, a)]), RED, 13) + circle(cx, cy, 22, DARK, INK, 6);
  }
  function clock(cx, cy, R, frac) {
    let s = circle(cx, cy, R, WHITE, INK, 12);
    if (frac > 0) { const ps = [[cx, cy], ...arc(cx, cy, R - 16, -90, -90 + 360 * frac, 40)]; s += `<path d="${pts(ps)}Z" fill="${RED}" opacity=".85"/>`; }
    for (let i = 0; i < 12; i++) s += P(pts([polar(cx, cy, R - 14, i * 30), polar(cx, cy, R - (i % 3 ? 34 : 48), i * 30)]), INK, i % 3 ? 5 : 9);
    s += P(pts([[cx, cy], polar(cx, cy, R * .48, -90 + 25)]), INK, 14);
    s += P(pts([[cx, cy], polar(cx, cy, R - 34, -90 + 360 * frac)]), INK, 9) + circle(cx, cy, 16, DARK, INK, 5);
    return s;
  }
  const RIB = [[446, 980], [540, 812], ...cubic([540, 812], [612, 712], [624, 600], [540, 600], 18).slice(1), ...cubic([540, 600], [456, 600], [468, 712], [540, 812], 18).slice(1), [634, 980]];

  /* ---------------- 8–9. the approved plan, matched ---------------- */
  const PX = k => 150 + 56 * k, JX = k => 650 + 56 * k, ROWS = [700, 760];
  function lesson(t) {
    const a = L[8] - .08, pin = out(lin(t, a, a + .35)), jin = out(lin(t, a + .1, a + .45));
    let pl = rect(90, 470, 400, 520, PLAN, INK, 8, 8);
    for (let y = 520; y < 990; y += 50) pl += P(`M96 ${y}L484 ${y}`, '#FFFFFF', 3, 'none', 'opacity=".8"');
    pl += tx('PLANO', 'title', 58, INK, 290, 560, 'middle') + rect(112, 650, 356, 160, 'none', INK, 5, 4);
    for (const y of ROWS) for (let k = 0; k < 6; k++) pl += rivet(PX(k), y, 13, INK, WHITE);
    let jo = rect(590, 470, 400, 520, WHITE, INK, 8, 8) + P('M596 730L984 730', INK, 4) + rect(594, 650, 392, 160, METAL, INK, 6, 0);
    const te = S('exactamente');
    ROWS.forEach((y, r) => { for (let k = 0; k < 6; k++) { const i = r * 6 + k, p = back(lin(t, te + .06 * i, te + .2 + .06 * i)); if (p > 0) jo += G(rivet(0, 0, 13), { x: JX(k), y, s: p }); } });
    const sh = lin(t, S('Sigue') - .05, S('Sigue') + .8);
    if (sh > 0 && sh < 1) { const x = mix(520, 1080, sh); jo += `<defs><clipPath id="jlsh"><rect x="590" y="470" width="400" height="520"/></clipPath></defs><g clip-path="url(#jlsh)"><path d="M${r2(x)} 1000L${r2(x + 60)} 1000L${r2(x + 190)} 460L${r2(x + 130)} 460Z" fill="#FFFFFF" opacity=".9"/></g>`; }
    let s = G(pl, { x: -700 * (1 - pin), o: pin }) + G(jo, { x: 700 * (1 - jin), o: jin });
    const eq = lin(t, S('como') - .1, S('como') + .2);
    s += drawPoly([[514, 708], [566, 708]], eq, INK, 12) + drawPoly([[514, 752], [566, 752]], clamp(eq * 1.4 - .2), INK, 12);
    const st = lin(t, S('aprobó') - .08, S('aprobó') + .14);
    if (st > 0) { const k = mix(1.8, 1, out(st)); s += G(rect(-170, -52, 340, 104, 'none', RED, 10, 10) + tx('APROBADO', 'title', 66, RED, 0, 24, 'middle'), { x: 290, y: 880, r: -10, s: k, o: clamp(st * 2) }); }
    const ck = lin(t, E('aprobó') + .05, E('aprobó') + .35);
    if (ck > 0) s += check(790, 580, 150, ck);
    for (const [x, y, d] of [[640, 520, 0], [960, 900, .15], [600, 940, .3], [980, 540, .45]]) { const k = lin(t, S('Sigue') + d, S('Sigue') + d + .3); if (k > 0) s += star(x, y, 28 * back(k) * (1 + .2 * Math.sin((t - S('Sigue') - d) * 7)), 1); }
    return s;
  }

  /* ---------------- scene ---------------- */
  function scene(t) {
    let s = '';
    if (t < L[1] + .3) { const x = exitOf(t, L[1]); s += G(patchScene(t), { x: x.x, o: x.o }); }
    if (t > L[1] - .15 && t < L[2] + .3) { const x = exitOf(t, L[2]); s += G(landing(t), { x: x.x, o: x.o * out(lin(t, L[1] - .15, L[1] + .1)) }); }
    // the cutaway: full (line 2), mini in the corner (3–5), full again (6), exits at 7
    if (t > L[2] - .15 && t < L[7] + .3) {
      const enter = out(lin(t, L[2] - .15, L[2] + .25));
      const k = io(lin(t, L[3] - .1, L[3] + .35)) * (1 - io(lin(t, L[6] - .15, L[6] + .3)));
      const tR = S('reventó'), tA = S('aire'), tC = S('arrancó');
      const pulse = t > L[5] && t < S('grietas') ? Math.sin(Math.PI * (((t - L[5]) / .48) % 1)) : 0;
      const fu = lin(t, tC - .05, tC + .85), fin = fu <= 0 ? {} : fu >= 1 ? null : { x: -240 * out(fu), y: -330 * out(fu) - 140 * fu * fu, r: -46 * fu, o: 1 - lin(fu, .55, 1) };
      const o = {
        lower: out(lin(t, S('reparó') - .1, S('reparó') + .35)),
        red: lin(t, S('mamparo') - .05, S('mamparo') + .2) * (1 - lin(t, L[3] - .1, L[3] + .2)) + .8 * lin(t, L[6] + .2, L[6] + .5) * (1 - lin(t, tR + .05, tR + .2)),
        cabin: io(lin(t, S('cierra') - .1, S('cabina') + .25)), cabinO: .55 + .45 * (1 - pulse),
        broken: t > tR, air: out(lin(t, tR, tA + .25)), fin, ghost: lin(t, S('cola', 2) - .1, S('cola', 2) + .2) * .9,
        cabLabel: back(lin(t, S('cabina') - .05, S('cabina') + .2)) * (1 - lin(t, L[3] - .1, L[3] + .1))
      };
      let pl = bigPlane(o) + mamparoLabel(lin(t, S('mamparo') - .05, S('mamparo') + .2) * (1 - lin(t, L[3] - .1, L[3] + .1)));
      if (t > tR - .02) pl += burst(346, 760, tR, t, { n: 10, r0: 30, r1: 150, c: RED, w: 9, dur: .5 });
      const ar = lin(t, tA - .1, tA + .25), arO = 1 - lin(t, L[7] - .3, L[7]);
      if (ar > 0) pl += G(arrow(330, 742, 190, 700, ar) + arrow(320, 770, 150, 742, clamp(ar * 1.2 - .1)) + arrow(330, 716, 250, 600, clamp(ar * 1.3 - .2)), { o: arO * (1 - lin(t, tC + .5, tC + .9)) });
      if (fu > 0) for (let i = 0; i < 5; i++) { const u = out(lin(t, tC + .02 * i, tC + .7 + .02 * i)); if (u > 0 && u < 1) pl += G(rect(-12, -8, 24, 16, WHITE, INK, 4, 2), { x: 250 - 220 * u * (1 + hash(i)), y: 650 - 300 * u * (.6 + hash(i + 4)) + 260 * u * u, r: 300 * u * hash(i + 7), o: 1 - u }); }
      const bob = t > L[6] - .1 ? 6 * Math.sin(t * 2.2) : 0;
      const xo = exitOf(t, L[7]);
      s += G(G(pl, { x: mix(0, MINI.x, k), y: mix(0, MINI.y, k) + bob * (1 - k), s: mix(1, MINI.s, k) }), { x: xo.x + 900 * (1 - enter), o: xo.o * enter });
      const yy = back(lin(t, S('1985') - .06, S('1985') + .2));
      if (yy > 0) s += G(tx('1985', 'title', 110, INK, 0, 0, 'end'), { x: 990, y: 470, s: yy, o: xo.o });
      // magnifier on the joint (lines 3–5)
      const mp = lin(t, L[3] + .1, L[3] + .45) * (1 - lin(t, L[6] - .3, L[6] + .02));
      if (mp > 0) s += magnifier(MAG.cx, MAG.cy, MAG.R, joint(t), Math.min(mp, 1), [MINI.x + MINI.s * 345, MINI.y + MINI.s * 760]);
      // flights counted along the top
      if (t > L[5] - .05 && t < L[6] + .2) {
        const n = Math.min(5, 1 + Math.floor(Math.max(0, t - L[5]) / .48)), o2 = 1 - lin(t, L[6] - .2, L[6] + .1);
        for (let i = 0; i < n; i++) { const p = back(lin(t, L[5] + .48 * i, L[5] + .48 * i + .2)); s += G(lib.plane(), { x: 575 + 100 * i, y: 440, s: .2 * p, o: o2 }); }
      }
    }
    // 7. no hydraulics → 32 minutes → ribbon
    if (t > L[7] - .15 && t < L[8] + .3) {
      const tH = S('hidráulica'), tE = S('estrelló'), tM = S('Murieron'), xo = exitOf(t, L[8]);
      const gin = back(lin(t, L[7] - .15, L[7] + .2)), fade = 1 - lin(t, tM - .1, tM + .35);
      let frac = .8 + .02 * Math.sin(t * 9);
      frac = mix(frac, 0, io(lin(t, tH, tH + .5))) + .04 * Math.sin(lin(t, tH + .5, tH + .9) * Math.PI);
      const shake = t > tH + .4 && t < tH + .7 ? 4 * Math.sin(t * 70) : 0;
      let g = '';
      if (gin > 0 && fade > 0) g += G(dial(0, 0, 190, frac) + tx('HIDRÁULICA', 'title', 52, INK, 0, 262, 'middle'), { x: 300 + shake, y: 740, s: gin, o: fade });
      const cin = back(lin(t, tE - .1, tE + .2));
      if (cin > 0 && fade > 0) g += G(clock(0, 0, 170, (32 / 60) * io(lin(t, tE, S('después', 2) + .3))), { x: 775, y: 740, s: cin, o: fade });
      const rb = io(lin(t, tM - .05, tM + .6));
      if (rb > 0) g += drawPoly(RIB, rb, INK, 52) + drawPoly(RIB, rb, DARK, 34);
      s += G(g, { x: xo.x, o: xo.o });
    }
    if (t > L[8] - .1) s += lesson(t);
    return s;
  }

  return {
    titles: [
      { time: 0, parts: [['¿FALLA', 'ink'], ['AÑOS DESPUÉS?', 'red']] },
      { at: 'En', offset: -.1, parts: [['1978:', 'ink'], ['GOLPE DE COLA', 'red']] },
      { at: 'reparó', offset: -.35, parts: [['LA', 'ink'], ['REPARACIÓN', 'red']] },
      { at: 'unión', offset: -.3, parts: [['DOS FILAS,', 'ink'], ['QUEDÓ UNA', 'red']] },
      { at: 'Vuelo', offset: -.1, parts: [['CRECEN', 'ink'], ['GRIETAS', 'red']] },
      { at: '1985', offset: -.35, parts: [['1985:', 'ink'], ['REVIENTA', 'red']] },
      { at: 'Sin', offset: -.1, parts: [['SIN', 'ink'], ['HIDRÁULICA', 'red']] },
      { at: 'lección', offset: -.4, parts: [['LA', 'ink'], ['LECCIÓN', 'red']] },
      { at: 'Sigue', offset: -.1, parts: [['MAÑANA,', 'ink'], ['OTRO DATO', 'red']] }
    ],
    keys: ['reparación', 'golpeó', 'mamparo', 'dos', 'sola', 'sellador', 'grietas', 'reventó', 'cola', 'hidráulica', '520', 'exactamente'],
    punch: ['después', 'golpeó', 'sola', 'sellador', 'grietas', 'reventó', 'arrancó', 'exactamente'],
    gestures: [{ at: 'después', kind: 'palms' }, { at: 'mamparo', kind: 'point' }, { at: 'sola', kind: 'stop' }, { at: 'grietas', kind: 'present' }, { at: 'lección', kind: 'up' }, { at: 'Sigue', kind: 'point' }],
    sfx: [
      { time: 0, sound: 'metal-click', gain: -15 }, ...[1, 2, 3, 4, 5].map(k => ({ time: tG(k) + .06, sound: k % 2 ? 'tick' : 'tick2', gain: -18 })),
      ...[0, 1, 2, 3, 4, 5, 6].map(k => ({ at: 'siete', offset: -.05 + k * (S('después') + .15 - S('siete')) / 7, sound: 'page-flip', gain: -19 })),
      { at: 'después', offset: -.02, sound: 'crack', gain: -12 }, { at: 'después', offset: .3, sound: 'pop', gain: -12 },
      { at: 'En', offset: -.15, sound: 'air-long', gain: -15 }, { at: '1978', sound: 'pop2', gain: -15 },
      { at: 'golpeó', sound: 'hit', gain: -11 }, { at: 'golpeó', offset: .08, sound: 'metal-heavy', gain: -14 }, { at: 'cola', sound: 'crack', gain: -15 },
      { at: 'Se', offset: -.15, sound: 'whoosh-soft', gain: -14 }, { at: 'reparó', offset: .2, sound: 'metal-latch', gain: -13 },
      { at: 'mamparo', sound: 'pop2', gain: -14 }, { at: 'cierra', sound: 'air-short', gain: -15 }, { at: 'cabina', sound: 'pop', gain: -16 },
      { at: 'unión', offset: -.3, sound: 'whoosh', gain: -14 }, { at: 'dos', sound: 'tick', gain: -14 }, { at: 'filas', sound: 'tick2', gain: -14 },
      { at: 'Quedó', sound: 'whoosh-drop', gain: -13 }, { at: 'sola', sound: 'error', gain: -13 },
      { at: 'sellador', offset: -.1, sound: 'rub1', gain: -17 }, { at: 'tapaba', offset: -.1, sound: 'rub2', gain: -17 }, { at: 'hecha', sound: 'confirm2', gain: -15 },
      ...[0, 1, 2, 3].map(k => ({ at: 'Vuelo', offset: .48 * k, sound: 'air-short', gain: -19 })),
      { at: 'grietas', sound: 'crack', gain: -12 }, { at: 'fila', sound: 'crack', gain: -16 },
      { at: '1985', sound: 'pop2', gain: -15 }, { at: 'reventó', sound: 'hit', gain: -10 }, { at: 'aire', offset: -.1, sound: 'air-long', gain: -12 },
      { at: 'arrancó', sound: 'metal-heavy', gain: -11 }, { at: 'arrancó', offset: .15, sound: 'whoosh-drop', gain: -13 },
      { at: 'hidráulica', offset: .1, sound: 'error', gain: -14 }, { at: 'estrelló', sound: 'tick3', gain: -18 }, { at: 'minutos', sound: 'tick', gain: -20 },
      { at: 'Murieron', sound: 'whoosh-soft', gain: -22 },
      { at: 'lección', offset: -.4, sound: 'whoosh-soft', gain: -15 }, { at: 'exactamente', sound: 'tick', gain: -16 }, { at: 'exactamente', offset: .36, sound: 'tick2', gain: -16 },
      { at: 'aprobó', sound: 'thud', gain: -10 }, { at: 'aprobó', offset: .3, sound: 'confirm', gain: -13 }, { at: 'Sigue', sound: 'sparkle', gain: -12 }
    ],
    tail: .7,
    scene
  };
};
