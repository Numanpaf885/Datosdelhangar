'use strict';
/* Drawing library for episode stages (B5 look: warm paper, dark ink, red accents).
 * Everything returns SVG strings in frame coordinates (1080×1920).
 * The stage area is x 40–1040, y 300–1190 (title above, presenter/captions below). */
const INK = '#1E1C1A', RED = '#D7372C', WHITE = '#FBFAF8', GRAY = '#858079', LIGHT = '#B9B2A8', DARK = '#3A3733',
  PAPER = '#EBE7E1', ORANGE = '#F28C28', NAVY = '#1D2B4F', SKY = '#9FB3C8', SHADE = '#D9D3CA', LINE = '#D4CEC5';
const STAGE = { x: 40, y: 300, w: 1000, h: 890, cx: 540, cy: 745 };
/* ---------- math & easing ---------- */
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const mix = (a, b, u) => a + (b - a) * u;
const lin = (t, a, b) => clamp((t - a) / (b - a));           // 0→1 between times a and b
const out = u => 1 - Math.pow(1 - clamp(u), 3);               // fast start, soft landing
const inn = u => Math.pow(clamp(u), 3);                       // soft start, fast exit
const io = u => { u = clamp(u); return u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
const back = u => { u = clamp(u); return 1 + 2.7 * Math.pow(u - 1, 3) + 1.7 * Math.pow(u - 1, 2); }; // overshoot pop
const r2 = x => Math.round(x * 100) / 100;
function hash(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
const polar = (cx, cy, r, aDeg) => [cx + r * Math.cos(aDeg * Math.PI / 180), cy + r * Math.sin(aDeg * Math.PI / 180)];
/* ---------- svg helpers ---------- */
/** Group with translate/rotate/scale/opacity. Omitted when invisible. */
const G = (body, { x = 0, y = 0, s = 1, r = 0, o = 1 } = {}) => o <= .001 || !body ? '' : `<g opacity="${r2(clamp(o))}" transform="translate(${r2(x)} ${r2(y)}) rotate(${r2(r)}) scale(${r2(Math.max(.001, s))})">${body}</g>`;
/** Scale/rotate a group about a pivot point. */
const about = (body, px, py, { s = 1, r = 0, o = 1, x = 0, y = 0 } = {}) => G(`<g transform="translate(${r2(px)} ${r2(py)}) rotate(${r2(r)}) scale(${r2(Math.max(.001, s))}) translate(${r2(-px)} ${r2(-py)})">${body}</g>`, { x, y, o });
const P = (d, c = INK, w = 8, fill = 'none', extra = '') => `<path d="${d}" fill="${fill}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const pts = ps => ps.map((p, i) => `${i ? 'L' : 'M'}${r2(p[0])} ${r2(p[1])}`).join(' ');
const circle = (cx, cy, r, fill = WHITE, stroke = INK, w = 8) => `<circle cx="${r2(cx)}" cy="${r2(cy)}" r="${r2(r)}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
const rect = (x, y, w, h, fill = WHITE, stroke = INK, sw = 8, rx = 8) => `<rect x="${r2(x)}" y="${r2(y)}" width="${r2(w)}" height="${r2(h)}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
function partial(ps, p) { // polyline truncated to fraction p of its length
  p = clamp(p); if (p <= 0 || ps.length < 2) return [];
  const seg = []; let L = 0;
  for (let i = 1; i < ps.length; i++) { const l = Math.hypot(ps[i][0] - ps[i - 1][0], ps[i][1] - ps[i - 1][1]); seg.push(l); L += l; }
  let left = L * p; const res = [ps[0]];
  for (let i = 1; i < ps.length; i++) {
    if (left >= seg[i - 1]) { res.push(ps[i]); left -= seg[i - 1]; continue; }
    const u = seg[i - 1] ? left / seg[i - 1] : 0; res.push([mix(ps[i - 1][0], ps[i][0], u), mix(ps[i - 1][1], ps[i][1], u)]); break;
  }
  return res;
}
/** Draw a polyline progressively (p 0→1): use it for lines, arrows, cracks, rings, checks. */
const drawPoly = (ps, p, c = RED, w = 10, extra = '') => { const q = partial(ps, p); return q.length > 1 ? P(pts(q), c, w, 'none', extra) : ''; };
const arc = (cx, cy, r, a0, a1, n = 48) => Array.from({ length: n + 1 }, (_, i) => polar(cx, cy, r, a0 + (a1 - a0) * i / n));
const cubic = (p0, p1, p2, p3, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, v = 1 - u; return [v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0], v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1]]; });
/** Arrow drawn progressively from (x1,y1) to (x2,y2); head appears when the line is complete. */
function arrow(x1, y1, x2, y2, p = 1, c = RED, w = 10) {
  let s = drawPoly([[x1, y1], [x2, y2]], p, c, w);
  if (p > .85) { const a = Math.atan2(y2 - y1, x2 - x1), L = 26 + w; s += P(pts([[x2 - L * Math.cos(a - .45), y2 - L * Math.sin(a - .45)], [x2, y2], [x2 - L * Math.cos(a + .45), y2 - L * Math.sin(a + .45)]]), c, w); }
  return s;
}
const check = (cx, cy, size, p, c = RED, w = 22) => drawPoly([[cx - size * .5, cy], [cx - size * .14, cy + size * .34], [cx + size * .55, cy - size * .42]], p, c, w);
const cross = (cx, cy, size, p, c = RED, w = 28) => drawPoly([[cx - size / 2, cy - size / 2], [cx + size / 2, cy + size / 2]], clamp(p * 2), c, w) + drawPoly([[cx + size / 2, cy - size / 2], [cx - size / 2, cy + size / 2]], clamp(p * 2 - 1), c, w);
function star(x, y, r, o = 1, c = RED) { if (o <= 0 || r <= 0) return ''; const k = r * .28; return `<path d="M${r2(x)} ${r2(y - r)}Q${r2(x + k)} ${r2(y - k)} ${r2(x + r)} ${r2(y)}Q${r2(x + k)} ${r2(y + k)} ${r2(x)} ${r2(y + r)}Q${r2(x - k)} ${r2(y + k)} ${r2(x - r)} ${r2(y)}Q${r2(x - k)} ${r2(y - k)} ${r2(x)} ${r2(y - r)}Z" fill="${c}" opacity="${r2(o)}"/>`; }
/** Sparks/rays bursting from a point (deterministic). */
function burst(x, y, t0, t, { n = 8, r0 = 30, r1 = 90, c = RED, w = 7, dur = .45 } = {}) {
  const u = lin(t, t0, t0 + dur); if (u <= 0 || u >= 1) return ''; let s = '';
  for (let i = 0; i < n; i++) { const a = i * 360 / n + 20 * hash(i), a0 = mix(r0, r1, out(u) * .6), a1 = mix(r0, r1, out(u)); s += P(pts([polar(x, y, a0, a), polar(x, y, a1, a)]), c, w, 'none', `opacity="${r2(1 - u)}"`); }
  return s;
}
/** Magnifier callout: circle with clipped content `inner` drawn in local coords around (0,0). */
let calloutN = 0;
function magnifier(cx, cy, R, inner, p = 1, from = null) {
  if (p <= 0) return ''; const id = 'mag' + (calloutN++ % 1000);
  let s = '';
  if (from) { const a = Math.atan2(from[1] - cy, from[0] - cx); s += drawPoly([from, [cx + Math.cos(a) * R, cy + Math.sin(a) * R]], clamp(p), INK, 4, 'stroke-dasharray="10 8"'); }
  s += G(`<circle cx="0" cy="0" r="${R}" fill="${WHITE}" stroke="${INK}" stroke-width="9"/><defs><clipPath id="${id}"><circle cx="0" cy="0" r="${R - 5}"/></clipPath></defs><g clip-path="url(#${id})">${inner}</g>`, { x: cx, y: cy, s: Math.max(.01, back(p)) });
  return s;
}
/* ---------- aviation drawings ---------- */
/** Turbofan seen from the front. phi = blade rotation (deg). dent = 0..1 shows a red nick on blade 0. */
function fanFront(cx, cy, R, phi = 0, { dent = 0, blades = 14 } = {}) {
  let s = circle(cx, cy, R + 36, WHITE, INK, 12) + circle(cx, cy, R + 4, DARK, INK, 8);
  const bladePoly = a => { const r1 = 80, rr = R - 6, ps = []; for (let i = 0; i <= 12; i++) { const u = i / 12; ps.push(polar(cx, cy, mix(r1, rr, u), a - 10 + 14 * u + 2 * u * u)); } for (let i = 12; i >= 0; i--) { const u = i / 12; ps.push(polar(cx, cy, mix(r1, rr, u), a + 10 + 18 * u)); } return ps; };
  for (let i = 0; i < blades; i++) { const a = phi + i * 360 / blades; s += P(pts(bladePoly(a)) + 'Z', INK, 5, WHITE) + P(pts([polar(cx, cy, 120, a + 2), polar(cx, cy, R - 40, a + 18)]), LIGHT, 3); }
  if (dent > 0) { const u = .74, r = mix(80, R - 6, u), a = phi - 10 + 14 * u + 2 * u * u; s += P(pts([polar(cx, cy, r - 14, a), polar(cx, cy, r, a + 4.2), polar(cx, cy, r + 14, a)]), RED, 5, DARK, `opacity="${r2(dent)}"`); }
  s += circle(cx, cy, 76, WHITE, INK, 9) + P(pts(arc(cx, cy, 40, phi, phi + 270, 30)), INK, 7);
  return s;
}
/** Point of the nick on blade 0 of fanFront (for zooms/rings). */
function fanDentPoint(cx, cy, R, phi) { const u = .74; return polar(cx, cy, mix(80, R - 6, u), phi - 10 + 14 * u + 2 * u * u); }
/** Fan blade side view. b = {x0,x1,yc,h0,h1}: root x0 (half-thickness h0) → tip x1 (h1).
 *  Leading edge = bottom edge. nick = {x,depth,width,k}: a nick cut up into the edge (k .42 sharp → .3 smooth). */
const bladeEdgeY = (b, x) => b.yc + mix(b.h0, b.h1, clamp((x - b.x0) / (b.x1 - b.x0)));
const bladeTopY = (b, x) => b.yc - mix(b.h0, b.h1, clamp((x - b.x0) / (b.x1 - b.x0)));
let bladeN = 0;
function bladeSide(b, { nick = null, crack = 0, crackX = 600, hatch = 0, hatchRange = [360, 720], shine = -1 } = {}) {
  const top = []; for (let i = 0; i <= 30; i++) { const x = mix(b.x0, b.x1, i / 30); top.push([x, bladeTopY(b, x)]); }
  const edge = []; let notched = false;
  for (let i = 30; i >= 0; i--) {
    const x = mix(b.x0, b.x1, i / 30);
    if (nick) {
      const xL = nick.x - nick.width / 2, xR = nick.x + nick.width / 2;
      if (x < xR && x > xL) continue;
      if (x <= xL && !notched) { const yR = bladeEdgeY(b, xR), yL = bladeEdgeY(b, xL), q = nick.depth / .75, k = nick.k ?? .42; edge.push(...cubic([xR, yR], [xR - nick.width * k, yR - q], [xL + nick.width * k, yL - q], [xL, yL], 26)); notched = true; }
    }
    edge.push([x, bladeEdgeY(b, x)]);
  }
  const outline = [...top, [b.x1 + 10, b.yc], ...edge], id = 'bl' + (bladeN++ % 1000);
  let s = `<defs><clipPath id="${id}"><path d="${pts(outline)}Z"/></clipPath></defs>`;
  s += P(`M${b.x0} ${b.yc - b.h0 - 14}L${b.x0 - 56} ${b.yc - b.h0 + 6}L${b.x0 - 56} ${b.yc + b.h0 - 6}L${b.x0} ${b.yc + b.h0 + 14}Z`, INK, 8, SHADE);
  s += P(pts(outline) + 'Z', INK, 8, WHITE) + `<g clip-path="url(#${id})">`;
  for (const f of [.45, .7]) s += P(pts(top.map(([x]) => [x, mix(bladeTopY(b, x), bladeEdgeY(b, x), f)])), LINE, 4);
  if (hatch > 0) { let h = ''; for (let x = hatchRange[0] - 90; x < hatchRange[1]; x += 22) h += `M${x} ${b.yc + 140}L${x + 90} ${b.yc - 140}`; s += `<defs><clipPath id="${id}z"><rect x="${hatchRange[0]}" y="${b.yc - 200}" width="${hatchRange[1] - hatchRange[0]}" height="400"/></clipPath></defs><g clip-path="url(#${id}z)">` + P(h, RED, 5, 'none', `opacity="${r2(.55 * hatch)}"`) + '</g>'; }
  if (shine >= 0 && shine <= 1) { const x = mix(b.x0 - 150, b.x1 + 150, shine); s += `<path d="M${x} ${b.yc + 160}L${x + 70} ${b.yc + 160}L${x + 150} ${b.yc - 160}L${x + 80} ${b.yc - 160}Z" fill="#FFFFFF" opacity=".85"/>`; }
  s += '</g>';
  if (crack > 0) { const x = crackX, y = bladeEdgeY(b, x); s += drawPoly([[x, y], [x + 13, y - 24], [x - 5, y - 46], [x + 12, y - 70], [x - 3, y - 94], [x + 8, y - 112]], crack, RED, 8); }
  return s;
}
/** Depth gauge (origin = middle of its base bar; the grip hangs 4–108 below). */
const gauge = () => P('M-74 0L74 0', INK, 12) + P('M0 0L0 -36', RED, 7) + rect(-11, 4, 22, 104, WHITE, INK, 7, 6) + P('M-6 30H6M-6 52H6M-6 74H6', INK, 3);
/** Flat file tool (origin = centre of the file plate, handle to the right). */
function fileTool() { let s = rect(-200, -20, 330, 40, '#E4DED5', INK, 7, 6), h = ''; for (let i = -190; i < 120; i += 16) h += `M${i} 18L${i + 14} -18`; return s + P(h, GRAY, 3) + rect(130, -26, 150, 52, RED, INK, 7, 22); }
/** Airliner side view, nose right. Origin = main-gear contact with the ground. */
function plane() {
  let s = P('M-170 -78L-232 -178L-196 -178L-118 -84Z', INK, 7, RED);
  s += P('M-250 -70Q-250 -112 -200 -112L170 -112Q232 -112 262 -84Q276 -70 262 -58Q240 -40 170 -40L-196 -40Q-236 -40 -250 -70Z', INK, 8, WHITE);
  s += P('M210 -100Q236 -100 248 -84L214 -84Z', INK, 4, SKY);
  for (let x = -150; x <= 150; x += 34) s += `<circle cx="${x}" cy="-86" r="7" fill="${SKY}" stroke="${INK}" stroke-width="3"/>`;
  s += P('M-40 -58L-118 -10L-84 -10L40 -58Z', INK, 7, '#E7E1D8') + P('M-40 -34Q-40 -48 -10 -48L40 -48Q58 -48 58 -34Q58 -20 40 -20L-10 -20Q-40 -20 -40 -34Z', INK, 6, WHITE);
  s += P('M-26 -40L-26 -6M150 -40L150 -14', INK, 6) + circle(-26, 0, 11, DARK, INK, 4) + circle(150, -6, 9, DARK, INK, 4);
  return s;
}
/** Closed book/manual cover centred at origin (460×600), red spine on the left. tx = the frame's text function. */
function bookCover(tx, line1 = 'MANUAL', line2 = '') {
  let s = rect(-230, -300, 460, 600, WHITE, INK, 10, 10) + rect(-230, -300, 54, 600, RED, INK, 10, 0);
  s += tx(line1, 'title', 86, INK, 28, -90, 'middle'); if (line2) s += tx(line2, 'title', 60, INK, 28, -10, 'middle');
  return s;
}
/** Open book spread (100–980 × 452–1052 in frame coords). */
function bookSpread() {
  let p = `<path d="M100 480Q320 452 540 492Q760 452 980 480L980 1040Q760 1012 540 1052Q320 1012 100 1040Z" fill="${WHITE}" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>` + P('M540 492L540 1052', INK, 6);
  for (let i = 0; i < 5; i++) p += P(`M600 ${560 + i * 40}L${600 + (i % 2 ? 260 : 330)} ${555 + i * 40}`, LIGHT, 7);
  return p;
}
/** Three-part limits bar (labels above). p = draw progress, marker = x position or null. */
function limitsBar(tx, x0, x1, y, labels, p = 1, { colors = [WHITE, '#E4DED5', RED], hatch = [false, true, false], labelP = 1, labelColors = [INK, INK, RED] } = {}) {
  const n = labels.length, segW = (x1 - x0) / n, w = (x1 - x0) * clamp(p), id = 'lb' + Math.round(x0 + y);
  if (p <= 0) return '';
  let s = `<defs><clipPath id="${id}"><rect x="${x0 - 8}" y="${y - 40}" width="${r2(w + 16)}" height="80"/></clipPath></defs><g clip-path="url(#${id})">`;
  labels.forEach((_, i) => { s += rect(x0 + segW * i, y - 24, segW, 48, colors[i % colors.length], INK, 7, 0); if (hatch[i]) { let h = ''; for (let x = x0 + segW * i; x < x0 + segW * (i + 1); x += 18) h += `M${x} ${y + 24}L${x + 24} ${y - 24}`; s += P(h, GRAY, 4); } });
  s += '</g>';
  labels.forEach((label, i) => { const q = back(clamp(labelP * n - i)); if (q > 0) s += G(tx(label, 'title', 44, labelColors[i % labelColors.length], 0, 0, 'middle'), { x: x0 + segW * (i + .5), y: y - 44, s: Math.max(.01, q) }); });
  return s;
}
/* ---------- ordinary stickman (B5 proportions: head 60, trunk 130, arm 86+84, leg 80+80) ---------- */
const N = Object.freeze({ headRadius: 60, headCenterY: -195, bodyTopY: -130, shoulderY: -115, arm: [86, 84], leg: [80, 80], bodyStroke: 18, headStroke: 11 });
const seg = (p, A, a) => { a *= Math.PI / 180; return [p[0] + Math.cos(a) * A, p[1] + Math.sin(a) * A]; };
function ik(sh, target, bend = 1) { // two-bone arm, fixed lengths; straightens when out of reach
  const [A, B] = N.arm, dx = target[0] - sh[0], dy = target[1] - sh[1], d = Math.max(1, Math.min(Math.hypot(dx, dy), A + B - .01));
  const base = Math.atan2(dy, dx), a = base + bend * Math.acos(clamp((A * A + d * d - B * B) / (2 * A * d), -1, 1));
  const el = [sh[0] + Math.cos(a) * A, sh[1] + Math.sin(a) * A];
  const b2 = Math.atan2(sh[1] + Math.sin(base) * d - el[1], sh[0] + Math.cos(base) * d - el[0]);
  return [sh, el, [el[0] + Math.cos(b2) * B, el[1] + Math.sin(b2) * B]];
}
/** Anonymous stickman standing with feet at (x, feetY), uniform scale s.
 *  hand: world target for the reaching arm (or null = arm hangs); walk 0..1 with step phase (radians).
 *  look -1..1 moves the eyes; mouth 'smile' | 'o' | 'flat'. Returns {svg, hand:[x,y] world}. Keep reach ≤ 170·s. */
function actor({ x = 540, feetY = 1130, s = 1.3, hand = null, walk = 0, step = 0, look = 0, mouth = 'smile', bend = 1 } = {}) {
  const hipY = feetY - 158 * s, hip = [0, 0], sh = [0, N.shoulderY], swing = walk * 26 * Math.sin(step);
  const la = [seg(hip, 80, 108 + swing)]; la.push(seg(la[0], 80, 92 + swing * .4));
  const lb = [seg(hip, 80, 72 - swing)]; lb.push(seg(lb[0], 80, 88 - swing * .4));
  const local = hand ? [(hand[0] - x) / s, (hand[1] - hipY) / s] : null;
  const reach = local ? ik(sh, local, bend) : (() => { const e = seg(sh, 86, 100 - swing * .5); return [sh, e, seg(e, 84, 92)]; })();
  const fe = seg(sh, 86, 62 + swing * .5), free = [sh, fe, seg(fe, 84, 84)];
  const L = ps => P(pts(ps), INK, N.bodyStroke);
  let b = L([hip, ...la]) + L([hip, ...lb]) + L([hip, [0, N.bodyTopY]]) + L(free) + L(reach);
  const gx = clamp(look, -1, 1) * 12, hy = N.headCenterY;
  b += circle(0, hy, N.headRadius, WHITE, INK, N.headStroke) + `<circle cx="${-22 + gx}" cy="${hy - 8}" r="7" fill="${INK}"/><circle cx="${22 + gx}" cy="${hy - 8}" r="7" fill="${INK}"/>`;
  b += mouth === 'o' ? circle(gx * .5, hy + 26, 9, WHITE, INK, 5) : mouth === 'flat' ? P(`M${-16 + gx * .5} ${hy + 26}L${16 + gx * .5} ${hy + 26}`, INK, 7) : P(`M${-18 + gx * .5} ${hy + 20}Q${gx * .5} ${hy + 36} ${18 + gx * .5} ${hy + 20}`, INK, 7);
  return { svg: G(b, { x, y: hipY, s }), hand: [x + reach[2][0] * s, hipY + reach[2][1] * s] };
}
/* ---------- seats for the sitting presenter (hip at x,y; seat cushion under him) ---------- */
const sq = v => r2(v);
const dot = (cx, cy, r, fill, extra = '') => `<circle cx="${sq(cx)}" cy="${sq(cy)}" r="${sq(r)}" fill="${fill}" ${extra}/>`;
const stitches = (c, y, s) => P(`M${sq(c - 110 * s)} ${sq(y - 470 * s)}L${sq(c - 110 * s)} ${sq(y - 20 * s)}`, '#9FAEC6', sq(4 * s)) + P(`M${sq(c + 110 * s)} ${sq(y - 470 * s)}L${sq(c + 110 * s)} ${sq(y - 20 * s)}`, '#9FAEC6', sq(4 * s));
/** Passenger seat seen from the front, with the cabin wall and a window beside it.
 *  back = behind him, front = armrests over him, hole/window = [x,y] of the breather hole and window centre. */
function cabinSeat(x, y, s = .8, { side = 'right', hole = 0 } = {}) {
  const c = x + 40 * s, k = side === 'left' ? -1 : 1;
  const xa = c + k * 270 * s, xb = c + k * 570 * s, wx = c + k * 420 * s, wy = y - 440 * s;
  const hx = wx, hy = wy + 92 * s, sw = Math.max(4, 8 * s);
  let bk = rect(Math.min(xa, xb), y - 780 * s, Math.abs(xb - xa), 1010 * s, '#F2EEE8', INK, sw, 40 * s);
  bk += rect(wx - 110 * s, wy - 165 * s, 220 * s, 330 * s, WHITE, INK, 8 * s, 105 * s);
  bk += rect(wx - 80 * s, wy - 130 * s, 160 * s, 260 * s, SKY, INK, 5 * s, 78 * s);
  bk += `<g>${dot(wx - 20 * s, wy - 60 * s, 22 * s, '#FFFFFF', 'opacity=".9"')}${dot(wx + 10 * s, wy - 72 * s, 28 * s, '#FFFFFF', 'opacity=".9"')}${dot(wx + 38 * s, wy - 56 * s, 20 * s, '#FFFFFF', 'opacity=".9"')}</g>`;
  bk += rect(wx - 96 * s, wy - 158 * s, 192 * s, 22 * s, LIGHT, INK, 4 * s, 8 * s);
  bk += dot(hx, hy, 9 * s, INK);
  if (hole > 0) bk += `<circle cx="${sq(hx)}" cy="${sq(hy)}" r="${sq(28 * s)}" fill="none" stroke="${RED}" stroke-width="${sq(6 * s)}" opacity="${r2(clamp(hole))}"/>`;
  bk += P(`M${sq(c - 150 * s)} ${sq(y + 50 * s)}L${sq(c - 150 * s)} ${sq(y + 200 * s)}`, GRAY, sq(5 * s));
  bk += P(`M${sq(c + 150 * s)} ${sq(y + 50 * s)}L${sq(c + 150 * s)} ${sq(y + 200 * s)}`, GRAY, sq(5 * s));
  bk += P(`M${sq(c - 300 * s)} ${sq(y + 200 * s)}L${sq(c + 300 * s)} ${sq(y + 200 * s)}`, GRAY, sq(5 * s));
  bk += rect(c - 200 * s, y - 520 * s, 400 * s, 530 * s, '#B8C4D8', INK, 8 * s, 70 * s) + stitches(c, y, s);
  bk += rect(c - 150 * s, y - 515 * s, 300 * s, 95 * s, WHITE, INK, 6 * s, 30 * s);
  bk += rect(c - 220 * s, y - 30 * s, 440 * s, 80 * s, '#9FAEC6', INK, 8 * s, 30 * s);
  let fr = '';
  for (const ax of [c - 230 * s, c + 230 * s]) fr += rect(ax - 23 * s, y - 110 * s, 46 * s, 140 * s, '#9FAEC6', INK, 7 * s, 18 * s) + rect(ax - 23 * s, y - 110 * s, 46 * s, 18 * s, '#8796B0', INK, 4 * s, 9 * s);
  return { back: bk, front: fr, hole: [r2(hx), r2(hy)], window: [r2(wx), r2(wy)] };
}
/** Pilot seat seen from outside the nose, through the left windscreen pane. back = cockpit interior and seat,
 *  front = nose skin with the pane openings cut out (evenodd), glareshield and panel details. */
function cockpitSeat(x, y, s = .8) {
  const c = x + 40 * s, p = v => sq(v);
  let bk = rect(c - 470 * s, y - 820 * s, 1070 * s, 1000 * s, '#D9D4CC', 'none', 0, 60 * s);
  bk += rect(c + 380 * s, y - 640 * s, 180 * s, 260 * s, SKY, INK, 5 * s, 30 * s);
  bk += rect(c - 200 * s, y - 560 * s, 400 * s, 570 * s, '#B8C4D8', INK, 8 * s, 70 * s) + stitches(c, y + 0, s);
  bk += rect(c - 150 * s, y - 555 * s, 300 * s, 95 * s, WHITE, INK, 6 * s, 30 * s);
  const X = (dx) => p(c + dx * s), Y = (dy) => p(y + dy * s);
  const nose = `M${X(-600)} ${Y(460)} L${X(-600)} ${Y(-420)} C${X(-600)} ${Y(-760)} ${X(-330)} ${Y(-930)} ${X(20)} ${Y(-930)} C${X(370)} ${Y(-930)} ${X(640)} ${Y(-760)} ${X(640)} ${Y(-420)} L${X(640)} ${Y(460)} Z`;
  const paneL = `M${X(-310)} ${Y(-170)} L${X(-260)} ${Y(-700)} L${X(270)} ${Y(-740)} L${X(300)} ${Y(-170)} Z`;
  const paneR = `M${X(360)} ${Y(-170)} L${X(330)} ${Y(-740)} L${X(560)} ${Y(-690)} L${X(600)} ${Y(-170)} Z`;
  let fr = `<path d="${nose} ${paneL} ${paneR}" fill="${WHITE}" stroke="${INK}" stroke-width="${p(10 * s)}" stroke-linejoin="round" fill-rule="evenodd"/>`;
  fr += rect(c - 300 * s, y - 175 * s, 890 * s, 55 * s, DARK, INK, 6 * s, 12 * s);
  fr += P(`M${X(-560)} ${Y(120)}L${X(600)} ${Y(120)}`, GRAY, p(5 * s));
  for (let i = 0; i < 9; i++) fr += dot(c - 520 * s + i * 135 * s, y + 60 * s, 5 * s, GRAY);
  return { back: bk, front: fr };
}
module.exports = {
  INK, RED, WHITE, GRAY, LIGHT, DARK, PAPER, ORANGE, NAVY, SKY, SHADE, LINE, STAGE,
  clamp, mix, lin, out, inn, io, back, r2, hash, polar,
  G, about, P, pts, circle, rect, partial, drawPoly, arc, cubic, arrow, check, cross, star, burst, magnifier,
  fanFront, fanDentPoint, bladeSide, bladeEdgeY, bladeTopY, gauge, fileTool, plane, bookCover, bookSpread, limitsBar, actor, ik, NORMAL: N,
  cabinSeat, cockpitSeat
};
