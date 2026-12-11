"""WhatsApp Cloud API: send the preview with ✅/❌ buttons, and the results after publishing."""
import os

import requests

from .config import env, load

ERR_OUTSIDE_WINDOW = 131047  # free-form messages need a reply from you in the last 24 h


class WA:
    def __init__(self):
        cfg = load()
        ver = cfg.get("whatsapp", {}).get("graph_version", "v23.0")
        self.token = env("WA_TOKEN", required=True)
        self.phone_id = env("WA_PHONE_NUMBER_ID", required=True)
        self.to = env("WA_TO", required=True).lstrip("+").replace(" ", "")
        self.template = env("WA_TEMPLATE", "video_listo")
        self.lang = env("WA_TEMPLATE_LANG", "es")
        self.base = f"https://graph.facebook.com/{ver}/{self.phone_id}"
        self.h = {"Authorization": f"Bearer {self.token}"}

    # -------------------------------------------------------------- low level
    def _send(self, payload):
        payload = {"messaging_product": "whatsapp", "to": self.to, **payload}
        r = requests.post(self.base + "/messages", headers=self.h, json=payload, timeout=60)
        if r.status_code >= 400:
            err = (r.json().get("error") or {}) if r.headers.get("content-type", "").startswith("application/json") \
                else {}
            raise WAError(err.get("code"), err.get("message") or r.text)
        return r.json()

    def upload(self, path, mime):
        with open(path, "rb") as f:
            r = requests.post(self.base + "/media", headers=self.h, timeout=300,
                              data={"messaging_product": "whatsapp", "type": mime},
                              files={"file": (os.path.basename(path), f, mime)})
        r.raise_for_status()
        return r.json()["id"]

    # -------------------------------------------------------------- messages
    def text(self, body):
        return self._send({"type": "text", "text": {"body": body[:4096], "preview_url": True}})

    def document(self, path, caption="", filename=None):
        mid = self.upload(path, "video/mp4")
        return self._send({"type": "document", "document": {"id": mid, "caption": caption[:1024],
                                                            "filename": filename or os.path.basename(path)}})

    def approval(self, ep_id, title, fmt, flags, preview_path, label=""):
        """Interactive message with video + buttons; falls back to the approved template outside the 24 h window.
        label: the channel (e.g. "🇵🇰 Canal Urdu") when there is more than one."""
        mid = self.upload(preview_path, "video/mp4")
        flag_txt = " · ".join(flags)[:600] if flags else "Sin avisos"
        body = ((f"{label}\n" if label else "") +
                f"*{title}*\nFormato: {fmt}\nRevisión de datos: {flag_txt}\n\n¿Lo publico?")[:1024]
        if label:
            title = f"[{label}] {title}"
        buttons = [{"type": "reply", "reply": {"id": f"approve:{ep_id}", "title": "✅ Publicar"}},
                   {"type": "reply", "reply": {"id": f"skip:{ep_id}", "title": "❌ Saltar"}}]
        try:
            return self._send({"type": "interactive", "interactive": {
                "type": "button", "header": {"type": "video", "video": {"id": mid}},
                "body": {"text": body}, "footer": {"text": ep_id}, "action": {"buttons": buttons}}})
        except WAError as e:
            if e.code != ERR_OUTSIDE_WINDOW:
                raise
        clean = lambda s: " ".join(str(s).split())[:900]  # noqa: E731  (template params: no newlines)
        return self._send({"type": "template", "template": {
            "name": self.template, "language": {"code": self.lang},
            "components": [
                {"type": "header", "parameters": [{"type": "video", "video": {"id": mid}}]},
                {"type": "body", "parameters": [{"type": "text", "text": clean(title)},
                                                {"type": "text", "text": clean(flag_txt)}]},
                {"type": "button", "sub_type": "quick_reply", "index": "0",
                 "parameters": [{"type": "payload", "payload": f"approve:{ep_id}"}]},
                {"type": "button", "sub_type": "quick_reply", "index": "1",
                 "parameters": [{"type": "payload", "payload": f"skip:{ep_id}"}]}]}})


class WAError(Exception):
    def __init__(self, code, message):
        super().__init__(f"WhatsApp error {code}: {message}")
        self.code = code
