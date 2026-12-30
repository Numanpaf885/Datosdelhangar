'use strict';
/* "¿Por qué los aviones no son todos de titanio?" — FAA-H-8083-30B ch. 7; NRC (1996) ch. 3; Boyer, JOM (2010).
 * Relay: an airliner side view floods with titanium grey from nose to tail (shine), big red "?" →
 * a titanium bar on two supports: a heavy weight drops on it (it holds), flames under it (it stays straight),
 * rain drops bounce off and it shines →
 * an engine under the wing: the pylon and the hot rear of the nacelle turn titanium grey (TITANIO); below, an
 * aluminium bar over flames sags under its weight (ALUMINIO) →
 * a carbon-fibre panel: titanium bolt heads pop in a row (TITANIO); an aluminium bolt beside them crusts
 * white and red with corrosion (ALUMINIO), ring + X →
 * re-hook: the plane again, titanium only in a few parts; a grey flood starts over the whole plane and stops at a
 * big "?" →
 * a balance: two cubes of the same size (dashed lines), it tips toward the titanium one, "+60%" →
 * payoff (EL PRECIO): El Técnico steps in; coin stacks: one short stack for aluminium, several tall ones grow for
 * titanium, burst →
 * two blocks are machined: the aluminium one is cut through in a flash (chips), the titanium one barely moves
 * (sparks, LENTO) → the plane with titanium only in its few parts (rings), check; sparkles on "Sigue". */
