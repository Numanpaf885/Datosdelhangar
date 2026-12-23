'use strict';
/* "Al técnico se le cae esta llave. ¿Puede seguir usándola?" — calibrating a click-type torque wrench.
 * Relay: the wrench slips from a mechanic's hand and clangs on the floor, big "?" →
 * it rises big: it turns a bolt and kicks with a CLIC; magnifier on its scale →
 * a bolted joint in section: too loose, the plates wobble and red wear marks appear (DE MENOS) →
 * too tight: the bolt stretches, necks, cracks and its head snaps off (DE MÁS) →
 * a calendar flips through a year, a calibration sticker on the wrench (CADA AÑO) →
 * re-hook (ESPERA…): the wrench drops again, HOY; a magnifier glides over it: shiny, but inside a "?" (El Técnico beside it) →
 * payoff: stamp NO; it is clamped into a torque tester with a big dial →
 * a mechanic pulls until the click; the needle stops short of the red mark →
 * a screwdriver adjusts the wrench, a second pull lands on the mark ✓, new sticker, shine. */
module.exports = ({ lib, words, tx, textWidth }) => {
  const S = (q, n) => words.start(q, n), E = (q, n) => words.end(q, n);
  const { G, about, P, pts, circle, rect, lin, out, inn, io, back, clamp, mix, polar, drawPoly, arc, check, cross, star, burst, r2, hash, magnifier, arrow } = lib;
  const { INK, RED, WHITE, GRAY, LIGHT, DARK, SKY, SHADE } = lib;
  const METAL = '#E4DFD7', METAL2 = '#C9C3BA', GRIP = '#3F3B37', CREAM = '#F3E7C6', HATCH = '#B9B2A8', GREEN = '#7DB36E';
  const NL = words.list.reduce((m, w) => Math.max(m, w.line), 0) + 1;
  const L = Array.from({ length: NL }, (_, i) => words.list.find(w => w.line === i).start);
  const exitOf = (t, a) => { const u = lin(t, a - .08, a + .3); return { x: -1100 * inn(u), o: 1 - u }; };
  const enterOf = (t, a) => out(lin(t, a - .15, a + .3));
  const pulseAt = (t, a, k = .1) => 1 + k * back(lin(t, a - .05, a + .2)) - k * lin(t, a + .2, a + .5);
  const shakeAt = (t, a, amp = 9, d = .45) => t > a ? amp * Math.sin((t - a) * 55) * (1 - lin(t, a, a + d)) : 0;
  const floor = (y = 1102, p = 1) => drawPoly([[40, y], [1040, y]], p, LIGHT, 7);

  /* ---------------- drawings ---------------- */
  const GRIPPT = [570, 0], SCALEPT = [360, 0], ENDPT = [655, 0];
  // click-type torque wrench, top view. Origin = centre of the head (square drive); handle to the right (~660 long)
  function wrench({ scale = .55, sticker = 0, xray = 0, t = 0 } = {}) {
    let s = P('M28 -30L96 -22L96 22L28 30Z', INK, 8, METAL2);
    s += circle(0, 0, 48, METAL, INK, 9) + rect(-15, -15, 30, 30, DARK, INK, 5, 3) + P('M-30 -30A42 42 0 0 1 30 -30', '#FFFFFF', 6);
    s += rect(90, -25, 390, 50, METAL, INK, 8, 10) + P('M104 -12L466 -12', '#FFFFFF', 6);
    s += rect(300, -15, 124, 30, WHITE, INK, 5, 5);
    for (let i = 0; i <= 10; i++) s += P(`M${306 + i * 11.2} -15L${306 + i * 11.2} ${i % 5 ? -6 : 1}`, INK, 3);
    const sx = 306 + 112 * clamp(scale);
    s += P(`M${r2(sx)} -15L${r2(sx)} 15`, RED, 6);
    if (xray > 0) {
      let d = 'M110 0'; for (let i = 1; i <= 12; i++) d += `L${110 + i * 15} ${i % 2 ? -14 : 14}`;
      s += G(P(d + 'L292 0', RED, 4, 'none', 'stroke-dasharray="8 6"') + rect(104, -20, 192, 40, 'none', RED, 3, 8), { o: xray });
    }
    s += rect(476, -31, 26, 62, METAL2, INK, 7, 5);
    s += rect(500, -33, 150, 66, GRIP, INK, 8, 26);
    for (let x = 520; x < 640; x += 18) s += P(`M${x} -22L${x} 22`, '#5C5752', 5);
    s += rect(644, -26, 20, 52, RED, INK, 6, 6);
    if (sticker > 0) s += G(rect(-40, -26, 80, 52, WHITE, INK, 5, 8) + check(0, 0, 40, 1, RED, 9), { x: 200, y: 0, s: Math.max(.01, back(sticker)) });
    return s;
  }
  const wpt = (lp, o) => { const a = (o.r || 0) * Math.PI / 180, x = lp[0] * o.s, y = lp[1] * o.s; return [o.x + x * Math.cos(a) - y * Math.sin(a), o.y + x * Math.sin(a) + y * Math.cos(a)]; };
  // hex bolt head seen from above
  const hexTop = (r = 54) => P(pts(Array.from({ length: 6 }, (_, i) => polar(0, 0, r, i * 60 + 30))) + 'Z', INK, 8, METAL2) + circle(0, 0, r * .45, METAL, INK, 5);
  // bolted joint in section, centred at (cx, cy). gap: nut backs off; wob: plates shift; wear: red scuffs;
  // stretch: shank stretches/necks; crack 0..1; fly 0..1: the head breaks off and flies away
  function joint(cx, cy, { gap = 0, wob = 0, wear = 0, stretch = 0, crack = 0, fly = 0, t = 0 } = {}) {
    let s = '';
    const plate = (x0, x1, y0, y1, dx) => { let q = rect(x0 + dx, y0, x1 - x0, y1 - y0, WHITE, INK, 8, 4), d = ''; for (let x = x0 + 14; x < x1 - 8; x += 26) d += `M${r2(x + dx)} ${y1 - 6}L${r2(x + dx + 22)} ${y0 + 6}`; return q + P(d, HATCH, 4); };
    const T = cy - 110, M = cy - 20, B = cy + 70;
    s += plate(cx - 320, cx - 54, T, M, wob) + plate(cx + 54, cx + 320, T, M, wob);
    s += plate(cx - 320, cx - 54, M, B, -wob) + plate(cx + 54, cx + 320, M, B, -wob);
    const nutY = B + gap;
    const neckY = M + 50, nw = mix(30, 13, stretch), up = 40 * stretch;
    const shankBottom = nutY + 60;
    // lower shank (stays with the nut)
    s += P(`M${cx - 30} ${shankBottom}L${cx - 30} ${neckY + 20}L${cx - nw} ${neckY}L${cx + nw} ${neckY}L${cx + 30} ${neckY + 20}L${cx + 30} ${shankBottom}Z`, INK, 7, METAL);
    let th = ''; for (let y = nutY - 30; y < shankBottom - 4; y += 13) th += `M${cx - 30} ${y}L${cx + 30} ${y - 8}`;
    s += P(th, GRAY, 4);
    s += rect(cx - 78, nutY, 156, 52, METAL2, INK, 8, 6) + P(`M${cx - 30} ${nutY + 4}L${cx - 30} ${nutY + 48}M${cx + 30} ${nutY + 4}L${cx + 30} ${nutY + 48}`, INK, 5);
    // upper part: head + upper shank (flies off once broken)
    let u = P(`M${cx - 30} ${T - up}L${cx - 30} ${neckY - 20}L${cx - nw} ${neckY}L${cx + nw} ${neckY}L${cx + 30} ${neckY - 20}L${cx + 30} ${T - up}Z`, INK, 7, METAL);
    u += rect(cx - 74, T - 56 - up, 148, 56, METAL2, INK, 8, 6) + P(`M${cx - 26} ${T - 52 - up}L${cx - 26} ${T - 4 - up}M${cx + 26} ${T - 52 - up}L${cx + 26} ${T - 4 - up}`, INK, 5);
    if (stretch > 0 && fly <= 0) for (let i = 0; i < 3; i++) u += P(`M${cx - 70 - 16 * i} ${neckY - 30 + 14 * i}L${cx - 44 - 16 * i} ${neckY - 30 + 14 * i}M${cx + 44 + 16 * i} ${neckY - 30 + 14 * i}L${cx + 70 + 16 * i} ${neckY - 30 + 14 * i}`, RED, 5, 'none', `opacity="${r2(stretch)}"`);
    if (fly > 0) { const fo = 1 - lin(fly, .7, 1); if (fo > .01) s += `<g transform="rotate(${r2(40 * fly)} ${cx} ${neckY})">` + G(u, { x: 120 * fly, y: -260 * out(fly) + 300 * fly * fly, o: fo }) + '</g>'; }
    else s += u;
    if (crack > 0 && fly <= 0) s += drawPoly([[cx - nw - 4, neckY + 2], [cx - 4, neckY - 6], [cx + 6, neckY + 6], [cx + nw + 4, neckY - 2]], crack, RED, 6);
    if (wear > 0) {
      let d = ''; for (let i = 0; i < 5; i++) { const y = T + 16 + i * 30 + 6 * hash(i); d += `M${cx - 30} ${y}L${cx - 18} ${y + 10}M${cx + 30} ${y + 8}L${cx + 18} ${y + 18}`; }
      s += P(d, RED, 6, 'none', `opacity="${r2(wear)}"`);
      for (let i = 0; i < 7; i++) { const ph = ((t * .9 + hash(i + 3)) % 1); s += circle(cx + (hash(i) - .5) * 90, mix(M, B + 90, ph), 5, RED, 'none', 0).replace('<circle', `<circle opacity="${r2(wear * (1 - ph))}"`); }
    }
    return s;
  }
  // torque tester: body with a big dial (needle v, red target mark), socket at (SOCK) where the wrench head sits
  const DIAL = [245, 760], DR = 112, SOCK = [452, 925];
  const A = u => 135 + 270 * u;
  function tester(v, target, { flash = 0 } = {}) {
    let s = rect(60, 1000, 450, 26, GRAY, INK, 7, 6);
    s += rect(80, 600, 330, 400, WHITE, INK, 9, 24);
    s += rect(400, 880, 88, 90, METAL2, INK, 8, 8);
    s += circle(DIAL[0], DIAL[1], DR + 18, '#4A4642', INK, 9) + circle(DIAL[0], DIAL[1], DR, flash > 0 ? '#F6D2CE' : WHITE, INK, 6);
    for (let i = 0; i <= 10; i++) s += P(pts([polar(DIAL[0], DIAL[1], DR - 8, A(i / 10)), polar(DIAL[0], DIAL[1], DR - (i % 2 ? 26 : 40), A(i / 10))]), INK, i % 2 ? 5 : 7);
    const tp = polar(DIAL[0], DIAL[1], DR + 26, A(target)), tq = polar(DIAL[0], DIAL[1], DR + 4, A(target));
    s += P(pts([tq, polar(DIAL[0], DIAL[1], DR + 34, A(target) - 7), polar(DIAL[0], DIAL[1], DR + 34, A(target) + 7)]) + 'Z', INK, 4, RED);
    s += P(pts([polar(DIAL[0], DIAL[1], DR - 10, A(target)), polar(DIAL[0], DIAL[1], DR - 46, A(target))]), RED, 6);
    s += P(pts([polar(DIAL[0], DIAL[1], -18, A(v)), polar(DIAL[0], DIAL[1], DR - 22, A(v))]), INK, 10) + circle(DIAL[0], DIAL[1], 15, INK, INK, 0);
    s += rect(130, 900, 230, 60, SHADE, INK, 6, 10) + circle(170, 930, 12, RED, INK, 4) + circle(210, 930, 12, LIGHT, INK, 4);
    return s;
  }
  function calendarFlip(u, ring) {
    let s = rect(-170, -150, 340, 300, WHITE, INK, 8, 14) + rect(-170, -150, 340, 70, RED, INK, 8, 14);
    s += P('M-90 -172L-90 -128M90 -172L90 -128', INK, 11);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) s += rect(-146 + c * 60, -62 + r * 50, 42, 32, SHADE, 'none', 0, 5);
    const k = u * 12, f = k - Math.floor(k);
    if (u > 0 && u < 1) s += `<g transform="translate(0 -150) scale(1 ${r2(1 - f)}) translate(0 150)">` + rect(-170, -150, 340, 300, '#F5F1EA', INK, 6, 14) + rect(-170, -150, 340, 70, '#E26A60', INK, 6, 14) + '</g>';
    if (ring > 0) s += drawPoly(arc(-146 + 3 * 60 + 21, -62 + 2 * 50 + 16, 40, -100, 260, 36), ring, RED, 8);
    return s;
  }
  // screwdriver, tip at the origin pointing left
  const driver = () => P('M0 0L120 0', METAL2, 14) + P('M0 -7L-14 0L0 7', INK, 4, METAL2) + rect(120, -22, 140, 44, RED, INK, 7, 18) + P('M150 -12L230 -12', '#F08A80', 6);
  function tag(label, p, size = 56) {
    if (p <= 0) return '';
    const w = textWidth(label, 'title', size) + 46;
    return G(rect(-w / 2, -size * .78, w, size * 1.5, RED, INK, 6, 12) + tx(label, 'title', size, WHITE, 0, size * .38, 'middle'), { s: Math.max(.01, back(p)) });
  }
  const qmark = (x, y, p, t, s = 1) => p > 0 ? G(tx('?', 'title', 300, RED, 0, 100, 'middle'), { x, y, s: s * Math.max(.01, p) * (1 + .05 * Math.sin(t * 7)), r: 6 * Math.sin(t * 4) }) : '';
  function stampBox(label, p, w = 300) {
    if (p <= 0) return '';
    return G(rect(-w / 2, -80, w, 160, 'none', RED, 16, 18) + tx(label, 'title', 130, RED, 0, 46, 'middle'), { s: mix(1.9, 1, out(clamp(p * 1.4))), r: -10, o: clamp(p * 3) });
  }
  const clicLabel = (x, y, p) => p > 0 && p < 1 ? G(tx('CLIC', 'title', 76, RED, 0, 26, 'middle'), { x, y: y - 40 * p, s: .7 + .5 * back(clamp(p * 3)), o: 1 - lin(p, .7, 1) }) : '';
  const motionLines = (x, y, o) => o > 0 ? P(`M${x - 40} ${y - 120}L${x - 40} ${y - 40}M${x + 20} ${y - 150}L${x + 20} ${y - 60}M${x + 80} ${y - 110}L${x + 80} ${y - 40}`, LIGHT, 7, 'none', `opacity="${r2(o)}"`) : '';

  /* ---------------- scene ---------------- */
  function scene(t) {
    let s = '';
    const tB = L[1];
    // 0. hook: the wrench slips out of the mechanic's hand and clangs on the floor; "?"
    const FL = { x: 330, y: 1072, s: .78 };
    if (t < tB + .4) {
      const tca = S('cae'), tll = S('llave'), tpu = S('Puede');
      const fall = inn(lin(t, -.25, tca));
      const bnc = lin(t, tca, tca + .45);
      const by = -Math.sin(Math.PI * bnc) * 46 * (1 - bnc * .4);
      const o = { x: mix(330, FL.x, fall), y: mix(760, FL.y, fall) + by, s: FL.s, r: mix(-38, 0, fall) + 7 * Math.sin(Math.PI * bnc) * (1 - bnc) };
      const mv = io(lin(t, tB - .1, tB + .4));
      const big = { x: 150, y: 700, s: 1.2, r: 0 };
      const w = { x: mix(o.x, big.x, mv), y: mix(o.y, big.y, mv), s: mix(o.s, big.s, mv), r: o.r * (1 - mv) };
      const xo = exitOf(t, tB);
      s += G(floor(1102), { o: 1 - mv });
      s += motionLines(560, 800 + 200 * fall, 1 - lin(t, tca - .1, tca));
      const actor = lib.actor({ x: 170, feetY: 1102, s: .95, hand: [mix(300, 280, lin(t, 0, .3)), mix(800, 860, lin(t, 0, .4))], look: .4 + .4 * lin(t, tca - .2, tca), mouth: t > tca ? 'o' : 'flat' });
      s += G(actor.svg, { x: xo.x, o: xo.o });
      s += G(wrench({ t }), { x: w.x, y: w.y, s: w.s * pulseAt(t, tll, .05), r: w.r });
      s += burst(FL.x + 260, 1090, tca, t, { n: 11, r0: 50, r1: 160, c: INK, w: 8 });
      for (const [dx, d] of [[-30, 0], [300, .08], [540, .16]]) { const k = lin(t, tca + d, tca + d + .35); if (k > 0 && k < 1) s += P(`M${FL.x + dx - 30} ${1060 - 40 * k}L${FL.x + dx - 50} ${1030 - 60 * k}M${FL.x + dx + 30} ${1060 - 40 * k}L${FL.x + dx + 50} ${1030 - 60 * k}`, INK, 6, 'none', `opacity="${r2(1 - k)}"`); }
      s += qmark(640, 560, back(lin(t, tpu - .2, tpu + .1)) * (1 - lin(t, tB - .1, tB + .15)), t, .9);
    }
    // 1. a torque wrench: it turns a bolt and kicks with a CLIC at the set value
    const tC = L[2];
    if (t > tB - .15 && t < tC + .35) {
      const xo = exitOf(t, tC);
      const tdi = S('dinamométrica'), tha = S('hace'), tcl = S('clic'), tll = S('llegar'), tap = S('apriete'), tma = S('marcado');
      const turn = io(lin(t, tha - .1, tcl)), kick = t > tcl ? 3.5 * Math.sin(Math.PI * lin(t, tcl, tcl + .18)) : 0;
      const o = { x: 150, y: 700, s: 1.2, r: 14 * turn + kick };
      let g = '';
      const hb = lin(t, tB + .1, tB + .4);
      if (hb > 0) g += G(hexTop(62), { x: o.x, y: o.y, s: Math.max(.01, back(hb)), r: 20 * turn });
      g += G(wrench({ t, scale: .55 }), o);
      const ring = lin(t, tdi - .1, tdi + .2) * (1 - lin(t, tha - .1, tha + .1));
      if (ring > 0) g += drawPoly([[o.x - 50, o.y + 80], [o.x + 800, o.y + 80]], ring, RED, 8);
      if (turn > 0 && turn < 1) g += drawPoly(arc(o.x, o.y, 300, 0, 14 * turn, 12), 1, RED, 6);
      const cp = wpt(ENDPT, o);
      g += clicLabel(cp[0] - 40, cp[1] - 90, lin(t, tcl - .02, tcl + .55));
      g += burst(cp[0] - 40, cp[1], tcl, t, { n: 10, r0: 40, r1: 120, c: RED, w: 7 });
      const mg = lin(t, tap - .15, tap + .15);
      if (mg > 0) {
        const sp = wpt(SCALEPT, o);
        let inner = G(wrench({ scale: .55 }), { x: -360 * 2.6, y: 0, s: 2.6 });
        const rk = lin(t, tma - .1, tma + .25);
        if (rk > 0) inner += drawPoly(arc(-360 * 2.6 + (306 + 112 * .55) * 2.6, 0, 60, -90, 270, 30).map(([x, y]) => [x, y * 1.4]), rk, RED, 6);
        g += magnifier(560, 1010, 150, inner, mg, sp);
      }
      s += G(g, { x: xo.x, o: xo.o });
    }
    // 2–3. a bolted joint: too loose wears it; too tight breaks the bolt
    const tE = L[4];
    if (t > tC - .15 && t < tE + .35) {
      const xo = exitOf(t, tE), e = enterOf(t, tC);
      const tme = S('menos'), tto = S('tornillo'), tpi = S('pieza'), tde = S('desgastarse'), tma = S('más'), tro = S('romperse'), tpu = S('puede', 2);
      const loose = io(lin(t, tme - .1, tme + .2)) * (1 - io(lin(t, L[3] - .1, L[3] + .25)));
      const wob = loose * 14 * Math.sin(t * 26);
      const wear = lin(t, tto, tde + .1) * (1 - lin(t, L[3] - .1, L[3] + .1));
      const stretch = io(lin(t, tma - .05, tpu + .1));
      const crack = lin(t, tro - .15, tro);
      const fly = lin(t, tro, tro + .8);
      let g = about(joint(540, 780, { gap: 34 * loose, wob, wear, stretch, crack, fly, t }), 540, 780, { s: 1.25 });
      const ring1 = lin(t, tpi - .1, tpi + .2) * (1 - lin(t, L[3] - .1, L[3] + .1));
      if (ring1 > 0) g += drawPoly(arc(540, 760, 185, -90, 270, 40).map(([x, y]) => [x, 760 + (y - 760) * 1.25]), ring1, RED, 7, 'stroke-dasharray="14 10"');
      if (loose > .3) g += P('M110 700L70 700M120 800L60 800M970 700L1010 700M960 800L1020 800', LIGHT, 7, 'none', `opacity="${r2(loose)}"`);
      g += burst(540, 820, tro, t, { n: 12, r0: 80, r1: 240, c: RED, w: 9 });
      s += G(g, { x: xo.x + 900 * (1 - e) + shakeAt(t, tro, 9), o: xo.o * e });
    }
    // 4. calibrated every year, at least
    const tF = S('Pero') - .1;
    if (t > tE - .15 && t < tF + .35) {
      const xo = exitOf(t, tF), e = enterOf(t, tE);
      const tca = S('calibra'), tan = S('año'), tmi = S('mínimo');
      const flips = lin(t, tca - .1, tmi + .2);
      let g = G(calendarFlip(flips, lin(t, tan - .05, tan + .3)), { x: 340, y: 640, s: 1.15 * pulseAt(t, tan, .06) });
      g += G(wrench({ t, sticker: lin(t, tca - .05, tca + .3) }), { x: 230, y: 1000, s: .9 });
      g += burst(230 + 200 * .9, 1000, tca + .1, t, { n: 10, r0: 50, r1: 120, c: RED, w: 7 });
      g += G(tag('CADA AÑO', lin(t, tan - .05, tan + .25), 60), { x: 760, y: 560, r: 6 });
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 5. re-hook: it fell today… and it looks perfect (but inside, "?")
    const tG = S('No') - .1;
    if (t > tF - .15 && t < tG + .35) {
      const xo = exitOf(t, tG), e = enterOf(t, tF);
      const tpe = S('Pero'), tcy = S('cayó'), tho = S('hoy'), tpa = S('parece'), tpf = S('perfecta');
      const fall = inn(lin(t, tpe - .05, tcy + .05)), bnc = lin(t, tcy + .05, tcy + .4);
      const o = { x: 150, y: mix(780, 1060, fall) - Math.sin(Math.PI * bnc) * 30 * (1 - bnc * .4), s: .9, r: mix(-24, 0, fall) + 5 * Math.sin(Math.PI * bnc) * (1 - bnc) };
      let g = floor(1102);
      g += motionLines(400, 860 + 160 * fall, (1 - lin(t, tcy - .05, tcy + .05)) * lin(t, tpe - .1, tpe + .05));
      g += G(wrench({ t, xray: lin(t, tpf + .05, tpf + .3) }), o);
      g += burst(150 + 300, 1090, tcy + .05, t, { n: 10, r0: 40, r1: 140, c: INK, w: 8 });
      g += G(tag('HOY', lin(t, tho - .08, tho + .2) * (1 - lin(t, tpf - .1, tpf + .1)), 60), { x: 600, y: 900, r: -6 });
      // the magnifier glides along the handle: shiny metal
      const mg = lin(t, tpa - .15, tpa + .1);
      if (mg > 0) {
        const u = io(lin(t, tpa - .05, tpf + .2));
        const lx = mix(130, 560, u), wp = wpt([lx, 0], o);
        let inner = G(wrench({ scale: .55, xray: lin(t, tpf + .05, tpf + .3) }), { x: -lx * 2.4, y: 0, s: 2.4 });
        inner += P(`M${r2(-80 + 160 * ((t * 1.6) % 1))} -90L${r2(-40 + 160 * ((t * 1.6) % 1))} 90`, '#FFFFFF', 14, 'none', 'opacity=".8"');
        g += magnifier(430, 600, 150, inner, mg, wp);
      }
      for (const [x2, y2, d] of [[300, 980, 0], [520, 1000, .12], [680, 960, .24], [380, 470, .3]]) { const kk = lin(t, tpf + d - .2, tpf + d + .1); if (kk > 0 && kk < 1) g += star(x2, y2, 22 * back(kk) * (1 - kk * .6), 1); }
      g += qmark(150 + 200 * .9, 900, back(lin(t, tpf + .1, tpf + .35)), t, .5);
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 6–9. payoff: NO — into the torque tester; pull to the click; read the dial; adjust; second pull ✓
    if (t > tG - .15) {
      const e = enterOf(t, tG);
      const tno = S('No'), tpr = S('primero'), tcal = S('calibrarla'), tme = S('medidor'), tpc = S('precisión');
      const tap = S('aprieta', 3), tcl = S('clic', 2), tle = S('lee'), tme2 = S('medidor', 2);
      const tco = S('coinciden'), taj = S('ajusta'), tan = S('antes'), tvo = S('volver'), tus = S('usarla'), tsg = S('Sigue');
      const TARGET = .7, FIRST = .58;
      let g = '';
      // the tester slides in; the wrench drops into its socket
      const te = out(lin(t, tcal - .3, tcal + .15));
      const sock = lin(t, tme - .3, tme + .05);
      // pulls: first (to the click, needle short), second (after adjusting, lands on the mark)
      const p1 = io(lin(t, tap - .1, tcl)) * (1 - io(lin(t, tle + .2, tco)));
      const p2 = io(lin(t, tan - .1, tvo));
      const rel = 1 - io(lin(t, tvo + .15, tus + .3));
      const pull = Math.max(p1, p2 * rel);
      const kick1 = t > tcl ? 2.5 * Math.sin(Math.PI * lin(t, tcl, tcl + .18)) : 0;
      const kick2 = t > tvo ? 2.5 * Math.sin(Math.PI * lin(t, tvo, tvo + .18)) : 0;
      let v = p2 > 0 ? TARGET * p2 * rel : FIRST * p1;
      if (t > tcl && p2 <= 0) v = FIRST * p1;
      const fl = t > tco && t < taj ? (Math.sin((t - tco) * 16) > 0 ? 1 : 0) : 0;
      if (te > 0) g += G(tester(v, TARGET, { flash: fl }), { x: -600 * (1 - te) });
      // the wrench: lying in the scene after NO, then lifted into the socket
      const W0 = { x: 150, y: 1060, s: .9, r: 0 }, W1 = { x: SOCK[0], y: SOCK[1], s: .78, r: 0 };
      const ws = io(sock);
      const wo = { x: mix(W0.x, W1.x, ws), y: mix(W0.y, W1.y, ws) - 60 * Math.sin(Math.PI * ws), s: mix(W0.s, W1.s, ws), r: 10 * pull + kick1 + kick2 };
      const adj = lin(t, taj - .15, taj + .35);
      const scaleV = mix(.55, .63, io(lin(t, taj, taj + .3)));
      g += G(wrench({ t, scale: scaleV, sticker: lin(t, tus - .05, tus + .3) }), wo);
      if (ws <= 0) g += floor(1102, 1 - lin(t, tcal - .3, tcal));
      // the NO stamp
      const sp = lin(t, tno - .04, tno + .3);
      g += G(stampBox('NO', sp * (1 - lin(t, tcal - .25, tcal)), 300), { x: 470, y: 640 });
      g += burst(470, 640, tno, t, { n: 14, r0: 170, r1: 260, c: RED, w: 10 });
      const ring = lin(t, tpc - .1, tpc + .25) * (1 - lin(t, tap - .2, tap));
      if (ring > 0) g += drawPoly(arc(DIAL[0], DIAL[1], DR + 50, -90, 270, 50), ring, RED, 7, 'stroke-dasharray="14 10"');
      // the mechanic who pulls (walks in from the right after El Técnico leaves)
      const walk = io(lin(t, tap - .55, tap - .1));
      if (walk > 0) {
        const gp = wpt(GRIPPT, wo);
        const ax = mix(1180, 975, walk);
        const hand = walk >= 1 ? gp : [mix(ax - 40, gp[0], walk), mix(gp[1] + 80, gp[1], walk)];
        g += lib.actor({ x: ax, feetY: 1102, s: .85, hand, walk: walk < 1 ? 1 : 0, step: t * 11, look: -.8, mouth: t > tvo + .1 ? 'smile' : 'flat' }).svg;
      }
      const cp = wpt(ENDPT, wo);
      g += clicLabel(cp[0] - 120, cp[1] - 110, lin(t, tcl - .02, tcl + .55));
      g += clicLabel(cp[0] - 120, cp[1] - 110, lin(t, tvo - .02, tvo + .55));
      // reading the dial: needle short of the red mark
      const rd = lin(t, tle - .1, tle + .2) * (1 - lin(t, tan - .1, tan + .1));
      if (rd > 0) {
        g += drawPoly(arc(DIAL[0], DIAL[1], DR + 48, -90, 270, 50), rd, RED, 7);
        const gap = lin(t, tco - .1, tco + .2);
        if (gap > 0) g += drawPoly(arc(DIAL[0], DIAL[1], DR - 60, A(FIRST), A(TARGET), 12), gap, RED, 10);
      }
      g += cross(DIAL[0] + 190, DIAL[1] - 150, 70, lin(t, tco - .05, tco + .25) * (1 - lin(t, taj + .1, taj + .3)), RED, 16);
      // the screwdriver adjusts the wrench's setting
      const am = lin(t, taj - .2, taj + .1) * (1 - lin(t, tvo - .2, tvo));
      if (am > 0) {
        const gp = wpt([575, 0], wo), spt = wpt(SCALEPT, wo);
        g += drawPoly(arc(gp[0], gp[1], 70, 200, 200 + 280 * clamp(adj * 1.2), 24), am, RED, 7);
        let inner = G(wrench({ scale: scaleV }), { x: -360 * 2.6, y: 0, s: 2.6 });
        inner += arrow(-60, 70, 60, 70, lin(t, taj, taj + .3), RED, 8);
        g += magnifier(650, 470, 125, inner, am, spt);
      }
      // second pull lands on the mark: check, sticker
      g += check(DIAL[0] + 190, DIAL[1] - 150, 90, lin(t, tvo + .1, tvo + .4), RED, 18);
      g += burst(DIAL[0], DIAL[1], tvo + .05, t, { n: 12, r0: DR + 20, r1: DR + 90, c: RED, w: 8 });
      g += burst(wpt([200, 0], wo)[0], wpt([200, 0], wo)[1], tus + .1, t, { n: 10, r0: 40, r1: 110, c: RED, w: 7 });
      if (t > tsg) { const sx = lin(t, tsg, tsg + .9); g += G(P('M-30 -50L30 50', '#FFFFFF', 12), { x: wpt([100 + 500 * sx, 0], wo)[0], y: wpt([100 + 500 * sx, 0], wo)[1], o: 1 - lin(sx, .8, 1) }); }
      for (const [x2, y2, d] of [[560, 520, 0], [880, 760, .14], [130, 520, .28], [620, 1060, .42], [440, 560, .56]]) { const kk = lin(t, tsg + d, tsg + d + .3); if (kk > 0) g += star(x2, y2, 24 * back(kk) * (1 + .22 * Math.sin((t - tsg - d) * 7)), 1); }
      s += G(g, { x: 900 * (1 - e), o: e });
    }
    return s;
  }

  return {
    titles: [
      { time: 0, parts: [['¿LA SIGUE', 'ink'], ['USANDO?', 'red']] },
      { at: 'dinamométrica', offset: -.2, parts: [['LLAVE', 'ink'], ['DINAMOMÉTRICA', 'red']] },
      { at: 'clic', offset: -.1, parts: [['HACE', 'ink'], ['CLIC', 'red']] },
      { at: 'menos', offset: -.15, parts: [['APRIETA', 'ink'], ['DE MENOS', 'red']] },
      { at: 'más', offset: -.15, parts: [['APRIETA', 'ink'], ['DE MÁS', 'red']] },
      { at: 'calibra', offset: -.15, parts: [['CADA', 'ink'], ['AÑO', 'red']] },
      { at: 'Pero', offset: -.1, parts: [['ESPERA…', 'red']] },
      { at: 'parece', offset: -.1, parts: [['¿PERFECTA?', 'red']] },
      { at: 'No', offset: -.05, parts: [['¡NO!', 'red']] },
      { at: 'calibrarla', offset: -.1, parts: [['A', 'ink'], ['CALIBRAR', 'red']] },
      { at: 'lee', offset: -.1, parts: [['¿QUÉ', 'ink'], ['MARCA?', 'red']] },
      { at: 'ajusta', offset: -.1, parts: [['SE', 'ink'], ['AJUSTA', 'red']] },
      { at: 'Sigue', offset: -.1, parts: [['MAÑANA,', 'ink'], ['OTRO DATO', 'red']] }
    ],
    keys: ['cae', 'clic', 'desgastarse', 'romperse', 'año', 'perfecta', 'No', 'lee', 'ajusta'],
    punch: ['cae', 'clic', 'romperse', 'Pero', 'No', 'lee', 'ajusta'],
    gestures: [
      { at: 'cae', kind: 'wow' }, { at: 'dinamométrica', kind: 'present' }, { at: 'Pero', kind: 'stop' },
      { at: 'No', kind: 'point' }, { at: 'coinciden', kind: 'palms' }, { at: 'Sigue', kind: 'point' }
    ],
    moves: [
      { at: 'Pero', offset: -.35, to: { x: 895, y: 1180, s: .68, pose: 'stand' } },
      { at: 'calibrarla', offset: -.3, to: 'corner' }
    ],
    sfx: [
      { time: 0, sound: 'whoosh-soft', gain: -15 }, { at: 'cae', offset: -.1, sound: 'whoosh-drop', gain: -15 }, { at: 'cae', sound: 'metal-heavy', gain: -9 }, { at: 'cae', offset: .2, sound: 'metal-hit', gain: -15 }, { at: 'Puede', sound: 'pop', gain: -13 },
      { at: 'Es', offset: -.12, sound: 'whoosh', gain: -14 }, { at: 'dinamométrica', sound: 'tick', gain: -15 }, { at: 'hace', sound: 'rub1', gain: -17 }, { at: 'clic', sound: 'metal-click', gain: -9 }, { at: 'apriete', sound: 'pop2', gain: -15 }, { at: 'marcado', sound: 'tick2', gain: -15 },
      { at: 'Si', offset: -.12, sound: 'whoosh', gain: -14 }, { at: 'menos', sound: 'metal-latch', gain: -14 }, { at: 'tornillo', sound: 'rub2', gain: -16 }, { at: 'desgastarse', sound: 'rub3', gain: -16 },
      { at: 'más', sound: 'metal-click', gain: -13 }, { at: 'puede', n: 2, sound: 'rub1', gain: -15 }, { at: 'romperse', sound: 'crack', gain: -9 }, { at: 'romperse', offset: .1, sound: 'metal-hit', gain: -14 },
      { at: 'Por', offset: -.12, sound: 'whoosh', gain: -14 }, { at: 'calibra', sound: 'page-flip', gain: -14 }, { at: 'año', sound: 'pop', gain: -13 }, { at: 'mínimo', sound: 'tick', gain: -15 },
      { at: 'Pero', offset: -.12, sound: 'whoosh-drop', gain: -12 }, { at: 'cayó', sound: 'metal-heavy', gain: -12 }, { at: 'hoy', sound: 'pop2', gain: -14 }, { at: 'parece', sound: 'whoosh-soft', gain: -16 }, { at: 'perfecta', sound: 'sparkle', gain: -14 }, { at: 'perfecta', offset: .25, sound: 'tick3', gain: -14 },
      { at: 'No', sound: 'hit', gain: -10 }, { at: 'No', offset: .05, sound: 'error', gain: -14 }, { at: 'calibrarla', offset: -.2, sound: 'whoosh', gain: -14 }, { at: 'medidor', sound: 'metal-latch', gain: -12 }, { at: 'precisión', sound: 'tick', gain: -15 },
      { at: 'aprieta', n: 3, offset: -.3, sound: 'step1', gain: -18 }, { at: 'aprieta', n: 3, sound: 'rub2', gain: -17 }, { at: 'clic', n: 2, sound: 'metal-click', gain: -9 }, { at: 'lee', sound: 'tick2', gain: -14 },
      { at: 'coinciden', sound: 'error', gain: -14 }, { at: 'ajusta', sound: 'rub3', gain: -14 }, { at: 'volver', sound: 'metal-click', gain: -11 }, { at: 'volver', offset: .12, sound: 'confirm', gain: -12 }, { at: 'usarla', sound: 'pop', gain: -13 },
      { at: 'Sigue', sound: 'sparkle', gain: -13 }
    ],
    tail: .7,
    scene
  };
};
