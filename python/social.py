"""Public Social Profiles API (read-only, requires social:read scope)."""
from __future__ import annotations

import json
import sys
from urllib.parse import quote

from jamjam import main, request


def run() -> None:
    args = sys.argv[1:]
    cmd = args[0] if args else "profile"
    if cmd == "following":
        print(json.dumps(request("GET", "/me/following", params={"limit": 20}).json(), indent=2))
        return
    if len(args) < 2:
        raise ValueError("Usage: python social.py {profile|songs|playlists} <handle>")
    handle = quote(args[1], safe="")
    if cmd == "profile":
        res = request("GET", f"/users/{handle}")
    elif cmd == "songs":
        res = request("GET", f"/users/{handle}/songs", params={"limit": 20})
    elif cmd == "playlists":
        res = request("GET", f"/users/{handle}/playlists", params={"limit": 20})
    else:
        raise ValueError("Unknown command")
    print(json.dumps(res.json(), indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main(run)
