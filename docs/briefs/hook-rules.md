# Brief: hook-first scripts, follow line, publish gap (11 Dec 2026)

Why: after the first 9 Shorts (9–11 Dec) only ~41% of viewers stayed to watch (59% swiped),
views came in one burst of a few hours and stopped, and 0 of ~3,400 viewers subscribed.
The opening frame named the part like a class slide; the ending was a manual disclaimer;
videos were published by hand minutes apart (only the first of each batch got shown).

GOAL:             New videos hook viewers in the first 1.5 s, speak to the general public,
                  end on the payoff + a follow line, and go out at least 4 h apart, so
                  "stayed to watch" rises from ~41% toward 60%.

DECISIONS (owner):
 1. Ending: payoff, then the fixed last line "Sigue para el dato de mañana."
    The "lo que diga el manual" note stays in the description, not in the voice.
 2. Daily script task: 07:40 Madrid (was 10:55; it failed on 10 Dec with "usage limit
    reached"). Same model and prompt.
 3. Publishing: 4-hour guard on "publish" and "publish_next" (manual runs also get a
    WhatsApp notice).
 4. Topics: topics.csv unchanged; the writer reframes each topic for passengers.
 5. Test: the daily task was started once right after the push (11 Dec).

ASSUMPTIONS (picked by Claude):
 - Hook: line 1 is a question or the stakes (≤10 words), never the part's name; the title
   at second 0 is that hook in 1–3 words; motion within 0.3 s.
 - Audience (YouTube Studio, 28 days): Mexico 23%, Colombia 11%, Spain 10%, Argentina 9%,
   US 9%; 25–44 is 54%; 36% women; 99.8% new viewers; 98% from the Shorts feed.
 - `hangar add` rejects B5 scripts whose last line isn't the follow line.
 - Length stays 55–90 words (about 18–30 s) including the follow line.

OUT OF SCOPE: renderer (b5/), the despega example, the 2 old blueprint episodes still
 pending, topics.csv, YouTube stats feedback, a "from my hangar classes" format, TikTok.

ACCEPTANCE CHECK:
 - New WhatsApp videos open on a question understood in 1–2 s and end with
   "Sigue para el dato de mañana."
 - Actions → "Approve and publish" → publish_next twice with 2 approved videos: the
   second run refuses and sends a WhatsApp notice.

DONE: commit d21bd71 (prompts/writer.md, prompts/b5-stage.md, prompts/daily-task.md,
 hangar/script.py FOLLOW_LINE check, hangar/__main__.py too_soon + MIN_GAP_HOURS = 4,
 tests/test_rules.py). Checked: tests pass; dry run of cmd_event refused at 1 h, published
 at 5 h; the old nut script (ep-20261210-1603) is now rejected for its ending.
