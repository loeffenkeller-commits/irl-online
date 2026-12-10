/* IRL Online: Today screen + its actions. */
'use strict';

const BLOCK_ORDER = DATA.blockOrder;

function xpFor(q) { return DATA.diff[q.diff].xp; }
function questRow(q, rec, opt) {
  opt = opt || {};
  const d = rec.done[q.id]; const skipped = rec.skip && rec.skip[q.id];
  const meta = [statChip(q.stat), pips(q.diff)];
  if (q.time) meta.push(`<span class="qtime">${fmtTime(q.time)}</span>`);
  if (q.auto) meta.push('<span class="qtag">auto</span>');
  if (q.virtual) meta.push('<span class="qtag">schedule</span>');
  if (d && d.tiny) meta.push('<span class="qtag tiny">tiny version</span>');
  if (skipped) meta.push('<span class="qtag">skipped today</span>');
  if (opt.weekly) meta.push(`<span class="qtag ${opt.count >= q.times ? 'ok' : ''}">${opt.count}/${q.times} this week</span>`);
  const sub = !d && q.ifThen ? `<span class="qif">${esc(q.ifThen)}</span>` : '';
  return `<div class="qrow ${d ? 'done' : ''} ${skipped ? 'skipped' : ''} ${d && UI.justDone === q.id ? 'just' : ''}" style="--c:${DATA.stats[q.stat].color}">
    <button class="qcheck" data-act="q-toggle" data-id="${q.id}" aria-pressed="${!!d}" aria-label="${d ? 'Undo' : 'Complete'}: ${esc(q.name)}">${ICON.check}</button>
    <button class="qmain" data-act="q-more" data-id="${q.id}" aria-label="More options for ${esc(q.name)}">
      <span class="qicon" aria-hidden="true">${q.icon}</span>
      <span class="qtext"><span class="qname">${esc(q.name)}</span><span class="qmeta">${meta.join('')}</span>${sub}</span>
      <span class="qxp">${d ? '+' + d.xp : '+' + xpFor(q)}</span>
    </button></div>`;
}

function nextUp() {
  const k = today(), rec = dayRec(k), m = nowMin(), blk = blockForNow();
  const sch = scheduleFor(k).find(e => hm(e.end) > m && hm(e.start) - m <= 120) || null;
  const list = questsForDay(k).filter(q => !rec.done[q.id] && !(rec.skip && rec.skip[q.id]));
  const timed = list.filter(q => q.time && hm(q.time) - m <= 30 && m - hm(q.time) <= 90).sort((a, b) => hm(a.time) - hm(b.time));
  const bi = BLOCK_ORDER.indexOf(blk);
  const earlier = list.filter(q => q.block !== 'anytime' && BLOCK_ORDER.indexOf(q.block) < bi);
  const inBlock = list.filter(q => q.block === blk);
  const q = timed[0] || inBlock[0] || earlier[0] || list.find(x => x.block === 'anytime') || list[0] || null;
  return { q, sch, blk };
}

