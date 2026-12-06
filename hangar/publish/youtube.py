"""Upload a Short with the YouTube Data API (OAuth refresh token of the channel owner)."""
from ..config import env


def _service():
    from google.oauth2.credentials import Credentials
    from googleapiclient.discovery import build
    creds = Credentials(None, refresh_token=env("YT_REFRESH_TOKEN", required=True),
                        client_id=env("YT_CLIENT_ID", required=True),
                        client_secret=env("YT_CLIENT_SECRET", required=True),
                        token_uri="https://oauth2.googleapis.com/token",
                        scopes=["https://www.googleapis.com/auth/youtube.upload"])
    return build("youtube", "v3", credentials=creds, cache_discovery=False)


def upload(video_path, ep, cfg, log=print):
    from googleapiclient.http import MediaFileUpload
    yc = cfg["publish"]["youtube"]
    cap = ep.get("captions", {})
    tags = [h.lstrip("#") for h in cap.get("hashtags", [])]
    title = (cap.get("youtube_title") or ep.get("title") or "Datos del Hangar")[:100]
    desc = (cap.get("description", "") + "\n\n" + " ".join(cap.get("hashtags", []))).strip()[:4900]
    body = {
        "snippet": {"title": title, "description": desc, "tags": tags, "categoryId": yc.get("category_id", "27"),
                    "defaultLanguage": "es", "defaultAudioLanguage": "es"},
        "status": {"privacyStatus": yc.get("privacy", "private"), "selfDeclaredMadeForKids": False,
                   "containsSyntheticMedia": bool(yc.get("synthetic_media", False))},
    }
    req = _service().videos().insert(part="snippet,status", body=body,
                                      media_body=MediaFileUpload(video_path, mimetype="video/mp4", resumable=True,
                                                                 chunksize=8 * 1024 * 1024))
    resp = None
    while resp is None:
        status, resp = req.next_chunk()
        if status:
            log(f"  youtube upload {int(status.progress() * 100)}%")
    vid = resp["id"]
    return {"id": vid, "url": f"https://youtube.com/shorts/{vid}", "privacy": body["status"]["privacyStatus"]}
