/* IRL Online: Stats screen (Future Sight projections, history, heatmap, vitals, insights, records). */
'use strict';

function scoreRows(n) {
  const t = today(); const rows = [];
  for (let i = n - 1; i >= 0; i--) {
    const k = addDays(t, -i); const r = S.days[k]; const live = i === 0;
    if (!r && k < (Object.keys(S.days).sort()[0] || t)) { rows.push({ k, score: null, rest: isRest(k), xp: 0 }); continue; }
    const sc = live ? computeScore(k) : null;
    rows.push({ k, live, score: live ? sc.score : (r && r.sealed ? r.score : null), grade: live ? sc.grade.g : r && r.grade, rest: live ? isRest(k) : (r ? !!r.rest : isRest(k)), xp: r ? r.xp : 0 });
  }
  return rows;
}

function futureSection() {
  const hist = ratingHistory(45); const pr = projections(30);
  const order = ['peak', 'expected', 'realistic', 'collapse'];
  const rk = k => rankFor(pr.end[k]);
  const legend = `<div class="legend"><span class="lg-item"><i class="lk solid"></i>Your rating <b>${Math.round(pr.start)}</b></span>${order.map(k => `<span class="lg-item"><i class="lk dash" style="--lc:${CHART_COLORS[k]}"></i>${SCENARIO_NAMES[k]} <b>${Math.round(pr.end[k])}</b></span>`).join('')}</div>`;
  const drop = pr.dropDays != null ? `If you stopped today, you would drop out of ${pr.nowRank.name} in <b>${pr.dropDays} day${pr.dropDays === 1 ? '' : 's'}</b> and land at ${rk('collapse').full} in a month.` : `If you stopped today, you would slide to ${rk('collapse').full} (${Math.round(pr.end.collapse)}) in a month.`;
  const sample = pr.sample < 5 ? '<p class="tiny-note">Projections sharpen after about a week of sealed days.</p>' : '';
  return `<section class="panel future">${secH('Future Sight', `<span class="rank-badge" style="--rc:${pr.nowRank.color}"><span class="rk-gem" style="--rc:${pr.nowRank.color}"></span>${pr.nowRank.full}</span>`, 'Your life rating is a running average of your daily scores. Here are four futures from today.')}
    ${legend}<div class="chart-box">${chartFuture(hist, pr)}</div>
    <ul class="future-list">
      <li><i class="lk dash" style="--lc:${CHART_COLORS.expected}"></i><span>At your current pace (about ${Math.round(pr.scores.expected)} a day) you reach <b>${rk('expected').full}</b> (${Math.round(pr.end.expected)}) in 30 days.</span></li>
      <li><i class="lk dash" style="--lc:${CHART_COLORS.realistic}"></i><span>Realistic, counting your usual ups and downs (about ${Math.round(pr.scores.realistic)} a day): <b>${rk('realistic').full}</b> (${Math.round(pr.end.realistic)}).</span></li>
      <li><i class="lk dash" style="--lc:${CHART_COLORS.peak}"></i><span>Peak, if you string together ${Math.round(pr.scores.peak)}+ days: <b>${rk('peak').full}</b> (${Math.round(pr.end.peak)}).</span></li>
      <li><i class="lk dash" style="--lc:${CHART_COLORS.collapse}"></i><span>${drop}</span></li>
    </ul>${sample}
    <div class="whatif"><label for="wi">What if I averaged <b id="wi-v">${Math.round(pr.scores.expected / 5) * 5}</b> a day?</label><input id="wi" type="range" min="0" max="100" step="5" value="${Math.round(pr.scores.expected / 5) * 5}" data-input="whatif"><p id="wi-out" class="lead">${whatIfText(Math.round(pr.scores.expected / 5) * 5)}</p></div>
  </section>`;
}
function whatIfText(s) {
  const line = whatIf(s, 30); const end = line[line.length - 1].r; const r = rankFor(end); const now = rankFor(S.hero.rating);
  let when = '';
  for (const p of line) if (rankFor(p.r).full !== now.full) { when = ` You would hit ${rankFor(p.r).full} first, ${relDay(p.k).toLowerCase()}.`; break; }
  return `In 30 days: <b style="color:${r.color}">${r.full}</b>, rating ${Math.round(end)}.${when}`;
}

function levelSection() {
  const li = levelInfo(S.hero.xp); const rate = xpPerDay();
  const targets = [li.level + 1, ...[5, 10, 15, 20, 25, 30, 40, 50, 75, 100].filter(L => L > li.level + 1)].slice(0, 4);
  return `<section class="panel">${secH('Level forecast', `<span class="muted">${fmt(rate)} XP a day on average</span>`)}
    <ul class="simple-list">${targets.map(L => { const d = levelETA(L); return `<li><span>Level ${L}</span><b>${d == null ? 'log a few days first' : d === 0 ? 'now' : d <= 1 ? 'tomorrow' : 'in ' + d + ' days, ' + prettyDate(addDays(today(), d), 'short')}</b></li>`; }).join('')}</ul></section>`;
}