function gradeRing(sc, rest, pending) {
  const C = 2 * Math.PI * 27, p = clamp(sc.score / 100, 0, 1), t = S.settings.streakMin / 100, a = t * 2 * Math.PI;
  const x1 = 32 + 21 * Math.cos(a), y1 = 32 + 21 * Math.sin(a), x2 = 32 + 33 * Math.cos(a), y2 = 32 + 33 * Math.sin(a);
  return `<span class="grade-ring ${rest ? 'rest' : pending ? 'pending' : ''}" role="img" aria-label="Grade ${sc.grade.g}, score ${sc.score} of 100"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="27" class="gr-bg"/>${p > 0 ? `<circle cx="32" cy="32" r="27" class="gr-fg" stroke-dasharray="${(p * C).toFixed(1)} ${C.toFixed(1)}"/>` : ''}${rest ? '' : `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" class="gr-thr"/>`}</svg><b>${rest ? '–' : sc.grade.g}</b></span>`;
}
function scoreFoot(sc, rest, pending) {
  const late = nowMin() >= 18 * 60;
  const word = rest ? 'Town day' : pending ? (late ? 'Not cleared yet' : `Clear at ${S.settings.streakMin}`) : 'Day cleared';
  return `<button class="fc-score" data-act="score-info" aria-label="Today's score ${sc.score} of 100. Details"><span class="score-num">${sc.score}<small>/100</small></span>
    <span class="score-track">${bar(sc.score / 100, 'score')}${rest ? '' : `<i class="thr" style="left:${S.settings.streakMin}%"></i>`}</span><span class="score-word">${word}</span>${ic('chevron')}</button>`;
}
function thenList(nu) {
  const k = today(), rec = dayRec(k);
  const more = questsForDay(k).filter(q => q.id !== nu.q.id && q.block === nu.q.block && !rec.done[q.id] && !(rec.skip && rec.skip[q.id])).slice(0, 2);
  return more.length ? `<div class="fc-then">Then ${more.map(q => `<button data-act="q-more" data-id="${q.id}">${esc(q.name)}</button>`).join(', ')}</div>` : '';
}
/* The focus card: the one next thing. Today's score runs along the bottom; tap it for details. */
function focusCard() {
  const k = today(), sc = computeScore(k), rest = isRest(k), pending = !rest && sc.score < S.settings.streakMin;
  const ring = gradeRing(sc, rest, pending), foot = scoreFoot(sc, rest, pending), gc = sc.grade.color;
  let extra = '';
  if (S.focus.active) {
    const f = S.focus.active; const left = Math.max(0, f.minutes * 60000 - focusElapsed(f));
    extra += `<section class="focus mini"><div class="fc-top"><div class="fc-body"><div class="fc-k">${ic('clock')}Focus run in progress</div><div class="fc-q"><span class="fc-ic" aria-hidden="true">🕯️</span><div><p class="fc-name">${esc(f.label)}</p><p class="fc-sub">${f.pausedAt ? 'Paused' : Math.ceil(left / 60000) + ' min left'}</p></div></div></div></div><div class="fc-acts"><button class="btn gold" data-act="focus-open">Return to the run</button></div></section>`;
  }
  if (S.laundry.run) {
    const r = S.laundry.run, st = LAUNDRY_STAGES[r.stage]; const left = r.endsAt ? Math.max(0, r.endsAt - Date.now()) : 0;
    extra += `<section class="focus mini laundry-mini"><div class="fc-top"><div class="fc-body"><div class="fc-k">${ic('loop')}Laundry quest</div><div class="fc-q"><span class="fc-ic" aria-hidden="true">${st.icon}</span><div><p class="fc-name">${st.name}</p><p class="fc-sub">${r.endsAt ? (left > 0 ? Math.ceil(left / 60000) + ' min left' : 'Done. ' + st.next + '!') : st.next}</p></div></div></div></div><div class="fc-acts"><button class="btn ${!r.endsAt || left <= 0 ? 'gold' : ''}" data-act="laundry-next">${r.stage === 0 ? 'Moved to dryer' : r.stage === 1 ? 'Took it out' : 'All put away'}</button></div></section>`;
  }
  const nu = nextUp();
  let schHtml = '';
  if (nu.sch) {
    const mins = hm(nu.sch.start) - nowMin();
    schHtml = `<div class="un-sch"><span>${mins > 0 ? 'In ' + fmtDur(mins) : 'Now'}</span><b>${esc(nu.sch.title)}</b><span class="muted">${fmtTime(nu.sch.start)}${nu.sch.location ? ', ' + esc(nu.sch.location) : ''}</span></div>`;
  }
  if (!nu.q) {
    const all = questsForDay(k).length;
    return extra + `<section class="focus clear upnext" style="--c:var(--vital);--gc:${gc}"><div class="fc-top"><div class="fc-body"><div class="fc-k">${ic('trophy')}${all ? 'Routine cleared' : 'Up next'}</div>${schHtml}
      <div class="fc-q"><div><p class="fc-name">${all ? 'Every quest on today\'s list is done.' : 'No routine quests today.'}</p><p class="fc-sub">${all ? 'Bounties and side quests still pay XP. Or rest. You earned it.' : 'Add a few from the library in Quests.'}</p></div></div></div>${ring}</div>
      ${all ? '<div class="fc-acts"></div>' : '<div class="fc-acts"><button class="btn gold" data-act="go" data-tab="quests" data-sub="routine">Build my routine</button></div>'}${foot}</section>`;
  }
  const q = nu.q, blk = DATA.blocks[q.block] || DATA.blocks.anytime;
  return extra + `<section class="focus upnext" style="--c:${DATA.stats[q.stat].color};--gc:${gc}">
    <div class="fc-top"><div class="fc-body"><div class="fc-k">${ic(BLOCK_IC[q.block] || 'spark')}Up next, ${esc(blk.name.toLowerCase())}${q.time ? ', ' + fmtTime(q.time) : ''}</div>${schHtml}
      <div class="fc-q"><span class="fc-ic" aria-hidden="true">${q.icon}</span><div><p class="fc-name">${esc(q.name)}</p>${q.ifThen ? `<p class="qif">${esc(q.ifThen)}</p>` : ''}${q.tiny ? `<p class="fc-sub">Tiny version: ${esc(q.tiny)}</p>` : ''}</div></div></div>${ring}</div>
    <div class="fc-acts"><button class="btn gold" data-act="q-toggle" data-id="${q.id}">${ICON.check}Done<span class="px fc-xp">+${xpFor(q)}</span></button>${q.tiny ? `<button class="btn" data-act="q-tiny" data-id="${q.id}">${ic('hand')}Tiny</button>` : ''}<button class="btn" data-act="focus-new" data-qid="${q.id}" aria-label="Start a focus run on this">${ICON.play}</button></div>
    ${thenList(nu)}${foot}</section>`;
}
ACT['score-info'] = () => {
  const k = today(), rec = dayRec(k), sc = computeScore(k), rest = isRest(k), pending = !rest && sc.score < S.settings.streakMin;
  const rk = rankFor(S.hero.rating), delta = Math.round(liveRating() - S.hero.rating), ng = !rest ? nextGradeHint(sc) : null;
  let hint;
  if (rest) hint = 'Town day. Streak and rating are paused, nothing counts against you. Anything you do still earns XP and gold.';
  else if (pending) hint = `Reach ${S.settings.streakMin} to clear the day${S.hero.streak ? ' and grow your ' + S.hero.streak + '-day streak' : ' and start a streak'}.`;
  else hint = 'Day cleared. Your streak is safe.';
  openSheet({ title: "Today's score", cls: 'score-sheet', body: `<div class="ss-top" style="--gc:${sc.grade.color}">${gradeRing(sc, rest, pending)}
      <div class="big-stat"><b>${sc.score}<small>/100</small></b><span>${rest ? 'Town day' : pending ? 'In progress' : esc(sc.grade.word)}</span></div></div>
    <p class="lead">${hint}</p>
    ${ng && ng.quests.length ? `<h3 class="mini-h">Next grade, <span style="color:${ng.grade.color}">${ng.grade.g}</span>, at ${ng.grade.min}</h3><div class="qlist">${ng.quests.slice(0, 4).map(q => questRow(q, rec)).join('')}</div>` : ''}
    <h3 class="mini-h">Rank</h3>
    <button class="act-row" data-act="go" data-tab="stats"><span class="rk-gem" style="--rc:${rk.color}"></span><b>${rk.full}</b><span class="muted">rating ${Math.round(S.hero.rating)}</span>${ICON.chevron.replace('<svg ', '<svg class="ic" style="margin-left:auto" ')}</button>
    ${!rest && delta ? `<p class="ss-delta ${delta > 0 ? 'up' : 'down'}">${delta > 0 ? '▲ Up ' + delta + ' today so far.' : '▼ Down ' + -delta + ' if the day ended now. Clearing it stops the drop.'}</p>` : ''}
    ${rec.survival ? '<p class="hint">Survival mode is on: only the core quests count today.</p>' : ''}` });
};

