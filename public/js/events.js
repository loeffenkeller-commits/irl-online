/* IRL Online: weekly events engine and the Heart path.
   A week runs Monday to Sunday. You draw one of three face-down cards; each card has an edition
   (Standard, Foil, Prismatic, Mythic) that multiplies XP and gems. Missions add percentage points:
   100% clears the week, tiers continue to 1000% (Mythic), and there is more than that on offer. */
'use strict';

/* ================= Lookups ================= */
// Built-in weeks, plus custom weeks the AI game master made (kept in the save, see gm.js)
function evTheme(id) { return DATA.events.find(t => t.id === id) || ((S && S.events && S.events.customs) || []).find(t => t.id === id) || null; }
const _evCache = new WeakMap(); // derived mission lists, kept out of the save
function evMissions(th) {
  let c = _evCache.get(th); if (!c) _evCache.set(th, c = {});
  if (!c.m) c.m = th.missions.map((m, i) => ({ id: th.id + '.' + i, r: m[0], t: m[1], d: m[2], n: m[3] || 1 }));
  return c.m;
}
function evWilds(th) {
  let c = _evCache.get(th); if (!c) _evCache.set(th, c = {});
  if (!c.w) c.w = th.wild.map((m, i) => ({ id: th.id + '.w' + i, r: m[0], t: m[1], d: m[2], n: 1, wild: true }));
  return c.w;
}
function evLoreMission(th) { return { id: th.id + '.lore', r: 'e', t: 'Lorekeeper: ' + th.lore.short, d: 'Read "' + th.lore.title + '" and pass the quiz with 4 of 5.', n: 1, lore: true }; }
function evFind(th, id) { if (!th) return null; if (id === th.id + '.lore') return evLoreMission(th); return evMissions(th).find(m => m.id === id) || evWilds(th).find(m => m.id === id) || null; }
function evPts(m) { return DATA.evRarity[m.r].pts * (m.wild ? 2 : 1); }
function evEdition(cur) { return DATA.evEditions[cur && cur.ed] || DATA.evEditions.standard; }
function evMaxPct(th) { return evMissions(th).reduce((s, m) => s + evPts(m), 0) + 120 + evWilds(th).reduce((s, m) => s + evPts(m), 0); }
function evTierIdx(pct) { let t = -1; DATA.evTiers.forEach((x, i) => { if (pct >= x.pct) t = i; }); return t; }
function evTiersFor(cur) { return cur && cur.saga === 2 ? DATA.evTiers.concat(DATA.evSagaTiers) : DATA.evTiers; }
function evRank(th, tier) { return tier >= 0 ? th.ranks[tier] : 'Unranked'; }

/* ================= Week state ================= */
function evState() { if (!S.events) S.events = clone(defaultState().events); return S.events; }
function evWeekKey() { return weekStart(today()); }
function evDaysLeft() { return 6 - ((weekday(today()) + 6) % 7); } // full days after today; 0 on Sunday
// Close out last week's event and deal when a new week starts
function evRoll() {
  const E = evState(), wk = evWeekKey(); let changed = false;
  if (E.cur && E.cur.wk !== wk && E.cur.saga === 1 && addDays(E.cur.wk, 7) === wk) { evChapterTwo(E.cur, wk); changed = true; }
  if (E.cur && E.cur.wk !== wk) { evArchive(E.cur); changed = true; }
  if (E.deal && E.deal.wk !== wk) { E.deal = null; changed = true; }
  if (changed) save();
}
function evArchive(cur) {
  const E = evState(), th = evTheme(cur.theme), pct = evPct(cur), tier = evTierIdx(pct);
  if (E.history.some(h => h.wk === cur.wk)) { E.cur = null; return; }
  const done = th ? Object.keys(cur.prog).filter(id => { const m = evFind(th, id); return m && cur.prog[id] >= m.n; }).length : 0;
  E.history.push({ wk: cur.wk, theme: cur.theme, ed: cur.ed, pct, tier, done: done + (cur.ch1 ? cur.ch1.done || 0 : 0), jackpots: cur.jackpots || 0, notes: cur.notes || {}, saga: cur.saga === 2 ? cur.ch1.wk : undefined });
  if (E.history.length > 120) E.history.splice(0, E.history.length - 120);
  const b = E.best[cur.theme] || { pct: 0, tier: -1, weeks: 0 };
  E.best[cur.theme] = { pct: Math.max(b.pct, pct), tier: Math.max(b.tier, tier), weeks: b.weeks + 1 };
  E.last = { wk: cur.wk, theme: cur.theme, ed: cur.ed, pct, tier, done };
  E.cur = null;
  S.counters.evWeeks = (S.counters.evWeeks || 0) + 1;
}
/* ================= Sagas: the same week, played for two ================= */
// Week two starts fresh: every mission can be done again, wildcards come back, and the percent so far carries over.
function evChapterTwo(c1, wk) {
  const th = evTheme(c1.theme), lore = th ? evLoreMission(th) : null;
  const lorePts = lore && c1.prog[lore.id] ? evPts(lore) : 0, perfect = c1.perfect ? 40 : 0;
  const carry = Math.max(0, evPct(c1) - lorePts - perfect);
  const prog = {}; if (lore && c1.prog[lore.id]) prog[lore.id] = 1;
  S.events.cur = { wk, theme: c1.theme, ed: c1.ed, at: Date.now(), prog, aw: {}, wild: {}, quiz: c1.quiz, perfect: c1.perfect, tiers: (c1.tiers || []).slice(), jp: {}, jackpots: c1.jackpots || 0,
    notes: Object.assign({}, c1.notes), saga: 2, carry, ch1: { wk: c1.wk, pct: evPct(c1), done: evDoneCount(c1) } };
}
function evMakeSaga() {
  const cur = evCur(); if (!cur || cur.saga) return false;
  cur.saga = 1; save(); emit('change'); return true;
}
function evCur() { evRoll(); const E = S.events; return E.cur && E.cur.wk === evWeekKey() ? E.cur : null; }

