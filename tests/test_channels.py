"""Plain-assert checks for the second channel (Urdu/Hindi). Run: python3 tests/test_channels.py"""
import datetime as dt
import json
import os
import sys
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)

import hangar.__main__ as main_mod  # noqa: E402
from hangar import config, script  # noqa: E402

UTC = dt.timezone.utc
EXAMPLE = os.path.join(ROOT, "b5", "examples", "ventanilla-ur", "episode.json")


def example():
    with open(EXAMPLE, encoding="utf-8") as f:
        return json.load(f)


def test_channel_config():
    cfg = config.load()
    es, ur = config.channel(cfg, "es"), config.channel(cfg, "ur")
    assert es["voice"]["azure"]["voice"] == "es-ES-AlvaroNeural"
    assert ur["voice"]["azure"]["voice"].startswith(("ur-", "hi-"))
    assert ur["voice"]["max_attempts"] == es["voice"]["max_attempts"]   # not overridden: inherited
    assert ur["voice"]["b5"].get("pause_ratio") and "pause_ratio" not in es["voice"]["b5"]  # natural pauses: Urdu only
    assert es["channel"]["secrets_suffix"] == "" and ur["channel"]["secrets_suffix"] == "_UR"
    assert config.voice_language(ur["voice"]) in ("ur", "hi") and config.voice_language(es["voice"]) == "es"
    assert set(es["channel"]["publish_slots_utc"]).isdisjoint(ur["channel"]["publish_slots_utc"])


def test_secrets_never_cross_channels():
    cfg = config.channel(config.load(), "ur")
    saved = dict(os.environ)
    try:
        for k in list(os.environ):
            if k.startswith(("YT_", "IG_")):
                del os.environ[k]
        os.environ.update(YT_CLIENT_ID="cid", YT_CLIENT_SECRET="sec", YT_REFRESH_TOKEN="spanish-login",
                          IG_TOKEN="EAAtoken", IG_USER_ID="111", IG_USER_ID_UR="")
        assert config.secret("YT_REFRESH_TOKEN", cfg) is None             # never the Spanish channel's login
        assert config.secret("IG_USER_ID", cfg) is None
        assert config.secret("YT_CLIENT_ID", cfg, shared=True) == "cid"  # the OAuth client is shared
        assert config.ready_platforms(cfg) == []
        assert set(config.missing_secrets(cfg)) == {"YT_REFRESH_TOKEN_UR", "IG_USER_ID_UR"}
        os.environ["YT_REFRESH_TOKEN_UR"] = "urdu-login"
        assert config.ready_platforms(cfg) == ["youtube"]
        es = config.channel(config.load(), "es")
        assert config.secret("YT_REFRESH_TOKEN", es) == "spanish-login" and config.ready_platforms(es)
    finally:
        os.environ.clear()
        os.environ.update(saved)


def test_translated_script_rules():
    ep = example()
    assert script.problems_b5(ep) == [], script.problems_b5(ep)
    bad = example()
    bad["lines"][1]["say"] = "Khidki mein aksar teen panel hote hain."         # Latin letters for the voice
    bad["lines"][2]["map"] = [0, 1]                                         # wrong length
    bad["lines"][3]["text"] = "Surākh beech wale panel mein hota hai."       # not plain Latin
    bad["lines"][-1]["text"] = "Follow karein."                             # not the channel's follow line
    probs = " | ".join(script.problems_b5(bad))
    for needle in ("line 2: 'say' must be written", "line 3: 'map'", "line 4: 'text' must be Roman Urdu", "last line"):
        assert needle in probs, (needle, probs)
    del bad["lines"][0]["src"]
    assert "line 1: 'src'" in " | ".join(script.problems_b5(bad))


def test_slots():
    cfg = config.load()
    at = lambda h, m: dt.datetime(2026, 12, 12, h, m, tzinfo=UTC)  # noqa: E731
    # the Vercel clock fires 15 min early: the gate waits for the first slot in the next minutes
    assert main_mod.next_slot(cfg, at(17, 52)) == at(18, 7)
    assert main_mod.next_slot(cfg, at(23, 55)) == at(0, 7) + dt.timedelta(days=1)
    assert main_mod.next_slot(cfg, at(10, 0)) is None
    saved = main_mod.EP
    with tempfile.TemporaryDirectory() as tmp:
        try:
            main_mod.EP = tmp
            assert main_mod.due_channels(cfg, at(18, 7)) == ["es"]
            assert main_mod.due_channels(cfg, at(14, 50)) == ["ur"]           # 43 min late: still caught up
            assert main_mod.due_channels(cfg, at(16, 0)) == []                # 113 min late: too late, next slot
            assert main_mod.due_channels(cfg, at(10, 0)) == []
            os.makedirs(os.path.join(tmp, "ep-20261212-1800"))
            with open(os.path.join(tmp, "ep-20261212-1800", "meta.json"), "w", encoding="utf-8") as f:
                json.dump({"status": "published", "published_at": "2026-12-12T18:08:00Z"}, f)
            assert main_mod.due_channels(cfg, at(18, 30)) == []               # slot served: no second video
            assert main_mod.due_channels(cfg, at(0, 10) + dt.timedelta(days=1)) == ["es"]
        finally:
            main_mod.EP = saved