module.exports = ({ lib, words, tx }) => {
  const S = (q, n) => words.start(q, n), E = (q, n) => words.end(q, n);
  const { G, about, P, pts, circle, rect, lin, out, inn, io, back, clamp, mix, polar, drawPoly, arc, check, cross, star, burst, r2, hash, arrow } = lib;
  const { INK, RED, WHITE, GRAY, LIGHT, DARK, SKY, SHADE, LINE, ORANGE } = lib;
  const TI = '#9DA6B0', TI2 = '#7E8792', AL = '#E4E7EB', CARB = '#2C2C31', CARB2 = '#43434B', COINC = '#E5BE55', COIN2 = '#B98C25', WATER = '#7DB2E2', YEL = '#F6D365';
  const label = (text, x, y, p, size = 64, c = RED, r = 0) => p > 0 ? G(tx(text, 'title', size, c, 0, size * .36, 'middle'), { x, y, s: back(p), r }) : '';
  const exitOf = (t, a) => { const u = lin(t, a - .1, a + .28); return { x: -1100 * inn(u), o: 1 - u }; };
  const enterOf = (t, a) => { const u = out(lin(t, a - .12, a + .25)); return { x: 900 * (1 - u), o: u }; };

  const T = {
    avi: S('aviones'), tod: S('todos'), tit: S('titanio'),
    es: S('Es'), fue: S('fuerte'), cal: S('calor'), cor: S('corroe'),
    va: S('Va'), mot: S('motores'), al1: S('aluminio'), deb: S('debilita'),
    fib: S('fibra'), car: S('carbono'), corr: S('corroería'), al2: S('aluminio', 2),
    si: S('Si'), bue: S('bueno'), todo: S('todo'), avion: S('avión'),
    igu: S('igual'), tam: S('tamaño'), pesa: S('pesa'), n60: S('60'), al3: S('aluminio', 3),
    pero: S('Pero'), pre: S('precio'), cue: S('cuesta'), var: S('varias'), vec: S('veces'),
    mec: S('mecanizarlo'), len: S('lentísimo'), eso: S('eso'), solo: S('solo'), fal: S('falta'), sig: S('Sigue')
  };

  /* ---------------- airliner, side view (nose right, origin = main wheels) ---------------- */
  const FUS = 'M-250 -70Q-250 -112 -200 -112L170 -112Q232 -112 262 -84Q276 -70 262 -58Q240 -40 170 -40L-196 -40Q-236 -40 -250 -70Z';
  function plane(c = {}) {
    const f = k => c[k] || c.all || null;
    let s = P('M-170 -78L-232 -178L-196 -178L-118 -84Z', INK, 7, f('fin') || RED);
    s += P(FUS, INK, 8, f('body') || WHITE);
    s += P('M210 -100Q236 -100 248 -84L214 -84Z', INK, 4, SKY);
    for (let x = -150; x <= 150; x += 34) s += `<circle cx="${x}" cy="-86" r="7" fill="${SKY}" stroke="${INK}" stroke-width="3"/>`;
    s += P('M-40 -58L-118 -10L-84 -10L40 -58Z', INK, 7, f('wing') || '#E7E1D8');
    s += P('M-20 -60L38 -60L46 -46L-12 -46Z', INK, 5, f('pylon') || WHITE);
    s += P('M-40 -34Q-40 -48 -10 -48L40 -48Q58 -48 58 -34Q58 -20 40 -20L-10 -20Q-40 -20 -40 -34Z', INK, 6, f('eng') || WHITE);
    s += P('M-40 -42L-60 -38L-60 -30L-40 -26Z', INK, 5, f('noz') || LIGHT);
    s += P('M-26 -40L-26 -6', INK, 12) + P('M-26 -40L-26 -6', f('gear') || LIGHT, 6) + P('M150 -40L150 -14', INK, 6);
    s += circle(-26, 0, 11, DARK, INK, 4) + circle(150, -6, 9, DARK, INK, 4);
    return s;
  }
  const TIPARTS = { pylon: TI, noz: TI, gear: TI };
  function tiRings(p, t, t0) { // red rings on the titanium parts (plane-local)
    if (p <= 0) return '';
    let s = '';
    [[12, -53, 40], [-50, -34, 26], [-26, -22, 30]].forEach(([x, y, r], i) => { s += drawPoly(arc(x, y, r, -90, 270, 40), clamp(p * 1.5 - i * .25), RED, 4); });
    return s;
  }
  function floodPlane(p, shine, base = {}) { // titanium grey sweeping over the plane from nose to tail
    let s = plane(base);
    if (p > 0) {
      const x = mix(290, -260, p);
      s += `<defs><clipPath id="fl"><rect x="${r2(x)}" y="-200" width="600" height="220"/></clipPath></defs><g clip-path="url(#fl)">${plane({ all: TI, body: TI, wing: TI2, eng: TI, fin: TI2 })}</g>`;
    }
    if (shine >= 0 && shine <= 1 && p > 0) {
      const x = mix(-320, 320, shine);
      s += `<defs><clipPath id="fs"><path d="${FUS}"/></clipPath></defs><g clip-path="url(#fs)"><path d="M${r2(x)} -120L${r2(x + 40)} -120L${r2(x + 10)} -30L${r2(x - 30)} -30Z" fill="#FFFFFF" opacity=".75"/></g>`;
    }
    return s;
  }

  /* ---------------- bar on two supports (bend test) ---------------- */
  function barTest(o) { // o: {xa, xb, y, th, fill, name, sag, flames, weight(0..1 drop), t, size}
    const { xa, xb, y, th } = o, sx1 = xa + (xb - xa) * .09, sx2 = xb - (xb - xa) * .09, base = y + th + 80;
    let s = P(`M${xa - 40} ${base}L${xb + 40} ${base}`, LIGHT, 6);
    for (const x of [sx1, sx2]) s += P(`M${x} ${y + th}L${x - 36} ${base}L${x + 36} ${base}Z`, INK, 6, SHADE);
    // flames
    if (o.flames > 0) {
      const n = 4;
      for (let i = 0; i < n; i++) {
        const x = mix(sx1 + 70, sx2 - 70, i / (n - 1)), h = (o.fh || 100) * o.flames * (1 + .14 * Math.sin(o.t * 17 + i * 2.1));
        s += P(`M${r2(x)} ${base}C${r2(x - h * .34)} ${r2(base - h * .3)} ${r2(x - h * .16)} ${r2(base - h * .7)} ${r2(x + 4 * Math.sin(o.t * 11 + i))} ${r2(base - h)}C${r2(x + h * .2)} ${r2(base - h * .66)} ${r2(x + h * .34)} ${r2(base - h * .3)} ${r2(x)} ${base}Z`, RED, 5, ORANGE);
        s += P(`M${r2(x)} ${base - 4}C${r2(x - h * .14)} ${r2(base - h * .25)} ${r2(x - h * .05)} ${r2(base - h * .45)} ${r2(x)} ${r2(base - h * .55)}C${r2(x + h * .06)} ${r2(base - h * .4)} ${r2(x + h * .14)} ${r2(base - h * .25)} ${r2(x)} ${base - 4}Z`, 'none', 0, YEL);
      }
    }
    // the bar, bent by sag
    const top = [], bot = [];
    for (let i = 0; i <= 24; i++) { const x = mix(xa, xb, i / 24), d = o.sag * Math.sin(Math.PI * clamp((x - sx1) / (sx2 - sx1))) * (x > sx1 && x < sx2 ? 1 : 0) - (x <= sx1 ? o.sag * .25 * (sx1 - x) / (sx1 - xa) : x >= sx2 ? o.sag * .25 * (x - sx2) / (xb - sx2) : 0); top.push([x, y + d]); bot.push([x, y + th + d]); }
    s += P(pts([...top, ...bot.reverse()]) + 'Z', INK, 8, o.fill);
    s += P(pts(top.map(([x, yy]) => [x, yy + th * .28]).slice(1, -1)), '#FFFFFF', 5, 'none', 'opacity=".55"');
    if (o.shine >= 0 && o.shine <= 1) { const x = mix(xa - 60, xb + 60, o.shine); s += P(`M${r2(x)} ${y}L${r2(x + 40)} ${y}L${r2(x + 10)} ${y + th}L${r2(x - 30)} ${y + th}Z`, 'none', 0, '#FFFFFF', 'opacity=".8"'); }
    s += G(tx(o.name, 'title', o.size || 56, INK, 0, (o.size || 56) * .36, 'middle'), { x: (xa + xb) / 2 + (o.nameDx || 0), y: y + th / 2 + o.sag * .9 });
    // weight
    if (o.weight > 0) {
      const ww = o.ww || 180, wh = o.wh || 120, wx = (xa + xb) / 2 + (o.wDx || 0), wy = y + o.sag - wh - 520 * (1 - out(o.weight));
      s += rect(wx - ww / 2, wy, ww, wh, DARK, INK, 7, 12) + P(`M${wx - ww * .22} ${wy}Q${wx} ${wy - wh * .5} ${wx + ww * .22} ${wy}`, INK, 10) + rect(wx - ww * .32, wy + wh * .34, ww * .64, wh * .32, '#55524D', 'none', 0, 6);
    }
    return s;
  }

  /* ---------------- engine under the wing ---------------- */
  function engineScene(t, hot) {
    let s = P('M40 470L1040 432L1040 500L40 532Z', INK, 9, WHITE) + P('M60 506L1020 470', LINE, 4);
    const tiC = c => hot > 0 ? c : WHITE;
    // pylon
    s += P('M330 520L640 504L610 640L380 632Z', INK, 8, WHITE);
    if (hot > 0) s += P('M330 520L640 504L610 640L380 632Z', INK, 8, TI, `opacity="${r2(hot)}"`);
    // nacelle
    const nac = 'M160 600Q110 600 110 700Q110 800 160 800L560 780Q610 772 650 748L650 652Q610 628 560 620Z';
    s += P(nac, INK, 9, WHITE);
    if (hot > 0) s += `<defs><clipPath id="nr"><rect x="430" y="580" width="260" height="240"/></clipPath></defs><g clip-path="url(#nr)">${P(nac, INK, 9, TI, `opacity="${r2(hot)}"`)}</g>`;
    s += P('M430 616L430 786', INK, 5);
    s += `<ellipse cx="128" cy="700" rx="24" ry="92" fill="${DARK}" stroke="${INK}" stroke-width="7"/>`;
    s += P('M650 668L740 684L740 716L650 732Z', INK, 7, hot > 0 ? TI2 : LIGHT);
    // hot exhaust
    for (let i = 0; i < 4; i++) {
      const y = 672 + i * 18, ph = t * 9 + i;
      const ps = []; for (let x = 750; x <= 1030; x += 14) ps.push([x, y + 8 * Math.sin(x / 26 - ph) * (x - 740) / 280]);
      s += P(pts(ps), i % 2 ? RED : ORANGE, 7, 'none', 'opacity=".85"');
    }
    return s;
  }

  /* ---------------- carbon panel and bolts ---------------- */
  function carbonPanel() {
    let s = rect(110, 560, 860, 300, CARB, INK, 9, 18), w = '';
    for (let y = 572; y < 852; y += 36) for (let x = 122; x < 960; x += 36) if (((x - 122) / 36 + (y - 572) / 36) % 2 === 0) w += `M${x} ${y}h30v30h-30Z`;
    s += `<defs><clipPath id="cp"><rect x="116" y="566" width="848" height="288" rx="14"/></clipPath></defs><g clip-path="url(#cp)">${P(w, 'none', 0, CARB2)}</g>`;
    return s;
  }
  function bolt(x, y, fill, p, sh = -1) {
    if (p <= 0) return '';
    const hex = Array.from({ length: 6 }, (_, i) => polar(0, 0, 46, i * 60 + 30));
    let b = P(pts(hex) + 'Z', INK, 7, fill) + circle(0, 0, 26, 'none', INK, 4);
    if (sh > 0 && sh < 1) b += P(`M${r2(-50 + 100 * sh)} -40L${r2(-30 + 100 * sh)} -40L${r2(-50 + 100 * sh)} 40L${r2(-70 + 100 * sh)} 40Z`, 'none', 0, '#FFFFFF', 'opacity=".7"');
    return G(b, { x, y, s: back(p) });
  }
  function corrosion(x, y, p) {
    if (p <= 0) return '';
    let s = '';
    for (let i = 0; i < 9; i++) { const a = i * 40 + 20 * hash(i), r = 30 + 28 * hash(i + 4), k = clamp(p * 1.6 - i * .07); if (k > 0) s += circle(...polar(x, y, r, a), (10 + 10 * hash(i + 2)) * k, '#F1F0EA', GRAY, 3); }
    for (let i = 0; i < 6; i++) { const k = clamp(p * 1.6 - .3 - i * .08); if (k > 0) s += `<circle cx="${r2(x - 20 + 40 * hash(i + 11))}" cy="${r2(y - 20 + 40 * hash(i + 17))}" r="${r2(5 * k)}" fill="${RED}"/>`; }
    return s;
  }

  /* ---------------- balance ---------------- */
  function balance(t, a, cubes) { // a: tilt (deg, + = left side down)
    const px = 540, py = 760, L = 320, rad = a * Math.PI / 180;
    const le = [px - L * Math.cos(rad), py + L * Math.sin(rad)], re = [px + L * Math.cos(rad), py - L * Math.sin(rad)];
    let s = P('M470 1120L610 1120L580 1080L500 1080Z', INK, 7, SHADE) + rect(526, py, 28, 322, WHITE, INK, 7, 6);
    s += P(pts([le, re]), INK, 16) + circle(px, py, 18, RED, INK, 6);
    const pan = (e, cube, name, fill, labelC) => {
      let g = P(`M${e[0]} ${e[1]}L${e[0] - 100} ${e[1] + 150}M${e[0]} ${e[1]}L${e[0] + 100} ${e[1] + 150}`, GRAY, 5);
      g += P(`M${e[0] - 130} ${e[1] + 150}Q${e[0]} ${e[1] + 196} ${e[0] + 130} ${e[1] + 150}Z`, INK, 7, WHITE);
      if (cube > 0) {
        const cy = e[1] + 150 - 150 - 420 * (1 - out(cube));
        g += rect(e[0] - 75, cy, 150, 150, fill, INK, 8, 8) + P(`M${e[0] - 55} ${cy + 22}L${e[0] + 30} ${cy + 22}`, '#FFFFFF', 6, 'none', 'opacity=".6"');
        g += G(tx(name, 'title', 32, labelC, 0, 12, 'middle'), { x: e[0], y: cy + 80 });
      }
      return g;
    };
    s += pan(le, cubes[0], 'TITANIO', TI, INK) + pan(re, cubes[1], 'ALUMINIO', AL, INK);
    return { svg: s, le, re };
  }
  function coinStack(x, base, n, p) {
    let s = '';
    const k = Math.floor(n * clamp(p) + .001);
    for (let i = 0; i < k; i++) { const y = base - i * 18; s += `<ellipse cx="${x}" cy="${y}" rx="52" ry="15" fill="${COINC}" stroke="${INK}" stroke-width="5"/>` + P(`M${x - 52} ${y}L${x - 52} ${y + 8}M${x + 52} ${y}L${x + 52} ${y + 8}`, INK, 5); }
    const f = n * clamp(p) - k; // the coin on its way down
    if (f > 0 && k < n) { const y = base - k * 18 - 160 * (1 - f); s += `<ellipse cx="${x}" cy="${r2(y)}" rx="52" ry="15" fill="${COINC}" stroke="${INK}" stroke-width="5" opacity="${r2(clamp(f * 3))}"/>`; }
    return s;
  }
  /* ---------------- machining ---------------- */
  function mill(x0, x1, y, fill, name, p, t, fast) {
    let s = rect(x0, y, x1 - x0, 130, fill, INK, 8, 8);
    const cx = mix(x0 + 30, x1 - 30, p);
    if (p > 0) s += P(`M${x0 + 30} ${y + 8}L${r2(cx)} ${y + 8}`, DARK, 18) + P(`M${x0 + 30} ${y + 8}L${r2(cx)} ${y + 8}`, INK, 4);
    s += G(tx(name, 'title', 40, INK, 0, 14, 'middle'), { x: (x0 + x1) / 2, y: y + 82 });
    // spindle + cutter
    const sp = rect(cx - 34, y - 260, 68, 150, WHITE, INK, 7, 10) + rect(cx - 14, y - 112, 28, 112, TI2, INK, 6, 4);
    let fl = ''; for (let k = 0; k < 4; k++) { const yy = y - 100 + ((k * 28 + t * (fast ? 520 : 90)) % 112); fl += `M${cx - 12} ${r2(yy)}L${cx + 12} ${r2(yy + 12)}`; }
    s += sp + P(fl, INK, 3);
    // chips / sparks
    for (let i = 0; i < (fast ? 8 : 6); i++) {
      const ph = ((t * (fast ? 3 : 2.2)) + hash(i)) % 1, a = -160 + 140 * hash(i + 5), L = 20 + (fast ? 140 : 70) * ph;
      const q = polar(cx, y, L, a);
      s += fast ? P(`M${r2(q[0])} ${r2(q[1])}q8 -10 16 0`, GRAY, 5, 'none', `opacity="${r2(1 - ph)}"`) : P(pts([polar(cx, y, L * .6, a), q]), i % 2 ? ORANGE : RED, 5, 'none', `opacity="${r2(1 - ph)}"`);
    }
    return s;
  }

  /* ---------------- scene ---------------- */
  function scene(t) {
    let s = '';
    // 1. hook: the plane floods with titanium grey
    if (t < T.es + .3) {
      const xo = exitOf(t, T.es);
      const fl = mix(.3, 1, io(lin(t, 0, T.tit + .1))), sh = lin(t, T.tit - .2, T.tit + .8);
      let g = G(floodPlane(fl, sh), { x: 520, y: 900, s: 1.75 });
      g += label('TITANIO', 520, 470, lin(t, .05, .35), 70, INK);
      const q = back(lin(t, T.tit - .05, T.tit + .2));
      if (q > 0) g += G(tx('?', 'title', 240, RED, 0, 84, 'middle'), { x: 880, y: 470, s: q * (1 + .04 * Math.sin((t - T.tit) * 9)), r: 6 * Math.sin((t - T.tit) * 5) });
      s += G(g, { x: xo.x - (1 - out(lin(t, 0, .3))) * 60, o: xo.o });
    }
    // 2. the titanium bar: weight, flames, rain
    if (t > T.es - .15 && t < T.va + .3) {
      const xo = exitOf(t, T.va), en = enterOf(t, T.es);
      const w = lin(t, T.fue - .25, T.fue + .05), hit = lin(t, T.fue + .05, T.fue + .7);
      const sag = 10 * Math.sin(hit * Math.PI * 3) * (1 - hit) * (hit > 0 ? 1 : 0);
      const fl = out(lin(t, T.cal - .15, T.cal + .25));
      let g = barTest({ xa: 200, xb: 880, y: 760, th: 80, fill: TI, name: 'TITANIO', sag, flames: fl, weight: w, t, shine: t > T.cor + .2 && t < T.cor + .9 ? lin(t, T.cor + .2, T.cor + .9) : -1, size: 60, nameDx: -170 });
      g += burst(540, 760, T.fue + .05, t, { n: 10, r0: 60, r1: 170 });
      // rain bouncing off
      const rn = lin(t, T.cor - .3, T.cor + .9);
      if (rn > 0 && rn < 1) for (let i = 0; i < 8; i++) {
        const x = [260, 330, 400, 690, 760, 830, 300, 780][i], ph = (rn * 2.2 + hash(i)) % 1, y = mix(330, 752, Math.min(1, ph * 1.4));
        g += ph * 1.4 < 1 ? P(`M${x} ${r2(y - 26)}Q${x - 12} ${r2(y)} ${x} ${r2(y + 6)}Q${x + 12} ${r2(y)} ${x} ${r2(y - 26)}Z`, INK, 3, WATER) : P(`M${x - 30} ${752 - 24 * (ph * 1.4 - 1) * 3}q30 -30 60 0`, WATER, 6, 'none', `opacity="${r2(clamp(2 - ph * 1.6))}"`);
      }
      if (t > T.cor + .4) for (const [x, y, d] of [[260, 700, 0], [840, 690, .12], [560, 560, .24]]) { const k = lin(t, T.cor + .4 + d, T.cor + .7 + d); if (k > 0) g += star(x, y, 26 * back(k)); }
      g += label('FUERTE', 540, 420, lin(t, T.fue - .05, T.fue + .2) * (1 - lin(t, T.cal - .2, T.cal)), 64, RED);
      g += label('CALOR', 540, 420, lin(t, T.cal - .05, T.cal + .2) * (1 - lin(t, T.cor - .2, T.cor)), 64, RED);
      g += label('CORROSIÓN', 540, 420, lin(t, T.cor - .05, T.cor + .2), 64, RED);
      s += G(about(g, 540, 700, { s: 1.12, y: 40 }), { x: xo.x + en.x, o: xo.o * en.o });
    }
    // 3. the engine: pylon and hot nacelle are titanium; an aluminium bar sags in the heat
    if (t > T.va - .15 && t < T.fib + .3) {
      const xo = exitOf(t, T.fib), en = enterOf(t, T.va);
      const hot = lin(t, T.mot - .1, T.mot + .3);
      let g = engineScene(t, hot);
      g += label('TITANIO', 220, 400, lin(t, T.mot, T.mot + .2), 64, INK);
      if (hot > 0) g += arrow(300, 420, 450, 560, lin(t, T.mot + .05, T.mot + .35), RED, 8) + burst(490, 570, T.mot + .1, t, { n: 10, r0: 60, r1: 150 });
      const bin = out(lin(t, T.al1 - .15, T.al1 + .2));
      if (bin > 0) {
        const sag = 64 * io(lin(t, T.deb - .1, T.deb + .5)), fl = out(lin(t, T.al1, T.al1 + .3));
        g += G(barTest({ xa: 380, xb: 900, y: 900, th: 56, fill: AL, name: 'ALUMINIO', sag, flames: fl, fh: 70, weight: 1, t, size: 40, ww: 120, wh: 84, nameDx: -150 }), { y: 400 * (1 - bin), o: bin });
        if (sag > 1) g += arrow(640, 1010, 640, 1010 + sag * .9, lin(t, T.deb, T.deb + .3), RED, 8);
      }
      s += G(g, { x: xo.x + en.x, o: xo.o * en.o });
    }
    // 4. carbon panel: titanium bolts; an aluminium one corrodes
    if (t > T.fib - .15 && t < T.si + .3) {
      const xo = exitOf(t, T.si), en = enterOf(t, T.fib);
      let g = carbonPanel();
      g += label('CARBONO', 300, 500, lin(t, T.car - .05, T.car + .2), 64, INK);
      const sh = lin(t, T.corr + .5, T.corr + 1.1);
      [260, 440, 620].forEach((x, i) => { g += bolt(x, 710, TI, lin(t, T.fib + i * .12, T.fib + .25 + i * .12), sh - i * .12); });
      g += label('TITANIO', 440, 920, lin(t, T.car + .1, T.car + .3), 56, INK);
      const ab = lin(t, T.corr - .35, T.corr - .1);
      g += bolt(820, 710, AL, ab);
      g += corrosion(820, 710, lin(t, T.corr - .05, T.corr + .7));
      if (ab > 0) g += drawPoly(arc(820, 710, 92, -90, 270, 50), lin(t, T.corr + .1, T.corr + .5), RED, 9);
      g += label('ALUMINIO', 820, 920, lin(t, T.al2 - .05, T.al2 + .2), 56, RED);
      s += G(g, { x: xo.x + en.x, o: xo.o * en.o });
    }
    // 5. re-hook: the plane again, titanium only in places; a flood starts over all of it… "?"
    if (t > T.si - .15 && t < T.igu + .3) {
      const xo = exitOf(t, T.igu), en = enterOf(t, T.si);
      const fl = .62 * io(lin(t, T.todo - .1, T.avion + .1));
      let g = G(floodPlane(fl, lin(t, T.todo, T.todo + .7), TIPARTS) + tiRings(lin(t, T.si, T.bue + .2), t), { x: 520, y: 900, s: 1.75 });
      const q = back(lin(t, T.avion - .05, T.avion + .2));
      if (q > 0) g += G(tx('?', 'title', 300, RED, 0, 105, 'middle'), { x: 600, y: 620, s: q * (1 + .04 * Math.sin((t - T.avion) * 9)), r: 6 * Math.sin((t - T.avion) * 5) });
      s += G(g, { x: xo.x + en.x, o: xo.o * en.o });
    }
    // 6. balance: same size, titanium is heavier
    const pay = io(lin(t, T.pre - .2, T.pre + .3));
    if (t > T.igu - .15 && t < T.mec + .3) {
      const en = enterOf(t, T.igu), xo = exitOf(t, T.mec);
      const a = 13 * back(lin(t, T.pesa - .05, T.pesa + .45));
      const b = balance(t, a, [lin(t, T.igu - .05, T.igu + .3), lin(t, T.igu + .15, T.igu + .5)]);
      let g = b.svg;
      const eq = lin(t, T.tam - .05, T.tam + .35) * (1 - lin(t, T.pesa - .1, T.pesa + .1));
      if (eq > 0) for (const dy of [0, 150]) g += drawPoly([[b.le[0] - 110, b.le[1] + dy], [b.re[0] + 110, b.re[1] + dy]], eq, RED, 6, 'stroke-dasharray="16 12"');
      g += label('+60%', b.le[0], b.le[1] - 70, lin(t, T.n60 - .05, T.n60 + .2), 84, RED, -6);
      // payoff: the balance moves up-left and shrinks, coins appear
      g = about(g, 540, 760, { s: mix(1, .5, pay), x: -250 * pay, y: -260 * pay });
      if (pay > 0) {
        const base = 1100;
        g += coinStack(170, base, 4, lin(t, T.pre, T.pre + .5));
        g += label('ALUMINIO', 170, base + 52, lin(t, T.pre, T.pre + .25), 40, INK);
        const xs = [340, 460, 580, 700, 400, 640];
        [0, 1, 2, 3].forEach(i => { g += coinStack(xs[i], base, 12 + i % 2, lin(t, mix(T.pre + .1, T.vec + .2, i / 4), mix(T.pre + .1, T.vec + .2, i / 4) + .55)); });
        g += label('TITANIO', 520, base + 52, lin(t, T.pre + .1, T.pre + .35), 40, RED);
        g += burst(520, 850, T.pre, t, { n: 12, r0: 80, r1: 220 });
        for (const [x, y, d] of [[260, 700, 0], [760, 760, .15], [470, 600, .3]]) { const k = lin(t, T.vec + d, T.vec + .3 + d) * (1 - lin(t, T.mec - .2, T.mec)); if (k > 0) g += star(x, y, 26 * back(k)); }
      }
      s += G(g, { x: xo.x + en.x, o: xo.o * en.o });
    }
    // 7. machining: aluminium in a flash, titanium crawls → the plane: titanium only where it is needed
    if (t > T.mec - .15 && t < T.eso + .35) {
      const en = enterOf(t, T.mec), xo = exitOf(t, T.eso);
      const pa = io(lin(t, T.mec + .1, T.mec + .7)), pt = .26 * lin(t, T.mec + .1, T.eso);
      let g = mill(90, 370, 880, AL, 'ALUMINIO', pa, t, true) + mill(430, 710, 880, TI, 'TITANIO', pt, t, false);
      if (pa >= 1) g += check(230, 560, 110, lin(t, T.mec + .7, T.mec + 1));
      g += label('LENTO', 570, 520, lin(t, T.len - .05, T.len + .2), 72, RED, -5);
      s += G(g, { x: xo.x + en.x, o: xo.o * en.o });
    }
    if (t > T.eso - .1) {
      const en = enterOf(t, T.eso);
      const rg = lin(t, T.solo - .1, T.solo + .5);
      let g = G(plane(rg > 0 ? TIPARTS : {}) + tiRings(rg, t), { x: 380, y: 880, s: 1.2 });
      g += check(380, 500, 150, lin(t, T.fal - .05, T.fal + .3));
      if (t > T.sig - .2) for (const [x, y, d] of [[140, 560, 0], [700, 520, .15], [260, 1000, .3], [620, 980, .45]]) { const k = lin(t, T.sig - .2 + d, T.sig + .1 + d); if (k > 0) g += star(x, y, 26 * back(k) * (1 + .2 * Math.sin((t - T.sig - d) * 7))); }
      s += G(g, { x: en.x, o: en.o });
    }
    return s;
  }

  return {
    titles: [
      { time: 0, parts: [['¿TODO DE', 'ink'], ['TITANIO?', 'red']] },
      { at: 'Es', offset: -.12, parts: [['EL', 'ink'], ['TITANIO', 'red']] },
      { at: 'Va', offset: -.12, parts: [['JUNTO AL', 'ink'], ['MOTOR', 'red']] },
      { at: 'fibra', offset: -.12, parts: [['JUNTO AL', 'ink'], ['CARBONO', 'red']] },
      { at: 'Si', offset: -.15, parts: [['¿Y POR QUÉ', 'ink'], ['NO TODO?', 'red']] },
      { at: 'igual', offset: -.12, parts: [['MISMO', 'ink'], ['TAMAÑO', 'red']] },
      { at: 'pesa', offset: -.08, parts: [['PESA', 'ink'], ['MÁS', 'red']] },
      { at: 'precio', offset: -.1, parts: [['EL', 'ink'], ['PRECIO', 'red']] },
      { at: 'mecanizarlo', offset: -.12, parts: [['Y MUY', 'ink'], ['LENTO', 'red']] },
      { at: 'solo', offset: -.1, parts: [['SOLO DONDE', 'ink'], ['HACE FALTA', 'red']] },
      { at: 'Sigue', offset: -.1, parts: [['MAÑANA,', 'ink'], ['OTRO DATO', 'red']] }
    ],
    keys: ['titanio', 'fuerte', 'calor', 'corroe', 'motores', 'debilita', 'carbono', 'corroería', 'bueno', 'tamaño', 'pesa', 'precio', 'varias', 'lentísimo', 'falta'],
    punch: ['titanio', 'fuerte', 'debilita', 'corroería', 'todo', 'pesa', 'precio', 'falta'],
    gestures: [
      { at: 'titanio', kind: 'palms' }, { at: 'motores', kind: 'point' }, { at: 'bueno', kind: 'stop' },
      { at: 'precio', kind: 'wow' }, { at: 'solo', kind: 'point' }, { at: 'Sigue', kind: 'palms' }
    ],
    moves: [
      { at: 'precio', offset: -.35, to: { x: 905, y: 1180, s: .72, pose: 'stand' } },
      { at: 'Sigue', offset: -.2, to: 'corner' }
    ],
    sfx: [
      { time: 0, sound: 'whoosh-soft', gain: -14 }, { time: .1, sound: 'metal-latch', gain: -16 }, { time: .35, sound: 'sparkle', gain: -20 },
      { at: 'todos', sound: 'tick', gain: -15 }, { at: 'titanio', offset: -.04, sound: 'pop', gain: -11 },
      { at: 'Es', offset: -.1, sound: 'whoosh-short', gain: -14 }, { at: 'fuerte', offset: .03, sound: 'metal-heavy', gain: -10 },
      { at: 'calor', sound: 'whoosh', gain: -15 }, { at: 'corroe', sound: 'splash', gain: -14 }, { at: 'corroe', offset: .4, sound: 'sparkle', gain: -16 },
      { at: 'Va', offset: -.1, sound: 'whoosh-short', gain: -14 }, { at: 'motores', sound: 'air-long', gain: -16 }, { at: 'motores', offset: .1, sound: 'metal-click', gain: -13 },
      { at: 'aluminio', sound: 'whoosh-soft', gain: -15 }, { at: 'debilita', sound: 'metal-hit', gain: -13 },
      { at: 'fibra', offset: -.1, sound: 'whoosh-short', gain: -14 }, { at: 'fibra', offset: .05, sound: 'metal-click', gain: -14 }, { at: 'fibra', offset: .17, sound: 'metal-click', gain: -14 }, { at: 'fibra', offset: .29, sound: 'metal-click', gain: -14 },
      { at: 'corroería', offset: -.3, sound: 'metal-click', gain: -14 }, { at: 'corroería', sound: 'bubble', gain: -13 }, { at: 'corroería', offset: .2, sound: 'error', gain: -15 },
      { at: 'Si', offset: -.15, sound: 'whoosh-drop', gain: -12 }, { at: 'bueno', sound: 'tick', gain: -15 }, { at: 'todo', sound: 'whoosh', gain: -15 }, { at: 'avión', sound: 'pop', gain: -11 },
      { at: 'igual', offset: -.1, sound: 'whoosh-short', gain: -15 }, { at: 'igual', offset: .2, sound: 'thud', gain: -13 }, { at: 'igual', offset: .4, sound: 'thud', gain: -14 },
      { at: 'tamaño', sound: 'tick2', gain: -15 }, { at: 'pesa', sound: 'metal-heavy', gain: -11 }, { at: '60', sound: 'pop2', gain: -13 },
      { at: 'precio', offset: -.05, sound: 'pop', gain: -9 }, { at: 'precio', offset: .1, sound: 'confirm', gain: -13 },
      { at: 'cuesta', sound: 'tick3', gain: -14 }, { at: 'varias', sound: 'tick3', gain: -14 }, { at: 'veces', sound: 'tick3', gain: -14 }, { at: 'veces', offset: .3, sound: 'sparkle', gain: -16 },
      { at: 'mecanizarlo', offset: -.1, sound: 'whoosh-short', gain: -14 }, { at: 'mecanizarlo', offset: .15, sound: 'rub1', gain: -15 }, { at: 'mecanizarlo', offset: .45, sound: 'rub3', gain: -15 },
      { at: 'lentísimo', sound: 'rub2', gain: -16 }, { at: 'lentísimo', offset: .3, sound: 'rub2', gain: -16 },
      { at: 'eso', offset: -.1, sound: 'whoosh', gain: -14 }, { at: 'solo', sound: 'tick2', gain: -14 }, { at: 'falta', sound: 'confirm2', gain: -12 },
      { at: 'Sigue', sound: 'sparkle', gain: -16 }
    ],
    tail: .7,
    scene
  };
};
