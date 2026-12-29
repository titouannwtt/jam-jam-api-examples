"""AI Music Detection API (/v1/ai-music/*): availability, submit, poll and verdict handling.
Verdicts returned to API keys: 'signals-detected', 'no-signals' or 'inconclusive'.
"""
from __future__ import annotations

import json
import sys
import time
from pathlib import Path

from jamjam import main, request

FINAL = {"done", "failed", "cancelled"}


def run() -> None:
    args = sys.argv[1:]
    cmd = args[0] if args else "availability"
    if cmd == "availability":
        print(json.dumps(request("GET", "/ai-music/availability").json(), indent=2))
        return
    if cmd == "history":
        print(json.dumps(request("GET", "/ai-music/history").json(), indent=2))
        return
    if cmd != "analyze" or len(args) < 2:
        raise ValueError("Usage: python ai_music.py {availability | analyze <audio-file> | history}")
    path = Path(args[1])
    with path.open("rb") as fh:
        job = request("POST", "/ai-music/jobs", files={"file": (path.name, fh)}).json()
    print(f"submitted AI detection job {job['id']} ({job['state']})")
    while job["state"] not in FINAL:
        time.sleep(2.5)
        job = request("GET", f"/ai-music/jobs/{job['id']}").json()
        print(f"{job['state']} {job.get('progress', 0)}%")
    if (job.get("result") or {}).get("verdict") == "inconclusive":
        print("Verdict is inconclusive: acoustic analyses disagreed or remained near threshold.")
    print(json.dumps(job, indent=2))


if __name__ == "__main__":
    main(run)
