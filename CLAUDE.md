# Datos del Hangar — notes for Claude

Automated Spanish (neutral, all countries) aviation-maintenance Shorts. Owner: Numan.

- Pipeline: `python -m hangar produce` → `hangar/script.py` (Claude writer + web-search fact-check, prompts in `prompts/`) → `hangar/voice.py` (Chatterbox ES, Whisper check per line) → `hangar/render/` (skia, 1080×1920, blueprint style) → `episodes/<id>/final.mp4`.
- Approval via WhatsApp Cloud API (`hangar/whatsapp.py`) and the Vercel webhook in `webhook/` → GitHub `repository_dispatch` (approve/skip) → `.github/workflows/publish.yml`.
- Scene types live in `hangar/render/scenes.py` (`SCENES` dict). If you add one, document its fields in `prompts/writer.md`.
- Check visuals fast with `python -m hangar stills <id> <seconds...>` before a full render.
- Never commit secrets; never commit mp4/wav (videos go to GitHub Releases).
- Facts must be verifiable (FAA handbooks, AC 43.13-1B, EASA, final accident reports). The manual always wins.
