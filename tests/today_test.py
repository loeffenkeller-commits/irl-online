"""Today screen and every other screen after the redesign: focus card, drawers that remember their state,
the check-off animation, the score sheet, screen switching, and no errors on any screen (phone and desktop)."""
import os, sys, asyncio, threading
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import SHOTS, CHROME
from tour import H, SEED, READY, CLOSE, SCREENS
from http.server import ThreadingHTTPServer
from playwright.async_api import async_playwright

PORT = 8795; BASE = f'http://127.0.0.1:{PORT}/'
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
        await pg.evaluate(SEED); await pg.reload(); await pg.wait_for_function(READY); await pg.wait_for_timeout(600); await pg.evaluate(CLOSE)

        # Focus card
        name = await pg.evaluate("(document.querySelector('.focus .fc-name') || {}).textContent")
        nxt = await pg.evaluate("nextUp().q && nextUp().q.name")
        check(name and name == nxt, 'focus card shows the next quest', name)
        check(await pg.locator('.focus [data-act=q-toggle]').count() == 1, 'focus card has a Done button')
        check(await pg.locator('.focus .grade-ring').count() == 1 and await pg.locator('.focus .fc-score').count() == 1, 'grade ring and score bar are on the card')
        fonts = await pg.evaluate("document.fonts.ready.then(() => [document.fonts.check('800 30px \"Big Shoulders Display\"'), document.fonts.check('10px Silkscreen')])")
        check(all(fonts), 'the app fonts load from the app itself', fonts)

        # Done on the focus card completes it and moves on
        await pg.locator('.focus [data-act=q-toggle]').click(); await pg.wait_for_timeout(500); await pg.evaluate(CLOSE)
        done = await pg.evaluate(f"!!dayRec(today()).done[questsForDay(today()).find(q => q.name === {name!r}).id]")
        name2 = await pg.evaluate("(document.querySelector('.focus .fc-name') || {}).textContent")
        check(done and name2 != name, 'Done completes it and the card moves to the next quest', name2)

        # Check-off animation on a list row
        row = pg.locator('.blocks .qrow:not(.done) .qcheck').first
        await row.click(); await pg.wait_for_timeout(150)
        check(await pg.evaluate("document.querySelectorAll('.qrow.just').length") == 1, 'the checked row plays its animation')
        await pg.wait_for_timeout(1300)
        check(await pg.evaluate("document.querySelectorAll('.qrow.just').length") == 0, 'and then settles')
        await pg.evaluate(CLOSE)

        # Drawers open and close, and remember it after a reload
        wins = pg.locator('[data-drawer=wins] .drawer-h')
        was = await wins.get_attribute('aria-expanded')
        await wins.click(); await pg.wait_for_timeout(200)
        now = await wins.get_attribute('aria-expanded')
        visible = await pg.locator('#dr-wins').is_visible()
        check(was == 'false' and now == 'true' and visible, 'a drawer opens', f'{was} -> {now}')
        await pg.reload(); await pg.wait_for_function(READY); await pg.wait_for_timeout(500); await pg.evaluate(CLOSE)
        check(await pg.locator('[data-drawer=wins] .drawer-h').get_attribute('aria-expanded') == 'true', 'and stays open after a reload')
        await pg.locator('[data-drawer=wins] .drawer-h').click(); await pg.wait_for_timeout(200)
        check(not await pg.locator('#dr-wins').is_visible(), 'a drawer closes')

        # Score sheet
        await pg.locator('.fc-score').first.click(); await pg.wait_for_timeout(400)
        check(await pg.locator('.score-sheet .grade-ring').count() == 1, 'tapping the score opens the details')
        await pg.evaluate("closeSheet(true)")

        # Phones: the weekly event comes right after the focus card, before the routine
        order = await pg.evaluate("['.t-a', '.t-ev', '.t-c', '.t-d'].map(s => document.querySelector(s).getBoundingClientRect().top)")
        check(order == sorted(order), 'phone order: focus, event, routine, drawers', [round(x) for x in order])

        # Every screen renders without errors, with screen switching animations on
        bad = []
        for nm, js in SCREENS:
            await pg.evaluate(CLOSE + "; closeSheet(true); " + js); await pg.wait_for_timeout(500)
            ok = await pg.evaluate("!document.querySelector('#main .empty h3') || !/bug/.test(document.querySelector('#main .empty h3').textContent)")
            if not ok: bad.append(nm)
        check(not bad, 'every screen renders on a phone', bad)
        await ctx.close()

        ctx = await b.new_context(viewport={'width': 1280, 'height': 860}, service_workers='block')
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(BASE); await pg.wait_for_function(READY)
        await pg.evaluate(SEED); await pg.reload(); await pg.wait_for_function(READY); await pg.wait_for_timeout(500); await pg.evaluate(CLOSE)
        cols = await pg.evaluate("[...document.querySelectorAll('.today-grid > .col')].map(c => Math.round(c.getBoundingClientRect().left))")
        check(len(cols) == 2 and cols[1] > cols[0] + 300, 'desktop shows two columns', cols)
        for th in ['daybreak', 'ember', 'mono']:
            await pg.evaluate(f"S.settings.theme = '{th}'; save(true); go('today')"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=f'{SHOTS}/today-desktop-mono.png')
        await b.close()
    srv.shutdown()
    check(not errs, 'no errors on any screen', errs[:3])
    print(f"{sum(r[1] for r in R)}/{len(R)} checks passed")
    sys.exit(0 if all(r[1] for r in R) else 1)

if __name__ == '__main__':
    asyncio.run(main())
