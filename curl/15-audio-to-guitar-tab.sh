#!/usr/bin/env bash
# Converts an audio file (MP3, WAV, FLAC, M4A, AAC, OGG, OPUS, AIFF, WebM)
# into a guitar tab PDF (default) or pdf-sheet, ascii-tab, melody-json, midi, musicxml.
# Usage: ./15-audio-to-guitar-tab.sh <audio_file> [output=pdf-tab] [instrument=guitar] [tuning=standard]
# Prints the job as JSON; use 04-poll-job.sh and 06-download-result.sh to fetch the file.
set -euo pipefail
. "$(dirname "$0")/_common.sh"

FILE="${1:?usage: ./15-audio-to-guitar-tab.sh <audio_file> [output=pdf-tab] [instrument=guitar] [tuning=standard]}"
OUTPUT="${2:-pdf-tab}"
INSTRUMENT="${3:-guitar}"
TUNING="${4:-standard}"

OPTIONS="{\"instrument\":\"${INSTRUMENT}\",\"tuning\":\"${TUNING}\"}"

curl -sS -D /dev/stderr -X POST "$API/jobs" \
  ${AUTH[@]+"${AUTH[@]}"} \
  -H "Idempotency-Key: $(idempotency_key)" \
  -F "file=@${FILE}" \
  -F "inputFormat=audio-file" \
  -F "output=${OUTPUT}" \
  -F "options=${OPTIONS}"
echo