/* ================= The draw ================= */
function evInSeason(th, md) {
  if (!th.season) return true;
  const { from, to } = th.season;
  return from <= to ? md >= from && md <= to : md >= from || md <= to; // a season can wrap past New Year
}
function evRollEdition() { return weighted(Object.keys(DATA.evEditions).map(id => ({ id, w: DATA.evEditions[id].w }))).id; }
function evDeal() {
  const E = evState(), wk = evWeekKey(); evRoll();
  if (E.deal && E.deal.wk === wk) return E.deal;
  const recent = E.history.slice(-4).map(h => h.theme);
  const always = DATA.events.filter(t => !t.season); // seasonal weeks only come up in their season (below)
  let pool = always.filter(t => !recent.includes(t.id));
  if (pool.length < 3) pool = always.slice();
  const cards = [];
  while (cards.length < 3 && pool.length) {
    const t = weighted(pool.map(x => ({ x, w: E.seen[x.id] ? 1 : 2.2 }))).x; // weeks you have never played turn up more
    pool = pool.filter(x => x !== t);
    cards.push({ theme: t.id, ed: evRollEdition() });
  }
  // In season: one seasonal week is always one of the cards, unless you already played it this season
  const md = wk.slice(5), seasonal = DATA.events.filter(t => t.season && evInSeason(t, md) && !E.history.some(h => h.theme === t.id && daysBetween(h.wk, wk) < 120));
  if (seasonal.length && cards.length) { const t = seasonal[0]; cards[cards.length - 1] = { theme: t.id, ed: evRollEdition(), seasonal: true }; }
  // A custom week saved for this week takes the first card
  if (E.queued && evTheme(E.queued)) { cards[0] = { theme: E.queued, ed: evRollEdition(), custom: true }; E.queued = null; }
  E.deal = { wk, cards, picked: null, at: Date.now() };
  save();
  return E.deal;
}
function evPick(i) {
  const E = evState(), d = evDeal();
  if (d.picked != null || !d.cards[i] || E.cur) return null;
  d.picked = i;
  const c = d.cards[i];
  E.cur = { wk: d.wk, theme: c.theme, ed: c.ed, at: Date.now(), prog: {}, aw: {}, wild: {}, quiz: null, perfect: false, tiers: [], jp: {}, jackpots: 0, notes: {} };
  E.seen[c.theme] = (E.seen[c.theme] || 0) + 1;
  S.counters.evDraws = (S.counters.evDraws || 0) + 1;
  if (c.ed !== 'standard') S.counters.evShiny = (S.counters.evShiny || 0) + 1;
  checkAchievements(); save();
  return E.cur;
}
// Spend a Reroll ticket to deal three new cards (only before you pick)
function evRedeal() {
  const E = evState(), d = evDeal();
  if (d.picked != null || !takeItem('reroll')) return false;
  E.deal = null; evDeal();
  return true;
}

