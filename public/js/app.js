/* IRL Online: boot, events, reminders, cloud sync, service worker. */
'use strict';

const BACKEND = { online: false, email: false, ai: false, checked: false };

/* ================= Backend API ================= */
async function api(path, body, method) {
  const headers = { 'Content-Type': 'application/json' };
  if (S && S.settings.sync.code) headers['X-Save-Code'] = S.settings.sync.code;
  const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 25000);
  try {
    const r = await fetch(path, { method: method || (body ? 'POST' : 'GET'), headers, body: body ? JSON.stringify(body) : undefined, signal: ctl.signal, cache: 'no-store' });
    const ct = r.headers.get('content-type') || '';
    const data = ct.includes('json') ? await r.json() : { ok: r.ok, status: r.status };
    if (!r.ok && data && !data.error) data.error = 'HTTP ' + r.status;
    if (data && typeof data === 'object') data._status = r.status;
    return data;
  } finally { clearTimeout(to); }
}
async function detectBackend() {
  if (location.protocol === 'file:') return BACKEND;
  try {
    const ctl = new AbortController(); setTimeout(() => ctl.abort(), 3500);
    const r = await fetch('/api/health', { cache: 'no-store', signal: ctl.signal });
    if (r.ok && (r.headers.get('content-type') || '').includes('json')) { const j = await r.json(); if (j && j.app === 'irl-online') Object.assign(BACKEND, { online: true, email: !!j.email, ai: !!j.ai }); }
  } catch (e) { /* static hosting: local-only mode */ }
  BACKEND.checked = true;
  return BACKEND;
}

