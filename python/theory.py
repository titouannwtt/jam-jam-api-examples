"""Music Theory API examples: tunings, scales, chords, ChordPro transposition + Capo, key detection."""
from __future__ import annotations

import json
import sys
from urllib.parse import quote

from jamjam import main, request


def run() -> None:
    args = sys.argv[1:]
    cmd = args[0] if args else "tunings"
    if cmd == "tunings":
        inst = args[1] if len(args) > 1 else "guitar"
        a4 = args[2] if len(args) > 2 else "440"
        res = request("GET", "/theory/tunings", params={"instrument": inst, "a4": a4})
    elif cmd == "scales":
        root = args[1] if len(args) > 1 else "D"
        scale_id = args[2] if len(args) > 2 else "dorian"
        res = request("GET", "/theory/scales", params={"root": root, "id": scale_id})
    elif cmd == "chord":
        symbol = args[1] if len(args) > 1 else "Am7"
        res = request("GET", f"/theory/chords/{quote(symbol, safe='')}")
    elif cmd == "transpose":
        semitones = int(args[1]) if len(args) > 1 else 2
        res = request(
            "POST",
            "/theory/transpose",
            json={
                "text": "[Am]Amazing [F]grace how [C]sweet the [G/B]sound",
                "semitones": semitones,
                "suggestCapo": True,
            },
        )
    elif cmd == "detect-key":
        res = request("POST", "/theory/detect-key", json={"chords": ["Am", "F", "C", "G", "Am"]})
    else:
        raise ValueError("Usage: python theory.py {tunings|scales|chord|transpose|detect-key} [args...]")
    print(json.dumps(res.json(), indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main(run)
