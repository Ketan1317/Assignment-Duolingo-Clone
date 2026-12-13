#!/usr/bin/env bash
set -euo pipefail
umask 077

cd "$1"
image=$2
arch=$3
region=$4
commit=$5
run_number=$6
backend_url=$7
frontend_url=$8
state="$PWD/.backend-deploy"
database="$PWD/data/duolingo.db"
override="$state/image.compose.yml"
rollback_image=duolingo-backend-rollback:previous
candidate_name="duolingo-backend-check-$run_number"

# Keep credentials, backups and command output accessible only to root.
[[ -d $state && ! -L $state && $(stat -c '%u:%a' "$state") == 0:700 ]]
exec 9>"$state/lock"
flock -n 9 || { echo "Another backend deployment holds the host lock." >&2; exit 1; }
exec >>"$state/deploy.log" 2>&1
echo "$(date -Is) Starting backend deployment for $commit."

if [[ -f $state/run-number ]] && (( run_number < $(<"$state/run-number") )); then
  echo "Refusing a deployment older than the last admitted run."
  exit 1
fi

# Use exactly the same files (in the same order) as the existing Compose project.
project=$(<"$state/project-name")
[[ $project =~ ^[a-z0-9][a-z0-9_-]*$ ]]
compose=(docker compose --project-directory "$PWD" --project-name "$project")
files=()
while IFS= read -r compose_file || [[ -n $compose_file ]]; do
  [[ $compose_file =~ ^[a-zA-Z0-9_./-]+$ && -f $compose_file ]]
  files+=(-f "$compose_file")
