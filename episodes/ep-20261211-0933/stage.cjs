'use strict';
/* ¿Para qué sirve el agujerito de la ventanilla? — big window with the hole (hook) →
 * El Técnico sits in a window seat, the window fans out into 3 panes → cross-section:
 * inner pane scratched → hole opens in the middle pane → air through the hole, pressure
 * on the outer pane → he stands beside it → the outer cracks, the middle holds. */
module.exports = ({ lib, words, tx }) => {
  const S = (q, n) => words.start(q, n);
  const { G, P, pts, circle, rect, lin, out, io, back, clamp, mix, arrow, check, burst, star, drawPoly, INK, RED, WHITE, GRAY, LIGHT, DARK, SKY } = lib;
  const SEAT = { x: 300, y: 1000, s: .78 };
  const T = {
    seat: S('Tu') - .25, tres: S('tres'), pan: S('paneles'), acr: S('acrílico'),
    cs: S('dentro') - .25, scr: S('arañazos'), hole: S('agujerito', 2), medio: S('medio'),
    aire: S('aire'), pres: S('presión'), fuera2: S('fuera', 2), fuerte: S('fuerte'), aguantarla: S('aguantarla'),
    reserva: S('reserva'), falla: S('falla'), aguanta: S('aguanta'), sigue: S('Sigue'), manana: S('mañana')
  };
  const win0 = lib.cabinSeat(SEAT.x, SEAT.y, SEAT.s).window;

  /* Big front view of a cabin window (hook), centre cx, cy, scale k. */
  function bigWindow(cx, cy, k, t, ring) {
    const id = 'bwclip';
    let s = rect(cx - 180 * k, cy - 270 * k, 360 * k, 540 * k, WHITE, INK, 12 * k, 175 * k);
    s += rect(cx - 130 * k, cy - 215 * k, 260 * k, 430 * k, SKY, INK, 7 * k, 125 * k);
    const drift = ((t * 26) % 320) - 160;
    s += `<defs><clipPath id="${id}"><rect x="${cx - 126 * k}" y="${cy - 211 * k}" width="${252 * k}" height="${422 * k}" rx="${121 * k}"/></clipPath></defs><g clip-path="url(#${id})" opacity=".92">`
      + [[-30, -90, 46], [10, -110, 58], [50, -88, 42]].map(([dx, dy, r]) => circle(cx + (dx + drift) * k, cy + dy * k, r * k, WHITE, 'none', 0)).join('') + '</g>';
    s += rect(cx - 150 * k, cy - 262 * k, 300 * k, 40 * k, LIGHT, INK, 5 * k, 18 * k);
    s += circle(cx, cy + 165 * k, 11 * k, INK, INK, 0);
    if (ring > 0) s += G(circle(cx, cy + 165 * k, (34 + 6 * Math.sin(t * 7)) * k, 'none', RED, 8 * k), { o: ring });
    return s;
  }

  /* Seat scene (lines 1–2): the window fans out into three panes on "tres paneles de acrílico". */
  function seatScene(t) {
    const seat = lib.cabinSeat(SEAT.x, SEAT.y, SEAT.s, { side: 'right', hole: lin(t, T.seat + .4, T.seat + .7) * (1 - lin(t, T.tres - .1, T.tres + .2)) });
    const [wx, wy] = seat.window, s = SEAT.s;
    let fan = '';
    // exploded view: middle and outer panes slide out to the right of the window, inner stays in place
    [[0, T.tres], [1, T.pan], [2, T.acr]].forEach(([i, t0]) => {
      const p = i === 0 ? 1 : out(lin(t, t0 - .05, t0 + .35)), q = back(lin(t, t0 - .05, t0 + .3)); if (q <= 0) return;
      const dx = i * 150 * p, x = wx + dx, w = 172 * s, h = 270 * s, sc = i === 0 ? 1 + .12 * Math.sin(Math.PI * lin(t, t0 - .05, t0 + .3)) : Math.max(.01, q);
      let pane = rect(-w / 2, -h / 2, w, h, i === 0 ? SKY : WHITE, i === 0 ? INK : RED, i === 0 ? 0 : 7, 84 * s);
      if (i === 1) pane += circle(0, 92 * s, 9, INK, INK, 0) + circle(0, 92 * s, 24, 'none', RED, 5);
      if (i > 0) fan += P(`M${wx + (i - 1) * 150 * p + 70 * s} ${wy - 100 * s}L${x - 70 * s} ${wy - 100 * s}`, GRAY, 4, 'none', 'stroke-dasharray="10 9"');
      fan += G(pane, { x, y: wy, s: sc, o: i === 0 ? lin(t, t0 - .1, t0) * (1 - lin(t, t0 + .4, t0 + .5)) : 1 });
    });
    return { back: seat.back + fan, front: seat.front };
  }

  /* Cross-section (lines 3–8), side view: cabin on the left, outside on the right. */
  const IN = { x: 200, w: 30, y0: 520, y1: 945 }, MID = { x: 380, w: 40, y0: 470, y1: 1030 }, OUT = { x: 540, w: 56, y0: 448, y1: 1052 };
  const HOLE_Y = 962;
  function section(t) {
    let s = rect(610, 330, 200, 850, SKY, 'none', 0, 0).replace('<rect', '<rect opacity=".35"');
    // lining around the inner pane, skin around the outer, seal channel holding middle + outer
    s += rect(190, 440, 50, 80, LIGHT, INK, 6, 10) + rect(190, 975, 50, 130, LIGHT, INK, 6, 10);
    s += rect(596, 430, 26, 30, GRAY, INK, 6, 6) + rect(596, 1040, 26, 50, GRAY, INK, 6, 6);
    s += P(pts([[370, 486], [370, 430], [606, 430], [606, 448]]), DARK, 12) + P(pts([[370, 1014], [370, 1070], [606, 1070], [606, 1052]]), DARK, 12);
    // inner pane + scratches
    s += rect(IN.x, IN.y0, IN.w, IN.y1 - IN.y0, WHITE, INK, 7, 8);
    [[600, 0], [680, .15], [770, .3], [850, .45]].forEach(([y, d]) => {
      const p = lin(t, T.scr - .15 + d * .6, T.scr + .15 + d * .6);
      s += drawPoly([[IN.x - 14, y + 16], [IN.x + 8, y - 4], [IN.x + 22, y + 10], [IN.x + IN.w + 12, y - 12]], p, RED, 7);
    });
    // middle pane (hole opens), bows a little when it takes the load at the end
    const gap = 26 * out(lin(t, T.hole - .05, T.hole + .25)), bowM = 14 * out(lin(t, T.falla + .1, T.falla + .5));
    const slab = (x, w, y0, y1, bow, fill, sw) => P(`M${x} ${y0}Q${x + bow * 2} ${(y0 + y1) / 2} ${x} ${y1}L${x + w} ${y1}Q${x + w + bow * 2} ${(y0 + y1) / 2} ${x + w} ${y0}Z`, INK, sw, fill);
    if (gap < 1) s += slab(MID.x, MID.w, MID.y0, MID.y1, bowM, WHITE, 7);
    else s += slab(MID.x, MID.w, MID.y0, HOLE_Y - gap / 2, bowM * .8, WHITE, 7) + rect(MID.x, HOLE_Y + gap / 2, MID.w, MID.y1 - HOLE_Y - gap / 2, WHITE, INK, 7, 4);
    // outer pane: bows out under pressure, cracks when it fails
    const bowO = 16 * out(lin(t, T.pres, T.pres + .5)) * (1 - lin(t, T.falla, T.falla + .3));
    s += slab(OUT.x, OUT.w, OUT.y0, OUT.y1, bowO, WHITE, lin(t, T.fuerte - .1, T.fuerte + .2) * (1 - lin(t, T.falla, T.falla + .2)) * 6 + 7);
    const cp = lin(t, T.falla - .05, T.falla + .25);
    s += drawPoly([[OUT.x + 8, 560], [OUT.x + 40, 640], [OUT.x + 14, 700], [OUT.x + 46, 790], [OUT.x + 20, 860]], cp, RED, 7);
    s += drawPoly([[OUT.x + 40, 640], [OUT.x + 54, 610]], cp, RED, 6) + drawPoly([[OUT.x + 46, 790], [OUT.x + 56, 820]], cp, RED, 6);
    s += burst(OUT.x + 30, 700, T.falla, t, { n: 7, r0: 40, r1: 110 });
    // hole ring
    const hp = back(lin(t, T.hole, T.hole + .3));
    if (hp > 0) s += G(circle(MID.x + MID.w / 2, HOLE_Y, 30 + 4 * Math.sin(t * 7), 'none', RED, 7), { o: Math.min(1, hp) * (1 - lin(t, T.pres + .4, T.pres + .8)) }) + burst(MID.x + MID.w / 2, HOLE_Y, T.hole, t, { n: 8, r0: 36, r1: 90 });
    // air through the hole, then pressure arrows on the outer pane (moving to the middle pane when the outer fails)
    const airOn = lin(t, T.aire - .2, T.aire) * (1 - lin(t, T.pres + .6, T.pres + 1));
    if (airOn > 0) {
      const path = [[80, 962], [280, 962], [MID.x + MID.w / 2, HOLE_Y], [480, 962], [480, 600]];
      for (let i = 0; i < 6; i++) {
        const u = ((t - T.aire) * .7 + i / 6) % 1; if (u < 0) continue;
        const pt = lib.partial(path, u).slice(-1)[0];
        s += G(circle(pt[0], pt[1], 11, WHITE, INK, 5), { o: airOn });
      }
    }
    const pa = lin(t, T.pres - .05, T.pres + .35) * (1 - lin(t, T.falla + .05, T.falla + .25));
    const pb = lin(t, T.falla + .15, T.falla + .5);
    [560, 680, 800, 920].forEach((y, i) => {
      if (pa > 0) s += arrow(450, y, OUT.x - 8 + bowO * .8, y, clamp(pa * 1.3 - i * .1), RED, 10);
      if (pb > 0) s += arrow(256, y, MID.x - 8 + bowM * .8, y, clamp(pb * 1.3 - i * .1), RED, 10);
    });
    // labels and verdicts
    const lab = (text, x, t0, color = INK) => { const p = back(lin(t, t0 - .05, t0 + .25)); return p > 0 ? G(tx(text, 'title', 46, color, 0, 0, 'middle'), { x, y: 408, s: Math.max(.01, p) }) : ''; };
    s += lab('DENTRO', IN.x + IN.w / 2, T.cs + .55) + lab('MEDIO', MID.x + MID.w / 2, T.medio) + lab('FUERA', OUT.x + OUT.w / 2, T.fuera2);
    const fp = back(lin(t, T.fuerte, T.fuerte + .3)) * (1 - lin(t, T.falla, T.falla + .2));
    if (fp > 0) s += G(tx('FUERTE', 'title', 60, RED, 0, 0, 'middle'), { x: 712, y: 640, s: Math.max(.01, fp), r: -6 }) + check(712, 770, 96, lin(t, T.aguantarla - .05, T.aguantarla + .3) * (1 - lin(t, T.falla, T.falla + .2)));
    const rp = back(lin(t, T.reserva - .05, T.reserva + .25));
    if (rp > 0) s += G(tx('RESERVA', 'title', 56, RED, 0, 0, 'middle'), { x: MID.x + MID.w / 2, y: 1152, s: Math.max(.01, rp) });
    s += check(110, 760, 110, lin(t, T.aguanta - .05, T.aguanta + .3));
    // last line: shine on the middle pane + sparkles
    const sh = lin(t, T.sigue, T.sigue + .9);
    if (sh > 0 && sh < 1) s += P(`M${MID.x - 10} ${mix(MID.y1, MID.y0, sh) + 60}L${MID.x + MID.w + 10} ${mix(MID.y1, MID.y0, sh)}`, WHITE, 14, 'none', 'opacity=".9"');
    [[110, 650], [150, 830], [70, 870]].forEach(([x, y], i) => { const o = lin(t, T.manana + i * .12, T.manana + i * .12 + .2) * (1 - lin(t, T.manana + .7 + i * .12, T.manana + 1 + i * .12)); if (o > 0) s += star(x, y, 22, o); });
    return s;
  }

  function layers(t) {
    const k = io(lin(t, T.seat, T.seat + .55)), exit = io(lin(t, T.cs, T.cs + .5));
    let back = '', front = '';
    if (t < T.seat + .6) back += bigWindow(mix(540, win0[0], k), mix(720, win0[1], k), mix(1.35, .477, k), t, 1 - k);
    if (t > T.seat && exit < 1) {
      const sc = seatScene(t), o = lin(t, T.seat, T.seat + .4) * (1 - lin(t, T.cs + .2, T.cs + .5));
      back = G(sc.back, { x: -620 * exit, o }) + back;
      front = G(sc.front, { x: -620 * exit, o });
    }
    if (t > T.cs) back += G(section(t), { x: 700 * (1 - out(lin(t, T.cs + .1, T.cs + .6))) });
    return { back, front };
  }

  return {
    titles: [
      { time: 0, parts: [['¿PARA QUÉ', 'ink'], ['EL AGUJERO?', 'red']] },
      { at: 'tres', offset: -.1, parts: [['TRES', 'red'], ['PANELES', 'ink']] },
      { at: 'agujerito', n: 2, offset: -.1, parts: [['EL DEL', 'ink'], ['MEDIO', 'red']] },
      { at: 'presión', offset: -.1, parts: [['LA', 'ink'], ['PRESIÓN', 'red']] },
      { at: 'reserva', offset: -.1, parts: [['DE', 'ink'], ['RESERVA', 'red']] },
      { at: 'Sigue', offset: -.1, parts: [['MAÑANA,', 'ink'], ['OTRO DATO', 'red']] }
    ],
    moves: [
      { at: 'Tu', offset: -.3, to: { x: SEAT.x, y: SEAT.y, s: SEAT.s, pose: 'sit' } },
      { at: 'dentro', offset: -.55, to: 'corner' },
      { at: 'fuerte', offset: -.7, to: { x: 910, y: 1175, s: .66, pose: 'stand' } }
    ],
    gestures: [
      { at: 'agujerito', kind: 'wow' }, { at: 'ventanilla', n: 2, kind: 'point-right' },
      { at: 'fuerte', kind: 'point' }, { at: 'falla', kind: 'wow' }, { at: 'aguanta', kind: 'palms' }, { at: 'Sigue', kind: 'up' }
    ],
    punch: ['agujerito', 'tres', { at: 'agujerito', n: 2 }, 'presión', 'falla'],
    sfx: [
      { time: 0, sound: 'whoosh', gain: -13 }, { at: 'agujerito', sound: 'pop', gain: -14 },
      { at: 'Tu', offset: -.3, sound: 'whoosh-soft', gain: -15 }, { at: 'Tu', sound: 'step1', gain: -16 }, { at: 'tiene', sound: 'step2', gain: -16 },
      { at: 'tres', sound: 'pop2', gain: -14 }, { at: 'paneles', sound: 'pop2', gain: -15 }, { at: 'acrílico', sound: 'pop2', gain: -15 },
      { at: 'dentro', offset: -.5, sound: 'whoosh', gain: -14 }, { at: 'arañazos', offset: -.1, sound: 'rub2', gain: -14 },
      { at: 'agujerito', n: 2, sound: 'pop', gain: -13 }, { at: 'aire', sound: 'air-long', gain: -16 }, { at: 'presión', sound: 'whoosh-drop', gain: -14 },
      { at: 'fuerte', offset: -.6, sound: 'step1', gain: -16 }, { at: 'fuerte', sound: 'metal-hit', gain: -15 }, { at: 'aguantarla', sound: 'confirm', gain: -15 },
      { at: 'reserva', sound: 'pop', gain: -15 }, { at: 'falla', sound: 'crack', gain: -12 }, { at: 'aguanta', sound: 'confirm2', gain: -14 },
      { at: 'mañana', sound: 'sparkle', gain: -15 }
    ],
    tail: .7,
    scene: t => layers(t).back,
    front: t => layers(t).front
  };
};
