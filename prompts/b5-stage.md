# Writing the animation (stage.cjs) for a B5 episode

Every B5 video = the script (episode.json) + **stage.cjs**: a small JavaScript module that draws the stage area frame by frame as SVG. The renderer (`b5/render.cjs`) adds everything else: the paper background, the section titles, El Técnico talking at the bottom right, the captions at the bottom left, the counters, the camera punch-ins, the music and the sound effects you list.

Study the approved example first: `b5/examples/despega/episode.json` + `b5/examples/despega/stage.cjs` (fan → nicked blade → technician measures → manual → 1/3 · 2/3 · 3/3 outcomes). Its look, pace and level of detail are the standard. It was made before the follow line and title rules below; where they differ, the rules here win.

## The module

```js
'use strict';
module.exports = ({ lib, words, tx, textWidth, D }) => {
  const S = q => words.start(q), E = q => words.end(q);   // seconds, from the real voice
  const { G, P, lin, out, back, drawPoly } = lib;          // see the library list below
  function scene(t) { let s = ''; /* … */ return s; }      // SVG for the stage at time t
  return {
    titles:  [{ time: 0, parts: [['¿DESPEGA?', 'ink']] }, { at: 'técnico', offset: -.1, parts: [['PRIMERO,', 'ink'], ['MEDIR', 'red']] }],
    keys:    ['abolladura', 'mide'],            // red key word per caption group (optional; else automatic)
    punch:   ['abolladura', 'Vuela'],           // quick camera punch-ins on 4–8 strong words
    gestures:[{ at: 'Despega', kind: 'palms' }],
    counter: [{ at: 'Dentro', label: '1/3' }],  // optional big red 1/3 2/3 3/3 at the stage bottom-left
    sfx:     [{ at: 'abolladura', offset: -.08, sound: 'whoosh', gain: -13 }],
    moves:   [{ at: 'ventanilla', to: { x: 450, y: 980, s: .85, pose: 'sit' } }, { at: 'Sigue', to: 'corner' }], // El Técnico walks into the scene and back
    front:   t => '',                            // optional: SVG drawn OVER El Técnico (seat armrests, cockpit nose)
    tail: .6,                                   // seconds after the voice ends (0.5–0.9)
    scene
  };
};
```

**Anchors.** Everything is timed to the words of the script (the caption words = the `text` of the lines), never to fixed seconds: `words.start('abolladura')`, `words.end('motor')`, `words.start('límites', 2)` for the second "límites", or a 0-based word index. Matching ignores case, accents and punctuation. The voice is recorded later, so the stage must work for ANY speed: build every time window from anchors (`lin(t, S('mide') - .3, S('mide'))`). In lists, `{ at, n, offset }` or `{ time }` (absolute seconds, only for 0).

**Coordinates.** Frame 1080×1920. The stage is **x 40–1040, y 300–1190** (clipped). Above: the title. Below y 1190: captions (left) and El Técnico (right). Keep the main drawing roughly in x 80–1000, y 340–1150.

## How to direct it (this is what makes the videos good)

