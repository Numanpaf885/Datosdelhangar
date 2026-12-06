"""Check your Instagram token and print the IG_USER_ID secret.

  IG_TOKEN=... python setup/instagram_check.py
"""
import os
import sys

import requests

tok = os.environ.get("IG_TOKEN") or sys.exit("Set IG_TOKEN first")
r = requests.get("https://graph.instagram.com/v23.0/me", params={"fields": "user_id,username,account_type",
                                                                  "access_token": tok}, timeout=30)
print(r.status_code, r.json())
if r.ok:
    print("\nIG_USER_ID =", r.json().get("user_id"))
    if r.json().get("account_type") not in ("BUSINESS", "MEDIA_CREATOR"):
        print("Warning: switch the account to Professional (Creator) in the Instagram app.")
