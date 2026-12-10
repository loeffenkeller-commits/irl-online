"""Shared paths for the browser tests. Works locally and on GitHub Actions."""
import os
HERE = os.path.dirname(os.path.abspath(__file__))
PUBLIC = os.path.normpath(os.path.join(HERE, '..', 'public'))
SHOTS = os.environ.get('SHOTS_DIR', os.path.join(HERE, 'shots'))
os.makedirs(SHOTS, exist_ok=True)
# Use a specific Chrome if CHROME_PATH is set, otherwise Playwright's own Chromium
CHROME = {'executable_path': os.environ['CHROME_PATH']} if os.environ.get('CHROME_PATH') else {}
