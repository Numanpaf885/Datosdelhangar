import copy
import os

import yaml

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EPISODES = os.path.join(ROOT, "episodes")
DEFAULT_CHANNEL = "es"


def load():
    with open(os.path.join(ROOT, "config.yaml"), encoding="utf-8") as f:
        return yaml.safe_load(f)


def env(name, default=None, required=False):
    v = os.environ.get(name) or default  # GitHub passes an unset secret as an empty string
    if required and not v:
        raise SystemExit(f"Missing secret/environment variable: {name}")
    return v


# ------------------------------------------------------------------ channels
# config.yaml → channels: one entry per channel. "es" (Datos del Hangar) uses the top-level settings as they
# are; another channel lists only what differs (voice, publishing, follow line…), merged over the top level.

def _merge(base, over):
    out = copy.deepcopy(base)
    for k, v in (over or {}).items():
        out[k] = _merge(out[k], v) if isinstance(v, dict) and isinstance(out.get(k), dict) else copy.deepcopy(v)
    return out


def channel_ids(cfg):
    return list((cfg.get("channels") or {DEFAULT_CHANNEL: {}}).keys())


def channel(cfg, ch=None):
    """The whole config as seen by one channel: its overrides merged over the top level, plus cfg['channel']."""
    ch = ch or DEFAULT_CHANNEL
    chans = cfg.get("channels") or {DEFAULT_CHANNEL: {}}
    if ch not in chans:
        raise SystemExit(f"unknown channel '{ch}' (config.yaml → channels has: {', '.join(chans)})")
    own = copy.deepcopy(chans[ch] or {})
    over = {k: own.pop(k) for k in ("voice", "publish", "video") if k in own}
    out = _merge(cfg, over)
    out["channel"] = _merge(cfg.get("channel", {}), own)
    out["channel"]["id"] = ch
    out["channel"].setdefault("secrets_suffix", "" if ch == DEFAULT_CHANNEL else "_" + ch.upper())
    return out


def voice_language(vcfg):
    """Language of a voice config: explicit `language`, else the Azure voice locale (ur-PK-AsadNeural → ur)."""
    if vcfg.get("language"):
        return vcfg["language"]
    eng = vcfg.get("engine", "azure")
    sub = vcfg.get(eng)
    name = sub.get("voice", "") if isinstance(sub, dict) else ""
    return name.split("-")[0].lower() if eng == "azure" and "-" in name else "es"


def ep_channel(ep):
    return (ep or {}).get("channel") or DEFAULT_CHANNEL


def secret(name, cfg, required=False, shared=False):
    """A channel's secret: NAME + the channel's suffix (e.g. YT_REFRESH_TOKEN_UR).
    shared=True: fall back to the plain NAME (the same app / client / token can serve both channels).
    Never falls back for account-specific secrets, so a video can't go out on the wrong channel."""
    suffix = (cfg.get("channel") or {}).get("secrets_suffix", "")
    v = os.environ.get(name + suffix) or (os.environ.get(name) if shared and suffix else None)
    if required and not v:
        raise SystemExit(f"Missing secret: {name if shared else name + suffix}")
    return v


_NEEDS = {"youtube": [("YT_CLIENT_ID", True), ("YT_CLIENT_SECRET", True), ("YT_REFRESH_TOKEN", False)],
          "instagram": [("IG_TOKEN", True), ("IG_USER_ID", False)]}


def missing_secrets(cfg):
    """Secret names a channel still needs (only for the platforms it has switched on)."""
    suffix = (cfg.get("channel") or {}).get("secrets_suffix", "")
    out = []
    for platform, need in _NEEDS.items():
        if cfg["publish"].get(platform, {}).get("enabled"):
            out += [(n if shared else n + suffix) for n, shared in need if not secret(n, cfg, shared=shared)]
    return out


def ready_platforms(cfg):
    """Switched-on platforms whose secrets are all there. Empty = the channel can't publish anywhere yet."""
    return [p for p, need in _NEEDS.items() if cfg["publish"].get(p, {}).get("enabled")
            and all(secret(n, cfg, shared=shared) for n, shared in need)]
