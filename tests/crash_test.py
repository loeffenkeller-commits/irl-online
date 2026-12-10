"""Crash reports: errors are kept on the device, sent to /api/log once, and listed in Settings."""
import os, sys, asyncio, json, threading
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import PUBLIC, SHOTS, CHROME
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.async_api import async_playwright

PORT = 8781; BASE = f'http://127.0.0.1:{PORT}/'
LOGS = []
class H(SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=PUBLIC, **k)
    def log_message(s, *a): pass
    def do_GET(s):
        if s.path.startswith('/api/health'):
            b = b'{"ok":true,"sync":false}'; s.send_response(200); s.send_header('Content-Type', 'application/json'); s.send_header('Content-Length', str(len(b))); s.end_headers(); s.wfile.write(b); return
        return super().do_GET()
    def do_POST(s):
        n = int(s.headers.get('Content-Length') or 0); body = s.rfile.read(n)
        if s.path == '/api/log': LOGS.append(json.loads(body)); s.send_response(204); s.end_headers(); return
        s.send_response(404); s.end_headers()

R = []
def check(ok, name, info=''):
    R.append((name, bool(ok))); print(('PASS ' if ok else 'FAIL ') + name + (f'  [{info}]' if info != '' else ''))

async def main():
    srv = ThreadingHTTPServer(('127.0.0.1', PORT), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(**CHROME, args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 420, 'height': 860}, service_workers='block')
        pg = await ctx.new_page()
        await pg.goto(BASE); await pg.wait_for_function("typeof S !== 'undefined' && S && window.crashLog && document.querySelector('#main')")
        await pg.evaluate("S.meta.onboarded = true; S.profile.name = 'Tester'; save(true)"); await pg.reload(); await pg.wait_for_function("typeof S !== 'undefined' && S && window.crashLog && document.querySelector('#main')"); await pg.wait_for_timeout(800)
        await pg.evaluate("document.querySelectorAll('#overlay-root > *').forEach(o => o.remove())")
        await pg.evaluate("setTimeout(() => { throw new Error('Test boom') }, 0)")
        await pg.evaluate("setTimeout(() => { throw new Error('Test boom') }, 0)")
        await pg.evaluate("setTimeout(() => { Promise.reject(new Error('Test promise')) }, 0)")
        await pg.wait_for_timeout(600)
        l = await pg.evaluate('crashLog.list()')
        check(len(l) == 2, 'errors are kept on the device', [x['msg'] for x in l])
        check(any(x['msg'].endswith('Test boom') for x in l) and any(x['msg'] == 'Test promise' for x in l), 'thrown errors and failed promises are both caught')
        check(len(LOGS) == 2, 'each error is sent once', len(LOGS))
        check(all(x.get('v') for x in LOGS), 'reports carry the app version', LOGS[0].get('v') if LOGS else '')
        for i in range(10): await pg.evaluate(f"setTimeout(() => {{ throw new Error('Spam {i}') }}, 0)")
        await pg.wait_for_timeout(500)
        check(len(LOGS) == 5, 'no more than 5 sent per visit', len(LOGS))
        check(len(await pg.evaluate('crashLog.list()')) == 12, 'all kept on the device', len(await pg.evaluate('crashLog.list()')))
        await pg.evaluate("ACT['settings']()"); await pg.wait_for_timeout(300)
        btn = pg.locator('[data-act=crash-list]')
        check(await btn.count() == 1 and '12' in await btn.inner_text(), 'Settings shows the error count')
        await btn.click(); await pg.wait_for_timeout(300)
        check(await pg.locator('.crash-list li').count() == 12, 'error list opens')
        await pg.screenshot(path=f'{SHOTS}/crash-list.png')
        await pg.locator('[data-act=crash-clear]').click(); await pg.wait_for_timeout(300)
        check(await pg.evaluate('crashLog.list().length') == 0, 'clear empties the list')
        await b.close()
    srv.shutdown()
    print(f"{sum(r[1] for r in R)}/{len(R)} checks passed")
    sys.exit(0 if all(r[1] for r in R) else 1)

if __name__ == '__main__':
    asyncio.run(main())
