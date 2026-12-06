# Datos del Hangar — automatic aviation-maintenance Shorts

Every day this repository makes **two 45–60 s vertical videos** in neutral Spanish about aircraft maintenance, sends them to your **WhatsApp** for approval, and publishes the ones you approve on **YouTube Shorts** and **Instagram Reels**. TikTok is posted by you from your phone: the bot sends you the file and the caption.

```
 05:37 / 12:37 UTC          WhatsApp                 18:07 / 00:07 UTC
┌──────────────────┐   ┌──────────────────┐   ┌──────────────────────────┐
│ Produce video    │──▶│ preview +        │──▶│ Approve and publish      │
│ 1. Claude writes │   │ ✅ Publicar      │   │ YouTube + Instagram      │
│ 2. fact-check    │   │ ❌ Saltar        │   │ + TikTok file to you     │
│ 3. voice + check │   └──────────────────┘   └──────────────────────────┘
│ 4. animation     │          │ tap
└──────────────────┘          ▼
                     Vercel webhook → GitHub
```

- **Script:** Claude (`claude-sonnet-5-5`) picks the next topic in `topics.csv` and writes the lines, the scenes and the illustrations (as SVG). A second Claude pass checks every fact with web search and fixes or flags problems.
- **Voice:** Chatterbox Multilingual (free, open source, MIT licence), Spanish default voice = the "A" voice you chose. Every line is transcribed with Whisper and re-recorded if words come out wrong.
- **Animation:** drawn by code in the "blueprint" style (`hangar/render`), 1080×1920, 30 fps, word-by-word subtitles.
- **Approval:** WhatsApp message with the video and two buttons. Approved videos go out at the next publishing slot (18:07 UTC for Spain, 00:07 UTC for Latin America).

## Monthly cost (2 videos a day)

| Part | Cost |
|---|---|
| Claude API (writing, fact-check with web search, fixes) | about $10–18 |
| Voice, animation, GitHub Actions, Vercel, WhatsApp test number | $0 |

GitHub Actions: a private repo has 2,000 free minutes a month and each video takes about 20–25 minutes, so 2 a day fits but only just. If you run out, make the repo public (unlimited minutes) or set the produce schedule to once a day.

---

## One-time setup

Never paste keys or tokens into chats or into files in this repo. They all go into **GitHub → your repo → Settings → Secrets and variables → Actions → New repository secret** (or Vercel environment variables for the webhook).

### 1. Claude API
1. Go to https://console.anthropic.com → create an account → add $5 credit (Billing).
2. API Keys → Create key → save it as the secret **`ANTHROPIC_API_KEY`**.

### 2. WhatsApp approvals (free test number)
1. https://developers.facebook.com → My Apps → Create app → type **Business** (or "Other → Business").
2. Add the product **WhatsApp** → *API Setup*. Meta gives you a **test phone number**.
3. In *To*, add **your personal WhatsApp number** and verify it with the code Meta sends.
4. Permanent token: business.facebook.com → Settings → Users → **System users** → Add (Admin) → *Assign assets*: your app (full control) and the WhatsApp account → *Generate token* with `whatsapp_business_messaging` and `whatsapp_business_management`.
5. Secrets:
   - **`WA_TOKEN`** = that permanent token
   - **`WA_PHONE_NUMBER_ID`** = "Phone number ID" shown in API Setup (not the phone number)
   - **`WA_TO`** = your number with country code, digits only, e.g. `34600111222`
   - **`WA_TEMPLATE`** = `video_listo`
6. Template (used when you haven't written to the bot in the last 24 h): WhatsApp Manager → Message templates → Create:
   - Name `video_listo`, category **Utility**, language **Spanish (es)**
   - Header: **Video** (upload any short sample)
   - Body: `Nuevo video listo: {{1}}. Revisión de datos: {{2}}. ¿Lo publico?`
   - Buttons: **Quick reply** `✅ Publicar` and `❌ Saltar`
7. Webhook on Vercel (receives your taps):
   1. vercel.com → Add New → Project → import this repo → **Root Directory: `webhook`** → Deploy.
   2. Project → Settings → Environment Variables:
      - `WA_VERIFY_TOKEN` = any secret word you invent
      - `META_APP_SECRET` = Meta app → App settings → Basic → App secret
      - `OWNER_PHONE` = your number, digits only (same as `WA_TO`)
      - `GH_REPO` = `Numanpaf885/Datosdelhangar`
      - `GH_TOKEN` = GitHub → Settings → Developer settings → Fine-grained tokens → only this repo → **Contents: Read and write**
   3. Redeploy. Your webhook URL is `https://<your-project>.vercel.app/api/whatsapp`.
   4. Meta app → WhatsApp → Configuration → Webhook → Edit: paste the URL and your `WA_VERIFY_TOKEN` → Verify → then **Subscribe** to `messages`.
8. Test: GitHub → Actions → **Produce video** → Run workflow. You should get the video on WhatsApp in about 25 minutes.

### 3. YouTube
1. https://console.cloud.google.com with the **channel's Gmail** → new project "Datos del Hangar".
2. APIs & Services → Library → enable **YouTube Data API v3**.
3. OAuth consent screen → External → app name, your email → add scope `youtube.upload` → **Publish app** (status *In production*, otherwise the login expires every 7 days).
4. Credentials → Create credentials → OAuth client ID → **Desktop app** → download the JSON.
5. On your computer: `pip install google-auth-oauthlib` then `python setup/youtube_auth.py client_secret.json`, log in with the channel account, and save the three printed values as secrets **`YT_CLIENT_ID`**, **`YT_CLIENT_SECRET`**, **`YT_REFRESH_TOKEN`**.
6. **Audit:** until YouTube approves your project, API uploads stay *private*. Fill in Google's **YouTube API Services Audit and Quota Extension Form** (search for that name; it's free). While you wait, uploads stay private (`publish.youtube.privacy: private`); after approval set it to `public` in `config.yaml`.

