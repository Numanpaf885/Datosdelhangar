"""Check your Instagram System-User token (EAA...) and print the IG_USER_ID secret.

  IG_TOKEN=... python setup/instagram_check.py

Uses the Instagram API with Facebook Login on graph.facebook.com.
"""
import os
import sys

import requests

G = "https://graph.facebook.com/v23.0"
tok = os.environ.get("IG_TOKEN") or sys.exit("Set IG_TOKEN first")
auth = {"Authorization": f"Bearer {tok}"}

me = requests.get(f"{G}/me", params={"fields": "id,name"}, headers=auth, timeout=30)
print("token:", me.status_code, me.json())
if not me.ok:
    sys.exit("The token doesn't work. Generate a new System-User token (it starts with EAA).")

found = []
r = requests.get(f"{G}/me/assigned_instagram_accounts", params={"fields": "id,username"}, headers=auth, timeout=30)
print("assigned_instagram_accounts:", r.status_code, r.json())
if r.ok:
    found += [(a["id"], a.get("username")) for a in r.json().get("data", []) if a.get("id")]
r = requests.get(f"{G}/me/accounts", params={"fields": "name,instagram_business_account{id,username}"},
                 headers=auth, timeout=30)
if r.ok:
    found += [(p["instagram_business_account"]["id"], p["instagram_business_account"].get("username"))
              for p in r.json().get("data", []) if p.get("instagram_business_account")]

for iid, name in dict.fromkeys(found):
    q = requests.get(f"{G}/{iid}/content_publishing_limit", params={"fields": "quota_usage"}, headers=auth, timeout=30)
    if q.ok:
        print(f"\nIG_USER_ID = {iid}   (@{name}, can publish)")
        break
    print(f"id {iid} (@{name}) can't publish with this token: {q.json()}")
else:
    print("\nNo Instagram account this token can publish to. Assign the account (and its Page) to the system user.")
