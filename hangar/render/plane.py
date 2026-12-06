"""Generic airliner, side view, drawn as a blueprint (no real type or livery).

Model units: fuselage centred on (0, 0), about 580 units long, nose to the right.
The contact point of the main wheels is the drawing origin passed to draw_plane().
"""
import skia

from .core import ACCENT, LINE, MUTED, fill, poly, stroke

OFFSET = (20, -83)  # fuselage centre relative to main-wheel contact point

# Named zones in model units (used for highlights and arrows)
ZONES = {
    "nose": (262, 6), "radome": (262, 6), "cockpit": (238, -16), "pitot": (228, 10),
    "static_port": (186, 8), "window": (40, -15), "windows": (40, -15), "door": (200, -4),
    "fuselage": (0, 0), "belly": (-20, 30), "wing": (-40, 34), "wingtip": (-125, 48),
    "trailing_edge": (-110, 46), "engine": (55, 52), "fan": (98, 52), "pylon": (48, 30),
    "main_gear": (-20, 70), "tire": (-20, 70), "brakes": (-20, 70), "nose_gear": (205, 72),
    "tail": (-262, -100), "fin": (-262, -100), "rudder": (-288, -95), "stabilizer": (-275, -24),
    "elevator": (-292, -27), "apu": (-268, -22), "tail_cone": (-268, -22),
    "cargo_door": (120, 18), "antenna": (60, -38),
}


def _fuselage():
    p = skia.Path()
    p.moveTo(-190, -34)
    p.lineTo(185, -34)
    p.cubicTo(235, -34, 268, -12, 270, 8)
    p.cubicTo(270, 24, 250, 34, 215, 34)
    p.lineTo(-140, 34)
    p.cubicTo(-190, 34, -235, 20, -272, -20)
    p.lineTo(-272, -28)
    p.cubicTo(-260, -34, -220, -34, -190, -34)
    p.close()
    return p


FUS = _fuselage()
BODY = "#163E70"


def zone_xy(name, x, y, s):
    fx, fy = ZONES.get(name, ZONES["fuselage"])
    return x + s * (fx + OFFSET[0]), y + s * (fy + OFFSET[1])


def draw_plane(c, x, y, s=1.0, pitch=0.0, wicks=False, alpha=1.0, gear=True, dim=None):
    """dim: optional set of part names to draw faded (focus effect)."""
    c.save()
    c.translate(x, y)
    c.rotate(-pitch)
    c.scale(s, s)
    c.translate(*OFFSET)
    o = stroke(LINE, 3.2 / s ** 0.3, alpha)
    thin = stroke(MUTED, 2.0 / s ** 0.3, 0.8 * alpha)
    if gear:
        for gx, top, wr, wy in [(-20, 30, 13, 70), (205, 30, 10, 72)]:
            c.drawRect(skia.Rect.MakeXYWH(gx - 3.5, top, 7, wy - top), fill(LINE, 0.85 * alpha))
            c.drawCircle(gx, wy, wr, fill("#0B2A52", alpha))
            c.drawCircle(gx, wy, wr, o)
            c.drawCircle(gx, wy, wr * 0.38, stroke(MUTED, 2, alpha))
    fin = poly([(-168, -30), (-258, -152), (-300, -152), (-276, -30)])
    c.drawPath(fin, fill(BODY, 0.95 * alpha))
    c.drawPath(fin, o)
    c.drawLine(-262, -48, -290, -148, thin)  # rudder hinge line
    c.drawPath(FUS, fill(BODY, 0.95 * alpha))
    c.save()
    c.clipPath(FUS, doAntiAlias=True)
    c.drawLine(-300, 4, 300, 4, stroke(ACCENT, 3.5, 0.9 * alpha))  # cheat line
    c.restore()
    c.drawPath(FUS, o)
    for wx in range(-176, 180, 17):
        c.drawRoundRect(skia.Rect.MakeXYWH(wx, -21, 8, 10), 3, 3, stroke(LINE, 1.6, 0.9 * alpha))
    c.drawPath(poly([(224, -24), (250, -19), (258, -8), (228, -10)]), stroke(LINE, 2.2, alpha))
    c.drawRoundRect(skia.Rect.MakeXYWH(194, -26, 15, 44), 4, 4, thin)
    c.drawRoundRect(skia.Rect.MakeXYWH(-205, -26, 13, 40), 4, 4, thin)
    st = poly([(-218, -12), (-294, -32), (-304, -24), (-232, -2)])
    c.drawPath(st, fill(BODY, alpha))
    c.drawPath(st, o)
    wing = poly([(55, 20), (-75, 20), (-140, 48), (-98, 50)])
    c.drawPath(wing, fill("#1D4F8C", alpha))
    c.drawPath(wing, o)
    c.drawRect(skia.Rect.MakeXYWH(30, 24, 36, 12), fill(BODY, alpha))
    c.drawRect(skia.Rect.MakeXYWH(30, 24, 36, 12), thin)
    eng = skia.Rect.MakeXYWH(6, 36, 94, 32)
    c.drawRoundRect(eng, 16, 16, fill(BODY, alpha))
    c.drawRoundRect(eng, 16, 16, o)
    c.drawOval(skia.Rect.MakeXYWH(88, 38, 12, 28), stroke(LINE, 2.4, alpha))
    c.drawLine(20, 52, 80, 52, thin)
    if wicks:
        wk = stroke(ACCENT, 3.0, alpha)
        for (ax, ay) in [(-276, -150), (-283, -120), (-290, -90), (-304, -24), (-140, 48), (-122, 49)]:
            c.drawLine(ax, ay, ax - 13, ay + 3, wk)
    c.restore()
