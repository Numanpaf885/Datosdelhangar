"""Scene types. Each draw function gets (canvas, scene, local_time, ctx).

scene["beats"] holds the start time (seconds, local) of every narration line inside the scene,
so elements can appear exactly when the voice mentions them.
"""
import math

import skia

from . import svg as svgmod
from .core import (ACCENT, BAD, H, INK, LINE, MUTED, OK, SAFE_X0, SAFE_X1, TF_BLACK, TF_BOLD, TF_DB, TF_SEMI,
                   TF_XB, TONES, W, WARN, YELLOW, arrow, badge, card, clamp, draw_block, draw_text, ease_back,
                   ease_io, ease_out, fill, lerp, pill, ring, stroke, text_w, wrap)
from .plane import draw_plane, zone_xy

CX = W / 2
MAX_W = SAFE_X1 - SAFE_X0


def beat_time(sc, i):
    beats = sc["beats"]
    if not beats:
        return 0.0
    return beats[min(max(i, 0), len(beats) - 1)]


def reveal_times(sc, n):
    """When should item k (0..n-1) appear?"""
    beats = sc["beats"]
    if n <= len(beats):
        return [beats[k] for k in range(n)]
    dur = max(sc["dur"] - 0.6, 0.5)
    return [dur * k / n for k in range(n)]


def appear(t, t0, d=0.35):
    return clamp((t - t0) / d)


def header(c, text, t, y=372):
    if not text:
        return
    k = ease_out(t / 0.4)
    draw_block(c, text.upper(), CX, y - (1 - k) * 30, MAX_W, 58, LINE, TF_BLACK, max_lines=2, min_size=40, a=k)


def at_of(m, sc):
    """'at' can be a beat index (int) or seconds (float string like '1.5s')."""
    a = m.get("at", 0)
    if isinstance(a, str) and a.endswith("s"):
        return float(a[:-1])
    try:
        return beat_time(sc, int(a))
    except (TypeError, ValueError):
        return 0.0


def place_label(c, text, x, y, r, k, size=38, tone=None):
    """Put a label pill near a point, kept inside the safe area."""
    if k <= 0:
        return
    w = text_w(text, size, TF_XB) + size * 1.2
    ly = y - r - 70 if y - r - 70 > 300 else y + r + 70
    lx = min(max(x, SAFE_X0 + w / 2), SAFE_X1 - w / 2)
    pill(c, text, lx, ly, size, bg=INK, fg=LINE, scale=ease_back(k), border=tone or ACCENT)


# ------------------------------------------------------------------ hook

def hook(c, sc, t, ctx):
    p = sc["params"]
    k = ease_back(t / 0.45)
    c.save()
    c.translate(CX, 430)
    c.scale(0.8 + 0.2 * k, 0.8 + 0.2 * k)
    draw_block(c, p.get("text", ""), 0, 0, MAX_W, 96, LINE, TF_BLACK, max_lines=3, min_size=60, a=clamp(t / 0.25))
    c.restore()
    if p.get("sub"):
        draw_block(c, p["sub"], CX, 1180, MAX_W, 44, MUTED, TF_DB, max_lines=2, min_size=34, a=appear(t, 0.5, 0.4))
    vis = ease_out(appear(t, 0.15, 0.6))
    if p.get("svg") and p["svg"] in ctx["svgs"]:
        size = 620 * (0.92 + 0.08 * vis) * (1 + 0.04 * t / max(sc["dur"], 1))
        to = svgmod.draw(c, ctx["svgs"][p["svg"]], CX, 860 + (1 - vis) * 80, size, alpha=vis)
        for m in p.get("marks", []):
            mx, my = to(m["x"], m["y"])
            if t >= at_of(m, sc):
                ring(c, mx, my, m.get("r", 60) * size / 1000, t, a=vis)
    elif p.get("plane") is not None:
        pz = p["plane"] or {}
        s = 1.45
        x, y = 532, 1010 + (1 - vis) * 80
        draw_plane(c, x, y, s, wicks=pz.get("wicks", False), alpha=vis)
        if pz.get("zone"):
            zx, zy = zone_xy(pz["zone"], x, y, s)
            ring(c, zx, zy, 46, t, a=vis)
    if p.get("badge"):
        badge(c, SAFE_X1 - 60, 700, 56, ease_back(appear(t, 0.6, 0.35)), ACCENT, p["badge"])


