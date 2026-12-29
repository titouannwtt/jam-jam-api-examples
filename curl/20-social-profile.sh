#!/usr/bin/env bash
# Public Social Profiles API (read-only, requires social:read scope).
# Usage:
#   curl/20-social-profile.sh profile <handle>
#   curl/20-social-profile.sh songs <handle>
#   curl/20-social-profile.sh playlists <handle>
#   curl/20-social-profile.sh following
set -euo pipefail
source "$(dirname "$0")/_common.sh"

cmd="${1:-profile}"
case "$cmd" in
  profile)
    handle="${2:?Usage: $0 profile <handle>}"
    curl -fsS "${AUTH[@]}" "${API}/users/${handle}"
    ;;
  songs)
    handle="${2:?Usage: $0 songs <handle>}"
    curl -fsS "${AUTH[@]}" "${API}/users/${handle}/songs?limit=20"
    ;;
  playlists)
    handle="${2:?Usage: $0 playlists <handle>}"
    curl -fsS "${AUTH[@]}" "${API}/users/${handle}/playlists?limit=20"
    ;;
  following)
    curl -fsS "${AUTH[@]}" "${API}/me/following?limit=20"
    ;;
  *)
    echo "Usage: $0 {profile|songs|playlists|following} [handle]" >&2
    exit 2
    ;;
esac
echo