def test_vercel_clock_matches_slots():
    """webhook/vercel.json must fire SLOT_LEAD_MIN before every slot of every channel, and at no other time."""
    vj = json.load(open(os.path.join(config.ROOT, "webhook", "vercel.json"), encoding="utf-8"))
    fires = set()
    for s in vj["schedules"].values():
        assert s["path"] == "/api/slot" and s.get("requestMethod") == "GET", s
        minute, hours = s["schedule"].split()[:2]
        fires |= {(int(h), int(minute)) for h in hours.split(",")}
    cfg = config.load()
    want = set()
    for ch in config.channel_ids(cfg):
        for h, m in main_mod.slot_times(cfg, ch):
            t = dt.datetime(2026, 1, 2, h, m) - dt.timedelta(minutes=main_mod.SLOT_LEAD_MIN)
            want.add((t.hour, t.minute))
    assert fires == want, (sorted(fires), sorted(want))


def test_queue_per_channel():
    saved = main_mod.EP
    with tempfile.TemporaryDirectory() as tmp:
        try:
            def put(eid, **m):
                os.makedirs(os.path.join(tmp, eid))
                with open(os.path.join(tmp, eid, "meta.json"), "w", encoding="utf-8") as f:
                    json.dump(m, f)
            put("ep-20261211-1000", status="published", published_at="2026-12-11T10:00:00Z")   # Spanish (no field)
            put("ep-20261211-1001", status="approved", approved_at="2026-12-11T09:00:00Z", channel="ur")
            put("ep-20261211-1002", status="approved", approved_at="2026-12-11T09:30:00Z")
            main_mod.EP = tmp
            assert main_mod.next_approved("es") == "ep-20261211-1002"
            assert main_mod.next_approved("ur") == "ep-20261211-1001"
            noon = dt.datetime(2026, 12, 11, 12, 0, tzinfo=UTC)
            assert main_mod.too_soon(skip="ep-20261211-1002", now_utc=noon)          # Spanish posted 2 h ago
            assert main_mod.too_soon(skip="ep-20261211-1001", now_utc=noon) is None  # Urdu channel: free
            assert "de este canal" in main_mod.too_soon(skip="ep-20261211-1002", now_utc=noon)
            # the Urdu 14:07 slot is due 4 min after a Spanish upload: the other channel never counts
            put("ep-20261211-1003", status="published", published_at="2026-12-11T14:03:00Z")
            assert main_mod.due_channels(config.load(), dt.datetime(2026, 12, 11, 14, 7, tzinfo=UTC)) == ["ur"]
        finally:
            main_mod.EP = saved


