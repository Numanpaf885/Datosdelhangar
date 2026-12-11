"""Command line for the whole pipeline.

  python -m hangar topics [N]                show the next N topics waiting in topics.csv
  python -m hangar add draft.json --topic-id t005   check a finished script and queue it
  python -m hangar queued                    list queued scripts that still need voice + video
  python -m hangar build <id>                voice + render one queued script
  python -m hangar produce [--topic "..."]   write (Claude API) + voice + render a new episode
  python -m hangar notify <id>               send the WhatsApp approval message
  python -m hangar event                     handle a GitHub Actions event (approve/skip/schedule)
  python -m hangar publish <id>              publish one approved episode now
  python -m hangar voice <id> | render <id> | stills <id> <t> [t...] | status
"""
import argparse
import datetime as dt
import json
import os
import subprocess
import sys
import traceback

from . import config

EP = config.EPISODES
MIN_GAP_HOURS = 4  # Shorts published minutes apart starve each other in the feed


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
    cfg = config.load()
    d = ep_dir(eid)
    ep = load_json(os.path.join(d, "episode.json"))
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
             seconds=round(seconds, 1), rendered=now())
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
    probs = check_episode(ep)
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
                    "title": ep.get("title", "")})
    if topic is not None:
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


def cmd_notify(args):
    from .whatsapp import WA
    m = meta(args.id)
    WA().approval(args.id, m.get("title", args.id), m.get("format", ""), m.get("flags", []),
                  os.path.join(ep_dir(args.id), "preview.mp4"))
    m["notified"] = now()
    save_meta(args.id, m)
    log("approval message sent")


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


def publish(eid):
    from .publish import instagram, youtube
    cfg = config.load()
    ep = load_json(os.path.join(ep_dir(eid), "episode.json"))
    m = meta(eid)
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
    lines = [f"*{m.get('title', eid)}*"]
    for k, v in res.items():
        lines.append(f"{k.capitalize()}: {v.get('url', '')}" + (" (privado)" if v.get("privacy") == "private" else ""))
    lines += [f"⚠️ {e[:300]}" for e in errors]
    cap = ep.get("captions", {})
    if cfg["publish"]["tiktok"].get("mode") == "manual":
        lines += ["", "*TikTok* (cópialo y publícalo tú):", cap.get("tiktok", ""),
                  "Recuerda activar la etiqueta «contenido generado con IA»."]
    wa.text("\n".join(lines))
    if cfg["publish"]["tiktok"].get("mode") == "manual":
        wa.document(path, caption="Video para TikTok", filename=f"{eid}.mp4")


def too_soon(skip=None, now_utc=None):
    """Return a Spanish message if the last published video is under MIN_GAP_HOURS old, else None."""
    last = None
    for eid in os.listdir(EP) if os.path.isdir(EP) else []:
        if eid == skip or not os.path.isdir(ep_dir(eid)):
            continue
        m = meta(eid)
        if m.get("status") in ("published", "partial") and m.get("published_at"):
            t = dt.datetime.strptime(m["published_at"], "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=dt.timezone.utc)
            last = t if last is None or t > last else last
    if last is None:
        return None
    age = (now_utc or dt.datetime.now(dt.timezone.utc)) - last
    if age < dt.timedelta(hours=MIN_GAP_HOURS):
        secs = int(age.total_seconds())
        h, mins = secs // 3600, (secs % 3600) // 60
        return (f"⏳ Demasiado pronto: el último video salió hace {h} h {mins} min. "
                f"Mínimo {MIN_GAP_HOURS} h entre videos; sale en el próximo horario.")
    return None


def next_approved():
    items = []
    for eid in sorted(os.listdir(EP)):
        m = meta(eid)
        if m.get("status") == "approved":
            items.append((m.get("approved_at", ""), eid))
    return sorted(items)[0][1] if items else None


def cmd_event(args):
    cfg = config.load()
    name = os.environ.get("GITHUB_EVENT_NAME", "")
    payload = load_json(os.environ.get("GITHUB_EVENT_PATH", ""), {}) or {}
    action, eid = None, None
    if name == "repository_dispatch":
        action = payload.get("action")
        eid = (payload.get("client_payload") or {}).get("episode")
    elif name == "workflow_dispatch":
        inp = payload.get("inputs") or {}
        action, eid = inp.get("action"), inp.get("episode") or None
    elif name == "schedule":
        action = "publish_next"
    log(f"event={name} action={action} episode={eid}")
    purge_api_data()

    if action in ("approve", "skip"):
        if not eid or not os.path.isdir(ep_dir(eid)):
            raise SystemExit(f"unknown episode {eid}")
        m = meta(eid)
        if m.get("status") in ("published", "partial"):
            log("already published")
            return
        m["status"] = "approved" if action == "approve" else "skipped"
        m[f"{m['status']}_at"] = now()
        save_meta(eid, m)
        if action == "approve" and cfg["publish"].get("mode") == "immediate":
            publish(eid)
        else:
            try:
                from .whatsapp import WA
                WA().text("✅ Aprobado. Sale en el próximo horario de publicación." if action == "approve"
                          else "❌ Descartado. No se publicará.")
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
    elif action in ("publish", "publish_next"):
        target = (eid or next_approved()) if action == "publish" else next_approved()
        if not target:
            log("nothing approved to publish")
            return
        wait = too_soon(skip=target)
        if wait:
            log(wait)
            if name == "workflow_dispatch":
                try:
                    from .whatsapp import WA
                    WA().text(wait)
                except (Exception, SystemExit) as e:  # noqa: BLE001
                    log(f"notice not sent: {e}")
            return
        publish(target)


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


def cmd_status(args):
    for eid in sorted(os.listdir(EP)):
        if os.path.isdir(ep_dir(eid)):
            m = meta(eid)
            log(f"{eid:22} {m.get('status', '?'):10} {m.get('title', '')}")


def main(argv=None):
    p = argparse.ArgumentParser(prog="hangar")
    sub = p.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("produce")
    s.add_argument("--topic", default=None)
    s.set_defaults(f=cmd_produce)
    s = sub.add_parser("topics")
    s.add_argument("n", nargs="?", type=int, default=2)
    s.set_defaults(f=cmd_topics)
    s = sub.add_parser("add", help="check a finished script (JSON) and queue it for voice + video")
    s.add_argument("path")
    s.add_argument("--topic-id", required=True)
    s.add_argument("--by", default="claude-scheduled-task")
    s.add_argument("--stage", default=None, help="B5 episodes: the stage.cjs animation")
    s.set_defaults(f=cmd_add)
    sub.add_parser("queued").set_defaults(f=cmd_queued)
    for name, f in [("notify", cmd_notify), ("publish", cmd_publish), ("render", cmd_render), ("build", cmd_build)]:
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
    a = p.parse_args(argv)
    if getattr(a, "topic", None) == "":
        a.topic = None
    a.f(a)


if __name__ == "__main__":
    sys.exit(main())