/* ================= Cloud sync ================= */
function ensureSyncCode() {
  if (S.settings.sync.code) return S.settings.sync.code;
  const b = new Uint8Array(18); crypto.getRandomValues(b);
  S.settings.sync.code = btoa(String.fromCharCode.apply(null, b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return S.settings.sync.code;
}
let _pushTimer = 0, _pushing = false;
function schedulePush() { if (!S.settings.sync.on || !BACKEND.online) return; clearTimeout(_pushTimer); _pushTimer = setTimeout(() => syncPush(), 4000); }
async function syncPush(force) {
  if (!S.settings.sync.on || !BACKEND.online || (_pushing && !force)) return false;
  ensureSyncCode(); _pushing = true;
  try {
    flushSave();
    const r = await api('/api/save', { state: S, digest: buildDigest(), baseRev: S.meta.rev || 0, force: !!force }, 'PUT');
    if (r && r.ok) { S.meta.rev = r.rev; S.meta.dirty = false; S.settings.sync.last = Date.now(); try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } emit('synced'); return true; }
    if (r && r._status === 409) { await syncPull(); return syncPush(true); }
    return false;
  } catch (e) { return false; } finally { _pushing = false; }
}
async function syncPull(adopt) {
  if (!BACKEND.online || !S.settings.sync.code) return false;
  try {
    const r = await api('/api/save', null, 'GET');
    if (!r || !r.ok || !r.state) return false;
    const remote = r.state; if (remote.v !== 1) return false;
    if ((r.rev || 0) <= (S.meta.rev || 0) && !adopt) return true;
    const keepSync = { code: S.settings.sync.code, on: true, last: Date.now() };
    const merged = (adopt === 'replace' || (adopt && !S.meta.onboarded)) ? remote : mergeState(S, remote);
    S = fillDefaults(merged, defaultState());
    S.settings.sync = keepSync; S.meta.rev = r.rev || 0; S.meta.onboarded = true;
    save(true); render();
    return true;
  } catch (e) { return false; }
}

/* ================= Notifications & reminders ================= */
async function askNotify(force) {
  if (typeof Notification === 'undefined') return false;
  if (Notification.permission === 'granted') { S.settings.notify = true; save(); return true; }
  if (Notification.permission === 'denied' || (!force && S.settings.notify === false && S.meta.askedNotify)) return false;
  S.meta.askedNotify = true;
  try { const p = await Notification.requestPermission(); S.settings.notify = p === 'granted'; save(); return p === 'granted'; } catch (e) { return false; }
}
async function notify(title, body) {
  toast({ text: title + ': ' + body, icon: '🔔', ms: 6000 });
  if (typeof Notification === 'undefined' || Notification.permission !== 'granted' || document.visibilityState === 'visible') return;
  try { const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration(); if (reg && reg.showNotification) reg.showNotification(title, { body, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: 'irl-' + title }); else new Notification(title, { body, icon: 'icons/icon-192.png' }); } catch (e) { /* ignore */ }
}
function tick() {
  if (!S || !S.meta.onboarded) return;
  const ev = rollover(); if (ev) handleRolloverEvents(ev);
  const now = Date.now(), k = today(), rec = dayRec(k), m = nowMin(), rem = S.meta.reminded;
  if (S.focus.active && !document.querySelector('.ovl-focus')) {
    const f = S.focus.active; if (!f.pausedAt && focusElapsed(f) >= f.minutes * 60000 && !f.notified) { f.notified = true; save(); notify('Focus run complete', f.label + ': time is up.'); }
  }
  if (S.laundry.run && S.laundry.run.endsAt && now >= S.laundry.run.endsAt && !S.laundry.run.notified) { S.laundry.run.notified = true; save(); notify('Laundry', LAUNDRY_STAGES[S.laundry.run.stage].next + '!'); SFX.achieve(); render(); }
  if (rem.day !== k) { S.meta.reminded = { day: k }; }
  for (const q of questsForDay(k)) {
    if (!q.time || rec.done[q.id] || (rec.skip && rec.skip[q.id])) continue;
    const t = hm(q.time); if (m >= t && m - t < 45 && !S.meta.reminded[q.id]) { S.meta.reminded[q.id] = 1; save(); notify(q.icon + ' ' + q.name, q.ifThen || 'Quest time. Tap to check it off.'); }
  }
  if (!isRest(k) && S.settings.trackers.water && m === 14 * 60 && rec.water < 3 && !S.meta.reminded.water) { S.meta.reminded.water = 1; notify('💧 Water check', 'Under 3 cups so far. A glass now heals HP and clears Dehydrated.'); }
  renderHUD();
}
let _rolloverShown = false;
function handleRolloverEvents(ev) {
  if (!ev) return;
  if (ev.login) setTimeout(() => { const r = ev.login.reward; toast({ text: 'Day ' + ev.login.day + ' login reward: ' + (r.kind === 'gold' ? r.v + ' gold' : r.kind === 'gems' ? r.v + ' gems' : DATA.items[r.v].name), icon: '📅', kind: 'good' }); }, 900);
  if (ev.respawn && !_rolloverShown) {
    _rolloverShown = true;
    celebrate(() => { SFX.level(); showOverlay(`<div class="respawn"><div class="boss-big">🔄</div><p class="kicker">Respawned</p><h2>Welcome back, ${esc(S.profile.name)}.</h2><p class="lead">You were away for ${ev.respawn} days. Life happens, and the game knows it.${ev.lostStreak ? ' Your ' + ev.lostStreak + '-day streak reset' + (ev.frozen ? ' (even after ' + ev.frozen + ' Streak Freeze' + (ev.frozen > 1 ? 's' : '') + ')' : '') + ', but' : (S.hero.streak > 0 ? ' Your Streak Freeze' + (ev.frozen > 1 ? 's' : '') + ' kept your ' + S.hero.streak + '-day streak alive, and' : ' But')} here is a head start:</p><ul class="reward-list"><li><span>✨</span>${perk('secondwind') ? 'Triple' : 'Double'} XP all day today</li><li><span>📈</span>Your rating recovers twice as fast for 3 days</li><li><span>🔥</span>Coming back counts toward the Phoenix legend</li></ul><p class="muted">Start tiny: one glass of water, one quest.</p><button class="btn gold wide" data-ovl-close>Respawn</button></div>`, { cls: 'ovl-respawn' }); });
  }
  render();
}

/* ================= Events ================= */
function wireEvents() {
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act]'); if (!el) return;
    const fn = ACT[el.dataset.act]; if (!fn) return;
    if (el.tagName === 'A') e.preventDefault();
    SFX.unlock();
    try { fn(el, e); } catch (err) { console.error(err); toast({ text: 'Something went wrong: ' + err.message, kind: 'bad' }); }
  });
  document.addEventListener('submit', e => {
    const f = e.target.dataset.form; if (!f) return; e.preventDefault();
    if (f === 'todo-quick') { const i = document.getElementById('qa-in'); const v = i.value.trim(); if (!v) return; addTodo({ name: v, stat: guessStat(v) }); SFX.soft(); i.value = ''; setTimeout(() => { const n = document.getElementById('qa-in'); if (n) n.focus(); }, 30); }
    if (f === 'dump') { const i = document.getElementById('dump-in'); const n = dumpText(i.value); i.value = ''; if (n) SFX.soft(); render(); setTimeout(() => { const x = document.getElementById('dump-in'); if (x) x.focus(); }, 30); }
  });
  document.addEventListener('change', async e => {
    const el = e.target;
    if (el.dataset.set) { setPath(el); return; }
    const c = el.dataset.change; if (!c) return;
    if (c === 'title') { S.profile.title = el.value; save(); render(); }
    if (c === 'photo-add' && el.files[0]) { await savePhoto(el.files[0], UI.galleryKind === 'all' ? 'memory' : UI.galleryKind, ''); SFX.achieve(); render(); }
    if (c === 'person-photo' && el.files[0]) { const p = S.people.find(x => x.id === el.dataset.id); if (p) { p.photo = await savePhoto(el.files[0], 'memory', p.name); p.u = Date.now(); save(); closeSheet(); ACT['person-open']({ dataset: { id: p.id } }); render(); } }
    if (c === 'sch-ics' && el.files[0]) { const txt = await el.files[0].text(); const res = parseICS(txt); closeSheet(); reviewImport(res.events, 'ics'); if (res.skipped) toast({ text: res.skipped + ' one-time events were skipped. Only weekly repeats become blocks.', icon: '📅' }); }
    if (c === 'sch-photo' && el.files[0]) { await importSchedulePhoto(el.files[0]); }
    if (c === 'import' && el.files[0]) { importBackup(el.files[0]); }
  });
  let _notesT = 0;
  document.addEventListener('input', e => {
    const el = e.target;
    if (el.id === 'codex-q') { UI.codexQ = el.value; const pos = el.selectionStart; renderNow(); const n = document.getElementById('codex-q'); if (n) { n.focus(); n.setSelectionRange(pos, pos); } }
    if (el.dataset.input === 'whatif') { const v = +el.value; const o = document.getElementById('wi-out'); document.getElementById('wi-v').textContent = v; if (o) o.innerHTML = whatIfText(v); }
    if (el.dataset.input === 'smin') { const o = document.getElementById('smin-v'); if (o) o.textContent = el.value; }
    if (el.classList.contains('autosave') && el.dataset.person) { clearTimeout(_notesT); _notesT = setTimeout(() => { const p = S.people.find(x => x.id === el.dataset.person); if (p) { p.notes = el.value; p.u = Date.now(); save(); } }, 400); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (SHEETS.length) closeSheet(); } });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') { flushSave(); if (S && S.settings.sync.on && S.meta.dirty) syncPush(); }
    else { tick(); render(); if (S && S.settings.sync.on && Date.now() - (S.settings.sync.last || 0) > 60000) syncPull(); }
  });
  addEventListener('pagehide', () => flushSave());
  addEventListener('hashchange', async () => { // a sign-in link opened in a tab that already runs the app
    const code = parseJoin(location.hash); if (!code) return;
    if (await bootJoin(code)) { if (window._ob) window._ob.close(); const ev = rollover(); renderNow(); handleRolloverEvents(ev); }
  });
  let _rz = 0; addEventListener('resize', () => { clearTimeout(_rz); _rz = setTimeout(() => { if (UI.tab === 'stats') render(); }, 250); }, { passive: true });

  on('award', onAward); on('levelup', onLevelUp); on('achievement', onAchievement); on('trophy', onTrophy);
  on('hatch', onHatch); on('boss', onBoss); on('chest', onChest); on('toast', toast);
  on('change', () => render()); on('saved', () => schedulePush());
}
function setPath(el) {
  const path = el.dataset.set.split('.'); let o = S;
  for (let i = 0; i < path.length - 1; i++) o = o[path[i]];
  const key = path[path.length - 1];
  let v = el.type === 'checkbox' ? el.checked : el.value;
  if (el.type === 'number' || el.dataset.num) { v = parseFloat(v); if (isNaN(v)) return; if (el.min !== '' && el.min != null && el.type === 'number') v = Math.max(+el.min, v); if (el.max !== '' && el.max != null && el.type === 'number') v = Math.min(+el.max, v); }
  o[key] = v;
  if (el.dataset.set === 'settings.sync.on' && v) { if (!BACKEND.online) { toast({ text: 'Sync needs the Cloudflare backend. Open the app from your workers.dev URL.', kind: 'bad' }); } ensureSyncCode(); save(true); syncPush(true).then(ok => { if (ok) toast({ text: 'Synced to the cloud.', icon: '☁️', kind: 'good' }); updateSheetBody(settingsBody()); }); }
  if (el.dataset.set === 'settings.email.on' && v && !S.settings.sync.on) { S.settings.sync.on = true; ensureSyncCode(); }
  save(); render();
  if (el.dataset.set.startsWith('settings.email') || el.dataset.set === 'settings.sync.on') schedulePush();
}