# ------------------------------------------------------------------ plane

def plane(c, sc, t, ctx):
    p = sc["params"]
    header(c, p.get("title"), t)
    base_s, bx, by = 1.55, 532, 1040
    zone = p.get("zone")
    zoom = float(p.get("zoom", 1.0) or 1.0)
    k = ease_io(clamp((t - 0.3) / max(sc["dur"] - 0.6, 0.8))) if zoom > 1.0 else 0.0
    kz = lerp(1.0, zoom, k)
    zx0, zy0 = zone_xy(zone, bx, by, base_s) if zone else (CX, 900)
    fx, fy = lerp(CX, zx0, k), lerp(900, zy0, k)  # focus point drifts toward the zone

    def to_screen(px, py):
        return CX + (px - fx) * kz, 900 + (py - fy) * kz

    vis = ease_out(t / 0.5)
    c.save()
    c.translate(CX, 900)
    c.scale(kz, kz)
    c.translate(-fx, -fy)
    draw_plane(c, bx, by + (1 - vis) * 60, base_s, wicks=p.get("wicks", False), alpha=vis)
    c.restore()
    if zone:
        sx, sy = to_screen(zx0, zy0)
        ring(c, sx, sy, 44 * min(kz, 2.0), t, a=clamp((t - 0.35) / 0.3))
        place_label(c, p.get("label", ""), sx, sy, 44 * min(kz, 2.0), appear(t, 0.45)) if p.get("label") else None
    for m in p.get("marks", []):
        t0 = at_of(m, sc)
        if t >= t0:
            mx, my = to_screen(*zone_xy(m.get("zone", "fuselage"), bx, by, base_s))
            ring(c, mx, my, 38 * min(kz, 2.0), t, color=TONES.get(m.get("tone"), ACCENT))
            if m.get("label"):
                place_label(c, m["label"], mx, my, 38 * min(kz, 2.0), appear(t, t0), tone=TONES.get(m.get("tone")))


# ------------------------------------------------------------------ svg illustration

def illustration(c, sc, t, ctx):
    p = sc["params"]
    header(c, p.get("title"), t)
    name = p.get("svg")
    if name not in ctx["svgs"]:
        return hook(c, {"params": {"text": p.get("title", "")}, "dur": sc["dur"], "beats": sc["beats"]}, t, ctx)
    vis = ease_out(t / 0.5)
    z = p.get("zoom") or {}
    zk = ease_io(clamp((t - 0.4) / max(sc["dur"] - 0.8, 0.8)))
    scale = lerp(1.0, float(z.get("scale", 1.06)), zk)
    size = 860 * scale
    # drift so the zoom target moves toward the centre
    tx, ty = float(z.get("x", 500)), float(z.get("y", 500))
    cx = CX - (tx - 500) * (size / 1000) * (scale - 1.0) / max(scale, 1e-6)
    cy = 880 - (ty - 500) * (size / 1000) * (scale - 1.0) / max(scale, 1e-6) + (1 - vis) * 70
    to = svgmod.draw(c, ctx["svgs"][name], cx, cy, size, alpha=vis)
    for a in p.get("arrows", []):
        t0 = at_of(a, sc)
        if t >= t0:
            k = ease_out(appear(t, t0, 0.4))
            (x1, y1), (x2, y2) = to(*a["from"]), to(*a["to"])
            arrow(c, x1, y1, lerp(x1, x2, k), lerp(y1, y2, k), TONES.get(a.get("tone"), ACCENT))
            if a.get("label"):
                place_label(c, a["label"], x1, y1, 10, appear(t, t0 + 0.2), tone=TONES.get(a.get("tone")))
    for m in p.get("marks", []):
        t0 = at_of(m, sc)
        if t >= t0:
            mx, my = to(m["x"], m["y"])
            r = m.get("r", 70) * size / 1000
            ring(c, mx, my, r, t, color=TONES.get(m.get("tone"), ACCENT), a=clamp((t - t0) / 0.25))
            if m.get("label"):
                place_label(c, m["label"], mx, my, r, appear(t, t0 + 0.1), tone=TONES.get(m.get("tone")))


