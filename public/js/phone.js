/* IRL Online: phone features.
   - Push notifications: the phone subscribes once; the Worker sends reminders even when the app is closed
   - Apple Health: an iPhone Shortcut posts steps, sleep and workouts; the app picks them up and pays XP
   - Photo sync: photos are copied to your Cloudflare Worker so every signed-in device sees them
   All three need cloud sync, because the Worker finds your save by its save code. */
'use strict';

/* ================= Push notifications ================= */
const IS_IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function isStandalone() { return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; }
function pushSupported() { return 'serviceWorker' in navigator && 'PushManager' in window && typeof Notification !== 'undefined'; }
function b64uToBytes(s) { const t = s.replace(/-/g, '+').replace(/_/g, '/'); const bin = atob(t + '==='.slice((t.length + 3) % 4)); return Uint8Array.from(bin, c => c.charCodeAt(0)); }

async function ensureSyncOn() {
  if (!BACKEND.online) throw new Error('No backend found. Push notifications need the Cloudflare Worker.');
  if (!S.settings.sync.on) { S.settings.sync.on = true; ensureSyncCode(); save(true); }
  if (!(await syncPush(true))) throw new Error('Could not reach your Worker to back up first. Check your connection.');
}
async function pushSubscription() {
  const reg = await navigator.serviceWorker.ready;
  return reg.pushManager.getSubscription();
}
async function subscribePush(quiet) {
  if (!pushSupported()) throw new Error(IS_IOS && !isStandalone() ? 'On iPhone, add IRL Online to your Home Screen first (Share, then Add to Home Screen), open it from there, then turn this on.' : 'This browser cannot get push notifications.');
  const perm = Notification.permission === 'granted' ? 'granted' : quiet ? Notification.permission : await Notification.requestPermission();
  if (perm !== 'granted') throw new Error(perm === 'denied' ? 'Notifications are blocked for this app. Allow them in your phone settings, then try again.' : 'Notifications were not allowed.');
  await ensureSyncOn();
  const k = await api('/api/push/key');
  if (!k || !k.ok) throw new Error((k && k.error) || 'Could not get the push key from your Worker.');
  const reg = await navigator.serviceWorker.ready;
  let sub = await reg.pushManager.getSubscription();
  const want = b64uToBytes(k.key);
  if (sub && sub.options && sub.options.applicationServerKey) {
    const have = new Uint8Array(sub.options.applicationServerKey);
    if (have.length !== want.length || have.some((v, i) => v !== want[i])) { await sub.unsubscribe(); sub = null; }
  }
  if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: want });
  const r = await api('/api/push/subscribe', { sub: sub.toJSON() });
  if (!r || !r.ok) throw new Error((r && r.error) || 'Your Worker did not accept the subscription.');
  S.settings.push.on = true; S.settings.notify = true; save(true); syncPush();
  return r.devices;
}
async function unsubscribePush() {
  try {
    const sub = await pushSubscription();
    if (sub) { await api('/api/push/unsubscribe', { endpoint: sub.endpoint }); await sub.unsubscribe(); }
  } catch (e) { /* still turn it off below */ }
  S.settings.push.on = false; save(true); syncPush();
}
function pushStatusText() {
  if (!BACKEND.online) return 'Needs your Cloudflare Worker (see the README).';
  if (!pushSupported()) return IS_IOS && !isStandalone() ? 'On iPhone this works from the Home Screen app (iOS 16.4 or newer). Tap Share, then Add to Home Screen, and open it from there.' : 'This browser cannot get push notifications.';
  if (typeof Notification !== 'undefined' && Notification.permission === 'denied') return 'Blocked in your phone or browser settings. Allow notifications for this app there.';
  return S.settings.push.on ? 'On for this device. They arrive even when the app is closed.' : 'Reminders arrive even when the app is closed. Turning this on also turns on sync.';
}
function pushSection() {
  const p = S.settings.push, on = p.on && BACKEND.online;
  const tog = (key, label, sub) => `<label class="toggle"><input type="checkbox" data-set="settings.push.${key}" ${p[key] !== false ? 'checked' : ''}><span>${label} <small>${sub}</small></span></label>`;
  return `<p class="hint ${on ? 'ok' : ''}" id="push-status">${esc(pushStatusText())}</p>
    <div class="btn-row">${on ? `<button class="btn sm" data-act="push-test">${ic('bell')}Send a test</button><button class="btn sm ghost" data-act="push-off">Turn off on this device</button>` : `<button class="btn sm gold" data-act="push-on">${ic('bell')}Turn on push notifications</button>`}</div>
    ${on ? `${tog('quests', 'Quest times', 'At the reminder time you set on a quest')}
      ${tog('morning', 'Morning plan', 'Your next quest, 30 minutes after you wake up')}
      ${tog('streak', 'Streak at risk', 'In the evening, only when the day is not cleared yet')}
      ${tog('event', 'Weekly event', 'Monday draw, wildcard before it expires, the last day')}
      <div class="field-row"><div class="field"><label for="f-qf">Quiet from</label><input id="f-qf" type="time" data-set="settings.push.quietFrom" value="${esc(p.quietFrom)}"></div><div class="field"><label for="f-qt">Quiet until</label><input id="f-qt" type="time" data-set="settings.push.quietTo" value="${esc(p.quietTo)}"></div></div>
      <p class="hint">Nothing is sent in quiet hours. Never more than two at a time.</p>` : ''}
    <button class="btn sm ghost" data-act="notify-on" style="margin-top:4px">${typeof Notification !== 'undefined' && Notification.permission === 'granted' ? 'In-app reminders are on' : 'In-app reminders only'}</button>`;
}
function refreshPushUI() { const box = document.getElementById('set-push-body'); if (box) { box.innerHTML = pushSection(); } }
ACT['push-on'] = async (el) => {
  el.disabled = true; el.textContent = 'Turning on…';
  try { const n = await subscribePush(false); toast({ text: 'Push notifications are on' + (n > 1 ? ' for ' + n + ' devices' : '') + '. Sending a test.', icon: '🔔', kind: 'good' }); ACT['push-test'](); }
  catch (e) { toast({ text: e.message, icon: '🔕', kind: 'bad', ms: 8000 }); }
  refreshPushUI();
};
ACT['push-off'] = async () => { await unsubscribePush(); toast({ text: 'Push notifications are off on this device.', icon: '🔕' }); refreshPushUI(); };
ACT['push-test'] = async () => {
  const r = await api('/api/push/test', {});
  toast(r && r.ok ? { text: 'Test sent. It should pop up in a few seconds.', icon: '🔔', kind: 'good' } : { text: (r && r.error) || 'Could not send the test.', icon: '🔕', kind: 'bad', ms: 8000 });
};
// The phone can swap its subscription (for example after an iOS update); sign the new one up quietly
async function checkPushSubscription() {
  if (!S.settings.push.on || !pushSupported() || !BACKEND.online || Notification.permission !== 'granted') return;
  try { const sub = await pushSubscription(); if (!sub) await subscribePush(true); } catch (e) { /* try again next launch */ }
}

