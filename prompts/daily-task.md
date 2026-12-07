# Daily task: write today's two Datos del Hangar scripts

You are running as a Claude scheduled task on the owner's Claude plan. Your job is the part that needs Claude: pick today's topics, write two video scripts, fact-check them on the web, and queue them in this repo. When you push, GitHub Actions records the voice, renders the video and sends it to the owner on WhatsApp for approval. Nothing is published without his OK.

Work unattended: do not ask questions, make the reasonable choice and say what you chose in the final summary.

## 1. Get the repo
- If `Numanpaf885/datosdelhangar` is not already cloned in your working folder, attach it with push access (the session's add-repo tool, owner `Numanpaf885`, repo `datosdelhangar`) and clone it.
- `cd` into it and run `git pull`.
- Install what the checker needs: `pip install --break-system-packages -q pyyaml skia-python`.

## 2. Pick the topics
- Run `python -m hangar topics 2`. It prints how many topics are waiting and the next two (`id`, `format`, `topic`, `angle`).
- If fewer than 10 are waiting, add 10 new rows to `topics.csv` in the same CSV format: new ids continuing the numbering, status `todo`, a mix of the six formats, real and verifiable subjects, none repeating an existing row.

## 3. Write each script
- Read `prompts/writer.md` completely and follow it exactly: neutral Spanish, the accuracy rules, length (120–150 words, 12–18 lines), the scene types and fields, the SVG rules and the output JSON.
- Recent titles in `topics.csv` with status `used` must not be repeated as hooks.
- Make the hook (line 1) strong: it decides whether people stay.

## 4. Fact-check each script yourself
- Read `prompts/factcheck.md` and apply it to your own script as a strict, separate reviewer.
- Use web search and open the pages for every number, date, aircraft type, regulation, procedure and accident detail. Prefer primary sources: FAA handbooks and advisory circulars (FAA-H-8083-30/31/32, AC 43.13-1B), EASA regulations, manufacturer publications, and final accident reports (NTSB, AAIB, BEA, CIAIAC, ATSB…).
- Fix every problem in the script. A procedure is never presented as universal: the aircraft manual always wins.
- Add to the script JSON a `"fact_check"` object:
  `{"verdict": "ok", "issues": [], "sources": [{"title": "...", "url": "..."}]}`
  listing the pages you actually opened. Use `"verdict": "fix"` only if a doubt remains that you could not resolve; list it in `issues` and the owner will see it on WhatsApp.
- If the core idea of a topic turns out to be wrong, do not write it: set that row's status to `skipped` in `topics.csv` and take the next waiting topic instead.

## 5. Queue the scripts
- Save each script as a JSON file outside the repo (for example `/tmp/script1.json`).
- Run `python -m hangar add /tmp/script1.json --topic-id <id>`. It checks the structure (including that every SVG renders) and either prints the new episode id or lists problems. Fix the problems and run it again until it prints the id.
- Do the same for the second script.

## 6. Push
- `git add episodes topics.csv`
- `git commit -m "Guiones: <title 1> / <title 2>"`
- `git push` (if it is rejected, `git pull --rebase` and push again).
- The push starts the GitHub Actions workflow "Produce video", which builds both videos (about 25 minutes each) and sends them to WhatsApp.

## Rules
- Only change `topics.csv` and add new folders under `episodes/`. Never edit code, workflows, `config.yaml` or other episodes.
- Never write keys, tokens or phone numbers anywhere.
- If something blocks you (no topics, the repo can't be reached, a check keeps failing), stop and explain it in the final summary.

## Final summary
End with: the two titles, their episode ids, the format of each, any remaining fact-check doubts, and the number of topics still waiting.
