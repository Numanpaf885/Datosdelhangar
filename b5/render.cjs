#!/usr/bin/env node
'use strict';
/* Datos del Hangar — B5 renderer (1080×1920, 30 fps).
 *
 *   node b5/render.cjs EPISODE_DIR [--check] [--stills 0.5,2,4.1] [--estimate]
 *                       [--music-db -30 | --no-music] [--out final.mp4]
 *
 * EPISODE_DIR holds episode.json (lines), stage.cjs (the animation), and after the
 * voice step narration.wav + words.json. Without them (--estimate, or before the
 * voice exists) word times are estimated so a stage can be previewed.
 * --check   loads the stage, resolves every anchor and draws 10 frames (no files).
 * --stills  writes PNGs + still/sheet.jpg to look at. Otherwise renders final.mp4.
 * --translate-report  (translated episodes) lists every stage label and anchor problem as JSON.
 *
 * Translated episodes (another channel) reuse the Spanish stage.cjs as it is: anchors resolve through
 * each line's "src"/"map" (see engine/words.cjs) and episode.json "labels" replaces every stage text
 * ({"CABINA": "CABIN", "¿PARA QUÉ": "KYUN HAI"}) before it is drawn. */
const fs = require('fs'), path = require('path'), { spawn, spawnSync } = require('child_process');
const sharp = require('sharp');
const lib = require('./engine/lib.cjs');
const { tx, textWidth, resetMasks } = require('./engine/text.cjs');
const { makeWords, makeSource, scriptWords, estimate } = require('./engine/words.cjs');
const { makePresenter } = require('./engine/presenter.cjs');
const { makeCaptions } = require('./engine/captions.cjs');
const ROOT = __dirname, W = 1080, H = 1920, FPS = 30;
const SFX_DIR = path.join(ROOT, 'assets', 'sfx'), MUSIC = path.join(ROOT, 'assets', 'music', 'getting-it-done.mp3');
const ink = lib.INK, red = lib.RED;
const args = process.argv.slice(2), opt = (k, d) => args.includes(k) ? args[args.indexOf(k) + 1] : d;
const dir = path.resolve(args[0] || '.');
const readJSON = f => JSON.parse(fs.readFileSync(f, 'utf8'));
function probeDuration(f) { const r = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8' }); return parseFloat(r.stdout); }
function speechLevels(f, duration) { // per-frame RMS of the dry voice, 0..1
  const r = spawnSync('ffmpeg', ['-v', 'error', '-i', f, '-ac', '1', '-ar', '48000', '-f', 'f32le', '-'], { maxBuffer: 1 << 30 });
  const a = new Float32Array(r.stdout.buffer, r.stdout.byteOffset, r.stdout.length / 4), n = Math.round(duration * FPS), per = 48000 / FPS, lv = [];
  for (let f = 0; f < n; f++) { let s = 0, c = 0; for (let i = Math.floor(f * per); i < Math.min(a.length, (f + 1) * per); i++) { s += a[i] * a[i]; c++; } lv.push(c ? Math.sqrt(s / c) : 0); }
  const sorted = lv.filter(x => x > 0).sort((x, y) => x - y), ref = sorted[Math.floor(sorted.length * .95)] || 1;
  return lv.map(x => { const v = Math.min(1, x / ref); return v < .06 ? 0 : v; });
}
function load() {
  const ep = readJSON(path.join(dir, 'episode.json'));
  const voice = path.join(dir, 'narration.wav'), wordsFile = path.join(dir, 'words.json');
  const real = !args.includes('--estimate') && fs.existsSync(wordsFile) && fs.existsSync(voice);
  const list = real ? readJSON(wordsFile).words : estimate(ep);
  if (real && list.length !== scriptWords(ep).length) throw Error('words.json does not match the script words; record the voice again');
  const reporting = args.includes('--translate-report'), misses = new Set();
  const source = makeSource(ep, list);
  const words = makeWords(list, { estimated: !real, source, onMiss: reporting ? m => misses.add(m) : null });
  // stage texts: episode.json "labels" translates them (translated episodes); every text drawn is recorded
  const labels = ep.labels || {}, used = new Set();
  const L = s => { if (typeof s !== 'string') return s; used.add(s); return Object.prototype.hasOwnProperty.call(labels, s) ? String(labels[s]) : s; };
  const txL = (text, ...r) => tx(L(text), ...r), twL = (text, ...r) => textWidth(L(text), ...r);
  const stagePath = path.join(dir, 'stage.cjs');
  if (!fs.existsSync(stagePath)) throw Error('stage.cjs missing in ' + dir);
  delete require.cache[require.resolve(stagePath)];
  const mod = require(stagePath);
  const voiceDur = real ? probeDuration(voice) : words.last + .15;
  const pre = typeof mod === 'function' ? null : mod;
  const tail = (pre && pre.tail) ?? .6;
  let D = +(voiceDur + tail).toFixed(2);
  const ctx = { lib, words, tx: txL, textWidth: twL, D, fps: FPS, episode: ep };
  const st = typeof mod === 'function' ? mod(ctx) : mod;
  if (st.tail != null && typeof mod === 'function') { D = +(voiceDur + st.tail).toFixed(2); ctx.D = D; }
  if (typeof st.scene !== 'function') throw Error('stage.cjs must export scene(t) (or a function returning {scene, …})');
  if (st.front != null && typeof st.front !== 'function') throw Error('stage.cjs: front must be a function front(t) returning SVG');
  const tOf = (it, what) => { try { return (it.time != null ? it.time : words.start(it.at, it.n)) + (it.offset || 0); } catch (e) { throw Error(`${what}: ${e.message}`); } };
  const titles = (st.titles ? st.titles.map(x => ({ ...x, parts: (x.parts || []).map(([text, color]) => [L(text), color]) }))
    : [{ time: 0, parts: [[String(ep.title || 'DATOS DEL HANGAR').toUpperCase(), 'ink']] }]).map(x => ({ ...x, from: tOf(x, 'title') })).sort((a, b) => a.from - b.from);
  const keys = new Set((st.keys || []).map(k => words.idx(typeof k === 'object' ? k.at : k, typeof k === 'object' ? k.n : 1)));
  const punch = (st.punch || []).map(p => tOf(typeof p === 'object' ? p : { at: p }, 'punch'));
  const counter = (st.counter || []).map(c => ({ ...c, label: L(c.label), from: tOf(c, 'counter') })).sort((a, b) => a.from - b.from);
  const sfx = (st.sfx || []).map(c => { const f = path.join(SFX_DIR, c.sound + '.wav'); if (!fs.existsSync(f)) throw Error(`sfx "${c.sound}" not found; available: ${fs.readdirSync(SFX_DIR).map(x => x.replace('.wav', '')).join(', ')}`); return { file: f, t: Math.max(0, tOf(c, 'sfx ' + c.sound)), gain: c.gain ?? -14 }; });
  const emphasis = [...keys];
  const presenter = makePresenter({ words, levels: real ? speechLevels(voice, D) : null, fps: FPS, duration: D, gestures: (st.gestures || []).map(g => ({ kind: g.kind, t: tOf(g, 'gesture ' + g.kind) })), emphasis, moves: (st.moves || []).map(m => ({ to: m.to, t: tOf(m, 'move') })) });
  const captions = makeCaptions(words, D, keys);
  return { ep, words, st, D, voice: real ? voice : null, titles, punch, counter, sfx, presenter, captions, source, labels, used, misses };
}
function makeFrame(E) {
  const paper = 'data:image/png;base64,' + fs.readFileSync(path.join(ROOT, 'assets', 'paper.png')).toString('base64');
  const titleW = T => T.parts.reduce((s, [txt]) => s + textWidth(txt, 'title', 104) + 26, -26);
  function title(t) {
    let i = 0; for (let k = 0; k < E.titles.length; k++) if (t >= E.titles[k].from) i = k;
    const T = E.titles[i], u = i === 0 && T.from <= .05 ? 1 : lib.out((t - T.from) / .22), size = titleW(T) > 952 ? Math.floor(104 * 952 / titleW(T)) : 104;
    let x = 64, s = '';
    for (const [text, color] of T.parts) { s += tx(text, 'title', size, color === 'red' ? red : color === 'ink' ? ink : color, x, 230); x += textWidth(text, 'title', size) + 26 * size / 104; }
    const len = (x - 26 - 64) * (i === 0 && T.from <= .05 ? 1 : lib.out((t - T.from - .12) / .35));
    return `<g opacity="${u.toFixed(3)}" transform="translate(0 ${(16 * (1 - u)).toFixed(2)})">${s}${len > 1 ? `<path d="M64 268Q${64 + len / 2} 260 ${64 + len} 266" fill="none" stroke="${red}" stroke-width="9" stroke-linecap="round"/>` : ''}</g>`;
  }
  function counter(t) {
    let s = '';
    E.counter.forEach((c, i) => {
      const end = E.counter[i + 1] ? E.counter[i + 1].from : E.D + 1, p = lib.back(lib.lin(t, c.from - .02, c.from + .2)), o = 1 - lib.lin(t, end - .05, end + .05);
      if (p > 0 && o > 0) s += lib.G(tx(c.label, 'title', 120, red, 0, 0), { x: 66, y: 1166, s: Math.max(.01, p), o });
    });
    return s;
  }
  function punch(t) { let p = 0; for (const c of E.punch) { const d = t - c; p = Math.max(p, d < 0 ? Math.exp(-Math.pow(d / .05, 2)) : Math.exp(-Math.pow(d / .22, 2))); } return p; }
  const S = lib.STAGE;
  return function frame(t, { text = true } = {}) {
    resetMasks();
    const k = 1 + .045 * punch(t);
    const zoom = (kk, body) => kk === 1 ? body : `<g transform="translate(${S.cx} ${S.cy}) scale(${kk.toFixed(4)}) translate(${-S.cx} ${-S.cy})">${body}</g>`;
    const stage = `<defs><clipPath id="stageclip"><rect x="${S.x}" y="${S.y}" width="${S.w}" height="${S.h}"/></clipPath></defs><g clip-path="url(#stageclip)">${zoom(k, E.st.scene(t) + counter(t))}</g>`;
    const presenter = zoom(1 + (k - 1) * E.presenter.scene(t), E.presenter(t));          // in the scene he follows the camera punch
    const front = E.st.front ? `<g clip-path="url(#stageclip)">${zoom(k, E.st.front(t))}</g>` : ''; // drawn over him (e.g. a cockpit windscreen)
    return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${lib.PAPER}"/><image width="${W}" height="${H}" href="${paper}" opacity=".48"/>${text ? title(t) : ''}${stage}${presenter}${front}${text ? E.captions.draw(t) : ''}</svg>`);
  };
}
async function stills(E, frame, times) {
  const out = path.join(dir, 'still'); fs.mkdirSync(out, { recursive: true });
  const files = [];
  for (const t of times) { const f = path.join(out, `t${t.toFixed(2)}.png`); await sharp(frame(t)).png().toFile(f); files.push(f); }
  const cols = Math.min(6, files.length), rows = Math.ceil(files.length / cols), tw = 270, th = 480;
  const comp = await Promise.all(files.map(async (f, i) => ({ input: await sharp(f).resize(tw, th).toBuffer(), left: (i % cols) * (tw + 4), top: Math.floor(i / cols) * (th + 4) })));
  await sharp({ create: { width: cols * (tw + 4), height: rows * (th + 4), channels: 3, background: '#888' } }).composite(comp).jpeg({ quality: 82 }).toFile(path.join(out, 'sheet.jpg'));
  console.log(JSON.stringify({ stills: files, sheet: path.join(out, 'sheet.jpg'), duration: E.D, estimated_timing: E.words.estimated }));
}
function mixAudio(E, outWav) {
  const noMusic = args.includes('--no-music'), musicDb = parseFloat(opt('--music-db', '-30'));
  const inputs = ['-i', E.voice], filters = [`[0:a]aformat=sample_rates=48000:channel_layouts=stereo,apad=whole_dur=${E.D}[v]`], labels = ['[v]'];
  if (!noMusic) { inputs.push('-stream_loop', '-1', '-i', MUSIC); filters.push(`[1:a]atrim=0:${E.D},aformat=sample_rates=48000:channel_layouts=stereo,volume=${musicDb}dB,afade=t=in:d=0.2,afade=t=out:st=${(E.D - 1).toFixed(2)}:d=1[m]`); labels.push('[m]'); }
  const base = inputs.filter(x => x === '-i').length;
  E.sfx.forEach((c, i) => { inputs.push('-i', c.file); const ms = Math.round(c.t * 1000); filters.push(`[${base + i}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=${c.gain}dB,adelay=${ms}|${ms}[s${i}]`); labels.push(`[s${i}]`); });
  filters.push(`${labels.join('')}amix=inputs=${labels.length}:normalize=0:duration=first,atrim=0:${E.D},loudnorm=I=-14:TP=-1.5:LRA=11[out]`);
  const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex', filters.join(';'), '-map', '[out]', '-ar', '48000', '-c:a', 'pcm_s16le', outWav], { encoding: 'utf8' });
  if (r.status !== 0) throw Error('audio mix failed: ' + r.stderr);
}
async function render(E, frame) {
  if (!E.voice) throw Error('no narration.wav/words.json: record the voice first (or use --stills/--check)');
  const silent = path.join(dir, 'video_silent.mp4'), mixWav = path.join(dir, 'mix.wav'), final = path.resolve(opt('--out', path.join(dir, 'final.mp4')));
  const n = Math.round(E.D * FPS), t0 = Date.now();
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', silent], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((res, rej) => ff.on('close', c => c === 0 ? res() : rej(Error('ffmpeg encode failed'))));
  for (let f = 0; f < n; f++) {
    const buf = await sharp(frame(f / FPS)).ensureAlpha().raw().toBuffer();
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 150 === 0) console.log(`  frame ${f}/${n}`);
  }
  ff.stdin.end(); await done;
  mixAudio(E, mixWav);
  const tmp = final + '.tmp.mp4';
  const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', silent, '-i', mixWav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '128k', '-ar', '48000', '-shortest', '-movflags', '+faststart', '-use_editlist', '0', tmp], { encoding: 'utf8' });
  if (r.status !== 0) throw Error('mux failed: ' + r.stderr);
  fs.renameSync(tmp, final); fs.rmSync(silent); fs.rmSync(mixWav);
  console.log(JSON.stringify({ final, seconds: E.D, frames: n, render_s: Math.round((Date.now() - t0) / 1000) }));
}
(async () => {
  const E = load(), frame = makeFrame(E);
  if (args.includes('--check')) {
    const times = Array.from({ length: 10 }, (_, i) => +(E.D * i / 9.5).toFixed(2));
    for (const t of times) await sharp(frame(t)).png().toBuffer();
    console.log(JSON.stringify({ ok: true, duration: E.D, estimated_timing: E.words.estimated, words: E.words.count, caption_groups: E.captions.groups.length, sfx: E.sfx.length, titles: E.titles.length }));
    return;
  }
  if (args.includes('--translate-report')) { // draw the whole video at 15 fps (no pixels) and list what it used
    for (let t = 0; t <= E.D; t += 1 / 15) { try { frame(t); } catch (e) { E.misses.add(e.message); } }
    const words = /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ¿¡]{2,}/;
    const missing = E.source ? [...E.used].filter(s => words.test(s) && !Object.prototype.hasOwnProperty.call(E.labels, s)) : [];
    console.log(JSON.stringify({ translated: !!E.source, labels_used: [...E.used], missing_labels: missing, anchor_errors: [...E.misses] }));
    return;
  }
  if (opt('--stills')) return stills(E, frame, opt('--stills').split(',').map(Number));
  await render(E, frame);
})().catch(e => { console.error('B5 render error: ' + (e && e.message || e)); process.exit(1); });
