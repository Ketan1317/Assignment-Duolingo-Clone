# Production backend deployment

GitHub Actions releases the backend to the existing EC2 instance in `ap-southeast-2`. ECR stores immutable commit images, SSM runs the deployment on the instance, and Cloudflare Tunnel continues to serve the API. Vercel manages the frontend independently.

## One-time GitHub and AWS checks

Use the existing GitHub repository variables.

| Variable | Value |
| --- | --- |
| `AWS_REGION` | `ap-southeast-2` |
| `AWS_ACCOUNT_ID` | The 12-digit AWS account ID |
| `AWS_ROLE_ARN` | The existing GitHub OIDC deployment role |
| `ECR_REPOSITORY` | `duolingo-backend` |
| `EC2_INSTANCE_ID` | The existing SSM-managed EC2 instance |
| `DEPLOY_DIRECTORY` | `/opt/duolingo` |
| `BACKEND_URL` | Public HTTPS backend origin |
| `FRONTEND_URL` | Production Vercel HTTPS origin |

Protect `main` with required review and CI checks. The existing role's GitHub OIDC trust should require audience `sts.amazonaws.com` and the exact subject `repo:Ketan1317/Assignment-Duolingo-Clone:ref:refs/heads/main`. Adjust the repository portion if the repo has moved or the organization uses customized subjects. The workflow uses the main-ref subject. Keep production AWS keys and application secrets out of GitHub Actions.

| Identity | Permissions needed by this pipeline |
| --- | --- |
| GitHub OIDC role | `ec2:DescribeInstances`, `ecr:GetAuthorizationToken`, and `ssm:GetCommandInvocation` on `*`. Constrain applicable AWS API calls to `ap-southeast-2`. |
| GitHub OIDC role | `ecr:DescribeImages`, `ecr:BatchCheckLayerAvailability`, `ecr:BatchGetImage`, `ecr:GetDownloadUrlForLayer`, `ecr:InitiateLayerUpload`, `ecr:UploadLayerPart`, `ecr:CompleteLayerUpload`, and `ecr:PutImage` on the existing ECR repository ARN only. |
| GitHub OIDC role | `ssm:SendCommand` on both `arn:aws:ssm:ap-southeast-2::document/AWS-RunShellScript` and `arn:aws:ec2:ap-southeast-2:ACCOUNT:instance/INSTANCE_ID`. This document executes arbitrary shell commands on that instance. Treat the OIDC role as production host access. |
| EC2 instance profile | Existing SSM Agent access, `ecr:GetAuthorizationToken` on `*` and `ecr:BatchGetImage`, `ecr:GetDownloadUrlForLayer`, `ecr:BatchCheckLayerAvailability` on the existing ECR repository. Keep any existing Parameter Store and KMS permissions scoped to the parameters and key used by production. |

Keep SHA tags immutable and retain the images needed for recovery. Application secrets remain in the current host-side environment files or existing Parameter Store provisioning. The workflow does not fetch or refresh application secrets. Keep the existing provisioning in place if parameters are currently loaded by a host command before Compose starts.

## One-time EC2 configuration

Run these commands on the existing instance using an administrative shell. This records the project and configuration files from the running backend without printing environment values or restarting services. Docker Compose v2.24.4 or newer, AWS CLI v2, Python 3 with SQLite, Bash, curl, flock, timeout and standard Linux utilities must already be available to SSM's root shell.

```bash
sudo bash <<'SETUP'
set -euo pipefail
umask 077
cd /opt/duolingo
command -v bash aws python3 curl flock timeout docker >/dev/null
docker compose version
aws --version
python3 -c 'import sqlite3; print(sqlite3.sqlite_version)'
backend_ids=$(docker ps --quiet \
  --filter label=com.docker.compose.service=backend \
  --filter label=com.docker.compose.project.working_dir=/opt/duolingo)
[[ -n $backend_ids && $backend_ids != *$'\n'* ]] || {
  echo "Expected one running Compose service named backend in /opt/duolingo." >&2
  exit 1
}
project=$(docker inspect --format '{{index .Config.Labels "com.docker.compose.project"}}' "$backend_ids")
config_files=$(docker inspect --format '{{index .Config.Labels "com.docker.compose.project.config_files"}}' "$backend_ids")
[[ $project =~ ^[a-z0-9][a-z0-9_-]*$ && -n $config_files && $config_files != '<no value>' ]]
IFS=, read -ra files <<< "$config_files"
compose=(docker compose --project-directory "$PWD" --project-name "$project")
for file in "${files[@]}"; do
  [[ $file =~ ^[a-zA-Z0-9_./-]+$ && -f $file ]]
  compose+=(-f "$file")
done
"${compose[@]}" config --quiet
[[ $("${compose[@]}" ps --quiet backend) == "$backend_ids" ]]
test -f /opt/duolingo/data/duolingo.db
install -d -o root -g root -m 0700 .backend-deploy .backend-deploy/backups
printf '%s\n' "$project" > .backend-deploy/project-name
printf '%s\n' "${files[@]}" > .backend-deploy/compose-files
SETUP
```

