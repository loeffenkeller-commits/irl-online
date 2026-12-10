/* IRL Online: Wrapped. A month or a year of your life, as a story you tap through.
   Everything is counted on the device from your save; nothing is sent anywhere.
   The last slide can be saved or shared as an image. */
'use strict';

function wrapRange(kind, key) {
  // kind 'month' with key 'YYYY-MM', or 'year' with key 'YYYY'
  const from = kind === 'year' ? key + '-01-01' : key + '-01';
  const end = kind === 'year' ? key + '-12-31' : addDays(dateKey(new Date(+key.slice(0, 4), +key.slice(5, 7), 1)), -1);
  return { from, to: end < today() ? end : today() };
}
function wrapLabel(kind, key) { return kind === 'year' ? key : MONTHS[+key.slice(5, 7) - 1] + ' ' + key.slice(0, 4); }
function wrapData(kind, key) {
  const { from, to } = wrapRange(kind, key), min = S.settings.streakMin;
  const keys = Object.keys(S.days).filter(k => k >= from && k <= to).sort();
  let xp = 0, active = 0, cleared = 0, wins = 0, water = 0, steps = 0, best = null, streak = 0, bestStreak = 0, sleepN = 0, sleepH = 0;
  const qCount = {}, statCount = {}, monthXp = {};
  for (const k of keys) {
    const r = S.days[k], doneIds = Object.keys(r.done || {});
    xp += r.xp || 0; wins += (r.wins || []).length; water += r.water || 0; steps += r.steps || 0;
    if (r.sleep && r.sleep.hours) { sleepN++; sleepH += r.sleep.hours; }
    monthXp[k.slice(0, 7)] = (monthXp[k.slice(0, 7)] || 0) + (r.xp || 0);
    if (doneIds.length || r.xp) active++;
    const score = k === today() ? computeScore(k).score : r.sealed ? r.score : null, rest = r.rest != null ? r.rest : isRest(k);
    if (score != null && !rest && score >= min) { cleared++; streak++; bestStreak = Math.max(bestStreak, streak); } else if (!rest) streak = 0;
    if (score != null && !rest && (!best || score > best.score)) best = { k, score, grade: k === today() ? computeScore(k).grade.g : r.grade };
    for (const id of doneIds) { const q = findQuest(id); if (!q) continue; qCount[q.name] = qCount[q.name] || { n: q.name, i: q.icon, c: 0 }; qCount[q.name].c++; statCount[q.stat] = (statCount[q.stat] || 0) + 1; }
  }
  const quests = Object.values(qCount).sort((a, b) => b.c - a.c);
  const topStat = Object.keys(statCount).sort((a, b) => statCount[b] - statCount[a])[0];
  const inRange = ts => { const k = dateKey(new Date(ts)); return k >= from && k <= to; };
  const ppl = S.people.map(p => ({ p, n: p.log.filter(l => inRange(l.at)).length })).filter(x => x.n).sort((a, b) => b.n - a.n);
  const E = S.events || { history: [] }, evs = (E.history || []).filter(h => h.wk >= addDays(from, -6) && h.wk <= to);
  const cur = typeof evCur === 'function' ? evCur() : null;
  if (cur && cur.wk >= addDays(from, -6) && cur.wk <= to) evs.push({ theme: cur.theme, pct: Math.round(evPct(cur)), tier: evTierIdx(evPct(cur)), live: true });
  const bestEv = evs.slice().sort((a, b) => b.pct - a.pct)[0];
  let reps = 0; if (S.heart) for (const k in S.heart.reps) if (k >= from && k <= to) reps += sum(Object.values(S.heart.reps[k]));
  const focus = (S.focus.log || []).filter(f => inRange(f.at)).reduce((a, f) => a + (f.min || 0), 0);
  const photos = S.photos.filter(p => p.day >= from && p.day <= to).length;
  return { kind, key, label: wrapLabel(kind, key), days: keys.length, xp, active, cleared, wins, water, steps, best, bestStreak, quests, topStat,
    person: ppl[0] || null, talks: sum(ppl.map(x => x.n)), evs, bestEv, reps, focus, photos, sleepAvg: sleepN ? Math.round(sleepH / sleepN * 10) / 10 : null, monthXp };
}

