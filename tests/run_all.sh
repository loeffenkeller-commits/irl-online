#!/usr/bin/env bash
# Runs every test suite. Used by GitHub Actions on each push; also works locally.
# Browser suites get one retry, because a slow machine can miss a timing window.
# A suite that only passes on the retry is reported, so flaky checks stay visible.
set -u
cd "$(dirname "$0")"
fail=0
flaky=""
run() {
  local name="$1"; shift
  echo; echo "=== $name"
  local log; log=$(mktemp)
  if "$@" > "$log" 2>&1; then cat "$log"; rm -f "$log"; return; fi
  if [ "$1" = "python3" ]; then
    echo "--- failed once, last lines:"; tail -n 25 "$log"
    echo "--- retrying"
    if "$@" > "$log" 2>&1; then cat "$log"; echo "(passed on retry)"; flaky="$flaky, $name"; rm -f "$log"; return; fi
  fi
  cat "$log"; echo "FAILED: $*"; fail=1; rm -f "$log"
}
run "Engine" node engine.test.js
run "Worker routes" node worker.test.mjs
run "Push encryption (RFC 8291 example)" node push.test.mjs
run "When notifications are due" node push-rules.test.mjs
run "Worker end to end: push, Health, photos" node worker-flow.test.mjs
run "AI game master checks" node ai-game.test.mjs
run "Emails: event progress and coach" node email.test.js
run "QR encoder (all versions)" node qr.test.js ../public/js/qr.js /tmp/qr_samples.json
run "QR decode with OpenCV" python3 -I qr_decode.py /tmp/qr_samples.json
run "Offline and reloads (Cloudflare-like server)" python3 sw_test.py
run "Sign-in QR, camera and links" python3 qr_e2e.py
run "Weekly events and Heart path" python3 events_test.py
run "Crash reports" python3 crash_test.py
run "Today and every screen (redesign)" python3 today_test.py
run "Phone features in the browser" python3 phone_test.py
run "AI game master in the browser" python3 gm_test.py
run "Seasons, sagas, Heart, Wrapped, restore points" python3 depth_test.py
echo
[ -n "$flaky" ] && echo "Passed only on retry:${flaky#,}"
[ $fail = 0 ] && echo "ALL SUITES PASSED" || echo "SOME SUITES FAILED"
exit $fail
