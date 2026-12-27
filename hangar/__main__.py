"""Command line for the whole pipeline.

  python -m hangar topics [N]                show the next N topics waiting in topics.csv
  python -m hangar add draft.json --topic-id t005   check a finished script and queue it
  python -m hangar queued                    list queued scripts that still need voice + video
  python -m hangar build <id>                voice + render one queued script
  python -m hangar produce [--topic "..."]   write (Claude API) + voice + render a new episode
  python -m hangar notify <id>               send the WhatsApp approval message
  python -m hangar event                     handle a GitHub Actions event (approve/skip/slot/schedule)
  python -m hangar gate                      publish workflow: wait for the slot minute, say if anything is due
  python -m hangar publish <id>              publish one approved episode now
  python -m hangar channels                  the channels (Spanish, Urdu…) and their settings
  python -m hangar voice <id> | render <id> | stills <id> <t> [t...] | status
"""
import argparse
import datetime as dt
import json
import re
import os
import subprocess
import sys
import traceback

from . import config

EP = config.EPISODES
MIN_GAP_HOURS = 4  # per channel: two Shorts of the same channel minutes apart starve each other in the feed


def log(*a):
    print(*a, flush=True)


def now():
    return dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def ep_dir(eid):
    return os.path.join(EP, eid)


def load_json(path, default=None):
    if not os.path.exists(path):
        return default
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def save_json(path, obj):
    with open(path, "w", encoding="utf-8") as f:
        json.dump(obj, f, ensure_ascii=False, indent=1)


def meta(eid):
    return load_json(os.path.join(ep_dir(eid), "meta.json"), {"id": eid})


def save_meta(eid, m):
    save_json(os.path.join(ep_dir(eid), "meta.json"), m)


def ep_chan(eid):
    """Channel of an episode: meta.json (set when queued), else episode.json, else Spanish."""
    m = meta(eid)
    if m.get("channel"):
        return m["channel"]
    return config.ep_channel(load_json(os.path.join(ep_dir(eid), "episode.json"), {}))


def chan_cfg(ch, cfg=None):
    return config.channel(cfg or config.load(), ch)


def chan_label(ch, cfg=None):
    """How WhatsApp names the channel; empty while there is only one channel."""
    cfg = cfg or config.load()
    if len(config.channel_ids(cfg)) < 2:
        return ""
    return config.channel(cfg, ch)["channel"].get("label") or ch


def gh_output(**kv):
    path = os.environ.get("GITHUB_OUTPUT")
    if path:
        with open(path, "a") as f:
            for k, v in kv.items():
                f.write(f"{k}={v}\n")


# ------------------------------------------------------------------ produce

B5 = os.path.join(config.ROOT, "b5", "render.cjs")


def is_b5(ep):
    return ep.get("style") == "b5"


def b5_render(d, cfg, extra=()):
    """Run the B5 renderer (Node). Returns its JSON summary."""
    vid = cfg.get("video", {})
    music = ["--no-music"] if str(vid.get("music", "soft")).lower() in ("none", "off", "no") else \
        ["--music-db", str(vid.get("music_db", -30))]
    r = subprocess.run(["node", B5, d, *music, *extra], capture_output=True, text=True)
    if r.returncode != 0:
        raise RuntimeError((r.stderr or r.stdout).strip()[-2000:])
    return json.loads(r.stdout.strip().splitlines()[-1])


def make_preview(final_path, preview_path):
    """Small copy for WhatsApp (must stay under 16 MB)."""
    tmp = preview_path + ".tmp.mp4"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", final_path, "-vf", "scale=720:1280", "-c:v", "libx264",
                    "-preset", "veryfast", "-crf", "30", "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart",
                    tmp], check=True)
    os.replace(tmp, preview_path)


def build(eid, log=log, voice_file=None):
    """Voice + render an episode whose episode.json already exists. Returns meta."""
    from . import voice
    d = ep_dir(eid)
    ep = load_json(os.path.join(d, "episode.json"))
    cfg = chan_cfg(config.ep_channel(ep))  # the channel's voice (Alvaro for Spanish, Arjun for Urdu/Hindi…)
    m = meta(eid)
    m.update(status="building", build_started=now())
    save_meta(eid, m)
    log(f"[{eid}] voice")
    if is_b5(ep):
        flags = ep.get("flags", []) + voice.make_narration_b5(ep, d, cfg, log=log, voice_file=voice_file)
        log(f"[{eid}] render (B5)")
        seconds = b5_render(d, cfg)["seconds"]
        make_preview(os.path.join(d, "final.mp4"), os.path.join(d, "preview.mp4"))
    else:
        from .render import video
        flags = ep.get("flags", []) + voice.make_narration(ep, d, cfg, log=log)
        log(f"[{eid}] render")
        seconds = video.render_episode(d, log=log)
    m.update(status="pending", title=ep.get("title", ""), format=ep.get("format", ""), flags=flags,
             seconds=round(seconds, 1), rendered=now(), channel=config.ep_channel(ep))
    save_meta(eid, m)
    with open(os.path.join(d, "notes.md"), "w", encoding="utf-8") as f:
        f.write(f"**{ep.get('title', '')}**\n\n{ep.get('captions', {}).get('description', '')}\n\n")
        if flags:
            f.write("Avisos:\n" + "\n".join(f"- {x}" for x in flags) + "\n")
    log(f"[{eid}] done: {seconds:.1f} s, {len(flags)} flag(s)")
    return m


