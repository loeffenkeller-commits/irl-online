/* IRL Online: Quests screen (one-offs, routine, legends, goals, bosses), focus runs, shatter. */
'use strict';

function guessStat(name) {
  const t = name.toLowerCase();
  if (/study|read|code|essay|exam|homework|class|learn|project|write|research|lecture|lab/.test(t)) return 'int';
  if (/gym|run|walk|workout|lift|yoga|bike|swim|bjj|stretch|hike/.test(t)) return 'str';
  if (/call|text|friend|mom|dad|family|birthday|date|party|meet/.test(t)) return 'cha';
  if (/eat|cook|sleep|doctor|dentist|water|meal|shower|meds|pharmacy/.test(t)) return 'vit';
  if (/journal|meditat|therapy|relax|gratitude|breath/.test(t)) return 'spi';
  return 'dis';
}
function dueLabel(q) {
  if (!q.due) return ''; const n = daysBetween(today(), q.due);
  const cls = n < 0 ? 'late' : n === 0 ? 'today' : n <= 2 ? 'soon' : '';
  return `<span class="due ${cls}">${n < 0 ? (-n) + 'd late' : relDay(q.due)}</span>`;
}

function todoRow(q) {
  const steps = q.steps || []; const sd = steps.filter(s => s.done).length;
  return `<div class="qrow todo ${q.done ? 'done' : ''} ${q.boss ? 'is-boss' : ''}" style="--c:${DATA.stats[q.stat].color}">
    <button class="qcheck" data-act="todo-toggle" data-id="${q.id}" aria-pressed="${q.done}" aria-label="${q.done ? 'Reopen' : 'Complete'}: ${esc(q.name)}">${ICON.check}</button>
    <button class="qmain" data-act="todo-open" data-id="${q.id}"><span class="qicon">${q.icon}</span><span class="qtext"><span class="qname">${esc(q.name)}</span>
      <span class="qmeta">${statChip(q.stat)}${pips(q.diff)}${dueLabel(q)}${steps.length ? `<span class="qtag">${sd}/${steps.length} steps</span>` : ''}${q.dreaded ? '<span class="qtag dread">dreaded +50%</span>' : ''}${q.boss ? '<span class="qtag boss">boss 2x</span>' : ''}</span></span>
      <span class="qxp">+${q.done && q.award ? q.award.xp : Math.round(DATA.diff[q.diff].xp * (q.boss ? 2 : 1) * (q.dreaded ? 1.5 : 1))}</span></button></div>`;
}

function questsTodo() {
  const open = S.todos.filter(q => !q.done), done = S.todos.filter(q => q.done);
  open.sort((a, b) => (a.due || '9999') < (b.due || '9999') ? -1 : (a.due || '9999') > (b.due || '9999') ? 1 : b.createdAt - a.createdAt);
  done.sort((a, b) => (b.doneAt || 0) - (a.doneAt || 0));
  const list = UI.todoFilter === 'done' ? done : open;
  return `<form class="quick-add" data-form="todo-quick"><input id="qa-in" type="text" placeholder="Add a quest and press Enter" maxlength="140" aria-label="New quest name" autocomplete="off"><button class="btn gold" type="submit">${ICON.plus}<span>Add</span></button></form>
    <div class="row-between"><div class="chips">${[['open', 'Open (' + open.length + ')'], ['done', 'Done (' + done.length + ')']].map(([id, l]) => `<button class="chip ${UI.todoFilter === id ? 'on' : ''}" data-act="todo-filter" data-f="${id}">${l}</button>`).join('')}</div><button class="btn sm ghost" data-act="shatter">🔨 Shatter a task</button></div>
    ${list.length ? `<div class="qlist">${list.slice(0, 200).map(todoRow).join('')}</div>` : (UI.todoFilter === 'done' ? empty('📜', 'Nothing finished yet', 'Completed quests land here.') : empty('🗡️', 'No open quests', 'Type anything above. Big scary task? Shatter it into tiny steps first.'))}`;
}

function routineView() {
  const groups = BLOCK_ORDER.map(b => ({ b, list: S.dailies.filter(q => (q.freq || 'daily') === 'daily' && q.block === b) })).filter(g => g.list.length);
  const wk = S.dailies.filter(q => q.freq === 'weekly');
  const schedTxt = q => { if (q.freq === 'weekly') return q.times + 'x a week'; const d = q.days || []; if (d.length === 7 || !d.length) return 'Every day'; if (d.join() === '1,2,3,4,5') return 'Weekdays'; if (d.join() === '0,6') return 'Weekends'; return d.map(x => DAY_SHORT[x]).join(' '); };
  const row = q => `<button class="rrow ${q.active === false ? 'paused' : ''}" data-act="daily-edit" data-id="${q.id}" style="--c:${DATA.stats[q.stat].color}"><span class="qicon">${q.icon}</span><span class="qtext"><span class="qname">${esc(q.name)}</span><span class="qmeta">${statChip(q.stat)}${pips(q.diff)}<span class="qtag">${schedTxt(q)}</span>${q.time ? `<span class="qtime">${fmtTime(q.time)}</span>` : ''}${q.core ? '<span class="qtag">core</span>' : ''}${q.active === false ? '<span class="qtag">paused</span>' : ''}</span></span><span class="chev">${ICON.chevron}</span></button>`;
  return `<div class="row-between"><p class="muted">Your daily loop. Tap a quest to edit its days, time, tiny version or if-then plan.</p></div>
    <div class="btn-row"><button class="btn gold" data-act="library">${ICON.plus}Add from library</button><button class="btn" data-act="daily-new">Create custom</button></div>
    ${groups.map(g => `<section class="sec"><h3 class="mini-h">${DATA.blocks[g.b].icon} ${DATA.blocks[g.b].name}</h3><div class="rlist">${g.list.map(row).join('')}</div></section>`).join('')}
    ${wk.length ? `<section class="sec"><h3 class="mini-h">📆 Weekly</h3><div class="rlist">${wk.map(row).join('')}</div></section>` : ''}
    ${!S.dailies.length ? empty('🧭', 'Empty routine', 'Pick a class preset in the library to start with a full routine.') : ''}`;
}

function legendsView() {
  const cards = DATA.legends.map(l => {
    const p = legendProgress(l); const active = S.legendsActive.includes(l.id);
    return `<button class="legend-card ${active ? 'active' : ''}" data-act="legend-open" data-id="${l.id}" style="--lc:${l.color}">${medal(l, p.tier, 76)}<span class="lg-name">${esc(l.name)}</span><span class="lg-tier">${p.tier ? DATA.tiers[p.tier - 1].name : 'Not started'}${active ? ', active' : ''}</span>${p.tier < 4 ? bar(p.pct, 'legend') + `<span class="lg-next">${Math.round(p.pct * 100)}% to ${DATA.tiers[p.next].name}</span>` : '<span class="lg-next">Maxed</span>'}</button>`;
  }).join('');
  return `<p class="muted">Original hero archetypes. Each legend tracks real habits and awards Bronze, Silver, Gold and Mythic trophies. Progress counts even if you never accept one. Accepting adds its starter quests.</p><div class="legend-grid">${cards}</div>`;
}

