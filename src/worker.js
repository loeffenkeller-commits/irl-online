/* IRL Online: Cloudflare Worker backend.
   - Serves the app (static assets in /public)
   - Cloud saves in a Durable Object per player (keyed by a hash of their save code)
   - Morning, evening and weekly emails on a cron, sent through Resend
   - Workers AI: read a schedule from a photo, shatter a task into steps */
import '../public/js/email.js';

const VERSION = '1.3.0';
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
  async scheduled(event, env, ctx) { ctx.waitUntil(runEmails(env)); }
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

  const code = req.headers.get('X-Save-Code') || '';
  if (!CODE_RE.test(code)) return json({ ok: false, error: 'Missing or invalid save code. Turn on sync in Settings first.' }, 401);
  const id = await sha256hex('irl-online:' + code);
  const vault = vaultFor(env, id);

  if (p === '/api/save' && req.method === 'GET') return vault.fetch('https://vault/state');
  if (p === '/api/save' && req.method === 'PUT') {
    const body = await req.text();
    if (body.length > 9000000) return json({ ok: false, error: 'Save is too large to sync' }, 413);
    const res = await vault.fetch('https://vault/state', { method: 'PUT', body });
    const out = await res.json();
    if (out.ok) ctx.waitUntil(registry(env).fetch('https://vault/reg/upsert', { method: 'POST', body: JSON.stringify({ id, email: out.email }) }));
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
      await this.putBig('state', JSON.stringify(body.state));
      const rev = meta.rev + 1, updatedAt = Date.now();
      const st = body.state.settings || {}, em = st.email || {};
      const email = { on: !!em.on, to: String(em.to || '').trim().slice(0, 200), morning: /^\d\d:\d\d$/.test(em.morning) ? em.morning : '07:30', evening: /^\d\d:\d\d$/.test(em.evening) ? em.evening : '21:00', weekly: em.weekly !== false, tz: String(st.tz || 'UTC').slice(0, 64) };
      await this.storage.put({ meta: { rev, updatedAt }, digest: body.digest || null, email });
      return json({ ok: true, rev, updatedAt, email });
    }
    if (p === '/digest') {
      const map = await this.storage.get(['digest', 'email']);
      const digest = map.get('digest'), email = map.get('email');
      return json({ ok: !!digest, digest: digest || null, email: email || null });
    }
    if (p === '/reg/upsert' && req.method === 'POST') {
      const { id, email } = await req.json();
      const users = (await this.storage.get('users')) || {};
      if (email && email.on && email.to) users[id] = Object.assign({ last: {} }, users[id] || {}, email, { id });
      else delete users[id];
      await this.storage.put('users', users);
      return json({ ok: true });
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
  async putBig(prefix, str) {
    const bytes = new TextEncoder().encode(str), CH = 100000, n = Math.max(1, Math.ceil(bytes.length / CH));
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
  async getBig(prefix) {
    const n = (await this.storage.get(prefix + ':n')) || 0; if (!n) return 'null';
    const parts = [];
    for (let i = 0; i < n; i += 100) {
      const keys = []; for (let j = i; j < Math.min(n, i + 100); j++) keys.push(prefix + ':' + j);
      const map = await this.storage.get(keys); keys.forEach(k => parts.push(map.get(k)));
    }
    let len = 0; for (const p of parts) len += p ? p.byteLength : 0;
    const all = new Uint8Array(len); let o = 0;
    for (const p of parts) { if (!p) continue; all.set(new Uint8Array(p.buffer ? p.buffer.slice(p.byteOffset, p.byteOffset + p.byteLength) : p), o); o += p.byteLength; }
    return new TextDecoder().decode(all);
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
