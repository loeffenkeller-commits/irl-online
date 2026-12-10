const fs = require('fs'), vm = require('vm');
const store = {};
const ctx = { console, Math, Date, JSON, Intl, setTimeout, clearTimeout, Promise,
  localStorage: { getItem: k => store[k] || null, setItem: (k, v) => { store[k] = v; }, removeItem: k => { delete store[k]; } },
  location: { origin: 'https://irl.example.workers.dev', pathname: '/' } };
ctx.window = ctx; ctx.globalThis = ctx;
vm.createContext(ctx);
const load = f => vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f });
const path = require('path'), PUB = path.join(__dirname, '..', 'public', 'js');
load(path.join(PUB, 'data.js'));
load(path.join(PUB, 'core.js'));
const run = code => vm.runInContext(code, ctx);
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL:', m); } else console.log('ok  ', m); };

run(`loadState(); S.meta.onboarded = true; applyClass('scholar');`);
ok(run('S.dailies.length') > 20, 'scholar preset adds dailies: ' + run('S.dailies.length'));
run(`var ev = rollover();`);
ok(run('S.meta.lastDay === today()'), 'rollover sets lastDay');
ok(run('todaysBounties().length') === 3, 'three bounties');
const sc0 = run('computeScore(today())');
ok(sc0.score >= 0 && sc0.score <= 100, 'score in range ' + sc0.score + ' grade ' + sc0.grade.g);
run(`var qs = questsForDay(today()); for (const q of qs.slice(0, 8)) completeDaily(q.id, {});`);
const sc1 = run('computeScore(today())');
ok(sc1.score > sc0.score, 'score rises after quests: ' + sc1.score);
ok(run('S.hero.xp') > 0, 'xp gained: ' + run('S.hero.xp'));
run(`addWater(1); addWater(1); addWater(-1); addWater(1);`);
ok(run('dayRec(today()).water') === 3, 'water count 3 (quest effect + taps)');
const xpBefore = run('S.hero.xp');
run(`addWater(-1); addWater(1);`);
ok(run('S.hero.xp') === xpBefore, 'no water XP farming');
run(`setSteps(4300); setSteps(2000); setSteps(4300);`);
ok(run('dayRec(today()).steps') === 4300, 'steps set');
run(`logSleep('23:30','07:30',4); logMood(4,2,'tired');`);
ok(run('activeEffects().some(e=>e.id==="hardmode")'), 'hard mode buff on low energy');
ok(run('activeEffects().some(e=>e.id==="rested")'), 'well rested buff');
const hint = run('nextGradeHint(computeScore(today()))');
ok(hint === null || hint.grade, 'next grade hint ' + (hint && hint.grade.g));
// uncomplete
const q0 = run('questsForDay(today())[0].id');
const xpA = run('S.hero.xp'); run(`uncompleteDaily('${q0}')`);
ok(run('S.hero.xp') < xpA, 'uncomplete removes xp');
// todo + steps
run(`var t = addTodo({name:'Write essay', diff:'hard', steps: shatterLocal('write essay').map(s=>({t:s,done:false}))}); toggleStep(t.id,0); completeTodo(t.id);`);
ok(run('S.counters.todos') === 1, 'todo completed');
// chest + spin
run(`addItem('chest_epic', 1); var res = openChest('chest_epic');`);
ok(run('res && res.loot.length >= 3'), 'epic chest loot: ' + run('JSON.stringify(res.loot.map(l=>l.label))'));
const sp = run('spinWheel()'); ok(sp && sp.res, 'spin: ' + (sp && sp.res.label));
ok(run('spinWheel()') === null, 'only one spin');
// simulate days passing: seal sequence & rollover with missed days
run(`
  const t0 = today();
  // fake: pretend lastDay was 5 days ago with activity
  const k5 = addDays(t0, -5); S.days[k5] = newDay(); S.days[k5].water = 3; S.meta.lastDay = k5;
  delete S.days[t0]; var ev2 = rollover();
`);
ok(run('ev2 && (ev2.respawn >= 0 || ev2.login)'), 'rollover after gap: ' + run('JSON.stringify(ev2)'));
const hist = run('ratingHistory(30)');
ok(hist.length >= 2, 'rating history points ' + hist.length);
const pr = run('projections(30)');
ok(pr.lines.expected.length === 31 && pr.end.collapse < pr.end.peak, 'projections end: ' + JSON.stringify(pr.end) + ' drop in ' + pr.dropDays);
// schedule parsing
const parsed = run(`parseScheduleText("MWF 10:00-10:50 CSCI 3410 Algorithms Room 201\\nTR 12:30-1:45 MATH 2600\\nMon/Wed 2:00 PM - 3:15 PM Biology Lab\\nTuesday 6-8:45 Evening Seminar\\n11am-1 Tu Th Lunch shift")`);
console.log(JSON.stringify(parsed, null, 0));
ok(parsed.length === 5, 'parsed 5 schedule lines');
ok(parsed[0].days.join() === '1,3,5' && parsed[0].start === '10:00' && parsed[0].end === '10:50', 'MWF parse');
ok(parsed[1].days.join() === '2,4' && parsed[1].start === '12:30' && parsed[1].end === '13:45', 'TR noon parse');
ok(parsed[2].start === '14:00' && parsed[2].end === '15:15', 'pm parse');
ok(parsed[3].start === '18:00' && parsed[3].end === '20:45', 'evening parse');
ok(parsed[4].start === '11:00' && parsed[4].end === '13:00' && parsed[4].days.join() === '2,4', 'am-cross-noon parse');
const ics = run(`parseICS("BEGIN:VCALENDAR\\nBEGIN:VEVENT\\nSUMMARY:CSCI 3410\\nDTSTART;TZID=America/New_York:20260112T100000\\nDTEND;TZID=America/New_York:20260112T105000\\nRRULE:FREQ=WEEKLY;BYDAY=MO,WE,FR\\nLOCATION:Atkinson 201\\nEND:VEVENT\\nBEGIN:VEVENT\\nSUMMARY:One-off\\nDTSTART:20260115T150000Z\\nEND:VEVENT\\nEND:VCALENDAR")`);
ok(ics.events.length === 1 && ics.events[0].days.join() === '1,3,5' && ics.events[0].start === '10:00', 'ics parse ' + JSON.stringify(ics));
// digest
const dg = run('buildDigest()');
ok(dg && dg.days && Object.keys(dg.days).length === 8, 'digest days');
ok(JSON.stringify(dg).length < 60000, 'digest size ' + JSON.stringify(dg).length);
// legends
run(`S.tags.combat = 3; S.tags.study = 5; S.tags.bedtime = 3; checkAchievements();`);
ok(run('S.trophies.warden') === 1, 'warden bronze trophy');
// merge
const m = run(`(function(){ const a = clone(S); const b = clone(S); b.updatedAt = a.updatedAt + 1000; b.people.push({id:'p_x', name:'X', log:[], u: 5}); a.notes.push({id:'n_y', title:'Y', u:3}); return mergeState(a,b); })()`);
ok(m.people.some(p => p.id === 'p_x') && m.notes.some(n => n.id === 'n_y'), 'merge unions by id');
// level math
ok(run('levelInfo(0).level') === 1 && run('levelInfo(100).level') === 2, 'level curve');
console.log('xp to L10:', run('totalXpForLevel(10)'), 'L25:', run('totalXpForLevel(25)'));
// perk + shop
run(`S.hero.gold = 1000; S.hero.sp = 2;`);
ok(run(`buyItem('freeze')`) === true, 'buy freeze');
ok(run(`buyPerk('golden')`) === true, 'buy perk');
// insights & habit stats run without error
run('insights(); habitStats(30); records();');
ok(true, 'insights/habits/records run');
// Reset game: a save still waiting to be written must not bring the old game back
run('save(true); S.profile.name = "Pending"; save();');
run('wipeSave(); flushSave(); save(true);');
ok(run('localStorage.getItem(STORE_KEY)') === null, 'reset is not undone by a pending save');
console.log(fails ? fails + ' FAILURES' : 'ALL PASS');
process.exit(fails ? 1 : 0);
