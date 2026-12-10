/* IRL Online: restore points.
   - On this device: once a day, the save is copied into IndexedDB before you play (the last 7 days)
   - In the cloud: with sync on, your Worker keeps the save from before each day's first sync (10 days),
     plus up to 5 you make by hand
   Restoring keeps the current game as a restore point first, so it can always be undone. */
'use strict';

const LocalBackups = (() => {
  let dbp = null;
  function db() {
    if (dbp) return dbp;
    dbp = new Promise((res, rej) => {
      if (!('indexedDB' in window)) return rej(new Error('No IndexedDB'));
      const r = indexedDB.open('irl-backups', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('b');
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    });
    return dbp;
  }
  const tx = async (mode, fn) => { const d = await db(); return new Promise((res, rej) => { const t = d.transaction('b', mode), st = t.objectStore('b'); const r = fn(st); t.oncomplete = () => res(r && r.result); t.onerror = () => rej(t.error); }); };
  return {
    put: (id, v) => tx('readwrite', st => st.put(v, id)),
    get: id => tx('readonly', st => st.get(id)),
    del: id => tx('readwrite', st => st.delete(id)),
    keys: () => tx('readonly', st => st.getAllKeys())
  };
})();
function snapInfo() { return { at: Date.now(), xp: S.hero.xp, level: levelInfo(S.hero.xp).level, name: S.profile.name }; }
async function localSnapshot(id, kind) {
  try {
    const keys = await LocalBackups.keys();
    if (keys.includes(id)) return false;
    await LocalBackups.put(id, Object.assign(snapInfo(), { kind, state: JSON.stringify(S) }));
    const daily = keys.filter(k => /^d-/.test(k)).sort(), other = keys.filter(k => !/^d-/.test(k)).sort();
    for (const k of daily.slice(0, Math.max(0, daily.length - 6))) await LocalBackups.del(k);
    for (const k of other.slice(0, Math.max(0, other.length - 4))) await LocalBackups.del(k);
    return true;
  } catch (e) { return false; }
}
// Called on launch: one restore point per day, taken before today's play changes anything
function dailySnapshot() { if (S && S.meta.onboarded) localSnapshot('d-' + today(), 'daily'); }

async function restorePoints() {
  const out = [];
  try {
    const keys = await LocalBackups.keys();
    for (const k of keys) { const v = await LocalBackups.get(k); if (v) out.push({ where: 'device', id: k, at: v.at, xp: v.xp, kind: v.kind }); }
  } catch (e) { /* no local store */ }
  if (S.settings.sync.on && BACKEND.online) {
    try { const r = await api('/api/backups'); if (r && r.ok) r.points.forEach(p => out.push({ where: 'cloud', id: p.id, at: p.at, xp: p.xp, kind: p.kind })); } catch (e) { /* offline */ }
  }
  return out.sort((a, b) => b.at - a.at);
}
function pointLabel(p) {
  const d = new Date(p.at), when = d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' }) + ', ' + d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  const what = p.kind === 'manual' ? 'Made by you' : p.kind === 'before-restore' ? 'Before a restore' : p.where === 'cloud' ? 'Before that day\'s first sync' : 'Start of that day';
  return { when, what };
}
ACT['backups'] = async () => {
  closeSheet(true);
  openSheet({ title: '🛟 Restore points', body: '<p class="muted">Loading…</p>', foot: '<button class="btn wide" data-act="backup-now">Make a restore point now</button>' });
  const list = await restorePoints();
  updateSheetBody(`<p class="muted">Go back to an earlier save if something went wrong. Your game as it is now is kept as a restore point first, so you can undo a restore.</p>
    ${list.length ? `<ul class="bk-list">${list.map(p => { const l = pointLabel(p); return `<li><span class="bk-ic">${p.where === 'cloud' ? '☁️' : '📱'}</span><span class="bk-t"><b>${esc(l.when)}</b><small>${esc(l.what)}${p.xp != null ? ', level ' + levelInfo(p.xp).level + ', ' + fmt(p.xp) + ' XP' : ''}</small></span><button class="btn sm" data-act="backup-restore" data-where="${p.where}" data-id="${esc(p.id)}">Restore</button></li>`; }).join('')}</ul>` : '<p class="hint">No restore points yet. One is made each day you open the app.</p>'}
    <p class="hint">On this device: the last 7 days. ${S.settings.sync.on ? 'In the cloud: the last 10 days, plus 5 you make by hand.' : 'Turn on sync to keep restore points in the cloud too.'}</p>`);
};
ACT['backup-now'] = async () => {
  let ok = await localSnapshot('m-' + Date.now(), 'manual');
  if (S.settings.sync.on && BACKEND.online) { await syncPush(true); const r = await api('/api/backups', {}); ok = ok || (r && r.ok); }
  toast({ text: ok ? 'Restore point made.' : 'Could not make a restore point.', icon: '🛟', kind: ok ? 'good' : 'bad' });
  if (ok) ACT['backups']();
};
ACT['backup-restore'] = (el) => {
  const where = el.dataset.where, id = el.dataset.id;
  confirmSheet('Restore this save?', 'Your game goes back to this point. The game as it is now is saved as a restore point first, so you can switch back.', 'Restore', async () => {
    let st = null;
    try {
      if (where === 'device') { const v = await LocalBackups.get(id); st = v && JSON.parse(v.state); }
      else { const r = await api('/api/backups/' + encodeURIComponent(id)); st = r && r.ok ? r.state : null; }
    } catch (e) { st = null; }
    if (!st || st.v !== 1) { toast({ text: 'That restore point could not be read.', kind: 'bad' }); return; }
    await localSnapshot('r-' + Date.now(), 'before-restore');
    const keep = Object.assign({}, S.settings.sync);
    S = fillDefaults(st, defaultState()); S.settings.sync = keep; S.meta.onboarded = true; S.meta.lastDay = S.meta.lastDay || today();
    save(true);
    if (keep.on && BACKEND.online) await syncPush(true);
    closeSheet(true); render(); toast({ text: 'Restored. Welcome back to ' + (S.profile.name || 'your game') + '.', icon: '🛟', kind: 'good' });
  });
};
