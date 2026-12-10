/* IRL Online: game engine.
   State, persistence, scoring, rewards, rollover, projections.
   The UI listens to events emitted here (see on()/emit()). */
'use strict';

const APP_VERSION = '1.6.0';
const STORE_KEY = 'irl-online.v1';

/* ================= Utilities ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fmt = n => Math.round(n || 0).toLocaleString('en-US');
const pad2 = n => String(n).padStart(2, '0');
const clone = o => JSON.parse(JSON.stringify(o));
const sum = a => a.reduce((x, y) => x + y, 0);
const avg = a => a.length ? sum(a) / a.length : 0;
const stdev = a => { if (a.length < 2) return 0; const m = avg(a); return Math.sqrt(avg(a.map(x => (x - m) * (x - m)))); };
const pick = a => a[Math.floor(Math.random() * a.length)];
const rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
function weighted(list, wKey = 'w') {
  const total = sum(list.map(x => (Array.isArray(x) ? x[1] : x[wKey])));
  let r = Math.random() * total;
  for (const x of list) { r -= Array.isArray(x) ? x[1] : x[wKey]; if (r <= 0) return x; }
  return list[list.length - 1];
}
function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function seeded(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ================= Event bus ================= */
const BUS = {};
function on(t, f) { (BUS[t] = BUS[t] || []).push(f); }
function emit(t, p) { (BUS[t] || []).forEach(f => { try { f(p); } catch (e) { console.error('[irl]', t, e); if (window.crashLog) crashLog.report('event', e && e.message || e, e && e.stack, 'on ' + t); } }); }

/* ================= Dates (game day starts at dayStartHour) ================= */
function dateKey(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
function keyToDate(k) { const p = k.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); }
function addDays(k, n) { const d = keyToDate(k); d.setDate(d.getDate() + n); return dateKey(d); }
function weekday(k) { return keyToDate(k).getDay(); }
function daysBetween(a, b) { return Math.round((keyToDate(b) - keyToDate(a)) / 864e5); }
function weekStart(k) { const wd = (weekday(k) + 6) % 7; return addDays(k, -wd); } // Monday
function monthId(k) { return k.slice(0, 7); }
function gameDayKey(ts) { const h = (S && S.settings) ? S.settings.dayStartHour : 4; return dateKey(new Date((ts || Date.now()) - h * 3600e3)); }
function today() { return gameDayKey(Date.now()); }
function hm(s) { if (!s) return 0; const p = String(s).split(':').map(Number); return (p[0] || 0) * 60 + (p[1] || 0); }
function nowMin() { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); }
function fmtTime(s) { const m = hm(s); let h = Math.floor(m / 60), mm = m % 60; const ap = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return h + (mm ? ':' + pad2(mm) : '') + ' ' + ap; }
function fmtDur(min) { min = Math.round(min); if (min < 60) return min + ' min'; const h = Math.floor(min / 60), m = min % 60; return h + ' h' + (m ? ' ' + m + ' min' : ''); }
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function prettyDate(k, opts) {
  const d = keyToDate(k);
  if (opts === 'short') return MONTHS[d.getMonth()].slice(0, 3) + ' ' + d.getDate();
  return DAY_NAMES[d.getDay()] + ', ' + MONTHS[d.getMonth()] + ' ' + d.getDate();
}
function relDay(k) {
  const t = today(); const n = daysBetween(t, k);
  if (n === 0) return 'Today'; if (n === 1) return 'Tomorrow'; if (n === -1) return 'Yesterday';
  if (n > 1 && n < 7) return 'In ' + n + ' days'; if (n < -1 && n > -7) return -n + ' days ago';
  return prettyDate(k, 'short');
}
function ago(ts) {
  const s = (Date.now() - ts) / 1000;
  if (s < 60) return 'just now'; if (s < 3600) return Math.floor(s / 60) + ' min ago';
  if (s < 86400) return Math.floor(s / 3600) + ' h ago'; const d = Math.floor(s / 86400);
  return d === 1 ? 'yesterday' : d + ' days ago';
}

/* ================= State ================= */
let S = null;

function defaultState() {
  let tz = 'UTC'; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch (e) { /* keep UTC */ }
  return {
    v: 1, createdAt: Date.now(), updatedAt: Date.now(),
    meta: { onboarded: false, lastDay: null, pendingRecap: null, seed: Math.floor(Math.random() * 1e9), rev: 0, dirty: false, reminded: {}, version: APP_VERSION },
    profile: { name: 'Hero', avatar: '🦊', title: '', classId: 'scholar' },
    settings: {
      dayStartHour: 4, restDays: [0, 6], wake: '07:30', bed: '23:30',
      sleepTarget: 8, waterTarget: 8, stepsTarget: 8000, kcalTarget: 0, proteinTarget: 0,
      trackers: { sleep: true, water: true, steps: true, meals: true, mood: true, kcal: false, protein: false, caffeine: false, weight: false },
      streakMin: 50, sound: true, haptics: true, motion: 'auto', theme: 'twilight', frame: 'basic', notify: false, comboMin: 10,
      email: { on: false, to: '', morning: '07:30', evening: '21:00', weekly: true },
      sync: { on: false, code: '', last: 0 }, tz, laundryWash: 45, laundryDry: 60, photoSync: true,
      push: { on: false, morning: true, quests: true, streak: true, event: true, quietFrom: '22:30', quietTo: '07:00' }
    },
    hero: {
      xp: 0, gold: 0, gems: 0, sp: 0, statXP: { str: 0, vit: 0, int: 0, spi: 0, cha: 0, dis: 0 },
      rested: 0, rating: 500, streak: 0, bestStreak: 0, respawn: 0, pity: 0, combo: { n: 0, at: 0 },
      perks: {}, titles: [], themes: ['twilight'], frames: ['basic'], activePet: null, lastLevel: 1, ironwillMonth: null
    },
    counters: {
      quests: 0, dailies: 0, todos: 0, wins: 0, water: 0, steps: 0, focusMin: 0, focusRuns: 0, chests: 0, spins: 0, photos: 0,
      crits: 0, bestCombo: 0, jackpots: 0, goldEarned: 0, xpEarned: 0, rewards: 0, fullBounties: 0, interactions: 0, tools: 0,
      timeSense: 0, triaged: 0, bosses: 0, sDays: 0, splusDays: 0, earlyMornings: 0, clearedDays: 0, best10k: 0, seasonMax: 0, legendTiers: 0,
      evDraws: 0, evShiny: 0, evMissions: 0, evTiers: 0, evWeeks: 0, evBestPct: 0, scratches: 0, heartMissions: 0, heartReps: 0
    },
    tags: {},
    dailies: [], todos: [], goals: [], legendsActive: [], trophies: {}, achievements: {},
    days: {}, effects: [], inventory: {}, pets: [], eggs: [],
    people: [], notes: [], inbox: [], photos: [], loadouts: [], outfitPlan: {},
    laundry: { last: null, run: null }, schedule: [], rewards: [], trackersCustom: [],
    boss: null, season: null, focus: { active: null, log: [] }, timers: [],
    dopamine: clone(DATA.dopamineMenu), login: { last: null, idx: 0 }, deleted: {},
    events: { cur: null, deal: null, history: [], seen: {}, best: {}, lore: {}, last: null, customs: [], queued: null },
    coach: {},
    heart: { done: {}, reps: {}, aw: {} }
  };
}

const DAY_V = 1;
function newDay() {
  return {
    _f: DAY_V, done: {}, todos: [], wins: [], water: 0, waterMax: 0, steps: 0, stepsMax: 0, meals: [], kcal: 0, protein: 0, caffeine: 0, weight: null,
    sleep: null, mood: [], focus: 0, xp: 0, gold: 0, bounties: null, bountyDone: {}, rerolls: 0, spun: 0, spinsExtra: 0,
    checkin: false, restToken: false, survival: false, sealed: false, score: null, raw: null, grade: null, rating: null,
    social: 0, tools: {}, custom: {}, respawn: false, login: false, earlyBird: false, slip: false, cleanse: {}, bossDmg: 0
  };
}

function fillDefaults(target, defs) {
  for (const k in defs) {
    const d = defs[k], t = target[k];
    if (t === undefined) target[k] = clone(d);
    else if (d && typeof d === 'object' && !Array.isArray(d) && t && typeof t === 'object' && !Array.isArray(t)) fillDefaults(t, d);
  }
  return target;
}

function loadState() {
  let raw = null;
  try { raw = localStorage.getItem(STORE_KEY); } catch (e) { /* storage blocked */ }
  if (raw) {
    try { S = fillDefaults(JSON.parse(raw), defaultState()); }
    catch (e) { console.error('Corrupt save, starting fresh', e); S = defaultState(); }
  } else S = defaultState();
  S.meta.version = APP_VERSION;
  return S;
}

let _saveTimer = null;
let _wiped = false; // set when the save is being erased, so nothing writes it back before the reload
function wipeSave() { _wiped = true; clearTimeout(_saveTimer); _saveTimer = null; try { localStorage.removeItem(STORE_KEY); } catch (e) { /* ignore */ } }
function save(now) {
  if (!S || _wiped) return;
  S.updatedAt = Date.now();
  S.meta.dirty = true;
  clearTimeout(_saveTimer);
  const write = () => {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); }
    catch (e) { emit('toast', { text: 'Storage is full. Export a backup in Settings.', kind: 'bad' }); }
    emit('saved');
  };
  if (now) write(); else _saveTimer = setTimeout(write, 250);
}
function flushSave() { if (_saveTimer && !_wiped) { clearTimeout(_saveTimer); _saveTimer = null; try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } } }

/* ================= Photos (IndexedDB) ================= */
const PhotoDB = (() => {
  let dbp = null; const urls = new Map();
  function db() {
    if (dbp) return dbp;
    dbp = new Promise((res, rej) => {
      if (!('indexedDB' in window)) return rej(new Error('No IndexedDB'));
      const r = indexedDB.open('irl-photos', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('p');
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    });
    return dbp;
  }
  async function tx(mode, fn) { const d = await db(); return new Promise((res, rej) => { const t = d.transaction('p', mode); const st = t.objectStore('p'); const r = fn(st); t.oncomplete = () => res(r && r.result); t.onerror = () => rej(t.error); }); }
  return {
    put: (id, blob) => tx('readwrite', st => st.put(blob, id)),
    get: id => tx('readonly', st => st.get(id)),
    del: id => { const u = urls.get(id); if (u) { URL.revokeObjectURL(u); urls.delete(id); } return tx('readwrite', st => st.delete(id)); },
    async url(id) { if (urls.has(id)) return urls.get(id); try { const b = await this.get(id); if (!b) return null; const u = URL.createObjectURL(b); urls.set(id, u); return u; } catch (e) { return null; } }
  };
})();

async function compressImage(file, max = 1280, q = 0.82) {
  try {
    const bmp = await createImageBitmap(file);
    const sc = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const w = Math.round(bmp.width * sc), h = Math.round(bmp.height * sc);
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    c.getContext('2d').drawImage(bmp, 0, 0, w, h);
    return await new Promise(r => c.toBlob(b => r(b || file), 'image/jpeg', q));
  } catch (e) { return file; }
}
async function savePhoto(file, kind, caption) {
  const blob = await compressImage(file);
  const id = 'ph_' + uid();
  await PhotoDB.put(id, blob);
  S.photos.unshift({ id, at: Date.now(), day: today(), kind: kind || 'memory', caption: caption || '' });
  S.counters.photos++; addTag('photo', 1);
  award({ base: 8, stat: 'spi', src: 'photo', noLoot: true, noCombo: true, label: 'Photo captured' });
  save();
  return id;
}
function blobToDataURL(blob) { return new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(blob); }); }