/* ================= Progress ================= */
function evAll(th, cur) {
  const list = evMissions(th).slice(); list.push(evLoreMission(th));
  for (const k in (cur.wild || {})) { const w = evFind(th, cur.wild[k].id); if (w) list.push(w); }
  return list;
}
function evPct(cur) {
  const th = evTheme(cur.theme); if (!th) return 0;
  let p = 0;
  for (const id in cur.prog) { const m = evFind(th, id); if (m) p += evPts(m) * Math.min(cur.prog[id], m.n) / m.n; }
  if (cur.perfect) p += 40;
  return Math.round(p + (cur.carry || 0));
}
function evDoneCount(cur) { const th = evTheme(cur.theme); return Object.keys(cur.prog).filter(id => { const m = evFind(th, id); return m && cur.prog[id] >= m.n; }).length + (cur.ch1 ? cur.ch1.done || 0 : 0); }
function evRevealed(cur, id) { return Object.keys(cur.wild || {}).some(k => cur.wild[k].id === id); }

// Add (delta 1) or undo (delta -1) one step of a mission
function evStep(id, delta, origin) {
  const cur = evCur(); if (!cur) return null;
  const th = evTheme(cur.theme), m = evFind(th, id);
  if (!m || m.lore || (m.wild && !evRevealed(cur, id))) return null;
  const before = cur.prog[id] || 0, after = clamp(before + delta, 0, m.n);
  if (after === before) return null;
  const pctBefore = evPct(cur);
  if (after) cur.prog[id] = after; else delete cur.prog[id];
  const out = { m, th, before, after, done: after >= m.n };
  if (delta > 0) {
    const ed = evEdition(cur), R = DATA.evRarity[m.r];
    const base = Math.max(4, Math.round(R.xp * (m.wild ? 1.5 : 1) * ed.mult / m.n));
    const res = award({ base, stat: th.stat, src: 'event', diff: R.diff, origin, label: m.t });
    (cur.aw[id] = cur.aw[id] || []).push({ xp: res.xp, gold: res.gold, stat: res.stat, dmg: res.dmg });
    out.res = res;
    if (after >= m.n) {
      S.counters.evMissions = (S.counters.evMissions || 0) + 1; addTag('event', 1);
      if (m.r === 'l') { const g = Math.round(15 * ed.mult); S.hero.gems += g; out.gems = g; }
      if (!cur.jp[id]) { // one jackpot roll per mission per week, so undo and redo can't farm it
        cur.jp[id] = 1;
        const chance = 0.07 + (m.r === 'l' ? 0.08 : m.r === 'e' ? 0.04 : 0) + (effectActive('elixir_luck') ? 0.05 : 0);
        if (Math.random() < chance) { const g = Math.round(rint(8, 20) * ed.mult); S.hero.gems += g; cur.jackpots = (cur.jackpots || 0) + 1; S.counters.jackpots = (S.counters.jackpots || 0) + 1; out.jackpot = g; }
      }
    }
  } else {
    const list = cur.aw[id]; if (list && list.length) unaward(list.pop());
    if (before >= m.n) { S.counters.evMissions = Math.max(0, (S.counters.evMissions || 0) - 1); addTag('event', -1); }
  }
  evAfterProgress(cur, th, pctBefore, out);
  save(); emit('change');
  if (out.jackpot) emit('ev-jackpot', { th, gems: out.jackpot, m });
  return out;
}
// Tier rewards are paid once per week, the first time you cross each line
function evAfterProgress(cur, th, pctBefore, out) {
  const pct = evPct(cur); out.pct = pct; out.pctBefore = pctBefore;
  S.counters.evBestPct = Math.max(S.counters.evBestPct || 0, pct);
  const ed = evEdition(cur);
  evTiersFor(cur).forEach((t, i) => {
    if (pct < t.pct || cur.tiers.includes(i)) return;
    cur.tiers.push(i);
    const gems = Math.round(t.gems * ed.mult); S.hero.gems += gems; addItem(t.chest, 1);
    S.counters.evTiers = (S.counters.evTiers || 0) + 1;
    const rank = th.ranks[i] || (t.rank + ' of ' + (th.short || th.name));
    let title = null;
    if (i >= 2) { title = rank; if (!S.hero.titles.includes(title)) S.hero.titles.push(title); }
    emit('ev-tier', { th, cur, i, tier: t, gems, rank, title });
  });
  checkAchievements();
}
function evSetNote(id, text) { const cur = evCur(); if (!cur) return; const t = String(text || '').trim().slice(0, 500); if (t) cur.notes[id] = t; else delete cur.notes[id]; save(); }