done < "$state/compose-files"
(( ${#files[@]} > 0 ))
compose+=("${files[@]}")
previous=$("${compose[@]}" ps --all --quiet backend)
[[ -n $previous && $previous != *$'\n'* && -f $database && ! -L $database ]]

# Refuse a different data mount, database URL, or a host-networked backend.
docker inspect "$previous" | python3 -I -c '
import json, sys
container, = json.load(sys.stdin)
mounts = [m for m in container["Mounts"] if m["Destination"] == "/data"]
assert len(mounts) == 1
assert mounts[0]["Type"] == "bind" and mounts[0]["RW"] and mounts[0]["Source"] == sys.argv[1]
assert "DATABASE_URL=sqlite:////data/duolingo.db" in container["Config"]["Env"]
assert container["HostConfig"]["NetworkMode"] != "host"
' "$PWD/data"
"${compose[@]}" config --format json | python3 -I -c '
import json, os, sys
backend = json.load(sys.stdin)["services"]["backend"]
assert backend.get("network_mode") != "host"
assert not str(backend.get("network_mode", "")).startswith(("service:", "container:"))
data, = [v for v in backend["volumes"] if v["target"] == "/data"]
assert data["type"] == "bind" and not data.get("read_only")
assert os.path.realpath(data["source"]) == sys.argv[1]
assert backend.get("environment", {}).get("DATABASE_URL", "sqlite:////data/duolingo.db") == "sqlite:////data/duolingo.db"
assert not backend.get("platform") or backend["platform"] == "linux/" + sys.argv[2]
assert not backend.get("command") and not backend.get("entrypoint")
' "$PWD/data" "$arch"

docker_arch=$(docker info --format '{{.Architecture}}')
case "$docker_arch:$arch" in
  x86_64:amd64|amd64:amd64|aarch64:arm64|arm64:arm64) ;;
  *) echo "Docker host architecture differs from EC2 metadata."; exit 1 ;;
esac

work=$(mktemp -d "$state/work.XXXXXXXX")
backup="$state/backups/$(date -u +%Y%m%dT%H%M%S)-$commit-${work##*.}.sqlite3"
mkdir -p "$state/backups"
previous_id=$(docker inspect --format '{{.Image}}' "$previous")
phase=untouched
revision_before=
revision_after=
candidate_started=false

write_override() {
  printf 'services:\n  backend:\n    image: "%s"\n' "$1" > "$2"
}

sqlite_state() {
  python3 -I - "$1" "$database" "$backup" <<'PY'
from contextlib import closing
from pathlib import Path
import sqlite3
import sys

action, database, backup = sys.argv[1:]

def read_database(path):
    return sqlite3.connect(Path(path).as_uri() + "?mode=ro", uri=True, timeout=10)

def check(database):
    if database.execute("PRAGMA quick_check").fetchall() != [("ok",)]:
        raise RuntimeError("SQLite integrity check failed")

if action == "backup":
    with closing(read_database(database)) as source, closing(sqlite3.connect(backup)) as destination:
        source.backup(destination)
        check(destination)
elif action == "restore":
    live_uri = Path(database).as_uri() + "?mode=rw"
    with closing(read_database(backup)) as source, closing(sqlite3.connect(live_uri, uri=True)) as destination:
        check(source)
        source.backup(destination)
        check(destination)
elif action == "revision":
    with closing(read_database(database)) as source:
        revisions = source.execute("SELECT version_num FROM alembic_version ORDER BY version_num").fetchall()
        if not revisions:
            raise RuntimeError("Production database has no Alembic revision")
        print(",".join(revision for revision, in revisions))
PY
}

local_health() {
  local container=$1
  for _ in {1..20}; do
    if timeout 8 docker exec "$container" python -I -c '
import json, os, urllib.request
with urllib.request.urlopen("http://127.0.0.1:" + os.getenv("PORT", "8000") + "/health", timeout=3) as reply:
    health = json.load(reply)
    assert reply.status == 200 and health["status"] == "ok" and health["db"] == "connected"
' >/dev/null 2>&1; then
      return 0
    fi
    sleep 3
  done
  return 1
}

remove_candidate() {
  local existing
  if [[ $candidate_started == true ]]; then
    existing=$(docker ps -aq --filter "name=^/$candidate_name\$") || return 1
    if [[ -n $existing ]]; then
      docker rm --force "$candidate_name" >/dev/null || return 1
    fi
  fi
  candidate_started=false
}

finish() {
  local status=$?
  trap - EXIT
  # A second signal must leave the backup on disk. Never restore while a candidate can write.
  if ! remove_candidate; then
    echo "Could not remove preflight container. Manual recovery required."
    exit 1
  fi
  if (( status != 0 )) && [[ $phase != untouched ]]; then
    echo "Release failed during $phase. Pre-deployment snapshot: $backup"
    if [[ $phase == exposed && $revision_before != "$revision_after" ]]; then
      echo "The migrated database may contain new writes. Preserve it and roll forward."
    else
      if [[ $phase == staged ]] && ! sqlite_state restore; then
        echo "SQLite restore failed. The backend remains stopped. Manual recovery required."
        exit 1
      fi
      if write_override "$rollback_image" "$work/rollback.yml" &&
          mv "$work/rollback.yml" "$override" &&
          "${compose[@]}" -f "$override" up -d --no-deps --no-build --pull never backend; then
        restored=$("${compose[@]}" -f "$override" ps --quiet backend)
        if [[ -n $restored ]] && local_health "$restored"; then
          echo "Previous backend restored and locally healthy."
        else
          echo "Previous backend failed the rollback health check."
        fi
      else
        echo "Previous backend could not be restarted. Manual recovery required."
      fi
    fi
  fi
  rm -rf -- "$work"
  exit "$status"
}
trap finish EXIT
trap 'exit 143' TERM
trap 'exit 130' INT

# Use the EC2 instance profile for ECR, without replacing the host's Docker credentials.
# Pull with a temporary CLI configuration, then use the existing Compose configuration.
mkdir "$work/docker"
env -u AWS_ACCESS_KEY_ID -u AWS_SECRET_ACCESS_KEY -u AWS_SESSION_TOKEN \
  -u AWS_PROFILE -u AWS_DEFAULT_PROFILE -u AWS_ROLE_ARN -u AWS_WEB_IDENTITY_TOKEN_FILE \
  -u AWS_CONTAINER_CREDENTIALS_FULL_URI -u AWS_CONTAINER_CREDENTIALS_RELATIVE_URI \
  AWS_CONFIG_FILE=/dev/null AWS_SHARED_CREDENTIALS_FILE=/dev/null \
  aws ecr get-login-password --region "$region" |
  docker --config "$work/docker" login --username AWS --password-stdin "${image%%/*}" >/dev/null
timeout 180 docker --config "$work/docker" pull --platform "linux/$arch" "$image" >/dev/null
rm -rf -- "$work/docker"
candidate_id=$(docker image inspect --format '{{.Id}}' "$image")
[[ $(docker image inspect --format '{{.Os}}/{{.Architecture}}' "$image") == "linux/$arch" ]]
[[ $(docker image inspect --format '{{index .Config.Labels "org.opencontainers.image.revision"}}' "$image") == "$commit" ]]
docker image tag "$previous_id" "$rollback_image"
printf '%s\n' "$run_number" > "$work/run-number"
mv "$work/run-number" "$state/run-number"

write_override "$image" "$work/candidate.yml"
cat > "$work/preflight.yml" <<'YAML'
services:
  backend:
    networks: !reset []
    network_mode: none
    restart: "no"
YAML
candidate=("${compose[@]}" -f "$work/candidate.yml" -f "$work/preflight.yml")
"${candidate[@]}" config --quiet
leftover=$(docker ps -aq --filter "name=^/$candidate_name\$")
[[ -z $leftover ]]
phase=stopping
"${compose[@]}" stop --timeout 30 backend
revision_before=$(sqlite_state revision)
sqlite_state backup
phase=staged

# Preflight has no network or published ports. Only the live service can receive traffic.
candidate_started=true
"${candidate[@]}" run --detach --no-deps --pull never --name "$candidate_name" backend >/dev/null
local_health "$candidate_name"
remove_candidate
revision_after=$(sqlite_state revision)
mv "$work/candidate.yml" "$override"

# After this point public requests may write to SQLite. Never restore an old snapshot here.
phase=exposed
"${compose[@]}" -f "$override" up -d --no-deps --no-build --pull never backend
running=$("${compose[@]}" -f "$override" ps --quiet backend)
[[ -n $running && $(docker inspect --format '{{.Image}}' "$running") == "$candidate_id" ]]
local_health "$running"
public_health "$backend_url" "$frontend_url"
echo "Backend deployment succeeded. Pre-deployment snapshot: $backup"
