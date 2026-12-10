"""Phone features in a real browser with a mock Worker: turning on push notifications, the service worker
showing a pushed notification and opening the right screen, Apple Health numbers paying XP once,
and photos syncing to a second device."""
import os, sys, asyncio, threading, json, re, base64
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import PUBLIC, SHOTS, CHROME
from tour import SEED, READY, CLOSE
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.async_api import async_playwright

PORT = 8796; BASE = f'http://127.0.0.1:{PORT}/'
STORE = {'save': None, 'rev': 0, 'subs': [], 'tests': 0, 'health': {}, 'photos': {}, 'puts': 0}

class H(SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=PUBLIC, **k)
    def log_message(s, *a): pass
    def send(s, code, obj=None, raw=None, ctype='application/json'):
        b = raw if raw is not None else json.dumps(obj).encode()
        s.send_response(code); s.send_header('Content-Type', ctype); s.send_header('Content-Length', str(len(b))); s.send_header('Cache-Control', 'no-store'); s.end_headers(); s.wfile.write(b)
    def body(s):
        n = int(s.headers.get('Content-Length') or 0); return s.rfile.read(n) if n else b''
    def do_GET(s):
        p = s.path.split('?')[0]
        if p == '/api/health': return s.send(200, {'ok': True, 'app': 'irl-online', 'version': 'test', 'sync': True, 'email': False, 'ai': False})
        if p == '/api/push/key': return s.send(200, {'ok': True, 'key': 'BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4'})
        if p == '/api/save': return s.send(200, {'ok': True, 'rev': STORE['rev'], 'state': STORE['save']})
        if p == '/api/health-data': return s.send(200, {'ok': True, 'days': STORE['health']})
        if p == '/api/photos': return s.send(200, {'ok': True, 'ids': list(STORE['photos']), 'bytes': 0})
        m = re.match(r'^/api/photo/(ph_[A-Za-z0-9_-]+)$', p)
        if m:
            if m.group(1) not in STORE['photos']: return s.send(404, {'ok': False})
            return s.send(200, raw=STORE['photos'][m.group(1)], ctype='image/jpeg')
        return super().do_GET()
    def do_PUT(s):
        p = s.path.split('?')[0]; b = s.body()
        if p == '/api/save':
            d = json.loads(b); STORE['save'] = d['state']; STORE['digest'] = d.get('digest'); STORE['rev'] += 1
            return s.send(200, {'ok': True, 'rev': STORE['rev'], 'updatedAt': 0, 'email': {}, 'push': {}})
        m = re.match(r'^/api/photo/(ph_[A-Za-z0-9_-]+)$', p)
        if m: STORE['photos'][m.group(1)] = b; STORE['puts'] += 1; return s.send(200, {'ok': True, 'size': len(b)})
        s.send(404, {'ok': False})
    def do_DELETE(s):
        m = re.match(r'^/api/photo/(ph_[A-Za-z0-9_-]+)$', s.path)
        if m: STORE['photos'].pop(m.group(1), None); return s.send(200, {'ok': True})
        s.send(404, {'ok': False})
    def do_POST(s):
        p = s.path.split('?')[0]; b = s.body()
        if p == '/api/push/subscribe': STORE['subs'].append(json.loads(b)['sub']); return s.send(200, {'ok': True, 'devices': len(STORE['subs'])})
        if p == '/api/push/unsubscribe': STORE['subs'] = []; return s.send(200, {'ok': True, 'devices': 0})
        if p == '/api/push/test': STORE['tests'] += 1; return s.send(200, {'ok': True, 'sent': len(STORE['subs'])})
        if p == '/api/log': return s.send(204, raw=b'')
        s.send(404, {'ok': False})

# Push subscriptions need a real push service, so the browser's PushManager is replaced by a fake one
FAKE_PUSH = """
(() => {
  if (!self.PushManager) return;
  const fake = { endpoint: 'https://push.example/sub-1', expirationTime: null, options: { applicationServerKey: null },
    toJSON() { return { endpoint: this.endpoint, keys: { p256dh: 'BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4', auth: 'BTBZMqHH6r4Tts7J_aSIgg' } }; },
    async unsubscribe() { window.__sub = null; return true; } };
  PushManager.prototype.getSubscription = async function () { return window.__sub || null; };
  PushManager.prototype.subscribe = async function (o) { fake.options.applicationServerKey = o.applicationServerKey.buffer || o.applicationServerKey; window.__sub = fake; window.__subscribed = (window.__subscribed || 0) + 1; return fake; };
})();
"""

