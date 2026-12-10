// The Worker end to end with in-memory storage and a fake push service:
// save, subscribe a phone, cron sends a reminder the phone can decrypt, dead subscriptions are dropped,
// Apple Health numbers from a Shortcut, and photo upload, download and delete.
import { deriveKeys, b64u } from '../src/webpush.js';
const mod = await import('../src/worker.js');
const W = mod.default, Vault = mod.Vault;
const subtle = globalThis.crypto.subtle;
let fails = 0;
const ok = (c, m) => { if (c) console.log('ok  ', m); else { fails++; console.log('FAIL:', m); } };

// ---- in-memory Durable Objects ----
class Storage {
  constructor() { this.m = new Map(); }
  async get(k) { if (Array.isArray(k)) { const r = new Map(); for (const x of k) if (this.m.has(x)) r.set(x, structuredClone(this.m.get(x))); return r; } return this.m.has(k) ? structuredClone(this.m.get(k)) : undefined; }
  async put(k, v) { if (typeof k === 'object') { for (const [a, b] of Object.entries(k)) this.m.set(a, structuredClone(b)); } else this.m.set(k, structuredClone(v)); }
  async delete(k) { for (const x of [].concat(k)) this.m.delete(x); }
}
const objects = new Map();
const env = {
  VAULT: {
    idFromName: n => n,
    get: id => { if (!objects.has(id)) objects.set(id, new Vault({ storage: new Storage() }, env)); const o = objects.get(id); return { fetch: (u, init) => o.fetch(u instanceof Request ? u : new Request(u, init)) }; }
  },
  ASSETS: { fetch: async () => new Response('ok') }
};
const waits = [];
const ctx = { waitUntil: p => waits.push(p) };
const settle = async () => { while (waits.length) await waits.shift(); };
const BASE = 'https://irl-online.example.workers.dev';
const CODE = 'TestCodeTestCodeTestCode';
const call = async (path, method, body, headers) => {
  const init = { method: method || 'GET', headers: Object.assign({ 'X-Save-Code': CODE }, headers || {}) };
  if (body != null) { if (body instanceof Uint8Array) init.body = body; else { init.body = JSON.stringify(body); init.headers['Content-Type'] = 'application/json'; } }
  const r = await W.fetch(new Request(BASE + path, init), env, ctx); await settle(); return r;
};

// ---- fake push service: records what it receives ----
const pushed = [];
const realFetch = globalThis.fetch;
let pushStatus = 201;
globalThis.fetch = async (url, init) => {
  if (String(url).startsWith('https://push.example/')) { pushed.push({ url: String(url), headers: init.headers, body: new Uint8Array(init.body) }); return new Response('', { status: pushStatus }); }
  return realFetch(url, init);
};