# ------------------------------------------------------------------ steps / rule tables

def _rows(c, sc, t, rows, numbered=True):
    n = len(rows)
    times = reveal_times(sc, n)
    top = 470
    avail = 1230 - top
    row_h = min(170, avail / max(n, 1))
    size = 44 if row_h >= 140 else 38
    active = max([i for i, t0 in enumerate(times) if t >= t0] or [-1])
    for i, row in enumerate(rows):
        if t < times[i]:
            continue
        k = ease_out(appear(t, times[i], 0.35))
        y = top + i * row_h + (1 - k) * 25
        dim = 1.0 if i == active else 0.62
        card(c, SAFE_X0, y, MAX_W, row_h - 18, a=k * (0.95 if i == active else 0.7),
             border=ACCENT if i == active else LINE)
        cy = y + (row_h - 18) / 2
        text = row["text"] if isinstance(row, dict) else str(row)
        tone = row.get("tone") if isinstance(row, dict) else None
        if numbered:
            c.drawCircle(SAFE_X0 + 62, cy, 36, fill(ACCENT if i == active else "#1D4F8C", k))
            draw_text(c, str(i + 1), SAFE_X0 + 62, cy + 15, 42, INK if i == active else LINE, TF_BLACK, a=k)
            tx = SAFE_X0 + 122
        else:
            tx = SAFE_X0 + 36
        right = row.get("right") if isinstance(row, dict) else None
        rw = (text_w(right, 34, TF_XB) + 60) if right else 0
        maxw = SAFE_X1 - tx - 30 - rw
        lines = wrap(text, size, maxw, TF_DB)[:2]
        lh = size * 1.12
        y0 = cy - (len(lines) - 1) * lh / 2 + size * 0.36
        for j, ln in enumerate(lines):
            draw_text(c, ln, tx, y0 + j * lh, size, LINE, TF_DB, align="left", a=k * dim + (1 - dim) * 0.0)
        if right:
            pill(c, right, SAFE_X1 - rw / 2 - 18, cy, 34, bg=TONES.get(tone, ACCENT), fg="#FFFFFF",
                 scale=ease_back(appear(t, times[i] + 0.15)), border="#FFFFFF")


def steps(c, sc, t, ctx):
    header(c, sc["params"].get("title"), t)
    _rows(c, sc, t, sc["params"].get("items", []), numbered=True)


def rule(c, sc, t, ctx):
    p = sc["params"]
    header(c, p.get("title"), t)
    rows = [{"text": r.get("left", ""), "right": r.get("right"), "tone": r.get("tone")} for r in p.get("rows", [])]
    _rows(c, sc, t, rows, numbered=False)


# ------------------------------------------------------------------ number

def number(c, sc, t, ctx):
    p = sc["params"]
    header(c, p.get("title"), t)
    v1 = float(p.get("value", 0))
    v0 = float(p.get("from", 0))
    dec = int(p.get("decimals", 0))
    k = ease_out(clamp((t - 0.2) / 1.3))
    v = lerp(v0, v1, k)
    s = f"{v:,.{dec}f}".replace(",", " ")
    s = (p.get("prefix", "") or "") + s
    unit = p.get("unit", "") or ""
    size = 260
    while text_w(s, size) + text_w(" " + unit, size * 0.32, TF_XB) > MAX_W and size > 90:
        size -= 10
    tw = text_w(s, size)
    uw = text_w(" " + unit, size * 0.32, TF_XB) if unit else 0
    x0 = CX - (tw + uw) / 2
    pop = ease_back(appear(t, 0.0, 0.4))
    c.save()
    c.translate(CX, 880)
    c.scale(0.7 + 0.3 * pop, 0.7 + 0.3 * pop)
    c.translate(-CX, -880)
    draw_text(c, s, x0, 900, size, YELLOW, TF_BLACK, align="left", outline=INK, ow=14)
    if unit:
        draw_text(c, " " + unit, x0 + tw, 900, size * 0.32, LINE, TF_XB, align="left", outline=INK, ow=6)
    c.restore()
    if p.get("label"):
        draw_block(c, p["label"], CX, 1060, MAX_W, 48, MUTED, TF_DB, max_lines=3, min_size=36, a=appear(t, 0.6, 0.4))