function trackerBar() {
  const rec = dayRec(today()), st = S.settings, t = st.trackers, slots = [];
  const ring = (p) => `<svg class="ring" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15.5" class="ring-bg"/>${p > 0 ? `<circle cx="18" cy="18" r="15.5" class="ring-fg" stroke-dasharray="${(clamp(p, 0, 1) * 97.4).toFixed(1)} 97.4"/>` : ''}</svg>`;
  if (t.water) slots.push(`<div class="tslot water"><button class="tmain" data-act="water-add" aria-label="Add a cup of water, ${rec.water} of ${st.waterTarget}">${ring(rec.water / st.waterTarget)}<span class="t-ic">${ic('water')}</span><b>${rec.water}<small>/${st.waterTarget}</small></b><span class="t-lab">Water</span></button>${rec.water ? '<button class="tminus" data-act="water-sub" aria-label="Remove a cup">−</button>' : ''}</div>`);
  if (t.steps) slots.push(`<div class="tslot steps"><button class="tmain" data-act="steps" aria-label="Log steps">${ring(rec.steps / st.stepsTarget)}<span class="t-ic">${ic('steps')}</span><b>${rec.steps >= 1000 ? (rec.steps / 1000).toFixed(1) + 'k' : rec.steps}</b><span class="t-lab">Steps</span></button></div>`);
  if (t.meals) slots.push(`<div class="tslot meals"><button class="tmain" data-act="meal" aria-label="Log a meal">${ring(rec.meals.length / 3)}<span class="t-ic">${ic('meal')}</span><b>${rec.meals.length}<small>/3</small></b><span class="t-lab">Meals</span></button></div>`);
  if (t.sleep) slots.push(`<div class="tslot sleep"><button class="tmain" data-act="checkin" aria-label="Log sleep">${ring(rec.sleep ? sleepScore(rec.sleep) : 0)}<span class="t-ic">${ic('moon')}</span><b>${rec.sleep ? rec.sleep.hours + 'h' : '?'}</b><span class="t-lab">Sleep</span></button></div>`);
  if (t.mood) { const lm = rec.mood[rec.mood.length - 1]; slots.push(`<div class="tslot mood"><button class="tmain" data-act="checkin" aria-label="Check in mood and energy">${ring(lm ? lm.v / 5 : 0)}<span class="t-ic">${lm ? ['😣', '😕', '😐', '🙂', '😄'][lm.v - 1] : ic('smile')}</span><b>${lm ? lm.v + '/5' : '?'}</b><span class="t-lab">Mood</span></button></div>`); }
  if (t.kcal && st.kcalTarget) slots.push(`<div class="tslot"><button class="tmain" data-act="meal" aria-label="Calories">${ring(rec.kcal / st.kcalTarget)}<span class="t-ic">🔥</span><b>${fmt(rec.kcal)}</b><span class="t-lab">kcal</span></button></div>`);
  if (t.protein && st.proteinTarget) slots.push(`<div class="tslot"><button class="tmain" data-act="meal" aria-label="Protein">${ring(rec.protein / st.proteinTarget)}<span class="t-ic">🥩</span><b>${fmt(rec.protein)}g</b><span class="t-lab">Protein</span></button></div>`);
  if (t.caffeine) slots.push(`<div class="tslot"><button class="tmain" data-act="caffeine" aria-label="Add a caffeinated drink">${ring(Math.min(1, rec.caffeine / 3))}<span class="t-ic">☕</span><b>${rec.caffeine}</b><span class="t-lab">Caffeine</span></button></div>`);
  for (const ct of S.trackersCustom) { const v = rec.custom[ct.id] || 0; slots.push(`<div class="tslot"><button class="tmain" data-act="custom-add" data-id="${ct.id}" aria-label="Add one ${esc(ct.name)}">${ring(ct.target ? v / ct.target : 0)}<span class="t-ic">${esc(ct.icon || '📈')}</span><b>${fmt(v)}${ct.target ? '<small>/' + ct.target + '</small>' : ''}</b><span class="t-lab">${esc(ct.name)}</span></button>${v ? `<button class="tminus" data-act="custom-sub" data-id="${ct.id}" aria-label="Remove one">−</button>` : ''}</div>`); }
  if (!slots.length) return '';
  return `<section class="trackers" aria-label="Quick trackers">${slots.join('')}</section>`;
}

function blocksHtml() {
  const k = today(), rec = dayRec(k), cur = blockForNow();
  const qs = questsForDay(k); if (!qs.length) return `<section class="sec">${empty('🗺️', 'No routine yet', 'Pick a class preset or add quests from the library.', '<button class="btn gold" data-act="go" data-tab="quests" data-sub="routine">Build my routine</button>')}</section>`;
  const ci = BLOCK_ORDER.indexOf(cur);
  return BLOCK_ORDER.map(b => {
    const list = qs.filter(q => (q.block || 'anytime') === b).sort((a, c) => (a.time ? hm(a.time) : 9999) - (c.time ? hm(c.time) : 9999));
    if (!list.length) return '';
    const done = list.filter(q => rec.done[q.id]).length; const all = done === list.length;
    const bi = BLOCK_ORDER.indexOf(b);
    const openDefault = b === cur || (b === 'anytime') || (!all && bi < ci);
    const open = UI.openBlocks[b] != null ? UI.openBlocks[b] : openDefault;
    return `<section class="block ${all ? 'cleared' : ''} ${b === cur ? 'current' : ''}">
      <button class="block-h" data-act="block-toggle" data-b="${b}" aria-expanded="${open}"><span class="b-ic" aria-hidden="true">${ic(BLOCK_IC[b] || 'spark')}</span><b>${DATA.blocks[b].name}</b>${b === cur ? '<span class="now-tag">now</span>' : ''}<span class="b-prog">${all ? 'Cleared' : done + '/' + list.length}</span><span class="b-bar">${bar(done / list.length, 'thin')}</span><span class="chev ${open ? 'open' : ''}">${ICON.chevron}</span></button>
      ${open ? `<div class="qlist">${list.map(q => questRow(q, rec)).join('')}</div>` : ''}
    </section>`;
  }).join('');
}

