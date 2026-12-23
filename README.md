# Datos del Hangar — automatic aviation-maintenance Shorts

> **Privacy Policy:** [PRIVACY.md](PRIVACY.md) · **Terms of Service:** [TERMS.md](TERMS.md)
>
> This tool uses **YouTube API Services** (`videos.insert` only, scope `youtube.upload`) to upload approved videos to its owner's channel, [Datos del Hangar](https://www.youtube.com/@datosdelhangar). By using it you agree to the [YouTube Terms of Service](https://www.youtube.com/t/terms); see also the [Google Privacy Policy](http://www.google.com/policies/privacy). Revoke access at any time at [Google security settings](https://security.google.com/settings/security/permissions). The upload code is in [`hangar/publish/youtube.py`](hangar/publish/youtube.py).

Every day this repository makes **two 45–60 s vertical videos** in neutral Spanish about aircraft maintenance, sends them to your **WhatsApp** for approval, and publishes the ones you approve on **YouTube Shorts** and **Instagram Reels**. TikTok is posted by you from your phone: the bot sends you the file and the caption.

It also makes an **Urdu/Hindi version of each video** for a second channel (Urdu voice, captions in Roman Urdu, the same animation): see [Second channel: Urdu/Hindi](#second-channel-urduhindi).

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

- **Script:** a **Claude scheduled task** on your Claude Pro plan runs once a day at 10:55 Madrid time. It follows `prompts/daily-task.md`: takes the next two topics in `topics.csv`, writes a short script following `prompts/writer.md`, checks every fact on the web following `prompts/factcheck.md`, writes the video's animation (`stage.cjs`, following `prompts/b5-stage.md`) and checks it on stills, queues them with `python -m hangar add --stage`, and pushes. No API key needed.
- **Voice:** Azure neural voice **es-ES-AlvaroNeural** (the same voice as TTSMaker's "alvaro – Spain male"), free tier (500,000 characters a month; you use ~5,000). The whole script is recorded in ONE take, pauses longer than 0.25 s are cut to ~0.18 s, and Whisper gives every word its time.
- **Animation (B5 style):** `b5/render.cjs` draws a stickman explainer by code: El Técnico presents at the bottom right, the idea is acted out above him, word-by-word captions, camera punch-ins, sound effects (no music by default). 1080×1920, 30 fps, about 20–30 s.
- **Approval:** WhatsApp message with the video and two buttons. Approved videos go out at the next publishing slot (18:07 UTC for Spain, 00:07 UTC for Latin America).
- **Publishing clock:** Vercel Schedules (`webhook/vercel.json`, free Hobby plan) call `webhook/api/slot.js` 15 min before every slot; it sends a `slot` event to GitHub, the *Approve and publish* workflow waits for the exact minute and publishes. GitHub's own cron isn't the clock because it started this repo's runs hours late or skipped them (Dec 2026); it only runs an hourly safety net that publishes a slot missed in the last 100 min. Changing a slot = `config.yaml → publish_slots_utc` **and** the hours in `webhook/vercel.json` (15 min earlier); `tests/test_channels.py` checks they match. Optional: a `CRON_SECRET` environment variable (16+ random characters) in Vercel → Project → Settings makes the route refuse every caller except Vercel's scheduler.

The push of new `episodes/*/episode.json` files is what starts the **Produce video** workflow, so voice, render and the WhatsApp message happen on GitHub's free machines.

## Monthly cost (2 videos a day)

| Part | Cost |
|---|---|
| Writing and fact-checking (Claude scheduled task) | included in your Claude Pro plan |
| Voice, animation, GitHub Actions, Vercel, WhatsApp test number | $0 |
| Second channel (Urdu/Hindi): same free tiers | $0 (both channels use about 70,000 of Azure's 500,000 free characters, and about 360 of WhatsApp's 1,000 free messages a month) |
| Claude API (only if you add `ANTHROPIC_API_KEY` for manual one-off topics) | optional, pay per use |

GitHub Actions: a B5 video takes about 3–5 minutes (voice + render), well inside the free minutes.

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
6. **Privacy:** uploads go out **public** (`publish.youtube.privacy` in `config.yaml`). YouTube no longer locks uploads from unverified API projects to private, so no audit is needed; each upload costs 1 unit of a separate 100-uploads-a-day quota.

### 4. Instagram
The bot uses the **Instagram API with Facebook Login** on `graph.facebook.com` with a non-expiring **System-User token** (it starts with `EAA`).
1. The account must be **Professional → Creator** (you already have it) and linked to a Facebook Page.
2. Meta Business settings → **Users → System users** → your system user → **Assign assets**: the Instagram account (and its Facebook Page), full control.
3. **Generate token** → your app → expiration **Never** → include the Instagram content-publishing permissions (and the Page ones Meta offers) → copy the `EAA…` token → secret **`IG_TOKEN`**.
4. Actions → **Check keys** → Run workflow lists the Instagram accounts the token can publish to (`/me/assigned_instagram_accounts` and Page-linked accounts) and prints your **`IG_USER_ID`** → save it as a secret. (Or on a computer: `IG_TOKEN=... python setup/instagram_check.py`.)

The token doesn't expire, so there is nothing to renew (`GH_PAT` is no longer needed).
Because the app only posts to your own account, it doesn't need Meta App Review.

### Voice: Azure Speech (free)
1. Create a free Azure account at https://azure.microsoft.com/free (it asks for a card to verify identity; the F0 tier is not charged).
2. In the Azure portal: **Create a resource → Speech** → pricing tier **Free F0**, region **West Europe** (any region works).
3. Open the resource → **Keys and Endpoint**: copy **KEY 1** and the **Location/Region** (e.g. `westeurope`).
4. GitHub → Settings → Secrets and variables → Actions → New repository secret: `AZURE_SPEECH_KEY` = the key, `AZURE_SPEECH_REGION` = the region.

No key yet? Build one episode from your own audio: make it in TTSMaker (voice "alvaro – Spain male"), then `python -m hangar build <id> --voice-file voice.mp3` (same pause cutting and timing).

### 5. Switch on the daily schedule
When steps 1–4 work, go to **Settings → Secrets and variables → Actions → Variables → New repository variable**: name `HANGAR_ENABLED`, value `true`. Until then the scheduled **publishing** runs are skipped (manual runs always work). The daily scripts and the WhatsApp previews run regardless; to pause everything, pause the Claude scheduled task.

### 6. TikTok
Nothing to set up. After publishing, the bot sends you the full-quality video as a WhatsApp document plus the caption. Save it and post it from the TikTok app, with the "AI-generated content" label on.

---

## Second channel: Urdu/Hindi

What happens every day once the Spanish scripts are pushed:
- The daily Claude task translates each of the two Spanish videos (`prompts/translate-ur.md`): the voice text in Urdu script, the captions and stage texts in **Roman Urdu**, aviation words in English as people say them. The animation (`stage.cjs`) is reused as it is: each line's word `map` moves every animation moment onto the matching Urdu word, and `labels` translates the stage texts. Example: `b5/examples/ventanilla-ur/`.
- GitHub records it with Azure's Hindi voice **Arjun** (hi-IN-ArjunNeural, chosen with Actions → Voice samples; same free Azure key), keeping short natural pauses, and sends it to your WhatsApp marked **🇵🇰 Canal Urdu/Hindi**.
- Approved Urdu videos go out at **07:07 and 14:07 UTC** (12:07 / 19:07 in Pakistan, 12:37 / 19:37 in India), one per slot, at least 4 h apart. The Spanish slots don't change.
- Until the Urdu channel's keys exist, approved Urdu videos simply wait (WhatsApp tells you which keys are missing). Nothing can go out on the wrong channel: the Urdu channel never uses the Spanish channel's login or account id.

Settings in `config.yaml → channels.ur`: `name` (put the name you give the channel), `enabled: false` to pause it, the voice (any voice from Actions → Voice samples; with an Urdu one such as `ur-PK-AsadNeural` the daily task writes the voice text in Urdu script), the pauses (`voice.b5`), `publish_slots_utc` (change the hours in `webhook/vercel.json` to match, 15 min earlier), `follow_line`.

### Keys for the Urdu channel
They go in GitHub → Settings → Secrets and variables → Actions, like the others.
1. **YouTube.** Create the channel (another Google account, or a second channel on a Brand Account). Use the **same** Google Cloud project and OAuth client as Datos del Hangar: run `python setup/youtube_auth.py client_secret.json` again (or the OAuth Playground route in step 3.5) and, when Google asks, log in with **the Urdu channel**. Save the refresh token as **`YT_REFRESH_TOKEN_UR`**. `YT_CLIENT_ID` and `YT_CLIENT_SECRET` are shared (add `YT_CLIENT_ID_UR` / `YT_CLIENT_SECRET_UR` only if you use another project).
2. **Instagram.** Create the account, switch it to **Professional → Creator** and link it to a Facebook Page (a new Page for this channel). Business settings → System users → your system user → **Assign assets**: the new Instagram account and its Page, full control. Then run **Actions → Check keys**: under *Instagram* it lists every account the token can publish to; save the Urdu account's id as **`IG_USER_ID_UR`**. If the new account isn't listed, generate the system-user token again (step 4.3) and update `IG_TOKEN` (one token serves both accounts; `IG_TOKEN_UR` only if you want a separate one).
3. **TikTok.** Create the account; the bot sends you each Urdu video and its caption to post, like the Spanish ones.
4. Run **Actions → Check keys** again: the section *Urdu/Hindi channel* should say OK for YouTube and Instagram.

## Daily use
- **WhatsApp:** tap ✅ to approve or ❌ to skip. Approved videos go out at the next slot; you can approve several in advance.
- **Publish right now:** Actions → *Approve and publish* → Run workflow → action `publish`, episode id (or set `publish.mode: immediate` in `config.yaml`). Without an episode id, `publish_next` takes the oldest approved video of the channel you choose (`es` or `ur`).
- **Make one about a specific topic:** add it as the next `todo` row in `topics.csv` (the daily task takes rows in order), or ask Claude in a chat to write it following `prompts/daily-task.md` for that topic. With `ANTHROPIC_API_KEY` you can also use Actions → *Produce video* → Run workflow → topic.
- **Topics:** edit `topics.csv` (status `todo` = waiting). Keep 20+ waiting. You can ask Claude to add rows in the same format.
- **Music:** off by default (`config.yaml → video.music: none`): voice + sound effects only. `soft` puts `b5/assets/music/` under the voice; then add its credit to the captions (see `b5/assets/CREDITS.md`).
- **Change the voice:** `config.yaml → voice` (`azure` Alvaro by default; `chatterbox`, `kokoro`, `elevenlabs` also work).
- **Upload calendar:** `https://<your-vercel-project>.vercel.app/api/calendar` (password protected) lists, for both channels, the videos still to go out with the slot each one is planned for, and every video already uploaded (time, result, links, length, timeline). It only reads the repo. One-time setup: on your computer, in this repo, run `node webhook/tools/hash-password.mjs`, type the password you want twice, and paste the line it prints (`scrypt$…`) into Vercel → Project → Settings → Environment Variables as `CALENDAR_PASSWORD_HASH`, then redeploy. Only that hash is stored, never the password; to change the password, make a new hash (every device is logged out). It reuses `GH_REPO` and `GH_TOKEN`. A login lasts 30 days.
  Buttons on each video: ✅ Approve, ❌ Skip, 📨 Resend to WhatsApp and 🚀 Publish now. They send the same GitHub events as your WhatsApp taps (marked as coming from the website), so the *Approve and publish* workflow does the work and WhatsApp confirms it (only delivered if you wrote to the WhatsApp number in the last 24 h). *Publish now* also approves a waiting video and ignores the 4-hour gap (the gap is always per channel: a Spanish and an Urdu video never hold each other back); the automatic slots in turn ignore uploads started from the website. Preview links (other branches) only allow *Resend* and the clock test.
  **📅 Set time** on a video picks its upload date and time (your device's time zone, at least 20 min ahead; it also approves the video). That video leaves the automatic slots, a one-time Vercel wake-up (Vercel Schedules + Queues, both beta: `webhook/lib/timer.js` → `webhook/api/publish-at.js`) fires 15 min before, and the *Approve and publish* workflow waits for the exact minute and uploads it, ignoring the 4-hour gap. *↩ Automatic time* gives it back to the slots. If a wake-up never arrives, the hourly safety net publishes it within the hour and WhatsApp says so. **🧪 Test the clock** schedules a harmless wake-up 10 min ahead that only sends one WhatsApp line saying when it arrived.

## Files
```
config.yaml              all settings
topics.csv               topic list (status: todo / used)
prompts/                 daily-task.md (the scheduled task), writer, b5-stage (animation), translate-ur (Urdu/Hindi version) and fact-checker instructions
hangar/script.py         topic → Claude → fact-check → episode.json
hangar/voice.py          narration: B5 one take + pause cutting + word timings (Azure Alvaro)
b5/                      B5 renderer (Node): engine/, assets/ (presenter, fonts, sfx, music), examples/despega, examples/ventanilla-ur
hangar/render/           scenes, illustrations, subtitles, video
hangar/whatsapp.py       approval and result messages
hangar/publish/          YouTube and Instagram uploads
webhook/api/whatsapp.js  Vercel function for your WhatsApp taps
webhook/api/calendar.js  Vercel function: the upload calendar page (webhook/lib/: planning, login, HTML)
webhook/api/publish-at.js  Vercel Queue consumer for the calendar's chosen-time wake-ups
episodes/<id>/           episode.json, meta.json, timing.json (videos are in GitHub Releases)
```

## Run it on your computer
```bash
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt -r requirements-publish.txt
npm ci --prefix b5                       # B5 renderer (Node 20+, ffmpeg)
python -m hangar topics 2                # next two topics
python -m hangar add ep/episode.json --stage ep/stage.cjs --topic-id t005   # queue a script + its animation
node b5/render.cjs ep --stills 1,3,5,8,12   # preview an animation before queueing
python -m hangar queued                  # scripts waiting to be built
python -m hangar build <id> [--voice-file x.mp3]   # voice + render one queued script
python -m hangar produce                 # all-in-one with the Claude API (needs ANTHROPIC_API_KEY)
python -m hangar stills sample-descargadores 2 10 30   # check frames without rendering everything
python -m hangar render sample-descargadores
python -m hangar status                  # every episode, its channel and status
python -m hangar channels                # channels, voices, publishing slots, missing keys
node b5/render.cjs ep --translate-report # Urdu/Hindi version: stage texts without a translation, anchor problems
python3 tests/test_rules.py && python3 tests/test_channels.py && node tests/test_words.cjs
```

## Troubleshooting
- **Not sure a key is right:** Actions → **Check keys** → Run workflow. It tests WhatsApp, YouTube and Instagram and never prints a key.
- **No new videos today:** open the Claude scheduled task and read its last run. If it stopped for an approval, turn on automatic approval or start a run by hand and approve it. If it ran, check Actions → *Produce video*.
- **No WhatsApp message:** Actions → the run → "Ask for approval" step. Error 131047 means the 24 h window is closed and the template isn't approved yet. Error 132001 means Meta has no approved `video_listo` in Spanish on the WhatsApp account that owns the sending number (the test number has its own account): create it there (step 6). Until then, write anything to the bot's number and resend (calendar → Resend). The API answers 200 even when Meta drops a message; the reason only reaches the webhook: Vercel → Logs → `webhook: status failed: <code>`. **131031 Business Account locked** means Meta locked the WhatsApp account: business.facebook.com → Account quality → request a review; meanwhile approve from the calendar page.
- **Taps do nothing:** Vercel → project → Logs. Check `GH_TOKEN` permissions and that the webhook is subscribed to `messages`.
- **YouTube video is private:** check `publish.youtube.privacy` in `config.yaml`. If Studio shows "Locked as private", use its Appeal option.
- **Instagram error 190:** the System-User token was revoked or the system user lost access to the account: run **Check keys**, then generate a new token (step 4.3).
- **A fact looks wrong:** reply ❌, then fix the topic or add detail in its "angle" column. The fact-check notes are in `episodes/<id>/episode.json → fact_check`.