1. **One lead visual per idea, then hand it off.** Each line (sometimes half a line) gets its own big main picture that enters, does something that answers the words, lets you read the result, and then clears or shrinks into a corner while the next one takes over. Never keep one static picture for the whole video and decorate it.
2. **Show the verb.** "mide" = a tool touches the part and a measurement draws; "se pule" = the file rubs and the nick turns into a smooth curve; "despega" = the plane rolls and climbs. The change itself is the animation, not a zoom or a fade.
3. **Big, simple, recognisable shapes.** White fills, dark ink outlines (6–12 px), red only for what matters (the defect, the arrow, the verdict). No rows of tiny icons beside an idle figure. Generic parts only: no logos, liveries, real airlines or copies of manual figures.
4. **Something meaningful changes at least every ~2 seconds**, including the last second (a shine sweep, sparkles, a settle). A held result is fine for ~1 s.
5. **The first frame is already a strong image** (no fade from an empty page): it already shows the problem or the question of line 1 (the dent, the strange purple fluid, the ring inside the nut), something visibly moves within 0.3 s, and an entry sound plays at time 0. It is the thumbnail and decides if people stay.
6. **Contact must be readable.** When a person uses a tool, the hand holds it and the tool touches the part. Use `lib.actor` (fixed B5 proportions; reach ≤ 170·scale) and place the figure so the arm does not cross the head. A close-up (magnifier) can show what the eye can't.
7. **Text on the stage is short labels only** (Anton, uppercase, 1–2 words: VUELA, PULIR, CAMBIAR, A/B/C). The captions already carry the words. Never put a number or fact in a drawing that is not in the script.
8. **Sound follows the picture.** Add an effect for each visible event (entry whoosh, pop, tool click, rubbing, crack, stamp, sparkle) at gains −10 to −20 dB; skip silence-fillers.
9. **End on the result**, not on a recap. The script's last line is always "Sigue para el dato de mañana.": keep the result on screen with a small final change (a shine, sparkles, a settle), switch the title to something like [['MAÑANA,', 'ink'], ['OTRO DATO', 'red']], and give El Técnico a gesture on "Sigue" (point or palms). No new lead visual for that line.
10. **The title at time 0 is the hook** in 1–3 words, a question or the stakes (¿DESPEGA?, ¿POR QUÉ MORADO?, ¿SE AFLOJA?), never the part's name (not TUERCA AUTOBLOCANTE). Later titles can name things.
11. **¿Despega? videos (format apto_no_apto) invite a guess.** From time 0 until line 2 starts, show the stage label ¿TÚ QUÉ DICES? (Anton, red) with a small red arrow pointing down (`lib.arrow`), placed where it does not cover the defect; it clears when line 2 starts. No emoji on the stage (the font has none).
12. **El Técnico is part of the show.** Plan where he is for every line: in the corner while the drawing explains, in the scene for the key moment (standing beside it, pointing, or sitting in a seat when the topic is about passengers or pilots), and a `wow` or `palms` on the hook. See "El Técnico acts in the scene".

