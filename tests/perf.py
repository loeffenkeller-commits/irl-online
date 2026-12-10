"""Startup timing: how long until Today is on screen, on a phone-speed CPU (4x slower), first visit and repeat visit.
  python3 tests/perf.py"""
import os, sys, asyncio, threading
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import PUBLIC, CHROME
from tour import H, SEED, READY
from http.server import ThreadingHTTPServer
from playwright.async_api import async_playwright
import tour
PORT = 8792; BASE = f'http://127.0.0.1:{PORT}/'

MEASURE = """() => {
  const nav = performance.getEntriesByType('navigation')[0];
  const fcp = performance.getEntriesByName('first-contentful-paint')[0];
  const m = performance.getEntriesByName('irl-today')[0];
  const res = performance.getEntriesByType('resource');
  const js = res.filter(r => r.name.endsWith('.js')), css = res.filter(r => r.name.endsWith('.css'));
  return { domInteractive: Math.round(nav.domInteractive), dcl: Math.round(nav.domContentLoadedEventEnd), fcp: fcp ? Math.round(fcp.startTime) : null,
    today: m ? Math.round(m.startTime) : null, jsFiles: js.length, jsKB: Math.round(js.reduce((a, r) => a + (r.decodedBodySize || 0), 0) / 1024),
    cssKB: Math.round(css.reduce((a, r) => a + (r.decodedBodySize || 0), 0) / 1024), dom: document.getElementsByTagName('*').length,
    todayHeight: document.getElementById('main').scrollHeight };
}"""

async def main():
    srv = ThreadingHTTPServer(('127.0.0.1', PORT), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(**CHROME, args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, service_workers='block')
        pg = await ctx.new_page()
        await pg.goto(BASE); await pg.wait_for_function(READY)
        await pg.evaluate(SEED)
        cdp = await ctx.new_cdp_session(pg)
        await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
        await pg.add_init_script("new MutationObserver((l, o) => { const m = document.getElementById('main'); if (m && m.children.length) { performance.mark('irl-today'); o.disconnect(); } }).observe(document, { childList: true, subtree: true });")
        runs = []
        for i in range(4):
            await pg.reload(); await pg.wait_for_function(READY); await pg.wait_for_timeout(1500)
            runs.append(await pg.evaluate(MEASURE))
        for r in runs: print(r)
        med = sorted(r['today'] for r in runs)[len(runs) // 2]
        print('Today on screen (median, 4x slower CPU):', med, 'ms')
        await b.close()
    srv.shutdown()

if __name__ == '__main__':
    asyncio.run(main())
