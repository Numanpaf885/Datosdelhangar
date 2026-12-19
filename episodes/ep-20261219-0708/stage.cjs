'use strict';
/* "¿Por qué sacan combustible del ala en un vaso?" — draining water from the fuel sumps.
 * Relay: under a wing, a person fills a clear cup from a little valve; fuel trickles in; big red "?" →
 * the wing from the front (dihedral): fuel lies at the inboard bottom; ring on the lowest point; the valve pops →
 * close-up: the cup pushes the valve open, fuel fills it, a shine runs over the clear plastic →
 * he lifts the cup against the light; a magnifier sweeps it; its bottom hides under a red "?" →
 * re-hook (OJO): the "?" cup points at a spinning engine fan, which winds down and stops →
 * payoff: the "?" flies off: a clear bead of WATER at the bottom of the cup; beside it a tank cutaway:
 *   humid air comes in the vent, drops form on the roof, sink through the fuel and gather in the sump →
 * samples one after another: big bead (✗), small bead (✗), clean (✓), sparkles. */
module.exports = ({ lib, words, tx }) => {
  const S = (q, n) => words.start(q, n), E = (q, n) => words.end(q, n);
  const { G, about, P, pts, circle, rect, lin, out, inn, io, back, clamp, mix, polar, drawPoly, arc, check, cross, star, burst, r2, hash, magnifier, arrow } = lib;
  const { INK, RED, WHITE, GRAY, LIGHT, DARK, SKY, SHADE } = lib;
  const FUEL = '#F4D27E', FUEL2 = '#C99A3A', WATER = '#D6ECFA', WATER2 = '#4F8FC0', METAL = '#E4DFD7', METAL2 = '#C9C3BA', SUN = '#FBE7A1', SUN2 = '#F2C94C', CLOUD = '#E6EEF3';
  const NL = words.list.reduce((m, w) => Math.max(m, w.line), 0) + 1;
  const L = Array.from({ length: NL }, (_, i) => words.list.find(w => w.line === i).start);
  const exitOf = (t, a) => { const u = lin(t, a - .08, a + .3); return { x: -1100 * inn(u), o: 1 - u }; };
  const pulseAt = (t, a, k = .1) => 1 + k * back(lin(t, a - .05, a + .2)) - k * lin(t, a + .2, a + .5);
  let clipN = 0;

  /* ---------------- drawings ---------------- */
  // clear sample cup; origin = centre of its bottom; level 0..1 of fuel; water 0..1 = bead at the bottom
  function cup(level, { water = 0, hidden = 0, shine = -1, t = 0, wob = 0 } = {}) {
    const H = 180, bw = 50, tw = 68, id = 'cup' + (clipN++ % 5000);
    const shape = `M${-bw} 0L${bw} 0L${tw} ${-H}L${-tw} ${-H}Z`;
    let s = `<defs><clipPath id="${id}"><path d="${shape}"/></clipPath></defs>`;
    s += P(shape, 'none', 0, WHITE, 'opacity=".55"');
    s += `<g clip-path="url(#${id})">`;
    if (level > 0) {
      const y = -H * level, w = 6 * wob;
      s += P(`M${-tw - 10} ${r2(y + w * Math.sin(t * 9))}Q0 ${r2(y - w * Math.sin(t * 9 + 1))} ${tw + 10} ${r2(y + w * Math.sin(t * 9 + 2))}L${tw + 10} 10L${-tw - 10} 10Z`, FUEL2, 5, FUEL);
    }
    if (water > 0) {
      const wh = 46 * water, ww = 44 * Math.sqrt(water);
      s += P(`M${r2(-ww)} 0Q${r2(-ww)} ${r2(-wh)} 0 ${r2(-wh)}Q${r2(ww)} ${r2(-wh)} ${r2(ww)} 0Z`, WATER2, 5, WATER);
      s += P(`M${r2(-ww * .45)} ${r2(-wh * .55)}Q${r2(-ww * .2)} ${r2(-wh * .8)} ${r2(ww * .1)} ${r2(-wh * .82)}`, '#FFFFFF', 4);
    }
    if (shine >= 0 && shine <= 1) { const x = mix(-tw - 80, tw + 80, shine); s += `<path d="M${r2(x)} 10L${r2(x + 34)} 10L${r2(x + 84)} ${-H - 10}L${r2(x + 50)} ${-H - 10}Z" fill="#FFFFFF" opacity=".8"/>`; }
    s += '</g>';
    s += P(`M${-bw + 14} -18L${-tw + 18} ${-H + 18}`, '#FFFFFF', 6, 'none', 'opacity=".9"');
    s += P(shape, INK, 7, 'none') + P(`M${-tw - 6} ${-H}L${tw + 6} ${-H}`, INK, 9);
    s += rect(-tw - 4, -H - 34, 14, 34, METAL2, INK, 5, 4); // push pin
    if (hidden > 0) s += G(circle(0, -34, 46, RED, INK, 6) + tx('?', 'title', 70, WHITE, 0, -10, 'middle'), { s: Math.max(.01, hidden) });
    return s;
  }
  // drain valve under the skin; origin = bottom tip; open 0..1 lifts the poppet
  function valve(open = 0, { ring = 0 } = {}) {
    let s = rect(-30, -38, 60, 26, METAL2, INK, 6, 6) + rect(-18, -16, 36, 12, METAL, INK, 5, 3);
    s += rect(-9, -6 - 10 * open, 18, 12, DARK, INK, 4, 3);
    if (ring > 0) s += drawPoly(arc(0, -20, 56, -90, 270, 40), ring, RED, 7);
    return s;
  }
  function stream(x, y0, y1, t, o = 1) {
    if (o <= 0 || y1 <= y0) return '';
    let d = `M${x} ${y0}`; for (let y = y0; y <= y1; y += 16) d += `L${r2(x + 3 * Math.sin(y * .09 - t * 22))} ${r2(Math.min(y, y1))}`;
    let s = P(d, FUEL2, 13, 'none', `opacity="${r2(o)}"`) + P(d, FUEL, 7, 'none', `opacity="${r2(o)}"`);
    for (let i = 0; i < 3; i++) { const ph = (t * 3 + i / 3) % 1, y = mix(y0, y1, ph); s += circle(x + 2 * Math.sin(i * 3), y, 6, FUEL, FUEL2, 3); }
    return s;
  }
  // wing slab seen from below the leading edge (close-up scenes); bottom at y
  function wingSlab(y, { valveX = 600, open = 0, ring = 0 } = {}) {
    let s = rect(-60, y - 170, 1200, 170, WHITE, INK, 10, 0) + P(`M-60 ${y - 120}L1140 ${y - 120}`, SHADE, 7);
    for (let x = 30; x < 1080; x += 60) s += circle(x, y - 26, 5, LIGHT, 'none', 0);
    s += G(valve(open, { ring }), { x: valveX, y: y + 36 });
    return s;
  }
  // the wing from the front, with dihedral: fuselage at the left, tip up at the right
  const WR = { rt: [250, 620], rb: [250, 840], tt: [1040, 470], tb: [1040, 540] };
  const wingPoly = `M${WR.rt[0]} ${WR.rt[1]}L${WR.tt[0]} ${WR.tt[1]}L${WR.tb[0]} ${WR.tb[1]}L${WR.rb[0]} ${WR.rb[1]}Z`;
  const LOW = [282, 840];
  function wingFront(t, { fuel = 1, dash = 0, valveP = 0, low = 0, drops = 0 } = {}) {
    let s = circle(80, 800, 190, WHITE, INK, 10) + circle(80, 800, 136, 'none', SHADE, 6);
    for (const a of [-60, -30, 0]) s += circle(...polar(80, 800, 160, a), 13, SKY, INK, 4);
    const id = 'wf' + (clipN++ % 5000);
    s += `<defs><clipPath id="${id}"><path d="${wingPoly}"/></clipPath></defs>`;
    s += P(wingPoly, INK, 10, WHITE);
    const lv = 700 + (1 - fuel) * 60;
    s += `<g clip-path="url(#${id})">` + P(`M200 ${lv}Q420 ${lv + 4 * Math.sin(t * 3)} 760 ${lv}L760 900L200 900Z`, FUEL2, 6, FUEL) + '</g>';
    if (dash > 0) s += drawPoly([[WR.rt[0] + 18, WR.rt[1] + 16], [WR.tt[0] - 40, WR.tt[1] + 12], [WR.tb[0] - 40, WR.tb[1] - 10], [WR.rb[0] + 18, WR.rb[1] - 14], [WR.rt[0] + 18, WR.rt[1] + 16]], dash, RED, 6, 'stroke-dasharray="16 12"');
    if (low > 0) {
      s += drawPoly(arc(LOW[0] + 20, LOW[1] - 20, 62, -90, 270, 40), low, RED, 8);
      for (let i = 0; i < 3; i++) { const ph = ((t * .8 + i / 3) % 1); const p = [mix(590, 330, ph), mix(726, 818, ph)]; s += circle(p[0], p[1], 7, RED, 'none', 0).replace('<circle', `<circle opacity="${r2(low * (1 - ph * .5))}"`); }
    }
    if (valveP > 0) s += G(valve(0), { x: LOW[0] + 30, y: LOW[1] + 40, s: Math.max(.01, back(valveP)) });
    return s;
  }
  function sun(t, o = 1) {
    if (o <= 0) return '';
    let s = '';
    for (let i = 0; i < 12; i++) { const a = i * 30 + t * 12; s += P(pts([polar(0, 0, 150, a), polar(0, 0, 190, a)]), SUN2, 10); }
    s += circle(0, 0, 130, SUN, SUN2, 8);
    return G(s, { o });
  }
  function cloud(x, y, k, o = 1) {
    const cs = [[0, 0, 40], [-44, 10, 30], [46, 8, 32], [16, -22, 30]];
    return G(cs.map(([a, b, r]) => circle(a, b, r + 4, CLOUD, INK, 6)).join('') + cs.map(([a, b, r]) => circle(a, b, r, CLOUD, 'none', 0)).join('') + rect(-74, 10, 150, 30, CLOUD, 'none', 0, 0) + P('M-74 40L76 40', INK, 6), { x, y, s: k, o });
  }
  // fuel tank cutaway (payoff): origin = top-left, 440 × 300, sump at the bottom-left
  function tankCut(t, { cloudP = 0, form = 0, sink = 0, pool = 0, ring = 0 } = {}) {
    const W = 440, H = 300, FL = 96, id = 'tk' + (clipN++ % 5000);
    const shape = `M0 0L${W} 0L${W} ${H - 30}L150 ${H - 30}L130 ${H}L50 ${H}L30 ${H - 30}L0 ${H - 30}Z`;
    let s = `<defs><clipPath id="${id}"><path d="${shape}"/></clipPath></defs>`;
    s += P(shape, 'none', 0, WHITE);
    s += `<g clip-path="url(#${id})">` + P(`M-10 ${FL}Q${W / 2} ${FL + 5 * Math.sin(t * 3)} ${W + 10} ${FL}L${W + 10} ${H + 10}L-10 ${H + 10}Z`, FUEL2, 5, FUEL);
    if (pool > 0) s += P(`M20 ${r2(H - 30 * pool)}L160 ${r2(H - 30 * pool)}L160 ${H + 10}L20 ${H + 10}Z`, WATER2, 5, WATER);
    s += '</g>';
    s += P(shape, INK, 9);
    s += rect(W - 90, -60, 26, 64, METAL2, INK, 6, 4) + P(`M${W - 77} -60Q${W - 77} -90 ${W - 40} -90`, INK, 8); // vent pipe
    s += G(valve(0), { x: 90, y: H + 36, s: .8 });
    if (cloudP > 0) { const u = out(cloudP); s += cloud(mix(W + 80, W - 30, u), mix(-110, -70, u), .7, clamp(cloudP * 3) * (1 - lin(cloudP, .8, 1))); }
    for (let i = 0; i < 6; i++) {
      const x0 = 70 + i * 60, f = clamp(form * 6 - i * .6);
      if (f <= 0) continue;
      const k = clamp(sink * 1.4 - i * .07), path = [[x0, 10], [x0, FL], [mix(x0, 90, .5), mix(FL, H - 20, .6)], [90 + 6 * (i - 3), H - 18]];
      let p;
      if (k <= 0) p = path[0]; else if (k < .35) p = [x0, mix(10, FL, k / .35)]; else { const u = (k - .35) / .65; p = [mix(x0, 90 + 6 * (i - 3), u), mix(FL, H - 18, u)]; }
      if (pool > .5 && k >= 1) continue;
      const r = 10 * back(f);
      s += P(`M${r2(p[0])} ${r2(p[1] - r * 1.5)}Q${r2(p[0] + r)} ${r2(p[1])} ${r2(p[0])} ${r2(p[1] + r)}Q${r2(p[0] - r)} ${r2(p[1])} ${r2(p[0])} ${r2(p[1] - r * 1.5)}Z`, WATER2, 4, WATER);
    }
    if (ring > 0) s += drawPoly(arc(90, H - 14, 80, -90, 270, 40).map(([x, y]) => [x, H - 14 + (y - H + 14) * .6]), ring, RED, 8);
    return s;
  }
  // engine fan spin angle: steady until a, slowing to a stop at b
  const spinAngle = (t, t0, a, b, rate) => { const k = Math.max(0, Math.min(t, a) - t0) + (t > a ? (Math.min(t, b) - a) - Math.pow(Math.min(t, b) - a, 2) / (2 * (b - a)) : 0); return rate * k; };

  /* ---------------- scene ---------------- */
  function scene(t) {
    let s = '';
    // 0. hook: under the wing a person fills a clear cup from a little valve
    const tA = S('Debajo') - .05;
    if (t < tA + .35) {
      const xo = exitOf(t, tA), tco = S('combustible'), tal = S('ala'), tva = S('vaso');
      const WY = 650, VX = 640;
      let g = wingSlab(WY, { valveX: VX, open: 1 });
      const lvl = .22 + .38 * clamp(t / Math.max(.5, tA));
      g += stream(VX, WY + 40, WY + 80 + 180 * (1 - lvl) - 10, t, 1);
      const cupX = VX, cupY = WY + 260;
      g += G(cup(lvl, { t, wob: .6, shine: lin(t, tva - .05, tva + .5) }), { x: cupX, y: cupY, s: pulseAt(t, tva, .12) });
      const a = lib.actor({ x: 450, feetY: 1150, s: 1.05, hand: [cupX - 62, cupY - 70], look: .9 });
      g += a.svg;
      const ring = lin(t, tal - .1, tal + .2) * (1 - lin(t, tva - .1, tva + .1));
      if (ring > 0) g += drawPoly(arc(VX, WY - 40, 110, -90, 270, 50).map(([x, y]) => [x, WY - 40 + (y - WY + 40) * .55]), ring, RED, 8);
      g += burst(cupX, cupY - 90, tco, t, { n: 10, r0: 120, r1: 180, c: RED, w: 7 });
      const q = back(lin(t, .02, .3));
      if (q > 0) g += G(tx('?', 'title', 300, RED, 0, 100, 'middle'), { x: 880, y: 860, s: q * (1 + .05 * Math.sin(t * 7)), r: 6 * Math.sin(t * 4) });
      s += G(g, { x: xo.x, o: xo.o, y: (1 - out(lin(t, 0, .3))) * -30 });
    }
    // 1. the wing from the front: fuel lies low; the lowest point; the valve under it
    const tB = S('Se') - .05;
    if (t > tA - .15 && t < tB + .35) {
      const xo = exitOf(t, tB), e = out(lin(t, tA - .15, tA + .3));
      const tde = S('Debajo'), tpu = S('punto'), tba = S('bajo'), tta = S('tanque'), tvl = S('válvula');
      let g = wingFront(t, { dash: lin(t, tta - .1, tta + .5) * (1 - lin(t, tvl, tvl + .3)), low: lin(t, tpu - .05, tba + .3), valveP: lin(t, tvl - .1, tvl + .25) });
      const ar = lin(t, tde, tde + .35);
      if (ar > 0) g += arrow(560, 1080, LOW[0] + 60, LOW[1] + 70, ar, RED, 9);
      const vr = lin(t, tvl + .1, tvl + .4);
      if (vr > 0) g += drawPoly(arc(LOW[0] + 30, LOW[1] + 20, 64, -90, 270, 40), vr, RED, 8);
      g += burst(LOW[0] + 30, LOW[1] + 20, tvl, t, { n: 10, r0: 70, r1: 120, c: RED, w: 7 });
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 2. close-up: the cup pushes the valve open; fuel runs into it
    const tC = S('Luego') - .05;
    if (t > tB - .15 && t < tC + .35) {
      const xo = exitOf(t, tC), e = out(lin(t, tB - .15, tB + .3));
      const tab = S('abre'), tre = S('recoge'), tpo = S('poco'), ttr = S('transparente');
      const WY = 560, VX = 560, k = 1.55;
      const push = io(lin(t, tab - .3, tab + .05)), fill = clamp(lin(t, tab + .05, ttr + .2)) * .62;
      let g = wingSlab(WY, { valveX: VX, open: push });
      const cupTop = WY + 40 + 34 * (1 - push) + 6, cupY = cupTop + 180;
      if (push > .6 && t < ttr + .4) g += stream(VX, WY + 40, cupY - 180 * fill - 6, t, lin(t, tab, tab + .15) * (1 - lin(t, ttr + .2, ttr + .4)));
      g += G(cup(fill, { t, wob: fill > 0 ? .7 : 0, shine: lin(t, ttr - .05, ttr + .55) }), { x: VX + 68, y: cupY, s: 1 });
      const a = lib.actor({ x: 440, feetY: 1150, s: 1.1, hand: [VX + 12, cupY - 26], look: .9, mouth: fill > .3 ? 'smile' : 'flat' });
      g += a.svg;
      g += burst(VX, WY + 40, tab, t, { n: 8, r0: 50, r1: 100, c: RED, w: 6 });
      const lbl = back(lin(t, ttr - .08, ttr + .2));
      if (lbl > 0) g += G(arrow(900, 760, VX + 160, cupY - 100, clamp(lbl), RED, 8), {});
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 3. he looks at it against the light; a magnifier sweeps; the bottom hides under a "?"
    const tD = S('Pero') - .05;
    if (t > tC - .15 && t < tD + .35) {
      const xo = exitOf(t, tD), e = out(lin(t, tC - .15, tC + .3));
      const tmi = S('mira'), tbu = S('buscando'), tal = S('algo'), tme = S('mezcla');
      const lift = io(lin(t, tC, tmi + .1));
      const CX = mix(560, 600, lift), CY = mix(960, 840, lift);
      let g = G(sun(t, out(lin(t, tC, tmi))), { x: 650, y: 590 });
      g += G(cup(.62, { t, wob: .2, hidden: back(lin(t, tal - .05, tal + .2)) }), { x: CX, y: CY, s: 1.25 });
      const a = lib.actor({ x: 410, feetY: 1150, s: 1.1, hand: [CX - 70, CY - 90], look: .9, mouth: t > tme ? 'o' : 'smile' });
      g += a.svg;
      const mg = lin(t, tbu - .1, tbu + .2);
      if (mg > 0) {
        const sweep = Math.sin((t - tbu) * 3.2);
        let inner = G(cup(.62, { t, hidden: back(lin(t, tal - .05, tal + .2)) }), { x: -10 + 40 * sweep * (1 - lin(t, tal, tal + .3)), y: 150, s: 1.6 });
        g += magnifier(860, 930, 150, inner, mg, [CX + 30, CY - 40]);
      }
      g += burst(CX, CY - 40, tme, t, { n: 10, r0: 70, r1: 120, c: RED, w: 7 });
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 4. re-hook: that thing can stop an engine
    const tE = S('Es') - .05;
    if (t > tD - .15 && t < tE + .35) {
      const xo = exitOf(t, tE), e = out(lin(t, tD - .15, tD + .3));
      const tes = S('eso'), tpu = S('puede'), tap = S('apagar'), tmo = S('motor');
      const phi = spinAngle(t, tD - .2, tap, tmo + .5, 1100);
      const stop = lin(t, tap, tmo + .5);
      const FC = [600, 800], R = 250;
      let g = lib.fanFront(FC[0], FC[1], R, -phi);
      if (stop < .9) for (let i = 0; i < 3; i++) { const a0 = -phi * 1.0 + i * 120; g += P(pts(arc(FC[0], FC[1], R + 60, a0, a0 + 50, 14)), LIGHT, 8, 'none', `opacity="${r2(1 - stop)}"`); }
      if (stop > 0) g += `<circle cx="${FC[0]}" cy="${FC[1]}" r="${R + 30}" fill="#3A3733" opacity="${r2(.22 * stop)}"/>`;
      const cp = back(lin(t, tD - .1, tD + .2));
      g += G(cup(.62, { hidden: 1, t }), { x: 170, y: 560, s: .85 * Math.max(.01, cp) * pulseAt(t, tes, .1) });
      const ar = lin(t, tpu - .1, tpu + .3);
      if (ar > 0) g += arrow(240, 520, FC[0] - R - 50, FC[1] - 140, ar, RED, 9);
      const off = back(lin(t, tmo - .05, tmo + .25));
      if (off > 0) g += G(rect(-150, -50, 300, 100, WHITE, RED, 10, 14) + tx('APAGADO', 'title', 66, RED, 0, 24, 'middle'), { x: FC[0], y: FC[1] + R + 10, s: off, r: -4 });
      g += burst(FC[0], FC[1], tmo, t, { n: 12, r0: 290, r1: 360, c: RED, w: 8 });
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 5. payoff: it is water — revealed in the cup; in the tank it condenses, sinks and gathers in the sump
    const tF = S('drena') - .1;
    if (t > tE - .15 && t < tF + .35) {
      const xo = exitOf(t, tF), e = out(lin(t, tE - .15, tE + .3));
      const tag = S('agua'), ten = S('entra'), thu = S('humedad'), tpe = S('pesa'), tva = S('va'), tfo = S('fondo');
      const rev = lin(t, tag - .06, tag + .25);
      const CX = 300, CY = 1010;
      let g = '';
      const q = 1 - lin(t, tag - .06, tag + .1);
      g += G(cup(.62, { water: out(rev), hidden: q, t, wob: .15, shine: lin(t, tag + .1, tag + .6) }), { x: CX, y: CY, s: 1.9 * pulseAt(t, tag, .08) });
      if (rev > 0 && rev < 1) g += G(tx('?', 'title', 140, RED, 0, 50, 'middle'), { x: CX + 260 * rev, y: CY - 70 - 260 * rev, r: 90 * rev, o: 1 - rev });
      const lb = back(lin(t, tag + .02, tag + .3));
      if (lb > 0) g += G(tx('AGUA', 'title', 96, WATER2, 0, 0, 'middle'), { x: CX, y: CY - 400, s: lb });
      const ring = lin(t, tag + .1, tag + .4);
      if (ring > 0) g += drawPoly(arc(CX, CY - 40, 120, -90, 270, 50).map(([x, y]) => [x, CY - 40 + (y - CY + 40) * .55]), ring, RED, 8);
      g += burst(CX, CY - 40, tag, t, { n: 14, r0: 150, r1: 230, c: RED, w: 9 });
      const tk = out(lin(t, ten - .2, ten + .2));
      if (tk > 0) g += G(tankCut(t, { cloudP: lin(t, ten - .1, thu + .1), form: lin(t, thu - .1, tpe), sink: lin(t, tpe - .05, tfo + .1), pool: lin(t, tva, tfo + .4), ring: lin(t, tfo - .05, tfo + .3) }), { x: 560 + 500 * (1 - tk), y: 420, s: 1, o: tk });
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 6–7. drain until clean: three samples, the last one clear
    if (t > tF - .15) {
      const e = out(lin(t, tF - .15, tF + .3));
      const tdr = S('drena'), tha = S('hasta'), tva = S('vaso', 4), tsa = S('sale'), tli = S('limpio'), tsi = S('Sigue');
      const WY = 470, VX = 760, cupY = WY + 40 + 6 + 180;
      let g = wingSlab(WY, { valveX: VX, open: 1 });
      const steps = [[tdr - .1, tha - .05, 1, 220], [tha - .05, tva - .1, .4, 470], [tva - .1, tsa + .1, 0, VX + 68]];
      steps.forEach(([a, b, water, dest], i) => {
        const fill = .6 * lin(t, a, b - .15), slide = io(lin(t, b - .15, b + .25));
        if (t < a) return;
        const last = i === 2;
        const x = last ? VX + 68 : mix(VX + 68, dest, slide), y = last ? cupY : mix(cupY, 1000, slide);
        if (!last && slide < .05 || last) if (t < b) g += stream(VX, WY + 40, cupY - 180 * fill - 4, t, 1);
        const wv = water * lin(t, a + .1, b - .1);
        g += G(cup(fill, { water: wv, t, wob: slide > 0 && slide < 1 ? .6 : .2, shine: last ? lin(t, tli, tli + .6) : -1 }), { x, y, s: last ? 1 : mix(1, .8, slide) });
        if (!last) { const xp = lin(t, b + .2, b + .45); if (xp > 0) g += lib.cross(x, y - 230, 70, xp, RED, 14); }
      });
      const ck = lin(t, tli - .05, tli + .3);
      if (ck > 0) g += check(VX + 68, cupY - 250, 120, ck);
      g += burst(VX + 68, cupY - 90, tli, t, { n: 12, r0: 130, r1: 200, c: RED, w: 8 });
      for (const [x2, y2, d] of [[980, 700, 0], [640, 650, .14], [990, 1000, .28], [600, 1010, .42], [900, 560, .56]]) { const kk = lin(t, tsi + d, tsi + d + .3); if (kk > 0) g += star(x2, y2, 24 * back(kk) * (1 + .22 * Math.sin((t - tsi - d) * 7)), 1); }
      s += G(g, { x: 900 * (1 - e), o: e });
    }
    return s;
  }

  return {
    titles: [
      { time: 0, parts: [['¿POR QUÉ', 'ink'], ['UN VASO?', 'red']] },
      { at: 'Debajo', offset: -.15, parts: [['EL PUNTO', 'ink'], ['MÁS BAJO', 'red']] },
      { at: 'Se', offset: -.15, parts: [['SE', 'ink'], ['RECOGE', 'red']] },
      { at: 'Luego', offset: -.15, parts: [['SE', 'ink'], ['MIRA', 'red']] },
      { at: 'Pero', offset: -.1, parts: [['OJO', 'red']] },
      { at: 'agua', offset: -.05, parts: [['¡ES', 'ink'], ['AGUA!', 'red']] },
      { at: 'pesa', offset: -.15, parts: [['SE VA AL', 'ink'], ['FONDO', 'red']] },
      { at: 'drena', offset: -.2, parts: [['HASTA', 'ink'], ['LIMPIO', 'red']] },
      { at: 'Sigue', offset: -.1, parts: [['MAÑANA,', 'ink'], ['OTRO DATO', 'red']] }
    ],
    keys: ['vaso', 'válvula', 'transparente', 'mezcla', 'motor', 'agua', 'fondo', 'limpio'],
    punch: ['vaso', 'bajo', 'abre', 'mezcla', 'apagar', 'agua', 'fondo', 'limpio'],
    gestures: [
      { at: 'vaso', kind: 'palms' }, { at: 'válvula', kind: 'point' }, { at: 'apagar', kind: 'stop' },
      { at: 'agua', kind: 'wow' }, { at: 'limpio', kind: 'palms' }, { at: 'Sigue', kind: 'point' }
    ],
    moves: [
      { at: 'agua', offset: -.4, to: { x: 860, y: 1180, s: .55, pose: 'stand' } },
      { at: 'drena', offset: -.35, to: 'corner' }
    ],
    sfx: [
      { time: 0, sound: 'whoosh-soft', gain: -15 }, { time: .05, sound: 'splash', gain: -18 }, { time: .1, sound: 'pop', gain: -13 },
      { at: 'combustible', sound: 'bubble', gain: -16 }, { at: 'ala', sound: 'tick', gain: -15 }, { at: 'vaso', sound: 'pop2', gain: -12 },
      { at: 'Debajo', offset: -.1, sound: 'whoosh', gain: -14 }, { at: 'punto', sound: 'tick', gain: -15 }, { at: 'bajo', sound: 'tick2', gain: -14 }, { at: 'tanque', sound: 'whoosh-short', gain: -16 }, { at: 'válvula', sound: 'metal-click', gain: -12 },
      { at: 'Se', offset: -.1, sound: 'whoosh', gain: -14 }, { at: 'abre', sound: 'metal-latch', gain: -12 }, { at: 'recoge', sound: 'splash', gain: -15 }, { at: 'transparente', sound: 'sparkle', gain: -15 },
      { at: 'Luego', offset: -.1, sound: 'whoosh-soft', gain: -15 }, { at: 'mira', sound: 'tick', gain: -15 }, { at: 'buscando', sound: 'pop', gain: -15 }, { at: 'algo', sound: 'pop2', gain: -13 }, { at: 'mezcla', sound: 'tick3', gain: -14 },
      { at: 'Pero', offset: -.12, sound: 'whoosh-drop', gain: -12 }, { at: 'Pero', sound: 'air-long', gain: -17 }, { at: 'puede', sound: 'whoosh-short', gain: -15 }, { at: 'apagar', sound: 'switch', gain: -12 }, { at: 'motor', sound: 'error', gain: -13 },
      { at: 'Es', offset: -.1, sound: 'whoosh', gain: -14 }, { at: 'agua', sound: 'pop', gain: -10 }, { at: 'agua', offset: .05, sound: 'confirm', gain: -12 },
      { at: 'entra', sound: 'air-short', gain: -16 }, { at: 'humedad', sound: 'bubble', gain: -14 }, { at: 'pesa', sound: 'tick', gain: -15 }, { at: 'fondo', sound: 'thud', gain: -13 },
      { at: 'drena', offset: -.1, sound: 'whoosh', gain: -14 }, { at: 'drena', offset: .1, sound: 'splash', gain: -16 }, { at: 'hasta', sound: 'splash', gain: -16 }, { at: 'vaso', n: 4, sound: 'splash', gain: -16 },
      { at: 'limpio', sound: 'confirm2', gain: -12 }, { at: 'limpio', offset: .1, sound: 'sparkle', gain: -14 },
      { at: 'Sigue', sound: 'sparkle', gain: -13 }
    ],
    tail: .7,
    scene
  };
};
