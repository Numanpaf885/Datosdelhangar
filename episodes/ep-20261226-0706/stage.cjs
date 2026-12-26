'use strict';
/* "Hay un motor escondido en la cola. ¿Por qué ahí?" — the APU in the tail cone
 * (FAA TSO-C77b; 14 CFR 25.1181; Scholz, HAW Hamburg, ATA 49).
 * Relay: big tail section, heat shimmer at the tip, x-ray reveals a dashed engine, red ring + "?" →
 * the APU alone: label APU, blades turn; it shrinks beside a big wing engine; a thrust arrow is crossed out →
 * whole plane at the gate, engines off: a bolt lights the windows, cool air flows into the cabin,
 * a duct carries air to the wing engine and its fan starts →
 * re-hook (ESPERA…): the camera pushes into the tail, a red pin with "?" drops on the APU →
 * the APU alone: noise arcs, hot gas waves, flames (RUIDO, GASES, FUEGO) →
 * payoff: tail section, the "?" pops off: the APU sits at the very end; a red firewall slams down
 * and stops the flames; El Técnico steps in and points →
 * whole plane: exhaust and noise go backwards, a long red arrow LEJOS to the lit cabin and a ground worker, checks. */
module.exports = ({ lib, words, tx }) => {
  const S = (q, n) => words.start(q, n), E = (q, n) => words.end(q, n);
  const { G, P, pts, circle, rect, lin, out, inn, io, back, clamp, mix, polar, drawPoly, arc, check, cross, star, burst, r2, hash, arrow } = lib;
  const { INK, RED, WHITE, GRAY, LIGHT, DARK, ORANGE, SKY } = lib;
  const PALE = '#E7E1D8', LIT = '#F6D365', VEST = '#F2C230', MUFF = '#E2752C', COOL = '#7FA7D9';
  const NL = 8, L = Array.from({ length: NL }, (_, i) => { const w = words.list.find(x => x.line === i); return w ? w.start : 0; });
  const exitOf = (t, a) => { const u = lin(t, a - .08, a + .3); return { x: -1100 * inn(u), o: 1 - u }; };
  const enterOf = (t, a) => { const u = out(lin(t, a - .1, a + .25)); return { x: 900 * (1 - u), o: u }; };

  /* ---------------- plane geometry (side view, nose right, local units; fuselage centre line y = 0) ---------------- */
  const topY = x => x < -330 ? mix(-40, -60, (x + 500) / 170) : -60;
  const BOT = (() => { const ps = []; for (let i = 0; i <= 60; i++) { const u = i / 60, v = 1 - u; ps.push([v * v * -150 + 2 * v * u * -300 + u * u * -500, v * v * 60 + 2 * v * u * 60 + u * u * 0]); } return ps; })();
  const botY = x => { if (x > -150) return 60; for (let i = 1; i < BOT.length; i++) { const a = BOT[i - 1], b = BOT[i]; if (x <= a[0] && x >= b[0]) return mix(a[1], b[1], (a[0] - x) / (a[0] - b[0])); } return 0; };
  const FUS = 'M-500 -40 L-330 -60 L380 -60 Q470 -60 505 -22 Q522 8 492 38 Q462 60 400 60 L-150 60 Q-300 60 -500 0 Z';
  const FUS_CUT = 'M-500 -40 L-330 -60 L-100 -60 L-112 -30 L-92 0 L-112 30 L-100 60 L-150 60 Q-300 60 -500 0 Z';
  const APU_AT = [-425, -20], APU_S = .3, WALL_X = -352;

  function apuSide(ph = 0, { ghost = 0 } = {}) { // small gas turbine, exhaust to the left; local length ≈ 355
    const c = ghost ? RED : INK, f = ghost ? 'none' : WHITE, dash = ghost ? 'stroke-dasharray="16 12"' : '';
    let s = '';
    s += P('M22 -52 L22 -124 Q22 -134 34 -134 L78 -134 Q90 -134 90 -124 L90 -52', c, 7, f, dash);
    s += P('M-10 -62 L96 -62 L96 62 L-10 62 Z', c, 8, f, dash);
    s += P('M-112 -46 L-10 -60 L-10 60 L-112 46 Z', c, 8, f, dash);
    s += P('M-172 -30 L-112 -38 L-112 38 L-172 30 Z', c, 8, ghost ? 'none' : LIGHT, dash);
    s += P('M96 -46 L150 -46 L150 46 L96 46 Z', c, 7, ghost ? 'none' : '#E4DED5', dash);
    s += P('M150 -30 L184 -30 L184 30 L150 30 Z', c, 6, f, dash);
    if (!ghost) {
      s += P('M-112 0 L150 0', GRAY, 5);
      for (const [x, h, k] of [[12, 52, 1], [38, 52, 1.1], [64, 52, 1.2], [-40, 44, -1], [-74, 40, -1.1]]) {
        s += P(`M${x} ${-h} L${x} ${h}`, LIGHT, 4);
        for (let i = 0; i < 5; i++) { const y = -h + (((i / 5 + ph * k) % 1 + 1) % 1) * 2 * h; s += P(`M${x - 9} ${r2(y - 4)} L${x + 9} ${r2(y + 4)}`, INK, 5); }
      }
    }
    return s;
  }
  function bigEngine() { // turbofan side view, intake to the right; local ±215 × ±110
    let s = P('M-212 -54 L-290 0 L-212 54 Z', INK, 8, LIGHT);
    s += rect(-215, -110, 430, 220, WHITE, INK, 10, 70);
    s += P('M-150 -60 L150 -60M-150 60 L150 60', LINE, 6);
    s += `<ellipse cx="206" cy="0" rx="18" ry="92" fill="${DARK}" stroke="${INK}" stroke-width="8"/>`;
    return s;
  }
  const LINE = '#D4CEC5';
  function plane({ cut = false, lit = -1, apuGhost = 0, apuSolid = 0, ph = 0, fan = 0, fanPhi = 0 } = {}) {
    let s = '';
    if (!cut) { // gear + wing + engine behind/below the fuselage
      s += P('M-30 60 L-30 138M400 60 L400 140', INK, 9) + circle(-30, 150, 22, DARK, INK, 6) + circle(400, 152, 16, DARK, INK, 5);
    }
    s += P(cut ? FUS_CUT : FUS, INK, 9, WHITE);
    s += `<ellipse cx="-500" cy="-20" rx="7" ry="19" fill="${DARK}" stroke="${INK}" stroke-width="5"/>`;
    for (let x = -262; x <= 360; x += 31) {
      if (cut && x > -118) break;
      const on = lit < 0 ? 0 : clamp((lit * 900 - (x + 330)) / 120);
      s += circle(x, -20, 8, on > .5 ? LIT : SKY, INK, 3);
    }
    s += rect(-292, -46, 24, 66, 'none', LIGHT, 4, 5);
    if (!cut) s += rect(328, -46, 24, 66, 'none', LIGHT, 4, 5) + P('M452 -48 Q482 -46 497 -26 L462 -26 Z', INK, 4, SKY);
    s += P('M-300 -58 L-425 -252 L-488 -252 L-470 -47 Z', INK, 8, PALE);
    s += P('M-356 -54 L-452 -98 L-492 -98 L-478 -46 Z', INK, 6, PALE);
    if (apuSolid > 0) s += G(G(apuSide(ph), { s: APU_S }) + P(`M${-172 * APU_S} 0 L-75 0`, DARK, 10 * APU_S * 3), { x: APU_AT[0], y: APU_AT[1], o: apuSolid });
    if (apuGhost > 0) s += G(G(apuSide(0, { ghost: 1 }), { s: APU_S }), { x: APU_AT[0], y: APU_AT[1], o: apuGhost });
    if (!cut) {
      s += P('M170 26 L-70 26 L-176 68 L-120 68 L170 46 Z', INK, 7, PALE);
      s += rect(78, 56, 190, 64, WHITE, INK, 7, 30) + `<ellipse cx="264" cy="88" rx="9" ry="27" fill="${DARK}" stroke="${INK}" stroke-width="5"/>`;
      if (fan > 0) for (let k = 0; k < 2; k++) { const a0 = fanPhi + 180 * k; s += G(drawPoly(arc(264, 88, 62, a0, a0 + 110, 16), 1, RED, 10), { o: fan }); }
    }
    return s;
  }
  const place = (body, ox, oy, sc) => `<g transform="translate(${r2(ox)} ${r2(oy)}) scale(${r2(sc)})">${body}</g>`;
  const toScr = (ox, oy, sc, p) => [ox + sc * p[0], oy + sc * p[1]];
  function heat(x0, y0, len, t, o = 1, n = 3, spread = 26) { // wavy hot-gas lines flowing to the left
    let s = '';
    for (let k = 0; k < n; k++) {
      const ps = []; const yo = (k - (n - 1) / 2) * spread;
      for (let i = 0; i <= 16; i++) { const u = i / 16; ps.push([x0 - len * u, y0 + yo * (1 + u) + 9 * Math.sin(u * 9 - t * 12 + k * 2)]); }
      s += P(pts(ps), k % 2 ? RED : ORANGE, 7, 'none', `opacity="${r2(o * (.85 - .15 * k))}" stroke-dasharray="40 18" stroke-dashoffset="${r2(t * 220 + k * 13)}"`);
    }
    return s;
  }
  function noise(cx, cy, a0, a1, t, o = 1, r0 = 120, dr = 160) {
    let s = '';
    for (let k = 0; k < 3; k++) { const ph = (t * 1.3 + k / 3) % 1, r = r0 + dr * ph; s += P(pts(arc(cx, cy, r, a0, a1, 14)), GRAY, 9, 'none', `opacity="${r2(o * (1 - ph))}"`); }
    return s;
  }
  function flame(x, y, h, t, seed = 0) {
    if (h <= 1) return '';
    const hh = h * (1 + .14 * Math.sin(t * 17 + seed * 3)), w = h * .42, sway = 6 * Math.sin(t * 11 + seed);
    return P(`M${r2(x - w)} ${r2(y)} Q${r2(x - w * 1.1)} ${r2(y - hh * .55)} ${r2(x + sway)} ${r2(y - hh)} Q${r2(x + w * 1.1)} ${r2(y - hh * .55)} ${r2(x + w)} ${r2(y)} Z`, RED, 6, ORANGE)
      + P(`M${r2(x - w * .45)} ${r2(y)} Q${r2(x - w * .5)} ${r2(y - hh * .35)} ${r2(x + sway * .6)} ${r2(y - hh * .6)} Q${r2(x + w * .5)} ${r2(y - hh * .35)} ${r2(x + w * .45)} ${r2(y)} Z`, ORANGE, 3, LIT);
  }
  function bolt(ps, p) { return drawPoly(ps, p, ORANGE, 14) + drawPoly(ps, p, LIT, 5); }
  function snow(x, y, r, p) { if (p <= 0) return ''; let s = ''; for (let a = 0; a < 180; a += 60) s += P(pts([polar(0, 0, r, a), polar(0, 0, r, a + 180)]), COOL, 7); return G(s + circle(0, 0, 6, COOL, 'none', 0), { x, y, s: back(p) }); }
  function pin(x, y, p, t) {
    if (p <= 0) return '';
    const body = P('M0 0 L-40 -78 A46 46 0 1 1 40 -78 Z', INK, 8, RED) + circle(0, -108, 30, WHITE, INK, 5) + tx('?', 'title', 52, RED, 0, -89, 'middle');
    return G(body, { x, y: y - 260 * (1 - out(p)) + 6 * Math.sin(t * 6) * (p >= 1 ? 1 : 0), s: 1.5 * mix(1.3, 1, out(p)), o: clamp(p * 3) });
  }
  function worker({ x, feetY, s, look = 0, mouth = 'smile' }) {
    const a = lib.actor({ x: 0, feetY: 0, s, look, mouth });
    const hipY = -158 * s, hy = hipY - 195 * s, hr = 60 * s;
    const v = rect(-30 * s, hipY - 128 * s, 60 * s, 118 * s, VEST, INK, 5, 10 * s) + P(`M${r2(-30 * s)} ${r2(hipY - 70 * s)}L${r2(30 * s)} ${r2(hipY - 70 * s)}`, WHITE, 6 * s);
    const m = P(pts(arc(0, hy, hr + 8 * s, 200, 340, 14)), INK, 8 * s) + rect(-hr - 14 * s, hy - 24 * s, 22 * s, 48 * s, MUFF, INK, 5, 8 * s) + rect(hr - 8 * s, hy - 24 * s, 22 * s, 48 * s, MUFF, INK, 5, 8 * s);
    return G(a.svg + v + m, { x, y: feetY });
  }
  const label = (text, x, y, p, size = 64, c = RED, r = 0) => p > 0 ? G(tx(text, 'title', size, c, 0, size * .36, 'middle'), { x, y, s: back(p), r }) : '';

  /* ---------------- scene ---------------- */
  // tail close-up used by the hook and the re-hook
  const CLOSE = { ox: 1320, oy: 920, s: 2.4 };
  const FULL = { ox: 540, oy: 690, s: .88 };
  function scene(t) {
    let s = '';
    // 0. hook: tail section, heat shimmer at the tip; x-ray finds a hidden engine; red ring and "?"
    if (t < L[1] + .35) {
      const xo = exitOf(t, L[1]), e = out(lin(t, 0, .3)), tes = S('escondido'), tco = S('cola'), tah = S('ahí');
      const { ox, oy, s: sc } = CLOSE;
      const ghost = lin(t, tes - .1, tes + .35);
      let g = place(plane({ cut: true, apuGhost: ghost }), ox - 60 * (1 - e), oy, sc);
      const tip = toScr(ox, oy, sc, [-500, -20]);
      g += heat(tip[0] - 10, tip[1], 90, t, .8, 2, 16);
      const A = toScr(ox, oy, sc, APU_AT);
      if (ghost > 0) { // x-ray sweep
        const sw = lin(t, tes - .1, tes + .4);
        if (sw < 1) g += `<rect x="${r2(mix(80, 760, sw))}" y="760" width="30" height="320" fill="${RED}" opacity="${r2(.25 * (1 - sw))}"/>`;
      }
      const ring = lin(t, 0, .45);
      g += drawPoly(arc(A[0], A[1], 150, -90, 270, 56), ring, RED, 10, 'stroke-dasharray="26 16"');
      g += G(circle(A[0], A[1], 150 + 30 * ((t * 1.5) % 1), 'none', RED, 6), { o: .5 * (1 - (t * 1.5) % 1) * (1 - lin(t, tco, tco + .3)) });
      g += drawPoly(arc(A[0], A[1], 150, -90, 270, 56), lin(t, tco - .1, tco + .25), RED, 12) + burst(A[0], A[1], tco + .15, t, { n: 10, r0: 170, r1: 235 });
      const q = back(lin(t, tah - .25, tah + .05));
      if (q > .01) g += G(tx('?', 'title', 300, RED, 0, 104, 'middle'), { x: 640, y: 470, s: q * (1 + .04 * Math.sin((t - tah) * 9)), r: 6 * Math.sin((t - tah) * 5) });
      if (q > .01) g += arrow(640, 640, A[0] + 110, A[1] - 120, lin(t, tah - .1, tah + .2), RED, 10);
      s += G(g, { x: xo.x, o: xo.o * mix(.3, 1, e) });
    }
    // 1. the APU alone: label, blades turn; it shrinks beside a big engine; a thrust arrow, crossed out
    if (t > L[1] - .1 && t < L[2] + .35) {
      const xo = exitOf(t, L[2]), en = enterOf(t, L[1]), tap = S('APU'), tpe = S('pequeña'), tq = S('que'), tem = S('empuja');
      const ph = .9 * (t - L[1]) * (1 + 2 * lin(t, tap, tap + .3));
      const sh = io(lin(t, tpe - .15, tpe + .35));
      const ax = mix(520, 300, sh), ay = mix(720, 820, sh), as = mix(1.55, .8, sh);
      let g = G(apuSide(ph), { x: ax, y: ay, s: as });
      g += label('APU', ax, ay - 175 * as - 70, lin(t, tap - .05, tap + .25), mix(130, 90, sh));
      const be = out(lin(t, tpe - .05, tpe + .4));
      if (be > 0) g += G(bigEngine(), { x: mix(1250, 780, be), y: 640, s: .95 }) + label('MOTOR', mix(1250, 780, be), 460, lin(t, tpe + .1, tpe + .4), 60, INK);
      const ar = lin(t, tq - .1, tq + .25);
      const ay2 = ay + 175 * as + 40;
      if (ar > 0) g += arrow(ax - 110, ay2, ax + 130, ay2, ar, RED, 14);
      const cx = lin(t, tem - .05, tem + .3);
      if (cx > 0) g += cross(ax + 10, ay2, 120, cx, RED, 22);
      s += G(g, { x: xo.x + en.x, o: xo.o * en.o });
    }
    // 2–3. whole plane at the gate: electricity, cool air, air to start the engines; then push into the tail + pin "?"
    if (t > L[2] - .1 && t < L[4] + .35) {
      const xo = exitOf(t, L[4]), en = enterOf(t, L[2]);
      const tel = S('electricidad'), tai = S('aire'), tac = S('acondicionado'), tar = S('arrancar'), tmo = S('motores');
      const zoom = io(lin(t, L[3] - .1, L[3] + .7));
      const ox = mix(FULL.ox, CLOSE.ox, zoom), oy = mix(FULL.oy, CLOSE.oy, zoom), sc = mix(FULL.s, CLOSE.s, zoom);
      const lit = lin(t, tel + .1, tel + .7), fan = lin(t, tmo - .1, tmo + .2);
      const flowsO = 1 - lin(t, L[3] - .15, L[3] + .2);
      let g = '';
      const gl = lin(t, L[2] - .1, L[2] + .3);
      g += G(drawPoly([[60, FULL.oy + FULL.s * 166], [1020, FULL.oy + FULL.s * 166]], gl, LIGHT, 8), { o: 1 - zoom });
      g += place(plane({ lit: lit > 0 ? lit : -1, apuSolid: 1, ph: t * .9, fan, fanPhi: 400 * t * fan }), ox, oy, sc);
      const tip = toScr(ox, oy, sc, [-500, -20]);
      g += heat(tip[0] - 8, tip[1], 60 * sc, t, .7, 2, 10 * sc);
      if (flowsO > 0) {
        const W = p => toScr(ox, oy, sc, p);
        // electricity: a bolt from the APU along the roof to the cockpit
        const bp = [[-400, -36], [-300, -44], [-250, -30], [-120, -46], [-60, -32], [80, -46], [140, -32], [300, -46], [360, -32], [460, -40]].map(W);
        let f = bolt(bp, lin(t, tel - .15, tel + .45)) ;
        // cool air: dashed flow lines through the cabin + snowflakes
        const ca = lin(t, tai - .1, tac + .2);
        if (ca > 0) for (let k = 0; k < 2; k++) {
          const y = 8 + 22 * k, a = W([-330, y]), b = W([420, y]);
          f += drawPoly([a, b], ca, COOL, 8, `stroke-dasharray="26 18" stroke-dashoffset="${r2(-t * 160)}"`);
        }
        f += snow(...W([-120, -110]), 26, lin(t, tac - .1, tac + .2)) + snow(...W([110, -112]), 26, lin(t, tac + .05, tac + .35)) + snow(...W([330, -110]), 26, lin(t, tac + .2, tac + .5));
        // starting air: duct from the APU to the wing engine
        const dp = [[-420, 4], [-320, 40], [-120, 50], [60, 50], [150, 70], [200, 86]].map(W);
        const dk = lin(t, tar - .15, tar + .35);
        f += drawPoly(dp, dk, DARK, 9, 'stroke-dasharray="20 12"');
        if (dk >= 1) { const q = W([200, 86]); f += P(pts([[q[0] - 26, q[1] - 22], [q[0], q[1]], [q[0] - 32, q[1] + 8]]), DARK, 9); }
        g += G(f, { o: flowsO });
      }
      // re-hook: pin with "?" drops on the APU, red dashed ring
      const tlu = S('lugar'), tca = S('casualidad');
      const pp = lin(t, tlu - .2, tlu + .15);
      if (pp > 0) {
        const A = toScr(ox, oy, sc, APU_AT);
        g += drawPoly(arc(A[0], A[1], 120, -90, 270, 50), lin(t, tca - .15, tca + .2), RED, 9, 'stroke-dasharray="22 14"');
        g += pin(A[0] + 10, A[1] - 70, pp, t);
        g += burst(A[0], A[1] - 120, tca, t, { n: 10, r0: 90, r1: 160 });
      }
      s += G(g, { x: xo.x + en.x, o: xo.o * en.o });
    }
    // 4. the problem: noise, hot gases, fire
    if (t > L[4] - .1 && t < L[5] + .35) {
      const xo = exitOf(t, L[5]), en = enterOf(t, L[4]), tru = S('ruido'), tga = S('gases'), tin = S('incendiarse');
      const shake = lin(t, tin, tin + .5) > 0 && t < tin + .5 ? 5 * Math.sin(t * 60) : 0;
      const AX = 560, AY = 760, AS = 1.35;
      let g = '';
      g += noise(AX, AY, -70, 70, t, lin(t, tru - .2, tru + .1), 300, 140) + noise(AX, AY, 200, 250, t + .3, lin(t, tru - .2, tru + .1), 260, 120);
      g += heat(AX - 172 * AS, AY, 380, t, lin(t, tga - .15, tga + .2), 3, 30);
      g += G(apuSide(t * 1.2), { x: AX + shake, y: AY, s: AS });
      const fl = out(lin(t, tin - .1, tin + .35));
      if (fl > 0) for (let i = 0; i < 4; i++) g += flame(AX - 110 + 75 * i + shake, AY + 90, (70 + 30 * hash(i + 3)) * fl, t, i);
      g += label('RUIDO', 830, 420, lin(t, tru - .05, tru + .2), 72, INK, -4);
      g += label('GASES', 190, 980, lin(t, tga - .05, tga + .2), 72, ORANGE, 4);
      g += label('FUEGO', 830, 1040, lin(t, tin - .05, tin + .2), 80, RED, -5);
      s += G(g, { x: xo.x + en.x, o: xo.o * en.o });
    }
    // 5. payoff: tail section; the "?" pops off — the APU sits at the very end; a firewall slams down and stops the flames
    if (t > L[5] - .1 && t < L[6] + .35) {
      const xo = exitOf(t, L[6]), en = enterOf(t, L[5]), tfi = S('final'), tpa = S('pared'), tcf = S('cortafuegos');
      const ox = 1250, oy = 900, sc = 2.3;
      const rev = lin(t, tfi - .1, tfi + .15);
      let g = place(plane({ cut: true, apuSolid: rev, ph: t * 1.2 }), ox, oy, sc);
      const A = toScr(ox, oy, sc, APU_AT), tip = toScr(ox, oy, sc, [-500, -20]);
      if (rev < 1) g += G(circle(0, 0, 96, WHITE, RED, 10) + tx('?', 'title', 128, RED, 0, 46, 'middle'), { x: A[0], y: A[1] - 10, s: 1.45 * (1 + .5 * out(rev)), o: 1 - rev });
      g += burst(A[0], A[1], tfi, t, { n: 12, r0: 90, r1: 190 });
      g += arrow(tip[0] + 50, 1150, tip[0] + 14, tip[1] + 70, lin(t, tfi + .05, tfi + .35), RED, 12);
      // flames inside the compartment push to the wall and stop
      const fl = out(lin(t, tcf - .25, tcf + .1)) * (1 - lin(t, tcf + 1.1, tcf + 1.6));
      if (fl > 0) for (let i = 0; i < 3; i++) { const fx = mix(-470, -372, i / 2), [x, y] = toScr(ox, oy, sc, [fx, botY(fx) - 4]); g += flame(x, y, (52 + 16 * i) * fl, t, i + 7); }
      // the firewall
      const wd = back(lin(t, tpa - .12, tpa + .18)), wx = WALL_X;
      if (wd > 0) {
        const y0 = topY(wx) + 2, y1 = botY(wx) - 2, hgt = (y1 - y0) * Math.min(1, wd);
        const [sx, sy] = toScr(ox, oy, sc, [wx - 10, y0]);
        let w = rect(sx, sy, 20 * sc, hgt * sc, RED, INK, 6, 3);
        for (let k = 0; k < 6; k++) { const yy = sy + 16 + k * 22; if (yy < sy + hgt * sc - 8) w += P(`M${r2(sx + 4)} ${r2(yy + 8)}L${r2(sx + 26)} ${r2(yy - 6)}`, WHITE, 4); }
        const jolt = t > tcf && t < tcf + .4 ? 4 * Math.sin((t - tcf) * 70) * (1 - lin(t, tcf, tcf + .4)) : 0;
        g += G(w, { x: jolt });
        g += label('CORTAFUEGOS', sx + 160, 1110, lin(t, tcf - .05, tcf + .2), 66, RED);
        g += burst(sx + 15, sy + hgt * sc * .5, tcf + .05, t, { n: 10, r0: 60, r1: 140 });
      }
      const ck = lin(t, tcf + .3, tcf + .6);
      if (ck > 0) g += check(760, 560, 170, ck);
      s += G(g, { x: xo.x + en.x, o: xo.o * en.o });
    }
    // 6–7. whole plane: exhaust and noise backwards; LEJOS to the cabin and the ground worker
    if (t > L[6] - .1) {
      const en = enterOf(t, L[6]), tes = S('escape'), tat = S('atrás'), tle = S('lejos'), tcb = S('cabina'), tge = S('gente');
      const ox = 465, oy = 790, sc = .66, gy = oy + sc * 166;
      let g = drawPoly([[60, gy], [1020, gy]], 1, LIGHT, 8);
      const lit = lin(t, tcb - .1, tcb + .4);
      g += place(plane({ lit: lit > 0 ? lit : -1, apuSolid: 1, ph: t }), ox, oy, sc);
      const tip = toScr(ox, oy, sc, [-500, -20]);
      const ex = lin(t, tes - .2, tes + .2);
      g += heat(tip[0] - 6, tip[1], 330, t, ex, 3, 22);
      g += noise(tip[0], tip[1], 150, 210, t, lin(t, tat - .2, tat + .1), 90, 160);
      g += arrow(tip[0] - 20, tip[1] + 120, tip[0] - 230, tip[1] + 120, lin(t, tat - .1, tat + .2), RED, 14);
      const la = lin(t, tle - .15, tle + .3);
      if (la > 0) {
        const y = 470, x0 = tip[0] + 10, x1 = 930;
        g += drawPoly([[x0, y], [x1, y]], la, RED, 10, 'stroke-dasharray="26 16"');
        if (la > .9) g += P(pts([[x0 + 30, y - 22], [x0, y], [x0 + 30, y + 22]]), RED, 10) + P(pts([[x1 - 30, y - 22], [x1, y], [x1 - 30, y + 22]]), RED, 10);
        g += label('LEJOS', (x0 + x1) / 2, y - 60, lin(t, tle, tle + .25), 76, RED);
      }
      g += check(...toScr(ox, oy, sc, [120, -150]), 110, lin(t, tcb, tcb + .3));
      g += check(940, 600, 110, lin(t, tge - .05, tge + .25));
      const st = S('Sigue');
      if (t > st - .2) for (const [x, y, d] of [[150, 400, 0], [700, 1120, .15], [330, 1110, .3], [700, 640, .45]]) { const k = lin(t, st - .2 + d, st + .1 + d); if (k > 0) g += star(x, y, 26 * back(k) * (1 + .2 * Math.sin((t - st - d) * 7))); }
      s += G(g, { x: en.x, o: en.o });
    }
    return s;
  }

  return {
    titles: [
      { time: 0, parts: [['¿UN MOTOR', 'ink'], ['OCULTO?', 'red']] },
      { at: 'Por', offset: -.15, parts: [['¿POR QUÉ', 'ink'], ['AHÍ?', 'red']] },
      { at: 'Es', offset: -.15, parts: [['LA', 'ink'], ['APU', 'red']] },
      { at: 'En', n: 2, offset: -.15, parts: [['EN', 'ink'], ['TIERRA', 'red']] },
      { at: 'Pero', offset: -.12, parts: [['ESPERA…', 'red']] },
      { at: 'Hace', offset: -.15, parts: [['EL', 'ink'], ['PROBLEMA', 'red']] },
      { at: 'final', offset: -.1, parts: [['AL FINAL,', 'ink'], ['AISLADA', 'red']] },
      { at: 'Su', n: 2, offset: -.15, parts: [['LEJOS DE', 'ink'], ['TODOS', 'red']] },
      { at: 'Sigue', offset: -.1, parts: [['MAÑANA,', 'ink'], ['OTRO DATO', 'red']] }
    ],
    keys: ['escondido', 'ahí', 'APU', 'empuja', 'electricidad', 'arrancar', 'casualidad', 'ruido', 'incendiarse', 'final', 'cortafuegos', 'atrás', 'lejos'],
    punch: ['escondido', 'APU', 'lugar', 'incendiarse', 'final', 'cortafuegos', 'lejos'],
    gestures: [
      { at: 'escondido', kind: 'wow' }, { at: 'APU', kind: 'point' }, { at: 'lugar', kind: 'up' },
      { at: 'cortafuegos', kind: 'point' }, { at: 'gente', kind: 'palms' }, { at: 'Sigue', kind: 'point' }
    ],
    moves: [
      { at: 'Su', n: 2, offset: -.35, to: { x: 930, y: 1180, s: .66, pose: 'stand' } },
      { at: 'Sigue', offset: -.2, to: 'corner' }
    ],
    sfx: [
      { time: 0, sound: 'air-long', gain: -15 }, { time: .05, sound: 'whoosh-soft', gain: -15 },
      { at: 'escondido', sound: 'switch', gain: -13 }, { at: 'escondido', offset: .2, sound: 'sparkle', gain: -17 },
      { at: 'cola', sound: 'tick', gain: -14 }, { at: 'ahí', offset: -.2, sound: 'pop', gain: -11 },
      { at: 'Es', offset: -.1, sound: 'whoosh', gain: -14 }, { at: 'APU', sound: 'pop2', gain: -13 }, { at: 'APU', offset: .1, sound: 'air-short', gain: -17 },
      { at: 'pequeña', sound: 'whoosh-short', gain: -14 }, { at: 'que', sound: 'tick2', gain: -15 }, { at: 'empuja', sound: 'error', gain: -15 },
      { at: 'En', n: 2, offset: -.1, sound: 'whoosh', gain: -14 }, { at: 'electricidad', sound: 'switch', gain: -12 }, { at: 'electricidad', offset: .3, sound: 'sparkle', gain: -17 },
      { at: 'aire', sound: 'air-short', gain: -15 }, { at: 'acondicionado', sound: 'bubble', gain: -16 },
      { at: 'arrancar', sound: 'air-long', gain: -14 }, { at: 'motores', sound: 'click', gain: -14 },
      { at: 'Pero', offset: -.12, sound: 'whoosh-drop', gain: -12 }, { at: 'lugar', sound: 'thud', gain: -13 }, { at: 'casualidad', sound: 'tick3', gain: -14 },
      { at: 'Hace', offset: -.1, sound: 'whoosh', gain: -14 }, { at: 'ruido', sound: 'air-long', gain: -13 }, { at: 'gases', sound: 'whoosh-soft', gain: -14 }, { at: 'incendiarse', sound: 'crack', gain: -13 },
      { at: 'Por', n: 2, offset: -.1, sound: 'whoosh', gain: -14 }, { at: 'final', sound: 'pop', gain: -10 }, { at: 'final', offset: .15, sound: 'sparkle', gain: -15 },
      { at: 'pared', sound: 'metal-heavy', gain: -11 }, { at: 'cortafuegos', sound: 'metal-hit', gain: -12 }, { at: 'cortafuegos', offset: .35, sound: 'confirm', gain: -13 },
      { at: 'Su', n: 2, offset: -.1, sound: 'whoosh', gain: -14 }, { at: 'atrás', sound: 'air-long', gain: -14 }, { at: 'lejos', sound: 'tick2', gain: -14 },
      { at: 'cabina', sound: 'confirm2', gain: -15 }, { at: 'gente', sound: 'confirm', gain: -13 },
      { at: 'Sigue', sound: 'sparkle', gain: -16 }
    ],
    tail: .7,
    scene
  };
};