/* ================= Daily wildcard (scratch card) ================= */
function evScratch() {
  const cur = evCur(); if (!cur) return null;
  const k = today(); if (cur.wild[k]) return cur.wild[k];
  const th = evTheme(cur.theme), used = Object.keys(cur.wild).map(d => cur.wild[d].id);
  const opts = evWilds(th).filter(w => !used.includes(w.id)); if (!opts.length) return null;
  const w = pick(opts), gold = rint(6, 24), gems = Math.random() < 0.15 ? rint(3, 8) : 0;
  S.hero.gold += gold; S.counters.goldEarned += gold; S.hero.gems += gems;
  S.counters.scratches = (S.counters.scratches || 0) + 1;
  cur.wild[k] = { id: w.id, gold, gems, at: Date.now() };
  save();
  return cur.wild[k];
}

/* ================= Lore quiz ================= */
function evQuizDone(score, total) {
  const cur = evCur(); if (!cur) return null;
  const th = evTheme(cur.theme), lore = evLoreMission(th), pctBefore = evPct(cur), ed = evEdition(cur);
  cur.quiz = { best: Math.max(cur.quiz ? cur.quiz.best : 0, score), total, tries: (cur.quiz ? cur.quiz.tries : 0) + 1, at: Date.now() };
  const out = { score, total, passed: score >= total - 1, first: false, perfectNew: false, gems: 0 };
  if (out.passed) {
    const L = S.events.lore[th.id] || { best: 0, passes: 0 };
    S.events.lore[th.id] = { best: Math.max(L.best, score), passes: L.passes + (cur.prog[lore.id] ? 0 : 1), at: Date.now() };
    if (!cur.prog[lore.id]) {
      cur.prog[lore.id] = 1; out.first = true;
      out.res = award({ base: Math.round(60 * ed.mult), stat: 'int', src: 'event', diff: 'hard', label: lore.t });
      S.counters.evMissions = (S.counters.evMissions || 0) + 1; addTag('lore', 1);
    }
  }
  if (score === total && !cur.perfect) { cur.perfect = true; out.perfectNew = true; out.gems = Math.round(10 * ed.mult); S.hero.gems += out.gems; }
  evAfterProgress(cur, th, pctBefore, out);
  save(); emit('change');
  return out;
}

