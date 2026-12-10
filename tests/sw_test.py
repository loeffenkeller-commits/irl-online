"""Service worker reload test against a server that behaves like Cloudflare static assets,
where /index.html answers 307 -> / (html_handling auto-trailing-slash).
 A) the bug: with the 1.1.0 service worker, every reload after the first visit fails
 B) the fix as deployed (new sw.js, Worker answers /index.html directly): an affected browser recovers
 C) a fresh install of the new service worker survives reloads even if /index.html still redirects
 D) (info) upgrade with only the new sw.js while /index.html still redirects"""
import asyncio, threading, urllib.parse, json
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import PUBLIC, SHOTS, CHROME, HERE
from playwright.async_api import async_playwright

ROOT = PUBLIC; PORT = 8774; BASE = f'http://127.0.0.1:{PORT}/'
OLD_SW = open(os.path.join(HERE, 'fixtures', 'sw_v110.js'), 'rb').read()
MODE = {'sw': 'old', 'redirect_index': True}

class H(SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=ROOT, **k)
    def log_message(self, *a): pass
    def end_headers(self): self.send_header('Cache-Control', 'no-cache'); super().end_headers()
    def bare(self, status, headers=()):
        self.send_response(status)
        for k, v in headers: self.send_header(k, v)
        self.send_header('Content-Length', '0'); self.end_headers()
    def do_GET(self):
        p = urllib.parse.urlparse(self.path).path
        if p == '/index.html' and MODE['redirect_index']: return self.bare(307, [('Location', '/')])
        if p == '/sw.js' and MODE['sw'] == 'old':
            self.send_response(200); self.send_header('Content-Type', 'text/javascript'); self.send_header('Content-Length', str(len(OLD_SW))); self.end_headers(); self.wfile.write(OLD_SW); return
        if p.startswith('/api/'): return self.bare(404)
        return super().do_GET()

RESULTS = []
def check(name, cond, info=''):
    RESULTS.append((name, bool(cond))); print(('PASS ' if cond else 'FAIL ') + name + (f'  [{info}]' if info else ''))

async def load(page, how='goto', url=BASE):
    try:
        if how == 'reload': await page.reload(wait_until='load', timeout=10000)
        else: await page.goto(url, wait_until='load', timeout=10000)
        await page.wait_for_timeout(700)
        return await page.evaluate("typeof S === 'object' && !!document.getElementById('hud')"), ''
    except Exception as e:
        return False, str(e).split('\n')[0][:90]

async def sw_info(page):
    for _ in range(5):
        try:
            return json.loads(await page.evaluate("""(async () => {
              const keys = await caches.keys(), redirected = [];
              for (const k of keys) { const c = await caches.open(k); for (const r of await c.keys()) { const m = await c.match(r); if (m && m.redirected) redirected.push(k + ' ' + new URL(r.url).pathname); } }
              return JSON.stringify({ keys, redirected, controlled: !!navigator.serviceWorker.controller });
            })()"""))
        except Exception:
            await page.wait_for_timeout(800)
    return {}

async def until_controlled(page):
    for _ in range(20):
        try:
            if await page.evaluate('!!navigator.serviceWorker.controller'): return True
        except Exception: pass
        await page.wait_for_timeout(300)
    return False

async def main():
    srv = ThreadingHTTPServer(('127.0.0.1', PORT), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(**CHROME, args=['--no-sandbox'])
        mob = dict(viewport={'width': 390, 'height': 844})

        # A) reproduce the bug with the 1.1.0 service worker
        MODE.update(sw='old', redirect_index=True)
        ca = await b.new_context(**mob); pa = await ca.new_page()
        ok, _ = await load(pa); check('A first visit loads', ok)
        check('A old service worker takes control', await until_controlled(pa))
        ok, err = await load(pa, 'reload'); check('A bug reproduced: reload fails with the 1.1.0 service worker', not ok, err)

        # B) deploy the fix: new sw.js and the Worker answering /index.html directly
        MODE.update(sw='new', redirect_index=False)
        tries = []
        for i in range(4):
            ok, err = await load(pa, 'goto'); tries.append('ok' if ok else 'fail')
            if ok: break
            await pa.wait_for_timeout(1500)
        check('B affected browser recovers within two reloads', ok and len(tries) <= 2, ' '.join(tries))
        await pa.wait_for_timeout(2500)  # new service worker takes over and the app reloads itself once
        info = await sw_info(pa)
        app_caches = {k for k in info.get('keys', []) if k != 'irl-fonts-v1'}  # the font cache is kept on purpose
        import re; current = re.search(r"VERSION = '([^']+)'", open(ROOT + '/sw.js').read()).group(1)
        check('B new service worker in charge, old caches gone', app_caches == {current} and info.get('controlled'), info)
        results = [(await load(pa, 'reload'))[0] for _ in range(3)]
        check('B three more reloads all load', all(results), results)
        ok, err = await load(pa, 'goto', BASE + '#join=abcdefghijklmnopqrstuvwx'); check('B a sign-in link loads', ok, err)

        # C) fresh install of the new service worker while /index.html still redirects
        MODE.update(sw='new', redirect_index=True)
        cc = await b.new_context(**mob); pc = await cc.new_page()
        ok, _ = await load(pc); check('C first visit loads', ok)
        check('C service worker takes control', await until_controlled(pc))
        results = [(await load(pc, 'reload'))[0] for _ in range(3)]
        check('C reloads all load even with the redirect', all(results), results)
        await pc.context.set_offline(True)
        ok, err = await load(pc, 'reload'); check('C works offline from the cache', ok, err)
        await pc.context.set_offline(False)
        info = await sw_info(pc); check('C nothing redirected in the cache', info.get('redirected') == [], info)

        # D) info: only the new sw.js, redirect still in place
        MODE.update(sw='old', redirect_index=True)
        cd = await b.new_context(**mob); pd = await cd.new_page()
        await load(pd); await until_controlled(pd); await load(pd, 'reload')
        MODE.update(sw='new', redirect_index=True)
        tries = []
        for i in range(5):
            ok, err = await load(pd, 'goto'); tries.append('ok' if ok else 'fail')
            if ok: break
            await pd.wait_for_timeout(2000)
        print('INFO D upgrade with the redirect still in place:', ' '.join(tries))
        await b.close()
    srv.shutdown()
    print(f"{sum(r[1] for r in RESULTS)}/{len(RESULTS)} checks passed")
    sys.exit(0 if all(r[1] for r in RESULTS) else 1)

if __name__ == '__main__':
    asyncio.run(main())
