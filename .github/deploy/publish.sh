#!/usr/bin/env bash
set -euo pipefail

validate() {
  local origin='^https://[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)+(:[0-9]{1,5})?/?$'
  if [[ $AWS_REGION != ap-southeast-2 || ! $AWS_ACCOUNT_ID =~ ^[0-9]{12}$ ||
        $AWS_ROLE_ARN != "arn:aws:iam::$AWS_ACCOUNT_ID:role/"* ||
        $ECR_REPOSITORY != duolingo-backend || ! $EC2_INSTANCE_ID =~ ^i-([0-9a-f]{8}|[0-9a-f]{17})$ ||
        $DEPLOY_DIRECTORY != /opt/duolingo || ! $BACKEND_URL =~ $origin ||
        ! $FRONTEND_URL =~ $origin || ! $GITHUB_SHA =~ ^[0-9a-f]{40}$ ||
        ! $GITHUB_RUN_NUMBER =~ ^[1-9][0-9]*$ ]]; then
    echo "::error::Missing or invalid production repository variables."
    exit 1
  fi
}

architecture() {
  local ec2_arch docker_arch
  ec2_arch=$(aws ec2 describe-instances --instance-ids "$EC2_INSTANCE_ID" \
    --query 'Reservations[0].Instances[0].Architecture' --output text)
  case "$ec2_arch" in
    x86_64) docker_arch=amd64 ;;
    arm64) docker_arch=arm64 ;;
    *) echo "::error::Unsupported or unknown EC2 architecture."; exit 1 ;;
  esac
  echo "arch=$docker_arch" >> "$GITHUB_OUTPUT"
}

image_digest() {
  aws ecr describe-images --repository-name "$ECR_REPOSITORY" \
    --image-ids "imageTag=$GITHUB_SHA" --query 'imageDetails[0].imageDigest' --output text
}

publish_image() {
  local digest
  if digest=$(image_digest 2>"$scratch/ecr-error"); then
    echo "Reusing the existing immutable commit image." >&2
  elif grep -q '(ImageNotFoundException)' "$scratch/ecr-error"; then
    aws ecr get-login-password | docker login --username AWS --password-stdin "$registry" >&2
    docker buildx build --platform "linux/$TARGET_ARCH" --push \
      --label "org.opencontainers.image.revision=$GITHUB_SHA" --tag "$repository:$GITHUB_SHA" backend >&2
    digest=$(image_digest)
  else
    echo "::error::Unable to query the ECR commit tag." >&2
    return 1
  fi
  if [[ ! $digest =~ ^sha256:[0-9a-f]{64}$ ]]; then
    echo "::error::ECR did not return a valid image digest." >&2
    return 1
  fi
  printf '%s@%s\n' "$repository" "$digest"
}

wait_for_command() {
  local command_id=$1 reply status code
  for _ in {1..105}; do
    if reply=$(aws ssm get-command-invocation --command-id "$command_id" \
        --instance-id "$EC2_INSTANCE_ID" --query '[Status,ResponseCode]' --output text \
        2>"$scratch/ssm-error"); then
      read -r status code <<< "$reply"
      case "$status" in
        Success) [[ $code == 0 ]] && return 0 ;;
        Pending|InProgress|Delayed|Cancelling) sleep 10; continue ;;
      esac
      echo "::error::SSM command $command_id ended with $status ($code). Check the deployment journal on EC2."
      return 1
    fi
    if ! grep -q '(InvocationDoesNotExist)' "$scratch/ssm-error"; then
      echo "::error::Could not read SSM command $command_id status. Check it before retrying."
      return 1
    fi
    sleep 10
  done
  echo "::error::Timed out waiting for SSM command $command_id. Check its state before retrying."
  return 1
}

deploy() {
  local registry repository image command_id
  [[ $TARGET_ARCH == amd64 || $TARGET_ARCH == arm64 ]]
  registry="$AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com"
  repository="$registry/$ECR_REPOSITORY"
  scratch=$(mktemp -d)
  # The trap runs inside this function's subshell.
  trap 'rm -rf -- "$scratch"' EXIT
  export DOCKER_CONFIG="$scratch/docker"
  mkdir -m 700 "$DOCKER_CONFIG"
  image=$(publish_image)
  {
    # Values have strict allowlists above. %q encodes each argument for the remote shell.
    printf 'exec bash -s -- %q %q %q %q %q %q %q %q <<'\''DUOLINGO_DEPLOY_SCRIPT'\''\n' \
      "$DEPLOY_DIRECTORY" "$image" "$TARGET_ARCH" "$AWS_REGION" "$GITHUB_SHA" \
      "$GITHUB_RUN_NUMBER" "$BACKEND_URL" "$FRONTEND_URL"
    cat .github/deploy/health.sh .github/deploy/ec2.sh
    printf '\nDUOLINGO_DEPLOY_SCRIPT\n'
  } | jq -Rs '{commands: [.], executionTimeout: ["900"]}' > "$scratch/parameters.json"
  command_id=$(aws ssm send-command --document-name AWS-RunShellScript \
    --instance-ids "$EC2_INSTANCE_ID" --timeout-seconds 90 \
    --comment "Duolingo backend $GITHUB_SHA" --parameters "file://$scratch/parameters.json" \
    --query 'Command.CommandId' --output text)
  echo "Waiting for SSM command $command_id."
  wait_for_command "$command_id"
}

validate
case "$1" in
  validate) ;;
  architecture) architecture ;;
  deploy) ( deploy ) ;;
  *) exit 2 ;;
esac