function goalPct(g) {
  if (g.kind === 'milestones') { const m = g.milestones || []; return m.length ? m.filter(x => x.done).length / m.length : 0; }
  const span = g.targetValue - g.startValue; if (!span) return 0; return clamp((g.current - g.startValue) / span, 0, 1);
}
function goalPace(g) {
  const total = Math.max(1, daysBetween(g.startDate, g.dueDate)); const el = clamp(daysBetween(g.startDate, today()), 0, total);
  const exp = el / total; const pct = goalPct(g); const diffDays = Math.round((pct - exp) * total);
  const left = daysBetween(today(), g.dueDate);
  return { exp, pct, diffDays, left, status: g.done ? 'done' : pct >= 1 ? 'done' : left < 0 ? 'overdue' : diffDays >= 1 ? 'ahead' : diffDays <= -2 ? 'behind' : 'on' };
}
function goalsView() {
  const list = S.goals.slice().sort((a, b) => (a.done - b.done) || (a.dueDate < b.dueDate ? -1 : 1));
  return `<p class="muted">Main story arcs: a goal, a deadline, and a timeline. Logging progress on or ahead of pace pays bonus XP.</p>
    <div class="btn-row"><button class="btn gold" data-act="goal-new">${ICON.plus}New goal</button><button class="btn ghost" data-act="tool" data-id="woop">🎯 WOOP a goal first</button></div>
    ${list.length ? list.map(g => { const p = goalPace(g); return `<button class="goal-card st-${p.status}" data-act="goal-open" data-id="${g.id}"><div class="gc-top"><span class="gc-ic">${esc(g.icon || '🎯')}</span><div class="gc-txt"><b>${esc(g.title)}</b><span class="muted">${g.done ? 'Completed' : p.left >= 0 ? p.left + ' days left' : 'Past due'}${g.kind === 'number' ? ', ' + fmt(g.current) + ' / ' + fmt(g.targetValue) + ' ' + esc(g.unit || '') : ''}</span></div><span class="gc-status">${{ ahead: 'Ahead ' + p.diffDays + 'd', behind: 'Behind ' + (-p.diffDays) + 'd', on: 'On pace', overdue: 'Overdue', done: 'Done' }[p.status]}</span></div>
      <div class="gc-bar">${bar(p.pct, 'goal')}<i class="pace" style="left:${(p.exp * 100).toFixed(1)}%" title="Where you should be today"></i></div></button>`; }).join('') : empty('🏔️', 'No goals yet', 'Set a goal with a deadline and the game builds the timeline: an ideal pace line and checkpoints.')}`;
}

function bossesView() {
  const b = ensureBoss(), d = bossDef(); const proj = S.todos.filter(q => q.boss);
  return `<section class="panel boss big ${b.defeated ? 'dead' : ''}"><div class="boss-row"><span class="boss-ic">${d.icon}</span><div class="boss-txt"><span class="kicker">Weekly boss, resets Monday</span><b>${esc(d.name)}</b><p class="muted">${esc(d.flavor)}</p></div></div><div class="boss-hp">${bar(b.hp / b.max, 'boss')}<span>${b.defeated ? 'Defeated' : fmt(b.hp) + ' / ' + fmt(b.max) + ' HP'}</span></div><p class="tiny-note">HP scales to your recent weeks. Every XP point you earn is damage. Reward: Epic Chest and 20 gems.</p></section>
    ${secH('Project bosses', '<button class="btn sm gold" data-act="todo-new" data-boss="1">' + ICON.plus + 'New boss</button>', 'Big projects with steps. Each step is a hit, the final blow is double XP and an Epic Chest.')}
    ${proj.length ? `<div class="qlist">${proj.map(q => { const st = q.steps || []; const hp = st.length ? 1 - st.filter(s => s.done).length / st.length : (q.done ? 0 : 1); return `<button class="proj-boss ${q.done ? 'dead' : ''}" data-act="todo-open" data-id="${q.id}"><span class="boss-ic sm">${q.icon}</span><span class="qtext"><b>${esc(q.name)}</b>${bar(hp, 'boss')}<span class="muted small">${q.done ? 'Defeated' : st.length ? st.filter(s => !s.done).length + ' steps of HP left' : 'Add steps to give it an HP bar'}${q.due ? ', ' + relDay(q.due) : ''}</span></span></button>`; }).join('')}</div>` : empty('☠️', 'No project bosses', 'Turn a big project like a final exam, an application or a move into a boss with steps as its HP.')}`;
}

VIEWS.quests = function () {
  const sub = UI.sub.quests;
  const body = sub === 'routine' ? routineView() : sub === 'legends' ? legendsView() : sub === 'goals' ? goalsView() : sub === 'bosses' ? bossesView() : questsTodo();
  return `<div class="view quests"><header class="view-h"><h1>Quest log</h1></header>${seg('quests', [['todo', 'Quests'], ['routine', 'Routine'], ['legends', 'Legends'], ['goals', 'Goals'], ['bosses', 'Bosses']], sub)}<div class="sub-body">${body}</div></div>`;
};

