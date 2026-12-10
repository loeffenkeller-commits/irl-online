/* IRL Online: Settings sheet + onboarding (character creation). */
'use strict';

function settingsBody(focus) {
  const st = S.settings, t = st.trackers;
  const tog = (path, label, sub, checked) => `<label class="toggle"><input type="checkbox" data-set="${path}" ${checked ? 'checked' : ''}><span>${label}${sub ? ` <small>${sub}</small>` : ''}</span></label>`;
  const numF = (path, label, v, min, max, step, unit) => `<div class="field"><label for="f-${path}">${label}</label><div class="field-inline"><input id="f-${path}" type="number" data-set="${path}" value="${v}" min="${min}" max="${max}" step="${step || 1}" inputmode="decimal">${unit ? `<span class="muted">${unit}</span>` : ''}</div></div>`;
  const be = BACKEND.online;
  return `
  <section class="set-sec"><h3>Profile</h3>
    <div class="field"><label for="f-name">Name</label><input id="f-name" type="text" maxlength="30" data-set="profile.name" value="${esc(S.profile.name)}"></div>
    <div class="field"><label>Avatar</label><div class="emoji-pick" id="set-ava">${DATA.avatars.map(a => `<button class="chip ${a === S.profile.avatar ? 'on' : ''}" data-act="set-avatar" data-v="${a}" aria-label="Avatar ${a}">${a}</button>`).join('')}</div></div>
    <div class="field"><label for="f-class">Class (lifestyle)</label><select id="f-class" data-set="profile.classId">${DATA.classOrder.map(id => `<option value="${id}" ${S.profile.classId === id ? 'selected' : ''}>${DATA.classes[id].icon} ${DATA.classes[id].name}: ${DATA.classes[id].sub}</option>`).join('')}</select><p class="hint">Switching class changes your title. To add that class's quests, use Quests, Routine, Add from library.</p></div>
  </section>
  <section class="set-sec"><h3>Daily rhythm</h3>
    <div class="field-row"><div class="field"><label for="f-wake">Wake up</label><input id="f-wake" type="time" data-set="settings.wake" value="${st.wake}"></div><div class="field"><label for="f-bed">Bedtime</label><input id="f-bed" type="time" data-set="settings.bed" value="${st.bed}"></div></div>
    <div class="field"><label for="f-dsh">New day starts at</label><select id="f-dsh" data-set="settings.dayStartHour" data-num="1">${[0, 1, 2, 3, 4, 5, 6].map(h => `<option value="${h}" ${st.dayStartHour === h ? 'selected' : ''}>${h === 0 ? 'Midnight' : h + ' am'}</option>`).join('')}</select><p class="hint">Stay up late? Anything before this hour still counts for the previous day.</p></div>
    <div class="field"><label>Town days (game paused)</label><div class="chips days" id="set-rest">${[1, 2, 3, 4, 5, 6, 0].map(d => `<button class="chip ${st.restDays.includes(d) ? 'on' : ''}" data-act="set-rest" data-v="${d}">${DAY_SHORT[d]}</button>`).join('')}</div><p class="hint">On Town days your streak and rating freeze. You can still play, shop and open chests, and you bank Rested XP for the next day.</p></div>
  </section>
  <section class="set-sec"><h3>Targets and trackers</h3>
    ${tog('settings.trackers.sleep', 'Track sleep', '', t.sleep)}${tog('settings.trackers.water', 'Track water', '', t.water)}${tog('settings.trackers.steps', 'Track steps', '', t.steps)}${tog('settings.trackers.meals', 'Track meals', '', t.meals)}${tog('settings.trackers.mood', 'Track mood and energy', '', t.mood)}${tog('settings.trackers.kcal', 'Track calories', 'needs a target below', t.kcal)}${tog('settings.trackers.protein', 'Track protein', 'needs a target below', t.protein)}${tog('settings.trackers.caffeine', 'Track caffeine', '', t.caffeine)}
    <div class="field-row">${numF('settings.sleepTarget', 'Sleep target', st.sleepTarget, 5, 11, 0.5, 'hours')}${numF('settings.waterTarget', 'Water', st.waterTarget, 1, 20, 1, 'cups')}</div>
    <div class="field-row">${numF('settings.stepsTarget', 'Steps', st.stepsTarget, 1000, 40000, 500, '')}${numF('settings.kcalTarget', 'Calories', st.kcalTarget, 0, 6000, 50, 'kcal')}${numF('settings.proteinTarget', 'Protein', st.proteinTarget, 0, 400, 5, 'g')}</div>
    <h4 class="mini-h">Custom trackers</h4><p class="hint">Track anything: pages read, push-ups, money saved, cigarettes skipped.</p>
    <ul class="facts">${S.trackersCustom.map(c => `<li><span>${esc(c.icon || '📈')} ${esc(c.name)}${c.target ? ', goal ' + c.target + ' ' + esc(c.unit || '') : ''}, ${c.xp || 0} XP each</span><button class="icon-btn sm" data-act="ct-del" data-id="${c.id}" aria-label="Remove tracker">${ICON.close}</button></li>`).join('')}</ul>
    <div class="field-row"><div class="field" style="flex:0 0 4.5rem"><label for="ct-i">Icon</label><input id="ct-i" type="text" maxlength="4" value="📈"></div><div class="field"><label for="ct-n">Name</label><input id="ct-n" type="text" maxlength="24" placeholder="Push-ups"></div></div>
    <div class="field-row"><div class="field"><label for="ct-t">Daily goal</label><input id="ct-t" type="number" min="0" inputmode="numeric" placeholder="50"></div><div class="field"><label for="ct-x">XP per tap</label><input id="ct-x" type="number" min="0" max="20" value="2" inputmode="numeric"></div><div class="field"><label for="ct-s">Stat</label><select id="ct-s">${DATA.statOrder.map(s => `<option value="${s}">${DATA.stats[s].short}</option>`).join('')}</select></div></div>
    <button class="btn sm" data-act="ct-add">${ICON.plus}Add tracker</button>
  </section>
  <section class="set-sec"><h3>Game feel</h3>
    <div class="field"><label for="f-smin">Clear line: <b id="smin-v">${st.streakMin}</b></label><input id="f-smin" type="range" min="25" max="85" step="5" data-set="settings.streakMin" data-num="1" value="${st.streakMin}" data-input="smin"><p class="hint">The score you need to clear a day and keep your streak. Lower it on rough weeks. That is allowed.</p></div>
    <div class="field"><label for="f-combo">Combo window</label><select id="f-combo" data-set="settings.comboMin" data-num="1">${[5, 10, 15, 20, 30].map(m => `<option value="${m}" ${st.comboMin === m ? 'selected' : ''}>${m} minutes</option>`).join('')}</select></div>
    ${tog('settings.sound', 'Sound effects', '', st.sound)}${tog('settings.haptics', 'Vibration', 'Android only', st.haptics)}
    <div class="field"><label for="f-motion">Animations</label><select id="f-motion" data-set="settings.motion"><option value="auto" ${st.motion === 'auto' ? 'selected' : ''}>Match my device</option><option value="full" ${st.motion === 'full' ? 'selected' : ''}>Full juice</option><option value="reduce" ${st.motion === 'reduce' ? 'selected' : ''}>Reduced</option></select></div>
    <div class="field-row"><div class="field"><label for="f-theme">Theme</label><select id="f-theme" data-set="settings.theme">${S.hero.themes.map(id => `<option value="${id}" ${st.theme === id ? 'selected' : ''}>${DATA.themes[id].name}</option>`).join('')}</select></div><div class="field"><label for="f-frame">Frame</label><select id="f-frame" data-set="settings.frame">${S.hero.frames.map(id => `<option value="${id}" ${st.frame === id ? 'selected' : ''}>${DATA.frames[id].name}</option>`).join('')}</select></div></div>
    <div class="field-row">${numF('settings.laundryWash', 'Washer timer', st.laundryWash, 10, 180, 5, 'min')}${numF('settings.laundryDry', 'Dryer timer', st.laundryDry, 10, 240, 5, 'min')}</div>
  </section>
  <section class="set-sec"><h3>Reminders</h3>
    <p class="hint">Reminders fire for quests that have a reminder time, for focus runs and for laundry. On iPhone, add this app to your Home Screen first, then turn notifications on. Emails (below) work even when the app is closed.</p>
    <button class="btn" data-act="notify-on">${typeof Notification !== 'undefined' && Notification.permission === 'granted' ? '✅ Notifications are on' : '🔔 Turn on notifications'}</button>
  </section>
  <section class="set-sec ${focus === 'email' ? 'focus' : ''}" id="set-cloud"><h3>Cloud sync and email</h3>
    ${be ? `<p class="hint ok">Connected to your Cloudflare backend.${BACKEND.email ? ' Email sending is set up.' : ' Email is not set up yet: add a RESEND_API_KEY secret in Cloudflare (see the README).'}${BACKEND.ai ? ' AI features are on.' : ''}</p>` : `<p class="hint">No backend found, so everything stays on this device. Deploy the repo to Cloudflare Workers to turn on sync across devices, emails and AI schedule import. The README walks you through it.</p>`}
    ${tog('settings.sync.on', 'Sync across devices', 'Backs up to your Cloudflare Worker', st.sync.on)}
    <div class="btn-row"><button class="btn sm gold" data-act="qr-show">📱 Show sign-in QR</button><button class="btn sm ghost" data-act="link-device">🔗 Sign in to an existing save</button></div>
    ${st.sync.code ? `<div class="field"><label>Your save code</label><div class="field-inline"><input type="text" readonly value="${esc(st.sync.code)}" id="sync-code" aria-label="Save code"><button class="btn sm" data-act="copy-code">Copy</button></div><p class="hint">This code is your login. To play on another device, show the sign-in QR and scan it there, or paste this code under Sign in to an existing save. Keep it private.</p></div>` : ''}
    ${st.sync.last ? `<p class="hint">Last synced ${ago(st.sync.last)}.</p>` : ''}
    <h4 class="mini-h">Email reports</h4>
    ${tog('settings.email.on', 'Send me emails', 'Needs sync on', st.email.on)}
    <div class="field"><label for="f-email">Email address</label><input id="f-email" type="email" data-set="settings.email.to" value="${esc(st.email.to)}" placeholder="you@gmail.com" autocomplete="email"><p class="hint">With Resend's free test sender, this must be the same email you signed up to Resend with.</p></div>
    <div class="field-row"><div class="field"><label for="f-em">Morning briefing</label><input id="f-em" type="time" data-set="settings.email.morning" value="${st.email.morning}"></div><div class="field"><label for="f-ee">Evening debrief</label><input id="f-ee" type="time" data-set="settings.email.evening" value="${st.email.evening}"></div></div>
    ${tog('settings.email.weekly', 'Weekly report on Sunday evenings', 'Replaces the Sunday evening debrief', st.email.weekly)}
    <div class="btn-row"><button class="btn sm" data-act="email-test" data-t="morning">Send test morning</button><button class="btn sm" data-act="email-test" data-t="evening">Send test evening</button><button class="btn sm" data-act="email-test" data-t="weekly">Send test weekly</button></div>
  </section>
  <section class="set-sec"><h3>Your data</h3><p class="hint">Everything lives on this device unless sync is on. Photos stay on the device either way.</p>
    <div class="btn-row"><button class="btn sm" data-act="export">⬇️ Export backup</button><label class="btn sm">⬆️ Import backup<input type="file" accept="application/json,.json" hidden data-change="import"></label><button class="btn sm danger ghost" data-act="reset">Reset game</button></div></section>
  <section class="set-sec about"><h3>About</h3>
    <p><b>IRL Online</b> v${APP_VERSION}. Open source, no ads, no microtransactions. Your data is yours.</p>
    ${crashRow()}
    <p class="hint">Design notes: ADHD is better treated as a problem of doing what you know at the right time than of knowing what to do, so the game puts reminders, timers and rewards right where the action happens. Daily quests can carry if-then plans, a tool that research links to better self-control in kids with ADHD. Mondays and the 1st of each month are fresh starts. The toolkit borrows from CBT programs for adult ADHD: organizing, reducing distraction, and adaptive thinking. This is a game, not treatment. If you are struggling, talk to a professional.</p>
  </section>`;
}
function openSettings(focus) {
  closeSheet(true);
  openSheet({ title: '⚙️ Settings', full: true, cls: 'settings-sheet', body: settingsBody(focus), mount: sh => { if (focus) { const el = sh.querySelector('#set-cloud'); if (el) setTimeout(() => el.scrollIntoView({ block: 'start' }), 120); } } });
}
function crashRow() {
  const n = window.crashLog ? crashLog.list().length : 0;
  return n ? `<div class="btn-row"><button class="btn sm ghost" data-act="crash-list">🐛 Recent errors on this device (${n})</button></div>` : '<p class="hint">No errors recorded on this device.</p>';
}
function crashBody() {
  const l = window.crashLog ? crashLog.list() : [];
  if (!l.length) return '<p class="muted">No errors recorded on this device.</p>';
  return `<p class="muted">These are also in the Cloudflare dashboard under Workers, irl-online, Logs. Copy them into a chat if something keeps breaking.</p>
    <ol class="crash-list">${l.map(r => `<li><b>${esc(r.msg)}</b>${r.n > 1 ? ` <span class="crash-n">×${r.n}</span>` : ''}<span class="hint">${esc(new Date(r.t).toLocaleString())} · v${esc(r.v || '?')} · ${esc(r.view || '')}${r.where ? ' · ' + esc(r.where) : ''}</span></li>`).join('')}</ol>`;
}
ACT['crash-list'] = () => openSheet({ title: '🐛 Recent errors', body: crashBody(), foot: '<button class="btn ghost" data-act="crash-clear">Clear</button><button class="btn" data-act="crash-copy">Copy all</button>' });
ACT['crash-copy'] = async () => {
  const text = JSON.stringify(crashLog.list(), null, 1);
  try { await navigator.clipboard.writeText(text); toast({ text: 'Errors copied.', icon: '📋' }); }
  catch (e) { toast({ text: 'Could not copy on this browser.', icon: '📋', kind: 'bad' }); }
};
ACT['crash-clear'] = () => { crashLog.clear(); closeSheet(); toast({ text: 'Error list cleared.', icon: '🧹' }); const b = document.querySelector('.settings-sheet .about'); if (b) updateSheetBody(settingsBody()); };
ACT['settings'] = (el) => openSettings(el && el.dataset.sec);
ACT['set-avatar'] = (el) => { S.profile.avatar = el.dataset.v; $$('#set-ava .chip').forEach(c => c.classList.toggle('on', c === el)); save(); renderHUD(); };
ACT['set-rest'] = (el) => { const d = +el.dataset.v; const i = S.settings.restDays.indexOf(d); if (i >= 0) S.settings.restDays.splice(i, 1); else S.settings.restDays.push(d); el.classList.toggle('on'); save(); render(); };
ACT['ct-add'] = () => { const name = val('ct-n').trim(); if (!name) return; S.trackersCustom.push({ id: 'ct_' + uid(), name, icon: val('ct-i') || '📈', target: num('ct-t', 0), xp: clamp(num('ct-x', 2), 0, 20), stat: val('ct-s') || 'spi', u: Date.now() }); save(); updateSheetBody(settingsBody()); render(); };
ACT['ct-del'] = (el) => { S.trackersCustom = S.trackersCustom.filter(x => x.id !== el.dataset.id); S.deleted[el.dataset.id] = Date.now(); save(); updateSheetBody(settingsBody()); render(); };
ACT['notify-on'] = async () => { const ok = await askNotify(true); toast({ text: ok ? 'Notifications on. You will get pinged for reminders.' : 'Notifications are blocked. Check your browser or phone settings for this site.', icon: ok ? '🔔' : '🔕', kind: ok ? 'good' : 'bad' }); if (ok) updateSheetBody(settingsBody()); };
ACT['copy-code'] = async () => { try { await navigator.clipboard.writeText(S.settings.sync.code); toast({ text: 'Save code copied.', icon: '📋' }); } catch (e) { const i = document.getElementById('sync-code'); i.select(); toast({ text: 'Select and copy the code.', icon: '📋' }); } };
ACT['link-device'] = () => openSheet({ title: '🔗 Sign in to an existing save', body: `<p class="muted">Load the save from your other device.${S.meta.onboarded ? ' The game on this device now gets replaced by it.' : ''}</p>
  <button class="btn gold wide big" data-act="qr-scan">📷 Scan QR code</button>
  <p class="hint">On your other device: Settings, Cloud sync and email, Show sign-in QR.</p>
  <div class="or-line"><span>or paste the save code</span></div>
  <div class="field"><input id="link-code" type="text" placeholder="Save code or sign-in link" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Save code or sign-in link"></div>`,
  foot: '<button class="btn wide" data-act="link-go">Sign in with code</button>' });
