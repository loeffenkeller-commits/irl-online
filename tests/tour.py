"""Screenshot tour: seeds a realistic save (a month of history) and captures every screen.
Used to review the design. Not a pass/fail suite.
  python3 tests/tour.py [prefix]       writes tests/shots/<prefix>-*.png (default prefix: tour)
"""
import os, sys, asyncio, threading
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import PUBLIC, SHOTS, CHROME
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.async_api import async_playwright

PORT = 8791; BASE = f'http://127.0.0.1:{PORT}/'
PREFIX = sys.argv[1] if len(sys.argv) > 1 else 'tour'

class H(SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=PUBLIC, **k)
    def log_message(s, *a): pass
    def do_GET(s):
        if s.path.startswith('/api/'):
            b = b'{"ok":true,"sync":false}'; s.send_response(200); s.send_header('Content-Type', 'application/json'); s.send_header('Content-Length', str(len(b))); s.end_headers(); s.wfile.write(b); return
        return super().do_GET()
    def do_POST(s): s.send_response(204); s.end_headers()

READY = "typeof S !== 'undefined' && S && typeof VIEWS !== 'undefined' && document.querySelector('#main')"

SEED = r"""(() => {
  let n = 7; const rnd = () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
  S.profile.name = 'Keller'; S.profile.avatar = '🦊'; applyClass('scholar'); S.meta.onboarded = true;
  S.settings.restDays = [];
  const t = today();
  for (let i = 30; i >= 1; i--) {
    const k = addDays(t, -i), rec = dayRec(k);
    questsForDay(k).forEach(q => { if (rnd() < 0.45 + (30 - i) / 80) rec.done[q.id] = { at: Date.now() - i * 864e5 }; });
    rec.water = Math.floor(rnd() * 9); rec.steps = Math.floor(3000 + rnd() * 9000);
    rec.sleep = { bed: '23:' + String(10 + Math.floor(rnd() * 40)), wake: '07:' + String(10 + Math.floor(rnd() * 40)), hours: 6.5 + rnd() * 2, q: 3 };
    rec.mood = [{ at: Date.now() - i * 864e5, mood: 2 + Math.floor(rnd() * 3), energy: 2 + Math.floor(rnd() * 3) }];
    sealDay(k, true);
  }
  S.meta.lastDay = t;
  S.hero.xp = 5200; S.hero.gold = 957; S.hero.gems = 12; S.hero.streak = 9; S.hero.bestStreak = 14; S.hero.rating = 1180;
  S.hero.statXP = { str: 900, vit: 1500, int: 2400, spi: 700, cha: 500, dis: 1300 };
  ['Finish the systems lab writeup', 'Email Dr. Reyes about the internship', 'Buy a birthday gift for Sam', 'Clean the desk'].forEach((x, i) => addTodo({ name: x, diff: ['medium', 'easy', 'medium', 'trivial'][i] }));
  addPerson({ name: 'Sam', rel: 'friend' }); addPerson({ name: 'Mom', rel: 'family' });
  const qs = questsForDay(t); qs.slice(0, 3).forEach(q => { try { completeDaily(q.id, { quiet: true }); } catch (e) {} });
  addWater(3, { quiet: true }); setSteps(4200, { quiet: true });
  if (typeof evDeal === 'function') { evDeal(); const c = S.events.deal && S.events.deal.cards; if (c && c.length) { evPick(0); } const ms = evMissions(evTheme(evCur().theme)).slice(0, 4); ms.forEach(m => evStep(m.id, 1)); }
  save(true);
})()"""

CLOSE = "document.querySelectorAll('#overlay-root > *').forEach(o => o.remove()); document.querySelectorAll('#toast-root > *, .toasts > *').forEach(o => o.remove())"

SCREENS = [
    ('today', "go('today')"),
    ('quests', "UI.sub.quests='todo'; go('quests')"),
    ('routine', "UI.sub.quests='routine'; go('quests')"),
    ('legends', "UI.sub.quests='legends'; go('quests')"),
    ('hero', "UI.sub.hero='sheet'; go('hero')"),
    ('shop', "UI.sub.hero='shop'; go('hero')"),
    ('world', "UI.sub.world='party'; go('world')"),
    ('toolkit', "UI.sub.world='toolkit'; go('world')"),
    ('stats', "go('stats')"),
    ('event', "go('event')"),
    ('heart', "go('heart')"),
    ('settings', "go('today'); ACT['settings']()"),
]

async def main():
    srv = ThreadingHTTPServer(('127.0.0.1', PORT), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
    errs = []
    async with async_playwright() as p:
        b = await p.chromium.launch(**CHROME, args=['--no-sandbox'])
        for label, vp, mobile in [('m', {'width': 390, 'height': 844}, True), ('d', {'width': 1280, 'height': 860}, False)]:
            ctx = await b.new_context(viewport=vp, device_scale_factor=2 if mobile else 1, is_mobile=mobile, has_touch=mobile, service_workers='block')
            pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.add_init_script("Math.random = (() => { let s = 42; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646 * 0.9 + 0.05; }; })();")
            await pg.goto(BASE); await pg.wait_for_function(READY)
            await pg.evaluate(SEED); await pg.reload(); await pg.wait_for_function(READY); await pg.wait_for_timeout(900)
            for name, js in SCREENS:
                await pg.evaluate(CLOSE + "; closeSheet(true); " + js); await pg.wait_for_timeout(450)
                await pg.evaluate(CLOSE)
                await pg.screenshot(path=f'{SHOTS}/{PREFIX}-{label}-{name}.png', full_page=(name != 'settings'))
            await ctx.close()
        await b.close()
    srv.shutdown()
    print('PAGE ERRORS', errs)

if __name__ == '__main__':
    asyncio.run(main())