/* ================= Todo actions ================= */
ACT['todo-filter'] = el => { UI.todoFilter = el.dataset.f; render(); };
ACT['todo-toggle'] = (el, e) => { const q = S.todos.find(x => x.id === el.dataset.id); if (!q) return; if (q.done) { reopenTodo(q.id); SFX.undo(); } else completeTodo(q.id, originOf(el, e)); };
function todoForm(q) {
  const steps = q.steps || [];
  return `<div class="field"><label for="td-name">Quest</label><input id="td-name" type="text" maxlength="140" value="${esc(q.name)}" autofocus></div>
    <div class="field"><label>Icon</label><div class="emoji-pick" id="td-icon">${DATA.questIcons.map(ic => `<button class="chip ${ic === q.icon ? 'on' : ''}" data-act="pick-one" data-group="td-icon" data-v="${ic}">${ic}</button>`).join('')}</div></div>
    <div class="field"><label>Stat</label><div class="chips" id="td-stat">${DATA.statOrder.map(s => `<button class="chip ${s === q.stat ? 'on' : ''}" data-act="pick-one" data-group="td-stat" data-v="${s}">${DATA.stats[s].icon} ${DATA.stats[s].short}</button>`).join('')}</div></div>
    <div class="field"><label>Difficulty</label><div class="chips" id="td-diff">${DATA.diffOrder.map(d => `<button class="chip ${d === q.diff ? 'on' : ''}" data-act="pick-one" data-group="td-diff" data-v="${d}">${DATA.diff[d].name}</button>`).join('')}</div></div>
    <div class="field"><label for="td-due">Due date</label><div class="field-inline"><input id="td-due" type="date" value="${esc(q.due || '')}"><button class="chip" data-act="set-due" data-d="0">Today</button><button class="chip" data-act="set-due" data-d="1">Tomorrow</button><button class="chip" data-act="set-due" data-d="">None</button></div></div>
    <div class="field"><label>Steps <span class="muted">(each one pays XP)</span></label><div id="td-steps" class="step-edit">${steps.map((s, i) => `<div class="step-line"><input type="text" value="${esc(s.t)}" data-i="${i}" ${s.done ? 'data-done="1"' : ''} maxlength="140" aria-label="Step ${i + 1}"><button class="icon-btn sm" data-act="step-del" data-i="${i}" aria-label="Remove step">${ICON.close}</button></div>`).join('')}</div>
      <div class="btn-row"><button class="btn sm" data-act="step-add">${ICON.plus}Add step</button><button class="btn sm ghost" data-act="step-shatter">🔨 Auto-shatter</button></div></div>
    <div class="field"><label for="td-est">How long do you think it takes? (minutes, optional)</label><input id="td-est" type="number" min="0" inputmode="numeric" value="${q.estimate || ''}" placeholder="Guess, then time it in a focus run"></div>
    <label class="toggle"><input type="checkbox" id="td-dread" ${q.dreaded ? 'checked' : ''}><span>I'm dreading this one <small>+50% XP and counts for the Phoenix legend</small></span></label>
    <label class="toggle"><input type="checkbox" id="td-boss" ${q.boss ? 'checked' : ''}><span>Make it a project boss <small>2x XP and an Epic Chest on the final blow</small></span></label>
    <div class="field"><label for="td-notes">Notes</label><textarea id="td-notes" rows="3" maxlength="2000">${esc(q.notes || '')}</textarea></div>`;
}
function readTodoForm(base) {
  const steps = $$('#td-steps input').map(i => ({ t: i.value.trim(), done: i.dataset.done === '1' })).filter(s => s.t);
  const old = base.steps || [];
  steps.forEach(s => { const o = old.find(x => x.t === s.t); if (o) { s.done = o.done; s.paid = o.paid; } });
  return Object.assign(base, {
    name: val('td-name').trim() || 'Quest', icon: (document.querySelector('#td-icon .on') || {}).dataset ? document.querySelector('#td-icon .on').dataset.v : base.icon,
    stat: (document.querySelector('#td-stat .on') || {}).dataset.v || base.stat, diff: (document.querySelector('#td-diff .on') || {}).dataset.v || base.diff,
    due: val('td-due'), steps, estimate: num('td-est', 0), dreaded: $('#td-dread').checked, boss: $('#td-boss').checked, notes: val('td-notes'), u: Date.now()
  });
}
ACT['todo-new'] = (el) => {
  const draft = { id: null, name: '', icon: el && el.dataset.boss ? '☠️' : '⭐', stat: 'dis', diff: el && el.dataset.boss ? 'hard' : 'easy', due: '', steps: [], boss: !!(el && el.dataset.boss), dreaded: false, notes: '' };
  openSheet({ title: draft.boss ? '☠️ New project boss' : '⭐ New quest', body: todoForm(draft), foot: `<button class="btn gold wide" data-act="todo-save">Add quest</button>`, mount: sh => { sh._draft = draft; } });
};
ACT['todo-open'] = (el) => {
  const q = S.todos.find(x => x.id === el.dataset.id); if (!q) return;
  const steps = q.steps || [];
  openSheet({
    title: `<span class="sheet-ic">${q.icon}</span>${esc(q.name)}`,
    body: `<div class="q-detail"><div class="qd-meta">${statChip(q.stat)}${pips(q.diff)}${dueLabel(q)}</div>
      ${steps.length ? `<h3 class="mini-h">Steps</h3><div class="steps">${steps.map((s, i) => `<button class="step ${s.done ? 'done' : ''}" data-act="step-toggle" data-id="${q.id}" data-i="${i}"><span class="qcheck">${ICON.check}</span><span>${esc(s.t)}</span></button>`).join('')}</div>` : ''}
      ${q.notes ? `<p class="notes">${esc(q.notes)}</p>` : ''}
      <div class="action-list">
        <button class="act-row gold" data-act="todo-toggle" data-id="${q.id}">${q.done ? '↩️ Reopen' : '✅ Complete quest'}</button>
        ${!q.done ? `<button class="act-row" data-act="focus-new" data-tid="${q.id}">🕯️ Focus run on this</button><button class="act-row" data-act="tool" data-id="launch" data-text="${esc(steps.find(s => !s.done) ? steps.find(s => !s.done).t : q.name)}">🚀 Just start (2 minutes)</button>` : ''}
        <button class="act-row" data-act="todo-edit" data-id="${q.id}">✏️ Edit</button>
        <button class="act-row danger" data-act="todo-del" data-id="${q.id}">🗑️ Delete</button>
      </div></div>`
  });
};
ACT['todo-edit'] = (el) => { const q = S.todos.find(x => x.id === el.dataset.id); if (!q) return; closeSheet(); openSheet({ title: '✏️ Edit quest', body: todoForm(q), foot: `<button class="btn gold wide" data-act="todo-save" data-id="${q.id}">Save</button>` }); };
ACT['todo-save'] = (el) => {
  if (el.dataset.id) { const q = S.todos.find(x => x.id === el.dataset.id); if (q) readTodoForm(q); save(); closeSheet(); render(); return; }
  const base = { name: '', icon: '⭐', stat: 'dis', diff: 'easy', steps: [] };
  const q = readTodoForm(base); if (!val('td-name').trim()) { toast({ text: 'Give the quest a name.', kind: 'bad' }); return; }
  addTodo(q); closeSheet(); SFX.soft();
};
ACT['todo-del'] = (el) => { const q = S.todos.find(x => x.id === el.dataset.id); if (!q) return; confirmSheet('Delete quest?', '"' + q.name + '" will be removed. XP already earned stays.', 'Delete', () => { deleteTodo(q.id); closeSheet(true); }, true); };
ACT['set-due'] = (el) => { const i = document.getElementById('td-due'); i.value = el.dataset.d === '' ? '' : addDays(today(), +el.dataset.d); };
ACT['step-add'] = () => { const box = document.getElementById('td-steps'); const n = box.children.length; const d = document.createElement('div'); d.className = 'step-line'; d.innerHTML = `<input type="text" data-i="${n}" maxlength="140" aria-label="Step ${n + 1}"><button class="icon-btn sm" data-act="step-del" data-i="${n}" aria-label="Remove step">${ICON.close}</button>`; box.appendChild(d); d.querySelector('input').focus(); };
ACT['step-del'] = (el) => { el.closest('.step-line').remove(); };
ACT['step-shatter'] = async () => {
  const name = val('td-name').trim(); if (!name) { toast({ text: 'Name the quest first.', kind: 'bad' }); return; }
  const steps = await shatter(name); const box = document.getElementById('td-steps');
  box.innerHTML = steps.map((s, i) => `<div class="step-line"><input type="text" value="${esc(s)}" data-i="${i}" maxlength="140" aria-label="Step ${i + 1}"><button class="icon-btn sm" data-act="step-del" data-i="${i}" aria-label="Remove step">${ICON.close}</button></div>`).join('');
};
ACT['step-toggle'] = (el, e) => { toggleStep(el.dataset.id, +el.dataset.i, originOf(el, e)); el.classList.toggle('done'); const q = S.todos.find(x => x.id === el.dataset.id); if (q && q.steps.length && q.steps.every(s => s.done) && !q.done) toast({ text: 'All steps done. Finish the quest for the big XP!', icon: '⚔️', kind: 'good', action: { label: 'Complete', fn: () => { completeTodo(q.id); closeSheet(true); } } }); };