ACT['link-go'] = async (el) => {
  const code = parseJoin(val('link-code')); if (!code) { toast({ text: 'That does not look like a save code.', kind: 'bad' }); return; }
  if (!BACKEND.online) { toast({ text: 'No backend found. Open the app from your Cloudflare URL.', kind: 'bad' }); return; }
  if (code === S.settings.sync.code) { closeSheet(true); toast(ALREADY_IN); return; }
  if (S.meta.onboarded) { askSwitch(code); return; }
  const old = el.textContent; el.disabled = true; el.textContent = 'Signing in...';
  const r = await joinSave(code);
  el.disabled = false; el.textContent = old;
  if (r.ok) closeSheet(true);
  toast(joinToast(r));
};

/* ================= Sign in on another device (QR) ================= */
// A sign-in link is the app URL plus #join=<save code>. The fragment never reaches the server.
function parseJoin(text) {
  const s = String(text || '').trim();
  if (/^[A-Za-z0-9_-]{20,64}$/.test(s)) return s;
  const m = /[#?&]join=([A-Za-z0-9_-]{20,64})(?![A-Za-z0-9_-])/.exec(s);
  return m ? m[1] : '';
}
function joinLink() { return location.origin + location.pathname.replace(/[^/]*$/, '') + '#join=' + S.settings.sync.code; }
const _scriptLoads = {};
function loadScript(src) {
  if (!_scriptLoads[src]) _scriptLoads[src] = new Promise((res, rej) => {
    const s = document.createElement('script'); s.src = src; s.async = true;
    s.onload = () => res(); s.onerror = () => { delete _scriptLoads[src]; s.remove(); rej(new Error('Could not load ' + src)); };
    document.head.appendChild(s);
  });
  return _scriptLoads[src];
}
// Switch this device to another save. The cloud save is loaded as it is (never mixed with a game
// that was only on this device), and the old code comes back if that save cannot be loaded.
async function joinSave(code, fromBoot) {
  if (!BACKEND.online) return { ok: false, why: 'offline' };
  const prev = { code: S.settings.sync.code, on: S.settings.sync.on, rev: S.meta.rev };
  S.settings.sync.code = code; S.settings.sync.on = true; S.meta.rev = 0;
  const ok = await syncPull('replace');
  if (!ok) { S.settings.sync.code = prev.code; S.settings.sync.on = prev.on; S.meta.rev = prev.rev; save(true); return { ok: false, why: 'missing' }; }
  if (!fromBoot) { const ev = rollover(); render(); handleRolloverEvents(ev); }
  return { ok: true };
}
function joinToast(r) {
  if (r.ok) return { text: 'Signed in. Your save is loaded.', icon: '🔗', kind: 'good' };
  if (r.why === 'offline') return { text: 'Could not reach the cloud. Open the app from your Cloudflare link and check your connection.', icon: '⚠️', kind: 'bad', ms: 6000 };
  return { text: 'Could not load a save for that code. On your other device, open Settings and show the sign-in QR again.', icon: '⚠️', kind: 'bad', ms: 7000 };
}
const ALREADY_IN = { text: 'This device is already signed in to that save.', icon: '🔗' };
// A device that already has a game asks before it gets replaced
function askSwitch(code) {
  confirmSheet('Switch to this save?', 'This device will load the save from your other device. The game on this device now gets replaced.', 'Switch save', async () => {
    const r = await joinSave(code); if (r.ok) closeSheet(true); toast(joinToast(r));
  });
}
// Called at startup when the app was opened from a scanned sign-in link. Returns true if a save was loaded.
async function bootJoin(code) {
  const later = fn => setTimeout(fn, 700);
  const clearHash = () => { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* ignore */ } };
  if (code === S.settings.sync.code) { clearHash(); later(() => toast(ALREADY_IN)); return false; }
  if (!BACKEND.online) { later(() => toast({ text: 'Could not reach the cloud to sign in. Check your connection, then reload this page.', icon: '⚠️', kind: 'bad', ms: 7000 })); return false; }
  clearHash();
  if (S.meta.onboarded) { later(() => askSwitch(code)); return false; }
  const r = await joinSave(code, true);
  later(() => toast(joinToast(r)));
  return r.ok;
}

