# Urdu/Hindi version of a finished Spanish video

The second channel (config.yaml → `channels.ur`) publishes the same videos as Datos del Hangar for Urdu and Hindi speakers: the voice speaks Urdu (or Hindi), the captions and stage texts are **Roman Urdu** (Urdu written in plain English letters, the way people type it on WhatsApp). You translate a Spanish episode that is already written, fact-checked and queued. **The animation is not rewritten**: the Spanish `stage.cjs` is copied as it is, and two things in the new episode.json make it work in the other language: per line, a word `map` (so every animation moment still lands on the right word) and `labels` (the stage texts in Roman Urdu).

A finished example: `b5/examples/ventanilla-ur/` (episode.json + the unchanged stage.cjs), the translation of `episodes/ep-20261211-0927` (the window's breather hole). Study its lines, maps and labels first.

Run `python -m hangar channels` first. From `ur` you need: `voice_script` (the script the voice reads: Urdu Nastaliq for an `ur-PK` voice, Devanagari for a `hi-IN` voice), `follow_line` (the fixed last line) and `name`.

## Language
- Everyday spoken Hindustani that people in **Pakistan and India** both understand: simple, common words. Avoid heavy Persian/Arabic Urdu and heavy Sanskrit Hindi words; when there is a plain word, use it.
- Aviation and technical words stay in **English**, as people actually say them: engine, cabin, pilot, technician, pressure, panel, window, landing gear, tyre, fuel, inspection, manual, crack. Explain one in the same breath if the Spanish line does.
- Tone: the same curious technician talking to a friend. "Aap" form. Short sentences. Passengers are the audience, not technicians.
- **Roman Urdu spelling, always the same:** hai, hain, mein, kyun, kya, nahi, yeh, woh, aur, ke liye, zyada, bahut, sirf, phir, pehle, baad mein, andar, bahar, upar, neeche, jahaz (hawai jahaz), khidki, hawa, chhota, bara, toot (toot jaye), mehfooz, zaroori, aap, hum, kaise, kitna. Plain letters a–z only: no ā, ī, ñ, no apostrophes inside words, no emoji in the lines.

## The new episode.json

Copy the Spanish episode.json, then change it like this:

- `"channel": "ur"`, `"source_episode": "<the Spanish episode id>"`.
- `"lines"`: **exactly one line for each Spanish line, in the same order** (same number of lines). Each line:
  - `"src"`: the Spanish line's `text`, copied exactly.
  - `"text"`: the caption in Roman Urdu. Same meaning, as short or shorter (55–90 words in total still applies). Line 1 is the hook: a question or the stakes, never the part's name. Digits are fine here ("3 panel").
  - `"say"`: **the same sentence, word for word**, in the voice's script (`voice_script`). It is what Azure reads aloud, and the captions are timed by matching it, so keep the same words in the same order as `text`, one word for one word whenever you can. No digits (spell numbers out: تین / तीन), no Latin letters: English words are written in the script as they sound (انجن، کیبن، پریشر، پینل / इंजन, केबिन, प्रेशर, पैनल). Urdu punctuation ؟ and ۔ (Hindi: ? and ।).
  - `"map"`: one number for each word of `src` (split on spaces, punctuation stays attached): the 0-based position of the word in **this line's `text`** that carries the same idea or is spoken at the same moment. Function words with no partner (el, de, que…) take the position of the nearest word of their phrase. Example: src `"El agujerito está en el panel del medio."` (8 words), text `"Surakh beech wale panel mein hota hai."` (7 words, positions 0–6) → `"map": [0, 0, 5, 4, 3, 3, 2, 1]`. The animation's anchors are Spanish words; through `map` they hit the matching Roman Urdu word, so map the content words (nouns, verbs, numbers, the key word of the line) with care.
  - The last line: `{"src": "Sigue para el dato de mañana.", "text": <follow_line>, "say": <follow_line in the voice script>, "map": [...]}`.
- `"labels"`: every text the stage draws, in Roman Urdu: `{"¿PARA QUÉ": "KYUN HAI", "PANELES": "PANEL", "MAÑANA,": "KAL,", "OTRO DATO": "NAYA FACT"}`. UPPERCASE, as short as the Spanish one (1–2 words, about 14 letters at most, so it fits the same spot), keep "?" and "," where the Spanish has them. Every label with letters needs an entry, even when it stays the same ("ABS": "ABS"). Titles (`titles` parts) are labels too.
- `"title"`, `"topic"`: Roman Urdu.
- `"captions"`, all in Roman Urdu:
  - `youtube_title`: max 70 characters, the hook phrased the way people search ("Hawai jahaz ki khidki mein chhota sa surakh kyun hota hai?"), at most 1 emoji.
  - `description`: for apto_no_apto start with "Udega ya nahi? Comment mein batayein 👇"; then 2–4 sentences that add value (from the Spanish description, nothing new), then "Video ke liye simple kiya gaya: …", then "Sources: …" (the same sources as the Spanish one).
  - `instagram`: hook line, a blank line, 3–6 short lines (emoji bullets fine), a comment question with 👇, the "simple kiya gaya" note and sources, then the 5 hashtags.
  - `tiktok`: max 150 characters including 3–5 hashtags.
  - `hashtags`: 5 for the general public, e.g. #aviation #airplane #facts #pilot #hindi (swap one for the topic, e.g. #engine).
- `"loop"`: copy `rehook` and `payoff` unchanged (the lines are one for one) and write `open` in Roman Urdu. Keep the open loop working in the translation: the re-hook line stays a tease ("Lekin asal masla kuch aur tha.", "Ab aata hai asli raaz…"), and no line before the payoff gives the answer away.
- `"claims"`, `"sources"`, `"fact_check"`, `"format"`: copy them unchanged. **Never add a fact** that is not in the Spanish script or its checked description.
- Remove `"id"` and `"flags"` (they are set when it is queued).

## Steps (for each Spanish episode just queued)
1. `mkdir -p /tmp/ur1 && cp episodes/<spanish id>/stage.cjs /tmp/ur1/` and write `/tmp/ur1/episode.json` as above.
2. `node b5/render.cjs /tmp/ur1 --translate-report` → JSON with `missing_labels` (stage texts without a translation) and `anchor_errors`. Add every missing label, fix every anchor error (usually a `src` that is not exactly the Spanish line, or a `map` of the wrong length), and run it again until both lists are empty.
3. `node b5/render.cjs /tmp/ur1 --check`, then `node b5/render.cjs /tmp/ur1 --stills <8–10 times spread over the video>` and LOOK at `/tmp/ur1/still/sheet.jpg`: labels fit their spot (shorten the ones that overflow), captions read well, the picture still matches the words at each moment.
4. `python -m hangar add /tmp/ur1/episode.json --stage /tmp/ur1/stage.cjs --topic-id <the Spanish episode's topic id>` → prints the new episode id, or lists problems to fix (then run it again).

Never edit stage.cjs: `map` and `labels` do the whole job. If a moment of the animation lands on the wrong word, fix that line's `map`.