/* ================= Apple Health (iPhone Shortcut) ================= */
async function pullHealth(manual) {
  if (!S.settings.sync.on || !BACKEND.online || !S.meta.onboarded) return false;
  let r; try { r = await api('/api/health-data'); } catch (e) { return false; }
  if (!r || !r.ok || !r.days) return false;
  const k = today(), h = r.days[k]; const got = [];
  if (h) {
    const rec = dayRec(k);
    if (h.steps != null && h.steps > rec.steps) { setSteps(h.steps); got.push(fmt(h.steps) + ' steps'); }
    if (h.sleep && !rec.sleep) {
      const wake = S.settings.wake, w = hm(wake), b = (w - Math.round(h.sleep * 60) + 1440) % 1440;
      logSleep(pad2(Math.floor(b / 60)) + ':' + pad2(b % 60), wake, 3); got.push(h.sleep + ' h sleep');
    }
    if (h.workout >= 10 && (rec.healthWorkout || 0) < h.workout) {
      const first = !rec.healthWorkout; rec.healthWorkout = h.workout;
      if (first) { logWin('Workout, ' + h.workout + ' min (Apple Health)', 'str', h.workout >= 45 ? 'hard' : 'medium'); got.push(h.workout + ' min workout'); }
      save();
    }
  }
  S.meta.healthLast = h ? h.at : S.meta.healthLast;
  if (got.length) toast({ text: 'From Apple Health: ' + got.join(', ') + '.', icon: '❤️', kind: 'good' });
  else if (manual) toast({ text: h ? 'Apple Health numbers are already in.' : 'Nothing from the Shortcut yet today.', icon: '❤️' });
  return true;
}
function healthSection() {
  const last = S.meta.healthLast;
  return `<p class="hint">An iPhone Shortcut can send your steps, sleep and workouts from the Health app, so you never type them. XP is paid the same as logging by hand.</p>
    <div class="btn-row"><button class="btn sm" data-act="health-guide">${ic('heart')}Set up the Shortcut</button>${S.settings.sync.on ? '<button class="btn sm ghost" data-act="health-pull">Check now</button>' : ''}</div>
    ${last ? `<p class="hint ok">Last received ${ago(last)}.</p>` : ''}`;
}
ACT['health-pull'] = () => pullHealth(true);
ACT['health-guide'] = async () => {
  if (!S.settings.sync.on) { try { await ensureSyncOn(); } catch (e) { toast({ text: e.message, kind: 'bad' }); return; } }
  const url = location.origin + '/api/shortcut', code = S.settings.sync.code;
  const step = (t, d) => `<li><b>${t}</b><span>${d}</span></li>`;
  openSheet({ title: '❤️ Apple Health Shortcut', body: `<p class="muted">Build this once in the Shortcuts app. It runs by itself every evening.</p>
    <ol class="guide">
      ${step('Open Shortcuts, tap Automation, then the + button', 'Choose <i>Time of Day</i>, pick 9:00 PM, <i>Daily</i>, and <i>Run Immediately</i>. Tap Next, then <i>New Blank Automation</i>.')}
      ${step('Add "Find Health Samples"', 'Set it to <i>Steps</i>, where <i>Start Date</i> is <i>Today</i>.')}
      ${step('Add "Calculate Statistics"', 'Set it to <i>Sum</i> of the Health Samples.')}
      ${step('Optional: workouts', 'Add another <i>Find Health Samples</i> for <i>Exercise Minutes</i> (Apple Exercise Time) today, then <i>Calculate Statistics</i>, <i>Sum</i>.')}
      ${step('Add "Get Contents of URL"', 'Paste the address below. Tap the arrow, set Method to <i>POST</i>, add a header named <code>X-Save-Code</code> with your save code, and set Request Body to <i>JSON</i>.')}
      ${step('Add the JSON fields', 'Add a Number field <code>steps</code> and set it to the steps Statistics result. If you did the optional step, add <code>workout_minutes</code> the same way. You can also send <code>sleep_hours</code>.')}
      ${step('Tap Done, then run it once', 'Tap the automation and press play. Come back here and tap Check now.')}
    </ol>
    <div class="field"><label>Address</label><div class="field-inline"><input type="text" readonly value="${esc(url)}" aria-label="Shortcut address"><button class="btn sm" data-act="copy-text" data-text="${esc(url)}">Copy</button></div></div>
    <div class="field"><label>Header: X-Save-Code</label><div class="field-inline"><input type="text" readonly value="${esc(code)}" aria-label="Save code"><button class="btn sm" data-act="copy-text" data-text="${esc(code)}">Copy</button></div><p class="hint">This code is your login. Only put it in your own Shortcut.</p></div>
    <p class="hint">If the Shortcut runs more than once a day that is fine: steps only go up, and each workout pays once per day.</p>` });
};
ACT['copy-text'] = async (el) => { try { await navigator.clipboard.writeText(el.dataset.text); toast({ text: 'Copied.', icon: '📋' }); } catch (e) { toast({ text: 'Select it and copy.', icon: '📋' }); } };