function weeklyDrawer() {
  const k = today(), rec = dayRec(k); const ws = weeklies(); if (!ws.length) return '';
  const rows = ws.map(q => ({ q, n: weeklyCount(q.id, k) })).sort((a, b) => (a.n >= a.q.times) - (b.n >= b.q.times));
  const done = rows.filter(r => r.n >= r.q.times).length;
  return drawer('week', { icon: 'calendar', color: 'var(--mana)', title: 'This week', sub: done === rows.length ? 'All weekly quests done' : 'Weekly quests, any day works', sum: done + '/' + rows.length, sumOk: done === rows.length,
    body: `<div class="qlist">${rows.map(r => questRow(r.q, rec, { weekly: true, count: r.n })).join('')}</div>` });
}
function bountiesDrawer() {
  const rec = dayRec(today()); const bs = todaysBounties();
  const done = bs.filter(b => rec.bountyDone[b.id]).length;
  return drawer('bounties', { icon: 'target', color: 'var(--warn)', open: true, title: 'Daily bounties', sub: done === 3 ? 'All three cleared. Bounty chest earned.' : 'Clear all three for a bonus chest', sum: done + '/3', sumOk: done === 3,
    body: `<div class="qlist">${bs.map(b => { const d = rec.bountyDone[b.id]; return `<div class="qrow bounty ${d ? 'done' : ''}" style="--c:${DATA.stats[b.stat].color}"><button class="qcheck" data-act="bounty-done" data-id="${b.id}" aria-pressed="${!!d}" aria-label="Complete bounty: ${esc(b.text)}" ${d ? 'disabled' : ''}>${ICON.check}</button><div class="qmain static"><span class="qicon">${b.icon}</span><span class="qtext"><span class="qname">${esc(b.text)}</span><span class="qmeta">${statChip(b.stat)}${b.photo ? '<span class="qtag">photo</span>' : ''}</span></span><span class="qxp">+${d ? d.xp : b.xp}</span></div></div>`; }).join('')}</div>
      <div class="drawer-tools"><span>New ones every day.</span><button class="btn sm ghost" data-act="bounty-reroll">${hasItem('reroll') ? 'Reroll (scroll)' : 'Reroll ' + goldTxt(25)}</button></div>` });
}
function winsDrawer() {
  const k = today(), rec = dayRec(k); const items = [];
  for (const id in rec.done) { const q = findQuest(id); const d = rec.done[id]; if (q) items.push({ at: d.at, icon: q.icon, text: q.name + (d.tiny ? ' (tiny)' : ''), xp: d.xp }); }
  rec.todos.forEach(id => { const q = S.todos.find(x => x.id === id); if (q && q.award) items.push({ at: q.doneAt, icon: q.icon, text: q.name, xp: q.award.xp }); });
  rec.wins.forEach(w => items.push({ at: w.at, icon: w.kind === 'reward' ? '🎁' : '🏅', text: w.text, xp: w.xp }));
  for (const id in rec.bountyDone) { const b = DATA.bounties.find(x => x.id === id); if (b) items.push({ at: rec.bountyDone[id].at, icon: b.icon, text: b.text, xp: rec.bountyDone[id].xp }); }
  items.sort((a, b) => b.at - a.at);
  const xp = items.reduce((a, i) => a + (i.xp || 0), 0);
  return drawer('wins', { icon: 'trophy', color: 'var(--gold)', title: "Today's wins", sub: items.length ? fmt(xp) + ' XP so far. Every one counts.' : 'Did something not on the list? Log it.', sum: items.length || '',
    body: `${items.length ? `<ol class="wins">${items.slice(0, 30).map(i => `<li><span class="w-ic">${i.icon}</span><span class="w-t">${esc(i.text)}</span><span class="w-at">${new Date(i.at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</span>${i.xp ? `<b class="w-xp">+${i.xp}</b>` : ''}</li>`).join('')}</ol>` : ''}
      <button class="btn sm gold" data-act="win-new" style="margin-top:10px">${ICON.plus}Log a win</button>` });
}
function heartDrawer() {
  if (!S.heart || typeof heartRank !== 'function') return '';
  const rk = heartRank(), wr = heartWeekReps(), goal = DATA.heart.repGoal, nx = heartNext();
  return drawer('heart', { icon: 'heart', color: '#FF6FA8', title: 'Heart path', sub: esc(rk.name) + (nx ? ', next: ' + esc(nx.t) : ''), sum: Math.min(wr, goal) + '/' + goal, sumOk: wr >= goal,
    body: `<p class="muted small" style="margin:0 0 8px">Social reps this week. Tap one when it happens.</p><div class="hpm-reps">${DATA.heart.reps.slice(0, 5).map(x => `<button class="chip" data-act="heart-rep" data-id="${x.id}" aria-label="Log: ${esc(x.name)}">${x.icon} ${esc(x.s)}</button>`).join('')}</div>
      <button class="btn sm" data-act="go" data-tab="heart" style="margin-top:10px">Open the Heart path${ICON.chevron}</button>` });
}
function worldDrawer() {
  const b = ensureBoss(), d = bossDef(), s = ensureSeason(), tier = seasonTier(), n = seasonClaimable();
  return drawer('world', { icon: 'skull', color: 'var(--danger)', title: 'Boss and season', sub: b.defeated ? 'Boss defeated. Season tier ' + tier : esc(d.name) + ', ' + Math.round(100 * b.hp / b.max) + '% HP left', sum: n ? n + ' to claim' : 'Tier ' + tier, sumOk: !!n,
    body: bossHtml() + seasonMini() });
}

function bossHtml() {
  const b = ensureBoss(), d = bossDef(); const pct = b.hp / b.max;
  return `<section class="panel boss ${b.defeated ? 'dead' : ''}"><div class="boss-row"><span class="boss-ic">${d.icon}</span><div class="boss-txt"><span class="kicker">Weekly boss</span><b>${esc(d.name)}</b><p class="muted">${b.defeated ? 'Defeated. A new boss appears Monday.' : esc(d.flavor)}</p></div></div>
    <div class="boss-hp">${bar(pct, 'boss')}<span>${b.defeated ? 'Defeated' : fmt(b.hp) + ' / ' + fmt(b.max) + ' HP'}</span></div>${b.defeated ? '' : '<p class="tiny-note">Every point of XP you earn this week hits it.</p>'}</section>`;
}
function seasonMini() {
  const s = ensureSeason(), tier = seasonTier(), into = s.xp - tier * SEASON_TIER_XP, n = seasonClaimable();
  return `<section class="panel season-mini"><div class="sm-row"><div><span class="kicker">${esc(seasonName(s.id))}</span><b>Tier ${tier} of ${SEASON_TIERS}</b></div>${n ? `<button class="btn sm gold" data-act="go" data-tab="hero" data-sub="season">Claim ${n}</button>` : `<button class="btn sm ghost" data-act="go" data-tab="hero" data-sub="season">View track</button>`}</div>${tier < SEASON_TIERS ? bar(into / SEASON_TIER_XP, 'season') + `<p class="tiny-note">${fmt(SEASON_TIER_XP - into)} XP to tier ${tier + 1}</p>` : '<p class="tiny-note">Season maxed. Legendary.</p>'}</section>`;
}

