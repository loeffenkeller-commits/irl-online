/* IRL Online: UI primitives, HUD, navigation, sheets, overlays, celebrations. */
'use strict';

const UI = { tab: 'today', sub: { quests: 'todo', hero: 'sheet', world: 'party', stats: 'all' }, openBlocks: {}, todoFilter: 'open', libQuery: '', libCat: 'all', codexQ: '', galleryKind: 'all', scoreRange: 30 };
const ACT = {};          // click actions: ACT[name](el, event)
const VIEWS = {};        // VIEWS[tab]() -> html

const ICON = {
  today: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/></svg>',
  quests: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 6h10M10 12h10M10 18h10"/><path d="M3.5 6l1.5 1.5L8 4.5M3.5 12l1.5 1.5L8 10.5M3.5 18l1.5 1.5L8 16.5"/></svg>',
  hero: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a7.5 7.5 0 0 0-7.5 7.5V15l3 3.5h9l3-3.5v-4.5A7.5 7.5 0 0 0 12 3z"/><path d="M7.5 12.5h9M12 12.5v6"/></svg>',
  world: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/></svg>',
  stats: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20v-8M10 20V5M16 20v-6M21.5 20h-19"/></svg>',
  gear: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7"/><path d="M12 1.8v3.2M12 19v3.2M1.8 12H5M19 12h3.2M4.8 4.8l2.3 2.3M16.9 16.9l2.3 2.3M4.8 19.2l2.3-2.3M16.9 7.1l2.3-2.3"/></svg>',
  plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  more: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  cam: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
  chevron: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5l12 7-12 7z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>',
  trash: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
  water: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5c3.2 4 6 7.2 6 10.5a6 6 0 0 1-12 0c0-3.3 2.8-6.5 6-10.5z"/><path d="M9.2 14.5a2.9 2.9 0 0 0 2.6 2.8"/></svg>',
  steps: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.6 3.8c1.8 0 2.7 2 2.7 4.3S9.4 12.6 7.7 12.6 5 10.5 5 8.2s.8-4.4 2.6-4.4zM5.6 15.3l4.1-.5.3 2.4a2 2 0 0 1-4 .6zM16.4 7c1.8 0 2.6 2.3 2.6 4.5s-1 4.4-2.6 4.4-2.7-2.2-2.7-4.4S14.6 7 16.4 7zM14.1 18.6l4.1-.5.2 1.6a2 2 0 0 1-4 .5z"/></svg>',
  meal: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 1.2-3 3.6-3 6.6 0 1.6.9 2.6 3 2.6V21"/></svg>',
  moon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.5 14.6A8 8 0 0 1 9.4 4.5a8 8 0 1 0 10.1 10.1z"/></svg>',
  smile: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M8.5 14.2a4.5 4.5 0 0 0 7 0M9.2 9.6h.01M14.8 9.6h.01"/></svg>',
  heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z"/></svg>',
  target: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.6"/><circle cx="12" cy="12" r=".9"/></svg>',
  calendar: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4M8 14h2M14 14h2M8 17h2"/></svg>',
  trophy: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4.6a3.2 3.2 0 0 0 3.6 4.2M16 6h3.4a3.2 3.2 0 0 1-3.6 4.2M12 13v4M8.5 20.5h7M9.5 17h5v3.5h-5z"/></svg>',
  skull: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5a7.5 7.5 0 0 0-7.5 7.5c0 2.5 1.2 4.2 3 5.3V19a1.5 1.5 0 0 0 1.5 1.5h6a1.5 1.5 0 0 0 1.5-1.5v-2.7c1.8-1.1 3-2.8 3-5.3A7.5 7.5 0 0 0 12 3.5z"/><circle cx="9" cy="11.5" r="1.7"/><circle cx="15" cy="11.5" r="1.7"/><path d="M11 15.8h2"/></svg>',
  flag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 21V4M5 4.6c4.5-2.2 7.5 2.2 14 0v9c-6.5 2.2-9.5-2.2-14 0"/></svg>',
  bulb: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.4 1.1 2.2h5c0-.8.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/></svg>',
  flame: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21c-3.9 0-6.5-2.6-6.5-6.2 0-3.5 2.6-5.4 3.7-8.8.9 1.7 1.6 2.7 3 3.4.6-2.8 1.4-4.8 1.3-6.4 3 2.4 5 6.2 5 10 0 4.6-2.7 8-6.5 8z"/></svg>',
  buoy: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.6"/><path d="M5.9 5.9l3.6 3.6M14.5 14.5l3.6 3.6M18.1 5.9l-3.6 3.6M9.5 14.5l-3.6 3.6"/></svg>',
  sunrise: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18h18M6.5 18a5.5 5.5 0 0 1 11 0M12 3.5V8M4.6 9.4l2 1.6M19.4 9.4l-2 1.6M7.5 21h9"/></svg>',
  sun: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/></svg>',
  sunset: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 17h18M6.5 17a5.5 5.5 0 0 1 11 0M12 3v5.5M9.4 6l2.6 2.6L14.6 6M5.5 20.5h13"/></svg>',
  spark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 3.5l1.8 5.2 5.2 1.8-5.2 1.8L11 17.5l-1.8-5.2L4 10.5l5.2-1.8zM18.5 15l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/></svg>',
  wheel: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="1.8"/><path d="M12 3.5v6.7M12 13.8v6.7M3.5 12h6.7M13.8 12h6.7M6 6l4.7 4.7M13.3 13.3L18 18M18 6l-4.7 4.7M10.7 13.3L6 18"/></svg>',
  seed: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21v-8M12 13c0-4.2 3-7.2 8-7.2 0 4.6-3 7.2-8 7.2zM12 15.5c0-3.2-2.2-5.7-7-5.7 0 3.6 2.5 5.7 7 5.7z"/></svg>',
  tent: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20L12 4l9 16zM12 4v16M9 20l3-5.5 3 5.5M2 20h20"/></svg>',
  info: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.2M12 7.8h.01"/></svg>',
  clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
  loop: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12a7.5 7.5 0 0 1 13-5.1L20 9.5M20 4.5v5h-5M19.5 12a7.5 7.5 0 0 1-13 5.1L4 14.5M4 19.5v-5h5"/></svg>',
  hand: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11M11 10V4a1.5 1.5 0 0 1 3 0v6M14 10V5.5a1.5 1.5 0 0 1 3 0V13c0 4.5-2.5 7.5-6.2 7.5-2.6 0-4-1.4-5.4-3.6L3.6 14a1.6 1.6 0 0 1 2.6-1.8L8 14"/></svg>',
  skip: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l9 7-9 7zM18 5v14"/></svg>',
  undo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>',
  hammer: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 6.5l3 3M12 4l6.5 6.5-2.5 2.5L9.5 6.5zM11 11l-7 7a1.4 1.4 0 0 0 2 2l7-7"/></svg>',
  pencil: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-4.5L15.5 5a2.1 2.1 0 0 1 3 3L8 18.5zM13.5 7l3 3"/></svg>',
  bell: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0"/></svg>',
  candle: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 10h6v10.5H9zM12 10V7.5"/><path d="M12 2.8c1.4 1.6 2 2.7 2 3.6a2 2 0 0 1-4 0c0-.9.6-2 2-3.6z"/></svg>'
};
/* An interface icon at text size (class "ic"). Content icons such as quest emoji stay emoji. */
function ic(name) { return (ICON[name] || '').replace('<svg ', '<svg class="ic" '); }
const BLOCK_IC = { morning: 'sunrise', day: 'sun', evening: 'sunset', night: 'moon', anytime: 'spark' };