// Show the code: makes sure the cloud has the latest save, then draws the QR
function qrSheetBody() {
  return `<div class="qr-card is-saving" id="qr-card"><div class="qr-box" id="qr-box"></div></div>
  <p class="qr-status" id="qr-status" role="status">Saving your latest progress...</p>
  <ol class="qr-steps">
    <li>Open your phone's camera, point it at this code and tap the link.</li>
    <li>Add the app to your Home Screen. If it opens to a new game there, tap <b>I already have a save</b>, then <b>Scan QR code</b>.</li>
  </ol>
  <div class="btn-row mid"><button class="btn sm" data-act="qr-copy">Copy link</button><button class="btn sm" data-act="qr-retry" id="qr-retry" hidden>Try again</button></div>
  <p class="hint mid">This code opens your save. Only scan it with your own devices.</p>`;
}
function setQrState(state, text) {
  const card = document.getElementById('qr-card'), st = document.getElementById('qr-status'), retry = document.getElementById('qr-retry');
  if (!card || !st) return;
  card.classList.toggle('is-saving', state === 'saving');
  st.className = 'qr-status' + (state === 'ready' ? ' ok' : state === 'error' ? ' bad' : '');
  st.textContent = text || (state === 'ready' ? 'Ready. Scan it with your other device.' : state === 'error' ? 'Could not save to the cloud, so this code might load older progress. Check your connection and try again.' : 'Saving your latest progress...');
  if (retry) retry.hidden = state !== 'error';
}
async function qrSync() {
  setQrState('saving');
  if (!S.settings.sync.on) { S.settings.sync.on = true; save(true); const t = document.querySelector('[data-set="settings.sync.on"]'); if (t) t.checked = true; }
  for (let i = 0; i < 40 && _pushing; i++) await new Promise(r => setTimeout(r, 150));
  setQrState(await syncPush() ? 'ready' : 'error');
}
ACT['qr-show'] = async () => {
  if (!BACKEND.online) { toast({ text: 'Sign-in QR needs the Cloudflare backend. Open the app from your workers.dev link.', icon: '⚠️', kind: 'bad', ms: 5000 }); return; }
  ensureSyncCode();
  openSheet({ title: '📱 Sign in on another device', cls: 'qr-sheet', body: qrSheetBody() });
  try {
    await loadScript('js/qr.js');
    const box = document.getElementById('qr-box');
    if (box) box.innerHTML = QR.svg(joinLink(), { ecl: 'M', dark: '#0F0D24', light: '#FFFFFF', label: 'Sign-in QR code' });
  } catch (e) { setQrState('error', 'Could not load the QR code. Check your connection and try again.'); return; }
  qrSync();
};
ACT['qr-retry'] = () => { if (document.querySelector('#qr-box svg')) qrSync(); else { closeSheet(); ACT['qr-show'](); } };
ACT['qr-copy'] = async () => {
  const link = joinLink(); let ok = false;
  try { await navigator.clipboard.writeText(link); ok = true; } catch (e) {
    const t = document.createElement('textarea'); t.value = link; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(t); t.select(); try { ok = document.execCommand('copy'); } catch (er) { /* ignore */ } t.remove();
  }
  toast({ text: ok ? 'Sign-in link copied. Keep it to yourself.' : 'Could not copy. Use the save code instead.', icon: '📋' });
};

