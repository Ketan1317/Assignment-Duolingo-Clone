#!/usr/bin/env bash

public_health() (
  set -euo pipefail
  local backend_url="${1%/}" frontend_url="${2%/}" response code
  response=$(mktemp -d)
  trap 'rm -rf -- "$response"' EXIT
  for _ in {1..8}; do
    if code=$(curl --disable --silent --proto '=https' --connect-timeout 4 --max-time 8 \
        --header "Origin: $frontend_url" --header 'Cache-Control: no-cache' \
        --dump-header "$response/headers" --output "$response/body" --write-out '%{http_code}' \
        "$backend_url/health?deployment_check=$(date +%s%N)") &&
        [[ $code == 200 ]] &&
        awk -v origin="$frontend_url" '
          tolower($1) == "access-control-allow-origin:" {
            sub(/\r$/, "", $2); if ($2 == origin) found = 1
          }
          END { exit !found }
        ' "$response/headers" &&
        python3 -c '
import json, sys
with open(sys.argv[1]) as body:
    health = json.load(body)
sys.exit(not (health.get("status") == "ok" and health.get("db") == "connected"))
' "$response/body" 2>/dev/null; then
      return 0
    fi
    sleep 5
  done
  echo "Public backend health or production CORS check failed." >&2
  return 1
)

if [[ ${BASH_SOURCE[0]:-} == "$0" ]]; then
  public_health "$@"
fi
