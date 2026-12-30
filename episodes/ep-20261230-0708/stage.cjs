'use strict';
/* "¿Por qué este golpecito acaba en una reparación tan grande?" — scarf repair of a composite panel
 * (FAA-H-8083-31B ch. 7; AC 43-214A).
 * Relay: a panel seen from the front, a small dent (impact burst, red ring) → a big red dashed circle grows to the
 * size of the repair, "?" →
 * a red section line through the dent; the panel folds into its cross-section: 4 layers (exploded on "capas"),
 * fibre marks draw in (FIBRA), the resin between them glows (RESINA) →
 * a hand taps the surface with a coin, moving in from the right: TIN (ink rings, ink dots) … then near the dent TOC
 * (red flat waves, red dots over a zone much wider than the dent) →
 * the layers part inside (dark lenses), a red bracket marks the hidden damage →
 * a red dashed cut, the damaged block lifts out → re-hook (ESPERA…): "?" pops, El Técnico says stop →
 * a disk sander grinds the walls back into long ramps; the healthy fibre it took off shows as a red hatched wedge (SANA) →
 * the ramp line draws (RAMPA); two new plies drop in, fibres the same way (NUEVAS) →
 * a vacuum bag drapes over, the pump starts, the bag pulls tight (red arrows); the amber resin cures (shine) →
 * payoff: the bag lifts off, the section shrinks left and El Técnico steps in; both ramps flash red (POR LA RAMPA),
 * load arrows come in from the left and cross the whole ramp bit by bit into the patch; the patch glows, check;
 * sparkles on "Sigue". */
