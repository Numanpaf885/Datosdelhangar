# Daily task: write today's two Datos del Hangar scripts

You are running as a Claude scheduled task on the owner's Claude plan. Your job is the part that needs Claude: pick today's topics, write two short video scripts, fact-check them on the web, **write each video's animation (stage.cjs)**, check it on stills, and queue them in this repo. When you push, GitHub Actions records the voice (Alvaro, one take, pauses cut) and renders the B5 video. Then, if your fact-check verdict is `"ok"` and the build raised no warnings, the video is **approved automatically** (config.yaml → `publish.auto_approve`) and goes out at its channel's next publishing slot with no human review. A video with verdict `"fix"` or any warning waits for the owner's ✅/❌ on WhatsApp.

Work unattended: do not ask questions, make the reasonable choice and say what you chose in the final summary.

## 1. Get the repo
- If `Numanpaf885/datosdelhangar` is not already cloned in your working folder, attach it with push access (the session's add-repo tool, owner `Numanpaf885`, repo `datosdelhangar`) and clone it.
- `cd` into it and run `git pull`.
- Install what the checker needs: `pip install --break-system-packages -q pyyaml` and `npm ci --prefix b5`.

## 2. Pick the topics
- Run `python -m hangar topics 2`. It prints how many topics are waiting and the next two (`id`, `format`, `topic`, `angle`).
- If fewer than 10 are waiting, add 10 new rows to `topics.csv` in the same CSV format: new ids continuing the numbering, status `todo`, a mix of the six formats with at least 3 apto_no_apto, mostly questions passengers actually search for, phrased the way they search ("¿Por qué los aviones…?", "¿Qué pasa si un avión…?"), real and verifiable subjects, none repeating an existing row.

## 3. Write each script
- Read `prompts/writer.md` completely and follow it exactly: neutral Spanish, the accuracy rules, length (55–90 words, 5–10 lines), every line something that can be shown, and the output JSON (`"style": "b5"`).
- Recent titles in `topics.csv` with status `used` must not be repeated as hooks.
- The hook decides whether people stay: line 1 and the on-screen title at second 0 ask the question or state the stakes, never the part's name (see writer.md and b5-stage.md). Write for passengers, not technicians, even when the topic row is technical. The last line is always "Sigue para el dato de mañana."
- Build every script as one **open loop** (writer.md → Open loop): line 1 opens the question, a re-hook in the middle renews it, the answer comes only in the payoff at the end, and `"loop"` in the JSON marks the lines. Test it: cover the payoff lines and read the rest; if a viewer could already tell the answer, rewrite.

## 4. Fact-check each script yourself
- Read `prompts/factcheck.md` and apply it to your own script as a strict, separate reviewer.
- Use web search and open the pages for every number, date, aircraft type, regulation, procedure and accident detail. Prefer primary sources: FAA handbooks and advisory circulars (FAA-H-8083-30/31/32, AC 43.13-1B), EASA regulations, manufacturer publications, and final accident reports (NTSB, AAIB, BEA, CIAIAC, ATSB…).
- Fix every problem in the script. A procedure is never presented as universal: the aircraft manual always wins.
- `"verdict": "ok"` means the video is published automatically, with nobody checking it after you. Be that strict.
- Add to the script JSON a `"fact_check"` object:
  `{"verdict": "ok", "issues": [], "sources": [{"title": "...", "url": "..."}]}`
  listing the pages you actually opened. Use `"verdict": "fix"` only if a doubt remains that you could not resolve; list it in `issues` and the owner will see it on WhatsApp.
- If the core idea of a topic turns out to be wrong, do not write it: set that row's status to `skipped` in `topics.csv` and take the next waiting topic instead.

## 5. Write each animation
- Read `prompts/b5-stage.md` completely, then study `b5/examples/despega/` (episode.json + stage.cjs): that look and pace is the standard.
- For each script make a working folder outside the repo (`/tmp/ep1`, `/tmp/ep2`) with `episode.json` (the script) and `stage.cjs` (its animation).
- Plan first: for every line, the lead visual, what visibly changes on its key word, how it hands off to the next one, and where El Técnico is (at least one move into the scene for the key moment; a seat only for passenger or pilot topics).
- Run `node b5/render.cjs /tmp/ep1 --check`, then `node b5/render.cjs /tmp/ep1 --stills <10–12 times spread over the video>` and LOOK at `/tmp/ep1/still/sheet.jpg` (open single PNGs when needed). Fix and repeat until every still reads clearly: nothing clipped or overlapping, the contact visible, the picture matching the words, one clear lead at a time.

## 6. Queue the scripts
- Run `python -m hangar add /tmp/ep1/episode.json --stage /tmp/ep1/stage.cjs --topic-id <id>`. It checks the script and the animation and either prints the new episode id or lists problems. Fix the problems and run it again until it prints the id.
- Do the same for the second script.

## 7. Push
- `git add episodes topics.csv`
- `git commit -m "Guiones: <title 1> / <title 2>"`
- `git push` (if it is rejected, `git pull --rebase` and push again).
- The push starts the GitHub Actions workflow "Produce video", which records the voice, builds both videos (a few minutes each) and approves each one whose verdict is "ok" with no warnings; the others are sent to WhatsApp for approval.

## 8. Urdu/Hindi versions (second channel)
Only after the Spanish push above, so a problem here never holds up the Spanish videos.
- Run `python -m hangar channels`. If `ur` is missing or `"enabled": false`, skip this step.
- Read `prompts/translate-ur.md` completely and follow it for each of today's two Spanish episodes (the ids `hangar add` printed in step 6), using the same topic id.
- `git add episodes`, `git commit -m "Urdu: <title 1> / <title 2>"`, `git push` (if rejected, `git pull --rebase` and push again). The push builds and approves them the same way (they copy the Spanish fact-check).
- If one translation keeps failing its checks, leave it out and say so in the summary.

## Rules
- Only change `topics.csv` and add new folders under `episodes/` (via `hangar add`). Never edit code, workflows, `config.yaml`, `b5/` or other episodes. Helper drawings go inside that episode's stage.cjs (the Urdu/Hindi versions copy it unchanged).
- Never write keys, tokens or phone numbers anywhere.
- If something blocks you (no topics, the repo can't be reached, a check keeps failing), stop and explain it in the final summary.

## Final summary
End with: the two titles, their episode ids, the format of each, each one's open loop (the question and its re-hook line), any remaining fact-check doubts, the Urdu/Hindi episode ids (or why they were skipped), and the number of topics still waiting.
