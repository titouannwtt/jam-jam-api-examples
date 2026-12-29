#!/usr/bin/env bash
# Music Theory API: public lookups (tunings, scales, chords) + authenticated transpose & key detection.
# Usage:
#   curl/16-theory.sh tunings [guitar] [440]
#   curl/16-theory.sh scales [D] [dorian]
#   curl/16-theory.sh chord [Am7]
#   curl/16-theory.sh transpose [2]
#   curl/16-theory.sh detect-key
set -euo pipefail
source "$(dirname "$0")/_common.sh"

cmd="${1:-tunings}"
case "$cmd" in
  tunings)
    inst="${2:-guitar}"
    a4="${3:-440}"
    curl -fsS "${AUTH[@]}" "${API}/theory/tunings?instrument=${inst}&a4=${a4}"
    ;;
  scales)
    root="${2:-D}"
    id="${3:-dorian}"
    curl -fsS "${AUTH[@]}" "${API}/theory/scales?root=${root}&id=${id}"
    ;;
  chord)
    symbol="${2:-Am7}"
    encoded="$(python3 -c 'import sys,urllib.parse; print(urllib.parse.quote(sys.argv[1], safe=""))' "$symbol")"
    curl -fsS "${AUTH[@]}" "${API}/theory/chords/${encoded}"
    ;;
  transpose)
    semitones="${2:-2}"
    curl -fsS -X POST "${API}/theory/transpose" \
      "${AUTH[@]}" \
      -H "Content-Type: application/json" \
      -d "{\"text\":\"[Am]Amazing [F]grace how [C]sweet the [G/B]sound\",\"semitones\":${semitones},\"suggestCapo\":true}"
    ;;
  detect-key)
    curl -fsS -X POST "${API}/theory/detect-key" \
      "${AUTH[@]}" \
      -H "Content-Type: application/json" \
      -d '{"chords":["Am","F","C","G","Am"]}'
    ;;
  *)
    echo "Usage: $0 {tunings|scales|chord|transpose|detect-key} [args...]" >&2
    exit 2
    ;;
esac
echo