VIEWS.today = function () {
  const k = today(), rec = dayRec(k), rest = isRest(k);
  const banners = [];
  if (typeof wrapBanner === 'function') { const wb = wrapBanner(); if (wb) banners.push(wb); }
  if (S.meta.pendingRecap) banners.push(`<button class="banner warn" data-act="recap">${ic('moon')}<span>Yesterday isn't sealed yet. Check off anything you did, then seal it.</span></button>`);
  if (rec.respawn) banners.push(`<div class="banner good">${ic('loop')}<span>Respawn active. ${perk('secondwind') ? 'Triple' : 'Double'} XP today and your rating recovers twice as fast for a few days.</span></div>`);
  if (isFreshStart(k) && !rest) banners.push(`<div class="banner fresh">${ic('seed')}<span>Fresh start. New ${k.endsWith('-01') ? 'month' : 'week'}, clean slate, +15% XP.</span></div>`);
  if (rest) banners.push(`<div class="banner town">${ic('tent')}<span>Town day. The game is paused: no streak or rating changes. Shop, open chests, or do quests for fun.</span></div>`);
  if (rec.survival) banners.push(`<div class="banner survival">${ic('buoy')}<span>Survival mode. Only the basics count toward today's score. That is enough.</span></div>`);
  const cta = !rec.checkin ? `<button class="cta checkin" data-act="checkin"><span class="cta-ic">${ic('sunrise')}</span><span><b>Respawn check-in</b><small>Log sleep and energy, then spin the wheel</small></span>${ICON.chevron}</button>`
    : spinsLeft() > 0 ? `<button class="cta spin" data-act="spin"><span class="cta-ic wheel-ic">${ic('wheel')}</span><span><b>Spin the wheel</b><small>${spinsLeft()} spin${spinsLeft() > 1 ? 's' : ''} ready</small></span>${ICON.chevron}</button>` : '';
  const tip = DATA.tips[hashStr(k) % DATA.tips.length];
  const left = `<div class="t-a">${focusCard()}${cta}${trackerBar()}</div><div class="t-c blocks">${blocksHtml()}</div>`;
  const right = `<div class="t-ev">${typeof evTodayCard === 'function' ? evTodayCard() : ''}</div><div class="t-d">${typeof coachDrawer === 'function' ? coachDrawer() : ''}${bountiesDrawer()}${heartDrawer()}${weeklyDrawer()}${winsDrawer()}${worldDrawer()}<p class="tip-line">${ic('bulb')}<span>${esc(tip)}</span></p></div>`;
  return `<div class="view today">
    <header class="day-h"><div><h1>${DAY_NAMES[weekday(k)]}, ${MONTHS[keyToDate(k).getMonth()].slice(0, 3)} ${keyToDate(k).getDate()}</h1><p class="muted">${rest ? 'Town day' : 'Active day'}${S.hero.streak ? ', ' + S.hero.streak + '-day streak' : ''}</p></div>
      <button class="chip ${rec.survival ? 'on' : ''}" data-act="survival-toggle" aria-pressed="${rec.survival}" title="Only the basics count today">${ic('buoy')}Survival</button></header>
    ${banners.join('')}
    <div class="today-grid"><div class="col">${left}</div><div class="col">${right}</div></div>
  </div>`;
};