def test_web_actions():
    """The calendar website: "publish now" approves and uploads at once, ignoring the 4-hour gap; the automation then
    ignores that upload (gap and served slot); website approvals don't count as WhatsApp taps."""
    import hangar.whatsapp as wa_mod
    saved = (main_mod.EP, main_mod.publish, config.ready_platforms, wa_mod.WA, dict(os.environ))
    sent, published = [], []

    class FakeWA:
        def text(self, body):
            sent.append(body)

    with tempfile.TemporaryDirectory() as tmp:
        def put(eid, **m):
            os.makedirs(os.path.join(tmp, eid), exist_ok=True)
            with open(os.path.join(tmp, eid, "meta.json"), "w", encoding="utf-8") as f:
                json.dump({"id": eid, **m}, f)

        def event(action, eid):
            path = os.path.join(tmp, "event.json")
            with open(path, "w", encoding="utf-8") as f:
                json.dump({"action": action, "client_payload": {"episode": eid, "via": "web"}}, f)
            os.environ.update(GITHUB_EVENT_NAME="repository_dispatch", GITHUB_EVENT_PATH=path)
            main_mod.cmd_event(None)
        try:
            main_mod.EP = tmp
            main_mod.publish = lambda eid, via=None: published.append((eid, via))
            config.ready_platforms = lambda cfg: ["youtube"]
            wa_mod.WA = FakeWA
            cfg = config.load()
            at = lambda h, m: dt.datetime(2026, 12, 12, h, m, tzinfo=UTC)  # noqa: E731
            # a website upload 7 min before the 18:07 slot: the slot is still due, and no 4-hour wait after it
            put("ep-20261212-0900", status="published", published_at="2026-12-12T18:00:00Z", published_via="web")
            put("ep-20261212-0901", status="approved", approved_at="2026-12-12T09:00:00Z")
            assert main_mod.due_channels(cfg, at(18, 7)) == ["es"]
            assert main_mod.too_soon(skip="ep-20261212-0901", now_utc=at(18, 7)) is None
            # the same upload from the automation would have served the slot and started the 4-hour gap
            put("ep-20261212-0900", status="published", published_at="2026-12-12T18:00:00Z")
            assert main_mod.due_channels(cfg, at(18, 7)) == []
            assert main_mod.too_soon(skip="ep-20261212-0901", now_utc=at(18, 7))

            # "publish now" on a video waiting for approval: approved (from the web) and uploaded right away
            put("ep-20261212-0902", status="pending", title="Uno")
            event("publish", "ep-20261212-0902")
            m = main_mod.meta("ep-20261212-0902")
            assert m["status"] == "approved" and m["approved_via"] == "web" and m.get("approved_at")
            assert published == [("ep-20261212-0902", "web")]
            assert any("Publicando ahora" in s and "Uno" in s for s in sent), sent
            # ...even with a regular upload 1 h before (the 4-hour gap doesn't apply to it)
            put("ep-20261212-0903", status="published", published_at=main_mod.now())
            put("ep-20261212-0904", status="approved", approved_at="2026-12-12T09:00:00Z", title="Dos")
            event("publish", "ep-20261212-0904")
            assert published[-1] == ("ep-20261212-0904", "web")
            # nothing to publish for a video that's already out
            event("publish", "ep-20261212-0903")
            assert published[-1] == ("ep-20261212-0904", "web")

            # approve / skip from the web: confirmed on WhatsApp, marked as web, not a WhatsApp tap
            put("ep-20261212-0905", status="pending", title="Tres")
            event("approve", "ep-20261212-0905")
            m = main_mod.meta("ep-20261212-0905")
            assert m["status"] == "approved" and m["approved_via"] == "web"
            assert "Aprobado desde la web: Tres" in sent[-1]
            first = m["approved_at"]
            event("approve", "ep-20261212-0905")                  # second click: keeps its place in the queue
            assert main_mod.meta("ep-20261212-0905")["approved_at"] == first
            event("skip", "ep-20261212-0905")
            m = main_mod.meta("ep-20261212-0905")
            assert m["status"] == "skipped" and m["skipped_via"] == "web" and "Descartado desde la web" in sent[-1]
            put("ep-20261212-0906", status="approved", approved_at="2026-12-01T08:00:00Z")   # a real WhatsApp tap
            assert main_mod.last_owner_tap() == "2026-12-12T09:00:00Z"   # the web ones above are ignored
        finally:
            main_mod.EP, main_mod.publish, config.ready_platforms, wa_mod.WA = saved[:4]
            os.environ.clear()
            os.environ.update(saved[4])


