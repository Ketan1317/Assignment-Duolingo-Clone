#!/usr/bin/env bash
set -euo pipefail

base=$1
head=$2
frontend=false
backend=false
backend_deploy=false
vercel=false

if [[ ! $base =~ ^[0-9a-f]{40}$ || ! $head =~ ^[0-9a-f]{40}$ ]]; then
  echo "A Git comparison requires two commit SHAs." >&2
  exit 2
fi

paths=$(mktemp)
trap 'rm -f -- "$paths"' EXIT
# Treat each side of a rename as a change to its original or new project.
git diff --name-only --no-renames -z "$base" "$head" -- > "$paths"

while IFS= read -r -d '' path; do
  case "$path" in
    *.md|docs/*|research/*|LICENSE|LICENSE.*|*.docx)
      continue ;;
    backend/app/*|backend/alembic/*|backend/alembic.ini|backend/Dockerfile|backend/.dockerignore|backend/requirements.txt|.github/deploy/*|.github/workflows/backend-deploy.yml)
      backend=true
      backend_deploy=true ;;
    backend/*|.github/workflows/aws-oidc-test.yml|.github/workflows/aws-ssm-test.yml)
      backend=true ;;
    frontend/*)
      frontend=true
      vercel=true ;;
    .github/workflows/*|.github/scripts/*|.github/actions/*)
      frontend=true
      backend=true ;;
    .github/*|.gitignore|.env.example)
      continue ;;
    *)
      # Check both projects for new shared inputs. The backend image uses backend/ as its build context.
      frontend=true
      backend=true
      vercel=true ;;
  esac
done < "$paths"

printf 'frontend=%s\nbackend=%s\nbackend_deploy=%s\nvercel=%s\n' \
  "$frontend" "$backend" "$backend_deploy" "$vercel"
