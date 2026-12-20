'use strict';
/* "Este motor se tragó un pájaro. ¿Vuelve a despegar?" — inspection after a bird ingestion.
 * Relay: a spinning fan, a bird flies straight into it: feathers burst, a red smear, ¿TÚ QUÉ DICES? →
 * side view: birds in a low band over the runway, a jet climbs out through them, another comes down to land →
 * the fan stopped, a technician's torch beam goes blade by blade →
 * magnifier on one blade: a red smear (blood), then a feather →
 * re-hook (OJO): engine cutaway, the core covered, big red "?" →
 * the cover clears, a borescope probe snakes in through a port, its screen shows the blades inside →
 * the engine manual opens: a limits bar DENTRO | FUERA, a "?" marker →
 * 1/2 marker to DENTRO, check, the jet takes off (El Técnico in the scene) →
 * 2/2 marker to FUERA, the jet stays: chocks, the take-off arrow crossed out, a wrench at work. */
module.exports = ({ lib, words, tx }) => {
  const S = (q, n) => words.start(q, n), E = (q, n) => words.end(q, n);
  const { G, about, P, pts, circle, rect, lin, out, inn, io, back, clamp, mix, polar, drawPoly, arc, check, cross, star, burst, r2, hash, arrow, magnifier } = lib;
  const { INK, RED, WHITE, GRAY, LIGHT, DARK, SKY } = lib;
  const BIRD = '#9A948C', CORE = '#C9CDD2', SCREEN = '#2B3550';
  const L = Array.from({ length: 10 }, (_, i) => words.list.find(w => w.line === i).start);
  const exitOf = (t, a) => { const u = lin(t, a - .08, a + .3); return { x: -1100 * inn(u), o: 1 - u }; };

  /* ---------------- drawings ---------------- */
  function bird(t, k = 1) { // side view, beak to the right; origin = body centre
    const f = Math.sin(t * 16) * 34;
    let s = P(`M-6 -6Q-40 ${r2(-60 - f)} -90 ${r2(-40 - f * 1.4)}`, INK, 9) ;
    s += `<ellipse cx="0" cy="0" rx="52" ry="24" fill="${BIRD}" stroke="${INK}" stroke-width="8"/>`;
    s += circle(48, -16, 20, BIRD, INK, 8) + P('M64 -18L92 -10L64 -4Z', INK, 4, '#E8A33C') + circle(52, -20, 4, INK, 'none', 0);
    s += P('M-50 -4L-86 -16L-82 8Z', INK, 6, BIRD);
    s += P(`M6 -6Q-20 ${r2(-50 + f)} -64 ${r2(-30 + f * 1.4)}`, INK, 9);
    return G(s, { s: k });
  }
  function vbird(x, y, t, i) { const f = 10 * Math.sin(t * 12 + i * 1.7); return P(`M${r2(x - 22)} ${r2(y - 6 - f)}Q${r2(x - 10)} ${r2(y - 8 - f)} ${x} ${y}Q${r2(x + 10)} ${r2(y - 8 - f)} ${r2(x + 22)} ${r2(y - 6 - f)}`, INK, 6); }
  function feather(k = 1, c = WHITE) { return G(P('M0 -40Q26 -10 6 34Q0 40 -6 34Q-26 -10 0 -40Z', INK, 5, c) + P('M0 -30L0 46', INK, 4), { s: k }); }
  function smear(o = 1) { return `<g opacity="${r2(o)}">` + P('M-30 -8Q-6 -22 22 -10Q40 -2 26 10Q2 20 -24 10Q-40 2 -30 -8Z', '#8E1F17', 3, RED) + circle(36, -18, 6, RED, 'none', 0) + circle(-40, 14, 5, RED, 'none', 0) + '</g>'; }
  function torch() { return rect(-70, -18, 110, 36, DARK, INK, 6, 10) + P('M40 -26L66 -34L66 34L40 26Z', INK, 6, LIGHT); }
  // engine cutaway, side view, intake on the left; cover = 0..1 opacity of the core cowl
    function engine(t, cover = 1, spin = 0) {
    // nacelle: tall intake on the left, tapering to the nozzle on the right
    let s = P('M140 600Q96 600 92 650L92 970Q96 1020 140 1020L600 996Q640 992 668 960L700 900L700 720L668 660Q640 628 600 624Z', INK, 10, '#F2EEE8');
    s += P('M92 650Q60 650 60 700L60 920Q60 970 92 970', INK, 12, 'none');
    // fan blades (edge-on, white) and the spinner cone
    for (let i = 0; i < 4; i++) { const k = 22 * Math.sin(spin + i * 1.6); s += P(`M${r2(176 - k)} 628L${r2(196 + k)} 628L${r2(196 - k)} 992L${r2(176 + k)} 992Z`, INK, 5, WHITE); }
    s += P('M200 760Q120 780 84 810Q120 840 200 860Z', INK, 8, WHITE);
    // core: compressor, combustor, turbine, exhaust cone
    const cy0 = 715, cy1 = 905;
    s += rect(240, cy0, 440, cy1 - cy0, WHITE, INK, 8, 30);
    for (let i = 0; i < 7; i++) { const x = 272 + i * 28, h = 78 - i * 7; s += P(`M${x} ${810 - h}L${x} ${810 + h}`, INK, 6); }
    s += rect(476, 760, 80, 100, '#F6D2CE', INK, 6, 22) + P('M498 830Q516 786 534 830', RED, 6);
    for (let i = 0; i < 4; i++) { const x = 582 + i * 24, h = 58 + i * 6; s += P(`M${x} ${810 - h}L${x} ${810 + h}`, INK, 6); }
    s += P('M680 760L790 810L680 860Z', INK, 7, WHITE);
    if (cover > 0) s += rect(232, cy0 - 8, 456, cy1 - cy0 + 16, CORE, INK, 8, 34).replace('/>', ` opacity="${r2(cover)}"/>`);
    s += rect(372, 606, 36, 22, DARK, INK, 5, 6);
    return s;
  }
  function scopeScreen(t, p = 1) { // handheld screen showing compressor blades
    let s = rect(-170, -130, 340, 260, DARK, INK, 9, 26) + rect(-145, -105, 290, 210, SCREEN, 'none', 0, 14);
    const id = 'scr';
    s += `<defs><clipPath id="${id}"><rect x="-145" y="-105" width="290" height="210" rx="14"/></clipPath></defs><g clip-path="url(#${id})">`;
    for (let i = -3; i <= 3; i++) { const x = i * 60 + 12 * Math.sin(t * .8); s += P(`M${r2(x - 30)} 110Q${r2(x - 10)} 0 ${r2(x + 20)} -110`, '#D8DEE8', 16) + P(`M${r2(x - 30)} 110Q${r2(x - 10)} 0 ${r2(x + 20)} -110`, '#8E9AB0', 5); }
    s += '</g>' + circle(150, 112, 8, RED, 'none', 0);
    return G(s, { s: p });
  }
  function wrench() { return P('M-120 14L60 14L60 -14L-120 -14Z', INK, 7, LIGHT) + P('M60 -30Q110 -50 130 -10L104 -4L96 20L120 30Q100 70 56 34Z', INK, 7, LIGHT); }
  function chock() { return P('M-30 22L0 -22L30 22Z', INK, 6, RED); }

  /* ---------------- scene ---------------- */
  const FC = [540, 820], FR = 270;
  function scene(t) {
    let s = '';
    // 0. hook: a bird flies into the spinning fan; feathers burst, a red smear; ¿TÚ QUÉ DICES?
    if (t < L[1] + .35) {
      const xo = exitOf(t, L[1]), tg = S('tragó'), hit = tg + .05;
      const slow = lin(t, hit, hit + 2.2), phi = -40 + 520 * t - 300 * slow * slow;
      let g = lib.fanFront(FC[0], FC[1], FR, phi % 360);
      if (t > hit) { const sm = out(lin(t, hit, hit + .25)); g += G(smear(1), { x: FC[0] + 70, y: FC[1] - 110, s: 1.6 * sm, r: -20 }); }
      if (t < hit) { const u = lin(t, 0, hit); g += G(bird(t, 1.6 - .5 * u), { x: mix(170, FC[0] + 60, inn(u)), y: mix(470, FC[1] - 90, inn(u)), r: 18 * u }); }
      if (t > hit && t < hit + 1.6) for (let i = 0; i < 9; i++) { const u = out(lin(t, hit, hit + 1.4)), a = i * 40 + 30 * hash(i), d = 80 + 300 * u * (0.6 + .6 * hash(i + 3)); g += G(feather(.9, i % 3 ? WHITE : BIRD), { x: FC[0] + 60 + Math.cos(a * Math.PI / 180) * d, y: FC[1] - 90 + Math.sin(a * Math.PI / 180) * d + 120 * u * u, r: a + 200 * u, o: 1 - lin(t, hit + .9, hit + 1.5) }); }
      g += burst(FC[0] + 60, FC[1] - 90, hit, t, { n: 12, r0: 50, r1: 170, c: RED, w: 9 });
      const lab = back(lin(t, .1, .4)) * (1 - lin(t, L[1] - .15, L[1] + .1));
      if (lab > 0) g += G(tx('¿TÚ QUÉ DICES?', 'title', 70, RED, 0, 0, 'middle') + arrow(0, 18, 0, 70 + 6 * Math.sin(t * 6), 1, RED, 9), { x: 540, y: 400, s: lab });
      s += G(g, { x: xo.x, o: xo.o });
    }
    // 1. birds fly low: take-off and landing near the ground
    if (t > L[1] - .1 && t < L[2] + .35) {
      const xo = exitOf(t, L[2]), e = out(lin(t, L[1] - .1, L[1] + .25)), td = S('despegar', 2), ta = S('aterrizar'), ts = S('suelo');
      let g = P('M60 1110L1020 1110', INK, 8) + P('M100 1110L980 1110', DARK, 16) + P('M140 1110L200 1110M300 1110L360 1110M460 1110L520 1110M620 1110L680 1110M780 1110L840 1110', WHITE, 4);
      const band = lin(t, ts - .1, ts + .3);
      if (band > 0) g += drawPoly([[70, 1080], [70, 800], [1010, 800], [1010, 1080]], band, RED, 8, 'stroke-dasharray="20 14"');
      for (let i = 0; i < 12; i++) { const x = ((120 + i * 83 + t * (40 + 30 * hash(i))) % 980) + 60, y = 860 + 180 * hash(i + 5) + 10 * Math.sin(t * 2 + i); g += vbird(x, y, t, i); }
      const up = inn(lin(t, td - .3, td + 1.3)), roll = out(lin(t, L[1], td));
      if (up < 1) g += G(lib.plane(), { x: mix(140, 330, roll) + 700 * up, y: 1100 - 760 * up * up - 40 * up, s: 1.1, r: -16 * clamp(up * 4), o: 1 - lin(t, td + 1, td + 1.3) });
      const dn = io(lin(t, ta - .2, ts + .3));
      if (dn > 0) g += G(lib.plane(), { x: mix(-200, 640, dn), y: mix(560, 1100, out(dn)), s: 1.1, r: 6 * (1 - dn) });
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 2–3. the technician checks blade by blade, then a magnifier: blood and a feather
    const FC2 = [400, 800];
    if (t > L[2] - .1 && t < L[4] + .35) {
      const xo = exitOf(t, L[4]), e = out(lin(t, L[2] - .1, L[2] + .3)), tc = S('cada'), tv = S('ventilador');
      const phi = -20 + 30 * Math.sin(lin(t, tv, tv + .8) * Math.PI) ;
      let g = lib.fanFront(FC2[0], FC2[1], 250, phi);
      // blade-by-blade highlight
      const sweep = lin(t, tc - .1, E('fan') + .4);
      if (sweep > 0 && sweep < 1) { const a = phi + 360 * sweep; g += P(pts([polar(FC2[0], FC2[1], 90, a), polar(FC2[0], FC2[1], 236, a + 14)]), RED, 14, 'none', 'opacity=".85"'); }
      const sm = lin(t, S('sangre') - .1, S('sangre') + .2);
      const bp = polar(FC2[0], FC2[1], 175, phi + 300);
      if (sm > 0) g += G(smear(sm), { x: bp[0], y: bp[1], s: .8, r: -30 });
      // technician with a torch, beam on the fan
      const walk = out(lin(t, L[2] - .05, L[2] + .6)), leave = inn(lin(t, L[3] - .1, L[3] + .5));
      const ax = mix(1200, 840, walk) + 500 * leave;
      if (leave < 1) {
        const beamTo = sweep > 0 && sweep < 1 ? polar(FC2[0], FC2[1], 170, phi + 360 * sweep + 8) : [FC2[0] + 120, FC2[1] - 60];
        const handT = [ax - 150, 820];
        const a = lib.actor({ x: ax, feetY: 1170, s: 1.15, hand: handT, walk: 1 - lin(t, L[2] + .4, L[2] + .6), step: t * 11, look: -.8 });
        const ang = Math.atan2(beamTo[1] - a.hand[1], beamTo[0] - a.hand[0]) * 180 / Math.PI;
        if (walk > .9) { const dx = beamTo[0] - a.hand[0], dy = beamTo[1] - a.hand[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, h0 = [a.hand[0] + dx / d * 60, a.hand[1] + dy / d * 60];
          g += `<path d="M${r2(h0[0] + nx * 22)} ${r2(h0[1] + ny * 22)}L${r2(beamTo[0] + nx * 70)} ${r2(beamTo[1] + ny * 70)}L${r2(beamTo[0] - nx * 70)} ${r2(beamTo[1] - ny * 70)}L${r2(h0[0] - nx * 22)} ${r2(h0[1] - ny * 22)}Z" fill="#F6E7A8" opacity=".6"/>`; }
        g += a.svg + G(torch(), { x: a.hand[0], y: a.hand[1], r: ang });
      }
      // 3. magnifier: blood (smear) then a feather on the blade
      const mg = lin(t, L[3] + .1, L[3] + .45);
      if (mg > 0) {
        const fe = back(lin(t, S('plumas') - .05, S('plumas') + .25));
        let inner = P('M-260 -70L260 -40L260 60L-260 90Z', INK, 9, WHITE) + P('M-260 10L260 14', '#D4CEC5', 5);
        inner += G(smear(sm), { x: -40, y: 0, s: 2.6 });
        if (fe > 0) inner += G(feather(2.1, WHITE), { x: 110, y: -10, r: 60, s: fe });
        g += magnifier(760, 560, 185, inner, mg, bp);
      }
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 4–5. re-hook: engine cutaway, the core covered with a "?"; then the borescope looks inside
    if (t > L[4] - .1 && t < L[6] + .35) {
      const xo = exitOf(t, L[6]), e = out(lin(t, L[4] - .1, L[4] + .3)), tes = S('esconderse'), tm = S('mira'), tc = S('cámara'), tb = S('boroscopio');
      const cover = 1 - .8 * lin(t, tm - .1, tm + .4);
      let g = engine(t, cover, t * 9);
      const q = back(lin(t, tes - .05, tes + .22)) * (1 - lin(t, tm - .1, tm + .3));
      if (q > 0) g += G(tx('?', 'title', 230, RED, 0, 80, 'middle'), { x: 475, y: 800, s: q * (1 + .05 * Math.sin(t * 8)) });
      const din = lin(t, S('dentro') - .1, S('dentro') + .25) * (1 - lin(t, tm - .2, tm));
      if (din > 0) g += arrow(860, 520, 600, 720, din, RED, 12);
      // the probe: handle above the port, the flexible tube snakes into the core
      const pr = lin(t, tc - .15, tc + .5);
      if (pr > 0) {
        const path = [[390, 470], [390, 560], [390, 640], [392, 720], [410, 760], [450, 780], [470, 790]];
        g += drawPoly(path, pr, INK, 12) + drawPoly(path, pr, DARK, 6);
        g += rect(350, 400, 80, 76, LIGHT, INK, 7, 14);
        const tip = lib.partial(path, pr).slice(-1)[0];
        if (tip) g += circle(tip[0], tip[1], 9, '#F6E7A8', INK, 4) + `<circle cx="${r2(tip[0])}" cy="${r2(tip[1])}" r="${r2(26 + 6 * Math.sin(t * 9))}" fill="#F6E7A8" opacity=".45"/>`;
        g += drawPoly([[430, 430], [620, 430], [700, 470]], pr, INK, 6);
        const sc = back(lin(t, tc + .1, tc + .4));
        if (sc > 0) g += G(scopeScreen(t, 1), { x: 830, y: 480, s: sc });
      }
      const bl = back(lin(t, tb - .05, tb + .2));
      if (bl > 0) g += G(tx('BOROSCOPIO', 'title', 70, RED, 0, 0, 'middle'), { x: 470, y: 1120, s: bl });
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 6–9. the engine manual and its limits bar; then the two outcomes
    const BAR = [150, 930, 868];
    if (t > L[6] - .05) {
      const tIn = L[6] - .05, tOpen = S('compara'), tBar = S('límites') - .1;
      const enter = out(lin(t, tIn, tIn + .32)), open = lin(t, tOpen - .05, tOpen + .3);
      const c = io(lin(t, L[7] - .05, L[7] + .3)), sc = mix(1, .4, c);
      let m = '';
      if (open < .5) {
        const fold = 1 - io(open * 2);
        m += `<g transform="translate(${r2(mix(1300, 540, enter))} 760) rotate(${r2(mix(16, -3, enter))}) translate(-230 0) scale(${r2(Math.max(.02, fold))} 1) translate(230 0)">${lib.bookCover(tx, 'MANUAL', 'DEL MOTOR')}</g>`;
      } else {
        const u = out((open - .5) * 2);
        let sp = lib.bookSpread();
        sp += lib.fanFront(320, 640, 96, 10);
        sp += G(feather(.7, WHITE), { x: 352, y: 600, r: 40 });
        m += G(sp, { x: 540 * (1 - mix(.7, 1, u)), y: 766 * (1 - mix(.7, 1, u)), s: mix(.7, 1, u), o: u });
        const b = out(lin(t, tBar, tBar + .45));
        m += lib.limitsBar(tx, BAR[0], BAR[1], BAR[2], ['DENTRO', 'FUERA'], b, { colors: [WHITE, RED], hatch: [false, false], labelP: lin(t, tBar + .2, tBar + .6), labelColors: [INK, RED] });
        const mIn = lin(t, S('motor', 3) - .1, S('motor', 3) + .2);
        if (mIn > 0) {
          let mx = mix(BAR[0] + 30, BAR[1] - 30, .5 + .5 * Math.sin((t - S('motor', 3)) * 3) * (1 - lin(t, L[7], L[7] + .2)));
          mx = mix(mx, BAR[0] + 195, io(lin(t, S('dentro', 3) - .1, S('dentro', 3) + .35)));
          mx = mix(mx, BAR[1] - 195, io(lin(t, S('Fuera') - .1, S('Fuera') + .35)));
          m += G(P('M0 -6L-20 28L20 28Z', INK, 5, RED) + rect(-34, 46, 68, 52, WHITE, INK, 5, 8) + (t < S('dentro', 3) ? tx('?', 'title', 46, RED, 0, 90, 'middle') : ''), { x: mx, y: BAR[2] + 30, o: mIn });
          const ck = lin(t, S('Despega') - .1, S('Despega') + .2);
          if (ck > 0 && t < S('Fuera')) m += check(BAR[0] + 195, BAR[2] - 140, 140, ck, RED, 20);
          const xx = lin(t, S('tierra') - .1, S('tierra') + .2);
          if (xx > 0) m += cross(BAR[1] - 195, BAR[2] - 140, 120, xx, RED, 22);
        }
      }
      s += `<g transform="translate(${r2(mix(0, 20, c))} ${r2(mix(0, 143, c))}) scale(${r2(sc)})">${m}</g>`;
    }
    // 7. 1/2 — within limits: it takes off
    if (t > L[7] && t < L[8] + .35) {
      const gl = lin(t, L[7] + .1, L[7] + .5), tD = S('Despega');
      let g = drawPoly([[60, 1075], [1020, 1075]], gl, LIGHT, 7);
      const roll = out(lin(t, L[7] + .15, tD)), up = inn(lin(t, tD - .1, tD + 1.1));
      const x = mix(-300, 400, roll) + 420 * up, y = 1068 - 800 * up;
      if (up > 0 && up < 1) for (let i = 0; i < 3; i++) g += P(`M${r2(x - 300 - i * 40)} ${r2(y - 40 - i * 28)}L${r2(x - 420 - i * 60)} ${r2(y + 10 - i * 28)}`, LIGHT, 7, 'none', `opacity="${r2(.9 - i * .25)}"`);
      g += G(lib.plane(), { x, y, s: 1.05, r: -34 * clamp(up * 3) });
      g += burst(x, y - 60, tD + .05, t, { n: 12, r0: 140, r1: 230, c: RED, w: 9 });
      const bc = lin(t, tD - .05, tD + .25);
      if (bc > 0) g += check(250, 760, 190, bc, RED, 24);
      if (t > tD) for (const [sx, sy, d] of [[300, 700, 0], [720, 420, .12], [560, 980, .24]]) { const k = lin(t, tD + d, tD + d + .3); if (k > 0) g += star(sx, sy, 28 * back(k) * (1 + .2 * Math.sin((t - tD) * 7)), 1 - lin(t, L[8] - .2, L[8])); }
      s += G(g, { o: 1 - lin(t, L[8] - .05, L[8] + .3) });
    }
    // 8–9. 2/2 — out of limits: it stays on the ground until it is repaired
    if (t > L[8] - .05) {
      const e = out(lin(t, L[8] - .05, L[8] + .3)), tq = S('queda'), tt = S('tierra'), tr = S('repararlo');
      let g = P('M60 1075L1020 1075', LIGHT, 7);
      const px = 440, py = 1068;
      const tko = lin(t, tq - .1, tq + .3);
      if (tko > 0) g += G(arrow(px + 60, py - 200, px + 140, py - 520, tko, GRAY, 10), { o: 1 }) + (t > tt - .1 ? cross(px + 100, py - 360, 130, lin(t, tt - .1, tt + .25), RED, 22) : '');
      g += G(lib.plane(), { x: px, y: py, s: 1.25 });
      const ch = back(lin(t, tt - .05, tt + .2));
      if (ch > 0) for (const wx of [-26 - 20, -26 + 20, 150 - 18, 150 + 18]) g += G(chock(), { x: px + wx * 1.25, y: py - 8, s: ch });
      const wr = back(lin(t, tr - .1, tr + .2));
      if (wr > 0) g += about(G(wrench(), { x: px + 20, y: py - 130 }), px + 20, py - 130, { s: wr, r: 18 * Math.sin((t - tr) * 9) });
      if (wr > 0) for (let i = 0; i < 3; i++) { const k = lin(t, tr + .15 + i * .12, tr + .45 + i * .12); if (k > 0) g += star(px + 20 + [-170, 150, -40][i], py - 130 + [-60, -90, -200][i], 18 * back(k), 1); }
      const sh = lin(t, S('Sigue') - .1, S('Sigue') + .9);
      if (sh > 0 && sh < 1) g += `<path d="M${r2(mix(-100, 1100, sh))} 1040L${r2(mix(-100, 1100, sh) + 60)} 1040L${r2(mix(-100, 1100, sh) + 140)} 900L${r2(mix(-100, 1100, sh) + 80)} 900Z" fill="#FFFFFF" opacity=".75"/>`;
      s += G(g, { o: e, y: 40 * (1 - e) });
    }
    return s;
  }

  return {
    titles: [
      { time: 0, parts: [['¿DESPEGA', 'ink'], ['OTRA VEZ?', 'red']] },
      { at: 'Pasa', offset: -.15, parts: [['CERCA DEL', 'ink'], ['SUELO', 'red']] },
      { at: 'técnico', offset: -.2, parts: [['ÁLABE A', 'ink'], ['ÁLABE', 'red']] },
      { at: 'busca', offset: -.15, parts: [['SANGRE Y', 'ink'], ['PLUMAS', 'red']] },
      { at: 'Pero', offset: -.15, parts: [['OJO', 'red']] },
      { at: 'cámara', offset: -.1, parts: [['EL', 'ink'], ['BOROSCOPIO', 'red']] },
      { at: 'Todo', n: 2, offset: -.15, parts: [['EL MANUAL', 'ink'], ['DECIDE', 'red']] },
      { at: 'Despega', offset: -.05, parts: [['DESPEGA', 'red']] },
      { at: 'Fuera', offset: -.1, parts: [['EN', 'ink'], ['TIERRA', 'red']] },
      { at: 'Sigue', offset: -.1, parts: [['MAÑANA,', 'ink'], ['OTRO DATO', 'red']] }
    ],
    keys: ['pájaro', 'suelo', 'álabe', 'plumas', 'esconderse', 'boroscopio', 'límites', 'Despega', 'tierra'],
    punch: ['tragó', 'álabe', 'plumas', 'Pero', 'boroscopio', 'Despega', 'tierra'],
    gestures: [
      { at: 'tragó', kind: 'wow' }, { at: 'restos', kind: 'point' }, { at: 'Pero', kind: 'stop' },
      { at: 'manual', kind: 'present' }, { at: 'Despega', kind: 'up' }, { at: 'tierra', kind: 'stop' }, { at: 'Sigue', kind: 'palms' }
    ],
    counter: [{ at: 'Sin', label: '1/2' }, { at: 'Fuera', label: '2/2' }],
    moves: [
      { at: 'Sin', offset: -.35, to: { x: 880, y: 1180, s: .72, pose: 'stand' } }
    ],
    sfx: [
      { time: 0, sound: 'air-long', gain: -15 }, { time: .05, sound: 'whoosh', gain: -15 },
      { at: 'tragó', offset: .05, sound: 'thud', gain: -10 }, { at: 'tragó', offset: .1, sound: 'crack', gain: -15 }, { at: 'pájaro', sound: 'sparkle', gain: -18 },
      { at: 'Vuelve', sound: 'pop', gain: -14 },
      { at: 'Pasa', offset: -.1, sound: 'whoosh-soft', gain: -15 }, { at: 'despegar', n: 2, sound: 'air-long', gain: -14 }, { at: 'aterrizar', sound: 'whoosh-short', gain: -15 }, { at: 'suelo', sound: 'tick', gain: -14 },
      { at: 'técnico', sound: 'step1', gain: -19 }, { at: 'técnico', offset: .25, sound: 'step2', gain: -19 }, { at: 'revisa', sound: 'click', gain: -14 },
      { at: 'cada', sound: 'tick', gain: -16 }, { at: 'álabe', sound: 'tick2', gain: -16 }, { at: 'fan', sound: 'tick3', gain: -16 }, { at: 'ventilador', sound: 'whoosh-short', gain: -17 },
      { at: 'busca', sound: 'pop2', gain: -14 }, { at: 'sangre', sound: 'splash', gain: -18 }, { at: 'plumas', sound: 'pop', gain: -13 },
      { at: 'Pero', offset: -.12, sound: 'whoosh-drop', gain: -12 }, { at: 'esconderse', sound: 'pop', gain: -12 }, { at: 'dentro', sound: 'tick', gain: -14 },
      { at: 'mira', sound: 'switch', gain: -14 }, { at: 'cámara', sound: 'metal-click', gain: -13 }, { at: 'fina', sound: 'whoosh-soft', gain: -17 }, { at: 'boroscopio', sound: 'confirm2', gain: -15 },
      { at: 'Todo', n: 2, offset: -.05, sound: 'whoosh-soft', gain: -14 }, { at: 'Todo', n: 2, offset: .25, sound: 'book-place', gain: -11 },
      { at: 'compara', sound: 'book-open', gain: -10 }, { at: 'compara', offset: .15, sound: 'page-flip', gain: -14 }, { at: 'límites', sound: 'tick3', gain: -14 },
      { at: 'Sin', sound: 'click', gain: -14 }, { at: 'dentro', n: 3, sound: 'tick', gain: -16 }, { at: 'Despega', offset: -.1, sound: 'air-long', gain: -12 }, { at: 'Despega', sound: 'confirm', gain: -12 },
      { at: 'Fuera', sound: 'click', gain: -14 }, { at: 'queda', sound: 'error', gain: -15 }, { at: 'tierra', sound: 'hit', gain: -11 }, { at: 'tierra', offset: .15, sound: 'metal-heavy', gain: -16 },
      { at: 'repararlo', sound: 'metal-latch', gain: -13 }, { at: 'repararlo', offset: .3, sound: 'metal-click', gain: -14 },
      { at: 'Sigue', sound: 'sparkle', gain: -15 }
    ],
    tail: .7,
    scene
  };
};
