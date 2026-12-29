'use strict';
/* "Esta pala de hélice tiene corrosión. ¿Despega?" — corrosion pits on an aluminium propeller blade.
 * Relay: front view of a light plane, the propeller winds down; red ring on the pits of one blade,
 * ¿TÚ QUÉ DICES? → the plane shrinks to a corner, a magnifier shows the pits popping up as craters →
 * cross-section: the metal under tension, the force lines bunch under the pit (PUNTO DÉBIL), a crack starts →
 * the whole blade (side view): the crack grows across and the tip snaps off →
 * re-hook (NO A OJO): a big eye gets a red slash →
 * a technician holds a depth gauge on the pits, callout with the depth arrow; the limits bar DENTRO | FUERA
 * with a "?" marker and the propeller manual →
 * payoff 1/2: blade close-up, the file rubs the pits away, a shine (PULIR), a protective coat (PROTEGER),
 * then a light plane rolls and takes off, big check; El Técnico stands in the scene →
 * 2/2: front view again, a crack draws at the pits, red X, the bolts pop and the propeller comes off;
 * the cowl stays with a shine to the end. */
module.exports = ({ lib, words, tx }) => {
  const S = (q, n) => words.start(q, n), E = (q, n) => words.end(q, n);
  const { G, P, pts, circle, rect, lin, out, inn, io, back, clamp, mix, polar, drawPoly, arc, check, cross, star, burst, r2, hash, arrow, magnifier } = lib;
  const { INK, RED, WHITE, GRAY, LIGHT, DARK, SKY, SHADE, LINE, ORANGE } = lib;
  const METAL = '#DCD6CD', PIT = '#4E4943', CORR = '#F1EEE9', COAT = '#C3CCD6';
  const NL = 9, L = Array.from({ length: NL }, (_, i) => { const w = words.list.find(x => x.line === i); return w ? w.start : 0; });
  const exitOf = (t, a) => { const u = lin(t, a - .08, a + .3); return { x: -1100 * inn(u), o: 1 - u }; };
  const enterOf = (t, a) => { const u = out(lin(t, a - .1, a + .25)); return { x: 900 * (1 - u), o: u }; };
  const label = (text, x, y, p, size = 64, c = RED, r = 0) => p > 0 ? G(tx(text, 'title', size, c, 0, size * .36, 'middle'), { x, y, s: back(p), r }) : '';
  let uid = 0; const nid = p => p + (uid++ % 1000);

  /* ---------------- propeller, front view ---------------- */
  const R0 = 46, R1 = 400;
  const hw = r => { const u = clamp((r - R0) / (R1 - R0)); return u < .3 ? mix(15, 38, u / .3) : mix(38, 28, (u - .3) / .7); };
  const BLADE = (() => {
    const top = [], bot = [], rT = R1 - 26;
    for (let i = 0; i <= 20; i++) { const r = mix(R0, rT, i / 20); top.push([r, -hw(r)]); bot.push([r, hw(r) * .9]); }
    const h = hw(rT), mid = (-h + h * .9) / 2, rad = (h + h * .9) / 2, tip = [];
    for (let i = 1; i < 12; i++) { const a = -90 + 180 * i / 12; tip.push([rT + 26 * Math.cos(a * Math.PI / 180), mid + rad * Math.sin(a * Math.PI / 180)]); }
    return [...top, ...tip, ...bot.reverse()];
  })();
  const PITS_F = [[318, -12, 6], [336, 9, 5], [352, -5, 8], [364, 14, 5], [372, -17, 4], [386, 3, 5]];
  const CRACK_F = [[350, 24], [356, 12], [350, 2], [358, -10], [352, -22], [358, -30]];
  const pitDots = o => PITS_F.map(([x, y, r]) => circle(x, y, r + 5, CORR, 'none', 0) + circle(x, y, r, PIT, 'none', 0)).join('');
  const onBlade = (cx, cy, phi, p) => { const a = phi * Math.PI / 180; return [cx + p[0] * Math.cos(a) - p[1] * Math.sin(a), cy + p[0] * Math.sin(a) + p[1] * Math.cos(a)]; };
  function prop(cx, cy, phi, { pits = 1, crack = 0, bolts = 0, spin = 0 } = {}) {
    let s = '';
    for (let b = 0; b < 2; b++) {
      let g = P(pts(BLADE) + 'Z', INK, 7, METAL) + P(`M${R0 + 14} -4L${R1 - 50} -8`, '#EFEBE5', 6);
      if (b === 0 && pits > 0) g += G(pitDots(), { o: pits });
      if (b === 0 && crack > 0) g += drawPoly(CRACK_F, crack, RED, 6);
      s += `<g transform="translate(${r2(cx)} ${r2(cy)}) rotate(${r2(phi + b * 180)})">${g}</g>`;
    }
    s += circle(cx, cy, 52, WHITE, INK, 9) + circle(cx, cy, 16, LIGHT, INK, 5);
    if (bolts > 0) for (let i = 0; i < 6; i++) { const [x, y] = polar(cx, cy, 34, i * 60 + 30); s += circle(x, y, 6 * back(bolts), DARK, INK, 3); }
    return s;
  }
  function planeFront(cx, cy) { // hub at (cx, cy); the propeller is drawn separately
    let s = `<ellipse cx="${cx}" cy="${cy + 334}" rx="400" ry="16" fill="${SHADE}" opacity=".8"/>`;
    s += P(`M${cx - 215} ${cy - 186}L${cx + 215} ${cy - 186}`, INK, 16) + P(`M${cx - 215} ${cy - 186}L${cx + 215} ${cy - 186}`, WHITE, 6);
    s += P(`M${cx - 14} ${cy - 160}L${cx - 8} ${cy - 330}L${cx + 8} ${cy - 330}L${cx + 14} ${cy - 160}Z`, INK, 7, RED);
    for (const k of [-1, 1]) {
      s += P(`M${cx + k * 70} ${cy + 110}L${cx + k * 200} ${cy + 270}`, INK, 10) + rect(cx + k * 200 - 22, cy + 252, 44, 76, DARK, INK, 6, 18);
      s += P(`M${cx + k * 90} ${cy + 74}L${cx + k * 480} ${cy + 30}L${cx + k * 480} ${cy + 58}L${cx + k * 90} ${cy + 112}Z`, INK, 8, WHITE);
      s += P(`M${cx + k * 440} ${cy + 35}L${cx + k * 480} ${cy + 30}L${cx + k * 480} ${cy + 58}L${cx + k * 440} ${cy + 63}Z`, INK, 5, RED);
    }
    s += P(`M${cx} ${cy + 150}L${cx} ${cy + 270}`, INK, 10) + rect(cx - 18, cy + 262, 36, 64, DARK, INK, 6, 16);
    s += `<ellipse cx="${cx}" cy="${cy - 30}" rx="130" ry="176" fill="${WHITE}" stroke="${INK}" stroke-width="9"/>`;
    s += P(`M${cx - 98} ${cy - 112}Q${cx} ${cy - 176} ${cx + 98} ${cy - 112}L${cx + 82} ${cy - 76}Q${cx} ${cy - 118} ${cx - 82} ${cy - 76}Z`, INK, 6, SKY);
    s += circle(cx, cy, 100, '#F2EEE8', INK, 7);
    for (const k of [-1, 1]) s += `<ellipse cx="${cx + k * 52}" cy="${cy + 62}" rx="28" ry="15" fill="${DARK}" stroke="${INK}" stroke-width="5"/>`;
    return s;
  }
  const HUB = [540, 760], PHI = -32;

  /* ---------------- magnified surface ---------------- */
  const PITS_M = [[-130, -40, 32], [-20, -100, 20], [40, 16, 42], [150, -40, 24], [-70, 96, 24], [130, 100, 28], [-180, 54, 15]];
  function crater(x, y, r, deep) {
    if (r <= 1) return '';
    return `<ellipse cx="${r2(x)}" cy="${r2(y)}" rx="${r2(r * 1.4)}" ry="${r2(r * 1.15)}" fill="${CORR}" stroke="${LIGHT}" stroke-width="4"/>` +
      `<ellipse cx="${r2(x)}" cy="${r2(y + 2)}" rx="${r2(r * mix(.7, 1, deep))}" ry="${r2(r * mix(.55, .85, deep))}" fill="${PIT}"/>` +
      P(`M${r2(x - r * .7)} ${r2(y - r * .1)}Q${r2(x - r * .5)} ${r2(y - r * .75)} ${r2(x + r * .3)} ${r2(y - r * .8)}`, '#8C857C', 4);
  }
  function surface(t, tp, deep) {
    let s = rect(-320, -320, 640, 640, METAL, 'none', 0, 0);
    for (let i = 0; i < 10; i++) s += P(`M-320 ${-290 + i * 64}L320 ${-280 + i * 64}`, '#E7E2DA', 5);
    s += `<ellipse cx="0" cy="10" rx="230" ry="170" fill="${CORR}" opacity=".75"/>`;
    PITS_M.forEach(([x, y, r], i) => { const p = back(lin(t, tp + i * .07, tp + i * .07 + .25)); s += crater(x, y, r * p, deep); });
    return s;
  }

  /* ---------------- cross-section with force lines ---------------- */
  const SEC = { x0: 170, x1: 910, y0: 640, y1: 880, px: 540, pw: 130, pd: 84 };
  function section(t, { weak = 0, crack = 0, pull = 0 } = {}) {
    const { x0, x1, y0, y1, px, pw, pd } = SEC, q = pd / .75;
    const top = `M${x0} ${y0}L${px - pw / 2} ${y0}C${px - pw / 2 + 10} ${y0 + q} ${px + pw / 2 - 10} ${y0 + q} ${px + pw / 2} ${y0}L${x1} ${y0}L${x1} ${y1}L${x0} ${y1}Z`;
    let s = `<path d="${top}" fill="${METAL}" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>`;
    s += P(`M${px - pw / 2 + 6} ${y0 + 4}C${px - pw / 2 + 14} ${y0 + q * .9} ${px + pw / 2 - 14} ${y0 + q * .9} ${px + pw / 2 - 6} ${y0 + 4}`, PIT, 8);
    [[y0 + 34, 64], [y0 + 76, 44], [y0 + 130, 20], [y0 + 190, 6]].forEach(([y, b], i) => {
      const ps = []; for (let k = 0; k <= 60; k++) { const x = mix(x0 + 20, x1 - 20, k / 60); ps.push([x, y + b * Math.exp(-Math.pow((x - px) / 80, 2))]); }
      s += P(pts(ps), i < 2 ? mix(0, 1, weak) > .5 ? RED : GRAY : GRAY, 5, 'none', `opacity="${r2(i < 2 ? mix(.6, 1, weak) : .6)}" stroke-dasharray="16 10"`);
    });
    if (weak > 0) s += circle(px, y0 + pd + 6, 24 + 10 * Math.sin(t * 9) * weak, 'none', RED, 6).replace('/>', ` opacity="${r2(.8 * weak)}"/>`);
    if (pull > 0) s += arrow(x0 - 10, (y0 + y1) / 2, x0 - 10 - 100 * pull, (y0 + y1) / 2, pull, INK, 10) + arrow(x1 + 10, (y0 + y1) / 2, x1 + 10 + 100 * pull, (y0 + y1) / 2, pull, INK, 10);
    if (crack > 0) s += drawPoly([[px, y0 + pd + 2], [px + 12, y0 + pd + 26], [px - 4, y0 + pd + 50], [px + 14, y0 + pd + 78], [px + 2, y0 + pd + 104], [px + 12, y0 + pd + 128]], crack, RED, 9);
    return s;
  }

  /* ---------------- propeller blade, side view (root left, tip right) ---------------- */
  function bladeSideOutline(b) {
    const xs = b.x0 + 60, top = [], bot = [];
    const hh = x => { const u = clamp((x - xs) / (b.x1 - xs)); return b.H * (u < .35 ? mix(.55, 1, u / .35) : mix(1, .72, (u - .35) / .65)); };
    for (let i = 0; i <= 24; i++) { const x = mix(xs, b.x1 - 40, i / 24); top.push([x, b.yc - hh(x)]); bot.push([x, b.yc + hh(x) * .8]); }
    const h = hh(b.x1 - 40), mid = b.yc + (-h + h * .8) / 2, rad = (h + h * .8) / 2, tip = [];
    for (let i = 1; i < 12; i++) { const a = -90 + 180 * i / 12; tip.push([b.x1 - 40 + 40 * Math.cos(a * Math.PI / 180), mid + rad * Math.sin(a * Math.PI / 180)]); }
    return { ps: [[xs, b.yc - b.H * .32], ...top, ...tip, ...bot.reverse(), [xs, b.yc + b.H * .32]], hh };
  }
  function bladeSide(b, { pits = 1, coat = 0, shine = -1, fade = 0 } = {}) {
    const { ps } = bladeSideOutline(b), id = nid('pb');
    let s = rect(b.x0 - 70, b.yc - b.H * .62, 70, b.H * 1.24, SHADE, INK, 8, 8) + rect(b.x0, b.yc - b.H * .32, 64, b.H * .64, METAL, INK, 7, 4);
    s += `<defs><clipPath id="${id}"><path d="${pts(ps)}Z"/></clipPath></defs>`;
    s += P(pts(ps) + 'Z', INK, 8, METAL) + `<g clip-path="url(#${id})">`;
    s += P(`M${b.x0 + 80} ${b.yc - b.H * .25}L${b.x1 - 60} ${b.yc - b.H * .3}`, '#EFEBE5', 8);
    if (pits > 0) s += G(b.pits.map(([x, y, r]) => circle(x, y, r * 1.5, CORR, 'none', 0) + circle(x, y, r, PIT, 'none', 0)).join(''), { o: pits * (1 - fade) });
    if (coat > 0) s += rect(b.x0 + 40, b.yc - b.H * 1.3, (b.x1 - b.x0) * coat, b.H * 2.6, COAT, 'none', 0, 0).replace('/>', ' opacity=".9"/>');
    if (shine >= 0 && shine <= 1) { const x = mix(b.x0 - 150, b.x1 + 150, shine); s += `<path d="M${r2(x)} ${b.yc + 200}L${r2(x + 70)} ${b.yc + 200}L${r2(x + 160)} ${b.yc - 200}L${r2(x + 90)} ${b.yc - 200}Z" fill="#FFFFFF" opacity=".85"/>`; }
    s += '</g>' + P(pts(ps) + 'Z', INK, 8);
    return s;
  }
  // the blade split at a crack: left part fixed, right part (tip) transformed
  function bladeBreak(b, xc, crack, tipT) {
    const id1 = nid('bk'), id2 = nid('bk');
    const body = bladeSide(b, { pits: 1 });
    const { hh } = bladeSideOutline(b), h = hh(xc);
    const cps = [[xc, b.yc + h * .8], [xc + 10, b.yc + h * .45], [xc - 6, b.yc + h * .1], [xc + 9, b.yc - h * .3], [xc - 4, b.yc - h * .7], [xc + 4, b.yc - h]];
    let s = `<defs><clipPath id="${id1}"><rect x="0" y="0" width="${xc}" height="1920"/></clipPath><clipPath id="${id2}"><rect x="${xc}" y="0" width="1080" height="1920"/></clipPath></defs>`;
    s += `<g clip-path="url(#${id1})">${body}</g>`;
    s += `<g transform="${tipT}"><g clip-path="url(#${id2})">${body}</g></g>`;
    s += drawPoly(cps, crack, RED, 8);
    return { svg: s, start: cps[0] };
  }

  /* ---------------- tools, eye, book, light plane ---------------- */
  function eye(t, slash) {
    const look = 26 * Math.sin(t * 3.1);
    let s = P('M-230 0 Q0 -170 230 0 Q0 170 -230 0 Z', INK, 12, WHITE) + circle(look, 0, 70, SKY, INK, 9) + circle(look, 0, 30, INK, INK, 2) + circle(look - 16, -18, 10, WHITE, 'none', 0);
    s += drawPoly([[-240, 150], [240, -150]], slash, RED, 26);
    return s;
  }
  function lightPlane(spin) { // nose right, origin = main wheel contact
    let s = P('M-196 -94L-232 -166L-204 -166L-158 -100Z', INK, 7, RED);
    s += rect(-236, -104, 90, 16, WHITE, INK, 6, 6);
    s += P('M-212 -94Q-120 -126 40 -124L120 -120Q162 -118 178 -96Q186 -82 178 -70Q160 -54 120 -54L-60 -56Q-170 -64 -212 -84Z', INK, 8, WHITE);
    s += P('M16 -122L54 -148L112 -146L134 -120Z', INK, 6, SKY);
    s += rect(-70, -74, 190, 18, '#E7E1D8', INK, 6, 8);
    s += P('M0 -56L0 -14', INK, 7) + circle(0, 0, 14, DARK, INK, 5) + P('M150 -58L150 -12', INK, 6) + circle(150, 0, 11, DARK, INK, 4);
    s += P('M180 -96Q206 -84 180 -70Z', INK, 5, WHITE);
    s += `<ellipse cx="198" cy="-83" rx="9" ry="74" fill="none" stroke="${GRAY}" stroke-width="4" opacity=".6"/>`;
    s += P(`M198 ${r2(-83 - 72 * Math.cos(spin))}L198 ${r2(-83 + 72 * Math.cos(spin))}`, INK, 8);
    return s;
  }

  /* ---------------- scene ---------------- */
  const B5 = { x0: 150, x1: 940, yc: 600, H: 70, pits: [[742, 588, 6], [758, 600, 5], [770, 584, 7], [784, 606, 4], [796, 592, 5]] };
  const PIT5 = [770, 594];
  const B3 = { x0: 140, x1: 960, yc: 740, H: 88, pits: [[742, 728, 6], [760, 744, 5], [774, 722, 8], [790, 748, 4], [804, 732, 5]] };
  const B6 = { x0: -300, x1: 720, yc: 530, H: 120, pits: [[410, 498, 14], [452, 540, 11], [488, 486, 16], [528, 536, 10], [562, 504, 12], [380, 550, 9]] };

  function scene(t) {
    let s = '';
    // 0–1. hook: front view, the propeller winds down; then it shrinks to a corner and the magnifier shows the pits
    if (t < L[2] + .35) {
      const xo = exitOf(t, L[2]);
      const stopU = lin(t, 0, L[0] + 1.6), phi = PHI - 40 * Math.pow(1 - stopU, 2);
      const tco = S('corrosión'), tmi = S('Mira'), tce = S('cerca');
      const shrink = io(lin(t, tmi - .1, tce + .15)), k = mix(1, .36, shrink);
      const X = mix(0, 210 - k * HUB[0], shrink), Y = mix(0, 520 - k * HUB[1], shrink);
      const ring = lin(t, -.25, .45), pulse = t > tco ? .5 + .5 * Math.sin((t - tco) * 8) : 0;
      let g = planeFront(HUB[0], HUB[1]) + prop(HUB[0], HUB[1], phi, { pits: 1 });
      const pc = onBlade(HUB[0], HUB[1], phi, [352, 0]);
      g += drawPoly(arc(pc[0], pc[1], 74, -90, 270, 56), ring, RED, 9, 'stroke-dasharray="22 12"');
      if (pulse > 0) g += circle(pc[0], pc[1], 74 + 8 * pulse, 'none', RED, 5).replace('/>', ` opacity="${r2(.5 * pulse * (1 - shrink))}"/>`);
      const enter = out(lin(t, 0, .3));
      s += G(`<g transform="translate(${r2(X)} ${r2(Y)}) scale(${r2(k)})">${g}</g>`, { x: xo.x, y: (1 - enter) * -30, o: xo.o });
      // ¿TÚ QUÉ DICES? until line 2
      const ask = back(lin(t, .05, .4)) * (1 - lin(t, L[1] - .15, L[1] + .1));
      if (ask > 0) s += G(tx('¿TÚ QUÉ DICES?', 'title', 60, RED, 0, 0, 'middle') + arrow(0, 22, 0, 112, lin(t, .3, .7), RED, 9), { x: 280, y: 410, s: ask });
      // magnifier with the pits
      const mp = lin(t, tce, tce + .3);
      if (mp > 0) {
        const pcs = [X + k * pc[0], Y + k * pc[1]], tcr = S('cráteres'), tal = S('aluminio');
        const inner = surface(t, S('picaduras') - .12, io(lin(t, tcr - .1, tcr + .4)));
        let m = magnifier(640, 800, 290, inner, mp, pcs);
        m += label('PICADURAS', 640, 450, lin(t, S('picaduras') + .05, S('picaduras') + .3), 70, RED, -2);
        m += label('ALUMINIO', 640, 1140, lin(t, tal - .05, tal + .2), 54, GRAY);
        s += G(m, { x: xo.x, o: xo.o });
      }
    }
    // 2. cross-section: force lines bunch under the pit; a crack starts
    if (t > L[2] - .1 && t < L[3] + .35) {
      const xo = exitOf(t, L[3]), en = enterOf(t, L[2]);
      const tpu = S('punto'), tde = S('débil'), tgr = S('grieta');
      let g = section(t, { weak: lin(t, tde - .1, tde + .3), crack: lin(t, tgr - .05, tgr + .4), pull: out(lin(t, L[2] + .1, L[2] + .5)) });
      g += label('PUNTO DÉBIL', 540, 520, lin(t, tde - .05, tde + .2), 76, RED, -2);
      g += burst(SEC.px, SEC.y0 + SEC.pd + 4, tgr, t, { n: 10, r0: 30, r1: 100 });
      g += label('GRIETA', 760, 980, lin(t, tgr + .1, tgr + .35), 66, RED, 3);
      s += G(g, { x: xo.x + en.x, o: xo.o * en.o });
    }
    // 3. the whole blade: the crack grows and the tip snaps off
    if (t > L[3] - .1 && t < L[4] + .35) {
      const xo = exitOf(t, L[4]), en = enterOf(t, L[3]);
      const tcr = S('crecer'), tro = S('romper');
      const crack = mix(.18, .98, io(lin(t, tcr - .1, tro - .05)));
      const br = lin(t, tro - .02, tro + .8), vib = t > tcr && t < tro ? 3 * Math.sin(t * 60) : 0;
      const tipT = `translate(${r2(150 * out(br))} ${r2(-220 * out(br) + 700 * br * br)}) rotate(${r2(55 * br)} 870 740)`;
      const bb = bladeBreak(B3, 778, crack, tipT);
      let g = G(bb.svg, { y: vib });
      g += burst(778, 740, tro, t, { n: 12, r0: 40, r1: 150 });
      s += G(g, { x: xo.x + en.x, o: xo.o * en.o });
    }
    // 4. re-hook: not by eye
    if (t > L[4] - .1 && t < L[5] + .35) {
      const xo = exitOf(t, L[5]), p = back(lin(t, L[4] - .05, L[4] + .3)), tno = S('no'), toj = S('ojo');
      const sl = lin(t, tno - .05, tno + .25);
      let g = G(eye(t, sl), { x: 540, y: 740, s: p * (1 + .05 * Math.sin((t - L[4]) * 6)) });
      g += burst(540, 740, tno, t, { n: 12, r0: 220, r1: 320 });
      g += label('A OJO', 540, 1020, lin(t, toj - .1, toj + .15), 90, RED, -3);
      s += G(g, { x: xo.x, o: xo.o });
    }
    // 5. measure the depth; compare with the manual (limits bar with a "?" marker)
    if (t > L[5] - .1 && t < S('límites') + .35) {
      const xo = exitOf(t, S('límites')), en = enterOf(t, L[5]);
      const tmi = S('Mide'), tpr = S('profundidad'), tco = S('compara'), tma = S('manual'), the = S('hélice', 2);
      let g = bladeSide(B5);
      // technician with a depth gauge
      const walk = out(lin(t, L[5] - .05, L[5] + .5)), leave = inn(lin(t, tco + .05, tco + .6));
      const ax = mix(1240, 880, walk) + 420 * leave, feet = 1150, sc = 1.15;
      const contact = io(lin(t, tmi - .1, tmi + .25)) * (1 - lin(t, tco, tco + .2));
      const grip = [PIT5[0], PIT5[1] + 36 + 92];
      const rest = [ax - 60, feet - 158 * sc + 40];
      const hand = [mix(rest[0], grip[0], contact), mix(rest[1], grip[1], contact)];
      const a = lib.actor({ x: ax, feetY: feet, s: sc, hand, walk: 1 - lin(t, L[5] + .35, L[5] + .5) + leave, step: (t - L[5]) * 11, look: -.8, mouth: t > tpr ? 'o' : 'smile', bend: -1 });
      g += a.svg + G(lib.gauge(), { x: a.hand[0], y: a.hand[1] - 92, r: mix(-20, 0, contact) });
      // callout: the depth
      const cp = lin(t, tpr - .1, tpr + .2) * (1 - lin(t, tco + .1, tco + .4));
      if (cp > 0) {
        const dp = lin(t, tpr + .1, tpr + .6);
        let inner = rect(-200, -30, 400, 260, METAL, INK, 8, 0) + `<path d="M-60 -30C-50 70 50 70 60 -30Z" fill="${PAPER_BG}" stroke="${INK}" stroke-width="8"/>`;
        inner += drawPoly([[-170, -30], [170, -30]], dp, RED, 5, 'stroke-dasharray="10 9"') + drawPoly([[0, -30], [0, 44]], dp, RED, 8);
        if (dp > .7) inner += P('M-14 -14L0 -32L14 -14M-14 28L0 46L14 28', RED, 7);
        g += magnifier(300, 930, 150, G(inner, { y: -40 }), cp, PIT5);
      }
      // limits bar + manual
      const bp = out(lin(t, tco - .05, tco + .4));
      if (bp > 0) {
        g += lib.limitsBar(tx, 150, 650, 790, ['DENTRO', 'FUERA'], bp, { colors: [WHITE, RED], hatch: [false, false], labelP: lin(t, tco + .1, tco + .5), labelColors: [INK, RED] });
        const mx = 400 + 150 * Math.sin((t - tco) * 4.2);
        g += G(P('M0 -6L-22 30L22 30Z', INK, 5, RED) + circle(0, 76, 36, WHITE, RED, 7) + tx('?', 'title', 52, RED, 0, 94, 'middle'), { x: mx, y: 820, o: lin(t, tco + .2, tco + .4) });
      }
      const bk = back(lin(t, tma - .12, tma + .2));
      if (bk > 0) g += G(lib.bookCover(tx, 'MANUAL', 'DE LA HÉLICE'), { x: 830, y: 920, s: .46 * bk, r: -4 });
      if (the > 0) g += G(drawPoly(arc(830, 920, 170, -90, 270, 50), lin(t, the - .05, the + .3), RED, 8), { o: 1 - lin(t, the + .6, the + .9) });
      s += G(g, { x: xo.x + en.x, o: xo.o * en.o });
    }
    // 6. payoff 1/2: file, polish, protect … the plane takes off
    const tl2 = S('límites', 2);
    if (t > S('límites') - .1 && t < tl2 + .35) {
      const xo = exitOf(t, tl2), en = enterOf(t, S('límites'));
      const tli = S('lima'), tpu = S('pule'), tpr = S('protege'), tde = S('despega', 2);
      const fade = io(lin(t, tli, tpu));
      const coat = io(lin(t, tpr - .05, tpr + .55));
      let blade = bladeSide(B6, { pits: 1, fade, coat, shine: lin(t, tpu - .05, tpu + .55) });
      // the file rubs the pits away
      const fin = out(lin(t, tli - .25, tli + .05)), fout = lin(t, tpu - .1, tpu + .2);
      if (fin > 0 && fout < 1) {
        const rub = t > tli && t < tpu ? Math.sin((t - tli) * 2 * Math.PI * 2.4) : 0;
        blade += G(lib.fileTool(), { x: mix(1100, 500, fin) + 70 * rub + 600 * inn(fout), y: 518, o: 1 - fout });
        if (rub !== 0) for (let i = 0; i < 6; i++) { const ph = ((t - tli) * 2.6 + hash(i)) % 1; blade += circle(500 + 60 * rub + 140 * (hash(i + 3) - .5), 560 + 120 * ph, 5, GRAY, 'none', 0).replace('/>', ` opacity="${r2(1 - ph)}"/>`); }
      }
      // tags
      const tags = [['LIMAR', 150, tli], ['PULIR', 360, tpu], ['PROTEGER', 580, tpr]];
      let tg = ''; for (const [w, x, a] of tags) tg += label(w, x, 680, lin(t, a - .05, a + .2), 54, INK);
      blade += G(tg, { o: 1 - lin(t, tde - .2, tde + .1) });
      const shrink = io(lin(t, tde - .3, tde + .2));
      let g = G(blade, { o: mix(1, .55, shrink) });
      // the light plane rolls and takes off (nose left)
      const roll = out(lin(t, tde - .3, tde + .1)), up = inn(lin(t, tde, tde + 1.3));
      if (roll > 0) {
        const x = mix(600, 440, roll) - 900 * up, y = 1060 - 600 * up * up - 240 * up, r = 13 * clamp(up * 4);
        g += `<g transform="translate(${r2(x)} ${r2(y)}) rotate(${r2(r)}) scale(-1.1 1.1)">${lightPlane(t * 30)}</g>`;
        if (up > 0 && up < 1) for (let i = 0; i < 3; i++) g += P(`M${r2(x + 260 + i * 34)} ${r2(y - 60 - i * 24)}L${r2(x + 380 + i * 46)} ${r2(y - 44 - i * 24 + 30 * up)}`, LIGHT, 7, 'none', `opacity="${r2(.8 - i * .2)}"`);
      }
      g += check(420, 820, 170, lin(t, tde + .05, tde + .35));
      g += burst(420, 820, tde + .05, t, { n: 12, r0: 80, r1: 170 });
      for (const [x, y, d] of [[260, 760, 0], [600, 760, .1], [560, 930, .2], [250, 940, .3]]) { const k = lin(t, tde + .1 + d, tde + .4 + d); if (k > 0) g += star(x, y, 24 * back(k) * (1 + .2 * Math.sin((t - tde - d) * 7)), 1 - lin(t, tl2 - .1, tl2 + .2)); }
      s += G(g, { x: xo.x + en.x, o: xo.o * en.o });
    }
    // 7–8. 2/2: crack → no take-off → the propeller comes off; the cowl stays
    if (t > tl2 - .1) {
      const en = enterOf(t, tl2);
      const tgr = S('grieta', 3), tno = S('No', 2), the = S('hélice', 3), tds = S('desmonta'), tsi = S('Sigue');
      const off = lin(t, tds - .05, tds + .8);
      let g = planeFront(HUB[0], HUB[1]);
      const pc = onBlade(HUB[0], HUB[1], PHI, [352, 0]);
      const pr = prop(HUB[0], HUB[1], PHI, { crack: lin(t, tgr - .05, tgr + .35), bolts: lin(t, the - .1, the + .2) * (1 - lin(t, tds - .05, tds + .1)) });
      const so = io(off); g += lib.about(pr, HUB[0], HUB[1], { s: mix(1, .3, so), r: 32 * so, x: 360 * so, y: 340 * so - 160 * Math.sin(Math.PI * off) });
      if (off > 0 && off < .5) for (let i = 0; i < 6; i++) { const [bx, by] = polar(HUB[0], HUB[1], 34, i * 60 + 30), u = off * 2; g += circle(bx + (bx - HUB[0]) * 4 * u, by + (by - HUB[1]) * 4 * u + 200 * u * u, 6, DARK, INK, 3).replace('/>', ` opacity="${r2(1 - u)}"/>`); }
      g += burst(pc[0], pc[1], tgr, t, { n: 10, r0: 40, r1: 120 });
      g += G(drawPoly(arc(pc[0], pc[1], 70, -90, 270, 50), lin(t, tgr - .05, tgr + .25), RED, 9), { o: 1 - lin(t, tds - .1, tds + .1) });
      const xs = lin(t, tno - .04, tno + .3), pulse = t > tsi ? 1 + .05 * Math.sin((t - tsi) * 6) : 1;
      if (xs > 0) g += G(cross(0, 0, 180, xs), { x: 220, y: 450, s: pulse * mix(1.4, 1, out(xs)) });
      const sh = lin(t, tsi + .1, tsi + 1.1);
      if (sh > 0 && sh < 1) { const x = mix(300, 800, sh); g += `<path d="M${r2(x)} 920L${r2(x + 50)} 920L${r2(x + 130)} 600L${r2(x + 80)} 600Z" fill="#FFFFFF" opacity=".7"/>`; }
      s += G(g, { x: en.x, o: en.o });
    }
    return s;
  }
  const PAPER_BG = '#EBE7E1';

  return {
    titles: [
      { time: 0, parts: [['¿DESPEGA', 'ink'], ['ASÍ?', 'red']] },
      { at: 'Mira', offset: -.12, parts: [['MIRA DE', 'ink'], ['CERCA', 'red']] },
      { at: 'Cada', offset: -.12, parts: [['PUNTO', 'ink'], ['DÉBIL', 'red']] },
      { at: 'esa', offset: -.15, parts: [['RIESGO:', 'ink'], ['ROTURA', 'red']] },
      { at: 'Pero', offset: -.12, parts: [['NO A', 'ink'], ['OJO', 'red']] },
      { at: 'Mide', offset: -.12, parts: [['MEDIR Y', 'ink'], ['COMPARAR', 'red']] },
      { at: 'límites', offset: -.15, parts: [['DENTRO DE', 'ink'], ['LÍMITES', 'red']] },
      { at: 'despega', n: 2, offset: -.05, parts: [['¡DESPEGA!', 'red']] },
      { at: 'límites', n: 2, offset: -.15, parts: [['FUERA DE', 'ink'], ['LÍMITES', 'red']] },
      { at: 'No', n: 2, offset: -.05, parts: [['NO', 'red'], ['DESPEGA', 'ink']] },
      { at: 'Sigue', offset: -.1, parts: [['MAÑANA,', 'ink'], ['OTRO DATO', 'red']] }
    ],
    keys: ['corrosión', 'Despega', 'picaduras', 'débil', 'grieta', 'romper', 'ojo', 'profundidad', 'manual', { at: 'lima' }, { at: 'despega', n: 2 }, { at: 'grieta', n: 3 }, 'desmonta'],
    punch: ['corrosión', 'picaduras', 'romper', 'ojo', 'profundidad', { at: 'despega', n: 2 }, { at: 'No', n: 2 }, 'desmonta'],
    gestures: [
      { at: 'Despega', kind: 'palms' }, { at: 'cerca', kind: 'point' }, { at: 'romper', kind: 'wow' },
      { at: 'no', kind: 'stop' }, { at: 'despega', n: 2, kind: 'up' }, { at: 'Sigue', kind: 'palms' }
    ],
    counter: [{ at: 'límites', offset: -.05, label: '1/2' }, { at: 'límites', n: 2, offset: -.05, label: '2/2' }],
    moves: [
      { at: 'límites', offset: -.3, to: { x: 930, y: 1180, s: .66, pose: 'stand' } },
      { at: 'límites', n: 2, offset: -.25, to: 'corner' }
    ],
    sfx: [
      { time: 0, sound: 'air-long', gain: -17 }, { time: .05, sound: 'whoosh-soft', gain: -15 },
      { at: 'corrosión', offset: -.05, sound: 'tick', gain: -14 }, { at: 'Despega', offset: .1, sound: 'pop', gain: -13 },
      { at: 'Mira', offset: -.05, sound: 'whoosh-short', gain: -15 }, { at: 'cerca', offset: .05, sound: 'pop2', gain: -13 },
      { at: 'picaduras', offset: -.1, sound: 'bubble', gain: -15 }, { at: 'cráteres', sound: 'tick2', gain: -16 }, { at: 'aluminio', sound: 'tick', gain: -17 },
      { at: 'Cada', offset: -.1, sound: 'whoosh', gain: -15 }, { at: 'débil', offset: -.05, sound: 'tick3', gain: -14 },
      { at: 'grieta', offset: -.03, sound: 'crack', gain: -12 },
      { at: 'esa', offset: -.15, sound: 'whoosh-soft', gain: -15 }, { at: 'crecer', sound: 'crack', gain: -16 },
      { at: 'romper', offset: -.02, sound: 'crack', gain: -10 }, { at: 'romper', offset: .08, sound: 'metal-hit', gain: -12 },
      { at: 'Pero', offset: -.12, sound: 'whoosh-drop', gain: -12 }, { at: 'no', sound: 'error', gain: -15 },
      { at: 'Mide', offset: -.1, sound: 'step1', gain: -20 }, { at: 'Mide', offset: .15, sound: 'step2', gain: -20 }, { at: 'Mide', offset: .25, sound: 'metal-click', gain: -13 },
      { at: 'profundidad', sound: 'pop2', gain: -14 }, { at: 'compara', sound: 'tick', gain: -15 },
      { at: 'manual', offset: -.1, sound: 'book-place', gain: -12 },
      { at: 'límites', offset: -.1, sound: 'click', gain: -14 },
      { at: 'lima', sound: 'rub1', gain: -18 }, { at: 'lima', offset: .2, sound: 'rub2', gain: -18 }, { at: 'lima', offset: .4, sound: 'rub3', gain: -18 },
      { at: 'pule', sound: 'sparkle', gain: -16 }, { at: 'protege', sound: 'air-short', gain: -16 },
      { at: 'despega', n: 2, offset: -.2, sound: 'air-long', gain: -13 }, { at: 'despega', n: 2, offset: .05, sound: 'confirm', gain: -12 },
      { at: 'límites', n: 2, offset: -.1, sound: 'click', gain: -14 },
      { at: 'grieta', n: 3, offset: -.03, sound: 'crack', gain: -11 },
      { at: 'No', n: 2, offset: -.03, sound: 'hit', gain: -11 },
      { at: 'hélice', n: 3, sound: 'metal-click', gain: -14 },
      { at: 'desmonta', offset: -.02, sound: 'metal-latch', gain: -12 }, { at: 'desmonta', offset: .35, sound: 'metal-heavy', gain: -14 },
      { at: 'Sigue', offset: .1, sound: 'sparkle', gain: -17 }
    ],
    tail: .7,
    scene
  };
};