/* ================= Dailies (routine) ================= */
function dailyForm(q) {
  const days = q.days || [0, 1, 2, 3, 4, 5, 6];
  return `<div class="field"><label for="dq-name">Quest</label><input id="dq-name" type="text" maxlength="100" value="${esc(q.name)}"></div>
    <div class="field"><label>Icon</label><div class="emoji-pick" id="dq-icon">${Array.from(new Set([q.icon].concat(DATA.questIcons))).map(ic => `<button class="chip ${ic === q.icon ? 'on' : ''}" data-act="pick-one" data-group="dq-icon" data-v="${ic}">${ic}</button>`).join('')}</div></div>
    <div class="field"><label>Stat</label><div class="chips" id="dq-stat">${DATA.statOrder.map(s => `<button class="chip ${s === q.stat ? 'on' : ''}" data-act="pick-one" data-group="dq-stat" data-v="${s}">${DATA.stats[s].icon} ${DATA.stats[s].short}</button>`).join('')}</div></div>
    <div class="field"><label>Difficulty</label><div class="chips" id="dq-diff">${DATA.diffOrder.map(d => `<button class="chip ${d === q.diff ? 'on' : ''}" data-act="pick-one" data-group="dq-diff" data-v="${d}">${DATA.diff[d].name}</button>`).join('')}</div></div>
    <div class="field"><label>Time of day</label><div class="chips" id="dq-block">${BLOCK_ORDER.map(b => `<button class="chip ${b === q.block ? 'on' : ''}" data-act="pick-one" data-group="dq-block" data-v="${b}">${DATA.blocks[b].icon} ${DATA.blocks[b].name}</button>`).join('')}</div></div>
    <div class="field"><label>How often</label><div class="chips" id="dq-freq"><button class="chip ${q.freq !== 'weekly' ? 'on' : ''}" data-act="pick-one" data-group="dq-freq" data-v="daily">On certain days</button><button class="chip ${q.freq === 'weekly' ? 'on' : ''}" data-act="pick-one" data-group="dq-freq" data-v="weekly">X times a week</button></div></div>
    <div class="field"><label>Days (for "on certain days")</label><div class="chips days" id="dq-days">${[1, 2, 3, 4, 5, 6, 0].map(d => `<button class="chip ${days.includes(d) ? 'on' : ''}" data-act="toggle-chip" data-v="${d}">${DAY_SHORT[d]}</button>`).join('')}</div></div>
    <div class="field"><label for="dq-times">Times per week (for weekly quests)</label><input id="dq-times" type="number" min="1" max="7" value="${q.times || 1}" inputmode="numeric"></div>
    <div class="field"><label for="dq-time">Reminder time (optional)</label><input id="dq-time" type="time" value="${esc(q.time || '')}"></div>
    <div class="field"><label for="dq-tiny">Tiny version (counts for half)</label><input id="dq-tiny" type="text" maxlength="120" value="${esc(q.tiny || '')}" placeholder="The 2-minute version, e.g. put on running shoes"></div>
    <div class="field"><label for="dq-if">If-then plan</label><input id="dq-if" type="text" maxlength="160" value="${esc(q.ifThen || '')}" placeholder="If I finish dinner, then I lay out my outfit"><p class="hint">Tie the quest to something you already do. The cue does the remembering.</p></div>
    <label class="toggle"><input type="checkbox" id="dq-core" ${q.core ? 'checked' : ''}><span>Core basic <small>Still counts in survival mode</small></span></label>
    <label class="toggle"><input type="checkbox" id="dq-active" ${q.active !== false ? 'checked' : ''}><span>Active <small>Turn off to pause without deleting</small></span></label>`;
}
ACT['toggle-chip'] = el => { el.classList.toggle('on'); };
function readDailyForm(q) {
  const pickV = id => (document.querySelector('#' + id + ' .on') || { dataset: {} }).dataset.v;
  q.name = val('dq-name').trim() || q.name || 'Quest'; q.icon = pickV('dq-icon') || q.icon || '⭐';
  q.stat = pickV('dq-stat') || q.stat; q.diff = pickV('dq-diff') || q.diff; q.block = pickV('dq-block') || q.block;
  q.freq = pickV('dq-freq') || 'daily'; q.days = $$('#dq-days .chip.on').map(c => +c.dataset.v).sort();
  if (q.freq === 'daily' && !q.days.length) q.days = [0, 1, 2, 3, 4, 5, 6];
  q.times = clamp(num('dq-times', 1), 1, 7); q.time = val('dq-time'); q.tiny = val('dq-tiny').trim(); q.ifThen = val('dq-if').trim();
  q.core = $('#dq-core').checked; q.active = $('#dq-active').checked; q.u = Date.now();
  return q;
}
ACT['daily-edit'] = (el) => {
  const q = S.dailies.find(x => x.id === el.dataset.id); if (!q) return; closeSheet(true);
  openSheet({ title: '✏️ Edit routine quest', body: dailyForm(q), foot: `<button class="btn danger ghost" data-act="daily-del" data-id="${q.id}">${ICON.trash}</button><button class="btn gold wide" data-act="daily-save" data-id="${q.id}">Save</button>` });
};
ACT['daily-new'] = () => { const q = { name: '', icon: '⭐', stat: 'dis', diff: 'easy', block: 'anytime', freq: 'daily', days: [0, 1, 2, 3, 4, 5, 6], times: 1 }; openSheet({ title: '⭐ Custom routine quest', body: dailyForm(q), foot: `<button class="btn gold wide" data-act="daily-save">Add to routine</button>` }); };
ACT['daily-save'] = (el) => {
  if (el.dataset.id) { const q = S.dailies.find(x => x.id === el.dataset.id); if (q) readDailyForm(q); }
  else { if (!val('dq-name').trim()) { toast({ text: 'Name the quest first.', kind: 'bad' }); return; } const q = readDailyForm({ id: 'q_' + uid(), tags: [], created: Date.now() }); S.dailies.push(q); }
  save(); closeSheet(); render(); SFX.soft();
};
ACT['daily-del'] = (el) => { const q = S.dailies.find(x => x.id === el.dataset.id); if (!q) return; confirmSheet('Remove from routine?', '"' + q.name + '" leaves your routine. Past history stays in your stats. Tip: pausing keeps it around.', 'Remove', () => { S.dailies = S.dailies.filter(x => x.id !== q.id); S.deleted[q.id] = Date.now(); save(); closeSheet(true); render(); }, true); };

