'use strict';
/* "¿Por qué el líquido hidráulico de muchos aviones es morado?" — phosphate-ester hydraulic fluid.
 * Relay: a fitting drips a purple drop into a puddle, "?" → mineral oil can ✗ → a phosphate ester
 * molecule builds → a drop on a hot pipe: a tiny flame that does not spread ✓ → a clear flask
 * is dyed red; red ≠ purple → wrong fluid poured into a red system ✗, the O-ring swells, drain
 * and flush → splash on skin and eyes → goggles + gloves ✓ → the purple drop gets its tag and
 * stops the finger before it touches. */
module.exports = ({ lib, words, tx }) => {
  const S = (q, n) => words.start(q, n), E = (q, n) => words.end(q, n);
  const { G, P, pts, circle, rect, lin, out, inn, io, back, clamp, mix, polar, drawPoly, arc, check, cross, star, burst, hash, r2, about, arrow } = lib;
  const { INK, RED, WHITE, GRAY, LIGHT, DARK, ORANGE, SKY } = lib;
  const PUR = '#7B3F9E', PUR_D = '#55286F', PUR_L = '#C7A5DD', METAL = '#E4DED5', CLEAR = '#EFEAE2';
  const L = Array.from({ length: 7 }, (_, i) => words.list.find(w => w.line === i).start);

  /* ---------- drawings ---------- */
  function drop(x, y, r, fill = PUR, w = 7) { // teardrop, round bottom centred at (x,y)
    const d = `M${r2(x)} ${r2(y - 1.95 * r)}C${r2(x + .3 * r)} ${r2(y - 1.35 * r)} ${r2(x + r)} ${r2(y - .8 * r)} ${r2(x + r)} ${r2(y)}A${r2(r)} ${r2(r)} 0 0 1 ${r2(x - r)} ${r2(y)}C${r2(x - r)} ${r2(y - .8 * r)} ${r2(x - .3 * r)} ${r2(y - 1.35 * r)} ${r2(x)} ${r2(y - 1.95 * r)}Z`;
    return `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>` + `<ellipse cx="${r2(x - .42 * r)}" cy="${r2(y - .15 * r)}" rx="${r2(.16 * r)}" ry="${r2(.32 * r)}" fill="#FFFFFF" opacity=".75"/>`;
  }
  const puddle = (x, y, rx, ry, fill = PUR) => `<ellipse cx="${r2(x)}" cy="${r2(y)}" rx="${r2(rx)}" ry="${r2(ry)}" fill="${fill}" stroke="${INK}" stroke-width="7"/><ellipse cx="${r2(x - rx * .35)}" cy="${r2(y - ry * .3)}" rx="${r2(rx * .22)}" ry="${r2(ry * .18)}" fill="#FFFFFF" opacity=".45"/>`;
  function pipeFitting(y) { // horizontal hydraulic line with a B-nut fitting at x=540
    let s = rect(20, y - 30, 1040, 60, METAL, INK, 8, 0) + P(`M20 ${y - 12}H1060`, WHITE, 6, 'none', 'opacity=".8"');
    s += rect(440, y - 56, 200, 112, WHITE, INK, 9, 8) + P(`M490 ${y - 50}V${y + 50}M590 ${y - 50}V${y + 50}`, INK, 5);
    return s;
  }
  function oilCan() { // classic oil can, origin = bottom centre
    let s = `<path d="M-120 0L-120 -200Q-120 -230 -90 -236L90 -236Q120 -230 120 -200L120 0Z" fill="${WHITE}" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>`;
    s += P('M60 -236L230 -330', INK, 26) + P('M60 -236L230 -330', METAL, 12);
    s += rect(-40, -262, 80, 30, METAL, INK, 7, 6) + P('M-120 -60H120M-120 -170H120', INK, 5);
    s += drop(236, -260, 18, RED, 5);
    return s;
  }
  function molecule(t, t0, t1, glow) { // phosphate ester: P, four O, three R chains
    const C = [540, 770], O = [[540, 585], [360, 820], [720, 820], [540, 960]];
    const k = i => clamp(lin(t, mix(t0, t1, i / 6), mix(t0, t1, i / 6) + .3));
    let s = '';
    // bonds
    O.forEach(([x, y], i) => { const p = k(i + 1); if (p > 0) { if (i === 0) s += drawPoly([[C[0] - 16, C[1] - 70], [x - 16, y + 50]], p, INK, 12) + drawPoly([[C[0] + 16, C[1] - 70], [x + 16, y + 50]], p, INK, 12); else s += drawPoly([C, [x, y]], p, INK, 12); } });
    // R chains (zigzags)
    const chains = [[[360, 820], [250, 760], [160, 820], [90, 760]], [[720, 820], [830, 760], [920, 820], [990, 760]], [[540, 960], [640, 1030], [560, 1110], [660, 1170]]];
    chains.forEach((c, i) => { const p = k(5 + i * .4); if (p > 0) s += drawPoly(c, p, GRAY, 12); });
    O.forEach(([x, y], i) => { const p = back(k(i + 1)); if (p > 0) s += G(circle(0, 0, 56, WHITE, PUR, 10) + tx('O', 'title', 64, PUR, 0, 23, 'middle'), { x, y, s: Math.max(.01, p) }); });
    const pp = back(k(0));
    if (pp > 0) s += G(circle(0, 0, 82, PUR, glow > 0 ? RED : INK, 9 + 5 * glow) + tx('P', 'title', 92, WHITE, 0, 33, 'middle'), { x: C[0], y: C[1], s: Math.max(.01, pp) * (1 + .05 * glow * Math.sin(t * 8)) });
    return s;
  }
  function flame(x, y, h, t, k) {
    const f = 1 + .14 * Math.sin(t * 17 + k * 2.1) + .07 * Math.sin(t * 31 + k), H = h * f, w = h * .42, sw = 8 * Math.sin(t * 9 + k);
    return `<path d="M${r2(x - w)} ${y}Q${r2(x - w * 1.1)} ${r2(y - H * .55)} ${r2(x + sw)} ${r2(y - H)}Q${r2(x + w * 1.1)} ${r2(y - H * .5)} ${r2(x + w)} ${y}Z" fill="${ORANGE}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M${r2(x - w * .5)} ${y}Q${r2(x - w * .5)} ${r2(y - H * .4)} ${r2(x + sw * .6)} ${r2(y - H * .6)}Q${r2(x + w * .55)} ${r2(y - H * .35)} ${r2(x + w * .5)} ${y}Z" fill="${RED}"/>`;
  }
  function flask(fill, level = -40, { swirl = 0, t = 0 } = {}) { // Erlenmeyer flask, origin at body centre
    const ex = y => 45 + 125 * (y + 160) / 280;
    let s = '';
    const liq = [[-ex(level), level], [ex(level), level], [170, 112], [150, 128], [-150, 128], [-170, 112]];
    s += P(pts(liq) + 'Z', 'none', 0, fill);
    if (swirl > 0 && swirl < 1) for (let i = 0; i < 3; i++) { const r = 30 + 70 * swirl + i * 26; s += P(pts(arc(0, level + 70, r, 200 + i * 60 + t * 200, 330 + i * 60 + t * 200, 20)), RED, 7, 'none', `opacity="${r2((1 - swirl) * .9)}"`); }
    s += `<path d="M-45 -260L-45 -160L-170 112Q-176 128 -150 128L150 128Q176 128 170 112L45 -160L45 -260" fill="none" stroke="${INK}" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/>`;
    s += P('M-62 -262H62', INK, 10) + P('M-120 40L-90 -40', '#FFFFFF', 8, 'none', 'opacity=".7"');
    return s;
  }
  function tag(text, w = 230) { // small label plate
    return rect(-w / 2, -40, w, 80, WHITE, INK, 7, 10) + tx(text, 'title', 50, INK, 0, 18, 'middle');
  }
  function notEqual(p) {
    return drawPoly([[-70, -28], [70, -28]], clamp(p * 3), INK, 18) + drawPoly([[-70, 28], [70, 28]], clamp(p * 3 - 1), INK, 18) + drawPoly([[40, -80], [-40, 80]], clamp(p * 3 - 2), RED, 18);
  }
  function tank(level, fill, mixU = 0, t = 0) { // hydraulic reservoir; inside x 180..580, y 530..970
    let s = rect(170, 520, 420, 460, WHITE, INK, 10, 26);
    const yL = mix(960, 560, clamp(level));
    if (level > 0.005) {
      s += `<defs><clipPath id="tk"><rect x="176" y="526" width="408" height="448" rx="22"/></clipPath></defs><g clip-path="url(#tk)">`;
      s += `<rect x="176" y="${r2(yL)}" width="408" height="${r2(980 - yL)}" fill="${fill}"/>`;
      if (mixU > 0) for (let i = 0; i < 4; i++) { const cx = 260 + i * 90, cy = yL + 90 + 60 * Math.sin(i * 2 + t * 3); s += P(pts(arc(cx, cy, 34 + 20 * mixU, t * 160 + i * 90, t * 160 + i * 90 + 220, 18)), PUR, 14, 'none', `opacity="${r2(mixU)}"`); }
      s += P(`M176 ${r2(yL)}H584`, INK, 6) + '</g>';
    }
    s += rect(430, 496, 90, 34, METAL, INK, 8, 6); // filler neck
    s += rect(590, 870, 90, 60, METAL, INK, 8, 4); // outlet fitting
    return s;
  }
  function purpleCan() { // fluid can, origin = centre
    return rect(-90, -120, 180, 240, WHITE, INK, 9, 14) + rect(-90, -40, 180, 80, PUR, INK, 7, 0) + P('M-60 -120L-60 -150L20 -150L20 -120', INK, 8) + rect(60, -150, 50, 40, METAL, INK, 7, 6);
  }
  function oring(r, damage, t) { // O-ring section in its groove (magnifier content, local coords)
    let s = rect(-190, -190, 380, 120, METAL, INK, 8, 0) + rect(-190, 70, 380, 120, METAL, INK, 8, 0);
    s += rect(-70, -70, 140, 140, '#D9D3CA', INK, 6, 0);
    let h = ''; for (let x = -200; x < 200; x += 22) h += `M${x} -70L${x + 40} -190M${x} 190L${x + 40} 70`; s += P(h, GRAY, 3);
    const n = 40, ps = Array.from({ length: n + 1 }, (_, i) => { const a = i / n * Math.PI * 2, wob = damage * 7 * Math.sin(a * 6 + t * 4); return [Math.cos(a) * (r + wob), Math.sin(a) * (r + wob)]; });
    s += P(pts(ps) + 'Z', INK, 7, damage > .1 ? '#2D2A27' : DARK);
    if (damage > .4) s += drawPoly([[-r * .5, -r * .2], [-r * .1, r * .1], [-r * .3, r * .5]], clamp((damage - .4) * 2), RED, 6) + drawPoly([[r * .4, -r * .5], [r * .15, -r * .1], [r * .45, r * .25]], clamp((damage - .5) * 2), RED, 6);
    return s;
  }
  function goggles() { // local: centred between the eyes
    return P('M-120 0H120', INK, 12) + rect(-82, -34, 76, 64, SKY, INK, 9, 22) + rect(6, -34, 76, 64, SKY, INK, 9, 22) + P('M-6 -6H6', INK, 9) + P('M-60 -20L-44 -4M28 -20L44 -4', '#FFFFFF', 6);
  }
  const glove = () => circle(0, 0, 30, ORANGE, INK, 7) + P('M-10 -26L-14 -44M8 -28L8 -46', INK, 9);
  function pointHand(extend) { // hand from the right with the index finger pointing left (origin = fingertip)
    const parts = [[[520, 60], [250, 40], 120], [[120, 0], [220, 20], 140], [[0, 0], [120, 0], 44], [[130, 58], [210, 70], 48]];
    let s = ''; for (const [a, b, w] of parts) s += P(pts([a, b]), INK, w + 16); for (const [a, b, w] of parts) s += P(pts([a, b]), WHITE, w);
    return s + P('M28 -12Q18 0 28 12', LIGHT, 5);
  }
  const label = (text, x, y, p, c = INK, size = 64) => p > 0 ? G(tx(text, 'title', size, c, 0, 0, 'middle'), { x, y, s: Math.max(.01, back(p)) }) : '';
  const qmark = (x, y, p, t, t0, size = 280) => p > 0 ? G(tx('?', 'title', size, RED, 0, size * .34, 'middle'), { x, y, s: Math.max(.01, back(p)) * (1 + .04 * Math.sin((t - t0) * 9)), r: 6 * Math.sin((t - t0) * 5) }) : '';
  const slideX = (t, a, b) => 1100 * (1 - out(lin(t, a, a + .35))) - 1100 * inn(lin(t, b - .3, b));
  const sparkles = (t, t0, list) => list.map(([x, y, d, r]) => { const k = lin(t, t0 + d, t0 + d + .3); return k > 0 ? star(x, y, (r || 30) * back(k) * (1 + .22 * Math.sin((t - t0 - d) * 7)), 1) : ''; }).join('');
  function warn(p) { // warning triangle with "!"
    return G(P('M0 -120L112 80L-112 80Z', INK, 12, '#FFD23F') + tx('!', 'title', 150, INK, 0, 62, 'middle'), { s: Math.max(.01, back(p)) });
  }

  /* ---------- scene ---------- */
  function scene(t) {
    let s = '';
    // ===== 1. a fitting drips purple into a puddle; "?" =====
    const b1 = L[1] - .05;
    if (t < b1 + .02) {
      const ex = -1100 * inn(lin(t, b1 - .3, b1));
      let w = pipeFitting(440);
      const tf = S('hidráulico') - .1, fall = inn(lin(t, tf, tf + .45)), hit = tf + .45;
      const pr = mix(270, 360, out(lin(t, hit, hit + .4))) * (1 + .04 * Math.sin(Math.max(0, t - hit) * 10) * (1 - lin(t, hit + .4, hit + 1)));
      w += puddle(540, 1080, pr, pr * .2);
      if (fall < 1) { const r = 86; w += drop(540, mix(496 + 1.95 * r - r * .9, 1050, fall), r * mix(1, .9, fall)); }
      w += burst(540, 1060, hit, t, { n: 9, r0: 50, r1: 170, c: PUR, w: 10, dur: .5 });
      const g2 = out(lin(t, hit + .15, S('morado') - .1));
      if (g2 > 0) w += drop(540, 496 + 1.95 * 86 * g2 - 86 * .9 * g2 + 6, 86 * g2 + .01);
      const ring = lin(t, S('morado') - .05, S('morado') + .5);
      if (ring > 0 && ring < 1) w += `<ellipse cx="540" cy="1080" rx="${r2(330 + 120 * ring)}" ry="${r2(66 + 24 * ring)}" fill="none" stroke="${PUR}" stroke-width="8" opacity="${r2(1 - ring)}"/>`;
      w += qmark(860, 700, lin(t, S('morado') - .05, S('morado') + .2), t, S('morado'));
      s += G(w, { x: ex });
    }
    // ===== 2. not mineral oil: a phosphate ester =====
    const a2 = L[1] - .1, b2 = L[2] - .05;
    if (t > a2 && t < b2 + .02) {
      const ex = -1100 * inn(lin(t, b2 - .3, b2));
      const cin = out(lin(t, a2, a2 + .35)), park = io(lin(t, S('un') - .35, S('un') + .1));
      let can = oilCan();
      const xc = lin(t, S('mineral') - .05, S('mineral') + .25);
      if (xc > 0) can += cross(40, -150, 360, xc);
      let w = G(can, { x: mix(mix(1500, 520, cin), 170, park), y: mix(1000, 470, park), s: mix(1.3, .48, park) });
      w += about(molecule(t, S('éster') - .2, E('fosfato') + .1, lin(t, S('fosfato') - .05, S('fosfato') + .2)), 540, 800, { s: 1.18 });
      s += G(w, { x: ex });
    }
    // ===== 3. hard to ignite, the flame does not spread =====
    const a3 = L[2] - .1, b3 = L[3] - .05;
    if (t > a3 && t < b3 + .02) {
      const sx = slideX(t, a3, b3);
      let w = rect(60, 880, 960, 120, DARK, INK, 9, 60); // hot pipe
      for (let i = 0; i < 6; i++) { const x = 150 + i * 150, ph = t * 2 + i; w += P(`M${x} 860Q${x + 18} ${830 + 6 * Math.sin(ph)} ${x} 800Q${x - 18} ${770} ${x} 740`, ORANGE, 7, 'none', `opacity="${r2(.5 + .3 * Math.sin(ph * 2))}"`); }
      w += P('M110 910H970', ORANGE, 8, 'none', 'opacity=".8"');
      const tf = S('cuesta') - .45, fall = inn(lin(t, tf, tf + .4));
      if (fall < 1) w += drop(540, mix(420, 860, fall), 44);
      const hit = tf + .4;
      const sp = lin(t, hit, hit + .25);
      if (sp > 0) w += `<ellipse cx="540" cy="874" rx="${r2(80 * out(sp))}" ry="12" fill="${PUR}" stroke="${INK}" stroke-width="5"/>`;
      // smoke puff
      const sm = lin(t, hit, hit + 1.2);
      if (sm > 0 && sm < 1) for (let i = 0; i < 3; i++) w += circle(520 + i * 24, 840 - 160 * sm - i * 30, 26 + 30 * sm, '#CFC9C0', 'none', 0).replace('/>', ` opacity="${r2((1 - sm) * .8)}"/>`);
      const fl = lin(t, S('arder') - .1, S('arder') + .2);
      if (fl > 0) w += flame(540, 872, 90 * out(fl), t, 1);
      const wall = lin(t, S('propaga') - .1, S('propaga') + .25);
      if (wall > 0) {
        for (const side of [-1, 1]) {
          w += drawPoly([[540 + side * 170, 640], [540 + side * 170, 860]], wall, RED, 10, 'stroke-dasharray="20 14"');
          w += arrow(540 + side * 70, 780, 540 + side * 150, 780, wall, RED, 9) + G(P('M0 -40V40', RED, 16), { x: 540 + side * 170, y: 780, o: clamp(wall * 2 - 1) });
        }
      }
      const ck = lin(t, S('llamas') - .05, S('llamas') + .25);
      if (ck > 0) w += check(860, 520, 180, ck);
      s += G(w, { x: sx });
    }
    // ===== 4. mineral oil is dyed red; red ≠ purple =====
    const a4 = L[3] - .1, b4 = L[4] - .05;
    if (t > a4 && t < b4 + .02) {
      const sx = slideX(t, a4, b4);
      const td = S('tiñe') - .35, dfall = inn(lin(t, td, td + .35)), sw = lin(t, td + .35, S('rojo') + .3);
      const split = io(lin(t, S('así') - .25, S('así') + .2));
      let f1 = flask(mixHex(CLEAR, RED, sw), -40, { swirl: sw, t });
      if (dfall < 1 && t > td - .4) f1 += rect(-14, -470, 28, 90, WHITE, INK, 6, 6) + G(drop(0, mix(-360, -40, dfall), 18, RED, 5), {});
      f1 += G(tag('MINERAL', 250), { y: 220, o: lin(t, S('mineral', 2) - .1, S('mineral', 2) + .2) });
      let w = G(f1, { x: mix(540, 290, split), y: 780, s: mix(1.15, .95, split) });
      if (split > 0) {
        let f2 = flask(PUR, -40) + G(tag('FOSFATO', 250), { y: 220 });
        w += G(f2, { x: 790 + 600 * (1 - split), y: 780, s: .95 });
      }
      const ne = lin(t, S('confunden') - .1, S('confunden') + .35);
      if (ne > 0) w += G(notEqual(ne), { x: 540, y: 820 });
      s += G(w, { x: sx });
    }
    // ===== 5. wrong fluid: the seals swell → drain and flush =====
    const a5 = L[4] - .1, b5 = L[5] - .05;
    if (t > a5 && t < b5 + .02) {
      const sx = slideX(t, a5, b5);
      const pour = lin(t, S('fluido') - .1, S('equivocado') + .1) * (1 - lin(t, S('dañan') - .1, S('dañan') + .2));
      const mixU = lin(t, S('equivocado'), S('dañan') + .2);
      const drain = io(lin(t, S('drenar') - .1, S('lavar') - .1)), flush = lin(t, S('lavar') - .1, S('lavar') + .45);
      const level = drain < 1 ? mix(.72, 0, drain) : mix(0, .6, out(flush));
      const fill = drain < 1 ? mixHex('#D9534A', '#9A4C84', mixU * .6) : '#D9534A'; // refilled with the right (red) fluid
      let w = tank(level, fill, drain < 1 ? mixU * (1 - drain) : 0, t);
      // the purple can tilts and pours
      const cin = out(lin(t, a5, S('fluido') + .1)), cout = inn(lin(t, S('dañan') - .05, S('dañan') + .3));
      if (cout < 1) {
        const ang = mix(0, -62, io(clamp(pour * 1.5)));
        w += G(G(purpleCan(), { r: ang }), { x: mix(1300, 720, cin) + 500 * cout, y: 400 });
        if (pour > .3) { const sx0 = 720 - 120, sy0 = 400 - 40; w += P(`M${sx0} ${sy0}Q${sx0 - 60} ${sy0 + 40} ${475} 540`, PUR, 22) ; }
        const xw = lin(t, S('equivocado') - .05, S('equivocado') + .25);
        if (xw > 0) w += cross(900, 340, 150, xw);
      }
      // magnifier on the outlet seal
      const mg = lin(t, S('dañan') - .15, S('dañan') + .2) * (1 - lin(t, S('drenar') - .3, S('drenar') - .05));
      if (mg > 0) {
        const dmg = io(lin(t, S('dañan'), S('sellos') + .3));
        let inner = oring(44 + 18 * dmg, dmg, t);
        const dp = lin(t, S('sellos') + .1, S('sellos') + .6);
        if (dp > 0) inner += drop(60, 60 + 120 * dp, 14, '#9A4C84', 4);
        w += lib.magnifier(840, 760, 170, inner, mg, [680, 900]);
      }
      // drain valve, stream into a bucket
      const dv = lin(t, S('drenar') - .2, S('drenar') + .1);
      if (dv > 0) {
        let d = rect(360, 980, 40, 50, METAL, INK, 7, 4) + G(rect(-50, -12, 100, 24, RED, INK, 6, 8), { x: 380, y: 1005, r: 90 * io(dv) });
        if (drain > 0 && drain < 1) d += P('M380 1030Q384 1080 380 1100', '#9A4C84', 18);
        d += `<path d="M300 1090L460 1090L445 1185L315 1185Z" fill="${METAL}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>`;
        w += G(d, { o: clamp(dv * 2) });
      }
      if (flush > 0) { w += P(pts(arc(380, 790, 110, t * 220, t * 220 + 250, 26)), WHITE, 12) + arrow(...polar(380, 790, 110, t * 220 + 240), ...polar(380, 790, 110, t * 220 + 252), 1, WHITE, 12); w += sparkles(t, S('lavar') + .2, [[250, 640, 0, 26], [520, 700, .12, 22], [300, 900, .24, 24]]); }
      const ckl = lin(t, E('lavar') - .05, E('lavar') + .25);
      if (ckl > 0) w += check(840, 640, 180, ckl);
      s += G(w, { x: sx });
    }
    // ===== 6. skin and eyes → goggles and gloves =====
    const a6 = L[5] - .1, b6 = L[6] - .05;
    if (t > a6 && t < b6 + .02) {
      const sx = slideX(t, a6, b6);
      const X = 400, FY = 1160, SC = 1.55, hipY = FY - 158 * SC;
      const gog = back(lin(t, S('Gafas') - .1, S('Gafas') + .2)), glv = back(lin(t, S('guantes') - .1, S('guantes') + .2));
      const eyeHit = lin(t, S('ojos') - .1, S('ojos') + .1) * (1 - lin(t, S('Gafas') - .1, S('Gafas') + .05));
      const hand = [628, 800];
      const a = lib.actor({ x: X, feetY: FY, s: SC, hand, look: .6, mouth: eyeHit > 0 ? 'o' : gog > .5 ? 'smile' : 'flat' });
      let w = '';
      // the leaking fitting he is working on
      w += rect(700, 770, 340, 56, METAL, INK, 8, 0) + rect(650, 752, 90, 92, WHITE, INK, 8, 8);
      w += a.svg;
      const hy = hipY + (-195 - 8) * SC, ex1 = X + (-22 + 7.2) * SC, ex2 = X + (22 + 7.2) * SC;
      // splash onto the hand (skin)
      const sk = lin(t, S('irrita') - .25, S('irrita') + .1);
      if (sk > 0) { for (let i = 0; i < 4; i++) { const p = clamp(sk * 1.5 - i * .15); if (p > 0 && p < 1) w += circle(mix(660, hand[0] + 10 - i * 12, p), mix(790, hand[1] - 6 + i * 8, p), 11, PUR, INK, 4); } }
      const irr = lin(t, S('piel') - .1, S('piel') + .2) * (1 - lin(t, S('guantes') - .1, S('guantes') + .05));
      if (irr > 0) for (let i = 0; i < 5; i++) { const ang = 200 + i * 36, p0 = polar(hand[0], hand[1], 36, ang), p1 = polar(hand[0], hand[1], 36 + 26 * irr, ang); w += P(pts([p0, p1]), RED, 7); }
      if (sk > 0 && irr > 0) w += circle(hand[0] + 6, hand[1] - 4, 15, PUR, INK, 4);
      // spray to the eyes
      const sp = lin(t, S('en', 1) - .05, S('ojos') - .05);
      if (sp > 0 && sp < 1) for (let i = 0; i < 4; i++) { const p = clamp(sp * 1.4 - i * .12); w += circle(mix(670, ex2 + 10, p), mix(780, hy + 4, p) - 60 * Math.sin(p * Math.PI), 10, PUR, INK, 4); }
      if (eyeHit > 0) {
        w += circle(ex1, hy, 15, WHITE, 'none', 0) + circle(ex2, hy, 15, WHITE, 'none', 0);
        w += P(`M${ex1 - 12} ${hy - 10}L${ex1 + 8} ${hy}L${ex1 - 12} ${hy + 10}M${ex2 + 12} ${hy - 10}L${ex2 - 8} ${hy}L${ex2 + 12} ${hy + 10}`, INK, 6);
        for (let i = 0; i < 4; i++) { const ang = -60 + i * 40, p0 = polar(X + 7 * SC, hy - 10, 118, ang - 30), p1 = polar(X + 7 * SC, hy - 10, 118 + 40 * eyeHit, ang - 30); w += P(pts([p0, p1]), RED, 8); }
      }
      if (gog > 0) w += G(goggles(), { x: (ex1 + ex2) / 2, y: hy - 2, s: Math.max(.01, gog) * 1.25 });
      if (glv > 0) { w += G(glove(), { x: a.hand[0], y: a.hand[1], s: Math.max(.01, glv) * 1.2 }); w += G(glove(), { x: X + 49.2 * SC, y: hipY + 44.4 * SC, s: Math.max(.01, glv) * 1.2 }); }
      const ck = lin(t, E('guantes') - .05, E('guantes') + .25);
      if (ck > 0) w += check(840, 520, 170, ck);
      const wn = lin(t, S('cuidado') - .1, S('cuidado') + .15) * (1 - lin(t, S('irrita') - .2, S('irrita')));
      if (wn > 0) w += G(warn(wn), { x: 820, y: 520 });
      s += G(w, { x: sx });
    }
    // ===== 7. the purple warns you what it is, before you touch it =====
    const a7 = L[6] - .1;
    if (t > a7) {
      const sx = 1100 * (1 - out(lin(t, a7, a7 + .35)));
      let w = puddle(540, 1080, 300, 60);
      w += drop(540, 860, 120);
      const tg = back(lin(t, S('fluido', 2) - .1, S('fluido', 2) + .2));
      if (tg > 0) w += G(P('M0 -60L0 0', INK, 6) + G(tag('FOSFATO', 260), { y: -100 }), { x: 540, y: 520, s: Math.max(.01, tg) });
      const wv = lin(t, S('avisa') - .1, S('avisa') + .2);
      if (wv > 0) w += G(warn(wv), { x: 230, y: 520, s: .8 }) + burst(540, 760, S('avisa'), t, { n: 10, r0: 160, r1: 230, c: PUR, w: 9, dur: .5 });
      const hin = out(lin(t, S('antes') - .2, S('lo') - .05)), hb = io(lin(t, S('toques') + .25, S('toques') + .7));
      if (hin > 0) w += G(pointHand(1), { x: mix(1200, 700, hin) + 300 * hb, y: 790 });
      const stop = lin(t, S('toques') - .1, S('toques') + .15);
      if (stop > 0) w += drawPoly([[672, 700], [672, 880]], stop, RED, 14) + burst(672, 790, S('toques') - .05, t, { n: 8, r0: 30, r1: 90, w: 7 });
      const sh = lin(t, S('toques') + .3, S('toques') + 1);
      if (sh > 0 && sh < 1) w += `<defs><clipPath id="dclip"><path d="M540 626C576 707 660 764 660 860A120 120 0 0 1 420 860C420 764 504 707 540 626Z"/></clipPath></defs><g clip-path="url(#dclip)"><path d="M${r2(mix(300, 760, sh))} 1000L${r2(mix(300, 760, sh) + 50)} 1000L${r2(mix(300, 760, sh) + 170)} 600L${r2(mix(300, 760, sh) + 120)} 600Z" fill="#FFFFFF" opacity=".7"/></g>`;
      w += sparkles(t, S('toques') + .35, [[330, 700, 0, 28], [760, 640, .12, 24], [800, 1000, .24, 26]]);
      s += G(w, { x: sx });
    }
    return s;
  }
  function mixHex(a, b, u) {
    const pa = [1, 3, 5].map(i => parseInt(a.substr(i, 2), 16)), pb = [1, 3, 5].map(i => parseInt(b.substr(i, 2), 16));
    return '#' + pa.map((v, i) => Math.round(mix(v, pb[i], clamp(u))).toString(16).padStart(2, '0')).join('');
  }

  return {
    titles: [
      { time: 0, parts: [['¿POR QUÉ', 'ink'], ['MORADO?', 'red']] },
      { at: 'Resiste', offset: -.1, parts: [['RESISTE', 'ink'], ['EL FUEGO', 'red']] },
      { at: 30, offset: -.1, parts: [['CADA UNO,', 'ink'], ['SU COLOR', 'red']] },
      { at: 'Con', offset: -.1, parts: [['NO SE', 'ink'], ['MEZCLAN', 'red']] },
      { at: 'cuidado', offset: -.35, parts: [['PROTÉGETE', 'red']] },
      { at: 'Ese', offset: -.1, parts: [['EL COLOR', 'ink'], ['AVISA', 'red']] }
    ],
    keys: ['morado', 'mineral', 'fosfato', 'fuego', 'propaga', 'rojo', 'confunden', 'equivocado', 'sellos', 'drenar', 'piel', 'ojos', 'Gafas', 'avisa', 'toques'],
    punch: ['morado', 'fosfato', 'arder', 'rojo', 'sellos', 'ojos', 'Gafas', 'toques'],
    gestures: [{ at: 'morado', kind: 'palms' }, { at: 'fosfato', kind: 'point' }, { at: 'confunden', kind: 'present' }, { at: 'drenar', kind: 'point' }, { at: 'cuidado', kind: 'stop' }, { at: 'toques', kind: 'stop' }],
    sfx: [
      { time: 0, sound: 'bubble', gain: -16 },
      { at: 'hidráulico', offset: .3, sound: 'splash', gain: -13 },
      { at: 'morado', offset: -.03, sound: 'pop', gain: -11 },
      { at: 'Porque', offset: -.1, sound: 'whoosh', gain: -14 }, { at: 'mineral', sound: 'error', gain: -14 },
      { at: 'un', offset: -.3, sound: 'whoosh-short', gain: -15 }, { at: 'éster', offset: -.2, sound: 'pop2', gain: -14 }, { at: 'éster', offset: .15, sound: 'tick', gain: -15 }, { at: 'fosfato', sound: 'tick2', gain: -14 }, { at: 'fosfato', offset: .3, sound: 'sparkle', gain: -15 },
      { at: 'Resiste', offset: -.1, sound: 'whoosh-soft', gain: -14 }, { at: 'cuesta', offset: -.05, sound: 'splash', gain: -15 }, { at: 'arder', sound: 'air-short', gain: -14 },
      { at: 'propaga', sound: 'tick3', gain: -14 }, { at: 'llamas', sound: 'confirm', gain: -13 },
      { at: 30, offset: -.1, sound: 'whoosh-soft', gain: -14 }, { at: 'tiñe', offset: -.05, sound: 'bubble', gain: -12 }, { at: 'así', offset: -.2, sound: 'whoosh-short', gain: -15 }, { at: 'confunden', sound: 'pop', gain: -12 },
      { at: 'Con', offset: -.1, sound: 'whoosh', gain: -14 }, { at: 'equivocado', offset: -.3, sound: 'splash', gain: -15 }, { at: 'equivocado', sound: 'error', gain: -14 },
      { at: 'dañan', sound: 'pop2', gain: -14 }, { at: 'sellos', offset: .2, sound: 'crack', gain: -16 }, { at: 'drenar', offset: -.15, sound: 'switch', gain: -13 }, { at: 'drenar', offset: .1, sound: 'air-long', gain: -18 }, { at: 'lavar', sound: 'bubble', gain: -13 }, { at: 'lavar', offset: .3, sound: 'sparkle', gain: -15 },
      { at: 'cuidado', offset: -.1, sound: 'whoosh-short', gain: -14 }, { at: 'irrita', offset: -.2, sound: 'splash', gain: -15 }, { at: 'piel', sound: 'hit', gain: -16 }, { at: 'ojos', offset: -.1, sound: 'error', gain: -14 },
      { at: 'Gafas', sound: 'pop', gain: -12 }, { at: 'guantes', sound: 'pop2', gain: -12 }, { at: 'guantes', offset: .35, sound: 'confirm2', gain: -13 },
      { at: 'Ese', offset: -.1, sound: 'whoosh', gain: -14 }, { at: 'avisa', sound: 'tick2', gain: -13 }, { at: 'fluido', n: 2, sound: 'pop2', gain: -14 }, { at: 'toques', sound: 'hit', gain: -13 }, { at: 'toques', offset: .35, sound: 'sparkle', gain: -13 }
    ],
    tail: .7,
    scene
  };
};
