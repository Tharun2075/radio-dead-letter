#!/usr/bin/env bash
# Usage: bash tests/status.sh https://radio-dead-letter.pages.dev
# Every path in paths-404.txt must answer 404 with the 404 page marker;
# every path in paths-200.txt must answer 200 (redirects followed).
set -u
BASE="${1:?usage: status.sh BASE_URL}"
BASE="${BASE%/}"
DIR="$(cd "$(dirname "$0")" && pwd)"
pass=0; total=0
body="$(mktemp)"
trap 'rm -f "$body"' EXIT
while IFS= read -r p; do
  [ -z "$p" ] && continue
  total=$((total+1))
  code=$(curl -s -o "$body" -w '%{http_code}' --path-as-is --max-time 20 "$BASE$p")
  if [ "$code" = "404" ] && grep -q 'data-rdl="404"' "$body"; then ok=PASS; pass=$((pass+1)); else ok=FAIL; fi
  printf '%s 404 got=%s %s\n' "$ok" "$code" "${p:0:80}"
done < "$DIR/paths-404.txt"
while IFS= read -r p; do
  [ -z "$p" ] && continue
  total=$((total+1))
  code=$(curl -sL -o /dev/null -w '%{http_code}' --max-time 20 "$BASE$p")
  if [ "$code" = "200" ]; then ok=PASS; pass=$((pass+1)); else ok=FAIL; fi
  printf '%s 200 got=%s %s\n' "$ok" "$code" "$p"
done < "$DIR/paths-200.txt"
echo "PASS $pass/$total"
[ "$pass" -eq "$total" ]
