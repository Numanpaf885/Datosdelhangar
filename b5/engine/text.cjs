'use strict';
/* Text as white glyph tiles used as SVG masks (librsvg does not load custom fonts).
 * Tiles are rasterised on demand with the bundled fonts and cached. */
const path = require('path');
const { createCanvas, GlobalFonts } = require('@napi-rs/canvas');
const FONTS = path.join(__dirname, '..', 'assets', 'fonts');
GlobalFonts.registerFromPath(path.join(FONTS, 'Anton-Regular.ttf'), 'HangarAnton');
GlobalFonts.registerFromPath(path.join(FONTS, 'InstrumentSans-Bold.ttf'), 'HangarInstrument');
const FAMILY = { title: 'HangarAnton', body: 'HangarInstrument', 'Anton-0.ttf': 'HangarAnton', 'Instrument-Sans-1.ttf': 'HangarInstrument' };
const TRACK = { HangarAnton: 0, HangarInstrument: -1.5 };
const cache = new Map();
const measure = createCanvas(8, 8).getContext('2d');
function tile(text, family = 'title', size = 60) {
  const fam = FAMILY[family] || FAMILY.title, key = fam + '|' + size + '|' + text;
  let t = cache.get(key); if (t) return t;
  const tracking = TRACK[fam];
  measure.font = `${size}px ${fam}`;
  const chars = [...String(text)], adv = []; let width = 0;
  for (const ch of chars) { adv.push(width); width += measure.measureText(ch).width + tracking; }
  width = Math.max(1, width - tracking);
  const pad = Math.round(size * .26), H = Math.round(size * 2.2), baseline = Math.round(size * 1.36), W = Math.ceil(width + 2 * pad);
  const c = createCanvas(W, H), g = c.getContext('2d');
  g.font = `${size}px ${fam}`; g.fillStyle = '#fff'; g.textBaseline = 'alphabetic';
  chars.forEach((ch, i) => g.fillText(ch, pad + adv[i], baseline));
  t = { uri: 'data:image/png;base64,' + c.toBuffer('image/png').toString('base64'), width, image_width: W, image_height: H, baseline, pad };
  cache.set(key, t); return t;
}
let maskId = 0;
const resetMasks = () => { maskId = 0; };
/** tx(text, family, size, color, x, baseline, anchor) → SVG. family: 'title' (Anton) or 'body' (Instrument Sans Bold). */
function tx(text, family, size, color, x, baseline, anchor = 'start') {
  const a = tile(text, family, size);
  const x0 = (anchor === 'middle' ? x - a.width / 2 : anchor === 'end' ? x - a.width : x) - a.pad, y0 = baseline - a.baseline, id = 'tm' + (maskId++);
  return `<defs><mask id="${id}" maskUnits="userSpaceOnUse" x="${x0}" y="${y0}" width="${a.image_width}" height="${a.image_height}"><image x="${x0}" y="${y0}" width="${a.image_width}" height="${a.image_height}" href="${a.uri}"/></mask></defs><rect x="${x0}" y="${y0}" width="${a.image_width}" height="${a.image_height}" fill="${color}" mask="url(#${id})"/>`;
}
const textWidth = (text, family = 'title', size = 60) => tile(text, family, size).width;
module.exports = { tx, textWidth, tile, resetMasks };
