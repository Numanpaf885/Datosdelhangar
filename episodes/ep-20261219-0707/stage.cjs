'use strict';
/* "¿Por qué cuelga esta cinta roja del avión?" — pitot covers and their red streamers.
 * Relay: big airliner nose, a red ribbon flutters under the cockpit + big "?" →
 * push-in: the ribbon is tied to a cover on a small tube by the nose (ring, outline, arrow to the nose tip) →
 * the pitot tube: air goes in, flows to a dial, the needle rises (TUBO PITOT) →
 * the cover slides on (✓); a wasp flies in; magnifier: a nest filling an open tube; the wasp bounces off the cover →
 * re-hook (LA TRAMPA): push-in on the cover, a warning sign shakes →
 * the plane takes off, the ribbon streaming; magnifier: the tube is still covered →
 * payoff: the plane races but the big speed dial sits at the bottom: stamp MIENTE (El Técnico beside it, wow) →
 * the nose again: the ribbon shines (SE VEA), a mechanic pulls the cover off (✓), sparkles. */
module.exports = ({ lib, words, tx }) => {
  const S = (q, n) => words.start(q, n), E = (q, n) => words.end(q, n);
  const { G, about, P, pts, circle, rect, lin, out, inn, io, back, clamp, mix, polar, drawPoly, arc, check, star, burst, r2, hash, magnifier, arrow } = lib;
  const { INK, RED, WHITE, GRAY, LIGHT, DARK, SKY, SHADE } = lib;
  const RED2 = '#A82A21', PINK = '#F08A80', METAL = '#E4DFD7', METAL2 = '#C9C3BA', MUD = '#A9825A', MUD2 = '#7E5C3C', WASPY = '#F2C230', WING = '#EAF3FA', GREEN = '#7DB36E', CLOUD = '#E9E4DC';
  const NL = words.list.reduce((m, w) => Math.max(m, w.line), 0) + 1;
  const L = Array.from({ length: NL }, (_, i) => words.list.find(w => w.line === i).start);
  const exitOf = (t, a) => { const u = lin(t, a - .08, a + .3); return { x: -1100 * inn(u), o: 1 - u }; };
  const pulseAt = (t, a, k = .1) => 1 + k * back(lin(t, a - .05, a + .2)) - k * lin(t, a + .2, a + .5);

  /* ---------------- drawings ---------------- */
  // red "remove before flight" streamer hanging from (x, y); wind 0 = hangs down, 1 = streams back (left)
  function ribbon(x, y, len, t, wind = 0, { w = 24, amp = 1, ph = 0 } = {}) {
    const n = 16, a0 = mix(90, 176, wind), nrm = (a0 + 90) * Math.PI / 180, c = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, b = polar(x, y, len * u, a0);
      const wave = Math.sin(u * 5.2 - t * mix(4.5, 17, wind) + ph) * (10 + 22 * wind) * u * amp;
      c.push([b[0] + Math.cos(nrm) * wave, b[1] + Math.sin(nrm) * wave + (1 - wind) * 0]);
    }
    const A = [], B = [];
    for (let i = 0; i <= n; i++) {
      const p = c[i], q = c[Math.min(n, i + 1)], o = c[Math.max(0, i - 1)], an = Math.atan2(q[1] - o[1], q[0] - o[0]) + Math.PI / 2, hw = w / 2 * (i === 0 ? .7 : 1);
      A.push([p[0] + Math.cos(an) * hw, p[1] + Math.sin(an) * hw]); B.push([p[0] - Math.cos(an) * hw, p[1] - Math.sin(an) * hw]);
    }
    let s = P(pts([...A, ...B.reverse()]) + 'Z', INK, Math.max(3, w * .2), RED);
    let d = ''; for (let i = 3; i < n - 1; i += 2) d += `M${r2(c[i][0])} ${r2(c[i][1])}L${r2(c[i + 1][0])} ${r2(c[i + 1][1])}`;
    return s + P(d, WHITE, Math.max(2, w * .2));
  }
  // pitot probe, side view, flying to the right. Origin = tube tip centre; tube to the left; strut up to the skin at y = -H
  function probe({ Ln = 420, R = 34, H = 190 } = {}) {
    let s = P(`M${-Ln + 20} ${-R + 4}L${-Ln - 70} ${-H}L${-Ln + 10} ${-H}L${-Ln + 110} ${-R + 4}Z`, INK, 8, METAL2);
    s += P(`M${-Ln} ${-R}L-60 ${-R}L0 ${r2(-R * .5)}L0 ${r2(R * .5)}L-60 ${R}L${-Ln} ${R}Q${-Ln - 18} 0 ${-Ln} ${-R}Z`, INK, 8, METAL);
    s += P(`M${-Ln + 24} ${r2(-R * .4)}L-70 ${r2(-R * .4)}`, '#FFFFFF', 7);
    s += `<ellipse cx="0" cy="0" rx="7" ry="${r2(R * .42)}" fill="${DARK}" stroke="${INK}" stroke-width="4"/>`;
    s += circle(-110, R - 6, 5, DARK, 'none', 0);
    return s;
  }
  // protective cover (sleeve) over the probe tube, same coords as probe(); streamer anchor at (14, R + 10)
  function cover({ cl = 230, R = 34 } = {}) {
    let s = P(`M${-cl} ${-R - 12}L4 ${-R - 12}Q26 ${-R - 12} 26 ${-R + 6}L26 ${R - 6}Q26 ${R + 12} 4 ${R + 12}L${-cl} ${R + 12}Z`, INK, 8, RED);
    s += P(`M${-cl + 26} ${-R - 10}L${-cl + 26} ${R + 10}`, RED2, 7) + P(`M${-cl + 46} ${-R + 2}L-12 ${-R + 2}`, PINK, 7);
    return s;
  }
  const CANCHOR = [14, 44];
  // airliner nose, side view (world coords): nose tip near (1010, 700), ground y 1045
  const PT = [880, 676], PK = .4; // probe tip and probe scale on the nose
  function noseBody() {
    let s = P('M60 1045L1060 1045', LIGHT, 7);
    s += P('M520 870L520 990', INK, 12) + circle(520, 1000, 42, DARK, INK, 8) + circle(520, 1000, 15, GRAY, INK, 5);
    s += P('M-120 380L560 380C760 380 900 440 980 600Q1030 700 960 800Q880 880 640 880L-120 880Z', INK, 10, WHITE);
    s += P('M762 452L880 468L932 530L772 524Z', INK, 7, SKY) + P('M842 462L862 527', INK, 6);
    s += rect(330, 470, 118, 270, 'none', INK, 7, 22) + circle(389, 540, 20, SKY, INK, 5);
    for (let x = -70; x <= 230; x += 72) s += circle(x, 540, 19, SKY, INK, 5);
    s += P('M-120 812L660 812Q820 812 900 776', SHADE, 8);
    return s;
  }
  function noseProbe() { return G(probe({ Ln: 300, R: 30, H: 150 }), { x: PT[0], y: PT[1], s: PK }); }
  function noseCover() { return G(cover({ cl: 190, R: 30 }), { x: PT[0], y: PT[1], s: PK }); }
  const RA = [PT[0] + 14 * PK, PT[1] + 42 * PK]; // streamer anchor on the nose
  // big "?"
  const qmark = (x, y, p, t, s = 1) => p > 0 ? G(tx('?', 'title', 300, RED, 0, 100, 'middle'), { x, y, s: s * Math.max(.01, p) * (1 + .05 * Math.sin(t * 7)), r: 6 * Math.sin(t * 4) }) : '';
  // speed dial: v 0..1 (0 = bottom-left stop), sweep clockwise over the top
  function dial(R, v, { flash = 0 } = {}) {
    let s = circle(0, 0, R + 20, '#4A4642', INK, 10) + circle(0, 0, R, flash > 0 ? mixHex(WHITE, '#F6D2CE', flash) : WHITE, INK, 6);
    const A = u => 135 + 270 * u;
    s += P(pts(arc(0, 0, R - 22, A(.28), A(.72), 30)), GREEN, 16);
    s += P(pts(arc(0, 0, R - 22, A(.72), A(.86), 12)), '#E8C35A', 16);
    for (let i = 0; i <= 10; i++) s += P(pts([polar(0, 0, R - 8, A(i / 10)), polar(0, 0, R - (i % 2 ? 30 : 44), A(i / 10))]), INK, i % 2 ? 5 : 8);
    s += P(pts([polar(0, 0, R - 8, A(.9)), polar(0, 0, R - 50, A(.9))]), RED, 10);
    // little plane icon in the face
    s += G(P('M-34 0L30 0M-6 -24L8 0L-6 24M-30 -10L-30 10', GRAY, 7), { y: R * .42 });
    s += P(pts([polar(0, 0, -R * .16, A(v)), polar(0, 0, R - 34, A(v))]), RED, 13) + circle(0, 0, 18, INK, INK, 0);
    return s;
  }
  function mixHex(a, b, u) { u = clamp(u); const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(mix(v, B[i], u)).toString(16).padStart(2, '0')).join(''); }
  // wasp, facing right, centred at origin
  function wasp(t) {
    const fl = Math.sin(t * 80);
    let g = `<ellipse cx="-6" cy="-24" rx="24" ry="${r2(10 + 6 * fl)}" transform="rotate(-28 -6 -24)" fill="${WING}" stroke="${INK}" stroke-width="4"/>`;
    g += `<ellipse cx="12" cy="-26" rx="22" ry="${r2(9 - 5 * fl)}" transform="rotate(22 12 -26)" fill="${WING}" stroke="${INK}" stroke-width="4"/>`;
    g += P('M2 8L-4 26M14 8L16 26M-10 8L-18 24', INK, 4);
    g += `<ellipse cx="-30" cy="2" rx="28" ry="15" fill="${WASPY}" stroke="${INK}" stroke-width="5"/>` + P('M-38 -11Q-33 2 -38 15M-24 -13Q-19 2 -24 16', INK, 6) + P('M-58 3L-68 5', INK, 5);
    g += `<ellipse cx="10" cy="0" rx="13" ry="11" fill="${DARK}" stroke="${INK}" stroke-width="5"/>` + circle(30, -2, 11, WASPY, INK, 5) + circle(34, -5, 3, INK, INK, 0);
    g += P('M34 -12Q40 -28 50 -28M28 -12Q30 -30 38 -34', INK, 3);
    return g;
  }
  const flipX = (body, on) => on ? `<g transform="scale(-1 1)">${body}</g>` : body;
  // cut-open tube with a mud nest filling it from the mouth (for the magnifier); mouth at x = 120
  function nestTube(fill, t) {
    let s = rect(-260, -60, 380, 120, METAL, INK, 8, 0) + rect(-260, -36, 372, 72, '#FFFFFF', INK, 5, 0);
    s += P('M120 -60L150 -36L150 36L120 60', INK, 8, METAL);
    for (let i = 0; i < 9; i++) {
      const u = clamp(fill * 9 - i); if (u <= 0) continue;
      const x = 96 - i * 32 - 10 * hash(i), y = -14 + 28 * hash(i + 4), r = (18 + 8 * hash(i + 2)) * back(u);
      s += circle(x, y, r, i % 2 ? MUD : MUD2, INK, 4);
    }
    return s;
  }
  function speedLines(t, x0, x1, y0, y1, o = 1, n = 7, rate = 1600) {
    if (o <= 0) return ''; let s = '';
    for (let i = 0; i < n; i++) {
      const y = mix(y0, y1, (i + .5) / n), Lw = 90 + 70 * hash(i), span = x1 - x0 + Lw;
      const x = x1 - ((t * rate * (.7 + .5 * hash(i + 3)) + hash(i + 7) * span) % span);
      s += P(`M${r2(x)} ${r2(y)}L${r2(x + Lw)} ${r2(y)}`, LIGHT, 7, 'none', `opacity="${r2(o)}"`);
    }
    return s;
  }
  function cloud(x, y, k) {
    const cs = [[0, 0, 40], [-44, 10, 30], [46, 8, 32], [16, -22, 30]];
    return G(cs.map(([a, b, r]) => circle(a, b, r + 4, CLOUD, INK, 6)).join('') + cs.map(([a, b, r]) => circle(a, b, r, CLOUD, 'none', 0)).join('') + rect(-74, 10, 150, 30, CLOUD, 'none', 0, 0) + P('M-74 40L76 40', INK, 6), { x, y, s: k });
  }
  // airliner (lib.plane) with a covered probe and a streamer at the nose
  function planeR(t, wind, { ring = 0 } = {}) {
    let s = lib.plane();
    s += rect(212, -62, 26, 10, RED, INK, 3, 3) + ribbon(236, -54, 46, t, wind, { w: 9, amp: .8 });
    if (ring > 0) s += drawPoly(arc(232, -40, 46, -90, 270, 40), ring, RED, 6);
    return s;
  }
  function warnSign(p) { return G(P('M0 -110L104 72L-104 72Z', INK, 10, RED) + tx('!', 'title', 130, WHITE, 0, 56, 'middle'), { s: Math.max(.01, back(p)) }); }
  function stampBox(label, p) {
    if (p <= 0) return '';
    const w = 400;
    return G(rect(-w / 2, -72, w, 144, 'none', RED, 14, 16) + tx(label, 'title', 112, RED, 0, 40, 'middle'), { s: mix(1.9, 1, out(clamp(p * 1.4))), r: -10, o: clamp(p * 3) });
  }

  /* ---------------- scene ---------------- */
  function scene(t) {
    let s = '';
    // 0–1. the nose: a red streamer flutters; push in: it is tied to a cover on a little tube by the nose
    const tA = S('tubo') - .1;
    if (t < tA + .35) {
      const xo = exitOf(t, tA);
      const tci = S('cinta'), tro = S('roja'), tat = S('atada'), tta = S('tapa'), ttu = S('tubito'), tmo = S('morro');
      const z = io(lin(t, L[1] - .15, tat + .3)), k = mix(1, 1.9, z), T = [mix(PT[0], 610, z), mix(PT[1], 650, z)];
      const enter = out(lin(t, 0, .35));
      let g = noseBody() + noseProbe() + noseCover();
      g += about(ribbon(RA[0], RA[1], 230, t, .1, { w: 22, amp: 1.5 }), RA[0], RA[1], { s: pulseAt(t, tro, .12) });
      const ring = lin(t, tci - .1, tro + .15) * (1 - lin(t, L[1] - .1, L[1] + .2));
      if (ring > 0) g += drawPoly(arc(RA[0], RA[1] + 118, 150, -90, 270, 50).map(([x, y]) => [x + (x - RA[0]) * -.45, y]), ring, RED, 9);
      const kn = lin(t, tat - .05, tat + .25) * (1 - lin(t, tta - .1, tta + .1));
      if (kn > 0) g += circle(RA[0], RA[1], 12 + 6 * kn, 'none', RED, 4);
      const cr = lin(t, tta - .08, tta + .22);
      if (cr > 0) g += drawPoly(arc(PT[0] - 32, PT[1] + 2, 52, 180, 540, 40).map(([x, y]) => [x, PT[1] + 2 + (y - PT[1] - 2) * .62]), cr, RED, 5, 'stroke-dasharray="9 7"');
      const tb = lin(t, ttu - .08, ttu + .3);
      if (tb > 0) g += drawPoly([[PT[0] - 150, PT[1] - 62], [PT[0] - 110, PT[1] - 20], [PT[0] - 56, PT[1] - 16]], tb, RED, 5);
      const am = lin(t, tmo - .12, tmo + .25);
      if (am > 0) g += arrow(PT[0] + 30, PT[1] - 110, 990, PT[1] - 30, am, RED, 6);
      let w = `<g transform="translate(${r2(T[0] - k * PT[0])} ${r2(T[1] - k * PT[1])}) scale(${r2(k)})">${g}</g>`;
      w += qmark(250, 470, back(lin(t, .02, .3)) * (1 - lin(t, L[1] - .1, L[1] + .15)), t, .9);
      w += burst(RA[0], RA[1] + 100, tro, t, { n: 10, r0: 150, r1: 220, c: RED, w: 8 });
      s += G(w, { x: xo.x, y: (1 - enter) * -30, o: xo.o });
    }
    // 2–4. the pitot tube close up: air → dial; the cover goes on; a wasp; re-hook push-in on the cover
    const tB = S('olvida') - .15;
    if (t > tA - .15 && t < tB + .35) {
      const xo = exitOf(t, tB), e = out(lin(t, tA - .15, tA + .3));
      const PB = [800, 640];
      const tpi = S('pitot'), tai = S('aire'), tmi = S('mide'), tve = S('velocidad');
      const tta = S('tapa', 2), tpr = S('protege'), tav = S('avispa'), tan = S('anidar'), tde = S('dentro');
      const ttr = S('trampa'), tpro = S('propia');
      // re-hook push-in about the cover
      const z = io(lin(t, L[4] - .1, L[4] + .45)), k = mix(1, 1.55, z), C = [760, 650], T = [mix(C[0], 560, z), mix(C[1], 600, z)];
      const shake = t > ttr ? 6 * Math.sin((t - ttr) * 50) * (1 - lin(t, ttr + .1, ttr + .5)) : 0;
      let g = rect(-80, 220, 1240, 230, WHITE, INK, 10, 0);
      for (let x = 40; x < 1080; x += 58) g += circle(x, 420, 5, LIGHT, 'none', 0);
      g += P('M-80 395L1160 395', SHADE, 6);
      g += G(probe(), { x: PB[0], y: PB[1] });
      const tubeHi = lin(t, tpi - .1, tpi + .2) * (1 - lin(t, tai, tai + .3));
      if (tubeHi > 0) g += G(P('M-420 -34L-60 -34L0 -17L0 17L-60 34L-420 34Z', RED, 7, 'none'), { x: PB[0], y: PB[1], o: tubeHi });
      // air into the tip and through the tube to the dial (line 2)
      const airO = lin(t, tA + .1, tA + .4) * (1 - lin(t, tta - .2, tta + .1));
      if (airO > 0) for (let i = 0; i < 3; i++) {
        const y = PB[1] - 18 + 18 * i, ph = ((t * 1.6 + i * .33) % 1);
        const x = mix(1040, PB[0] + 20, ph);
        g += P(`M${r2(x)} ${y}L${r2(x + 70)} ${y}`, SKY, 8, 'none', `opacity="${r2(airO * (1 - ph * .3))}"`);
        g += P(`M${r2(x)} ${y}L${r2(x + 16)} ${y - 10}M${r2(x)} ${y}L${r2(x + 16)} ${y + 10}`, SKY, 6, 'none', `opacity="${r2(airO)}"`);
      }
      const dialO = 1 - lin(t, L[3] - .1, L[3] + .25);
      if (dialO > 0) {
        const flow = lin(t, tai - .05, tmi + .1);
        const path = [[PB[0] - 20, PB[1]], [PB[0] - 400, PB[1]], [PB[0] - 470, PB[1] - 170], [110, PB[1] - 170], [110, 960], [140, 960]];
        g += G(drawPoly(path, flow, RED, 7, 'stroke-dasharray="16 10"'), { o: dialO });
        const dp = back(lin(t, tmi - .25, tmi + .05));
        const v = .58 * out(lin(t, tmi, tve + .3)) + .03 * Math.sin(t * 9) * lin(t, tve, tve + .3);
        if (dp > 0) g += G(dial(118, v), { x: 270, y: 960, s: Math.max(.01, dp) * pulseAt(t, tve, .08), o: dialO });
      }
      // the cover slides on, streamer and all (line 3)
      const cv = io(lin(t, tta - .3, tpr - .02));
      if (cv > 0) {
        const cx = PB[0] + 520 * (1 - cv), ring = lin(t, tpro - .1, tpro + .25);
        let c = cover() + ribbon(CANCHOR[0], CANCHOR[1], 260, t + 1.3, cv < 1 ? .5 : 0, { w: 26, amp: 1.2 });
        g += G(c, { x: cx + (z > 0 ? shake : 0), y: PB[1] });
        if (ring > 0) g += drawPoly(arc(PB[0] - 100, PB[1] + 4, 170, 180, 540, 50).map(([x, y]) => [x, PB[1] + 4 + (y - PB[1] - 4) * .55]), ring, RED, 9);
      }
      const ck = lin(t, tpr - .02, tpr + .3) * (1 - lin(t, tav - .2, tav + .1));
      if (ck > 0) g += check(930, 520, 120, ck);
      g += burst(PB[0] - 100, PB[1], tpr, t, { n: 10, r0: 150, r1: 220, c: RED, w: 8 });
      // the wasp flies in, the "what if" nest, it bounces off the cover
      const wIn = lin(t, tav - .35, tde - .05), wOut = lin(t, tde, tde + .9);
      if (wIn > 0 && wOut < 1) {
        let wx, wy, rot = 0, flip = 1;
        if (wOut <= 0) { const u = io(wIn); wx = mix(-80, PB[0] + 70, u) + 30 * Math.sin(t * 9); wy = mix(560, PB[1] - 10, u) - 60 * Math.sin(u * Math.PI) + 14 * Math.sin(t * 13); flip = -1; rot = -8 * Math.sin(t * 6); }
        else { const u = out(wOut); wx = PB[0] + 70 + 380 * u; wy = PB[1] - 10 - 300 * u + 14 * Math.sin(t * 13); flip = 1; rot = -20 * u; }
        g += G(flipX(wasp(t), flip < 0), { x: wx, y: wy, r: rot });
      }
      g += burst(PB[0] + 40, PB[1] - 10, tde - .02, t, { n: 8, r0: 30, r1: 80, c: INK, w: 6 });
      const mg = lin(t, tan - .2, tan + .15) * (1 - lin(t, L[4] - .1, L[4] + .2));
      if (mg > 0) {
        const fill = lin(t, tan - .05, tde + .4);
        let inner = nestTube(fill, t);
        const wu = 1 - lin(t, tde + .2, tde + .5);
        if (wu > 0) inner += G(flipX(wasp(t), true), { x: 172, y: -6 + 6 * Math.sin(t * 12), s: 1.05, o: wu });
        g += magnifier(320, 930, 180, G(inner, { x: -40, s: 1 }), mg);
      }
      // re-hook: warning sign
      const ws = lin(t, ttr - .12, ttr + .15);
      let w = `<g transform="translate(${r2(T[0] - k * C[0])} ${r2(T[1] - k * C[1])}) scale(${r2(k)})">${g}</g>`;
      if (ws > 0) w += G(warnSign(ws), { x: 820 + shake, y: 470, r: 5 * Math.sin((t - ttr) * 6) });
      w += burst(820, 470, ttr, t, { n: 10, r0: 120, r1: 180, c: RED, w: 8 });
      s += G(w, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 5. the plane takes off with the cover still on: magnifier on the nose
    const tE = S('pitot', 2) - .1;
    if (t > tB - .15 && t < tE + .35) {
      const xo = exitOf(t, tE), e = out(lin(t, tB - .15, tB + .3));
      const tol = S('olvida'), tpu = S('puesta'), tav = S('avión', 2), tde = S('despega'), ttu = S('tubo', 2), tta = S('tapado');
      const roll = io(lin(t, tav - .1, tde + .1)), up = io(lin(t, tde - .05, ttu + .1));
      const x = mix(260, 470, roll) + 200 * up, y = 1040 - 360 * up, r = -13 * up, sc = 1.45;
      const wind = clamp(roll * .6 + up);
      let g = drawPoly([[40, 1042], [1040, 1042]], out(lin(t, tB - .1, tB + .3)), LIGHT, 7);
      for (let i = 0; i < 6; i++) { const mx = ((i * 190 - 900 * Math.max(0, t - tav)) % 1140 + 1140) % 1140 - 60; g += P(`M${r2(mx)} 1070L${r2(mx + 80)} 1070`, LIGHT, 7); }
      g += speedLines(t, 40, x - 200 * sc, y - 170 * sc, y - 40 * sc, lin(t, tav, tde) * (1 - lin(t, tE - .1, tE)), 5, 1700);
      const ring = lin(t, tol - .05, tol + .25);
      g += G(planeR(t, wind, { ring }), { x, y, r, s: sc * pulseAt(t, tpu, .05) });
      const mg = lin(t, ttu - .15, ttu + .15);
      if (mg > 0) {
        const nose = [x + sc * (226 * Math.cos(r * Math.PI / 180) + 56 * Math.sin(r * Math.PI / 180)), y + sc * (226 * Math.sin(r * Math.PI / 180) - 56 * Math.cos(r * Math.PI / 180))];
        let inner = G(probe() + cover() + ribbon(CANCHOR[0], CANCHOR[1], 230, t, 1, { w: 26 }), { x: 120, y: 30, s: .62 });
        inner += speedLines(t, -170, 170, -140, 140, .8, 5, 1400);
        g += magnifier(290, 860, 180, inner, mg, nose);
        const ring2 = lin(t, tta - .1, tta + .2);
        if (ring2 > 0) g += drawPoly(arc(290 + 120 - 62, 860 + 30, 92, 180, 540, 40).map(([px, py]) => [px, 890 + (py - 890) * .6]), ring2, RED, 8);
      }
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 6. payoff: the plane races, but the speed dial sits at the bottom — it lies
    const tF = S('cinta', 2) - .1;
    if (t > tE - .15 && t < tF + .35) {
      const xo = exitOf(t, tF), e = out(lin(t, tE - .15, tE + .3));
      const tpi = S('pitot', 2), tin = S('indicador'), tve = S('velocidad', 2), tmi = S('miente');
      let g = '';
      for (let i = 0; i < 4; i++) { const cx = ((1200 - (t - tE) * (380 + 140 * i) + 290 * i) % 1300 + 1300) % 1300 - 120; g += cloud(cx, 360 + 120 * (i % 2) + 40 * hash(i), .7 + .2 * hash(i + 2)); }
      const fast = 1 + 1.2 * lin(t, tve - .1, tve + .3);
      g += speedLines(t, 40, 1040, 380, 520, .9, 6, 1300 * fast);
      g += G(planeR(t, 1), { x: 640 + 10 * Math.sin(t * 3), y: 520 + 8 * Math.sin(t * 2.3), r: -8, s: 1.05 * pulseAt(t, tve, .08) });
      const dp = back(lin(t, tE - .05, tE + .3)), bump = pulseAt(t, tin, .07);
      const sink = io(lin(t, tpi, S('tapado', 2) + .3));
      const stuck = mix(.32, .015, sink) + (t > tpi ? .012 * Math.sin(t * 31) : 0);
      const flash = lin(t, tmi - .05, tmi + .15) * (.6 + .4 * Math.sin((t - tmi) * 14));
      const sh = t > tmi ? 7 * Math.sin((t - tmi) * 48) * (1 - lin(t, tmi + .1, tmi + .55)) : 0;
      g += G(dial(205, stuck, { flash: t > tmi ? flash : 0 }), { x: 400 + sh, y: 860, s: Math.max(.01, dp) * bump });
      const ring = lin(t, tin - .1, tin + .25);
      if (ring > 0) g += drawPoly(arc(400, 860, 250, -90, 270, 60), ring * (1 - lin(t, tmi - .1, tmi)), RED, 8, 'stroke-dasharray="14 10"');
      const sp = lin(t, tmi - .04, tmi + .3);
      g += G(stampBox('MIENTE', sp), { x: 400, y: 860 });
      g += burst(400, 860, tmi, t, { n: 14, r0: 260, r1: 360, c: RED, w: 10 });
      for (const [x2, y2, d] of [[180, 620, .05], [640, 700, .15], [170, 1080, .25], [650, 1060, .35]]) { const kk = lin(t, tmi + d, tmi + d + .3); if (kk > 0 && kk < 1) g += star(x2, y2, 26 * back(kk) * (1 - kk * .6), 1); }
      s += G(g, { x: xo.x + 900 * (1 - e), o: xo.o * e });
    }
    // 7–8. the nose again: the streamer is seen, a mechanic pulls the cover off
    if (t > tF - .15) {
      const e = out(lin(t, tF - .15, tF + .3));
      const tci = S('cinta', 2), tro = S('roja', 2), tve = S('vea'), tna = S('nadie'), tol = S('olvide'), tsi = S('Sigue');
      const pull = io(lin(t, tol - .1, tol + .45));
      let g = noseBody() + noseProbe();
      const shine = lin(t, tro - .1, tro + .5);
      // the cover + streamer: on the probe, then in the mechanic's hand
      const AX = 690, FY = 1045, SC = 1, grip = [PT[0] - 62, PT[1] + 4];
      const walk = io(lin(t, tve - .3, tna + .05)), ax = mix(-120, AX, walk);
      const reach = io(lin(t, tna - .05, tol - .1));
      const p1 = io(clamp(pull * 2)), p2 = io(clamp(pull * 2 - 1));
      const held = [mix(mix(grip[0], 852, p1), 800, p2), mix(mix(grip[1], 750, p1), 862, p2)];
      const rest = [ax + 60, FY - 158 - 30];
      const hand = pull > 0 ? held : [mix(rest[0], grip[0], reach), mix(rest[1], grip[1], reach)];
      const rot = (v, deg) => { const a = deg * Math.PI / 180; return [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)]; };
      const cr = 18 * pull, off = rot([PT[0] - grip[0], PT[1] - grip[1]], cr);
      const cx = pull > 0 ? held[0] + off[0] : PT[0], cy = pull > 0 ? held[1] + off[1] : PT[1];
      let c = G(cover({ cl: 190, R: 30 }), { x: cx, y: cy, s: PK, r: cr });
      const ao = rot([14 * PK, 42 * PK], cr), ra = [cx + ao[0], cy + ao[1]];
      c += about(ribbon(ra[0], ra[1], 230, t, .1 + .3 * pull, { w: 22, amp: 1.5 + 1.5 * shine * (1 - shine) }), ra[0], ra[1], { s: pulseAt(t, tro, .14) });
      if (shine > 0 && shine < 1) c += G(P(`M${ra[0] - 30} ${ra[1] + 40 + 200 * shine}L${ra[0] + 30} ${ra[1] + 10 + 200 * shine}`, '#FFFFFF', 10), { o: 1 - shine });
      const rays = lin(t, tve - .1, tve + .3) * (1 - lin(t, tna + .3, tol));
      if (rays > 0) for (let i = 0; i < 8; i++) { const a = -90 + i * 45 + 10 * Math.sin(t * 3); g += P(pts([polar(ra[0], ra[1] + 110, 150, a), polar(ra[0], ra[1] + 110, 150 + 40 * rays, a)]), RED, 8, 'none', `opacity="${r2(rays)}"`); }
      if (walk > 0) {
        const a = lib.actor({ x: ax, feetY: FY, s: SC, hand, walk: walk < 1 ? 1 : 0, step: t * 11, look: .8, mouth: pull > .5 ? 'smile' : 'flat' });
        g += c + a.svg;
      } else g += c;
      const ck = lin(t, tol + .3, tol + .6);
      if (ck > 0) g += check(545, 640, 120, ck);
      g += burst(545, 640, tol + .3, t, { n: 10, r0: 60, r1: 130, c: RED, w: 8 });
      for (const [x2, y2, d] of [[960, 520, 0], [700, 450, .14], [990, 860, .28], [560, 560, .42], [930, 980, .56]]) { const kk = lin(t, tsi + d, tsi + d + .3); if (kk > 0) g += star(x2, y2, 24 * back(kk) * (1 + .22 * Math.sin((t - tsi - d) * 7)), 1); }
      s += G(g, { x: 900 * (1 - e), o: e });
    }
    return s;
  }

  return {
    titles: [
      { time: 0, parts: [['¿CINTA', 'ink'], ['ROJA?', 'red']] },
      { at: 'tapa', offset: -.2, parts: [['UNA', 'ink'], ['TAPA', 'red']] },
      { at: 'pitot', offset: -.25, parts: [['TUBO', 'ink'], ['PITOT', 'red']] },
      { at: 'protege', offset: -.2, parts: [['LO', 'ink'], ['PROTEGE', 'red']] },
      { at: 'avispa', offset: -.15, parts: [['NIDOS DE', 'ink'], ['AVISPA', 'red']] },
      { at: 'Pero', offset: -.1, parts: [['LA', 'ink'], ['TRAMPA', 'red']] },
      { at: 'olvida', offset: -.2, parts: [['¿Y SI SE', 'ink'], ['OLVIDA?', 'red']] },
      { at: 'Y', offset: -.1, parts: [['¿Y LA', 'ink'], ['VELOCIDAD?', 'red']] },
      { at: 'miente', offset: -.05, parts: [['VELOCIDAD', 'ink'], ['FALSA', 'red']] },
      { at: 'cinta', n: 2, offset: -.15, parts: [['QUE', 'ink'], ['SE VEA', 'red']] },
      { at: 'Sigue', offset: -.1, parts: [['MAÑANA,', 'ink'], ['OTRO DATO', 'red']] }
    ],
    keys: ['roja', 'tapa', 'pitot', 'avispa', 'trampa', 'tapado', 'miente', 'olvide'],
    punch: ['roja', 'tapa', 'velocidad', 'avispa', 'trampa', 'despega', 'miente', 'olvide'],
    gestures: [
      { at: 'roja', kind: 'wow' }, { at: 'mide', kind: 'point' }, { at: 'trampa', kind: 'stop' },
      { at: 'despega', kind: 'up' }, { at: 'miente', kind: 'wow' }, { at: 'Sigue', kind: 'point' }
    ],
    moves: [
      { at: 'pitot', n: 2, offset: -.35, to: { x: 860, y: 1180, s: .7, pose: 'stand' } },
      { at: 'cinta', n: 2, offset: -.3, to: 'corner' }
    ],
    sfx: [
      { time: 0, sound: 'whoosh-soft', gain: -15 }, { time: .05, sound: 'air-short', gain: -17 }, { time: .1, sound: 'pop', gain: -13 },
      { at: 'cinta', sound: 'tick', gain: -15 }, { at: 'roja', sound: 'pop2', gain: -12 },
      { at: 'Va', offset: -.1, sound: 'whoosh', gain: -15 }, { at: 'atada', sound: 'tick2', gain: -15 }, { at: 'tapa', sound: 'tick', gain: -14 }, { at: 'tubito', sound: 'tick3', gain: -15 }, { at: 'morro', sound: 'whoosh-short', gain: -15 },
      { at: 'tubo', offset: -.12, sound: 'whoosh', gain: -14 }, { at: 'aire', sound: 'air-long', gain: -15 }, { at: 'mide', sound: 'pop', gain: -14 }, { at: 'velocidad', sound: 'tick2', gain: -14 },
      { at: 'tapa', n: 2, sound: 'whoosh-short', gain: -14 }, { at: 'protege', sound: 'metal-click', gain: -12 }, { at: 'protege', offset: .1, sound: 'confirm2', gain: -15 },
      { at: 'avispa', offset: -.15, sound: 'whoosh-soft', gain: -16 }, { at: 'anidar', sound: 'bubble', gain: -15 }, { at: 'dentro', sound: 'thud', gain: -13 },
      { at: 'Pero', offset: -.12, sound: 'whoosh-drop', gain: -12 }, { at: 'propia', sound: 'tick', gain: -15 }, { at: 'trampa', sound: 'error', gain: -12 },
      { at: 'olvida', offset: -.2, sound: 'whoosh', gain: -14 }, { at: 'olvida', sound: 'tick2', gain: -14 }, { at: 'avión', n: 2, sound: 'air-long', gain: -13 }, { at: 'despega', sound: 'whoosh', gain: -12 }, { at: 'tubo', n: 2, sound: 'pop2', gain: -14 }, { at: 'tapado', sound: 'tick3', gain: -14 },
      { at: 'pitot', n: 2, offset: -.12, sound: 'whoosh-soft', gain: -15 }, { at: 'indicador', sound: 'pop', gain: -13 }, { at: 'velocidad', n: 2, sound: 'air-short', gain: -15 }, { at: 'miente', sound: 'hit', gain: -10 }, { at: 'miente', offset: .05, sound: 'error', gain: -14 },
      { at: 'cinta', n: 2, offset: -.12, sound: 'whoosh', gain: -14 }, { at: 'roja', n: 2, sound: 'sparkle', gain: -14 }, { at: 'vea', sound: 'step1', gain: -18 }, { at: 'nadie', sound: 'step2', gain: -18 },
      { at: 'olvide', sound: 'whoosh-short', gain: -13 }, { at: 'olvide', offset: .3, sound: 'confirm', gain: -12 },
      { at: 'Sigue', sound: 'sparkle', gain: -13 }
    ],
    tail: .7,
    scene
  };
};
