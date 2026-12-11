"""Narration: one take per line, every take checked by Whisper and re-recorded if words come out wrong."""
import difflib
import json
import os
import re
import unicodedata
import wave

import numpy as np
import requests

from .config import env, voice_language  # noqa: F401  (voice_language is used below)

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

# Urdu letters Whisper writes in more than one way (Arabic vs Urdu forms): folded so they still match.
_FOLD = str.maketrans({"\u064a": "\u06cc", "\u0649": "\u06cc", "\u06d2": "\u06cc", "\u0626": "\u06cc",
                       "\u0643": "\u06a9", "\u0647": "\u06c1", "\u06be": "\u06c1", "\u06c0": "\u06c1",
                       "\u0629": "\u06c1", "\u06c3": "\u06c1", "\u06ba": "\u0646", "\u0623": "\u0627",
                       "\u0625": "\u0627", "\u0622": "\u0627", "\u0671": "\u0627", "\u0624": "\u0648",
                       "\u0640": None, "\u200c": None, "\u200d": None})


def _norm(s, lang="es"):
    """Words of s, lowercase, without accents/punctuation, for matching what Whisper heard against the script.
    Spanish: Latin letters (numbers spelled out). Other languages (Urdu, Hindi, Roman Urdu): any script."""
    if lang != "es":
        s = unicodedata.normalize("NFC", str(s).lower()).translate(_FOLD)
        out = []
        for tok in re.split(r"[\s\-\u2013\u2014/]+", s):
            t = "".join(ch for ch in tok if unicodedata.category(ch)[0] in "LN" or unicodedata.category(ch) == "Mc")
            if t:
                out.append(t)
        return out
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
        self.m = WhisperModel(size or "small", device="cpu", compute_type="int8")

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


# ------------------------------------------------------------------ B5: one take, short pauses, word timings
# The whole script is recorded in ONE take (natural intonation across sentences), pauses
# longer than `min_pause` are cut down to 2 × `keep_pause`, and every caption word gets
# its time from Whisper. The animation (b5/) is anchored to those words.

def _decode(path, sr=48000):
    import subprocess
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(pcm, np.float32).copy()


def trim_pauses(a, sr, min_pause=0.25, keep=0.09, lead=0.04, tail=0.15, floor_db=-45, ratio=None, max_pause=None):
    """Cut every silence longer than min_pause down to 2*keep; trim the start and the end.
    With ratio (natural pauses): a silence longer than min_pause is shortened, not flattened: it keeps
    min_pause + ratio × the rest, at most max_pause, so sentence ends still breathe a little longer than commas."""
    win = int(.01 * sr)
    n = len(a) // win
    if n == 0:
        return a
    rms = np.sqrt(np.mean(a[:n * win].reshape(n, win) ** 2, axis=1))
    sil = 20 * np.log10(rms + 1e-9) < floor_db
    keep_mask = np.ones(len(a), bool)
    i = 0
    while i < n:
        if not sil[i]:
            i += 1
            continue
        j = i
        while j < n and sil[j]:
            j += 1
        if i == 0:
            cut = (0, max(0, j * win - int(lead * sr)))
        elif j >= n:
            cut = (i * win + int(tail * sr), len(a))
        elif (j - i) * .01 >= min_pause and ratio is not None:
            length = (j - i) * .01
            target = min(max_pause or length, min_pause + (length - min_pause) * ratio)
            half = int((length - target) / 2 * sr)  # take it out of the middle, keeping both edges
            mid = (i * win + j * win) // 2
            cut = (mid - half, mid + half)
        elif (j - i) * .01 >= min_pause:
            cut = (i * win + int(keep * sr), j * win - int(keep * sr))
        else:
            cut = (0, 0)
        if cut[1] > cut[0]:
            keep_mask[cut[0]:cut[1]] = False
        i = j
    return a[keep_mask]


def _spoken_words(ep):
    """Per line: (spoken tokens, caption tokens)."""
    out = []
    for ln in ep["lines"]:
        text = ln.get("text", "").split()
        said = (ln.get("say") or ln.get("text", "")).split()
        out.append((said, text))
    return out


