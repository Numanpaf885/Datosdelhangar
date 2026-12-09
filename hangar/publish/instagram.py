"""Publish a Reel with the Instagram API with Facebook Login (graph.facebook.com).

IG_TOKEN is a non-expiring System-User token (starts with EAA) and IG_USER_ID is the Instagram
professional account id (run Actions -> Check keys to find it). The video file is uploaded directly
with a resumable upload session on rupload.facebook.com, so no public hosting is needed.
"""
import os
import shutil
import subprocess
import time

import requests

from ..config import env


def _ffmpeg():
    exe = shutil.which("ffmpeg")
    if exe:
        return exe
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:  # noqa: BLE001
        return None


def instagram_ready(video_path, log=print):
    """Copy that meets Meta's Reels container spec: moov atom at the front, no edit lists, AAC at 128 kbps.
    The picture is copied as is; only the audio track is re-encoded. Falls back to the original file."""
    exe = _ffmpeg()
    if not exe:
        log("  instagram: ffmpeg not found, uploading the file as it is")
        return video_path
    out = os.path.splitext(video_path)[0] + ".ig.mp4"
    r = subprocess.run([exe, "-v", "error", "-y", "-i", video_path, "-map", "0:v:0", "-map", "0:a:0?",
                        "-c:v", "copy", "-c:a", "aac", "-b:a", "128k", "-ar", "48000",
                        "-movflags", "+faststart", "-use_editlist", "0", out], capture_output=True, text=True)
    if r.returncode != 0 or not os.path.exists(out):
        log(f"  instagram: remux failed ({r.stderr.strip()[:200]}), uploading the file as it is")
        return video_path
    return out


def _base(cfg):
    return f"https://graph.facebook.com/{cfg['publish']['instagram'].get('graph_version', 'v23.0')}"


def _check(r, what):
    if not r.ok:
        try:
            msg = r.json().get("error", {}).get("message", r.text[:300])
        except ValueError:
            msg = r.text[:300]
        raise RuntimeError(f"Instagram {what} failed ({r.status_code}): {msg}")
    return r.json()


def upload(video_path, ep, cfg, log=print):
    token = env("IG_TOKEN", required=True)      # System-User tokens don't expire: nothing to refresh
    user = env("IG_USER_ID", required=True)
    base = _base(cfg)
    auth = {"Authorization": f"Bearer {token}"}
    caption = ep.get("captions", {}).get("instagram") or ep.get("title", "")

    # 1. resumable upload session -> container id + rupload.facebook.com uri
    j = _check(requests.post(f"{base}/{user}/media", headers=auth, timeout=60, data={
        "media_type": "REELS", "upload_type": "resumable", "caption": caption[:2200],
        "share_to_feed": str(cfg["publish"]["instagram"].get("share_to_feed", True)).lower()}), "container")
    container = j["id"]
    uri = j.get("uri") or f"https://rupload.facebook.com/ig-api-upload/{base.rsplit('/', 1)[-1]}/{container}"

    # 2. send the bytes (an Instagram-ready copy: the rendered file has its moov atom at the end)
    video_path = instagram_ready(video_path, log)
    size = os.path.getsize(video_path)
    with open(video_path, "rb") as f:
        _check(requests.post(uri, data=f, timeout=600, headers={
            "Authorization": f"OAuth {token}", "offset": "0", "file_size": str(size)}), "upload")
    log("  instagram: uploaded, waiting for processing")

    # 3. wait until Meta has processed it
    for _ in range(60):
        s = requests.get(f"{base}/{container}", headers=auth, params={"fields": "status_code,status"},
                         timeout=30).json()
        if s.get("status_code") == "FINISHED":
            break
        if s.get("status_code") == "ERROR":
            raise RuntimeError(f"Instagram processing error: {s.get('status')}")
        time.sleep(10)
    else:
        raise RuntimeError("Instagram took too long to process the video")

    # 4. publish and get the link
    mid = _check(requests.post(f"{base}/{user}/media_publish", headers=auth,
                               data={"creation_id": container}, timeout=60), "publish")["id"]
    link = requests.get(f"{base}/{mid}", headers=auth, params={"fields": "permalink"}, timeout=30).json()
    return {"id": mid, "url": link.get("permalink", "")}