/* ================= Derived: levels, ranks, grades ================= */
function xpNeeded(level) { return Math.round(60 * Math.pow(level, 1.4) + 40); }
function levelInfo(total) {
  let L = 1, rem = Math.max(0, total);
  while (rem >= xpNeeded(L) && L < 999) { rem -= xpNeeded(L); L++; }
  return { level: L, into: rem, need: xpNeeded(L), pct: rem / xpNeeded(L) };
}
function totalXpForLevel(L) { let t = 0; for (let i = 1; i < L; i++) t += xpNeeded(i); return t; }
function statLevel(xp) { return Math.floor(Math.sqrt((xp || 0) / 40)) + 1; }
function statInfo(xp) { const L = statLevel(xp); const lo = 40 * (L - 1) * (L - 1), hi = 40 * L * L; return { level: L, pct: (xp - lo) / (hi - lo) }; }
function rankFor(rating) {
  let r = DATA.ranks[0];
  for (const x of DATA.ranks) if (rating >= x.min) r = x;
  let div = '';
  if (r.div.length === 3) { const i = rating >= r.div[2] ? 0 : rating >= r.div[1] ? 1 : 2; div = ['I', 'II', 'III'][i]; }
  return { name: r.name, div, full: r.name + (div ? ' ' + div : ''), color: r.color, min: r.min };
}
function gradeFor(raw) { for (const g of DATA.grades) if (raw >= g.min) return g; return DATA.grades[DATA.grades.length - 1]; }
const LEVEL_TITLES = [[1, 'Novice'], [5, 'Apprentice'], [10, 'Adventurer'], [15, 'Journeyman'], [20, 'Veteran'], [30, 'Elite'], [40, 'Champion'], [50, 'Hero'], [75, 'Legend'], [100, 'Mythic']];
function autoTitle() {
  const L = levelInfo(S.hero.xp).level; let t = 'Novice';
  for (const [l, n] of LEVEL_TITLES) if (L >= l) t = n;
  const c = DATA.classes[S.profile.classId]; return t + ' ' + (c ? c.name : 'Hero');
}
function heroTitle() { return S.profile.title || autoTitle(); }
function perk(id) { return (S.hero.perks && S.hero.perks[id]) || 0; }
function themeOwned(id) { return S.hero.themes.includes(id); }

/* ================= Days ================= */
function dayRec(k) {
  const r = S.days[k];
  if (!r) return (S.days[k] = newDay());
  if (r._f !== DAY_V) { fillDefaults(r, newDay()); r._f = DAY_V; }
  return r;
}
function isRest(k) { const r = S.days[k]; if (r && r.restToken) return true; return S.settings.restDays.includes(weekday(k)); }
function isFreshStart(k) { return weekday(k) === 1 || k.endsWith('-01'); }

function scheduleQuest(e) {
  const block = hm(e.start) < 12 * 60 ? 'morning' : hm(e.start) < 17 * 60 ? 'day' : 'evening';
  return { id: 'sch_' + e.id, name: (e.kind === 'class' ? 'Attend ' : '') + e.title, icon: e.icon || ({ class: '🎓', work: '💼', gym: '🏋️', study: '📚', meal: '🍽️' }[e.kind] || '📍'), stat: e.kind === 'gym' ? 'str' : e.kind === 'meal' ? 'vit' : 'int', diff: 'medium', block, time: e.start, tags: e.kind === 'class' ? ['class', 'ontime'] : e.kind === 'gym' ? ['strength'] : ['ontime'], virtual: true, sched: e };
}
function questsForDay(k) {
  const wd = weekday(k);
  const list = S.dailies.filter(q => q.active !== false && (q.freq || 'daily') === 'daily' && (!q.days || q.days.length === 0 || q.days.includes(wd)));
  const sched = S.schedule.filter(e => e.quest && (e.days || []).includes(wd)).map(scheduleQuest);
  return list.concat(sched);
}
function weeklies() { return S.dailies.filter(q => q.active !== false && q.freq === 'weekly'); }
function weeklyCount(qid, k) {
  const ws = weekStart(k); let n = 0;
  for (let i = 0; i < 7; i++) { const d = addDays(ws, i); if (d > k) break; const r = S.days[d]; if (r && r.done[qid]) n++; }
  return n;
}
function findQuest(id) {
  return S.dailies.find(q => q.id === id) || (id.startsWith('sch_') ? (() => { const e = S.schedule.find(x => 'sch_' + x.id === id); return e ? scheduleQuest(e) : null; })() : null);
}
function scheduleFor(k) {
  const wd = weekday(k);
  return S.schedule.filter(e => (e.days || []).includes(wd)).sort((a, b) => hm(a.start) - hm(b.start));
}

/* ================= Effects (buffs & debuffs) ================= */
const EFFECTS = {
  rested:     { name: 'Well Rested', icon: '😴', kind: 'buff', xp: 0.10, desc: 'You hit your sleep target. +10% XP today.' },
  hydrated:   { name: 'Hydrated', icon: '💧', kind: 'buff', xp: 0.05, desc: 'Water goal reached. +5% XP.' },
  earlybird:  { name: 'Early Bird', icon: '🌅', kind: 'buff', xp: 0.10, desc: 'Morning routine done before 10 am. +10% XP all day.' },
  endorphins: { name: 'Endorphins', icon: '⚡', kind: 'buff', xp: 0.10, desc: 'You trained in the last 4 hours. +10% XP.' },
  hardmode:   { name: 'Hard Mode', icon: '🪫', kind: 'buff', xp: 0.25, desc: 'Low energy today, so everything counts extra. +25% XP.' },
  fresh:      { name: 'Fresh Start', icon: '🌱', kind: 'buff', xp: 0.15, desc: 'New week or new month. Clean slate. +15% XP.' },
  respawn:    { name: 'Respawn', icon: '🔄', kind: 'buff', xp: 0, desc: 'Welcome back. Double XP today and faster rating recovery for 3 days.' },
  restedxp:   { name: 'Rested XP', icon: '🛌', kind: 'buff', xp: 0, desc: 'Earned on Town Days. Doubles XP until the pool runs out.' },
  sleepdebt:  { name: 'Sleep Debt', icon: '🥱', kind: 'debuff', xp: -0.10, desc: 'Short sleep. -10% XP. Cleanse it with a 20-minute nap or 10 minutes of daylight.', cleanse: 'sleepdebt' },
  dehydrated: { name: 'Dehydrated', icon: '🏜️', kind: 'debuff', xp: -0.05, desc: 'Under 3 cups by 2 pm. -5% XP. Drink water to cleanse it.' },
  doomscroll: { name: 'Doomscroll Curse', icon: '🌀', kind: 'debuff', xp: -0.10, desc: '-10% XP. Cleanse it with one minute of box breathing or a 10-minute walk.', cleanse: 'slip' },
  potion_xp:  { name: 'XP Potion', icon: '🧪', kind: 'buff', xp: 0, desc: 'Double XP.' },
  elixir_luck:{ name: 'Luck Elixir', icon: '🍀', kind: 'buff', xp: 0, desc: '+15% crit and loot chance.' }
};
function effectActive(id) { return S.effects.some(e => e.id === id && e.until > Date.now()); }
function activeEffects() {
  const k = today(), rec = dayRec(k), now = Date.now(), list = [], st = S.settings;
  for (const e of S.effects) if (e.until > now && EFFECTS[e.id]) list.push(Object.assign({ id: e.id, until: e.until }, EFFECTS[e.id]));
  const add = id => list.push(Object.assign({ id }, EFFECTS[id]));
  const sl = rec.sleep;
  if (sl && sl.hours >= st.sleepTarget - 0.5 && sl.hours <= st.sleepTarget + 1.5) add('rested');
  else if (sl && sl.hours < st.sleepTarget - 1.5 && !rec.cleanse.sleepdebt) add('sleepdebt');
  if (st.trackers.water) {
    if (rec.water >= st.waterTarget) add('hydrated');
    else if (nowMin() >= 14 * 60 && rec.water < 3 && !isRest(k) && dateKey(new Date(S.createdAt)) !== k) add('dehydrated');
  }
  if (rec.earlyBird) add('earlybird');
  if (rec.lastTrain && now - rec.lastTrain < 4 * 3600e3) add('endorphins');
  const lm = rec.mood[rec.mood.length - 1]; if (lm && lm.energy <= 2) add('hardmode');
  if (isFreshStart(k)) add('fresh');
  if (rec.respawn) add('respawn');
  if (rec.slip && !rec.cleanse.slip) add('doomscroll');
  if (S.hero.rested > 0) add('restedxp');
  for (const e of list) {
    if (e.id === 'hardmode') e.xp = perk('hardmode') ? 0.5 : 0.25;
    if (e.kind === 'debuff' && perk('zen')) e.xp = e.xp / 2;
  }
  return list;
}
function useTimedEffect(id, minutes) {
  const ex = S.effects.find(e => e.id === id && e.until > Date.now());
  if (ex) ex.until += minutes * 60000; else S.effects.push({ id, until: Date.now() + minutes * 60000 });
  S.effects = S.effects.filter(e => e.until > Date.now() - 3600e3);
}
function cleanse(which) {
  const rec = dayRec(today()); rec.cleanse[which] = true;
  award({ base: 10, stat: 'spi', src: 'cleanse', noLoot: true, noCombo: true, label: 'Debuff cleansed' });
  emit('toast', { text: 'Debuff cleansed. Nice save.', icon: '✨', kind: 'good' });
  save();
}

/* ================= Pets ================= */
function petDef(species) { return DATA.pets.find(p => p.id === species); }
function activePet() { return S.pets.find(p => p.id === S.hero.activePet) || null; }
function petLevel(p) { return Math.floor(Math.sqrt((p.xp || 0) / 20)) + 1; }
function petBonus(type) {
  const p = activePet(); if (!p) return 0; const d = petDef(p.species); if (!d || d.bonus !== type) return 0;
  return (d.v * (1 + 0.05 * Math.min(20, petLevel(p) - 1))) / 100;
}
function feedPet(xp) { const p = activePet(); if (!p) return; const before = petLevel(p); p.xp = (p.xp || 0) + xp; if (petLevel(p) > before) emit('toast', { text: p.name + ' reached level ' + petLevel(p) + '!', icon: petDef(p.species).icon, kind: 'good' }); }
function hatchEgg(egg) {
  const r = egg.rarity;
  const pool = DATA.pets.filter(p => p.rarity === r || (r === 'uncommon' && p.rarity === 'common'));
  const sp = pick(pool.length ? pool : DATA.pets);
  const pet = { id: 'pet_' + uid(), species: sp.id, name: sp.name, xp: 0, at: Date.now() };
  S.pets.push(pet);
  if (!S.hero.activePet) S.hero.activePet = pet.id;
  emit('hatch', { pet, def: sp });
  return pet;
}
function progressEggs(n) {
  const hatched = [];
  for (const e of S.eggs) e.progress = (e.progress || 0) + n;
  S.eggs = S.eggs.filter(e => { if (e.progress >= e.need) { hatched.push(e); return false; } return true; });
  hatched.forEach(hatchEgg);
}

/* ================= Inventory & loot ================= */
function addItem(id, n = 1) {
  const it = DATA.items[id]; if (!it) return;
  if (it.egg) { for (let i = 0; i < n; i++) S.eggs.push({ id: 'egg_' + uid(), item: id, rarity: it.rarity, need: it.need, progress: 0 }); return; }
  S.inventory[id] = (S.inventory[id] || 0) + n;
}
function hasItem(id) { return (S.inventory[id] || 0) > 0; }
function takeItem(id) { if (!hasItem(id)) return false; S.inventory[id]--; if (!S.inventory[id]) delete S.inventory[id]; return true; }