def _fuzzy_pairs(A, B):
    """Global alignment of the script words A to the heard words B (both normalized strings), allowing
    misheard, merged (two script words heard as one) and split words. Returns {i: (j0, j1, f0, f1)}: script
    word i spans the fraction f0..f1 of the heard words j0..j1. Used for Urdu/Hindi, where Whisper's
    spelling and word breaks often differ from the script's."""
    n, m = len(A), len(B)
    if not n or not m:
        return {}
    gap, cost, join = -0.45, 0.35, 0.1
    sim = lambda a, b: 1.0 if a == b else difflib.SequenceMatcher(None, a, b, autojunk=False).ratio()  # noqa: E731
    S = np.full((n + 1, m + 1), -1e9)
    S[:, 0] = gap * np.arange(n + 1)
    S[0, :] = gap * np.arange(m + 1)
    back = np.zeros((n + 1, m + 1), np.int8)  # 0 pair, 1 skip script word, 2 skip heard word, 3 merge, 4 split
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            c = [S[i - 1, j - 1] + sim(A[i - 1], B[j - 1]) - cost, S[i - 1, j] + gap, S[i, j - 1] + gap,
                 S[i - 2, j - 1] + sim(A[i - 2] + A[i - 1], B[j - 1]) - cost - join if i >= 2 else -1e9,
                 S[i - 1, j - 2] + sim(A[i - 1], B[j - 2] + B[j - 1]) - cost - join if j >= 2 else -1e9]
            k = int(np.argmax(c))
            S[i, j], back[i, j] = c[k], k
    out, i, j = {}, n, m
    while i > 0 and j > 0:
        k = back[i, j]
        if k == 0:
            out[i - 1] = (j - 1, j - 1, 0.0, 1.0)
            i, j = i - 1, j - 1
        elif k == 1:
            i -= 1
        elif k == 2:
            j -= 1
        elif k == 3:
            r = max(1, len(A[i - 2])) / max(2, len(A[i - 2]) + len(A[i - 1]))
            out[i - 2], out[i - 1] = (j - 1, j - 1, 0.0, r), (j - 1, j - 1, r, 1.0)
            i, j = i - 2, j - 1
        else:
            out[i - 1] = (j - 2, j - 1, 0.0, 1.0)
            i, j = i - 1, j - 2
    return out


def _spread_gaps(times, weights, t_end):
    """Words without a time share the stretch between their timed neighbours, in proportion to their length."""
    n, i = len(times), 0
    while i < n:
        if times[i] is not None:
            i += 1
            continue
        j = i
        while j < n and times[j] is None:
            j += 1
        a = times[i - 1][1] if i > 0 else 0.0
        b = times[j][0] if j < n else max(a + 0.3 * (j - i), t_end)
        b = max(b, a + 0.05 * (j - i))
        tot, acc = sum(weights[i:j]), 0.0
        for k in range(i, j):
            times[k] = (a + (b - a) * acc / tot, a + (b - a) * (acc + weights[k]) / tot)
            acc += weights[k]
        i = j
    return times


def align_words(audio16, ep, model, lang="es"):
    """Times for every caption word: Whisper word timestamps matched to the spoken text.
    The caption words ("text") may be in another script than the spoken ones ("say"), e.g. Roman Urdu
    captions over an Urdu-script voice: each line's caption words are then spread over that line's span."""
    lines = _spoken_words(ep)
    spoken = [w for said, _ in lines for w in said]
    segs, _ = model.transcribe(audio16, language=lang, beam_size=5, word_timestamps=True,
                               initial_prompt=" ".join(spoken))
    heard = [w for s in segs for w in s.words]
    A, B = [" ".join(_norm(w, lang)) for w in spoken], [" ".join(_norm(w.word, lang)) for w in heard]
    sm = difflib.SequenceMatcher(None, A, B, autojunk=False)
    times = [None] * len(spoken)
    if lang != "es":  # fuzzy word matching, then even spreading over what stays unmatched
        pairs = _fuzzy_pairs([a.replace(" ", "") for a in A], [b.replace(" ", "") for b in B])
        last = -1.0
        for i in sorted(pairs):  # keep only pairs that move forward in time (a misheard pair can step back)
            j0, j1, f0, f1 = pairs[i]
            h0, h1 = float(heard[j0].start), float(heard[j1].end)
            st, en = h0 + f0 * (h1 - h0), h0 + f1 * (h1 - h0)
            if st >= last:
                times[i], last = (st, max(en, st + .04)), st
        weights = [max(2, len(a.replace(" ", ""))) for a in A]
        times = _spread_gaps(times, weights, len(audio16) / 16000)
        ratio = len(pairs) / max(1, len(spoken))
    else:
        for tag, i1, i2, j1, j2 in sm.get_opcodes():
            if tag == "equal" or (tag == "replace" and i2 - i1 == j2 - j1):
                for k in range(i2 - i1):
                    times[i1 + k] = (heard[j1 + k].start, heard[j1 + k].end)
            elif tag == "replace":  # merged/split words: spread the heard span evenly
                t0, t1 = heard[j1].start, heard[j2 - 1].end
                for k in range(i2 - i1):
                    times[i1 + k] = (t0 + (t1 - t0) * k / (i2 - i1), t0 + (t1 - t0) * (k + 1) / (i2 - i1))
        for i, t in enumerate(times):  # unmatched: interpolate between neighbours
            if t is None:
                prev = next((times[j][1] for j in range(i - 1, -1, -1) if times[j]), 0.0)
                nxt = next((times[j][0] for j in range(i + 1, len(times)) if times[j]), prev + .3)
                times[i] = (prev, max(prev + .05, nxt))
        ratio = sm.ratio()
    words, k = [], 0
    for li, (said, text) in enumerate(lines):
        span = times[k:k + len(said)]
        k += len(said)
        if not span or not text:
            continue
        if len(said) == len(text):
            ts = span
        else:  # spelled-out numbers etc.: spread the caption words over the spoken span
            t0, t1 = span[0][0], span[-1][1]
            weights = [max(2, len(_norm(w)) or 2) if lang == "es" else max(2, len("".join(_norm(w, lang))))
                       for w in text]
            tot, acc, ts = sum(weights), 0, []
            for wgt in weights:
                ts.append((t0 + (t1 - t0) * acc / tot, t0 + (t1 - t0) * (acc + wgt) / tot))
                acc += wgt
        for w, (a, b) in zip(text, ts):
            words.append({"text": w, "line": li, "start": round(float(a), 3), "end": round(float(max(b, a + .04)), 3)})
    return words, ratio


