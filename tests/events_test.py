"""Weekly events + Heart path, end to end in headless Chrome."""
import asyncio, json, threading, sys
import qr_e2e as T
from http.server import ThreadingHTTPServer
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import PUBLIC, SHOTS, CHROME, HERE
from playwright.async_api import async_playwright

SH = SHOTS
R = []
def check(name, cond, info=''):
    R.append((name, bool(cond))); print(('PASS ' if cond else 'FAIL ') + name + (f'  [{info}]' if info else ''))

SEEN = set()
async def close_ovls(p):
    for _ in range(12):
        el = await p.query_selector('.ovl.in')
        if not el: break
        cls = await el.get_attribute('class'); SEEN.add(cls)
        if 'ovl-evtier' in cls and 'tier-shot' not in SEEN:
            SEEN.add('tier-shot'); await p.wait_for_timeout(500); await p.screenshot(path=f'{SH}/ev-07-bronze.png')
        b = await el.query_selector('[data-ovl-close]')
        if not b: break
        await b.click(); await p.wait_for_timeout(350)

async def cl(p, sel, **kw):
    await close_ovls(p); await p.click(sel, **kw)

async def close_ovls_old(p):
    for _ in range(12):
        b = await p.query_selector('.ovl.in [data-ovl-close]')
        if not b: break
        await b.click(); await p.wait_for_timeout(350)

