"""Drawing helpers shared by every scene: palette, fonts, easing, text, shapes."""
import math
import os

import skia

W, H, FPS = 1080, 1920, 30
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
FONT_DIR = os.path.join(ROOT, "assets", "fonts")

# Safe area for Shorts / Reels / TikTok (platform buttons sit outside it)
SAFE_X0, SAFE_X1 = 70, 950
SAFE_Y0, SAFE_Y1 = 260, 1520
SUB_Y = 1330  # subtitle baseline

# "Blueprint" brand palette
BG_TOP = "#0A2342"
BG_BOTTOM = "#123A6B"
GRID = "#2E6AB0"
LINE = "#E6F1FF"
MUTED = "#9DBEE3"
ACCENT = "#FF8C1A"   # safety orange
YELLOW = "#FFD23F"
OK = "#22C55E"
BAD = "#EF4444"
WARN = "#F59E0B"
INK = "#06172E"
TONES = {"ok": OK, "bad": BAD, "warn": WARN, "info": "#38BDF8", "accent": ACCENT}


def _tf(name):
    return skia.Typeface.MakeFromFile(os.path.join(FONT_DIR, name))


TF_BLACK = _tf("InterDisplay-Black.otf")
TF_XB = _tf("InterDisplay-ExtraBold.otf")
TF_DB = _tf("InterDisplay-Bold.otf")
TF_BOLD = _tf("Inter-Bold.otf")
TF_SEMI = _tf("Inter-SemiBold.otf")


def col(h, a=1.0):
    h = h.lstrip("#")
    a = max(0.0, min(1.0, a))
    return skia.ColorSetARGB(int(a * 255), int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))


def fill(h, a=1.0):
    return skia.Paint(AntiAlias=True, Color=col(h, a))


def stroke(h, w, a=1.0):
    return skia.Paint(AntiAlias=True, Color=col(h, a), Style=skia.Paint.kStroke_Style, StrokeWidth=w,
                      StrokeCap=skia.Paint.kRound_Cap, StrokeJoin=skia.Paint.kRound_Join)


def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def ease_out(x):
    x = clamp(x)
    return 1 - (1 - x) ** 3


def ease_io(x):
    x = clamp(x)
    return x * x * (3 - 2 * x)


def ease_back(x):
    x = clamp(x)
    c1 = 1.70158
    c3 = c1 + 1
    return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2


def lerp(a, b, t):
    return a + (b - a) * t


def font(tf, size):
    f = skia.Font(tf, size)
    f.setSubpixel(True)
    return f


def text_w(s, size, tf=TF_BLACK):
    return font(tf, size).measureText(s)


def draw_text(c, s, x, y, size, color=LINE, tf=TF_BLACK, align="center", outline=None, ow=0.0, a=1.0):
    f = font(tf, size)
    w = f.measureText(s)
    x0 = x - w / 2 if align == "center" else (x - w if align == "right" else x)
    if outline:
        c.drawString(s, x0, y, f, stroke(outline, ow, a))
    c.drawString(s, x0, y, f, fill(color, a))
    return w


def wrap(s, size, max_w, tf=TF_BLACK):
    """Greedy word wrap -> list of lines."""
    words, lines, cur = s.split(), [], ""
    for wd in words:
        trial = (cur + " " + wd).strip()
        if text_w(trial, size, tf) <= max_w or not cur:
            cur = trial
        else:
            lines.append(cur)
            cur = wd
    if cur:
        lines.append(cur)
    return lines


def fit_lines(s, max_w, max_lines, size, min_size, tf=TF_BLACK):
    """Shrink the font until the text fits in max_lines."""
    while size > min_size:
        lines = wrap(s, size, max_w, tf)
        if len(lines) <= max_lines:
            return lines, size
        size -= 4
    return wrap(s, min_size, max_w, tf), min_size


def draw_block(c, s, x, y, max_w, size, color=LINE, tf=TF_BLACK, max_lines=3, min_size=40, align="center",
               line_h=1.12, a=1.0, outline=None, ow=0.0):
    lines, size = fit_lines(s, max_w, max_lines, size, min_size, tf)
    for i, ln in enumerate(lines):
        draw_text(c, ln, x, y + i * size * line_h, size, color, tf, align, outline, ow, a)
    return len(lines) * size * line_h, size


def poly(pts, close=True):
    p = skia.Path()
    p.moveTo(*pts[0])
    for q in pts[1:]:
        p.lineTo(*q)
    if close:
        p.close()
    return p


