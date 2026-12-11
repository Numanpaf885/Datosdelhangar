"""Upload a Short with the YouTube Data API (OAuth refresh token of the channel owner)."""
from ..config import secret, voice_language


def _service(cfg):
    """Login of the channel's own account: YT_REFRESH_TOKEN (+ suffix, e.g. _UR). The OAuth client
    (YT_CLIENT_ID / YT_CLIENT_SECRET) can be shared by both channels: one Google Cloud project."""
    from google.oauth2.credentials import Credentials
    from googleapiclient.discovery import build
    creds = Credentials(None, refresh_token=secret("YT_REFRESH_TOKEN", cfg, required=True),
                        client_id=secret("YT_CLIENT_ID", cfg, required=True, shared=True),
                        client_secret=secret("YT_CLIENT_SECRET", cfg, required=True, shared=True),
                        token_uri="https://oauth2.googleapis.com/token",
                        scopes=["https://www.googleapis.com/auth/youtube.upload"])
    return build("youtube", "v3", credentials=creds, cache_discovery=False)


def upload(video_path, ep, cfg, log=print):
    from googleapiclient.http import MediaFileUpload
    yc = cfg["publish"]["youtube"]
    cap = ep.get("captions", {})
    tags = [h.lstrip("#") for h in cap.get("hashtags", [])]
    ch = cfg.get("channel") or {}
    title = (cap.get("youtube_title") or ep.get("title") or ch.get("name") or "Datos del Hangar")[:100]
    lang = ch.get("language", "es")                       # titles and description (Roman Urdu → ur)
    audio = voice_language(cfg.get("voice") or {}) if lang != "es" else "es"   # what the voice speaks (ur / hi)
    desc = (cap.get("description", "") + "\n\n" + " ".join(cap.get("hashtags", []))).strip()[:4900]
    body = {
        "snippet": {"title": title, "description": desc, "tags": tags, "categoryId": yc.get("category_id", "27"),
                    "defaultLanguage": lang, "defaultAudioLanguage": audio},
        "status": {"privacyStatus": yc.get("privacy", "private"), "selfDeclaredMadeForKids": False,
                   "containsSyntheticMedia": bool(yc.get("synthetic_media", False))},
    }
    req = _service(cfg).videos().insert(part="snippet,status", body=body,
                                      media_body=MediaFileUpload(video_path, mimetype="video/mp4", resumable=True,
                                                                 chunksize=8 * 1024 * 1024))
    resp = None
    while resp is None:
        status, resp = req.next_chunk()
        if status:
            log(f"  youtube upload {int(status.progress() * 100)}%")
    vid = resp["id"]
    return {"id": vid, "url": f"https://youtube.com/shorts/{vid}", "privacy": body["status"]["privacyStatus"]}
