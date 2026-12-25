'use strict';
/* "Esta rueda parece sana. ¿Cómo saben si esconde una grieta?" — eddy current inspection of a wheel.
 * Relay: a shiny wheel rolls in, a red "?" on its rim →
 * the tire slides off, the wheel turns edge-on (spool silhouette), the tie bolts slide out, two halves part →
 * the ledges where the tire sits (bead seats) light up red, a ghost tire shows where it rests →
 * close-up of one ledge: each touchdown (small plane) squeezes the tire bead down on it; red stress marks →
 * re-hook (OJO): a magnifier sweeps the ledge: a hairline you can barely see, big "?" →
 * payoff: a hand brings in the PROBE (burst), its coil lights up, red swirls (eddy currents) spin in the metal;
 *   a screen shows a flat trace → the probe slides onto the crack, the swirls split around it, the trace JUMPS →
 * the wheel half with its crack gets a FUERA stamp; sparkles on "Sigue". */
module.exports = ({ lib, words, tx }) => {
  const S = (q, n) => words.start(q, n), E = (q, n) => words.end(q, n);
  const { G, about, P, pts, circle, rect, lin, out, inn, io, back, clamp, mix, polar, drawPoly, arc, cubic, star, burst, r2, hash, magnifier, arrow } = lib;
  const { INK, RED, WHITE, GRAY, LIGHT, DARK, SHADE } = lib;
  const TIRE = '#2F2C29', TIRE2 = '#4A4642', METAL = '#E4DFD7', METAL2 = '#C9C3BA', SCREEN = '#24302A', TRACE = '#BFF2CF';
  const exitOf = (t, a) => { const u = lin(t, a - .08, a + .3); return { x: -1100 * inn(u), o: 1 - u }; };
  const pulseAt = (t, a, k = .1) => 1 + k * back(lin(t, a - .05, a + .2)) - k * lin(t, a + .2, a + .5);
  let clipN = 0;

  /* ---------------- drawings ---------------- */
  // tire seen from the side (a dark ring); origin = centre
  function tireFront(R) {
    let s = circle(0, 0, R, TIRE, INK, 10);
    s += circle(0, 0, R - 34, 'none', TIRE2, 6) + circle(0, 0, R * .7, 'none', TIRE2, 5);
    return s;
  }
  // bare wheel seen from the side; spin turns the bolts; shine 0..1 sweeps a highlight
  function rimFront(R, { spin = 0, shine = -1, mark = 0 } = {}) {
    const id = 'rf' + (clipN++ % 5000), r = R * .66;
    let s = `<defs><clipPath id="${id}"><circle cx="0" cy="0" r="${r2(r)}"/></clipPath></defs>`;
    s += circle(0, 0, r, WHITE, INK, 10) + circle(0, 0, r - 26, 'none', SHADE, 7);
    s += circle(0, 0, R * .4, METAL, INK, 7);
    for (let i = 0; i < 6; i++) { const [x, y] = polar(0, 0, R * .53, spin + i * 60 + 30); s += circle(x, y, 14, METAL2, INK, 5); }
    for (let i = 0; i < 8; i++) { const [x, y] = polar(0, 0, R * .29, spin + i * 45); s += circle(x, y, 9, DARK, INK, 3); }
    s += circle(0, 0, R * .14, WHITE, INK, 7) + circle(0, 0, R * .05, DARK, 'none', 0);
    if (shine >= 0 && shine <= 1) { const x = mix(-r - 120, r + 120, shine); s += `<g clip-path="url(#${id})"><path d="M${r2(x)} ${r2(r)}L${r2(x + 60)} ${r2(r)}L${r2(x + 160)} ${r2(-r)}L${r2(x + 100)} ${r2(-r)}Z" fill="#FFFFFF" opacity=".85"/></g>`; }
    if (mark > 0) { const [x, y] = polar(0, 0, r - 13, -50); s += drawPoly(arc(x, y, 46, -90, 270, 36), mark, RED, 8, 'stroke-dasharray="12 9"'); }
    return s;
  }
  // one wheel half seen edge-on (spool silhouette); side -1 = left, +1 = right; origin on the split line
  const HALF = sd => [[0, -205], [95 * sd, -205], [120 * sd, -255], [174 * sd, -255], [174 * sd, -300], [200 * sd, -300], [200 * sd, 300], [174 * sd, 300], [174 * sd, 255], [120 * sd, 255], [95 * sd, 205], [0, 205]];
  function half(sd, { seat = 0, crack = 0, crackLight = 0, gray = 0 } = {}) {
    let s = rect(sd < 0 ? -236 : 200, -72, 36, 144, METAL2, INK, 7, 8); // bearing boss
    s += P(pts(HALF(sd)) + 'Z', INK, 9, gray > 0 ? '#D8D2C9' : WHITE);
    s += P(`M${95 * sd} -196L${95 * sd} 196`, SHADE, 6) + P(`M${150 * sd} -246L${150 * sd} 246`, SHADE, 4, 'none', 'opacity=".7"');
    if (seat > 0) for (const y of [-255, 255]) s += drawPoly([[116 * sd, y], [178 * sd, y]], seat, RED, 30, 'opacity=".3"') + drawPoly([[120 * sd, y], [174 * sd, y]], seat, RED, 16);
    if (crack > 0 || crackLight > 0) { // hairline on the top ledge
      const x = 150 * sd, c = [[x, -255], [x + 6, -242], [x - 4, -230], [x + 5, -218]];
      if (crackLight > 0) s += drawPoly(c, 1, LIGHT, 3, `opacity="${r2(crackLight)}"`);
      if (crack > 0) s += drawPoly(c, crack, RED, 7);
    }
    return s;
  }
  function bolts(p) { // tie bolts across the split line; p 0..1 = pulled out to the right
    let s = '';
    [-150, -60, 60, 150].forEach((y, i) => {
      const u = clamp(p * 1.6 - i * .2), x = 420 * inn(u), o = 1 - lin(u, .6, 1);
      if (o <= 0) return;
      s += G(rect(-80, y - 9, 160, 18, METAL2, INK, 5, 4) + rect(-98, y - 18, 18, 36, DARK, INK, 4, 3) + rect(80, y - 18, 18, 36, DARK, INK, 4, 3), { x, o });
    });
    return s;
  }
  // ghost tire section around both halves (where the tire sits); g = half gap
  function ghostTire(g, p) {
    if (p <= 0) return '';
    const top = [[-176 - g, -262], ...[[-260 - g, -330], [-262 - g, -470], [-150 - g, -480]], [150 + g, -480], [262 + g, -470], [260 + g, -330], [176 + g, -262]];
    const path = (k) => `M${r2(-176 - g)} ${-262 * k}C${r2(-262 - g)} ${-330 * k} ${r2(-262 - g)} ${-470 * k} ${r2(-150 - g)} ${-480 * k}L${r2(150 + g)} ${-480 * k}C${r2(262 + g)} ${-470 * k} ${r2(262 + g)} ${-330 * k} ${r2(176 + g)} ${-262 * k}`;
    return P(path(1), TIRE, 9, 'none', `opacity="${r2(.75 * p)}" stroke-dasharray="20 14"`) + P(path(-1), TIRE, 9, 'none', `opacity="${r2(.75 * p)}" stroke-dasharray="20 14"`) + (top ? '' : '');
  }
  // small airliner for the "landing" pulses (side view, nose right), origin at the wheels
  function miniPlane() { return G(lib.plane(), { s: .6 }); }
  // the probe: origin = contact point at the tip; coil 0..1 lights it red
  function probe(coil = 0) {
    let s = P('M-16 -34L0 -4L16 -34Z', INK, 6, DARK);
    s += rect(-24, -250, 48, 218, WHITE, INK, 8, 14) + rect(-24, -250, 48, 40, RED, INK, 8, 12);
    for (let i = 0; i < 4; i++) { const y = -44 - i * 13; s += `<ellipse cx="0" cy="${y}" rx="34" ry="9" fill="none" stroke="${coil > 0 ? RED : GRAY}" stroke-width="${coil > 0 ? 6 : 4}" opacity="${r2(coil > 0 ? .4 + .6 * coil : .9)}"/>`; }
    return s;
  }
  // eddy-current swirls under the probe; split 0..1 = pushed apart by a crack at the centre
  function swirls(t, o, split = 0) {
    if (o <= 0) return '';
    let s = '';
    const lobes = split > 0 ? [-1, 1] : [0];
    for (const side of lobes) {
      const cx = side * 46 * split;
      [[40, 13], [72, 22], [104, 31]].forEach(([rx, ry], i) => {
        const k = split > 0 ? 1 - .45 * split : 1, off = ((t * (90 + i * 25)) % 60);
        s += `<ellipse cx="${r2(cx)}" cy="${r2(38 + i * 8)}" rx="${r2(rx * k)}" ry="${r2(ry * k)}" fill="none" stroke="${RED}" stroke-width="${7 - i}" stroke-dasharray="34 26" stroke-dashoffset="${r2(side < 0 ? off : -off)}" opacity="${r2(o * (1 - i * .18))}"/>`;
      });
    }
    return s;
  }
  // close-up of the ledge (the bead seat), surface at y = SY
  const SY = 900, CRX = 520;
  function ledge(t, { crack = 0, ring = 0, shine = -1 } = {}) {
    let s = rect(40, SY, 730, 190, METAL, INK, 10, 0) + P(`M40 ${SY + 60}L770 ${SY + 60}`, SHADE, 5) + P(`M40 ${SY + 120}L770 ${SY + 120}`, SHADE, 5);
    s += rect(-20, SY - 230, 120, 420, WHITE, INK, 10, 0); // the flange rising at the left
    const c = [[CRX, SY], [CRX + 7, SY + 18], [CRX - 4, SY + 36], [CRX + 6, SY + 54]];
    s += drawPoly(c, 1, crack > 0 ? RED : '#8E8880', crack > 0 ? 6 : 3);
    if (ring > 0) s += drawPoly(arc(CRX, SY + 26, 70, -90, 270, 40), ring, RED, 7);
    if (shine >= 0 && shine <= 1) { const x = mix(0, 820, shine); s += `<path d="M${r2(x)} ${SY + 6}L${r2(x + 50)} ${SY + 6}L${r2(x + 110)} ${SY + 184}L${r2(x + 60)} ${SY + 184}Z" fill="#FFFFFF" opacity=".7"/>`; }
    return s;
  }
  // the instrument screen; trace drawn from time a to the current time across the window [a, b]
  const SCR = { x: 640, y: 350, w: 360, h: 240 };
  function screen(t, a, b, spikeT) {
    let s = rect(SCR.x, SCR.y, SCR.w, SCR.h, SCREEN, INK, 10, 18) + rect(SCR.x + 20, SCR.y + 20, SCR.w - 40, SCR.h - 70, '#2E3B33', 'none', 0, 8);
    s += P(`M${SCR.x + 30} ${SCR.y + 130}L${SCR.x + SCR.w - 30} ${SCR.y + 130}`, '#465A4D', 3);
    s += circle(SCR.x + 40, SCR.y + SCR.h - 26, 9, RED, INK, 3) + rect(SCR.x + 70, SCR.y + SCR.h - 34, 120, 16, '#465A4D', 'none', 0, 6);
    const ps = [], n = 70, now = Math.min(t, b);
    for (let i = 0; i <= n; i++) {
      const tau = mix(a, b, i / n); if (tau > now) break;
      const sp = Math.max(0, back(lin(tau, spikeT - .04, spikeT + .1)) - lin(tau, spikeT + .1, spikeT + .5));
      const y = SCR.y + 130 + 4 * Math.sin(i * 1.7) * (1 - sp) - 100 * sp;
      ps.push([SCR.x + 30 + (SCR.w - 60) * i / n, y]);
    }
    if (ps.length > 1) s += P(pts(ps), TRACE, 6);
    return s;
  }
  function stamp(label, p) {
    if (p <= 0) return '';
    const w = 360;
    return G(rect(-w / 2, -70, w, 140, 'none', RED, 14, 16) + tx(label, 'title', 104, RED, 0, 38, 'middle'), { s: mix(1.8, 1, out(clamp(p))) * Math.max(.01, clamp(p * 3)), r: -12, o: clamp(p * 3) });
  }

  /* ---------------- scene ---------------- */
  function scene(t) {
    let s = '';
    const C = [540, 760], R = 320;
    // 1. hook: a shiny wheel rolls in; a red "?" and a dashed ring on its rim
    const tB = S('Al') - .05;
    // 2. the tire comes off, the wheel turns edge-on and opens in two halves
    const tC = S('La', 2) - .05;
    if (t < tC + .35) {
      const xo = exitOf(t, tC);
      const roll = out(lin(t, 0, .45)), spin = -140 * (1 - roll);
      const tsa = S('sana'), tgr = S('grieta');
      const tca = S('cambiar'), tne = S('neumático'), tru = S('rueda', 2), tab = S('abre'), tdo = S('dos'), tmi = S('mitades');
      let g = '';
      // tire slides off to the right
      const off = io(lin(t, tca - .05, tne + .35));
      if (off < 1) g += G(tireFront(R), { x: C[0] + 140 * (1 - roll) + 900 * off, y: C[1] + 60 * off, o: 1 - lin(off, .7, 1) });
      // front view squeezes away, edge-on spool grows
      const turn = io(lin(t, tru - .05, tab + .05));
      if (turn < 1) g += G(`<g transform="scale(${r2(Math.max(.02, 1 - turn))} 1)">${rimFront(R, { spin, shine: lin(t, tsa - .1, tsa + .5), mark: lin(t, tgr - .05, tgr + .25) * (1 - lin(t, tca - .1, tca + .1)) })}</g>`, { x: C[0] + 140 * (1 - roll), y: C[1] });
      if (turn > .5) {
        const k = io((turn - .5) * 2), gap = 110 * io(lin(t, tdo - .1, tmi + .25));
        let sp = G(half(-1), { x: -gap }) + G(half(1), { x: gap });
        if (t < tdo + .2) sp += bolts(lin(t, tab, tdo + .1));
        g += G(`<g transform="scale(${r2(Math.max(.02, k))} 1)">${sp}</g>`, { x: C[0], y: C[1], s: pulseAt(t, tab, .06) });
        g += burst(C[0], C[1], tdo + .05, t, { n: 10, r0: 60, r1: 130, c: RED, w: 7 });
      }
      const q = back(lin(t, 0, .25)) * (1 - lin(t, tca - .1, tca + .15));
      if (q > 0) g += G(tx('?', 'title', 280, RED, 0, 100, 'middle'), { x: 905, y: 460, s: q * (1 + .05 * Math.sin(t * 7)) * pulseAt(t, tgr, .15), r: 6 * Math.sin(t * 4) });
      s += G(g, { x: xo.x, o: xo.o });
    }
    // 3. the ledges where the tire sits light up; a ghost tire shows how it rests there
    const tD = S('Cada') - .05;
    if (t > tC - .15 && t < tD + .35) {
      const e = out(lin(t, tC - .15, tC + .2));
      const tzo = S('zona'), tbo = S('borde'), tap = S('apoya'), tne = S('neumático', 2);
      const gap = 110;
      let g = G(half(-1, { seat: lin(t, tbo - .05, tbo + .35) }), { x: -gap }) + G(half(1, { seat: lin(t, tbo + .05, tbo + .45) }), { x: gap });
      g += ghostTire(gap, lin(t, tap - .1, tne + .3));
      // arrows to the ledges
      const ar = lin(t, tzo - .05, tzo + .3);
      if (ar > 0) g += arrow(-470, -330, -320, -268, ar, RED, 9) + arrow(470, -330, 320, -268, lin(t, tzo + .05, tzo + .35), RED, 9);
      g += burst(-147 - gap, -255, tbo, t, { n: 8, r0: 40, r1: 90, c: RED, w: 6 }) + burst(147 + gap, -255, tbo + .1, t, { n: 8, r0: 40, r1: 90, c: RED, w: 6 });
      // zoom toward the top-left ledge at the end of the line
      const z = io(lin(t, tD - .3, tD + .3));
      const k = mix(1, 1.9, z), px = -147 - gap, py = -255;
      const X = mix(C[0], 420 - k * px, z) , Y = mix(C[1], 700 - k * py, z);
      s += G(`<g transform="translate(${r2(z > 0 ? X : C[0])} ${r2(z > 0 ? Y : C[1])}) scale(${r2(k)})">${g}</g>`, { x: 900 * (1 - e), o: e * (1 - lin(t, tD + .1, tD + .35)) });
    }
    // 4. each touchdown squeezes the tire bead on the ledge; the metal tires (stress marks)
    const tE = S('Pero') - .05;
    if (t > tD - .05 && t < tE + .35) {
      const xo = exitOf(t, tE), e = out(lin(t, tD - .05, tD + .25));
      const tca = S('Cada'), tap = S('aprieta'), tah = S('ahí'), tfa = S('fatiga'), tme = S('metal');
      const k = 1.9, gap = 110, px = -147 - gap, py = -255, X = 420 - k * px, Y = 700 - k * py;
      // three touchdowns spread over the first half of the line
      const hits = [tca, mix(tca, tah, .5), tah].map(a => a + .05);
      let squeeze = 0;
      hits.forEach(h => { squeeze = Math.max(squeeze, back(lin(t, h - .05, h + .1)) - lin(t, h + .1, h + .45)); });
      squeeze = clamp(squeeze, 0, 1.2);
      let g = half(-1, {});
      // tire bead + sidewall, pressed down by each touchdown
      const dy = 10 * squeeze;
      let bead = G(P('M-172 -257L-172 -300C-250 -330 -310 -400 -255 -452L260 -452L260 -402L-205 -402C-235 -380 -205 -322 -120 -300L-120 -257Z', INK, 8, TIRE) + P('M-200 -330C-250 -360 -262 -400 -230 -428', TIRE2, 6), { y: dy });
      g += bead;
      g = G(g, { x: -gap });
      s += G(`<g transform="translate(${r2(X)} ${r2(Y)}) scale(${k})">${g}</g>`, { x: xo.x, o: xo.o * e });
      // red pressure arrows on each touchdown
      if (squeeze > .05) for (const ax of [-30, 30]) s += G(arrow(420 + ax, 470, 420 + ax, 600, 1, RED, 10), { x: xo.x, o: xo.o * clamp(squeeze) });
      // the mini plane touching down at the top right
      hits.forEach((h, i) => {
        const u = lin(t, h - .55, h + .25); if (u <= 0 || u >= 1) return;
        const x = mix(640, 1000, u), y = mix(430, 560, clamp(u / .7)) - (u > .7 ? 0 : 0);
        s += G(miniPlane(), { x: x + xo.x, y, r: mix(-8, 0, clamp(u / .7)), o: xo.o * (1 - lin(u, .85, 1)) });
      });
      const rw = lin(t, tca - .4, tca);
      if (rw > 0) s += G(drawPoly([[620, 568], [1030, 568]], rw, LIGHT, 7), { x: xo.x, o: xo.o });
      // stress marks: the metal tires
      const fz = lin(t, tme - .1, tfa + .2);
      if (fz > 0) for (let i = 0; i < 5; i++) {
        const cx = 420 + (i - 2) * 46, cy = 735 + 30 * (i % 2), w = 1 + .2 * Math.sin(t * 14 + i);
        s += G(P('M-16 0L-6 -12L4 8L14 -6', RED, 6), { x: cx + xo.x, y: cy, s: w * back(clamp(fz * 1.6 - i * .15)), o: xo.o * clamp(fz * 2) });
      }
      const lb = back(lin(t, tfa - .05, tfa + .2));
      if (lb > 0) s += G(tx('FATIGA', 'title', 84, RED, 0, 0, 'middle'), { x: 790 + xo.x, y: 950, s: lb, r: -5, o: xo.o });
    }
    // 5. re-hook: a magnifier sweeps the ledge; a hairline you can barely see; big "?"
    const tF = S('Por') - .05;
    if (t > tE - .15 && t < tF + .35) {
      const e = out(lin(t, tE - .15, tE + .25));
      const tpr = S('principio'), tgr = S('grieta', 2), tca = S('casi'), tve = S('ve');
      const HX = 300, HY = 790;
      let g = G(half(-1, { crackLight: .55 }), { x: HX, y: HY, s: 1.05 });
      const seatPt = [HX - 150 * 1.05, HY - 255 * 1.05];
      const mp = lin(t, tE - .05, tE + .3);
      if (mp > 0) {
        const sweep = 40 * Math.sin((t - tE) * 3) * (1 - lin(t, tgr, tgr + .3));
        const blink = .25 + .25 * (1 + Math.sin(t * 12)) * lin(t, tca - .1, tca + .2);
        let inner = G(half(-1, { crackLight: Math.min(1, .35 + blink) }), { x: 150 * 3.2 + sweep, y: 255 * 3.2 - 20, s: 3.2 });
        g += magnifier(720, 660, 210, inner, mp, seatPt);
      }
      const q = back(lin(t, tgr - .08, tgr + .2));
      if (q > 0) g += G(tx('?', 'title', 260, RED, 0, 90, 'middle'), { x: 720, y: 1000, s: q * (1 + .05 * Math.sin(t * 8)), r: 6 * Math.sin(t * 4) });
      const ey = lin(t, tve - .1, tve + .2);
      if (ey > 0) { // a crossed-out eye: you can't see it
        let eye = P('M-70 0Q0 -56 70 0Q0 56 -70 0Z', INK, 9, WHITE) + circle(0, 0, 20, INK, 'none', 0);
        eye += drawPoly([[-80, 50], [80, -50]], ey, RED, 12);
        g += G(eye, { x: 360, y: 400, s: back(ey) });
      }
      s += G(g, { x: 900 * (1 - e), o: e * (1 - lin(t, tF - .05, tF + .25)) });
    }
    // 6–7. payoff: the probe; its coil makes swirling currents; a crack bends them and the screen jumps
    const tH = S('Con') - .05;
    if (t > tF - .15 && t < tH + .35) {
      const xo = exitOf(t, tH), e = out(lin(t, tF - .15, tF + .25));
      const tso = S('sonda'), tbo = S('bobina'), tco = S('corrientes'), tme = S('metal', 2);
      const tgr = S('grieta', 3), tde = S('desvía'), tse = S('señal'), tsa = S('salta'), tpa = S('pantalla');
      let g = ledge(t, { crack: lin(t, tgr - .05, tgr + .1), ring: lin(t, tgr - .05, tgr + .3), shine: lin(t, tme - .05, tme + .6) });
      // probe position along the ledge
      const down = out(lin(t, tso - .2, tso + .2));
      let px = mix(260, 330, lin(t, tco, tgr - .1));
      px = mix(px, CRX, io(lin(t, tgr - .1, tde + .05)));
      const py = mix(SY - 380, SY, down);
      const coil = lin(t, tbo - .05, tbo + .2);
      const split = io(lin(t, tde - .1, tde + .25));
      g += G(swirls(t, lin(t, tco - .1, tco + .25), px > CRX - 40 ? split : 0), { x: px, y: SY });
      // cable to the screen
      const sc = back(lin(t, tco - .1, tco + .2));
      if (down > 0) {
        const cab = cubic([px, py - 250], [px, py - 420], [SCR.x - 120, SCR.y + 300], [SCR.x, SCR.y + SCR.h - 40], 24);
        if (sc > 0) g += P(pts(cab), INK, 9, 'none', `opacity="${r2(clamp(sc))}"`);
      }
      g += G(probe(coil * (.75 + .25 * Math.sin(t * 16))), { x: px, y: py, s: pulseAt(t, tso, .12) });
      // the hand holding it (arm from the upper left)
      const fist = [px - 4, py - 160];
      g += P(pts([[mix(-100, 40, down), 380], [fist[0] - 160, fist[1] - 60], fist]), INK, 18) + circle(fist[0], fist[1], 30, WHITE, INK, 9);
      g += burst(px, py - 120, tso, t, { n: 12, r0: 130, r1: 210, c: RED, w: 8 });
      g += burst(CRX, SY + 20, tsa, t, { n: 10, r0: 60, r1: 120, c: RED, w: 7 });
      if (sc > 0) g += about(screen(t, tco, tpa + .6, tsa), SCR.x + SCR.w / 2, SCR.y + SCR.h / 2, { s: Math.max(.01, sc) * pulseAt(t, tsa, .08) });
      const sj = back(lin(t, tsa - .03, tsa + .2));
      if (sj > 0) g += burst(SCR.x + SCR.w * .62, SCR.y + 60, tsa, t, { n: 10, r0: 40, r1: 90, c: RED, w: 6 });
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 8. the cracked half: out of service (stamp); sparkles on "Sigue"
    if (t > tH - .15) {
      const e = out(lin(t, tH - .15, tH + .25));
      const tgr = S('grieta', 4), tfu = S('fuera'), tse = S('servicio'), tsi = S('Sigue');
      const gr = lin(t, tfu, tse + .3);
      let g = G(half(-1, { crack: lin(t, tgr - .05, tgr + .25), gray: gr }), { x: 620, y: 770, s: 1.18 * pulseAt(t, tgr, .05) });
      const ring = lin(t, tgr, tgr + .3);
      if (ring > 0) g += drawPoly(arc(620 - 150 * 1.18, 770 - 245 * 1.18, 64, -90, 270, 40), ring, RED, 8);
      s += G(g, { x: 900 * (1 - e), o: e });
      const st = stamp('FUERA', lin(t, tfu - .05, tfu + .25));
      if (st) s += G(st, { x: 560, y: 820 });
      for (const [x2, y2, d] of [[930, 470, 0], [240, 480, .14], [960, 980, .28], [200, 1010, .42], [880, 720, .56]]) { const kk = lin(t, tsi + d, tsi + d + .3); if (kk > 0) s += star(x2, y2, 26 * back(kk) * (1 + .22 * Math.sin((t - tsi - d) * 7)), 1); }
    }
    return s;
  }

  return {
    titles: [
      { time: 0, parts: [['¿ESCONDE UNA', 'ink'], ['GRIETA?', 'red']] },
      { at: 'Al', offset: -.15, parts: [['SE ABRE', 'ink'], ['EN DOS', 'red']] },
      { at: 'La', n: 2, offset: -.15, parts: [['EL BORDE', 'ink'], ['CLAVE', 'red']] },
      { at: 'Cada', offset: -.15, parts: [['CADA', 'ink'], ['ATERRIZAJE', 'red']] },
      { at: 'Pero', offset: -.1, parts: [['OJO', 'red']] },
      { at: 'sonda', offset: -.1, parts: [['LA', 'ink'], ['SONDA', 'red']] },
      { at: 'corrientes', offset: -.15, parts: [['CORRIENTES', 'red']] },
      { at: 'salta', offset: -.1, parts: [['¡LA SEÑAL', 'ink'], ['SALTA!', 'red']] },
      { at: 'fuera', offset: -.1, parts: [['FUERA DE', 'ink'], ['SERVICIO', 'red']] },
      { at: 'Sigue', offset: -.1, parts: [['MAÑANA,', 'ink'], ['OTRO DATO', 'red']] }
    ],
    keys: ['grieta', 'mitades', 'borde', 'aterrizaje', 'fatiga', 've', 'sonda', 'corrientes', 'desvía', 'salta', 'servicio'],
    punch: ['grieta', 'abre', 'borde', 'fatiga', 'Pero', 'sonda', 'salta', 'fuera'],
    gestures: [
      { at: 'saben', kind: 'palms' }, { at: 'abre', kind: 'present' }, { at: 'Pero', kind: 'stop' },
      { at: 'sonda', kind: 'wow' }, { at: 'salta', kind: 'point' }, { at: 'Sigue', kind: 'point' }
    ],
    moves: [
      { at: 'sonda', offset: -.35, to: { x: 935, y: 1180, s: .62, pose: 'stand' } },
      { at: 'Con', offset: -.3, to: 'corner' }
    ],
    sfx: [
      { time: 0, sound: 'whoosh-soft', gain: -15 }, { time: .05, sound: 'pop', gain: -13 },
      { at: 'sana', sound: 'sparkle', gain: -16 }, { at: 'grieta', sound: 'pop2', gain: -12 },
      { at: 'cambiar', sound: 'whoosh', gain: -14 }, { at: 'neumático', sound: 'thud', gain: -16 },
      { at: 'rueda', n: 2, sound: 'whoosh-short', gain: -16 }, { at: 'abre', sound: 'metal-click', gain: -12 }, { at: 'abre', offset: .25, sound: 'metal-latch', gain: -14 },
      { at: 'dos', sound: 'metal-hit', gain: -14 },
      { at: 'La', n: 2, offset: -.1, sound: 'whoosh-soft', gain: -15 }, { at: 'zona', sound: 'tick', gain: -15 }, { at: 'borde', sound: 'pop', gain: -13 }, { at: 'apoya', sound: 'whoosh-short', gain: -17 },
      { at: 'Cada', offset: .05, sound: 'thud', gain: -14 }, { at: 'aprieta', offset: .15, sound: 'thud', gain: -14 }, { at: 'ahí', offset: .05, sound: 'thud', gain: -14 }, { at: 'fatiga', sound: 'crack', gain: -16 },
      { at: 'Pero', offset: -.12, sound: 'whoosh-drop', gain: -12 }, { at: 'grieta', n: 2, sound: 'pop2', gain: -14 }, { at: 've', sound: 'tick3', gain: -14 },
      { at: 'Por', offset: -.1, sound: 'whoosh', gain: -14 }, { at: 'sonda', sound: 'pop', gain: -10 }, { at: 'sonda', offset: .05, sound: 'confirm', gain: -13 },
      { at: 'bobina', sound: 'switch', gain: -13 }, { at: 'corrientes', sound: 'air-short', gain: -16 }, { at: 'metal', n: 2, sound: 'sparkle', gain: -16 },
      { at: 'grieta', n: 3, sound: 'tick', gain: -14 }, { at: 'desvía', sound: 'whoosh-short', gain: -15 }, { at: 'salta', sound: 'error', gain: -12 }, { at: 'pantalla', sound: 'tick2', gain: -15 },
      { at: 'Con', offset: -.1, sound: 'whoosh', gain: -14 }, { at: 'fuera', sound: 'hit', gain: -11 }, { at: 'servicio', sound: 'thud', gain: -15 },
      { at: 'Sigue', sound: 'sparkle', gain: -13 }
    ],
    tail: .7,
    scene
  };
};
