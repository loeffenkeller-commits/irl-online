"""Decode the grids from qr.test.js with OpenCV and compare to the original text.
Usage: python3 -I qr_decode.py samples.json [damage-test]"""
import json, sys, random
import numpy as np, cv2

def render(rows, scale=6, border=4, flips=()):
    n = len(rows)
    m = np.array([[c == '1' for c in r] for r in rows], dtype=bool)
    for x, y in flips:
        m[y, x] = ~m[y, x]
    img = np.full(((n + 2 * border) * scale, (n + 2 * border) * scale), 255, np.uint8)
    big = np.kron(m, np.ones((scale, scale), dtype=bool))
    img[border * scale:(border + n) * scale, border * scale:(border + n) * scale][big] = 0
    return img

def decode(img):
    for det in (cv2.QRCodeDetector(), getattr(cv2, 'QRCodeDetectorAruco', lambda: None)()):
        if det is None:
            continue
        try:
            txt, pts, _ = det.detectAndDecode(img)
        except cv2.error:
            txt = ''
        if txt:
            return txt
    return ''

samples = json.load(open(sys.argv[1]))
ok = fail = 0
fails = []
for s in samples:
    scale = 6 if s['version'] < 20 else 4
    got = decode(render(s['modules'], scale))
    if got == s['text']:
        ok += 1
    else:
        fail += 1
        fails.append((s['label'], s['version'], s['ecl'], s['mask'], got[:30]))
print(f'OpenCV decoded {ok}/{len(samples)} codes correctly')
by_ver = {}
for f in fails:
    print('MISS', f)

# Error correction check: damage random data modules of the sign-in link and decode again
link = next(s for s in samples if s['label'] == 'signin-link')
n = len(link['modules'])
random.seed(7)
rec = 0
for t in range(40):
    flips = set()
    while len(flips) < random.randint(1, 6):
        x, y = random.randrange(9, n - 9), random.randrange(9, n - 9)
        if x != 6 and y != 6:
            flips.add((x, y))
    if decode(render(link['modules'], 6, 4, flips)) == link['text']:
        rec += 1
print(f'Damaged sign-in codes still decoded: {rec}/40')