function rollRarity(minIdx = 0, luck = 0) {
  const pool = DATA.rarityOrder.slice(minIdx).map(r => ({ r, w: DATA.rarity[r].w * (DATA.rarityOrder.indexOf(r) >= 2 ? 1 + luck : 1) }));
  return weighted(pool).r;
}
function grantCosmetic(rarity) {
  const opts = (DATA.cosmeticDrops[rarity] || []).filter(([kind, id]) => kind === 'frame' ? !S.hero.frames.includes(id) : !S.hero.themes.includes(id));
  if (!opts.length) { const g = { epic: 15, legendary: 40, mythic: 100 }[rarity] || 10; S.hero.gems += g; return { kind: 'gems', v: g, label: g + ' gems (duplicate)' }; }
  const [kind, id] = pick(opts);
  if (kind === 'frame') S.hero.frames.push(id); else S.hero.themes.push(id);
  return { kind, id, label: (kind === 'frame' ? DATA.frames[id].name + ' frame' : DATA.themes[id].name + ' theme') };
}
function grantLoot(entry, rarity) {
  const [kind, , arg] = entry;
  if (kind === 'gold') { const v = Array.isArray(arg) ? rint(arg[0], arg[1]) : arg; S.hero.gold += v; S.counters.goldEarned += v; return { kind, v, rarity, icon: '🪙', label: v + ' gold' }; }
  if (kind === 'gems') { const v = Array.isArray(arg) ? rint(arg[0], arg[1]) : arg; S.hero.gems += v; return { kind, v, rarity, icon: '💎', label: v + ' gems' }; }
  if (kind === 'item') { addItem(arg, 1); const it = DATA.items[arg]; return { kind, id: arg, rarity: it.rarity, icon: it.icon, label: it.name }; }
  if (kind === 'cosmetic') { const c = grantCosmetic(arg); return Object.assign({ rarity, icon: c.kind === 'frame' ? '🖼️' : c.kind === 'theme' ? '🎨' : '💎' }, c); }
  return null;
}
function rollDrop(diff) {
  const base = 0.16 + ({ trivial: 0, easy: 0.02, medium: 0.05, hard: 0.1, epic: 0.2 }[diff] || 0);
  const chance = base + 0.03 * perk('hunter') + petBonus('loot') + (effectActive('elixir_luck') ? 0.15 : 0);
  if (Math.random() > chance) return null;
  let minIdx = 0; S.hero.pity = (S.hero.pity || 0) + 1;
  if (S.hero.pity >= 20) minIdx = 2;
  const luck = (diff === 'hard' ? 0.3 : diff === 'epic' ? 0.8 : 0) + (effectActive('elixir_luck') ? 0.5 : 0);
  const rarity = rollRarity(minIdx, luck);
  if (DATA.rarityOrder.indexOf(rarity) >= 2) S.hero.pity = 0;
  return grantLoot(weighted(DATA.loot[rarity]), rarity);
}
function openChest(itemId) {
  const it = DATA.items[itemId]; if (!it || !it.chest || !takeItem(itemId)) return null;
  const r = it.rarity, ri = DATA.rarityOrder.indexOf(r), out = [];
  const rolls = { common: 1, uncommon: 2, rare: 2, epic: 3, legendary: 3, mythic: 4 }[r];
  const goldR = { common: [20, 50], uncommon: [40, 90], rare: [100, 200], epic: [150, 300], legendary: [300, 600], mythic: [600, 1000] }[r];
  const g = rint(goldR[0], goldR[1]); S.hero.gold += g; S.counters.goldEarned += g; out.push({ kind: 'gold', v: g, rarity: r, icon: '🪙', label: g + ' gold' });
  for (let i = 0; i < rolls; i++) {
    const rr = i === 0 && ri >= 2 ? r : rollRarity(Math.max(0, ri - 2));
    let entry, tries = 0;
    do { entry = weighted(DATA.loot[rr]); tries++; } while (entry[0] === 'item' && DATA.items[entry[2]] && DATA.items[entry[2]].chest && tries < 10);
    if (entry[0] === 'item' && DATA.items[entry[2]] && DATA.items[entry[2]].chest) entry = ['gold', 1, [50, 120]];
    const l = grantLoot(entry, rr); if (l) out.push(l);
  }
  const gemBonus = { epic: [5, 15], legendary: [20, 40], mythic: [50, 100] }[r];
  if (gemBonus) { const v = rint(gemBonus[0], gemBonus[1]); S.hero.gems += v; out.push({ kind: 'gems', v, rarity: r, icon: '💎', label: v + ' gems' }); }
  S.counters.chests++;
  checkAchievements(); save();
  return { rarity: r, loot: out };
}
function useItem(id) {
  const it = DATA.items[id]; if (!it || !hasItem(id)) return false;
  if (id === 'potion_xp') { takeItem(id); useTimedEffect('potion_xp', 60); emit('toast', { text: 'XP Potion active: double XP for 60 minutes.', icon: '🧪', kind: 'good' }); }
  else if (id === 'elixir_luck') { takeItem(id); useTimedEffect('elixir_luck', 60); emit('toast', { text: 'Luck Elixir active for 60 minutes.', icon: '🍀', kind: 'good' }); }
  else if (id === 'rest_token') { const rec = dayRec(today()); if (rec.restToken || isRest(today())) { emit('toast', { text: 'Today is already a Town Day.', kind: 'bad' }); return false; } takeItem(id); rec.restToken = true; emit('toast', { text: 'Today is now a Town Day. Rest up.', icon: '🏕️', kind: 'good' }); }
  else if (id === 'reroll') { takeItem(id); rerollBounties(true); }
  else if (id === 'treat') { if (!activePet()) { emit('toast', { text: 'You need an active pet first.', kind: 'bad' }); return false; } takeItem(id); feedPet(60); emit('toast', { text: activePet().name + ' loved that.', icon: '🍖', kind: 'good' }); }
  else if (id === 'spin_ticket') { takeItem(id); dayRec(today()).spinsExtra++; emit('toast', { text: 'Extra spin ready on the Today screen.', icon: '🎟️', kind: 'good' }); }
  else if (it.chest) { const res = openChest(id); if (res) emit('chest', res); return !!res; }
  else return false;
  save(); emit('change');
  return true;
}

/* ================= Tags & counters ================= */
function addTag(tag, n) { if (!tag) return; S.tags[tag] = Math.max(0, (S.tags[tag] || 0) + n); }
function tagSum(expr) { return sum(String(expr).split('|').map(t => S.tags[t] || 0)); }

/* ================= Season & boss ================= */
function ensureSeason() {
  const id = monthId(today());
  if (!S.season || S.season.id !== id) {
    S.season = { id, xp: 0, claimed: [] };
    if (perk('ironwill') && S.hero.ironwillMonth !== id) { S.hero.ironwillMonth = id; addItem('freeze', 1); }
  }
  return S.season;
}
function seasonName(id) { const m = Number((id || monthId(today())).slice(5, 7)) - 1; return 'Season of ' + DATA.seasons[m]; }
const SEASON_TIER_XP = 300, SEASON_TIERS = 30;
function seasonTier() { return Math.min(SEASON_TIERS, Math.floor(ensureSeason().xp / SEASON_TIER_XP)); }
function seasonReward(n) {
  if (n === 30) return { kind: 'item', v: 'chest_legendary', label: 'Legendary Chest + season title', title: true };
  if (n === 20) return { kind: 'item', v: 'chest_epic', label: 'Epic Chest' };
  if (n === 10) return { kind: 'item', v: 'chest_rare', label: 'Rare Chest' };
  if (n % 5 === 0) return { kind: 'gems', v: 10, label: '10 gems' };
  if (n % 3 === 0) { const rot = ['potion_xp', 'freeze', 'elixir_luck', 'treat', 'reroll', 'spin_ticket']; const id = rot[(n / 3 - 1) % rot.length]; return { kind: 'item', v: id, label: DATA.items[id].name }; }
  return { kind: 'gold', v: 40 + 5 * n, label: (40 + 5 * n) + ' gold' };
}
function claimSeason(n) {
  const s = ensureSeason();
  if (n > seasonTier() || s.claimed.includes(n)) return null;
  const r = seasonReward(n); s.claimed.push(n);
  if (r.kind === 'gold') { S.hero.gold += r.v; S.counters.goldEarned += r.v; }
  else if (r.kind === 'gems') S.hero.gems += r.v;
  else if (r.kind === 'item') addItem(r.v, 1);
  if (r.title) { const t = 'Champion of ' + DATA.seasons[Number(s.id.slice(5, 7)) - 1]; if (!S.hero.titles.includes(t)) S.hero.titles.push(t); }
  S.counters.seasonMax = Math.max(S.counters.seasonMax, n);
  checkAchievements(); save();
  return r;
}
function ensureBoss() {
  const wk = weekStart(today());
  if (!S.boss || S.boss.week !== wk) {
    const prev = [];
    for (let i = 1; i <= 2; i++) { const ws = addDays(wk, -7 * i); let x = 0; for (let d = 0; d < 7; d++) { const r = S.days[addDays(ws, d)]; if (r) x += r.xp || 0; } prev.push(x); }
    const base = Math.max(...prev);
    const hp = Math.max(900, Math.round((base > 0 ? base : 1500) * 0.85 / 50) * 50);
    const idx = hashStr(wk + S.meta.seed) % DATA.bosses.length;
    S.boss = { week: wk, id: DATA.bosses[idx].id, hp, max: hp, defeated: false };
  }
  return S.boss;
}
function bossDef() { const b = ensureBoss(); return DATA.bosses.find(x => x.id === b.id) || DATA.bosses[0]; }
function damageBoss(xp) {
  const b = ensureBoss(); if (b.defeated) return 0;
  const dmg = Math.round(xp * (1 + 0.1 * perk('slayer')));
  b.hp = Math.max(0, b.hp - dmg);
  if (b.hp <= 0) {
    b.defeated = true; S.counters.bosses++; addTag('boss', 1);
    addItem('chest_epic', 1); S.hero.gems += 20;
    emit('boss', { def: bossDef() });
  }
  return dmg;
}

/* ================= The award pipeline ================= */
function award(o) {
  const k = o.k || today(), rec = dayRec(k), isToday = k === today(), now = Date.now();
  let bonus = 0;
  if (isToday) for (const e of activeEffects()) bonus += e.xp || 0;
  bonus += Math.min(0.4, S.hero.streak * 0.02);
  if (o.stat === 'int') bonus += 0.15 * perk('scholar');
  if (o.stat === 'cha') bonus += 0.15 * perk('butterfly');
  if (o.block === 'morning') bonus += 0.15 * perk('earlybird');
  if (o.block === 'evening' || o.block === 'night') bonus += 0.15 * perk('nightwatch');
  bonus += petBonus('xp');
  let mult = Math.max(0.5, 1 + bonus);
  if (isToday && effectActive('potion_xp')) mult *= 2;
  if (rec.respawn) mult *= perk('secondwind') ? 3 : 2;
  let combo = 0;
  if (!o.noCombo && isToday) {
    const win = (S.settings.comboMin + 5 * perk('combo')) * 60000;
    S.hero.combo.n = now - S.hero.combo.at <= win ? S.hero.combo.n + 1 : 1;
    S.hero.combo.at = now; combo = S.hero.combo.n;
    S.counters.bestCombo = Math.max(S.counters.bestCombo, combo);
    mult *= Math.min(2, 1 + 0.1 * (combo - 1));
  }
  let crit = false;
  if (!o.noCrit) {
    const cc = 0.08 + 0.02 * perk('lucky') + petBonus('crit') + (effectActive('elixir_luck') ? 0.15 : 0);
    if (Math.random() < cc) { crit = true; mult *= 2; S.counters.crits++; }
  }
  let xp = Math.max(1, Math.round(o.base * mult));
  let rested = 0;
  if (S.hero.rested > 0 && !isRest(k) && o.src !== 'tracker') { rested = Math.min(S.hero.rested, xp); S.hero.rested -= rested; xp += rested; }
  const goldMult = 1 + 0.05 * perk('golden') + petBonus('gold');
  const gold = Math.max(0, Math.round(o.base * 0.5 * goldMult * (crit ? 2 : 1)));
  const stat = o.stat || 'spi';
  S.hero.xp += xp; S.hero.gold += gold; S.hero.statXP[stat] = (S.hero.statXP[stat] || 0) + xp;
  rec.xp += xp; rec.gold += gold;
  S.counters.xpEarned += xp; S.counters.goldEarned += gold;
  ensureSeason().xp += xp;
  const dmg = damageBoss(xp); rec.bossDmg = (rec.bossDmg || 0) + dmg;
  if (o.src !== 'tracker') feedPet(Math.max(1, Math.round(o.base / 4)));
  if (['daily', 'todo', 'bounty', 'win', 'focus', 'event', 'heart'].includes(o.src)) progressEggs(1);
  let drop = null;
  if (!o.noLoot) drop = rollDrop(o.diff || 'easy');
  const res = { xp, gold, crit, combo, rested, drop, dmg, stat, origin: o.origin, label: o.label, src: o.src };
  emit('award', res);
  checkLevel();
  checkAchievements();
  return res;
}
function unaward(r, k) {
  if (!r) return;
  const rec = dayRec(k || today());
  S.hero.xp = Math.max(0, S.hero.xp - (r.xp || 0));
  S.hero.gold = Math.max(0, S.hero.gold - (r.gold || 0));
  if (r.stat) S.hero.statXP[r.stat] = Math.max(0, (S.hero.statXP[r.stat] || 0) - (r.xp || 0));
  rec.xp = Math.max(0, rec.xp - (r.xp || 0)); rec.gold = Math.max(0, rec.gold - (r.gold || 0));
  if (S.season) S.season.xp = Math.max(0, S.season.xp - (r.xp || 0));
  if (S.boss && !S.boss.defeated && r.dmg) S.boss.hp = Math.min(S.boss.max, S.boss.hp + r.dmg);
  S.hero.lastLevel = Math.min(S.hero.lastLevel, levelInfo(S.hero.xp).level);
}
function checkLevel() {
  const L = levelInfo(S.hero.xp).level;
  while (S.hero.lastLevel < L) {
    S.hero.lastLevel++; S.hero.sp++;
    const g = 25 * S.hero.lastLevel; S.hero.gold += g;
    emit('levelup', { level: S.hero.lastLevel, gold: g });
  }
}