The deployment expects one service named `backend` using the Dockerfile's default entrypoint and command. Its writable bind mount must map `/opt/duolingo/data` to `/data`, with `DATABASE_URL=sqlite:////data/duolingo.db`. The backend must be the only writer to this SQLite database. Keep the existing `env_file`, networks, project name, and port mapping. The tunnel origin must use a stable address such as the Compose service name on a shared network or the existing host port, since recreating the backend can change its container IP. If the initial Compose invocation depended on shell exports or an explicit `--env-file`, configure equivalent persistent host-side inputs before enabling this workflow. Compose reads the project `.env` for interpolation and service `env_file` for container environment variables.

For manual Compose commands after the first successful release, use the same project and base files plus the pipeline's last image override. This read-only example uses the deployed service definition.

```bash
sudo bash <<'STATUS'
set -euo pipefail
cd /opt/duolingo
compose=(docker compose --project-directory "$PWD" \
  --project-name "$(cat .backend-deploy/project-name)")
while IFS= read -r file; do compose+=(-f "$file"); done < .backend-deploy/compose-files
if [[ -f .backend-deploy/image.compose.yml ]]; then
  compose+=(-f .backend-deploy/image.compose.yml)
fi
"${compose[@]}" ps backend
STATUS
```

## Release sequence

1. A push to `main` touching the backend or deployment configuration waits for the existing CI run on that exact commit. Manual dispatch on `main` calls the same workflow's backend checks. Pull requests run CI without requesting deployment credentials.
2. The deploy job uses GitHub OIDC to assume the existing AWS role. It reads the EC2 architecture and builds a matching Linux image. The image is pushed to ECR with the full commit SHA as its tag. A retry reuses that immutable tag. The instance pulls by digest and checks the image's architecture and commit label.
3. SSM runs the versioned deployment script. GitHub serializes deploy jobs, and a host lock also protects against an SSM process outliving its runner. The host rejects run numbers older than the last admitted run. Only the backend is stopped and recreated.
4. With the backend stopped, the script saves and checks a SQLite snapshot using the SQLite backup API. The candidate then boots without networking or published ports, runs its normal Alembic startup migrations, and passes its in-container health check before it can receive public traffic.
5. The script recreates only the live backend and checks its image, local health, and public HTTPS health through Cloudflare. SSM must report both `Success` and exit code zero. The runner checks the public endpoint again, including the Vercel origin's CORS header. The switch requires a short maintenance window while the backend is stopped, backed up, and checked.

## Rollback and incident recovery

| Failure point | Result |
| --- | --- |
| Pull or validation before stopping the old backend | The existing service stays up. |
| Backup or isolated startup fails | The previous image starts again. If the candidate could have modified SQLite, the script first stops it and restores the verified pre-deploy snapshot using SQLite. |
| Failure after live cutover, same Alembic revision | The previous image starts against the live database, preserving writes made after cutover. Changes within an Alembic revision must keep persisted values readable by the previous release. |
| Failure after live cutover, changed Alembic revision | The workflow fails and retains the migrated live database and its snapshot. Roll forward with a compatible fix. Restoring the snapshot after cutover could lose learner activity, and starting the old image could be incompatible with the migrated schema. |

For an SSM timeout, cancellation, runner-only public check failure, or interrupted host, inspect the SSM command status before retrying. On EC2, review the root-only deployment journal and list the snapshots.

```bash
sudo tail -n 100 /opt/duolingo/.backend-deploy/deploy.log
sudo ls -lt /opt/duolingo/.backend-deploy/backups
```

Check the current image, local backend health, and tunnel connectivity before taking recovery action. Do manual cutovers or restores only with the deployment lock held and all database writers stopped. A hard interruption can leave a preflight container named `duolingo-backend-check-<run-number>`. Inspect and stop it before recovery. Keep enough free disk for a full backup and the next ECR image. Manage retention for the root-only backups and journal under the existing host backup policy. Keep off-instance copies under the same controls as the production database.

## References

- [GitHub OIDC with AWS](https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-aws)
- [Amazon ECR push permissions](https://docs.aws.amazon.com/AmazonECR/latest/userguide/image-push-iam.html)
- [SSM Run Command invocation status and response code](https://docs.aws.amazon.com/systems-manager/latest/APIReference/API_GetCommandInvocation.html)
- [Docker Compose merge rules](https://docs.docker.com/reference/compose-file/merge/)
- [SQLite backup API](https://sqlite.org/backup.html)
