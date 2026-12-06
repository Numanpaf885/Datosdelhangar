"""Publish a Reel with the Instagram API (Instagram Login), uploading the file directly (no hosting needed)."""
import os
import subprocess
import time

import requests

from ..config import env


def _base(cfg):
    return f"https://graph.instagram.com/{cfg['publish']['instagram'].get('graph_version', 'v23.0')}"


def refresh_token(log=print):
    """Long-lived tokens last ~60 days; refresh on every run and save it back to the repo secret if possible."""
    tok = env("IG_TOKEN", required=True)
    try:
        r = requests.get("https://graph.instagram.com/refresh_access_token",
                         params={"grant_type": "ig_refresh_token", "access_token": tok}, timeout=30)
        if r.ok and r.json().get("access_token"):
            new = r.json()["access_token"]
            if new != tok and env("GH_PAT") and env("GITHUB_REPOSITORY"):
                e = dict(os.environ, GH_TOKEN=env("GH_PAT"))
                subprocess.run(["gh", "secret", "set", "IG_TOKEN", "--repo", env("GITHUB_REPOSITORY"), "--body", new],
                               env=e, check=False, capture_output=True)
                log("  instagram token refreshed and saved")
            return new
    except requests.RequestException as ex:
        log(f"  instagram token refresh skipped: {ex}")
    return tok


def upload(video_path, ep, cfg, log=print):
    token = refresh_token(log)
    user = env("IG_USER_ID", required=True)
    base = _base(cfg)
    caption = ep.get("captions", {}).get("instagram") or ep.get("title", "")
    r = requests.post(f"{base}/{user}/media", timeout=60, params={"access_token": token}, data={
        "media_type": "REELS", "upload_type": "resumable", "caption": caption[:2200],
        "share_to_feed": str(cfg["publish"]["instagram"].get("share_to_feed", True)).lower()})
    r.raise_for_status()
    container, uri = r.json()["id"], r.json()["uri"]
    size = os.path.getsize(video_path)
    with open(video_path, "rb") as f:
        up = requests.post(uri, data=f, timeout=600, headers={
            "Authorization": f"OAuth {token}", "offset": "0", "file_size": str(size)})
    up.raise_for_status()
    log("  instagram: uploaded, waiting for processing")
    for _ in range(60):
        s = requests.get(f"{base}/{container}", params={"fields": "status_code,status", "access_token": token},
                         timeout=30).json()
        if s.get("status_code") == "FINISHED":
            break
        if s.get("status_code") == "ERROR":
            raise RuntimeError(f"Instagram processing error: {s.get('status')}")
        time.sleep(10)
    else:
        raise RuntimeError("Instagram took too long to process the video")
    pub = requests.post(f"{base}/{user}/media_publish", params={"access_token": token},
                        data={"creation_id": container}, timeout=60)
    pub.raise_for_status()
    mid = pub.json()["id"]
    link = requests.get(f"{base}/{mid}", params={"fields": "permalink", "access_token": token}, timeout=30).json()
    return {"id": mid, "url": link.get("permalink", "")}