module.exports = ({ lib, words, tx }) => {
  const S = (q, n) => words.start(q, n), E = (q, n) => words.end(q, n);
  const { G, about, P, pts, circle, rect, lin, out, inn, io, back, clamp, mix, polar, drawPoly, arc, check, star, burst, r2, hash, arrow } = lib;
  const { INK, RED, WHITE, GRAY, LIGHT, DARK, SHADE, LINE } = lib;
  const RESIN = '#E8B04B', WET = '#F3CD78', CURED = '#F2E4C6', COIN = '#D8BD7A', FILM = '#5B6B7A';
  const label = (text, x, y, p, size = 64, c = RED, r = 0) => p > 0 ? G(tx(text, 'title', size, c, 0, size * .36, 'middle'), { x, y, s: back(p), r }) : '';
  const bump = u => Math.sin(Math.PI * clamp(u));

  /* ---------------- anchors ---------------- */
  const T = {
    rep: S('reparación'), gra: S('grande'), el: S('El'), cap: S('capas'), fib: S('fibra'), res: S('resina'),
    pri: S('Primero'), gol: S('golpean'), mon: S('moneda'), esc: S('escuchan'),
    don: S('Donde'), sue: S('suena'), apa: S('apagado'), desp: S('despegaron'), den: S('dentro'),
    cor: S('Cortan'), dan: S('dañado'), raro: S('raro'), lij: S('lijan'), sana: S('sana'),
    dej: S('Dejan'), ram: S('rampa'), sua: S('suave'), cub: S('cubren'), cap3: S('capas', 3), nue: S('nuevas'),
    bol: S('bolsa'), vac: S('vacío'), apr: S('aprieta'), res2: S('resina', 2), endu: S('endurece'),
    tan2: S('tan', 2), ram2: S('rampa', 2), car: S('carga'), poco: S('poco'), par: S('parche'), sig: S('Sigue')
  };

  /* ---------------- the hook: panel seen from the front ---------------- */
  const DC = [540, 700];
  function frontPanel(t, o = {}) {
    let s = rect(140, 380, 800, 660, WHITE, INK, 10, 34);
    let w = '';
    for (let k = -700; k < 900; k += 44) w += `M${140 + k} 380L${140 + k + 660} 1040M${140 + k + 660} 380L${140 + k} 1040`;
    s += `<defs><clipPath id="fpc"><rect x="146" y="386" width="788" height="648" rx="30"/></clipPath></defs><g clip-path="url(#fpc)">${P(w, LINE, 3)}</g>`;
    for (let x = 180; x <= 900; x += 60) s += `<circle cx="${x}" cy="410" r="7" fill="${GRAY}"/><circle cx="${x}" cy="1010" r="7" fill="${GRAY}"/>`;
    for (let y = 470; y <= 950; y += 60) s += `<circle cx="170" cy="${y}" r="7" fill="${GRAY}"/><circle cx="910" cy="${y}" r="7" fill="${GRAY}"/>`;
    // the dent
    if (!o.repaired) {
      s += `<ellipse cx="${DC[0]}" cy="${DC[1]}" rx="42" ry="28" fill="${SHADE}" stroke="${DARK}" stroke-width="6"/>`;
      s += P(`M${DC[0] - 26} ${DC[1] + 8}Q${DC[0]} ${DC[1] - 20} ${DC[0] + 28} ${DC[1] + 6}`, DARK, 6);
      s += P(`M${DC[0] + 42} ${DC[1] - 6}L${DC[0] + 66} ${DC[1] - 20}M${DC[0] - 40} ${DC[1] + 14}L${DC[0] - 62} ${DC[1] + 30}M${DC[0] + 8} ${DC[1] + 28}L${DC[0] + 14} ${DC[1] + 50}`, DARK, 5);
      // red ring at once, then the repair outline grows
      s += drawPoly(arc(DC[0], DC[1], 78, -90, 270, 50), lin(t, .02, .38), RED, 10);
    } else {
      // seen from above, the ramp is a wide ring of steps around a small patch
      for (const [r, c] of [[318, '#F3E9D6'], [250, '#EEDDBB'], [180, '#E9D19F'], [110, CURED]]) s += `<circle cx="${DC[0]}" cy="${DC[1]}" r="${r}" fill="${c}" stroke="${INK}" stroke-width="5"/>`;
      if (o.flash > 0) s += `<circle cx="${DC[0]}" cy="${DC[1]}" r="214" fill="none" stroke="${RED}" stroke-width="${r2(140 * o.flash)}" opacity="${r2(.35 * o.flash)}"/>` + `<circle cx="${DC[0]}" cy="${DC[1]}" r="318" fill="none" stroke="${RED}" stroke-width="16" opacity="${r2(o.flash)}"/>`;
    }
    const g = o.repaired ? 0 : out(lin(t, T.rep - .1, T.rep + .55));
    if (g > 0) {
      const R = mix(62, 318, g);
      s += `<circle cx="${DC[0]}" cy="${DC[1]}" r="${r2(R)}" fill="${RED}" fill-opacity="${r2(.08 * g)}" stroke="${RED}" stroke-width="9" stroke-dasharray="26 18"/>`;
      for (const a of [-40, 140]) s += arrow(...polar(DC[0], DC[1], 92, a), ...polar(DC[0], DC[1], R - 16, a), clamp(g * 1.2), RED, 9);
    }
    return s;
  }

  /* ---------------- the cross-section ---------------- */
  const X0 = 100, X1 = 980, Y0 = 700, H = 50, GP = 8, NL = 4, CL = 420, CR = 660, HB = 812, TL = 120, TR = 960;
  const lt = i => Y0 + i * (H + GP);
  const dentY = x => 20 * Math.pow(Math.max(0, 1 - Math.pow((x - 540) / 62, 2)), 2);
  const xl = y => CL - (HB - y) * (CL - TL) / (HB - Y0), xr = y => CR + (HB - y) * (TR - CR) / (HB - Y0);
  const FIB = [0, 90, 45, 0], FC = '#A59D92';
  function fibres(i, y, x0, x1, p, c = LINE) {
    let s = '';
    const a = FIB[i];
    if (a === 0) { s += drawPoly([[x0 + 10, y + 17], [x1 - 10, y + 17]], p, c, 5) + drawPoly([[x0 + 10, y + 33], [x1 - 10, y + 33]], p, c, 5); }
    else if (a === 90) { for (let x = x0 + 16; x < x1 - 8; x += 26) if ((x - x0) / (x1 - x0) < p) s += `<circle cx="${x}" cy="${y + H / 2}" r="7" fill="${c}"/>`; }
    else { let d = ''; for (let x = x0 + 10; x < x1 - 20; x += 26) if ((x - x0) / (x1 - x0) < p) d += `M${x} ${y + 38}L${x + 16} ${y + 12}`; if (d) s += P(d, c, 5); }
    return s;
  }
  function layer(i, dy, fp, fc) {
    const y = lt(i) + dy;
    let s;
    if (i === 0) {
      const top = []; for (let x = X0; x <= X1; x += 8) top.push([x, y + dentY(x)]);
      s = P(pts(top) + `L${X1} ${y + H}L${X0} ${y + H}Z`, INK, 6, WHITE);
    } else s = rect(X0, y, X1 - X0, H, WHITE, INK, 6, 3);
    return s + fibres(i, y, X0, X1, fp, fc);
  }
  function gapBand(i, dy, glow) { // resin between layer i and i+1
    const y = lt(i) + H + dy;
    return `<rect x="${X0 + 3}" y="${r2(y)}" width="${X1 - X0 - 6}" height="${GP}" fill="${glow > 0 ? RESIN : LINE}" opacity="${r2(glow > 0 ? .5 + .5 * glow : 1)}"/>`;
  }
  function lens(i, p) { // delamination between layer i and i+1, across CL..CR
    if (p <= 0) return '';
    const yg = lt(i) + H + GP / 2, up = [], dn = [];
    for (let x = CL + 10; x <= CR - 10; x += 10) { const b = Math.sin(Math.PI * (x - CL - 10) / (CR - CL - 20)); up.push([x, yg - 13 * b * p]); dn.push([x, yg + 11 * b * p]); }
    return P(pts([...up, ...dn.reverse()]) + 'Z', RED, 4, DARK);
  }
  /* the top two layers (the ones that get cut), with resin gap and delaminations */
  function topLayers(o) {
    let s = layer(0, o.ex[0], o.fp, o.fc) + gapBand(0, o.ex[0] * .5 + o.ex[1] * .5, o.glow) + layer(1, o.ex[1], o.fp, o.fc);
    s += lens(0, o.delam) + lens(1, o.delam * .85);
    if (o.cracks > 0) s += drawPoly([[530, Y0 + 20], [520, Y0 + 34], [534, Y0 + 46]], o.cracks, RED, 5) + drawPoly([[558, Y0 + 18], [570, Y0 + 36]], o.cracks, RED, 5);
    return s;
  }
  function section(t) {
    const ex = [0, 1, 2, 3].map(i => (i - 1.5) * 30 * bump(lin(t, T.cap - .1, T.cap + .75)));
    const fp = out(lin(t, T.fib - .1, T.fib + .5)), glow = lin(t, T.res - .1, T.res + .2) * (1 - .6 * lin(t, T.pri, T.pri + .5));
    const delam = out(lin(t, T.desp - .1, T.desp + .4));
    const cut = lin(t, T.dan - .05, T.dan + .02) > 0; // the block is out of the slab from here on
    const sandL = io(lin(t, T.lij - .05, T.sana + .1)), sandR = io(lin(t, T.sana + .1, T.ram - .05));
    const xTL = mix(CL, TL, sandL), xTR = mix(CR, TR, sandR);
    const o = { ex, fp, fc: FC, glow, delam, cracks: lin(t, T.desp, T.desp + .3) };
    let s = '';
    // bottom two layers + their gaps
    s += gapBand(1, ex[1] * .5 + ex[2] * .5, glow) + gapBand(2, ex[2] * .5 + ex[3] * .5, glow);
    s += layer(2, ex[2], fp, FC) + layer(3, ex[3], fp, FC);
    if (!cut) s += topLayers(o);
    else {
      const hole = `M${xTL} ${Y0 - 40}L${xTL} ${Y0}L${CL} ${HB}L${CR} ${HB}L${xTR} ${Y0}L${xTR} ${Y0 - 40}Z`;
      s += `<defs><clipPath id="hc"><path d="M0 0H1080V1920H0Z ${hole}" clip-rule="evenodd"/></clipPath></defs><g clip-path="url(#hc)">${topLayers({ ...o, delam: 0, cracks: 0 })}</g>`;
      // healthy fibre taken off by the sander (left wedge), shown as a red hatched ghost
      const gh = lin(t, T.sana - .15, T.sana + .15) * (1 - lin(t, T.ram - .1, T.ram + .3));
      if (gh > 0) {
        let h = ''; for (let x = TL - 80; x < CL; x += 18) h += `M${x} ${HB}L${x + 80} ${Y0}`;
        const wedge = `M${TL} ${Y0}L${CL} ${Y0}L${CL} ${HB}Z`;
        s += `<defs><clipPath id="wg"><path d="${wedge}"/></clipPath></defs><g clip-path="url(#wg)" opacity="${r2(gh)}">${P(h, RED, 5)}</g>` + P(wedge, RED, 5, 'none', `stroke-dasharray="12 9" opacity="${r2(gh)}"`);
      }
      // new plies drop into the ramp
      const wetC = c => mix(0, 1, c);
      const cure = lin(t, T.endu - .2, T.endu + .5);
      const fill = cure < 1 ? WET : CURED;
      for (const [k, tk] of [[1, T.cub], [0, T.cap3]]) {
        const d = out(lin(t, tk - .12, tk + .3));
        if (d <= 0) continue;
        const ya = lt(k), yb = ya + H, dy = -200 * (1 - d);
        const poly = [[xl(ya), ya], [xr(ya), ya], [xr(yb), yb], [xl(yb), yb]].map(([x, y]) => [x, y + dy]);
        s += G(P(pts(poly) + 'Z', INK, 6, fill) + (cure > 0 && cure < 1 ? `<path d="${pts(poly)}Z" fill="${CURED}" opacity="${r2(cure)}"/>` : ''), { o: clamp(d * 2) });
        s += G(fibres(k, ya + dy, xl(yb) + 6, xr(yb) - 6, 1, cure > .5 ? FC : '#C98A1E'), { o: clamp(d * 2) });
        if (k === 1 && d > .8) s += `<rect x="${r2(xl(ya + H + GP))}" y="${ya + H}" width="${r2(xr(ya + H) - xl(ya + H))}" height="${GP}" fill="${RESIN}" opacity=".7"/>`;
      }
      // the hole profile (walls → ramps)
      s += P(pts([[xTL, Y0], [CL, HB], [CR, HB], [xTR, Y0]]), INK, 6);
      // shine as it cures
      if (cure > 0 && cure < 1) { const x = mix(TL - 60, TR + 60, cure); s += P(`M${x} ${Y0 + 4}L${x + 40} ${Y0 + 4}L${x + 10} ${HB - 4}L${x - 30} ${HB - 4}Z`, 'none', 0, '#FFFFFF', 'opacity=".85"'); }
    }
    return s;
  }
  /* cut outline + the block flying out */
  function cutBlock(t) {
    let s = '';
    const d = lin(t, T.cor - .05, T.cor + .45), f = lin(t, T.dan - .05, T.dan + .65);
    const box = [[CL, Y0 - 18], [CR, Y0 - 18], [CR, HB + 2], [CL, HB + 2], [CL, Y0 - 18]];
    if (d > 0 && f < .2) s += drawPoly(box, d, RED, 7, 'stroke-dasharray="16 10"');
    if (f > 0 && f < 1) {
      const delam = 1;
      const blk = `<defs><clipPath id="bc"><rect x="${CL}" y="${Y0 - 30}" width="${CR - CL}" height="${HB - Y0 + 32}"/></clipPath></defs><g clip-path="url(#bc)">${topLayers({ ex: [0, 0, 0, 0], fp: 1, fc: FC, glow: 0, delam, cracks: 1 })}</g>`;
      s += about(blk, 540, 680, { x: 380 * inn(f), y: -320 * out(f), r: 14 * f, o: 1 - inn(f) });
    }
    return s;
  }
  /* the hand with the coin, tapping */
  const TAPS = () => [[T.gol, 880, 0], [T.mon, 800, 0], [T.esc, 720, 0], [T.don, 640, 1], [T.sue, 540, 1], [T.apa + .05, 440, 1]];
  function tapping(t) {
    const L = TAPS();
    const tin = lin(t, T.pri - .2, T.pri + .25), tout = lin(t, T.desp - .1, T.desp + .4);
    if (tin <= 0 || tout >= 1) return '';
    let x = L[0][1];
    for (let k = 0; k < L.length - 1; k++) if (t > L[k][0]) x = mix(L[k][1], L[k + 1][1], io(lin(t, L[k][0] + .1, L[k + 1][0] - .06)));
    let c = 0; for (const [tk] of L) c = Math.max(c, 1 - Math.abs(t - tk) / .13);
    const lift = 56 * (1 - clamp(c)), cy = Y0 - 34 - lift + dentY(x);
    let s = '';
    // marks on the surface and sound
    for (const [tk, mx, dull] of L) {
      if (t < tk) continue;
      s += `<circle cx="${mx}" cy="${Y0 - 14}" r="9" fill="${dull ? RED : INK}"/>`;
      const u = lin(t, tk, tk + .55);
      if (u > 0 && u < 1) {
        for (let j = 0; j < 3; j++) {
          const r = 50 + 34 * j + 40 * u, o = (1 - u) * (1 - j * .25);
          if (dull) s += P(`M${mx - r * .9} ${Y0 - 70 - 6 * j}Q${mx} ${Y0 - 86 - 6 * j} ${mx + r * .9} ${Y0 - 70 - 6 * j}`, RED, 7, 'none', `opacity="${r2(o)}"`);
          else for (const sg of [-1, 1]) s += P(pts(arc(mx, Y0 - 40, r, sg > 0 ? -60 : -120, sg > 0 ? -20 : -160, 10)), INK, 6, 'none', `opacity="${r2(o)}"`);
        }
        s += label(dull ? 'TOC' : 'TIN', mx, Y0 - 196, lin(t, tk, tk + .2) * (1 - lin(t, tk + .35, tk + .5)), 62, dull ? RED : INK);
      }
    }
    // arm + hand + coin
    const ox = 1120 + 200 * (1 - out(tin)) + 300 * inn(tout), oy = Y0 - 300 - 200 * inn(tout);
    const hx = x + 60 * (1 - out(tin)) + 300 * inn(tout), hy = cy - 64 - 200 * inn(tout);
    s += P(`M${r2(ox)} ${r2(oy)}Q${r2(hx + 160)} ${r2(hy - 120)} ${r2(hx + 30)} ${r2(hy - 10)}`, INK, 18);
    s += circle(hx, cy - 200 * inn(tout), 34, COIN, INK, 7) + circle(hx, cy - 200 * inn(tout), 22, 'none', '#A88B48', 4);
    s += circle(hx + 8, hy - 8, 38, WHITE, INK, 9) + P(`M${hx - 16} ${hy + 10}Q${hx - 2} ${hy + 30} ${hx + 16} ${hy + 18}`, INK, 7);
    return s;
  }
  /* sander */
  function sander(t) {
    const tin = lin(t, T.lij - .25, T.lij + .05), tout = lin(t, T.ram - .1, T.ram + .3);
    if (tin <= 0 || tout >= 1) return '';
    const sandL = io(lin(t, T.lij - .05, T.sana + .1)), sandR = io(lin(t, T.sana + .1, T.ram - .05));
    const right = t > T.sana + .1;
    const ang = Math.atan2(HB - Y0, CL - TL) * 180 / Math.PI;
    // a point on the ramp being worked
    const p = right ? sandR : sandL, wob = Math.sin((t - T.lij) * 2 * Math.PI * 2.2) * .25;
    const xTop = right ? mix(CR, TR, p) : mix(CL, TL, p), xm = right ? mix(CR, xTop, .5 + wob) : mix(CL, xTop, .5 + wob), ym = mix(HB, Y0, .5 + wob);
    const r = right ? -ang : ang;
    let tool = rect(-80, -14, 160, 20, RED, INK, 6, 6) + rect(-42, -118, 84, 104, WHITE, INK, 8, 18) + P('M0 -118L0 -170', INK, 14) + rect(-60, -196, 120, 34, WHITE, INK, 7, 14);
    let s = G(tool, { x: xm + 900 * (1 - out(tin)) + 700 * inn(tout), y: ym - 10 - 400 * inn(tout), r });
    for (let i = 0; i < 9; i++) { // dust
      const ph = ((t - T.lij) * 2.4 + hash(i)) % 1, a = (right ? -40 : -140) + 60 * (hash(i + 3) - .5), L = 30 + 120 * ph;
      if (tout <= 0) s += `<circle cx="${r2(xm + Math.cos(a * Math.PI / 180) * L)}" cy="${r2(ym - 20 + Math.sin(a * Math.PI / 180) * L)}" r="${r2(5 + 4 * hash(i + 7))}" fill="${GRAY}" opacity="${r2(.8 * (1 - ph))}"/>`;
    }
    return s;
  }
  /* vacuum bag + pump */
  const PUMP = [930, 500];
  function bag(t) {
    const d = out(lin(t, T.bol - .15, T.bol + .4)), sq = io(lin(t, T.apr - .1, T.apr + .45)), lift = io(lin(t, T.tan2 - .15, T.tan2 + .4));
    if (d <= 0 || lift >= 1) return '';
    const ps = [];
    for (let x = 112; x <= 968; x += 12) {
      const u = (x - 112) / 856, loose = Y0 - 8 - 110 * Math.sin(Math.PI * u) - 14 * Math.sin(u * 22), tight = Y0 - 9;
      ps.push([x, mix(loose, tight, sq) - 240 * (1 - d) - 300 * lift]);
    }
    let s = P(pts(ps) + `L968 ${Y0 - 4}L112 ${Y0 - 4}Z`, 'none', 0, FILM, `opacity="${r2(.18 * (1 - lift))}"`);
    s += P(pts(ps), INK, 6, 'none', `opacity="${r2(1 - lift)}"`);
    s += G(rect(92, Y0 - 16, 40, 18, '#E2C45A', INK, 4, 4) + rect(948, Y0 - 16, 40, 18, '#E2C45A', INK, 4, 4), { o: d * (1 - lift) });
    // hose and pump
    const pp = back(lin(t, T.vac - .1, T.vac + .2));
    if (pp > 0) {
      const top = ps[Math.round((860 - 112) / 12)];
      s += G(P(`M860 ${r2(top[1])}Q870 ${r2(top[1] - 120)} ${PUMP[0] - 60} ${PUMP[1] + 20}`, INK, 12) + P(`M860 ${r2(top[1])}Q870 ${r2(top[1] - 120)} ${PUMP[0] - 60} ${PUMP[1] + 20}`, GRAY, 5), { o: clamp(pp) * (1 - lift) });
      const needle = mix(-150, -40, io(lin(t, T.vac + .1, T.apr + .4)));
      let pump = rect(-70, -55, 140, 110, WHITE, INK, 8, 16) + circle(0, -2, 34, WHITE, INK, 6) + P(pts([[0, -2], polar(0, -2, 28, needle)]), RED, 6) + `<circle cx="0" cy="-2" r="6" fill="${INK}"/>`;
      s += G(pump, { x: PUMP[0], y: PUMP[1], s: Math.max(.01, pp), o: 1 - lift });
    }
    // pressing arrows
    const pa = lin(t, T.apr - .1, T.apr + .35) * (1 - lin(t, T.res2, T.res2 + .4));
    if (pa > 0) for (const x of [300, 540, 780]) s += G(arrow(x, Y0 - 190, x, Y0 - 40, pa, RED, 10), { o: 1 - lift });
    return s;
  }
  /* payoff: load flowing in across the left ramp */
  function load(t) {
    let s = '';
    const lp = lin(t, T.car - .15, T.car + .3);
    if (lp <= 0) return s;
    s += arrow(-40, Y0 + 40, TL - 30, Y0 + 40, lp, RED, 14);
    s += label('CARGA', 150, Y0 - 56, lp, 60, RED);
    const n = 6, t0 = T.car + .1, t1 = T.par - .05;
    for (let i = 0; i < n; i++) {
      const f = (i + .5) / n, y = mix(Y0 + 6, HB - 6, f), x = xl(y);
      const a = lin(t, mix(t0, t1, i / n), mix(t0, t1, i / n) + .35);
      if (a > 0) s += arrow(x - 50, y, x + 40, y, a, RED, 7);
    }
    return s;
  }

  /* ---------------- scene ---------------- */
  function scene(t) {
    let s = '';
    // 1. hook: the front panel (squashes into its section at "El")
    const fold = io(lin(t, T.el + .1, T.el + .5));
    if (fold < 1) {
      let fp = frontPanel(t);
      fp += drawPoly([[120, DC[1]], [960, DC[1]]], lin(t, T.el - .15, T.el + .12), RED, 8, 'stroke-dasharray="20 12"');
      const shake = t < .3 ? 5 * Math.sin(t * 90) * (1 - t / .3) : 0;
      s += `<g transform="translate(${r2(shake)} ${r2(DC[1] * fold)}) scale(1 ${r2(Math.max(.01, 1 - fold))})">${fp}</g>`;
      s += burst(DC[0], DC[1], 0, t, { n: 10, r0: 30, r1: 110 });
      const q = back(lin(t, T.gra - .05, T.gra + .2));
      if (q > 0) s += G(tx('?', 'title', 240, RED, 0, 84, 'middle'), { x: 880, y: 470, s: q * (1 + .04 * Math.sin((t - T.gra) * 9)), r: 6 * Math.sin((t - T.gra) * 5), o: 1 - fold });
    }
    // 2–8. the cross-section
    const open = out(lin(t, T.el + .3, T.el + .7));
    if (open > 0) {
      const pay = io(lin(t, T.tan2 - .1, T.tan2 + .5));
      let g = section(t) + cutBlock(t);
      g += tapping(t);
      // labels for the build
      const lo = 1 - lin(t, T.pri - .2, T.pri + .1);
      if (lo > 0) {
        g += G(drawPoly([[250, Y0 - 84], [250, Y0 + 8]], lin(t, T.fib, T.fib + .25), INK, 5) + label('FIBRA', 250, Y0 - 120, lin(t, T.fib - .05, T.fib + .2), 64, INK), { o: lo });
        g += G(drawPoly([[830, Y0 - 84], [830, Y0 + H + 2]], lin(t, T.res, T.res + .25), RESIN, 6) + label('RESINA', 830, Y0 - 120, lin(t, T.res - .05, T.res + .2), 64, RED), { o: lo });
      }
      // hidden damage bracket
      const br = lin(t, T.den - .1, T.den + .3) * (1 - lin(t, T.cor - .1, T.cor + .2));
      if (br > 0) {
        g += drawPoly([[CL, Y0 - 50], [CL, Y0 - 76], [CR, Y0 - 76], [CR, Y0 - 50]], br, RED, 8);
        g += label('DAÑO', 540, Y0 - 128, br, 64, RED);
      }
      // re-hook "?"
      const q2 = back(lin(t, T.raro - .05, T.raro + .2)) * (1 - lin(t, T.lij - .1, T.lij + .2));
      if (q2 > 0) g += G(tx('?', 'title', 220, RED, 0, 78, 'middle'), { x: 880, y: 470, s: q2 * (1 + .05 * Math.sin((t - T.raro) * 10)), r: 6 * Math.sin((t - T.raro) * 6) });
      g += sander(t);
      g += label('SANA', 255, Y0 - 66, lin(t, T.sana - .1, T.sana + .15) * (1 - lin(t, T.ram - .1, T.ram + .2)), 64, RED);
      // the ramp line + label
      const rl = lin(t, T.ram - .05, T.ram + .4), flash = lin(t, T.ram2 - .05, T.ram2 + .2);
      if (rl > 0 && t < T.bol) {
        g += drawPoly([[TL, Y0 - 14], [CL, HB - 14]], rl, RED, 7, 'stroke-dasharray="16 10"') + drawPoly([[TR, Y0 - 14], [CR, HB - 14]], rl, RED, 7, 'stroke-dasharray="16 10"');
        g += label('RAMPA', 230, Y0 - 66, lin(t, T.ram, T.ram + .2) * (1 - lin(t, T.cub - .1, T.cub + .1)), 64, RED, -8);
        g += label('SUAVE', 860, Y0 - 66, lin(t, T.sua, T.sua + .2) * (1 - lin(t, T.cub - .1, T.cub + .1)), 64, INK, 8);
      }
      g += label('NUEVAS', 540, Y0 - 70, lin(t, T.nue - .05, T.nue + .2) * (1 - lin(t, T.bol - .2, T.bol)), 66, RED);
      if (t > T.nue && t < T.bol + .3) g += burst(540, Y0 + 20, T.nue, t, { n: 10, r0: 70, r1: 170 });
      g += bag(t);
      if (t > T.endu - .1 && t < T.tan2 + .4) for (const [x, y, dd] of [[400, Y0 - 50, 0], [700, Y0 - 70, .15], [540, Y0 - 120, .3]]) { const k = lin(t, T.endu + dd, T.endu + dd + .3) * (1 - lin(t, T.tan2 - .1, T.tan2 + .2)); if (k > 0) g += star(x, y, 24 * back(k)); }
      // payoff: ramps flash, load flows in, patch glows
      if (flash > 0) {
        const w = 12 + 6 * Math.sin((t - T.ram2) * 12) * (1 - lin(t, T.ram2 + .5, T.ram2 + 1));
        g += P(pts([[TL, Y0], [CL, HB]]), RED, w) + P(pts([[TR, Y0], [CR, HB]]), RED, w);
        g += burst(255, 680, T.ram2, t, { n: 10, r0: 50, r1: 150 }) + burst(825, 680, T.ram2 + .05, t, { n: 10, r0: 50, r1: 150 });
      }
      g += load(t);
      const pg = lin(t, T.par - .1, T.par + .3);
      if (pg > 0) {
        g += P(pts([[xl(Y0), Y0], [xr(Y0), Y0], [CR, HB], [CL, HB]]) + 'Z', RED, 10, 'none', `opacity="${r2(pg * (.7 + .3 * Math.sin((t - T.par) * 8)))}"`);
        g += check(540, Y0 - 76, 140, lin(t, T.par, T.par + .35));
      }
      if (t > T.sig - .2) for (const [x, y, dd] of [[200, 580, 0], [880, 600, .15], [320, 990, .3], [760, 990, .45]]) { const k = lin(t, T.sig - .2 + dd, T.sig + .1 + dd); if (k > 0) g += star(x, y, 26 * back(k) * (1 + .2 * Math.sin((t - T.sig - dd) * 7))); }
      // payoff layout: shrink left so El Técnico can stand on the right
      g = about(g, 540, Y0, { s: mix(1, .8, pay), y: -270 * pay });
      s += `<g transform="translate(0 ${r2(700 * (1 - open))}) scale(1 ${r2(Math.max(.01, open))})">${g}</g>`;
      // payoff: the panel from the front again, small: the ramp is the big ring around the patch
      const ins = back(lin(t, T.tan2 - .05, T.tan2 + .3));
      if (ins > 0) {
        const fl = lin(t, T.ram2 - .05, T.ram2 + .2) * (1 - .5 * lin(t, T.ram2 + .6, T.ram2 + 1));
        s += G(frontPanel(t, { repaired: true, flash: fl }), { x: 300 - 540 * .5 * ins, y: 905 - 710 * .5 * ins, s: .5 * Math.max(.01, ins) });
      }
    }
    return s;
  }

  return {
    titles: [
      { time: 0, parts: [['¿TAN', 'ink'], ['GRANDE?', 'red']] },
      { at: 'El', offset: -.12, parts: [['CAPAS DE', 'ink'], ['FIBRA', 'red']] },
      { at: 'Primero', offset: -.12, parts: [['PRIMERO,', 'ink'], ['ESCUCHAR', 'red']] },
      { at: 'Donde', offset: -.12, parts: [['DAÑO', 'ink'], ['ESCONDIDO', 'red']] },
      { at: 'Cortan', offset: -.12, parts: [['FUERA', 'ink'], ['LO DAÑADO', 'red']] },
      { at: 'raro', offset: -.15, parts: [['ESPERA…', 'red']] },
      { at: 'Dejan', offset: -.12, parts: [['UNA', 'ink'], ['RAMPA', 'red']] },
      { at: 'bolsa', offset: -.12, parts: [['BOLSA DE', 'ink'], ['VACÍO', 'red']] },
      { at: 'rampa', n: 2, offset: -.1, parts: [['POR LA', 'ink'], ['RAMPA', 'red']] },
      { at: 'Sigue', offset: -.1, parts: [['MAÑANA,', 'ink'], ['OTRO DATO', 'red']] }
    ],
    keys: ['golpecito', 'grande', 'capas', 'resina', 'moneda', 'apagado', 'dentro', 'dañado', 'sana', 'rampa', 'nuevas', 'vacío', 'endurece', { at: 'rampa', n: 2 }, 'parche'],
    punch: ['golpecito', 'grande', 'apagado', 'raro', { at: 'rampa', n: 2 }, 'parche'],
    gestures: [
      { at: 'grande', kind: 'wow' }, { at: 'moneda', kind: 'point' }, { at: 'despegaron', kind: 'palms' },
      { at: 'raro', kind: 'stop' }, { at: 'rampa', n: 2, kind: 'point' }, { at: 'Sigue', kind: 'palms' }
    ],
    moves: [
      { at: 'tan', n: 2, offset: -.1, to: { x: 905, y: 1180, s: .72, pose: 'stand' } },
      { at: 'Sigue', offset: -.2, to: 'corner' }
    ],
    sfx: [
      { time: 0, sound: 'hit', gain: -11 }, { time: .05, sound: 'crack', gain: -18 }, { time: .2, sound: 'tick', gain: -16 },
      { at: 'reparación', offset: -.1, sound: 'whoosh', gain: -13 }, { at: 'grande', offset: -.04, sound: 'pop', gain: -11 },
      { at: 'El', offset: -.1, sound: 'whoosh-short', gain: -15 }, { at: 'El', offset: .3, sound: 'switch', gain: -15 },
      { at: 'capas', sound: 'pop2', gain: -15 }, { at: 'fibra', sound: 'tick2', gain: -15 }, { at: 'resina', sound: 'bubble', gain: -15 },
      { at: 'Primero', offset: -.15, sound: 'whoosh-soft', gain: -16 },
      { at: 'golpean', sound: 'tick3', gain: -11 }, { at: 'moneda', sound: 'tick3', gain: -11 }, { at: 'escuchan', sound: 'tick3', gain: -11 },
      { at: 'Donde', sound: 'thud', gain: -12 }, { at: 'suena', sound: 'thud', gain: -12 }, { at: 'apagado', offset: .05, sound: 'thud', gain: -11 },
      { at: 'despegaron', sound: 'crack', gain: -14 }, { at: 'dentro', sound: 'tick', gain: -15 },
      { at: 'Cortan', sound: 'metal-click', gain: -13 }, { at: 'dañado', sound: 'whoosh-short', gain: -13 },
      { at: 'raro', offset: -.1, sound: 'whoosh-drop', gain: -12 }, { at: 'raro', offset: .05, sound: 'pop', gain: -13 },
      { at: 'lijan', sound: 'rub1', gain: -16 }, { at: 'lijan', offset: .3, sound: 'rub2', gain: -16 }, { at: 'lijan', offset: .6, sound: 'rub3', gain: -16 },
      { at: 'sana', sound: 'rub2', gain: -16 }, { at: 'sana', offset: .3, sound: 'rub1', gain: -17 }, { at: 'Dejan', offset: .1, sound: 'rub3', gain: -17 },
      { at: 'rampa', sound: 'tick2', gain: -15 }, { at: 'cubren', sound: 'pop2', gain: -13 }, { at: 'capas', n: 3, sound: 'pop2', gain: -13 }, { at: 'nuevas', sound: 'sparkle', gain: -16 },
      { at: 'bolsa', offset: -.1, sound: 'whoosh-soft', gain: -14 }, { at: 'vacío', sound: 'switch', gain: -12 }, { at: 'aprieta', offset: -.1, sound: 'air-long', gain: -12 },
      { at: 'endurece', sound: 'confirm', gain: -14 }, { at: 'endurece', offset: .2, sound: 'sparkle', gain: -17 },
      { at: 'tan', n: 2, offset: -.1, sound: 'whoosh', gain: -14 },
      { at: 'rampa', n: 2, offset: -.04, sound: 'pop', gain: -9 }, { at: 'rampa', n: 2, offset: .1, sound: 'sparkle', gain: -14 },
      { at: 'carga', sound: 'whoosh-short', gain: -14 }, { at: 'poco', sound: 'tick', gain: -16 }, { at: 'poco', n: 2, sound: 'tick', gain: -16 },
      { at: 'parche', offset: -.05, sound: 'confirm2', gain: -12 }, { at: 'Sigue', sound: 'sparkle', gain: -16 }
    ],
    tail: .7,
    scene
  };
};