R = []
def check(ok, name, info=''):
    R.append((name, bool(ok))); print(('PASS ' if ok else 'FAIL ') + name + (f'  [{info}]' if info != '' else ''))

async def main():
    srv = ThreadingHTTPServer(('127.0.0.1', PORT), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
    errs = []
    async with async_playwright() as p:
        b = await p.chromium.launch(**CHROME, args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
        await ctx.grant_permissions(['notifications'], origin=BASE.rstrip('/'))
        await ctx.add_init_script(FAKE_PUSH)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(BASE); await pg.wait_for_function(READY)
        await pg.evaluate(SEED); await pg.reload(); await pg.wait_for_function(READY); await pg.wait_for_timeout(800); await pg.evaluate(CLOSE)
        await pg.wait_for_function("navigator.serviceWorker.controller !== null || navigator.serviceWorker.ready.then(() => true)", timeout=15000)

        # ---- push: turn on from Settings ----
        await pg.evaluate("ACT['settings']()"); await pg.wait_for_timeout(400)
        btn = pg.locator('[data-act=push-on]')
        check(await btn.count() == 1, 'Settings offers push notifications')
        await btn.click(); await pg.wait_for_timeout(2500); await pg.evaluate(CLOSE)
        check(len(STORE['subs']) == 1 and STORE['subs'][0]['endpoint'] == 'https://push.example/sub-1', 'the phone subscription reaches the Worker')
        st = await pg.evaluate("({ on: S.settings.push.on, sync: S.settings.sync.on, code: !!S.settings.sync.code })")
        check(st['on'] and st['sync'] and st['code'], 'push and sync are on', st)
        check(STORE['tests'] >= 1, 'a test notification is requested')
        check(await pg.locator('[data-set="settings.push.streak"]').count() == 1 and await pg.locator('#f-qf').count() == 1, 'the kinds of reminder and quiet hours can be set')
        await pg.screenshot(path=f'{SHOTS}/phone-push-settings.png')
        await pg.locator('[data-set="settings.push.streak"]').uncheck(); await pg.wait_for_timeout(5500)
        saved = STORE['save'] and STORE['save']['settings']['push']
        check(saved and saved['on'] and saved['streak'] is False, 'turning a kind off is synced to the Worker', saved)
        ev = (STORE.get('digest') or {}).get('ev')
        check(ev and ev.get('name', '').startswith('Week of') and 'wild' in ev and 'pct' in ev, "the synced digest tells the Worker about this week's event", ev)

        # ---- the service worker shows a pushed notification ----
        await pg.evaluate("navigator.serviceWorker.ready.then(() => true)")
        cdp = await ctx.new_cdp_session(pg)
        regs = []
        cdp.on('ServiceWorker.workerRegistrationUpdated', lambda e: regs.extend(e['registrations']))
        await cdp.send('ServiceWorker.enable')
        reg_id = None
        for _ in range(50):  # Chrome reports the registration a moment after enable
            reg_id = next((r['registrationId'] for r in regs if not r.get('isDeleted')), None)
            if reg_id: break
            await pg.wait_for_timeout(100)
        check(reg_id is not None, 'service worker is registered')
        await cdp.send('ServiceWorker.deliverPushMessage', {'origin': BASE.rstrip('/'), 'registrationId': reg_id, 'data': json.dumps({'title': '🔥 Your 9-day streak needs 30 more points', 'body': 'Quick wins: Drink water', 'tag': 'irl-streak', 'url': '/#event'})})
        await pg.wait_for_timeout(1200)
        notes = await pg.evaluate("navigator.serviceWorker.ready.then(r => r.getNotifications()).then(l => l.map(n => ({ title: n.title, body: n.body, tag: n.tag, url: n.data && n.data.url })))")
        check(any(n['title'].startswith('🔥 Your 9-day streak') and n['tag'] == 'irl-streak' and n['url'] == '/#event' for n in notes), 'a pushed message becomes a notification', notes)

        # ---- turning off unsubscribes ----
        await pg.evaluate("closeSheet(true); ACT['settings']()"); await pg.wait_for_timeout(400)
        await pg.locator('[data-act=push-off]').click(); await pg.wait_for_timeout(800)
        check(not STORE['subs'] and await pg.evaluate("S.settings.push.on") is False, 'turning off unsubscribes this device')
        await pg.evaluate("closeSheet(true)")

        # ---- Apple Health ----
        today = await pg.evaluate("today()")
        STORE['health'] = {today: {'steps': 9100, 'sleep': 7.5, 'workout': 40, 'at': 1}}
        before = await pg.evaluate("({ xp: S.hero.xp, wins: dayRec(today()).wins.length })")
        await pg.evaluate("pullHealth(true)"); await pg.wait_for_timeout(800)
        after = await pg.evaluate("({ xp: S.hero.xp, steps: dayRec(today()).steps, sleep: dayRec(today()).sleep, wins: dayRec(today()).wins.map(w => w.text) })")
        check(after['steps'] == 9100, 'steps from the Shortcut land on today', after['steps'])
        check(after['sleep'] and abs(after['sleep']['hours'] - 7.5) < 0.05, 'sleep is logged (7.5 h)', after['sleep'])
        check(any('Workout, 40 min' in w for w in after['wins']) and after['xp'] > before['xp'], 'the workout pays XP as a win')
        await pg.evaluate("pullHealth(true)"); await pg.wait_for_timeout(500)
        again = await pg.evaluate("({ xp: S.hero.xp, wins: dayRec(today()).wins.filter(w => /Workout/.test(w.text)).length })")
        check(again['wins'] == 1 and again['xp'] == after['xp'], 'checking again pays nothing twice', again)
        await pg.evaluate("ACT['health-guide']()"); await pg.wait_for_timeout(400)
        check(await pg.locator('.guide li').count() >= 6, 'the Shortcut setup guide opens')
        await pg.screenshot(path=f'{SHOTS}/phone-health-guide.png')
        await pg.evaluate("closeSheet(true)")

        # ---- photos ----
        pid = await pg.evaluate("""(async () => {
          const c = document.createElement('canvas'); c.width = 320; c.height = 200; const g = c.getContext('2d');
          g.fillStyle = '#FFC94A'; g.fillRect(0, 0, 320, 200); g.fillStyle = '#131129'; g.font = '40px sans-serif'; g.fillText('IRL', 120, 110);
          const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .9));
          return savePhoto(new File([blob], 'x.jpg', { type: 'image/jpeg' }), 'memory', 'Test');
        })()""")
        await pg.evaluate("syncPush(true)"); await pg.wait_for_timeout(2500)
        check(pid in STORE['photos'] and len(STORE['photos'][pid]) > 1000, 'a new photo is uploaded after a sync', pid)
        state_json = json.dumps(STORE['save']); code = STORE['save']['settings']['sync']['code']
        await ctx.close()

        # a second device with the same save: the photo shows up from the Worker
        ctx2 = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, service_workers='block')
        pg2 = await ctx2.new_page(); pg2.on('pageerror', lambda e: errs.append(str(e)))
        await pg2.goto(BASE); await pg2.wait_for_function(READY)
        await pg2.evaluate(f"S = fillDefaults(JSON.parse({json.dumps(state_json)}), defaultState()); S.meta.rev = 0; save(true)")
        await pg2.reload(); await pg2.wait_for_function(READY); await pg2.wait_for_timeout(800); await pg2.evaluate(CLOSE)
        await pg2.evaluate("UI.sub.world = 'gallery'; go('world')"); await pg2.wait_for_timeout(2000)
        shown = await pg2.evaluate(f"(() => {{ const i = document.querySelector('img[data-photo=\"{pid}\"]'); return i ? {{ src: i.src.slice(0, 5), w: i.naturalWidth, missing: i.classList.contains('missing') }} : null; }})()")
        check(shown and shown['src'] == 'blob:' and shown['w'] == 320 and not shown['missing'], 'the photo appears on the second device', shown)
        await pg2.screenshot(path=f'{SHOTS}/phone-photo-device2.png')
        # deleting it there deletes it on the Worker
        await pg2.evaluate(f"S.photos = S.photos.filter(x => x.id !== '{pid}'); S.deleted['{pid}'] = Date.now(); save(true); syncPush(true)"); await pg2.wait_for_timeout(2500)
        check(pid not in STORE['photos'], 'deleting a photo removes it from the Worker')
        await b.close()
    srv.shutdown()
    check(not errs, 'no page errors', errs[:3])
    print(f"{sum(r[1] for r in R)}/{len(R)} checks passed")
    sys.exit(0 if all(r[1] for r in R) else 1)

if __name__ == '__main__':
    asyncio.run(main())
