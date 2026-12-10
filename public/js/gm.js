/* IRL Online: the AI game master (Workers AI on your Cloudflare Worker, see src/ai-game.js).
   - Tell the game: say what you did in plain words; it becomes quests, water, wins... and you confirm first
   - Custom weeks: describe a week, get a full weekly event with lore and a fact-checked quiz
   - Weekly coach: a short recap of your week with two experiments for the next one
   Without AI each still works in a simpler way: a word matcher, no custom weeks, a recap from the numbers. */
'use strict';

const GM_SIZE = { small: 'easy', medium: 'medium', big: 'hard' };
function gmAI() { return BACKEND.online && BACKEND.ai; }

/* ================= Tell the game ================= */
function gmContext() {
  const k = today(), rec = dayRec(k);
  const quests = questsForDay(k).filter(q => !rec.done[q.id]).map(q => ({ i: q.id, n: q.name }))
    .concat(weeklies().filter(q => weeklyCount(q.id, k) < q.times && !rec.done[q.id]).map(q => ({ i: q.id, n: q.name + ' (weekly)' })))
    .concat(S.todos.filter(t => !t.done).slice(0, 25).map(t => ({ i: t.id, n: t.name })));
  const cur = typeof evCur === 'function' ? evCur() : null, th = cur && evTheme(cur.theme);
  const ev = th ? evMissions(th).filter(m => (cur.prog[m.id] || 0) < m.n).map(m => ({ i: m.id, t: m.t + ': ' + m.d }))
    .concat(evWilds(th).filter(m => evRevealed(cur, m.id) && !(cur.prog[m.id] >= 1)).map(m => ({ i: m.id, t: m.t + ': ' + m.d }))) : [];
  return { quests, ev, people: S.people.slice(0, 30).map(p => ({ i: p.id, n: p.name })), reps: DATA.heart ? DATA.heart.reps.map(r => ({ i: r.id, n: r.name })) : [] };
}
// Without AI: numbers for water, steps and sleep, quest names by their words, anything else as a win
function gmLocalParse(text, ctx) {
  const t = ' ' + text.toLowerCase().replace(/[^a-z0-9.,' ]+/g, ' ') + ' ', acts = [];
  const words = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6 };
  const w = t.match(/(\d+|a|an|one|two|three|four|five|six)\s+(?:glass(?:es)?|cups?|bottles?)\s+of\s+water/) || (/\bdr[ai]nk\w*\s+(?:some\s+)?water\b/.test(t) ? [0, '1'] : null);
  if (w) acts.push({ type: 'water', n: words[w[1]] || Math.min(12, +w[1] || 1) });
  const st = t.match(/(\d[\d,]{2,})\s*steps/); if (st) acts.push({ type: 'steps', n: +st[1].replace(/,/g, '') });
  const sl = t.match(/slept\s+(?:for\s+)?(\d+(?:\.\d)?)\s*(?:h|hours?)/); if (sl) acts.push({ type: 'sleep', hours: +sl[1] });
  const stem = s => s.replace(/(ing|ed|es|s)$/, '');
  const toks = s => s.toLowerCase().replace(/\(weekly\)/, '').split(/[^a-z0-9]+/).filter(x => x.length > 3 && !['your', 'with', 'from', 'that', 'this', 'today'].includes(x)).map(stem);
  const said = new Set(toks(text));
  for (const q of ctx.quests) { const k = toks(q.n); if (k.length && k.filter(x => said.has(x)).length / k.length >= 0.6) acts.push({ type: 'quest', id: q.i }); }
  if (!acts.length) acts.push({ type: 'win', text: text.trim().slice(0, 120), stat: guessStat(text), size: 'small' });
  return acts;
}
function gmActLabel(a) {
  const qn = id => { const q = findQuest(id) || S.todos.find(x => x.id === id); return q ? (q.icon ? q.icon + ' ' : '') + q.name : id; };
  if (a.type === 'quest') return 'Complete ' + qn(a.id);
  if (a.type === 'event') { const cur = evCur(), m = cur && evFind(evTheme(cur.theme), a.id); return '🎟️ Event mission: ' + (m ? m.t : a.id); }
  if (a.type === 'rep') { const r = DATA.heart.reps.find(x => x.id === a.id); return (r ? r.icon + ' ' : '') + 'Social rep: ' + (r ? r.name : a.id); }
  if (a.type === 'talk') { const p = S.people.find(x => x.id === a.id), it = DATA.interactionTypes[a.how] || DATA.interactionTypes.text; return it.icon + ' ' + it.name + ' ' + (p ? p.name : '') + (a.note ? ': ' + a.note : ''); }
  if (a.type === 'water') return '💧 ' + a.n + ' cup' + (a.n > 1 ? 's' : '') + ' of water';
  if (a.type === 'steps') return '👟 ' + fmt(a.n) + ' steps';
  if (a.type === 'sleep') return '😴 Slept ' + a.hours + ' h';
  if (a.type === 'mood') return ['😣', '😕', '😐', '🙂', '😄'][a.mood - 1] + ' Mood ' + a.mood + ' of 5, energy ' + a.energy + ' of 5';
  if (a.type === 'todo') return '⭐ New quest: ' + a.text;
  if (a.type === 'win') return '🏅 Win: ' + a.text;
  return a.type;
}
function gmApply(a) {
  const rec = dayRec(today());
  if (a.type === 'quest') { if (S.todos.some(t => t.id === a.id && !t.done)) completeTodo(a.id); else if (findQuest(a.id) && !rec.done[a.id]) completeDaily(a.id, {}); }
  else if (a.type === 'event') evStep(a.id, 1);
  else if (a.type === 'rep') heartRep(a.id, 1);
  else if (a.type === 'talk') logInteraction(a.id, a.how || 'text', a.note || '');
  else if (a.type === 'water') addWater(a.n);
  else if (a.type === 'steps') { if (a.n > rec.steps) setSteps(a.n); }
  else if (a.type === 'sleep') { if (!rec.sleep) { const w = hm(S.settings.wake), b = (w - Math.round(a.hours * 60) + 1440) % 1440; logSleep(pad2(Math.floor(b / 60)) + ':' + pad2(b % 60), S.settings.wake, 3); } }
  else if (a.type === 'mood') logMood(a.mood, a.energy, '');
  else if (a.type === 'todo') addTodo({ name: a.text, stat: guessStat(a.text) });
  else if (a.type === 'win') logWin(a.text, a.stat, GM_SIZE[a.size] || 'easy');
}
let GM_LOG = null;
ACT['gm-log'] = () => {
  closeSheet(true);
  openSheet({ title: '🗣️ Tell the game', body: `<p class="muted">Say what you did, the way you would tell a friend. ${IS_IOS ? 'Tap the mic on your keyboard to talk instead of typing.' : ''}</p>
    <div class="field"><textarea id="gm-text" rows="4" maxlength="800" placeholder="Drank two glasses of water, went to the gym, called Mom about Sunday, and I still need to email Dr. Reyes" autofocus></textarea></div>
    <p class="hint">${gmAI() ? 'The AI game master sorts it into quests and logs. You check the list before anything counts.' : 'AI is off, so this matches quest names, water, steps and sleep. Anything else becomes a win.'}</p>`,
    foot: '<button class="btn gold wide" data-act="gm-log-go">Read it</button>' });
};
ACT['gm-log-go'] = async (el) => {
  const box = document.getElementById('gm-text'), text = box ? box.value.trim() : ''; if (!text) return;
  el.disabled = true; el.textContent = 'Reading…';
  const ctx = gmContext(); let acts = null, say = '';
  if (gmAI()) { try { const r = await api('/api/ai/log', { text, ctx }); if (r && r.ok) { acts = r.actions; say = r.say; } } catch (e) { /* fall back */ } }
  if (!acts || !acts.length) acts = gmLocalParse(text, ctx);
  // check again here: only things that exist right now
  const ids = { quest: new Set(ctx.quests.map(x => x.i)), event: new Set(ctx.ev.map(x => x.i)), talk: new Set(ctx.people.map(x => x.i)), rep: new Set(ctx.reps.map(x => x.i)) };
  acts = acts.filter(a => !ids[a.type] || ids[a.type].has(a.id));
  GM_LOG = { acts, text };
  updateSheetBody(`${say ? `<p class="gm-say">${ic('spark')}<span>${esc(say)}</span></p>` : ''}<p class="muted">Untick anything that is not right.</p>
    <div class="gm-acts">${acts.map((a, i) => `<label class="toggle"><input type="checkbox" checked data-gm="${i}"><span>${esc(gmActLabel(a))}</span></label>`).join('')}</div>`);
  const foot = el.closest('.sheet').querySelector('.sheet-foot');
  if (foot) foot.innerHTML = `<button class="btn ghost" data-act="gm-log">Start over</button><button class="btn gold wide" data-act="gm-log-apply">Log ${acts.length === 1 ? 'it' : 'all ' + acts.length}</button>`;
};
ACT['gm-log-apply'] = () => {
  if (!GM_LOG) return;
  const keep = Array.from(document.querySelectorAll('[data-gm]')).filter(x => x.checked).map(x => GM_LOG.acts[+x.dataset.gm]);
  closeSheet(true);
  keep.forEach((a, i) => setTimeout(() => { try { gmApply(a); } catch (e) { console.error(e); } }, i * 260));
  if (keep.length) setTimeout(() => toast({ text: keep.length + ' thing' + (keep.length > 1 ? 's' : '') + ' logged. Nice.', icon: '🗣️', kind: 'good' }), keep.length * 260 + 200);
  GM_LOG = null;
};

/* ================= Custom weeks ================= */
const GM_IDEAS = ['Japanese food', 'astronomy', 'thrift stores', 'photography', 'old video games', 'local history', 'coffee', 'birds'];
let GM_WEEK = null;
function gmBuildTheme(w) {
  const base = DATA.events.find(t => t.id === w.look) || DATA.events[0];
  return { id: 'cx_' + uid().slice(0, 10), custom: true, base: base.id, name: w.name, short: w.short, icon: w.icon, stat: w.stat, tag: w.tag,
    font: base.font, fontSpec: base.fontSpec, pal: Object.assign({}, base.pal), ranks: w.ranks || base.ranks.slice(), missions: w.missions, wild: w.wild, lore: w.lore, at: Date.now() };
}
ACT['gm-week'] = () => {
  closeSheet(true);
  if (!gmAI()) { toast({ text: 'Custom weeks need Workers AI on your Cloudflare Worker. It is on by default; check the AI binding in wrangler.jsonc.', icon: '✨', kind: 'bad', ms: 8000 }); return; }
  const next = !!evCur();
  openSheet({ title: '✨ Make your own week', body: `<p class="muted">${next ? 'This week is already drawn. Your custom week becomes one of next Monday\'s cards, face up.' : 'Describe it in a few words. The game master writes 25 missions, 7 wildcards, a lore story and a quiz.'}</p>
    <div class="field"><label for="gm-topic">Week of…</label><input id="gm-topic" type="text" maxlength="160" placeholder="Japanese food" autofocus></div>
    <div class="chips">${GM_IDEAS.map(x => `<button class="chip" data-act="gm-idea" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div>`,
    foot: '<button class="btn gold wide" data-act="gm-week-go">Write my week</button>' });
};
ACT['gm-idea'] = (el) => { const i = document.getElementById('gm-topic'); if (i) { i.value = el.dataset.v; i.focus(); } };
ACT['gm-week-go'] = async (el) => {
  const i = document.getElementById('gm-topic'), topic = i ? i.value.trim() : ''; if (topic.length < 3) { toast({ text: 'Give it a few words.', icon: '✨' }); return; }
  el.disabled = true; el.textContent = 'Writing your week… (about 30 seconds)';
  updateSheetBody(`<div class="gm-wait"><span class="gm-orb" aria-hidden="true">${ic('spark')}</span><p>The game master is writing <b>Week of ${esc(topic)}</b>: missions, wildcards and the lore. Then a second pass fact-checks the quiz.</p></div>`);
  let r; try { r = await api('/api/ai/week', { topic }); } catch (e) { r = null; }
  if (!r || !r.ok) { updateSheetBody(`<p class="lead">${esc((r && r.error) || 'The AI did not answer. Try again in a minute.')}</p>`); el.closest('.sheet').querySelector('.sheet-foot').innerHTML = '<button class="btn gold wide" data-act="gm-week">Try again</button>'; return; }
  const th = gmBuildTheme(r.week); GM_WEEK = th; evLoadFont(th);
  const ms = evMissions(th), count = r => ms.filter(m => m.r === r).length;
  updateSheetBody(`<div class="gm-prev" style="${evVars(th)}">${evArtSvg(th)}<div class="gm-prev-t"><small>${th.icon} Your week</small><b>${esc(evWord(th))}</b><span>${esc(th.tag)}</span></div></div>
    <p class="muted">${count('c')} quick hits, ${count('r')} adventures, ${count('e')} big swings, ${count('l')} legend missions, ${th.wild.length} wildcards, and the lore "${esc(th.lore.title)}".</p>
    <ul class="gm-sample">${ms.filter((m, k) => [0, 12, 19, 23].includes(k)).map(m => `<li><b>${esc(m.t)}</b> ${esc(m.d)}</li>`).join('')}</ul>
    <p class="ai-note">${ic('spark')}<span>Made by the AI game master. The quiz was checked by a second AI pass${th.lore.dropped ? ', which removed ' + th.lore.dropped + ' question' + (th.lore.dropped > 1 ? 's' : '') : ''}.</span></p>`);
  const next = !!evCur();
  el.closest('.sheet').querySelector('.sheet-foot').innerHTML = `<button class="btn ghost" data-act="gm-week">Try another</button><button class="btn gold wide" data-act="gm-week-keep">${next ? 'Save for next Monday' : 'Play it this week'}</button>`;
};
ACT['gm-week-keep'] = () => {
  const th = GM_WEEK; if (!th) return;
  const E = evState(); E.customs = E.customs || []; E.customs.push(th);
  if (evCur()) { E.queued = th.id; save(true); closeSheet(true); toast({ text: th.name + ' is saved. It will be one of Monday\'s cards.', icon: '✨', kind: 'good' }); GM_WEEK = null; return; }
  const d = evDeal(); d.cards.push({ theme: th.id, ed: 'standard', custom: true });
  const cur = evPick(d.cards.length - 1);
  closeSheet(true); GM_WEEK = null;
  if (cur) { SFX.chest(); FX.confetti(null, innerHeight * 0.3, 120, [th.pal.a, th.pal.b, th.pal.c, '#FFFFFF']); go('event'); toast({ text: 'Your week begins: ' + th.name + '.', icon: th.icon, kind: 'good' }); }
};

/* ================= Weekly coach ================= */
// The week to look back on: this week until Sunday, and on Monday the week that just ended
function coachWeek() { const k = today(); return weekday(k) === 1 ? weekStart(addDays(k, -1)) : weekStart(k); }
function coachSummary(wk) {
  const days = [], qStats = {};
  for (let i = 0; i < 7; i++) {
    const k = addDays(wk, i); if (k > today()) break;
    const r = S.days[k], live = k === today(), sc = live ? computeScore(k) : null;
    const qs = questsForDay(k); qs.forEach(q => { const s = qStats[q.name] || (qStats[q.name] = { n: q.name, done: 0, of: 0 }); s.of++; if (r && r.done[q.id]) s.done++; });
    days.push({ day: DAY_SHORT[weekday(k)], score: live ? sc.score : r && r.sealed ? r.score : null, grade: live ? sc.grade.g : r ? r.grade : null, rest: isRest(k), done: r ? Object.keys(r.done).length : 0, of: qs.length, water: r ? r.water : 0, steps: r ? r.steps : 0, sleep: r && r.sleep ? r.sleep.hours : null, wins: r ? r.wins.length : 0 });
  }
  const list = Object.values(qStats).filter(x => x.of >= 2);
  const best = list.slice().sort((a, b) => b.done / b.of - a.done / a.of).slice(0, 3).map(x => x.n + ' ' + x.done + '/' + x.of);
  const missed = list.slice().sort((a, b) => a.done / a.of - b.done / b.of).slice(0, 3).map(x => x.n + ' ' + x.done + '/' + x.of);
  const cur = typeof evCur === 'function' ? evCur() : null, th = cur && evTheme(cur.theme);
  return { days, streak: S.hero.streak, cleared: days.filter(d => d.score != null && d.score >= S.settings.streakMin && !d.rest).length, best, missed,
    event: th ? { name: th.name, pct: Math.round(evPct(cur)) } : null, heartReps: typeof heartWeekReps === 'function' ? heartWeekReps() : 0, level: levelInfo(S.hero.xp).level };
}
function coachLocal(sum) {
  const scored = sum.days.filter(d => d.score != null && !d.rest), top = scored.slice().sort((a, b) => b.score - a.score)[0];
  const low = scored.slice().sort((a, b) => a.score - b.score)[0];
  const wins = [];
  if (sum.cleared) wins.push(sum.cleared + ' day' + (sum.cleared > 1 ? 's' : '') + ' cleared this week');
  if (top) wins.push('Best day: ' + top.day + ' with ' + top.score + ' points');
  if (sum.best[0]) wins.push('Most reliable: ' + sum.best[0]);
  if (sum.event) wins.push(sum.event.name + ' at ' + sum.event.pct + '%');
  return { title: sum.cleared >= 5 ? 'A strong week' : sum.cleared >= 3 ? 'A solid week' : 'A week to build on', wins: wins.slice(0, 3),
    pattern: low && top && low !== top ? low.day + ' was your hardest day (' + low.score + ') and ' + top.day + ' your best (' + top.score + ').' : 'Keep logging and patterns will show up here.',
    next: sum.missed[0] ? ['Give "' + sum.missed[0].replace(/ \d+\/\d+$/, '') + '" a tiny version you can do in two minutes', 'Pick one day to try Survival mode on purpose and see how it feels'] : ['Add one quest you have been putting off', 'Try a focus run before your hardest task'], local: true };
}
async function coachGet(force) {
  const wk = coachWeek(); S.coach = S.coach || {};
  if (S.coach[wk] && !force) return S.coach[wk];
  const sum = coachSummary(wk);
  let out = null;
  if (gmAI()) { try { const r = await api('/api/ai/coach', { summary: sum }); if (r && r.ok) out = r.coach; } catch (e) { /* fall back */ } }
  out = Object.assign(out || coachLocal(sum), { at: Date.now() });
  S.coach[wk] = out;
  for (const k of Object.keys(S.coach).sort().slice(0, -8)) delete S.coach[k];
  save();
  return out;
}
function coachHtml(c) {
  if (!c) return `<p class="muted">A short recap of your week: what went well, one pattern, and two small experiments for next week.</p><button class="btn sm gold" data-act="coach-get">${ic('spark')}Get my recap</button>`;
  return `<div class="coach"><h3 class="coach-t">${esc(c.title)}</h3>
    ${c.wins.length ? `<ul class="coach-wins">${c.wins.map(w => `<li>${esc(w)}</li>`).join('')}</ul>` : ''}
    ${c.pattern ? `<p class="coach-pat"><b>Pattern.</b> ${esc(c.pattern)}</p>` : ''}
    ${c.next.length ? `<p class="coach-next-h"><b>Try next week</b></p><ol class="coach-next">${c.next.map(w => `<li>${esc(w)}</li>`).join('')}</ol>` : ''}
    <p class="hint">${c.local ? 'Made from your numbers (AI is off).' : 'Written by the AI game master from your week\'s numbers.'} Updated ${ago(c.at)}. <button class="linkish" data-act="coach-get" data-force="1">Redo</button></p></div>`;
}
ACT['coach-get'] = async (el) => {
  const box = el.closest('.drawer-b, .coach-box') || el.parentElement;
  el.disabled = true; el.textContent = 'Reading your week…';
  const c = await coachGet(!!el.dataset.force);
  if (box) box.innerHTML = coachHtml(c);
};
// Today shows the coach on Sunday evening and Monday, and any day once a recap exists for this week
function coachDrawer() {
  const k = today(), wd = weekday(k), c = S.coach && S.coach[coachWeek()];
  if (!c && !((wd === 0 && nowMin() >= 17 * 60) || wd === 1)) return '';
  return drawer('coach', { icon: 'spark', color: 'var(--epic)', open: !c, title: 'Weekly coach', sub: c ? esc(c.title) : 'Your week in one minute', sum: c ? '' : 'New', body: coachHtml(c) });
}