// a phone's push keys
const phone = await subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
const phonePub = new Uint8Array(await subtle.exportKey('raw', phone.publicKey));
const phoneAuth = globalThis.crypto.getRandomValues(new Uint8Array(16));
async function open(msg) {
  const salt = msg.slice(0, 16), idlen = msg[20], asPub = msg.slice(21, 21 + idlen), ct = msg.slice(21 + idlen);
  const asKey = await subtle.importKey('raw', asPub, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const ecdh = new Uint8Array(await subtle.deriveBits({ name: 'ECDH', public: asKey }, phone.privateKey, 256));
  const d = await deriveKeys(ecdh, phoneAuth, phonePub, asPub, salt);
  const key = await subtle.importKey('raw', d.cek, 'AES-GCM', false, ['decrypt']);
  const pt = new Uint8Array(await subtle.decrypt({ name: 'AES-GCM', iv: d.nonce }, key, ct));
  return JSON.parse(new TextDecoder().decode(pt.slice(0, pt.lastIndexOf(2))));
}

// ---- 1. the push key ----
const k1 = await (await W.fetch(new Request(BASE + '/api/push/key'), env, ctx)).json();
const k2 = await (await W.fetch(new Request(BASE + '/api/push/key'), env, ctx)).json();
ok(k1.ok && b64u.dec(k1.key).length === 65 && k1.key === k2.key, 'push key is made once and stays the same');

// ---- 2. save a game with a quest due right now (UTC) ----
const now = new Date(), HH = String(now.getUTCHours()).padStart(2, '0'), MM = String(now.getUTCMinutes()).padStart(2, '0');
const today = now.toISOString().slice(0, 10);
const state = { v: 1, settings: { tz: 'UTC', wake: '07:30', bed: '23:30', email: { on: false }, push: { on: true, quietFrom: '00:00', quietTo: '00:00', morning: false, streak: false, event: false } } };
const digest = { name: 'Keller', streak: 3, streakMin: 50, url: BASE + '/', today: { k: today, score: 10, rest: false, remaining: [] }, days: { [today]: { rest: false, quests: [{ n: 'Take meds', i: '💊', t: HH + ':' + MM, d: false }] } } };
let r = await (await call('/api/save', 'PUT', { state, digest, baseRev: 0 })).json();
ok(r.ok && r.push && r.push.on && r.push.morningAt === '08:00' && r.push.devices === 0, 'save keeps the notification settings (morning plan 30 min after wake-up)');

// ---- 3. subscribe the phone ----
const sub = { endpoint: 'https://push.example/abc123', keys: { p256dh: b64u.enc(phonePub), auth: b64u.enc(phoneAuth) } };
r = await (await call('/api/push/subscribe', 'POST', { sub })).json();
ok(r.ok && r.devices === 1, 'phone subscribes');
r = await (await call('/api/push/subscribe', 'POST', { sub })).json();
ok(r.devices === 1, 'subscribing the same phone twice keeps one entry');
const bad = await call('/api/push/subscribe', 'POST', { sub: { endpoint: 'http://nope' } });
ok(bad.status === 400, 'a bad subscription is refused');

// ---- 4. test notification ----
r = await (await call('/api/push/test', 'POST', {})).json();
ok(r.ok && r.sent === 1 && pushed.length === 1, 'test notification is sent');
const h = pushed[0].headers;
ok(h['Content-Encoding'] === 'aes128gcm' && /^vapid t=.+, k=/.test(h.Authorization) && h.TTL, 'sent with encryption and VAPID headers');
const m0 = await open(pushed[0].body);
ok(m0.title === '🔔 Notifications work' && m0.url === '/', 'the phone can decrypt it: ' + m0.title);

// ---- 5. the cron sends the quest reminder once ----
pushed.length = 0;
await W.scheduled({}, env, ctx); await settle();
ok(pushed.length === 1, 'cron sends the reminder that is due');
const m1 = pushed.length ? await open(pushed[0].body) : {};
ok(m1.title === '💊 Take meds' && m1.tag === 'irl-💊 Take meds', 'reminder content: ' + m1.title);
pushed.length = 0;
await W.scheduled({}, env, ctx); await settle();
ok(pushed.length === 0, 'the next cron run does not send it again');

// ---- 6. a phone that unsubscribed is dropped ----
pushStatus = 410;
r = await (await call('/api/push/test', 'POST', {})).json();
ok(!r.ok && r.removed === 1, 'a gone subscription (410) is removed');
r = await (await call('/api/push/test', 'POST', {})).json();
ok(!r.ok && /No device/.test(r.error), 'and nothing is left to send to');
pushStatus = 201;

// ---- 7. Apple Health from a Shortcut ----
r = await (await call('/api/shortcut', 'POST', { steps: '8,214', sleep_hours: '7.5 hr', workout_minutes: 35 })).json();
ok(r.ok && r.saved.steps === 8214 && r.saved.sleep === 7.5 && r.saved.workout === 35 && r.date === today, 'Shortcut numbers are cleaned up and saved for today');
r = await (await call('/api/shortcut', 'POST', { steps: 5000 })).json();
ok(r.saved.steps === 8214, 'steps never go down within a day');
r = await (await call('/api/shortcut', 'POST', { sleep_hours: 450 })).json();
ok(r.saved.sleep === 7.5, 'sleep sent in minutes becomes hours');
r = await (await call('/api/health-data', 'GET')).json();
ok(r.ok && r.days[today] && r.days[today].steps === 8214, 'the app can read it back');
ok((await call('/api/shortcut', 'POST', { hello: 1 })).status === 400, 'a Shortcut with no numbers gets a clear error');
const noCode = await W.fetch(new Request(BASE + '/api/shortcut', { method: 'POST', body: '{"steps":1}', headers: { 'Content-Type': 'application/json' } }), env, ctx);
ok(noCode.status === 401, 'the Shortcut needs the save code');

// ---- 8. photos ----
const img = new Uint8Array(350000); for (let i = 0; i < img.length; i++) img[i] = (i * 31) & 255;
r = await (await call('/api/photo/ph_test1234', 'PUT', img, { 'Content-Type': 'image/jpeg' })).json();
ok(r.ok && r.size === img.length, 'photo uploads (in 4 chunks)');
const got = await call('/api/photo/ph_test1234', 'GET');
const back = new Uint8Array(await got.arrayBuffer());
ok(got.status === 200 && got.headers.get('Content-Type') === 'image/jpeg' && back.length === img.length && back.every((v, i) => v === img[i]), 'photo downloads byte for byte');
r = await (await call('/api/photos', 'GET')).json();
ok(r.ids.includes('ph_test1234') && r.bytes === img.length, 'photo list');
await call('/api/photo/ph_test1234', 'DELETE');
ok((await call('/api/photo/ph_test1234', 'GET')).status === 404 && !(await (await call('/api/photos', 'GET')).json()).ids.length, 'photo deletes');
ok((await call('/api/photo/bad%20id!', 'GET')).status === 404 && (await call('/api/photo/ph_x', 'GET')).status === 404, 'bad photo ids are refused');

// ---- 9. restore points ----
let bl = await (await call('/api/backups', 'GET')).json();
ok(bl.ok && bl.points.length === 0, 'no restore point before the second save');
const s2 = JSON.parse(JSON.stringify(state)); s2.profile = { name: 'Keller' }; s2.hero = { xp: 999 };
let rr = await (await call('/api/save', 'PUT', { state: s2, digest, baseRev: 1 })).json();
bl = await (await call('/api/backups', 'GET')).json();
ok(rr.ok && bl.points.length === 1 && bl.points[0].kind === 'daily', 'the first save of a day keeps the old save as a restore point');
await call('/api/save', 'PUT', { state: s2, digest, baseRev: rr.rev });
bl = await (await call('/api/backups', 'GET')).json();
ok(bl.points.length === 1, 'only one daily restore point per day');
const one = await (await call('/api/backups/' + bl.points[0].id, 'GET')).json();
ok(one.ok && one.state && one.state.settings && !one.state.hero, 'a restore point gives back the save from before (no hero yet)');
rr = await (await call('/api/backups', 'POST', {})).json();
bl = await (await call('/api/backups', 'GET')).json();
ok(rr.ok && bl.points.length === 2 && bl.points[0].kind === 'manual' && bl.points[0].xp === 999, 'a restore point can be made by hand, with level info');
for (let i = 0; i < 7; i++) await call('/api/backups', 'POST', {});
bl = await (await call('/api/backups', 'GET')).json();
ok(bl.points.filter(x => x.kind === 'manual').length === 5 && bl.points.some(x => x.kind === 'daily'), 'old manual points are cleared, the daily one stays');
ok((await call('/api/backups/nope-nope', 'GET')).status === 404, 'an unknown restore point is a 404');

globalThis.fetch = realFetch;
console.log(fails ? fails + ' FAILURES' : 'WORKER FLOW OK');
process.exit(fails ? 1 : 0);