/* ================= Actions ================= */
ACT['q-toggle'] = (el, e) => {
  const id = el.dataset.id; const rec = dayRec(today());
  if (rec.done[id]) { uncompleteDaily(id); SFX.undo(); buzz(8); }
  else { markJust(id); completeDaily(id, { origin: originOf(el, e) }); closeSheet(true); }
};
ACT['q-tiny'] = (el, e) => { const id = el.dataset.id; if (!dayRec(today()).done[id]) { markJust(id); completeDaily(id, { tiny: true, origin: originOf(el, e) }); } closeSheet(true); };
/* The row of a quest just checked off plays its animation once (class "just"), then settles. */
let _justT = 0;
function markJust(id) { UI.justDone = id; clearTimeout(_justT); _justT = setTimeout(() => { UI.justDone = null; document.querySelectorAll('.qrow.just').forEach(r => r.classList.remove('just')); }, 1100); }
ACT['q-skip'] = (el) => { const rec = dayRec(today()); rec.skip = rec.skip || {}; const id = el.dataset.id; if (rec.skip[id]) delete rec.skip[id]; else rec.skip[id] = true; save(); closeSheet(true); render(); toast({ text: rec.skip[id] ? 'Skipped for today. It will not count against your score.' : 'Back on today\'s list.', icon: '⏭️' }); };
ACT['q-more'] = (el) => {
  const id = el.dataset.id; const q = findQuest(id); if (!q) return;
  const rec = dayRec(today()); const d = rec.done[id]; const sk = rec.skip && rec.skip[id];
  openSheet({
    title: `<span class="sheet-ic">${q.icon}</span>${esc(q.name)}`,
    body: `<div class="q-detail"><div class="qd-meta">${statChip(q.stat)}${pips(q.diff)}<span class="muted">${DATA.diff[q.diff].name}, ${DATA.blocks[q.block].name}, +${xpFor(q)} XP</span></div>
      ${q.ifThen ? `<p class="qif big">${esc(q.ifThen)}</p>` : ''}${q.tiny ? `<p class="muted">Tiny version (half XP): ${esc(q.tiny)}</p>` : ''}
      <div class="action-list">
        <button class="act-row gold" data-act="q-toggle" data-id="${id}">${d ? ic('undo') + 'Undo completion' : ICON.check + 'Complete'}</button>
        ${!d ? `<button class="act-row" data-act="q-tiny" data-id="${id}">${ic('hand')}Did the tiny version (half XP)</button>` : ''}
        ${!d ? `<button class="act-row" data-act="focus-new" data-qid="${id}">${ic('candle')}Start a focus run on this</button>` : ''}
        ${!d ? `<button class="act-row" data-act="shatter" data-text="${esc(q.name)}">${ic('hammer')}Shatter it into tiny steps</button>` : ''}
        <button class="act-row" data-act="q-skip" data-id="${id}">${sk ? ic('undo') + 'Un-skip' : ic('skip') + 'Skip today (does not count)'}</button>
        ${q.virtual ? '<button class="act-row" data-act="go-sheet" data-tab="world" data-sub="schedule">' + ic('calendar') + 'Edit in schedule</button>' : `<button class="act-row" data-act="daily-edit" data-id="${id}">${ic('pencil')}Edit quest</button>`}
      </div></div>`
  });
};
ACT['block-toggle'] = (el) => { const b = el.dataset.b; const cur = el.getAttribute('aria-expanded') === 'true'; UI.openBlocks[b] = !cur; render(); };
ACT['water-add'] = (el, e) => { addWater(1, { origin: originOf(el, e) }); FX.burst(originOf(el, e).x, originOf(el, e).y, '#5CC8FF', 12); SFX.tick(); };
ACT['water-sub'] = () => { addWater(-1); SFX.undo(); };
ACT['caffeine'] = () => { const rec = dayRec(today()); rec.caffeine++; save(); render(); toast({ text: 'Caffeine logged (' + rec.caffeine + ' today).', icon: '☕' }); };
ACT['custom-add'] = (el, e) => { addCustomTracker(el.dataset.id, 1); const o = originOf(el, e); FX.burst(o.x, o.y, null, 8); SFX.tick(); };
ACT['custom-sub'] = (el) => { addCustomTracker(el.dataset.id, -1); };
ACT['steps'] = () => {
  const rec = dayRec(today());
  openSheet({ title: '👟 Steps', body: `<p class="muted">Check your phone's health app or watch and enter today's total. Every 1,000 steps pays XP.</p>
    <div class="field"><label for="steps-in">Steps today</label><input id="steps-in" type="number" inputmode="numeric" min="0" step="100" value="${rec.steps || ''}" placeholder="0" autofocus></div>
    <div class="chips">${[1000, 2000, 5000].map(n => `<button class="chip" data-act="steps-plus" data-n="${n}">+${fmt(n)}</button>`).join('')}</div>`,
    foot: `<button class="btn gold wide" data-act="steps-save">Save steps</button>` });
};
ACT['steps-plus'] = (el) => { const i = document.getElementById('steps-in'); i.value = (parseInt(i.value || '0', 10) + parseInt(el.dataset.n, 10)); };
ACT['steps-save'] = (el, e) => { setSteps(num('steps-in', 0), { origin: originOf(el, e) }); closeSheet(); };
ACT['meal'] = () => {
  const rec = dayRec(today()); const st = S.settings;
  openSheet({ title: '🍽️ Log a meal', body: `<div class="chips big" id="meal-type">${[['breakfast', '🍳 Breakfast'], ['lunch', '🥪 Lunch'], ['dinner', '🍝 Dinner'], ['snack', '🍎 Snack']].map(([id, l], i) => `<button class="chip ${i === (nowMin() < 660 ? 0 : nowMin() < 960 ? 1 : 2) ? 'on' : ''}" data-act="pick-one" data-group="meal-type" data-v="${id}">${l}</button>`).join('')}</div>
      <div class="field-row"><div class="field"><label for="meal-kcal">Calories (optional)</label><input id="meal-kcal" type="number" inputmode="numeric" min="0" placeholder="${st.trackers.kcal ? 'e.g. 600' : 'skip'}"></div><div class="field"><label for="meal-pro">Protein g (optional)</label><input id="meal-pro" type="number" inputmode="numeric" min="0" placeholder="skip"></div></div>
      <div class="field"><label for="meal-note">Note (optional)</label><input id="meal-note" type="text" maxlength="120" placeholder="What did you eat?"></div>
      <label class="photo-pick">${ICON.cam}<span>Add a photo</span><input type="file" accept="image/*" capture="environment" id="meal-photo" hidden></label>
      ${rec.meals.length ? `<h3 class="mini-h">Logged today</h3><ul class="simple-list">${rec.meals.map(m => `<li><span>${{ breakfast: '🍳', lunch: '🥪', dinner: '🍝', snack: '🍎' }[m.type] || '🍽️'} ${esc(m.type)}${m.kcal ? ', ' + m.kcal + ' kcal' : ''}${m.protein ? ', ' + m.protein + ' g protein' : ''}</span><button class="icon-btn sm" data-act="meal-del" data-id="${m.id}" aria-label="Remove meal">${ICON.close}</button></li>`).join('')}</ul>` : ''}`,
    foot: `<button class="btn gold wide" data-act="meal-save">Log meal</button>` });
};
ACT['pick-one'] = (el) => { const g = document.getElementById(el.dataset.group); if (!g) return; g.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c === el)); };
ACT['meal-del'] = (el) => { removeMeal(el.dataset.id); closeSheet(); ACT.meal(); };
ACT['meal-save'] = async (el, e) => {
  const type = (document.querySelector('#meal-type .chip.on') || {}).dataset.v || 'snack';
  const f = document.getElementById('meal-photo'); let photo = null;
  if (f && f.files && f.files[0]) photo = await savePhoto(f.files[0], 'meal', type);
  logMeal({ type, kcal: num('meal-kcal'), protein: num('meal-pro'), note: val('meal-note'), photo, origin: originOf(el, e) });
  closeSheet();
};
ACT['checkin'] = () => {
  const rec = dayRec(today()); const st = S.settings; const sl = rec.sleep;
  const wake = sl ? sl.wake : (nowMin() < 12 * 60 ? pad2(new Date().getHours()) + ':' + pad2(Math.floor(new Date().getMinutes() / 5) * 5) : st.wake);
  const faces = ['😣', '😕', '😐', '🙂', '😄'], bolts = ['🪫', '🔋', '🔋', '⚡', '⚡'];
  openSheet({ title: '🌅 Respawn check-in', body: `
    ${st.trackers.sleep ? `<h3 class="mini-h">Last night</h3><div class="field-row"><div class="field"><label for="ci-bed">Went to bed</label><input id="ci-bed" type="time" value="${sl ? sl.bed : st.bed}"></div><div class="field"><label for="ci-wake">Woke up</label><input id="ci-wake" type="time" value="${wake}"></div></div>
    <p class="muted" id="ci-hours"></p>` : ''}
    <h3 class="mini-h">Energy right now</h3><div class="scale" id="ci-energy">${[1, 2, 3, 4, 5].map(n => `<button class="chip ${n === 3 ? 'on' : ''}" data-act="pick-one" data-group="ci-energy" data-v="${n}" aria-label="Energy ${n} of 5"><span>${bolts[n - 1]}</span>${n}</button>`).join('')}</div>
    <h3 class="mini-h">Mood</h3><div class="scale" id="ci-mood">${[1, 2, 3, 4, 5].map(n => `<button class="chip ${n === 3 ? 'on' : ''}" data-act="pick-one" data-group="ci-mood" data-v="${n}" aria-label="Mood ${n} of 5"><span>${faces[n - 1]}</span>${n}</button>`).join('')}</div>
    <div class="field"><label for="ci-note">Anything on your mind? (optional)</label><input id="ci-note" type="text" maxlength="140"></div>
    <p class="muted small">Low energy is not a failure. At energy 1 or 2 you get the Hard Mode buff: +25% XP on everything.</p>`,
    foot: `<button class="btn gold wide" data-act="checkin-save">Check in</button>`,
    mount: sh => { const f = () => { const o = sh.querySelector('#ci-hours'); if (o) o.textContent = 'That is ' + sleepHours(sh.querySelector('#ci-bed').value, sh.querySelector('#ci-wake').value) + ' hours of sleep. Your target is ' + S.settings.sleepTarget + '.'; }; sh.querySelectorAll('input[type=time]').forEach(i => i.addEventListener('input', f)); f(); } });
};
ACT['checkin-save'] = (el, e) => {
  const rec = dayRec(today()); const o = originOf(el, e);
  if (S.settings.trackers.sleep) logSleep(val('ci-bed') || S.settings.bed, val('ci-wake') || S.settings.wake, 3, { origin: o });
  const en = +((document.querySelector('#ci-energy .on') || {}).dataset || {}).v || 3;
  const md = +((document.querySelector('#ci-mood .on') || {}).dataset || {}).v || 3;
  logMood(md, en, val('ci-note'), { origin: o });
  const first = !rec.checkin; rec.checkin = true; save(); closeSheet(); render();
  if (first) setTimeout(() => toast({ text: 'Checked in. Your daily spin is ready.', icon: '🎡', kind: 'good', action: { label: 'Spin', fn: () => ACT.spin() } }), 400);
};
ACT['survival-toggle'] = () => { const rec = dayRec(today()); rec.survival = !rec.survival; save(); render(); toast({ text: rec.survival ? 'Survival mode on. Only the basics count today.' : 'Survival mode off.', icon: '🛟' }); };
ACT['bounty-done'] = async (el, e) => {
  const id = el.dataset.id; const b = DATA.bounties.find(x => x.id === id); const o = originOf(el, e);
  if (b && b.photo) { const file = await pickPhoto(); if (file) await savePhoto(file, 'memory', b.text); }
  completeBounty(id, o);
};
ACT['bounty-reroll'] = () => { if (hasItem('reroll')) useItem('reroll'); else rerollBounties(false); render(); };
ACT['win-new'] = () => {
  openSheet({ title: '🏅 Log a win', body: `<p class="muted">Anything counts: answered a scary email, went outside, ate a real meal, helped someone.</p>
    <div class="field"><label for="win-t">What did you do?</label><input id="win-t" type="text" maxlength="140" placeholder="I finally..." autofocus></div>
    <h3 class="mini-h">Which stat?</h3><div class="chips" id="win-stat">${DATA.statOrder.map((s, i) => `<button class="chip ${i === 5 ? 'on' : ''}" data-act="pick-one" data-group="win-stat" data-v="${s}">${DATA.stats[s].icon} ${DATA.stats[s].name}</button>`).join('')}</div>
    <h3 class="mini-h">How hard was it?</h3><div class="chips" id="win-diff">${DATA.diffOrder.map((d, i) => `<button class="chip ${i === 1 ? 'on' : ''}" data-act="pick-one" data-group="win-diff" data-v="${d}">${DATA.diff[d].name} +${DATA.diff[d].xp}</button>`).join('')}</div>`,
    foot: `<button class="btn gold wide" data-act="win-save">Claim the XP</button>`,
    mount: sh => { const i = sh.querySelector('#win-t'); i.addEventListener('keydown', ev => { if (ev.key === 'Enter') ACT['win-save'](sh.querySelector('[data-act=win-save]')); }); } });
};
ACT['win-save'] = (el, e) => {
  const t = val('win-t').trim(); if (!t) { toast({ text: 'Write what you did first.', kind: 'bad' }); return; }
  const stat = (document.querySelector('#win-stat .on') || {}).dataset.v || 'spi';
  const diff = (document.querySelector('#win-diff .on') || {}).dataset.v || 'easy';
  closeSheet(); logWin(t, stat, diff, originOf(el, e));
};
ACT['laundry-next'] = () => laundryNext();
ACT['hp-info'] = () => {
  const v = vitalsNow();
  openSheet({ title: '❤️ Health points', body: `<p class="lead">HP is ${v.hp} of 100. It tracks today's basics: sleep, water, meals, and your core routine (the quests that also count in survival mode).</p><p class="muted">Low HP is a nudge, not a punishment. The fastest heals: drink a glass of water, eat something, finish one core quest.</p>`, foot: '<button class="btn gold wide" data-act="water-add">💧 Drink a glass now</button>' });
};
ACT['streak-info'] = () => {
  const fr = S.inventory.freeze || 0;
  openSheet({ title: '🔥 Streak', body: `<div class="big-stat"><b>${S.hero.streak}</b><span>day streak</span></div><p class="lead">Clear a day by scoring ${S.settings.streakMin} or more. Town days (${S.settings.restDays.map(d => DAY_SHORT[d]).join(', ') || 'none'}) pause the streak instead of breaking it.</p>
    <ul class="simple-list"><li><span>Best streak</span><b>${S.hero.bestStreak} days</b></li><li><span>Streak bonus</span><b>+${Math.round(Math.min(0.4, S.hero.streak * 0.02) * 100)}% XP</b></li><li><span>Streak Freezes</span><b>${fr}</b></li></ul>
    <p class="muted">A Streak Freeze is used automatically on a day that does not clear. Missed a few days? You respawn with bonus XP. Falling off is part of the game.</p>`, foot: `<button class="btn wide" data-act="go-sheet" data-tab="hero" data-sub="shop">Buy a Streak Freeze</button>` });
};
ACT['xp-info'] = () => {
  const li = levelInfo(S.hero.xp); const eta = levelETA(li.level + 1);
  openSheet({ title: '✨ Level ' + li.level, body: `<div class="big-stat"><b>${fmt(li.into)}</b><span>of ${fmt(li.need)} XP</span></div>${bar(li.pct, 'xp')}
    <ul class="simple-list"><li><span>Total XP</span><b>${fmt(S.hero.xp)}</b></li><li><span>Average per day (14 days)</span><b>${fmt(xpPerDay())}</b></li><li><span>Next level</span><b>${eta == null ? 'log a few days first' : eta === 0 ? 'any moment' : 'about ' + eta + ' day' + (eta > 1 ? 's' : '')}</b></li><li><span>Rested XP pool</span><b>${fmt(S.hero.rested)}</b></li><li><span>Skill points</span><b>${S.hero.sp}</b></li></ul>
    <p class="muted">Rested XP builds up on Town days and doubles your XP until the pool runs out, like resting at an inn.</p>` });
};
ACT['effect-info'] = (el) => {
  const e = activeEffects().find(x => x.id === el.dataset.id) || Object.assign({ id: el.dataset.id }, EFFECTS[el.dataset.id] || {});
  const pctTxt = e.xp ? (e.xp > 0 ? '+' : '') + Math.round(e.xp * 100) + '% XP' : '';
  let foot = '';
  if (e.cleanse === 'sleepdebt') foot = '<button class="btn gold wide" data-act="cleanse" data-w="sleepdebt">I napped or got 10 min of daylight</button>';
  if (e.cleanse === 'slip') foot = '<button class="btn gold wide" data-act="tool" data-id="breathe">Do 1 minute of box breathing</button><button class="btn wide" data-act="cleanse" data-w="slip">I took a 10-minute walk</button>';
  openSheet({ title: `${e.icon || ''} ${esc(e.name || 'Effect')}`, body: `<p class="lead">${esc(e.desc || '')}</p>${pctTxt ? `<p><span class="tag ${e.kind}">${pctTxt}</span></p>` : ''}${e.until ? `<p class="muted">${Math.max(1, Math.round((e.until - Date.now()) / 60000))} minutes left.</p>` : ''}`, foot });
};
ACT['cleanse'] = (el) => { cleanse(el.dataset.w); closeSheet(true); };
ACT['slip'] = () => { const rec = dayRec(today()); rec.slip = true; rec.cleanse.slip = false; save(); render(); toast({ text: 'Logged honestly. Cleanse the curse with a short walk or breathing.', icon: '🌀' }); };