def test_timed_uploads():
    """A time chosen on the calendar website: stored (and approved) by "settime", out of the slot queue, published
    by "publish_at" only if it's still that video's time; missing keys send it back; missed wake-ups are caught."""
    import hangar.whatsapp as wa_mod
    saved = (main_mod.EP, main_mod.publish, config.ready_platforms, wa_mod.WA, dict(os.environ))
    sent, published = [], []

    class FakeWA:
        def text(self, body):
            sent.append(body)

    with tempfile.TemporaryDirectory() as tmp:
        def put(eid, **m):
            os.makedirs(os.path.join(tmp, eid), exist_ok=True)
            with open(os.path.join(tmp, eid, "meta.json"), "w", encoding="utf-8") as f:
                json.dump({"id": eid, **m}, f)

        def event(action, **cp):
            path = os.path.join(tmp, "event.json")
            with open(path, "w", encoding="utf-8") as f:
                json.dump({"action": action, "client_payload": {"via": "web", **cp}}, f)
            os.environ.update(GITHUB_EVENT_NAME="repository_dispatch", GITHUB_EVENT_PATH=path)
            main_mod.cmd_event(None)

        def gate(at):
            path, outp = os.path.join(tmp, "event.json"), os.path.join(tmp, "out.txt")
            with open(path, "w", encoding="utf-8") as f:
                json.dump({"action": "publish_at", "client_payload": {"episode": "x", "at": at}}, f)
            open(outp, "w").close()
            os.environ.update(GITHUB_EVENT_NAME="repository_dispatch", GITHUB_EVENT_PATH=path, GITHUB_OUTPUT=outp)
            main_mod.cmd_gate(None)
            return open(outp).read().strip()
        try:
            main_mod.EP = tmp
            main_mod.publish = lambda eid, via=None: published.append((eid, via))
            config.ready_platforms = lambda cfg: ["youtube"]
            wa_mod.WA = FakeWA
            assert main_mod.fmt_when("2026-12-20T15:30:00Z", "Europe/Madrid") == "dom 20 dic, 16:30 (Europe/Madrid)"
            assert main_mod.fmt_when("2026-12-20T15:30:00Z", "Not/AZone") == "dom 20 dic, 15:30 UTC"

            put("ep-20261219-0701", status="approved", approved_at="2026-12-19T08:00:00Z", title="Uno")
            put("ep-20261219-0702", status="pending", title="Dos")
            event("settime", episode="ep-20261219-0702", at="2026-12-20T15:30:00Z", tz="Europe/Madrid")
            m = main_mod.meta("ep-20261219-0702")
            assert m["status"] == "approved" and m["approved_via"] == "web"           # a time approves it
            assert m["publish_at"] == "2026-12-20T15:30:00Z" and m["publish_tz"] == "Europe/Madrid"
            assert "Programado desde la web: Dos. Sale el dom 20 dic, 16:30 (Europe/Madrid)." in sent[-1]
            # approved earlier than #0701? doesn't matter: a timed video is out of the automatic queue
            put("ep-20261219-0701", status="approved", approved_at="2026-12-19T23:00:00Z", title="Uno")
            assert main_mod.next_approved("es") == "ep-20261219-0701"
            event("settime", episode="ep-20261219-0702", at="2026-12-20 15:30")   # bad format: refused
            assert main_mod.meta("ep-20261219-0702")["publish_at"] == "2026-12-20T15:30:00Z"

            # back to automatic
            event("settime", episode="ep-20261219-0702", at=None)
            m = main_mod.meta("ep-20261219-0702")
            assert "publish_at" not in m and m["status"] == "approved" and "Vuelve a los horarios automáticos" in sent[-1]
            assert main_mod.next_approved("es") == "ep-20261219-0702"                 # approved first: queue again

            # the wake-up: only for the time that is still set
            event("settime", episode="ep-20261219-0702", at="2026-12-20T15:30:00Z")
            event("publish_at", episode="ep-20261219-0702", at="2026-12-20T14:00:00Z")   # an old time: ignored
            assert published == []
            event("publish_at", episode="ep-20261219-0702", at="2026-12-20T15:30:00Z")
            assert published == [("ep-20261219-0702", "web")]
            m = main_mod.meta("ep-20261219-0702")
            assert "publish_at" not in m and m["publish_at_chosen"] == "2026-12-20T15:30:00Z"

            # missing keys: not published, back to the automatic slots, and WhatsApp says so
            config.ready_platforms = lambda cfg: []
            put("ep-20261219-0703", status="approved", approved_at="2026-12-19T08:00:00Z", title="Tres",
                publish_at="2026-12-20T09:00:00Z")
            event("publish_at", episode="ep-20261219-0703", at="2026-12-20T09:00:00Z")
            assert published == [("ep-20261219-0702", "web")] and "publish_at" not in main_mod.meta("ep-20261219-0703")
            assert "no salió a su hora" in sent[-1]
            config.ready_platforms = lambda cfg: ["youtube"]

            # a wake-up that never came: caught by the hourly safety net 20 min after the time
            put("ep-20261219-0704", status="approved", publish_at="2026-12-19T10:00:00Z", title="Cuatro")
            at = lambda h, mi: dt.datetime(2026, 12, 19, h, mi, tzinfo=UTC)  # noqa: E731
            assert main_mod.overdue_timed(at(10, 15)) == [] and main_mod.overdue_timed(at(10, 25)) == ["ep-20261219-0704"]

            # the gate: publishes now if the time has come, refuses a wake-up far too early
            past = (dt.datetime.now(UTC) - dt.timedelta(minutes=1)).strftime("%Y-%m-%dT%H:%M:00Z")
            future = (dt.datetime.now(UTC) + dt.timedelta(hours=2)).strftime("%Y-%m-%dT%H:%M:00Z")
            assert gate(past) == "go=true" and gate(future) == "go=false" and gate("soon") == "go=false"

            # the clock test: one WhatsApp line with the times, nothing else changes
            n = len(published)
            event("clocktest", at="2026-12-19T15:30:00Z", fired="2026-12-19T15:30:41Z", tz="Europe/Madrid")
            assert "Prueba del reloj" in sent[-1] and "pedida para el sáb 19 dic, 16:30 (Europe/Madrid)" in sent[-1]
            assert len(published) == n
        finally:
            main_mod.EP, main_mod.publish, config.ready_platforms, wa_mod.WA = saved[:4]
            os.environ.clear()
            os.environ.update(saved[4])


