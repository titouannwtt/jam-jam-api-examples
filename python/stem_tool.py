"""Stem Separation API (/v1/stem-tool/*): capabilities, submit, poll and signed download URLs."""
from __future__ import annotations

import json
import sys
import time
from pathlib import Path

from jamjam import idempotency_key, main, request

FINAL = {"done", "failed", "cancelled", "expired"}


def run() -> None:
    args = sys.argv[1:]
    cmd = args[0] if args else "capabilities"
    if cmd == "capabilities":
        print(json.dumps(request("GET", "/stem-tool/capabilities").json(), indent=2))
        return
    if cmd != "separate" or len(args) < 2:
        raise ValueError("Usage: python stem_tool.py {capabilities | separate <audio-file> [fast|quality] [2|4] [mp3|flac]}")
    path = Path(args[1])
    model = args[2] if len(args) > 2 else "fast"
    stems = args[3] if len(args) > 3 else "4"
    fmt = args[4] if len(args) > 4 else "mp3"
    with path.open("rb") as fh:
        job = request(
            "POST",
            "/stem-tool/jobs",
            headers={"Idempotency-Key": idempotency_key()},
            files={"file": (path.name, fh)},
            data={"model": model, "stems": stems, "format": fmt},
        ).json()
    print(f"submitted stem job {job['id']} ({job['state']})")
    while job["state"] not in FINAL:
        time.sleep(3)
        job = request("GET", f"/stem-tool/jobs/{job['id']}").json()
        print(f"{job['state']} {round(job.get('processedSeconds', 0))}/{round(job.get('durationSeconds', 0))}s")
    if job["state"] != "done":
        print(json.dumps(job, indent=2))
        return
    zip_info = request("GET", f"/stem-tool/jobs/{job['id']}/files/stems.zip").json()
    print("Signed ZIP URL (valid ~60s):", zip_info["url"])


if __name__ == "__main__":
    main(run)
