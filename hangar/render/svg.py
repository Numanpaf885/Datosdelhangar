"""Illustrations written by Claude as SVG (viewBox 0 0 1000 1000, no text), drawn with skia."""
import re

import skia

VIEW = 1000.0
_cache = {}

ALLOWED_TAGS = {"svg", "g", "path", "rect", "circle", "ellipse", "line", "polyline", "polygon", "defs",
                "linearGradient", "radialGradient", "stop", "title", "desc"}


def sanitize(svg):
    """Keep SVGs simple and safe: no scripts, no external refs, no text."""
    svg = re.sub(r"<\s*(script|foreignObject|image|text|tspan|style)\b.*?<\s*/\s*\1\s*>", "", svg, flags=re.S | re.I)
    svg = re.sub(r"<\s*(script|image|text|use)\b[^>]*/\s*>", "", svg, flags=re.I)
    svg = re.sub(r"\son\w+\s*=\s*\"[^\"]*\"", "", svg, flags=re.I)
    svg = re.sub(r"(xlink:)?href\s*=\s*\"(?!#)[^\"]*\"", "", svg, flags=re.I)
    if "xmlns=" not in svg:
        svg = svg.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"', 1)
    return svg


def load(name, svg):
    if name in _cache:
        return _cache[name]
    data = sanitize(svg).encode("utf-8")
    dom = skia.SVGDOM.MakeFromStream(skia.MemoryStream(data))
    if dom is None:
        raise ValueError(f"SVG '{name}' could not be parsed")
    # Render once into a picture for speed
    rec = skia.PictureRecorder()
    cv = rec.beginRecording(skia.Rect.MakeWH(VIEW, VIEW))
    dom.setContainerSize(skia.Size(VIEW, VIEW))
    dom.render(cv)
    pic = _Pic(rec.finishRecordingAsPicture())
    pic.crop = _content_box(pic.pic)
    _cache[name] = pic
    return pic


class _Pic:
    def __init__(self, pic):
        self.pic, self.crop = pic, (0.0, 0.0, VIEW, VIEW)


def _content_box(pic, res=250, margin=0.04):
    """Bounding box of the visible drawing, in SVG units (so small drawings fill the frame)."""
    import numpy as np
    surf = skia.Surface(res, res)
    cv = surf.getCanvas()
    cv.clear(skia.ColorTRANSPARENT)
    cv.scale(res / VIEW, res / VIEW)
    cv.drawPicture(pic)
    a = surf.makeImageSnapshot().toarray()[..., 3]
    ys, xs = np.nonzero(a > 8)
    if len(xs) == 0:
        return (0.0, 0.0, VIEW, VIEW)
    k = VIEW / res
    x0, x1, y0, y1 = xs.min() * k, (xs.max() + 1) * k, ys.min() * k, (ys.max() + 1) * k
    m = margin * max(x1 - x0, y1 - y0)
    return (max(0.0, x0 - m), max(0.0, y0 - m), min(VIEW, x1 + m), min(VIEW, y1 + m))


def validate(name, svg):
    """Return None if the SVG renders and has visible content, else an error string."""
    try:
        pic = load("__check__" + name, svg)
        surf = skia.Surface(200, 200)
        cv = surf.getCanvas()
        cv.clear(skia.ColorTRANSPARENT)
        cv.scale(0.2, 0.2)
        cv.drawPicture(pic.pic)
        arr = surf.makeImageSnapshot().toarray()
        if arr[..., 3].max() == 0:
            return "renders empty"
        return None
    except Exception as e:  # noqa: BLE001
        return str(e)
    finally:
        _cache.pop("__check__" + name, None)


def draw(c, pic, cx, cy, size, alpha=1.0, fit=True):
    """Draw the illustration centred at (cx, cy) inside a size x size box. Returns mapper svg->screen."""
    x0c, y0c, x1c, y1c = pic.crop if fit else (0.0, 0.0, VIEW, VIEW)
    cw, ch = x1c - x0c, y1c - y0c
    s = size / max(cw, ch)
    ox = cx - (x0c + cw / 2) * s
    oy = cy - (y0c + ch / 2) * s
    bounds = skia.Rect.MakeXYWH(cx - size / 2 - 20, cy - size / 2 - 20, size + 40, size + 40)
    if alpha < 0.999:
        c.saveLayerAlpha(bounds, int(255 * max(0.0, alpha)))
    else:
        c.save()
    c.translate(ox, oy)
    c.scale(s, s)
    c.drawPicture(pic.pic)
    c.restore()
    return lambda px, py: (ox + px * s, oy + py * s)
