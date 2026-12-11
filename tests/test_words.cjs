'use strict';
/* Plain-assert checks for translated anchors (b5/engine/words.cjs). Run: node tests/test_words.cjs */
const assert = require('assert'), path = require('path'), fs = require('fs');
const { makeWords, makeSource, estimate } = require('../b5/engine/words.cjs');
const ep = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'b5', 'examples', 'ventanilla-ur', 'episode.json'), 'utf8'));
const list = estimate(ep), w = makeWords(list, { source: makeSource(ep, list) });
const word = q => list[w.idx(...(Array.isArray(q) ? q : [q]))].text;
assert.strictEqual(word('tres'), 'teen');                 // Spanish anchor → the Roman Urdu word of the same idea
assert.strictEqual(word(['agujerito', 2]), 'Surakh');     // 2nd "agujerito" (line 4) → that line's word
assert.strictEqual(word('reserva.'), 'reserve');
assert.strictEqual(word('Sigue'), 'follow');
assert.strictEqual(word(0), 'kya');                       // Spanish word index 0 ("¿Para") → map[0] = 7
assert.strictEqual(word('hamesha'), 'hamesha');           // a word of the translation itself also works
assert.throws(() => w.idx('motor'), /neither in the Spanish lines/);
assert.throws(() => w.idx(500), /out of range/);
const noMap = JSON.parse(JSON.stringify(ep)); noMap.lines.forEach(l => delete l.map);
const l2 = estimate(noMap), w2 = makeWords(l2, { source: makeSource(noMap, l2) });
assert.strictEqual(l2[w2.idx('Sigue')].line, 8);          // without a map: same line, by position
const plain = makeWords(estimate({ lines: [{ text: 'Hola mundo.' }] }));
assert.strictEqual(plain.idx('mundo'), 1);                // Spanish episodes: unchanged
console.log('ok');