def test_whatsapp_window():
    """Outside WhatsApp's 24 h window the approval must go out as the template (the interactive message is
    accepted with 200 and silently dropped). The window is judged from your last ✅/❌ tap."""
    saved = main_mod.EP
    with tempfile.TemporaryDirectory() as tmp:
        try:
            def put(eid, **m):
                os.makedirs(os.path.join(tmp, eid))
                with open(os.path.join(tmp, eid, "meta.json"), "w", encoding="utf-8") as f:
                    json.dump(m, f)
            main_mod.EP = tmp
            morning = dt.datetime(2026, 12, 16, 7, 10, tzinfo=UTC)
            assert not main_mod.wa_window_open(morning)                     # no tap at all
            put("ep-20261212-0703", status="published", approved_at="2026-12-12T09:33:17Z")
            put("ep-20261212-0710", status="published", approved_at="2026-12-12T09:35:15Z")
            assert main_mod.last_owner_tap() == "2026-12-12T09:35:15Z"
            assert not main_mod.wa_window_open(morning)                     # 4 days later: the Dec 16 case
            put("ep-20261215-0900", status="skipped", skipped_at="2026-12-15T09:00:00Z")
            assert main_mod.wa_window_open(morning)                         # tapped ❌ 22 h earlier
        finally:
            main_mod.EP = saved

    from hangar.whatsapp import WA, WAError
    wa = object.__new__(WA)
    wa.template, wa.lang = "video_listo", "es"
    wa.upload = lambda path, mime: "MEDIA"
    sent = []

    def ok(p):
        sent.append(p["type"])
        return {}
    wa._send = ok
    assert wa.approval("ep-1", "T", "por_que", [], "p.mp4", window_open=False) == "template" and sent == ["template"]
    sent.clear()
    assert wa.approval("ep-1", "T", "por_que", [], "p.mp4", window_open=True) == "interactive"
    assert sent == ["interactive"]

    def no_template(p):
        sent.append(p["type"])
        if p["type"] == "template":
            raise WAError(132001, "Template name does not exist in the translation")
        return {}
    sent.clear()
    wa._send = no_template
    assert wa.approval("ep-1", "T", "por_que", [], "p.mp4", window_open=False) == "interactive"
    assert sent == ["template"] * 4 + ["interactive"]                      # es, es_ES, es_MX, es_AR, then interactive

    langs = []

    def only_spain(p):  # the template exists only as "Spanish (SPA)": found without any setting
        sent.append(p["type"])
        if p["type"] == "template":
            langs.append(p["template"]["language"]["code"])
            if langs[-1] != "es_ES":
                raise WAError(132001, "Template name does not exist in the translation")
        return {}
    sent.clear()
    wa._send = only_spain
    assert wa.approval("ep-1", "T", "por_que", [], "p.mp4", window_open=False) == "template"
    assert langs == ["es", "es_ES"] and sent == ["template", "template"]

    def outside(p):
        sent.append(p["type"])
        if p["type"] == "interactive":
            raise WAError(131047, "Re-engagement message")
        return {}
    sent.clear()
    wa._send = outside
    assert wa.approval("ep-1", "T", "por_que", [], "p.mp4", window_open=True) == "template"
    assert sent == ["interactive", "template"]


