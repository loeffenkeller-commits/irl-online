"""Phase 5 in the browser: all 24 weeks are complete, seasonal weeks join the deal in season,
two-week sagas, the Heart path's people and date ideas, Wrapped, and restore points."""
import os, sys, asyncio, threading
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import SHOTS, CHROME
from tour import H, SEED, READY, CLOSE
from http.server import ThreadingHTTPServer
from playwright.async_api import async_playwright

PORT = 8798; BASE = f'http://127.0.0.1:{PORT}/'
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
        await pg.evaluate(SEED); await pg.reload(); await pg.wait_for_function(READY); await pg.wait_for_timeout(800); await pg.evaluate(CLOSE)

        # ---- all 24 weeks are complete ----
        rep = await pg.evaluate("""DATA.events.map(t => { const ms = evMissions(t), n = r => ms.filter(m => m.r === r).length;
          const art = (EV_ART[t.id] || (DATA.evArt || {})[t.id]);
          const quiz = t.lore.quiz, mc = quiz.filter(q => !q.order), ord = quiz.find(q => q.order);
          return { id: t.id, ok: n('c') >= 9 && n('r') >= 6 && n('e') >= 3 && n('l') >= 2 && ms.length >= 18 && t.wild.length === 7 && t.ranks.length === 5 && mc.length === 4 && mc.every(q => q.a.length === 4 && q.c === 0) && !!ord && ord.order.length === 5 && t.lore.body.length >= 5 && !!art && evArtSvg(t).length > 300 && !!t.pal && !!t.font }; })""")
        bad = [x['id'] for x in rep if not x['ok']]
        check(len(rep) == 24 and not bad, '24 weeks, each with 18+ missions, 7 wildcards, 5 ranks, a quiz and poster art', bad or len(rep))
        ids = [x['id'] for x in rep]
        check(len(set(ids)) == 24, 'every week has its own id')

        # ---- seasons ----
        ins = await pg.evaluate("(() => { const w = DATA.events.find(t => t.id === 'winter'); return [evInSeason(w, '12-10'), evInSeason(w, '01-03'), evInSeason(w, '02-01'), evInSeason(w, '11-30')]; })()")
        check(ins == [True, True, False, False], 'a season can wrap past New Year', ins)
        deals = await pg.evaluate("""(() => { const real = window.evWeekKey, out = {};
          for (const wk of ['2026-12-07', '2027-07-05', '2027-02-08', '2026-10-12']) {
            window.evWeekKey = () => wk; S.events.cur = null; S.events.deal = null;
            const d = evDeal(); out[wk] = d.cards.map(c => c.theme + (c.seasonal ? '*' : ''));
          }
          window.evWeekKey = real; S.events.deal = null; return out; })()""")
        check('winter*' in deals['2026-12-07'] and 'summer*' in deals['2027-07-05'] and 'spooky*' in deals['2026-10-12'], 'in season, a seasonal week is one of the three cards', deals)
        check(not any(c.endswith('*') or c in ('winter', 'newyear', 'bloom', 'summer', 'spooky', 'harvest') for c in deals['2027-02-08']), 'out of season, seasonal weeks never show up', deals['2027-02-08'])
        await pg.evaluate("S.events.cur = null; S.events.deal = null; save(true); go('event')"); await pg.wait_for_timeout(500)
        await pg.screenshot(path=f'{SHOTS}/depth-deal.png')

        # ---- saga ----
        await pg.evaluate("evDeal(); evPick(0); go('event')"); await pg.wait_for_timeout(400)
        check(await pg.locator('[data-act=ev-saga]').count() == 1, 'the event page offers a saga')
        await pg.locator('[data-act=ev-saga]').click(); await pg.wait_for_timeout(300)
        await pg.locator('.sheet .btn.gold, .sheet [data-act=confirm-yes]').last.click(); await pg.wait_for_timeout(400); await pg.evaluate(CLOSE)
        s1 = await pg.evaluate("(() => { const c = evCur(), th = evTheme(c.theme); evMissions(th).slice(0, 6).forEach(m => { for (let i = 0; i < m.n; i++) evStep(m.id, 1); }); return { saga: c.saga, pct: Math.round(evPct(c)), theme: c.theme, tiers: c.tiers.slice() }; })()")
        check(s1['saga'] == 1 and s1['pct'] >= 120, 'saga week one: progress as usual', s1)
        s2 = await pg.evaluate("(() => { S.events.cur.wk = addDays(evWeekKey(), -7); const c = evCur(); return c && { saga: c.saga, wk: c.wk === evWeekKey(), pct: Math.round(evPct(c)), prog: Object.keys(c.prog).length, theme: c.theme, tiers: c.tiers.slice(), carry: c.carry }; })()")
        check(s2 and s2['saga'] == 2 and s2['wk'] and s2['theme'] == s1['theme'] and s2['pct'] == s1['pct'] and s2['prog'] == 0 and s2['tiers'] == s1['tiers'], 'next week: same theme, percent carried, missions reset, medals kept', s2)
        check(len(await pg.evaluate("S.events.history.filter(h => h.wk === addDays(evWeekKey(), -7))")) == 0, 'week one is not closed out separately')
        s3 = await pg.evaluate("""(() => { const c = evCur(), th = evTheme(c.theme); const got = [];
          on('ev-tier', e => got.push(e.tier.name));
          window.evWeekKey; c.carry = 1400; const L = evMissions(th).filter(m => m.r === 'l' || m.r === 'e'); L.slice(0, 3).forEach(m => { for (let i = 0; i < m.n; i++) evStep(m.id, 1); });
          return { pct: Math.round(evPct(c)), tiers: c.tiers.slice(), got }; })()""")
        check(5 in s3['tiers'] and 'Saga' in s3['got'], 'saga medals open past Mythic', s3)
        await pg.evaluate(CLOSE + "; go('event')"); await pg.wait_for_timeout(400)
        check('Saga, week 2' in await pg.locator('#main').inner_text(), 'the poster says it is week two of a saga')
        await pg.screenshot(path=f'{SHOTS}/depth-saga.png')
        s4 = await pg.evaluate("(() => { S.events.cur.wk = addDays(evWeekKey(), -7); evCur(); const h = S.events.history[S.events.history.length - 1]; return { saga: !!h.saga, pct: h.pct, cur: !!S.events.cur }; })()")
        check(s4['saga'] and s4['pct'] >= 1500 and not s4['cur'], 'after week two the saga is archived as one entry', s4)
        await pg.evaluate(CLOSE)

        # ---- Heart path: people and date ideas ----
        await pg.evaluate("addPerson({ name: 'Riley', relation: 'Crush', emoji: '🌻' }); go('heart')"); await pg.wait_for_timeout(500)
        check('Riley' in await pg.locator('.hp-people').inner_text(), 'someone marked Crush shows on the Heart path')
        before = await pg.evaluate("({ date: (S.heart.reps[today()] || {}).date || 0, log: S.people.find(p => p.name === 'Riley').log.length })")
        await pg.locator('.hp-person [data-act=heart-date]').click(); await pg.wait_for_timeout(500); await pg.evaluate(CLOSE)
        after = await pg.evaluate("({ date: (S.heart.reps[today()] || {}).date || 0, log: S.people.find(p => p.name === 'Riley').log.length })")
        check(after['date'] == before['date'] + 1 and after['log'] == before['log'] + 1, 'a date counts as a Heart rep and in their history', after)
        await pg.locator('[data-act=date-filter][data-k=cost][data-v=free]').click(); await pg.wait_for_timeout(200)
        costs = await pg.evaluate("[...document.querySelectorAll('.date-idea .di-meta span:first-child')].map(x => x.textContent)")
        check(costs and all(c == 'Free' for c in costs), 'the Free filter only shows free ideas', costs)
        first = await pg.evaluate("document.querySelector('.date-idea b').textContent")
        await pg.locator('[data-act=date-shuffle]').click(); await pg.wait_for_timeout(200)
        check(await pg.evaluate("document.querySelector('.date-idea b').textContent") != first or await pg.evaluate("document.querySelectorAll('.date-idea').length") < 3, 'shuffle shows other ideas')
        n0 = await pg.evaluate("S.todos.length")
        await pg.locator('[data-act=date-save]').first.click(); await pg.wait_for_timeout(300); await pg.evaluate(CLOSE)
        check(await pg.evaluate("S.todos.length") == n0 + 1 and await pg.evaluate("/^Date idea: /.test(S.todos[0].name)"), 'a date idea can be saved as a quest')
        await pg.screenshot(path=f'{SHOTS}/depth-heart.png', full_page=False)

        # ---- Wrapped ----
        await pg.evaluate(CLOSE + "; go('stats')"); await pg.wait_for_timeout(400)
        check(await pg.locator('[data-act=wrap-open]').count() >= 2, 'Stats offers Wrapped for months and the year')
        await pg.locator('[data-act=wrap-open]').first.click(); await pg.wait_for_timeout(600)
        n = await pg.evaluate("WRAP.slides.length")
        for _ in range(n): await pg.mouse.click(300, 420); await pg.wait_for_timeout(120)
        check(await pg.locator('.ovl-wrapped [data-act=wrap-share]').count() == 1, f'Wrapped plays {n} slides and ends on a shareable card')
        d = await pg.evaluate("({ xp: WRAP.d.xp, cleared: WRAP.d.cleared, top: WRAP.d.quests[0] && WRAP.d.quests[0].n })")
        check(d['xp'] > 0 and d['top'], 'it counts XP and finds your top quest', d)
        await pg.screenshot(path=f'{SHOTS}/depth-wrapped.png')
        size = await pg.evaluate("wrapImage(WRAP.d).then(b => b ? b.size : 0)")
        check(size > 20000, 'the summary card becomes an image', size)
        await pg.evaluate("document.querySelectorAll('.ovl').forEach(o => o.remove()); document.body.classList.remove('locked')")

        # ---- restore points ----
        await pg.evaluate("localSnapshot('m-' + Date.now(), 'manual')"); await pg.wait_for_timeout(300)
        gold = await pg.evaluate("S.hero.gold")
        await pg.evaluate("S.hero.gold = 1; save(true); ACT['backups']()"); await pg.wait_for_timeout(800)
        rows = await pg.locator('.bk-list li').count()
        check(rows >= 1, 'Settings lists restore points', rows)
        await pg.locator('.bk-list [data-act=backup-restore]').first.click(); await pg.wait_for_timeout(300)
        await pg.locator('.sheet .btn.gold, .sheet .btn.danger').last.click(); await pg.wait_for_timeout(900)
        check(await pg.evaluate("S.hero.gold") == gold, 'restoring brings the old save back', gold)
        kinds = await pg.evaluate("LocalBackups.keys()")
        check(any(k.startswith('r-') for k in kinds), 'the game from before the restore was kept, so it can be undone', kinds)
        await b.close()
    srv.shutdown()
    check(not errs, 'no page errors', errs[:3])
    print(f"{sum(r[1] for r in R)}/{len(R)} checks passed")
    sys.exit(0 if all(r[1] for r in R) else 1)

if __name__ == '__main__':
    asyncio.run(main())
