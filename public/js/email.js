/* IRL Online: email templates.
   Shared by the app (previews) and the Cloudflare Worker (sending).
   Table layout + inline styles, single column, 600px max: renders cleanly in Gmail on phones. */
(function (root) {
  'use strict';
  var C = { bg: '#ECEAF6', card: '#FFFFFF', ink: '#1A1733', ink2: '#555177', ink3: '#8A86A8', line: '#E3E0F2', head: '#17143A', head2: '#252157', gold: '#FFC94A', goldInk: '#2A1E00', violet: '#6D4CE0', green: '#1F9D5B', red: '#D9445F', track: '#E6E3F3' };
  var FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
  var GRADE_COLORS = { 'S+': '#E0447F', S: '#D99A00', A: '#1F9D5B', B: '#2D8FD5', C: '#7A55E0', D: '#E07A1F', F: '#D9445F' };
  var BLOCKS = { morning: 'Morning', day: 'Daytime', evening: 'Evening', night: 'Night', anytime: 'Anytime' };
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function n(v) { return Math.round(v || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function pretty(k) { var p = String(k).split('-').map(Number); var d = new Date(p[0], p[1] - 1, p[2]); return DAYS[d.getDay()] + ', ' + MONTHS[d.getMonth()] + ' ' + d.getDate(); }
  function time12(s) { if (!s) return ''; var p = s.split(':').map(Number); var h = p[0], m = p[1] || 0; var ap = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return h + (m ? ':' + (m < 10 ? '0' : '') + m : '') + ' ' + ap; }
  function addDays(k, d) { var p = String(k).split('-').map(Number); var x = new Date(p[0], p[1] - 1, p[2] + d); return x.getFullYear() + '-' + (x.getMonth() < 9 ? '0' : '') + (x.getMonth() + 1) + '-' + (x.getDate() < 10 ? '0' : '') + x.getDate(); }

  function bar(pct, color, track, h) {
    pct = Math.max(0, Math.min(100, Math.round(pct))); h = h || 10; track = track || C.track;
    if (pct <= 0) return '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td height="' + h + '" bgcolor="' + track + '" style="background-color:' + track + ';height:' + h + 'px;font-size:0;line-height:0;border-radius:' + h + 'px">&nbsp;</td></tr></table>';
    if (pct >= 100) return '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td height="' + h + '" bgcolor="' + color + '" style="background-color:' + color + ';height:' + h + 'px;font-size:0;line-height:0;border-radius:' + h + 'px">&nbsp;</td></tr></table>';
    return '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td width="' + pct + '%" height="' + h + '" bgcolor="' + color + '" style="background-color:' + color + ';height:' + h + 'px;font-size:0;line-height:0;border-radius:' + h + 'px 0 0 ' + h + 'px">&nbsp;</td><td width="' + (100 - pct) + '%" height="' + h + '" bgcolor="' + track + '" style="background-color:' + track + ';height:' + h + 'px;font-size:0;line-height:0;border-radius:0 ' + h + 'px ' + h + 'px 0">&nbsp;</td></tr></table>';
  }
  function card(inner, opt) {
    opt = opt || {};
    var bg = opt.bg || C.card;
    return '<tr><td style="padding:0 0 14px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="' + bg + '" style="background-color:' + bg + ';border-radius:14px;' + (opt.border ? 'border-left:4px solid ' + opt.border + ';' : '') + '"><tr><td style="padding:20px 20px 18px 20px;font-family:' + FONT + ';color:' + C.ink + '">' + inner + '</td></tr></table></td></tr>';
  }
  function h2(t, sub) { return '<div style="font-size:13px;font-weight:700;letter-spacing:.06em;color:' + C.violet + ';margin:0 0 4px 0">' + esc(t) + '</div>' + (sub ? '<div style="font-size:14px;color:' + C.ink2 + ';margin:0 0 12px 0;line-height:1.45">' + sub + '</div>' : '<div style="height:8px;line-height:8px;font-size:0">&nbsp;</div>'); }
  function rows(items) {
    var hasIcon = items.some(function (it) { return it.icon; });
    return '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">' + items.map(function (it, i) {
      var bt = i ? 'border-top:1px solid ' + C.line + ';' : '';
      var txt = (it.strike ? '<s>' + esc(it.text) + '</s>' : esc(it.text)) + (it.sub ? '<div style="font-size:13px;color:' + C.ink3 + ';margin-top:2px">' + esc(it.sub) + '</div>' : '');
      return '<tr>' + (hasIcon ? '<td width="32" valign="top" style="padding:9px 0;' + bt + 'font-size:18px;line-height:1.3">' + (it.icon ? esc(it.icon) : '&nbsp;') + '</td>' : '') +
        '<td valign="top" style="padding:9px 0;' + bt + 'font-family:' + FONT + ';font-size:16px;line-height:1.35;color:' + (it.muted ? C.ink3 : C.ink) + '">' + txt + '</td>' +
        '<td align="right" valign="top" style="padding:9px 0 9px 10px;' + bt + 'font-family:' + FONT + ';font-size:14px;font-weight:700;color:' + (it.rightColor || C.violet) + ';white-space:nowrap">' + (it.right ? esc(it.right) : '') + '</td></tr>';
    }).join('') + '</table>';
  }
  function tiles(list) {
    var w = Math.floor(100 / list.length);
    return '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>' + list.map(function (t, i) {
      return '<td width="' + w + '%" valign="top" style="padding:' + (i ? '0 0 0 8px' : '0') + '"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="' + C.head2 + '" style="background-color:' + C.head2 + ';border-radius:12px"><tr><td style="padding:12px 10px;font-family:' + FONT + ';text-align:center"><div style="font-size:' + (String(t.v).length > 6 ? 17 : 22) + 'px;font-weight:800;color:#FFFFFF;line-height:1.15;white-space:nowrap">' + esc(t.v) + '</div><div style="font-size:12px;color:#B8B3E6;margin-top:4px;line-height:1.3">' + esc(t.l) + '</div></td></tr></table></td>';
    }).join('') + '</tr></table>';
  }
  function button(label, url) {
    return '<tr><td align="center" style="padding:6px 0 22px 0"><table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%"><tr><td align="center" bgcolor="' + C.gold + '" style="background-color:' + C.gold + ';border-radius:12px"><a href="' + esc(url) + '" style="display:block;padding:16px 20px;font-family:' + FONT + ';font-size:17px;font-weight:800;color:' + C.goldInk + ';text-decoration:none">' + esc(label) + '</a></td></tr></table></td></tr>';
  }
  function shell(d, pre, heroHtml, body, ctaLabel) {
    var url = d.url || '#';
    return '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="x-apple-disable-message-reformatting"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>IRL Online</title>' +
      '<style>@media (max-width:480px){.px{padding-left:10px!important;padding-right:10px!important}.big{font-size:44px!important}}</style></head>' +
      '<body style="margin:0;padding:0;background-color:' + C.bg + ';-webkit-text-size-adjust:100%">' +
      '<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;line-height:1px;color:' + C.bg + '">' + esc(pre) + '&#8202;&zwnj;&nbsp;&#8202;&zwnj;&nbsp;&#8202;&zwnj;&nbsp;&#8202;&zwnj;&nbsp;</div>' +
      '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="' + C.bg + '" style="background-color:' + C.bg + '"><tr><td align="center" class="px" style="padding:18px 8px">' +
      '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;width:100%">' +
      '<tr><td bgcolor="' + C.head + '" style="background-color:' + C.head + ';border-radius:18px 18px 0 0;padding:18px 20px 0 20px;font-family:' + FONT + '"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="font-size:14px;font-weight:800;letter-spacing:.18em;color:' + C.gold + '">IRL ONLINE</td><td align="right" style="font-size:13px;color:#B8B3E6">' + esc(pretty(d.today.k)) + '</td></tr></table></td></tr>' +
      '<tr><td bgcolor="' + C.head + '" style="background-color:' + C.head + ';padding:18px 20px 22px 20px;font-family:' + FONT + ';color:#FFFFFF;border-radius:0 0 18px 18px">' + heroHtml + '</td></tr>' +
      '<tr><td style="height:14px;line-height:14px;font-size:0">&nbsp;</td></tr>' +
      body + button(ctaLabel || 'Open IRL Online', url) +
      '<tr><td style="padding:0 24px 28px 24px;font-family:' + FONT + ';font-size:12px;line-height:1.5;color:' + C.ink3 + ';text-align:center">You get this because email reports are on in IRL Online. Turn them off in Settings, Cloud sync and email.<br>No ads, no tracking pixels, just your game.</td></tr>' +
      '</table></td></tr></table></body></html>';
  }
  function heroTop(d, greet, sub) {
    return '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td width="56" valign="middle"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td width="48" height="48" align="center" valign="middle" bgcolor="' + C.head2 + '" style="background-color:' + C.head2 + ';border:2px solid ' + C.gold + ';border-radius:24px;font-size:26px;line-height:48px">' + esc(d.avatar || '🦊') + '</td></tr></table></td><td valign="middle" style="font-family:' + FONT + '"><div style="font-size:24px;font-weight:800;color:#FFFFFF;line-height:1.2">' + esc(greet) + '</div><div style="font-size:14px;color:#B8B3E6;margin-top:3px">' + esc(sub) + '</div></td></tr></table>';
  }
  function weekOf(k) { var p = String(k).split('-').map(Number); var d = new Date(p[0], p[1] - 1, p[2]); return addDays(k, -((d.getDay() + 6) % 7)); }
  // This week's event, if the save knows about one for the week of the email
  function eventCard(d, kind) {
    var e = d.ev; if (!e || !d.today || e.wk !== weekOf(d.today.k)) return '';
    var pos = Math.round(Math.sqrt(Math.min(e.pct || 0, 1000) / 1000) * 100);
    var sub = (e.pct || 0) + '% so far.' + (e.next ? ' Next medal at ' + e.next + '%.' : ' Every medal is yours.');
    if (kind === 'morning' && !e.wild) sub += ' A new wildcard is waiting today.';
    if (kind === 'evening' && !e.wild) sub += ' Today\'s wildcard expires at midnight.';
    if (kind === 'weekly') sub = 'You finished at ' + (e.pct || 0) + '%' + (e.next ? '.' : ', every medal unlocked.') + (e.saga ? ' It continues next week as a saga.' : ' A new card waits for you Monday.');
    return card(h2(e.name || 'This week\'s event', sub) + bar(pos, C.gold));
  }
  function coachCard(d) {
    var c = d.coach; if (!c || !c.title) return '';
    return card(h2('Weekly coach: ' + c.title, c.pattern ? esc(c.pattern) : '') + (c.wins && c.wins.length ? rows(c.wins.map(function (w) { return { icon: '✅', text: w }; })) : '') + (c.next && c.next.length ? '<div style="font-size:13px;font-weight:700;color:' + C.ink2 + ';margin:12px 0 4px 0">TRY NEXT WEEK</div>' + rows(c.next.map(function (w) { return { icon: '🧪', text: w }; })) : ''), { bg: '#F3F0FF', border: C.violet });
  }
  function questGroups(day) {
    var order = ['morning', 'day', 'evening', 'night', 'anytime']; var out = '';
    order.forEach(function (b) {
      var list = (day.quests || []).filter(function (q) { return (q.b || 'anytime') === b; }); if (!list.length) return;
      out += '<div style="font-size:12px;font-weight:700;color:' + C.ink3 + ';margin:12px 0 2px 0">' + BLOCKS[b].toUpperCase() + '</div>' + rows(list.map(function (q) { return { icon: q.i, text: q.n, sub: q.t ? time12(q.t) : '', right: q.d ? 'done' : '+' + q.x, rightColor: q.d ? C.green : C.violet, strike: q.d, muted: q.d }; }));
    });
    return out;
  }

  function morning(d) {
    var day = d.days[d.today.k] || { quests: [], schedule: [], todos: [] }; var nq = (day.quests || []).filter(function (q) { return !q.d; }).length;
    var rest = day.rest;
    var subject = rest ? '🏕️ Town day, ' + d.name + '. Rest up.' : '☀️ ' + nq + ' quest' + (nq === 1 ? '' : 's') + ' today' + (d.streak ? ', ' + d.streak + '-day streak on the line' : '');
    var hero = heroTop(d, 'Good morning, ' + d.name + '.', 'Level ' + d.level + ' ' + d.title) + '<div style="height:16px;line-height:16px;font-size:0">&nbsp;</div>' + tiles([{ v: d.streak + 'd', l: 'streak' }, { v: d.rank, l: 'rating ' + d.rating }, { v: 'Lv ' + d.level, l: d.levelPct + '% to next' }]);
    var body = '';
    if (rest) body += card(h2('Town day', 'The game is paused today. Nothing counts against you. Do quests for fun, open chests, and bank Rested XP for tomorrow.'), { bg: '#F3F0FF', border: C.violet });
    if ((day.schedule || []).length) body += card(h2('On the schedule') + rows(day.schedule.map(function (s) { return { icon: '📍', text: s.n, sub: time12(s.s) + ' to ' + time12(s.e) + (s.l ? ', ' + s.l : '') }; })));
    if ((day.todos || []).length) body += card(h2('Due today') + rows(day.todos.map(function (t) { return { icon: t.i, text: t.n }; })));
    if (day.outfit) body += card(h2('Your loadout', 'You picked <b>' + esc(day.outfit) + '</b> last night. Zero decisions this morning.'));
    if ((day.quests || []).length) body += card(h2("Today's quests", 'Start with the first one. Momentum does the rest.') + questGroups(day));
    body += eventCard(d, 'morning');
    if ((d.bounties || []).length) body += card(h2('Daily bounties', 'Clear all three for a bonus chest.') + rows(d.bounties.map(function (b) { return { icon: b.i, text: b.n, right: '+' + b.x }; })));
    if (d.boss) body += card(h2('Weekly boss: ' + d.boss.n, d.boss.defeated ? 'Defeated. A new one shows up Monday.' : 'Every XP you earn this week hits it.') + bar(d.boss.pct, C.red) + '<div style="font-size:13px;color:' + C.ink3 + ';margin-top:6px">' + (d.boss.defeated ? 'Defeated' : d.boss.pct + '% HP left') + '</div>');
    body += card('<div style="font-size:13px;font-weight:700;color:' + C.violet + ';margin-bottom:6px">TIP</div><div style="font-size:15px;line-height:1.5;color:' + C.ink + '">' + esc(d.tip) + '</div>', { bg: '#F3F0FF', border: C.violet });
    var pre = rest ? 'Town day: rest is part of the game.' : nq + ' quest' + (nq === 1 ? '' : 's') + ' and ' + (d.bounties || []).length + ' bounties today. The first one is the hardest.';
    return { subject: subject, html: shell(d, pre, hero, body, 'Start the day'), text: text(subject, d, day) };
  }

  function evening(d) {
    var t = d.today; var gc = GRADE_COLORS[t.grade] || C.violet; var tomorrow = d.days[addDays(t.k, 1)] || { quests: [], schedule: [] };
    var cleared = t.score >= (d.streakMin || 50);
    var wn = t.wins.length; var subject = t.rest ? '🌙 Town day recap: ' + wn + ' thing' + (wn === 1 ? '' : 's') + ' done anyway' : '🌙 You scored ' + t.score + ' (' + t.grade + ') today with ' + wn + ' win' + (wn === 1 ? '' : 's');
    var hero = heroTop(d, t.rest ? 'Town day recap' : 'Evening debrief', pretty(t.k)) +
      '<div style="height:14px;line-height:14px;font-size:0">&nbsp;</div><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td width="96" valign="middle" class="big" style="font-family:' + FONT + ';font-size:56px;font-weight:900;color:' + (GRADE_COLORS[t.grade] ? '#FFFFFF' : '#FFFFFF') + ';line-height:1"><span style="color:' + gc + '">' + esc(t.grade) + '</span></td><td valign="middle" style="font-family:' + FONT + '"><div style="font-size:30px;font-weight:800;color:#FFFFFF">' + t.score + '<span style="font-size:16px;color:#B8B3E6">/100</span></div><div style="font-size:14px;color:#B8B3E6">' + esc(t.rest ? 'Town day, nothing counted against you' : t.gradeWord) + '</div></td></tr></table>' +
      '<div style="height:12px;line-height:12px;font-size:0">&nbsp;</div>' + bar(t.score, gc, '#3A3480', 12);
    var body = '';
    if (t.stale && !t.rest) body += card(h2('Nothing logged today', 'Rough day or just forgot to open the app? Both happen. Even one quest before bed counts, and tomorrow is a fresh start either way.'), { bg: '#FFF4E5', border: '#E07A1F' });
    else if (!t.rest) body += card(h2(cleared ? 'Day cleared' : 'Not cleared yet', cleared ? (d.streak ? 'Your ' + d.streak + '-day streak is safe.' : 'Streak started.') + ' Rating ' + d.rating + ', ' + esc(d.rank) + '.' : 'You need ' + (d.streakMin || 50) + ' to clear. ' + ((d.streakMin || 50) - t.score) + ' points to go. A couple of the quick ones below will do it.'), { bg: cleared ? '#EAF8F0' : '#FFF4E5', border: cleared ? C.green : '#E07A1F' });
    if (t.wins.length) body += card(h2("Today's wins", t.wins.length + ' things done. Every one counted.') + rows(t.wins.slice(0, 12).map(function (w) { return { text: w }; })));
    if (!t.stale) body += eventCard(d, 'evening');
    if (t.remaining.length && !t.rest) body += card(h2('2-minute rescue', 'Still open. Pick the easiest one and do the tiny version.') + rows(t.remaining.slice(0, 4).map(function (r) { return { icon: r.i, text: r.n, right: '+' + r.p + (t.stale ? ' XP' : ' pts') }; })));
    var prep = [{ icon: '👔', text: tomorrow.outfit ? 'Outfit set: ' + tomorrow.outfit : "Lay out tomorrow's outfit" }, { icon: '🎒', text: 'Pack your bag' }, { icon: '🔌', text: 'Phone on the charger, away from bed' }, { icon: '🌙', text: 'Lights out on time' }];
    body += card(h2("Tonight's prep", 'Make tomorrow-you\'s morning easy.') + rows(prep));
    var tq = (tomorrow.quests || []).slice(0, 5); var ts = (tomorrow.schedule || []).slice(0, 3);
    if (tq.length || ts.length) body += card(h2('Tomorrow') + rows(ts.map(function (s) { return { icon: '📍', text: s.n, sub: time12(s.s) }; }).concat(tq.map(function (q) { return { icon: q.i, text: q.n, right: '+' + q.x }; }))));
    var pre = t.rest ? 'Rest days count too.' : (cleared ? 'Day cleared. ' : 'Not cleared yet. ') + t.wins.length + ' wins today.';
    return { subject: subject, html: shell(d, pre, hero, body, 'Finish strong'), text: text(subject, d, d.days[t.k] || {}) };
  }

  function weekly(d) {
    var w = d.week || []; var gw = d.weekAvg >= 90 ? 'S' : d.weekAvg >= 80 ? 'A' : d.weekAvg >= 70 ? 'B' : d.weekAvg >= 55 ? 'C' : d.weekAvg >= 40 ? 'D' : 'F';
    var subject = '📊 Your week: average ' + d.weekAvg + ' (' + gw + '), ' + d.rank;
    var hero = heroTop(d, 'Week in review', 'Level ' + d.level + ' ' + d.title) + '<div style="height:16px;line-height:16px;font-size:0">&nbsp;</div>' + tiles([{ v: d.weekAvg, l: 'avg score' }, { v: n(d.weekXp), l: 'XP earned' }, { v: d.streak + 'd', l: 'streak' }]);
    var days = '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">' + w.map(function (x) {
      var label = x.rest ? 'Town day' : (x.s == null ? 'no data' : x.s + (x.g ? ' ' + x.g : ''));
      return '<tr><td width="44" style="padding:7px 0;font-family:' + FONT + ';font-size:14px;font-weight:700;color:' + C.ink2 + '">' + esc(x.d) + '</td><td style="padding:7px 8px">' + (x.rest ? bar(0, C.violet, '#EFEAFE') : bar(x.s || 0, GRADE_COLORS[x.g] || C.violet)) + '</td><td width="74" align="right" style="padding:7px 0;font-family:' + FONT + ';font-size:14px;font-weight:700;color:' + C.ink + '">' + esc(label) + '</td></tr>';
    }).join('') + '</table>';
    var body = card(h2('Daily scores') + days) + eventCard(d, 'weekly') + coachCard(d);
    var p = d.proj || {};
    body += card(h2('Future Sight', 'Where your life rating (now ' + p.start + ') lands in 30 days:') + rows([
      { icon: '🟢', text: 'Current pace', right: p.expected + ', ' + p.expRank },
      { icon: '🟣', text: 'Realistic', right: p.realistic + ', ' + p.realRank },
      { icon: '🔴', text: 'If you stop', right: p.collapse + ', ' + p.colRank, rightColor: C.red }
    ]) + (p.dropDays != null ? '<div style="font-size:14px;color:' + C.ink2 + ';margin-top:10px;line-height:1.45">Stop completely and you drop a rank in <b>' + p.dropDays + ' days</b>. Keep going and it never happens.</div>' : ''));
    if ((d.legends || []).length) body += card(h2('Legends') + d.legends.map(function (l) { return '<div style="font-family:' + FONT + ';font-size:15px;font-weight:700;color:' + C.ink + ';margin:10px 0 6px 0">' + esc(l.e) + ' ' + esc(l.n) + ' <span style="font-weight:400;color:' + C.ink3 + ';font-size:13px">' + (l.tier ? ['Bronze', 'Silver', 'Gold', 'Mythic'][l.tier - 1] : 'Not started') + ', ' + l.pct + '% to next</span></div>' + bar(l.pct, C.gold); }).join(''));
    body += card(h2('Fresh start tomorrow', 'Monday is a clean slate with +15% XP all day. Before bed, pick your top 3 quests for the week and lay out tomorrow\'s outfit.'), { bg: '#EAF8F0', border: C.green });
    return { subject: subject, html: shell(d, 'Average ' + d.weekAvg + ' this week. Here is where you are headed.', hero, body, 'Plan next week'), text: text(subject, d, d.days[d.today.k] || {}) };
  }

  function text(subject, d, day) {
    var lines = [subject, '', 'Level ' + d.level + ' ' + d.title + ', ' + d.rank + ' (' + d.rating + '), streak ' + d.streak, ''];
    (day.quests || []).forEach(function (q) { lines.push((q.d ? '[x] ' : '[ ] ') + q.n + ' (+' + q.x + ' XP)'); });
    lines.push('', d.tip || '', '', d.url || '');
    return lines.join('\n');
  }

  var api = { render: function (type, d) { if (type === 'evening') return evening(d); if (type === 'weekly') return weekly(d); return morning(d); } };
  root.IRLEmail = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
