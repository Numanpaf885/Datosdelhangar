"""Pick a topic, have Claude write the episode, fact-check it with web search, and revise."""
import csv
import json
import os
import re

from . import config

PROMPTS = os.path.join(config.ROOT, "prompts")
TOPICS = os.path.join(config.ROOT, "topics.csv")
FIELDS = ["id", "format", "topic", "angle", "status", "episode"]
FOLLOW_LINE = "Sigue para el dato de mañana."


# ------------------------------------------------------------------ topics

def read_topics():
    with open(TOPICS, encoding="utf-8") as f:
        return list(csv.DictReader(f))


def write_topics(rows):
    with open(TOPICS, "w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=FIELDS, lineterminator="\n")  # the file is LF; CRLF rewrote every line
        w.writeheader()
        for r in rows:
            w.writerow({k: r.get(k, "") for k in FIELDS})


def next_topic(manual=None):
    rows = read_topics()
    if manual:
        return {"id": "manual", "format": "", "topic": manual, "angle": ""}, rows
    for r in rows:
        if r["status"] == "todo":
            return r, rows
    return None, rows


def mark_topic(rows, topic_id, status, episode_id=""):
    for r in rows:
        if r["id"] == topic_id:
            r["status"], r["episode"] = status, episode_id
    write_topics(rows)


def recent_titles(n=40):
    titles = []
    for r in read_topics():
        if r["status"] in ("done", "used"):
            titles.append(r["topic"])
    return titles[-n:]


# ------------------------------------------------------------------ Claude

def _client():
    import anthropic
    return anthropic.Anthropic(api_key=config.env("ANTHROPIC_API_KEY", required=True), max_retries=3)


def _text(resp):
    return "".join(getattr(b, "text", "") for b in resp.content if getattr(b, "type", "") == "text")


def ask(system, user, cfg, tools=None, log=print):
    client = _client()
    messages = [{"role": "user", "content": user}]
    kw = {"tools": tools} if tools else {}
    usage = {"in": 0, "out": 0, "searches": 0}
    for _ in range(4):  # continue if a server tool pauses the turn
        resp = client.messages.create(model=cfg["writer"]["model"], max_tokens=cfg["writer"]["max_tokens"],
                                      system=system, messages=messages, **kw)
        usage["in"] += resp.usage.input_tokens
        usage["out"] += resp.usage.output_tokens
        st = getattr(resp.usage, "server_tool_use", None)
        if st is not None:
            usage["searches"] += getattr(st, "web_search_requests", 0) or 0
        if resp.stop_reason == "pause_turn":
            messages = messages + [{"role": "assistant", "content": resp.content}]
            continue
        break
    log(f"  claude: {usage['in']} in / {usage['out']} out tokens, {usage['searches']} searches")
    return _text(resp), usage


def parse_json(text):
    m = re.search(r"\{.*\}", text, re.S)
    if not m:
        raise ValueError("no JSON object in the answer")
    return json.loads(m.group(0))


# ------------------------------------------------------------------ checks

def problems_b5(ep):
    """B5 scripts: short, one take, no scene/svg fields."""
    out = []
    lines = ep.get("lines") or []
    if not 4 <= len(lines) <= 14:
        out.append(f"{len(lines)} lines (expected 5–10)")
    for i, ln in enumerate(lines):
        if not ln.get("text", "").strip():
            out.append(f"line {i + 1} has no text")
        if re.search(r"[0-9%°/&]", ln.get("say") or ln.get("text", "")) and not ln.get("say"):
            out.append(f"line {i + 1} has digits or symbols but no 'say'")
        elif ln.get("say") and re.search(r"[0-9%°&]", ln["say"]):
            out.append(f"line {i + 1}: 'say' still contains digits or symbols")
    words = sum(len(ln.get("text", "").split()) for ln in lines)
    if words > 110:
        out.append(f"{words} words: too long, keep it to 55–90")
    if words < 35:
        out.append(f"{words} words: too short, aim for 55–90")
    if lines and (lines[-1].get("text") or "").strip() != FOLLOW_LINE:
        out.append(f'the last line must be exactly "{FOLLOW_LINE}" (see prompts/writer.md)')
    return out


def problems(ep):
    """Structural problems the renderer can't handle."""
    if ep.get("style") == "b5":
        return problems_b5(ep)
    from .render import svg as svgmod  # blueprint style only (needs skia)
    from .render.scenes import SCENES
    out = []
    lines, scenes = ep.get("lines") or [], ep.get("scenes") or {}
    if not 8 <= len(lines) <= 24:
        out.append(f"{len(lines)} lines (expected 12–18)")
    seen, prev = set(), None
    for i, ln in enumerate(lines):
        sid = ln.get("scene")
        if sid not in scenes:
            out.append(f"line {i + 1} uses unknown scene '{sid}'")
        if sid != prev and sid in seen:
            out.append(f"scene '{sid}' is used by lines that are not consecutive")
        seen.add(sid)
        prev = sid
        if re.search(r"[0-9%°/&]", ln.get("say") or ln.get("text", "")) and not ln.get("say"):
            out.append(f"line {i + 1} has digits or symbols but no 'say'")
        elif ln.get("say") and re.search(r"[0-9%°&]", ln["say"]):
            out.append(f"line {i + 1}: 'say' still contains digits or symbols")
    for sid, sc in scenes.items():
        if sc.get("type") not in SCENES:
            out.append(f"scene '{sid}' has unknown type '{sc.get('type')}'")
    for name, code in (ep.get("svgs") or {}).items():
        err = svgmod.validate(name, code)
        if err:
            out.append(f"svg '{name}' does not render: {err}")
    words = sum(len(ln.get("text", "").split()) for ln in lines)
    if words > 175:
        out.append(f"{words} words: too long, keep it to 120–150")
    return out


# ------------------------------------------------------------------ main entry

def write_episode(topic, cfg, log=print):
    system = open(os.path.join(PROMPTS, "writer-blueprint.md"), encoding="utf-8").read()
    avoid = "\n".join(f"- {t}" for t in recent_titles())
    brief = (f"Topic: {topic['topic']}\nFormat: {topic.get('format') or 'choose the best one'}\n"
             f"Angle: {topic.get('angle') or '-'}\nTarget length: about {cfg['channel']['target_seconds']} seconds.\n"
             f"Already published (don't repeat these hooks):\n{avoid or '-'}")
    text, usage = ask(system, brief, cfg, log=log)
    ep = parse_json(text)
    for _ in range(2):
        probs = problems(ep)
        if not probs:
            break
        log("  fixing structure: " + "; ".join(probs))
        text, u = ask(system, "Fix these problems and return the full corrected JSON:\n- " + "\n- ".join(probs) +
                      "\n\nJSON:\n" + json.dumps(ep, ensure_ascii=False), cfg, log=log)
        ep = parse_json(text)

    flags = []
    if cfg["writer"].get("fact_check", True):
        fc_system = open(os.path.join(PROMPTS, "factcheck.md"), encoding="utf-8").read()
        tools = [{"type": "web_search_20250305", "name": "web_search",
                  "max_uses": cfg["writer"].get("web_search_max_uses", 4)}]
        for rnd in range(cfg["writer"].get("revise_rounds", 1) + 1):
            text, _ = ask(fc_system, json.dumps(ep, ensure_ascii=False), cfg, tools=tools, log=log)
            try:
                fc = parse_json(text)
            except ValueError:
                flags.append("La verificación de datos no devolvió un resultado legible: revísalo tú.")
                break
            ep["fact_check"] = fc
            issues = fc.get("issues") or []
            if fc.get("verdict") == "ok" or not issues:
                break
            if fc.get("verdict") == "reject":
                raise RuntimeError("fact-check rejected the episode: " + "; ".join(i.get("problem", "") for i in issues))
            if rnd >= cfg["writer"].get("revise_rounds", 1):
                flags += [f"{i.get('where', '')}: {i.get('problem', '')}" for i in issues]
                break
            log(f"  revising {len(issues)} fact-check issue(s)")
            text, _ = ask(system, "A fact-checker found these issues. Apply the fixes and return the full corrected "
                                  "JSON:\n" + json.dumps(issues, ensure_ascii=False) + "\n\nJSON:\n" +
                          json.dumps(ep, ensure_ascii=False), cfg, log=log)
            ep = parse_json(text)
    leftover = problems(ep)
    if leftover:
        flags += ["Estructura: " + p for p in leftover]
    ep["flags"] = flags
    return ep