/* ---------- Library ---------- */
function libraryBody() {
  const qy = UI.libQuery.toLowerCase(); const cat = UI.libCat;
  const items = DATA.library.filter(t => (!qy || t.name.toLowerCase().includes(qy)) && (cat === 'all' || (cat === 'weekly' ? t.freq === 'weekly' : t.freq !== 'weekly' && t.block === cat)));
  const has = new Set(S.dailies.map(q => q.lib));
  return `<div class="field"><input id="lib-q" type="search" placeholder="Search quests" value="${esc(UI.libQuery)}" aria-label="Search quest library"></div>
    <div class="chips">${[['all', 'All'], ...BLOCK_ORDER.map(b => [b, DATA.blocks[b].name]), ['weekly', 'Weekly']].map(([id, l]) => `<button class="chip ${cat === id ? 'on' : ''}" data-act="lib-cat" data-c="${id}">${l}</button>`).join('')}</div>
    <div class="lib-list">${items.map(t => `<div class="lib-row" style="--c:${DATA.stats[t.stat].color}"><span class="qicon">${t.icon}</span><span class="qtext"><span class="qname">${esc(t.name)}</span><span class="qmeta">${statChip(t.stat)}${pips(t.diff)}${t.freq === 'weekly' ? `<span class="qtag">${t.times}x a week</span>` : ''}${t.core ? '<span class="qtag">core</span>' : ''}${t.auto ? '<span class="qtag">auto</span>' : ''}</span></span>${has.has(t.id) ? '<span class="added">Added</span>' : `<button class="btn sm" data-act="lib-add" data-id="${t.id}">${ICON.plus}Add</button>`}</div>`).join('') || '<p class="muted">No matches. Create a custom quest instead.</p>'}</div>
    <h3 class="mini-h">Class presets</h3><p class="muted small">Adds every quest from a preset that you don't already have.</p>
    <div class="class-grid small">${DATA.classOrder.map(id => { const c = DATA.classes[id]; return `<button class="class-card" data-act="class-apply" data-id="${id}"><span class="cc-ic">${c.icon}</span><b>${c.name}</b><span>${c.sub}</span></button>`; }).join('')}</div>`;
}
ACT['library'] = () => { openSheet({ title: '📚 Quest library', body: libraryBody(), mount: sh => { const i = sh.querySelector('#lib-q'); if (i) i.addEventListener('input', () => { UI.libQuery = i.value; const pos = i.selectionStart; updateSheetBody(libraryBody()); const ni = document.getElementById('lib-q'); ni.focus(); ni.setSelectionRange(pos, pos); }); } }); };
ACT['lib-cat'] = el => { UI.libCat = el.dataset.c; updateSheetBody(libraryBody()); };
ACT['lib-add'] = (el) => { const q = addDailyFromLib(el.dataset.id); save(); SFX.soft(); updateSheetBody(libraryBody()); render(); toast({ text: q.name + ' added to your routine.', icon: q.icon }); };
ACT['class-apply'] = (el) => { const before = S.dailies.length; applyClass(el.dataset.id); save(); updateSheetBody(libraryBody()); render(); toast({ text: (S.dailies.length - before) + ' quests added from the ' + DATA.classes[el.dataset.id].name + ' preset.', icon: DATA.classes[el.dataset.id].icon }); };

/* ================= Legends ================= */
ACT['legend-open'] = (el) => {
  const l = DATA.legends.find(x => x.id === el.dataset.id); if (!l) return; const p = legendProgress(l); const active = S.legendsActive.includes(l.id);
  openSheet({ title: `${esc(l.name)}`, body: `<div class="legend-detail" style="--lc:${l.color}">${medal(l, p.tier, 110)}<p class="lore">${esc(l.lore)}</p>
    <div class="tier-row">${DATA.tiers.map((t, i) => `<span class="tier-pill ${p.tier > i ? 'got' : ''}" style="--tc:${t.color}">${t.name}</span>`).join('')}</div>
    <h3 class="mini-h">${p.tier >= 4 ? 'Maxed out' : 'Objectives for ' + DATA.tiers[p.next].name}</h3>
    ${l.objectives.map((o, j) => { const tgt = o.t[Math.min(3, p.next)]; return `<div class="obj"><div class="obj-top"><span>${esc(o.label)}</span><b>${p.vals[j]} / ${tgt}</b></div>${bar(p.vals[j] / tgt, 'legend')}</div>`; }).join('')}
    <h3 class="mini-h">Rewards</h3><ul class="simple-list">${DATA.tiers.map((t, i) => `<li><span>${t.name}</span><b>${t.gems} gems, ${DATA.items[t.chest].name}${i === 2 ? ', title' : i === 3 ? ', mythic title' : ''}</b></li>`).join('')}</ul>
    ${l.starter.length ? `<p class="muted small">Starter quests: ${l.starter.map(id => DATA.libById[id] ? DATA.libById[id].icon + ' ' + DATA.libById[id].name : '').join(', ')}</p>` : '<p class="muted small">This legend tracks itself: it rewards comebacks, dreaded quests done anyway, and survival days.</p>'}</div>`,
    foot: active ? `<button class="btn wide" data-act="legend-drop" data-id="${l.id}">Unpin legend</button>` : `<button class="btn gold wide" data-act="legend-accept" data-id="${l.id}">Accept legend</button>` });
};
ACT['legend-accept'] = (el) => { const n = acceptLegend(el.dataset.id); closeSheet(); SFX.achieve(); toast({ text: 'Legend accepted.' + (n ? ' ' + n + ' starter quests added to your routine.' : ''), icon: '⚔️', kind: 'good' }); };
ACT['legend-drop'] = (el) => { S.legendsActive = S.legendsActive.filter(x => x !== el.dataset.id); save(); closeSheet(); render(); };

