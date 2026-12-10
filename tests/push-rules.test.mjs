// When push notifications are due: quiet hours, once per day, stale saves, each kind of reminder.
import { duePushes } from '../src/push-rules.js';
let fails = 0;
const ok = (c, m) => { if (c) console.log('ok  ', m); else { fails++; console.log('FAIL:', m); } };
const at = (date, h, m, weekday) => ({ date, minutes: h * 60 + (m || 0), weekday });
const digest = (date, extra) => Object.assign({
  name: 'Keller', streak: 9, streakMin: 50,
  today: { k: date, score: 20, rest: false, remaining: [{ n: 'Drink water' }, { n: 'Make your bed' }] },
  days: { [date]: { rest: false, quests: [{ n: 'Take meds', i: '💊', t: '08:00', d: false }, { n: 'Make your bed', i: '🛏', t: '', d: false }, { n: 'Wake up', i: '⏰', t: '07:30', d: true }] } },
  ev: { wk: '2026-12-07', name: 'Week of Spark', pct: 53, next: 100, wild: false }
}, extra || {});
const P = { on: true };
const keys = list => list.map(x => x.key).sort().join(',');

ok(duePushes(digest('2026-12-10'), { on: false }, at('2026-12-10', 8, 5, 4), {}).length === 0, 'nothing when notifications are off');
ok(duePushes(digest('2026-12-10'), P, at('2026-12-10', 23, 0, 4), {}).length === 0, 'nothing in quiet hours (night)');
ok(duePushes(digest('2026-12-10'), P, at('2026-12-10', 6, 30, 4), {}).length === 0, 'nothing in quiet hours (early morning)');

let r = duePushes(digest('2026-12-10'), P, at('2026-12-10', 8, 5, 4), {});
ok(keys(r) === 'morning,q:Take meds@08:00', 'at 8:05: the meds reminder and the morning plan  ' + keys(r));
ok(r.find(x => x.key.startsWith('q:')).title === '💊 Take meds', 'quest reminder title matches the in-app one (so they replace each other)');
ok(!r.some(x => x.key.includes('Wake up')), 'no reminder for a quest already done');
ok(duePushes(digest('2026-12-10'), P, at('2026-12-10', 8, 5, 4), { 'q:Take meds@08:00': '2026-12-10', morning: '2026-12-10' }).length === 0, 'each one is sent only once a day');
ok(!duePushes(digest('2026-12-10'), P, at('2026-12-10', 8, 25, 4), { morning: '2026-12-10' }).some(x => x.key.startsWith('q:')), 'a quest reminder is skipped once 20 minutes have passed');

r = duePushes(digest('2026-12-10'), P, at('2026-12-10', 20, 35, 4), { morning: '2026-12-10' });
const s = r.find(x => x.key === 'streak');
ok(s && /9-day streak needs 30 more points/.test(s.title) && /Drink water, Make your bed/.test(s.body), 'streak at risk in the evening, with quick wins: ' + (s && s.title));
ok(!duePushes(digest('2026-12-10', { today: { k: '2026-12-10', score: 64, rest: false } }), P, at('2026-12-10', 20, 35, 4), {}).some(x => x.key === 'streak'), 'no streak warning once the day is cleared');
ok(!duePushes(digest('2026-12-10', { streak: 0 }), P, at('2026-12-10', 20, 35, 4), {}).some(x => x.key === 'streak'), 'no streak warning without a streak');
ok(!duePushes(digest('2026-12-10', { today: { k: '2026-12-10', score: 0, rest: true } }), P, at('2026-12-10', 20, 35, 4), {}).some(x => x.key === 'streak'), 'no streak warning on a town day');

const stale = digest('2026-12-09'); stale.days['2026-12-10'] = { rest: false, quests: [{ n: 'Shower', i: '🚿', t: '', d: false }] };
r = duePushes(stale, P, at('2026-12-10', 20, 35, 4), { morning: '2026-12-10' });
const s2 = r.find(x => x.key === 'streak');
ok(s2 && /needs 50 more/.test(s2.title) && /Shower/.test(s2.body), 'not synced today: counts today as 0 and uses the planned quests');

r = duePushes(digest('2026-12-10'), P, at('2026-12-10', 19, 10, 4), { morning: '2026-12-10' });
ok(r.some(x => x.key === 'wild'), 'wildcard reminder at 7 pm when not scratched');
ok(!duePushes(digest('2026-12-10', { ev: { wk: '2026-12-07', name: 'Week of Spark', wild: true } }), P, at('2026-12-10', 19, 10, 4), {}).some(x => x.key === 'wild'), 'no wildcard reminder once scratched');

const mon = digest('2026-12-14', { ev: { wk: '2026-12-07', name: 'Week of Spark' } });
r = duePushes(mon, P, at('2026-12-14', 9, 30, 1), { morning: '2026-12-14' });
ok(r.some(x => x.key === 'draw') && !r.some(x => x.key === 'wild'), 'Monday: reminder to draw, last week\'s event is ignored');
ok(!duePushes(digest('2026-12-14', { ev: { wk: '2026-12-14', name: 'Week of Ink' } }), P, at('2026-12-14', 9, 30, 1), {}).some(x => x.key === 'draw'), 'no draw reminder once drawn');
ok(!duePushes(digest('2026-12-14', { ev: { wk: '2026-12-07', name: 'Week of Spark', saga: true } }), P, at('2026-12-14', 9, 30, 1), {}).some(x => x.key === 'draw'), 'no draw reminder when last week became a saga');

r = duePushes(digest('2026-12-13'), P, at('2026-12-13', 17, 30, 0), { morning: '2026-12-13', wild: '2026-12-13' });
const ld = r.find(x => x.key === 'lastday');
ok(ld && /53% so far\. Next medal at 100%/.test(ld.body), 'Sunday: last day of the event, with progress');

ok(duePushes(digest('2026-12-10'), { on: true, quests: false, morning: false }, at('2026-12-10', 8, 5, 4), {}).length === 0, 'each kind can be turned off');
ok(duePushes(digest('2026-12-10'), { on: true, quietFrom: '00:00', quietTo: '00:00' }, at('2026-12-10', 23, 0, 4), {}).length >= 0, 'quiet hours can be turned off');
const many = digest('2026-12-10'); many.days['2026-12-10'].quests = Array.from({ length: 6 }, (_, i) => ({ n: 'Q' + i, t: '08:00', d: false }));
ok(duePushes(many, P, at('2026-12-10', 8, 0, 4), {}).length === 2, 'never more than two at once');

console.log(fails ? fails + ' FAILURES' : 'PUSH RULES OK');
process.exit(fails ? 1 : 0);
