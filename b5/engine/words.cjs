'use strict';
/* Word anchors for stage code. Words are the caption words (episode lines' "text").
 * words.start('abolladura') → seconds; words.start('límites', 2) → its 2nd occurrence;
 * a number is a 0-based word index. Matching ignores case, accents and punctuation.
 *
 * Translated episodes (another channel, e.g. Roman Urdu) reuse the Spanish stage.cjs unchanged:
 * every line keeps its Spanish source in "src", and "map" gives, for each Spanish word of the line,
 * the position of the word in this line's "text" that carries the same idea. A Spanish anchor (word
 * or Spanish word index) then resolves to the matching translated word, so the animation hits the same
 * moments in the other language. Lines without "map" are matched by position (proportionally). */
const norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9ñ]/g, '');
const split = s => String(s || '').split(/\s+/).filter(Boolean);

/** Spanish source of a translated episode, or null: { list: [{text, line, pos}], toTarget(g) → target index }. */
function makeSource(ep, list) {
  const lines = ep.lines || [];
  if (!lines.length || !lines.every(ln => typeof ln.src === 'string' && ln.src.trim())) return null;
  const src = [], starts = [], counts = [];
  lines.forEach((ln, li) => split(ln.src).forEach((w, pos) => src.push({ text: w, line: li, pos })));
  list.forEach((w, i) => { if (starts[w.line] == null) starts[w.line] = i; counts[w.line] = (counts[w.line] || 0) + 1; });
  function toTarget(g) {
    const s = src[g], ln = lines[s.line], nt = counts[s.line] || 0, ns = split(ln.src).length;
    if (!nt) throw Error(`line ${s.line + 1} has no caption words`);
    let p = Array.isArray(ln.map) && ln.map.length === ns && Number.isInteger(ln.map[s.pos]) ? ln.map[s.pos]
      : Math.round(ns > 1 ? s.pos * (nt - 1) / (ns - 1) : 0);
    p = Math.max(0, Math.min(nt - 1, p));
    return starts[s.line] + p;
  }
  return { list: src, toTarget };
}

function makeWords(list, { estimated = false, source = null, onMiss = null } = {}) {
  function find(arr, q, n) {
    const k = norm(q); let c = 0;
    for (let i = 0; i < arr.length; i++) if (norm(arr[i].text) === k && ++c === n) return i;
    return -1;
  }
  function idx(q, n = 1) {
    try {
      if (source) { // anchors written for the Spanish script
        if (typeof q === 'number') {
          if (q < 0 || q >= source.list.length || !Number.isInteger(q)) throw Error(`word index ${q} out of range (0–${source.list.length - 1} in the Spanish lines)`);
          return source.toTarget(q);
        }
        const g = find(source.list, q, n);
        if (g >= 0) return source.toTarget(g);
        const t = find(list, q, n); // also accept a word of the translation itself
        if (t >= 0) return t;
        throw Error(`word "${q}"${n > 1 ? ' #' + n : ''} is neither in the Spanish lines ("src") nor in the script`);
      }
      if (typeof q === 'number') { if (q < 0 || q >= list.length || !Number.isInteger(q)) throw Error(`word index ${q} out of range (0–${list.length - 1})`); return q; }
      const i = find(list, q, n);
      if (i < 0) throw Error(`word "${q}"${n > 1 ? ' #' + n : ''} is not in the script`);
      return i;
    } catch (e) {
      if (onMiss) { onMiss(e.message); return 0; }
      throw e;
    }
  }
  return {
    list, estimated, count: list.length,
    idx, start: (q, n) => list[idx(q, n)].start, end: (q, n) => list[idx(q, n)].end,
    last: list.length ? list[list.length - 1].end : 0
  };
}
/** Script words from episode.json lines (caption text). */
function scriptWords(ep) {
  const out = [];
  (ep.lines || []).forEach((ln, li) => String(ln.text || '').split(/\s+/).filter(Boolean).forEach(w => out.push({ text: w, line: li })));
  return out;
}
/** Rough timings for previews made before the voice exists (~2.6 words/s, short pauses). */
function estimate(ep) {
  const ws = scriptWords(ep); let t = 0;
  return ws.map((w, i) => {
    const said = norm(w.text), d = .09 + .062 * Math.max(2, said.length);
    const o = { ...w, start: +t.toFixed(3), end: +(t + d).toFixed(3) };
    t += d + (/[.?!…:]$/.test(w.text) ? .18 : /[,;]$/.test(w.text) ? .08 : .02);
    if (ws[i + 1] && ws[i + 1].line !== w.line && !/[.?!…:]$/.test(w.text)) t += .12;
    return o;
  });
}
module.exports = { makeWords, makeSource, scriptWords, estimate, norm };
