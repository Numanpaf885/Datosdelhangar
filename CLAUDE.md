# Datos del Hangar — notes for Claude

Automated Spanish (neutral, all countries) aviation-maintenance Shorts. Owner: Numan.

- Pipeline (B5, default since 2026-12-10): daily Claude task writes `episode.json` (`"style": "b5"`, prompts/writer.md) + `stage.cjs` (prompts/b5-stage.md) → `hangar add --stage` → Actions: `hangar/voice.py::make_narration_b5` (Azure es-ES-AlvaroNeural, ONE take, pauses cut, Whisper word timings → words.json) → `b5/render.cjs` (Node + sharp, 1080×1920, El Técnico presenter, captions, sfx/music) → `episodes/<id>/final.mp4`.
- Older blueprint episodes (no `style`) still use `hangar/render/` (skia) and per-line voice; the API path `hangar produce` writes blueprint scripts (prompts/writer-blueprint.md).
- `python -m hangar build <id> --voice-file x.mp3` builds a B5 episode from a supplied audio (e.g. a TTSMaker MP3) instead of TTS.
- Approval via WhatsApp Cloud API (`hangar/whatsapp.py`) and the Vercel webhook in `webhook/` → GitHub `repository_dispatch` (approve/skip) → `.github/workflows/publish.yml`.
- B5 stage API and drawing library: `b5/engine/lib.cjs`, documented in `prompts/b5-stage.md`; reference episode `b5/examples/despega/`. Blueprint scene types live in `hangar/render/scenes.py` (documented in `prompts/writer-blueprint.md`).
- Check visuals fast: `node b5/render.cjs <dir> --check` / `--stills 1,3,5…` (B5), `python -m hangar stills <id> <seconds...>` (both styles).
- Channels (config.yaml → `channels`): `es` = Datos del Hangar (top-level settings), `ur` = Urdu/Hindi version (Roman Urdu captions, Hindi voice hi-IN-ArjunNeural reading Devanagari "say", natural pauses via voice.b5.pause_ratio/max_pause). Every episode has a channel (episode.json `channel`, none = es). A `ur` episode reuses the Spanish stage.cjs unchanged: per line `src` (Spanish line) + `map` (Spanish word → Roman Urdu word position) resolve the Spanish anchors (b5/engine/words.cjs), `labels` translates stage texts (b5/render.cjs). Prompt: prompts/translate-ur.md; example b5/examples/ventanilla-ur/. Secrets per channel: suffix `_UR` (config.secret; account secrets never fall back to the Spanish ones). Publishing slots per channel in config (`publish_slots_utc`); the clock is Vercel Schedules (`webhook/vercel.json`, 15 min early → `api/slot.js` → `repository_dispatch slot` → publish.yml `gate` job waits for the exact minute → `due_channels`). GitHub cron is only an hourly catch-up (missed slot ≤ 100 min).
- Tests: `python3 tests/test_rules.py && python3 tests/test_channels.py && node tests/test_words.cjs`.
- Never commit secrets; never commit mp4/wav (videos go to GitHub Releases).
- Facts must be verifiable (FAA handbooks, AC 43.13-1B, EASA, final accident reports). The manual always wins.