/* ---------- Spin wheel ---------- */
function wheelSvg() {
  const n = DATA.wheel.length, r = 140, c = 150; let s = `<svg viewBox="0 0 300 300" class="wheel-svg" aria-hidden="true">`;
  DATA.wheel.forEach((w, i) => {
    const a0 = (i / n) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 1) / n) * Math.PI * 2 - Math.PI / 2;
    const x0 = c + r * Math.cos(a0), y0 = c + r * Math.sin(a0), x1 = c + r * Math.cos(a1), y1 = c + r * Math.sin(a1);
    s += `<path d="M${c},${c} L${x0.toFixed(1)},${y0.toFixed(1)} A${r},${r} 0 0 1 ${x1.toFixed(1)},${y1.toFixed(1)} Z" fill="${w.color}" stroke="#0F0D24" stroke-width="2"/>`;
    const am = (a0 + a1) / 2, tx = c + r * 0.66 * Math.cos(am), ty = c + r * 0.66 * Math.sin(am);
    s += `<g transform="translate(${tx.toFixed(1)},${ty.toFixed(1)}) rotate(${(am * 180 / Math.PI + 90).toFixed(1)})"><text text-anchor="middle" y="-4" font-size="22">${w.icon}</text><text text-anchor="middle" y="16" class="wheel-lab">${esc(w.label)}</text></g>`;
  });
  return s + `<circle cx="${c}" cy="${c}" r="26" fill="#17143A" stroke="#FFC94A" stroke-width="3"/><text x="${c}" y="${c + 7}" text-anchor="middle" font-size="20">✦</text></svg>`;
}
ACT['spin'] = () => {
  if (spinsLeft() <= 0) { toast({ text: 'No spins left today. Spin tickets give extra spins.', icon: '🎟️' }); return; }
  celebrate(() => showOverlay(`<div class="spin-ovl"><p class="kicker">Daily spin</p><div class="wheel-wrap"><div class="wheel-ptr"></div><div class="wheel" id="wheel">${wheelSvg()}</div></div><div id="spin-res" class="spin-res"></div><button class="btn gold wide" id="spin-go">Spin</button><button class="btn ghost wide" data-ovl-close id="spin-close" hidden>Collect</button></div>`, {
    cls: 'ovl-spin', dismiss: false,
    mount: (el) => {
      const go = el.querySelector('#spin-go');
      go.onclick = () => {
        const r = spinWheel(); if (!r) return; go.disabled = true; go.textContent = 'Spinning...';
        const segA = 360 / DATA.wheel.length; const jitter = (Math.random() - 0.5) * segA * 0.6;
        const target = 360 * 6 - (r.idx * segA + segA / 2) + jitter;
        const wh = el.querySelector('#wheel'); const dur = motionOK() ? 4200 : 600;
        wh.style.transition = `transform ${dur}ms cubic-bezier(.12,.68,.14,1)`; wh.style.transform = `rotate(${target}deg)`;
        let t = 0, gap = 40; const tick = () => { if (t > dur - 300) return; SFX.tick(); t += gap; gap = Math.min(420, gap * 1.09); setTimeout(tick, gap); }; if (motionOK()) tick();
        setTimeout(() => {
          SFX.spinEnd(); buzz([20, 40, 60]);
          el.querySelector('#spin-res').innerHTML = `<span class="spin-ic">${r.res.icon}</span><b>${esc(r.res.label)}</b>`;
          el.querySelector('#spin-res').classList.add('show');
          if (r.res.jackpot) { FX.confetti(null, null, 200, ['#FFC94A', '#FF9F43', '#FFFFFF']); SFX.level(); } else FX.burst(innerWidth / 2, innerHeight * 0.55, '#FFC94A', 24);
          go.hidden = true; el.querySelector('#spin-close').hidden = false; render();
          if (spinsLeft() > 0) { go.hidden = false; go.disabled = false; go.textContent = 'Spin again (' + spinsLeft() + ')'; wh.style.transition = 'none'; const cur = target % 360; wh.style.transform = `rotate(${cur}deg)`; }
        }, dur + 80);
      };
    }
  }));
};

