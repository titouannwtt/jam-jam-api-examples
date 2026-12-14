"""Converts an audio file (MP3, WAV, FLAC, M4A, AAC, OGG, OPUS, AIFF, WebM) to a guitar tab PDF
or to pdf-sheet, ascii-tab, melody-json, midi, musicxml.

  python audio_to_guitar_tab.py <audio_path> [--output pdf-tab] [--instrument guitar] [--tuning standard] [--capo 0] [--detail balanced]
"""
import argparse
import json
from pathlib import Path

from jamjam import create_job, download_result, main, wait_for_job


def run():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("audio_path")
    parser.add_argument(
        "--output",
        default="pdf-tab",
        choices=["pdf-tab", "pdf-sheet", "ascii-tab", "melody-json", "midi", "musicxml"],
    )
    parser.add_argument("--instrument", default="guitar")
    parser.add_argument("--tuning", default="standard")
    parser.add_argument("--capo", default=None)
    parser.add_argument("--detail", default="balanced", choices=["simple", "balanced", "full"])
    parser.add_argument("--start-sec", type=float, default=None)
    parser.add_argument("--end-sec", type=float, default=None)
    args = parser.parse_args()

    options = {
        "instrument": args.instrument,
        "tuning": args.tuning,
        "detail": args.detail,
    }
    if args.capo is not None:
        options["capo"] = "auto" if args.capo == "auto" else int(args.capo)
    if args.start_sec is not None:
        options["startSec"] = args.start_sec
    if args.end_sec is not None:
        options["endSec"] = args.end_sec

    fields = {
        "inputFormat": "audio-file",
        "output": args.output,
        "options": json.dumps(options),
    }
    with open(args.audio_path, "rb") as handle:
        job = create_job(data=fields, files={"file": (Path(args.audio_path).name, handle)})

    print("job:", job["id"], f"({job['inputFormat']} -> {job['outputFormat']}), expires {job['expiresAt']}")
    job = wait_for_job(job["id"])

    if job["phase"] != "done":
        problem = job.get("problem") or {}
        raise SystemExit(
            f"not done: {job['phase']} {problem.get('code', '')} {problem.get('detail') or problem.get('title', '')}"
        )
    print("artifacts:", ", ".join(f"{a['filename']} ({a['mediaType']}, {a['bytes']} bytes)" for a in job["artifacts"]))
    print("saved:", download_result(job["id"]))


main(run)
