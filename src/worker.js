/* IRL Online: Cloudflare Worker backend.
   - Serves the app (static assets in /public)
   - Cloud saves in a Durable Object per player (keyed by a hash of their save code)
   - Morning, evening and weekly emails on a cron, sent through Resend
   - Workers AI: read a schedule from a photo, shatter a task into steps
   - Push notifications to phones (src/webpush.js, rules in src/push-rules.js)
   - Apple Health numbers from an iPhone Shortcut, and photo sync */
import '../public/js/email.js';
import { sendPush, makeVapidKeys } from './webpush.js';
import { duePushes, PUSH_DEFAULTS } from './push-rules.js';
import { weekPrompt, checkPrompt, sanitizeWeek, applyCheck, logPrompt, sanitizeLog, coachPrompt, sanitizeCoach } from './ai-game.js';

const VERSION = '1.6.0';
const JSON_HEADERS = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' };
const CODE_RE = /^[A-Za-z0-9_-]{20,64}$/;
const REGISTRY = '__registry__';

const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: JSON_HEADERS });
async function sha256hex(s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return Array.from(new Uint8Array(b), x => x.toString(16).padStart(2, '0')).join('');
}
const vaultFor = (env, id) => env.VAULT.get(env.VAULT.idFromName(id));
const registry = env => vaultFor(env, REGISTRY);
const hm = s => { const p = String(s || '0:0').split(':').map(Number); return (p[0] || 0) * 60 + (p[1] || 0); };

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    // Cloudflare redirects /index.html to /. Service workers from versions 1.0.0 and 1.1.0 cached that
    // redirect and then failed every page load, so answer it directly and they repair their cache.
    if (url.pathname === '/index.html') return env.ASSETS.fetch(new Request(new URL('/', url), req));
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
    try { return await api(req, env, ctx, url); }
    catch (e) { return json({ ok: false, error: String((e && e.message) || e).slice(0, 300) }, 500); }
  },
  async scheduled(event, env, ctx) { ctx.waitUntil(Promise.all([runEmails(env).catch(e => console.error('emails', e)), runPush(env).catch(e => console.error('push', e))])); }
};

// Crash reports from the app (public/js/crash.js). They show up in the Cloudflare dashboard under Workers, irl-online, Logs.
async function clientLog(req) {
  const body = (await req.text()).slice(0, 8192);
  let r = null;
  try { r = JSON.parse(body); } catch (e) { /* not JSON: ignore */ }
  if (r && typeof r === 'object') {
    const pick = (k, n) => String(r[k] == null ? '' : r[k]).slice(0, n);
    console.error('[app crash]', JSON.stringify({ kind: pick('kind', 20), msg: pick('msg', 300), where: pick('where', 120), version: pick('v', 20), screen: pick('view', 40), browser: pick('ua', 160), stack: pick('stack', 1500) }));
  }
  return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
}