/* ================= Achievements & legends ================= */
function checkAchievements() {
  const X = { level: levelInfo(S.hero.xp).level };
  for (const a of DATA.achievements) {
    if (S.achievements[a.id]) continue;
    let ok = false; try { ok = a.test(S, X); } catch (e) { ok = false; }
    if (ok) { S.achievements[a.id] = Date.now(); S.hero.gems += a.gems; emit('achievement', a); }
  }
  checkLegends();
}
function legendProgress(l) {
  const vals = l.objectives.map(o => tagSum(o.tag));
  let tier = 0;
  for (let i = 0; i < 4; i++) if (l.objectives.every((o, j) => vals[j] >= o.t[i])) tier = i + 1;
  const next = Math.min(3, tier);
  const pct = tier >= 4 ? 1 : Math.min(...l.objectives.map((o, j) => Math.min(1, vals[j] / o.t[next])));
  return { vals, tier, pct, next };
}
function checkLegends() {
  for (const l of DATA.legends) {
    const { tier } = legendProgress(l);
    const had = S.trophies[l.id] || 0;
    if (tier > had) {
      for (let t = had + 1; t <= tier; t++) {
        const tr = DATA.tiers[t - 1];
        S.hero.gems += tr.gems; addItem(tr.chest, 1); S.counters.legendTiers++;
        const base = l.name.replace(/^The /, '');
        if (t === 3 && !S.hero.titles.includes(base)) S.hero.titles.push(base);
        if (t === 4 && !S.hero.titles.includes('Mythic ' + base)) S.hero.titles.push('Mythic ' + base);
        emit('trophy', { legend: l, tier: t });
      }
      S.trophies[l.id] = tier;
    }
  }
}
function acceptLegend(id) {
  const l = DATA.legends.find(x => x.id === id); if (!l) return;
  if (!S.legendsActive.includes(id)) S.legendsActive.push(id);
  let added = 0;
  for (const qid of l.starter) {
    if (S.dailies.some(q => q.lib === qid)) continue;
    addDailyFromLib(qid); added++;
  }
  save(); emit('change');
  return added;
}

/* ================= Quests: dailies ================= */
function addDailyFromLib(libId, extra) {
  const t = DATA.libById[libId]; if (!t) return null;
  const q = Object.assign({ id: 'q_' + uid(), lib: libId, name: t.name, icon: t.icon, stat: t.stat, diff: t.diff, block: t.block, freq: t.freq || 'daily', times: t.times || 1, days: [0, 1, 2, 3, 4, 5, 6], tags: (t.tags || []).slice(), tiny: t.tiny || '', core: !!t.core, auto: t.auto || null, effect: t.effect || null, ifThen: '', time: '', active: true, created: Date.now(), u: Date.now() }, extra || {});
  S.dailies.push(q);
  return q;
}
function applyClass(classId) {
  const c = DATA.classes[classId]; if (!c) return;
  S.profile.classId = classId;
  for (const id of c.quests) if (!S.dailies.some(q => q.lib === id)) addDailyFromLib(id);
}
function completeDaily(id, opt) {
  opt = opt || {};
  const k = opt.k || today(), rec = dayRec(k);
  const q = findQuest(id); if (!q || rec.done[id]) return null;
  const tiny = !!opt.tiny;
  const base = Math.round(DATA.diff[q.diff].xp * (tiny ? 0.5 : 1));
  const rolledBefore = rec.rolled && rec.rolled[id];
  const r = award({ base, stat: q.stat, src: 'daily', block: q.block, diff: q.diff, k, origin: opt.origin, label: q.name, noLoot: !!rolledBefore || k !== today(), noCrit: !!rolledBefore, noCombo: !!rolledBefore || k !== today() });
  rec.rolled = rec.rolled || {}; rec.rolled[id] = true;
  rec.done[id] = { at: Date.now(), tiny, xp: r.xp, gold: r.gold, stat: q.stat, dmg: r.dmg };
  S.counters.quests++; S.counters.dailies++;
  (q.tags || []).forEach(t => addTag(t, 1));
  if (['strength', 'combat', 'cardio', 'agility', 'run'].some(t => (q.tags || []).includes(t))) rec.lastTrain = Date.now();
  if (q.effect && k === today()) {
    if (q.effect.water) addWater(q.effect.water, { silent: true });
    if (q.effect.meal && !rec.meals.some(m => m.type === q.effect.meal)) logMeal({ type: q.effect.meal, silent: true });
  }
  if (q.block === 'morning' && !rec.earlyBird && k === today() && new Date().getHours() < 10) {
    const morning = questsForDay(k).filter(x => x.block === 'morning');
    if (morning.length >= 3 && morning.every(x => rec.done[x.id])) {
      rec.earlyBird = true; S.counters.earlyMornings++;
      emit('toast', { text: 'Early Bird! Morning routine cleared before 10. +10% XP all day.', icon: '🌅', kind: 'good' });
    }
  }
  if ((q.tags || []).includes('outfit')) planOutfitAuto();
  checkAchievements(); save(); emit('change', { quest: id });
  return r;
}
function uncompleteDaily(id, k) {
  k = k || today(); const rec = dayRec(k); const d = rec.done[id]; if (!d) return;
  const q = findQuest(id);
  unaward({ xp: d.xp, gold: d.gold, stat: d.stat, dmg: d.dmg }, k);
  delete rec.done[id];
  S.counters.quests = Math.max(0, S.counters.quests - 1); S.counters.dailies = Math.max(0, S.counters.dailies - 1);
  if (q) (q.tags || []).forEach(t => addTag(t, -1));
  save(); emit('change', { quest: id });
}
function planOutfitAuto() { /* placeholder for wardrobe hooks */ }

/* ================= Quests: one-off (todos) ================= */
function addTodo(t) {
  const q = Object.assign({ id: 't_' + uid(), name: 'New quest', icon: '⭐', stat: 'dis', diff: 'easy', due: '', notes: '', steps: [], dreaded: false, estimate: 0, boss: false, createdAt: Date.now(), done: false, doneAt: null, u: Date.now() }, t || {});
  S.todos.unshift(q); save(); emit('change');
  return q;
}
function completeTodo(id, origin) {
  const q = S.todos.find(x => x.id === id); if (!q || q.done) return null;
  let base = DATA.diff[q.diff].xp * (q.boss ? 2 : 1);
  if (q.dreaded) base = Math.round(base * 1.5);
  const late = q.due && q.due < today();
  const r = award({ base, stat: q.stat, src: 'todo', diff: q.boss ? 'epic' : q.diff, origin, label: q.name });
  q.done = true; q.doneAt = Date.now(); q.award = { xp: r.xp, gold: r.gold, stat: q.stat, dmg: r.dmg, k: today() }; q.u = Date.now();
  const rec = dayRec(today()); rec.todos.push(q.id);
  S.counters.quests++; S.counters.todos++;
  addTag('todo', 1); if (q.dreaded) addTag('dreaded', 1);
  (q.tags || []).forEach(t => addTag(t, 1));
  if (q.boss) { addTag('boss', 1); S.counters.bosses++; addItem('chest_epic', 1); emit('boss', { def: { name: q.name, icon: q.icon || '☠️', flavor: 'Project boss defeated.' }, project: true }); }
  if (late) emit('toast', { text: 'Late is still done. Full XP.', icon: '✅', kind: 'good' });
  checkAchievements(); save(); emit('change');
  return r;
}
function reopenTodo(id) {
  const q = S.todos.find(x => x.id === id); if (!q || !q.done) return;
  if (q.award) unaward(q.award, q.award.k);
  const rec = S.days[q.award ? q.award.k : today()]; if (rec) rec.todos = rec.todos.filter(x => x !== id);
  q.done = false; q.doneAt = null; q.award = null; q.u = Date.now();
  S.counters.quests = Math.max(0, S.counters.quests - 1); S.counters.todos = Math.max(0, S.counters.todos - 1);
  addTag('todo', -1); if (q.dreaded) addTag('dreaded', -1);
  if (q.boss) { addTag('boss', -1); S.counters.bosses = Math.max(0, S.counters.bosses - 1); }
  save(); emit('change');
}
function toggleStep(todoId, idx, origin) {
  const q = S.todos.find(x => x.id === todoId); if (!q || !q.steps[idx]) return;
  const st = q.steps[idx]; st.done = !st.done; q.u = Date.now();
  if (st.done && !st.paid) {
    st.paid = true;
    award({ base: q.boss ? 8 : 4, stat: q.stat, src: 'step', diff: 'trivial', origin, noLoot: !q.boss, label: st.t });
  }
  save(); emit('change');
}
function deleteTodo(id) { S.todos = S.todos.filter(x => x.id !== id); S.deleted[id] = Date.now(); save(); emit('change'); }

/* ================= Wins (done list) ================= */
function logWin(text, stat, diff, origin) {
  const rec = dayRec(today());
  const base = DATA.diff[diff || 'easy'].xp;
  const r = award({ base, stat: stat || 'spi', src: 'win', diff: diff || 'easy', origin, label: text });
  rec.wins.push({ id: 'w_' + uid(), text, stat: stat || 'spi', diff: diff || 'easy', at: Date.now(), xp: r.xp, kind: 'win' });
  S.counters.wins++; S.counters.quests++;
  checkAchievements(); save(); emit('change');
  return r;
}

/* ================= Bounties ================= */
function genBounties(k, salt) {
  const rnd = seeded(hashStr(k + ':' + S.meta.seed + ':' + (salt || 0)));
  const pool = DATA.bounties.slice(); const out = []; const usedStats = new Set();
  let guard = 0;
  while (out.length < 3 && pool.length && guard++ < 200) {
    const i = Math.floor(rnd() * pool.length); const b = pool[i];
    if (usedStats.has(b.stat) && guard < 100) continue;
    usedStats.add(b.stat); out.push(b.id); pool.splice(i, 1);
  }
  return out;
}
function todaysBounties() { const k = today(), rec = dayRec(k); if (!rec.bounties) rec.bounties = genBounties(k, 0); return rec.bounties.map(id => DATA.bounties.find(b => b.id === id)).filter(Boolean); }
function rerollBounties(free) {
  const k = today(), rec = dayRec(k);
  if (!free) { if (S.hero.gold < 25) { emit('toast', { text: 'Rerolling costs 25 gold.', kind: 'bad' }); return false; } S.hero.gold -= 25; }
  rec.rerolls++; const keep = rec.bounties.filter(id => rec.bountyDone[id]);
  const fresh = genBounties(k, rec.rerolls).filter(id => !keep.includes(id));
  rec.bounties = keep.concat(fresh).slice(0, 3);
  save(); emit('change'); return true;
}
function completeBounty(id, origin) {
  const rec = dayRec(today()); if (rec.bountyDone[id]) return null;
  const b = DATA.bounties.find(x => x.id === id); if (!b) return null;
  const r = award({ base: b.xp, stat: b.stat, src: 'bounty', diff: 'medium', origin, label: b.text });
  rec.bountyDone[id] = { at: Date.now(), xp: r.xp };
  (b.tags || []).forEach(t => addTag(t, 1));
  if (b.effect && b.effect.water) addWater(b.effect.water, { silent: true });
  S.counters.quests++;
  const all = (rec.bounties || []).every(x => rec.bountyDone[x]);
  if (all) { S.counters.fullBounties++; addItem('chest_uncommon', 1); emit('toast', { text: 'All 3 bounties cleared! Bounty chest added to your bag.', icon: '🎯', kind: 'good' }); }
  checkAchievements(); save(); emit('change');
  return r;
}

