'use strict';
/* Semantic captions at the bottom left: up to 3 lines, words appear on their spoken
 * start, one red key word per group. Groups follow sentences (a short question keeps
 * its answer), long sentences split at commas or by width. */
const { tx, textWidth } = require('./text.cjs');
const { norm } = require('./words.cjs');
const CAP = { x: 56, size: 54, lh: 72, gap: 13, maxW: 548, maxLines: 3 };
const ink = '#1E1C1A', red = '#D7372C';
const STOP = new Set(('el la los las un una unos unas de del al a en y o u que se lo le les por para con sin su sus es son este esta esto ese esa como mas más pero muy ya hasta cuando donde porque si no ni tal cual qué' +
  // Roman Urdu / Hindi function words (translated channels): never the automatic red key word
  ' ka ki ke ko se mein main me hai hain tha thi the aur ya bhi to yeh ye woh wo is us jo kya kyun nahi nahin na par pe ek liye lekin kyunke kyunki isliye agar jab tak wala wali wale apna apni apne hota hoti hote sakta sakti sakte raha rahi rahe karta karti karte').split(' ').map(norm));
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, u) => a + (b - a) * u, out = u => 1 - Math.pow(1 - clamp(u), 3);
const wW = (w, key) => textWidth(w, 'body', CAP.size) + (key ? 22 : 0);
function wrap(idxs, list) { // greedy lines by width
  const lines = [[]]; let x = 0;
  for (const i of idxs) { const w = wW(list[i].text, true); if (lines[lines.length - 1].length && x + w > CAP.maxW) { lines.push([]); x = 0; } lines[lines.length - 1].push(i); x += w + CAP.gap; }
  return lines;
}
function buildGroups(list, keys = new Set()) {
  const sentences = []; let cur = [];
  list.forEach((w, i) => { cur.push(i); if (/[.?!…]["»”]?$/.test(w.text) || i === list.length - 1) { sentences.push(cur); cur = []; } });
  const groups = [];
  for (let s = 0; s < sentences.length; s++) {
    let g = sentences[s];
    const q = g.length <= 4 && /\?["»”]?$/.test(list[g[g.length - 1]].text);
    if (q && sentences[s + 1] && wrap([...g, ...sentences[s + 1]], list).length <= CAP.maxLines) { g = [...g, ...sentences[s + 1]]; s++; }
    // split long ones: prefer a comma, else by width
    let rest = g;
    while (wrap(rest, list).length > CAP.maxLines) {
      let cut = -1;
      for (let k = rest.length - 2; k >= 1; k--) if (/[,;:]$/.test(list[rest[k]].text) && wrap(rest.slice(0, k + 1), list).length <= CAP.maxLines) { cut = k + 1; break; }
      if (cut < 0) { const lines = wrap(rest, list); cut = lines.slice(0, CAP.maxLines).flat().length; }
      groups.push(rest.slice(0, cut)); rest = rest.slice(cut);
    }
    groups.push(rest);
  }
  return groups.map(idxs => {
    let key = idxs.find(i => keys.has(i));
    if (key === undefined) {
      const cands = idxs.filter(i => norm(list[i].text).length >= 5 && !STOP.has(norm(list[i].text)));
      key = (cands.length ? cands : idxs).reduce((a, b) => norm(list[b].text).length >= norm(list[a].text).length ? b : a);
    }
    return { lines: wrap(idxs, list), key };
  });
}
function mixColor(a, b, u) { return '#' + [1, 3, 5].map(i => Math.round(mix(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), u)).toString(16).padStart(2, '0')).join(''); }
function makeCaptions(words, duration, keys) {
  const list = words.list, groups = buildGroups(list, keys);
  const draw = t => {
    const gi = groups.findIndex((g, i) => t >= list[g.lines[0][0]].start && (i === groups.length - 1 ? t < duration + 1 : t < list[groups[i + 1].lines[0][0]].start - .015));
    if (gi < 0) return '';
    const g = groups[gi]; let s = ''; const base = g.lines.length === 3 ? 1296 : 1330;
    g.lines.forEach((line, li) => {
      let x = CAP.x; const baseline = base + li * CAP.lh;
      for (const i of line) {
        const w = list[i], key = i === g.key, ww = wW(w.text, key), dt = t - w.start;
        if (dt >= 0) {
          const u = clamp(dt / .2), dy = key ? 0 : 4 * (1 - out(dt / .2));
          const col = key ? mixColor('#F6CEC8', '#FBFAF8', u) : mixColor('#B5AFA7', ink, u);
          const b = clamp(dt / .23) - 1, sc = key ? .91 + .09 * (1 + 2.8 * b * b * b + 1.8 * b * b) : 1;
          let el = tx(w.text, 'body', CAP.size, col, x + (key ? 11 : 0), baseline + dy);
          if (key) el = `<rect x="${x}" y="${baseline - 52}" width="${ww.toFixed(1)}" height="66" rx="3" fill="${red}"/>` + el;
          s += `<g transform="translate(${x + ww / 2} ${baseline - 22}) scale(${sc.toFixed(3)}) translate(${-x - ww / 2} ${-baseline + 22})">${el}</g>`;
        }
        x += ww + CAP.gap;
      }
    });
    return s;
  };
  return { draw, groups };
}
module.exports = { makeCaptions, buildGroups, CAP };
