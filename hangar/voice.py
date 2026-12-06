"""Narration: one take per line, every take checked by Whisper and re-recorded if words come out wrong."""
import difflib
import json
import os
import re
import unicodedata
import wave

import numpy as np
import requests

from .config import env

SR = 24000


# ------------------------------------------------------------------ engines

class Chatterbox:
    def __init__(self, cfg):
        import torch  # noqa: F401
        from chatterbox.mtl_tts import ChatterboxMultilingualTTS
        kw = {}
        if cfg.get("model", "v2") != "v2":
            kw["t3_model"] = cfg["model"]
        try:
            self.m = ChatterboxMultilingualTTS.from_pretrained(device="cpu", **kw)
        except TypeError:  # older package without model selection
            self.m = ChatterboxMultilingualTTS.from_pretrained(device="cpu")
        if hasattr(self.m, "norm_loudness"):  # float64 bug in some versions when cloning a voice
            orig = self.m.norm_loudness
            self.m.norm_loudness = lambda w, sr, target_lufs=-27: np.asarray(orig(w, sr, target_lufs), np.float32)
        if cfg.get("voice_prompt"):
            self.m.prepare_conditionals(cfg["voice_prompt"])
        self.kw = {k: cfg[k] for k in ("exaggeration", "cfg_weight", "temperature") if k in cfg}
        self.sr = self.m.sr

    def synth(self, text, seed=0):
        import torch
        torch.manual_seed(seed)
        w = self.m.generate(text, language_id="es", **self.kw)
        return w.squeeze(0).cpu().numpy().astype(np.float32), self.sr


class Kokoro:
    def __init__(self, cfg):
        from kokoro_onnx import Kokoro as K
        d = env("KOKORO_DIR", os.path.expanduser("~/.cache/kokoro"))
        os.makedirs(d, exist_ok=True)
        base = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"
        for fn in ("kokoro-v1.0.int8.onnx", "voices-v1.0.bin"):
            if not os.path.exists(os.path.join(d, fn)):
                r = requests.get(base + fn, timeout=600)
                r.raise_for_status()
                open(os.path.join(d, fn), "wb").write(r.content)
        self.k = K(os.path.join(d, "kokoro-v1.0.int8.onnx"), os.path.join(d, "voices-v1.0.bin"))
        self.voice, self.speed = cfg.get("voice", "em_alex"), cfg.get("speed", 1.0)

    def synth(self, text, seed=0):
        a, sr = self.k.create(text, voice=self.voice, speed=self.speed, lang="es")
        return a.astype(np.float32), sr


class ElevenLabs:
    def __init__(self, cfg):
        self.key = env("ELEVENLABS_API_KEY", required=True)
        self.voice, self.model = cfg["voice_id"], cfg.get("model_id", "eleven_multilingual_v2")

    def synth(self, text, seed=0):
        r = requests.post(f"https://api.elevenlabs.io/v1/text-to-speech/{self.voice}?output_format=pcm_24000",
                          headers={"xi-api-key": self.key}, timeout=120,
                          json={"text": text, "model_id": self.model, "language_code": "es", "seed": seed})
        r.raise_for_status()
        return np.frombuffer(r.content, np.int16).astype(np.float32) / 32768, 24000


class Azure:
    def __init__(self, cfg):
        self.key = env("AZURE_SPEECH_KEY", required=True)
        self.region = env("AZURE_SPEECH_REGION", cfg.get("region", "westeurope"))
        self.voice = cfg.get("voice", "es-MX-JorgeNeural")

    def synth(self, text, seed=0):
        lang = "-".join(self.voice.split("-")[:2])
        esc = text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
        ssml = f"<speak version='1.0' xml:lang='{lang}'><voice name='{self.voice}'>{esc}</voice></speak>"
        r = requests.post(f"https://{self.region}.tts.speech.microsoft.com/cognitiveservices/v1", timeout=120,
                          data=ssml.encode("utf-8"),
                          headers={"Ocp-Apim-Subscription-Key": self.key, "Content-Type": "application/ssml+xml",
                                   "X-Microsoft-OutputFormat": "raw-24khz-16bit-mono-pcm"})
        r.raise_for_status()
        return np.frombuffer(r.content, np.int16).astype(np.float32) / 32768, 24000


ENGINES = {"chatterbox": Chatterbox, "kokoro": Kokoro, "elevenlabs": ElevenLabs, "azure": Azure}


# ------------------------------------------------------------------ checking