/* ================= Imports ================= */
async function importSchedulePhoto(file) {
  if (!BACKEND.ai) { toast({ text: 'Photo import needs the Cloudflare backend with Workers AI. Try pasting the text instead.', kind: 'bad', ms: 5000 }); return; }
  closeSheet(true);
  const id = await savePhoto(file, 'schedule', 'Schedule');
  toast({ text: 'Reading your schedule... this takes about 10 seconds.', icon: '🔎', ms: 9000 });
  try {
    const blob = await compressImage(file, 1280, 0.8); const dataUrl = await blobToDataURL(blob);
    const r = await api('/api/ai/schedule', { image: dataUrl });
    if (r && r.ok && Array.isArray(r.events)) reviewImport(r.events.map(e => ({ title: String(e.title || 'Class').slice(0, 80), days: (e.days || []).filter(d => d >= 0 && d <= 6), start: /^\d\d:\d\d$/.test(e.start) ? e.start : '09:00', end: /^\d\d:\d\d$/.test(e.end) ? e.end : '10:00', location: String(e.location || '').slice(0, 80), kind: e.kind || 'class' })).filter(e => e.days.length), 'photo');
    else toast({ text: 'Could not read that photo: ' + ((r && r.error) || 'no classes found') + '. Try a sharper screenshot or paste the text.', kind: 'bad', ms: 6000 });
  } catch (e) { toast({ text: 'Photo import failed: ' + e.message, kind: 'bad' }); }
  return id;
}
async function importBackup(file) {
  try {
    const data = JSON.parse(await file.text());
    if (!data || data.v !== 1 || !data.hero) throw new Error('Not an IRL Online backup');
    confirmSheet('Import this backup?', 'It replaces the save on this device (saved ' + new Date(data.updatedAt).toLocaleString() + ').', 'Import', () => { S = fillDefaults(data, defaultState()); S.meta.lastDay = S.meta.lastDay || today(); save(true); location.reload(); });
  } catch (e) { toast({ text: 'Import failed: ' + e.message, kind: 'bad' }); }
}