/* ================= Goals ================= */
function goalForm(g) {
  return `<div class="field"><label for="g-title">Goal</label><input id="g-title" type="text" maxlength="100" value="${esc(g.title || '')}" placeholder="Run a 5K, land an internship, save $500"></div>
    <div class="field-row"><div class="field"><label for="g-icon">Icon</label><input id="g-icon" type="text" maxlength="4" value="${esc(g.icon || '🎯')}"></div><div class="field"><label for="g-due">Deadline</label><input id="g-due" type="date" value="${esc(g.dueDate || addDays(today(), 60))}"></div></div>
    <div class="field"><label>Track it by</label><div class="chips" id="g-kind"><button class="chip ${g.kind !== 'milestones' ? 'on' : ''}" data-act="pick-one" data-group="g-kind" data-v="number">A number</button><button class="chip ${g.kind === 'milestones' ? 'on' : ''}" data-act="pick-one" data-group="g-kind" data-v="milestones">Milestones</button></div></div>
    <div class="field-row"><div class="field"><label for="g-start">Start value</label><input id="g-start" type="number" step="any" value="${g.startValue != null ? g.startValue : 0}"></div><div class="field"><label for="g-target">Target</label><input id="g-target" type="number" step="any" value="${g.targetValue != null ? g.targetValue : 100}"></div><div class="field"><label for="g-unit">Unit</label><input id="g-unit" type="text" maxlength="12" value="${esc(g.unit || '')}" placeholder="km, $, hrs"></div></div>
    <div class="field"><label for="g-ms">Milestones (one per line, for milestone goals)</label><textarea id="g-ms" rows="4" placeholder="Update resume&#10;Apply to 10 places&#10;First interview">${esc((g.milestones || []).map(m => m.t).join('\n'))}</textarea><p class="hint">Dates are spread evenly from today to the deadline, so you get a real timeline.</p></div>
    <div class="field"><label for="g-why">Why does this matter to you?</label><textarea id="g-why" rows="2" maxlength="300">${esc(g.why || '')}</textarea></div>
    <details class="woop" ${g.woop && g.woop.obstacle ? 'open' : ''}><summary>WOOP it (optional, but it works)</summary>
      <div class="field"><label for="g-wo">Best outcome</label><input id="g-wo" type="text" maxlength="200" value="${esc((g.woop || {}).outcome || '')}"></div>
      <div class="field"><label for="g-wob">Main obstacle inside you</label><input id="g-wob" type="text" maxlength="200" value="${esc((g.woop || {}).obstacle || '')}" placeholder="I get overwhelmed and avoid it"></div>
      <div class="field"><label for="g-wp">Plan: if obstacle, then...</label><input id="g-wp" type="text" maxlength="200" value="${esc((g.woop || {}).plan || '')}" placeholder="If I feel overwhelmed, then I do one 10-minute step"></div></details>`;
}
function readGoal(g) {
  g.title = val('g-title').trim() || 'Goal'; g.icon = val('g-icon').trim() || '🎯'; g.dueDate = val('g-due') || addDays(today(), 60);
  g.kind = (document.querySelector('#g-kind .on') || { dataset: { v: 'number' } }).dataset.v;
  g.startValue = num('g-start', 0); g.targetValue = num('g-target', 100); g.unit = val('g-unit').trim();
  if (g.current == null) g.current = g.startValue;
  const lines = val('g-ms').split('\n').map(s => s.trim()).filter(Boolean);
  const old = g.milestones || []; const start = g.startDate || today(); const span = Math.max(1, daysBetween(start, g.dueDate));
  g.milestones = lines.map((t, i) => { const o = old.find(m => m.t === t); return o || { id: 'm_' + uid(), t, done: false, due: addDays(start, Math.round(span * (i + 1) / lines.length)) }; });
  g.why = val('g-why').trim(); g.woop = { outcome: val('g-wo').trim(), obstacle: val('g-wob').trim(), plan: val('g-wp').trim() };
  g.u = Date.now(); return g;
}
ACT['goal-new'] = () => openSheet({ title: '🏔️ New goal', body: goalForm({}), foot: '<button class="btn gold wide" data-act="goal-save">Create goal and timeline</button>' });
ACT['goal-save'] = (el) => {
  if (!val('g-title').trim()) { toast({ text: 'Name your goal.', kind: 'bad' }); return; }
  if (el.dataset.id) { const g = S.goals.find(x => x.id === el.dataset.id); if (g) readGoal(g); }
  else { const g = readGoal({ id: 'g_' + uid(), startDate: today(), log: [], done: false }); S.goals.unshift(g); award({ base: 15, stat: 'dis', src: 'goal', noLoot: true, label: 'Goal set' }); }
  save(); closeSheet(true); render();
};
ACT['goal-open'] = (el) => {
  const g = S.goals.find(x => x.id === el.dataset.id); if (!g) return; const p = goalPace(g);
  const statusTxt = { ahead: `You're ${p.diffDays} days ahead of pace.`, behind: `You're ${-p.diffDays} days behind pace. One focused session closes the gap.`, on: "Right on pace.", overdue: 'Past the deadline. Move the date or finish it: both are fine.', done: 'Completed. Legendary.' }[p.status];
  let need = '';
  if (g.kind === 'number' && !g.done && p.left > 0) { const remaining = g.targetValue - g.current; need = `<p class="muted">To finish on time: about ${fmt(Math.abs(remaining / p.left) * 7)} ${esc(g.unit)} per week.</p>`; }
  openSheet({ title: `${esc(g.icon || '🎯')} ${esc(g.title)}`, body: `<div class="goal-detail st-${p.status}"><p class="lead">${statusTxt}</p>${need}
    ${g.kind === 'number' ? chartGoal(g) : ''}
    ${g.kind === 'number' && !g.done ? `<div class="field-inline"><input id="g-log" type="number" step="any" placeholder="New value" aria-label="New value" value=""><button class="btn gold" data-act="goal-log" data-id="${g.id}">Log progress</button></div><p class="hint">Current: ${fmt(g.current)} ${esc(g.unit)}. Target: ${fmt(g.targetValue)} by ${prettyDate(g.dueDate, 'short')}.</p>` : ''}
    ${(g.milestones || []).length ? `<h3 class="mini-h">Timeline</h3><ol class="timeline">${g.milestones.map(m => { const late = !m.done && m.due < today(); return `<li class="${m.done ? 'done' : ''} ${late ? 'late' : ''}"><button class="tl-dot" data-act="ms-toggle" data-g="${g.id}" data-m="${m.id}" aria-pressed="${m.done}" aria-label="Toggle milestone">${ICON.check}</button><div><b>${esc(m.t)}</b><span>${m.done ? 'Done ' + prettyDate(dateKey(new Date(m.doneAt)), 'short') : 'By ' + prettyDate(m.due, 'short')}${late ? ', late' : ''}</span></div></li>`; }).join('')}</ol>` : ''}
    ${g.why ? `<p class="why">"${esc(g.why)}"</p>` : ''}${g.woop && g.woop.plan ? `<p class="qif big">${esc(g.woop.plan)}</p>` : ''}</div>`,
    foot: `<button class="btn ghost" data-act="goal-del" data-id="${g.id}">${ICON.trash}</button><button class="btn" data-act="goal-edit" data-id="${g.id}">Edit</button>${!g.done ? `<button class="btn gold" data-act="goal-done" data-id="${g.id}">Mark complete</button>` : ''}` });
};
ACT['goal-edit'] = (el) => { const g = S.goals.find(x => x.id === el.dataset.id); if (!g) return; closeSheet(); openSheet({ title: '✏️ Edit goal', body: goalForm(g), foot: `<button class="btn gold wide" data-act="goal-save" data-id="${g.id}">Save</button>` }); };
ACT['goal-log'] = (el, e) => {
  const g = S.goals.find(x => x.id === el.dataset.id); const v = parseFloat(val('g-log')); if (!g || isNaN(v)) return;
  const before = goalPace(g); g.current = v; g.log = (g.log || []).filter(l => l.k !== today()); g.log.push({ k: today(), v }); g.u = Date.now();
  const after = goalPace(g);
  const onPace = after.status === 'ahead' || after.status === 'on';
  award({ base: onPace ? 20 : 10, stat: 'dis', src: 'goal', diff: 'medium', origin: originOf(el, e), label: 'Goal progress' });
  if (goalPct(g) >= 1 && !g.done) { ACT['goal-done'](el); return; }
  if (before.status === 'behind' && onPace) toast({ text: 'Back on pace! Timeline repaired.', icon: '📈', kind: 'good' });
  save(); closeSheet(); ACT['goal-open'](el);
};
ACT['ms-toggle'] = (el, e) => {
  const g = S.goals.find(x => x.id === el.dataset.g); const m = g && g.milestones.find(x => x.id === el.dataset.m); if (!m) return;
  m.done = !m.done; m.doneAt = m.done ? Date.now() : null; g.u = Date.now();
  if (m.done && !m.paid) { m.paid = true; const onTime = today() <= m.due; award({ base: onTime ? 35 : 20, stat: 'dis', src: 'goal', diff: 'hard', origin: originOf(el, e), label: 'Milestone' }); if (onTime) { addItem('chest_uncommon', 1); toast({ text: 'Milestone on time! Chest added to your bag.', icon: '🎁', kind: 'good' }); } }
  if (g.kind === 'milestones' && g.milestones.every(x => x.done) && !g.done) { ACT['goal-done']({ dataset: { id: g.id } }); return; }
  save(); closeSheet(); ACT['goal-open']({ dataset: { id: g.id } });
};
ACT['goal-done'] = (el) => {
  const g = S.goals.find(x => x.id === el.dataset.id); if (!g || g.done) return;
  g.done = true; g.doneAt = Date.now(); g.u = Date.now();
  award({ base: 120, stat: 'dis', src: 'goal', diff: 'epic', label: 'Goal complete' }); addItem('chest_epic', 1); S.hero.gems += 25;
  save(); closeSheet(true); render();
  celebrate(() => { SFX.level(); FX.confetti(null, null, 180); showOverlay(`<div class="boss-down"><div class="boss-big">${esc(g.icon || '🏔️')}</div><p class="kicker">Goal complete</p><h2>${esc(g.title)}</h2><ul class="reward-list"><li><span>🎁</span>Epic Chest</li><li><span>💎</span>+25 gems</li></ul><button class="btn gold wide" data-ovl-close>Legendary</button></div>`); });
};
ACT['goal-del'] = (el) => { const g = S.goals.find(x => x.id === el.dataset.id); if (!g) return; confirmSheet('Delete goal?', 'This removes "' + g.title + '" and its timeline.', 'Delete', () => { S.goals = S.goals.filter(x => x.id !== g.id); S.deleted[g.id] = Date.now(); save(); closeSheet(true); render(); }, true); };