### 4. Instagram
1. The account must be **Professional → Creator** (you already have it).
2. In the same Meta app: Add product **Instagram** → *API setup with Instagram login*.
3. *Generate access tokens* → Add account → log in with @datosdelhangar → copy the token → secret **`IG_TOKEN`**.
4. `IG_TOKEN=... python setup/instagram_check.py` prints your **`IG_USER_ID`** → save it as a secret.
5. Optional, so the token renews itself forever: create a fine-grained GitHub token for this repo with **Secrets: Read and write** and save it as **`GH_PAT`**. Without it, generate a new Instagram token every ~60 days.

Because the app only posts to your own account, it doesn't need Meta App Review.

### 5. Switch on the daily schedule
When steps 1–4 work with manual runs, go to **Settings → Secrets and variables → Actions → Variables → New repository variable**: name `HANGAR_ENABLED`, value `true`. Until then the scheduled runs are skipped (manual runs always work).

### 6. TikTok
Nothing to set up. After publishing, the bot sends you the full-quality video as a WhatsApp document plus the caption. Save it and post it from the TikTok app, with the "AI-generated content" label on.

---

## Daily use
- **WhatsApp:** tap ✅ to approve or ❌ to skip. Approved videos go out at the next slot; you can approve several in advance.
- **Publish right now:** Actions → *Approve and publish* → Run workflow → action `publish`, episode id (or set `publish.mode: immediate` in `config.yaml`).
- **Make one about a specific topic:** Actions → *Produce video* → Run workflow → write the topic.
- **Topics:** edit `topics.csv` (status `todo` = waiting). Keep 20+ waiting. You can ask Claude to add rows in the same format.
- **Music:** drop royalty-free `.mp3` files in `assets/music/` (for example from the YouTube Audio Library). One is picked per video at low volume.
- **Change the voice:** `config.yaml → voice` (`chatterbox` v2/v3, `kokoro` em_alex, `elevenlabs`, `azure`).

## Files
```
config.yaml              all settings
topics.csv               topic list (status: todo / used)
prompts/                 instructions for the writer and the fact-checker
hangar/script.py         topic → Claude → fact-check → episode.json
hangar/voice.py          narration + automatic re-recording
hangar/render/           scenes, illustrations, subtitles, video
hangar/whatsapp.py       approval and result messages
hangar/publish/          YouTube and Instagram uploads
webhook/api/whatsapp.js  Vercel function for your WhatsApp taps
episodes/<id>/           episode.json, meta.json, timing.json (videos are in GitHub Releases)
```

## Run it on your computer
```bash
python -m venv .venv && source .venv/bin/activate
pip install torch==2.6.0 torchaudio==2.6.0 --index-url https://download.pytorch.org/whl/cpu
pip install -r requirements.txt -r requirements-publish.txt
export ANTHROPIC_API_KEY=...
python -m hangar produce                 # new episode in episodes/ep-.../
python -m hangar stills sample-descargadores 2 10 30   # check frames without rendering everything
python -m hangar render sample-descargadores
python -m hangar status
```

## Troubleshooting
- **No WhatsApp message:** Actions → the run → "Ask for approval" step. Error 131047 means the 24 h window is closed and the template isn't approved yet.
- **Taps do nothing:** Vercel → project → Logs. Check `GH_TOKEN` permissions and that the webhook is subscribed to `messages`.
- **YouTube video is private:** normal until the audit is approved.
- **Instagram error 190:** the token expired, so generate a new one (or add `GH_PAT`).
- **A fact looks wrong:** reply ❌, then fix the topic or add detail in its "angle" column. The fact-check notes are in `episodes/<id>/episode.json → fact_check`.
