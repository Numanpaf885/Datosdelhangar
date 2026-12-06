"""Command line for the whole pipeline.

  python -m hangar produce [--topic "..."]   write + voice + render a new episode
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

def cmd_produce(args):
    from . import script, voice
    from .render import video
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
        log(f"[{eid}] voice")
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
        if topic["id"] != "manual":
            script.mark_topic(rows, topic["id"], "used", eid)
        gh_output(id=eid)
        log(f"[{eid}] done: {seconds:.1f} s, {len(flags)} flag(s)")
    except Exception as e:  # keep a record of the failure in the repo
        m.update(status="failed", error=str(e)[:2000])
        save_meta(eid, m)
        gh_output(id=eid)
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
        except Exception as e:  # noqa: BLE001
            errors.append(f"YouTube: {e}")
    if cfg["publish"]["instagram"].get("enabled") and "instagram" not in res:
        try:
            res["instagram"] = instagram.upload(path, ep, cfg, log)
        except Exception as e:  # noqa: BLE001
            errors.append(f"Instagram: {e}")
    m["published"] = res
    m["status"] = "published" if not errors else ("partial" if res else "failed")
    m["published_at"] = now()
    if errors:
        m["errors"] = errors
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
    elif action == "publish":
        publish(eid or next_approved())
    elif action == "publish_next":
        eid = next_approved()
        if eid:
            publish(eid)
        else:
            log("nothing approved to publish")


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
    from .render import video
    video.render_episode(ep_dir(args.id), log=log, stills=args.times)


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
    for name, f in [("notify", cmd_notify), ("publish", cmd_publish), ("render", cmd_render)]:
        s = sub.add_parser(name)
        s.add_argument("id")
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