/* ---------- drawers: collapsible sections that remember their state on this device ---------- */
const DRAWER_KEY = 'irl-drawers';
let DRAWERS = {};
try { DRAWERS = JSON.parse(localStorage.getItem(DRAWER_KEY) || '{}') || {}; } catch (e) { DRAWERS = {}; }
function drawerOpen(id, def) { return DRAWERS[id] != null ? !!DRAWERS[id] : !!def; }
/* o: { icon, color, title, sub, sum, sumOk, body, open (default), cls } */
function drawer(id, o) {
  const open = drawerOpen(id, o.open);
  return `<section class="drawer ${o.cls || ''} ${open ? 'open' : ''}" data-drawer="${id}" style="${o.color ? '--dc:' + o.color : ''}">
    <button class="drawer-h" data-act="drawer" data-id="${id}" aria-expanded="${open}" aria-controls="dr-${id}"><span class="d-ic" aria-hidden="true">${ic(o.icon)}</span><span class="d-t"><b>${o.title}</b>${o.sub ? `<small>${o.sub}</small>` : ''}</span>${o.sum != null ? `<span class="d-sum ${o.sumOk ? 'ok' : ''}">${o.sum}</span>` : ''}<span class="chev ${open ? 'open' : ''}">${ICON.chevron}</span></button>
    <div class="drawer-b" id="dr-${id}" ${open ? '' : 'hidden'}>${o.body}</div></section>`;
}
ACT['drawer'] = (el) => {
  const id = el.dataset.id, box = el.closest('.drawer'); if (!box) return;
  const open = !box.classList.contains('open');
  DRAWERS[id] = open; try { localStorage.setItem(DRAWER_KEY, JSON.stringify(DRAWERS)); } catch (e) { /* ignore */ }
  box.classList.toggle('open', open); el.setAttribute('aria-expanded', open);
  const b = box.querySelector('.drawer-b'); if (b) b.hidden = !open;
  const c = el.querySelector('.chev'); if (c) c.classList.toggle('open', open);
  if (typeof SFX !== 'undefined' && SFX.tick) SFX.tick();
};

