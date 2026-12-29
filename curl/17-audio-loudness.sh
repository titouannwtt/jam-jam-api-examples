#!/usr/bin/env bash
# Native ITU-R BS.1770-4 Loudness & 4x True Peak measurement (POST /v1/audio/loudness).
# Requires an API key with the mastering:read scope.
# Usage: curl/17-audio-loudness.sh samples/test-tone.wav
set -euo pipefail
source "$(dirname "$0")/_common.sh"

file="${1:?Usage: $0 <audio-file>}"
curl -fsS -D /dev/stderr -X POST "${API}/audio/loudness" \
  "${AUTH[@]}" \
  -F "file=@${file}"
echo
