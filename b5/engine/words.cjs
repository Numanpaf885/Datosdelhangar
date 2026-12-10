'use strict';
/* Word anchors for stage code. Words are the caption words (episode lines' "text").
 * words.start('abolladura') → seconds; words.start('límites', 2) → its 2nd occurrence;
 * a number is a 0-based word index. Matching ignores case, accents and punctuation. */
const norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9ñ]/g, '');
function makeWords(list, { estimated = false } = {}) {
  function idx(q, n = 1) {
    if (typeof q === 'number') { if (q < 0 || q >= list.length || !Number.isInteger(q)) throw Error(`word index ${q} out of range (0–${list.length - 1})`); return q; }
    const k = norm(q); let c = 0;
    for (let i = 0; i < list.length; i++) if (norm(list[i].text) === k && ++c === n) return i;
    throw Error(`word "${q}"${n > 1 ? ' #' + n : ''} is not in the script`);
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
module.exports = { makeWords, scriptWords, estimate, norm };