/* ---------- small components ---------- */
function bar(pct, cls, label) { const p = clamp(pct * 100, 0, 100); return `<div class="bar ${cls || ''}" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(p)}"${label ? ` aria-label="${esc(label)}"` : ''}><i style="width:${p.toFixed(1)}%"></i></div>`; }
function statChip(st) { const s = DATA.stats[st] || DATA.stats.spi; return `<span class="stat-chip" style="--c:${s.color}">${s.short}</span>`; }
function pips(diff) { const n = (DATA.diff[diff] || DATA.diff.easy).pips; let s = '<span class="pips" title="' + DATA.diff[diff].name + '">'; for (let i = 0; i < 5; i++) s += `<i class="${i < n ? 'on' : ''}"></i>`; return s + '</span>'; }
function rarityTag(r) { return `<span class="rarity r-${r}">${DATA.rarity[r].name}</span>`; }
function empty(icon, title, text, action) { return `<div class="empty"><div class="empty-ic">${icon}</div><h3>${esc(title)}</h3><p>${esc(text)}</p>${action || ''}</div>`; }
function seg(name, items, cur) { return `<div class="seg" role="tablist">${items.map(([id, label]) => `<button role="tab" aria-selected="${id === cur}" class="${id === cur ? 'on' : ''}" data-act="sub" data-tab="${name}" data-sub="${id}">${label}</button>`).join('')}</div>`; }
function secH(title, right, sub) { return `<div class="sec-h"><div><h2>${title}</h2>${sub ? `<p class="sec-sub">${sub}</p>` : ''}</div>${right || ''}</div>`; }
function originOf(el, e) { if (e && e.clientX) return { x: e.clientX, y: e.clientY }; if (el && el.getBoundingClientRect) { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; } return { x: innerWidth / 2, y: innerHeight / 2 }; }
function portrait(size) { const L = levelInfo(S.hero.xp).level; return `<span class="portrait frame-${esc(S.settings.frame)} ${size || ''}"><span class="ava">${esc(S.profile.avatar)}</span><span class="lvl">${L}</span></span>`; }
function goldTxt(n) { return `<span class="money"><i class="coin"></i>${fmt(n)}</span>`; }
function gemTxt(n) { return `<span class="money gem"><i class="gem-ic"></i>${fmt(n)}</span>`; }
function priceTag(it) { return it.gemPrice && !it.price ? gemTxt(it.gemPrice) : goldTxt(perk('merchant') ? Math.round((it.price || 0) * 0.9) : it.price || 0); }
function photoImg(id, cls, alt) { return `<img class="${cls || ''}" data-photo="${esc(id)}" alt="${esc(alt || '')}" decoding="async">`; }
function blockForNow() { const m = nowMin(), wake = hm(S.settings.wake), bed = hm(S.settings.bed) < 6 * 60 ? hm(S.settings.bed) + 1440 : hm(S.settings.bed); const mm = m < 4 * 60 ? m + 1440 : m; if (mm < Math.max(wake + 4 * 60, 12 * 60)) return 'morning'; if (mm < 17 * 60) return 'day'; if (mm < bed - 60) return 'evening'; return 'night'; }

