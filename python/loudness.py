"""Native ITU-R BS.1770-4 Loudness & 4x True Peak measurement (POST /v1/audio/loudness)."""
from __future__ import annotations

import json
import sys
from pathlib import Path

from jamjam import main, request


def run() -> None:
    if len(sys.argv) < 2:
        raise ValueError("Usage: python loudness.py <audio-file>")
    path = Path(sys.argv[1])
    with path.open("rb") as fh:
        res = request("POST", "/audio/loudness", files={"file": (path.name, fh)})
    print(f"loudness quota remaining: {res.headers.get('X-Loudness-Quota-Remaining', 'n/a')}")
    print(json.dumps(res.json(), indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main(run)
