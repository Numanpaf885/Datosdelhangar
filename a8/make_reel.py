"""Assemble the A8 reel: retained clip ranges → 1080×1920, captions from the real narration timing,
narration + ambience beds + action-mapped SFX.
Usage (from the repo root): python3 a8/make_reel.py a8/<project>/edl.json out.mp4
The project folder holds the clips named in the EDL plus narration.wav and words.json from the
"A8 media" workflow (release a8-<project>); none of those media files are committed."""
import json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONT = os.path.join(REPO, "b5/assets/fonts/InstrumentSans-Bold.ttf")
SFX = os.path.join(REPO, "b5/assets/sfx")
W, H, FPS = 1080, 1920, 30
RED, INK, WHITE = (224, 58, 43), (30, 28, 26), (255, 255, 255)

# caption groups for a8/ventanilla: (first word index, last word index inclusive, key word index or None)
GROUPS = [(0, 2, None), (3, 4, 4), (5, 7, 7), (8, 10, None), (11, 12, 11), (13, 15, 15), (16, 20, 20),
          (21, 23, 23), (24, 28, 28), (29, 31, 29), (32, 34, 34), (35, 39, 37), (40, 45, 45)]


def run(cmd):
    subprocess.run(cmd, check=True)


def caption_png(words, key, path):
    """One caption: white bold words with a dark outline, the key word on a red box. Centered."""
    font = ImageFont.truetype(FONT, 70)
    img = Image.new("RGBA", (W, 260), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    space = d.textlength(" ", font=font)
    widths = [d.textlength(w, font=font) for w in words]
    # wrap to at most two lines of ≤ 900 px
    lines, cur, cw = [], [], 0
    for i, w in enumerate(widths):
        if cur and cw + space + w > 900:
            lines.append(cur); cur, cw = [], 0
        cw += (space if cur else 0) + w; cur.append(i)
    lines.append(cur)
    y = 20 if len(lines) == 2 else 70
    for ln in lines:
        lw = sum(widths[i] for i in ln) + space * (len(ln) - 1)
        x = (W - lw) / 2
        for i in ln:
            if i == key:
                d.rounded_rectangle([x - 12, y + 4, x + widths[i] + 12, y + 92], 14, fill=RED)
                d.text((x, y), words[i], font=font, fill=WHITE)
            else:
                d.text((x, y), words[i], font=font, fill=WHITE, stroke_width=7, stroke_fill=INK)
            x += widths[i] + space
        y += 100
    img.save(path)


def main(edl_path, out):
    HERE = os.path.dirname(os.path.abspath(edl_path))
    edl = json.load(open(edl_path))
    words = json.load(open(os.path.join(HERE, "words.json")))["words"]
    total = edl["duration"]
    work = os.path.join(HERE, "work"); os.makedirs(work, exist_ok=True)

    # 1) picture: each shot trimmed, scaled, no source audio
    parts = []
    for i, s in enumerate(edl["shots"]):
        p = os.path.join(work, f"shot{i}.mp4")
        dur = s["out"] - s["in"]
        run(["ffmpeg", "-v", "error", "-y", "-ss", f"{s['in']:.3f}", "-i", os.path.join(HERE, s["src"]), "-t", f"{dur:.3f}",
             "-vf", f"scale={W}:{H}:flags=lanczos,fps={FPS},setsar=1", "-an", "-c:v", "libx264", "-preset", "veryfast",
             "-crf", "16", "-pix_fmt", "yuv420p", p])
        parts.append(p)
    lst = os.path.join(work, "list.txt")
    open(lst, "w").write("".join(f"file '{p}'\n" for p in parts))
    pic = os.path.join(work, "picture.mp4")
    run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", pic])

    # 2) captions as timed overlays
    caps = []
    for gi, (a, b, k) in enumerate(GROUPS):
        ws = [w["text"] for w in words[a:b + 1]]
        start = words[a]["start"]
        end = words[GROUPS[gi + 1][0]]["start"] if gi + 1 < len(GROUPS) else total - .1
        png = os.path.join(work, f"cap{gi}.png")
        caption_png(ws, (k - a) if k is not None else None, png)
        caps.append((png, start, end))
    inputs = ["-i", pic]
    for png, _, _ in caps:
        inputs += ["-i", png]
    chain, last = [], "0:v"
    for j, (_, s, e) in enumerate(caps):
        nxt = f"v{j}"
        chain.append(f"[{last}][{j + 1}:v]overlay=0:1240:enable='between(t,{s:.3f},{e:.3f})'[{nxt}]")
        last = nxt

    # 3) audio: narration + beds + sfx
    a_in = ["-i", os.path.join(HERE, "narration.wav")]
    n = 1 + len(caps)  # index of narration input
    sfx_inputs, amix = [], [f"[{n}:a]volume=1.0[nar]"]
    labels = ["[nar]"]
    idx = n + 1
    for bed in edl["beds"]:
        if bed["kind"] == "cabin":
            src = ["-f", "lavfi", "-t", f"{bed['end'] - bed['start'] + .6:.3f}", "-i", "anoisesrc=color=brown:amplitude=0.6:sample_rate=48000"]
            filt = "lowpass=f=320,highpass=f=40,volume=0.18"
        else:
            src = ["-stream_loop", "-1", "-t", f"{bed['end'] - bed['start'] + .6:.3f}", "-i", os.path.join(SFX, "air-long.wav")]
            filt = "highpass=f=120,volume=0.55"
        sfx_inputs += src
        d = bed["end"] - bed["start"]
        amix.append(f"[{idx}:a]aformat=sample_rates=48000:channel_layouts=mono,{filt},afade=t=in:d=0.25,afade=t=out:st={max(0, d - .05):.3f}:d=0.35,adelay={int(bed['start'] * 1000)}[b{idx}]")
        labels.append(f"[b{idx}]"); idx += 1
    for fx in edl["sfx"]:
        sfx_inputs += ["-i", os.path.join(SFX, fx["sound"] + ".wav")]
        amix.append(f"[{idx}:a]aformat=sample_rates=48000:channel_layouts=mono,volume={10 ** (fx.get('gain', -12) / 20):.3f},adelay={int(fx['t'] * 1000)}[s{idx}]")
        labels.append(f"[s{idx}]"); idx += 1
    amix.append("".join(labels) + f"amix=inputs={len(labels)}:normalize=0:duration=longest,atrim=0:{total:.3f},volume=1.5,alimiter=limit=0.79:level=disabled[aout]")

    fc = ";".join(chain + amix)
    run(["ffmpeg", "-v", "error", "-y", *inputs, *a_in, *sfx_inputs, "-filter_complex", fc,
         "-map", f"[{last}]", "-map", "[aout]", "-t", f"{total:.3f}", "-c:v", "libx264", "-preset", "veryfast", "-crf", "18",
         "-pix_fmt", "yuv420p", "-r", str(FPS), "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", out])
    print("wrote", out)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