/* ---------- Yesterday recap ---------- */
ACT['recap'] = () => {
  const y = S.meta.pendingRecap; if (!y) return; const rec = dayRec(y);
  const missing = questsForDay(y).filter(q => !rec.done[q.id]);
  const before = computeScore(y).score;
  openSheet({ title: '🌙 Seal yesterday', body: `<p class="lead">${prettyDate(y)}. Tap anything you actually did but forgot to check off. Forgetting to log is not the same as not doing.</p>
    <p class="muted">Score right now: <b id="recap-score">${before}</b></p>
    <div class="qlist" id="recap-list">${missing.length ? missing.map(q => `<button class="qrow recap-row" data-act="recap-pick" data-id="${q.id}" aria-pressed="false"><span class="qcheck">${ICON.check}</span><span class="qicon">${q.icon}</span><span class="qtext"><span class="qname">${esc(q.name)}</span></span><span class="qxp">+${xpFor(q)}</span></button>`).join('') : '<p class="muted">Everything was already checked. Nice.</p>'}</div>`,
    foot: `<button class="btn gold wide" data-act="recap-seal">Seal yesterday</button>` });
};
ACT['recap-pick'] = (el) => { const on = el.getAttribute('aria-pressed') !== 'true'; el.setAttribute('aria-pressed', on); el.classList.toggle('done', on); SFX.tick(); };
ACT['recap-seal'] = () => {
  const y = S.meta.pendingRecap; if (!y) { closeSheet(); return; }
  document.querySelectorAll('#recap-list [aria-pressed=true]').forEach(b => completeDaily(b.dataset.id, { k: y }));
  sealRecap(y); closeSheet();
  const r = S.days[y]; const g = gradeFor(r.raw);
  toast({ text: 'Yesterday sealed: ' + r.score + ' (' + g.g + ')' + (r.frozen ? '. Streak Freeze used.' : r.streakLost ? '. Streak reset, fresh start today.' : ''), icon: '🌙', kind: 'good' });
  render();
};

/* ---------- Photo picker helper ---------- */
function pickPhoto() {
  return new Promise(res => {
    const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.setAttribute('capture', 'environment');
    i.onchange = () => res(i.files && i.files[0] ? i.files[0] : null);
    i.addEventListener('cancel', () => res(null));
    i.click();
  });
}