function wrapSlides(d) {
  const st = d.topStat && DATA.stats[d.topStat], q = d.quests[0], th = d.bestEv && evTheme(d.bestEv.theme);
  const slides = [];
  slides.push({ c: '#7C5CFF', h: `<p class="wr-kick">${esc(S.profile.name)}, this was</p><h2 class="wr-big">${esc(d.label)}</h2><p class="wr-sub">Level ${levelInfo(S.hero.xp).level}. ${d.active} day${d.active === 1 ? '' : 's'} played. Tap to see it.</p>` });
  slides.push({ c: '#FFC94A', h: `<p class="wr-kick">You earned</p><h2 class="wr-big px">${fmt(d.xp)}</h2><p class="wr-sub">XP${d.kind === 'year' ? ' this year' : ' this month'}. That is ${fmt(Math.round(d.xp / Math.max(1, d.active)))} for every day you showed up.</p>` });
  slides.push({ c: '#4BE08A', h: `<p class="wr-kick">Days cleared</p><h2 class="wr-big">${d.cleared}</h2><p class="wr-sub">${d.bestStreak > 1 ? 'Longest run: <b>' + d.bestStreak + ' days</b> in a row.' : 'Every cleared day counts. The next run starts with one.'}${d.best ? ' Best day: ' + esc(prettyDate(d.best.k, 'short')) + ', ' + d.best.score + ' points (' + esc(d.best.grade || '') + ').' : ''}</p>` });
  if (q) slides.push({ c: st ? st.color : '#5CC8FF', h: `<p class="wr-kick">Your most loyal quest</p><h2 class="wr-mid">${q.i ? q.i + ' ' : ''}${esc(q.n)}</h2><p class="wr-sub">Done <b>${q.c} times</b>.${st ? ' Your strongest stat was <b>' + esc(st.name) + '</b>.' : ''}</p>${d.quests.length > 1 ? `<ol class="wr-list">${d.quests.slice(1, 4).map(x => `<li>${esc(x.n)} <span>${x.c}</span></li>`).join('')}</ol>` : ''}` });
  if (d.evs.length) slides.push({ c: th ? th.pal.a : '#FF5C9A', h: `<p class="wr-kick">Weekly events</p><h2 class="wr-mid">${d.evs.length} week${d.evs.length === 1 ? '' : 's'} played</h2><p class="wr-sub">${th ? 'Best: <b>' + esc(th.name) + '</b> at ' + fmt(d.bestEv.pct) + '%' + (d.bestEv.tier >= 0 ? ', ' + DATA.evTiers[Math.min(4, d.bestEv.tier)].name : '') + '.' : ''}</p>` });
  if (d.person || d.reps) slides.push({ c: '#FF6FA8', h: `<p class="wr-kick">Your people</p><h2 class="wr-mid">${d.person ? esc(d.person.p.emoji || '🙂') + ' ' + esc(d.person.p.name) : d.reps + ' social reps'}</h2><p class="wr-sub">${d.person ? 'You checked in with them <b>' + d.person.n + ' times</b>. ' + d.talks + ' check-ins with your party in all.' : ''}${d.reps && d.person ? ' Plus ' + d.reps + ' Heart path reps.' : ''}</p>` });
  const bits = [];
  if (d.wins) bits.push(`<li><b>${fmt(d.wins)}</b> extra wins logged</li>`);
  if (d.focus) bits.push(`<li><b>${fmtDur(d.focus)}</b> of focus runs</li>`);
  if (d.water) bits.push(`<li><b>${fmt(d.water)}</b> cups of water</li>`);
  if (d.steps) bits.push(`<li><b>${fmt(d.steps)}</b> steps</li>`);
  if (d.sleepAvg) bits.push(`<li><b>${d.sleepAvg} h</b> average sleep</li>`);
  if (d.photos) bits.push(`<li><b>${d.photos}</b> photos taken</li>`);
  if (bits.length) slides.push({ c: '#5CC8FF', h: `<p class="wr-kick">The small stuff adds up</p><ul class="wr-bits">${bits.join('')}</ul>` });
  slides.push({ c: '#7C5CFF', h: wrapCard(d) + `<div class="wr-acts"><button class="btn gold" data-act="wrap-share">Save or share</button><button class="btn" data-ovl-close>Done</button></div>`, last: true });
  return slides;
}
function wrapCard(d) {
  return `<div class="wr-card"><p class="wr-kick">IRL Online Wrapped</p><h2 class="wr-mid">${esc(d.label)}</h2>
    <div class="wr-grid"><div><b class="px">${fmt(d.xp)}</b><span>XP</span></div><div><b>${d.cleared}</b><span>days cleared</span></div><div><b>${d.bestStreak}</b><span>best run</span></div><div><b>${d.evs.length}</b><span>events</span></div></div>
    ${d.quests[0] ? `<p class="wr-sub">Top quest: ${esc(d.quests[0].n)} (${d.quests[0].c})</p>` : ''}</div>`;
}
let WRAP = null;
function openWrapped(kind, key) {
  const d = wrapData(kind, key), slides = wrapSlides(d);
  WRAP = { d, slides, i: 0 };
  const html = `<div class="wr" style="--wc:${slides[0].c}"><div class="wr-bars">${slides.map((s, i) => `<i class="${i === 0 ? 'on' : ''}"></i>`).join('')}</div><button class="icon-btn wr-x" data-ovl-close aria-label="Close">${ICON.close}</button><div class="wr-slide" aria-live="polite">${slides[0].h}</div><p class="wr-hint">Tap to continue</p></div>`;
  showOverlay(html, { cls: 'ovl-wrapped', dismiss: false, noQueue: true, mount: (el) => {
    el.addEventListener('click', e => { if (e.target.closest('button, a')) return; wrapStep(el, e.clientX < innerWidth * 0.3 ? -1 : 1); });
  } });
  SFX.chest();
}
function wrapStep(el, dir) {
  const W = WRAP; if (!W) return;
  const n = Math.max(0, Math.min(W.slides.length - 1, W.i + dir)); if (n === W.i) return;
  W.i = n; const s = W.slides[n];
  const box = el.querySelector('.wr'); box.style.setProperty('--wc', s.c);
  el.querySelectorAll('.wr-bars i').forEach((b, i) => b.classList.toggle('on', i <= n));
  const sl = el.querySelector('.wr-slide'); sl.innerHTML = s.h; sl.classList.remove('wr-in'); void sl.offsetWidth; sl.classList.add('wr-in');
  el.querySelector('.wr-hint').hidden = !!s.last;
  SFX.tick(); if (s.last && typeof FX !== 'undefined') FX.confetti(null, innerHeight * 0.3, 90, ['#FFC94A', '#7C5CFF', '#4BE08A', '#FF5C9A']);
}
// The summary as an image, drawn on a canvas, for saving or sharing
async function wrapImage(d) {
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; const g = c.getContext('2d');
  try { await document.fonts.ready; } catch (e) { /* draw anyway */ }
  const bg = g.createLinearGradient(0, 0, 1080, 1350); bg.addColorStop(0, '#1C1250'); bg.addColorStop(1, '#0A0918'); g.fillStyle = bg; g.fillRect(0, 0, 1080, 1350);
  g.fillStyle = 'rgba(124,92,255,.35)'; g.beginPath(); g.arc(900, 180, 320, 0, Math.PI * 2); g.fill();
  const D = '"Big Shoulders Display", Arial Narrow, sans-serif', P = 'Silkscreen, monospace';
  g.fillStyle = '#FFC94A'; g.font = '40px ' + P; g.fillText('IRL ONLINE WRAPPED', 90, 150);
  g.fillStyle = '#F1EFFF'; g.font = '800 150px ' + D; g.fillText(d.label, 90, 320);
  g.font = '600 44px ' + D; g.fillStyle = '#B4AFDD'; g.fillText(S.profile.name + ', level ' + levelInfo(S.hero.xp).level, 90, 390);
  const tiles = [[fmt(d.xp), 'XP earned'], [String(d.cleared), 'days cleared'], [String(d.bestStreak), 'best run'], [String(d.evs.length), 'weekly events']];
  tiles.forEach((t, i) => {
    const x = 90 + (i % 2) * 460, y = 480 + Math.floor(i / 2) * 290;
    g.fillStyle = 'rgba(255,255,255,.06)'; g.beginPath(); g.roundRect ? g.roundRect(x, y, 430, 250, 36) : g.rect(x, y, 430, 250); g.fill();
    g.fillStyle = i === 0 ? '#FFC94A' : '#F1EFFF'; g.font = '800 130px ' + D; g.fillText(t[0], x + 36, y + 150);
    g.fillStyle = '#B4AFDD'; g.font = '600 40px ' + D; g.fillText(t[1], x + 36, y + 210);
  });
  if (d.quests[0]) { g.fillStyle = '#F1EFFF'; g.font = '700 46px ' + D; g.fillText('Top quest: ' + d.quests[0].n.slice(0, 34) + ' (' + d.quests[0].c + ')', 90, 1120); }
  g.fillStyle = '#847DB3'; g.font = '32px ' + P; g.fillText('PLAYED IN REAL LIFE', 90, 1250);
  return new Promise(r => c.toBlob(r, 'image/png'));
}
ACT['wrap-share'] = async () => {
  if (!WRAP) return;
  const blob = await wrapImage(WRAP.d); if (!blob) return;
  const file = new File([blob], 'IRL-Wrapped-' + WRAP.d.key + '.png', { type: 'image/png' });
  try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'My ' + WRAP.d.label + ' Wrapped' }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  toast({ text: 'Image saved.', icon: '🖼️', kind: 'good' });
};
ACT['wrap-open'] = (el) => openWrapped(el.dataset.kind, el.dataset.key);
// Which periods have enough to show: the last few months and any year with play
function wrapPeriods() {
  const t = today(), first = Object.keys(S.days).sort()[0] || t, out = [];
  const m = new Date(+t.slice(0, 4), +t.slice(5, 7) - 1, 1);
  for (let i = 0; i < 6; i++) { const d = new Date(m.getFullYear(), m.getMonth() - i, 1); const key = d.getFullYear() + '-' + pad2(d.getMonth() + 1); if (key + '-31' < first) break; out.push({ kind: 'month', key, label: wrapLabel('month', key), now: i === 0 }); }
  for (let y = +t.slice(0, 4); y >= +first.slice(0, 4); y--) out.push({ kind: 'year', key: String(y), label: String(y), now: y === +t.slice(0, 4) });
  return out;
}
function wrapSection() {
  const ps = wrapPeriods();
  return `<section class="panel wrap-sec">${secH('Wrapped', '', 'Your month or year as a story. Tap through it, then share the last card.')}
    <div class="chips">${ps.map(p => `<button class="chip ${p.now ? 'on' : ''}" data-act="wrap-open" data-kind="${p.kind}" data-key="${p.key}">${p.kind === 'year' ? '📅 ' : ''}${esc(p.label)}${p.now ? ' so far' : ''}</button>`).join('')}</div></section>`;
}
// On the first three days of a month, Today offers last month's Wrapped
function wrapBanner() {
  const t = today(); if (+t.slice(8) > 3) return '';
  const d = new Date(+t.slice(0, 4), +t.slice(5, 7) - 2, 1), key = d.getFullYear() + '-' + pad2(d.getMonth() + 1);
  if (!Object.keys(S.days).some(k => k.startsWith(key))) return '';
  const kind = t.slice(5, 7) === '01' ? 'year' : 'month', k2 = kind === 'year' ? String(d.getFullYear()) : key;
  return `<button class="banner wrap" data-act="wrap-open" data-kind="${kind}" data-key="${k2}">${ic('spark')}<span>Your ${esc(wrapLabel(kind, k2))} Wrapped is ready. Tap to watch it.</span></button>`;
}