async function api(req, env, ctx, url) {
  const p = url.pathname;
  if (p === '/api/health') return json({ ok: true, app: 'irl-online', version: VERSION, sync: !!env.VAULT, email: !!env.RESEND_API_KEY, ai: !!env.AI });
  if (p === '/api/log' && req.method === 'POST') return clientLog(req);
  if (p === '/api/push/key') {
    if (!env.VAULT) return json({ ok: false, error: 'Sync is not set up on this Worker' }, 501);
    return registry(env).fetch('https://vault/vapid');
  }

  const code = req.headers.get('X-Save-Code') || '';
  if (!CODE_RE.test(code)) return json({ ok: false, error: 'Missing or invalid save code. Turn on sync in Settings first.' }, 401);
  const id = await sha256hex('irl-online:' + code);
  const vault = env.VAULT ? vaultFor(env, id) : { fetch: async () => json({ ok: false, error: 'Sync is not set up on this Worker' }, 501) };

  if (p === '/api/save' && req.method === 'GET') return vault.fetch('https://vault/state');
  if (p === '/api/save' && req.method === 'PUT') {
    const body = await req.text();
    if (body.length > 9000000) return json({ ok: false, error: 'Save is too large to sync' }, 413);
    const res = await vault.fetch('https://vault/state', { method: 'PUT', body });
    const out = await res.json();
    if (out.ok) ctx.waitUntil(registry(env).fetch('https://vault/reg/upsert', { method: 'POST', body: JSON.stringify({ id, email: out.email, push: out.push }) }));
    return json(out, res.status);
  }
  if (p === '/api/email/test' && req.method === 'POST') {
    if (!env.RESEND_API_KEY) return json({ ok: false, error: 'RESEND_API_KEY is not set in your Cloudflare Worker settings yet' }, 400);
    const body = await req.json().catch(() => ({}));
    const d = await (await vault.fetch('https://vault/digest')).json();
    if (!d.ok || !d.digest) return json({ ok: false, error: 'Nothing synced yet. Turn on sync, then try again.' }, 404);
    const to = d.email && d.email.to;
    if (!to) return json({ ok: false, error: 'Add your email address in Settings first' }, 400);
    const type = ['morning', 'evening', 'weekly'].includes(body.type) ? body.type : 'morning';
    const mail = globalThis.IRLEmail.render(type, d.digest);
    return json(await sendEmail(env, to, mail));
  }
  if (p === '/api/push/subscribe' && req.method === 'POST') {
    const body = await req.json().catch(() => ({}));
    const sub = body.sub || {};
    if (!/^https:\/\//.test(sub.endpoint || '') || !sub.keys || !sub.keys.p256dh || !sub.keys.auth) return json({ ok: false, error: 'Bad subscription' }, 400);
    const r = await (await vault.fetch('https://vault/subs/add', { method: 'POST', body: JSON.stringify({ sub: { endpoint: sub.endpoint, keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth } }, ua: String(req.headers.get('User-Agent') || '').slice(0, 120), origin: url.origin }) })).json();
    ctx.waitUntil(syncRegistry(env, id, vault));
    return json(r);
  }
  if (p === '/api/push/unsubscribe' && req.method === 'POST') {
    const body = await req.json().catch(() => ({}));
    const r = await (await vault.fetch('https://vault/subs/remove', { method: 'POST', body: JSON.stringify({ endpoint: body.endpoint || '' }) })).json();
    ctx.waitUntil(syncRegistry(env, id, vault));
    return json(r);
  }
  if (p === '/api/push/test' && req.method === 'POST') {
    const out = await pushToVault(env, vault, [{ key: 'test', title: '🔔 Notifications work', body: 'This is how IRL Online will nudge you. Tap to open the app.', tag: 'irl-test' }], url.origin);
    return json(out, out.ok ? 200 : 400);
  }
  if (p === '/api/backups') return vault.fetch('https://vault/backups', { method: req.method === 'POST' ? 'POST' : 'GET' });
  const bkm = p.match(/^\/api\/backups\/([A-Za-z0-9-]{6,40})$/);
  if (bkm && req.method === 'GET') return vault.fetch('https://vault/backups/' + bkm[1]);
  if (p === '/api/shortcut' && req.method === 'POST') return healthIn(req, vault);
  if (p === '/api/health-data' && req.method === 'GET') return vault.fetch('https://vault/health');
  if (p === '/api/photos' && req.method === 'GET') return vault.fetch('https://vault/photos');
  const ph = p.match(/^\/api\/photo\/(ph_[A-Za-z0-9_-]{4,40})$/);
  if (ph) {
    if (req.method === 'PUT') {
      const len = Number(req.headers.get('Content-Length') || 0);
      if (len > 4 * 1024 * 1024) return json({ ok: false, error: 'Photo is too large' }, 413);
      const bytes = await req.arrayBuffer();
      if (bytes.byteLength > 4 * 1024 * 1024) return json({ ok: false, error: 'Photo is too large' }, 413);
      return vault.fetch('https://vault/photo/' + ph[1], { method: 'PUT', body: bytes, headers: { 'Content-Type': req.headers.get('Content-Type') || 'image/jpeg' } });
    }
    if (req.method === 'GET' || req.method === 'DELETE') return vault.fetch('https://vault/photo/' + ph[1], { method: req.method });
  }
  if (p === '/api/ai/week' && req.method === 'POST') return aiWeek(env, req);
  if (p === '/api/ai/log' && req.method === 'POST') return aiLog(env, req);
  if (p === '/api/ai/coach' && req.method === 'POST') return aiCoach(env, req);
  if (p === '/api/ai/shatter' && req.method === 'POST') return aiShatter(env, req);
  if (p === '/api/ai/schedule' && req.method === 'POST') return aiSchedule(env, req);
  return json({ ok: false, error: 'Not found' }, 404);
}

