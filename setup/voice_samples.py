"""Record the same short script with every Azure voice that can speak Urdu or Hindi, to choose one by ear.

Run by .github/workflows/voice-samples.yml (needs AZURE_SPEECH_KEY / AZURE_SPEECH_REGION).
Writes samples/NN <language> <gender> - <voice>.mp3 and samples/index.txt.
"""
import json
import os
import re
import sys

import requests

KEY = os.environ.get("AZURE_SPEECH_KEY") or sys.exit("AZURE_SPEECH_KEY missing")
REGION = os.environ.get("AZURE_SPEECH_REGION") or "westeurope"
OUT = sys.argv[1] if len(sys.argv) > 1 else "samples"
BASE = f"https://{REGION}.tts.speech.microsoft.com/cognitiveservices"

# The opening of the test video (the window's breather hole), in both scripts.
URDU = ("کھڑکی کے اس چھوٹے سے سوراخ کا کیا کام ہے؟ کھڑکی میں اکثر تین ایکریلک پینل ہوتے ہیں۔ "
        "اندر والا پینل صرف باقی دونوں کو اسکریچ سے بچاتا ہے۔ سوراخ بیچ والے پینل میں ہوتا ہے۔ "
        "کل کے نئے فیکٹ کے لیے فالو کریں۔")
HINDI = ("खिड़की के इस छोटे से सुराख़ का क्या काम है? खिड़की में अक्सर तीन एक्रेलिक पैनल होते हैं। "
         "अंदर वाला पैनल सिर्फ़ बाक़ी दोनों को स्क्रैच से बचाता है। सुराख़ बीच वाले पैनल में होता है। "
         "कल के नए फ़ैक्ट के लिए फ़ॉलो करें।")
MULTI_EXTRA = ("en-US-AndrewMultilingualNeural", "en-US-BrianMultilingualNeural",
               "en-US-AvaMultilingualNeural", "en-US-EmmaMultilingualNeural")


def esc(s):
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def pick(voices):
    """Native Urdu and Hindi voices, plus multilingual voices from India and four well-known ones."""
    out = []
    for v in voices:
        loc, sec = v.get("Locale", ""), v.get("SecondaryLocaleList") or []
        if loc.startswith("ur-"):
            out.append((v, loc, URDU, False))
        elif loc == "hi-IN":
            out.append((v, loc, HINDI, False))
        elif ("ur-PK" in sec or "hi-IN" in sec) and (loc == "en-IN" or v["ShortName"] in MULTI_EXTRA):
            urdu = "ur-PK" in sec and loc != "en-IN"
            out.append((v, "ur-PK" if urdu else "hi-IN", URDU if urdu else HINDI, True))
    order = {"ur-PK": 0, "ur-IN": 1, "hi-IN": 2}
    return sorted(out, key=lambda x: (x[3], order.get(x[0]["Locale"], 3), x[0].get("Gender", ""), x[0]["ShortName"]))


def main():
    os.makedirs(OUT, exist_ok=True)
    h = {"Ocp-Apim-Subscription-Key": KEY}
    r = requests.get(f"{BASE}/voices/list", headers=h, timeout=60)
    r.raise_for_status()
    chosen = pick(r.json())
    print(f"{len(chosen)} voices")
    index = []
    for n, (v, lang, text, multi) in enumerate(chosen, 1):
        name = v["ShortName"]
        body = f"<lang xml:lang='{lang}'>{esc(text)}</lang>" if multi else esc(text)
        ssml = f"<speak version='1.0' xml:lang='{lang}'><voice name='{name}'>{body}</voice></speak>"
        rr = requests.post(f"{BASE}/v1", data=ssml.encode("utf-8"), timeout=120,
                           headers={**h, "Content-Type": "application/ssml+xml",
                                    "X-Microsoft-OutputFormat": "audio-24khz-96kbitrate-mono-mp3"})
        if not rr.ok or len(rr.content) < 2000:
            print(f"  skip {name}: {rr.status_code} {rr.text[:120]}")
            continue
        language = {"ur": "Urdu", "hi": "Hindi"}[lang[:2]]
        kind = "multilingual" if multi else v.get("LocaleName", lang)
        label = f"{n:02d} {language} {v.get('Gender', '').lower()} - {name}"
        fname = re.sub(r"[^\w .-]", "", label) + ".mp3"
        with open(os.path.join(OUT, fname), "wb") as f:
            f.write(rr.content)
        index.append(f"{label}  ({kind}; {v.get('LocalName', '')})")
        print("  " + index[-1])
    with open(os.path.join(OUT, "index.txt"), "w", encoding="utf-8") as f:
        f.write("\n".join(index) + "\n")
    json.dump({"voices": index}, sys.stdout)
    print()


if __name__ == "__main__":
    main()
