#!/usr/bin/env bash
# Build the app and upload it to S3 behind CloudFront, with cache headers that make a
# deploy show up at once, without a manual CloudFront invalidation.
#
#   npm run deploy
#
# Needs the AWS CLI signed in (`aws login` or configured keys) and two values, from the
# environment or from .deploy.env (git-ignored) in the repo root:
#   S3_BUCKET=<bucket name>
#   CLOUDFRONT_DISTRIBUTION_ID=<distribution id>
#
# Cache headers:
#   static/*     cached for a year: file names change on every build.
#   index.html   no-cache: CloudFront and browsers check for a new copy on every load,
#                so it always points at the current build's files.
#   other files  (favicons, manifest, images) cached for an hour.
# Old static/* files are kept, so a page opened before the deploy still loads.
set -euo pipefail

cd "$(dirname "$0")/.."
if [ -f .deploy.env ]; then
  set -a
  # shellcheck disable=SC1091
  . ./.deploy.env
  set +a
fi
: "${S3_BUCKET:?Set S3_BUCKET (in .deploy.env or the environment)}"
: "${CLOUDFRONT_DISTRIBUTION_ID:?Set CLOUDFRONT_DISTRIBUTION_ID (in .deploy.env or the environment)}"

BRANCH=$(git rev-parse --abbrev-ref HEAD)
if [ "$BRANCH" != "main" ] && [ "${DEPLOY_ANY_BRANCH:-}" != "1" ]; then
  echo "On branch '$BRANCH', not main. Deploy main, or set DEPLOY_ANY_BRANCH=1." >&2
  exit 1
fi
if [ -n "$(git status --porcelain)" ] && [ "${DEPLOY_DIRTY:-}" != "1" ]; then
  echo "Uncommitted changes would go live. Commit them, or set DEPLOY_DIRTY=1." >&2
  exit 1
fi

aws sts get-caller-identity >/dev/null || { echo "AWS CLI isn't signed in: run 'aws login'." >&2; exit 1; }

echo "Building $(git rev-parse --short HEAD) ..."
rm -rf build
npm run build

DEST="s3://$S3_BUCKET"
echo "Uploading static files (cached for a year) ..."
aws s3 sync build/static "$DEST/static" \
  --cache-control "public, max-age=31536000, immutable" --only-show-errors

echo "Uploading other files (cached for an hour) ..."
aws s3 sync build "$DEST" --exclude "static/*" --exclude "index.html" \
  --cache-control "public, max-age=3600" --only-show-errors

# Last, so it only points at the new files once they are all uploaded.
echo "Uploading index.html (no-cache) ..."
aws s3 cp build/index.html "$DEST/index.html" \
  --cache-control "no-cache" --content-type "text/html; charset=utf-8" --only-show-errors

# Clears an index.html CloudFront cached before it had the no-cache header. Once that
# copy is gone this is only a safety net (the first 1,000 paths a month are free).
echo "Clearing CloudFront's copy of index.html ..."
aws cloudfront create-invalidation --distribution-id "$CLOUDFRONT_DISTRIBUTION_ID" \
  --paths "/index.html" "/" --query "Invalidation.Id" --output text

echo "Deployed $(git rev-parse --short HEAD) to $S3_BUCKET."