/* ================= Durable Object: one vault per player, plus the email registry ================= */
export class Vault {
  constructor(ctx, env) { this.ctx = ctx; this.env = env; this.storage = ctx.storage; }
  async fetch(req) {
    const p = new URL(req.url).pathname;
    if (p === '/state' && req.method === 'GET') {
      const meta = await this.storage.get('meta');
      if (!meta) return json({ ok: true, rev: 0, state: null });
      const str = await this.getBig('state');
      return new Response('{"ok":true,"rev":' + meta.rev + ',"updatedAt":' + meta.updatedAt + ',"state":' + str + '}', { headers: JSON_HEADERS });
    }
    if (p === '/state' && req.method === 'PUT') {
      let body; try { body = JSON.parse(await req.text()); } catch (e) { return json({ ok: false, error: 'Bad JSON' }, 400); }
      if (!body || typeof body.state !== 'object' || !body.state) return json({ ok: false, error: 'Missing state' }, 400);
      const meta = (await this.storage.get('meta')) || { rev: 0 };
      if (!body.force && meta.rev > 0 && body.baseRev !== meta.rev) return json({ ok: false, error: 'conflict', rev: meta.rev }, 409);
      // Once a day, keep the save as it was before today's first sync: a restore point
      if (meta.rev > 0) { const tz = ((await this.storage.get('email')) || {}).tz; await this.backup(localNow(tz).date, 'daily'); }
      await this.putBig('state', JSON.stringify(body.state));
      const rev = meta.rev + 1, updatedAt = Date.now();
      const st = body.state.settings || {}, em = st.email || {};
      const email = { on: !!em.on, to: String(em.to || '').trim().slice(0, 200), morning: /^\d\d:\d\d$/.test(em.morning) ? em.morning : '07:30', evening: /^\d\d:\d\d$/.test(em.evening) ? em.evening : '21:00', weekly: em.weekly !== false, tz: String(st.tz || 'UTC').slice(0, 64) };
      const push = pushPrefs(st);
      await this.storage.put({ meta: { rev, updatedAt }, digest: body.digest || null, email, push });
      return json({ ok: true, rev, updatedAt, email, push: Object.assign({ devices: ((await this.storage.get('subs')) || []).length }, push) });
    }
    if (p === '/digest') {
      const map = await this.storage.get(['digest', 'email']);
      const digest = map.get('digest'), email = map.get('email');
      return json({ ok: !!digest, digest: digest || null, email: email || null });
    }
    if (p === '/reg/upsert' && req.method === 'POST') {
      const { id, email, push } = await req.json();
      const users = (await this.storage.get('users')) || {};
      const wantsEmail = !!(email && email.on && email.to), wantsPush = !!(push && push.on && push.devices);
      if (wantsEmail || wantsPush) {
        const prev = users[id] || {};
        users[id] = Object.assign({ last: {} }, prev, email || {}, { on: wantsEmail, id, push: wantsPush ? push : null });
      } else delete users[id];
      await this.storage.put('users', users);
      return json({ ok: true });
    }
    if (p === '/vapid') {
      let v = await this.storage.get('vapid');
      if (!v) { v = await makeVapidKeys(); await this.storage.put('vapid', v); }
      return json({ ok: true, key: v.publicKey });
    }
    if (p === '/vapid/private') return json({ ok: true, vapid: (await this.storage.get('vapid')) || null });
    if (p === '/subs' && req.method === 'GET') {
      const map = await this.storage.get(['subs', 'push', 'digest']);
      return json({ ok: true, subs: map.get('subs') || [], push: map.get('push') || null, digest: map.get('digest') || null });
    }
    if (p === '/subs/add' && req.method === 'POST') {
      const { sub, ua, origin } = await req.json();
      let subs = ((await this.storage.get('subs')) || []).filter(x => x.endpoint !== sub.endpoint);
      subs.unshift({ endpoint: sub.endpoint, keys: sub.keys, ua, at: Date.now() });
      subs = subs.slice(0, 6);
      await this.storage.put({ subs, origin: origin || '' });
      return json({ ok: true, devices: subs.length });
    }
    if (p === '/subs/remove' && req.method === 'POST') {
      const { endpoint, endpoints } = await req.json();
      const drop = new Set(endpoints || [endpoint]);
      const subs = ((await this.storage.get('subs')) || []).filter(x => !drop.has(x.endpoint));
      await this.storage.put('subs', subs);
      return json({ ok: true, devices: subs.length });
    }
    if (p === '/backups' && req.method === 'GET') return json({ ok: true, points: ((await this.storage.get('bk:index')) || []).map(({ id, at, kind, size, level, xp, name }) => ({ id, at, kind, size, level, xp, name })) });
    if (p === '/backups' && req.method === 'POST') {
      const id = 'manual-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
      const made = await this.backup(id, 'manual');
      return made ? json({ ok: true, id }) : json({ ok: false, error: 'Nothing synced yet to back up' }, 404);
    }
    const bk = p.match(/^\/backups\/([A-Za-z0-9-]{6,40})$/);
    if (bk && req.method === 'GET') {
      const idx = (await this.storage.get('bk:index')) || [], e = idx.find(x => x.id === bk[1]);
      if (!e) return json({ ok: false, error: 'No such restore point' }, 404);
      return new Response('{"ok":true,"id":' + JSON.stringify(e.id) + ',"at":' + e.at + ',"state":' + await this.getBig('bk:' + e.id) + '}', { headers: JSON_HEADERS });
    }
    if (p === '/health' && req.method === 'GET') return json({ ok: true, days: (await this.storage.get('health')) || {} });
    if (p === '/health' && req.method === 'POST') {
      const { date, vals } = await req.json();
      const days = (await this.storage.get('health')) || {};
      const cur = days[date] || {};
      if (vals.steps != null) cur.steps = Math.max(cur.steps || 0, vals.steps);
      if (vals.sleep != null) cur.sleep = vals.sleep;
      if (vals.workout != null) cur.workout = Math.max(cur.workout || 0, vals.workout);
      cur.at = Date.now(); days[date] = cur;
      for (const k of Object.keys(days).sort().slice(0, -14)) delete days[k];
      await this.storage.put('health', days);
      return json({ ok: true, date, saved: cur });
    }
    if (p === '/tz') return json({ ok: true, tz: ((await this.storage.get('email')) || {}).tz || 'UTC' });
    if (p === '/photos') {
      const idx = (await this.storage.get('photos')) || {};
      return json({ ok: true, ids: Object.keys(idx), bytes: Object.values(idx).reduce((a, x) => a + (x.size || 0), 0) });
    }
    const ph = p.match(/^\/photo\/(ph_[A-Za-z0-9_-]+)$/);
    if (ph) {
      const id = ph[1], idx = (await this.storage.get('photos')) || {};
      if (req.method === 'PUT') {
        const bytes = new Uint8Array(await req.arrayBuffer());
        if (!bytes.length || bytes.length > 4 * 1024 * 1024) return json({ ok: false, error: 'Photo is empty or too large' }, 413);
        const type = /^image\/(jpeg|png|webp|gif)$/.test(req.headers.get('Content-Type') || '') ? req.headers.get('Content-Type') : 'image/jpeg';
        await this.putBytes('pho:' + id, bytes);
        idx[id] = { type, size: bytes.length, at: Date.now() }; await this.storage.put('photos', idx);
        return json({ ok: true, id, size: bytes.length });
      }
      if (req.method === 'GET') {
        if (!idx[id]) return json({ ok: false, error: 'No such photo' }, 404);
        const bytes = await this.getBytes('pho:' + id);
        return new Response(bytes, { headers: { 'Content-Type': idx[id].type || 'image/jpeg', 'Cache-Control': 'private, max-age=31536000, immutable' } });
      }
      if (req.method === 'DELETE') {
        await this.deleteBytes('pho:' + id); delete idx[id]; await this.storage.put('photos', idx);
        return json({ ok: true });
      }
    }
    if (p === '/reg/list') return json({ ok: true, users: (await this.storage.get('users')) || {} });
    if (p === '/reg/mark' && req.method === 'POST') {
      const { id, key, value } = await req.json();
      const users = (await this.storage.get('users')) || {};
      if (users[id]) { users[id].last = users[id].last || {}; users[id].last[key] = value; await this.storage.put('users', users); }
      return json({ ok: true });
    }
    return json({ ok: false, error: 'Not found' }, 404);
  }
  // Copy the stored save into a restore point (once per id). Keeps 10 daily and 5 manual ones.
  async backup(id, kind) {
    const idx = (await this.storage.get('bk:index')) || [];
    if (idx.some(x => x.id === id)) return false;
    const str = await this.getBig('state'); if (!str || str === 'null') return false;
    let info = {}; try { const s = JSON.parse(str); info = { level: s.hero ? s.hero.xp : 0, name: s.profile ? s.profile.name : '' }; } catch (e) { /* keep going */ }
    await this.putBig('bk:' + id, str);
    idx.unshift({ id, at: Date.now(), kind, size: str.length, xp: info.level || 0, name: info.name || '' });
    const keep = [], drop = [];
    let daily = 0, manual = 0;
    for (const x of idx) { if ((x.kind === 'manual' ? ++manual <= 5 : ++daily <= 10)) keep.push(x); else drop.push(x); }
    for (const x of drop) await this.deleteBytes('bk:' + x.id);
    await this.storage.put('bk:index', keep);
    return true;
  }
  async putBig(prefix, str) { return this.putBytes(prefix, new TextEncoder().encode(str)); }
  async getBig(prefix) { const n = (await this.storage.get(prefix + ':n')) || 0; if (!n) return 'null'; return new TextDecoder().decode(await this.getBytes(prefix)); }
  async deleteBytes(prefix) {
    const n = (await this.storage.get(prefix + ':n')) || 0, del = [prefix + ':n'];
    for (let i = 0; i < n; i++) del.push(prefix + ':' + i);
    for (let i = 0; i < del.length; i += 100) await this.storage.delete(del.slice(i, i + 100));
  }
  async putBytes(prefix, bytes) {
    const CH = 100000, n = Math.max(1, Math.ceil(bytes.length / CH));
    const old = (await this.storage.get(prefix + ':n')) || 0;
    const keys = [];
    for (let i = 0; i < n; i++) keys.push(prefix + ':' + i);
    for (let i = 0; i < keys.length; i += 100) {
      const batch = {};
      keys.slice(i, i + 100).forEach((k, j) => { const c = i + j; batch[k] = bytes.slice(c * CH, (c + 1) * CH); });
      await this.storage.put(batch);
    }
    await this.storage.put(prefix + ':n', n);
    if (old > n) { const del = []; for (let i = n; i < old; i++) del.push(prefix + ':' + i); for (let i = 0; i < del.length; i += 100) await this.storage.delete(del.slice(i, i + 100)); }
  }
  async getBytes(prefix) {
    const n = (await this.storage.get(prefix + ':n')) || 0; if (!n) return new Uint8Array(0);
    const parts = [];
    for (let i = 0; i < n; i += 100) {
      const keys = []; for (let j = i; j < Math.min(n, i + 100); j++) keys.push(prefix + ':' + j);
      const map = await this.storage.get(keys); keys.forEach(k => parts.push(map.get(k)));
    }
    let len = 0; for (const p of parts) len += p ? p.byteLength : 0;
    const all = new Uint8Array(len); let o = 0;
    for (const p of parts) { if (!p) continue; all.set(new Uint8Array(p.buffer ? p.buffer.slice(p.byteOffset, p.byteOffset + p.byteLength) : p), o); o += p.byteLength; }
    return all;
  }
}