// Scan the code: live camera, with BarcodeDetector where the browser has it and jsQR everywhere else
ACT['qr-scan'] = () => {
  const st = { stream: null, raf: 0, done: false, det: null, busy: false, last: 0, warned: 0, canvas: null, ctx: null };
  openSheet({ title: '📷 Scan sign-in code', cls: 'scan-sheet', body: `<div class="scan-view" id="scan-view"><video id="scan-video" playsinline muted autoplay></video><div class="scan-frame" aria-hidden="true"><i></i><i></i><i></i><i></i></div></div>
    <p class="scan-msg" id="scan-msg" role="status">Starting the camera...</p>
    <p class="hint mid">On your other device: Settings, Cloud sync and email, Show sign-in QR.</p>
    <div class="btn-row mid"><label class="btn sm ghost">Use a photo instead<input type="file" accept="image/*" hidden id="scan-file"></label></div>`,
    onClose: () => stopScan(st),
    mount: sh => { const f = sh.querySelector('#scan-file'); f.addEventListener('change', () => { const file = f.files[0]; f.value = ''; scanPhoto(st, file); }); startScan(st); } });
};
function scanMsg(st, t) { const m = document.getElementById('scan-msg'); if (m && !st.done) m.textContent = t; }
function jsqrFn() { const j = window.jsQR; return typeof j === 'function' ? j : (j && typeof j.default === 'function' ? j.default : null); }
async function barcodeDetector() {
  try { if (!('BarcodeDetector' in window)) return null; const f = await BarcodeDetector.getSupportedFormats(); return f.includes('qr_code') ? new BarcodeDetector({ formats: ['qr_code'] }) : null; } catch (e) { return null; }
}
async function startScan(st) {
  st.det = await barcodeDetector();
  if (!st.det) loadScript('vendor/jsQR.js').catch(() => scanMsg(st, 'Could not load the scanner. Check your connection, or paste the code instead.'));
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { scanMsg(st, 'This browser cannot use the camera here. Use a photo instead, or paste the code.'); return; }
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } } }); }
  catch (e) { scanMsg(st, e && e.name === 'NotAllowedError' ? 'Camera access is off for this app. Turn it on in your browser or phone settings, or use a photo instead.' : 'Could not open the camera. Use a photo instead, or paste the code.'); return; }
  if (st.done) { stream.getTracks().forEach(t => t.stop()); return; }
  st.stream = stream;
  const v = document.getElementById('scan-video'); if (!v) { stopScan(st); return; }
  v.srcObject = stream;
  try { await v.play(); } catch (e) { /* muted inline video is allowed to autoplay */ }
  scanMsg(st, 'Point the camera at the QR code.');
  const loop = () => {
    if (st.done) return;
    st.raf = requestAnimationFrame(loop);
    const now = performance.now(); if (st.busy || now - st.last < 150) return;
    st.last = now; st.busy = true;
    decodeFrame(st, v).then(t => { st.busy = false; if (t && !st.done) onScanText(st, t); }, () => { st.busy = false; });
  };
  loop();
}
async function decodeFrame(st, v) {
  if (!v.videoWidth || v.readyState < 2) return null;
  if (st.det) {
    try { const r = await st.det.detect(v); return r && r.length ? r[0].rawValue : null; }
    catch (e) { st.det = null; loadScript('vendor/jsQR.js').catch(() => { /* message shown on next frame */ }); return null; }
  }
  const dec = jsqrFn(); if (!dec) return null;
  // Read the centre square (what the viewfinder shows), scaled to at most 640px for speed
  const vw = v.videoWidth, vh = v.videoHeight, side = Math.min(vw, vh), n = Math.min(side, 640);
  if (!st.canvas) { st.canvas = document.createElement('canvas'); st.ctx = st.canvas.getContext('2d', { willReadFrequently: true }); }
  if (st.canvas.width !== n) { st.canvas.width = n; st.canvas.height = n; }
  st.ctx.drawImage(v, (vw - side) / 2, (vh - side) / 2, side, side, 0, 0, n, n);
  const r = dec(st.ctx.getImageData(0, 0, n, n).data, n, n, { inversionAttempts: 'dontInvert' });
  return r ? r.data : null;
}
async function onScanText(st, text) {
  const code = parseJoin(text);
  if (!code) { if (Date.now() - st.warned > 2500) { st.warned = Date.now(); scanMsg(st, 'That QR code is not an IRL Online sign-in code.'); } return; }
  scanMsg(st, 'Code found. Signing in...');
  stopScan(st);
  const view = document.getElementById('scan-view'); if (view) view.classList.add('found');
  SFX.achieve(); buzz(25);
  if (code === S.settings.sync.code) { closeSheet(true); toast(ALREADY_IN); return; }
  if (S.meta.onboarded) { closeSheet(); askSwitch(code); return; }
  const r = await joinSave(code);
  if (r.ok) closeSheet(true); else closeSheet();
  toast(joinToast(r));
}
function stopScan(st) {
  st.done = true; cancelAnimationFrame(st.raf);
  if (st.stream) { st.stream.getTracks().forEach(t => t.stop()); st.stream = null; }
}
async function scanPhoto(st, file) {
  if (!file) return;
  scanMsg(st, 'Reading the photo...');
  let text = null;
  try {
    await loadScript('vendor/jsQR.js');
    const dec = jsqrFn(); if (!dec) throw new Error('scanner unavailable');
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('bad image')); i.src = url; });
      for (const max of [1000, 1600, 640]) {
        const sc = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight)), w = Math.max(1, Math.round(img.naturalWidth * sc)), h = Math.max(1, Math.round(img.naturalHeight * sc));
        const c = document.createElement('canvas'); c.width = w; c.height = h; const ctx = c.getContext('2d'); ctx.drawImage(img, 0, 0, w, h);
        const r = dec(ctx.getImageData(0, 0, w, h).data, w, h, { inversionAttempts: 'attemptBoth' });
        if (r && r.data) { text = r.data; break; }
      }
    } finally { URL.revokeObjectURL(url); }
  } catch (e) { scanMsg(st, 'Could not read that photo. Try another one, or paste the code.'); return; }
  if (text) onScanText(st, text); else scanMsg(st, 'No QR code found in that photo. Get the whole code in the frame and try again.');
}
ACT['email-test'] = async (el) => {
  if (!BACKEND.online) { toast({ text: 'Emails need the Cloudflare backend. See the README.', kind: 'bad' }); return; }
  if (!S.settings.email.to) { toast({ text: 'Add your email address first.', kind: 'bad' }); return; }
  if (!S.settings.sync.on) { S.settings.sync.on = true; ensureSyncCode(); save(true); }
  el.disabled = true; const old = el.textContent; el.textContent = 'Sending...';
  try { await syncPush(true); const r = await api('/api/email/test', { type: el.dataset.t }); toast({ text: r && r.ok ? 'Sent! Check ' + S.settings.email.to + ' (and spam, the first time).' : 'Could not send: ' + ((r && r.error) || 'unknown error'), kind: r && r.ok ? 'good' : 'bad', icon: '✉️', ms: 6000 }); }
  catch (e) { toast({ text: 'Could not send: ' + e.message, kind: 'bad' }); }
  el.disabled = false; el.textContent = old;
};
ACT['export'] = () => {
  const blob = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'irl-online-backup-' + today() + '.json'; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000); toast({ text: 'Backup downloaded. Photos are not included.', icon: '⬇️' });
};
ACT['reset'] = () => confirmSheet('Reset everything?', 'This wipes your character, quests, history and notes on this device. Export a backup first if you might want it back.', 'Reset game', () => { try { localStorage.removeItem(STORE_KEY); } catch (e) { /* ignore */ } location.reload(); }, true);