def test_auto_approve():
    """publish.auto_approve approves only a pending video with no warnings and a fact-check "ok"; an automatic
    approval is not a WhatsApp tap, so it never opens the 24 h window."""
    saved = main_mod.EP
    with tempfile.TemporaryDirectory() as tmp:
        try:
            def put(eid, verdict="ok", **m):
                os.makedirs(os.path.join(tmp, eid))
                with open(os.path.join(tmp, eid, "meta.json"), "w", encoding="utf-8") as f:
                    json.dump(m, f)
                with open(os.path.join(tmp, eid, "episode.json"), "w", encoding="utf-8") as f:
                    json.dump({"fact_check": {"verdict": verdict}} if verdict else {}, f)
            main_mod.EP = tmp
            cfg = config.load()
            put("ep-1", status="pending", flags=[])
            put("ep-2", status="pending", flags=["line 3: speech check 0.40"])
            put("ep-3", status="pending", flags=[], verdict="fix")
            put("ep-4", status="pending", flags=[], verdict=None)
            put("ep-5", status="skipped", flags=[])
            assert main_mod.auto_approve_block("ep-1", cfg) == ""
            assert "warning" in main_mod.auto_approve_block("ep-2", cfg)
            assert "fix" in main_mod.auto_approve_block("ep-3", cfg)
            assert "missing" in main_mod.auto_approve_block("ep-4", cfg)
            assert "skipped" in main_mod.auto_approve_block("ep-5", cfg)
            off = {**cfg, "publish": {**cfg["publish"], "auto_approve": False}}
            assert main_mod.auto_approve_block("ep-1", off) == "auto_approve is off"
            put("ep-6", status="approved", approved_at="2026-12-27T07:15:00Z", approved_via="auto")
            assert main_mod.last_owner_tap() is None
        finally:
            main_mod.EP = saved


def test_natural_pauses():
    import numpy as np
    from hangar.voice import trim_pauses
    sr = 48000
    tone = lambda s: np.sin(np.arange(int(s * sr)) * 0.05).astype(np.float32) * .5  # noqa: E731
    gap = lambda s: np.zeros(int(s * sr), np.float32)  # noqa: E731
    a = np.concatenate([tone(.5), gap(.6), tone(.5), gap(.3), tone(.5), gap(2.0), tone(.5)])
    flat = trim_pauses(a, sr, .25, .09)                                   # Spanish: every pause → 0.18 s
    nat = trim_pauses(a, sr, .22, .09, ratio=.35, max_pause=.45)          # Urdu/Hindi: shortened in proportion
    assert abs(len(flat) / sr - (2.0 + 3 * .18)) < .05
    assert abs(len(nat) / sr - (2.0 + (.22 + .38 * .35) + (.22 + .08 * .35) + .45)) < .05


def test_youtube_channel_guard():
    from hangar.publish.youtube import check_channel

    class Svc:
        def __init__(self, title=None, fail=False):
            self.title, self.fail = title, fail

        def channels(self):
            return self

        def list(self, **kw):
            return self

        def execute(self):
            if self.fail:
                raise RuntimeError("403 insufficient authentication scopes")
            return {"items": [{"snippet": {"title": self.title}}]}

    ur = config.channel(config.load(), "ur")
    assert check_channel(Svc("Hangar Ke Raaz"), ur, log=lambda *_: None) == "Hangar Ke Raaz"
    try:
        check_channel(Svc("Datos del Hangar"), ur, log=lambda *_: None)
        raise AssertionError("an Urdu video went to the Spanish channel")
    except RuntimeError as e:
        assert "Datos del Hangar" in str(e)
    assert check_channel(Svc(fail=True), ur, log=lambda *_: None) is None   # upload-only login: can't tell


def test_alignment_helpers():
    from hangar.voice import _fuzzy_pairs, _norm, _spread_gaps
    A = ["".join(_norm(w, "ur")) for w in "کھڑکی کے اس چھوٹے سے سوراخ".split()]
    B = ["".join(_norm(w, "ur")) for w in "کیرکی کس چھوٹی سی سوراخ".split()]   # misheard + merged, as Whisper does
    p = _fuzzy_pairs(A, B)
    assert sorted(p) == list(range(6)), p                       # every script word got a time (merge used)
    assert p[0][0] == 0 and p[3] == (2, 2, 0.0, 1.0) and p[5] == (4, 4, 0.0, 1.0), p
    assert all(p[i] <= p[j] for i in p for j in p if i < j)
    t = _spread_gaps([(0.0, .5), None, None, (1.5, 2.0)], [2, 2, 2, 2], 3.0)
    assert t[1] == (.5, 1.0) and t[2] == (1.0, 1.5)


if __name__ == "__main__":
    for name, fn in list(globals().items()):
        if name.startswith("test_"):
            fn()
    print("ok")