function scoresSection() {
  const n = UI.scoreRange; const rows = scoreRows(n); const act = rows.filter(r => !r.rest && r.score != null && !r.live);
  return `<section class="panel">${secH('Daily scores', '', act.length ? `Average ${Math.round(avg(act.map(r => r.score)))}, best ${Math.max(...act.map(r => r.score))}. The gray line is your 7-day average; the line across is the clear line.` : 'Your sealed days show up here.')}
    <div class="chips">${[14, 30, 90].map(x => `<button class="chip ${n === x ? 'on' : ''}" data-act="score-range" data-n="${x}">${x} days</button>`).join('')}</div>
    <div class="chart-box">${chartScores(rows)}</div>
    <details class="table-view"><summary>Show as a table</summary><table><thead><tr><th>Date</th><th>Score</th><th>Grade</th><th>XP</th></tr></thead><tbody>${rows.slice().reverse().map(r => `<tr><td>${prettyDate(r.k, 'short')}</td><td>${r.rest ? 'Town day' : r.score == null ? '-' : r.score}</td><td>${r.grade || '-'}</td><td>${fmt(r.xp)}</td></tr>`).join('')}</tbody></table></details></section>`;
}

function heatSection() {
  return `<section class="panel">${secH('Year in squares', '', 'Every day as a square. Brighter means a higher score. Dotted squares are Town days.')}
    <div class="chart-box scroll-x">${chartHeatmap(26)}</div>
    <div class="heat-legend"><span>Less</span>${[1, 2, 3, 4, 5].map(i => `<i style="background:${HEAT[i]}"></i>`).join('')}<span>More</span></div></section>`;
}

function vitalsSection() {
  const t = today(); const days = []; for (let i = 13; i >= 0; i--) { const k = addDays(t, -i); days.push({ k, r: S.days[k] }); }
  const st = S.settings; const cards = [];
  const W = Math.min(360, chartW(760) / (innerWidth > 760 ? 2 : 1) - 8);
  if (st.trackers.sleep) cards.push(['😴 Sleep', days.map(d => ({ k: d.k, v: d.r && d.r.sleep ? d.r.sleep.hours : null })), st.sleepTarget, v => v + ' h']);
  if (st.trackers.water) cards.push(['💧 Water', days.map(d => ({ k: d.k, v: d.r ? d.r.water : null })), st.waterTarget, v => v + ' cups']);
  if (st.trackers.steps) cards.push(['👟 Steps', days.map(d => ({ k: d.k, v: d.r ? d.r.steps : null })), st.stepsTarget, v => fmt(v)]);
  if (st.trackers.mood) cards.push(['🙂 Mood', days.map(d => ({ k: d.k, v: d.r && d.r.mood.length ? Math.round(avg(d.r.mood.map(m => m.v)) * 10) / 10 : null })), null, v => v + ' / 5']);
  cards.push(['🕯️ Focus minutes', days.map(d => ({ k: d.k, v: d.r ? d.r.focus : null })), null, v => v + ' min']);
  return `<section class="panel">${secH('Vitals, last 14 days', '')}<div class="minis">${cards.map(([label, rows, target, f]) => { const vals = rows.filter(r => r.v != null && r.v > 0).map(r => r.v); return `<div class="mini-card"><div class="mini-top"><b>${label}</b><span class="muted small">${vals.length ? 'avg ' + f(Math.round(avg(vals) * 10) / 10) : 'no data yet'}</span></div>${chartMini(rows, { w: W, target, label, fmt: f })}</div>`; }).join('')}</div></section>`;
}

function insightsSection() {
  const ins = insights();
  return `<section class="panel">${secH('What actually moves your score', '', 'Patterns from your own history. More data, sharper insights.')}
    ${ins.length ? `<ul class="insights">${ins.slice(0, 6).map(i => `<li><span>${i.icon}</span><p>${esc(i.text)}</p></li>`).join('')}</ul>` : '<p class="muted">Seal about two weeks of days and the game starts spotting what helps you most, like sleep, water, morning routines and prep.</p>'}</section>`;
}