async def main():
    srv = ThreadingHTTPServer(('127.0.0.1', T.PORT), T.H); threading.Thread(target=srv.serve_forever, daemon=True).start()
    errs = []
    async with async_playwright() as pw:
        b = await pw.chromium.launch(**CHROME, args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=False)
        p = await ctx.new_page(); p.on('pageerror', lambda e: errs.append(str(e)))
        p.on('console', lambda m: errs.append('console: ' + m.text) if m.type == 'error' and 'Failed to load resource' not in m.text and 'fonts.g' not in m.text else None)
        await p.goto(T.BASE); await p.wait_for_timeout(900); await T.onboard(p, 'Keller'); await close_ovls(p)

        await p.screenshot(path=f'{SH}/ev-01-today-sealed.png')
        check('Today shows the sealed draw card', await p.query_selector('.ev-sealed') is not None)
        check('Today shows the Heart path', await p.query_selector('[data-drawer=heart]') is not None)

        await p.click('.ev-sealed'); await p.wait_for_timeout(500)
        await p.screenshot(path=f'{SH}/ev-02-draw.png')
        cards = await p.query_selector_all('.dcard')
        check('three face-down cards', len(cards) == 3)
        deal = json.loads(await p.evaluate('JSON.stringify(S.events.deal)'))
        await p.click('.dcard:nth-child(2) .dc-inner', force=True); await p.wait_for_timeout(900)
        await p.screenshot(path=f'{SH}/ev-03-flip.png')
        await p.wait_for_timeout(1300)
        await p.screenshot(path=f'{SH}/ev-04-flipped.png')
        cur = json.loads(await p.evaluate('JSON.stringify(S.events.cur)'))
        check('picked card becomes the week', cur and cur['theme'] == deal['cards'][1]['theme'], cur and cur['theme'])
        await p.click('[data-act="ev-begin"]'); await p.wait_for_timeout(600)
        await p.screenshot(path=f'{SH}/ev-05-event-top.png')
        await p.screenshot(path=f'{SH}/ev-06-event-full.png', full_page=True)
        check('event page renders missions', len(await p.query_selector_all('.evm')) >= 20)
        check('body takes the week backdrop', await p.evaluate("document.body.dataset.evbg") == cur['theme'])

        # complete missions until 100% and check the tier celebration
        await p.evaluate("Math._r = Math.random; Math.random = () => 0.99")  # no surprise jackpots or loot in this phase
        ids = await p.evaluate("evMissions(evTheme(S.events.cur.theme)).filter(m => m.r === 'c').map(m => m.id)")
        for mid in ids[:6]:
            btn = await p.query_selector(f'.evm-check[data-id="{mid}"]')
            n = await p.evaluate(f"evFind(evTheme(S.events.cur.theme), '{mid}').n")
            for _ in range(n):
                await btn.click(); await p.wait_for_timeout(150); await close_ovls(p)
                btn = await p.query_selector(f'.evm-check[data-id="{mid}"]')
        await p.wait_for_timeout(500)
        pct = await p.evaluate('evPct(S.events.cur)')
        check('six common missions reach 120%', pct == 120, pct)
        await close_ovls(p)
        check('Bronze tier celebration shows', any('ovl-evtier' in c for c in SEEN), SEEN)
        await close_ovls(p)
        check('Bronze paid once', json.loads(await p.evaluate('JSON.stringify(S.events.cur.tiers)')) == [0])

        # undo + redo cannot re-pay tiers or farm XP
        xp0 = await p.evaluate('S.hero.xp')
        await p.evaluate(f"evStep('{ids[0]}', -1); evStep('{ids[0]}', 1)")
        await p.wait_for_timeout(300); await close_ovls(p)
        check('undo then redo keeps one Bronze', json.loads(await p.evaluate('JSON.stringify(S.events.cur.tiers)')) == [0])
        await p.evaluate("Math.random = Math._r")

        # wildcard via the accessible Reveal button
        await p.evaluate("go('event')"); await p.wait_for_timeout(300)
        await p.click('[data-act="ev-scratch-reveal"]'); await p.wait_for_timeout(1700)
        await p.screenshot(path=f'{SH}/ev-08-wildcard.png')
        wk = await p.evaluate('Object.keys(S.events.cur.wild).length')
        check('scratch reveals one wildcard today', wk == 1)
        check('wildcard row appears', await p.query_selector('.evm.wild') is not None)

        # lore + quiz, answering everything right
        await p.click('.ev-lorecard [data-act="ev-lore"]'); await p.wait_for_timeout(500)
        await p.screenshot(path=f'{SH}/ev-09-lore.png')
        quiz = json.loads(await p.evaluate('JSON.stringify(evTheme(S.events.cur.theme).lore.quiz)'))
        await p.click('[data-act="ev-quiz-start"]'); await p.wait_for_timeout(300)
        for i, q in enumerate(quiz):
            if 'order' in q:
                await p.screenshot(path=f'{SH}/ev-10-timeline.png')
                for _, label in q['order']:
                    await p.click(f'.tl-item:has-text("{label}")'); await p.wait_for_timeout(100)
                await p.click('[data-act="ev-tl-check"]'); await p.wait_for_timeout(250)
            else:
                await p.click(f'.quiz-opt:text-is("{q["a"][0]}")'); await p.wait_for_timeout(200)
                if i == 0: await p.screenshot(path=f'{SH}/ev-11-quiz.png')
            await p.click('[data-act="ev-quiz-next"]'); await p.wait_for_timeout(350)
        await p.screenshot(path=f'{SH}/ev-12-quiz-end.png')
        res = json.loads(await p.evaluate('JSON.stringify({q: S.events.cur.quiz, perfect: S.events.cur.perfect, lore: S.events.lore})'))
        check('perfect quiz recorded', res['q']['best'] == 5 and res['perfect'], res)
        await cl(p, '.quiz-end [data-act="sheet-close"]'); await p.wait_for_timeout(400); await close_ovls(p)

        # force a jackpot
        await p.evaluate("Math._r2 = Math.random; Math.random = () => 0.001")
        nid = await p.evaluate("evMissions(evTheme(S.events.cur.theme)).find(m => m.r === 'r' && m.n === 1 && !S.events.cur.prog[m.id]).id")
        await cl(p, f'.evm-check[data-id="{nid}"]'); await p.evaluate("Math.random = Math._r2")
        await p.wait_for_timeout(400)
        jp = None
        for _ in range(8):
            el = await p.query_selector('.ovl.in')
            if not el: break
            if await el.query_selector('.jackpot'):
                await p.wait_for_timeout(1700); await p.screenshot(path=f'{SH}/ev-13-jackpot.png'); jp = True
            bb = await el.query_selector('[data-ovl-close]'); await bb.click(); await p.wait_for_timeout(400)
        check('jackpot celebration shows', jp is not None)

        # push to Mythic
        await p.evaluate("Math._r3 = Math.random; Math.random = () => 0.99")
        await p.evaluate("""(() => { const th = evTheme(S.events.cur.theme); for (const m of evMissions(th)) { while ((S.events.cur.prog[m.id] || 0) < m.n) evStep(m.id, 1); } })()""")
        await p.evaluate("Math.random = Math._r3"); await p.wait_for_timeout(600)
        tiers = json.loads(await p.evaluate('JSON.stringify(S.events.cur.tiers)'))
        pct = await p.evaluate('evPct(S.events.cur)')
        check('all tiers paid once each up to Mythic', sorted(tiers) == [0, 1, 2, 3, 4], tiers)
        check('a full week passes 1000%', pct > 1000, pct)
        await p.screenshot(path=f'{SH}/ev-14-tier-ovl.png')
        await close_ovls(p)
        await p.evaluate("go('event')"); await p.wait_for_timeout(300); await p.evaluate('scrollTo(0,0)')
        await p.screenshot(path=f'{SH}/ev-15-overdrive.png')
        check('Mythic rank title added', await p.evaluate("S.hero.titles.includes(evTheme(S.events.cur.theme).ranks[4])"))

        # mission detail sheet with a note
        await cl(p, '.evm-main[data-act="ev-open"]'); await p.wait_for_timeout(400)
        await p.fill('#ev-note', 'Saw it at the Plaza Theatre with Sam'); await p.wait_for_timeout(600)
        await p.screenshot(path=f'{SH}/ev-16-detail.png')
        await cl(p, '.ev-sheet [data-act="sheet-close"]'); await p.wait_for_timeout(400)
        check('note saved', await p.evaluate("Object.values(S.events.cur.notes).includes('Saw it at the Plaza Theatre with Sam')"))

        # next week: archive, Passport, new deal
        await p.evaluate("S.events.cur.wk = addDays(evWeekKey(), -7); if (S.events.deal) S.events.deal.wk = S.events.cur.wk; evRoll(); go('event')")
        await p.wait_for_timeout(500)
        hist = json.loads(await p.evaluate('JSON.stringify(S.events.history)'))
        check('last week archived with its score', len(hist) == 1 and hist[0]['pct'] > 1000 and hist[0]['tier'] == 4, hist and hist[0]['pct'])
        check('new deal avoids last week\'s theme', cur['theme'] not in [c['theme'] for c in json.loads(await p.evaluate('JSON.stringify(S.events.deal.cards)'))])
        await p.screenshot(path=f'{SH}/ev-17-new-week.png')
        await cl(p, '[data-act="ev-passport"]'); await p.wait_for_timeout(500)
        await p.screenshot(path=f'{SH}/ev-18-passport.png')
        await cl(p, '.sheet [data-act="sheet-close"]'); await p.wait_for_timeout(300)

        # Heart path
        await p.evaluate("go('heart')"); await p.wait_for_timeout(400)
        await p.screenshot(path=f'{SH}/ev-19-heart.png')
        for _ in range(3): await cl(p, '[data-act="heart-rep"][data-id="talk"]'); await p.wait_for_timeout(120)
        await cl(p, '[data-act="heart-toggle"]'); await p.wait_for_timeout(300)
        await cl(p, '[data-act="heart-habits"]'); await p.wait_for_timeout(300)
        h = json.loads(await p.evaluate('JSON.stringify({reps: heartWeekReps(), charm: heartCharm(), done: Object.keys(S.heart.done).length, habits: heartHabitsAdded()})'))
        check('Heart reps, mission and habits work', h == {'reps': 3, 'charm': 6, 'done': 1, 'habits': 4}, h)
        await cl(p, '[data-act="heart-rep-undo"][data-id="talk"]'); await p.wait_for_timeout(200)
        check('rep undo works', await p.evaluate('heartWeekReps()') == 2)
        await p.screenshot(path=f'{SH}/ev-20-heart-after.png', full_page=True)

        # Today with an active event
        await p.evaluate("evPick(0); go('today')"); await p.wait_for_timeout(500)
        await p.screenshot(path=f'{SH}/ev-21-today-active.png')

        # all 16 posters
        await p.evaluate("""(() => { const box = document.createElement('div'); box.id = 'gal'; box.style.cssText = 'position:fixed;inset:0;overflow:auto;z-index:9999;background:#000;padding:10px;display:grid;grid-template-columns:1fr 1fr;gap:10px';
          box.innerHTML = DATA.events.map(th => evPoster(th, { ed: ['standard','foil','prism','mythic'][DATA.events.indexOf(th) % 4], prog: {}, tiers: [], wild: {}, theme: th.id, perfect: false }, 'today')).join('');
          document.body.appendChild(box); })()""")
        await p.set_viewport_size({'width': 760, 'height': 1600}); await p.wait_for_timeout(600)
        await p.screenshot(path=f'{SH}/ev-22-gallery-a.png')
        await p.evaluate("document.getElementById('gal').scrollTop = 1700"); await p.wait_for_timeout(300)
        await p.screenshot(path=f'{SH}/ev-23-gallery-b.png')
        await p.evaluate("document.getElementById('gal').remove()")

        # desktop event page
        await p.set_viewport_size({'width': 1280, 'height': 900}); await p.evaluate("go('event')"); await p.wait_for_timeout(500)
        await p.screenshot(path=f'{SH}/ev-24-desktop.png')
        await b.close()
    srv.shutdown()
    print('ERRORS', errs)
    print(f"{sum(r[1] for r in R)}/{len(R)} checks passed")
    sys.exit(0 if all(r[1] for r in R) and not errs else 1)

if __name__ == '__main__':
    asyncio.run(main())