# ------------------------------------------------------------------ verdict

def verdict(c, sc, t, ctx):
    p = sc["params"]
    result = (p.get("result") or "").upper()
    tone = TONES.get(p.get("tone")) or (OK if result in ("APTO", "VUELA", "SÍ", "SI") else
                                        BAD if result.startswith("NO") or "TIERRA" in result else WARN)
    if p.get("svg") in ctx["svgs"]:
        svgmod.draw(c, ctx["svgs"][p["svg"]], CX, 860, 760, alpha=0.25)
    k = clamp(t / 0.32)
    sc_k = lerp(1.9, 1.0, ease_out(k))
    shake = math.sin(t * 60) * 6 * max(0.0, 1 - t / 0.5) if k >= 1 else 0
    size = 150
    while text_w(result, size) > MAX_W - 120 and size > 70:
        size -= 8
    tw = text_w(result, size)
    c.save()
    c.translate(CX + shake, 800)
    c.rotate(-6)
    c.scale(sc_k, sc_k)
    r = skia.Rect.MakeXYWH(-tw / 2 - 50, -size * 0.95, tw + 100, size * 1.45)
    c.drawRoundRect(r, 30, 30, fill(INK, 0.85 * k))
    c.drawRoundRect(r, 30, 30, stroke(tone, 14, k))
    draw_text(c, result, 0, size * 0.1, size, tone, TF_BLACK, a=k)
    c.restore()
    if p.get("reason"):
        draw_block(c, p["reason"], CX, 1030, MAX_W, 52, LINE, TF_DB, max_lines=3, min_size=38, a=appear(t, 0.5, 0.4))


# ------------------------------------------------------------------ real case card

def case(c, sc, t, ctx):
    p = sc["params"]
    pill(c, p.get("tag", "CASO REAL"), CX, 400, 40, bg=BAD, fg="#FFFFFF", scale=ease_back(t / 0.35), border="#FFFFFF")
    lines = [(p.get("date", ""), 92, LINE, TF_BLACK), (p.get("place", ""), 58, LINE, TF_XB),
             (p.get("aircraft", ""), 50, MUTED, TF_DB), (p.get("detail", ""), 40, MUTED, TF_SEMI)]
    y = 590
    card(c, SAFE_X0, 500, MAX_W, 600, a=ease_out(t / 0.4))
    for i, (txt, size, colr, tf) in enumerate(lines):
        if not txt:
            continue
        t0 = 0.25 + i * 0.35
        n = int(len(txt) * clamp((t - t0) / 0.6))
        if n <= 0:
            y += size * 1.5
            continue
        h, _ = draw_block(c, txt[:n], CX, y + size * 0.4, MAX_W - 80, size, colr, tf, max_lines=2, min_size=34)
        y += max(h, size * 1.2) + 30
    if p.get("ref"):
        draw_text(c, p["ref"], CX, 1060, 30, MUTED, TF_SEMI, a=appear(t, 1.6, 0.4))


# ------------------------------------------------------------------ comparison