/* ================= Trackers ================= */
function addWater(n, opt) {
  opt = opt || {}; const rec = dayRec(today());
  const before = rec.water; rec.water = Math.max(0, rec.water + n);
  const fresh = Math.max(0, rec.water - (rec.waterMax || 0));
  rec.waterMax = Math.max(rec.waterMax || 0, rec.water);
  S.counters.water = Math.max(0, S.counters.water + (rec.water - before));
  if (fresh > 0 && !opt.silent) award({ base: 2 * fresh, stat: 'vit', src: 'tracker', noLoot: true, noCombo: true, noCrit: true, origin: opt.origin, label: 'Water' });
  if (before < S.settings.waterTarget && rec.water >= S.settings.waterTarget) emit('toast', { text: 'Water goal hit! Hydrated buff active.', icon: '💧', kind: 'good' });
  autoQuests(); save(); emit('change');
}
function setSteps(v, opt) {
  opt = opt || {}; const rec = dayRec(today()); v = Math.max(0, Math.round(v));
  const delta = v - rec.steps; rec.steps = v; S.counters.steps = Math.max(0, S.counters.steps + delta);
  const prevMax = rec.stepsMax || 0;
  const kBefore = Math.floor(prevMax / 1000), kAfter = Math.floor(v / 1000);
  if (kAfter > kBefore) award({ base: 4 * (kAfter - kBefore), stat: 'str', src: 'tracker', noLoot: true, noCombo: true, noCrit: true, origin: opt.origin, label: 'Steps' });
  if (v >= 10000 && prevMax < 10000) { S.counters.best10k++; emit('toast', { text: '10K steps! Legs of a legend.', icon: '👟', kind: 'good' }); }
  rec.stepsMax = Math.max(prevMax, v);
  autoQuests(); checkAchievements(); save(); emit('change');
}
function logMeal(m) {
  const rec = dayRec(today());
  rec.meals.push({ id: 'm_' + uid(), type: m.type || 'snack', at: Date.now(), kcal: +m.kcal || 0, protein: +m.protein || 0, photo: m.photo || null, note: m.note || '' });
  rec.kcal += +m.kcal || 0; rec.protein += +m.protein || 0;
  if (!m.silent) award({ base: 5, stat: 'vit', src: 'tracker', noLoot: true, noCombo: true, noCrit: true, origin: m.origin, label: 'Meal logged' });
  autoQuests(); save(); emit('change');
}
function removeMeal(mid) { const rec = dayRec(today()); const m = rec.meals.find(x => x.id === mid); if (!m) return; rec.meals = rec.meals.filter(x => x.id !== mid); rec.kcal = Math.max(0, rec.kcal - (m.kcal || 0)); rec.protein = Math.max(0, rec.protein - (m.protein || 0)); save(); emit('change'); }
function sleepHours(bed, wake) { let a = hm(bed), b = hm(wake); if (b <= a) b += 1440; return Math.round(((b - a) / 60) * 10) / 10; }
function logSleep(bed, wake, quality, opt) {
  const rec = dayRec(today()); const first = !rec.sleep;
  const hours = sleepHours(bed, wake);
  rec.sleep = { bed, wake, hours, quality: quality || 3 };
  if (first) {
    const inRange = hours >= S.settings.sleepTarget - 0.5 && hours <= S.settings.sleepTarget + 1.5;
    award({ base: inRange ? 20 : 8, stat: 'vit', src: 'tracker', noLoot: true, noCombo: true, noCrit: true, origin: opt && opt.origin, label: 'Sleep logged' });
  }
  autoQuests(); save(); emit('change');
}
function logMood(mood, energy, note, opt) {
  const rec = dayRec(today()); const block = nowMin() < 12 * 60 ? 'am' : nowMin() < 18 * 60 ? 'mid' : 'pm';
  const firstThisBlock = !rec.mood.some(x => x.block === block);
  rec.mood.push({ at: Date.now(), v: mood, energy, note: note || '', block });
  if (firstThisBlock) award({ base: 5, stat: 'spi', src: 'tracker', noLoot: true, noCombo: true, noCrit: true, origin: opt && opt.origin, label: 'Check-in' });
  save(); emit('change');
}
function addCustomTracker(tid, n) {
  const t = S.trackersCustom.find(x => x.id === tid); if (!t) return;
  const rec = dayRec(today()); const before = rec.custom[tid] || 0; rec.custom[tid] = Math.max(0, before + n);
  if (n > 0 && t.xp) award({ base: t.xp * n, stat: t.stat || 'spi', src: 'tracker', noLoot: true, noCombo: true, noCrit: true, label: t.name });
  if (t.target && before < t.target && rec.custom[tid] >= t.target) emit('toast', { text: t.name + ' goal reached!', icon: t.icon || '🎯', kind: 'good' });
  save(); emit('change');
}
function autoQuests() {
  const k = today(), rec = dayRec(k), st = S.settings;
  for (const q of questsForDay(k)) {
    if (!q.auto || rec.done[q.id]) continue;
    const ok = (q.auto === 'water' && rec.water >= st.waterTarget) || (q.auto === 'steps' && rec.steps >= st.stepsTarget) || (q.auto === 'protein' && st.proteinTarget > 0 && rec.protein >= st.proteinTarget);
    if (ok) { completeDaily(q.id, {}); emit('toast', { text: q.name + ' complete!', icon: q.icon, kind: 'good' }); }
  }
}

/* ================= Social ================= */
function addPerson(p) {
  const x = Object.assign({ id: 'p_' + uid(), name: 'New friend', emoji: '🙂', relation: 'Friend', cadence: 14, birthday: '', notes: '', facts: [], gifts: [], tags: [], xp: 0, log: [], createdAt: Date.now(), u: Date.now(), photo: null }, p || {});
  S.people.unshift(x); checkAchievements(); save(); emit('change');
  return x;
}
function personLevel(p) { return Math.floor(Math.sqrt((p.xp || 0) / 30)) + 1; }
function lastTalk(p) { return p.log.length ? Math.max(...p.log.map(l => l.at)) : (p.createdAt || 0); }
function bondState(p) {
  const days = (Date.now() - lastTalk(p)) / 864e5; const c = p.cadence || 14;
  if (!p.log.length) return { key: 'new', label: 'New', days };
  if (days <= c * 0.6) return { key: 'strong', label: 'Strong bond', days };
  if (days <= c) return { key: 'ok', label: 'Doing fine', days };
  if (days <= c * 2) return { key: 'fading', label: 'Fading, reach out', days };
  return { key: 'cold', label: 'Gone quiet', days };
}
function logInteraction(pid, type, note, origin) {
  const p = S.people.find(x => x.id === pid); if (!p) return;
  const it = DATA.interactionTypes[type] || DATA.interactionTypes.text;
  p.log.unshift({ id: 'i_' + uid(), at: Date.now(), type, note: note || '' }); p.xp += it.xp; p.u = Date.now();
  S.counters.interactions++; addTag('social', 1); if (type === 'help') addTag('kindness', 1);
  if (p.relation === 'Family' && type === 'call') addTag('call-family', 1);
  dayRec(today()).social++;
  const bday = p.birthday && p.birthday === today().slice(5);
  const r = award({ base: it.xp, stat: 'cha', src: 'social', diff: 'easy', origin, label: it.name + ' ' + p.name, noCombo: true });
  if (bday) emit('toast', { text: 'You reached out on their birthday. Paladin energy.', icon: '🎂', kind: 'good' });
  checkAchievements(); save(); emit('change');
  return r;
}
function peopleToReach() {
  return S.people.filter(p => { const b = bondState(p); return b.key === 'fading' || b.key === 'cold'; }).sort((a, b) => lastTalk(a) - lastTalk(b));
}
function upcomingBirthdays(days) {
  const t = today(); const out = [];
  for (const p of S.people) {
    if (!p.birthday) continue;
    for (let i = 0; i <= days; i++) { const k = addDays(t, i); if (k.slice(5) === p.birthday) { out.push({ p, k, in: i }); break; } }
  }
  return out.sort((a, b) => a.in - b.in);
}

/* ================= Focus runs ================= */
function focusElapsed(f) { if (!f) return 0; const now = f.pausedAt || Date.now(); return Math.max(0, now - f.startedAt - (f.pausedTotal || 0)); }
function startFocus(o) {
  S.focus.active = { id: 'f_' + uid(), label: o.label || 'Focus run', minutes: o.minutes || 25, questId: o.questId || null, todoId: o.todoId || null, estimate: o.estimate || 0, stat: o.stat || 'int', startedAt: Date.now(), pausedAt: null, pausedTotal: 0, buddy: !!o.buddy };
  save(); emit('change');
}
function pauseFocus() { const f = S.focus.active; if (!f) return; if (f.pausedAt) { f.pausedTotal += Date.now() - f.pausedAt; f.pausedAt = null; } else f.pausedAt = Date.now(); save(); emit('change'); }
function endFocus(opt) {
  const f = S.focus.active; if (!f) return null; opt = opt || {};
  const min = Math.round(focusElapsed(f) / 60000);
  S.focus.active = null;
  const rec = dayRec(today());
  let r = null;
  if (min >= 1) {
    const full = min >= f.minutes;
    r = award({ base: 2 * min + (full ? 10 : 0), stat: f.stat, src: 'focus', diff: min >= 45 ? 'hard' : min >= 20 ? 'medium' : 'easy', label: f.label, noLoot: min < 10 });
    rec.focus += min; S.counters.focusMin += min; S.counters.focusRuns++;
    if (min >= 10) addTag('focus', 1);
  }
  let timeSense = null;
  if (opt.finished && f.estimate > 0 && min > 0) {
    const acc = 1 - Math.abs(min - f.estimate) / f.estimate;
    timeSense = { estimate: f.estimate, actual: min, acc };
    if (acc >= 0.8) { S.counters.timeSense++; award({ base: 15, stat: 'dis', src: 'timesense', noLoot: true, noCombo: true, label: 'Time sense' }); }
  }
  S.focus.log.unshift({ at: Date.now(), min, label: f.label, planned: f.minutes, estimate: f.estimate, finished: !!opt.finished });
  S.focus.log = S.focus.log.slice(0, 200);
  if (opt.finished && f.questId) completeDaily(f.questId, {});
  if (opt.finished && f.todoId) completeTodo(f.todoId);
  checkAchievements(); save(); emit('change');
  return { min, r, timeSense };
}

/* ================= Laundry chain ================= */
const LAUNDRY_STAGES = [
  { id: 'wash', name: 'Washing', icon: '🫧', next: 'Move it to the dryer' },
  { id: 'dry', name: 'Drying', icon: '🌀', next: 'Take it out and fold it' },
  { id: 'fold', name: 'Fold and put away', icon: '👕', next: 'Done' }
];
function laundryStart() { S.laundry.run = { stage: 0, startedAt: Date.now(), endsAt: Date.now() + S.settings.laundryWash * 60000, notified: false }; save(); emit('change'); }
function laundryNext() {
  const run = S.laundry.run; if (!run) return;
  if (run.stage === 0) { run.stage = 1; run.startedAt = Date.now(); run.endsAt = Date.now() + S.settings.laundryDry * 60000; run.notified = false; award({ base: 6, stat: 'dis', src: 'laundry', noLoot: true, label: 'Moved to dryer' }); }
  else if (run.stage === 1) { run.stage = 2; run.startedAt = Date.now(); run.endsAt = null; award({ base: 6, stat: 'dis', src: 'laundry', noLoot: true, label: 'Out of the dryer' }); }
  else {
    S.laundry.run = null; S.laundry.last = today();
    const q = weeklies().find(x => x.lib === 'laundry' || (x.tags || []).includes('laundry'));
    if (q && !dayRec(today()).done[q.id]) completeDaily(q.id, {});
    else { addTag('laundry', 1); award({ base: 35, stat: 'dis', src: 'win', diff: 'hard', label: 'Laundry done' }); }
    emit('toast', { text: 'Laundry cycle complete. The Laundry Golem weeps.', icon: '🧺', kind: 'good' });
  }
  save(); emit('change');
}
function laundryCancel() { S.laundry.run = null; save(); emit('change'); }