def cmd_produce(args):
    from . import script
    cfg = config.load()
    topic, rows = script.next_topic(args.topic)
    if topic is None:
        raise SystemExit("No topics left with status 'todo' in topics.csv. Add more topics.")
    eid = "ep-" + dt.datetime.now(dt.timezone.utc).strftime("%Y%m%d-%H%M")
    d = ep_dir(eid)
    os.makedirs(d, exist_ok=True)
    log(f"[{eid}] topic: {topic['topic']}")
    m = {"id": eid, "status": "writing", "created": now(), "topic_id": topic["id"], "topic": topic["topic"]}
    save_meta(eid, m)
    try:
        ep = script.write_episode(topic, cfg, log=log)
        ep["id"] = eid
        save_json(os.path.join(d, "episode.json"), ep)
        build(eid)
        if topic["id"] != "manual":
            script.mark_topic(rows, topic["id"], "used", eid)
        gh_output(id=eid)
    except Exception as e:  # keep a record of the failure in the repo
        m = meta(eid)
        m.update(status="failed", error=str(e)[:2000])
        save_meta(eid, m)
        gh_output(id=eid)
        traceback.print_exc()
        raise SystemExit(1)


REQUIRED = ["format", "topic", "title", "lines", "scenes", "svgs", "captions", "claims", "sources", "fact_check"]
REQUIRED_B5 = ["style", "format", "topic", "title", "lines", "captions", "claims", "sources", "fact_check"]


def check_episode(ep):
    from . import script
    out = [f"missing field '{k}'" for k in (REQUIRED_B5 if is_b5(ep) else REQUIRED) if k not in ep]
    cap = ep.get("captions") or {}
    for k in ("youtube_title", "description", "instagram", "tiktok", "hashtags"):
        if k not in cap:
            out.append(f"captions.{k} missing")
    if len(cap.get("youtube_title", "")) > 100:
        out.append("captions.youtube_title longer than 100 characters")
    fc = ep.get("fact_check") or {}
    if fc and fc.get("verdict") not in ("ok", "fix"):
        out.append("fact_check.verdict must be 'ok' (or 'fix' with the remaining issues listed)")
    if fc and not fc.get("sources"):
        out.append("fact_check.sources is empty: list the pages you checked")
    if is_b5(ep):  # new scripts only: older episodes and the examples predate the open-loop rule
        out += script.problems_loop(ep)
    return out + script.problems(ep)


def cmd_topics(args):
    from . import script
    rows = [r for r in script.read_topics() if r["status"] == "todo"]
    log(json.dumps({"waiting": len(rows), "next": rows[:args.n]}, ensure_ascii=False, indent=1))


def cmd_add(args):
    """Queue a script written outside the API (e.g. by a Claude scheduled task)."""
    from . import script
    ep = load_json(args.path)
    if ep is None:
        raise SystemExit(f"cannot read {args.path}")
    ch = config.ep_channel(ep)
    if ch not in config.channel_ids(config.load()):
        raise SystemExit(f"unknown channel '{ch}' in episode.json (see config.yaml → channels)")
    probs = check_episode(ep)
    translated = ch != config.DEFAULT_CHANNEL
    if translated and ep.get("source_episode"):
        src = load_json(os.path.join(ep_dir(ep["source_episode"]), "episode.json"))
        if src is None:
            probs.append(f"source_episode {ep['source_episode']} not found in episodes/")
        elif len(src.get("lines", [])) != len(ep.get("lines", [])):
            probs.append(f"{len(ep.get('lines', []))} lines but the Spanish episode has {len(src['lines'])}: "
                         "translate line by line (one line for each Spanish line)")
        else:
            for i, (a, b) in enumerate(zip(src["lines"], ep["lines"])):
                if " ".join(str(b.get("src", "")).split()) != " ".join(a.get("text", "").split()):
                    probs.append(f"line {i + 1}: 'src' must be exactly the Spanish line: {a.get('text', '')!r}")
    if is_b5(ep) and not args.stage:
        probs.append("B5 episodes need their animation: --stage path/to/stage.cjs")
    if is_b5(ep) and args.stage and not probs:
        import shutil
        import tempfile
        with tempfile.TemporaryDirectory() as tmp:
            save_json(os.path.join(tmp, "episode.json"), ep)
            shutil.copy(args.stage, os.path.join(tmp, "stage.cjs"))
            try:
                b5_render(tmp, config.load(), ["--check"])
                if translated:  # every label on the stage needs its translation in episode.json → labels
                    rep = b5_render(tmp, config.load(), ["--translate-report"])
                    probs += [f"stage label {x!r} has no translation in 'labels'" for x in rep["missing_labels"]]
                    probs += [f"anchor: {x}" for x in rep["anchor_errors"]]
            except Exception as e:  # noqa: BLE001
                probs.append(f"stage.cjs: {e}")
    if probs:
        log("NOT QUEUED. Fix these and run the command again:")
        for p_ in probs:
            log(" - " + p_)
        raise SystemExit(1)
    rows = script.read_topics()
    topic = next((r for r in rows if r["id"] == args.topic_id), None)
    if args.topic_id != "manual" and topic is None:
        raise SystemExit(f"unknown topic id {args.topic_id}")
    # Ids keep the ep-YYYYmmdd-HHMM shape the WhatsApp webhook accepts: a clash moves to the next minute.
    t = dt.datetime.now(dt.timezone.utc)
    eid = "ep-" + t.strftime("%Y%m%d-%H%M")
    while os.path.exists(ep_dir(eid)):
        t += dt.timedelta(minutes=1)
        eid = "ep-" + t.strftime("%Y%m%d-%H%M")
    os.makedirs(ep_dir(eid))
    ep["id"] = eid
    ep.setdefault("flags", [])
    fc = ep.get("fact_check") or {}
    if fc.get("verdict") == "fix":
        ep["flags"] += [f"{i.get('where', '')}: {i.get('problem', '')}" for i in fc.get("issues", [])]
    save_json(os.path.join(ep_dir(eid), "episode.json"), ep)
    if is_b5(ep):
        import shutil
        shutil.copy(args.stage, os.path.join(ep_dir(eid), "stage.cjs"))
    save_meta(eid, {"id": eid, "status": "scripted", "created": now(), "written_by": args.by,
                    "topic_id": args.topic_id, "topic": (topic or {}).get("topic", ep.get("topic", "")),
                    "title": ep.get("title", ""), "channel": ch,
                    **({"source_episode": ep["source_episode"]} if ep.get("source_episode") else {})})
    if topic is not None and not translated:  # a translation reuses the topic its Spanish video already used
        script.mark_topic(rows, args.topic_id, "used", eid)
    log(eid)


