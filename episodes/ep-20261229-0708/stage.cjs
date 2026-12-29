'use strict';
/* "¿Por qué reventó este motor de un A380?" — Qantas 32 (2010), ATSB AO-2010-089.
 * Relay: front view of a four-engine double-deck airliner, the inner engine on its left wing ringed in red;
 * it bursts (flash, shards, smoke), "?" →
 * 2010: side view, the big plane beside a smaller grey jet (EL MAYOR), it rolls and takes off; pin SINGAPUR →
 * climbing through clouds, a clock sweeps (4 MIN) → a turbine disc in its casing turns, then bursts into
 * three pieces that break through the casing →
 * wing seen from above: a piece flies from the engine, punches the leading edge (hole), the fuel tank outline
 * lights up and fuel drips, the cable bundle snaps →
 * re-hook (ESPERA…): engine cutaway, a magnifying lens slides over it and stops on a tiny spot hidden under
 * a pulsing red "?" →
 * payoff: the "?" pops: a big oil pipe (cutaway, oil flowing); its wall is thin on one side (offset bore),
 * cross-section ring thin at the bottom; El Técnico steps in and points →
 * chain: the pipe cracks at the thin wall, oil drips and catches fire; the disc below comes loose from its
 * shaft (SUELTO), spins faster and faster and bursts →
 * landing: the plane comes back down onto the runway (SINGAPUR), stops; little people appear in front of it,
 * big check, sparkles to the end. */
