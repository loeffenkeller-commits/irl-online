"""End-to-end test of the sign-in QR: show it on one device, then sign in on others by link, camera and photo.
A local server stands in for the Cloudflare Worker's /api/health and /api/save.
vendor/jsQR.js is replaced by a stub that sends each frame to this server, where OpenCV decodes it,
so the real camera pipeline (video -> canvas crop -> decode) is exercised without running the vendored library."""
import asyncio, json, threading, urllib.parse
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import numpy as np, cv2
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import PUBLIC, SHOTS, CHROME, HERE
from playwright.async_api import async_playwright

ROOT = PUBLIC; PORT = 8773; BASE = f'http://127.0.0.1:{PORT}/'
VAULT, LOCK = {}, threading.Lock()
STUB = b"""window.jsQR = function (data, w, h) {
  window.__frames = (window.__frames || 0) + 1;
  if (window.__pauseDecode) return null;
  var x = new XMLHttpRequest(); x.open('POST', '/__decode?w=' + w + '&h=' + h, false); x.send(data);
  return x.status === 200 && x.responseText ? { data: x.responseText } : null;
};"""

class H(SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=ROOT, **k)
    def log_message(self, *a): pass
    def send_body(self, b, ctype, status=200):
        self.send_response(status); self.send_header('Content-Type', ctype); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)
    def js(self, obj, status=200): self.send_body(json.dumps(obj).encode(), 'application/json', status)
    def do_GET(self):
        p = urllib.parse.urlparse(self.path).path
        if p == '/api/health': return self.js({'ok': True, 'app': 'irl-online', 'version': 'test', 'sync': True, 'email': False, 'ai': False})
        if p == '/api/save':
            with LOCK: v = VAULT.get(self.headers.get('X-Save-Code', ''))
            return self.js({'ok': True, 'rev': v['rev'], 'state': v['state']} if v else {'ok': True, 'rev': 0, 'state': None})
        if p == '/vendor/jsQR.js': return self.send_body(STUB, 'text/javascript')
        return super().do_GET()
    def do_PUT(self):
        if urllib.parse.urlparse(self.path).path != '/api/save': return self.js({'ok': False}, 404)
        code = self.headers.get('X-Save-Code', ''); body = json.loads(self.rfile.read(int(self.headers['Content-Length'])))
        with LOCK:
            meta = VAULT.get(code, {'rev': 0})
            if not body.get('force') and meta['rev'] > 0 and body.get('baseRev') != meta['rev']:
                return self.js({'ok': False, 'error': 'conflict', 'rev': meta['rev']}, 409)
            VAULT[code] = {'rev': meta['rev'] + 1, 'state': body['state']}; rev = VAULT[code]['rev']
        return self.js({'ok': True, 'rev': rev})
    def do_POST(self):
        u = urllib.parse.urlparse(self.path)
        if u.path != '/__decode': return self.js({'ok': False}, 404)
        q = urllib.parse.parse_qs(u.query); w, h = int(q['w'][0]), int(q['h'][0])
        rgba = np.frombuffer(self.rfile.read(int(self.headers['Content-Length'])), np.uint8).reshape(h, w, 4)
        txt, _, _ = cv2.QRCodeDetector().detectAndDecode(cv2.cvtColor(rgba, cv2.COLOR_RGBA2GRAY))
        self.send_body((txt or '').encode(), 'text/plain')

def decode_png(png):
    img = cv2.imdecode(np.frombuffer(png, np.uint8), cv2.IMREAD_GRAYSCALE)
    return cv2.QRCodeDetector().detectAndDecode(img)[0]

def write_y4m(path, png, frames=12):
    img = cv2.imdecode(np.frombuffer(png, np.uint8), cv2.IMREAD_COLOR)
    W, Hh = 1280, 720; canvas = np.full((Hh, W, 3), 205, np.uint8)
    s = 420 / img.shape[0]; qr = cv2.resize(img, (int(img.shape[1] * s), 420), interpolation=cv2.INTER_AREA)
    y0, x0 = (Hh - qr.shape[0]) // 2, (W - qr.shape[1]) // 2; canvas[y0:y0 + qr.shape[0], x0:x0 + qr.shape[1]] = qr
    yuv = cv2.cvtColor(canvas, cv2.COLOR_BGR2YUV_I420)
    with open(path, 'wb') as f:
        f.write(f'YUV4MPEG2 W{W} H{Hh} F30:1 Ip A1:1 C420jpeg\n'.encode())
        for _ in range(frames): f.write(b'FRAME\n' + yuv.tobytes())

