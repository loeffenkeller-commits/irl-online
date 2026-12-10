// Emails: the weekly event and the coach recap show up, and only for the right week.
const fs = require('fs'), vm = require('vm'), path = require('path');
const ctx = { console }; ctx.window = ctx; ctx.globalThis = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'email.js'), 'utf8'), ctx);
const E = ctx.IRLEmail;
let fails = 0; const ok = (c, m) => { if (c) console.log('ok  ', m); else { fails++; console.log('FAIL:', m); } };

const day = { rest: false, quests: [{ n: 'Make your bed', i: '🛏', b: 'morning', x: 5, d: false, t: '' }], schedule: [], todos: [], outfit: '' };
const base = () => ({
  v: 1, name: 'Keller', avatar: '🦊', title: 'Scholar', level: 9, levelPct: 40, xp: 5000, gold: 900, gems: 10, rating: 1180, rank: 'Legend', rankColor: '#f0f',
  streak: 9, bestStreak: 14, streakMin: 50,
  today: { k: '2026-12-10', score: 40, grade: 'D', gradeWord: 'Okay', xp: 50, water: 3, waterT: 8, steps: 4000, stepsT: 8000, sleep: 7, wins: ['🛏 Make your bed'], remaining: [{ n: 'Shower', i: '🚿', p: 10 }], rest: false },
  bounties: [], days: { '2026-12-10': day, '2026-12-11': day }, week: [{ k: '2026-12-10', d: 'Thu', s: 40, g: 'D', rest: false, xp: 50 }], weekAvg: 40, weekXp: 300,
  proj: { start: 1180, expected: 1200, realistic: 1150, peak: 1300, collapse: 900, expRank: 'Legend', realRank: 'Legend', colRank: 'Gold', dropDays: 5 },
  boss: { n: 'Basilisk', i: '🦎', pct: 60, defeated: false }, legends: [], tip: 'Start tiny.', season: { name: 'Season of Frost', tier: 2 },
  ev: { wk: '2026-12-07', name: 'Week of Spark', pct: 260, next: 500, wild: false, saga: false },
  coach: { title: 'A comeback week', wins: ['5 days cleared'], pattern: 'Mornings go better after early nights.', next: ['Phone dock at 10 pm'] },
  url: 'https://irl.example.workers.dev/'
});
let m = E.render('morning', base());
ok(/Week of Spark/.test(m.html) && /260% so far\. Next medal at 500%/.test(m.html) && /new wildcard is waiting/.test(m.html), 'morning email shows the event and the waiting wildcard');
m = E.render('evening', base());
ok(/Week of Spark/.test(m.html) && /expires at midnight/.test(m.html), 'evening email warns about the wildcard');
const scratched = base(); scratched.ev.wild = true;
ok(!/expires at midnight/.test(E.render('evening', scratched).html), 'no wildcard warning once it is scratched');
m = E.render('weekly', base());
ok(/finished at 260%/.test(m.html) && /Weekly coach: A comeback week/.test(m.html) && /Phone dock at 10 pm/.test(m.html), 'weekly email has the event result and the coach recap');
const saga = base(); saga.ev.saga = true;
ok(/continues next week as a saga/.test(E.render('weekly', saga).html), 'weekly email says when the event continues as a saga');
const old = base(); old.ev.wk = '2026-11-30';
ok(!/Week of Spark/.test(E.render('morning', old).html), "last week's event is left out");
const none = base(); delete none.ev; delete none.coach;
ok(!/Weekly coach/.test(E.render('weekly', none).html) && E.render('morning', none).html.length > 1000, 'emails still work with no event and no coach');
console.log(fails ? fails + ' FAILURES' : 'EMAILS OK');
process.exit(fails ? 1 : 0);
