'use strict';
/* "Esta tuerca esconde un anillo de nailon. ¿Para qué?" — nylon-insert self-locking nut.
 * Relay: the nut (outside) → cut in half: the nylon ring, "?" → no thread, narrower than the
 * bolt (ghost bolt) → the bolt screws up through it and prints its thread in the nylon →
 * zoom: the nylon presses the thread, friction → bolted joint shakes, the torque stripe stays ✓
 * → top view: the ring wears, the nut spins with two fingers ✗ → rotating link ✗ / heat ✗ →
 * doubt? new nut + the aircraft manual. */
module.exports = ({ lib, words, tx }) => {
  const S = (q, n) => words.start(q, n), E = (q, n) => words.end(q, n);
  const { G, P, pts, circle, rect, lin, out, inn, io, back, clamp, mix, polar, drawPoly, arc, check, cross, star, burst, hash, r2, about, arrow } = lib;
  const { INK, RED, WHITE, GRAY, LIGHT, DARK, ORANGE } = lib;
  const METAL = '#E4DED5', NYLON = '#F6F0E2', WORN = '#CFC7BB';
  const L = Array.from({ length: 8 }, (_, i) => words.list.find(w => w.line === i).start);
  const END = words.last;

  /* ---------- geometry (nut-local: origin = centre of the nut's bottom face, y up is negative) ---------- */
  const PITCH = 28, RR = 72, RC = 90, R_IN = 62, R_CAV = 180;
  const RING_T = -236, RING_B = -172;
  const tri = y => { const u = (((y / PITCH) % 1) + 1) % 1; return 1 - Math.abs(2 * u - 1); };
  const prof = y => RR + (RC - RR) * tri(y);               // thread profile (bolt and nut share it: they mesh)
  const grid = (a, b, st = PITCH / 8) => { const ys = []; for (let y = Math.ceil(a / st) * st; y <= b; y += st) ys.push(y); return ys; };

  function nutHalfPoly(side) {
    const ps = [[230, 0], [230, -170], [200, -170], [200, -234], [196, -246], [184, -250], [110, -250], [110, RING_T], [R_CAV, RING_T], [R_CAV, RING_B], [prof(-170), RING_B]];
    for (const y of grid(-170, 0)) ps.push([prof(y), y]);
    return ps.map(([x, y]) => [side * x, y]);
  }
  // Nut cut in half. tip = bolt tip (local y) or null; mark = show the printed thread in red; glow 0..1; melt 0..1
  function nutSection({ tip = null, glow = 0, melt = 0, ringFill = NYLON } = {}) {
    let s = '';
    for (const side of [-1, 1]) {
      const poly = nutHalfPoly(side), id = 'ns' + (side > 0 ? 'r' : 'l') + Math.round(melt * 10);
      s += `<defs><clipPath id="${id}"><path d="${pts(poly)}Z"/></clipPath></defs>` + P(pts(poly) + 'Z', INK, 7, METAL);
      let h = ''; for (let x = -480; x < 300; x += 20) h += `M${x} 10L${x + 260} -270`;
      s += `<g clip-path="url(#${id})">${P(h, GRAY, 2.5)}</g>`;
    }
    for (const side of [-1, 1]) {
      const inner = [];
      for (const y of grid(RING_T, RING_B, 3.5)) {
        let r = tip != null && y >= tip ? Math.max(R_IN, prof(y)) : R_IN;
        const sag = melt * 30 * Math.pow((y - RING_T) / (RING_B - RING_T), 2);
        inner.push([side * (r - melt * 10), y + sag]);
      }
      const poly = [...inner, [side * R_CAV, RING_B + melt * 6], [side * R_CAV, RING_T]];
      s += P(pts(poly) + 'Z', glow > 0 ? RED : INK, 5 + 5 * glow, ringFill);
      if (tip != null && tip < RING_B) { const m = inner.filter(p => p[1] >= tip + 1); if (m.length > 1) s += P(pts(m), RED, 5); }
    }
    return s;
  }
  function boreFill() { // what you see through the hole of the cut nut
    let far = ''; for (let y = -160; y < 0; y += PITCH) far += `M-80 ${y + 10}L80 ${y - 6}`;
    return rect(-92, -250, 184, 250, '#DCD5CA', 'none', 0, 0) + P(far, '#C4BCB0', 4);
  }
  function boltOutline(tip, bottom) { // bolt seen whole inside the section, from the tip down
    const right = [];
    for (const y of grid(tip, bottom, 3.5)) right.push([Math.min(prof(y), 50 + (y - tip) * 1.1), y]);
    const left = right.map(([x, y]) => [-x, y]).reverse();
    return [[-50, tip], [50, tip], ...right, ...left];
  }
  function boltInSection(tip, bottom = 320) {
    let s = P(pts(boltOutline(tip, bottom)) + 'Z', INK, 6, WHITE);
    let h = ''; for (const y of grid(tip + 10, bottom, PITCH)) h += `M-66 ${y + 8}L66 ${y - 8}`;
    return s + P(h, LIGHT, 3.5);
  }
  // Nut from the outside (side view), same local frame.
  function nutOutside({ shine = -1, glow = 0, xray = 0 } = {}) {
    let s = rect(-230, -170, 460, 170, WHITE, INK, 8, 6) + P('M-118 -164V-6M118 -164V-6', INK, 5);
    s += `<path d="M-200 -170L-200 -234Q-200 -250 -184 -250L184 -250Q200 -250 200 -234L200 -170Z" fill="${METAL}" stroke="${glow > 0 ? RED : INK}" stroke-width="${8 + 4 * glow}" stroke-linejoin="round"/>`;
    s += P('M-196 -238H196', GRAY, 3);
    if (xray > 0) s += `<rect x="-180" y="${RING_T}" width="360" height="${RING_B - RING_T}" rx="8" fill="${RED}" fill-opacity="${r2(.18 * xray)}" stroke="${RED}" stroke-width="6" stroke-dasharray="16 10" opacity="${r2(xray)}"/>`;
    if (shine >= 0 && shine <= 1) {
      const x = mix(-420, 420, shine);
      s += `<defs><clipPath id="nshine"><path d="M-230 0L-230 -170L-200 -170L-200 -250L200 -250L200 -170L230 -170L230 0Z"/></clipPath></defs><g clip-path="url(#nshine)"><path d="M${x} 20L${x + 60} 20L${x + 170} -270L${x + 110} -270Z" fill="#FFFFFF" opacity=".9"/></g>`;
    }
    return s;
  }
  function boltOutside(tip, bottom, hw = 90) { // external bolt between tip and bottom (thread lines)
    let s = `<path d="M${-hw} ${bottom}L${-hw} ${tip + 16}L${-hw + 16} ${tip}L${hw - 16} ${tip}L${hw} ${tip + 16}L${hw} ${bottom}Z" fill="${WHITE}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`;
    let h = ''; for (let y = tip + 20; y < bottom - 4; y += PITCH) h += `M${-hw + 5} ${y + 9}L${hw - 5} ${y - 9}`;
    return s + P(h, GRAY, 4);
  }
  // Top view, origin = centre. th = rotation (deg). wear 0..1 opens a gap and dulls the ring.
  function nutTop(th, { wear = 0, ring = NYLON, glow = 0 } = {}) {
    let s = P(pts([0, 1, 2, 3, 4, 5].map(k => polar(0, 0, 190, th + 30 + 60 * k))) + 'Z', INK, 10, WHITE);
    s += circle(0, 0, 150, METAL, INK, 7);
    s += circle(0, 0, 112, wear > 0 ? mixHex(NYLON, WORN, wear) : ring, glow > 0 ? RED : INK, 6 + 4 * glow);
    if (wear > 0) {
      s += circle(0, 0, 66 + 22 * wear, DARK, 'none', 0);
      for (let i = 0; i < 5; i++) { const a = th + i * 72 + 20, p = clamp(wear * 1.6 - i * .12); if (p > 0) s += drawPoly([polar(0, 0, 70 + 22 * wear, a), polar(0, 0, 92 + 8 * wear, a + 9), polar(0, 0, 104, a + 3)], p, RED, 5); }
    }
    s += circle(0, 0, 66, WHITE, INK, 7) + `<circle cx="0" cy="0" r="48" fill="none" stroke="${LIGHT}" stroke-width="5" stroke-dasharray="10 8"/>`;
    s += P(pts([polar(0, 0, 160, th + 90), polar(0, 0, 186, th + 90)]), RED, 10);
    return s;
  }
  function mixHex(a, b, u) {
    const pa = [1, 3, 5].map(i => parseInt(a.substr(i, 2), 16)), pb = [1, 3, 5].map(i => parseInt(b.substr(i, 2), 16));
    return '#' + pa.map((v, i) => Math.round(mix(v, pb[i], clamp(u))).toString(16).padStart(2, '0')).join('');
  }
  function fingers(open) { // cartoon hand from the right pinching the nut (origin = nut centre)
    const o = 16 * open;
    const parts = [[[700, 100], [420, 40], 130], [[340, -10], [340, 50], 160], [[310, -50], [184, -100 - o], 54], [[306, 76], [186, 112 + o], 60], [[340, -40], [258, -116], 48]];
    let s = '';
    for (const [a, b, w] of parts) s += P(pts([a, b]), INK, w + 18);
    for (const [a, b, w] of parts) s += P(pts([a, b]), WHITE, w);
    s += P(`M204 ${-108 - o}Q194 ${-92 - o} 204 ${-78 - o}M206 ${100 + o}Q196 ${114 + o} 206 ${128 + o}`, LIGHT, 5);
    return s + P('M310 -30Q328 0 310 30', LIGHT, 5);
  }
  function flame(x, y, h, t, k) { // flickering flame, base at (x,y)
    const f = 1 + .12 * Math.sin(t * 17 + k * 2.1) + .06 * Math.sin(t * 31 + k), H = h * f, w = h * .42, sway = 10 * Math.sin(t * 9 + k);
    const outer = `M${x - w} ${y}Q${x - w * 1.1} ${y - H * .55} ${x + sway} ${y - H}Q${x + w * 1.1} ${y - H * .5} ${x + w} ${y}Z`;
    const inner = `M${x - w * .5} ${y}Q${x - w * .5} ${y - H * .4} ${x + sway * .6} ${y - H * .6}Q${x + w * .55} ${y - H * .35} ${x + w * .5} ${y}Z`;
    return `<path d="${outer}" fill="${ORANGE}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="${inner}" fill="${RED}"/>`;
  }
  function thermometer(x, yTop, yBot, level) {
    let s = rect(x - 28, yTop, 56, yBot - yTop + 20, WHITE, INK, 8, 28) + circle(x, yBot + 48, 48, RED, INK, 8);
    const yL = mix(yBot + 10, yTop + 22, clamp(level));
    s += rect(x - 13, yL, 26, yBot + 24 - yL, RED, 'none', 0, 10);
    for (let k = 0; k < 6; k++) s += P(`M${x + 28} ${yTop + 40 + k * 56}H${x + 48}`, INK, 5);
    return s;
  }
  function link(a) { // top view of a link arm pivoting on the bolt at the origin
    return `<g transform="rotate(${r2(a)})"><path d="M0 -70L400 -52Q452 -52 452 0Q452 52 400 52L0 70Z" fill="${METAL}" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>${circle(400, 0, 26, DARK, INK, 7)}</g>`;
  }
  const label = (text, x, y, p, c = INK, size = 64) => p > 0 ? G(tx(text, 'title', size, c, 0, 0, 'middle'), { x, y, s: Math.max(.01, back(p)) }) : '';
  const qmark = (x, y, p, t, t0, size = 280) => p > 0 ? G(tx('?', 'title', size, RED, 0, size * .34, 'middle'), { x, y, s: Math.max(.01, back(p)) * (1 + .04 * Math.sin((t - t0) * 9)), r: 6 * Math.sin((t - t0) * 5) }) : '';
  const slideX = (t, a, b) => 1100 * (1 - out(lin(t, a, a + .35))) - 1100 * inn(lin(t, b - .3, b));
  const sparkles = (t, t0, list) => list.map(([x, y, d, r]) => { const k = lin(t, t0 + d, t0 + d + .3); return k > 0 ? star(x, y, (r || 30) * back(k) * (1 + .22 * Math.sin((t - t0 - d) * 7)), 1) : ''; }).join('');

  /* ---------- scene ---------- */
  const K = 1.55, NX = 540, NY = 950; // section view placement
  function scene(t) {
    let s = '';
    // ===== 1–4. the nut, cut in half; the bolt prints its thread in the nylon; zoom on the ring =====
    const x5 = L[4] - .05;
    if (t < x5 + .02) {
      const tCut = S('esconde') - .05, cut = io(lin(t, tCut, tCut + .55));
      const glow = lin(t, S('anillo') - .05, S('anillo') + .15) * (1 - lin(t, S('anillo', 2) + .6, S('anillo', 2) + .9)) + lin(t, S('presiona') - .05, S('presiona') + .2) * (1 - lin(t, S('frena') - .1, S('frena') + .2));
      // bolt: rises from below after "Al apretar", meshing; stops past the top
      const tB0 = S('Al') - .05, tM = S('marca'), tB1 = E('nailon', 2) + .1;
      let tip = null;
      if (t > tB0) tip = t < tM ? mix(260, RING_B, io(lin(t, tB0, tM))) : mix(RING_B, -292, out(lin(t, tM, tB1)));
      let w = '';
      // outside view (right of the cut line) and section (left of it)
      const cx = mix(-300, 300, cut);
      if (cut < 1) w += `<defs><clipPath id="cutR"><rect x="${r2(cx)}" y="-400" width="700" height="800"/></clipPath></defs><g clip-path="url(#cutR)">${nutOutside({ xray: .55 + .45 * Math.sin(t * 6) })}</g>`;
      if (cut > 0) {
        let sec = boreFill();
        if (tip != null) sec += boltInSection(tip);
        sec += nutSection({ tip, glow: clamp(glow) });
        // ghost bolt: narrower ring than the bolt
        const gp = lin(t, S('estrecho') - .15, S('estrecho') + .35), gx = 1 - lin(t, tB0, tB0 + .3);
        if (gp > 0 && gx > 0) {
          const y0 = mix(330, -300, out(gp));
          let gh = `<rect x="-90" y="${r2(y0)}" width="180" height="${r2(330 - y0)}" fill="none" stroke="${INK}" stroke-width="4" stroke-dasharray="14 9" opacity=".75"/>`;
          const ov = lin(t, S('estrecho') + .25, S('estrecho') + .5);
          if (ov > 0) for (const side of [-1, 1]) gh += `<rect x="${side < 0 ? -90 : R_IN}" y="${RING_T}" width="${90 - R_IN}" height="${RING_B - RING_T}" fill="${RED}" opacity="${r2(.9 * ov)}"/>`;
          sec += G(gh, { o: gx });
        }
        // the nylon presses on the thread (zoomed)
        const pp = lin(t, S('presiona') - .05, S('presiona') + .35);
        if (pp > 0) for (let i = 0; i < 3; i++) { const y = -224 + i * 20, q = clamp(pp * 1.6 - i * .25); sec += arrow(168, y, 104, y, q, RED, 4.5); }
        const fr = lin(t, S('frena') - .05, S('frena') + .15);
        if (fr > 0) for (let i = 0; i < 5; i++) { const y = -230 + i * 13, fl = .55 + .45 * Math.sin(t * 24 + i * 1.7); sec += P(`M${92 + 2} ${y}l7 -4l-7 -4`, RED, 3, 'none', `opacity="${r2(fr * fl)}"`); }
        w += cut < 1 ? `<defs><clipPath id="cutL"><rect x="-400" y="-400" width="${r2(cx + 400)}" height="800"/></clipPath></defs><g clip-path="url(#cutL)">${sec}</g>` : sec;
        if (cut < 1) w += drawPoly([[cx, -300], [cx, 60]], 1, RED, 6);
      }
      // turning arrow while it screws on (ellipse under the nut)
      const ta = lin(t, tB0, tB0 + .25) * (1 - lin(t, tB1 - .15, tB1 + .1));
      if (ta > 0) {
        const ph = ((t - tB0) * 1.6) % 1, ps = Array.from({ length: 31 }, (_, i) => { const a = (200 + 140 * i / 30 + 360 * ph) * Math.PI / 180; return [140 * Math.cos(a), 80 + 26 * Math.sin(a)]; });
        w += G(P(pts(ps), RED, 7), { o: ta });
      }
      w += burst(-96, -204, S('marca'), t, { n: 7, r0: 22, r1: 70, w: 4 }) + burst(96, -204, S('marca') + .06, t, { n: 7, r0: 22, r1: 70, w: 4 });
      let view = G(w, { x: NX, y: NY, s: K });
      // camera: zoom into the right half of the ring for line 4
      const z = io(lin(t, L[3] - .15, L[3] + .4)), F = [NX + 121 * K, NY - 204 * K];
      view = about(view, F[0], F[1], { s: mix(1, 1.9, z), x: (600 - F[0]) * z, y: (720 - F[1]) * z });
      // labels in screen space
      let lab = '';
      const lp = lin(t, S('nailon') - .1, S('nailon') + .2) * (1 - lin(t, L[1] - .1, L[1] + .15));
      if (lp > 0) lab += G(drawPoly([[275, 480], [NX - 130 * K, NY - 220 * K]], lp, INK, 5) + label('NAILON', 250, 455, lp, RED, 78), {});
      lab += G(qmark(880, 440, lin(t, S('Para') - .05, S('Para') + .2), t, S('Para')), { o: 1 - lin(t, L[1] - .1, L[1] + .1) });
      const sp = lin(t, S('rosca') - .1, S('rosca') + .2) * (1 - lin(t, S('estrecho') - .1, S('estrecho') + .15));
      if (sp > 0) {
        for (const side of [-1, 1]) lab += drawPoly([[NX + side * R_IN * K, NY + (RING_T - 8) * K], [NX + side * R_IN * K, NY + (RING_B + 8) * K]], sp, RED, 10);
        lab += drawPoly([[770, 455], [NX + 70 * K, NY - 215 * K]], sp, INK, 5) + label('SIN ROSCA', 790, 440, sp, INK, 66);
      }
      const ap = lin(t, S('estrecho') + .25, S('estrecho') + .55) * (1 - lin(t, S('Al') - .05, S('Al') + .2));
      if (ap > 0) lab += arrow(250, 520, NX - 80 * K, NY - 212 * K, ap, RED, 10) + arrow(830, 520, NX + 80 * K, NY - 212 * K, ap, RED, 10);
      const fp = lin(t, S('fricción') - .1, S('fricción') + .2);
      if (fp > 0) lab += label('FRICCIÓN', 590, 420, fp, RED, 86);
      const ex = -1100 * inn(lin(t, x5 - .3, x5));
      const c = mix(1.18, 1, io(lin(t, S('Al') - .25, S('Al') + .35)));
      s += G(about(view + lab, 540, NY - 125 * K, { s: c, y: 330 * (c - 1) }), { x: ex });
    }
    // ===== 5. the bolted joint shakes; the stripe stays lined up =====
    const a5 = L[4] - .1, b5 = L[5] - .05;
    if (t > a5 && t < b5 + .02) {
      const sx = slideX(t, a5, b5);
      const shake = lin(t, S('vibración') - .1, S('vibración') + .15) * (1 - lin(t, S('afloja') + .3, S('afloja') + .6));
      const dx = shake * 10 * Math.sin(t * 63), dy = shake * 6 * Math.sin(t * 49 + 1), rr = shake * 1.2 * Math.sin(t * 41);
      let j = '';
      j += boltOutside(-292, 40);
      j += rect(-350, 0, 700, 50, METAL, INK, 8, 4) + rect(-320, 50, 640, 50, WHITE, INK, 8, 4);
      let h = ''; for (let x = -340; x < 340; x += 24) h += `M${x} 46L${x + 20} 4`; j += P(h, LIGHT, 3);
      j += rect(-150, 100, 300, 64, WHITE, INK, 8, 6) + P('M-75 104V160M75 104V160', INK, 5);
      j += nutOutside();
      j += P('M40 -292V-250M40 -250V-120', RED, 10); // torque stripe across bolt end and nut
      let jj = G(j, { x: 540 + dx, y: 800 + dy, s: 1.32, r: rr });
      if (shake > 0) for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {
        const x = 540 + side * (360 + i * 44), ps = Array.from({ length: 8 }, (_, k) => [x + 12 * Math.sin(k * 2.2 + t * 30 + i), 470 + k * 40]);
        jj += P(pts(ps), i ? LIGHT : INK, 6, 'none', `opacity="${r2(shake * (1 - i * .25))}"`);
      }
      const ck = lin(t, S('afloja') - .05, S('afloja') + .25);
      if (ck > 0) jj += check(880, 430, 170, ck);
      s += G(jj, { x: sx });
    }
    // ===== 6. it wears; spins with two fingers → change it =====
    const a6 = L[5] - .05, b6 = L[6] - .05;
    if (t > a6 && t < b6 + .02) {
      const sx = slideX(t, a6, b6);
      const wear = io(lin(t, S('desgasta') - .1, S('desgasta') + .7));
      const fin = out(lin(t, S('gira') - .25, S('gira') + .15)), pinch = lin(t, S('solo') - .2, S('solo'));
      const spin = Math.max(0, t - S('solo')), th = 200 * spin + 120 * spin * spin;
      const xt = lin(t, S('cambia') - .05, S('cambia') + .25), drop = inn(lin(t, S('cambia') + .3, Math.max(S('cambia') + .5, b6 - .02)));
      let n = nutTop(th, { wear });
      if (spin > 0 && xt < 1) for (let i = 0; i < 2; i++) n += P(pts(arc(0, 0, 250 + i * 34, th * .6 + 200 + i * 180, th * .6 + 290 + i * 180, 24)), RED, 9 - i * 2, 'none', `opacity="${r2(.9 - i * .3)}"`);
      let hand = fin > 0 ? G(fingers(1 - pinch), { x: 620 * (1 - fin) + 420 * drop }) : '';
      let grp = G(n, { s: 1.4 }) + G(hand, { s: 1.4 });
      if (xt > 0) grp += G(cross(0, 0, 420, xt), {});
      s += G(grp, { x: 520 + sx, y: 740 + 620 * drop, r: 30 * drop, o: 1 - clamp(drop * 1.5) });
    }
    // ===== 7. not where the bolt turns, not where it is hot =====
    const a7 = L[6] - .05, b7 = L[7] - .05;
    if (t > a7 && t < b7 + .02) {
      const ex = -1100 * inn(lin(t, b7 - .3, b7));
      let p7 = '';
      // rotating link (enters big, then parks top-left)
      const lin1 = out(lin(t, a7, a7 + .35)), park = io(lin(t, S('ni') - .2, S('ni') + .3));
      const swing = 28 * Math.sin((t - a7) * 4.2);
      let lk = circle(0, 0, 250, 'none', LIGHT, 6).replace('/>', ' stroke-dasharray="18 14"/>');
      lk += link(swing - 15) + G(nutTop(swing * 2, {}), { s: .62 });
      const ra = lin(t, S('gira', 2) - .5, S('gira', 2) - .1);
      if (ra > 0) lk += G(P(pts(arc(0, 0, 190, 200, 320, 30)), RED, 10) + arrow(...polar(0, 0, 190, 314), ...polar(0, 0, 190, 324), 1, RED, 10) + P(pts(arc(0, 0, 190, 20, 140, 30)), RED, 10) + arrow(...polar(0, 0, 190, 134), ...polar(0, 0, 190, 144), 1, RED, 10), { o: ra });
      const xg = lin(t, S('gira', 2) - .05, S('gira', 2) + .25);
      if (xg > 0) lk += cross(0, 0, 300, xg);
      p7 += G(lk, { x: mix(mix(1500, 430, lin1), 255, park), y: mix(760, 490, park), s: mix(1.15, .5, park), o: 1 });
      // heat: the ring softens and sags
      const hin = out(lin(t, S('ni') - .05, S('ni') + .35));
      if (hin > 0) {
        const heat = io(lin(t, S('hace') - .2, S('calor') + .2));
        let hs = G(boreFill() + nutSection({ melt: heat, ringFill: mixHex(NYLON, '#F3C98B', heat) }), { s: 1.05 });
        for (let i = 0; i < 5; i++) hs += flame(-220 + i * 110, 150, 120 + 40 * heat + 18 * hash(i), t, i);
        hs += rect(-300, 150, 600, 26, DARK, INK, 6, 4);
        hs += thermometer(360, -250, 60, mix(.25, .95, heat));
        const xc = lin(t, S('calor') - .05, S('calor') + .25);
        if (xc > 0) hs += cross(0, -110, 300, xc);
        p7 += G(hs, { x: 600 + 900 * (1 - hin), y: 880 });
      }
      s += G(p7, { x: ex });
    }
    // ===== 8. doubt? new nut. And the aircraft manual =====
    const a8 = L[7] - .05;
    if (t > a8) {
      const oin = out(lin(t, a8, a8 + .35)), odrop = inn(lin(t, S('Tuerca', 2) - .15, S('Tuerca', 2) + .25));
      const tN = S('nueva'), nin = back(lin(t, tN - .15, tN + .2));
      const side = io(lin(t, S('manual') - .45, S('manual') - .05));
      // the old, worn nut + "?"
      if (odrop < 1) {
        let o = G(nutTop(10, { wear: 1 }), { s: 1.2 });
        o += qmark(250, -170, lin(t, S('Dudas') - .05, S('Dudas') + .2), t, S('Dudas'), 220);
        s += G(o, { x: 540 + 1100 * (1 - oin), y: 760 + 700 * odrop, r: 25 * odrop, o: 1 - odrop });
      }
      if (nin > 0) {
        let n = G(nutOutside({ shine: lin(t, tN + .1, tN + .8), glow: 0 }), { s: 1.35 });
        s += G(n, { x: mix(540, 300, side), y: mix(mix(300, 900, Math.min(1, nin)), 980, side), s: mix(1, .72, side) });
        s += sparkles(t, tN + .05, [[230, 560, 0, 34], [860, 620, .1, 30], [170, 900, .2, 26], [910, 960, .3, 32]]);
      }
      if (side > 0) {
        const bin = out(lin(t, S('manual') - .45, S('manual') - .05));
        s += G(lib.bookCover(tx, 'MANUAL', 'DEL AVIÓN'), { x: 730 + 700 * (1 - bin), y: 720, s: .8, r: mix(10, -3, bin) });
        const ck = lin(t, E('manual') - .05, E('manual') + .25);
        if (ck > 0) s += check(300, 600, 160, ck);
        s += sparkles(t, E('manual') + .1, [[960, 420, 0, 28], [520, 440, .15, 24], [1000, 1080, .3, 26]]);
      }
    }
    return s;
  }

  return {
    titles: [
      { time: 0, parts: [['TUERCA', 'ink'], ['AUTOBLOCANTE', 'red']] },
      { at: 'Al', offset: -.1, parts: [['ASÍ', 'ink'], ['FRENA', 'red']] },
      { at: 'Pero', offset: -.1, parts: [['CUÁNDO', 'ink'], ['SE CAMBIA', 'red']] },
      { at: 'va', offset: -.3, parts: [['DÓNDE', 'ink'], ['NO VA', 'red']] },
      { at: 'Dudas', offset: -.1, parts: [['EN CASO DE', 'ink'], ['DUDA', 'red']] }
    ],
    keys: ['anillo', 'rosca', 'estrecho', 'marca', 'presiona', 'fricción', 'vibración', 'desgasta', 'dedos', { at: 'gira', n: 2 }, 'calor', 'nueva', 'manual'],
    punch: ['esconde', 'estrecho', 'marca', 'fricción', 'afloja', 'dedos', 'calor', 'nueva'],
    gestures: [{ at: 'sirve', kind: 'palms' }, { at: 'marca', kind: 'point' }, { at: 'vibración', kind: 'present' }, { at: 'cambia', kind: 'stop' }, { at: 'calor', kind: 'stop' }, { at: 'nueva', kind: 'up' }],
    sfx: [
      { time: 0, sound: 'metal-click', gain: -16 },
      { at: 'esconde', offset: -.05, sound: 'whoosh-short', gain: -13 }, { at: 'esconde', offset: .3, sound: 'metal-latch', gain: -15 },
      { at: 'anillo', sound: 'pop2', gain: -14 }, { at: 'nailon', offset: -.05, sound: 'tick', gain: -15 },
      { at: 'Para', offset: -.03, sound: 'pop', gain: -11 },
      { at: 'rosca', offset: -.05, sound: 'tick2', gain: -14 }, { at: 'estrecho', offset: -.15, sound: 'whoosh-soft', gain: -14 }, { at: 'estrecho', offset: .25, sound: 'tick3', gain: -14 },
      { at: 'Al', sound: 'metal-click', gain: -13 }, { at: 'apretar', offset: .1, sound: 'rub1', gain: -18 }, { at: 'perno', n: 2, sound: 'rub2', gain: -18 },
      { at: 'marca', sound: 'rub3', gain: -15 }, { at: 'marca', offset: .05, sound: 'pop2', gain: -15 }, { at: 'nailon', n: 2, offset: .1, sound: 'metal-latch', gain: -14 },
      { at: 32, offset: -.15, sound: 'whoosh-soft', gain: -15 }, { at: 'presiona', sound: 'air-short', gain: -15 }, { at: 'frena', sound: 'metal-heavy', gain: -16 }, { at: 'fricción', sound: 'rub2', gain: -15 },
      { at: 'Por', offset: -.1, sound: 'whoosh', gain: -13 }, { at: 'vibración', sound: 'rub1', gain: -15 }, { at: 'vibración', offset: .3, sound: 'rub3', gain: -15 }, { at: 'afloja', sound: 'confirm', gain: -13 },
      { at: 'Pero', offset: -.05, sound: 'whoosh-soft', gain: -14 }, { at: 'desgasta', sound: 'crack', gain: -17 },
      { at: 'gira', offset: -.2, sound: 'whoosh-short', gain: -15 }, { at: 'solo', sound: 'tick', gain: -15 }, { at: 'dedos', sound: 'tick2', gain: -15 }, { at: 'cambia', sound: 'error', gain: -13 }, { at: 'cambia', offset: .35, sound: 'whoosh-drop', gain: -14 },
      { at: 'Y', offset: -.05, sound: 'whoosh', gain: -14 }, { at: 'gira', n: 2, sound: 'error', gain: -14 }, { at: 'ni', sound: 'whoosh-short', gain: -14 }, { at: 'hace', sound: 'air-long', gain: -15 }, { at: 'calor', sound: 'error', gain: -13 },
      { at: 'Dudas', offset: -.05, sound: 'pop', gain: -12 }, { at: 'Tuerca', n: 2, offset: -.1, sound: 'whoosh-drop', gain: -14 }, { at: 'nueva', sound: 'sparkle', gain: -12 },
      { at: 'manual', offset: -.45, sound: 'whoosh-soft', gain: -14 }, { at: 'manual', offset: -.05, sound: 'book-place', gain: -11 }, { at: 'manual', offset: .3, sound: 'confirm2', gain: -13 }
    ],
    tail: .7,
    scene
  };
};
