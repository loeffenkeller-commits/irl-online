/* IRL Online: which push notifications are due right now for one player.
   Pure function of the player's last synced digest, their notification settings, the local time,
   and what was already sent today. The cron in worker.js calls it every 15 minutes.
   Tested in tests/push-rules.test.mjs. */

export const PUSH_DEFAULTS = { on: false, morning: true, quests: true, streak: true, event: true, quietFrom: '22:30', quietTo: '07:00', morningAt: '08:00', streakAt: '20:30' };

export const hm = s => { const p = String(s || '0:0').split(':').map(Number); return (p[0] || 0) * 60 + (p[1] || 0); };
function inQuiet(m, from, to) { return from === to ? false : from < to ? m >= from && m < to : m >= from || m < to; }
function addDays(date, n) { const [y, mo, d] = date.split('-').map(Number); const t = new Date(Date.UTC(y, mo - 1, d + n)); return t.toISOString().slice(0, 10); }
export function weekStartOf(date, weekday) { return addDays(date, -((weekday + 6) % 7)); }

/* d: digest, prefs: player's settings, t: { date, minutes, weekday } local, last: { key: date sent } */
export function duePushes(d, prefs, t, last) {
  const P = Object.assign({}, PUSH_DEFAULTS, prefs || {}); last = last || {};
  const out = [];
  if (!d || !P.on || inQuiet(t.minutes, hm(P.quietFrom), hm(P.quietTo))) return out;
  const fresh = !!(d.today && d.today.k === t.date);
  const day = (d.days && d.days[t.date]) || { quests: [], rest: false };
  const rest = fresh ? !!d.today.rest : !!day.rest;
  const todo = (day.quests || []).filter(q => !q.d);
  const score = fresh ? d.today.score || 0 : 0;
  const due = (at, key, span) => t.minutes >= at && t.minutes - at < (span || 90) && last[key] !== t.date;
  const wk = weekStartOf(t.date, t.weekday);
  const ev = d.ev && d.ev.wk === wk ? d.ev : null;
  const sagaGoesOn = !!(d.ev && d.ev.saga && d.ev.wk === addDays(wk, -7)); // last week was made a saga: no draw this Monday

  // Timed quests, at their time (20-minute window so a 15-minute cron never misses one)
  if (P.quests) {
    for (const q of todo) {
      if (!q.t) continue;
      const key = 'q:' + q.n + '@' + q.t;
      if (due(hm(q.t), key, 20)) out.push({ key, title: (q.i ? q.i + ' ' : '') + q.n, body: 'Quest time. Tap to check it off.', tag: 'irl-' + (q.i ? q.i + ' ' : '') + q.n, ttl: 3600, urgency: 'high' });
    }
  }
  // Streak at risk, in the evening
  if (P.streak && !rest && (d.streak || 0) > 0 && score < (d.streakMin || 50) && due(hm(P.streakAt), 'streak')) {
    const need = (d.streakMin || 50) - score;
    const wins = (fresh && d.today.remaining && d.today.remaining.length ? d.today.remaining.map(r => r.n) : todo.map(q => q.n)).slice(0, 2);
    out.push({ key: 'streak', title: '🔥 Your ' + d.streak + '-day streak needs ' + need + ' more points', body: wins.length ? 'Quick wins: ' + wins.join(', ') + '. Survival mode counts too.' : 'Turn on Survival mode and do the basics. That counts.', tag: 'irl-streak', ttl: 4 * 3600, urgency: 'high' });
  }
  // Weekly event: draw on Monday, wildcard before it expires, last day on Sunday
  if (P.event) {
    if (!ev && !sagaGoesOn && t.weekday === 1 && due(hm('09:00'), 'draw', 600)) out.push({ key: 'draw', title: '🃏 New week, new event', body: 'Three face-down cards. One becomes your whole week.', tag: 'irl-draw', url: '/#event' });
    if (ev && !(fresh && ev.wild) && due(hm('19:00'), 'wild', 180)) out.push({ key: 'wild', title: '🎟️ Today\'s wildcard expires at midnight', body: (ev.name || 'This week') + ': scratch it for a double-points mission.', tag: 'irl-wild', url: '/#event' });
    if (ev && t.weekday === 0 && due(hm('17:00'), 'lastday', 180)) out.push({ key: 'lastday', title: '⏳ Last day of ' + (ev.name || 'this week\'s event'), body: (ev.pct || 0) + '% so far.' + (ev.next ? ' Next medal at ' + ev.next + '%.' : ' Every mission still counts.'), tag: 'irl-lastday', url: '/#event' });
  }
  // Morning plan
  if (P.morning && due(hm(P.morningAt), 'morning', 120)) {
    const first = todo.find(q => !q.t || hm(q.t) >= t.minutes) || todo[0];
    out.push({ key: 'morning', title: rest ? '🏕️ Town day' : '☀️ Good morning, ' + (d.name || 'hero'), body: rest ? 'Nothing counts against you today. Quests still pay XP.' : (first ? 'Up next: ' + (first.i ? first.i + ' ' : '') + first.n + '.' : 'Your quests are ready.') + (d.streak ? ' ' + d.streak + '-day streak on the line.' : ''), tag: 'irl-morning' });
  }
  return out.slice(0, 2); // never more than two at once
}