/* ================= Scoring ================= */
function sleepScore(sl) {
  if (!sl) return 0; const t = S.settings.sleepTarget, h = sl.hours;
  if (h >= t - 0.5 && h <= t + 1.5) return 1;
  if (h < t - 0.5) return clamp(1 - (t - 0.5 - h) / 2.5, 0, 1);
  return clamp(1 - (h - t - 1.5) / 3, 0.4, 1);
}
function computeScore(k) {
  const rec = dayRec(k), st = S.settings;
  let list = questsForDay(k);
  if (rec.survival) { const core = list.filter(q => q.core); if (core.length) list = core; }
  let wSum = 0, wDone = 0; const remaining = [];
  for (const q of list) {
    const w = DATA.diff[q.diff].w; wSum += w; const d = rec.done[q.id];
    if (d) wDone += d.tiny ? w * 0.5 : w; else remaining.push({ q, w });
  }
  const R = wSum ? wDone / wSum : null;
  const parts = [];
  if (st.trackers.sleep) parts.push(sleepScore(rec.sleep));
  if (st.trackers.water) parts.push(Math.min(1, rec.water / Math.max(1, st.waterTarget)));
  if (st.trackers.steps) parts.push(Math.min(1, rec.steps / Math.max(1, st.stepsTarget)));
  if (st.trackers.meals) parts.push(rec.meals.length >= 3 ? 1 : rec.meals.length === 2 ? 0.8 : rec.meals.length === 1 ? 0.4 : 0);
  const V = parts.length ? avg(parts) : null;
  const rw = rec.survival ? 0.5 : 0.65;
  let base = R != null && V != null ? rw * R + (1 - rw) * V : (R != null ? R : (V != null ? V : 0));
  const weeklyToday = weeklies().filter(q => rec.done[q.id]).length;
  const bountiesDone = Object.keys(rec.bountyDone || {}).length;
  const bonus = Math.min(15, rec.todos.length * 3 + rec.wins.length * 2 + bountiesDone * 2 + Math.floor(rec.focus / 15) * 2 + weeklyToday * 3 + (rec.social || 0) * 2);
  const raw = Math.round(base * 100 + bonus);
  const score = Math.min(100, raw);
  const qPts = R != null ? (V != null ? rw * 100 : 100) / Math.max(1, wSum) : 0;
  return { score, raw, grade: gradeFor(raw), R, V, bonus, wSum, wDone, remaining: remaining.map(x => ({ q: x.q, pts: x.w * qPts })).sort((a, b) => b.pts - a.pts) };
}
function nextGradeHint(sc) {
  const cur = sc.raw; const nextG = DATA.grades.slice().reverse().find(g => g.min > cur);
  if (!nextG) return null;
  const need = nextG.min - cur; let acc = 0; const pickList = [];
  for (const r of sc.remaining) { if (acc >= need) break; acc += r.pts; pickList.push(r.q); }
  return { grade: nextG, need, quests: pickList, reachable: acc >= need };
}

/* ================= Seal days, rollover, streaks, rating ================= */
const RATING_ALPHA = 0.12;
function sealDay(k, quiet) {
  const rec = dayRec(k); if (rec.sealed) return rec;
  const sc = computeScore(k);
  rec.score = sc.score; rec.raw = sc.raw; rec.grade = sc.grade.g; rec.rest = isRest(k); rec.sealed = true;
  const st = S.settings;
  if (!rec.rest) {
    const alpha = S.hero.respawn > 0 ? RATING_ALPHA * 2 : RATING_ALPHA;
    S.hero.rating = Math.round((S.hero.rating + alpha * (sc.score * 10 - S.hero.rating)) * 10) / 10;
    if (S.hero.respawn > 0) S.hero.respawn--;
    if (sc.score >= st.streakMin) {
      S.hero.streak++; S.hero.bestStreak = Math.max(S.hero.bestStreak, S.hero.streak); S.counters.clearedDays++;
      if (rec.survival) addTag('survival-day', 1);
      if (rec.comebackPending) { addTag('comeback', 1); rec.comebackPending = false; }
    } else if (S.hero.streak > 0 && hasItem('freeze')) {
      takeItem('freeze'); rec.frozen = true;
      if (!quiet) emit('toast', { text: 'Streak Freeze used. Your ' + S.hero.streak + '-day streak is safe.', icon: '🧊', kind: 'good' });
    } else { if (S.hero.streak > 0) rec.streakLost = S.hero.streak; S.hero.streak = 0; }
    if (sc.raw >= 90) S.counters.sDays++;
    if (sc.raw >= 100) S.counters.splusDays++;
  } else {
    S.hero.rested = Math.min(900, (S.hero.rested || 0) + 150);
  }
  rec.rating = S.hero.rating;
  if (st.trackers.water && rec.water >= st.waterTarget) addTag('water-day', 1);
  if (st.trackers.steps && rec.steps >= st.stepsTarget) addTag('steps-day', 1);
  if (rec.sleep && sleepScore(rec.sleep) >= 1) addTag('sleep-day', 1);
  if (st.proteinTarget > 0 && rec.protein >= st.proteinTarget) addTag('protein-day', 1);
  checkAchievements();
  return rec;
}
function hasActivity(r) { return r && (Object.keys(r.done).length || r.wins.length || r.todos.length || r.water || r.steps || r.meals.length || r.sleep || r.mood.length); }

function rollover() {
  const t = today();
  if (S.meta.lastDay === t) return null;
  const last = S.meta.lastDay; const y = addDays(t, -1); let missed = 0; const events = {};
  const streakBefore = S.hero.streak; const sealed = [];
  const seal = k => { const was = S.days[k] && S.days[k].sealed; sealDay(k, true); if (!was) sealed.push(k); };
  if (S.meta.pendingRecap && S.meta.pendingRecap < y) { seal(S.meta.pendingRecap); S.meta.pendingRecap = null; }
  if (last && last < t) {
    let k = last;
    while (k < y) { const r = S.days[k]; if (!isRest(k) && !hasActivity(r)) missed++; seal(k); k = addDays(k, 1); }
    if (!S.days[y] || !S.days[y].sealed) {
      if (hasActivity(S.days[y]) || last === y) S.meta.pendingRecap = y; else { if (!isRest(y)) missed++; seal(y); }
    }
    const frozen = sealed.filter(k => S.days[k].frozen).length;
    events.frozen = frozen; events.lostStreak = streakBefore > 0 && S.hero.streak === 0 ? streakBefore : 0;
    if (frozen && S.hero.streak > 0 && missed < 2) emit('toast', { text: 'Streak Freeze used. Your ' + S.hero.streak + '-day streak is safe.', icon: '🧊', kind: 'good' });
    if (missed >= 2) {
      S.hero.respawn = 3; const rec = dayRec(t); rec.respawn = true; rec.comebackPending = true;
      events.respawn = missed;
    }
  }
  S.meta.lastDay = t;
  const rec = dayRec(t);
  todaysBounties(); ensureBoss(); ensureSeason();
  if (typeof evRoll === 'function') evRoll();
  if (!rec.login) { rec.login = true; events.login = claimLogin(); }
  S.effects = S.effects.filter(e => e.until > Date.now());
  S.hero.combo = { n: 0, at: 0 };
  save();
  return events;
}
function claimLogin() {
  const idx = S.login.idx % 7; const r = DATA.loginRewards[idx];
  if (r.kind === 'gold') { S.hero.gold += r.v; S.counters.goldEarned += r.v; }
  else if (r.kind === 'gems') S.hero.gems += r.v;
  else addItem(r.v, 1);
  S.login.idx++; S.login.last = today();
  return { day: idx + 1, reward: r };
}
function sealRecap(k) { sealDay(k); if (S.meta.pendingRecap === k) S.meta.pendingRecap = null; save(); emit('change'); }

/* ================= Spin ================= */
function spinsLeft() { const rec = dayRec(today()); return Math.max(0, 1 + (rec.spinsExtra || 0) - (rec.spun || 0)); }
function spinWheel() {
  if (spinsLeft() <= 0) return null;
  const rec = dayRec(today());
  const idx = DATA.wheel.indexOf(weighted(DATA.wheel));
  const seg = DATA.wheel[idx]; rec.spun++; S.counters.spins++;
  let res;
  if (seg.kind === 'gold') { S.hero.gold += seg.v; S.counters.goldEarned += seg.v; res = { label: seg.v + ' gold', icon: '🪙' }; }
  else if (seg.kind === 'gems') { S.hero.gems += seg.v; res = { label: seg.v + ' gems', icon: '💎' }; }
  else if (seg.kind === 'item') { addItem(seg.v, 1); res = { label: DATA.items[seg.v].name, icon: DATA.items[seg.v].icon }; }
  else { addItem(seg.v, 1); S.hero.gems += 25; S.counters.jackpots++; res = { label: 'JACKPOT: Epic Chest + 25 gems', icon: '👑', jackpot: true }; }
  checkAchievements(); save();
  return { idx, seg, res };
}

/* ================= Shop ================= */
function priceOf(it) { const p = it.price || 0; return perk('merchant') ? Math.round(p * 0.9) : p; }
function buyItem(id) {
  const it = DATA.items[id]; if (!it) return false;
  if (it.gemPrice && !it.price) { if (S.hero.gems < it.gemPrice) return 'gems'; S.hero.gems -= it.gemPrice; }
  else { const p = priceOf(it); if (S.hero.gold < p) return 'gold'; S.hero.gold -= p; }
  addItem(id, 1); save(); emit('change'); return true;
}
function buyCosmetic(kind, id) {
  const c = kind === 'theme' ? DATA.themes[id] : DATA.frames[id]; if (!c) return false;
  const owned = kind === 'theme' ? S.hero.themes : S.hero.frames; if (owned.includes(id)) return true;
  if (c.gemPrice) { if (S.hero.gems < c.gemPrice) return 'gems'; S.hero.gems -= c.gemPrice; }
  else { const p = perk('merchant') ? Math.round(c.price * 0.9) : c.price; if (S.hero.gold < p) return 'gold'; S.hero.gold -= p; }
  owned.push(id); save(); emit('change'); return true;
}
function claimReward(rid) {
  const r = S.rewards.find(x => x.id === rid); if (!r) return false;
  const cost = perk('merchant') ? Math.round(r.cost * 0.9) : r.cost;
  if (S.hero.gold < cost) return 'gold';
  S.hero.gold -= cost; S.counters.rewards++; r.claimed = (r.claimed || 0) + 1; r.u = Date.now();
  dayRec(today()).wins.push({ id: 'w_' + uid(), text: 'Claimed: ' + r.name, stat: 'spi', diff: 'trivial', at: Date.now(), xp: 0, kind: 'reward' });
  checkAchievements(); save(); emit('change'); return true;
}
function buyPerk(id) {
  const p = DATA.perks.find(x => x.id === id); if (!p) return false;
  const L = levelInfo(S.hero.xp).level, r = perk(id);
  if (r >= p.max || L < p.lvl || S.hero.sp < 1) return false;
  S.hero.perks[id] = r + 1; S.hero.sp--;
  if (id === 'ironwill') S.hero.ironwillMonth = null;
  ensureSeason(); save(); emit('change'); return true;
}

