'use strict';
/* "¿Por qué esta pala del motor se rompió en vuelo?" — Southwest 1380 (2018), NTSB AAR-19/03.
 * Relay: big fan turning, one blade ringed in red → it snaps off, "?" →
 * 2018: city skyline, a twin-jet rolls and takes off →
 * climbing through the clouds, red ring on the left engine, a burst: a blade shard flies out →
 * fuselage close-up: a piece of the engine cowl flies back and the window pops out, air rushes out →
 * the plane lands on a runway and stops; the stage dims and an empty window seat fades in (respectful, gray) →
 * re-hook (ESPERA…): fan disk rim seen from the front, the root of the blade covered by a big red "?" →
 * payoff: the "?" pops, x-ray: the disk turns see-through, a red crack draws in the root (RAÍZ, DISCO);
 * El Técnico steps in and points →
 * close-up of the root: the crack grows one step per little plane crossing (FATIGA); a checklist ticks OK but
 * the crack keeps pulsing (not detected) →
 * a technician holds an ultrasonic probe on the root: sound waves, a screen trace with a red spike, a loop arrow
 * repeats the ping (ULTRASONIDOS), a check; sparkles to the end. */
module.exports = ({ lib, words, tx }) => {
  const S = (q, n) => words.start(q, n), E = (q, n) => words.end(q, n);
  const { G, P, pts, circle, rect, lin, out, inn, io, back, clamp, mix, polar, drawPoly, arc, check, cross, star, burst, r2, hash, arrow } = lib;
  const { INK, RED, WHITE, GRAY, LIGHT, DARK, SKY, SHADE, LINE, ORANGE } = lib;
  const PALE = '#E7E1D8', METAL = '#CFC8BE';
  const NL = 10, L = Array.from({ length: NL }, (_, i) => { const w = words.list.find(x => x.line === i); return w ? w.start : 0; });
  const exitOf = (t, a) => { const u = lin(t, a - .08, a + .3); return { x: -1100 * inn(u), o: 1 - u }; };
  const enterOf = (t, a) => { const u = out(lin(t, a - .1, a + .25)); return { x: 900 * (1 - u), o: u }; };
  const label = (text, x, y, p, size = 64, c = RED, r = 0) => p > 0 ? G(tx(text, 'title', size, c, 0, size * .36, 'middle'), { x, y, s: back(p), r }) : '';

  /* ---------------- fan (front view) ---------------- */
  function bladePoly(cx, cy, R, a) {
    const r1 = 80, rr = R - 6, ps = [];
    for (let i = 0; i <= 12; i++) { const u = i / 12; ps.push(polar(cx, cy, mix(r1, rr, u), a - 10 + 14 * u + 2 * u * u)); }
    for (let i = 12; i >= 0; i--) { const u = i / 12; ps.push(polar(cx, cy, mix(r1, rr, u), a + 10 + 18 * u)); }
    return ps;
  }
  function fan(cx, cy, R, phi, { skip = false, hl = 0 } = {}) {
    let s = circle(cx, cy, R + 36, WHITE, INK, 12) + circle(cx, cy, R + 4, DARK, INK, 8);
    const N = 14;
    for (let i = 0; i < N; i++) {
      if (skip && i === 0) continue;
      const a = phi + i * 360 / N;
      s += P(pts(bladePoly(cx, cy, R, a)) + 'Z', INK, 5, WHITE) + P(pts([polar(cx, cy, 120, a + 2), polar(cx, cy, R - 40, a + 18)]), LIGHT, 3);
    }
    if (hl > 0 && !skip) s += P(pts(bladePoly(cx, cy, R, phi)) + 'Z', RED, 9, 'none', `opacity="${r2(hl)}"`);
    if (skip) { // stub of the broken blade at the hub
      const ps = bladePoly(cx, cy, R, phi).filter((p, i, arr) => { const d = Math.hypot(p[0] - cx, p[1] - cy); return d < 118; });
      if (ps.length > 2) s += P(pts(ps) + 'Z', INK, 5, WHITE);
    }
    s += circle(cx, cy, 76, WHITE, INK, 9) + P(pts(arc(cx, cy, 40, phi, phi + 270, 30)), INK, 7);
    return s;
  }
  function looseBlade(cx, cy, R, a) { // the separated blade, drawn around its own centre
    const ps = bladePoly(cx, cy, R, a), mid = polar(cx, cy, (80 + R) / 2, a + 6);
    return { svg: P(pts(ps.map(p => [p[0] - mid[0], p[1] - mid[1]])) + 'Z', INK, 6, WHITE) + P(pts(ps.map(p => [p[0] - mid[0], p[1] - mid[1]])) + 'Z', RED, 9), mid };
  }

  /* ---------------- plane (side view, nose right) ---------------- */
  function skyline(x0, y0, p) { // generic city silhouette, rises with p
    let s = '';
    const B = [[0, 120, 60], [70, 190, 50], [130, 150, 70], [210, 240, 46], [266, 170, 64], [340, 120, 54], [404, 200, 48]];
    for (const [dx, h, w] of B) { const hh = h * out(p); if (hh > 2) { s += rect(x0 + dx, y0 - hh, w, hh, PALE, GRAY, 5, 2); for (let k = 1; k * 34 < hh - 10; k++) s += P(`M${x0 + dx + 12} ${r2(y0 - hh + k * 34)}H${x0 + dx + w - 12}`, LIGHT, 4); } }
    return s;
  }
  function cloud(x, y, k = 1, o = 1) {
    return G(`<path d="M-90 20 Q-96 -14 -60 -18 Q-50 -52 -10 -46 Q14 -70 46 -44 Q90 -50 92 -10 Q118 4 96 24 Z" fill="${WHITE}" stroke="${LINE}" stroke-width="6"/>`, { x, y, s: k, o });
  }
  const ENG = [9, -34]; // engine centre on lib.plane()

  /* ---------------- fuselage close-up ---------------- */
  const WIN = [[230, 600], [370, 600], [510, 600], [650, 600], [790, 600]], HIT = 2;
  function windowShape(x, y, s = 1, fill = SKY) { return rect(x - 34 * s, y - 50 * s, 68 * s, 100 * s, fill, INK, 6, 30 * s); }
  function fuselage(t, pop, gone) {
    let s = P('M40 430 L1040 430 L1040 800 L40 800 Z', 'none', 0, WHITE);
    s += P('M40 430 L1040 430M40 800 L1040 800', INK, 10);
    s += P('M40 700 L1040 700', LINE, 6) + P('M40 480 L1040 480', LINE, 5);
    for (let i = 0; i < WIN.length; i++) {
      const [x, y] = WIN[i];
      s += rect(x - 46, y - 62, 92, 124, WHITE, LIGHT, 5, 40);
      if (i === HIT && gone) s += rect(x - 34, y - 50, 68, 100, DARK, INK, 6, 30);
      else s += windowShape(x, y);
    }
    // wing root and engine below
    s += P('M560 800 L1040 760 L1040 880 L700 880 Z', INK, 9, PALE);
    s += rect(760, 880, 300, 150, WHITE, INK, 10, 60) + `<ellipse cx="1050" cy="955" rx="18" ry="66" fill="${DARK}" stroke="${INK}" stroke-width="8"/>`;
    return s;
  }

  /* ---------------- disk rim + dovetail (front view along the engine axis) ---------------- */
  // local frame of one slot: origin = top centre of the slot on the rim, y down into the disk
  const ROOT = [[-40, -22], [-40, 38], [-88, 104], [-88, 122], [88, 122], [88, 104], [40, 38], [40, -22]];
  const SLOT = [[-48, 0], [-48, 36], [-97, 106], [-97, 132], [97, 132], [97, 106], [48, 36], [48, 0]];
  const CRACK = [[-46, 44], [-36, 52], [-30, 47], [-18, 60], [-10, 56], [2, 70], [14, 66], [24, 80]];
  function bladeUp(o = 1) { // platform + airfoil going up from the root
    let s = rect(-130, -46, 260, 26, METAL, INK, 7, 6);
    s += P('M-66 -46 C-74 -200 -60 -330 -46 -470 L46 -470 C58 -330 70 -200 64 -46 Z', INK, 8, WHITE);
    s += P('M-30 -80 C-34 -220 -26 -330 -18 -440', LINE, 5);
    return G(s, { o });
  }
  const DISK = { cx: 470, cy: 1960, R: 1100 }; // rim top at y = 860 under the central slot
  function rimPath() {
    const ps = arc(DISK.cx, DISK.cy, DISK.R, -122, -58, 40);
    return pts(ps) + ` L${r2(ps[ps.length - 1][0])} 1300 L${r2(ps[0][0])} 1300 Z`;
  }
  function slotAt(deg) { // transform to a slot at angle deg from vertical
    const [x, y] = polar(DISK.cx, DISK.cy, DISK.R, -90 + deg);
    return { x, y, r: deg };
  }
  const place = (body, f, k = 1) => `<g transform="translate(${r2(f.x)} ${r2(f.y)}) rotate(${r2(f.r)}) scale(${r2(k)})">${body}</g>`;
  function diskView(t, { xray = 0, crack = 0, cover = 0, coverPop = 0, rootHl = 0, diskHl = 0, crackPulse = 0 } = {}) {
    const c = slotAt(0), lft = slotAt(-17);
    let s = '';
    // neighbour blade on the left (behind), central blade
    s += place(bladeUp(.9) + P(pts(ROOT) + 'Z', INK, 7, WHITE), lft);
    s += place(bladeUp() + P(pts(ROOT) + 'Z', rootHl > 0 ? RED : INK, rootHl > 0 ? 9 : 7, WHITE) + drawPoly(CRACK, crack, RED, 11) +
      (crackPulse > 0 ? G(drawPoly(CRACK, 1, RED, 22), { o: .35 * crackPulse }) : ''), c);
    // the disk face covers the roots; x-ray makes it see-through
    const op = 1 - .72 * xray;
    s += `<g opacity="${r2(op)}"><path d="${rimPath()}" fill="${METAL}" stroke="none"/>`;
    for (const f of [lft, c]) s += place(P(pts(SLOT), DARK, 5, 'none'), f);
    s += `</g>`;
    s += `<path d="${rimPath()}" fill="none" stroke="${diskHl > 0 ? RED : INK}" stroke-width="${diskHl > 0 ? 12 : 10}" stroke-linejoin="round"/>`;
    if (xray > 0) { // dashed outline of the hidden root, then the crack drawn on top of the disk
      s += place(G(P(pts(ROOT) + 'Z', INK, 5, 'none', 'stroke-dasharray="14 10"'), { o: xray }) + drawPoly(CRACK, crack, RED, 9), c);
      s += G(P(pts(arc(DISK.cx, DISK.cy, DISK.R - 60, -110, -70, 30)), WHITE, 4, 'none', 'stroke-dasharray="6 18"'), { o: .6 * xray });
    }
    if (cover > 0) { // big red "?" badge hiding the root
      const pop = coverPop, k = 1 + .5 * out(pop);
      s += G(circle(0, 0, 100, WHITE, RED, 12) + tx('?', 'title', 140, RED, 0, 50, 'middle'), { x: c.x, y: c.y + 62, s: k * (1 + .03 * Math.sin(t * 8)), o: cover * (1 - pop) });
    }
    return s;
  }
  const C0 = slotAt(0);

  /* ---------------- root close-up (L7–L8): the central slot scaled up ---------------- */
  const CU = { x: 470, y: 690, k: 2.6 }; // close-up transform of the slot frame
  const cu = p => [CU.x + CU.k * p[0], CU.y + CU.k * p[1]];
  function closeUp(t, { crack = 0, pulse = 0, glow = 0 } = {}) {
    let s = '';
    const f = { x: CU.x, y: CU.y, r: 0 };
    s += place(bladeUp() + P(pts(ROOT) + 'Z', INK, 7, WHITE), f, CU.k);
    // disk around the root (ghosted, see-through)
    s += place(`<path d="M-200 0 L-48 0 L-48 36 L-97 106 L-97 132 L97 132 L97 106 L48 36 L48 0 L200 0 L200 190 L-200 190 Z" fill="${METAL}" opacity=".45" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`, f, CU.k);
    s += place(drawPoly(CRACK, crack, RED, 5) + (pulse > 0 ? G(drawPoly(CRACK, crack, RED, 12), { o: .4 * pulse }) : '') + (glow > 0 ? G(drawPoly(CRACK, crack, ORANGE, 8), { o: glow }) : ''), f, CU.k);
    return s;
  }
  function miniPlane(x, y, k = 1, o = 1) {
    return G(P('M-46 0 Q-46 -10 -36 -10 L34 -10 Q48 -10 54 0 Q48 8 34 8 L-36 8 Q-46 8 -46 0 Z', INK, 4, WHITE) + P('M-6 -2 L-24 18 L-14 18 L12 -2 Z', INK, 4, PALE) + P('M-34 -8 L-46 -26 L-38 -26 L-24 -9 Z', INK, 4, RED), { x, y, s: k, o });
  }
  function clipboard(x, y, p, ck) {
    if (p <= 0) return '';
    let b = rect(-70, -90, 140, 180, WHITE, INK, 7, 10) + rect(-30, -104, 60, 26, LIGHT, INK, 6, 6);
    for (let i = 0; i < 3; i++) b += P(`M-44 ${-40 + i * 40}H${i === 2 ? 0 : 44}`, LIGHT, 7);
    b += check(30, 40, 70, ck, GRAY, 12);
    return G(b, { x, y, s: back(p) });
  }
  function probe() { // ultrasonic probe: grip + head; origin = contact face
    return rect(-16, -110, 32, 92, DARK, INK, 6, 10) + rect(-24, -22, 48, 22, LIGHT, INK, 6, 4);
  }
  function scope(x, y, t, p, spike, rep) {
    if (p <= 0) return '';
    let b = rect(-150, -100, 300, 200, WHITE, INK, 9, 16) + rect(-128, -78, 256, 140, '#20302A', INK, 5, 8);
    const ps = [];
    for (let i = 0; i <= 60; i++) {
      const u = i / 60, x0 = -118 + 236 * u;
      let yv = 40 - 4 * Math.sin(u * 40 + t * 20) * (i % 3 ? 1 : .4);
      if (u < .08) yv = 40 - 80 * Math.exp(-Math.pow((u - .04) / .02, 2));
      const sp = Math.exp(-Math.pow((u - .62) / .035, 2));
      yv -= 95 * sp * spike;
      ps.push([x0, yv]);
    }
    b += P(pts(ps), '#7CE0A8', 4);
    if (spike > .5) b += G(circle(-118 + 236 * .62, 40 - 95 * spike - 14, 14, 'none', RED, 6), { o: spike });
    b += circle(-120, 84, 7, rep > 0 ? RED : GRAY, INK, 3) + circle(-96, 84, 7, LIGHT, INK, 3);
    return G(b, { x, y, s: back(p) });
  }
  function loopArrow(cx, cy, R, a0, p) { // circular "again and again" arrow
    if (p <= 0) return '';
    const ps = arc(cx, cy, R, a0, a0 + 300 * p, 40);
    let s = drawPoly(ps, 1, RED, 12);
    const e = ps[ps.length - 1], b = ps[ps.length - 3];
    const ang = Math.atan2(e[1] - b[1], e[0] - b[0]);
    s += P(pts([[e[0] - 30 * Math.cos(ang - .5), e[1] - 30 * Math.sin(ang - .5)], e, [e[0] - 30 * Math.cos(ang + .5), e[1] - 30 * Math.sin(ang + .5)]]), RED, 12);
    return s;
  }
  function emptySeat(x, y, k) { // simple seat by a window, seen from the front
    let s = rect(-170, -400, 340, 470, '#F2EEE8', LIGHT, 6, 30);
    s += rect(60, -340, 110, 160, WHITE, LIGHT, 6, 50) + rect(76, -322, 78, 124, '#C9D3DE', GRAY, 4, 38);
    s += rect(-110, -300, 200, 280, '#C3C8CF', GRAY, 7, 40) + rect(-80, -296, 140, 50, WHITE, GRAY, 5, 18);
    s += rect(-124, -30, 228, 50, '#B4BAC2', GRAY, 7, 18);
    s += rect(-140, -90, 26, 80, '#B4BAC2', GRAY, 5, 10) + rect(90, -90, 26, 80, '#B4BAC2', GRAY, 5, 10);
    s += P('M-90 20 L-90 70M70 20 L70 70', GRAY, 5);
    return G(s, { x, y, s: k });
  }

  /* ---------------- scene ---------------- */
  function scene(t) {
    let s = '';
    // 0. hook: fan turning, blade ringed in red; it snaps off; "?"
    if (t < L[1] + .35) {
      const xo = exitOf(t, L[1]), e = out(lin(t, 0, .3)), tro = S('rompió'), tvu = S('vuelo');
      const cx = 540, cy = 740, R = 300;
      const phi = -96 + 40 * t;
      const brk = lin(t, tro - .05, tro + .7);
      let g = fan(cx, cy, R, phi, { skip: brk > 0, hl: .8 + .2 * Math.sin(t * 7) });
      g += G(drawPoly(arc(cx, cy, R + 70, -90, 270, 64), lin(t, 0, .5), RED, 8, 'stroke-dasharray="24 16"'), { o: 1 - brk });
      if (brk > 0) {
        const phB = -96 + 40 * tro, lb = looseBlade(cx, cy, R, phB), dir = (phB - 30) * Math.PI / 180, d = 340 * out(brk);
        g += G(lb.svg, { x: lb.mid[0] + Math.cos(dir) * d, y: lb.mid[1] + Math.sin(dir) * d - 60 * brk, r: 160 * brk, o: 1 - lin(t, tro + .5, tro + .8) });
        g += burst(lb.mid[0], lb.mid[1], tro, t, { n: 12, r0: 40, r1: 150 });
        const sh = brk < .4 ? 7 * Math.sin(t * 80) * (1 - brk / .4) : 0;
        g = G(g, { x: sh });
      }
      const q = back(lin(t, tvu - .25, tvu + .05));
      if (q > .01) g += G(tx('?', 'title', 260, RED, 0, 90, 'middle'), { x: 900, y: 440, s: q * (1 + .04 * Math.sin((t - tvu) * 9)), r: 6 * Math.sin((t - tvu) * 5) });
      s += G(g, { x: xo.x, y: (1 - e) * -20, o: xo.o * mix(.8, 1, e) });
    }
    // 1. 2018: skyline, plane rolls and takes off
    if (t > L[1] - .1 && t < L[2] + .35) {
      const en = enterOf(t, L[1]), t18 = S('2018'), tsa = S('sale'), tny = S('York');
      const gy = 1010;
      let g = drawPoly([[60, gy], [1020, gy]], lin(t, L[1] - .1, L[1] + .3), LIGHT, 8);
      g += G(skyline(0, 0, lin(t, L[1], L[1] + .5)), { x: 90, y: gy, s: 1.5 });
      g += label('2018', 250, 460, lin(t, t18 - .05, t18 + .25), 110, RED, -3);
      const roll = io(lin(t, L[1] + .05, tsa + .2)), up = inn(lin(t, tsa, L[2] + .2));
      const x = mix(-160, 560, roll) + 560 * up, y = gy - 640 * up * up - 90 * up, r = -14 * clamp(up * 4);
      // in this part the plane keeps climbing into the next part (it hands over by flying off top-right)
      g += G(lib.plane(), { x, y, r, s: 1.55 });
      if (up > 0 && up < 1) for (let i = 0; i < 3; i++) g += P(`M${r2(x - 330 - i * 36)} ${r2(y - 40 - i * 26)}L${r2(x - 450 - i * 50)} ${r2(y - 22 - i * 26)}`, LIGHT, 7, 'none', `opacity="${r2(.8 - i * .2)}"`);
      const pin = back(lin(t, tny - .15, tny + .1));
      if (pin > 0) g += G(P('M0 0 L-26 -50 A30 30 0 1 1 26 -50 Z', INK, 6, RED) + circle(0, -70, 12, WHITE, INK, 4), { x: 400, y: gy - 380, s: 1.4 * pin });
      s += G(g, { x: en.x, o: en.o * (1 - lin(t, L[2] - .05, L[2] + .3)) });
    }
    // 2. climbing through clouds, red ring on the left engine, burst: a blade shard flies out
    if (t > L[2] - .1 && t < L[3] + .35) {
      const xo = exitOf(t, L[3]), en = out(lin(t, L[2] - .1, L[2] + .35)), tsu = S('Subiendo'), tiz = S('izquierdo'), tpi = S('pierde');
      const k = 1.75, ox = 560, oy = 830, rot = -10;
      let g = '';
      for (let i = 0; i < 5; i++) { // clouds sliding down-left: the plane climbs
        const ph = ((t - L[2]) * .35 + i / 5) % 1;
        g += cloud(mix(1150, -150, ph) + 120 * hash(i), mix(380, 1100, ph) + 80 * hash(i + 4), .9 + .4 * hash(i + 2), .9);
      }
      const shake = t > tpi && t < tpi + .5 ? 5 * Math.sin(t * 70) * (1 - lin(t, tpi, tpi + .5)) : 0;
      const pl = `<g transform="translate(${r2(ox + shake)} ${r2(oy + (1 - en) * 300)}) rotate(${rot}) scale(${k})">${lib.plane()}</g>`;
      g += pl;
      const a = rot * Math.PI / 180, ex = ox + shake + k * (ENG[0] * Math.cos(a) - ENG[1] * Math.sin(a)), ey = oy + (1 - en) * 300 + k * (ENG[0] * Math.sin(a) + ENG[1] * Math.cos(a));
      g += drawPoly(arc(ex, ey, 95, -90, 270, 50), lin(t, tiz - .1, tiz + .25), RED, 10);
      g += label('IZQUIERDO', ex - 40, ey + 170, lin(t, tiz, tiz + .25), 56, RED);
      const sh = lin(t, tpi - .05, tpi + .7);
      if (sh > 0) {
        g += burst(ex + 40, ey, tpi, t, { n: 12, r0: 50, r1: 170, c: ORANGE });
        g += G(P('M-40 -10 L40 -16 L44 6 L-36 12 Z', INK, 6, WHITE) + P('M-40 -10 L40 -16 L44 6 L-36 12 Z', RED, 7), { x: ex - 520 * out(sh), y: ey - 120 * sh + 260 * sh * sh, r: -400 * sh, o: 1 - lin(t, tpi + .45, tpi + .7) });
        for (let i = 0; i < 4; i++) { const u = lin(t, tpi + i * .08, tpi + .9 + i * .08); if (u > 0 && u < 1) g += circle(ex - 120 - 260 * u - 30 * i, ey + 10 * i - 30, 20 + 30 * u, LIGHT, 'none', 0).replace('/>', ` opacity="${r2(.7 * (1 - u))}"/>`); }
      }
      s += G(g, { x: xo.x, o: xo.o * en });
    }
    // 3. fuselage close-up: a piece of the engine cowl flies back and the window pops out
    if (t > L[3] - .1 && t < L[4] + .35) {
      const xo = exitOf(t, L[4]), en = enterOf(t, L[3]), ttr = S('trozo'), tca = S('capó'), tsa = S('saltar'), tve = S('ventanilla');
      const hit = lin(t, tsa - .05, tsa + .05), gone = hit >= 1;
      let g = fuselage(t, 0, gone);
      const Z = (body) => lib.about(body, 540, 745, { s: 1.25 });
      const [wx, wy] = WIN[HIT];
      // the cowl piece flies from the engine to the window
      const fl = io(lin(t, ttr - .1, tsa));
      if (hit < 1) {
        const px = mix(860, wx + 40, fl), py = mix(900, wy + 40, fl) - 120 * Math.sin(Math.PI * fl);
        g += G(P('M-50 -24 L40 -36 L62 10 L-20 34 L-58 6 Z', INK, 7, METAL), { x: px, y: py, r: -300 * fl, s: mix(.8, 1.1, fl) });
        g += label('CAPÓ', mix(860, wx + 40, fl) + 30, mix(900, wy + 40, fl) - 120 * Math.sin(Math.PI * fl) + 100, lin(t, tca - .05, tca + .2) * (1 - lin(t, tsa - .15, tsa)), 54, INK);
      }
      if (gone) { // the window pane flies away; air rushes out
        const u = lin(t, tsa, tsa + .7);
        g += G(windowShape(0, 0, 1), { x: wx - 60 * u, y: wy - 380 * out(u), r: -260 * u, o: 1 - lin(t, tsa + .5, tsa + .8) });
        for (let i = 0; i < 6; i++) { const ph = ((t - tsa) * 1.6 + i / 6) % 1, a = -110 + 40 * hash(i + 3); const p0 = polar(wx, wy, 40 + 160 * ph, a), p1 = polar(wx, wy, 90 + 160 * ph, a); g += P(pts([p0, p1]), GRAY, 7, 'none', `opacity="${r2(1 - ph)}"`); }
        g += burst(wx, wy, tsa, t, { n: 12, r0: 70, r1: 170 });
        g += drawPoly(arc(wx, wy, 95, -90, 270, 50), lin(t, tve - .1, tve + .25), RED, 10);
      }
      s += G(Z(g), { x: xo.x + en.x, o: xo.o * en.o });
    }
    // 4. landing; then the stage dims and an empty seat fades in
    if (t > L[4] - .1 && t < L[5] + .35) {
      const xo = exitOf(t, L[5]), en = enterOf(t, L[4]), tat = S('Aterrizan'), tfi = S('Filadelfia'), tpa = S('pasajera');
      const gy = 1000;
      let g = drawPoly([[60, gy], [1020, gy]], 1, LIGHT, 8);
      for (let i = 0; i < 7; i++) g += P(`M${100 + i * 140} ${gy + 30}h70`, LIGHT, 8);
      const des = io(lin(t, L[4] - .1, tfi + .1)), roll = out(lin(t, tfi + .1, tpa));
      const x = mix(-150, 380, des) + 220 * roll, y = mix(gy - 420, gy, des), r = mix(8, 0, clamp(des * 1.3)) * (des < 1 ? 1 : 0);
      g += G(lib.plane(), { x, y, r, s: 1.15 });
      const td = lin(t, tfi + .05, tfi + .5);
      if (td > 0 && td < 1) for (let i = 0; i < 3; i++) g += circle(x - 40 - 50 * td - 24 * i, gy - 12, 14 + 24 * td, LIGHT, 'none', 0).replace('/>', ` opacity="${r2(.8 * (1 - td))}"/>`);
      const dim = lin(t, tpa - .2, tpa + .6);
      if (dim > 0) g += G(rect(60, 320, 960, 850, '#8C8780', 'none', 0, 50), { o: .22 * dim });
      if (dim > 0) g += G(emptySeat(780, 760, .85), { o: dim });
      s += G(g, { x: xo.x + en.x, o: xo.o * en.o });
    }
    // 5–6. re-hook: the disk rim, the root hidden under "?"; payoff: x-ray reveals the crack
    if (t > L[5] - .1 && t < L[7] + .35) {
      const xo = exitOf(t, L[7]), en = enterOf(t, L[5]);
      const tna = S('nadie'), tvi = S('vio'), tgr = S('grieta'), tra = S('raíz'), tdi = S('disco');
      const cover = lin(t, tna - .2, tna + .1), pop = lin(t, tgr - .08, tgr + .2);
      const xray = lin(t, tgr - .05, tgr + .3), crack = lin(t, tgr + .05, tgr + .55);
      const rootHl = t > tra - .05 && t < tra + .6 ? 1 : 0, diskHl = t > tdi - .05 && t < tdi + .6 ? 1 : 0;
      const z = io(lin(t, tgr + .3, tgr + .9)), zk = mix(1, 1.45, z), zy = -130 * z;
      const ZP = p => [C0.x + zk * (p[0] - C0.x), C0.y + 60 + zk * (p[1] - C0.y - 60) + zy];
      let g = `<g transform="translate(0 ${r2(zy)})">` + lib.about(diskView(t, { xray, crack, cover, coverPop: pop, rootHl, diskHl }), C0.x, C0.y + 60, { s: zk }) + '</g>';
      // "nadie vio": an eye with a slash next to the "?"
      const ey = back(lin(t, tvi - .15, tvi + .1)) * (1 - pop);
      if (ey > 0) g += G(P('M-70 0 Q0 -56 70 0 Q0 56 -70 0 Z', INK, 8, WHITE) + circle(0, 0, 20, INK, INK, 2) + P('M-60 44 L60 -44', RED, 11), { x: 220, y: 500, s: ey });
      g += burst(C0.x, C0.y + 62, tgr, t, { n: 14, r0: 90, r1: 200 });
      g += label('GRIETA', 200, 1000, lin(t, tgr + .1, tgr + .35), 76, RED, -3);
      const ra = lin(t, tra - .05, tra + .25);
      const rp = ZP([C0.x - 60, C0.y + 50]);
      if (ra > 0) g += label('RAÍZ', 220, 500, ra, 72, INK) + arrow(250, 550, rp[0] - 16, rp[1] - 10, ra, INK, 9);
      g += label('DISCO', 690, 1110, lin(t, tdi - .05, tdi + .25), 72, INK);
      s += G(g, { x: xo.x + en.x, o: xo.o * en.o });
    }
    // 7. close-up: the crack grows one step per little plane; checklist OK but the crack is still there
    if (t > L[7] - .1 && t < L[8] + .35) {
      const xo = exitOf(t, L[8]), en = enterOf(t, L[7]);
      const tcr = S('Creció'), tfa = S('fatiga'), tre = S('revisiones'), tno = S('no'), tde = S('detectaron');
      const steps = 6, span = [tcr, tfa + .1];
      const step = Math.floor(clamp((t - span[0]) / (span[1] - span[0]), 0, .999) * steps) + (t > span[1] ? 1 : 0);
      const within = ((t - span[0]) / (span[1] - span[0]) * steps) % 1;
      const crack = mix(.35, 1, clamp(step / steps)) * (t < span[0] ? 1 : 1);
      const pulse = t > tde - .1 ? .5 + .5 * Math.sin((t - tde) * 9) : 0;
      let g = closeUp(t, { crack, pulse });
      // little planes crossing at the top, one per step
      for (let i = 0; i < steps; i++) {
        const a = span[0] + i * (span[1] - span[0]) / steps, u = lin(t, a, a + (span[1] - span[0]) / steps);
        if (u > 0 && u < 1) g += miniPlane(mix(60, 1020, u), 400 - 40 * Math.sin(Math.PI * u), 2);
        if (t >= a + (span[1] - span[0]) / steps) g += G(miniPlane(0, 0, 1.1), { x: 110 + i * 120, y: 1130, s: back(lin(t, a + (span[1] - span[0]) / steps, a + (span[1] - span[0]) / steps + .2)) });
      }
      if (t > span[0] && t < span[1] + .3) g += burst(...cu(CRACK[Math.min(CRACK.length - 1, Math.round(crack * (CRACK.length - 1)))]), span[0] + (step - 1) * (span[1] - span[0]) / steps, t, { n: 6, r0: 20, r1: 60, dur: .3 });
      g += label('FATIGA', 830, 520, lin(t, tfa - .05, tfa + .25), 80, RED, 4);
      const cb = lin(t, tre - .15, tre + .15);
      g += clipboard(880, 880, cb * (1 - lin(t, L[8] - .2, L[8])), lin(t, tre + .15, tno + .05));
      const xs = lin(t, tde - .1, tde + .2);
      if (xs > 0) g += G(P('M-70 0 Q0 -56 70 0 Q0 56 -70 0 Z', INK, 8, WHITE) + circle(0, 0, 20, INK, INK, 2) + P('M-60 44 L60 -44', RED, 11), { x: 870, y: 660, s: back(xs) });
      s += G(g, { x: xo.x + en.x, o: xo.o * en.o });
    }
    // 8–9. ultrasonic inspection, again and again
    if (t > L[8] - .1) {
      const en = enterOf(t, L[8]);
      const tde = S('Desde'), tre = S('revisan', 1), tul = S('ultrasonidos'), tot = S('otra'), tve = S('vez'), tsi = S('Sigue');
      let g = closeUp(t, { crack: 1, glow: lin(t, tul + .3, tul + .6) * (.5 + .5 * Math.sin(t * 8)) });
      // technician walks in from the left with the probe
      const walk = out(lin(t, tde - .05, tde + .6)), ax = mix(-200, 150, walk), feet = 1180, sc = 1.1;
      const contactP = cu([-62, 70]);
      const reach = io(lin(t, tre - .3, tre + .05));
      const rest = [ax + 90, feet - 158 * sc - 10];
      const hand = [mix(rest[0], contactP[0] - 70, reach), mix(rest[1], contactP[1] + 40, reach)];
      const a = lib.actor({ x: ax, feetY: feet, s: sc, hand, walk: 1 - lin(t, tde + .45, tde + .6), step: (t - tde) * 11, look: .9, mouth: t > tul ? 'o' : 'smile' });
      g += a.svg + G(probe(), { x: a.hand[0] + 30, y: a.hand[1] - 10, r: mix(0, 90, reach) });
      // sound waves into the root, repeating
      const reps = [tul - .1, tot - .15, tve - .05];
      for (const r0 of reps) {
        const u = lin(t, r0, r0 + .8);
        if (u > 0 && u < 1) for (let k = 0; k < 3; k++) { const v = clamp(u * 1.4 - k * .2); if (v > 0 && v < 1) g += P(pts(arc(contactP[0] - 10, contactP[1], 40 + 220 * v, -40, 40, 12)), RED, 6, 'none', `opacity="${r2(1 - v)}"`); }
      }
      // screen with the echo spike
      const spike = Math.max(...reps.map(r0 => { const u = lin(t, r0 + .3, r0 + .5); return u > 0 ? Math.max(0, 1 - lin(t, r0 + .9, r0 + 1.2)) * out(u) : 0; }), t > tve + .5 ? 1 : 0);
      g += scope(810, 500, t, lin(t, tul - .2, tul + .1), spike, spike);
      g += label('ULTRASONIDOS', 800, 760, lin(t, tul - .05, tul + .25), 60, RED);
      g += loopArrow(810, 500, 178, -60 + 120 * (t - tot), lin(t, tot - .1, tve + .3));
      const ck = lin(t, tve + .35, tve + .65);
      if (ck > 0) g += check(880, 960, 150, ck);
      if (t > tsi - .2) for (const [x, y, d] of [[150, 420, 0], [980, 760, .15], [620, 1100, .3], [380, 380, .45]]) { const k = lin(t, tsi - .2 + d, tsi + .1 + d); if (k > 0) g += star(x, y, 26 * back(k) * (1 + .2 * Math.sin((t - tsi - d) * 7))); }
      s += G(g, { x: en.x, o: en.o });
    }
    return s;
  }

  return {
    titles: [
      { time: 0, parts: [['¿POR QUÉ', 'ink'], ['SE ROMPIÓ?', 'red']] },
      { at: '2018', offset: -.15, parts: [['CASO', 'ink'], ['REAL', 'red']] },
      { at: 'Subiendo', offset: -.15, parts: [['EN PLENO', 'ink'], ['VUELO', 'red']] },
      { at: 'Aterrizan', offset: -.15, parts: [['EMERGENCIA', 'ink']] },
      { at: 'Ahora', offset: -.12, parts: [['ESPERA…', 'red']] },
      { at: 'grieta', offset: -.1, parts: [['UNA', 'ink'], ['GRIETA', 'red']] },
      { at: 'Creció', offset: -.15, parts: [['VUELO A', 'ink'], ['VUELO', 'red']] },
      { at: 'Desde', offset: -.15, parts: [['HOY:', 'ink'], ['ULTRASONIDOS', 'red']] },
      { at: 'Sigue', offset: -.1, parts: [['MAÑANA,', 'ink'], ['OTRO DATO', 'red']] }
    ],
    keys: ['rompió', '2018', 'pierde', 'ventanilla', 'Filadelfia', 'nadie', 'grieta', 'raíz', 'fatiga', 'detectaron', 'ultrasonidos', 'otra'],
    punch: ['rompió', 'pierde', 'saltar', 'nadie', 'grieta', 'fatiga', 'ultrasonidos'],
    gestures: [
      { at: 'rompió', kind: 'wow' }, { at: 'izquierdo', kind: 'point' }, { at: 'nadie', kind: 'stop' },
      { at: 'grieta', kind: 'point' }, { at: 'ultrasonidos', kind: 'present' }, { at: 'Sigue', kind: 'palms' }
    ],
    moves: [
      { at: 'grieta', offset: -.35, to: { x: 900, y: 1180, s: .66, pose: 'stand' } },
      { at: 'Creció', offset: -.3, to: 'corner' }
    ],
    sfx: [
      { time: 0, sound: 'air-long', gain: -16 }, { time: .05, sound: 'whoosh-soft', gain: -15 },
      { at: 'rompió', offset: -.04, sound: 'crack', gain: -10 }, { at: 'rompió', offset: .05, sound: 'metal-hit', gain: -13 },
      { at: 'vuelo', offset: -.2, sound: 'pop', gain: -11 },
      { at: '2018', offset: -.1, sound: 'whoosh', gain: -14 }, { at: '2018', offset: .05, sound: 'pop2', gain: -14 },
      { at: 'sale', sound: 'air-long', gain: -13 }, { at: 'York', sound: 'tick', gain: -16 },
      { at: 'Subiendo', offset: -.1, sound: 'whoosh-soft', gain: -14 }, { at: 'izquierdo', sound: 'tick2', gain: -14 },
      { at: 'pierde', offset: -.03, sound: 'hit', gain: -10 }, { at: 'pierde', offset: .1, sound: 'whoosh-short', gain: -14 },
      { at: 'Un', n: 2, offset: -.1, sound: 'whoosh', gain: -15 }, { at: 'trozo', sound: 'whoosh-short', gain: -14 },
      { at: 'saltar', offset: -.02, sound: 'metal-hit', gain: -11 }, { at: 'saltar', offset: .1, sound: 'air-long', gain: -12 },
      { at: 'Aterrizan', offset: -.1, sound: 'whoosh-soft', gain: -15 }, { at: 'Filadelfia', offset: .1, sound: 'thud', gain: -15 },
      { at: 'Ahora', offset: -.12, sound: 'whoosh-drop', gain: -12 }, { at: 'nadie', sound: 'pop', gain: -13 }, { at: 'vio', sound: 'tick3', gain: -14 },
      { at: 'grieta', offset: -.06, sound: 'pop', gain: -9 }, { at: 'grieta', offset: .1, sound: 'crack', gain: -12 }, { at: 'grieta', offset: .25, sound: 'sparkle', gain: -15 },
      { at: 'raíz', sound: 'tick', gain: -14 }, { at: 'disco', sound: 'tick2', gain: -14 },
      { at: 'Creció', offset: -.1, sound: 'whoosh', gain: -14 },
      { at: 'Creció', offset: .2, sound: 'tick', gain: -17 }, { at: 'vuelo', n: 2, sound: 'tick', gain: -17 }, { at: 'vuelo', n: 3, sound: 'tick', gain: -17 },
      { at: 'fatiga', sound: 'crack', gain: -14 }, { at: 'revisiones', sound: 'page-flip', gain: -14 }, { at: 'no', n: 1, offset: .05, sound: 'tick2', gain: -15 },
      { at: 'detectaron', sound: 'error', gain: -15 },
      { at: 'Desde', offset: -.1, sound: 'whoosh', gain: -14 }, { at: 'Desde', offset: .15, sound: 'step1', gain: -20 }, { at: 'Desde', offset: .4, sound: 'step2', gain: -20 },
      { at: 'revisan', offset: .02, sound: 'metal-click', gain: -13 },
      { at: 'ultrasonidos', offset: -.05, sound: 'bubble', gain: -13 }, { at: 'otra', offset: -.1, sound: 'bubble', gain: -14 }, { at: 'vez', offset: -.02, sound: 'bubble', gain: -14 },
      { at: 'vez', offset: .35, sound: 'confirm', gain: -12 }, { at: 'Sigue', sound: 'sparkle', gain: -16 }
    ],
    tail: .7,
    scene
  };
};