module.exports = ({ lib, words, tx }) => {
  const S = (q, n) => words.start(q, n), E = (q, n) => words.end(q, n);
  const { G, P, pts, circle, rect, lin, out, inn, io, back, clamp, mix, polar, drawPoly, arc, check, star, burst, r2, hash, arrow } = lib;
  const { INK, RED, WHITE, GRAY, LIGHT, DARK, SKY, SHADE, LINE, ORANGE } = lib;
  const METAL = '#D6D0C7', OIL = '#D9A441', FUEL = '#E9B44C', PALE = '#E7E1D8', FIRE2 = '#F6C445';
  const NL = 9, L = Array.from({ length: NL }, (_, i) => { const w = words.list.find(x => x.line === i); return w ? w.start : 0; });
  const exitOf = (t, a) => { const u = lin(t, a - .08, a + .3); return { x: -1100 * inn(u), o: 1 - u }; };
  const enterOf = (t, a) => { const u = out(lin(t, a - .1, a + .25)); return { x: 900 * (1 - u), o: u }; };
  const label = (text, x, y, p, size = 64, c = RED, r = 0) => p > 0 ? G(tx(text, 'title', size, c, 0, size * .36, 'middle'), { x, y, s: back(p), r }) : '';
  let uid = 0; const nid = p => p + (uid++ % 1000);

  /* ---------------- big four-engine airliner ---------------- */
  function bigFront(cx, cy, { hit = 0, t = 0 } = {}) { // front view, fuselage centre (cx, cy)
    let s = `<ellipse cx="${cx}" cy="${cy + 330}" rx="440" ry="16" fill="${SHADE}" opacity=".8"/>`;
    s += P(`M${cx - 250} ${cy - 120}L${cx + 250} ${cy - 120}`, INK, 16) + P(`M${cx - 250} ${cy - 120}L${cx + 250} ${cy - 120}`, WHITE, 6);
    s += P(`M${cx - 12} ${cy - 110}L${cx - 8} ${cy - 330}L${cx + 8} ${cy - 330}L${cx + 12} ${cy - 110}Z`, INK, 7, RED);
    for (const k of [-1, 1]) {
      s += P(`M${cx + k * 100} ${cy + 70}L${cx + k * 490} ${cy + 20}L${cx + k * 490} ${cy + 44}L${cx + k * 100} ${cy + 104}Z`, INK, 8, WHITE);
      for (const [dx, dy, r] of [[190, 66, 52], [345, 46, 44]]) {
        const ex = cx + k * dx, ey = cy + dy + 50;
        s += P(`M${ex} ${ey - r}L${ex} ${cy + dy + 12}`, INK, 8);
        s += circle(ex, ey, r, WHITE, INK, 8) + circle(ex, ey, r * .72, DARK, INK, 4) + circle(ex, ey, r * .2, LIGHT, INK, 3);
      }
      s += P(`M${cx + k * 70} ${cy + 140}L${cx + k * 110} ${cy + 280}`, INK, 10) + rect(cx + k * 110 - 26, cy + 256, 52, 74, DARK, INK, 6, 18);
    }
    s += P(`M${cx} ${cy + 160}L${cx} ${cy + 290}`, INK, 10) + rect(cx - 18, cy + 270, 36, 60, DARK, INK, 6, 16);
    s += `<ellipse cx="${cx}" cy="${cy}" rx="122" ry="158" fill="${WHITE}" stroke="${INK}" stroke-width="9"/>`;
    s += P(`M${cx - 70} ${cy - 40}Q${cx} ${cy - 70} ${cx + 70} ${cy - 40}L${cx + 60} ${cy - 14}Q${cx} ${cy - 40} ${cx - 60} ${cy - 14}Z`, INK, 6, NAVY_W);
    s += circle(cx, cy + 70, 26, PALE, INK, 5);
    return s;
  }
  const NAVY_W = '#4A5A78';
  const ENG2 = (cx, cy) => [cx + 190, cy + 116]; // No. 2 engine: inner engine of the LEFT wing (viewer's right)
  function bigSide(spinWheels = 0) { // nose right, origin = main gear contact, about 760 px long
    let s = P('M-300 -236L-380 -410L-330 -410L-236 -244Z', INK, 7, RED);
    s += P('M-372 -236L-250 -236L-250 -214L-380 -218Z', INK, 6, WHITE);
    s += P('M-380 -200Q-380 -238 -330 -246L240 -258Q330 -258 366 -196Q384 -160 366 -122Q340 -70 250 -66L-280 -66Q-360 -76 -380 -150Z', INK, 9, WHITE);
    for (let x = -270; x <= 250; x += 34) { s += circle(x, -210, 6, SKY, INK, 2.5); s += circle(x, -136, 6, SKY, INK, 2.5); }
    s += P('M312 -206L352 -206L362 -186L318 -186Z', INK, 4, NAVY_W);
    s += P('M-20 -96L-230 -40L-170 -40L60 -96Z', INK, 7, PALE);
    for (const [ex, ey] of [[-60, -44], [-170, -22]]) s += P(`M${ex - 50} ${ey}Q${ex - 50} ${ey - 22} ${ex - 20} ${ey - 22}L${ex + 50} ${ey - 22}Q${ex + 70} ${ey - 22} ${ex + 70} ${ey}Q${ex + 70} ${ey + 20} ${ex + 50} ${ey + 20}L${ex - 20} ${ey + 20}Q${ex - 50} ${ey + 20} ${ex - 50} ${ey}Z`, INK, 6, WHITE);
    s += P('M-20 -66L-20 -14M280 -66L280 -14', INK, 7) + circle(-20, 0, 15, DARK, INK, 5) + circle(10, 0, 15, DARK, INK, 5) + circle(280, -2, 12, DARK, INK, 4);
    return s;
  }
  function cloud(x, y, k = 1, o = 1) { return G(`<path d="M-90 20Q-96 -14 -60 -18Q-50 -52 -10 -46Q14 -70 46 -44Q90 -50 92 -10Q118 4 96 24Z" fill="${WHITE}" stroke="${LINE}" stroke-width="6"/>`, { x, y, s: k, o }); }
  function pin(x, y, p) { return p > 0 ? G(P('M0 0L-26 -50A30 30 0 1 1 26 -50Z', INK, 6, RED) + circle(0, -70, 12, WHITE, INK, 4), { x, y, s: 1.3 * back(p) }) : ''; }

  /* ---------------- turbine disc (front view) ---------------- */
  function sector(R, a0, a1, phi) {
    const ri = R * .34, n = 14, o = [], ii = [];
    for (let i = 0; i <= n; i++) { const a = phi + mix(a0, a1, i / n); o.push(polar(0, 0, R, a)); ii.push(polar(0, 0, ri, a)); }
    let s = P(pts([...o, ...ii.reverse()]) + 'Z', INK, 7, METAL);
    for (let a = a0 + 3; a < a1 - 1; a += 10) { const p0 = polar(0, 0, R - 2, phi + a), p1 = polar(0, 0, R + 34, phi + a + 4); s += P(pts([p0, p1]), INK, 9); }
    for (let a = a0 + 15; a < a1; a += 30) { const [x, y] = polar(0, 0, R * .55, phi + a); s += circle(x, y, 8, PALE, INK, 3); }
    return s;
  }
  function disc(cx, cy, R, phi, { burstU = 0, gap = 0, hl = 0, casing = true, blur = 0 } = {}) {
    let s = '';
    if (casing) { const cr = R + 64; s += circle(cx, cy, cr, 'none', GRAY, 22).replace('/>', ` opacity="${r2(1 - .2 * burstU)}"/>`); }
    if (blur > 0) for (let i = 0; i < 3; i++) s += P(pts(arc(cx, cy, R + 50 + i * 14, phi + i * 90, phi + i * 90 + 110, 20)), RED, 6, 'none', `opacity="${r2(blur * (.8 - i * .2))}"`);
    // shaft
    s += circle(cx + 6 * gap, cy + 10 * gap, R * .3, DARK, INK, 7);
    for (let i = 0; i < 3; i++) {
      const mid = i * 120 + 60, d = 520 * out(burstU), [ox, oy] = polar(0, 0, d, phi + mid);
      s += G(sector(R, i * 120, i * 120 + 120, phi), { x: cx + ox, y: cy + oy, r: 140 * burstU * (i % 2 ? 1 : -1), o: 1 - lin(burstU, .55, 1) });
    }
    if (gap > 0) s += circle(cx, cy, R * .32, 'none', RED, 6 + 4 * gap).replace('/>', ` opacity="${r2(gap)}"/>`);
    if (hl > 0) s += circle(cx, cy, R + 40, 'none', RED, 8).replace('/>', ` opacity="${r2(hl)}" stroke-dasharray="20 12"/>`);
    return s;
  }

  /* ---------------- left wing from above ---------------- */
  const WING = [[1060, 470], [110, 760], [150, 840], [1060, 930]];
  const leY = x => mix(470, 760, (1060 - x) / 950);
  const HOLE = [800, leY(800) + 26];
  function wingTop(t, { hole = 0, tank = 0, fuel = 0, cut = 0, tf = 0 }) {
    let s = '';
    for (const [x, len] of [[700, 190], [420, 170]]) { const y = leY(x); s += rect(x - 46, y - len + 40, 92, len + 30, WHITE, INK, 8, 40) + rect(x - 34, y - len + 46, 68, 22, DARK, INK, 4, 10); }
    s += P(pts(WING) + 'Z', INK, 9, WHITE);
    s += P('M1060 470L1060 930', INK, 9) + rect(1040, 440, 60, 520, PALE, INK, 8, 0);
    // fuel tank (inner), dashed
    const T = [[1030, leY(1030) + 50], [620, leY(620) + 50], [640, 860], [1030, 900]];
    s += P(pts(T) + 'Z', tank > 0 ? RED : LIGHT, tank > 0 ? 7 : 5, tank > 0 ? `rgba(233,180,76,${r2(.25 * tank)})` : 'none', 'stroke-dasharray="18 12"');
    // cable bundle along the leading edge
    const cab = k => { const ps = []; for (let i = 0; i <= 30; i++) { const x = mix(1040, 300, i / 30); ps.push([x, leY(x) + 18 + k * 9]); } return ps; };
    for (let k = 0; k < 3; k++) {
      const ps = cab(k), c = [INK, GRAY, '#6B7FA3'][k];
      if (cut <= 0) s += P(pts(ps), c, 5);
      else { // snapped at the hole: the two ends pull apart
        const L1 = ps.filter(p => p[0] > HOLE[0] + 14 + 30 * cut), L2 = ps.filter(p => p[0] < HOLE[0] - 14 - 30 * cut);
        s += P(pts(L1), c, 5) + P(pts(L2), c, 5);
      }
    }
    if (hole > 0) {
      const hp = []; for (let i = 0; i < 14; i++) { const a = i * 360 / 14, rr = (i % 2 ? 22 : 40) * hole; hp.push(polar(HOLE[0], HOLE[1], rr, a)); }
      s += P(pts(hp) + 'Z', INK, 5, DARK);
    }
    if (fuel > 0) for (let i = 0; i < 6; i++) { const ph = ((t - tf) * 1.3 + i / 6) % 1, x = HOLE[0] - 20 + 40 * hash(i), y = HOLE[1] + 30 + 300 * ph; s += P(`M${r2(x)} ${r2(y - 16)}Q${r2(x + 11)} ${r2(y + 4)} ${r2(x)} ${r2(y + 8)}Q${r2(x - 11)} ${r2(y + 4)} ${r2(x)} ${r2(y - 16)}Z`, INK, 3, FUEL).replace('/>', ` opacity="${r2(fuel * (1 - ph))}"/>`); }
    return s;
  }

  /* ---------------- engine cutaway (side view) ---------------- */
  function engineCut() {
    let s = P('M150 620Q150 560 240 560L860 600Q960 610 960 760Q960 910 860 920L240 960Q150 960 150 900Z', INK, 10, WHITE);
    s += P('M210 590Q236 760 210 930', INK, 9) + rect(196, 600, 30, 320, PALE, INK, 6, 12);
    for (let i = 0; i < 6; i++) { const x = 300 + i * 36, h = 140 - i * 14; s += rect(x, 760 - h, 16, 2 * h, METAL, INK, 4, 4); }
    s += P('M540 690Q600 660 640 700L640 820Q600 860 540 830Z', INK, 6, '#F3D9B0');
    for (let i = 0; i < 6; i++) { const x = 690 + i * 38, h = 90 + i * 14; s += rect(x, 760 - h, 18, 2 * h, METAL, INK, 4, 4); }
    s += P('M210 760L920 760', INK, 10);
    return s;
  }
  const SPOT = [665, 712];

  /* ---------------- oil pipe ---------------- */
  // side cutaway, axis y = cy, x from x0 to x1; the bore is offset downwards in the thin zone [z0, z1]
  function pipe(t, { x0 = 120, x1 = 720, cy = 700, ro = 110, ri = 72, z0 = 340, z1 = 540, thin = 0, crack = 0, flow = 1 } = {}) {
    const off = (x) => { if (x <= z0 - 30 || x >= z1 + 30) return 0; if (x < z0) return (x - z0 + 30) / 30; if (x > z1) return (z1 + 30 - x) / 30; return 1; };
    const bot = []; for (let i = 0; i <= 60; i++) { const x = mix(x0, x1, i / 60); bot.push([x, cy + ri + (ro - ri - 10) * off(x)]); }
    let s = rect(x0, cy - ro, x1 - x0, 2 * ro, METAL, INK, 9, 0);
    for (let x = x0 + 30; x < x1; x += 46) s += P(`M${x} ${cy - ro + 6}L${x + 26} ${cy - ri - 6}`, '#C2BBB1', 4);
    const id = nid('oil');
    s += `<path d="M${x0} ${cy - ri}L${x1} ${cy - ri}L${x1} ${cy + ri}${pts(bot.slice().reverse()).replace('M', 'L')}Z" fill="${OIL}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`;
    s += `<defs><clipPath id="${id}"><path d="M${x0} ${cy - ri}L${x1} ${cy - ri}L${x1} ${cy + ri}${pts(bot.slice().reverse()).replace('M', 'L')}Z"/></clipPath></defs><g clip-path="url(#${id})">`;
    for (let i = 0; i < 9; i++) { const x = x0 + ((i * 90 + t * 160 * flow) % (x1 - x0 + 90)) - 45; s += P(`M${r2(x)} ${cy - 20 + 22 * (i % 2)}l40 0`, '#B9842C', 7); }
    s += '</g>';
    s += P(`M${x0} ${cy - ro}L${x0} ${cy + ro}M${x1} ${cy - ro}L${x1} ${cy + ro}`, INK, 9);
    if (thin > 0) { s += P(`M${z0} ${cy + ro + 4}L${z1} ${cy + ro + 4}`, RED, 10, 'none', `opacity="${r2(thin)}"`); s += P(`M${z0 + 6} ${cy + ro - 9}L${z1 - 6} ${cy + ro - 9}`, RED, 5, 'none', `opacity="${r2(thin)}"`); }
    if (crack > 0) { const cx = (z0 + z1) / 2; s += drawPoly([[cx - 40, cy + ro + 2], [cx - 22, cy + ro - 6], [cx - 6, cy + ro + 1], [cx + 12, cy + ro - 7], [cx + 30, cy + ro + 2], [cx + 46, cy + ro - 4]], crack, RED, 7); }
    return s;
  }
  function ringSection(cx, cy, k, thin) { // pipe cross-section: bore offset → thin wall at the bottom
    const off = 26 * thin;
    return circle(cx, cy, 90 * k, METAL, INK, 8) + circle(cx, cy + off * k, 62 * k, OIL, INK, 6) +
      (thin > .3 ? P(pts(arc(cx, cy, 90 * k + 8, 50, 130, 16)), RED, 9, 'none', `opacity="${r2(thin)}"`) : '');
  }
  function flame(x, y, k, t, i) {
    const f = 1 + .14 * Math.sin(t * 18 + i * 2.1), w = 34 * k, h = 90 * k * f;
    return P(`M${r2(x - w)} ${r2(y)}Q${r2(x - w)} ${r2(y - h * .5)} ${r2(x)} ${r2(y - h)}Q${r2(x + w)} ${r2(y - h * .5)} ${r2(x + w)} ${r2(y)}Z`, INK, 4, ORANGE) +
      P(`M${r2(x - w * .5)} ${r2(y)}Q${r2(x - w * .5)} ${r2(y - h * .3)} ${r2(x)} ${r2(y - h * .6)}Q${r2(x + w * .5)} ${r2(y - h * .3)} ${r2(x + w * .5)} ${r2(y)}Z`, 'none', 0, FIRE2);
  }
  function person(x, feet, p, i) {
    if (p <= 0) return '';
    const a = lib.actor({ x, feetY: feet, s: .46, look: hash(i) - .5, mouth: 'smile' });
    return G(a.svg, { y: (1 - back(p)) * 60, o: clamp(p * 3) });
  }

  /* ---------------- scene ---------------- */
  function scene(t) {
    let s = '';
    // 0. hook: front view, engine No. 2 ringed; it bursts; "?"
    if (t < L[1] + .35) {
      const xo = exitOf(t, L[1]), tre = S('reventó'), ta = S('A380');
      const C = [540, 700], e2 = ENG2(...C);
      const sh = t > tre && t < tre + .5 ? 7 * Math.sin(t * 80) * (1 - lin(t, tre, tre + .5)) : 0;
      let g = bigFront(C[0], C[1]);
      g += drawPoly(arc(e2[0], e2[1], 84, -90, 270, 50), lin(t, -.3, .35), RED, 9, 'stroke-dasharray="20 12"');
      const br = lin(t, tre - .03, tre + .9);
      if (br > 0) {
        g += burst(e2[0], e2[1], tre, t, { n: 14, r0: 60, r1: 200, c: ORANGE, w: 9, dur: .55 });
        g += circle(e2[0], e2[1], 50 + 40 * out(br), FIRE2, ORANGE, 6).replace('/>', ` opacity="${r2(.9 * (1 - br))}"/>`);
        for (let i = 0; i < 5; i++) { const a = -150 + 70 * i + 20 * hash(i), d = 380 * out(br); g += G(P('M-20 -8L18 -14L24 6L-14 12Z', INK, 5, METAL), { x: e2[0] + Math.cos(a * Math.PI / 180) * d, y: e2[1] + Math.sin(a * Math.PI / 180) * d + 200 * br * br, r: 300 * br, o: 1 - lin(br, .6, 1) }); }
        for (let i = 0; i < 4; i++) { const u = lin(t, tre + .1 + i * .1, tre + 1.4 + i * .1); if (u > 0 && u < 1) g += circle(e2[0] - 40 * i + 60 * u, e2[1] + 30 - 160 * u, 26 + 40 * u, LIGHT, 'none', 0).replace('/>', ` opacity="${r2(.7 * (1 - u))}"/>`); }
      }
      const q = back(lin(t, ta - .2, ta + .1));
      if (q > .01) g += G(tx('?', 'title', 250, RED, 0, 90, 'middle'), { x: 880, y: 440, s: q * (1 + .04 * Math.sin((t - ta) * 9)), r: 6 * Math.sin((t - ta) * 5) });
      const enter = out(lin(t, 0, .3));
      s += G(g, { x: xo.x + sh, y: (1 - enter) * -20, o: xo.o });
    }
    // 1. 2010: the biggest airliner (beside a smaller jet) takes off from Singapore
    if (t > L[1] - .1 && t < L[2] + .35) {
      const en = enterOf(t, L[1]), xo = exitOf(t, L[2]);
      const t10 = S('2010'), tma = S('mayor'), tde = S('despega'), tsi = S('Singapur');
      const gy = 1040;
      let g = drawPoly([[60, gy], [1020, gy]], lin(t, L[1] - .1, L[1] + .3), LIGHT, 8);
      g += label('2010', 230, 450, lin(t, t10 - .05, t10 + .25), 110, RED, -3);
      // small jet for scale
      const sm = lin(t, tma - .15, tma + .2) * (1 - lin(t, tde, tde + .4));
      if (sm > 0) g += G(lib.plane(), { x: 870, y: gy, s: .55, o: sm });
      const roll = io(lin(t, tde - .1, tsi + .2)), up = inn(lin(t, tde + .25, L[2] + .3));
      const x = mix(400, 540, roll) + 700 * up, y = gy - 520 * up * up - 100 * up, r = -12 * clamp(up * 4);
      const grow = 1 + .06 * Math.sin(Math.PI * lin(t, tma - .05, tma + .5));
      g += G(bigSide(), { x, y, r, s: .8 * grow });
      if (up > 0 && up < 1) for (let i = 0; i < 3; i++) g += P(`M${r2(x - 400 - i * 36)} ${r2(y - 60 - i * 30)}L${r2(x - 520 - i * 50)} ${r2(y - 44 - i * 30)}`, LIGHT, 7, 'none', `opacity="${r2(.8 - i * .2)}"`);
      g += label('EL MAYOR', 380, 600, lin(t, tma - .05, tma + .2) * (1 - lin(t, tde + .2, tde + .5)), 66, RED, -2);
      g += pin(170, gy - 20, lin(t, tsi - .15, tsi + .15));
      g += label('SINGAPUR', 260, gy + 70, lin(t, tsi - .05, tsi + .2), 52, INK);
      s += G(g, { x: xo.x + en.x, o: xo.o * en.o });
    }
    // 2a. climbing; a clock sweeps four minutes
    const tun = S('un', 2);
    if (t > L[2] - .1 && t < tun + .35) {
      const en = out(lin(t, L[2] - .1, L[2] + .3)), xo = exitOf(t, tun), tmi = S('minutos');
      let g = '';
      for (let i = 0; i < 5; i++) { const ph = ((t - L[2]) * .4 + i / 5) % 1; g += cloud(mix(1150, -150, ph) + 120 * hash(i), mix(380, 1100, ph) + 80 * hash(i + 4), .9 + .4 * hash(i + 2), .9); }
      g += G(bigSide(), { x: 700, y: 900 + (1 - en) * 300, r: -12, s: .75 });
      const ck = back(lin(t, L[2] - .05, L[2] + .25));
      if (ck > 0) {
        const sw = io(lin(t, tmi - .1, tmi + .6));
        let c = circle(0, 0, 90, WHITE, INK, 9);
        if (sw > 0) c += `<path d="M0 0L0 -78A78 78 0 ${sw > .5 ? 1 : 0} 1 ${r2(78 * Math.sin(sw * Math.PI * 2 * .999))} ${r2(-78 * Math.cos(sw * Math.PI * 2 * .999))}Z" fill="${RED}" opacity=".85"/>`;
        c += P(`M0 0L${r2(60 * Math.sin(sw * Math.PI * 2))} ${r2(-60 * Math.cos(sw * Math.PI * 2))}`, INK, 8) + circle(0, 0, 9, INK, INK, 2);
        g += G(c, { x: 200, y: 470, s: ck });
        g += label('4 MIN', 200, 610, lin(t, tmi - .05, tmi + .2), 64, RED);
      }
      s += G(g, { x: xo.x, o: xo.o });
    }
    // 2b. a turbine disc turns, then bursts out of its casing
    if (t > tun - .1 && t < L[3] + .35) {
      const en = enterOf(t, tun), xo = exitOf(t, L[3]), tdi = S('disco'), ttu = S('turbina'), tre = S('revienta');
      const bu = lin(t, tre - .02, tre + .9), phi = 60 * t;
      let g = disc(540, 760, 230, phi, { burstU: bu, hl: lin(t, tdi - .05, tdi + .2) * (1 - lin(t, tre - .1, tre)) });
      g += burst(540, 760, tre, t, { n: 16, r0: 120, r1: 330, c: ORANGE, w: 10, dur: .5 });
      g += label('TURBINA', 540, 1130, lin(t, ttu - .05, ttu + .2), 60, INK);
      s += G(g, { x: xo.x + en.x, o: xo.o * en.o });
    }
    // 3. wing from above: hole, fuel tank, fuel leak, cables cut
    if (t > L[3] - .1 && t < L[4] + .35) {
      const en = enterOf(t, L[3]), xo = exitOf(t, L[4]);
      const tpe = S('perforan'), tal = S('ala'), tta = S('tanque'), tcb = S('combustible'), tco = S('cortan'), tca = S('cables');
      const hit = lin(t, tpe - .05, tpe + .05);
      let g = wingTop(t, { hole: out(hit), tank: lin(t, tta - .05, tta + .25), fuel: lin(t, tcb - .1, tcb + .3), tf: tcb, cut: out(lin(t, tco - .03, tco + .3)) });
      const fl = lin(t, L[3] + .1, tpe);
      if (fl < 1) { const x = mix(700, HOLE[0], fl), y = mix(leY(700) + 110, HOLE[1], fl); g += G(P('M-26 -10L22 -18L30 8L-18 16Z', INK, 6, METAL), { x, y, r: 400 * fl, o: lin(t, L[3] - .05, L[3] + .1) }); }
      g += burst(HOLE[0], HOLE[1], tpe, t, { n: 12, r0: 40, r1: 130, c: ORANGE });
      g += burst(HOLE[0], HOLE[1] + 30, tco, t, { n: 8, r0: 20, r1: 80, c: RED, w: 6 });
      g += label('ALA', 330, 900, lin(t, tal - .05, tal + .2), 72, INK);
      g += label('COMBUSTIBLE', 820, 1020, lin(t, tcb - .05, tcb + .2), 58, RED);
      g += label('CABLES', 560, 420, lin(t, tca - .1, tca + .15), 62, RED, -3);
      if (lin(t, tca - .1, tca + .15) > 0) g += arrow(600, 450, HOLE[0] - 30, HOLE[1] - 4, lin(t, tca - .05, tca + .25), RED, 8);
      s += G(g, { x: xo.x + en.x, o: xo.o * en.o });
    }
    // 4. re-hook: engine cutaway, a lens finds a tiny spot hidden under "?"
    if (t > L[4] - .1 && t < L[5] + .5) {
      const en = enterOf(t, L[4]), tcu = S('culpable'), tpe = S('pequeño'), tun = L[5];
      const pop = lin(t, tun - .05, tun + .25), gone = lin(t, tun + .1, tun + .45);
      let g = G(engineCut(), { o: 1 - gone });
      const lens = io(lin(t, L[4], tcu + .2)), lx = mix(260, SPOT[0], lens), ly = mix(900, SPOT[1], lens);
      g += G(circle(0, 0, 70, 'rgba(159,179,200,.25)', INK, 10) + P('M50 50L120 120', INK, 18), { x: lx, y: ly, o: (1 - gone) * lin(t, L[4] - .05, L[4] + .15) });
      const q = back(lin(t, tpe - .15, tpe + .15)), k = q * (1 + .06 * Math.sin(t * 9)) * mix(1, 1.6, out(pop));
      if (q > 0) g += G(circle(0, 0, 54, WHITE, RED, 10) + tx('?', 'title', 80, RED, 0, 28, 'middle'), { x: SPOT[0], y: SPOT[1], s: k, o: 1 - pop });
      g += drawPoly(arc(SPOT[0], SPOT[1], 24, -90, 270, 30), lin(t, tcu - .05, tcu + .2) * (1 - gone), RED, 6);
      g += burst(SPOT[0], SPOT[1], tun - .02, t, { n: 14, r0: 60, r1: 200 });
      s += G(g, { x: en.x, o: en.o });
    }
    // 5. payoff: the oil pipe with a wall thinner than it should be
    if (t > L[5] - .05 && t < L[6] + .35) {
      const xo = exitOf(t, L[6]), tub = S('tubito'), tac = S('aceite'), tfa = S('fabricado'), tpa = S('pared'), tfi = S('fina'), tdb = S('debido');
      const grow = out(lin(t, L[5] - .05, tub + .3));
      const thin = lin(t, tpa - .1, tpa + .3);
      let g = lib.about(pipe(t, { thin: thin * (.6 + .4 * Math.sin(t * 7) * (t > tfi ? 1 : 0)) }), SPOT[0], SPOT[1], { s: mix(.12, 1, grow), x: mix(0, 0, grow), o: clamp(grow * 3) });
      g += label('ACEITE', 300, 700, lin(t, tac - .05, tac + .2), 60, WHITE);
      // fabrication: a drill bit enters the bore off-centre
      const dr = lin(t, tfa - .1, tfa + .5) * (1 - lin(t, tpa - .2, tpa));
      if (dr > 0) g += G(rect(-260, -20, 260, 40, LIGHT, INK, 6, 6) + P('M0 -20L30 0L0 20Z', INK, 5, GRAY), { x: mix(120, 440, io(dr)), y: 720 + 10, o: clamp(dr * 4) });
      const sec = back(lin(t, tpa - .05, tpa + .3));
      if (sec > 0) g += G(ringSection(0, 0, 1, lin(t, tpa, tfi + .2)), { x: 240, y: 1000, s: sec });
      const ar = lin(t, tfi - .1, tfi + .2);
      if (ar > 0) g += arrow(440, 990, 440, 832, ar, RED, 10) + arrow(240, 1160, 240, 1104, ar, RED, 8);
      g += label('MUY FINA', 640, 1000, lin(t, tfi, tfi + .25), 62, RED, 3);
      g += burst(SPOT[0], SPOT[1], L[5], t, { n: 10, r0: 40, r1: 140, c: RED });
      s += G(g, { x: xo.x, o: xo.o });
    }
    // 6. chain: crack → oil fire → the disc comes loose, speeds up and bursts
    if (t > L[6] - .1 && t < L[7] + .35) {
      const en = enterOf(t, L[6]), xo = exitOf(t, L[7]);
      const tag = S('agrietó'), tac = S('aceite', 2), tar = S('ardió'), tdi = S('disco', 2), tsu = S('suelto'), tace = S('aceleró'), tre = S('reventar');
      let g = G(pipe(t, { thin: .7, crack: lin(t, tag - .05, tag + .3), flow: 1 }), { x: 292, y: 160, s: .55 });
      const PC = [292 + .55 * 440, 160 + .55 * 812];
      // oil drops and fire
      const dl = lin(t, tag + .1, tag + .4);
      if (dl > 0) for (let i = 0; i < 5; i++) { const ph = ((t - tag) * 1.6 + i / 5) % 1; const x = PC[0] - 30 + 60 * hash(i), y = PC[1] + 10 + 120 * ph; g += circle(x, y, 9, OIL, INK, 3).replace('/>', ` opacity="${r2(dl * (1 - ph))}"/>`); }
      const fi = out(lin(t, tar - .15, tar + .25)) * (1 - lin(t, tre + .2, tre + .5));
      if (fi > 0) for (let i = 0; i < 5; i++) g += flame(PC[0] - 110 + 55 * i, 690, fi * (.8 + .4 * hash(i)), t, i);
      // disc below
      const tA = tace, phi = t < tA ? 50 * t : 50 * t + 700 * Math.pow(t - tA, 2);
      const bu = lin(t, tre - .02, tre + .9);
      g += disc(540, 935, 170, phi, { burstU: bu, gap: lin(t, tsu - .1, tsu + .2), hl: lin(t, tdi - .05, tdi + .2) * (1 - lin(t, tsu, tsu + .2)), blur: lin(t, tace, tace + .4) * (1 - bu) });
      g += label('SUELTO', 850, 840, lin(t, tsu, tsu + .25) * (1 - lin(t, tre - .1, tre)), 60, RED, 4);
      g += burst(540, 935, tre, t, { n: 16, r0: 100, r1: 280, c: ORANGE, w: 10, dur: .5 });
      s += G(g, { x: xo.x + en.x, o: xo.o * en.o });
    }
    // 7–8. back to Singapore: landing, nobody on board hurt
    if (t > L[7] - .1) {
      const en = enterOf(t, L[7]), tvo = S('volvió'), tsi = S('Singapur', 2), tna = S('nadie'), the = S('herido'), tsg = S('Sigue');
      const gy = 1010;
      let g = drawPoly([[60, gy], [1020, gy]], 1, LIGHT, 8);
      for (let i = 0; i < 7; i++) g += P(`M${100 + i * 140} ${gy + 30}h70`, LIGHT, 8);
      const des = io(lin(t, L[7] - .1, tsi + .05)), roll = out(lin(t, tsi + .05, tna + .1));
      const x = mix(-200, 420, des) + 160 * roll, y = mix(gy - 420, gy, des), r = des < 1 ? mix(6, -2, des) : 0;
      g += G(bigSide(), { x, y, r, s: .85 });
      const td = lin(t, tsi, tsi + .5);
      if (td > 0 && td < 1) for (let i = 0; i < 3; i++) g += circle(x - 20 - 50 * td - 24 * i, gy - 12, 14 + 24 * td, LIGHT, 'none', 0).replace('/>', ` opacity="${r2(.8 * (1 - td))}"/>`);
      g += pin(900, 470, lin(t, tsi - .15, tsi + .15));
      g += label('SINGAPUR', 900, 520, lin(t, tsi - .05, tsi + .2), 52, INK);
      const people = [[150, 0], [270, .08], [390, .16], [510, .24], [630, .32]];
      for (const [px, d] of people) g += person(px, 1175, lin(t, tna + d - .1, tna + d + .15), px);
      g += check(650, 560, 190, lin(t, the - .05, the + .3));
      g += burst(650, 560, the, t, { n: 12, r0: 90, r1: 190 });
      for (const [sx, sy, d] of [[160, 450, 0], [440, 420, .15], [980, 700, .3], [820, 620, .45]]) { const k = lin(t, tsg - .2 + d, tsg + .1 + d); if (k > 0) g += star(sx, sy, 26 * back(k) * (1 + .2 * Math.sin((t - tsg - d) * 7))); }
      s += G(g, { x: en.x, o: en.o });
    }
    return s;
  }

  return {
    titles: [
      { time: 0, parts: [['¿POR QUÉ', 'ink'], ['REVENTÓ?', 'red']] },
      { at: '2010', offset: -.15, parts: [['CASO', 'ink'], ['REAL', 'red']] },
      { at: 'Cuatro', offset: -.15, parts: [['EN PLENO', 'ink'], ['VUELO', 'red']] },
      { at: 'Sus', offset: -.15, parts: [['DAÑOS', 'ink'], ['EN EL ALA', 'red']] },
      { at: 'Pero', offset: -.12, parts: [['ESPERA…', 'red']] },
      { at: 'tubito', offset: -.1, parts: [['UN', 'ink'], ['TUBITO', 'red']] },
      { at: 'pared', offset: -.1, parts: [['PARED', 'ink'], ['MUY FINA', 'red']] },
      { at: 'Se', offset: -.15, parts: [['FUGA Y', 'ink'], ['FUEGO', 'red']] },
      { at: 'nadie', offset: -.1, parts: [['A BORDO,', 'ink'], ['SIN HERIDOS', 'red']] },
      { at: 'Sigue', offset: -.1, parts: [['MAÑANA,', 'ink'], ['OTRO DATO', 'red']] }
    ],
    keys: ['reventó', '2010', 'mayor', 'Singapur', 'disco', 'revienta', 'perforan', 'combustible', 'cables', 'pequeño', 'tubito', 'fina', 'agrietó', 'ardió', 'suelto', 'reventar', 'nadie', 'herido'],
    punch: ['reventó', 'revienta', 'perforan', 'pequeño', 'tubito', 'fina', 'reventar', 'herido'],
    gestures: [
      { at: 'reventó', kind: 'wow' }, { at: 'perforan', kind: 'present' }, { at: 'Pero', kind: 'stop' },
      { at: 'tubito', kind: 'point' }, { at: 'aceleró', kind: 'up' }, { at: 'Sigue', kind: 'palms' }
    ],
    moves: [
      { at: 'tubito', offset: -.35, to: { x: 960, y: 1180, s: .66, pose: 'stand' } },
      { at: 'Se', offset: -.3, to: 'corner' }
    ],
    sfx: [
      { time: 0, sound: 'air-long', gain: -16 }, { time: .05, sound: 'whoosh-soft', gain: -15 },
      { at: 'reventó', offset: -.03, sound: 'hit', gain: -9 }, { at: 'reventó', offset: .06, sound: 'metal-hit', gain: -12 },
      { at: 'A380', offset: -.15, sound: 'pop', gain: -12 },
      { at: '2010', offset: -.1, sound: 'whoosh', gain: -14 }, { at: '2010', offset: .05, sound: 'pop2', gain: -14 },
      { at: 'mayor', sound: 'tick', gain: -15 }, { at: 'despega', sound: 'air-long', gain: -13 }, { at: 'Singapur', sound: 'tick2', gain: -15 },
      { at: 'Cuatro', offset: -.1, sound: 'whoosh-soft', gain: -15 }, { at: 'minutos', sound: 'tick', gain: -16 }, { at: 'minutos', offset: .3, sound: 'tick', gain: -16 },
      { at: 'un', n: 2, offset: -.1, sound: 'whoosh', gain: -15 }, { at: 'disco', sound: 'tick3', gain: -15 },
      { at: 'revienta', offset: -.03, sound: 'hit', gain: -9 }, { at: 'revienta', offset: .05, sound: 'crack', gain: -11 },
      { at: 'Sus', offset: -.1, sound: 'whoosh-short', gain: -15 }, { at: 'perforan', offset: -.03, sound: 'metal-hit', gain: -10 },
      { at: 'tanque', sound: 'tick2', gain: -15 }, { at: 'combustible', sound: 'splash', gain: -15 },
      { at: 'cortan', offset: -.02, sound: 'switch', gain: -12 }, { at: 'cortan', offset: .05, sound: 'crack', gain: -15 },
      { at: 'Pero', offset: -.12, sound: 'whoosh-drop', gain: -12 }, { at: 'culpable', sound: 'tick', gain: -14 }, { at: 'pequeño', offset: -.1, sound: 'pop', gain: -13 },
      { at: 'Un', n: 4, offset: -.05, sound: 'pop', gain: -9 }, { at: 'Un', n: 4, offset: .1, sound: 'sparkle', gain: -15 },
      { at: 'Un', n: 4, offset: .2, sound: 'step1', gain: -20 }, { at: 'tubito', offset: .2, sound: 'step2', gain: -20 },
      { at: 'aceite', sound: 'bubble', gain: -15 }, { at: 'fabricado', sound: 'metal-click', gain: -14 }, { at: 'pared', sound: 'tick2', gain: -14 },
      { at: 'fina', offset: -.05, sound: 'error', gain: -14 },
      { at: 'Se', offset: -.1, sound: 'whoosh', gain: -15 }, { at: 'agrietó', offset: -.03, sound: 'crack', gain: -11 },
      { at: 'ardió', offset: -.1, sound: 'air-short', gain: -12 }, { at: 'suelto', sound: 'metal-latch', gain: -12 },
      { at: 'aceleró', sound: 'air-long', gain: -13 }, { at: 'reventar', offset: -.03, sound: 'hit', gain: -9 }, { at: 'reventar', offset: .05, sound: 'metal-heavy', gain: -12 },
      { at: 'avión', n: 2, offset: -.3, sound: 'whoosh-soft', gain: -15 }, { at: 'Singapur', n: 2, offset: .05, sound: 'thud', gain: -14 },
      { at: 'nadie', sound: 'pop2', gain: -15 }, { at: 'herido', offset: -.03, sound: 'confirm', gain: -11 }, { at: 'Sigue', offset: .1, sound: 'sparkle', gain: -16 }
    ],
    tail: .7,
    scene
  };
};
