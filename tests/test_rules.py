"""Plain-assert checks for the B5 follow-line rule and the publish gap guard. Run: python3 tests/test_rules.py"""
import datetime as dt
import json
import os
import sys
import tempfile

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import hangar.__main__ as main_mod  # noqa: E402
from hangar import script  # noqa: E402

UTC = dt.timezone.utc


def test_follow_line():
    lines = [{"text": "uno dos tres cuatro cinco seis siete ocho nueve diez"}] * 5
    good = {"style": "b5", "lines": lines + [{"text": script.FOLLOW_LINE}]}
    bad = {"style": "b5", "lines": lines + [{"text": "Otra línea final."}]}
    assert not [p for p in script.problems_b5(good) if "last line" in p]
    assert [p for p in script.problems_b5(bad) if "last line" in p]


def test_too_soon():
    saved = main_mod.EP
    with tempfile.TemporaryDirectory() as tmp:
        try:
            pub = "ep-20261211-1000"
            os.makedirs(os.path.join(tmp, pub))
            os.makedirs(os.path.join(tmp, "ep-20261211-1100"))
            with open(os.path.join(tmp, pub, "meta.json"), "w", encoding="utf-8") as f:
                json.dump({"status": "published", "published_at": "2026-12-11T10:00:00Z"}, f)
            with open(os.path.join(tmp, "ep-20261211-1100", "meta.json"), "w", encoding="utf-8") as f:
                json.dump({"status": "approved"}, f)
            main_mod.EP = tmp
            msg = main_mod.too_soon(now_utc=dt.datetime(2026, 12, 11, 12, 0, tzinfo=UTC))
            assert isinstance(msg, str) and "2 h 0 min" in msg
            assert main_mod.too_soon(now_utc=dt.datetime(2026, 12, 11, 14, 1, tzinfo=UTC)) is None
            assert main_mod.too_soon(skip=pub, now_utc=dt.datetime(2026, 12, 11, 12, 0, tzinfo=UTC)) is None
        finally:
            main_mod.EP = saved


if __name__ == "__main__":
    test_follow_line()
    test_too_soon()
    print("ok")
