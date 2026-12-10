// Worker routes: /index.html is answered directly (no redirect), assets pass through, health and crash logs work.
const w = (await import(new URL('../src/worker.js', import.meta.url))).default;
const seen = [];
const env = { ASSETS: { fetch: async r => { seen.push(new URL(r.url).pathname); return new Response('<!doctype html>', { status: 200, headers: { 'Content-Type': 'text/html' } }); } } };
const ctx = { waitUntil() {} };
const BASE = 'https://irl-online.example.workers.dev';
let fails = 0;
const ok = (c, m) => { if (c) console.log('ok  ', m); else { fails++; console.log('FAIL:', m); } };

const r1 = await w.fetch(new Request(BASE + '/index.html'), env, ctx);
ok(r1.status === 200 && seen[0] === '/', '/index.html is served as / with no redirect');
const r2 = await w.fetch(new Request(BASE + '/js/app.js'), env, ctx);
ok(r2.status === 200 && seen[1] === '/js/app.js', 'other files go straight to the assets');
const h = await (await w.fetch(new Request(BASE + '/api/health'), env, ctx)).json();
ok(h.ok && typeof h.version === 'string', 'health answers without a save code: v' + h.version);

const logged = [];
const realError = console.error;
console.error = (...a) => logged.push(a.join(' '));
const r4 = await w.fetch(new Request(BASE + '/api/log', { method: 'POST', body: JSON.stringify({ kind: 'error', msg: 'Boom', v: '1.2.0', stack: 'x'.repeat(6000) }) }), env, ctx);
const r5 = await w.fetch(new Request(BASE + '/api/log', { method: 'POST', body: 'not json' }), env, ctx);
console.error = realError;
ok(r4.status === 204 && r5.status === 204, 'crash log answers 204, even for junk');
ok(logged.length === 1 && logged[0].includes('Boom') && logged[0].length < 2600, 'crash is written to the logs once, trimmed');

const r6 = await w.fetch(new Request(BASE + '/api/save'), env, ctx);
ok(r6.status === 401, 'saves still need a save code');

console.log(fails ? fails + ' FAILURES' : 'WORKER ROUTES OK');
process.exit(fails ? 1 : 0);