/* ================= Heart path ================= */
function heartState() { if (!S.heart) S.heart = { done: {}, reps: {}, aw: {} }; return S.heart; }
function heartMissions() {
  if (!DATA.heart._m) { const out = []; DATA.heart.chapters.forEach(ch => ch.missions.forEach((m, i) => out.push({ id: ch.id + '.' + i, ch: ch.id, t: m[0], d: m[1], why: m[2] || '' }))); DATA.heart._m = out; }
  return DATA.heart._m;
}
function heartToggle(id, origin) {
  const H = heartState(), m = heartMissions().find(x => x.id === id); if (!m) return null;
  if (H.done[id]) {
    if (H.done[id].aw) unaward(H.done[id].aw);
    delete H.done[id];
    S.counters.heartMissions = Math.max(0, (S.counters.heartMissions || 0) - 1); addTag('heart', -1);
    save(); emit('change'); return { undone: true, m };
  }
  const res = award({ base: 30, stat: 'cha', src: 'heart', diff: 'medium', origin, label: m.t });
  H.done[id] = { at: Date.now(), aw: { xp: res.xp, gold: res.gold, stat: res.stat, dmg: res.dmg } };
  S.counters.heartMissions = (S.counters.heartMissions || 0) + 1; addTag('heart', 1);
  checkAchievements(); save(); emit('change');
  return { res, m };
}
function heartRep(rid, delta, origin) {
  const H = heartState(), k = today(), day = H.reps[k] = H.reps[k] || {};
  if (delta < 0) {
    if (!day[rid]) return null;
    day[rid]--; if (!day[rid]) delete day[rid];
    const list = H.aw[k] || [], i = list.map(x => x.rid).lastIndexOf(rid);
    if (i >= 0) unaward(list.splice(i, 1)[0]);
    S.counters.heartReps = Math.max(0, (S.counters.heartReps || 0) - 1);
    save(); emit('change'); return null;
  }
  day[rid] = (day[rid] || 0) + 1;
  const res = award({ base: 8, stat: 'cha', src: 'heart', diff: 'easy', origin, label: 'Social rep', noLoot: true });
  (H.aw[k] = H.aw[k] || []).push({ rid, xp: res.xp, gold: res.gold, stat: res.stat, dmg: res.dmg });
  for (const d in H.aw) if (d < addDays(k, -7)) delete H.aw[d]; // undo only reaches back a week
  S.counters.heartReps = (S.counters.heartReps || 0) + 1; addTag('social', 1);
  checkAchievements(); save(); emit('change');
  return res;
}
function heartRepsOn(k) { const d = S.heart && S.heart.reps[k]; return d ? sum(Object.values(d)) : 0; }
function heartWeekReps() { const ws = weekStart(today()); let n = 0; for (let i = 0; i < 7; i++) n += heartRepsOn(addDays(ws, i)); return n; }
function heartCharm() { const H = heartState(); let reps = 0; for (const k in H.reps) reps += sum(Object.values(H.reps[k])); return Object.keys(H.done).length * 3 + reps; }
function heartRank() {
  const c = heartCharm(), R = DATA.heart.ranks; let i = 0;
  R.forEach((r, j) => { if (c >= r[0]) i = j; });
  const nx = R[i + 1];
  return { i, name: R[i][1], charm: c, from: R[i][0], next: nx ? nx[0] : null, nextName: nx ? nx[1] : null };
}
function heartNext() { const H = heartState(); return heartMissions().find(m => !H.done[m.id]) || null; }
function heartHabitsAdded() { return ['heart_new', 'heart_out', 'heart_groom', 'heart_plans'].filter(id => S.dailies.some(q => q.lib === id && q.active !== false)).length; }
function heartAddHabits() {
  let n = 0;
  for (const id of ['heart_new', 'heart_out', 'heart_groom', 'heart_plans']) if (!S.dailies.some(q => q.lib === id)) { addDailyFromLib(id); n++; }
  save(); emit('change');
  return n;
}

/* ================= Sync merge (two devices, same week) ================= */
function evMerge(out, older) {
  const a = out.events, b = older && older.events;
  if (a && b) {
    if (a.cur && b.cur && a.cur.wk === b.cur.wk && a.cur.theme === b.cur.theme) {
      for (const id in b.cur.prog) a.cur.prog[id] = Math.max(a.cur.prog[id] || 0, b.cur.prog[id]);
      a.cur.wild = Object.assign({}, b.cur.wild, a.cur.wild);
      a.cur.tiers = Array.from(new Set((a.cur.tiers || []).concat(b.cur.tiers || [])));
      a.cur.jp = Object.assign({}, b.cur.jp, a.cur.jp);
      a.cur.notes = Object.assign({}, b.cur.notes, a.cur.notes);
      a.cur.perfect = a.cur.perfect || b.cur.perfect;
    } else if (!a.cur && b.cur && !(a.history || []).some(x => x.wk === b.cur.wk)) { a.cur = b.cur; if (b.deal) a.deal = b.deal; }
    for (const t in (b.seen || {})) a.seen[t] = Math.max(a.seen[t] || 0, b.seen[t]);
    a.lore = Object.assign({}, b.lore, a.lore);
    const have = new Set((a.customs || []).map(t => t.id));
    a.customs = (a.customs || []).concat((b.customs || []).filter(t => !have.has(t.id)));
    if (!a.queued && b.queued && !(a.history || []).some(h => h.theme === b.queued) && !(a.cur && a.cur.theme === b.queued)) a.queued = b.queued;
    for (const t in (b.best || {})) { const x = a.best[t], y = b.best[t]; a.best[t] = !x ? y : { pct: Math.max(x.pct, y.pct), tier: Math.max(x.tier, y.tier), weeks: Math.max(x.weeks, y.weeks) }; }
    const wks = new Set((a.history || []).map(h => h.wk));
    (b.history || []).forEach(h => { if (!wks.has(h.wk)) a.history.push(h); });
    a.history.sort((x, y) => x.wk < y.wk ? -1 : 1);
  }
  const h = out.heart, g = older && older.heart;
  if (h && g) {
    h.done = Object.assign({}, g.done, h.done);
    for (const k in (g.reps || {})) { h.reps[k] = h.reps[k] || {}; for (const r in g.reps[k]) h.reps[k][r] = Math.max(h.reps[k][r] || 0, g.reps[k][r]); }
  }
  return out;
}