def cmd_queued(args):
    ids = [eid for eid in sorted(os.listdir(EP))
           if os.path.isdir(ep_dir(eid)) and meta(eid).get("status") == "scripted"]
    print(" ".join(ids))


def cmd_build(args):
    try:
        build(args.id, voice_file=getattr(args, "voice_file", None))
    except Exception as e:  # noqa: BLE001
        m = meta(args.id)
        m.update(status="failed", error=str(e)[:2000])
        save_meta(args.id, m)
        traceback.print_exc()
        raise SystemExit(1)


WA_WINDOW_HOURS = 23  # WhatsApp delivers free-form messages only within 24 h of your last message (1 h margin)


def last_owner_tap():
    """Time of your latest ✅/❌ tap on WhatsApp (approved_at / skipped_at in any meta.json), or None.
    Taps are the only messages of yours the repo sees. Anything else you write also opens WhatsApp's 24 h window,
    but then the template goes out, which arrives either way."""
    last = None
    for eid in os.listdir(EP) if os.path.isdir(EP) else []:
        m = meta(eid)
        for k in ("approved_at", "skipped_at"):
            if m.get(k.replace("_at", "_via")) in ("web", "auto"):  # website or automatic: not a WhatsApp message
                continue
            if m.get(k) and (last is None or m[k] > last):
                last = m[k]
    return last