RESULTS = []
def check(name, cond, info=''):
    RESULTS.append((name, bool(cond))); print(('PASS ' if cond else 'FAIL ') + name + (f'  [{info}]' if info else ''))

async def dismiss(page):
    for _ in range(10):
        b = await page.query_selector('.ovl.in [data-ovl-close]')
        if not b: break
        await b.click(); await page.wait_for_timeout(300)

async def onboard(page, name):
    await page.click('[data-act="ob-next"]'); await page.wait_for_timeout(300); await page.fill('#ob-name', name)
    for _ in range(4): await page.click('[data-act="ob-next"]'); await page.wait_for_timeout(250)
    await page.click('[data-act="ob-finish"]'); await page.wait_for_timeout(1500); await dismiss(page)

STATE_JS = "JSON.stringify({name: S.profile.name, code: S.settings.sync.code, on: S.settings.sync.on, onb: S.meta.onboarded, gold: S.hero.gold, hash: location.hash, ob: !!document.querySelector('.ovl-ob'), sheets: SHEETS.length})"

async def main():
    srv = ThreadingHTTPServer(('127.0.0.1', PORT), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
    errs = []
    mob = dict(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
    async with async_playwright() as p:
        b1 = await p.chromium.launch(**CHROME, args=['--no-sandbox'])
        async def newpage(browser, **kw):
            ctx = await browser.new_context(**{**mob, **kw}); pg = await ctx.new_page()
            pg.on('pageerror', lambda e: errs.append(str(e))); return pg

        # Device A: play a bit, then show the sign-in QR
        pa = await newpage(b1); await pa.goto(BASE); await pa.wait_for_timeout(900); await onboard(pa, 'Keller')
        q = await pa.query_selector('.qrow:not(.done) .qcheck')
        if q: await q.click(); await pa.wait_for_timeout(600)
        await pa.evaluate("S.hero.gold += 777; save(true);")
        await pa.click('[data-act="settings"]'); await pa.wait_for_timeout(500)
        await pa.click('[data-act="qr-show"]')
        await pa.wait_for_selector('#qr-status.ok', timeout=10000); await pa.wait_for_timeout(400)
        await pa.screenshot(path=f'{SHOTS}/qr-1-show.png')
        a = json.loads(await pa.evaluate(STATE_JS)); code = a['code']
        # confetti, toasts and +XP pops are drawn above everything and can cover the code in a screenshot
        await pa.add_style_tag(content='#fx, #toasts, #floats { display: none !important; }')
        link = None
        for _ in range(6):  # the sheet may still be sliding in; try a few frames
            png = await (await pa.query_selector('#qr-card')).screenshot(); open('/tmp/qr-card.png', 'wb').write(png)
            link = decode_png(png)
            if link: break
            await pa.wait_for_timeout(400)
        check('QR on screen decodes to the sign-in link', link == BASE + '#join=' + code, link)
        check('save was pushed to the cloud before showing ready', code in VAULT and VAULT[code]['state']['profile']['name'] == 'Keller')
        check('sync switched on', a['on'])
        await pa.click('.qr-sheet [data-act="sheet-close"]'); await pa.wait_for_timeout(400)
        check('settings toggle shows sync on', await pa.is_checked('[data-set="settings.sync.on"]'))

        # Device B: fresh phone opens the scanned link (what the phone camera does)
        pb = await newpage(b1); await pb.goto(link); await pb.wait_for_timeout(2500); await dismiss(pb)
        bst = json.loads(await pb.evaluate(STATE_JS)); await pb.screenshot(path=f'{SHOTS}/qr-2-link-signed-in.png')
        check('link signs a fresh device in', bst['name'] == 'Keller' and bst['code'] == code and bst['onb'] and not bst['ob'], bst)
        check('link carries the progress', bst['gold'] == a['gold'], f"{bst['gold']} vs {a['gold']}")
        check('code is removed from the address bar', bst['hash'] == '')

        # Device D: a phone that already has its own game, link opened in the running tab
        pd = await newpage(b1); await pd.goto(BASE); await pd.wait_for_timeout(900); await onboard(pd, 'Other')
        await pd.evaluate(f"location.hash = '#join={code}'"); await pd.wait_for_selector('#confirm-yes', timeout=5000); await pd.wait_for_timeout(300)
        await pd.screenshot(path=f'{SHOTS}/qr-3-confirm-switch.png')
        await pd.click('#confirm-yes'); await pd.wait_for_timeout(2000)
        dst = json.loads(await pd.evaluate(STATE_JS))
        check('device with its own save asks, then switches', dst['code'] == code and dst['on'] and dst['name'] == 'Keller' and dst['gold'] == a['gold'], dst)
        await pd.wait_for_timeout(4500)  # let any background push happen
        cloud = VAULT[code]['state']
        check('the main save in the cloud is untouched', cloud['profile']['name'] == 'Keller' and cloud['hero']['gold'] == a['gold'], f"{cloud['profile']['name']} {cloud['hero']['gold']}")

        # Device F: a bad link leaves a fresh device on onboarding with its own code
        pf = await newpage(b1); await pf.goto(BASE + '#join=' + 'Z' * 24); await pf.wait_for_timeout(2200)
        fst = json.loads(await pf.evaluate(STATE_JS))
        check('unknown code: stays on onboarding, keeps own code', not fst['onb'] and fst['ob'] and fst['code'] != 'Z' * 24 and not fst['on'], fst)

        # Device E: no camera available, so sign in from a photo; a wrong QR first
        pe = await newpage(b1); await pe.goto(BASE); await pe.wait_for_timeout(1000)
        await pe.click('[data-act="ob-link"]'); await pe.wait_for_timeout(500)
        await pe.screenshot(path=f'{SHOTS}/qr-4-signin-sheet.png')
        await pe.click('[data-act="qr-scan"]'); await pe.wait_for_timeout(1500)
        msg = await pe.inner_text('#scan-msg'); check('no camera: tells you to use a photo', 'photo' in msg, msg)
        ok, other = cv2.imencode('.png', cv2.resize(cv2.QRCodeEncoder.create().encode('https://example.com/menu'), (330, 330), interpolation=cv2.INTER_NEAREST))
        open('/tmp/other-qr.png', 'wb').write(other.tobytes())
        await pe.set_input_files('#scan-file', '/tmp/other-qr.png'); await pe.wait_for_timeout(1200)
        msg = await pe.inner_text('#scan-msg'); check('a different QR is rejected', 'not an IRL Online' in msg, msg)
        await pe.set_input_files('#scan-file', '/tmp/qr-card.png'); await pe.wait_for_timeout(2500); await dismiss(pe)
        est = json.loads(await pe.evaluate(STATE_JS))
        check('photo of the QR signs in', est['code'] == code and est['name'] == 'Keller' and est['sheets'] == 0 and not est['ob'], est)
        await b1.close()

        # Device C: fresh Home Screen app, live camera pointed at the QR (Chrome fake camera fed with it)
        write_y4m('/tmp/qrcam.y4m', png)
        b2 = await p.chromium.launch(**CHROME, args=['--no-sandbox', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--use-file-for-fake-video-capture=/tmp/qrcam.y4m'])
        pc = await newpage(b2, permissions=['camera']); await pc.goto(BASE); await pc.wait_for_timeout(1000)
        await pc.click('[data-act="ob-link"]'); await pc.wait_for_timeout(400)
        await pc.evaluate('window.__pauseDecode = true')
        await pc.click('[data-act="qr-scan"]'); await pc.wait_for_timeout(2200)
        await pc.screenshot(path=f'{SHOTS}/qr-5-scanner.png')
        frames = await pc.evaluate('window.__frames || 0'); check('camera frames reach the decoder', frames > 3, frames)
        await pc.evaluate('window.__pauseDecode = false')
        await pc.wait_for_function(f"S.settings.sync.code === '{code}' && S.meta.onboarded", timeout=40000)
        await pc.wait_for_timeout(1200); await dismiss(pc)
        cst = json.loads(await pc.evaluate(STATE_JS)); await pc.screenshot(path=f'{SHOTS}/qr-6-scanned-in.png')
        tracks = await pc.evaluate("document.querySelector('#scan-video') ? (document.querySelector('#scan-video').srcObject || {getTracks(){return []}}).getTracks().filter(t => t.readyState === 'live').length : 0")
        check('live camera scan signs in', cst['name'] == 'Keller' and cst['gold'] == a['gold'] and cst['sheets'] == 0 and not cst['ob'], cst)
        check('camera is switched off afterwards', tracks == 0, tracks)
        await b2.close()
    srv.shutdown()
    print('PAGE ERRORS', errs)
    print(f"{sum(r[1] for r in RESULTS)}/{len(RESULTS)} checks passed")
    sys.exit(0 if all(r[1] for r in RESULTS) else 1)

if __name__ == "__main__": asyncio.run(main())