def split(c, sc, t, ctx):
    p = sc["params"]
    header(c, p.get("title"), t)
    w = (MAX_W - 40) / 2
    for i, side in enumerate([p.get("left", {}), p.get("right", {})]):
        t0 = beat_time(sc, i) if len(sc["beats"]) > 1 else i * 0.4
        if t < t0:
            continue
        k = ease_out(appear(t, t0, 0.4))
        x = SAFE_X0 + i * (w + 40)
        tone = TONES.get(side.get("tone"), ACCENT)
        card(c, x, 520 + (1 - k) * 40, w, 640, a=k, border=tone)
        draw_block(c, side.get("title", "").upper(), x + w / 2, 600, w - 40, 50, tone, TF_BLACK, max_lines=2,
                   min_size=34, a=k)
        if side.get("svg") in ctx["svgs"]:
            svgmod.draw(c, ctx["svgs"][side["svg"]], x + w / 2, 820, w - 60, alpha=k)
        if side.get("text"):
            draw_block(c, side["text"], x + w / 2, 1020, w - 50, 38, LINE, TF_DB, max_lines=3, min_size=28, a=k)
    if len(sc["beats"]) > 1 and t >= beat_time(sc, 1):
        pill(c, "VS", CX, 840, 40, bg=INK, fg=YELLOW, scale=ease_back(appear(t, beat_time(sc, 1))))


# ------------------------------------------------------------------ closing question

def question(c, sc, t, ctx):
    p = sc["params"]
    k = ease_back(t / 0.45)
    c.save()
    c.translate(CX, 560)
    c.scale(0.8 + 0.2 * k, 0.8 + 0.2 * k)
    draw_block(c, p.get("text", ""), 0, 0, MAX_W, 84, LINE, TF_BLACK, max_lines=4, min_size=54, a=clamp(t / 0.25))
    c.restore()
    opts = p.get("options") or []
    for i, o in enumerate(opts[:3]):
        pill(c, o, CX, 900 + i * 120, 44, bg=INK, fg=LINE, scale=ease_back(appear(t, 0.4 + 0.2 * i)), border=ACCENT)
    yb = 900 + len(opts[:3]) * 120 + 40
    pill(c, "COMENTA ABAJO", CX, yb, 40, bg=ACCENT, fg=INK, scale=ease_back(appear(t, 0.8)), border="#FFFFFF")
    if t > 1.0:
        bob = math.sin(t * 5) * 10
        arrow(c, CX + 200, yb - 10, CX + 330, yb + 120 + bob, color=ACCENT, w=12, head=34)


# ------------------------------------------------------------------ end card (added automatically)

def outro(c, sc, t, ctx):
    k = ease_back(t / 0.5)
    c.save()
    c.translate(CX, 840)
    c.scale(k, k)
    c.drawCircle(0, -170, 78, fill(ACCENT))
    c.drawCircle(0, -170, 78, stroke("#FFFFFF", 6))
    logo_plane(c, 0, -170, 1.0)
    draw_text(c, "DATOS DEL", 0, 0, 92, LINE, TF_BLACK)
    draw_text(c, "HANGAR", 0, 100, 120, ACCENT, TF_BLACK)
    c.restore()
    pill(c, "SÍGUENOS PARA MÁS", CX, 1130, 40, bg=INK, fg=LINE, scale=ease_back(appear(t, 0.4)), border=ACCENT)


def logo_plane(c, x, y, s):
    """Top view of a small airliner, used as the channel mark."""
    from .core import poly
    c.save()
    c.translate(x, y)
    c.scale(s, s)
    c.rotate(-45)
    ink = fill(INK)
    c.drawRoundRect(skia.Rect.MakeXYWH(-9, -52, 18, 104), 9, 9, ink)
    c.drawPath(poly([(-6, -8), (-50, 14), (-50, 24), (-6, 12), (6, 12), (50, 24), (50, 14), (6, -8)]), ink)
    c.drawPath(poly([(-5, 36), (-22, 48), (-22, 54), (-5, 48), (5, 48), (22, 54), (22, 48), (5, 36)]), ink)
    c.restore()


SCENES = {
    "hook": hook, "plane": plane, "svg": illustration, "illustration": illustration, "steps": steps,
    "rule": rule, "number": number, "verdict": verdict, "case": case, "split": split, "question": question,
    "outro": outro,
}
