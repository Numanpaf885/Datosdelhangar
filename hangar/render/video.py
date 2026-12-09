"""Turn episode.json + narration.wav + timing.json into final.mp4 (1080x1920) and preview.mp4."""
import glob
import hashlib
import json
import os
import re
import subprocess

import numpy as np
import skia

from . import svg as svgmod
from .core import (FPS, H, INK, LINE, SUB_Y, TF_BLACK, W, YELLOW, background, brand_tag, clamp, ease_back, fill,
                   font, stroke)
from .scenes import SCENES

OUTRO_SECONDS = 1.6
TAIL_SECONDS = 0.35


# ------------------------------------------------------------------ subtitles

def _weight(word):
    digits = sum(ch.isdigit() for ch in word)
    return len(word) + 2 + digits * 4


def build_chunks(lines, timing):
    chunks = []
    for ln, tm in zip(lines, timing):
        words = ln["text"].split()
        if not words:
            continue
        ws = [_weight(w) for w in words]
        tot = sum(ws)
        t = tm["start"]
        dur = tm["end"] - tm["start"]
        cur = []
        for w, wt in zip(words, ws):
            d = dur * wt / tot
            cur.append({"w": w, "s": t, "e": t + d})
            t += d
            joined = " ".join(x["w"] for x in cur)
            if len(cur) >= 3 or re.search(r"[.,:;?!]$", w) or len(joined) > 16:
                chunks.append(cur)
                cur = []
        if cur:
            chunks.append(cur)
    return chunks


def draw_subs(c, chunks, t):
    for i, ch in enumerate(chunks):
        s = ch[0]["s"]
        nxt = chunks[i + 1][0]["s"] if i + 1 < len(chunks) else ch[-1]["e"] + 0.3
        end = min(ch[-1]["e"] + 0.25, nxt)
        if s - 0.02 <= t < end:
            pop = ease_back((t - s) / 0.12)
            size = 76
            f = font(TF_BLACK, size)
            space = f.measureText(" ")
            ws = [f.measureText(x["w"]) for x in ch]
            total = sum(ws) + space * (len(ws) - 1)
            scale = min(1.0, 900 / max(total, 1))
            c.save()
            c.translate(W / 2, SUB_Y)
            sc = (0.86 + 0.14 * pop) * scale
            c.scale(sc, sc)
            x = -total / 2
            for wd, ww in zip(ch, ws):
                active = wd["s"] <= t < wd["e"] + 0.04
                c.drawString(wd["w"], x, 0, f, stroke("#000000", 16))
                c.drawString(wd["w"], x, 0, f, fill(YELLOW if active else "#FFFFFF"))
                x += ww + space
            c.restore()
            return


# ------------------------------------------------------------------ timeline

def build_spans(ep, timing):
    lines = ep["lines"]
    spans = []
    for i, (ln, tm) in enumerate(zip(lines, timing)):
        sid = ln.get("scene")
        if spans and spans[-1]["id"] == sid:
            spans[-1]["line_starts"].append(tm["start"])
            continue
        spans.append({"id": sid, "start": 0.0 if i == 0 else tm["start"] - 0.12, "line_starts": [tm["start"]]})
    end_voice = timing[-1]["end"] + TAIL_SECONDS
    for i, sp in enumerate(spans):
        sp["end"] = spans[i + 1]["start"] if i + 1 < len(spans) else end_voice
    out = []
    for sp in spans:
        scene = dict(ep["scenes"].get(sp["id"]) or {"type": "hook", "text": ""})
        typ = scene.pop("type", "hook")
        out.append({"type": typ if typ in SCENES else "hook", "params": scene, "start": sp["start"], "end": sp["end"],
                    "dur": sp["end"] - sp["start"], "beats": [max(0.0, s - sp["start"]) for s in sp["line_starts"]]})
    out.append({"type": "outro", "params": {}, "start": end_voice, "end": end_voice + OUTRO_SECONDS,
                "dur": OUTRO_SECONDS, "beats": [0.0]})
    return out


def load_svgs(ep, log=print):
    pics = {}
    for name, code in (ep.get("svgs") or {}).items():
        err = svgmod.validate(name, code)
        if err:
            log(f"  svg '{name}' skipped: {err}")
            continue
        pics[name] = svgmod.load(name, code)
    return pics


# ------------------------------------------------------------------ render