/* ---------- HP / energy ---------- */
function vitalsNow() {
  const k = today(), rec = dayRec(k), st = S.settings, parts = [];
  if (st.trackers.sleep) parts.push(rec.sleep ? sleepScore(rec.sleep) : 0.5);
  if (st.trackers.water) parts.push(Math.min(1, rec.water / Math.max(1, st.waterTarget)));
  if (st.trackers.meals) parts.push(Math.min(1, rec.meals.length / 3));
  const core = questsForDay(k).filter(q => q.core);
  const coreDone = core.length ? core.filter(q => rec.done[q.id]).length / core.length : 1;
  const hp = Math.round(100 * (parts.length ? 0.6 * avg(parts) + 0.4 * coreDone : coreDone));
  const lm = rec.mood[rec.mood.length - 1];
  return { hp: clamp(hp, 1, 100), energy: lm ? lm.energy : null, mood: lm ? lm.v : null };
}

/* ---------- HUD & dock ---------- */
function renderHUD() {
  const el = document.getElementById('hud'); if (!el) return;
  const v = vitalsNow(); const eff = activeEffects();
  const hpCls = v.hp < 30 ? 'low' : v.hp < 60 ? 'mid' : '';
  const pet = activePet();
  el.innerHTML = `
    <div class="hud-main">
      <button class="unit" data-act="go" data-tab="hero" data-sub="sheet" aria-label="Open character sheet">${portrait()}</button>
      <div class="unit-col">
        <div class="unit-name"><b class="uname">${esc(S.profile.name)}</b><span class="utitle">${esc(heroTitle())}</span></div>
        <div class="meters">
          <button class="meter hp ${hpCls}" data-act="hp-info" aria-label="Health ${v.hp} of 100"><span class="m-lab">HP</span><span class="m-track"><i style="width:${v.hp}%"></i></span><b>${v.hp}</b></button>
          <button class="meter mp" data-act="checkin" aria-label="Energy ${v.energy == null ? 'not logged' : v.energy + ' of 5'}"><span class="m-lab">EN</span><span class="m-track"><i style="width:${v.energy == null ? 0 : v.energy * 20}%"></i></span><b>${v.energy == null ? '?' : v.energy}</b></button>
        </div>
      </div>
      <div class="hud-cur">
        <button class="cur" id="gold-counter" data-act="go" data-tab="hero" data-sub="shop" aria-label="${fmt(S.hero.gold)} gold, open shop"><i class="coin"></i>${fmt(S.hero.gold)}</button>
        <button class="streak-pill ${S.hero.streak ? 'lit' : ''}" data-act="streak-info" aria-label="Streak ${S.hero.streak} days">${ic('flame')}${S.hero.streak}</button>
      </div>
      <button class="icon-btn" data-act="settings" aria-label="Settings">${ICON.gear}</button>
    </div>
    ${eff.length || pet ? `<div class="hud-sub">
      ${eff.map(e => `<button class="buff ${e.kind}" data-act="effect-info" data-id="${e.id}" aria-label="${esc(e.name)}">${e.icon}${e.until ? `<small>${Math.max(1, Math.round((e.until - Date.now()) / 60000))}m</small>` : ''}</button>`).join('')}
      ${pet ? `<span class="pet-follow" title="${esc(pet.name)}">${petDef(pet.species).icon}</span>` : ''}
    </div>` : ''}`;
}
function renderDock() {
  const li = levelInfo(S.hero.xp);
  const restedPct = clamp(S.hero.rested / li.need, 0, 1 - li.pct);
  const xp = document.getElementById('xpbar');
  if (xp) xp.innerHTML = `<button class="xp-btn" data-act="xp-info" aria-label="Level ${li.level}, ${fmt(li.into)} of ${fmt(li.need)} XP">
      <span class="xp-lv">LV ${li.level}</span>
      <span class="xp-track"><i class="xp-fill" style="width:${(li.pct * 100).toFixed(2)}%"></i>${restedPct > 0 ? `<i class="xp-rested" style="left:${(li.pct * 100).toFixed(2)}%;width:${(restedPct * 100).toFixed(2)}%"></i>` : ''}<span class="xp-ticks"></span></span>
      <span class="xp-num">${fmt(li.into)}<small>/${fmt(li.need)}</small></span></button>`;
  const tabs = document.getElementById('tabs');
  if (tabs) tabs.innerHTML = [['today', 'Today'], ['quests', 'Quests'], ['hero', 'Hero'], ['world', 'World'], ['stats', 'Stats']].map(([id, label]) => { const on = UI.tab === id || (id === 'today' && (UI.tab === 'event' || UI.tab === 'heart')); return `<button class="${on ? 'on' : ''}" data-act="go" data-tab="${id}" aria-current="${on ? 'page' : 'false'}">${ICON[id]}<span>${label}</span>${id === 'hero' && (S.hero.sp > 0 || seasonClaimable() > 0) ? '<i class="dot"></i>' : ''}${id === 'today' && S.events && !S.events.cur && UI.tab !== 'event' ? '<i class="dot"></i>' : ''}</button>`; }).join('');
}
function seasonClaimable() { const s = ensureSeason(); let n = 0; for (let i = 1; i <= seasonTier(); i++) if (!s.claimed.includes(i)) n++; return n; }

