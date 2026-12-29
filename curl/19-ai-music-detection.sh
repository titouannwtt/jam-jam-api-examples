#!/usr/bin/env bash
# AI Music Detection API (/v1/ai-music/*): availability, submit, status and history.
# Verdicts returned to API keys: "signals-detected", "no-signals" or "inconclusive".
# Usage:
#   curl/19-ai-music-detection.sh availability
#   curl/19-ai-music-detection.sh submit <audio-file>
#   curl/19-ai-music-detection.sh status <job_id>
#   curl/19-ai-music-detection.sh history
set -euo pipefail
source "$(dirname "$0")/_common.sh"

cmd="${1:-availability}"
case "$cmd" in
  availability)
    curl -fsS "${AUTH[@]}" "${API}/ai-music/availability"
    ;;
  submit)
    file="${2:?Usage: $0 submit <audio-file>}"
    curl -fsS -X POST "${API}/ai-music/jobs" \
      "${AUTH[@]}" \
      -F "file=@${file}"
    ;;
  status)
    id="${2:?Usage: $0 status <job_id>}"
    curl -fsS "${AUTH[@]}" "${API}/ai-music/jobs/${id}"
    ;;
  history)
    curl -fsS "${AUTH[@]}" "${API}/ai-music/history"
    ;;
  *)
    echo "Usage: $0 {availability|submit|status|history} [args...]" >&2
    exit 2
    ;;
esac
echo