def wa_window_open(now_utc=None):
    last = last_owner_tap()
    if not last:
        return False
    t = dt.datetime.strptime(last, "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=dt.timezone.utc)
    return (now_utc or dt.datetime.now(dt.timezone.utc)) - t < dt.timedelta(hours=WA_WINDOW_HOURS)


def cmd_notify(args):
    from .whatsapp import WA
    m = meta(args.id)
    window = wa_window_open()
    kind = WA().approval(args.id, m.get("title", args.id), m.get("format", ""), m.get("flags", []),
                         os.path.join(ep_dir(args.id), "preview.mp4"), label=chan_label(ep_chan(args.id)),
                         window_open=window)
    m["notified"] = now()
    save_meta(args.id, m)
    log(f"approval message sent ({kind}; last tap {last_owner_tap() or 'never'})")
    if kind == "interactive" and not window:  # WhatsApp answers 200 but drops it: make the run say so
        print(f"::warning::{args.id}: the WhatsApp template could not be sent and your last tap is older than 24 h, "
              "so this approval message will probably NOT arrive. Write anything to the bot's number, then resend "
              "it (calendar page -> Resend, or Actions -> Approve and publish -> notify).", flush=True)


def auto_approve_block(eid, cfg=None):
    """Why a freshly built video must wait for your ✅/❌ tap, or "" when publish.auto_approve may approve it:
    only a "pending" video with no warnings (flags) whose fact-check verdict is "ok"."""
    cfg = cfg or config.load()
    if not cfg["publish"].get("auto_approve"):
        return "auto_approve is off"
    m = meta(eid)
    if m.get("status") != "pending":
        return f"status {m.get('status')}"
    if m.get("flags"):
        return f"{len(m['flags'])} warning(s)"
    fc = (load_json(os.path.join(ep_dir(eid), "episode.json"), {}) or {}).get("fact_check") or {}
    if fc.get("verdict") != "ok":
        return f"fact-check verdict {fc.get('verdict') or 'missing'}"
    return ""


def cmd_autoapprove(args):
    """Approve a freshly built video without a WhatsApp tap (config publish.auto_approve); it then goes out at its
    channel's next publishing slot. Exits 1 when it must wait for your tap (the workflow then sends the usual message)."""
    cfg = config.load()
    why = auto_approve_block(args.id, cfg)
    if why:
        log(f"{args.id}: not approved automatically ({why}); it waits for your ✅/❌")
        raise SystemExit(1)
    m = meta(args.id)
    m.update(status="approved", approved_at=now(), approved_via="auto")
    save_meta(args.id, m)
    log(f"{args.id}: approved automatically; it goes out at the next publishing slot")
    try:
        from .whatsapp import WA
        label = chan_label(ep_chan(args.id), cfg)
        WA().text((label + " · " if label else "") + f"✅ Aprobado automáticamente: {m.get('title', args.id)}. "
                  "Sale en el próximo horario de publicación.")
    except (Exception, SystemExit) as e:  # noqa: BLE001  (a note only: the approval stands)
        log(f"WhatsApp note not sent: {e}")


# ------------------------------------------------------------------ approve / publish

def fetch_video(eid):
    path = os.path.join(ep_dir(eid), "final.mp4")
    if not os.path.exists(path):
        subprocess.run(["gh", "release", "download", eid, "-p", "final.mp4", "-D", ep_dir(eid), "--clobber"],
                       check=True)
    return path


def purge_api_data(days=30):
    """YouTube API Services policy: stored API data is kept at most 30 days.
    The only API data this tool keeps is the id/link of each video it uploaded; drop it after `days`."""
    cutoff = dt.datetime.now(dt.timezone.utc) - dt.timedelta(days=days)
    for eid in sorted(os.listdir(EP)) if os.path.isdir(EP) else []:
        m = meta(eid)
        yt = m.get("published", {}).get("youtube")
        when = m.get("published_at")
        if not yt or yt.get("removed") or not when:
            continue
        try:
            published = dt.datetime.fromisoformat(when.replace("Z", "+00:00"))
        except ValueError:
            continue
        if published.tzinfo is None:
            published = published.replace(tzinfo=dt.timezone.utc)
        if published < cutoff:
            m["published"]["youtube"] = {"removed": True, "removed_at": now()}
            save_meta(eid, m)
            log(f"{eid}: YouTube video id removed after {days} days")


def publish(eid, via=None):
    from .publish import instagram, youtube
    ch = ep_chan(eid)
    cfg = chan_cfg(ch)
    ep = load_json(os.path.join(ep_dir(eid), "episode.json"))
    m = meta(eid)
    if not config.ready_platforms(cfg):  # channel not set up yet: stays approved, goes out once the keys exist
        log(f"{eid}: channel '{ch}' can't publish yet, missing secrets: {', '.join(config.missing_secrets(cfg))}")
        return None
    path = fetch_video(eid)
    res = m.get("published", {})
    errors = []
    if cfg["publish"]["youtube"].get("enabled") and "youtube" not in res:
        try:
            res["youtube"] = youtube.upload(path, ep, cfg, log)
        # SystemExit too (a missing secret raises it): otherwise a finished upload is never recorded
        except (Exception, SystemExit) as e:  # noqa: BLE001
            errors.append(f"YouTube: {e}")
    if cfg["publish"]["instagram"].get("enabled") and "instagram" not in res:
        try:
            res["instagram"] = instagram.upload(path, ep, cfg, log)
        except (Exception, SystemExit) as e:  # noqa: BLE001
            errors.append(f"Instagram: {e}")
    m["published"] = res
    m["status"] = "published" if not errors else ("partial" if res else "failed")
    m["published_at"] = now()
    if via:
        m["published_via"] = via
    if errors:
        m["errors"] = errors
    else:
        m.pop("errors", None)  # a retry that worked clears the old failure
    save_meta(eid, m)
    try:
        report(eid, ep, m, errors, path, cfg)
    except Exception as e:  # noqa: BLE001
        log(f"WhatsApp report failed: {e}")
    if errors:
        log("errors: " + " | ".join(errors))
    return m


def report(eid, ep, m, errors, path, cfg):
    try:
        from .whatsapp import WA
        wa = WA()
    except SystemExit:
        log("WhatsApp not configured, skipping report")
        return
    res = m.get("published", {})
    label = chan_label(config.ep_channel(ep))
    lines = ([label] if label else []) + [f"*{m.get('title', eid)}*"]
    for k, v in res.items():
        lines.append(f"{k.capitalize()}" + (f" ({v['channel']})" if v.get("channel") else "") + f": {v.get('url', '')}"
                     + (" (privado)" if v.get("privacy") == "private" else ""))
    lines += [f"⚠️ {e[:300]}" for e in errors]
    cap = ep.get("captions", {})
    if cfg["publish"]["tiktok"].get("mode") == "manual":
        lines += ["", "*TikTok* (cópialo y publícalo tú):", cap.get("tiktok", ""),
                  "Recuerda activar la etiqueta «contenido generado con IA»."]
    wa.text("\n".join(lines))
    if cfg["publish"]["tiktok"].get("mode") == "manual":
        wa.document(path, caption="Video para TikTok", filename=f"{eid}.mp4")


def counts_for_gap(m):
    """An upload the automation counts for its 4-hour gap and for serving a slot. Uploads you start from the calendar
    website (published_via "web") are left out: you chose that moment, and the automatic slots carry on as planned."""
    return m.get("status") in ("published", "partial") and bool(m.get("published_at")) and m.get("published_via") != "web"


def too_soon(skip=None, now_utc=None, channel=None):
    """Return a Spanish message if the channel's last published video is under MIN_GAP_HOURS old, else None.
    channel=None: the channel of `skip` (the video about to go out), else Spanish."""
    channel = channel or (ep_chan(skip) if skip and os.path.isdir(ep_dir(skip)) else config.DEFAULT_CHANNEL)
    last = None
    for eid in os.listdir(EP) if os.path.isdir(EP) else []:
        if eid == skip or not os.path.isdir(ep_dir(eid)) or ep_chan(eid) != channel:
            continue
        m = meta(eid)
        if counts_for_gap(m):
            t = dt.datetime.strptime(m["published_at"], "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=dt.timezone.utc)
            last = t if last is None or t > last else last
    if last is None:
        return None
    age = (now_utc or dt.datetime.now(dt.timezone.utc)) - last
    if age < dt.timedelta(hours=MIN_GAP_HOURS):
        secs = int(age.total_seconds())
        h, mins = secs // 3600, (secs % 3600) // 60
        return (f"⏳ Demasiado pronto: el último video de este canal salió hace {h} h {mins} min. "
                f"Mínimo {MIN_GAP_HOURS} h entre videos del mismo canal (el otro idioma no cuenta); "
                "sale en el próximo horario.")
    return None


def next_approved(channel=config.DEFAULT_CHANNEL):
    items = []
    for eid in sorted(os.listdir(EP)):
        if not os.path.isdir(ep_dir(eid)):
            continue
        m = meta(eid)
        if m.get("status") == "approved" and ep_chan(eid) == channel and not m.get("publish_at"):
            items.append((m.get("approved_at", ""), eid))   # a video with a time you chose isn't in the slot queue
    return sorted(items)[0][1] if items else None


# ------------------------------------------------------------------ times chosen on the calendar website
# The website stores your time as meta.json "publish_at" (event "settime") and asks Vercel for a one-time wake-up
# 15 min before it. Vercel sends "publish_at"; the gate job waits for the exact minute and the run publishes it,
# ignoring the 4-hour gap (as "Publish now" does). If the wake-up never arrives, the hourly safety net publishes it
# late (OVERDUE_MIN after its time) and says so on WhatsApp.
AT_FORMAT = re.compile(r"^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:00Z$")
OVERDUE_MIN = 20
_DIAS = ["lun", "mar", "mié", "jue", "vie", "sáb", "dom"]
_MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"]


def parse_utc(iso):
    return dt.datetime.strptime(iso, "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=dt.timezone.utc)


def fmt_when(iso, tz=None):
    """'sáb 20 dic, 15:30 (Europe/Madrid)' in your time zone (the browser's), else UTC."""
    t = parse_utc(iso) if isinstance(iso, str) else iso
    zone = None
    if tz:
        try:
            from zoneinfo import ZoneInfo
            zone = ZoneInfo(tz)
        except Exception:  # noqa: BLE001
            zone = None
    lt = t.astimezone(zone) if zone else t
    return f"{_DIAS[lt.weekday()]} {lt.day} {_MESES[lt.month - 1]}, {lt:%H:%M}" + (f" ({tz})" if zone else " UTC")


def overdue_timed(now_utc=None):
    """Approved videos whose chosen time passed more than OVERDUE_MIN ago: their wake-up never arrived."""
    t = now_utc or dt.datetime.now(dt.timezone.utc)
    out = []
    for eid in sorted(os.listdir(EP)) if os.path.isdir(EP) else []:
        if not os.path.isdir(ep_dir(eid)):
            continue
        m = meta(eid)
        at = m.get("publish_at")
        if m.get("status") == "approved" and at and AT_FORMAT.match(at) and \
                t - parse_utc(at) > dt.timedelta(minutes=OVERDUE_MIN):
            out.append(eid)
    return out


def wa_text(eid, msg):
    log(msg)
    try:
        from .whatsapp import WA
        label = chan_label(ep_chan(eid)) if eid and os.path.isdir(ep_dir(eid)) else ""
        WA().text((label + " · " if label else "") + msg)
    except (Exception, SystemExit) as e:  # noqa: BLE001
        log(f"notice not sent: {e}")


def set_time(eid, at, tz=None):
    """Event "settime" from the website: store the chosen time (approving the video if needed), or clear it."""
    if not eid or not os.path.isdir(ep_dir(eid)):
        raise SystemExit(f"unknown episode {eid}")
    m = meta(eid)
    if m.get("status") in ("published", "partial") or (m.get("status") == "failed" and m.get("published_at")):
        log("already published")
        return
    title = m.get("title", eid)
    if not at:
        if m.pop("publish_at", None):
            m.pop("publish_tz", None)
            save_meta(eid, m)
            wa_text(eid, f"↩️ Vuelve a los horarios automáticos (desde la web): {title}.")
        return
    if not AT_FORMAT.match(str(at)):
        log(f"bad time {at!r}: nothing changed")
        return
    if m.get("status") not in ("pending", "approved", "skipped"):
        log(f"{eid}: status {m.get('status')}, can't be timed")
        return
    if m.get("status") != "approved":
        m.update(status="approved", approved_at=now(), approved_via="web")
    m["publish_at"] = at
    if tz:
        m["publish_tz"] = str(tz)[:64]
    else:
        m.pop("publish_tz", None)
    save_meta(eid, m)
    wa_text(eid, f"📅 Programado desde la web: {title}. Sale el {fmt_when(at, tz)}.")


def publish_timed(eid, at, late=False):
    """Publish a video at the time chosen on the website, if that is still its time and it's still approved."""
    if not eid or not os.path.isdir(ep_dir(eid)):
        raise SystemExit(f"unknown episode {eid}")
    m = meta(eid)
    if m.get("status") != "approved" or m.get("publish_at") != at:
        log(f"{eid}: its time changed or it isn't approved any more (status {m.get('status')}, "
            f"time {m.get('publish_at')}); nothing to do")
        return None
    ccfg = chan_cfg(ep_chan(eid))
    if not config.ready_platforms(ccfg):
        m.pop("publish_at", None)
        save_meta(eid, m)
        wa_text(eid, f"⏸️ {m.get('title', eid)} no salió a su hora: faltan las claves "
                     f"{', '.join(config.missing_secrets(ccfg))}. Vuelve a los horarios automáticos.")
        return None
    tz = m.pop("publish_tz", None)
    m.pop("publish_at", None)
    m["publish_at_chosen"] = at
    save_meta(eid, m)
    if late:
        wa_text(eid, f"⏰ Sale con retraso: {m.get('title', eid)} estaba programado para el {fmt_when(at, tz)} "
                     "y el aviso de Vercel no llegó.")
    return publish(eid, via="web")


# Publishing slots. GitHub's own cron starts this repo's runs hours late or not at all (Dec 2026: the
# 18:07 slot ran the next day at 14:41, the Urdu slots never ran), so the clock is Vercel Schedules
# (webhook/vercel.json): SLOT_LEAD_MIN before each slot it sends a "slot" event, the workflow waits for the
# exact minute and publishes. The hourly GitHub cron only catches up a slot that was missed.
SLOT_LEAD_MIN = 15     # Vercel Hobby starts a schedule within 15 min of its time, so it fires 15 min early
CATCH_UP_MIN = 100     # a missed slot can still go out this long after it (under 2 h: Spanish slots are 6 h apart)
SERVED_MARGIN_MIN = 30  # a video published up to this long before a slot counts for that slot


def slot_times(cfg, ch):
    """The channel's slots as (hour, minute) in UTC."""
    chans = cfg.get("channels") or {}
    slots = ((chans.get(ch) or {}).get("publish_slots_utc") or
             (["18:07", "00:07"] if ch == config.DEFAULT_CHANNEL else []))
    return [tuple(int(x) for x in s.split(":")) for s in slots]


def last_slot(cfg, ch, now_utc):
    """The most recent slot of the channel at or before now_utc (a datetime), or None."""
    best = None
    for h, mi in slot_times(cfg, ch):
        t = now_utc.replace(hour=h, minute=mi, second=0, microsecond=0)
        if t > now_utc:
            t -= dt.timedelta(days=1)
        best = t if best is None or t > best else best
    return best


def next_slot(cfg, now_utc, within_min=SLOT_LEAD_MIN + 10):
    """The first slot of any channel in (now, now + within_min], or None (the "slot" event waits for it)."""
    best = None
    for ch in config.channel_ids(cfg):
        for h, mi in slot_times(cfg, ch):
            t = now_utc.replace(hour=h, minute=mi, second=0, microsecond=0)
            if t <= now_utc:
                t += dt.timedelta(days=1)
            if t - now_utc <= dt.timedelta(minutes=within_min):
                best = t if best is None or t < best else best
    return best


def last_published(ch):
    """When the channel last published (datetime, UTC) or None."""
    last = None
    for eid in os.listdir(EP) if os.path.isdir(EP) else []:
        if not os.path.isdir(ep_dir(eid)) or ep_chan(eid) != ch:
            continue
        m = meta(eid)
        if counts_for_gap(m):
            t = dt.datetime.strptime(m["published_at"], "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=dt.timezone.utc)
            last = t if last is None or t > last else last
    return last


def due_channels(cfg, now_utc=None):
    """Channels whose latest slot has passed within CATCH_UP_MIN and has not been served yet.
    Safe to call any number of times: once a slot's video is out, the slot is served."""
    t = now_utc or dt.datetime.now(dt.timezone.utc)
    due = []
    for ch in config.channel_ids(cfg):
        if not chan_cfg(ch, cfg)["channel"].get("enabled", True):
            continue
        s = last_slot(cfg, ch, t)
        if s is None or t - s > dt.timedelta(minutes=CATCH_UP_MIN):
            continue
        pub = last_published(ch)
        if pub is not None and pub >= s - dt.timedelta(minutes=SERVED_MARGIN_MIN):
            continue
        due.append(ch)
    return due


def cmd_gate(args):
    """First job of the publish workflow for automatic events. "slot" (from Vercel, ~15 min early): wait for the
    exact slot minute. Then, for slot and schedule events alike: go=true only if a channel's slot is due and it has
    an approved video, so idle catch-up runs never hold the publish queue."""
    import time
    cfg = config.load()
    payload = load_json(os.environ.get("GITHUB_EVENT_PATH", ""), {}) or {}
    t = dt.datetime.now(dt.timezone.utc)
    out = os.environ.get("GITHUB_OUTPUT")
    if payload.get("action") == "publish_at":   # a time chosen on the website: Vercel woke up ~15 min early
        at = str((payload.get("client_payload") or {}).get("at") or "")
        go = False
        if AT_FORMAT.match(at):
            wait = (parse_utc(at) - t).total_seconds()
            if wait > 30 * 60:
                log(f"woken {int(wait // 60)} min before {at}: too early; the hourly safety net will publish it")
            else:
                if wait > 0:
                    log(f"chosen time {at}: waiting {int(wait // 60)} min {int(wait % 60)} s")
                    time.sleep(wait + 2)
                go = True
        else:
            log(f"bad time {at!r}")
        if out:
            with open(out, "a", encoding="utf-8") as f:
                f.write(f"go={'true' if go else 'false'}\n")
        return
    if payload.get("action") == "slot":
        s = next_slot(cfg, t)
        if s is not None:
            wait = (s - t).total_seconds() + 3
            log(f"slot {s:%H:%M} UTC: waiting {int(wait // 60)} min {int(wait % 60)} s")
            time.sleep(wait)
            t = dt.datetime.now(dt.timezone.utc)
        else:
            log("no slot in the next minutes: checking for a missed one")
    due = due_channels(cfg, t)
    ready = [ch for ch in due if next_approved(ch)]
    late = overdue_timed(t)
    log(f"due: {','.join(due) or '-'}; with an approved video: {','.join(ready) or '-'}" +
        (f"; chosen times missed: {','.join(late)}" if late else ""))
    if out:
        with open(out, "a", encoding="utf-8") as f:
            f.write(f"go={'true' if ready or late else 'false'}\n")


def cmd_event(args):
    cfg = config.load()
    name = os.environ.get("GITHUB_EVENT_NAME", "")
    payload = load_json(os.environ.get("GITHUB_EVENT_PATH", ""), {}) or {}
    action, eid, chans, via, cp = None, None, [config.DEFAULT_CHANNEL], None, {}
    if name == "repository_dispatch":
        action = payload.get("action")
        cp = payload.get("client_payload") or {}
        eid = cp.get("episode")
        via = "web" if cp.get("via") == "web" else None  # the calendar website
    elif name == "workflow_dispatch":
        inp = payload.get("inputs") or {}
        action, eid = inp.get("action"), inp.get("episode") or None
        chans = [inp.get("channel") or config.DEFAULT_CHANNEL]
    if name == "schedule" or (name == "repository_dispatch" and action == "slot"):
        action = "publish_next"   # the slot that has just passed (or was missed), per channel
        chans = due_channels(cfg)
    log(f"event={name} action={action} episode={eid}" + (" via=web" if via else "") +
        (f" channels={','.join(chans) or '-'}" if action in ("publish", "publish_next") and not eid else ""))
    purge_api_data()

    if action in ("approve", "skip"):
        if not eid or not os.path.isdir(ep_dir(eid)):
            raise SystemExit(f"unknown episode {eid}")
        m = meta(eid)
        if m.get("status") in ("published", "partial"):
            log("already published")
            return
        if via == "web" and m.get("status") == ("approved" if action == "approve" else "skipped"):
            log(f"already {m['status']}")  # a second click must not move it to the back of the queue
            return
        m["status"] = "approved" if action == "approve" else "skipped"
        m[f"{m['status']}_at"] = now()
        if via == "web":
            m[f"{m['status']}_via"] = "web"   # not a WhatsApp tap: see last_owner_tap
        else:
            m.pop(f"{m['status']}_via", None)
        save_meta(eid, m)
        ch = ep_chan(eid)
        ccfg = chan_cfg(ch, cfg)
        missing = config.missing_secrets(ccfg) if action == "approve" and not config.ready_platforms(ccfg) else []
        if action == "approve" and cfg["publish"].get("mode") == "immediate" and not missing:
            publish(eid)
        else:
            label = chan_label(ch, cfg)
            msg = ("✅ Aprobado. Sale en el próximo horario de publicación." if action == "approve"
                   else "❌ Descartado. No se publicará.")
            if via == "web":
                msg = (f"✅ Aprobado desde la web: {m.get('title', eid)}. Sale en el próximo horario de publicación."
                       if action == "approve" else f"❌ Descartado desde la web: {m.get('title', eid)}. No se publicará.")
            if missing:
                msg = (f"✅ Aprobado. Este canal aún no puede publicar: faltan las claves {', '.join(missing)} "
                       "(GitHub → Settings → Secrets). Queda aprobado y sale cuando las añadas.")
            try:
                from .whatsapp import WA
                WA().text((label + " · " if label else "") + msg)
            except (Exception, SystemExit) as e:  # noqa: BLE001
                log(f"confirmation not sent: {e}")
    elif action == "notify":  # send the WhatsApp approval message (video + ✅/❌) again
        if not eid or not os.path.isdir(ep_dir(eid)):
            raise SystemExit(f"unknown episode {eid}")
        preview = os.path.join(ep_dir(eid), "preview.mp4")
        if not os.path.exists(preview):
            subprocess.run(["gh", "release", "download", eid, "-p", "preview.mp4", "-D", ep_dir(eid), "--clobber"],
                           check=True)
        cmd_notify(argparse.Namespace(id=eid))
    elif action == "settime":            # the website set (or cleared, at = null) the upload time of a video
        set_time(eid, cp.get("at"), cp.get("tz"))
    elif action == "publish_at":         # Vercel's wake-up for a chosen time (the gate job waited for the minute)
        publish_timed(eid, cp.get("at"))
    elif action == "clocktest":          # the website's harmless test of the wake-up clock
        at, fired, tz = str(cp.get("at") or ""), str(cp.get("fired") or ""), cp.get("tz")
        ok = AT_FORMAT.match(at) and re.match(r"^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$", fired)
        wa_text(None, "🧪 Prueba del reloj (desde la web): " + (
            f"pedida para el {fmt_when(at, tz)}; Vercel despertó el {fmt_when(fired, tz)} y GitHub envía este "
            f"mensaje el {fmt_when(now(), tz)}." if ok else "llegó, pero sin hora válida."))
    elif action == "publish" and eid and via == "web":
        publish_from_web(eid)
    elif action == "publish" and eid:
        publish_one(eid, manual=name == "workflow_dispatch")
    elif action in ("publish", "publish_next"):
        if name == "schedule" or (name == "repository_dispatch" and payload.get("action") == "slot"):
            for late in overdue_timed():          # a chosen time whose Vercel wake-up never arrived
                publish_timed(late, meta(late).get("publish_at"), late=True)
        for ch in chans:
            target = next_approved(ch)
            if not target:
                log(f"{ch}: nothing approved to publish")
                continue
            publish_one(target, manual=name == "workflow_dispatch")


WEB_PUBLISHABLE = ("pending", "approved", "skipped")


def publish_from_web(eid):
    """"Publish now" on the calendar website: approves the video if needed and uploads it at once, ignoring the 4-hour
    gap (and the automation then ignores this upload too: see counts_for_gap). Missing keys still stop it."""
    def tell(msg):
        log(msg)
        try:
            from .whatsapp import WA
            label = chan_label(ep_chan(eid))
            WA().text((label + " · " if label else "") + msg)
        except (Exception, SystemExit) as e:  # noqa: BLE001
            log(f"notice not sent: {e}")
    if not os.path.isdir(ep_dir(eid)):
        raise SystemExit(f"unknown episode {eid}")
    m = meta(eid)
    if m.get("status") not in WEB_PUBLISHABLE:
        log(f"{eid}: status {m.get('status')}, nothing to publish")
        return None
    ccfg = chan_cfg(ep_chan(eid))
    if not config.ready_platforms(ccfg):
        tell(f"⏸️ {m.get('title', eid)} no se publica: faltan las claves {', '.join(config.missing_secrets(ccfg))} "
             "(GitHub → Settings → Secrets).")
        return None
    if m.get("status") != "approved":
        m.update(status="approved", approved_at=now(), approved_via="web")
        save_meta(eid, m)
    tell(f"🚀 Publicando ahora (desde la web): {m.get('title', eid)}")
    return publish(eid, via="web")


def publish_one(eid, manual=False):
    """Publish one approved video, unless its channel published less than MIN_GAP_HOURS ago or has no keys yet."""
    def tell(msg):
        log(msg)
        if manual:
            try:
                from .whatsapp import WA
                label = chan_label(ep_chan(eid))
                WA().text((label + " · " if label else "") + msg)
            except (Exception, SystemExit) as e:  # noqa: BLE001
                log(f"notice not sent: {e}")
    wait = too_soon(skip=eid)
    if wait:
        tell(wait)
        return
    ccfg = chan_cfg(ep_chan(eid))
    if not config.ready_platforms(ccfg):
        tell(f"⏸️ {eid} no se publica: faltan las claves {', '.join(config.missing_secrets(ccfg))} "
             "(GitHub → Settings → Secrets).")
        return
    publish(eid)


def cmd_publish(args):
    publish(args.id)


# ------------------------------------------------------------------ tools

def cmd_voice(args):
    from . import voice
    d = ep_dir(args.id)
    ep = load_json(os.path.join(d, "episode.json"))
    only = [int(x) for x in args.lines.split(",")] if args.lines else None
    log(voice.make_narration(ep, d, config.load(), log=log, only=only))


def cmd_render(args):
    from .render import video
    log(video.render_episode(ep_dir(args.id), log=log))


def cmd_stills(args):
    d = ep_dir(args.id) if os.path.isdir(ep_dir(args.id)) else args.id
    if is_b5(load_json(os.path.join(d, "episode.json"), {})):
        log(json.dumps(b5_render(d, config.load(), ["--stills", ",".join(args.times)])))
        return
    from .render import video
    video.render_episode(d, log=log, stills=args.times)


def cmd_alert(args):
    from .whatsapp import WA
    try:
        WA().text("⚠️ " + " ".join(args.message))
    except SystemExit as e:
        log(f"alert not sent: {e}")


def cmd_channels(args):
    """Channels and what a translation needs to know (used by the daily task)."""
    cfg = config.load()
    out = {}
    for ch in config.channel_ids(cfg):
        c = config.channel(cfg, ch)
        v = c["voice"]
        lang = config.voice_language(v)
        out[ch] = {"enabled": c["channel"].get("enabled", True), "name": c["channel"].get("name", ""),
                   "label": c["channel"].get("label", ch), "captions_language": c["channel"].get("language", ch),
                   "voice": (v.get(v.get("engine", "azure")) or {}).get("voice", ""), "voice_language": lang,
                   "voice_script": {"ur": "Urdu (Nastaliq, Arabic letters)", "hi": "Hindi (Devanagari)",
                                    "es": "Latin"}.get(lang, lang),
                   "follow_line": c["channel"].get("follow_line", "") if ch != config.DEFAULT_CHANNEL else
                   __import__("hangar.script", fromlist=["FOLLOW_LINE"]).FOLLOW_LINE,
                   "publish_slots_utc": c["channel"].get("publish_slots_utc", []),
                   "missing_secrets": config.missing_secrets(c)}
    log(json.dumps(out, ensure_ascii=False, indent=1))


def cmd_status(args):
    for eid in sorted(os.listdir(EP)):
        if os.path.isdir(ep_dir(eid)):
            m = meta(eid)
            log(f"{eid:22} {ep_chan(eid):3} {m.get('status', '?'):10} {m.get('title', '')}")


def main(argv=None):
    p = argparse.ArgumentParser(prog="hangar")
    sub = p.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("produce")
    s.add_argument("--topic", default=None)
    s.set_defaults(f=cmd_produce)
    s = sub.add_parser("topics")
    s.add_argument("n", nargs="?", type=int, default=2)
    s.set_defaults(f=cmd_topics)
    s = sub.add_parser("gate", help="publish workflow: wait for the slot, say whether anything is due")
    s.set_defaults(f=cmd_gate)
    s = sub.add_parser("add", help="check a finished script (JSON) and queue it for voice + video")
    s.add_argument("path")
    s.add_argument("--topic-id", required=True)
    s.add_argument("--by", default="claude-scheduled-task")
    s.add_argument("--stage", default=None, help="B5 episodes: the stage.cjs animation")
    s.set_defaults(f=cmd_add)
    sub.add_parser("queued").set_defaults(f=cmd_queued)
    for name, f in [("notify", cmd_notify), ("autoapprove", cmd_autoapprove), ("publish", cmd_publish),
                    ("render", cmd_render), ("build", cmd_build)]:
        s = sub.add_parser(name)
        s.add_argument("id")
        if name == "build":
            s.add_argument("--voice-file", default=None, help="B5: use this audio (e.g. a TTSMaker MP3) instead of TTS")
        s.set_defaults(f=f)
    s = sub.add_parser("voice", help="record the narration (or only some lines: --lines 3,10)")
    s.add_argument("id")
    s.add_argument("--lines", default="")
    s.set_defaults(f=cmd_voice)
    s = sub.add_parser("stills")
    s.add_argument("id")
    s.add_argument("times", nargs="+")
    s.set_defaults(f=cmd_stills)
    s = sub.add_parser("alert")
    s.add_argument("message", nargs="+")
    s.set_defaults(f=cmd_alert)
    sub.add_parser("event").set_defaults(f=cmd_event)
    sub.add_parser("status").set_defaults(f=cmd_status)
    sub.add_parser("channels").set_defaults(f=cmd_channels)
    a = p.parse_args(argv)
    if getattr(a, "topic", None) == "":
        a.topic = None
    a.f(a)


if __name__ == "__main__":
    sys.exit(main())
