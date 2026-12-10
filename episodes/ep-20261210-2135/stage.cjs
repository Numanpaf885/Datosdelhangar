'use strict';
/* Example episode stage: "Este álabe del fan tiene una abolladura. ¿Despega?"
 * (the B5 test approved on 2026-12-10). Event relay: fan → nicked blade + ? →
 * technician measures (callout: depth, zones) → engine manual + limits bar →
 * 1/3 plane takes off → 2/3 the nick is blended smooth → 3/3 crack + X → new blade.
 * It uses word indices (S(7) = start of the 8th word); new stages should prefer
 * word text: words.start('abolladura'). See prompts/b5-stage.md. */
module.exports = ({ lib, words, tx, D }) => {
const S = q => words.start(q), E = q => words.end(q);
const INK = '#1E1C1A', RED = '#D7372C', WHITE = '#FBFAF8', GRAY = '#858079', LIGHT = '#B9B2A8', DARK = '#3A3733';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const mix = (a, b, u) => a + (b - a) * u;
const lin = (t, a, b) => clamp((t - a) / (b - a));
const out = u => 1 - Math.pow(1 - clamp(u), 3);
const inn = u => Math.pow(clamp(u), 3);
const io = u => { u = clamp(u); return u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
const back = u => { u = clamp(u); return 1 + 2.7 * Math.pow(u - 1, 3) + 1.7 * Math.pow(u - 1, 2); };
const r2 = x => Math.round(x * 100) / 100;
const G = (body, { x = 0, y = 0, s = 1, r = 0, o = 1 } = {}) => o <= 0.001 ? '' : `<g opacity="${r2(o)}" transform="translate(${r2(x)} ${r2(y)}) rotate(${r2(r)}) scale(${r2(s)})">${body}</g>`;
const P = (d, c = INK, w = 8, fill = 'none', extra = '') => `<path d="${d}" fill="${fill}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const pts = ps => ps.map((p, i) => `${i ? 'L' : 'M'}${r2(p[0])} ${r2(p[1])}`).join(' ');
function partial(ps, p) { // polyline truncated to fraction p of its length
  p = clamp(p); if (p <= 0) return [];
  const seg = []; let L = 0;
  for (let i = 1; i < ps.length; i++) { const l = Math.hypot(ps[i][0] - ps[i - 1][0], ps[i][1] - ps[i - 1][1]); seg.push(l); L += l; }
  let left = L * p; const res = [ps[0]];
  for (let i = 1; i < ps.length; i++) {
    if (left >= seg[i - 1]) { res.push(ps[i]); left -= seg[i - 1]; continue; }
    const u = left / seg[i - 1]; res.push([mix(ps[i - 1][0], ps[i][0], u), mix(ps[i - 1][1], ps[i][1], u)]); break;
  }
  return res;
}
const drawPoly = (ps, p, c = RED, w = 10, extra = '') => { const q = partial(ps, p); return q.length > 1 ? P(pts(q), c, w, 'none', extra) : ''; };
const arc = (cx, cy, r, a0, a1, n = 48) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
const cubic = (p0, p1, p2, p3, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, v = 1 - u; return [v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0], v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1]]; });
function hash(n) { let x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

/* ---------------- drawings ---------------- */
const FAN = { cx: 540, cy: 760, R: 330, N: 14 };
const ZT = [500, 790]; // where the nick lands after the push-in
function bladePolar(a, R) { // one fan blade, polar shape, returns polygon points
  const r1 = 80, r2 = R - 6, ps = [];
  for (let i = 0; i <= 12; i++) { const u = i / 12, r = mix(r1, r2, u), ang = a - 10 + 14 * u + 2 * u * u; ps.push([r, ang]); }
  for (let i = 12; i >= 0; i--) { const u = i / 12, r = mix(r1, r2, u), ang = a + 10 + 18 * u; ps.push([r, ang]); }
  return ps;
}
const polar = (cx, cy, r, a) => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)];
function dentPoint(phi) { const u = .74, r = mix(80, FAN.R - 6, u), a = phi - 10 + 14 * u + 2 * u * u; return polar(FAN.cx, FAN.cy, r, a); }
function fanFront(phi, dent) {
  const { cx, cy, R, N } = FAN; let s = '';
  s += `<circle cx="${cx}" cy="${cy}" r="${R + 36}" fill="${WHITE}" stroke="${INK}" stroke-width="12"/>`;
  s += `<circle cx="${cx}" cy="${cy}" r="${R + 4}" fill="${DARK}" stroke="${INK}" stroke-width="8"/>`;
  for (let i = 0; i < N; i++) {
    const a = phi + i * 360 / N, poly = bladePolar(a, R).map(([r, ang]) => polar(cx, cy, r, ang));
    s += P(pts(poly) + 'Z', INK, 5, WHITE);
    s += P(pts([polar(cx, cy, 120, a + 2), polar(cx, cy, R - 40, a + 18)]), LIGHT, 3);
  }
  if (dent > 0) { // small nick on the leading edge of blade 0
    const u = .74, r = mix(80, R - 6, u), a = phi - 10 + 14 * u + 2 * u * u;
    const p0 = polar(cx, cy, r - 14, a), p1 = polar(cx, cy, r, a + 4.2), p2 = polar(cx, cy, r + 14, a);
    s += P(pts([p0, p1, p2]), RED, 5, DARK, `opacity="${r2(dent)}"`);
  }
  s += `<circle cx="${cx}" cy="${cy}" r="76" fill="${WHITE}" stroke="${INK}" stroke-width="9"/>`;
  s += P(pts(arc(cx, cy, 40, phi, phi + 270, 30)), INK, 7);
  return s;
}
// Side view of one blade. Leading edge is the bottom edge (the nick cuts upward into it).
function edgeY(b, x) { const u = clamp((x - b.x0) / (b.x1 - b.x0)); return b.yc + mix(b.h0, b.h1, u); }
function topY(b, x) { const u = clamp((x - b.x0) / (b.x1 - b.x0)); return b.yc - mix(b.h0, b.h1, u); }
function bladeSide(b, { nick = null, crack = 0, hatch = 0, hatchRange = [360, 720], shine = -1 } = {}) {
  // b: {x0,x1,yc,h0,h1}; nick: {x,depth,width,k}
  const top = [], bot = [];
  for (let i = 0; i <= 30; i++) { const x = mix(b.x0, b.x1, i / 30); top.push([x, topY(b, x)]); }
  let edge = [];
  if (nick) {
    const xL = nick.x - nick.width / 2, xR = nick.x + nick.width / 2;
    for (let i = 30; i >= 0; i--) {
      const x = mix(b.x0, b.x1, i / 30);
      if (x < xR && x > xL) continue;
      if (x <= xL && !edge.notched) { // insert the nick once, travelling right→left
        const yR = edgeY(b, xR), yL = edgeY(b, xL), q = nick.depth / .75;
        edge.push(...cubic([xR, yR], [xR - nick.width * nick.k, yR - q], [xL + nick.width * nick.k, yL - q], [xL, yL], 26));
        edge.notched = true;
      }
      edge.push([x, edgeY(b, x)]);
    }
  } else for (let i = 30; i >= 0; i--) { const x = mix(b.x0, b.x1, i / 30); edge.push([x, edgeY(b, x)]); }
  const outline = [...top, [b.x1 + 10, b.yc], ...edge];
  const id = 'bl' + Math.round(b.x0) + Math.round(b.yc);
  let s = `<defs><clipPath id="${id}"><path d="${pts(outline)}Z"/></clipPath></defs>`;
  s += P(`M${b.x0} ${b.yc - b.h0 - 14}L${b.x0 - 56} ${b.yc - b.h0 + 6}L${b.x0 - 56} ${b.yc + b.h0 - 6}L${b.x0} ${b.yc + b.h0 + 14}Z`, INK, 8, '#D9D3CA');
  s += P(pts(outline) + 'Z', INK, 8, WHITE);
  s += `<g clip-path="url(#${id})">`;
  for (const f of [.45, .7]) s += P(pts(top.map(([x]) => [x, mix(topY(b, x), edgeY(b, x), f)])), '#D4CEC5', 4);
  if (hatch > 0) { let h = ''; for (let x = hatchRange[0] - 90; x < hatchRange[1]; x += 22) h += `M${x} ${b.yc + 120}L${x + 90} ${b.yc - 120}`; s += `<defs><clipPath id="${id}z"><rect x="${hatchRange[0]}" y="${b.yc - 200}" width="${hatchRange[1] - hatchRange[0]}" height="400"/></clipPath></defs><g clip-path="url(#${id}z)">` + P(h, RED, 5, 'none', `opacity="${r2(.55 * hatch)}"`) + '</g>'; }
  if (shine >= 0 && shine <= 1) { const x = mix(b.x0 - 150, b.x1 + 150, shine); s += `<path d="M${x} ${b.yc + 140}L${x + 70} ${b.yc + 140}L${x + 150} ${b.yc - 140}L${x + 80} ${b.yc - 140}Z" fill="#FFFFFF" opacity=".85"/>`; }
  s += `</g>`;
  if (crack > 0) {
    const x = 600, y = edgeY(b, x), c = [[x, y], [x + 13, y - 24], [x - 5, y - 46], [x + 12, y - 70], [x - 3, y - 94], [x + 8, y - 112]];
    s += drawPoly(c, crack, RED, 8);
  }
  return s;
}
function gauge() { // depth gauge: base bar on the edge, probe up into the nick, grip below
  return P('M-74 0L74 0', INK, 12) + P('M0 0L0 -36', RED, 7) + `<rect x="-11" y="4" width="22" height="104" rx="6" fill="${WHITE}" stroke="${INK}" stroke-width="7"/>` + P('M-6 30H6M-6 52H6M-6 74H6', INK, 3);
}
/* Ordinary anonymous stickman, B5 normal proportions (head60 trunk130 arm86+84 leg80+80). */
const N = lib.NORMAL;
function seg(p, A, a) { a *= Math.PI / 180; return [p[0] + Math.cos(a) * A, p[1] + Math.sin(a) * A]; }
function ik(sh, target, bendSign = 1) { // two-bone arm, fixed lengths, clamps reach with straight arm
  const [A, B] = N.arm, dx = target[0] - sh[0], dy = target[1] - sh[1], d = Math.min(Math.hypot(dx, dy), A + B - .01);
  const base = Math.atan2(dy, dx), cosA = (A * A + d * d - B * B) / (2 * A * d), a = base + bendSign * Math.acos(clamp(cosA, -1, 1));
  const el = [sh[0] + Math.cos(a) * A, sh[1] + Math.sin(a) * A];
  const b2 = Math.atan2(sh[1] + Math.sin(base) * d - el[1], sh[0] + Math.cos(base) * d - el[0]);
  return [sh, el, [el[0] + Math.cos(b2) * B, el[1] + Math.sin(b2) * B]];
}
function actor({ walk = 0, step = 0, hand = null, look = 0, mouth = 'smile' } = {}) {
  // local coords: hip (0,0), feet ≈ y+158. Returns svg + world-local hand point.
  const hip = [0, 0], sh = [0, -N.shoulderY * -1];
  const swing = walk * 26 * Math.sin(step);
  const legA = [seg(hip, 80, 108 + swing), null], legB = [seg(hip, 80, 72 - swing), null];
  legA[1] = seg(legA[0], 80, 92 + swing * .4); legB[1] = seg(legB[0], 80, 88 - swing * .4);
  const reach = hand ? ik(sh, hand, 1) : [sh, seg(sh, 86, 100 - swing * .5), null];
  if (!hand) reach[2] = seg(reach[1], 84, 92);
  const free = [sh, seg(sh, 86, 62 + swing * .5), null]; free[2] = seg(free[1], 84, 84);
  const L = ps => P(pts(ps), INK, N.bodyStroke);
  let s = L([hip, legA[0], legA[1]]) + L([hip, legB[0], legB[1]]) + L([hip, [0, N.bodyTopY]]) + L(free) + L(reach);
  const gx = clamp(look, -1, 1) * 12;
  s += `<circle cx="0" cy="${N.headCenterY}" r="${N.headRadius}" fill="${WHITE}" stroke="${INK}" stroke-width="${N.headStroke}"/>`;
  s += `<circle cx="${-22 + gx}" cy="${N.headCenterY - 8}" r="7" fill="${INK}"/><circle cx="${22 + gx}" cy="${N.headCenterY - 8}" r="7" fill="${INK}"/>`;
  s += mouth === 'o' ? `<circle cx="${gx * .5}" cy="${N.headCenterY + 26}" r="9" fill="${WHITE}" stroke="${INK}" stroke-width="5"/>` : P(`M${-18 + gx * .5} ${N.headCenterY + 20}Q${gx * .5} ${N.headCenterY + 36} ${18 + gx * .5} ${N.headCenterY + 20}`, INK, 7);
  return { svg: s, hand: reach[2] };
}
function plane() { // airliner, side view, nose to the right; origin at main gear contact
  let s = '';
  s += P('M-170 -78L-232 -178L-196 -178L-118 -84Z', INK, 7, RED); // fin
  s += P('M-250 -70Q-250 -112 -200 -112L170 -112Q232 -112 262 -84Q276 -70 262 -58Q240 -40 170 -40L-196 -40Q-236 -40 -250 -70Z', INK, 8, WHITE); // fuselage
  s += P('M210 -100Q236 -100 248 -84L214 -84Z', INK, 4, '#9FB3C8');
  for (let x = -150; x <= 150; x += 34) s += `<circle cx="${x}" cy="-86" r="7" fill="#9FB3C8" stroke="${INK}" stroke-width="3"/>`;
  s += P('M-40 -58L-118 -10L-84 -10L40 -58Z', INK, 7, '#E7E1D8'); // wing
  s += P('M-40 -34Q-40 -48 -10 -48L40 -48Q58 -48 58 -34Q58 -20 40 -20L-10 -20Q-40 -20 -40 -34Z', INK, 6, WHITE); // engine
  s += P('M-26 -40L-26 -6M150 -40L150 -14', INK, 6) + `<circle cx="-26" cy="0" r="11" fill="${DARK}" stroke="${INK}" stroke-width="4"/><circle cx="150" cy="-6" r="9" fill="${DARK}" stroke="${INK}" stroke-width="4"/>`;
  return s;
}
function check(cx, cy, size, p, c = RED, w = 22) { return drawPoly([[cx - size * .5, cy], [cx - size * .14, cy + size * .34], [cx + size * .55, cy - size * .42]], p, c, w); }
function star(x, y, r, o) { if (o <= 0) return ''; const k = r * .28; return `<path d="M${x} ${y - r}Q${x + k} ${y - k} ${x + r} ${y}Q${x + k} ${y + k} ${x} ${y + r}Q${x - k} ${y + k} ${x - r} ${y}Q${x - k} ${y - k} ${x} ${y - r}Z" fill="${RED}" opacity="${r2(o)}"/>`; }

/* ---------------- manual (book) ---------------- */
const BAR = { x0: 150, x1: 930, y: 868, seg: 260 };
function manual(t, tx) {
  const tIn = S(20), tOpen = S(22), tBar = S(25) - .1;
  const enter = out(lin(t, tIn - .02, tIn + .32)), open = lin(t, tOpen - .05, tOpen + .3);
  let s = '';
  if (open < .5) { // closed cover flying in, then folding about its spine
    const fold = 1 - io(open * 2);
    const cover = `<rect x="-230" y="-300" width="460" height="600" rx="10" fill="${WHITE}" stroke="${INK}" stroke-width="10"/>` +
      `<rect x="-230" y="-300" width="54" height="600" fill="${RED}" stroke="${INK}" stroke-width="10"/>` +
      tx('MANUAL', 'Anton-0.ttf', 86, INK, 28, -90, 'middle') + tx('DEL MOTOR', 'Anton-0.ttf', 60, INK, 28, -10, 'middle') +
      `<circle cx="28" cy="130" r="74" fill="none" stroke="${RED}" stroke-width="10"/>` + [0, 1, 2, 3, 4, 5].map(i => P(pts([polar(28, 130, 18, i * 60), polar(28, 130, 64, i * 60 + 24)]), RED, 8)).join('');
    const x = mix(540 + 760, 540, enter), r = mix(16, -3, enter);
    s += `<g transform="translate(${r2(x)} 760) rotate(${r2(r)}) translate(-230 0) scale(${r2(Math.max(.02, fold))} 1) translate(230 0)">${cover}</g>`;
  }
  if (open >= .5) {
    const u = out((open - .5) * 2);
    const spread = (() => {
      let p = `<path d="M100 480Q320 452 540 492Q760 452 980 480L980 1040Q760 1012 540 1052Q320 1012 100 1040Z" fill="${WHITE}" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>` + P('M540 492L540 1052', INK, 6);
      for (let i = 0; i < 5; i++) p += P(`M${600} ${560 + i * 40}L${600 + (i % 2 ? 260 : 330)} ${555 + i * 40}`, LIGHT, 7);
      // mini blade with a nick on the left page: what is being compared
      p += P('M150 610L470 625L470 660L150 690Z', INK, 6, WHITE) + P('M290 681Q300 652 312 680', RED, 6, '#D9D3CA') + P('M300 648L300 610M300 700L300 740', RED, 5);
      p += P('M150 760L480 760M150 800L420 800', LIGHT, 7);
      return p;
    })();
    s += G(spread, { x: 540 * (1 - mix(.7, 1, u)), y: 766 * (1 - mix(.7, 1, u)), s: mix(.7, 1, u), o: u });
    // limits bar: VUELA | PULIR | CAMBIAR
    const b = clamp(out(lin(t, tBar, tBar + .45)));
    if (b > 0) {
      const w = (BAR.x1 - BAR.x0) * b;
      s += `<defs><clipPath id="barclip"><rect x="${BAR.x0 - 8}" y="${BAR.y - 40}" width="${r2(w + 16)}" height="80"/></clipPath></defs><g clip-path="url(#barclip)">`;
      s += `<rect x="${BAR.x0}" y="${BAR.y - 24}" width="${BAR.seg}" height="48" fill="${WHITE}" stroke="${INK}" stroke-width="7"/>`;
      let h = ''; for (let x = BAR.x0 + BAR.seg; x < BAR.x0 + 2 * BAR.seg; x += 18) h += `M${x} ${BAR.y + 24}L${x + 24} ${BAR.y - 24}`;
      s += `<rect x="${BAR.x0 + BAR.seg}" y="${BAR.y - 24}" width="${BAR.seg}" height="48" fill="#E4DED5" stroke="${INK}" stroke-width="7"/>` + P(h, GRAY, 4);
      s += `<rect x="${BAR.x0 + 2 * BAR.seg}" y="${BAR.y - 24}" width="${BAR.seg}" height="48" fill="${RED}" stroke="${INK}" stroke-width="7"/></g>`;
      ['VUELA', 'PULIR', 'CAMBIAR'].forEach((label, i) => {
        const p = back(lin(t, tBar + .25 + i * .1, tBar + .45 + i * .1));
        if (p > 0) s += G(tx(label, 'Anton-0.ttf', 44, i === 2 ? RED : INK, 0, 0, 'middle'), { x: BAR.x0 + BAR.seg * (i + .5), y: BAR.y - 44, s: Math.max(.01, p) });
      });
    }
    // marker compares the nick against the limits, then settles on each outcome
    const tm = S(27) - .1;
    const mIn = lin(t, tm, tm + .25);
    if (mIn > 0) {
      const c = i => BAR.x0 + BAR.seg * (i + .5);
      let mx = mix(BAR.x0 + 30, BAR.x1 - 40, io(lin(t, tm, S(29))));
      mx = mix(mx, c(1), io(lin(t, S(29), S(29) + .45)));
      mx = mix(mx, c(0), io(lin(t, S(30) + .05, S(31) + .2)));
      mx = mix(mx, c(1), io(lin(t, S(36), S(37) + .1)));
      mx = mix(mx, c(2), io(lin(t, S(46), S(47) + .1)));
      s += G(P('M0 -6L-20 28L20 28Z', INK, 5, RED) + P('M-34 46L34 46L34 76L-34 76Z', INK, 5, WHITE) + P('M-8 46Q0 30 8 46', RED, 5, '#D9D3CA'), { x: mx, y: BAR.y + 30, o: mIn });
    }
  }
  return s;
}

/* ---------------- scene ---------------- */
function scene(t) {
  let s = '';
  // ---- 1. the fan stops; push into the nicked blade; "?" ----
  const t1x = S(8) - .12;
  if (t < S(8) + .3) {
    const stopU = lin(t, 0, E(3) + .3), phi = -58 - 150 * Math.pow(1 - stopU, 2);
    const z = io(lin(t, S(6) - .05, S(6) + .5)), k = 1 + .9 * z, Dp = dentPoint(phi), T = [mix(Dp[0], ZT[0], z), mix(Dp[1], ZT[1], z)];
    const exit = lin(t, t1x, S(8) + .3), ex = -1100 * inn(exit), eo = 1 - exit;
    const enter = out(lin(t, 0, .3));
    let fan = `<g transform="translate(${r2(T[0] - k * Dp[0])} ${r2(T[1] - k * Dp[1])}) scale(${r2(k)})">${fanFront(phi, z)}</g>`;
    fan = G(fan, { x: ex, y: (1 - enter) * -40, o: eo });
    s += fan;
    const ring = lin(t, S(6) + .3, S(6) + .62);
    if (ring > 0) {
      s += G(drawPoly(arc(ZT[0], ZT[1], 64, -90, 270, 60), ring, RED, 10), { x: ex, o: eo });
      const tick = out(lin(t, S(6) + .5, S(6) + .75));
      if (tick > 0) s += G([0, 60, 120, 180, 240, 300].map(a => P(pts([polar(ZT[0], ZT[1], 82, a + 15), polar(ZT[0], ZT[1], 82 + 26 * tick, a + 15)]), RED, 7)).join(''), { x: ex, o: eo * (1 - lin(t, S(7), S(7) + .4)) });
    }
    const q = back(lin(t, S(7) - .04, S(7) + .22));
    if (q > 0) s += G(tx('?', 'Anton-0.ttf', 300, RED, 0, 100, 'middle'), { x: 870 + ex * .6, y: 470, s: Math.max(.01, q) * (1 + .04 * Math.sin((t - S(7)) * 9)), r: 6 * Math.sin((t - S(7)) * 5), o: eo });
  }
  // ---- 2. the technician measures depth and zone ----
  const B1 = { x0: 110, x1: 690, yc: 620, h0: 78, h1: 42 };
  const t2 = S(8) - .1, t2x = S(20) - .1;
  if (t > t2 - .01 && t < S(20) + .3) {
    const exit = lin(t, t2x, S(20) + .3), ex = -1100 * inn(exit), eo = 1 - exit;
    const bIn = out(lin(t, t2, t2 + .35));
    const nick = { x: 640, depth: 30, width: 56, k: .42 };
    let blade = bladeSide(B1, { nick, hatchRange: [500, 700], hatch: out(lin(t, S(18) + .05, S(18) + .35)) });
    // zones A/B/C on the blade
    const zl = lin(t, S(18) - .25, S(18) + .1);
    for (const [i, x] of [[0, 300], [1, 500]]) {
      const p = clamp(zl * 1.6 - i * .5);
      if (p > 0) { const y0 = topY(B1, x) - 50, y1 = edgeY(B1, x) + 50; blade += drawPoly([[x, y0], [x, y1]], p, INK, 6, 'stroke-dasharray="14 12"'); }
    }
    ['A', 'B', 'C'].forEach((L, i) => { const p = back(lin(t, S(18) - .05 + i * .07, S(18) + .2 + i * .07)); const x = [205, 400, 572][i]; if (p > 0) blade += G(tx(L, 'Anton-0.ttf', 60, i === 2 ? RED : LIGHT, 0, 22, 'middle'), { x, y: B1.yc, s: Math.max(.01, p) }); });
    // magnified callout: the nick's depth, measured
    const cp = back(lin(t, S(12) - .08, S(12) + .22)), dp = lin(t, S(12) + .1, S(12) + .5);
    if (cp > 0) {
      const C = [320, 940], R = 172, nx = nick.x, ny = edgeY(B1, nick.x) - 10;
      const ang = Math.atan2(ny - C[1], nx - C[0]), edgeP = [C[0] + Math.cos(ang) * R, C[1] + Math.sin(ang) * R];
      blade += drawPoly([[nx, ny], edgeP], clamp(cp), INK, 4, 'stroke-dasharray="10 8"');
      let inner = `<circle cx="0" cy="0" r="${R}" fill="${WHITE}" stroke="${INK}" stroke-width="9"/>`;
      inner += `<defs><clipPath id="callclip"><circle cx="0" cy="0" r="${R - 5}"/></clipPath></defs><g clip-path="url(#callclip)">`;
      const yE = 40, q = 74 / .75;
      inner += P(`M-200 -200L200 -200L200 ${yE}L70 ${yE}` + 'C' + `${70 - 120 * .42} ${yE - q} ${-70 + 120 * .42} ${yE - q} -70 ${yE}` + `L-200 ${yE}Z`, INK, 8, WHITE);
      inner += P('M-200 -60L200 -60M-200 -10L200 -10', '#D4CEC5', 4);
      inner += drawPoly([[-150, yE], [150, yE]], dp, RED, 5, 'stroke-dasharray="10 9"');
      inner += drawPoly([[0, yE], [0, yE - 74]], dp, RED, 7);
      if (dp > .6) inner += P(`M-13 ${yE - 58}L0 ${yE - 76}L13 ${yE - 58}M-13 ${yE - 16}L0 ${yE + 2}L13 ${yE - 16}`, RED, 7);
      inner += '</g>';
      blade += G(inner, { x: C[0], y: C[1], s: Math.max(.01, cp) });
    }
    s += G(blade, { x: ex + (1 - bIn) * 900, o: eo * bIn });
    // technician walks in, raises the gauge to the nick
    const walkU = out(lin(t, t2 + .05, t2 + .65)), feetY = 1130, sc = 1.3;
    const hx = mix(1260, 830, walkU), hipY = feetY - 158 * sc;
    const contact = io(lin(t, S(10) - .3, S(10) + .02));
    const grip = [nick.x, edgeY(B1, nick.x) + 60], low = [hx - 70, hipY + 40];
    const handW = [mix(low[0], grip[0], contact), mix(low[1], grip[1], contact)];
    const handL = [(handW[0] - hx) / sc, (handW[1] - hipY) / sc];
    const a = actor({ walk: 1 - lin(t, t2 + .5, t2 + .7), step: (t - t2) * 11, hand: handL, look: -.8, mouth: t > S(12) ? 'o' : 'smile' });
    const realHand = [hx + a.hand[0] * sc, hipY + a.hand[1] * sc];
    const gaugeS = G(G(gauge(), { y: -60 }), { x: realHand[0], y: realHand[1], r: mix(-24, 0, contact) });
    s += G(G(a.svg, { x: hx, y: hipY, s: sc }) + gaugeS, { x: ex, o: eo });
  }
  // ---- 3–6. the manual and its three outcomes ----
  const t3 = S(20) - .02;
  if (t > t3) {
    const c = io(lin(t, S(30) - .05, S(30) + .3)), sc = mix(1, .4, c);
    s += `<g transform="translate(${r2(mix(0, 20, c))} ${r2(mix(0, 143, c))}) scale(${r2(sc)})">${manual(t, tx)}</g>`;
  }
  // 1/3 — within limits: it flies as it is
  if (t > S(30) && t < S(36) + .4) {
    const gl = lin(t, S(30) + .1, S(30) + .5);
    s += drawPoly([[60, 1062], [1020, 1062]], gl, LIGHT, 6);
    const roll = out(lin(t, S(30) + .15, S(32) + .1)), tk = lin(t, S(33) - .12, S(33) + .95), up = inn(tk);
    const x = mix(-320, 400, roll) + 980 * up, y = 1050 - 700 * up * up - 120 * up, r = -16 * clamp(tk * 3);
    if (tk > 0 && tk < 1) for (let i = 0; i < 3; i++) s += P(`M${r2(x - 300 - i * 40)} ${r2(y - 40 - i * 28)}L${r2(x - 420 - i * 60)} ${r2(y - 30 - i * 28 + 40 * up)}`, LIGHT, 7, 'none', `opacity="${r2(.9 - i * .25)}"`);
    s += G(plane(), { x, y, r, s: 1.05 });
    const ck = lin(t, S(35) - .08, S(35) + .22);
    if (ck > 0) s += G(check(330, 790, 200, ck), { o: 1 - lin(t, S(36) - .1, S(36) + .12) });
  }
  // 2/3 — repairable: blended into a smooth curve
  const B2 = { x0: 110, x1: 1000, yc: 760, h0: 96, h1: 52 };
  if (t > S(36) && t < S(46) + .35) {
    const bin = out(lin(t, S(36), S(36) + .35)), bx = lin(t, S(46) - .05, S(46) + .3);
    const m = io(lin(t, S(40), S(45) + .15));
    const nick = { x: 560, depth: mix(70, 20, m), width: mix(96, 300, m), k: mix(.42, .3, m) };
    let blade = bladeSide(B2, { nick });
    const cv = lin(t, S(44) - .05, S(44) + .4);
    if (cv > 0) { const yR = edgeY(B2, 710), yL = edgeY(B2, 410), q = 20 / .75; blade += drawPoly(cubic([710, yR + 14], [710 - 90, yR + 14 - q], [410 + 90, yL + 14 - q], [410, yL + 14], 30), cv, RED, 6, 'stroke-dasharray="14 10"'); }
    // the file rubs along the nick
    const fin = out(lin(t, S(38) - .12, S(38) + .25)), fout = lin(t, S(45) + .2, S(45) + .5);
    if (fin > 0 && fout < 1) {
      const rub = lin(t, S(40) - .05, S(45)) > 0 && t < S(45) ? Math.sin((t - S(40)) * 2 * Math.PI * 1.7) : 0;
      const fx = mix(1300, 560, fin) + 90 * rub + 700 * inn(fout), fy = edgeY(B2, 560) + 26;
      let file = `<rect x="-200" y="-20" width="330" height="40" rx="6" fill="#E4DED5" stroke="${INK}" stroke-width="7"/>`;
      let h = ''; for (let i = -190; i < 120; i += 16) h += `M${i} 18L${i + 14} -18`; file += P(h, GRAY, 3);
      file += `<rect x="130" y="-26" width="150" height="52" rx="22" fill="${RED}" stroke="${INK}" stroke-width="7"/>`;
      blade += G(file, { x: fx, y: fy, o: 1 - fout });
      if (Math.abs(rub) > 0 && t < S(45)) for (let i = 0; i < 7; i++) { // sparks from the contact
        const ph = ((t - S(40)) * 3 + hash(i)) % 1, a = -150 + 120 * hash(i + 9), L = 30 + 60 * ph;
        const p0 = [560 + 40 * rub, fy - 18], p1 = [p0[0] + Math.cos(a * Math.PI / 180) * L, p0[1] + Math.sin(a * Math.PI / 180) * L * -1];
        blade += P(pts([[mix(p0[0], p1[0], .6), mix(p0[1], p1[1], .6)], p1]), i % 2 ? RED : '#F28C28', 5, 'none', `opacity="${r2(1 - ph)}"`);
      }
    }
    const ck = lin(t, S(45) - .05, S(45) + .25);
    if (ck > 0) blade += check(840, 560, 150, ck);
    s += G(blade, { x: -1100 * inn(bx), y: (1 - bin) * 520, o: (1 - bx) * bin });
  }
  // 3/3 — crack or out of limits: new blade
  if (t > S(46) - .05) {
    const bin = out(lin(t, S(46) - .05, S(46) + .3));
    const crack = lin(t, S(47) - .02, S(47) + .38), shake = crack > .9 ? 4 * Math.sin(t * 70) * (1 - lin(t, S(47) + .38, S(47) + .6)) : 0;
    const xs = back(lin(t, S(51) - .04, S(51) + .18)), drop = inn(lin(t, S(52) - .02, S(52) + .45));
    let old = bladeSide(B2, { crack });
    if (xs > 0) old += G(P('M-110 -110L110 110M110 -110L-110 110', RED, 30), { x: 600, y: 760, s: mix(1.7, 1, Math.min(1, xs)) * Math.max(.01, Math.min(xs, 1.2)), o: clamp(xs * 3) });
    if (drop < 1) s += G(old, { x: (1 - bin) * 1100 + shake + 120 * drop, y: 620 * drop, r: 0, o: 1 - clamp(drop * 1.8) });
    const nIn = out(lin(t, S(52) + .08, S(52) + .5));
    if (nIn > 0) {
      s += G(bladeSide(B2, { shine: lin(t, S(53), S(53) + .85) }), { x: (1 - nIn) * 1100 });
      const sp = [[300, 610, .0], [860, 640, .12], [520, 905, .24], [980, 860, .36], [180, 870, .48]];
      for (const [x, y, d] of sp) { const k = lin(t, S(53) + d, S(53) + d + .3); if (k > 0) s += star(x, y, 30 * back(k) * (1 + .25 * Math.sin((t - S(53) - d) * 7)), 1); }
    }
  }
  return s;
}

return {
  titles: [
    { time: 0, parts: [['¿DESPEGA?', 'ink']] },
    { at: 8, offset: -.1, parts: [['PRIMERO,', 'ink'], ['MEDIR', 'red']] },
    { at: 20, offset: -.1, parts: [['EL MANUAL', 'ink'], ['DECIDE', 'red']] }
  ],
  keys: ['abolladura', 'Despega', 'mide', 'zona', { at: 'límites' }, 'Vuela', 'pule', 'grieta', 'nuevo'],
  punch: ['abolladura', 'Despega', 'mide', 'Vuela', 'pule', 'grieta', { at: 'límites', n: 3 }, 'nuevo'],
  gestures: [{ at: 'Despega', kind: 'palms' }, { at: 'mide', kind: 'point' }, { at: 'manual', kind: 'present' }, { at: 'Vuela', kind: 'up' }, { at: 'pule', kind: 'rub' }, { at: 'nuevo', kind: 'palms' }],
  counter: [{ at: 30, label: '1/3' }, { at: 36, label: '2/3' }, { at: 46, label: '3/3' }],
  sfx: [
    { time: 0, sound: 'air-short', gain: -16 },
    { at: 6, offset: -.08, sound: 'whoosh', gain: -13 }, { at: 6, offset: .32, sound: 'tick', gain: -14 },
    { at: 7, offset: -.02, sound: 'pop', gain: -11 },
    { at: 8, offset: .12, sound: 'step1', gain: -20 }, { at: 8, offset: .38, sound: 'step2', gain: -20 },
    { at: 10, offset: .02, sound: 'metal-click', gain: -12 }, { at: 12, offset: -.06, sound: 'pop2', gain: -14 },
    { at: 18, offset: -.22, sound: 'tick2', gain: -14 }, { at: 18, offset: -.02, sound: 'tick', gain: -14 },
    { at: 20, offset: -.04, sound: 'whoosh-soft', gain: -14 }, { at: 20, offset: .3, sound: 'book-place', gain: -11 },
    { at: 22, offset: -.04, sound: 'book-open', gain: -10 }, { at: 22, offset: .12, sound: 'page-flip', gain: -14 },
    { at: 25, offset: -.08, sound: 'tick3', gain: -14 }, { at: 27, offset: -.08, sound: 'tick', gain: -18 }, { at: 29, sound: 'tick', gain: -18 },
    { at: 30, sound: 'click', gain: -14 }, { at: 33, offset: -.25, sound: 'air-long', gain: -12 }, { at: 35, offset: -.06, sound: 'confirm', gain: -13 },
    { at: 36, sound: 'click', gain: -14 }, { at: 40, sound: 'rub1', gain: -19 }, { at: 40, offset: .29, sound: 'rub2', gain: -19 }, { at: 40, offset: .59, sound: 'rub3', gain: -19 }, { at: 40, offset: .88, sound: 'rub2', gain: -19 },
    { at: 45, offset: -.05, sound: 'confirm2', gain: -13 }, { at: 46, sound: 'click', gain: -14 },
    { at: 47, offset: -.02, sound: 'crack', gain: -11 }, { at: 51, offset: -.02, sound: 'hit', gain: -11 },
    { at: 52, offset: -.02, sound: 'whoosh-drop', gain: -13 }, { at: 52, offset: .12, sound: 'whoosh-short', gain: -14 }, { at: 53, sound: 'sparkle', gain: -12 }
  ],
  scene
};
};
