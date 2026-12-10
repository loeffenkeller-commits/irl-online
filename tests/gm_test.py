"""The AI game master in the browser, with a mock Worker and mock AI: tell the game (with and without AI),
make a custom week and play it, save one for next Monday, the weekly coach, and custom weeks across sync."""
import os, sys, asyncio, threading, json, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import PUBLIC, SHOTS, CHROME, HERE
from tour import SEED, READY, CLOSE
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.async_api import async_playwright

PORT = 8797; BASE = f'http://127.0.0.1:{PORT}/'
CFG = {'ai': True, 'calls': []}
# A real week made by the Worker's own checks (src/ai-game.js), so the app sees exactly what it would get
WEEK = json.loads(subprocess.run(['node', '--input-type=module', '-e', """
import { sanitizeWeek, applyCheck } from '""" + os.path.join(HERE, '..', 'src', 'ai-game.js').replace('\\', '/') + """';
const mk = (r, i) => ({ r, t: 'Ramen ' + r + i, d: 'Slurp something new, number ' + i + '.', n: 1 });
const w = sanitizeWeek({ name: 'Week of Ramen', short: 'Ramen', icon: '🍜', stat: 'vit', tag: 'Slurp your way across town.', look: 'flavor',
  ranks: ['Noodle Novice', 'Broth Fan', 'Slurp Pro', 'Ramen Ronin', 'Tonkotsu Titan'],
  missions: [...Array(12)].map((_, i) => mk('c', i)).concat([...Array(7)].map((_, i) => mk('r', i)), [...Array(4)].map((_, i) => mk('e', i)), [...Array(2)].map((_, i) => mk('l', i))),
  wild: [...Array(7)].map((_, i) => ({ r: 'c', t: 'Wild ramen ' + i, d: 'A surprising bowl, number ' + i + '.' })),
  lore: { short: 'Noodles', title: 'How Ramen Went Global', body: ['Ramen came to Japan from China and was sold from carts in port cities like Yokohama.', 'In 1958 Momofuku Ando invented instant ramen, Chicken Ramen, in Osaka.', 'In 1971 Ando introduced Cup Noodles, and instant ramen spread worldwide.', 'Today there are regional styles such as Sapporo miso and Hakata tonkotsu.'],
    quiz: [{ q: 'Who invented instant ramen?', a: ['Momofuku Ando', 'Hideo Kojima', 'Akio Morita', 'Soichiro Honda'] }, { q: 'When was Chicken Ramen invented?', a: ['1958', '1945', '1971', '1989'] }, { q: 'What came in 1971?', a: ['Cup Noodles', 'Pocky', 'Sushi trains', 'Bento boxes'] }, { q: 'Hakata is famous for which style?', a: ['Tonkotsu', 'Miso', 'Shio', 'Shoyu'] }],
    order: { q: 'Put these in order, oldest first.', items: [['1880', 'Ramen carts in Yokohama'], ['1958', 'Chicken Ramen'], ['1971', 'Cup Noodles'], ['1994', 'Ramen museum opens'], ['2010', 'Ramen boom abroad']] } } });
console.log(JSON.stringify(applyCheck(w, { quiz: [true, true, false, true], order: true })));
"""], capture_output=True, text=True, check=True).stdout)

class H(SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=PUBLIC, **k)
    def log_message(s, *a): pass
    def send(s, code, obj):
        b = json.dumps(obj).encode(); s.send_response(code); s.send_header('Content-Type', 'application/json'); s.send_header('Content-Length', str(len(b))); s.end_headers(); s.wfile.write(b)
    def do_GET(s):
        if s.path.startswith('/api/health'): return s.send(200, {'ok': True, 'app': 'irl-online', 'version': 'test', 'sync': True, 'email': False, 'ai': CFG['ai']})
        if s.path.startswith('/api/'): return s.send(200, {'ok': True, 'ids': [], 'days': {}})
        return super().do_GET()
    def do_PUT(s): s.rfile.read(int(s.headers.get('Content-Length') or 0)); s.send(200, {'ok': True, 'rev': 1})
    def do_POST(s):
        body = json.loads(s.rfile.read(int(s.headers.get('Content-Length') or 0)) or b'{}'); p = s.path
        CFG['calls'].append(p)
        if p == '/api/ai/log':
            ctx = body['ctx']; q = next(x for x in ctx['quests'] if 'Brush' in x['n'])
            return s.send(200, {'ok': True, 'say': 'Clean teeth, clean slate.', 'actions': [{'type': 'quest', 'id': q['i']}, {'type': 'water', 'n': 2}, {'type': 'win', 'text': 'Fixed my bike chain', 'stat': 'str', 'size': 'medium'}, {'type': 'quest', 'id': 'made_up_id'}]})
        if p == '/api/ai/week': return s.send(200, {'ok': True, 'week': WEEK})
        if p == '/api/ai/coach': return s.send(200, {'ok': True, 'coach': {'title': 'A comeback week', 'wins': ['5 days cleared', 'Gym 3 times', 'Called Mom'], 'pattern': 'Mornings go better after early nights.', 'next': ['Phone dock at 10 pm', 'Gym clothes out the night before']}})
        return s.send(204, {})

