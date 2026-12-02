#!/usr/bin/env bash
# Publishes infra/cloudfront/spa-routing.js to a CloudFront function, but only
# when it differs from what is live. Run by the deploy workflows before the S3
# upload, so a failure stops the deploy before the site changes.
#
#   bash infra/cloudfront/publish-function.sh <function-name>
#
# Before publishing it tests the new code in CloudFront's own runtime: an app
# route must become /index.html and an unknown path must pass through unchanged.
# Set FORCE=1 to publish even when the live code is identical.
#
# The caller needs cloudfront:GetFunction, DescribeFunction, UpdateFunction,
# TestFunction and PublishFunction on the function. Uses aws, jq and cmp.
set -euo pipefail

name="${1:?usage: publish-function.sh <function-name>}"
code="$(cd "$(dirname "$0")" && pwd)/spa-routing.js"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

aws cloudfront get-function --name "$name" --stage LIVE "$work/live.js" > /dev/null
if [ "${FORCE:-0}" != 1 ] && cmp -s "$code" "$work/live.js"; then
  echo "$name is up to date."
  exit 0
fi

etag=$(aws cloudfront describe-function --name "$name" --stage DEVELOPMENT --query ETag --output text)
etag=$(aws cloudfront update-function --name "$name" --if-match "$etag" \
  --function-config '{"Comment":"Serves index.html for app routes (infra/cloudfront)","Runtime":"cloudfront-js-2.0"}' \
  --function-code "fileb://$code" --query ETag --output text)

expect_uri() { # $1 = request path, $2 = the URI the function must produce
  jq -n --arg uri "$1" '{version: "1.0", context: {eventType: "viewer-request"}, viewer: {ip: "198.51.100.1"},
    request: {method: "GET", uri: $uri, querystring: {}, headers: {}, cookies: {}}}' > "$work/event.json"
  aws cloudfront test-function --name "$name" --if-match "$etag" --stage DEVELOPMENT \
    --event-object "fileb://$work/event.json" --output json > "$work/result.json"
  local error uri
  error=$(jq -r '.TestResult.FunctionErrorMessage // ""' "$work/result.json")
  uri=$(jq -r '.TestResult.FunctionOutput // "{}" | fromjson | .request.uri // ""' "$work/result.json")
  if [ -n "$error" ] || [ "$uri" != "$2" ]; then
    echo "::error::$name sent $1 to '${uri}', expected $2. ${error} Not published."
    exit 1
  fi
  echo "  test: $1 -> $uri"
}
expect_uri /company/jobs/1/details /index.html
expect_uri /no-such-page /no-such-page

aws cloudfront publish-function --name "$name" --if-match "$etag" > /dev/null
echo "Published $name."