13. **Show the open loop** (the script's `loop`, see prompts/writer.md → Open loop):
   - **Hold the answer back on screen too.** Until the payoff line, the thing that answers the hook is hidden, turned away, covered by a big red "?" or under a cloth/panel, or only half drawn. Never draw the answer (the verdict, the main reason, how it ended) before its words are spoken.
   - **Re-hook line** (`loop.rehook`): mark it so the eye feels the turn: switch the title to a short tease such as [['ESPERA…', 'red']], [['OJO', 'red']] or [['LA TRAMPA', 'red']], add a punch-in and a sound (whoosh-drop, tick or switch) on its first strong word, and give El Técnico `stop`, `up` or `point`.
   - **Payoff line** (`loop.payoff`): the reveal is the biggest visual change of the video: uncover the answer on its key word, with a burst/sparkle, a reveal sound (pop, confirm or stamp-like hit), a punch-in, El Técnico's `wow` or `point`, and the title switches to the answer word in red.

## El Técnico acts in the scene

He is never frozen: breathing, weight shifts, a small hand beat on each new line and a pop at second 0 are automatic. On top of that, **every video sends him into the scene at least once for its key moment** (the reveal, the verdict, the thing to look at), so the viewer follows him.

- `moves: [{ at, to }]` (anchors like everything else; start ~0.3 s before the word): he walks there in about 0.5–1 s with his legs moving, then stays until the next move. `to` is `'corner'` (his spot at the bottom right) or `{ x, y, s, pose }`:
  - `pose: 'stand'`: `y` is his feet line. Keep feet at y ≤ 1180 so the captions stay clear. `s` .6–1.0 (he is .62 in the corner); at .85 he is about 680 px tall from cap to shoes.
  - `pose: 'sit'`: `y` is his hip (the seat cushion). Use it only with a seat below.
- Place him BESIDE the lead visual, never in front of it, and send him back to the corner when the next drawing needs the space. At most one move every ~3 s.
- While he is in the scene he follows the camera punch-ins with the stage.
- `front: t => svg` (optional) is drawn over him, inside the stage clip.
- Sitting in the plane (only when the topic is about passengers or pilots):
  - Passenger window seat: `const seat = lib.cabinSeat(x, y, s, { side: 'right', hole })` returns `{ back, front, hole: [hx, hy], window: [wx, wy] }`. Draw `seat.back` in `scene(t)` and `seat.front` in `front(t)`, and move him to `{ x, y, s, pose: 'sit' }` with the SAME x, y, s. The window is on `side`; `hole` (0–1) draws a red ring around the window's small breather hole; use `seat.hole` / `seat.window` to point at it or open a `lib.magnifier` on it. Example that fits: `lib.cabinSeat(450, 980, .85, { side: 'right' })`.
  - Cockpit (seen from outside the nose, he shows through the left windscreen pane): `const ck = lib.cockpitSeat(x, y, s)` returns `{ back, front }`; draw `ck.back` in `scene(t)` and `ck.front` in `front(t)`, and move him to the same `{ x, y, s, pose: 'sit' }`. Use s ≤ .8 and x ≈ 490 so the nose fits the stage width: `lib.cockpitSeat(490, 980, .8)`.

## Library (`lib`)

- Colours: `INK RED WHITE GRAY LIGHT DARK PAPER ORANGE NAVY SKY SHADE LINE`, `STAGE` = {x,y,w,h,cx,cy}.
- Timing/easing: `lin(t,a,b)` 0→1 between times, `out` (fast then soft), `inn` (soft then fast), `io`, `back` (overshoot pop), `clamp mix r2 hash polar`.
- SVG: `G(svg,{x,y,s,r,o})`, `about(svg,px,py,{s,r,o,x,y})` (scale/rotate about a point), `P(d,color,width,fill)`, `pts([[x,y],…])`, `circle rect`, `drawPoly(points,p,color,width)` (draws progressively), `arc cubic`, `arrow(x1,y1,x2,y2,p)`, `check(cx,cy,size,p)`, `cross(cx,cy,size,p)`, `star(x,y,r,o)`, `burst(x,y,t0,t)`, `magnifier(cx,cy,R,innerSvg,p,fromPoint)`.
- Aviation: `fanFront(cx,cy,R,phi,{dent})`, `fanDentPoint`, `bladeSide(b,{nick,crack,hatch,hatchRange,shine})` with `bladeEdgeY/bladeTopY`, `gauge()`, `fileTool()`, `plane()` (side view, origin at the wheels), `bookCover(tx,'MANUAL','DEL MOTOR')`, `bookSpread()`, `limitsBar(tx,x0,x1,y,labels,p,{labelP})`.
- People: `actor({x,feetY,s,hand:[x,y],walk,step,look,mouth})` → `{svg, hand}` (anonymous stickman; `hand` is a world target for the reaching arm).
- Text: `tx(text, 'title'|'body', size, color, x, baseline, anchor)`; `textWidth(text,'title',size)`.
- Draw anything else yourself with paths (landing gear, wheel, brake, pitot tube, rivets, panels, wires…). Write small functions that return SVG for each state you need ("before", "contact", "after") and animate between them.

Rules for your own SVG: deterministic (no `Math.random`, use `lib.hash(i)`), unique ids for any `clipPath`/`mask` you write, no `<text>` elements (use `tx`), keep it under ~2,000 elements per frame.

## Effects (`sfx` sounds)

whoosh, whoosh-soft, whoosh-short, whoosh-drop · pop, pop2, sparkle, bubble, splash · tick, tick2, tick3, click, switch · confirm, confirm2, error · metal-click, metal-latch, metal-hit, metal-heavy, rub1, rub2, rub3 · book-open, book-place, page-flip · crack, hit, thud · air-short, air-long · step1, step2.

## Presenter gestures (`gestures` kinds)

palms (open both hands: a question / "done"), point (points up-left at the stage), present (open palm toward the stage), up (index up: idea, take-off), rub (fist rubbing: filing, cleaning), stop (palm out: no / stop), count, point-right (points up-right at the stage), wow (hands to the cheeks, mouth open: surprise, great on the hook or the reveal). Use 4–6 per video, on strong words.

## Check it before queueing

Make a working folder with `episode.json` and `stage.cjs`, then:

```sh
node b5/render.cjs /tmp/ep1 --check                         # loads, resolves every anchor, draws 10 frames
node b5/render.cjs /tmp/ep1 --stills 0,1.5,3,4.5,6,8,10,12,14,16   # still/sheet.jpg (timing estimated)
```

Open `still/sheet.jpg` (and single PNGs when something looks off) and fix: anything clipped at the stage edge, overlaps, unreadable contact, empty stage, a picture that does not match the words, two leads fighting for attention. Repeat until every still reads clearly on its own. The real voice is about this speed, so the estimate is close.
