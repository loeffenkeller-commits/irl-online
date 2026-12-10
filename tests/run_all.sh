#!/usr/bin/env bash
# Runs every test suite. Used by GitHub Actions on each push; also works locally.
set -u
cd "$(dirname "$0")"
fail=0
run() { echo; echo "=== $1"; shift; "$@" || { echo "FAILED: $*"; fail=1; }; }
run "Engine" node engine.test.js
run "Worker routes" node worker.test.mjs
run "QR encoder (all versions)" node qr.test.js ../public/js/qr.js /tmp/qr_samples.json
run "QR decode with OpenCV" python3 -I qr_decode.py /tmp/qr_samples.json
run "Offline and reloads (Cloudflare-like server)" python3 sw_test.py
run "Sign-in QR, camera and links" python3 qr_e2e.py
run "Weekly events and Heart path" python3 events_test.py
run "Crash reports" python3 crash_test.py
echo; [ $fail = 0 ] && echo "ALL SUITES PASSED" || echo "SOME SUITES FAILED"
exit $fail