def _norm(s):
    s = s.lower()
    try:
        from num2words import num2words
        s = re.sub(r"\d+(?:[.,]\d+)?", lambda m: " " + num2words(float(m.group().replace(",", ".")) if
                                                                     re.search(r"[.,]", m.group()) else
                                                                     int(m.group()), lang="es") + " ", s)
    except Exception:  # noqa: BLE001
        pass
    s = unicodedata.normalize("NFD", s)
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    return re.findall(r"[a-zñ]+", s)


class Verifier:
    def __init__(self, size="small"):
        from faster_whisper import WhisperModel
        self.m = WhisperModel(size, device="cpu", compute_type="int8")

    def score(self, audio, sr, expected):
        import librosa
        a16 = librosa.resample(audio, orig_sr=sr, target_sr=16000).astype(np.float32)
        segs, _ = self.m.transcribe(a16, language="es", beam_size=1)
        heard = " ".join(s.text for s in segs)
        r = difflib.SequenceMatcher(None, _norm(expected), _norm(heard)).ratio()
        return r, heard.strip()


def _trim(a, sr):
    nz = np.where(np.abs(a) > 0.012)[0]
    if len(nz) == 0:
        return a
    return a[max(nz[0] - int(0.02 * sr), 0): nz[-1] + int(0.04 * sr)]


def _resample(a, sr):
    if sr == SR:
        return a
    import librosa
    return librosa.resample(a, orig_sr=sr, target_sr=SR).astype(np.float32)


def write_wav(path, a, sr=SR):
    pcm = (np.clip(a, -1, 1) * 32767).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(pcm.tobytes())


def _read_wav(path):
    with wave.open(path, "rb") as w:
        return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768


def make_narration(ep, ep_dir, cfg, log=print, only=None):
    """Record every line (or only the 1-based line numbers in `only`, reusing the other saved takes)."""
    vcfg = cfg["voice"]
    eng_name = vcfg.get("engine", "chatterbox")
    engine = ENGINES[eng_name](vcfg.get(eng_name, {}))
    verifier = Verifier() if vcfg.get("verify", True) else None
    min_score = vcfg.get("verify_min_score", 0.82)
    gap = vcfg.get("gap_seconds", 0.22)
    lines_dir = os.path.join(ep_dir, "lines")
    os.makedirs(lines_dir, exist_ok=True)
    old = {t["i"]: t for t in (json.load(open(os.path.join(ep_dir, "timing.json"))) if only and
                               os.path.exists(os.path.join(ep_dir, "timing.json")) else [])}
    pieces, timing, flags = [np.zeros(int(0.15 * SR), np.float32)], [], []
    t = 0.15
    lines = ep["lines"]
    for i, ln in enumerate(lines):
        say = ln.get("say") or ln["text"]
        clip = os.path.join(lines_dir, f"{i + 1:02d}.wav")
        if only and (i + 1) not in only and os.path.exists(clip):
            a = _read_wav(clip)
            score = old.get(i, {}).get("score", 1.0)
        else:
            best = None
            for attempt in range(vcfg.get("max_attempts", 3)):
                a, sr = engine.synth(say, seed=1000 * attempt + i)
                a = _resample(_trim(a, sr), SR)
                if verifier is None:
                    best = (1.0, a, "")
                    break
                score, heard = verifier.score(a, SR, say)
                log(f"  line {i + 1}/{len(lines)} take {attempt + 1}: {score:.2f}")
                if best is None or score > best[0]:
                    best = (score, a, heard)
                if score >= min_score:
                    break
            score, a, heard = best
            write_wav(clip, a)
            if verifier is not None and score < min_score:
                flags.append(f"Voz línea {i + 1}: se oye «{heard}» (esperado «{say}»)")
        timing.append({"i": i, "start": round(t, 3), "end": round(t + len(a) / SR, 3), "score": round(score, 3)})
        pieces.append(a)
        t += len(a) / SR
        nxt = lines[i + 1].get("scene") if i + 1 < len(lines) else None
        pause = gap + (0.12 if (nxt != ln.get("scene") or say.rstrip().endswith("?")) else 0.0)
        pieces.append(np.zeros(int(pause * SR), np.float32))
        t += pause
    audio = np.concatenate(pieces)
    peak = np.max(np.abs(audio)) or 1.0
    write_wav(os.path.join(ep_dir, "narration.wav"), audio * (0.89 / peak))
    json.dump(timing, open(os.path.join(ep_dir, "timing.json"), "w"), indent=1)
    return flags