/* ================= Rating history & projections ================= */
function ratingHistory(nDays) {
  const t = today(); const out = []; let r = null;
  const firstKey = Object.keys(S.days).sort()[0] || t;
  for (let i = nDays; i >= 1; i--) {
    const k = addDays(t, -i); const rec = S.days[k];
    if (k < firstKey) continue;
    if (rec && rec.sealed && rec.rating != null) r = rec.rating;
    if (r != null) out.push({ k, r, score: rec && rec.sealed ? rec.score : null, rest: rec ? !!rec.rest : isRest(k) });
  }
  out.push({ k: t, r: S.hero.rating, score: computeScore(t).score, live: true, rest: isRest(t) });
  return out;
}
function liveRating() {
  const t = today(); if (isRest(t)) return S.hero.rating;
  const sc = computeScore(t).score; const alpha = S.hero.respawn > 0 ? RATING_ALPHA * 2 : RATING_ALPHA;
  return Math.round((S.hero.rating + alpha * (sc * 10 - S.hero.rating)) * 10) / 10;
}
function recentScores(n) {
  const t = today(); const out = [];
  for (let i = 1; i <= 120 && out.length < n; i++) { const k = addDays(t, -i); const r = S.days[k]; if (r && r.sealed && !r.rest) out.push(r.score); }
  return out;
}
function simulate(startR, scoreFn, days, respawnLeft) {
  const t = today(); const out = [{ k: t, r: startR }]; let r = startR, rl = respawnLeft || 0;
  for (let i = 1; i <= days; i++) {
    const scored = addDays(t, i - 1);
    const rest = i === 1 ? isRest(t) : S.settings.restDays.includes(weekday(scored));
    if (!rest) { const a = rl > 0 ? RATING_ALPHA * 2 : RATING_ALPHA; r = r + a * (scoreFn(i) * 10 - r); if (rl > 0) rl--; }
    out.push({ k: addDays(t, i), r: Math.round(r * 10) / 10 });
  }
  return out;
}
function projections(days) {
  days = days || 30;
  const s7 = recentScores(7), s30 = recentScores(30);
  const cur = computeScore(today()).score;
  const last7 = s7.length ? avg(s7) : Math.max(cur, 50);
  const last30 = s30.length ? avg(s30) : last7;
  const sd = stdev(s30);
  let best7 = last7;
  for (let i = 0; i + 7 <= s30.length; i++) best7 = Math.max(best7, avg(s30.slice(i, i + 7)));
  const start = S.hero.rating;
  const sc = {
    peak: clamp(Math.max(90, best7), 0, 100),
    expected: clamp(last7, 0, 100),
    realistic: clamp(0.5 * last7 + 0.5 * last30 - 0.35 * sd - 2, 0, 100),
    collapse: 0
  };
  if (sc.realistic > sc.expected) sc.realistic = sc.expected;
  const lines = {};
  for (const key in sc) lines[key] = simulate(start, () => sc[key], days, S.hero.respawn);
  const end = {}; for (const key in lines) end[key] = lines[key][lines[key].length - 1].r;
  const nowRank = rankFor(start);
  let dropDays = null;
  for (const p of lines.collapse) if (rankFor(p.r).name !== nowRank.name && p.r < start) { dropDays = daysBetween(today(), p.k); break; }
  return { start, scores: sc, lines, end, nowRank, dropDays, sample: s30.length };
}
function whatIf(score, days) { return simulate(S.hero.rating, () => score, days || 30, S.hero.respawn); }
function xpPerDay() {
  const t = today(); let x = 0, n = 0;
  for (let i = 1; i <= 14; i++) { const r = S.days[addDays(t, -i)]; if (r) { x += r.xp || 0; n++; } }
  return n ? x / n : 0;
}
function levelETA(target) {
  const need = totalXpForLevel(target) - S.hero.xp; if (need <= 0) return 0;
  const rate = xpPerDay(); if (rate <= 0) return null; return Math.ceil(need / rate);
}

/* ================= Insights ================= */
function insights() {
  const t = today(); const rows = [];
  for (let i = 1; i <= 90; i++) { const k = addDays(t, -i); const r = S.days[k]; if (r && r.sealed && !r.rest) rows.push({ k, r }); }
  const out = []; const st = S.settings;
  function cmp(name, icon, test, good, bad, unit) {
    const a = rows.filter(x => test(x)), b = rows.filter(x => !test(x));
    if (a.length < 3 || b.length < 3) return;
    const d = avg(a.map(x => x.r.score)) - avg(b.map(x => x.r.score));
    if (Math.abs(d) < 5) return;
    out.push({ icon, text: d > 0 ? good.replace('{d}', Math.round(d)) : bad.replace('{d}', Math.round(-d)), d, n: a.length + b.length });
  }
  cmp('sleep', '😴', x => x.r.sleep && x.r.sleep.hours >= st.sleepTarget - 0.5, 'On days after a full night of sleep, your score runs {d} points higher.', 'Oddly, your score runs {d} points lower after full sleep. Check your logging.');
  cmp('water', '💧', x => x.r.water >= st.waterTarget, 'Hitting your water goal lines up with a {d}-point higher score.', 'Water-goal days score {d} points lower so far.');
  cmp('steps', '👟', x => x.r.steps >= st.stepsTarget, 'Days you hit your steps score {d} points higher.', 'Step-goal days score {d} points lower so far.');
  cmp('morning', '🌅', x => x.r.earlyBird, 'When you clear your morning routine before 10, the whole day scores {d} points higher.', 'Early mornings have not translated to higher scores yet.');
  cmp('train', '🏋️', x => !!x.r.lastTrain, 'Training days score {d} points higher. Movement is a multiplier.', 'Training days score {d} points lower. You might be overloading those days.');
  cmp('focus', '🕯️', x => x.r.focus >= 25, 'Days with a 25+ minute focus run score {d} points higher.', 'Focus-run days score {d} points lower.');
  cmp('prep', '👔', x => { const prev = S.days[addDays(x.k, -1)]; return prev && Object.keys(prev.done).some(id => { const q = findQuest(id); return q && (q.tags || []).some(tg => tg === 'outfit' || tg === 'prep'); }); }, 'Prepping the night before is worth {d} points the next day.', 'Night-before prep has not moved your score yet.');
  const byWd = [0, 1, 2, 3, 4, 5, 6].map(wd => rows.filter(x => weekday(x.k) === wd).map(x => x.r.score));
  const valid = byWd.map((a, i) => ({ i, n: a.length, m: avg(a) })).filter(x => x.n >= 2);
  if (valid.length >= 3) {
    valid.sort((a, b) => b.m - a.m);
    const best = valid[0], worst = valid[valid.length - 1];
    if (best.m - worst.m >= 8) out.push({ icon: '📆', text: DAY_NAMES[best.i] + 's are your strongest day (avg ' + Math.round(best.m) + '). ' + DAY_NAMES[worst.i] + 's are the weakest (avg ' + Math.round(worst.m) + '). Plan lighter ' + DAY_NAMES[worst.i] + 's.', d: best.m - worst.m });
  }
  return out.sort((a, b) => Math.abs(b.d) - Math.abs(a.d));
}
function habitStats(days) {
  days = days || 30; const t = today();
  return S.dailies.filter(q => q.active !== false && q.freq !== 'weekly').map(q => {
    let sched = 0, done = 0;
    for (let i = 1; i <= days; i++) { const k = addDays(t, -i); const r = S.days[k]; if (!r || !r.sealed || r.rest) continue; if (q.days && q.days.length && !q.days.includes(weekday(k))) continue; if (k < dateKey(new Date(q.created || S.createdAt))) continue; sched++; if (r.done[q.id]) done++; }
    return { q, sched, done, rate: sched ? done / sched : null };
  }).filter(x => x.sched >= 3).sort((a, b) => b.rate - a.rate);
}
function records() {
  const days = Object.entries(S.days).filter(([, r]) => r.sealed);
  const best = days.reduce((m, [k, r]) => (!m || r.raw > m.r.raw) ? { k, r } : m, null);
  const bestXp = Object.entries(S.days).reduce((m, [k, r]) => (!m || r.xp > m.r.xp) ? { k, r } : m, null);
  const bestSteps = Object.entries(S.days).reduce((m, [k, r]) => (!m || r.steps > m.r.steps) ? { k, r } : m, null);
  return { best, bestXp, bestSteps };
}

/* ================= Schedule import ================= */
const DAY_WORDS = { sun: 0, sunday: 0, mon: 1, monday: 1, tue: 2, tues: 2, tuesday: 2, wed: 3, weds: 3, wednesday: 3, thu: 4, thur: 4, thurs: 4, thursday: 4, fri: 5, friday: 5, sat: 6, saturday: 6 };
function parseDays(line) {
  const set = new Set(); const tokensFound = [];
  const re = /\b(sun(?:day)?|mon(?:day)?|tue(?:s|sday)?|wed(?:s|nesday)?|thu(?:r|rs|rsday)?|fri(?:day)?|sat(?:urday)?)\b/gi;
  let m; while ((m = re.exec(line))) { set.add(DAY_WORDS[m[1].toLowerCase()]); tokensFound.push(m[0]); }
  if (!set.size) {
    const toks = line.split(/[\s,;|]+/);
    for (const tk of toks) {
      const t = tk.replace(/[/\\-]/g, '');
      if (!t || !/^(?:M|Tu|T|W|Th|R|F|Sa|S|Su|U)+$/.test(t)) continue;
      const parts = t.match(/Th|Tu|Sa|Su|M|T|W|R|F|S|U/g) || [];
      for (const p of parts) set.add({ M: 1, T: 2, Tu: 2, W: 3, Th: 4, R: 4, F: 5, Sa: 6, S: 6, Su: 0, U: 0 }[p]);
      if (parts.length) tokensFound.push(tk);
    }
  }
  if (/\b(weekdays|daily m-f|mon\s*-\s*fri)\b/i.test(line)) [1, 2, 3, 4, 5].forEach(d => set.add(d));
  return { days: Array.from(set).sort(), tokens: tokensFound };
}
function to24(h, m, ap, fallbackPm) {
  h = Number(h); m = Number(m || 0); ap = (ap || '').toLowerCase();
  if (ap.startsWith('p') && h < 12) h += 12;
  if (ap.startsWith('a') && h === 12) h = 0;
  if (!ap && fallbackPm && h < 12) h += 12;
  return pad2(h) + ':' + pad2(m);
}
function parseScheduleText(txt) {
  const out = [];
  for (let line of String(txt).split(/\r?\n/)) {
    line = line.trim(); if (!line) continue;
    const tm = line.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm|a\.m\.|p\.m\.|a|p)?\s*(?:-|–|—|to)\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm|a\.m\.|p\.m\.|a|p)?/i);
    if (!tm) continue;
    const { days, tokens } = parseDays(line);
    if (!days.length) continue;
    const a1 = (tm[3] || '').toLowerCase()[0] || '', a2 = (tm[6] || '').toLowerCase()[0] || '';
    const conv = (h, ap) => (ap === 'p' && h < 12) ? h + 12 : (ap === 'a' && h === 12) ? 0 : h;
    const sh = +tm[1], eh = +tm[4]; let s24, e24;
    if (a1 && a2) { s24 = conv(sh, a1); e24 = conv(eh, a2); }
    else if (a2) { e24 = conv(eh, a2); s24 = conv(sh, a2); if (s24 > e24) s24 = conv(sh, 'a'); }
    else if (a1) { s24 = conv(sh, a1); e24 = conv(eh, a1); if (e24 <= s24) e24 = conv(eh, a1 === 'a' ? 'p' : 'a'); }
    else { s24 = sh; e24 = eh; if (s24 >= 1 && s24 <= 6) s24 += 12; if (e24 < s24 && e24 < 12) e24 += 12; }
    const start = pad2(s24 % 24) + ':' + pad2(+(tm[2] || 0)), end = pad2(e24 % 24) + ':' + pad2(+(tm[5] || 0));
    let title = line.replace(tm[0], ' ');
    for (const t of tokens) title = title.replace(t, ' ');
    title = title.replace(/(^|\s)[/,&+|](?=\s|$)/g, ' ').replace(/\s{2,}/g, ' ').replace(/^[\s,:;|/\-–—]+|[\s,:;|/\-–—]+$/g, '').trim();
    const loc = (title.match(/\b(?:room|rm\.?|bldg\.?|building|hall)\s+[A-Za-z0-9-]+.*$/i) || [''])[0];
    if (loc) title = title.replace(loc, '').trim();
    out.push({ title: title || 'Class', days, start, end, location: loc.trim(), kind: /lab|lecture|class|cs|csci|math|bio|chem|hist|eng|\d{3,4}/i.test(title) ? 'class' : 'other' });
  }
  return out;
}
function parseICS(text) {
  const lines = String(text).replace(/\r?\n[ \t]/g, '').split(/\r?\n/);
  const out = []; let ev = null; let skipped = 0;
  const map = { SU: 0, MO: 1, TU: 2, WE: 3, TH: 4, FR: 5, SA: 6 };
  const parseDT = v => {
    const m = v.match(/(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?/); if (!m) return null;
    if (!m[4]) return null;
    const d = m[7] ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5])) : new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
    return d;
  };
  for (const ln of lines) {
    if (ln === 'BEGIN:VEVENT') ev = {};
    else if (ln === 'END:VEVENT') {
      if (ev && ev.start && ev.rrule && /FREQ=WEEKLY/.test(ev.rrule)) {
        const by = (ev.rrule.match(/BYDAY=([^;]+)/) || [])[1];
        const days = by ? by.split(',').map(x => map[x.replace(/[^A-Z]/g, '').slice(-2)]).filter(x => x != null) : [ev.start.getDay()];
        const end = ev.end || new Date(ev.start.getTime() + 3600e3);
        out.push({ title: ev.summary || 'Event', days, start: pad2(ev.start.getHours()) + ':' + pad2(ev.start.getMinutes()), end: pad2(end.getHours()) + ':' + pad2(end.getMinutes()), location: ev.location || '', kind: 'class' });
      } else skipped++;
      ev = null;
    } else if (ev) {
      const i = ln.indexOf(':'); if (i < 0) continue;
      const key = ln.slice(0, i).split(';')[0].toUpperCase(); const val = ln.slice(i + 1);
      if (key === 'SUMMARY') ev.summary = val.replace(/\\,/g, ',').replace(/\\n/g, ' ');
      else if (key === 'LOCATION') ev.location = val.replace(/\\,/g, ',');
      else if (key === 'DTSTART') ev.start = parseDT(val);
      else if (key === 'DTEND') ev.end = parseDT(val);
      else if (key === 'RRULE') ev.rrule = val;
    }
  }
  const seen = new Set();
  return { events: out.filter(e => { const key = e.title + e.days.join() + e.start; if (seen.has(key)) return false; seen.add(key); return true; }), skipped };
}