/* ================= Photo sync ================= */
const PHOTO_UP_KEY = 'irl-photos-up';
let _photoSyncing = false;
function photoUpSet() { try { return new Set(JSON.parse(localStorage.getItem(PHOTO_UP_KEY) || '[]')); } catch (e) { return new Set(); } }
function photoUpSave(set) { try { localStorage.setItem(PHOTO_UP_KEY, JSON.stringify([...set].slice(-5000))); } catch (e) { /* ignore */ } }
function photoSyncOn() { return S.settings.sync.on && S.settings.photoSync !== false && BACKEND.online; }
async function syncPhotos() {
  if (!photoSyncOn() || _photoSyncing) return;
  _photoSyncing = true;
  try {
    const list = await api('/api/photos'); if (!list || !list.ok) return;
    const remote = new Set(list.ids), up = photoUpSet();
    // deleted here: delete there too
    for (const id of remote) if (S.deleted[id]) { await api('/api/photo/' + id, null, 'DELETE'); remote.delete(id); }
    // new here: upload, oldest first, a few per run so the app stays quick
    let n = 0;
    for (const p of S.photos.slice().reverse()) {
      if (remote.has(p.id) || S.deleted[p.id]) { up.add(p.id); continue; }
      if (n >= 8) break;
      const blob = await PhotoDB.get(p.id).catch(() => null); if (!blob) continue;
      const r = await fetch('/api/photo/' + p.id, { method: 'PUT', body: blob, headers: { 'X-Save-Code': S.settings.sync.code, 'Content-Type': blob.type || 'image/jpeg' } }).catch(() => null);
      if (r && r.ok) { up.add(p.id); n++; }
    }
    photoUpSave(up);
  } catch (e) { /* try again after the next sync */ } finally { _photoSyncing = false; }
}
// A photo that is not on this device yet (taken on another one): fetch it from the Worker
const _photoFetches = new Map();
function fetchRemotePhoto(id) {
  if (!photoSyncOn()) return Promise.resolve(null);
  if (_photoFetches.has(id)) return _photoFetches.get(id);
  const p = (async () => {
    try {
      const r = await fetch('/api/photo/' + id, { headers: { 'X-Save-Code': S.settings.sync.code } });
      if (!r.ok) return null;
      const blob = await r.blob(); await PhotoDB.put(id, blob);
      const up = photoUpSet(); up.add(id); photoUpSave(up);
      return PhotoDB.url(id);
    } catch (e) { return null; }
  })();
  _photoFetches.set(id, p);
  return p;
}

/* ================= Wiring ================= */
function phoneBoot() {
  if (location.hash === '#event' && S.meta.onboarded) { history.replaceState(null, '', location.pathname + location.search); go('event'); }
  if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', e => {
    const m = e.data || {};
    if (m.type === 'resubscribe') checkPushSubscription();
    if (m.type === 'open' && /#event$/.test(m.url || '')) go('event');
  });
  setTimeout(() => { checkPushSubscription(); pullHealth(); syncPhotos(); }, 2500);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { pullHealth(); } });
  on('synced', () => syncPhotos());
}