/* ================= Core actions ================= */
ACT['go'] = (el) => { closeSheet(true); go(el.dataset.tab, el.dataset.sub); };
ACT['go-sheet'] = (el) => { closeSheet(true); go(el.dataset.tab, el.dataset.sub); };
ACT['sub'] = (el) => { UI.sub[el.dataset.tab] = el.dataset.sub; renderNow(); };
ACT['sheet-close'] = () => closeSheet();
ACT['fab'] = () => {
  openSheet({ title: 'Quick actions', body: `<div class="fab-grid">
    <button class="fab-item gm" data-act="gm-log"><span>🗣️</span>Tell the game</button>
    <button class="fab-item" data-act="win-new"><span>🏅</span>Log a win</button>
    <button class="fab-item" data-act="todo-new"><span>⭐</span>New quest</button>
    <button class="fab-item" data-act="tool" data-id="dump"><span>🧠</span>Brain dump</button>
    <button class="fab-item" data-act="focus-new"><span>🕯️</span>Focus run</button>
    <button class="fab-item" data-act="water-add"><span>💧</span>Drink water</button>
    <label class="fab-item"><span>📸</span>Take photo<input type="file" accept="image/*" capture="environment" hidden data-change="photo-add"></label>
    <button class="fab-item" data-act="checkin"><span>🌅</span>Check in</button>
    <button class="fab-item" data-act="slip"><span>🌀</span>I doomscrolled</button>
    <button class="fab-item" data-act="tool" data-id="halt"><span>🛑</span>I'm stuck</button></div>` });
};

