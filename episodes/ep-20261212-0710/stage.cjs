'use strict';
/* "¿Qué pasa si un avión se queda sin motores?" — Air Canada 143, the Gimli glider (1983).
 * Relay: an airliner cruising between drifting clouds, its engine sputters, the exhaust stops on "motores" + ? →
 * a red "fall" arrow is crossed out, a long dashed glide path draws and the plane rides it, 1983 tag →
 * cockpit fuel panel: three displays flicker and go blank, a NORMAS clipboard gets a red cross →
 * under the wing a technician pulls the drip stick down (fuel shown in a cutaway), a KILOS card →
 * El Técnico walks in; the KILOS card flips to LIBRAS; two tanks: CREÍAN full, LLEVABA drains to LA MITAD →
 * front view, El Técnico sits in the cockpit: 10 000 M tag, both engine fans spin down, red rings; CAPITÁN tag,
 * a glider flies over → he walks back; side view: the plane glides down to a runway with a hangar and a tower,
 * lands nose-down with sparks and stops → 69 + a row of people + a check → sparkles. */
module.exports = ({ lib, words, tx }) => {
  const S = (q, n) => words.start(q, n), E = (q, n) => words.end(q, n);
  const { G, P, pts, circle, rect, lin, out, inn, io, back, clamp, mix, polar, drawPoly, arc, check, cross, star, hash, r2, arrow } = lib;
  const { INK, RED, WHITE, GRAY, LIGHT, DARK, SKY, ORANGE, LINE } = lib;
  const FUEL = '#E8B44A', SCREEN = '#15181B', GREEN = '#6FD98A', PANEL = '#4A4D52', SMOKE = '#9A948C';
  const L = Array.from({ length: 9 }, (_, i) => words.list.find(w => w.line === i).start);
  const exitOf = (t, a) => { const u = lin(t, a - .08, a + .3); return { x: -1100 * inn(u), o: 1 - u }; };

  /* ---------------- drawings ---------------- */
  const BODY = 'M-250 -70Q-250 -112 -200 -112L170 -112Q232 -112 262 -84Q276 -70 262 -58Q240 -40 170 -40L-196 -40Q-236 -40 -250 -70Z';
  function jet({ noseGear = true } = {}) { // lib.plane geometry, nose right, origin at the main wheels
    let s = P('M-170 -78L-232 -178L-196 -178L-118 -84Z', INK, 7, RED) + P(BODY, INK, 8, WHITE);
    s += P('M210 -100Q236 -100 248 -84L214 -84Z', INK, 4, SKY);
    for (let x = -150; x <= 150; x += 34) s += circle(x, -86, 7, SKY, INK, 3);
    s += P('M-40 -58L-118 -10L-84 -10L40 -58Z', INK, 7, '#E7E1D8') + P('M-40 -34Q-40 -48 -10 -48L40 -48Q58 -48 58 -34Q58 -20 40 -20L-10 -20Q-40 -20 -40 -34Z', INK, 6, WHITE);
    s += P('M-26 -40L-26 -6', INK, 6) + circle(-26, 0, 11, DARK, INK, 4);
    if (noseGear) s += P('M150 -40L150 -14', INK, 6) + circle(150, -6, 9, DARK, INK, 4);
    return s;
  }
  function exhaust(t, len) { // streaks behind the engine (local plane coords)
    if (len <= 0) return '';
    let s = '';
    for (let i = 0; i < 3; i++) { const y = -42 + i * 8; s += P(`M-46 ${y}L${r2(-46 - len * (1 - i * .15))} ${y}`, LIGHT, 5, 'none', `stroke-dasharray="22 14" stroke-dashoffset="${r2(t * 260 + i * 9)}"`); }
    return s;
  }
  function puff(x, y, u, k = 1) { // a smoke puff growing and fading, u 0..1
    if (u <= 0 || u >= 1) return '';
    return G(circle(0, 0, 22, SMOKE, 'none', 0) + circle(-18, 8, 16, SMOKE, 'none', 0) + circle(-30, -6, 12, SMOKE, 'none', 0), { x: x - 60 * u, y, s: k * (.6 + 1.4 * u), o: .8 * (1 - u) });
  }
  function cloud(x, y, k = 1) {
    const cs = [[-80, 10, 46], [-30, -22, 60], [36, -14, 54], [84, 12, 40], [0, 18, 54]];
    return G(cs.map(([a, b, r]) => circle(a, b, r, WHITE, LINE, 8)).join('') + cs.map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="${WHITE}"/>`).join(''), { x, y, s: k });
  }
  function clouds(t, speed, ys) { // a band of clouds drifting left
    return ys.map(([x0, y, k], i) => { const x = ((x0 - speed * t) % 1400 + 1400) % 1400 - 180; return cloud(x, y, k); }).join('');
  }
  function display(x, y, on) { // one fuel quantity display, centre (x,y)
    let s = rect(x - 105, y - 95, 210, 190, SCREEN, INK, 8, 16);
    if (on > 0) {
      let c = P(`M${x} ${y - 66}Q${x + 22} ${y - 36} ${x + 22} ${y - 24}Q${x + 22} ${y - 4} ${x} ${y - 4}Q${x - 22} ${y - 4} ${x - 22} ${y - 24}Q${x - 22} ${y - 36} ${x} ${y - 66}Z`, GREEN, 5);
      c += rect(x - 80, y + 22, 160, 44, 'none', GREEN, 5, 6) + rect(x - 72, y + 30, 106, 28, GREEN, 'none', 0, 4);
      s += G(c, { o: on });
    } else s += `<path d="M${x - 90} ${y + 80}L${x - 20} ${y - 80}L${x + 10} ${y - 80}L${x - 60} ${y + 80}Z" fill="#FFFFFF" opacity=".08"/>`;
    return s;
  }
  function clipboard(x, y, r) {
    let s = rect(-210, -130, 420, 270, '#C9A877', INK, 9, 16) + rect(-180, -100, 360, 225, WHITE, INK, 6, 6) + rect(-60, -146, 120, 40, GRAY, INK, 6, 10);
    s += tx('NORMAS', 'title', 56, INK, 0, -40, 'middle');
    for (let i = 0; i < 3; i++) s += P(`M-140 ${10 + i * 34}L${i === 2 ? 60 : 140} ${10 + i * 34}`, LIGHT, 8);
    return G(s, { x, y, r });
  }
  function card(label, color) { return rect(-130, -55, 260, 110, WHITE, INK, 8, 12) + tx(label, 'title', 64, color, 0, 23, 'middle'); }
  function tank(x, yb, level, ghost = false) { // rounded fuel tank, bottom centre (x,yb), 230×330
    const id = 'tk' + Math.round(x), h = 330, top = yb - h, ly = mix(yb - 14, top + 14, clamp(level));
    let s = `<defs><clipPath id="${id}"><rect x="${x - 115}" y="${top}" width="230" height="${h}" rx="30"/></clipPath></defs>` + rect(x - 115, top, 230, h, WHITE, INK, 9, 30);
    s += `<g clip-path="url(#${id})"><rect x="${x - 120}" y="${r2(ly)}" width="240" height="${h}" fill="${FUEL}"/>` + P(`M${x - 115} ${r2(ly)}Q${x - 58} ${r2(ly - 10)} ${x} ${r2(ly)}T${x + 115} ${r2(ly)}`, '#C98F2A', 5) + '</g>';
    s += rect(x - 115, top, 230, h, 'none', INK, 9, 30) + rect(x - 40, top - 26, 80, 30, GRAY, INK, 7, 8);
    return s;
  }
  function glider(x, y, k, o = 1) { // sailplane seen from above: long slim wings
    const b = P('M-240 -6L240 -6L236 8L-236 8Z', INK, 6, WHITE) + P('M0 -96Q14 -60 9 40L5 120L-5 120L-9 40Q-14 -60 0 -96Z', INK, 6, WHITE) + P('M-52 108L52 108L52 120L-52 120Z', INK, 5, WHITE) + P('M-6 -70Q0 -84 6 -70L4 -50L-4 -50Z', INK, 3, SKY);
    return G(b, { x, y, s: k, o });
  }
  function hangar(x, y, p) { // arched hangar, base centre (x,y)
    if (p <= 0) return '';
    return G(P('M-110 0L-110 -40Q-110 -120 0 -120Q110 -120 110 -40L110 0Z', INK, 8, '#E4DED5') + P('M-50 0L-50 -60L50 -60L50 0', INK, 6, '#C9C2B8') + P('M-90 -40Q0 -96 90 -40', LIGHT, 5), { x, y, s: back(p) });
  }
  function tower(x, y, p) {
    if (p <= 0) return '';
    return G(P('M-16 0L-12 -110L12 -110L16 0Z', INK, 7, '#E4DED5') + P('M-42 -110L42 -110L34 -150L-34 -150Z', INK, 7, SKY) + P('M-46 -150L46 -150L40 -166L-40 -166Z', INK, 7, '#E4DED5'), { x, y, s: back(p) });
  }
  function person(x, y, k, o) { // tiny passenger icon, feet at (x,y)
    return G(circle(0, -78, 15, WHITE, INK, 6) + P('M0 -62L0 -30M0 -30L-12 0M0 -30L12 0M-16 -52L16 -52', INK, 7), { x, y, s: k, o });
  }

  /* ---------------- layers ---------------- */
  const CK = { x: 510, y: 1005, s: .5 };
  function layers(t) {
    let s = '', front = '';
    const tM = S('motores');
    // 0–1. cruising, the engine quits, then it glides
    if (t < L[2] + .35) {
      const xo = exitOf(t, L[2]), tp = S('planea'), d = io(lin(t, tp - .25, tp + .35));
      const glide = lin(t, tp + .2, L[2] + .3), off = lin(t, tM - .1, tM + .35);
      let g = clouds(t * mix(1, .35, off), 240, [[200, 430, 1], [900, 980, .9], [560, 1100, .7], [1250, 520, .8]]);
      const A = [330, 640], B = [1040, 820], u = mix(.25, .45, glide), Pu = [mix(A[0], B[0], u), mix(A[1], B[1], u)];
      const gp = drawPoly([A, B], lin(t, tp - .1, tp + .35), RED, 7, 'stroke-dasharray="20 16"');
      const pl = { x: mix(520, Pu[0], d), y: mix(760, Pu[1], d), s: mix(1.45, .9, d), r: mix(0, 14, d) };
      pl.y += 5 * Math.sin(t * 2.2) * (1 - d);
      let p = exhaust(t, 170 * (1 - off)) + jet();
      p += G(puff(-50, -34, lin(t, -.35, .5), .8) + puff(-50, -34, lin(t, .7, 1.5), .7) + puff(-50, -34, lin(t, tM - .05, tM + .9), 1.4), {});
      g += gp + G(p, pl);
      const ring = lin(t, tM + .05, tM + .35), ro = 1 - lin(t, tp - .3, tp - .05);
      if (ring > 0 && ro > 0) g += G(drawPoly(arc(520 + 9 * 1.45, 760 - 34 * 1.45, 70, -90, 270, 40), ring, RED, 9), { o: ro });
      const q = back(lin(t, tM - .04, tM + .22)), qo = 1 - lin(t, S('No') - .1, S('No') + .15);
      if (q > 0 && qo > 0) g += G(tx('?', 'title', 230, RED, 0, 80, 'middle'), { x: 900, y: 440, s: Math.max(.01, q) * (1 + .04 * Math.sin((t - tM) * 9)), o: qo, r: 8 * Math.sin((t - tM) * 4) });
      // "No cae": a straight-down arrow, crossed out
      const fa = lin(t, S('No') - .05, S('cae') + .1), fo = 1 - lin(t, tp + .3, tp + .6);
      if (fa > 0 && fo > 0) g += G(arrow(560, 840, 560, 1120, fa, RED, 12) + cross(560, 990, 150, lin(t, S('cae') + .05, S('cae') + .3)), { o: fo });
      const y83 = back(lin(t, S('1983') - .08, S('1983') + .2));
      if (y83 > 0) g += G(rect(-150, -70, 300, 120, WHITE, INK, 9, 14) + tx('1983', 'title', 96, RED, 0, 22, 'middle'), { x: 250, y: 1020, s: y83, r: -4 });
      s += G(g, { x: xo.x, o: xo.o });
    }
    // 2. the fuel gauges go blank; against the rules
    const t2 = L[2] - .15;
    if (t > t2 && t < L[3] + .35) {
      const xo = exitOf(t, L[3]), e = out(lin(t, t2, t2 + .35)), ta = S('apagados');
      const fl = t < ta - .15 ? 1 : t > ta + .3 ? 0 : (Math.sin((t - ta) * 55) > 0 ? 1 : .15);
      let g = rect(100, 380, 880, 400, PANEL, INK, 10, 26);
      for (const [x, y] of [[130, 410], [950, 410], [130, 750], [950, 750]]) g += circle(x, y, 9, LIGHT, INK, 4);
      [270, 540, 810].forEach(x => { g += display(x, 580, fl); });
      const hi = lin(t, S('indicadores') - .1, S('indicadores') + .3), ho = 1 - lin(t, ta - .1, ta + .1);
      if (hi > 0 && ho > 0) g += G([270, 540, 810].map(x => drawPoly([[x - 60, 710], [x + 60, 710]], hi, GREEN, 8)).join(''), { o: ho });
      const rg = lin(t, ta + .2, ta + .5);
      if (rg > 0) g += drawPoly(arc(540, 580, 165, -90, 270, 50), rg, RED, 9);
      const cb = out(lin(t, S('contra') - .25, S('contra') + .15));
      if (cb > 0) g += G(clipboard(540, 0, -3), { y: mix(1400, 990, cb) });
      const st = lin(t, S('normas') - .05, S('normas') + .2);
      if (st > 0) g += cross(540, 1000, 200, st);
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 3. measured by hand under the wing (drip stick), then into kilos
    const t3 = L[3] - .15;
    if (t > t3 && t < L[4] + .35) {
      const xo = exitOf(t, L[4]), e = out(lin(t, t3, t3 + .35)), tm = S('midió');
      let g = P('M40 1150L1040 1150', INK, 8);
      g += rect(-60, 400, 1160, 170, WHITE, INK, 10, 70);
      g += `<defs><clipPath id="wct"><rect x="150" y="425" width="780" height="120" rx="14"/></clipPath></defs><g clip-path="url(#wct)"><rect x="140" y="470" width="800" height="90" fill="${FUEL}"/>` + P(`M150 470Q250 458 350 470T550 470T750 470T950 470`, '#C98F2A', 5) + '</g>' + rect(150, 425, 780, 120, 'none', GRAY, 5, 14).replace('<rect', '<rect stroke-dasharray="16 12"');
      const len = 210 * out(lin(t, tm - .25, tm + .3));
      g += rect(548, 560, 24, len, '#D8D2C9', INK, 6, 6);
      for (let y = 590; y < 560 + len - 10; y += 26) g += P(`M552 ${y}L566 ${y}`, INK, 4);
      g += circle(560, 566, 20, GRAY, INK, 6);
      const a = lib.actor({ x: 650, feetY: 1150, s: 1.05, hand: [566, 560 + Math.max(len - 14, 0)], look: -.6, mouth: t > tm ? 'o' : 'smile' });
      g += a.svg;
      const rg = lin(t, S('mano') - .05, S('mano') + .25), rgo = 1 - lin(t, S('kilos') - .1, S('kilos') + .2);
      if (rg > 0 && rgo > 0) g += G(drawPoly(arc(565, 760, 70, -90, 270, 40), rg, RED, 8), { o: rgo });
      const kc = back(lin(t, S('kilos') - .1, S('kilos') + .2));
      if (kc > 0) g += G(card('KILOS', INK), { x: 870, y: 690, s: kc });
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 4. the pounds factor: the KILOS card flips to LIBRAS; half the fuel they thought
    const t4 = L[4] - .15;
    if (t > t4 && t < L[5] + .35) {
      const xo = exitOf(t, L[5]), mv = io(lin(t, t4, t4 + .45)), tl = S('libras');
      const flip = lin(t, tl - .25, tl + .15), sx = Math.abs(Math.cos(Math.PI * flip));
      let g = `<g transform="translate(${r2(mix(870, 360, mv))} ${r2(mix(690, 500, mv))}) scale(${r2(Math.max(.02, sx))} 1)">${flip < .5 ? card('KILOS', INK) : card('LIBRAS', RED)}</g>`;
      const rg = lin(t, tl + .1, tl + .4);
      if (rg > 0) g += drawPoly(arc(360, 500, 165, -90, 270, 50), rg, RED, 9);
      const tk = out(lin(t, S('llevaba') - .3, S('llevaba') + .05)), dr = io(lin(t, S('llevaba'), S('mitad') + .2));
      if (tk > 0) {
        g += G(tank(200, 1080, 1) + tank(520, 1080, mix(1, .5, dr)), { y: 500 * (1 - tk) });
        g += G(drawPoly([[405, 764], [635, 764]], lin(t, S('mitad') - .05, S('mitad') + .2), RED, 6, 'stroke-dasharray="14 10"'), {});
        const lb = back(lin(t, S('llevaba') - .05, S('llevaba') + .2)), lc = back(lin(t, S('creían') - .05, S('creían') + .2)), lm = back(lin(t, S('mitad') - .05, S('mitad') + .2));
        if (lb > 0) g += G(tx('LLEVABA', 'title', 50, INK, 0, 0, 'middle'), { x: 520, y: 1140, s: lb });
        if (lc > 0) g += G(tx('CREÍAN', 'title', 50, INK, 0, 0, 'middle'), { x: 200, y: 1140, s: lc });
        if (lm > 0) g += G(tx('LA MITAD', 'title', 52, RED, 0, 0, 'middle'), { x: 520, y: 850, s: lm });
      }
      s += G(g, { x: xo.x, o: xo.o });
    }
    // 5–6a. front view: El Técnico in the cockpit, both engines spin down; the captain is a glider pilot
    const t5 = L[5] - .2, tq = S('planeó');
    if (t > t5 && t < tq + .5) {
      const e = out(lin(t, t5, t5 + .4)), ex = io(lin(t, tq - .25, tq + .3)), ta = S('apagaron'), tc = S('capitán');
      const ck = lib.cockpitSeat(CK.x, CK.y, CK.s);
      let g = clouds(t * .5, 150, [[260, 470, .6], [900, 560, .55], [600, 1130, .7], [1200, 1110, .6]]);
      const alt = back(lin(t, S('metros') - .1, S('metros') + .2)), alto = 1 - lin(t, tc - .35, tc - .05);
      if (alt > 0 && alto > 0) g += G(rect(-130, -48, 260, 96, WHITE, INK, 8, 12) + tx('10 000 M', 'title', 58, INK, 0, 21, 'middle') + arrow(0, -58, 0, -128, clamp(alt), RED, 10), { x: 190, y: 570, s: alt, o: alto });
      // wings, pylons and the two engines (front view)
      g += P('M250 948L40 900L40 930L250 984Z', INK, 8, '#E7E1D8') + P('M830 948L1040 900L1040 930L830 984Z', INK, 8, '#E7E1D8');
      const dt = t - ta, ang = dt < 0 ? 900 * t : 900 * ta + 900 * Math.min(dt, 1.1) - 900 / 2.2 * Math.pow(Math.min(dt, 1.1), 2);
      for (const [x, k] of [[140, 0], [940, 1]]) {
        g += rect(x - 12, 950, 24, 34, DARK, INK, 5, 4) + lib.fanFront(x, 1064, 46, ang + k * 13, { blades: 12 });
        g += puff(x + 40, 1064, lin(t, ta + .05 + k * .1, ta + .9 + k * .1), 1.1);
        const rr = lin(t, S('dos') - .05 + k * .15, S('dos') + .25 + k * .15);
        if (rr > 0) g += drawPoly(arc(x, 1064, 98, -90, 270, 40), rr, RED, 9);
      }
      g += ck.back;
      // a glider (pictogram, long slim wings) drifts over on "planeador"
      const gl = lin(t, S('planeador') - .3, tq);
      if (gl > 0) g += G(glider(0, 0, .62), { x: mix(1000, 760, out(gl)), y: 450, s: back(clamp(gl * 4)), r: 8 * Math.sin((t - S('planeador')) * 3) });
      let fr = ck.front;
      const cp = back(lin(t, tc - .1, tc + .2));
      if (cp > 0) fr += G(tx('CAPITÁN', 'title', 58, RED, 0, 0, 'middle') + arrow(60, 16, 190, 96, clamp(cp), RED, 9), { x: 150, y: 660, s: cp });
      const T = { x: -700 * ex, y: 260 * (1 - e), o: e * (1 - ex) };
      s += G(g, T);
      front = G(fr, T);
    }
    // 6b–8. side view: glide down to the old base, land nose-down, everyone survives
    if (t > tq - .2) {
      const e = out(lin(t, tq - .2, tq + .25)), tL = S('Aterrizó');
      let g = P('M40 1102L1040 1102', INK, 8) + rect(330, 1080, 720, 36, '#3A3733', INK, 6, 4);
      for (let x = 360; x < 1040; x += 90) g += P(`M${x} 1098L${x + 46} 1098`, WHITE, 6);
      g += tower(1000, 1080, lin(t, S('militar') - .1, S('militar') + .2)) + hangar(870, 1080, lin(t, S('base') - .1, S('base') + .2));
      // glide path to touchdown, then the slide to a stop
      const A = [-80, 760], B = [470, 1080];
      g += G(drawPoly([A, B], lin(t, tq - .1, tq + .5), RED, 6, 'stroke-dasharray="18 14"'), { o: 1 - lin(t, tL + .2, tL + .6) });
      const gu = io(lin(t, tq, tL)), su = out(lin(t, tL, tL + 1.3));
      let px = mix(A[0], B[0], gu), py = mix(A[1], B[1], gu), r = 14;
      if (t > tL) { px = mix(B[0], 640, su); py = B[1]; r = mix(-2, 10, out(lin(t, tL + .15, tL + .45))); }
      g += G(jet({ noseGear: false }), { x: px, y: py, s: .62, r });
      if (t > tL + .3 && su < .98) for (let i = 0; i < 8; i++) { // sparks under the nose
        const ph = ((t - tL) * 3.2 + hash(i)) % 1, a = 180 + 40 * hash(i + 5), Ls = 20 + 70 * ph, nx = px + 150, ny = 1098;
        g += P(pts([[nx + Math.cos(a * Math.PI / 180) * Ls * .5, ny - Math.abs(Math.sin(a * Math.PI / 180)) * Ls * .6 - 4], [nx + Math.cos(a * Math.PI / 180) * Ls, ny - Math.abs(Math.sin(a * Math.PI / 180)) * Ls * 1.1 - 4]]), i % 2 ? RED : ORANGE, 5, 'none', `opacity="${r2(1 - ph)}"`);
      }
      // 69 people, a check
      const n69 = back(lin(t, S('69') - .1, S('69') + .2));
      if (n69 > 0) g += G(tx('69', 'title', 190, RED, 0, 0, 'middle'), { x: 270, y: 860, s: n69 });
      for (let i = 0; i < 8; i++) { const p = back(lin(t, S('personas') - .1 + i * .07, S('personas') + .15 + i * .07)); if (p > 0) g += person(110 + i * 44, 1098, .9 * p, 1); }
      g += check(470, 760, 130, lin(t, S('sobrevivieron') - .05, S('sobrevivieron') + .25));
      const tsg = S('Sigue');
      for (const [x, y, d] of [[150, 700, 0], [560, 640, .12], [930, 760, .24], [420, 980, .36], [620, 900, .48]]) { const q = lin(t, tsg + d, tsg + d + .3); if (q > 0) g += star(x, y, 26 * back(q) * (1 + .22 * Math.sin((t - tsg - d) * 7)), 1); }
      s += G(g, { x: 900 * (1 - e), o: e });
    }
    return { back: s, front };
  }

  return {
    titles: [
      { time: 0, parts: [['¿SIN', 'ink'], ['MOTORES?', 'red']] },
      { at: 'No', offset: -.1, parts: [['NO CAE:', 'ink'], ['PLANEA', 'red']] },
      { at: 'Salió', offset: -.1, parts: [['INDICADORES', 'ink'], ['APAGADOS', 'red']] },
      { at: 'combustible', n: 2, offset: -.4, parts: [['MEDIDO', 'ink'], ['A MANO', 'red']] },
      { at: 'factor', offset: -.4, parts: [['SOLO', 'ink'], ['LA MITAD', 'red']] },
      { at: 'más', offset: -.3, parts: [['SIN', 'ink'], ['MOTORES', 'red']] },
      { at: 'capitán', offset: -.2, parts: [['PILOTO DE', 'ink'], ['PLANEADOR', 'red']] },
      { at: 'planeó', offset: -.1, parts: [['UNA ANTIGUA', 'ink'], ['BASE', 'red']] },
      { at: 'Aterrizó', offset: -.1, parts: [['69', 'red'], ['SOBREVIVIERON', 'ink']] },
      { at: 'Sigue', offset: -.1, parts: [['MAÑANA,', 'ink'], ['OTRO DATO', 'red']] }
    ],
    keys: ['motores', 'planea', 'apagados', 'mano', 'libras', 'mitad', 'apagaron', 'planeador', 'sobrevivieron'],
    punch: ['motores', 'planea', 'apagados', 'libras', 'mitad', 'apagaron', 'planeador', 'sobrevivieron'],
    gestures: [{ at: 'motores', kind: 'wow' }, { at: 'normas', kind: 'stop' }, { at: 'mitad', kind: 'point' }, { at: 'apagaron', kind: 'wow' }, { at: 'sobrevivieron', kind: 'palms' }, { at: 'Sigue', kind: 'point' }],
    moves: [
      { at: 'factor', offset: -.5, to: { x: 905, y: 1176, s: .72, pose: 'stand' } },
      { at: 'más', offset: -.55, to: { x: CK.x, y: CK.y, s: CK.s, pose: 'sit' } },
      { at: 'planeó', offset: -.3, to: 'corner' }
    ],
    sfx: [
      { time: 0, sound: 'air-long', gain: -15 }, { time: .2, sound: 'pop2', gain: -17 },
      { at: 'motores', offset: -.05, sound: 'whoosh-drop', gain: -13 }, { at: 'motores', offset: .1, sound: 'pop', gain: -13 },
      { at: 'No', offset: -.1, sound: 'whoosh-soft', gain: -15 }, { at: 'cae', sound: 'error', gain: -15 }, { at: 'planea', sound: 'air-long', gain: -14 }, { at: '1983', sound: 'pop2', gain: -14 },
      { at: 'Salió', offset: -.15, sound: 'whoosh', gain: -14 }, { at: 'indicadores', sound: 'tick', gain: -15 }, { at: 'apagados', sound: 'switch', gain: -12 }, { at: 'contra', offset: -.2, sound: 'whoosh-short', gain: -15 }, { at: 'normas', sound: 'hit', gain: -12 },
      { at: 'combustible', n: 2, offset: -.2, sound: 'whoosh', gain: -14 }, { at: 'midió', sound: 'metal-latch', gain: -14 }, { at: 'mano', sound: 'metal-click', gain: -15 }, { at: 'kilos', sound: 'pop2', gain: -14 },
      { at: 'factor', offset: -.3, sound: 'step1', gain: -18 }, { at: 'factor', sound: 'step2', gain: -18 }, { at: 'libras', offset: -.2, sound: 'page-flip', gain: -13 }, { at: 'libras', offset: .1, sound: 'error', gain: -13 },
      { at: 'llevaba', offset: -.2, sound: 'whoosh-short', gain: -15 }, { at: 'llevaba', offset: .1, sound: 'bubble', gain: -14 }, { at: 'mitad', sound: 'tick', gain: -14 }, { at: 'creían', sound: 'pop2', gain: -15 },
      { at: 'más', offset: -.4, sound: 'whoosh', gain: -14 }, { at: 'metros', sound: 'tick2', gain: -15 }, { at: 'apagaron', sound: 'whoosh-drop', gain: -12 }, { at: 'dos', sound: 'metal-heavy', gain: -15 },
      { at: 'capitán', sound: 'pop2', gain: -15 }, { at: 'planeador', offset: -.2, sound: 'whoosh-soft', gain: -13 },
      { at: 'planeó', offset: -.2, sound: 'whoosh', gain: -14 }, { at: 'base', sound: 'pop', gain: -15 }, { at: 'militar', sound: 'pop2', gain: -15 },
      { at: 'Aterrizó', sound: 'thud', gain: -11 }, { at: 'Aterrizó', offset: .3, sound: 'rub1', gain: -15 }, { at: 'Aterrizó', offset: .6, sound: 'rub2', gain: -16 },
      { at: '69', sound: 'pop', gain: -13 }, { at: 'personas', sound: 'pop2', gain: -16 }, { at: 'sobrevivieron', sound: 'confirm', gain: -12 }, { at: 'Sigue', sound: 'sparkle', gain: -12 }
    ],
    tail: .7,
    scene: t => layers(t).back,
    front: t => layers(t).front
  };
};