/* ---------- render scheduling ---------- */
let _rq = false, _lastTab = null;
function render() { if (_rq) return; _rq = true; requestAnimationFrame(() => { _rq = false; renderNow(); }); }
function renderNow() {
  if (!S) return;
  document.documentElement.dataset.theme = S.settings.theme || 'twilight';
  renderHUD(); renderDock();
  const main = document.getElementById('main'); if (!main) return;
  const fn = VIEWS[UI.tab] || VIEWS.today;
  let html = '';
  try { html = fn(); } catch (e) { console.error(e); if (window.crashLog) crashLog.report('screen', e && e.message || e, e && e.stack, 'screen ' + UI.tab); html = `<div class="view">${empty('🐛', 'This screen hit a bug', String(e && e.message || e), '<button class="btn" data-act="go" data-tab="today">Back to Today</button>')}</div>`; }
  main.innerHTML = html;
  document.body.dataset.view = UI.tab;
  if (_lastTab !== UI.tab) { _lastTab = UI.tab; }
  hydrate(main);
}
function hydrate(root) {
  root.querySelectorAll('img[data-photo]').forEach(async img => {
    let u = await PhotoDB.url(img.dataset.photo);
    if (!u && typeof fetchRemotePhoto === 'function') { img.classList.add('loading'); u = await fetchRemotePhoto(img.dataset.photo); img.classList.remove('loading'); }
    if (u) img.src = u; else img.classList.add('missing');
  });
  if (typeof hydrateEvents === 'function') hydrateEvents(root);
}
function go(tab, sub) {
  const changed = UI.tab !== tab || (sub && UI.sub[tab] !== sub);
  if (sub) UI.sub[tab] = sub;
  const tabChanged = UI.tab !== tab; UI.tab = tab;
  try { sessionStorage.setItem('irl.tab', tab); } catch (e) { /* ignore */ }
  const swap = () => { renderNow(); if (tabChanged) window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' }); };
  // Slide between screens where the browser supports it (Safari 18+, Chrome); instant otherwise or with reduced motion.
  if (changed && document.startViewTransition && typeof motionOK === 'function' && motionOK() && !SHEETS.length && !document.hidden && !document.querySelector('.ovl')) {
    try {
      const vt = document.startViewTransition(swap);
      // A slow device can time the animation out; the screen still switches, so the error is not worth reporting
      const quiet = () => {}; vt.ready.catch(quiet); vt.finished.catch(quiet); if (vt.updateCallbackDone) vt.updateCallbackDone.catch(quiet);
      return;
    } catch (e) { /* fall through */ }
  }
  swap();
}

/* ---------- Sheets (bottom sheets / dialogs) ---------- */
const SHEETS = [];
function openSheet(o) {
  const root = document.getElementById('sheet-root');
  const wrap = document.createElement('div'); wrap.className = 'sheet-wrap' + (o.full ? ' full' : '');
  wrap.innerHTML = `<div class="sheet-bg" data-act="sheet-close"></div><section class="sheet ${o.cls || ''}" role="dialog" aria-modal="true" aria-label="${esc(o.title || 'Panel')}">
    <header class="sheet-h"><span class="grab" aria-hidden="true"></span>${o.title ? `<h2>${o.title}</h2>` : '<span></span>'}<button class="icon-btn" data-act="sheet-close" aria-label="Close">${ICON.close}</button></header>
    <div class="sheet-body">${o.body || ''}</div>${o.foot ? `<footer class="sheet-foot">${o.foot}</footer>` : ''}</section>`;
  root.appendChild(wrap);
  SHEETS.push({ wrap, o });
  document.body.classList.add('locked');
  requestAnimationFrame(() => wrap.classList.add('in'));
  hydrate(wrap);
  if (o.mount) o.mount(wrap.querySelector('.sheet'));
  const first = wrap.querySelector('[autofocus]'); if (first && innerWidth > 700) setTimeout(() => first.focus(), 60);
  return wrap.querySelector('.sheet');
}
function closeSheet(all) {
  const top = SHEETS.pop(); if (!top) return;
  top.wrap.classList.remove('in'); top.wrap.classList.add('out');
  setTimeout(() => top.wrap.remove(), 220);
  if (top.o.onClose) try { top.o.onClose(); } catch (e) { console.error(e); }
  if (all) while (SHEETS.length) { const t = SHEETS.pop(); t.wrap.remove(); }
  if (!SHEETS.length && !document.querySelector('.ovl')) document.body.classList.remove('locked');
}
function updateSheetBody(html) { const top = SHEETS[SHEETS.length - 1]; if (!top) return; const b = top.wrap.querySelector('.sheet-body'); b.innerHTML = html; hydrate(b); if (top.o.mount) top.o.mount(top.wrap.querySelector('.sheet')); }
function confirmSheet(title, text, yesLabel, onYes, danger) {
  openSheet({ title: esc(title), body: `<p class="lead">${esc(text)}</p>`, foot: `<button class="btn ghost" data-act="sheet-close">Cancel</button><button class="btn ${danger ? 'danger' : 'gold'}" id="confirm-yes">${esc(yesLabel)}</button>`, mount: sh => { sh.querySelector('#confirm-yes').onclick = () => { closeSheet(); onYes(); }; } });
}
function val(id) { const el = document.getElementById(id); return el ? el.value : ''; }
function num(id, d) { const v = parseFloat(val(id)); return isNaN(v) ? (d || 0) : v; }

/* ---------- Overlays (celebrations, one at a time) ---------- */
const OVQ = []; let ovActive = false;
function celebrate(fn) { OVQ.push(fn); if (!ovActive) nextOverlay(); }
function nextOverlay() { const fn = OVQ.shift(); if (!fn) { ovActive = false; return; } ovActive = true; fn(); }
function showOverlay(html, opt) {
  opt = opt || {};
  const root = document.getElementById('overlay-root');
  const el = document.createElement('div'); el.className = 'ovl ' + (opt.cls || '');
  el.innerHTML = `<div class="ovl-card">${html}</div>`;
  root.appendChild(el); document.body.classList.add('locked');
  requestAnimationFrame(() => el.classList.add('in'));
  const close = () => { if (el.dataset.closing) return; el.dataset.closing = '1'; el.classList.remove('in'); setTimeout(() => { el.remove(); if (!document.querySelector('.ovl') && !SHEETS.length) document.body.classList.remove('locked'); if (opt.onClose) opt.onClose(); if (!opt.noQueue) nextOverlay(); }, 220); };
  el.addEventListener('click', e => { if (e.target === el && opt.dismiss !== false) close(); const b = e.target.closest('[data-ovl-close]'); if (b) close(); });
  if (opt.mount) opt.mount(el, close);
  return { el, close };
}

/* ---------- Award feedback ---------- */
function onAward(r) {
  const o = r.origin || { x: innerWidth / 2, y: innerHeight * 0.45 };
  if (r.src === 'tracker' && r.xp <= 4) { floatText(o.x, o.y - 10, '+' + r.xp + ' XP', 'xp small'); renderSoon(); return; }
  floatText(o.x, o.y - 10, '+' + r.xp + ' XP', 'xp' + (r.crit ? ' crit' : ''));
  if (r.crit) { setTimeout(() => floatText(o.x, o.y - 40, 'Critical!', 'crit-word'), 90); SFX.crit(); buzz([20, 40, 30]); FX.burst(o.x, o.y, '#FFC94A', 22); }
  else { SFX.check(r.combo || 1); buzz(12); FX.burst(o.x, o.y, null, 10); }
  if (r.combo >= 2) setTimeout(() => floatText(o.x + 40, o.y - 4, 'Combo ×' + r.combo, 'combo'), 150);
  if (r.rested) setTimeout(() => floatText(o.x - 40, o.y + 10, 'Rested +' + r.rested, 'rested'), 220);
  if (r.gold) FX.coins(o.x, o.y, document.getElementById('gold-counter'), Math.ceil(r.gold / 6), () => renderHUD());
  if (r.drop) {
    setTimeout(() => {
      const d = r.drop; const big = DATA.rarityOrder.indexOf(d.rarity) >= 2;
      toast({ text: 'Loot: ' + d.label, icon: d.icon, rarity: d.rarity, kind: 'loot', ms: big ? 4500 : 3000, action: d.kind === 'item' && DATA.items[d.id] && (DATA.items[d.id].chest || DATA.items[d.id].use) ? { label: DATA.items[d.id].chest ? 'Open' : 'Use', fn: () => useItem(d.id) } : null });
      if (big) { SFX.rare(); FX.burst(innerWidth / 2, 60, DATA.rarity[d.rarity].color, 26); }
    }, 350);
  }
  renderSoon();
}
let _soon = 0; function renderSoon() { clearTimeout(_soon); _soon = setTimeout(render, 30); }

let _lvlPending = null;
function onLevelUp(p) {
  if (_lvlPending) { _lvlPending.level = Math.max(_lvlPending.level, p.level); _lvlPending.gold += p.gold; _lvlPending.count++; return; }
  _lvlPending = { level: p.level, gold: p.gold, count: 1 };
  celebrate(() => {
    const q = _lvlPending; _lvlPending = null;
    SFX.level(); buzz([30, 60, 30, 60, 80]); FX.confetti(null, null, 140);
    const title = autoTitle();
    showOverlay(`<div class="lvlup"><p class="kicker">Level up${q.count > 1 ? ' ×' + q.count : ''}</p><div class="lvl-big">${q.level}</div><p class="lvl-title">${esc(title)}</p>
      <ul class="reward-list"><li><span>🌟</span>+${q.count} skill point${q.count > 1 ? 's' : ''}</li><li><span>🪙</span>+${fmt(q.gold)} gold</li></ul>
      <button class="btn gold wide" data-ovl-close>Keep going</button>${S.hero.sp > 0 ? `<button class="btn ghost wide" data-ovl-close data-act="go" data-tab="hero" data-sub="perks">Spend skill point${S.hero.sp > 1 ? 's' : ''}</button>` : ''}</div>`, { cls: 'ovl-level' });
  });
}
function onAchievement(a) {
  SFX.achieve(); buzz([15, 30, 15]);
  toast({ text: 'Achievement: ' + a.name + ' (+' + a.gems + ' gems)', icon: a.icon, kind: 'ach', ms: 4200 });
}
function onTrophy(p) {
  celebrate(() => {
    const tr = DATA.tiers[p.tier - 1];
    SFX.level(); FX.confetti(null, null, 160, [tr.color, p.legend.color, '#FFFFFF']);
    showOverlay(`<div class="trophy-ovl">${medal(p.legend, p.tier, 132)}<p class="kicker">${tr.name} trophy</p><h2>${esc(p.legend.name)}</h2>
      <ul class="reward-list"><li><span>💎</span>+${tr.gems} gems</li><li><span>🎁</span>${DATA.items[tr.chest].name}</li>${p.tier >= 3 ? `<li><span>🏷️</span>New title: ${esc((p.tier === 4 ? 'Mythic ' : '') + p.legend.name.replace(/^The /, ''))}</li>` : ''}</ul>
      <button class="btn gold wide" data-ovl-close>Claim</button></div>`, { cls: 'ovl-trophy' });
  });
}
function onHatch(p) {
  celebrate(() => {
    SFX.rare(); FX.confetti(null, null, 80);
    showOverlay(`<div class="hatch"><div class="egg-crack">🥚</div><div class="pet-big">${p.def.icon}</div><p class="kicker">Your egg hatched</p><h2>${esc(p.def.name)}</h2>${rarityTag(p.def.rarity)}
      <p class="muted">+${p.def.v}% ${DATA.petBonusName[p.def.bonus]} while active. Pets grow stronger as you complete quests.</p>
      <button class="btn gold wide" data-ovl-close data-act="pet-active" data-id="${p.pet.id}">Make active</button><button class="btn ghost wide" data-ovl-close>Nice</button></div>`);
  });
}
function onBoss(p) {
  celebrate(() => {
    SFX.boss(); buzz([50, 50, 50, 50, 120]); FX.confetti(null, null, 160, ['#FF5C7A', '#FFC94A', '#FFFFFF']);
    showOverlay(`<div class="boss-down"><div class="boss-big">${p.def.icon}</div><p class="kicker">${p.project ? 'Project boss defeated' : 'Weekly boss defeated'}</p><h2>${esc(p.def.name)}</h2>
      <ul class="reward-list"><li><span>🎁</span>Epic Chest</li>${p.project ? '' : '<li><span>💎</span>+20 gems</li>'}</ul><button class="btn gold wide" data-ovl-close>Victory</button></div>`, { cls: 'ovl-boss' });
  });
}
function onChest(res) {
  celebrate(() => {
    SFX.chest(); buzz([10, 30, 10, 30, 60]);
    const col = DATA.rarity[res.rarity].color;
    showOverlay(`<div class="chest-ovl r-${res.rarity}"><div class="chest-big shake">🎁</div><p class="kicker">${DATA.rarity[res.rarity].name} chest</p>
      <ul class="loot-list">${res.loot.map((l, i) => `<li class="r-${l.rarity}" style="animation-delay:${0.5 + i * 0.22}s"><span>${l.icon}</span><b>${esc(l.label)}</b>${rarityTag(l.rarity)}</li>`).join('')}</ul>
      <button class="btn gold wide" data-ovl-close>Collect</button></div>`, { cls: 'ovl-chest', mount: () => { setTimeout(() => FX.burst(innerWidth / 2, innerHeight * 0.32, col, 30), 450); if (DATA.rarityOrder.indexOf(res.rarity) >= 3) setTimeout(() => FX.confetti(null, innerHeight * 0.3, 100, [col, '#FFC94A', '#FFFFFF']), 500); } });
  });
}
function medal(legend, tier, size) {
  size = size || 96; const tr = tier ? DATA.tiers[tier - 1] : null;
  return `<span class="medal ${tier ? 't' + tier : 'locked'}" style="--lc:${legend.color};--tc:${tr ? tr.color : 'var(--line)'};--ms:${size}px"><span class="medal-em">${legend.emblem}</span></span>`;
}