def make_narration_b5(ep, ep_dir, cfg, log=print, voice_file=None):
    """B5 narration: one take (TTS or a supplied audio file) → short pauses → words.json + narration.wav."""
    vcfg = cfg["voice"]
    b5 = vcfg.get("b5", {})
    flags = []
    spoken = " ".join((ln.get("say") or ln.get("text", "")).strip() for ln in ep["lines"])
    if voice_file:
        log(f"  using supplied audio {voice_file}")
        a = _decode(voice_file)
    else:
        eng_name = vcfg.get("engine", "azure")
        engine = ENGINES[eng_name](vcfg.get(eng_name, {}))
        raw, sr = engine.synth(spoken, seed=0)
        tmp = os.path.join(ep_dir, "voice-raw.wav")
        write_wav(tmp, raw, sr)
        a = _decode(tmp)
        os.remove(tmp)
    a = trim_pauses(a, 48000, min_pause=b5.get("min_pause", .25), keep=b5.get("keep_pause", .09),
                    ratio=b5.get("pause_ratio"), max_pause=b5.get("max_pause"))
    peak = float(np.max(np.abs(a))) or 1.0
    a = a * (0.89 / peak)
    import subprocess
    pcm16 = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", "48000", "-ac", "1", "-i", "-", "-ar", "16000",
                            "-f", "f32le", "-"], input=a.astype(np.float32).tobytes(), capture_output=True, check=True).stdout
    a16 = np.frombuffer(pcm16, np.float32).copy()
    lang = voice_language(vcfg)
    model = Verifier(vcfg.get("whisper_model", "small")).m
    words, ratio = align_words(a16, ep, model, lang)
    # independent check: transcribe without the script as a hint
    segs, _ = model.transcribe(a16, language=lang, beam_size=5)
    heard = " ".join(s.text for s in segs)
    score = difflib.SequenceMatcher(None, _norm(spoken, lang), _norm(heard, lang)).ratio()
    log(f"  one take ({lang}): {len(a) / 48000:.1f} s, alignment {ratio:.2f}, check {score:.2f}")
    if score < vcfg.get("verify_min_score", .82):
        flags.append(f"Voz: se oye «{heard.strip()[:300]}» (revisa la pronunciación)")
    out = os.path.join(ep_dir, "narration.wav")
    pcm = (np.clip(a, -1, 1) * 32767).astype(np.int16)
    with wave.open(out, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(48000)
        w.writeframes(pcm.tobytes())
    json.dump({"duration": round(len(a) / 48000, 3), "words": words}, open(os.path.join(ep_dir, "words.json"), "w"),
              ensure_ascii=False, indent=1)
    timing = []
    for li in range(len(ep["lines"])):
        ws = [w for w in words if w["line"] == li]
        if ws:
            timing.append({"i": li, "start": ws[0]["start"], "end": ws[-1]["end"], "score": round(score, 3)})
    json.dump(timing, open(os.path.join(ep_dir, "timing.json"), "w"), indent=1)
    return flags