def render_frames(ep, timing, out_path, log=print, stills=None):
    spans = build_spans(ep, timing)
    ctx = {"svgs": load_svgs(ep, log), "episode": ep}
    chunks = build_chunks(ep["lines"], timing)
    total = spans[-1]["end"]
    arr = np.zeros((H, W, 4), np.uint8)
    surf = skia.Surface(arr)
    c = surf.getCanvas()

    def draw(t):
        sp = next((s for s in spans if s["start"] <= t < s["end"]), spans[-1])
        lt = t - sp["start"]
        background(c, t)
        SCENES[sp["type"]](c, sp, lt, ctx)
        if sp["type"] != "outro":
            brand_tag(c)
            draw_subs(c, chunks, t)
        if lt < 0.16 and sp is not spans[0]:  # quick flash on cuts
            c.drawRect(skia.Rect.MakeXYWH(0, 0, W, H), fill("#FFFFFF", 0.18 * (1 - lt / 0.16)))
        if t > total - 0.25:
            c.drawRect(skia.Rect.MakeXYWH(0, 0, W, H), fill(INK, clamp((t - (total - 0.25)) / 0.25)))
        surf.flushAndSubmit()

    if stills:
        for ts in stills:
            draw(float(ts))
            skia.Image.fromarray(arr.copy()).save(f"{out_path}_{float(ts):05.2f}.png")
        return total

    tmp = out_path + ".tmp.mp4"
    cmd = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", f"{W}x{H}", "-r", str(FPS),
           "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", tmp]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    nframes = int(round(total * FPS))
    for n in range(nframes):
        draw(n / FPS)
        proc.stdin.write(arr.tobytes())
    proc.stdin.close()
    if proc.wait() != 0:
        raise RuntimeError("ffmpeg failed while encoding frames")
    os.replace(tmp, out_path)
    return total


def pick_music(seed):
    tracks = sorted(glob.glob(os.path.join(os.path.dirname(__file__), "..", "..", "assets", "music", "*.mp3")))
    if not tracks:
        return None
    h = int(hashlib.sha1(seed.encode()).hexdigest(), 16)
    return tracks[h % len(tracks)]


# Instagram Reels spec: moov atom at the front of the file and no edit lists (audio AAC, 128 kbps)
IG_SAFE = ["-movflags", "+faststart", "-use_editlist", "0"]


def mux(video_path, voice_path, out_path, seed, music_volume=0.10):
    music = pick_music(seed)
    tmp = out_path + ".tmp.mp4"
    if music:
        cmd = ["ffmpeg", "-v", "error", "-y", "-i", video_path, "-i", voice_path, "-stream_loop", "-1", "-i", music,
               "-filter_complex",
               f"[2:a]volume={music_volume}[m];[1:a][m]amix=inputs=2:duration=first:dropout_transition=0,"
               "apad,loudnorm=I=-14:TP=-1.5:LRA=11[a]",
               "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "128k", "-ar", "48000",
               "-shortest", *IG_SAFE, tmp]
    else:
        cmd = ["ffmpeg", "-v", "error", "-y", "-i", video_path, "-i", voice_path, "-filter_complex",
               "[1:a]apad,loudnorm=I=-14:TP=-1.5:LRA=11[a]", "-map", "0:v", "-map", "[a]", "-c:v", "copy",
               "-c:a", "aac", "-b:a", "128k", "-ar", "48000", "-shortest", *IG_SAFE, tmp]
    subprocess.run(cmd, check=True)
    os.replace(tmp, out_path)


def make_preview(final_path, preview_path):
    """Small copy for WhatsApp (must stay under 16 MB)."""
    tmp = preview_path + ".tmp.mp4"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", final_path, "-vf", "scale=720:1280", "-c:v", "libx264",
                    "-preset", "veryfast", "-crf", "30", "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart",
                    tmp], check=True)
    os.replace(tmp, preview_path)


def render_episode(ep_dir, log=print, stills=None):
    ep = json.load(open(os.path.join(ep_dir, "episode.json"), encoding="utf-8"))
    timing = json.load(open(os.path.join(ep_dir, "timing.json"), encoding="utf-8"))
    if stills:
        return render_frames(ep, timing, os.path.join(ep_dir, "still"), log, stills=stills)
    silent = os.path.join(ep_dir, "video_silent.mp4")
    final = os.path.join(ep_dir, "final.mp4")
    log("  rendering frames...")
    total = render_frames(ep, timing, silent, log)
    log("  mixing audio...")
    mux(silent, os.path.join(ep_dir, "narration.wav"), final, ep.get("id", "x"))
    os.remove(silent)
    make_preview(final, os.path.join(ep_dir, "preview.mp4"))
    return total