/* ================= Service worker ================= */
function registerSW() {
  try { registerSWInner(); } catch (e) { /* sandboxed previews block service workers */ }
}
function registerSWInner() {
  if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
  navigator.serviceWorker.register('sw.js').then(reg => {
    reg.addEventListener('updatefound', () => {
      const nw = reg.installing; if (!nw) return;
      nw.addEventListener('statechange', () => { if (nw.state === 'installed' && navigator.serviceWorker.controller) toast({ text: 'A new version is ready.', icon: '⬆️', ms: 12000, action: { label: 'Update', fn: () => { nw.postMessage('skipWaiting'); } } }); });
    });
  }).catch(() => { /* preview hosts may block service workers */ });
  const hadController = !!navigator.serviceWorker.controller; let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (reloaded || !hadController) return; reloaded = true; flushSave(); location.reload(); });
}

/* ================= Boot ================= */
async function boot() {
  loadState(); ensureSyncCode();
  try { const t = sessionStorage.getItem('irl.tab'); if (t && VIEWS[t]) UI.tab = t; } catch (e) { /* ignore */ }
  document.documentElement.dataset.theme = S.settings.theme || 'twilight';
  FX.init(); initChartTips(); wireEvents();
  document.getElementById('fab').addEventListener('click', () => ACT.fab());
  await detectBackend();
  const joinCode = parseJoin(location.hash); // opened from a scanned sign-in QR
  const joined = joinCode ? await bootJoin(joinCode) : false;
  if (!joined && S.settings.sync.on && S.settings.sync.code) await syncPull();
  if (!S.meta.onboarded) { renderNow(); openOnboarding(); }
  else { const ev = rollover(); renderNow(); handleRolloverEvents(ev); }
  document.body.classList.add('ready');
  setInterval(tick, 20000);
  registerSW();
  if (typeof phoneBoot === 'function') phoneBoot();
  if (typeof dailySnapshot === 'function') setTimeout(dailySnapshot, 1500);
}
document.addEventListener('DOMContentLoaded', boot);
