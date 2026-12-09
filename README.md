# Datos del Hangar — automatic aviation-maintenance Shorts

> **Privacy Policy:** [PRIVACY.md](PRIVACY.md) · **Terms of Service:** [TERMS.md](TERMS.md)
>
> This tool uses **YouTube API Services** (`videos.insert` only, scope `youtube.upload`) to upload approved videos to its owner's channel, [Datos del Hangar](https://www.youtube.com/@datosdelhangar). By using it you agree to the [YouTube Terms of Service](https://www.youtube.com/t/terms); see also the [Google Privacy Policy](http://www.google.com/policies/privacy). Revoke access at any time at [Google security settings](https://security.google.com/settings/security/permissions). The upload code is in [`hangar/publish/youtube.py`](hangar/publish/youtube.py).

Every day this repository makes **two 45–60 s vertical videos** in neutral Spanish about aircraft maintenance, sends them to your **WhatsApp** for approval, and publishes the ones you approve on **YouTube Shorts** and **Instagram Reels**. TikTok is posted by you from your phone: the bot sends you the file and the caption.

```
 10:55 Madrid               ~11:30–12:30            WhatsApp               18:07 / 00:07 UTC
┌───────────────────┐   ┌──────────────────┐   ┌──────────────┐   ┌──────────────────────────┐
│ Claude scheduled  │──▶│ GitHub Actions   │──▶│ preview +    │──▶│ Approve and publish      │
│ task (your plan)  │   │ "Produce video"  │   │ ✅ Publicar  │   │ YouTube + Instagram      │
│ 1. picks 2 topics │   │ 3. voice + check │   │ ❌ Saltar    │   │ + TikTok file to you     │
│ 2. writes + fact- │   │ 4. animation     │   └──────────────┘   └──────────────────────────┘
│    checks, pushes │   │ 5. release       │          │ tap
└───────────────────┘   └──────────────────┘          ▼
                                             Vercel webhook → GitHub
```

- **Script:** a **Claude scheduled task** on your Claude Pro plan runs once a day at 10:55 Madrid time. It follows `prompts/daily-task.md`: takes the next two topics in `topics.csv`, writes the lines, scenes and SVG illustrations following `prompts/writer.md`, checks every fact on the web following `prompts/factcheck.md`, queues them with `python -m hangar add`, and pushes. No API key needed.
- **Voice:** Chatterbox Multilingual (free, open source, MIT licence), Spanish default voice = the "A" voice you chose. Every line is transcribed with Whisper and re-recorded if words come out wrong.
- **Animation:** drawn by code in the "blueprint" style (`hangar/render`), 1080×1920, 30 fps, word-by-word subtitles.
- **Approval:** WhatsApp message with the video and two buttons. Approved videos go out at the next publishing slot (18:07 UTC for Spain, 00:07 UTC for Latin America).

The push of new `episodes/*/episode.json` files is what starts the **Produce video** workflow, so voice, render and the WhatsApp message happen on GitHub's free machines.

## Monthly cost (2 videos a day)

| Part | Cost |
|---|---|
| Writing and fact-checking (Claude scheduled task) | included in your Claude Pro plan |
| Voice, animation, GitHub Actions, Vercel, WhatsApp test number | $0 |
| Claude API (only if you add `ANTHROPIC_API_KEY` for manual one-off topics) | optional, pay per use |

GitHub Actions: a private repo has 2,000 free minutes a month and each video takes about 20–25 minutes, so 2 a day fits but only just. If you run out, make the repo public (unlimited minutes) or write one script a day instead of two.

---

## One-time setup

Never paste keys or tokens into chats or into files in this repo. They all go into **GitHub → your repo → Settings → Secrets and variables → Actions → New repository secret** (or Vercel environment variables for the webhook).

### 1. Claude (writes the scripts)
The daily Claude scheduled task is created from a Claude chat (claude.ai → it appears in your scheduled tasks). It needs:
- your Claude Pro plan and GitHub connected to Claude with access to this repo (it pushes the scripts);
- runs that can go ahead on their own: open the task's settings and turn on **Automatically approve** if your account allows it, otherwise a run stops and waits the first time it needs your OK;
- nothing else: no API key.

To check it: start one run by hand (from the task's page, or ask Claude in a chat to run it now). After a few minutes you should see a commit "Guiones: …" in this repo and, under Actions, a **Produce video** run.

`ANTHROPIC_API_KEY` is now optional. Add it only if you want **Actions → Produce video → Run workflow → topic** to write a script without waiting for the daily task (console.anthropic.com → Billing → add credit → API Keys → Create key).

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
8. Test: start the Claude scheduled task once by hand. About 25–50 minutes later both videos should arrive on WhatsApp.

### 3. YouTube
1. https://console.cloud.google.com with the **channel's Gmail** → new project "Datos del Hangar".
2. APIs & Services → Library → enable **YouTube Data API v3**.
3. OAuth consent screen → External → app name, your email → add scope `youtube.upload` → **Publish app** (status *In production*, otherwise the login expires every 7 days).
4. Credentials → Create credentials → OAuth client ID → **Desktop app** → download the JSON.
5. On your computer: `pip install google-auth-oauthlib` then `python setup/youtube_auth.py client_secret.json`, log in with the channel account, and save the three printed values as secrets **`YT_CLIENT_ID`**, **`YT_CLIENT_SECRET`**, **`YT_REFRESH_TOKEN`**.
   - **Chromebook / no Python:** make a **Web application** client instead, with the authorized redirect URI `https://developers.google.com/oauthplayground`. Open that page → ⚙ → *Use your own OAuth credentials* (paste the client ID and secret) → scope `https://www.googleapis.com/auth/youtube.upload` → *Authorize APIs* → log in → *Exchange authorization code for tokens* → copy the refresh token. Then remove the playground redirect URI from the client.
6. **Audit:** until YouTube approves your project, API uploads stay *private*. Fill in Google's **YouTube API Services Audit and Quota Extension Form** (search for that name; it's free). While you wait, uploads stay private (`publish.youtube.privacy: private`); after approval set it to `public` in `config.yaml`.