/* ================= Focus runs ================= */
ACT['focus-new'] = (el) => {
  const qid = el && el.dataset.qid, tid = el && el.dataset.tid;
  const q = qid ? findQuest(qid) : null, t = tid ? S.todos.find(x => x.id === tid) : null;
  const label = q ? q.name : t ? t.name : '';
  closeSheet(true);
  openSheet({ title: '🕯️ Start a focus run', body: `<p class="muted">A visible timer makes time real. Body double mode keeps your pet working next to you.</p>
    <div class="field"><label for="fc-label">What are you working on?</label><input id="fc-label" type="text" maxlength="100" value="${esc(label)}" placeholder="Essay intro, problem set 3..."></div>
    <div class="field"><label>Length</label><div class="chips big" id="fc-min">${[5, 10, 15, 25, 45, 60, 90].map(m => `<button class="chip ${m === 25 ? 'on' : ''}" data-act="pick-one" data-group="fc-min" data-v="${m}">${m}m</button>`).join('')}</div></div>
    <div class="field"><label for="fc-est">Time-sense game: how many minutes will it really take? (optional)</label><input id="fc-est" type="number" min="1" inputmode="numeric" value="${t && t.estimate ? t.estimate : ''}" placeholder="Guess within 20% for bonus XP"></div>
    <label class="toggle"><input type="checkbox" id="fc-buddy" checked><span>Body double <small>${activePet() ? esc(activePet().name) + ' works alongside you' : 'A companion works alongside you'}</small></span></label>`,
    foot: `<button class="btn gold wide" data-act="focus-start" data-qid="${qid || ''}" data-tid="${tid || ''}" data-stat="${q ? q.stat : t ? t.stat : 'int'}">${ICON.play}Enter the dungeon</button>` });
};
ACT['focus-start'] = (el) => {
  const minutes = +((document.querySelector('#fc-min .on') || {}).dataset || {}).v || 25;
  startFocus({ label: val('fc-label').trim() || 'Focus run', minutes, questId: el.dataset.qid || null, todoId: el.dataset.tid || null, estimate: num('fc-est', 0), stat: el.dataset.stat || 'int', buddy: $('#fc-buddy').checked });
  closeSheet(true); SFX.achieve(); openFocusRunner();
};
ACT['focus-open'] = () => openFocusRunner();
let _focusTimer = 0;
function openFocusRunner() {
  if (!S.focus.active) return;
  const f = S.focus.active; const pet = activePet(); const petIc = pet ? petDef(pet.species).icon : '🦉';
  const R = 110, C = 2 * Math.PI * R;
  const o = showOverlay(`<div class="focus-ovl"><p class="kicker">Focus run</p><h2 class="fr-label">${esc(f.label)}</h2>
    <div class="fr-ring"><svg viewBox="0 0 260 260" aria-hidden="true"><circle cx="130" cy="130" r="${R}" class="fr-bg"/><circle cx="130" cy="130" r="${R}" class="fr-fg" id="fr-arc" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="0"/></svg><div class="fr-time"><b id="fr-t">--:--</b><span id="fr-sub">left of ${f.minutes} min</span></div></div>
    ${f.buddy ? `<div class="buddy"><span class="buddy-pet">${petIc}</span><span class="buddy-desk">💻</span><p class="muted small">${pet ? esc(pet.name) : 'Your companion'} is working too.</p></div>` : ''}
    <div class="fr-acts" id="fr-acts"><button class="btn" id="fr-pause">${f.pausedAt ? ICON.play + 'Resume' : ICON.pause + 'Pause'}</button><button class="btn gold" id="fr-done">${ICON.check}I finished</button></div>
    <button class="btn ghost sm" id="fr-quit">Retreat (keep partial XP)</button><button class="btn ghost sm" data-ovl-close>Minimize</button></div>`, {
    cls: 'ovl-focus', dismiss: false, noQueue: true,
    onClose: () => { clearInterval(_focusTimer); render(); },
    mount: (el, close) => {
      const arc = el.querySelector('#fr-arc'), tEl = el.querySelector('#fr-t'), sub = el.querySelector('#fr-sub');
      let rang = false;
      const tick = () => {
        const a = S.focus.active; if (!a) { clearInterval(_focusTimer); return; }
        const total = a.minutes * 60000, elp = focusElapsed(a), left = Math.max(0, total - elp);
        arc.setAttribute('stroke-dashoffset', (C * (elp / total)).toFixed(1));
        const s = Math.ceil(left / 1000); tEl.textContent = Math.floor(s / 60) + ':' + pad2(s % 60);
        if (left <= 0 && !rang) {
          rang = true; SFX.level(); buzz([100, 80, 100]); sub.textContent = 'Time! Over by ' + Math.floor((elp - total) / 60000) + ' min';
          notify('Focus run complete', a.label + ': time is up. Did you finish?');
          el.querySelector('#fr-acts').insertAdjacentHTML('beforeend', '<button class="btn" id="fr-more">+5 min</button>');
          el.querySelector('#fr-more').onclick = () => { a.minutes += 5; rang = false; save(); el.querySelector('#fr-more').remove(); sub.textContent = 'left of ' + a.minutes + ' min'; };
        } else if (left > 0) sub.textContent = (a.pausedAt ? 'Paused, ' : '') + 'left of ' + a.minutes + ' min';
      };
      clearInterval(_focusTimer); _focusTimer = setInterval(tick, 1000); tick();
      el.querySelector('#fr-pause').onclick = (ev) => { pauseFocus(); ev.currentTarget.innerHTML = S.focus.active.pausedAt ? ICON.play + 'Resume' : ICON.pause + 'Pause'; tick(); };
      const finish = (finished) => {
        const res = endFocus({ finished }); clearInterval(_focusTimer); close();
        if (!res) return;
        let ts = '';
        if (res.timeSense) ts = `<p class="lead">You guessed ${res.timeSense.estimate} min. It took ${res.timeSense.actual}. ${res.timeSense.acc >= 0.8 ? 'Time Lord accuracy! +15 XP.' : 'Every guess trains your time sense.'}</p>`;
        celebrate(() => { FX.confetti(null, null, finished ? 90 : 30); showOverlay(`<div class="boss-down"><div class="boss-big">${finished ? '🏆' : '🕯️'}</div><p class="kicker">${finished ? 'Dungeon cleared' : 'Retreated safely'}</p><h2>${res.min} focused minute${res.min === 1 ? '' : 's'}</h2>${res.r ? `<ul class="reward-list"><li><span>✨</span>+${res.r.xp} XP</li><li><span>🪙</span>+${res.r.gold} gold</li></ul>` : '<p class="muted">Runs under a minute do not count. Try a 5-minute one.</p>'}${ts}<button class="btn gold wide" data-ovl-close>Nice</button></div>`); });
      };
      el.querySelector('#fr-done').onclick = () => finish(true);
      el.querySelector('#fr-quit').onclick = () => finish(false);
    }
  });
  return o;
}