/* ================= Onboarding ================= */
const OB = { step: 0, name: '', avatar: '🦊', classId: 'scholar', wake: '07:30', bed: '23:30', rest: [0, 6], legends: [] };
function obBody() {
  const s = OB.step; const dots = `<div class="ob-dots">${[0, 1, 2, 3, 4, 5].map(i => `<i class="${i === s ? 'on' : i < s ? 'done' : ''}"></i>`).join('')}</div>`;
  if (s === 0) return `<div class="ob ob-splash"><div class="logo-mark" aria-hidden="true"><span>IRL</span></div><h1 class="ob-title">IRL Online</h1><p class="ob-sub">Your life is the game. Every real thing you do earns XP, loot and levels. Miss a day and you respawn. No shame, just the next quest.</p><button class="btn gold wide big" data-act="ob-next">Create your character</button>${BACKEND.online ? '<button class="btn ghost wide" data-act="ob-link">I already have a save</button>' : ''}</div>`;
  if (s === 1) return `<div class="ob">${dots}<h2>Who's playing?</h2><div class="field"><label for="ob-name">Your name</label><input id="ob-name" type="text" maxlength="30" value="${esc(OB.name)}" placeholder="Name or gamertag" autocomplete="nickname"></div><div class="field"><label>Pick an avatar</label><div class="emoji-pick big" id="ob-ava">${DATA.avatars.map(a => `<button class="chip ${a === OB.avatar ? 'on' : ''}" data-act="ob-ava" data-v="${a}" aria-label="${a}">${a}</button>`).join('')}</div></div><button class="btn gold wide big" data-act="ob-next">Next</button></div>`;
  if (s === 2) return `<div class="ob">${dots}<h2>Choose your class</h2><p class="muted">This loads a starter routine. You can change any of it later.</p><div class="class-grid">${DATA.classOrder.map(id => { const c = DATA.classes[id]; return `<button class="class-card ${OB.classId === id ? 'on' : ''}" data-act="ob-class" data-v="${id}"><span class="cc-ic">${c.icon}</span><b>${c.name}</b><span>${c.sub}</span><small>${c.desc}</small></button>`; }).join('')}</div><button class="btn gold wide big" data-act="ob-next">Next</button></div>`;
  if (s === 3) return `<div class="ob">${dots}<h2>Your rhythm</h2><div class="field-row"><div class="field"><label for="ob-wake">I want to wake up at</label><input id="ob-wake" type="time" value="${OB.wake}"></div><div class="field"><label for="ob-bed">and sleep by</label><input id="ob-bed" type="time" value="${OB.bed}"></div></div>
    <div class="field"><label>Town days (the game pauses)</label><div class="chips days" id="ob-rest">${[1, 2, 3, 4, 5, 6, 0].map(d => `<button class="chip ${OB.rest.includes(d) ? 'on' : ''}" data-act="ob-rest" data-v="${d}">${DAY_SHORT[d]}</button>`).join('')}</div><p class="hint">On Town days nothing counts against you: no streak loss, no rating change. You can still play for fun and bank Rested XP for the next day. Weekends by default.</p></div><button class="btn gold wide big" data-act="ob-next">Next</button></div>`;
  if (s === 4) return `<div class="ob">${dots}<h2>Pick up to 3 legends</h2><p class="muted">Hero campaigns with trophies. Each one adds a few starter quests. Optional, and you can join more later.</p><div class="legend-grid compact">${DATA.legends.map(l => `<button class="legend-card ${OB.legends.includes(l.id) ? 'active' : ''}" data-act="ob-legend" data-v="${l.id}" style="--lc:${l.color}">${medal(l, 0, 56)}<span class="lg-name">${esc(l.name)}</span><span class="lg-tier">${esc(l.lore.split('.')[0])}.</span></button>`).join('')}</div><button class="btn gold wide big" data-act="ob-next">${OB.legends.length ? 'Next' : 'Skip for now'}</button></div>`;
  return `<div class="ob ob-final">${dots}<div class="chest-big">🎁</div><h2>Starter kit</h2><ul class="reward-list"><li><span>🪙</span>150 gold</li><li><span>🧪</span>XP Potion (double XP for an hour)</li><li><span>🧊</span>Streak Freeze</li><li><span>🥚</span>A mystery egg</li></ul><p class="muted">First move: do the check-in on the Today screen, then spin the wheel.</p><button class="btn gold wide big" data-act="ob-finish">Enter the world</button></div>`;
}
function openOnboarding() {
  OB.step = 0;
  const o = showOverlay(`<div id="ob-root">${obBody()}</div>`, { cls: 'ovl-ob', dismiss: false, noQueue: true });
  window._ob = o;
}
function obRender() { const r = document.getElementById('ob-root'); if (r) { r.innerHTML = obBody(); r.scrollTop = 0; } }
ACT['ob-next'] = () => {
  if (OB.step === 1) { OB.name = val('ob-name').trim() || 'Hero'; }
  if (OB.step === 3) { OB.wake = val('ob-wake') || '07:30'; OB.bed = val('ob-bed') || '23:30'; }
  OB.step = Math.min(5, OB.step + 1); SFX.tick(); obRender();
  if (OB.step === 1) setTimeout(() => { const i = document.getElementById('ob-name'); if (i && innerWidth > 700) i.focus(); }, 50);
};
ACT['ob-ava'] = (el) => { OB.avatar = el.dataset.v; $$('#ob-ava .chip').forEach(c => c.classList.toggle('on', c === el)); SFX.tick(); };
ACT['ob-class'] = (el) => { OB.classId = el.dataset.v; $$('.class-card').forEach(c => c.classList.toggle('on', c === el)); SFX.tick(); };
ACT['ob-rest'] = (el) => { const d = +el.dataset.v; const i = OB.rest.indexOf(d); if (i >= 0) OB.rest.splice(i, 1); else OB.rest.push(d); el.classList.toggle('on'); };
ACT['ob-legend'] = (el) => { const id = el.dataset.v; const i = OB.legends.indexOf(id); if (i >= 0) OB.legends.splice(i, 1); else if (OB.legends.length < 3) OB.legends.push(id); else { toast({ text: 'Three is plenty to start.', icon: '⚔️' }); return; } obRender(); };
ACT['ob-link'] = () => { if (window._ob) window._ob.close(); ACT['link-device'](); setTimeout(() => { if (!S.meta.onboarded) { const w = setInterval(() => { if (!SHEETS.length) { clearInterval(w); if (!S.meta.onboarded) openOnboarding(); } }, 500); } }, 300); };
ACT['ob-finish'] = () => {
  S.profile.name = OB.name || 'Hero'; S.profile.avatar = OB.avatar; S.settings.wake = OB.wake; S.settings.bed = OB.bed; S.settings.restDays = OB.rest.slice();
  applyClass(OB.classId);
  OB.legends.forEach(id => acceptLegend(id));
  const bedQ = S.dailies.find(q => q.lib === 'bed_on_time'); if (bedQ) bedQ.time = OB.bed;
  const wakeQ = S.dailies.find(q => q.lib === 'wake'); if (wakeQ) wakeQ.time = OB.wake;
  if (!S.rewards.length) S.rewards = DATA.defaultRewards.map(r => Object.assign({ id: 'rw_' + uid(), u: Date.now() }, r));
  S.hero.gold += 150; addItem('potion_xp', 1); addItem('freeze', 1); addItem('egg_common', 1);
  S.meta.onboarded = true; S.createdAt = Date.now();
  rollover(); save(true);
  if (window._ob) window._ob.close();
  SFX.level(); FX.confetti(null, null, 160);
  go('today');
  setTimeout(() => toast({ text: 'Welcome to the world, ' + S.profile.name + '. Start with the check-in.', icon: '🌅', kind: 'good', ms: 5000 }), 600);
};