/* ================= Task shattering (offline templates) ================= */
function shatterLocal(task) {
  const t = task.toLowerCase(); const T = task.trim();
  const sets = [
    [/clean|tidy|room|mess|declutter/, ['Put on a playlist or podcast', 'Grab a trash bag and throw away obvious trash (5 min)', 'Put dirty clothes in the hamper', 'Return dishes to the kitchen', 'Clear one surface completely', 'Put 10 things back where they live', 'Quick wipe of the cleared surface']],
    [/laundry|clothes|wash/, ['Gather everything into one basket', 'Start the washer and set a phone timer', 'Move it to the dryer when the timer goes', 'Dump clean clothes on your bed so you have to deal with them', 'Fold or hang 10 items', 'Put away what you folded']],
    [/essay|paper|write|report|draft/, ['Open a blank doc and title it', 'Paste the prompt or requirements at the top', 'Brain-dump every idea as bullets (10 min, no editing)', 'Pick your main point in one sentence', 'Outline 3 to 5 sections', 'Write the ugliest possible first paragraph', 'Fill in one section at a time']],
    [/study|exam|test|quiz|midterm|final/, ['Find out exactly what the exam covers', 'List the topics on one page', 'Mark the 3 topics you know least', 'Do one 25-minute focus run on the weakest topic', 'Make 10 flashcards or practice questions', 'Quiz yourself without notes', 'Review what you missed']],
    [/email|message|reply|respond|text back/, ['Open the message', 'Write one sentence that answers the main question', 'Add a greeting and sign-off', 'Read it once, then send it', 'Archive the thread']],
    [/code|bug|program|project|app|deploy|feature/, ['Open the project and run it', 'Write down what "done" looks like in one sentence', 'Find the file you need to touch', 'Make the smallest change that moves it forward', 'Test it', 'Commit with a clear message', 'Write the next step down for later']],
    [/apply|application|job|internship|resume|cover letter/, ['Open the posting and save the link', 'Copy the key requirements into a note', 'Update one resume bullet to match', 'Write 3 sentences on why this role', 'Fill out the form fields', 'Submit and log it somewhere']],
    [/call|appointment|doctor|dentist|schedule/, ['Find the phone number or booking page', 'Write down what you need to say in 2 lines', 'Pick a time today to call', 'Make the call (it takes 3 minutes)', 'Put the appointment in your calendar']],
    [/grocer|shop|store|buy/, ['Check the fridge and pantry', 'Write a list grouped by store section', 'Grab bags and your wallet', 'Go and stick to the list', 'Put everything away when you get home']],
    [/cook|meal|dinner|lunch|food/, ['Pick something simple you already know how to make', 'Check you have the ingredients', 'Prep everything before turning on the heat', 'Cook it', 'Wash the pan while it is still warm']],
    [/tax|bill|budget|bank|money|pay/, ['Gather the logins and papers you need', 'Open the account or document', 'Write down the amount and due date', 'Pay or file one thing', 'Set a reminder for the next one']],
    [/gym|workout|exercise|run|lift/, ['Put on workout clothes (this is the hardest rep)', 'Fill your water bottle', 'Head out or start a 5-minute warm-up', 'Do the main set', 'Stretch for 2 minutes', 'Log it for XP']]
  ];
  for (const [re, steps] of sets) if (re.test(t)) return steps;
  return ['Get everything you need for "' + T + '" in one spot', 'Set a 10-minute timer', 'Do the very first tiny piece', 'Keep going until the timer ends', 'Write down the next step', 'Celebrate: you started'];
}

/* ================= Digest (for emails) ================= */
function buildDigest() {
  const t = today(); const li = levelInfo(S.hero.xp); const rk = rankFor(S.hero.rating); const pr = projections(30);
  const days = {};
  for (let i = 0; i < 8; i++) {
    const k = addDays(t, i); const rec = S.days[k];
    days[k] = {
      rest: isRest(k),
      quests: questsForDay(k).map(q => ({ n: q.name, i: q.icon, b: q.block, x: DATA.diff[q.diff].xp, d: !!(rec && rec.done[q.id]), t: q.time || '' })),
      schedule: scheduleFor(k).map(e => ({ n: e.title, s: e.start, e: e.end, l: e.location || '' })),
      todos: S.todos.filter(q => !q.done && q.due === k).map(q => ({ n: q.name, i: q.icon })),
      outfit: (S.loadouts.find(l => l.id === S.outfitPlan[k]) || {}).name || ''
    };
  }
  const sc = computeScore(t); const rec = dayRec(t);
  const week = [];
  for (let i = 6; i >= 0; i--) { const k = addDays(t, -i); const r = S.days[k]; const live = i === 0; week.push({ k, d: DAY_SHORT[weekday(k)], s: live ? sc.score : (r && r.sealed ? r.score : null), g: live ? sc.grade.g : (r && r.grade) || '', rest: r ? !!r.rest : isRest(k), xp: r ? r.xp : 0 }); }
  const wins = [];
  for (const id in rec.done) { const q = findQuest(id); if (q) wins.push(q.icon + ' ' + q.name); }
  rec.todos.forEach(id => { const q = S.todos.find(x => x.id === id); if (q) wins.push('⭐ ' + q.name); });
  rec.wins.forEach(w => wins.push('🏅 ' + w.text));
  Object.keys(rec.bountyDone).forEach(id => { const b = DATA.bounties.find(x => x.id === id); if (b) wins.push('🎯 ' + b.text); });
  const b = ensureBoss(); const bd = bossDef();
  const legends = DATA.legends.map(l => ({ l, p: legendProgress(l) })).filter(x => S.legendsActive.includes(x.l.id) || x.p.tier > 0).slice(0, 3).map(x => ({ n: x.l.name, e: x.l.emblem, tier: x.p.tier, pct: Math.round(x.p.pct * 100) }));
  return {
    v: 1, at: Date.now(), tz: S.settings.tz, name: S.profile.name, avatar: S.profile.avatar, title: heroTitle(),
    level: li.level, levelPct: Math.round(li.pct * 100), xp: S.hero.xp, gold: S.hero.gold, gems: S.hero.gems,
    rating: Math.round(S.hero.rating), rank: rk.full, rankColor: rk.color, streak: S.hero.streak, bestStreak: S.hero.bestStreak, streakMin: S.settings.streakMin,
    today: { k: t, score: sc.score, grade: sc.grade.g, gradeWord: sc.grade.word, xp: rec.xp, water: rec.water, waterT: S.settings.waterTarget, steps: rec.steps, stepsT: S.settings.stepsTarget, sleep: rec.sleep ? rec.sleep.hours : null, wins: wins.slice(0, 14), remaining: sc.remaining.slice(0, 8).map(r => ({ n: r.q.name, i: r.q.icon, p: Math.round(r.pts) })), rest: isRest(t) },
    bounties: todaysBounties().map(x => ({ n: x.text, i: x.icon, x: x.xp, d: !!rec.bountyDone[x.id] })),
    days, week, weekAvg: Math.round(avg(week.filter(w => w.s != null && !w.rest).map(w => w.s))) || 0,
    weekXp: sum(week.map(w => w.xp || 0)),
    proj: { start: Math.round(pr.start), expected: Math.round(pr.end.expected), realistic: Math.round(pr.end.realistic), peak: Math.round(pr.end.peak), collapse: Math.round(pr.end.collapse), expRank: rankFor(pr.end.expected).full, realRank: rankFor(pr.end.realistic).full, colRank: rankFor(pr.end.collapse).full, dropDays: pr.dropDays },
    boss: { n: bd.name, i: bd.icon, pct: Math.round((b.hp / b.max) * 100), defeated: b.defeated },
    legends, tip: DATA.tips[hashStr(t) % DATA.tips.length],
    season: { name: seasonName(), tier: seasonTier() },
    ev: digestEvent(),
    coach: S.coach ? S.coach[weekStart(t)] || null : null,
    url: location.origin + location.pathname
  };
}

// This week's event, for push reminders (the Worker cannot run the game, so it gets the facts it needs)
function digestEvent() {
  if (typeof evCur !== 'function' || !S.events) return null;
  const cur = evCur(); if (!cur) return null;
  const th = evTheme(cur.theme), pct = Math.round(evPct(cur)), ti = evTierIdx(pct), nx = DATA.evTiers[ti + 1];
  return { wk: cur.wk, name: th ? th.name : '', pct, next: nx ? nx.pct : 0, wild: !!(cur.wild && cur.wild[today()]), saga: cur.saga === 1 };
}

/* ================= Sync merge ================= */
function mergeState(local, remote) {
  if (!remote) return local; if (!local) return remote;
  const newer = (remote.updatedAt || 0) > (local.updatedAt || 0) ? remote : local;
  const older = newer === local ? remote : local;
  const out = clone(newer);
  out.deleted = Object.assign({}, older.deleted || {}, newer.deleted || {});
  const union = (a, b) => {
    const m = new Map(); (b || []).forEach(x => x && x.id && m.set(x.id, x));
    (a || []).forEach(x => { if (!x || !x.id) return; const o = m.get(x.id); if (!o || (x.u || 0) >= (o.u || 0)) m.set(x.id, x); });
    return Array.from(m.values()).filter(x => !out.deleted[x.id]);
  };
  for (const key of ['dailies', 'todos', 'goals', 'people', 'notes', 'inbox', 'photos', 'loadouts', 'schedule', 'rewards', 'trackersCustom', 'pets']) out[key] = union(newer[key], older[key]);
  for (const k in (older.days || {})) {
    const o = older.days[k], n = out.days[k];
    if (!n) { out.days[k] = clone(o); continue; }
    n.done = Object.assign({}, o.done, n.done);
    n.water = Math.max(n.water || 0, o.water || 0); n.steps = Math.max(n.steps || 0, o.steps || 0);
    const byId = (a, b, key) => { const m = new Map(); (b || []).concat(a || []).forEach(x => m.set(x[key], x)); return Array.from(m.values()); };
    n.meals = byId(n.meals, o.meals, 'id'); n.wins = byId(n.wins, o.wins, 'id'); n.mood = byId(n.mood, o.mood, 'at');
    n.todos = Array.from(new Set((n.todos || []).concat(o.todos || [])));
    n.bountyDone = Object.assign({}, o.bountyDone, n.bountyDone);
    if (!n.sleep && o.sleep) n.sleep = o.sleep;
  }
  for (const key in (older.counters || {})) out.counters[key] = Math.max(out.counters[key] || 0, older.counters[key] || 0);
  for (const key in (older.tags || {})) out.tags[key] = Math.max(out.tags[key] || 0, older.tags[key] || 0);
  out.achievements = Object.assign({}, older.achievements, newer.achievements);
  for (const key in (older.trophies || {})) out.trophies[key] = Math.max(out.trophies[key] || 0, older.trophies[key] || 0);
  out.hero.themes = Array.from(new Set((newer.hero.themes || []).concat(older.hero.themes || [])));
  out.hero.frames = Array.from(new Set((newer.hero.frames || []).concat(older.hero.frames || [])));
  out.hero.titles = Array.from(new Set((newer.hero.titles || []).concat(older.hero.titles || [])));
  out.hero.xp = Math.max(newer.hero.xp || 0, older.hero.xp || 0);
  if (typeof evMerge === 'function') evMerge(out, older);
  return out;
}