### 4. Instagram
The bot uses the **Instagram API with Facebook Login** on `graph.facebook.com` with a non-expiring **System-User token** (it starts with `EAA`).
1. The account must be **Professional → Creator** (you already have it) and linked to a Facebook Page.
2. Meta Business settings → **Users → System users** → your system user → **Assign assets**: the Instagram account (and its Facebook Page), full control.
3. **Generate token** → your app → expiration **Never** → include the Instagram content-publishing permissions (and the Page ones Meta offers) → copy the `EAA…` token → secret **`IG_TOKEN`**.
4. Actions → **Check keys** → Run workflow lists the Instagram accounts the token can publish to (`/me/assigned_instagram_accounts` and Page-linked accounts) and prints your **`IG_USER_ID`** → save it as a secret. (Or on a computer: `IG_TOKEN=... python setup/instagram_check.py`.)

The token doesn't expire, so there is nothing to renew (`GH_PAT` is no longer needed).
Because the app only posts to your own account, it doesn't need Meta App Review.

### 5. Switch on the daily schedule
When steps 1–4 work, go to **Settings → Secrets and variables → Actions → Variables → New repository variable**: name `HANGAR_ENABLED`, value `true`. Until then the scheduled **publishing** runs are skipped (manual runs always work). The daily scripts and the WhatsApp previews run regardless; to pause everything, pause the Claude scheduled task.

### 6. TikTok
Nothing to set up. After publishing, the bot sends you the full-quality video as a WhatsApp document plus the caption. Save it and post it from the TikTok app, with the "AI-generated content" label on.

---

## Daily use
- **WhatsApp:** tap ✅ to approve or ❌ to skip. Approved videos go out at the next slot; you can approve several in advance.
- **Publish right now:** Actions → *Approve and publish* → Run workflow → action `publish`, episode id (or set `publish.mode: immediate` in `config.yaml`).
- **Make one about a specific topic:** add it as the next `todo` row in `topics.csv` (the daily task takes rows in order), or ask Claude in a chat to write it following `prompts/daily-task.md` for that topic. With `ANTHROPIC_API_KEY` you can also use Actions → *Produce video* → Run workflow → topic.
- **Topics:** edit `topics.csv` (status `todo` = waiting). Keep 20+ waiting. You can ask Claude to add rows in the same format.
- **Music:** drop royalty-free `.mp3` files in `assets/music/` (for example from the YouTube Audio Library). One is picked per video at low volume.
- **Change the voice:** `config.yaml → voice` (`chatterbox` v2/v3, `kokoro` em_alex, `elevenlabs`, `azure`).

## Files
```
config.yaml              all settings
topics.csv               topic list (status: todo / used)
prompts/                 daily-task.md (the scheduled task), writer and fact-checker instructions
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
python -m hangar topics 2                # next two topics
python -m hangar add script.json --topic-id t005   # queue a script written by Claude
python -m hangar queued                  # scripts waiting to be built
python -m hangar build <id>              # voice + render one queued script
python -m hangar produce                 # all-in-one with the Claude API (needs ANTHROPIC_API_KEY)
python -m hangar stills sample-descargadores 2 10 30   # check frames without rendering everything
python -m hangar render sample-descargadores
python -m hangar status
```

## Troubleshooting
- **Not sure a key is right:** Actions → **Check keys** → Run workflow. It tests WhatsApp, YouTube and Instagram and never prints a key.
- **No new videos today:** open the Claude scheduled task and read its last run. If it stopped for an approval, turn on automatic approval or start a run by hand and approve it. If it ran, check Actions → *Produce video*.
- **No WhatsApp message:** Actions → the run → "Ask for approval" step. Error 131047 means the 24 h window is closed and the template isn't approved yet.
- **Taps do nothing:** Vercel → project → Logs. Check `GH_TOKEN` permissions and that the webhook is subscribed to `messages`.
- **YouTube video is private:** normal until the audit is approved.
- **Instagram error 190:** the System-User token was revoked or the system user lost access to the account: run **Check keys**, then generate a new token (step 4.3).
- **A fact looks wrong:** reply ❌, then fix the topic or add detail in its "angle" column. The fact-check notes are in `episodes/<id>/episode.json → fact_check`.
