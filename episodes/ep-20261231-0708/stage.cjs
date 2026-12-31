'use strict';
/* "¿Por qué se soltó este motor al despegar?" — American Airlines 191 (DC-10-10, Chicago, 1979), NTSB AAR-79-17.
 * Relay: wing seen from the side, the engine on its pylon shudders and tears away, big red "?" →
 * Chicago 1979: a generic trijet (nose left, so we see its LEFT side) rolls, runway dashes speed up →
 * nose up; the engine + pylon flip over the wing and fall to the runway; red ring and "?" at the empty spot →
 * re-hook (ESPERA…): a tear-off calendar flips back, a hangar draws around →
 * the manual opens: page 1 the engine comes down alone, page 2 then the pylon →
 * payoff (EL ATAJO): in the hangar a forklift drives in and lowers engine AND pylon together (JUNTOS);
 * El Técnico steps in and points at the forklift →
 * raised back up, the pylon's rear flange hits the wing fitting: magnifier, a red crack; the calendar flips
 * eight pages forward; the flange breaks apart →
 * the damaged wing (torn edge, cut lines) → a small grey plane sinks behind a quiet horizon → a mourning ribbon.
 * No fire, no wreckage. */
module.exports = ({ lib, words, tx }) => {
  const S = (q, n) => words.start(q, n), E = (q, n) => words.end(q, n);
  const { G, about, P, pts, circle, rect, lin, out, inn, io, back, clamp, mix, polar, drawPoly, arc, cubic, check, star, burst, r2, hash, magnifier, arrow } = lib;
  const { INK, RED, WHITE, GRAY, LIGHT, DARK, SKY, SHADE, LINE } = lib;
  const METAL = '#D6D0C7', PALE = '#E7E1D8', HANG = '#CFC8BE', FORK = '#E9B44C';
  const NL = 9, L = Array.from({ length: NL }, (_, i) => words.list.find(w => w.line === i).start);
  const LE = i => { const ws = words.list.filter(w => w.line === i); return ws[ws.length - 1].end; };
  const exitOf = (t, a) => { const u = lin(t, a - .08, a + .3); return { x: -1100 * inn(u), o: 1 - u }; };
  const enterOf = (t, a) => { const u = out(lin(t, a - .12, a + .25)); return { x: 1000 * (1 - u), o: u }; };
  const label = (text, x, y, p, size = 64, c = RED, r = 0) => p > 0 ? G(tx(text, 'title', size, c, 0, size * .36, 'middle'), { x, y, s: Math.max(.01, back(p)), r }) : '';
  const qmark = (x, y, p, t0, t) => p > 0 ? G(tx('?', 'title', 260, RED, 0, 90, 'middle'), { x, y, s: Math.max(.01, back(p)) * (1 + .04 * Math.sin((t - t0) * 9)), r: 6 * Math.sin((t - t0) * 5) }) : '';
  const badge = (n, x, y, p) => p > 0 ? G(circle(0, 0, 46, RED, INK, 6) + tx(n, 'title', 62, WHITE, 0, 22, 'middle'), { x, y, s: Math.max(.01, back(p)) }) : '';
  let uid = 0; const nid = p => p + (uid++ % 1000);

  /* ================= wing + pylon + engine (side view, nose LEFT) — "hangar layout" coordinates ================= */
  const AFT = [925, 468], FWD = [577, 497];
  function wing(xEnd = 1200, dmg = 0) {
    let s = P(`M500 440C500 392 600 378 720 378L${xEnd} 404L${xEnd} 420L720 488C600 492 500 482 500 440Z`, INK, 9, WHITE);
    s += P(`M600 404L${xEnd} 412`, LINE, 4);
    if (dmg <= 0) s += rect(905, 452, 40, 22, DARK, INK, 4, 4) + rect(560, 482, 34, 20, DARK, INK, 4, 4);
    else { // torn: jagged bite out of the lower leading edge, two cut lines hanging
      const j = [[508, 452], [530, 486], [552, 470], [574, 494], [598, 476], [622, 496], [648, 480], [672, 492]];
      s += `<path d="M508 452${pts(j.slice(1)).replace('M', 'L')}L690 470L540 448Z" fill="${DARK}" opacity="${r2(dmg)}"/>`;
      s += drawPoly(j, dmg, RED, 7);
      for (const [x, k] of [[760, 0], [820, 1]]) {
        const y0 = 486 - (x - 720) * 68 / 480, len = 90 + 30 * k;
        s += drawPoly([[x, y0], [x + 6, y0 + len * .5], [x - 4, y0 + len]], dmg, GRAY, 9) + G(circle(x - 4, y0 + len + 4, 9, RED, INK, 3), { o: dmg });
      }
    }
    return s;
  }
  function engineBody() {
    let s = P('M335 560L770 566Q800 570 808 600L818 665L808 730Q800 762 770 766L335 770Q296 770 296 665Q296 560 335 560Z', INK, 9, WHITE);
    s += P('M420 563L420 768M640 566L640 767', LINE, 5);
    s += `<ellipse cx="303" cy="665" rx="20" ry="96" fill="${DARK}" stroke="${INK}" stroke-width="6"/>`;
    s += P('M812 628L872 665L812 702Z', INK, 6, PALE);
    return s;
  }
  function pylonBody(hl = 0) {
    let s = P('M400 520L577 500L925 470L915 502L790 562L340 562Z', hl > 0 ? RED : INK, 8, METAL);
    s += rect(914, 458, 22, 24, PALE, INK, 4, 3) + rect(566, 488, 22, 20, PALE, INK, 4, 3); // lugs into the wing fittings
    s += circle(FWD[0], FWD[1], 6, DARK, INK, 3) + circle(AFT[0], AFT[1], 6, DARK, INK, 3);
    s += P('M460 532L860 500', '#C2BBB1', 4);
    return s;
  }
  /** the rig: wing + unit (pylon+engine). u = {x,y,r} moves the unit about the AFT fitting; noEngine/noPylon for the manual pages. */
  function fuselage() {
    let s = rect(-140, 250, 1560, 226, '#F3F0EA', INK, 8, 0);
    for (let x = -100; x < 1400; x += 62) s += `<circle cx="${x}" cy="318" r="13" fill="${SKY}" stroke="${INK}" stroke-width="4"/>`;
    return s + P('M-140 404L1420 404', LINE, 5);
  }
  function rig({ u = {}, xEnd = 1200, dmg = 0, noEngine = false, enginePos = null, ghostEngine = 0, noUnit = false, hl = 0, fus = false } = {}) {
    let s = (fus ? fuselage() : '') + wing(xEnd, dmg);
    if (noUnit) return s;
    let unit = pylonBody(hl);
    if (!noEngine && !enginePos) unit = engineBody() + unit;
    s += about(unit, AFT[0], AFT[1], { r: u.r || 0, x: u.x || 0, y: u.y || 0 });
    if (ghostEngine > 0) s += G(P('M335 560L770 566Q800 570 808 600L818 665L808 730Q800 762 770 766L335 770Q296 770 296 665Q296 560 335 560Z', GRAY, 5, 'none', 'stroke-dasharray="14 10"'), { o: ghostEngine });
    if (enginePos) s = G(engineBody(), enginePos) + s;
    return s;
  }
  // a dashed box around the unit (pylon + engine), in rig coords
  const unitBox = p => drawPoly([[280, 548], [480, 510], [950, 448], [950, 800], [280, 800], [280, 548]], p, RED, 7, 'stroke-dasharray="18 12"');

  /* ================= forklift (side view, forks pointing right) ================= */
  const GY = 1110;
  function forklift(x0, h, { spin = 0, hl = 0 } = {}) { // x0 = mast front, h = fork height above the floor
    const c = hl > 0 ? RED : INK;
    let s = '';
    s += rect(x0 - 26, GY - 430, 22, 410, METAL, INK, 6, 4) + rect(x0 - 8, GY - 400, 14, 380, METAL, INK, 5, 3); // mast
    s += rect(x0 + 2, GY - h - 70, 18, 70, DARK, INK, 4, 3) + rect(x0 + 6, GY - h - 12, 380, 14, GRAY, INK, 5, 3); // carriage + forks
    s += P(`M${x0 - 250} ${GY - 70}L${x0 - 250} ${GY - 170}Q${x0 - 250} ${GY - 196} ${x0 - 222} ${GY - 196}L${x0 - 40} ${GY - 196}L${x0 - 30} ${GY - 70}Z`, c, 8, FORK);
    s += P(`M${x0 - 210} ${GY - 196}L${x0 - 210} ${GY - 360}M${x0 - 60} ${GY - 196}L${x0 - 50} ${GY - 360}M${x0 - 230} ${GY - 360}L${x0 - 30} ${GY - 360}`, c, 9);
    s += P(`M${x0 - 170} ${GY - 196}L${x0 - 170} ${GY - 240}L${x0 - 120} ${GY - 240}`, INK, 8);
    for (const [wx, r] of [[x0 - 200, 40], [x0 - 70, 44]]) {
      s += circle(wx, GY - r, r, DARK, INK, 6) + circle(wx, GY - r, r * .38, LIGHT, INK, 3);
      s += P(pts([polar(wx, GY - r, r * .38, spin), polar(wx, GY - r, r * .9, spin)]), LIGHT, 4);
    }
    return s;
  }
  function hangar(p = 1, o = 1) {
    if (p <= 0 || o <= 0) return '';
    const roof = [[80, 1110], [80, 600], ...cubic([80, 600], [200, 360], [880, 360], [1000, 600], 30).slice(1), [1000, 1110]];
    let s = drawPoly(roof, p, HANG, 12);
    s += G(P('M40 1110L1040 1110', INK, 8) + P('M120 1150L960 1150M60 1190L1020 1190', LINE, 4), { o: clamp(p * 2) });
    return G(s, { o });
  }

  /* ================= trijet, side view (local: nose RIGHT; drawn mirrored so we see its LEFT side) ================= */
  const UNIT_L = [60, -42]; // local centre of the wing engine
  function trijet({ unit = true, ring = 0 } = {}) {
    let s = '';
    s += P('M-262 -192L-334 -352L-292 -352L-206 -192Z', INK, 7, WHITE);
    s += P('M-330 -194L-200 -194L-212 -156L-318 -154Z', INK, 6, WHITE);
    s += P('M-344 -214Q-344 -238 -318 -238L-198 -238Q-176 -238 -172 -214Q-176 -190 -198 -190L-318 -190Q-344 -190 -344 -214Z', INK, 7, WHITE);
    s += `<ellipse cx="-176" cy="-214" rx="6" ry="20" fill="${DARK}" stroke="${INK}" stroke-width="3"/>`;
    s += P('M-330 -118L-404 -94L-376 -90L-300 -110Z', INK, 6, WHITE);
    s += P('M-362 -118Q-372 -150 -330 -158L232 -160Q302 -160 338 -128Q354 -114 338 -100Q302 -76 232 -74L-300 -74Q-352 -84 -362 -118Z', INK, 9, WHITE);
    s += P('M286 -146Q312 -146 330 -126L292 -126Z', INK, 4, SKY);
    for (let x = -270; x <= 240; x += 34) s += `<circle cx="${x}" cy="-128" r="6" fill="${SKY}" stroke="${INK}" stroke-width="2.5"/>`;
    s += P('M90 -92L-120 -44L-80 -42L130 -92Z', INK, 7, PALE);
    s += P('M-20 -76L-20 -18M262 -80L262 -16', INK, 7) + circle(-20, -12, 12, DARK, INK, 4) + circle(4, -12, 12, DARK, INK, 4) + circle(262, -10, 10, DARK, INK, 4);
    if (unit) s += engineSmall(0);
    if (ring > 0) s += drawPoly(arc(UNIT_L[0], UNIT_L[1], 70, -90, 270, 50), ring, RED, 9);
    return s;
  }
  function engineSmall(hl) { // centred at UNIT_L
    let s = P('M30 -80L100 -84L96 -58L24 -58Z', hl ? RED : INK, 5, METAL);
    s += P('M10 -58L104 -58Q122 -58 122 -40Q122 -22 104 -22L10 -22Q-6 -22 -6 -40Q-6 -58 10 -58Z', INK, 6, WHITE);
    s += `<ellipse cx="118" cy="-40" rx="5" ry="15" fill="${DARK}" stroke="${INK}" stroke-width="3"/>`;
    return s;
  }
  const mirror = body => `<g transform="scale(-1 1)">${body}</g>`;
  const W = (lx, ly, px, py, pr, ps) => { const x = -lx * ps, y = ly * ps, a = pr * Math.PI / 180; return [px + x * Math.cos(a) - y * Math.sin(a), py + x * Math.sin(a) + y * Math.cos(a)]; };

  /* ================= tear-off calendar ================= */
  function calPage(fill = WHITE) {
    let s = rect(-150, -150, 300, 320, fill, INK, 7, 10);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) s += rect(-128 + c * 52, -100 + r * 62, 40, 46, 'none', LINE, 4, 4);
    return s;
  }
  function calendar(t, flips, { dir = -1 } = {}) { // flips: list of start times; dir -1 = pages come back (rewind), +1 = tear forward
    let s = rect(-160, -200, 320, 56, RED, INK, 7, 10) + calPage();
    for (const k of [-80, 80]) s += rect(k - 9, -222, 18, 44, LIGHT, INK, 5, 8);
    for (const t0 of flips) {
      const v = lin(t, t0, t0 + .22);
      if (v <= 0 || v >= 1) continue;
      const sy = dir < 0 ? mix(-1, 1, io(v)) : mix(1, -1, io(v));
      s += `<g transform="translate(0 -150) scale(1 ${r2(Math.abs(sy) < .02 ? .02 : sy)}) translate(0 150)">${calPage(sy < 0 ? '#EFEAE3' : WHITE)}</g>`;
    }
    return s;
  }

  /* ================= magnifier: the pylon's rear fitting ================= */
  function fitting(cr, split) {
    let s = rect(-260, -240, 520, 120, WHITE, INK, 9, 0) + P('M-260 -150L260 -150', LINE, 5);
    s += rect(-70, -124, 140, 84, DARK, INK, 7, 8); // wing fitting (clevis)
    const low = rect(-36, -66, 72, 120, PALE, INK, 7, 6) + rect(-230, 14, 460, 46, METAL, INK, 8, 4) + rect(-40, 54, 80, 200, METAL, INK, 8, 0);
    const lug = circle(0, -84, 20, LIGHT, INK, 5);
    const crack = [[-34, 16], [-62, 32], [-96, 22], [-132, 40], [-170, 30], [-214, 46]];
    if (split <= 0) s += low + lug + drawPoly(crack, cr, RED, 9);
    else {
      s += G(low + drawPoly(crack, 1, RED, 9), { y: 70 * out(split), r: 7 * out(split) });
      s += lug + rect(-36, -66, 72, 40, PALE, INK, 7, 6);
    }
    return s;
  }

  /* ================= scene ================= */
  const RX = 30, HK = .8;
  const hang = svg => `<g transform="translate(40 1110) scale(${HK}) translate(-40 -1110)">${svg}</g>`;
  const AFTW = [40 + (AFT[0] + RX - 40) * HK, 1110 - (1110 - AFT[1]) * HK];
  function scene(t) {
    let s = '';
    const tSol = S('soltó');

    // ---------- 1. the hook: the engine tears away from the wing ----------
    if (t < L[1] + .3) {
      const xo = exitOf(t, L[1]);
      let g = '';
      for (let i = 0; i < 7; i++) { const ph = (t * 1.6 + hash(i)) % 1, y = 360 + 120 * i; g += P(`M${r2(mix(-200, 1200, ph))} ${y}L${r2(mix(-200, 1200, ph) + 160)} ${y}`, LINE, 6, 'none', 'opacity=".9"'); }
      const u = lin(t, tSol - .05, tSol + .7), sh = t < tSol ? 2.2 * Math.sin(t * 46) : 0;
      const mv = { x: 300 * inn(u), y: 160 * u * u - 70 * Math.sin(Math.PI * u) + 8 * clamp(t / .3), r: sh + 3 * clamp(t / .3) + 34 * u };
      let r = rig({ u: mv, xEnd: 1300, fus: true });
      const fl = clamp(t / .25) * (1 - u);
      if (fl > 0) r += G(circle(AFT[0], AFT[1] + 4, 26, 'none', RED, 6) + circle(FWD[0], FWD[1] + 4, 26, 'none', RED, 6), { o: fl * (.6 + .4 * Math.sin(t * 20)) });
      r += burst(AFT[0], AFT[1], tSol, t, { n: 9, r0: 20, r1: 110, w: 8 }) + burst(FWD[0], FWD[1], tSol + .05, t, { n: 8, r0: 20, r1: 100, w: 8 });
      g += G(r, { x: -124, y: 158, s: 1.15 });
      g += qmark(190, 880, lin(t, S('despegar') - .1, S('despegar') + .2), S('despegar'), t);
      s += G(g, { x: xo.x, y: (1 - out(lin(t, 0, .3))) * -30, o: xo.o });
    }

    // ---------- 2–3. Chicago 1979: roll, rotate, the engine falls ----------
    const GR = 1000;
    if (t > L[1] - .15 && t < L[3] + .3) {
      const en = enterOf(t, L[1]), xo = exitOf(t, L[3]);
      const tUp = S('elevar'), tSu = S('suelta'), tCa = S('cae');
      let g = '';
      // runway: dashes stream right, faster and faster (the plane rolls left)
      const roll = Math.max(0, t - L[1]), dist = 260 * roll + 220 * roll * roll;
      const runO = 1 - lin(t, tSu + .2, tCa + .6) * .0;
      g += P(`M40 ${GR + 2}L1040 ${GR + 2}`, INK, 8) + P(`M40 ${GR + 60}L1040 ${GR + 60}`, LINE, 5);
      for (let i = 0; i < 6; i++) { const x = ((i * 200 + dist) % 1200) - 100; g += rect(x, GR + 24, 110, 14, LIGHT, 'none', 0, 4); }
      // the plane
      const up = io(lin(t, tUp - .1, S('morro') + .3)), lift = io(lin(t, tSu + .05, LE(2) + .5));
      const px = mix(600, 470, lift), py = GR - 270 * lift, pr = 8 * up + 3 * lift, ps = mix(1.05, .9, lift);
      const sep = t > tSu - .02;
      const ring = lin(t, tCa + .15, tCa + .5);
      g += G(mirror(trijet({ unit: !sep, ring })), { x: px, y: py, r: pr, s: ps });
      if (!sep) for (let i = 0; i < 3; i++) g += P(`M${r2(px + 420 + i * 30)} ${r2(py - 60 - i * 34)}L${r2(px + 520 + i * 60 + 40 * clamp(roll))} ${r2(py - 60 - i * 34)}`, LIGHT, 7, 'none', `opacity="${r2(clamp(roll) * (.8 - i * .2))}"`);
      // the engine + pylon: over the wing, down to the runway, slides a little
      if (sep) {
        const P0 = W(UNIT_L[0], UNIT_L[1], 600, GR, 8 * up, 1.05);
        const u = lin(t, tSu - .02, tCa + .12), land = out(lin(t, tCa + .12, tCa + .7));
        const ex = P0[0] + 330 * u + 90 * land, ey = mix(P0[1], GR - 26, u * u) - 190 * Math.sin(Math.PI * Math.min(1, u * 1.1));
        const er = 8 + 200 * u + 25 * land;
        g += G(mirror(`<g transform="translate(${-UNIT_L[0]} ${-UNIT_L[1]})">${engineSmall(1)}</g>`), { x: ex, y: ey, r: er, s: 1.05 });
        g += burst(P0[0], P0[1] - 20, tSu, t, { n: 10, r0: 20, r1: 120, w: 8 });
        if (t > tCa + .1) g += burst(ex, GR - 20, tCa + .1, t, { n: 8, r0: 20, r1: 90, w: 7, c: INK });
      }
      // pin: Chicago 1979
      const pin = back(lin(t, S('Chicago') - .05, S('Chicago') + .25)), pinO = 1 - lin(t, tUp - .1, tUp + .2);
      if (pin > 0) g += G(G(P('M0 0L-26 -50A30 30 0 1 1 26 -50Z', INK, 6, RED) + circle(0, -70, 12, WHITE, INK, 4), { s: 1.3 }) + tx('CHICAGO', 'title', 62, INK, 48, -70, 'start') + tx('1979', 'title', 62, RED, 48, -6, 'start'), { x: 120, y: 520, s: Math.max(.01, pin), o: pinO });
      if (ring > 0) { const q = W(UNIT_L[0], UNIT_L[1], px, py, pr, ps); g += qmark(q[0] + 10, q[1] - 170, lin(t, tCa + .3, tCa + .55), tCa + .3, t); }
      s += G(g, { x: xo.x + en.x, o: xo.o * en.o });
    }

    // ---------- 4. re-hook: weeks before, in the hangar ----------
    const tSe = S('semanas'), tHa = S('hangar');
    const backFlips = Array.from({ length: 6 }, (_, i) => tSe - .05 + i * (S('antes') + .25 - tSe) / 6);
    const fwdFlips = Array.from({ length: 8 }, (_, i) => S('ocho') - .05 + i * (S('después') + .3 - S('ocho') + .05) / 8);
    if (t > L[3] - .15 && t < L[7] + .3) {
      const cin = back(lin(t, L[3] + .05, L[3] + .4)), small = io(lin(t, tHa - .25, tHa + .25));
      const co = 1 - lin(t, L[7] - .1, L[7] + .25);
      let c = t > S('ocho') - .1 ? calendar(t, fwdFlips, { dir: 1 }) : calendar(t, backFlips, { dir: -1 });
      const rw = lin(t, tSe - .1, tSe + .35) * (1 - small);
      if (rw > 0) c += G(drawPoly(arc(0, 0, 250, -40, -320, 50), rw, RED, 12) + (rw > .9 ? P(pts([polar(0, 0, 250, -320), polar(0, 0, 222, -296), polar(0, 0, 282, -300)]) + 'Z', RED, 8, RED) : ''), {});
      const hl = t > S('ocho') - .1 && t < S('después') + .6 ? 1 : 0;
      if (hl) c += rect(-170, -232, 340, 420, 'none', RED, 8, 14);
      s += G(c, { x: mix(540, 150, small), y: mix(760, 450, small), s: Math.max(.01, cin) * mix(1.25, .36, small), o: co });
    }
    const hgO = (1 - .7 * io(lin(t, L[4] - .2, L[4] + .2)) + .7 * io(lin(t, L[5] - .2, L[5] + .2))) * (1 - lin(t, L[7] - .1, L[7] + .25));
    if (t > tHa - .3 && t < L[7] + .3) s = hangar(io(lin(t, tHa - .25, tHa + .45)), hgO) + s;

    // ---------- 5. the manual: engine first, then the pylon ----------
    if (t > L[4] - .15 && t < L[5] + .3) {
      const xo = exitOf(t, L[5]), tIn = S('manual') - .15, tOpen = S('pedía') - .05;
      const enter = out(lin(t, tIn, tIn + .32)), open = lin(t, tOpen, tOpen + .3);
      let g = '';
      if (open < .5) {
        const fold = 1 - io(open * 2);
        const cover = lib.bookCover(tx, 'MANUAL', 'DC-10');
        const x = mix(540 + 760, 540, enter), r = mix(16, -3, enter);
        g += `<g transform="translate(${r2(x)} 760) rotate(${r2(r)}) translate(-230 0) scale(${r2(Math.max(.02, fold))} 1) translate(230 0)">${cover}</g>`;
      } else {
        const u = out((open - .5) * 2);
        let sp = lib.bookSpread();
        const k = .5, ox = -296 * k, oy = -378 * k;
        // page 1: the engine comes down alone
        const m1 = io(lin(t, S('primero') - .05, S('motor', 3) + .45));
        sp += G(rig({ xEnd: 980, enginePos: { y: 230 * m1 } }), { x: 135 + ox, y: 600 + oy, s: k });
        sp += P('M170 952L490 952', GRAY, 5) + rect(240, 922, 200, 26, LIGHT, INK, 4, 6);
        if (m1 > .05 && m1 < .95) sp += arrow(470, 720, 470, 900, m1, RED, 8);
        sp += badge('1', 175, 560, lin(t, S('primero') - .08, S('primero') + .2));
        // page 2: engine already off (on its stand), then the pylon comes down
        const m2 = io(lin(t, S('luego') - .05, S('soporte', 2) + .45));
        let p2 = rig({ xEnd: 980, noEngine: true, u: { y: 210 * m2 } });
        sp += G(p2, { x: 590 + ox, y: 600 + oy, s: k });
        sp += P('M600 952L940 952', GRAY, 5);
        if (m2 > .05 && m2 < .95) sp += arrow(930, 640, 930, 820, m2, RED, 8);
        sp += badge('2', 625, 560, lin(t, S('luego') - .08, S('luego') + .2));
        g += G(sp, { x: 540 * (1 - mix(.7, 1, u)), y: 766 * (1 - mix(.7, 1, u)), s: mix(.7, 1, u), o: u });
      }
      s += G(g, { x: xo.x, o: xo.o });
    }

    // ---------- 6–7. the shortcut: the forklift lowers engine + pylon together; the crack ----------
    if (t > L[5] - .2 && t < L[7] + .3) {
      const en = enterOf(t, L[5] - .05), xo = exitOf(t, L[7]);
      const tBa = S('bajaron'), tJu = S('juntos'), tMo = S('montacargas'), tAg = S('agrietó'), tPa = S('partió');
      const drive = out(lin(t, L[5] - .05, S('trabajo') + .25)), leave = inn(lin(t, S('ocho') - .05, S('después') + .4));
      const x0 = mix(-320, 290, drive) - 600 * leave;
      const down = io(lin(t, tBa - .05, tJu + .4)) - io(lin(t, L[6] - .25, tAg - .05));
      const bump = t > tAg - .25 && t < tAg + .3 ? -4 * Math.sin(Math.PI * lin(t, tAg - .25, tAg + .05)) : 0;
      const forkH = mix(150, 340, io(lin(t, S('trabajo') - .1, tBa - .05))) - 170 * clamp(down);
      const spin = -400 * (drive + leave);
      const dim = .65 * lin(t, tAg - .15, tAg + .15);
      let g = forklift(x0, leave > 0 ? 150 : forkH, { spin, hl: lin(t, tMo - .05, tMo + .1) * (1 - lin(t, E('montacargas') + .4, E('montacargas') + .8)) });
      let r = rig({ u: { y: 170 * clamp(down), r: bump }, fus: true });
      const box = lin(t, tJu - .1, tJu + .3) * (1 - lin(t, L[6] - .3, L[6]));
      if (box > 0) r += G(unitBox(box), { y: 170 * clamp(down) });
      g += G(r, { x: RX });
      g = hang(g);
      g += label('JUNTOS', 600, 1040, lin(t, tJu - .05, tJu + .2) * (1 - lin(t, L[6] - .3, L[6])), 74);
      g += burst(450, 930, tJu, t, { n: 10, r0: 30, r1: 130, w: 8 }) + burst(40 + (x0 - 180) * HK, 1110 - 250 * HK, tMo, t, { n: 10, r0: 40, r1: 150, w: 8 });
      s += G(g, { x: xo.x + en.x, o: xo.o * en.o * (1 - dim) });
      // magnifier on the rear fitting
      const mp = lin(t, tAg - .2, tAg + .15) * (1 - lin(t, L[7] - .2, L[7] + .1));
      if (mp > 0) {
        const cr = lin(t, tAg - .02, tAg + .45), sp = lin(t, tPa - .04, tPa + .3);
        s += G(magnifier(420, 760, 250, fitting(cr, sp), Math.min(1, mp), AFTW) + burst(420, 790, tPa, t, { n: 12, r0: 40, r1: 200, w: 9 }), { x: xo.x, o: xo.o });
      }
    }

    // ---------- 8. damaged wing → the plane sinks behind the horizon → ribbon ----------
    if (t > L[7] - .2) {
      const tEs = S('estrelló'), tMu = S('murieron');
      const win = out(lin(t, L[7] - .2, L[7] + .2)), wout = lin(t, tEs - .15, tEs + .2);
      const dmg = lin(t, S('dañada') - .1, S('dañada') + .4);
      if (wout < 1) s += G(rig({ noUnit: true, dmg, fus: true }), { x: -475 + 400 * (1 - win), y: 115, s: 1.35, o: win * (1 - wout) });
      const hz = lin(t, tEs - .1, tEs + .2) * (1 - lin(t, tMu - .1, tMu + .4));
      if (hz > 0) {
        const u = io(lin(t, tEs, tMu + .1));
        let h = P('M60 860L1020 860', GRAY, 8);
        const id = nid('hz');
        h += `<defs><clipPath id="${id}"><rect x="40" y="300" width="1000" height="556"/></clipPath></defs><g clip-path="url(#${id})">`;
        h += G(mirror(trijet({ unit: false })), { x: mix(720, 430, u), y: mix(660, 1010, u * u), r: mix(0, -16, u), s: .72, o: 1 - .5 * u });
        h += '</g>';
        s += G(h, { o: hz });
      }
      const RIB = [[446, 1000], [540, 832], ...cubic([540, 832], [612, 732], [624, 620], [540, 620], 18).slice(1), ...cubic([540, 620], [456, 620], [468, 732], [540, 832], 18).slice(1), [634, 1000]];
      const rb = io(lin(t, tMu - .05, tMu + .7));
      if (rb > 0) {
        s += drawPoly(RIB, rb, INK, 56) + drawPoly(RIB, rb, DARK, 38);
        const sh = lin(t, S('Sigue') - .05, S('Sigue') + 1.1);
        if (sh > 0 && sh < 1) { const id = nid('rb'), x = mix(380, 720, sh); s += `<defs><clipPath id="${id}"><rect x="400" y="590" width="280" height="430"/></clipPath></defs><g clip-path="url(#${id})"><path d="M${r2(x)} 1020L${r2(x + 40)} 1020L${r2(x + 120)} 590L${r2(x + 80)} 590Z" fill="#FFFFFF" opacity=".35"/></g>`; }
      }
    }
    return s;
  }

  return {
    titles: [
      { time: 0, parts: [['¿POR QUÉ', 'ink'], ['SE SOLTÓ?', 'red']] },
      { at: 'Chicago', offset: -.15, parts: [['CHICAGO,', 'ink'], ['1979', 'red']] },
      { at: 'elevar', offset: -.2, parts: [['EN PLENO', 'ink'], ['DESPEGUE', 'red']] },
      { at: 'Pero', offset: -.1, parts: [['ESPERA…', 'red']] },
      { at: 'manual', offset: -.2, parts: [['EL MANUAL:', 'ink'], ['UNO A UNO', 'red']] },
      { at: 'Para', offset: -.15, parts: [['EL', 'ink'], ['ATAJO', 'red']] },
      { at: 'agrietó', offset: -.2, parts: [['UNA', 'ink'], ['GRIETA', 'red']] },
      { at: 'ala', offset: -.35, parts: [['EL ALA,', 'ink'], ['DAÑADA', 'red']] },
      { at: 'murieron', offset: -.1, parts: [['273', 'red'], ['PERSONAS', 'ink']] },
      { at: 'Sigue', offset: -.1, parts: [['MAÑANA,', 'ink'], ['OTRO DATO', 'red']] }
    ],
    keys: ['soltó', 'DC-10', 'suelta', 'semanas', 'primero', 'juntos', 'agrietó', 'partió', 'estrelló', 'mañana'],
    punch: ['soltó', 'suelta', 'fallo', 'primero', 'juntos', 'montacargas', 'agrietó', 'partió'],
    gestures: [{ at: 'soltó', kind: 'wow' }, { at: 'Pero', kind: 'stop' }, { at: 'manual', kind: 'present' }, { at: 'montacargas', kind: 'point' }, { at: 'Sigue', kind: 'present' }],
    moves: [{ at: 'Para', offset: -.35, to: { x: 935, y: 1114, s: .55, pose: "stand" } }, { at: 'ala', offset: -.45, to: 'corner' }],
    sfx: [
      { time: 0, sound: 'air-long', gain: -16 }, { time: .05, sound: 'metal-click', gain: -16 },
      { at: 'soltó', offset: -.04, sound: 'metal-heavy', gain: -11 }, { at: 'soltó', offset: .1, sound: 'whoosh-drop', gain: -13 },
      { at: 'despegar', sound: 'pop', gain: -12 },
      { at: 'Chicago', offset: -.15, sound: 'whoosh', gain: -14 }, { at: 'Chicago', offset: .1, sound: 'pop2', gain: -15 },
      { at: 'acelera', sound: 'air-long', gain: -13 },
      { at: 'elevar', sound: 'whoosh-soft', gain: -15 }, { at: 'suelta', offset: -.03, sound: 'crack', gain: -11 }, { at: 'suelta', offset: .08, sound: 'metal-heavy', gain: -12 },
      { at: 'cae', offset: .1, sound: 'thud', gain: -10 }, { at: 'cae', offset: .35, sound: 'pop', gain: -15 },
      { at: 'Pero', offset: -.05, sound: 'whoosh-drop', gain: -13 }, { at: 'fallo', sound: 'tick', gain: -14 },
      ...[0, 1, 2, 3, 4, 5].map(i => ({ at: 'semanas', offset: -.05 + i * .11, sound: 'page-flip', gain: -18 })),
      { at: 'hangar', offset: -.2, sound: 'whoosh-soft', gain: -14 },
      { at: 'manual', offset: -.12, sound: 'whoosh-soft', gain: -14 }, { at: 'manual', offset: .2, sound: 'book-place', gain: -11 },
      { at: 'pedía', sound: 'book-open', gain: -11 }, { at: 'primero', sound: 'tick', gain: -14 }, { at: 'luego', sound: 'tick2', gain: -14 },
      { at: 'Para', offset: -.1, sound: 'switch', gain: -13 }, { at: 'ahorrar', sound: 'step1', gain: -18 }, { at: 'trabajo', sound: 'metal-click', gain: -14 },
      { at: 'juntos', offset: -.05, sound: 'metal-heavy', gain: -11 }, { at: 'juntos', offset: .1, sound: 'pop', gain: -12 },
      { at: 'montacargas', offset: -.02, sound: 'confirm', gain: -12 },
      { at: 'agrietó', offset: -.05, sound: 'metal-hit', gain: -12 }, { at: 'agrietó', offset: .1, sound: 'crack', gain: -12 },
      ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => ({ at: 'ocho', offset: -.05 + i * .12, sound: i % 2 ? 'page-flip' : 'tick3', gain: -19 })),
      { at: 'partió', offset: -.03, sound: 'crack', gain: -9 }, { at: 'partió', offset: .05, sound: 'hit', gain: -12 },
      { at: 'ala', offset: -.3, sound: 'whoosh-soft', gain: -15 }, { at: 'dañada', sound: 'metal-click', gain: -16 },
      { at: 'estrelló', sound: 'whoosh-soft', gain: -20 }, { at: 'murieron', sound: 'air-short', gain: -24 }
    ],
    tail: .8,
    scene
  };
};