function habitsSection() {
  const hs = habitStats(30);
  if (!hs.length) return '';
  const row = h => `<li><span class="hb-ic">${h.q.icon}</span><span class="hb-n">${esc(h.q.name)}</span><span class="hb-bar">${bar(h.rate, 'habit')}</span><b>${Math.round(h.rate * 100)}%</b></li>`;
  const strong = hs.slice(0, 5), weak = hs.slice(-5).reverse().filter(h => !strong.includes(h));
  return `<section class="panel">${secH('Habit strength, last 30 days', '')}<h3 class="mini-h">Strongest</h3><ul class="habits">${strong.map(row).join('')}</ul>${weak.length ? `<h3 class="mini-h">Needs a tiny version</h3><ul class="habits">${weak.map(row).join('')}</ul><p class="tiny-note">Struggling with one? Give it a tiny version or an if-then plan in Routine.</p>` : ''}</section>`;
}

function recordsSection() {
  const r = records(); const c = S.counters;
  const items = [
    ['🌟', 'Best day', r.best ? r.best.r.raw + ' (' + gradeFor(r.best.r.raw).g + '), ' + prettyDate(r.best.k, 'short') : '-'],
    ['✨', 'Most XP in a day', r.bestXp && r.bestXp.r.xp ? fmt(r.bestXp.r.xp) + ', ' + prettyDate(r.bestXp.k, 'short') : '-'],
    ['👟', 'Most steps', r.bestSteps && r.bestSteps.r.steps ? fmt(r.bestSteps.r.steps) : '-'],
    ['🔥', 'Longest streak', S.hero.bestStreak + ' days'],
    ['🔗', 'Biggest combo', '×' + (c.bestCombo || 0)],
    ['⌛', 'Accurate time guesses', c.timeSense],
    ['📆', 'Days cleared', c.clearedDays],
    ['🧭', 'Days played', Object.keys(S.days).length]
  ];
  return `<section class="panel">${secH('Records', '')}<div class="kv-grid">${items.map(([i, l, v]) => `<div class="kv"><span>${i}</span><b>${typeof v === 'number' ? fmt(v) : esc(v)}</b><small>${l}</small></div>`).join('')}</div></section>`;
}

function emailSection() {
  return `<section class="panel">${secH('Email reports', `<button class="btn sm ghost" data-act="settings" data-sec="email">Settings</button>`, 'Morning briefing, evening debrief, and a Sunday weekly report, built to look clean in Gmail on your phone.')}
    <div class="btn-row">${[['morning', '🌅 Morning'], ['evening', '🌙 Evening'], ['weekly', '📊 Weekly']].map(([t, l]) => `<button class="btn" data-act="email-preview" data-t="${t}">${l} preview</button>`).join('')}</div></section>`;
}

VIEWS.stats = function () {
  const coach = typeof coachHtml === 'function' ? `<section class="panel coach-box">${secH('Weekly coach', '', 'This week, read back to you')}<div class="coach-box">${coachHtml(S.coach && S.coach[coachWeek()])}</div></section>` : '';
  const wrap = typeof wrapSection === 'function' ? wrapSection() : '';
  return `<div class="view stats"><header class="view-h"><h1>Stats</h1></header>${coach}${wrap}${futureSection()}<div class="stats-grid">${levelSection()}${insightsSection()}</div>${scoresSection()}${heatSection()}${vitalsSection()}${habitsSection()}${recordsSection()}${emailSection()}</div>`;
};

ACT['score-range'] = el => { UI.scoreRange = +el.dataset.n; render(); };
ACT['email-preview'] = (el) => {
  const type = el.dataset.t;
  if (!window.IRLEmail) { toast({ text: 'Email templates did not load.', kind: 'bad' }); return; }
  const mail = IRLEmail.render(type, buildDigest());
  openSheet({ title: '✉️ ' + esc(mail.subject), cls: 'email-sheet', full: true, body: `<div class="email-frame-wrap"><div class="ef-toggle chips"><button class="chip on" data-act="ef-w" data-w="390">Phone</button><button class="chip" data-act="ef-w" data-w="680">Desktop</button></div><iframe class="email-frame" id="email-frame" title="Email preview" sandbox="allow-same-origin" style="width:390px"></iframe></div>`,
    mount: sh => { const f = sh.querySelector('#email-frame'); f.srcdoc = mail.html; f.onload = () => { try { f.style.height = (f.contentDocument.documentElement.scrollHeight + 20) + 'px'; } catch (e) { f.style.height = '1400px'; } }; } });
};
ACT['ef-w'] = (el) => { const f = document.getElementById('email-frame'); if (!f) return; f.style.width = el.dataset.w + 'px'; el.parentElement.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c === el)); setTimeout(() => { try { f.style.height = (f.contentDocument.documentElement.scrollHeight + 20) + 'px'; } catch (e) { /* ignore */ } }, 60); };