/* ================= Shatter (task breakdown) ================= */
async function shatter(task) {
  if (BACKEND.ai) {
    try { const r = await api('/api/ai/shatter', { task }); if (r && Array.isArray(r.steps) && r.steps.length) return r.steps.slice(0, 10).map(s => String(s).slice(0, 140)); } catch (e) { /* fall back to templates */ }
  }
  return shatterLocal(task);
}
ACT['shatter'] = (el) => {
  const preset = el && el.dataset.text ? el.dataset.text : '';
  closeSheet(true);
  openSheet({ title: '🔨 Shatter a quest', body: `<p class="muted">Big tasks feel impossible because the first step is fuzzy. Shatter it into steps so small that starting feels easy.${BACKEND.ai ? ' Uses AI when online.' : ''}</p>
    <div class="field-inline"><input id="sh-task" type="text" maxlength="140" value="${esc(preset)}" placeholder="Clean my room, write the essay, do taxes" aria-label="Task to shatter"><button class="btn gold" data-act="shatter-go">Shatter</button></div><div id="sh-out"></div>`,
    mount: sh => { const i = sh.querySelector('#sh-task'); i.addEventListener('keydown', e => { if (e.key === 'Enter') ACT['shatter-go'](); }); if (preset) setTimeout(() => ACT['shatter-go'](), 50); } });
};
ACT['shatter-go'] = async () => {
  const t = val('sh-task').trim(); if (!t) return; const out = document.getElementById('sh-out'); out.innerHTML = '<p class="muted">Shattering...</p>';
  const steps = await shatter(t); SFX.crit();
  out.innerHTML = `<ol class="shards">${steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol><div class="btn-row"><button class="btn gold" data-act="shatter-save">Make it a quest with these steps</button><button class="btn" data-act="tool" data-id="launch" data-text="${esc(steps[0])}">🚀 Start step 1 now</button></div>`;
  out._steps = steps; out._task = t;
};
ACT['shatter-save'] = () => {
  const out = document.getElementById('sh-out'); if (!out || !out._steps) return;
  addTodo({ name: out._task, icon: '🔨', stat: guessStat(out._task), diff: out._steps.length > 5 ? 'hard' : 'medium', steps: out._steps.map(t => ({ t, done: false })) });
  closeSheet(true); go('quests', 'todo'); toast({ text: 'Quest created with ' + out._steps.length + ' steps. Each one pays XP.', icon: '🔨', kind: 'good' });
};