/* ================= Email ================= */
async function sendEmail(env, to, mail) {
  const from = env.EMAIL_FROM || 'IRL Online <onboarding@resend.dev>';
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + env.RESEND_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to: [to], subject: mail.subject, html: mail.html, text: mail.text })
  });
  let body = null; try { body = await r.json(); } catch (e) { /* no body */ }
  return r.ok ? { ok: true, id: body && body.id } : { ok: false, error: (body && (body.message || body.error)) || ('Resend returned HTTP ' + r.status) };
}
function localNow(tz, now) {
  let parts;
  try { parts = new Intl.DateTimeFormat('en-US', { timeZone: tz || 'UTC', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', weekday: 'short', hourCycle: 'h23' }).formatToParts(now || new Date()); }
  catch (e) { return localNow('UTC', now); }
  const g = t => (parts.find(x => x.type === t) || {}).value;
  return { date: g('year') + '-' + g('month') + '-' + g('day'), minutes: (Number(g('hour')) % 24) * 60 + Number(g('minute')), weekday: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(g('weekday')) };
}
function rebaseDigest(d, date) {
  const out = JSON.parse(JSON.stringify(d));
  if (!out.today || out.today.k !== date) {
    const day = (out.days && out.days[date]) || { quests: [], rest: false };
    out.today = { k: date, score: 0, grade: 'F', gradeWord: 'Nothing logged yet', xp: 0, wins: [], remaining: (day.quests || []).slice(0, 8).map(q => ({ n: q.n, i: q.i, p: q.x })), rest: !!day.rest, stale: true };
    out.bounties = [];
  }
  return out;
}
async function runEmails(env, now) {
  if (!env.RESEND_API_KEY || !env.VAULT) return { sent: 0 };
  const reg = registry(env);
  const { users } = await (await reg.fetch('https://vault/reg/list')).json();
  let sent = 0;
  for (const id of Object.keys(users || {})) {
    const u = users[id]; if (!u || !u.on || !u.to) continue;
    const t = localNow(u.tz, now);
    for (const slot of ['morning', 'evening']) {
      const target = hm(u[slot] || (slot === 'morning' ? '07:30' : '21:00'));
      if (t.minutes < target || t.minutes - target >= 180 || (u.last && u.last[slot] === t.date)) continue;
      const d = await (await vaultFor(env, id).fetch('https://vault/digest')).json();
      if (!d.ok || !d.digest) continue;
      const kind = slot === 'evening' && u.weekly && t.weekday === 0 ? 'weekly' : slot;
      const mail = globalThis.IRLEmail.render(kind, rebaseDigest(d.digest, t.date));
      const r = await sendEmail(env, u.to, mail);
      await reg.fetch('https://vault/reg/mark', { method: 'POST', body: JSON.stringify({ id, key: slot, value: t.date }) });
      if (r.ok) sent++; else console.log('email failed', slot, r.error);
    }
  }
  return { sent };
}

/* ================= Push notifications ================= */
function pushPrefs(settings) {
  const p = (settings && settings.push) || {}, t = v => /^\d\d:\d\d$/.test(v || '');
  const plus = (s, m) => { const x = (hm(s) + m + 1440) % 1440; return String(Math.floor(x / 60)).padStart(2, '0') + ':' + String(x % 60).padStart(2, '0'); };
  const wake = t(settings && settings.wake) ? settings.wake : '07:30', bed = t(settings && settings.bed) ? settings.bed : '23:30';
  let streakAt = plus(bed, -180); if (hm(streakAt) < 18 * 60 && hm(bed) > 6 * 60) streakAt = '18:00';
  return {
    on: !!p.on, morning: p.morning !== false, quests: p.quests !== false, streak: p.streak !== false, event: p.event !== false,
    quietFrom: t(p.quietFrom) ? p.quietFrom : PUSH_DEFAULTS.quietFrom, quietTo: t(p.quietTo) ? p.quietTo : PUSH_DEFAULTS.quietTo,
    morningAt: t(p.morningAt) ? p.morningAt : plus(wake, 30), streakAt: t(p.streakAt) ? p.streakAt : streakAt,
    tz: String((settings && settings.tz) || 'UTC').slice(0, 64)
  };
}
async function syncRegistry(env, id, vault) {
  const s = await (await vault.fetch('https://vault/subs')).json();
  const em = await (await vault.fetch('https://vault/digest')).json();
  const push = s.push ? Object.assign({}, s.push, { devices: s.subs.length }) : null;
  await registry(env).fetch('https://vault/reg/upsert', { method: 'POST', body: JSON.stringify({ id, email: em.email, push }) });
}
async function pushToVault(env, vault, messages, origin) {
  const s = await (await vault.fetch('https://vault/subs')).json();
  if (!s.subs.length) return { ok: false, error: 'No device is signed up for notifications yet' };
  const { vapid } = await (await registry(env).fetch('https://vault/vapid/private')).json();
  if (!vapid) return { ok: false, error: 'Push keys are missing. Turn notifications on again.' };
  const subject = origin || 'https://irl-online.workers.dev';
  let sent = 0; const gone = [], errors = [];
  for (const m of messages) {
    for (const sub of s.subs) {
      try {
        const r = await sendPush(sub, { title: m.title, body: m.body, tag: m.tag || 'irl', url: m.url || '/' }, vapid, subject, { ttl: m.ttl, urgency: m.urgency, topic: m.key });
        if (r.ok) sent++; else if (r.gone) gone.push(sub.endpoint); else errors.push(r.status + ' ' + r.detail);
      } catch (e) { errors.push(String(e && e.message || e)); }
    }
  }
  if (gone.length) await vault.fetch('https://vault/subs/remove', { method: 'POST', body: JSON.stringify({ endpoints: gone }) });
  if (errors.length) console.error('[push]', errors.slice(0, 3).join(' | '));
  return { ok: sent > 0, sent, removed: gone.length, error: sent ? undefined : (errors[0] || (gone.length ? 'That device unsubscribed. Turn notifications on again.' : 'Nothing was sent')) };
}
async function runPush(env, now) {
  if (!env.VAULT) return { sent: 0 };
  const reg = registry(env);
  const { users } = await (await reg.fetch('https://vault/reg/list')).json();
  let sent = 0;
  for (const id of Object.keys(users || {})) {
    const u = users[id]; if (!u || !u.push || !u.push.on) continue;
    const t = localNow(u.push.tz, now);
    const last = {}; for (const k in (u.last || {})) if (k.startsWith('p:')) last[k.slice(2)] = u.last[k];
    const vault = env.VAULT ? vaultFor(env, id) : { fetch: async () => json({ ok: false, error: 'Sync is not set up on this Worker' }, 501) };
    const s = await (await vault.fetch('https://vault/subs')).json();
    if (!s.subs.length) continue;
    const due = duePushes(s.digest, Object.assign({}, u.push, s.push || {}), t, last);
    if (!due.length) continue;
    const origin = (s.digest && s.digest.url) ? new URL(s.digest.url).origin : '';
    const r = await pushToVault(env, vault, due, origin);
    for (const m of due) await reg.fetch('https://vault/reg/mark', { method: 'POST', body: JSON.stringify({ id, key: 'p:' + m.key, value: t.date }) });
    sent += r.sent || 0;
  }
  return { sent };
}

/* ================= Apple Health (from an iPhone Shortcut) ================= */
async function healthIn(req, vault) {
  let body = {};
  const ct = req.headers.get('Content-Type') || '';
  try { body = ct.includes('json') ? await req.json() : Object.fromEntries(new URLSearchParams(await req.text())); } catch (e) { return json({ ok: false, error: 'Send JSON like {"steps": 8200}' }, 400); }
  // Shortcuts can send numbers as text with units or commas ("8,214", "7.5 hr"); keep the digits
  const num = v => { if (v == null || v === '') return null; const n = Number(String(Array.isArray(v) ? v[0] : v).replace(/,/g, '').replace(/[^0-9.]/g, '')); return Number.isFinite(n) ? n : null; };
  const steps = num(body.steps), sleep = num(body.sleep_hours != null ? body.sleep_hours : body.sleep), workout = num(body.workout_minutes != null ? body.workout_minutes : body.workout);
  const vals = {};
  if (steps != null) vals.steps = Math.min(200000, Math.round(steps));
  if (sleep != null) vals.sleep = Math.round(Math.min(16, sleep > 24 ? sleep / 60 : sleep) * 10) / 10; // minutes sent by mistake become hours
  if (workout != null) vals.workout = Math.min(600, Math.round(workout));
  if (!Object.keys(vals).length) return json({ ok: false, error: 'Nothing to save. Send steps, sleep_hours or workout_minutes.' }, 400);
  let date = /^\d{4}-\d\d-\d\d$/.test(body.date || '') ? body.date : null;
  if (!date) { const { tz } = await (await vault.fetch('https://vault/tz')).json(); date = localNow(tz).date; }
  return vault.fetch('https://vault/health', { method: 'POST', body: JSON.stringify({ date, vals }) });
}

/* ================= Workers AI ================= */
function pickText(r) {
  if (r == null) return '';
  if (typeof r === 'string') return r;
  if (r.response != null) return typeof r.response === 'string' ? r.response : JSON.stringify(r.response);
  if (r.choices && r.choices[0] && r.choices[0].message) return String(r.choices[0].message.content || '');
  if (r.result && r.result.response) return String(r.result.response);
  return '';
}
function extractJSON(text, kind) {
  if (!text) return null;
  const t = String(text).replace(/```(?:json)?/gi, '');
  const open = kind === 'array' ? '[' : '{', close = kind === 'array' ? ']' : '}';
  const a = t.indexOf(open), b = t.lastIndexOf(close);
  if (a >= 0 && b > a) { try { return JSON.parse(t.slice(a, b + 1)); } catch (e) { /* fall through */ } }
  if (kind === 'object') { const arr = extractJSON(text, 'array'); if (Array.isArray(arr)) return { events: arr }; }
  return null;
}
async function runText(env, messages, max_tokens) {
  const models = ['@cf/meta/llama-3.3-70b-instruct-fp8-fast', '@cf/meta/llama-3.1-8b-instruct-fast', '@cf/meta/llama-3.1-8b-instruct'];
  let lastErr = null;
  for (const m of models) {
    try { const text = pickText(await env.AI.run(m, { messages, max_tokens })); if (text) return text; }
    catch (e) { lastErr = e; }
  }
  throw lastErr || new Error('No AI model answered');
}
/* ---------- the AI game master (prompts and checks live in src/ai-game.js) ---------- */
async function aiWeek(env, req) {
  if (!env.AI) return json({ ok: false, error: 'Workers AI is not set up' }, 501);
  const { topic } = await req.json().catch(() => ({}));
  const t = String(topic || '').trim(); if (t.length < 3) return json({ ok: false, error: 'Say what the week should be about.' }, 400);
  let week = null, lastErr = 'The AI did not answer. Try again in a minute.';
  for (let attempt = 0; attempt < 2 && !week; attempt++) {
    let text; try { text = await runText(env, weekPrompt(t), 4000); } catch (e) { continue; }
    const w = sanitizeWeek(extractJSON(text, 'object'));
    if (w.error) { lastErr = w.error; if (/rather not/.test(w.error)) break; continue; }
    week = w;
  }
  if (!week) return json({ ok: false, error: lastErr }, 502);
  let checked = null;
  try { checked = applyCheck(week, extractJSON(await runText(env, checkPrompt(week), 300), 'object')); } catch (e) { checked = { error: 'The fact check did not answer. Try again.' }; }
  if (checked.error) return json({ ok: false, error: checked.error }, 502);
  return json({ ok: true, week: checked });
}
async function aiLog(env, req) {
  if (!env.AI) return json({ ok: false, error: 'Workers AI is not set up' }, 501);
  const { text, ctx } = await req.json().catch(() => ({}));
  if (!String(text || '').trim()) return json({ ok: false, error: 'Say what you did.' }, 400);
  const c = ctx && typeof ctx === 'object' ? ctx : {};
  let out;
  try { out = extractJSON(await runText(env, logPrompt(text, c), 700), 'object'); } catch (e) { return json({ ok: false, error: 'AI unavailable' }, 502); }
  return json(Object.assign({ ok: true }, sanitizeLog(out, c)));
}
async function aiCoach(env, req) {
  if (!env.AI) return json({ ok: false, error: 'Workers AI is not set up' }, 501);
  const { summary } = await req.json().catch(() => ({}));
  if (!summary || typeof summary !== 'object') return json({ ok: false, error: 'No week to look at' }, 400);
  let out;
  try { out = sanitizeCoach(extractJSON(await runText(env, coachPrompt(summary), 500), 'object')); } catch (e) { return json({ ok: false, error: 'AI unavailable' }, 502); }
  return out ? json({ ok: true, coach: out }) : json({ ok: false, error: 'The coach went quiet. Try again.' }, 502);
}
async function aiShatter(env, req) {
  if (!env.AI) return json({ ok: false, error: 'Workers AI is not set up' }, 501);
  const { task } = await req.json().catch(() => ({}));
  const t = String(task || '').trim().slice(0, 200); if (!t) return json({ ok: false, error: 'No task given' }, 400);
  const messages = [
    { role: 'system', content: 'You help people with ADHD start tasks they are avoiding. Break the task into 4 to 8 concrete, physical next steps in order. The first step must take under 2 minutes and need no willpower. Each step is under 12 words, starts with a verb, has no numbering. Reply with only a JSON array of strings.' },
    { role: 'user', content: t }
  ];
  let text;
  try { text = await runText(env, messages, 400); } catch (e) { return json({ ok: false, error: 'AI unavailable' }, 502); }
  let steps = extractJSON(text, 'array');
  if (!Array.isArray(steps)) steps = String(text).split('\n').map(s => s.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, '').trim()).filter(s => s && s.length < 160);
  steps = steps.map(s => String(s).trim()).filter(Boolean).slice(0, 10);
  if (!steps.length) return json({ ok: false, error: 'Could not break that down' }, 502);
  return json({ ok: true, steps });
}
function normTime(s) {
  const m = String(s || '').trim().match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/i); if (!m) return null;
  let h = +m[1]; const mm = +(m[2] || 0); const ap = (m[3] || '').toLowerCase();
  if (ap === 'pm' && h < 12) h += 12; if (ap === 'am' && h === 12) h = 0;
  if (h > 23 || mm > 59) return null;
  return String(h).padStart(2, '0') + ':' + String(mm).padStart(2, '0');
}
function sanitizeEvents(list) {
  const names = { sun: 0, mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6 };
  return (Array.isArray(list) ? list : []).map(e => {
    const days = (Array.isArray(e.days) ? e.days : []).map(d => typeof d === 'number' ? d : names[String(d).toLowerCase().slice(0, 3)]).filter(d => Number.isInteger(d) && d >= 0 && d <= 6);
    const kind = ['class', 'work', 'study', 'gym', 'meal', 'other'].includes(e.kind) ? e.kind : 'class';
    return { title: String(e.title || e.name || 'Class').slice(0, 80), days: Array.from(new Set(days)).sort(), start: normTime(e.start), end: normTime(e.end), location: String(e.location || '').slice(0, 80), kind };
  }).filter(e => e.days.length && e.start && e.end).slice(0, 40);
}
async function aiSchedule(env, req) {
  if (!env.AI) return json({ ok: false, error: 'Workers AI is not set up' }, 501);
  const { image } = await req.json().catch(() => ({}));
  if (!/^data:image\/(png|jpe?g|webp);base64,/.test(image || '')) return json({ ok: false, error: 'Send a JPG or PNG image' }, 400);
  if (image.length > 7000000) return json({ ok: false, error: 'Image is too large' }, 413);
  const prompt = 'This image is a weekly class, work or shift schedule. Extract every recurring block. Reply with only JSON in this shape: {"events":[{"title":"CSCI 3410","days":[1,3,5],"start":"10:00","end":"10:50","location":"Room 201","kind":"class"}]}. days uses 0 for Sunday through 6 for Saturday. Times are 24-hour HH:MM. kind is one of class, work, study, gym, other. If you cannot read a schedule, reply {"events":[]}.';
  let text = '', err = null;
  try {
    text = pickText(await env.AI.run('@cf/meta/llama-4-scout-17b-16e-instruct', { messages: [{ role: 'user', content: [{ type: 'text', text: prompt }, { type: 'image_url', image_url: { url: image } }] }], max_tokens: 1500 }));
  } catch (e) { err = e; }
  if (!extractJSON(text, 'object')) {
    const model = '@cf/meta/llama-3.2-11b-vision-instruct';
    const run = async () => pickText(await env.AI.run(model, { messages: [{ role: 'user', content: prompt }], image, max_tokens: 1500 }));
    try { text = await run(); }
    catch (e) {
      if (/agree|licen[cs]e/i.test(String(e && e.message))) { try { await env.AI.run(model, { prompt: 'agree' }); text = await run(); } catch (e2) { err = e2; } }
      else err = e;
    }
  }
  const obj = extractJSON(text, 'object');
  if (!obj) return json({ ok: false, error: 'The AI could not read that image' + (err ? ' (' + String(err.message || err).slice(0, 100) + ')' : '') }, 502);
  return json({ ok: true, events: sanitizeEvents(obj.events || []) });
}
