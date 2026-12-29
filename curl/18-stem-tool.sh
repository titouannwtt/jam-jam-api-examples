#!/usr/bin/env bash
# Stem Separation API (/v1/stem-tool/*): capabilities, submit, poll and download signed file links.
# Usage:
#   curl/18-stem-tool.sh capabilities
#   curl/18-stem-tool.sh submit <audio-file> [fast|quality] [2|4] [mp3|flac]
#   curl/18-stem-tool.sh status <job_id>
#   curl/18-stem-tool.sh file <job_id> [vocals.mp3|stems.zip]
set -euo pipefail
source "$(dirname "$0")/_common.sh"

cmd="${1:-capabilities}"
case "$cmd" in
  capabilities)
    curl -fsS "${AUTH[@]}" "${API}/stem-tool/capabilities"
    ;;
  submit)
    file="${2:?Usage: $0 submit <audio-file> [fast|quality] [2|4] [mp3|flac]}"
    model="${3:-fast}"
    stems="${4:-4}"
    format="${5:-mp3}"
    curl -fsS -X POST "${API}/stem-tool/jobs" \
      "${AUTH[@]}" \
      -H "Idempotency-Key: $(idempotency_key)" \
      -F "file=@${file}" \
      -F "model=${model}" \
      -F "stems=${stems}" \
      -F "format=${format}"
    ;;
  status)
    id="${2:?Usage: $0 status <job_id>}"
    curl -fsS "${AUTH[@]}" "${API}/stem-tool/jobs/${id}"
    ;;
  file)
    id="${2:?Usage: $0 file <job_id> <filename>}"
    name="${3:-stems.zip}"
    curl -fsS "${AUTH[@]}" "${API}/stem-tool/jobs/${id}/files/${name}"
    ;;
  *)
    echo "Usage: $0 {capabilities|submit|status|file} [args...]" >&2
    exit 2
    ;;
esac
echo
