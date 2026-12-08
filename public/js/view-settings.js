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
    ${st.sync.code ? `<div class="field"><label>Your save code</label><div class="field-inline"><input type="text" readonly value="${esc(st.sync.code)}" id="sync-code" aria-label="Save code"><button class="btn sm" data-act="copy-code">Copy</button></div><p class="hint">This code is your login. To play on another device, choose "Link a device" there and paste it. Keep it private.</p></div>` : ''}
    <button class="btn sm ghost" data-act="link-device">🔗 Link to an existing save</button>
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
    <p class="hint">Design notes: ADHD is better treated as a problem of doing what you know at the right time than of knowing what to do, so the game puts reminders, timers and rewards right where the action happens. Daily quests can carry if-then plans, a tool that research links to better self-control in kids with ADHD. Mondays and the 1st of each month are fresh starts. The toolkit borrows from CBT programs for adult ADHD: organizing, reducing distraction, and adaptive thinking. This is a game, not treatment. If you are struggling, talk to a professional.</p>
  </section>`;
}
function openSettings(focus) {
  closeSheet(true);
  openSheet({ title: '⚙️ Settings', full: true, cls: 'settings-sheet', body: settingsBody(focus), mount: sh => { if (focus) { const el = sh.querySelector('#set-cloud'); if (el) setTimeout(() => el.scrollIntoView({ block: 'start' }), 120); } } });
}
ACT['settings'] = (el) => openSettings(el && el.dataset.sec);
ACT['set-avatar'] = (el) => { S.profile.avatar = el.dataset.v; $$('#set-ava .chip').forEach(c => c.classList.toggle('on', c === el)); save(); renderHUD(); };
ACT['set-rest'] = (el) => { const d = +el.dataset.v; const i = S.settings.restDays.indexOf(d); if (i >= 0) S.settings.restDays.splice(i, 1); else S.settings.restDays.push(d); el.classList.toggle('on'); save(); render(); };
ACT['ct-add'] = () => { const name = val('ct-n').trim(); if (!name) return; S.trackersCustom.push({ id: 'ct_' + uid(), name, icon: val('ct-i') || '📈', target: num('ct-t', 0), xp: clamp(num('ct-x', 2), 0, 20), stat: val('ct-s') || 'spi', u: Date.now() }); save(); updateSheetBody(settingsBody()); render(); };
ACT['ct-del'] = (el) => { S.trackersCustom = S.trackersCustom.filter(x => x.id !== el.dataset.id); S.deleted[el.dataset.id] = Date.now(); save(); updateSheetBody(settingsBody()); render(); };
ACT['notify-on'] = async () => { const ok = await askNotify(true); toast({ text: ok ? 'Notifications on. You will get pinged for reminders.' : 'Notifications are blocked. Check your browser or phone settings for this site.', icon: ok ? '🔔' : '🔕', kind: ok ? 'good' : 'bad' }); if (ok) updateSheetBody(settingsBody()); };
ACT['copy-code'] = async () => { try { await navigator.clipboard.writeText(S.settings.sync.code); toast({ text: 'Save code copied.', icon: '📋' }); } catch (e) { const i = document.getElementById('sync-code'); i.select(); toast({ text: 'Select and copy the code.', icon: '📋' }); } };
ACT['link-device'] = () => openSheet({ title: '🔗 Link to an existing save', body: `<p class="muted">Paste the save code from your other device. This device will load that save. Anything only on this device gets merged in.</p><div class="field"><input id="link-code" type="text" placeholder="Save code" autocomplete="off" aria-label="Save code"></div>`, foot: '<button class="btn gold wide" data-act="link-go">Link</button>' });
ACT['link-go'] = async () => {
  const code = val('link-code').trim(); if (!/^[A-Za-z0-9_-]{20,64}$/.test(code)) { toast({ text: 'That does not look like a save code.', kind: 'bad' }); return; }
  if (!BACKEND.online) { toast({ text: 'No backend found. Open the app from your Cloudflare URL.', kind: 'bad' }); return; }
  S.settings.sync.code = code; S.settings.sync.on = true; S.meta.rev = 0; save(true);
  const ok = await syncPull(true); closeSheet(true);
  toast({ text: ok ? 'Linked. Your save is loaded.' : 'Could not find a save for that code. Check it and try again.', kind: ok ? 'good' : 'bad', icon: ok ? '🔗' : '⚠️' });
  render();
};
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
  if (s === 0) return `<div class="ob ob-splash"><div class="logo-mark" aria-hidden="true"><span>IRL</span></div><h1 class="ob-title">IRL Online</h1><p class="ob-sub">Your life is the game. Every real thing you do earns XP, loot and levels. Miss a day and you respawn. No shame, just the next quest.</p><button class="btn gold wide big" data-act="ob-next">Create your character</button>${BACKEND.online ? '<button class="btn ghost wide" data-act="ob-link">I already have a save code</button>' : ''}</div>`;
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
