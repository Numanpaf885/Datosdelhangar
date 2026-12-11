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

from ..config import env, secret  # noqa: F401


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


def public_url(eid, path, log=print):
    """Put the Instagram-ready copy on the episode's GitHub release and return a direct download link
    Meta can fetch (video_url). Only for a public repository; None if that is not possible here."""
    repo = os.environ.get("GITHUB_REPOSITORY")
    if not (repo and eid and shutil.which("gh")):
        return None
    vis = subprocess.run(["gh", "api", f"repos/{repo}", "--jq", ".private"], capture_output=True, text=True)
    if vis.stdout.strip() != "false":
        return None
    up = subprocess.run(["gh", "release", "upload", eid, path, "--clobber", "-R", repo], capture_output=True, text=True)
    if up.returncode != 0:
        log(f"  instagram: could not attach the copy to the release ({up.stderr.strip()[:200]})")
        return None
    url = f"https://github.com/{repo}/releases/download/{eid}/{os.path.basename(path)}"
    try:  # follow GitHub's redirect so Meta gets the final (signed, ~1 h) file link
        r = requests.get(url, stream=True, allow_redirects=True, timeout=60, headers={"Range": "bytes=0-0"})
        r.close()
        return r.url if r.status_code in (200, 206) else url
    except requests.RequestException:
        return url


def _diagnose(base, container, auth):
    try:
        s = requests.get(f"{base}/{container}", headers=auth, timeout=30,
                         params={"fields": "status_code,status,video_status"}).json()
        return str(s)[:300]
    except Exception as e:  # noqa: BLE001
        return f"(status not available: {e})"


def _wait_and_publish(base, user, container, auth, log):
    """Wait until Meta has processed the container, then publish it and return id + link."""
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
    mid = _check(requests.post(f"{base}/{user}/media_publish", headers=auth,
                               data={"creation_id": container}, timeout=60), "publish")["id"]
    link = requests.get(f"{base}/{mid}", headers=auth, params={"fields": "permalink"}, timeout=30).json()
    log(f"  instagram: published {link.get('permalink', mid)}")
    return {"id": mid, "url": link.get("permalink", "")}


def upload(video_path, ep, cfg, log=print):
    token = secret("IG_TOKEN", cfg, required=True, shared=True)  # System-User token: one can serve both accounts
    user = secret("IG_USER_ID", cfg, required=True)             # the channel's own account (IG_USER_ID_UR…)
    base = _base(cfg)
    auth = {"Authorization": f"Bearer {token}"}
    caption = ep.get("captions", {}).get("instagram") or ep.get("title", "")
    fields = {"media_type": "REELS", "caption": caption[:2200],
              "share_to_feed": str(cfg["publish"]["instagram"].get("share_to_feed", True)).lower()}

    # An Instagram-ready copy: the rendered file has its moov atom at the end and an edit list
    video_path = instagram_ready(video_path, log)

    # A. Meta fetches the copy from the episode's public GitHub release (video_url)
    url = public_url(ep.get("id"), video_path, log)
    if url:
        try:
            j = _check(requests.post(f"{base}/{user}/media", headers=auth, timeout=60,
                                     data={**fields, "video_url": url}), "container (video_url)")
            log("  instagram: Meta is fetching the video from the release, waiting for processing")
            return _wait_and_publish(base, user, j["id"], auth, log)
        except RuntimeError as e:
            log(f"  instagram: video_url route failed ({e}); trying the direct upload")

    # B. resumable upload of the bytes to rupload.facebook.com
    j = _check(requests.post(f"{base}/{user}/media", headers=auth, timeout=60,
                             data={**fields, "upload_type": "resumable"}), "container")
    container = j["id"]
    uri = j.get("uri") or f"https://rupload.facebook.com/ig-api-upload/{base.rsplit('/', 1)[-1]}/{container}"
    size = os.path.getsize(video_path)
    with open(video_path, "rb") as f:
        r = requests.post(uri, data=f, timeout=600, headers={
            "Authorization": f"OAuth {token}", "offset": "0", "file_size": str(size),
            "Content-Type": "application/octet-stream"})
    if not r.ok:
        raise RuntimeError(f"Instagram upload failed ({r.status_code}): {r.text[:200]} | container: "
                           f"{_diagnose(base, container, auth)}")
    log("  instagram: uploaded, waiting for processing")
    return _wait_and_publish(base, user, container, auth, log)