R = []
def check(ok, name, info=''):
    R.append((name, bool(ok))); print(('PASS ' if ok else 'FAIL ') + name + (f'  [{info}]' if info != '' else ''))

async def main():
    srv = ThreadingHTTPServer(('127.0.0.1', PORT), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
    errs = []
    async with async_playwright() as p:
        b = await p.chromium.launch(**CHROME, args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, service_workers='block')
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(BASE); await pg.wait_for_function(READY)
        await pg.evaluate(SEED + "; S.settings.sync.on = true; save(true)"); await pg.reload(); await pg.wait_for_function(READY); await pg.wait_for_timeout(900); await pg.evaluate(CLOSE)

        # ---- tell the game, with AI ----
        await pg.locator('#fab').click(); await pg.wait_for_timeout(300)
        await pg.locator('[data-act=gm-log]').click(); await pg.wait_for_timeout(300)
        await pg.fill('#gm-text', 'brushed my teeth, drank 2 glasses of water and fixed my bike chain')
        await pg.locator('[data-act=gm-log-go]').click(); await pg.wait_for_timeout(800)
        labels = await pg.evaluate("[...document.querySelectorAll('.gm-acts .toggle span')].map(x => x.textContent)")
        check(len(labels) == 3 and any('Brush your teeth' in l for l in labels) and any('2 cups of water' in l for l in labels), 'the AI\'s list is shown to confirm (made-up quest dropped)', labels)
        check(await pg.locator('.gm-say').count() == 1, 'the game master answers in a line')
        await pg.screenshot(path=f'{SHOTS}/gm-log-confirm.png')
        before = await pg.evaluate("({ water: dayRec(today()).water, wins: dayRec(today()).wins.length })")
        await pg.locator('.gm-acts input').nth(2).uncheck()
        await pg.locator('[data-act=gm-log-apply]').click(); await pg.wait_for_timeout(1500); await pg.evaluate(CLOSE)
        after = await pg.evaluate("({ water: dayRec(today()).water, wins: dayRec(today()).wins.length, teeth: !!dayRec(today()).done[questsForDay(today()).find(q => /Brush/.test(q.name)).id] })")
        check(after['teeth'] and after['water'] == before['water'] + 2 and after['wins'] == before['wins'], 'ticked things are logged, the unticked win is not', after)

        # ---- tell the game, without AI ----
        await pg.evaluate("BACKEND.ai = false")
        await pg.evaluate("ACT['gm-log']()"); await pg.wait_for_timeout(300)
        await pg.fill('#gm-text', 'I took a shower and drank three glasses of water')
        await pg.locator('[data-act=gm-log-go]').click(); await pg.wait_for_timeout(500)
        labels = await pg.evaluate("[...document.querySelectorAll('.gm-acts .toggle span')].map(x => x.textContent)")
        check(any('Shower' in l for l in labels) and any('3 cups of water' in l for l in labels), 'without AI: quest names and water still match', labels)
        await pg.evaluate("closeSheet(true); BACKEND.ai = true")

        # ---- custom week: play it this week ----
        await pg.evaluate("S.events.cur = null; S.events.deal = null; save(true); go('event')"); await pg.wait_for_timeout(500)
        check(await pg.locator('.draw-foot [data-act=gm-week]').count() == 1, 'the draw screen offers a custom week')
        await pg.locator('.draw-foot [data-act=gm-week]').click(); await pg.wait_for_timeout(300)
        await pg.fill('#gm-topic', 'ramen'); await pg.locator('[data-act=gm-week-go]').click(); await pg.wait_for_timeout(1200)
        check(await pg.locator('.gm-prev').count() == 1 and 'Ramen' in await pg.locator('.gm-prev').inner_text(), 'a preview of the week is shown')
        art = await pg.evaluate("document.querySelector('.gm-prev .evart').innerHTML.length")
        check(art > 200, 'it gets generated poster art from its look', art)
        await pg.screenshot(path=f'{SHOTS}/gm-week-preview.png')
        await pg.locator('[data-act=gm-week-keep]').click(); await pg.wait_for_timeout(1200); await pg.evaluate(CLOSE)
        cur = await pg.evaluate("(() => { const c = evCur(), th = c && evTheme(c.theme); return th && { name: th.name, custom: th.custom, base: th.base, missions: evMissions(th).length, quiz: th.lore.quiz.length }; })()")
        check(cur and cur['name'] == 'Week of Ramen' and cur['custom'] and cur['base'] == 'flavor' and cur['missions'] == 25 and cur['quiz'] == 4, 'it becomes this week\'s event', cur)
        check('Ramen' in await pg.locator('#main').inner_text(), 'the event page shows it')
        await pg.screenshot(path=f'{SHOTS}/gm-week-page.png', full_page=False)
        await pg.evaluate("ACT['ev-lore']()"); await pg.wait_for_timeout(400)
        check(await pg.locator('.lore-read .ai-note').count() == 1 and '3 of 4 passes' in await pg.locator('.lore-read').inner_text(), 'its lore is labeled as AI-written and fact-checked; pass mark fits 4 questions')
        await pg.evaluate("closeSheet(true)")
        m0 = await pg.evaluate("evMissions(evTheme(evCur().theme))[0].id")
        await pg.evaluate(f"evStep('{m0}', 1)")
        check(await pg.evaluate("Math.round(evPct(evCur()))") >= 20, 'its missions count toward the week')
        saved = await pg.evaluate("JSON.stringify(S.events.customs[0])")
        check('"_m"' not in saved and '"c":0' in saved, 'the saved week holds no cached data')

        # ---- custom week: save one for next Monday ----
        await pg.evaluate("ACT['gm-week']()"); await pg.wait_for_timeout(300)
        check('next Monday' in await pg.locator('.sheet').inner_text(), 'with a week running, it offers next Monday')
        await pg.fill('#gm-topic', 'more ramen'); await pg.locator('[data-act=gm-week-go]').click(); await pg.wait_for_timeout(1000)
        await pg.locator('[data-act=gm-week-keep]').click(); await pg.wait_for_timeout(500)
        q = await pg.evaluate("S.events.queued")
        await pg.evaluate("S.events.history.push({ wk: S.events.cur.wk, theme: S.events.cur.theme, pct: 20, tier: -1, done: 1, ed: 'standard' }); S.events.cur = null; S.events.deal = null")
        deal = await pg.evaluate("evDeal().cards.map(c => ({ theme: c.theme, custom: !!c.custom }))")
        check(q and deal[0]['theme'] == q and deal[0]['custom'] and not await pg.evaluate("S.events.queued"), 'next week\'s deal has it as the first card, marked yours', deal)

        # ---- custom weeks merge across devices ----
        merged = await pg.evaluate("""(() => { const remote = JSON.parse(JSON.stringify(S)); remote.events.customs.push(Object.assign({}, remote.events.customs[0], { id: 'cx_other', name: 'Week of Birds' })); remote.events.customs.shift(); const m = mergeState(JSON.parse(JSON.stringify(S)), remote); return m.events.customs.map(t => t.id).length; })()""")
        check(merged == 3, 'custom weeks from two devices are kept together', merged)

        # ---- weekly coach ----
        await pg.evaluate("closeSheet(true); go('stats')"); await pg.wait_for_timeout(500)
        await pg.locator('.coach-box [data-act=coach-get]').click(); await pg.wait_for_timeout(1000)
        txt = await pg.locator('.coach-box').first.inner_text()
        check('A comeback week' in txt and 'Gym 3 times' in txt and 'Phone dock' in txt, 'the coach recap shows on Stats')
        await pg.screenshot(path=f'{SHOTS}/gm-coach.png')
        await pg.evaluate("BACKEND.ai = false; S.coach = {}; render()"); await pg.wait_for_timeout(300)
        await pg.locator('.coach-box [data-act=coach-get]').click(); await pg.wait_for_timeout(600)
        txt = await pg.locator('.coach-box').first.inner_text()
        check('Made from your numbers' in txt and ('week' in txt.lower()), 'without AI the coach works from the numbers')
        await b.close()
    srv.shutdown()
    check(not errs, 'no page errors', errs[:3])
    print(f"{sum(r[1] for r in R)}/{len(R)} checks passed")
    sys.exit(0 if all(r[1] for r in R) else 1)

if __name__ == '__main__':
    asyncio.run(main())
