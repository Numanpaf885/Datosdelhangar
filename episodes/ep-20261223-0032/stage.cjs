'use strict';
/* "¿Cómo se prueba esta caja sin llamar al rescate?" — the emergency locator transmitter (ELT).
 * Relay: a hand hesitates over the orange box's knob, a rescue helicopter waits, big "?" →
 * the box flies into the tail of an airliner (magnifier on it, arrow to the tail) →
 * the plane noses into the ground (cartoon jolt); close-up: a spring-mass sensor slams its contact, the light blinks →
 * waves from the antenna to a satellite, a beam down to the helicopter, its rotor starts →
 * the battery slides out; the date sticker on the outside, magnifier on a calendar, a pen writes →
 * re-hook (¡OJO!): in a hangar a mechanic turns the knob to ON, waves go up, the helicopter lifts off: stamp REAL →
 * payoff: the knob turns to its third position, tag PRUEBA (El Técnico beside it), a flagged wave flies up →
 * the satellite relays it to a ground station; the screen marks it PRUEBA ✓, the card is swiped away, the helicopter stays put. */
module.exports = ({ lib, words, tx, textWidth }) => {
  const S = (q, n) => words.start(q, n), E = (q, n) => words.end(q, n);
  const { G, about, P, pts, circle, rect, lin, out, inn, io, back, clamp, mix, polar, drawPoly, arc, check, star, burst, r2, hash, magnifier, arrow } = lib;
  const { INK, RED, WHITE, GRAY, LIGHT, DARK, SKY, SHADE, ORANGE } = lib;
  const OR2 = '#C9661A', METAL = '#E4DFD7', GOLD = '#E8C35A', LEDOFF = '#6E3A30', PAD = '#CFC8BD', CREAM = '#F3E7C6';
  const NL = words.list.reduce((m, w) => Math.max(m, w.line), 0) + 1;
  const L = Array.from({ length: NL }, (_, i) => words.list.find(w => w.line === i).start);
  const exitOf = (t, a) => { const u = lin(t, a - .08, a + .3); return { x: -1100 * inn(u), o: 1 - u }; };
  const enterOf = (t, a) => out(lin(t, a - .15, a + .3));
  const pulseAt = (t, a, k = .1) => 1 + k * back(lin(t, a - .05, a + .2)) - k * lin(t, a + .2, a + .5);
  const shakeAt = (t, a, amp = 9, d = .45) => t > a ? amp * Math.sin((t - a) * 55) * (1 - lin(t, a, a + d)) : 0;
  function mixHex(a, b, u) { u = clamp(u); const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(mix(v, B[i], u)).toString(16).padStart(2, '0')).join(''); }

  /* ---------------- drawings ---------------- */
  const KNOB = [-95, -6], LED = [-95, 42], CONN = [110, -128], STICK = [78, 4];
  // the ELT, front view, centred at the origin (340×210). lever: 1 = ON, 0 = ARM, -1 = third (test) position
  function elt({ lever = 0, led = 0, t = 0, stub = 1 } = {}) {
    let s = rect(-195, 74, 50, 34, GRAY, INK, 6, 6) + rect(145, 74, 50, 34, GRAY, INK, 6, 6);
    if (stub) s += P('M110 -128Q110 -170 152 -190', INK, 10);
    s += rect(92, -130, 36, 28, METAL, INK, 6, 4);
    s += rect(-170, -105, 340, 210, ORANGE, INK, 9, 24);
    s += P('M-146 -74L146 -74', OR2, 8) + P('M-146 80L146 80', OR2, 8);
    s += rect(-150, -58, 110, 124, WHITE, INK, 6, 12);
    for (const a of [-140, -90, -40]) s += P(pts([polar(KNOB[0], KNOB[1], 36, a), polar(KNOB[0], KNOB[1], 47, a)]), INK, 5);
    const a = -90 - 50 * lever;
    s += circle(KNOB[0], KNOB[1], 28, DARK, INK, 6) + P(pts([KNOB, polar(KNOB[0], KNOB[1], 24, a)]), WHITE, 8);
    const on = led > 0 ? led * (Math.sin(t * 13) > -.3 ? 1 : .25) : 0;
    s += circle(LED[0], LED[1], 14, led > 0 ? mixHex(LEDOFF, RED, on) : LEDOFF, INK, 5);
    if (on > .5) for (let i = 0; i < 8; i++) s += P(pts([polar(LED[0], LED[1], 20, i * 45), polar(LED[0], LED[1], 34, i * 45)]), RED, 5);
    s += rect(8, -50, 140, 108, WHITE, INK, 6, 10);
    s += P('M68 -27L132 -27M68 -7L132 -7M24 18L132 18M24 38L108 38', LIGHT, 6);
    s += rect(22, -40, 34, 32, WHITE, INK, 4, 4) + P('M22 -30L56 -30', RED, 6);
    return s;
  }
  // battery pack centred at the origin (230×120)
  function battery() {
    let s = rect(115, -24, 22, 48, GRAY, INK, 6, 4) + rect(-115, -60, 230, 120, CREAM, INK, 8, 14);
    s += rect(-115, -60, 70, 120, RED, INK, 8, 14) + P('M-45 -56L-45 56', INK, 6);
    s += P('M10 -34L-14 6L8 6L-8 38L30 -6L8 -6L22 -34Z', INK, 5, GOLD);
    return s;
  }
  // satellite centred at the origin
  function satellite() {
    let s = '';
    for (const x0 of [-200, 70]) { s += rect(x0, -32, 130, 64, SKY, INK, 6, 4); for (let i = 1; i < 4; i++) s += P(`M${x0 + i * 32.5} -32L${x0 + i * 32.5} 32`, INK, 3); s += P(`M${x0} 0L${x0 + 130} 0`, INK, 3); }
    s += P('M-70 0L-42 0M42 0L70 0', INK, 7);
    s += rect(-42, -48, 84, 96, GOLD, INK, 7, 8);
    s += P('M0 48L0 66', INK, 6) + P('M-28 66Q0 96 28 66Z', INK, 6, WHITE);
    return s;
  }
  // rescue helicopter, side view facing right; spin = rotor phase (0 = stopped), light 0..1
  function heli(spin = 0, light = 0) {
    let s = P('M-70 74L132 74M-46 52L-54 74M96 52L104 74', INK, 8);
    s += P('M-80 -12L-268 -34L-268 -2L-80 26Z', INK, 7, WHITE);
    s += P('M-290 -64L-258 -64L-246 0L-278 0Z', INK, 6, RED);
    const tr = 24 * Math.abs(Math.cos(spin * 1.3)) + 6;
    s += P(`M-272 ${r2(-30 - tr)}L-272 ${r2(-30 + tr)}`, INK, 6);
    s += P('M-92 0Q-92 -62 0 -64L60 -64Q132 -62 142 0Q142 54 80 54L-62 54Q-92 54 -92 0Z', INK, 8, WHITE);
    s += P('M62 -56Q122 -52 132 -6L62 -6Z', INK, 6, SKY) + P('M-90 22L138 22', RED, 14);
    s += rect(-8, -84, 22, 22, GRAY, INK, 5, 4);
    const hl = spin ? 50 + 190 * Math.abs(Math.cos(spin)) : 240;
    s += P(`M${r2(3 - hl)} -88L${r2(3 + hl)} -88`, INK, 9);
    s += circle(36, -70, 10, light > 0 ? mixHex(LIGHT, RED, light) : LIGHT, INK, 4);
    return s;
  }
  // radio waves leaving (x, y) toward dir
  function waves(x, y, t, o = 1, { dir = -90, sp = 38, n = 3, r0 = 26, r1 = 210, rate = 1.7, c = RED, w = 8 } = {}) {
    if (o <= 0) return ''; let s = '';
    for (let i = 0; i < n; i++) { const u = ((t * rate + i / n) % 1 + 1) % 1; s += P(pts(arc(x, y, mix(r0, r1, u), dir - sp, dir + sp, 16)), c, w, 'none', `opacity="${r2(o * (1 - u))}"`); }
    return s;
  }
  // dashed beam from A to B drawn to p, with a dot running along it
  function beam(A, B, p, t, { c = RED } = {}) {
    if (p <= 0) return '';
    let s = drawPoly([A, B], p, c, 6, 'stroke-dasharray="16 12"');
    if (p >= 1) { const u = (t * 1.3) % 1; s += circle(mix(A[0], B[0], u), mix(A[1], B[1], u), 10, c, INK, 3); }
    return s;
  }
  // red label tag (Anton, white on red)
  function tag(label, p, size = 56) {
    if (p <= 0) return '';
    const w = textWidth(label, 'title', size) + 46;
    return G(rect(-w / 2, -size * .78, w, size * 1.5, RED, INK, 6, 12) + tx(label, 'title', size, WHITE, 0, size * .38, 'middle'), { s: Math.max(.01, back(p)) });
  }
  const qmark = (x, y, p, t, s = 1) => p > 0 ? G(tx('?', 'title', 300, RED, 0, 100, 'middle'), { x, y, s: s * Math.max(.01, p) * (1 + .05 * Math.sin(t * 7)), r: 6 * Math.sin(t * 4) }) : '';
  function stampBox(label, p, w = 360) {
    if (p <= 0) return '';
    return G(rect(-w / 2, -70, w, 140, 'none', RED, 14, 16) + tx(label, 'title', 108, RED, 0, 38, 'middle'), { s: mix(1.9, 1, out(clamp(p * 1.4))), r: -10, o: clamp(p * 3) });
  }
  // spring-mass impact sensor (magnifier inner), u = travel 0..1
  function sensorInner(u) {
    let s = rect(-150, -50, 300, 100, WHITE, INK, 7, 50);
    const mx = mix(-40, 80, u);
    let d = 'M-136 0'; for (let i = 1; i <= 7; i++) d += `L${r2(mix(-136, mx - 36, i / 7))} ${i % 2 ? -24 : 24}`;
    s += P(d + `L${r2(mx - 36)} 0`, GRAY, 6);
    s += rect(116, -34, 18, 68, RED, INK, 5, 4) + P('M134 0L170 0', RED, 7);
    s += circle(mx, 0, 36, DARK, INK, 6) + circle(mx - 10, -12, 8, '#6B665F', 'none', 0);
    return s;
  }
  // pen (for "escrita"), tip at the origin
  const pen = () => P('M0 0L18 -22L118 -122L96 -144L-4 -44Z', INK, 6, RED) + P('M0 0L-6 6', INK, 8) + P('M96 -144L118 -122', INK, 10);
  // calendar (magnifier inner)
  function calendar(p) {
    let s = rect(-110, -96, 220, 190, WHITE, INK, 7, 10) + rect(-110, -96, 220, 46, RED, INK, 7, 10);
    s += P('M-60 -112L-60 -82M60 -112L60 -82', INK, 9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) s += rect(-92 + c * 47, -36 + r * 40, 32, 26, SHADE, 'none', 0, 4);
    if (p > 0) s += drawPoly(arc(-92 + 2 * 47 + 16, -36 + 40 + 13, 30, -100, 260, 36), p, RED, 7);
    return s;
  }
  // airliner from lib.plane with a small orange box in the tail; world point of a plane-local point
  const PL = { x: 535, y: 960, s: 1.7 };
  const TAILBOX = [-180, -76];
  function planePt(lp, o) { const a = o.r * Math.PI / 180, x = lp[0] * o.s, y = lp[1] * o.s; return [o.x + x * Math.cos(a) - y * Math.sin(a), o.y + x * Math.sin(a) + y * Math.cos(a)]; }
  function planeWithBox(glow) {
    let s = lib.plane();
    s += rect(TAILBOX[0] - 16, TAILBOX[1] - 10, 32, 20, ORANGE, INK, 3, 4);
    if (glow > 0) s += circle(TAILBOX[0] - 9, TAILBOX[1] - 3, 3, RED, 'none', 0);
    return s;
  }
  function hangar() {
    let s = P('M70 1102L70 650Q355 470 640 650L640 1102', INK, 10);
    s += P('M110 1102L110 680M600 1102L600 680', SHADE, 6);
    return s;
  }
  function bench() { return rect(220, 985, 330, 22, WHITE, INK, 7, 4) + P('M246 1007L246 1102M524 1007L524 1102', INK, 8); }
  function station() {
    let s = rect(-70, 40, 140, 70, WHITE, INK, 7, 6) + P('M0 40L0 -6', INK, 10);
    s += about(P('M-86 -20Q0 60 86 -20Z', INK, 8, WHITE) + P('M0 14L0 -46', INK, 6) + circle(0, -50, 8, RED, INK, 4), 0, -6, { r: -28 });
    return s;
  }
  function monitor() {
    return rect(-40, 150, 80, 60, GRAY, INK, 7, 4) + rect(-110, 204, 220, 18, GRAY, INK, 7, 6) + rect(-230, -160, 460, 316, DARK, INK, 9, 18) + rect(-204, -134, 408, 264, WHITE, INK, 5, 10);
  }
  // ground line
  const floor = (y = 1102, p = 1) => drawPoly([[40, y], [1040, y]], p, LIGHT, 7);

  /* ---------------- scene ---------------- */
  function scene(t) {
    let s = '';
    const tA = L[1];
    // 0. the hook: a hand hesitates over the knob; a rescue helicopter waits; "?"
    if (t < tA + .4) {
      const tre = S('rescate'), tca = S('caja');
      const enter = .75 + .25 * back(lin(t, 0, .3));
      const mv = io(lin(t, tA - .1, tA + .4));
      const tail = planePt(TAILBOX, { ...PL, r: 0 });
      const bx = mix(400, tail[0], mv), by = mix(820, tail[1], mv), bs = mix(1.2, .1, mv);
      s += floor(1102, 1 - mv);
      s += G(elt({ lever: 0, t }), { x: bx, y: by, s: Math.max(.05, bs * enter * pulseAt(t, tca, .06)), o: 1 - lin(t, tA + .25, tA + .4) });
      const xo = exitOf(t, tA);
      // the hand: reaches toward the knob, pulls back, again
      const knob = [400 + KNOB[0] * 1.2, 820 + KNOB[1] * 1.2];
      const hov = .5 + .5 * Math.sin(t * 4.2);
      const hand = [knob[0] - 14 - 26 * hov, knob[1] + 22 + 30 * hov];
      const a = lib.actor({ x: 165, feetY: 1102, s: .9, hand, look: .5, mouth: 'o' });
      s += G(a.svg, { x: xo.x, o: xo.o });
      // helicopter waiting on its pad
      const hy = 545, hs = .74, light = t > tre ? (Math.sin((t - tre) * 14) > 0 ? 1 : 0) : 0;
      let h = rect(690, hy + 74 * hs + 4, 320, 20, PAD, INK, 6, 6) + G(heli(t * 2.2, light), { x: 860, y: hy, s: hs * pulseAt(t, tre, .08) });
      s += G(h, { x: 900 * lin(t, tA - .08, tA + .3), o: 1 - lin(t, tA - .08, tA + .3) });
      s += qmark(380, 470, (.55 + .45 * back(lin(t, 0, .3))) * (1 - lin(t, tA - .1, tA + .15)), t, .85);
    }
    // 1–2a. the airliner: the box sits in the tail; then the plane noses into the ground
    const tC = S('sensor') - .1;
    if (t > tA - .15 && t < tC + .35) {
      const xo = exitOf(t, tC), e = out(lin(t, tA - .15, tA + .3));
      const tba = S('baliza'), tco = S('cola'), tch = S('choca');
      const dive = io(lin(t, L[2] - .05, tch));
      const o = { x: PL.x - 40 * dive, y: mix(PL.y, 1102, dive), s: PL.s, r: 14 * dive };
      const sh = shakeAt(t, tch, 12);
      let g = floor(1102);
      g += G(planeWithBox(lin(t, tch, tch + .2)), { x: o.x, y: o.y, s: o.s, r: o.r });
      const tb = planePt(TAILBOX, o);
      const ring = lin(t, tba - .05, tba + .25);
      if (ring > 0) g += drawPoly(arc(tb[0], tb[1], 40, -90, 270, 30), ring, RED, 6);
      const am = lin(t, tco - .12, tco + .2) * (1 - lin(t, L[2] - .1, L[2] + .1));
      if (am > 0) g += arrow(560, 600, planePt([-200, -150], o)[0] + 30, planePt([-200, -150], o)[1], am, RED, 9);
      const mg = lin(t, tba - .15, tba + .2);
      if (mg > 0) {
        const jolt = shakeAt(t, tch, 14, .5);
        const inner = G(elt({ lever: 0, t, led: lin(t, tch + .1, tch + .3) * 0 }), { x: jolt, s: .62 });
        g += magnifier(450, 470, 135, inner, mg, tb);
      }
      if (t > tch - .02) {
        const nose = planePt([272, -66], o);
        g += burst(nose[0], 1096, tch, t, { n: 11, r0: 40, r1: 150, c: INK, w: 8 });
        for (let i = 0; i < 4; i++) { const u = lin(t, tch, tch + .6 + .1 * i); if (u > 0 && u < 1) g += circle(nose[0] + (i - 1.5) * 60 * u * 1.6, 1090 - 30 * u, 18 + 30 * u, LIGHT, 'none', 0).replace('<circle', `<circle opacity="${r2(1 - u)}"`); }
      }
      s += G(g, { x: xo.x + 900 * (1 - e) + sh, y: sh * .4, o: xo.o * e });
    }
    // 2b. close-up: the impact sensor closes its contact, the light blinks on its own
    const tD = L[3];
    if (t > tC - .15 && t < tD + .45) {
      const e = enterOf(t, tC);
      const tse = S('sensor'), tim = S('impacto'), ten = S('enciende'), tso = S('sola');
      const mvD = io(lin(t, tD - .1, tD + .4));
      const led = lin(t, ten - .05, ten + .1);
      const bx = mix(400, 250, mvD), by = mix(760, 1000, mvD), bs = mix(1.1, .62, mvD) * pulseAt(t, ten, .07);
      let g = G(elt({ lever: 0, led, t, stub: 1 }), { x: bx + shakeAt(t, tim, 6, .3), y: by, s: bs });
      const mg = lin(t, tse - .2, tse + .15) * (1 - lin(t, tD - .15, tD + .1));
      if (mg > 0) {
        const hit = io(lin(t, tim - .1, tim + .12));
        let inner = sensorInner(hit);
        if (t > tim + .1) inner += burst(116, 0, tim + .1, t, { n: 8, r0: 20, r1: 70, c: RED, w: 6 });
        g += magnifier(780, 560, 165, inner, mg, [bx + 20 * bs, by - 10 * bs]);
      }
      g += burst(bx + LED[0] * bs, by + LED[1] * bs, ten, t, { n: 10, r0: 30, r1: 110, c: RED, w: 7 });
      for (const [x2, y2, d] of [[230, 560, 0], [600, 600, .12], [560, 960, .24]]) { const kk = lin(t, tso + d, tso + d + .3); if (kk > 0 && kk < 1) s += star(x2, y2, 22 * back(kk) * (1 - kk * .6), 1); }
      s += G(g, { x: 900 * (1 - e) });
    }
    // 3. it calls for help: waves → satellite → beam → helicopter
    const tE = L[4];
    if (t > tD - .15 && t < tE + .35) {
      const xo = exitOf(t, tE);
      const tau = S('auxilio'), tra = S('radio'), tsa = S('satélites'), tre = S('rescate', 2);
      const bx = 250, by = 1000, bs = .62;
      const conn = [bx + CONN[0] * bs, by + CONN[1] * bs];
      const ANT = [330, 760];
      let g = floor(1102, 1);
      g += drawPoly([conn, [conn[0], conn[1] - 40], [ANT[0], ANT[1] + 60], ANT], out(lin(t, tD - .1, tD + .3)), INK, 8);
      g += P(`M${ANT[0]} ${ANT[1]}L${ANT[0]} ${ANT[1] - 90}`, INK, 8) + circle(ANT[0], ANT[1] - 94, 8, INK, INK, 0);
      g += G(elt({ lever: 0, led: 1, t, stub: 0 }), { x: bx, y: by, s: bs });
      const SAT = [790, 450];
      g += waves(ANT[0], ANT[1] - 94, t, lin(t, tau - .1, tau + .2), { dir: -55, r1: 260 });
      const tg = lin(t, tau - .05, tau + .25) * (1 - lin(t, tsa - .1, tsa + .1));
      if (tg > 0) g += G(tag('AUXILIO', tg), { x: 520, y: 560, r: -6 });
      const se = back(lin(t, tsa - .3, tsa + .05));
      if (se > 0) {
        g += beam([ANT[0] + 20, ANT[1] - 110], [SAT[0] - 90, SAT[1] + 50], lin(t, tsa - .05, tsa + .3), t);
        g += G(satellite(), { x: SAT[0] + 300 * (1 - se), y: SAT[1] - 120 * (1 - se), s: .82 * pulseAt(t, tsa, .1), r: -12 });
      }
      const HP = [800, 990];
      const hb = lin(t, tre - .35, tre - .05);
      if (hb > 0) {
        g += beam([SAT[0], SAT[1] + 70], [HP[0] - 20, HP[1] - 120], lin(t, tre - .2, tre + .1), t);
        const light = t > tre ? (Math.sin((t - tre) * 14) > 0 ? 1 : 0) : 0;
        g += G(rect(-170, 84, 340, 22, PAD, INK, 6, 6) + heli(t > tre ? t * 9 : 0, light), { x: HP[0], y: HP[1], s: .7 * Math.max(.01, back(hb)) * pulseAt(t, tre, .06) });
      }
      s += G(g, { x: xo.x, o: xo.o });
    }
    // 4. its own battery; the change date written on the outside
    const tF = S('Pero') - .1;
    if (t > tE - .15 && t < tF + .35) {
      const xo = exitOf(t, tF), e = enterOf(t, tE);
      const tba = S('batería'), tpr = S('propia'), tfe = S('fecha'), tes = S('escrita'), tfu = S('fuera');
      const BX = 470, BY = 760, BS = 1.25;
      let g = '';
      const outB = io(lin(t, tba - .2, tba + .2)) * (1 - io(lin(t, tfe - .25, tfe + .05)));
      if (outB > 0) g += G(battery(), { x: BX + mix(0, 400, outB), y: BY + 20, s: .95 * pulseAt(t, tpr, .08) });
      g += G(elt({ lever: 0, t }), { x: BX, y: BY, s: BS });
      g += burst(BX + 400, BY + 20, tba + .15, t, { n: 10, r0: 120, r1: 190, c: RED, w: 7 });
      const st = [BX + STICK[0] * BS, BY + STICK[1] * BS];
      const ring = lin(t, tfe - .05, tfe + .25);
      if (ring > 0) g += drawPoly(arc(st[0], st[1], 112, -90, 270, 40).map(([x, y]) => [x, st[1] + (y - st[1]) * .85]), ring, RED, 8);
      const mg = lin(t, tfe - .05, tfe + .25);
      if (mg > 0) g += magnifier(820, 470, 135, G(calendar(lin(t, tes - .1, tes + .3)), { s: .9 }), mg, [st[0] + 40, st[1] - 60]);
      const pw = lin(t, tes - .25, tes + .05), pd = lin(t, tes - .05, tes + .35);
      if (pw > 0) {
        g += drawPoly([[st[0] - 60, st[1] + 60], [st[0] + 70, st[1] + 60]], pd, RED, 7);
        g += G(pen(), { x: mix(st[0] - 60, st[0] + 70, pd) + 60 * (1 - pw), y: st[1] + 60 - 80 * (1 - pw), o: pw * (1 - lin(t, tfu + .1, tfu + .3)) });
      }
      const af = lin(t, tfu - .12, tfu + .18);
      if (af > 0) g += arrow(st[0] + 260, st[1] + 230, st[0] + 120, st[1] + 90, af, RED, 9);
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 5. re-hook: in the hangar, someone turns it ON → real alarm, the helicopter takes off
    const tG = S('eso') - .15;
    if (t > tF - .15 && t < tG + .35) {
      const xo = exitOf(t, tG), e = enterOf(t, tF);
      const tpe = S('Pero'), ten = S('enciende', 2), tha = S('hangar'), tal = S('alarma'), tre = S('real');
      const BX = 385, BY = 919, BS = .6;
      const turn = io(lin(t, ten - .15, ten + .1));
      const led = lin(t, ten + .05, ten + .15);
      let g = floor(1102) + hangar() + bench();
      g += G(elt({ lever: turn, led, t, stub: 0 }), { x: BX, y: BY, s: BS });
      const conn = [BX + CONN[0] * BS, BY + CONN[1] * BS];
      g += P(`M${conn[0]} ${conn[1]}L${conn[0]} ${conn[1] - 150}`, INK, 7) + circle(conn[0], conn[1] - 154, 7, INK, INK, 0);
      const knob = [BX + KNOB[0] * BS, BY + KNOB[1] * BS];
      const reach = io(lin(t, tpe - .1, ten - .2));
      const hand = [mix(knob[0] - 70, knob[0] - 6, reach) + 6 * turn, mix(knob[1] + 90, knob[1] + 4, reach) - 6 * turn];
      g += lib.actor({ x: 200, feetY: 1102, s: .85, hand, look: .6, mouth: t > tre ? 'o' : 'flat' }).svg;
      g += burst(knob[0], knob[1], ten, t, { n: 8, r0: 24, r1: 70, c: RED, w: 6 });
      const hp = lin(t, tha - .1, tha + .2) * (1 - lin(t, tal - .1, tal + .1));
      if (hp > 0) g += P('M70 1102L70 650Q355 470 640 650L640 1102', RED, 10, 'none', `opacity="${r2(hp)}"`);
      const SAT = [850, 420], HP = [835, 1040];
      g += G(satellite(), { x: SAT[0], y: SAT[1], s: .62 * pulseAt(t, tal + .25, .1), r: -12 });
      g += waves(conn[0], conn[1] - 154, t, lin(t, tal - .15, tal + .1), { dir: -60, r1: 300 });
      g += beam([conn[0] + 40, conn[1] - 210], [SAT[0] - 70, SAT[1] + 40], lin(t, tal, tal + .3), t);
      g += beam([SAT[0] + 10, SAT[1] + 60], [HP[0] - 10, HP[1] - 150], lin(t, tal + .25, tre), t);
      const lift = io(lin(t, tre - .05, tre + .6));
      const light = t > tre - .1 ? (Math.sin((t - tre) * 15) > 0 ? 1 : 0) : 0;
      g += rect(HP[0] - 125, HP[1] + 60, 250, 18, PAD, INK, 6, 6);
      g += G(heli(t > tal + .2 ? t * 10 : 0, light), { x: HP[0] - 40 * lift, y: HP[1] - 230 * lift, s: .52, r: -8 * lift });
      const sp = lin(t, tre - .04, tre + .3);
      let w = g + G(stampBox('REAL', sp, 330), { x: 560, y: 560 });
      w += burst(560, 560, tre, t, { n: 12, r0: 180, r1: 260, c: RED, w: 9 });
      s += G(w, { x: xo.x + 900 * (1 - e) + shakeAt(t, tpe, 6, .35), o: xo.o * e });
    }
    // 6. payoff: the knob goes to its third position — the self-test — and a flagged signal goes up
    const tH = S('sistema') - .15;
    if (t > tG - .15 && t < tH + .35) {
      const xo = exitOf(t, tH), e = enterOf(t, tG);
      const tau = S('autoprueba'), tse = S('señal'), tma = S('marcada'), tpr2 = S('prueba', 2);
      const BX = 330, BY = 800, BS = 1.25;
      const turn = -io(lin(t, tau - .2, tau + .05));
      const led = lin(t, tau + .05, tau + .15);
      let g = G(elt({ lever: turn, led: led * .9, t, stub: 1 }), { x: BX, y: BY, s: BS * pulseAt(t, tau, .06) });
      const knob = [BX + KNOB[0] * BS, BY + KNOB[1] * BS];
      const qm = 1 - lin(t, tau - .2, tau);
      g += qmark(knob[0], knob[1] - 230, qm * back(lin(t, tG - .1, tG + .2)), t, .55);
      const tp = polar(knob[0], knob[1], 62, -40);
      g += drawPoly([tp, [tp[0] + 70, tp[1] - 70]], lin(t, tau, tau + .15), RED, 6);
      g += G(tag('PRUEBA', lin(t, tau, tau + .3), 58), { x: tp[0] + 150, y: tp[1] - 110, r: -5 });
      g += burst(knob[0], knob[1], tau, t, { n: 12, r0: 60, r1: 170, c: RED, w: 9 });
      for (const [x2, y2, d] of [[110, 560, .05], [600, 540, .15], [120, 1060, .25], [600, 1070, .35]]) { const kk = lin(t, tau + d, tau + d + .3); if (kk > 0 && kk < 1) g += star(x2, y2, 26 * back(kk) * (1 - kk * .6), 1); }
      // the signal leaves the cable, a flag clips onto it and it flies up
      const top = [BX + 152 * BS, BY - 190 * BS];
      const up = lin(t, tse - .1, tH + .2);
      if (up > 0) {
        const y = mix(top[1] - 20, 260, io(up));
        g += waves(top[0], y + 40, t, 1 - lin(t, tH, tH + .2), { dir: -90, sp: 30, n: 2, r0: 20, r1: 90, rate: 2.4 });
        const fl = lin(t, tma - .1, tma + .2);
        if (fl > 0) g += G(P('M0 0L0 -70', INK, 6) + G(tag('PRUEBA', 1, 34), { x: 70, y: -54 }), { x: top[0] + 10, y: y + 20, s: Math.max(.01, back(fl)) * pulseAt(t, tpr2, .12) });
      }
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 7–8. the satellite relays it, the ground station marks it PRUEBA ✓ and drops it; the helicopter stays parked
    if (t > tH - .15) {
      const e = enterOf(t, tH);
      const tsi = S('sistema'), tres = S('rescate', 3), tre = S('reconoce'), tig = S('ignora'), tsg = S('Sigue');
      const SAT = [300, 430], ST = [210, 990], MON = [640, 730];
      let g = floor(1102);
      g += G(satellite(), { x: SAT[0], y: SAT[1], s: .7 * pulseAt(t, tsi, .08), r: 10 });
      const fin = io(lin(t, tH - .1, tsi + .15));
      g += G(P('M0 0L0 -60', INK, 6) + G(tag('PRUEBA', 1, 30), { x: 62, y: -46 }), { x: mix(SAT[0] + 120, SAT[0] + 20, fin), y: mix(1160, SAT[1] + 90, fin), o: 1 - lin(t, tsi + .1, tsi + .3) });
      g += beam([SAT[0] - 10, SAT[1] + 80], [ST[0] + 10, ST[1] - 80], lin(t, tsi, tres), t);
      g += G(station(), { x: ST[0], y: ST[1], s: 1 * pulseAt(t, tres, .08) });
      g += drawPoly([[ST[0] + 70, ST[1] + 80], [MON[0] - 40, ST[1] + 80], [MON[0] - 40, MON[1] + 222]], lin(t, tres - .1, tres + .2), INK, 6);
      g += G(monitor(), { x: MON[0], y: MON[1] });
      // the card on the screen: arrives, is recognised, is swiped away
      const card = back(lin(t, tres - .1, tres + .2));
      const swipe = io(lin(t, tig - .05, tig + .35));
      if (card > 0 && swipe < 1) {
        let c = rect(-170, -95, 340, 190, CREAM, INK, 6, 12);
        c += waves(-110, 30, t, 1, { dir: -45, sp: 40, n: 3, r0: 12, r1: 60, rate: 2, w: 6 }) + circle(-110, 30, 9, RED, INK, 3);
        c += G(tag('PRUEBA', lin(t, tre - .05, tre + .25), 46), { x: 50, y: -20, r: -6 });
        c += check(70, 50, 70, lin(t, tre + .15, tre + .4), RED, 14);
        g += G(`<defs><clipPath id="scr1"><rect x="${MON[0] - 200}" y="${MON[1] - 130}" width="400" height="256" rx="8"/></clipPath></defs><g clip-path="url(#scr1)">` + G(c, { x: MON[0] + 460 * swipe, y: MON[1] - 4, s: Math.max(.01, card), r: 8 * swipe }) + '</g>');
      }
      const ring = lin(t, tre - .1, tre + .2) * (1 - lin(t, tig - .1, tig + .1));
      if (ring > 0) g += drawPoly(arc(MON[0], MON[1], 270, -90, 270, 50).map(([x, y]) => [x, MON[1] + (y - MON[1]) * .72]), ring, RED, 7, 'stroke-dasharray="14 10"');
      // the helicopter stays parked (rotor stopped), a check above it
      const HP = [880, 1032];
      g += G(rect(-150, 84, 300, 22, PAD, INK, 6, 6) + heli(0, 0), { x: HP[0], y: HP[1], s: .5 * Math.max(.01, back(lin(t, tH, tH + .3))) });
      g += check(HP[0] + 10, HP[1] - 110, 80, lin(t, tig + .1, tig + .4), RED, 16);
      g += burst(HP[0] + 10, HP[1] - 110, tig + .15, t, { n: 10, r0: 50, r1: 110, c: RED, w: 7 });
      for (const [x2, y2, d] of [[880, 520, 0], [420, 560, .14], [990, 760, .28], [400, 1000, .42], [960, 940, .56]]) { const kk = lin(t, tsg + d, tsg + d + .3); if (kk > 0) g += star(x2, y2, 24 * back(kk) * (1 + .22 * Math.sin((t - tsg - d) * 7)), 1); }
      if (t > tsg) g += G(P('M-50 -30L50 30', '#FFFFFF', 10), { x: MON[0] - 150 + 320 * lin(t, tsg, tsg + .8), y: MON[1], o: 1 - lin(t, tsg + .6, tsg + .8) });
      s += G(g, { x: 900 * (1 - e), o: e });
    }
    return s;
  }

  return {
    titles: [
      { time: 0, parts: [['¿CÓMO SE', 'ink'], ['PRUEBA?', 'red']] },
      { at: 'baliza', offset: -.2, parts: [['LA', 'ink'], ['BALIZA', 'red']] },
      { at: 'choca', offset: -.15, parts: [['SI', 'ink'], ['CHOCA…', 'red']] },
      { at: 'enciende', offset: -.1, parts: [['SE ENCIENDE', 'ink'], ['SOLA', 'red']] },
      { at: 'auxilio', offset: -.15, parts: [['PIDE', 'ink'], ['AUXILIO', 'red']] },
      { at: 'batería', offset: -.15, parts: [['SU', 'ink'], ['BATERÍA', 'red']] },
      { at: 'fecha', offset: -.15, parts: [['CON', 'ink'], ['FECHA', 'red']] },
      { at: 'Pero', offset: -.1, parts: [['¡OJO!', 'red']] },
      { at: 'alarma', offset: -.1, parts: [['ALARMA', 'ink'], ['REAL', 'red']] },
      { at: 'autoprueba', offset: -.1, parts: [['AUTO', 'ink'], ['PRUEBA', 'red']] },
      { at: 'ignora', offset: -.1, parts: [['SE', 'ink'], ['IGNORA', 'red']] },
      { at: 'Sigue', offset: -.1, parts: [['MAÑANA,', 'ink'], ['OTRO DATO', 'red']] }
    ],
    keys: ['caja', 'baliza', 'choca', 'auxilio', 'fecha', 'real', 'autoprueba', 'ignora'],
    punch: ['caja', 'cola', 'choca', 'satélites', 'Pero', 'real', 'autoprueba', 'ignora'],
    gestures: [
      { at: 'rescate', kind: 'palms' }, { at: 'cola', kind: 'point' }, { at: 'Pero', kind: 'stop' },
      { at: 'autoprueba', kind: 'point' }, { at: 'ignora', kind: 'palms' }, { at: 'Sigue', kind: 'point' }
    ],
    moves: [
      { at: 'eso', offset: -.35, to: { x: 885, y: 1180, s: .7, pose: 'stand' } },
      { at: 'sistema', offset: -.4, to: 'corner' }
    ],
    sfx: [
      { time: 0, sound: 'whoosh-soft', gain: -15 }, { time: .08, sound: 'pop', gain: -13 }, { at: 'caja', sound: 'tick', gain: -15 }, { at: 'rescate', sound: 'tick2', gain: -14 },
      { at: 'Es', offset: -.12, sound: 'whoosh', gain: -14 }, { at: 'baliza', sound: 'pop2', gain: -13 }, { at: 'cola', sound: 'tick3', gain: -15 },
      { at: 'choca', offset: -.3, sound: 'whoosh-drop', gain: -15 }, { at: 'choca', sound: 'thud', gain: -10 }, { at: 'choca', offset: .05, sound: 'hit', gain: -15 },
      { at: 'sensor', offset: -.12, sound: 'whoosh-short', gain: -15 }, { at: 'impacto', sound: 'metal-click', gain: -12 }, { at: 'enciende', sound: 'switch', gain: -13 }, { at: 'sola', sound: 'sparkle', gain: -16 },
      { at: 'auxilio', sound: 'air-short', gain: -16 }, { at: 'radio', sound: 'tick', gain: -15 }, { at: 'satélites', offset: -.2, sound: 'whoosh', gain: -14 }, { at: 'satélites', sound: 'pop', gain: -14 }, { at: 'rescate', n: 2, sound: 'confirm2', gain: -15 },
      { at: 'Tiene', offset: -.12, sound: 'whoosh', gain: -14 }, { at: 'batería', sound: 'metal-latch', gain: -13 }, { at: 'fecha', sound: 'pop2', gain: -14 }, { at: 'escrita', sound: 'rub1', gain: -16 }, { at: 'fuera', sound: 'tick2', gain: -15 },
      { at: 'Pero', offset: -.12, sound: 'whoosh-drop', gain: -12 }, { at: 'enciende', n: 2, sound: 'switch', gain: -12 }, { at: 'alarma', sound: 'air-long', gain: -15 }, { at: 'real', sound: 'hit', gain: -11 }, { at: 'real', offset: .05, sound: 'error', gain: -14 },
      { at: 'eso', offset: -.15, sound: 'whoosh', gain: -14 }, { at: 'autoprueba', sound: 'click', gain: -12 }, { at: 'autoprueba', offset: .08, sound: 'confirm', gain: -12 }, { at: 'señal', sound: 'air-short', gain: -16 }, { at: 'marcada', sound: 'pop', gain: -14 },
      { at: 'sistema', offset: -.12, sound: 'whoosh', gain: -14 }, { at: 'rescate', n: 3, sound: 'tick', gain: -15 }, { at: 'reconoce', sound: 'confirm2', gain: -13 }, { at: 'ignora', sound: 'whoosh-short', gain: -14 }, { at: 'ignora', offset: .15, sound: 'pop2', gain: -14 },
      { at: 'Sigue', sound: 'sparkle', gain: -13 }
    ],
    tail: .7,
    scene
  };
};