def pill(c, s, cx, cy, size=44, bg=INK, fg=LINE, scale=1.0, a=1.0, tf=TF_XB, border=None):
    if scale <= 0.01 or a <= 0.01:
        return 0
    c.save()
    c.translate(cx, cy)
    c.scale(scale, scale)
    w = text_w(s, size, tf) + size * 1.2
    h = size * 1.8
    r = skia.Rect.MakeXYWH(-w / 2, -h / 2, w, h)
    c.drawRoundRect(r, h / 2, h / 2, fill(bg, 0.94 * a))
    c.drawRoundRect(r, h / 2, h / 2, stroke(border or LINE, 3.5, 0.55 * a))
    draw_text(c, s, 0, size * 0.36, size, fg, tf=tf, a=a)
    c.restore()
    return w


def arrow(c, x1, y1, x2, y2, color=ACCENT, w=14, head=40, a=1.0):
    ang = math.atan2(y2 - y1, x2 - x1)
    bx = x2 - math.cos(ang) * head * 0.8
    by = y2 - math.sin(ang) * head * 0.8
    c.drawLine(x1, y1, bx, by, stroke(INK, w + 8, 0.45 * a))
    c.drawLine(x1, y1, bx, by, stroke(color, w, a))
    p = poly([(x2, y2),
              (x2 - math.cos(ang - 0.5) * head, y2 - math.sin(ang - 0.5) * head),
              (x2 - math.cos(ang + 0.5) * head, y2 - math.sin(ang + 0.5) * head)])
    c.drawPath(p, fill(color, a))


def badge(c, cx, cy, r, scale, color=OK, kind="check"):
    if scale <= 0.01:
        return
    c.save()
    c.translate(cx, cy)
    c.scale(scale, scale)
    c.drawCircle(0, 0, r, fill(color))
    c.drawCircle(0, 0, r, stroke("#FFFFFF", r * 0.1))
    if kind == "check":
        p = skia.Path()
        p.moveTo(-r * 0.45, 0)
        p.lineTo(-r * 0.12, r * 0.33)
        p.lineTo(r * 0.48, -r * 0.35)
        c.drawPath(p, stroke("#FFFFFF", r * 0.22))
    elif kind == "x":
        d = r * 0.38
        c.drawLine(-d, -d, d, d, stroke("#FFFFFF", r * 0.22))
        c.drawLine(-d, d, d, -d, stroke("#FFFFFF", r * 0.22))
    else:  # "!" / "?"
        draw_text(c, kind, 0, r * 0.42, r * 1.25, "#FFFFFF", tf=TF_BLACK)
    c.restore()


def ring(c, x, y, r, t, color=ACCENT, a=1.0):
    """Pulsing highlight ring."""
    pulse = 0.5 + 0.5 * math.sin(t * 6.0)
    c.drawCircle(x, y, r, stroke(color, 9, a))
    c.drawCircle(x, y, r + 14 + 16 * pulse, stroke(color, 5, a * (0.55 - 0.4 * pulse)))


def card(c, x, y, w, h, a=1.0, color=INK, border=LINE, radius=34):
    r = skia.Rect.MakeXYWH(x, y, w, h)
    c.drawRoundRect(r, radius, radius, fill(color, 0.9 * a))
    c.drawRoundRect(r, radius, radius, stroke(border, 3.5, 0.35 * a))


def background(c, t, drift=1.0):
    """Animated blueprint background: gradient, grid, soft vignette."""
    p = skia.Paint(AntiAlias=True)
    p.setShader(skia.GradientShader.MakeLinear([skia.Point(0, 0), skia.Point(0, H)], [col(BG_TOP), col(BG_BOTTOM)]))
    c.drawRect(skia.Rect.MakeXYWH(0, 0, W, H), p)
    off = (t * 12 * drift) % 60
    minor = stroke(GRID, 1.5, 0.22)
    major = stroke(GRID, 2.5, 0.38)
    for i in range(-1, W // 60 + 2):
        x = i * 60 + off
        c.drawLine(x, 0, x, H, major if (i % 5 == 0) else minor)
    for j in range(-1, H // 60 + 2):
        y = j * 60 + off
        c.drawLine(0, y, W, y, major if (j % 5 == 0) else minor)
    v = skia.Paint(AntiAlias=True)
    v.setShader(skia.GradientShader.MakeRadial(skia.Point(W / 2, H * 0.45), H * 0.75,
                                               [col("#000000", 0.0), col("#000000", 0.45)]))
    c.drawRect(skia.Rect.MakeXYWH(0, 0, W, H), v)


def brand_tag(c, a=1.0):
    """Small channel tag inside the safe area."""
    x, y = SAFE_X0, 205
    c.drawRoundRect(skia.Rect.MakeXYWH(x, y - 34, 330, 50), 25, 25, fill(INK, 0.75 * a))
    c.drawCircle(x + 28, y - 9, 9, fill(ACCENT, a))
    draw_text(c, "DATOS DEL HANGAR", x + 48, y + 1, 26, LINE, tf=TF_XB, align="left", a=a)
