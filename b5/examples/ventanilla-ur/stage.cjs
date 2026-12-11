'use strict';
/* "¿Para qué sirve este agujerito de la ventanilla?" — the breather hole of a cabin window.
 * Relay: the cabin window from your seat, clouds drifting, a red ring on the tiny hole, magnifier, "?" →
 * cut-away of the wall: outer, middle and inner panes pop in with labels → a passenger's finger scratches
 * only the inner pane → the gap in the middle pane glows → cabin air flows through the hole, red arrows push
 * only on the outer pane (it bows) → the outer pane cracks and falls away, the arrows move to the middle pane,
 * it holds ✓ → droplets leave through the hole, back to the window: the fog clears → the window + a mini
 * cut-away with the middle pane marked RESERVA ✓ → shine, sparkles. */
module.exports = ({ lib, words, tx }) => {
  const S = (q, n) => words.start(q, n), E = (q, n) => words.end(q, n);
  const { G, P, pts, circle, rect, lin, out, inn, io, back, clamp, mix, polar, drawPoly, arc, check, cross, star, burst, hash, r2, arrow, magnifier } = lib;
  const { INK, RED, WHITE, GRAY, LIGHT, DARK, SKY, SHADE, LINE } = lib;
  const GLASS = '#C9DAEA', PANE = '#DCE9F4', SCRATCH = '#EEF3F7', OUT = '#E3ECF4', DROP = '#5B8DBF';
  const L = Array.from({ length: 9 }, (_, i) => words.list.find(w => w.line === i).start);
  const exitOf = (t, a) => { const u = lin(t, a - .08, a + .3); return { x: -1100 * inn(u), o: 1 - u }; };

  /* ---------------- the window from your seat ---------------- */
  const FW = { cx: 540, cy: 730, w: 400, h: 540, r: 150 };
  const holePt = (W = FW) => [W.cx, W.cy + W.h / 2 - 62];
  function cloud(x, y, k) { return `<g transform="translate(${r2(x)} ${r2(y)}) scale(${r2(k)})"><path d="M-80 20Q-90 -20 -50 -24Q-40 -60 0 -52Q36 -70 56 -30Q96 -30 90 10Q90 30 60 30L-60 30Q-82 30 -80 20Z" fill="#FFFFFF"/></g>`; }
  function frontWindow(t, { fog = 0, ring = 0, shine = -1 } = {}, W = FW) {
    const { cx, cy, w, h, r } = W, x0 = cx - w / 2, y0 = cy - h / 2;
    let s = rect(x0 - 70, y0 - 70, w + 140, h + 140, WHITE, INK, 10, r + 60);
    s += rect(x0 - 26, y0 - 26, w + 52, h + 52, SHADE, INK, 6, r + 22);
    const id = 'fwg' + Math.round(cx);
    s += `<defs><clipPath id="${id}"><rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="${r}"/></clipPath></defs><g clip-path="url(#${id})">`;
    s += `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="${GLASS}"/><rect x="${x0}" y="${y0 + h * .62}" width="${w}" height="${h * .38}" fill="#E1EAF3"/>`;
    for (let i = 0; i < 4; i++) { const x = x0 + ((hash(i) * 600 - t * (40 + 20 * i)) % 600 + 600) % 600 - 80; s += cloud(x, y0 + 90 + 120 * i, .6 + .25 * hash(i + 3)); }
    if (fog > 0) for (let i = 0; i < 14; i++) s += `<circle cx="${r2(x0 + 30 + (w - 60) * hash(i + 11))}" cy="${r2(y0 + 40 + (h - 80) * hash(i + 23))}" r="${r2(70 + 50 * hash(i + 31))}" fill="#FFFFFF" opacity="${r2(.55 * fog)}"/>`;
    if (shine >= 0 && shine <= 1) { const sx = mix(x0 - 200, x0 + w + 60, shine); s += `<path d="M${r2(sx)} ${y0 + h}L${r2(sx + 70)} ${y0 + h}L${r2(sx + 210)} ${y0}L${r2(sx + 140)} ${y0}Z" fill="#FFFFFF" opacity=".8"/>`; }
    s += '</g>' + `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="${r}" fill="none" stroke="${INK}" stroke-width="8"/>`;
    const [hx, hy] = holePt(W);
    s += circle(hx, hy, 7, DARK, INK, 2);
    if (ring > 0) s += drawPoly(arc(hx, hy, 34, -90, 270, 40), ring, RED, 7);
    return s;
  }

  /* ---------------- the cut-away: outside left, cabin right ---------------- */
  const OX = 290, OW = 48, MX = 500, MW = 34, IX = 710, IW = 16, YT = 470, YB = 960, HOLE = [870, 890];
  function crossSection(t, o = {}) {
    const { outer = 1, middle = 1, inner = 1, bow = 0, outerGone = 0, crack = 0, midRed = 0, labels = 1, scratch = 0, holeGlow = 0, sides = 1 } = o;
    let s = '';
    if (sides > 0) s += G(`<rect x="40" y="300" width="230" height="890" fill="${OUT}"/>` + tx('FUERA', 'title', 54, GRAY, 155, 600, 'middle') + tx('CABINA', 'title', 54, GRAY, 905, 560, 'middle'), { o: sides });
    s += rect(260, 300, 510, 140, SHADE, INK, 8, 0) + rect(260, 990, 510, 160, SHADE, INK, 8, 0);
    s += rect(270, 440, 490, 30, LIGHT, INK, 6, 4) + rect(270, 960, 490, 30, LIGHT, INK, 6, 4);
    // outer pane (bows outward under load; may crack and fall away)
    if (outer > 0) {
      const fall = outerGone, xo = -260 * inn(fall), ro = -18 * fall, oo = 1 - clamp(fall * 1.4);
      const b = 26 * bow;
      let p = P(`M${OX} ${YT}Q${OX - 2 * b} ${(YT + YB) / 2} ${OX} ${YB}L${OX + OW} ${YB}Q${OX + OW - 2 * b} ${(YT + YB) / 2} ${OX + OW} ${YT}Z`, INK, 7, PANE);
      if (crack > 0) p += drawPoly([[OX + 20, 560], [OX + 6, 610], [OX + 30, 660], [OX + 8, 720], [OX + 28, 780], [OX + 12, 840]], crack, RED, 7) + drawPoly([[OX + 30, 660], [OX + 4, 690]], clamp(crack * 2 - 1), RED, 6);
      s += G(p, { x: xo, o: oo * outer, r: ro });
    }
    if (middle > 0) {
      const mc = midRed > 0 ? RED : INK;
      s += G(rect(MX, YT, MW, HOLE[0] - YT, PANE, INK, 6, 4) + rect(MX, HOLE[1], MW, YB - HOLE[1], PANE, INK, 6, 4), { o: middle });
      if (midRed > 0) s += rect(MX - 10, YT - 8, MW + 20, YB - YT + 16, 'none', RED, 8, 10).replace('<rect', `<rect opacity="${r2(midRed)}"`);
      if (holeGlow > 0) s += drawPoly(arc(MX + MW / 2, (HOLE[0] + HOLE[1]) / 2, 40, -90, 270, 40), holeGlow, RED, 7);
    }
    if (inner > 0) {
      let p = rect(IX, YT + 10, IW, YB - YT - 50, SCRATCH, GRAY, 5, 4);
      for (let i = 0; i < 6; i++) { const q = clamp(scratch * 6 - i); if (q > 0) p += drawPoly([[IX + 2, 760 + 24 * i], [IX + IW - 2, 776 + 24 * i]], q, DARK, 4); }
      s += G(p, { o: inner });
    }
    if (labels > 0) {
      const lab = (txt, x, d) => { const q = back(lin(t, d, d + .22)); return q > 0 ? G(tx(txt, 'title', 42, INK, 0, 0, 'middle'), { x, y: 410, s: q, o: labels }) : ''; };
      const t0 = S('tres');
      s += lab('EXTERIOR', OX + 52, t0 + .05) + lab('MEDIO', MX + 17, t0 + .25) + lab('INTERIOR', IX - 14, t0 + .45);
    }
    return s;
  }
  function airDots(t, p, fade = 1) { // cabin air → under the inner pane → through the hole → into the outer gap
    const path = [[880, 945], [760, 945], [640, 920], [MX + MW + 8, 880], [MX - 6, 880], [400, 820], [380, 700], [372, 580]];
    let s = '';
    for (let i = 0; i < 9; i++) { const u = ((t * .55 + i / 9) % 1) * p; if (u <= 0) continue; const q = lib.partial(path, u), pt = q[q.length - 1]; s += `<circle cx="${r2(pt[0])}" cy="${r2(pt[1])}" r="9" fill="${SKY}" stroke="${INK}" stroke-width="3" opacity="${r2(fade * Math.min(1, u * 6))}"/>`; }
    return s;
  }
  function pushArrows(x0, x1, p, ys = [570, 690, 810]) { let s = ''; ys.forEach((y, i) => { s += arrow(x0, y, x1, y, clamp(p * 3 - i * .4), RED, 10); }); return s; }

  /* ---------------- scene ---------------- */
  function scene(t) {
    let s = '';
    const tA = S('agujerito'), tV = S('ventanilla'), tRet = S('ventanilla', 3) - .1;
    // 0. hook: the window, the hole ringed, magnifier, "?"
    if (t < L[1] + .3) {
      const xo = exitOf(t, L[1]);
      let g = frontWindow(t, { ring: clamp(.6 + t / .3) });
      const pu = 1 + .12 * Math.sin(t * 7);
      const [hx, hy] = holePt();
      g += G(drawPoly(arc(0, 0, 46, -90, 270, 40), 1, RED, 6, 'stroke-dasharray="10 8"'), { x: hx, y: hy, s: pu });
      const mp = lin(t, tA - .1, tA + .25);
      if (mp > 0) g += magnifier(850, 1010, 140, rect(-200, -200, 400, 400, GLASS, 'none', 0, 0) + rect(-200, 40, 400, 200, '#E1EAF3', 'none', 0, 0) + circle(0, 0, 30, DARK, INK, 6) + circle(-8, -8, 8, GRAY, 'none', 0), mp, [hx + 10, hy + 10]);
      const q = back(lin(t, tV - .08, tV + .2));
      if (q > 0) g += G(tx('?', 'title', 230, RED, 0, 80, 'middle'), { x: 900, y: 470, s: q * (1 + .04 * Math.sin((t - tV) * 9)), r: 6 * Math.sin((t - tV) * 5) });
      s += G(g, { x: xo.x, o: xo.o });
    }
    // 1–6. the cut-away
    if (t > L[1] - .15 && t < tRet + .35) {
      const e = out(lin(t, L[1] - .15, L[1] + .25)), xf = lin(t, tRet - .05, tRet + .3);
      const tR = S('rompiera'), tM2 = S('medio', 2);
      const o = {
        outer: back(lin(t, S('tres') - .05, S('tres') + .2)) * 1, middle: back(lin(t, S('tres') + .15, S('tres') + .4)), inner: back(lin(t, S('tres') + .35, S('tres') + .6)),
        labels: 1 - lin(t, L[2] - .2, L[2] + .1) * .65,
        scratch: lin(t, S('rayones') - .3, S('rayones') + .5) * (1 - lin(t, L[3] - .1, L[3] + .3)),
        holeGlow: lin(t, S('agujerito', 2) - .05, S('agujerito', 2) + .3) * (1 - lin(t, L[4] + .3, L[4] + .6)),
        midRed: lin(t, S('medio') - .1, S('medio') + .15) * (1 - lin(t, L[4] - .1, L[4] + .2)) + lin(t, tM2 - .1, tM2 + .15) * (1 - lin(t, L[6] - .2, L[6] + .1)),
        bow: io(lin(t, S('empuja') - .1, S('empuja') + .4)) * (1 - lin(t, tR - .1, tR + .1)),
        crack: lin(t, tR - .05, tR + .3), outerGone: lin(t, tR + .35, tR + .95) * (1 - lin(t, L[6] - .25, L[6] - .05))
      };
      if (t > L[6] - .25) { o.crack = 0; o.outerGone = 0; o.outer = out(lin(t, L[6] - .25, L[6] + .1)); }
      let g = crossSection(t, o);
      // passenger's finger on the inner pane
      const pin = out(lin(t, L[2] - .1, L[2] + .45)), pout = inn(lin(t, L[3] - .15, L[3] + .35));
      if (pin > 0 && pout < 1) {
        const rub = lin(t, S('rayones') - .3, S('rayones') + .5) > 0 && t < S('rayones') + .5 ? 40 * Math.sin((t - S('rayones')) * 14) : 0;
        const touch = io(lin(t, S('protege') - .3, S('protege')));
        const x = mix(1150, 900, pin) + 400 * pout, hand = [mix(x - 120, IX + IW + 8, touch), mix(950, 830 + rub, touch)];
        const a = lib.actor({ x, feetY: 1150, s: 1.1, hand, look: -1, walk: pin < 1 || pout > 0 ? 1 : 0, step: t * 11 });
        g += a.svg;
      }
      // air through the hole, pressure on the outer pane
      const ad = lin(t, S('aire') - .6, S('aire')) * (1 - lin(t, tR - .2, tR + .2));
      if (ad > 0) g += airDots(t, 1, ad);
      const pa = lin(t, S('presión') - .05, S('presión') + .4) * (1 - lin(t, tR - .1, tR + .1));
      if (pa > 0) g += pushArrows(MX - 8, OX + OW + 10 + 10 * Math.sin(t * 8), pa);
      // backup: the arrows move to the middle pane, it holds
      const pb = lin(t, tM2 - .1, tM2 + .35) * (1 - lin(t, L[6] - .25, L[6]));
      if (pb > 0) g += pushArrows(IX - 10, MX + MW + 10 + 8 * Math.sin(t * 8), pb);
      if (t > tR - .05 && t < tR + .6) g += burst(OX + 20, 700, tR, t, { n: 9, r0: 30, r1: 120, c: RED, w: 7, dur: .5 });
      const ck = lin(t, S('resiste') - .05, S('resiste') + .25) * (1 - lin(t, L[6] - .25, L[6]));
      if (ck > 0) g += check(150, 800, 150, ck);
      // moisture leaves through the hole
      const md = lin(t, S('humedad') - .3, S('humedad') + .1);
      if (md > 0) { const path = [[380, 600], [400, 760], [MX - 6, 880], [MX + MW + 10, 880], [640, 900], [760, 945], [900, 945]]; for (let i = 0; i < 6; i++) { const u = clamp(((t - S('humedad') + .3) * .7 + i * .14) % 1.2); if (u >= 1) continue; const q = lib.partial(path, u), p = q[q.length - 1]; g += `<path d="M${r2(p[0])} ${r2(p[1] - 14)}Q${r2(p[0] + 10)} ${r2(p[1])} ${r2(p[0])} ${r2(p[1] + 8)}Q${r2(p[0] - 10)} ${r2(p[1])} ${r2(p[0])} ${r2(p[1] - 14)}Z" fill="${DROP}" stroke="${INK}" stroke-width="3"/>`; } }
      s += G(g, { x: 1000 * (1 - e) - 1100 * inn(xf), o: e * (1 - xf) });
    }
    // 6–8. back to the window: the fog clears; the backup pane
    if (t > tRet - .1) {
      const e = out(lin(t, tRet - .1, tRet + .3)), k = io(lin(t, L[7] - .1, L[7] + .4));
      const fog = (1 - io(lin(t, S('empaña') - .05, S('menos') + .45)));
      const W = { cx: mix(540, 330, k), cy: 740, w: mix(400, 330, k), h: mix(540, 450, k), r: mix(150, 124, k) };
      const ring = lin(t, S('diminuto') - .1, S('diminuto') + .25);
      let g = frontWindow(t, { fog, ring, shine: lin(t, S('Sigue') - .05, S('Sigue') + .8) }, W);
      if (ring > 0) { const [hx, hy] = holePt(W); g += burst(hx, hy, S('diminuto'), t, { n: 8, r0: 40, r1: 80, c: RED, w: 6 }); }
      const mi = back(lin(t, L[7] + .1, L[7] + .45));
      if (mi > 0) {
        const red = lin(t, S('reserva') - .1, S('reserva') + .15);
        g += G(crossSection(t, { labels: 0, sides: 0, midRed: red }), { x: 565, y: 330, s: .55 * mi });
        const lb = back(lin(t, S('reserva') - .05, S('reserva') + .2));
        if (lb > 0) g += G(tx('RESERVA', 'title', 58, RED, 0, 0, 'middle'), { x: 840, y: 1040, s: lb });
        const ck = lin(t, E('reserva') - .05, E('reserva') + .25);
        if (ck > 0) g += check(960, 1110, 100, ck);
      }
      for (const [x, y, d] of [[180, 470, 0], [520, 520, .15], [160, 1000, .3], [980, 520, .45]]) { const q = lin(t, S('Sigue') + d, S('Sigue') + d + .3); if (q > 0) g += star(x, y, 26 * back(q) * (1 + .2 * Math.sin((t - S('Sigue') - d) * 7)), 1); }
      s += G(g, { x: 1000 * (1 - e), o: e });
    }
    return s;
  }

  return {
    titles: [
      { time: 0, parts: [['¿PARA QUÉ', 'ink'], ['ESTE AGUJERO?', 'red']] },
      { at: 'suele', offset: -.6, parts: [['TRES', 'ink'], ['PANELES', 'red']] },
      { at: 'está', offset: -.6, parts: [['EL AGUJERO,', 'ink'], ['EN EL MEDIO', 'red']] },
      { at: 'Deja', offset: -.1, parts: [['EMPUJA', 'ink'], ['EL EXTERIOR', 'red']] },
      { at: 'Si', offset: -.1, parts: [['PANEL DE', 'ink'], ['RESERVA', 'red']] },
      { at: 'deja', n: 2, offset: -.3, parts: [['MENOS', 'ink'], ['EMPAÑADO', 'red']] },
      { at: 'Sigue', offset: -.1, parts: [['MAÑANA,', 'ink'], ['OTRO DATO', 'red']] }
    ],
    keys: ['agujerito', 'tres', 'protege', 'medio', 'exterior', 'resiste', 'humedad', 'reserva'],
    punch: ['agujerito', 'tres', 'rayones', { at: 'medio' }, 'empuja', 'rompiera', 'resiste', 'reserva'],
    gestures: [{ at: 'ventanilla', kind: 'palms' }, { at: 'tres', kind: 'count' }, { at: 'medio', kind: 'point' }, { at: 'rompiera', kind: 'stop' }, { at: 'reserva', kind: 'up' }, { at: 'Sigue', kind: 'point' }],
    sfx: [
      { time: 0, sound: 'air-short', gain: -18 }, { time: .08, sound: 'tick', gain: -16 },
      { at: 'agujerito', sound: 'pop2', gain: -13 }, { at: 'ventanilla', offset: .05, sound: 'pop', gain: -12 },
      { at: 'suele', offset: -.9, sound: 'whoosh', gain: -14 }, { at: 'tres', sound: 'tick', gain: -14 }, { at: 'tres', offset: .2, sound: 'tick2', gain: -14 }, { at: 'tres', offset: .4, sound: 'tick3', gain: -14 },
      { at: 'acrílico', sound: 'sparkle', gain: -18 },
      { at: 'El', offset: -.1, sound: 'step1', gain: -19 }, { at: 'dentro', sound: 'step2', gain: -19 }, { at: 'protege', sound: 'click', gain: -15 }, { at: 'rayones', offset: -.25, sound: 'rub1', gain: -15 }, { at: 'rayones', offset: .1, sound: 'rub3', gain: -15 },
      { at: 'agujerito', n: 2, sound: 'pop2', gain: -13 }, { at: 'medio', sound: 'tick2', gain: -14 },
      { at: 'aire', offset: -.3, sound: 'air-long', gain: -14 }, { at: 'empuja', sound: 'whoosh-soft', gain: -13 }, { at: 'solo', n: 2, sound: 'confirm2', gain: -15 },
      { at: 'rompiera', sound: 'crack', gain: -10 }, { at: 'rompiera', offset: .4, sound: 'whoosh-drop', gain: -13 }, { at: 'medio', n: 2, sound: 'metal-heavy', gain: -15 }, { at: 'resiste', sound: 'confirm', gain: -12 },
      { at: 'humedad', offset: -.2, sound: 'bubble', gain: -15 }, { at: 'ventanilla', n: 3, sound: 'whoosh-soft', gain: -14 }, { at: 'empaña', sound: 'air-short', gain: -15 },
      { at: 'Un', offset: -.1, sound: 'whoosh-short', gain: -15 }, { at: 'diminuto', sound: 'pop', gain: -13 }, { at: 'reserva', sound: 'confirm2', gain: -12 }, { at: 'Sigue', sound: 'sparkle', gain: -12 }
    ],
    tail: .7,
    scene
  };
};
