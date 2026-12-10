/* IRL Online: the AI game master. Prompts and strict checks for what the AI sends back.
   - Talk to log: "drank 2 waters and called mom" becomes actions the player confirms in the app
   - Custom weeks: a whole weekly event from one sentence, with lore and a quiz that a second AI pass checks
   - Weekly coach: a short, kind recap of the week
   Nothing the AI returns is trusted as is: every field is checked, trimmed or dropped here,
   and the app checks again before anything changes. Tested in tests/ai-game.test.mjs. */

export const STATS = ['str', 'vit', 'int', 'spi', 'cha', 'dis'];
// The looks a custom week can borrow (poster art, colors and typeface) from the 16 built-in weeks
export const LOOKS = {
  film: 'cinema, movies, red velvet and gold', flavor: 'food, cooking, restaurants, warm spices', silicon: 'tech, computers, circuits, neon green',
  self: 'self-care, calm, parks, soft pastels', spark: 'romance, social life, hearts, pink and red', wild: 'nature, hiking, outdoors, forest green',
  sound: 'music, albums, concerts, sound waves', city: 'city exploring, streets, maps, transit', canvas: 'art, painting, museums, paint splashes',
  play: 'games, arcades, sports, bright pixels', cosmos: 'space, stars, planets, night sky', water: 'water, swimming, ocean, waves',
  good: 'kindness, volunteering, community, sunny', ink: 'books, writing, poetry, ink and paper', lab: 'science, experiments, discovery, lab glass',
  make: 'making things, DIY, crafts, tools'
};

const clip = (s, n) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, n);
const emojiOk = s => typeof s === 'string' && s.length > 0 && s.length <= 8 && /\p{Extended_Pictographic}/u.test(s);

/* ================= Custom week ================= */
export function weekPrompt(topic) {
  return [
    { role: 'system', content: `You design a themed "week" for a real-life game played by a college student with ADHD. The week is a set of real-world missions that feel like adventures and accomplishments, never chores. Some missions are quick and some are almost impossible, so nobody finishes them all. Everything must be safe, legal, kind, affordable for a student, and doable in an ordinary town. If the topic is unsafe, sexual, hateful or illegal, reply {"error":"pick another topic"}.
Reply with only JSON in exactly this shape:
{"name":"Week of <2 or 3 words>","short":"<one word>","icon":"<one emoji>","stat":"<one of ${STATS.join(', ')}>","tag":"<one inviting sentence>","look":"<one of: ${Object.keys(LOOKS).join(', ')}>",
"ranks":["<5 rank titles from beginner to master, 1 to 3 words each>"],
"missions":[{"r":"c","t":"<title, 2 to 4 words>","d":"<one sentence, what exactly to do>","n":1}],
"wild":[{"r":"c","t":"<title>","d":"<one sentence>"}],
"lore":{"short":"<one word>","title":"<title of a true short history or explainer about the topic>","body":["<5 short paragraphs of true, well-known facts with real names and years>"],
"quiz":[{"q":"<question answered in the body>","a":["<correct answer>","<wrong>","<wrong>","<wrong>"]}],
"order":{"q":"Put these in order, oldest first.","items":[["<year>","<event from the body>"]]}}}
Rules: exactly 12 missions with r "c" (quick, under an hour), 7 with r "r" (an outing or a plan), 4 with r "e" (big and memorable), 2 with r "l" (legendary, nearly impossible). "n" is how many times it must be done, 1 to 7, usually 1. Exactly 7 wild missions, r "c" or "r", fun and a little surprising. Exactly 4 quiz questions, the correct answer always first. Exactly 5 order items, oldest first, each one mentioned in the body. Titles sound like achievements. Use plain words and second person.` },
    { role: 'user', content: 'Topic: ' + clip(topic, 160) }
  ];
}
export function checkPrompt(week) {
  const qs = week.lore.quiz.map((q, i) => `${i + 1}. ${q.q} Answer given: ${q.a[0]}`).join('\n');
  const ord = week.lore.order ? week.lore.order.items.map(x => x[0] + ': ' + x[1]).join('; ') : '';
  return [
    { role: 'system', content: 'You are a strict fact checker. For each quiz question, decide if the given answer is correct and widely documented. Then decide if the timeline is in the right order with correct years. If unsure, say false. Reply with only JSON: {"quiz":[true,false,...],"order":true}' },
    { role: 'user', content: 'Quiz:\n' + qs + (ord ? '\nTimeline: ' + ord : '') }
  ];
}
export function sanitizeWeek(o) {
  if (!o || typeof o !== 'object') return { error: 'The AI did not send a week.' };
  if (o.error) return { error: 'The game master would rather not make that one. Try another topic.' };
  let name = clip(o.name, 40).replace(/^week of\s*/i, '');
  if (!name) return { error: 'The AI forgot to name the week.' };
  name = 'Week of ' + name.replace(/^./, c => c.toUpperCase());
  const look = LOOKS[o.look] ? o.look : 'wild';
  const mis = (Array.isArray(o.missions) ? o.missions : []).map(m => ({ r: ['c', 'r', 'e', 'l'].includes(m && m.r) ? m.r : null, t: clip(m && m.t, 40), d: clip(m && m.d, 160), n: Math.max(1, Math.min(7, Math.round(Number(m && m.n) || 1))) })).filter(m => m.r && m.t && m.d);
  const by = r => mis.filter(m => m.r === r);
  const want = { c: 12, r: 7, e: 4, l: 2 }, need = { c: 8, r: 4, e: 2, l: 1 };
  for (const r in need) if (by(r).length < need[r]) return { error: 'The AI made too few missions. Try again.' };
  const missions = [].concat(...['c', 'r', 'e', 'l'].map(r => by(r).slice(0, want[r]))).map(m => m.n > 1 ? [m.r, m.t, m.d, m.n] : [m.r, m.t, m.d]);
  const wild = (Array.isArray(o.wild) ? o.wild : []).map(m => [m && m.r === 'r' ? 'r' : 'c', clip(m && m.t, 40), clip(m && m.d, 160)]).filter(m => m[1] && m[2]).slice(0, 7);
  if (wild.length < 5) return { error: 'The AI made too few wildcards. Try again.' };
  const L = o.lore || {};
  const body = (Array.isArray(L.body) ? L.body : []).map(p => clip(p, 700)).filter(p => p.length > 30).slice(0, 7);
  const quiz = (Array.isArray(L.quiz) ? L.quiz : []).map(q => ({ q: clip(q && q.q, 200), a: (Array.isArray(q && q.a) ? q.a : []).map(x => clip(x, 90)).filter(Boolean).slice(0, 4), c: 0 })).filter(q => q.q && q.a.length === 4 && new Set(q.a.map(x => x.toLowerCase())).size === 4).slice(0, 4);
  let order = null;
  if (L.order && Array.isArray(L.order.items)) {
    const items = L.order.items.map(x => Array.isArray(x) ? [clip(x[0], 16), clip(x[1], 90)] : null).filter(x => x && x[0] && x[1]).slice(0, 5);
    const years = items.map(x => parseInt(String(x[0]).replace(/[^0-9-]/g, ''), 10));
    const sorted = years.every(Number.isFinite) && years.every((y, i) => i === 0 || y >= years[i - 1]);
    if (items.length === 5 && sorted) order = { q: 'Put these in order, oldest first.', items };
  }
  if (body.length < 3 || quiz.length < 3) return { error: 'The AI lore came back too thin. Try again.' };
  const ranks = (Array.isArray(o.ranks) ? o.ranks : []).map(r => clip(r, 24)).filter(Boolean).slice(0, 5);
  return {
    name, short: clip(o.short, 16) || name.replace(/^Week of /, '').split(' ')[0], icon: emojiOk(o.icon) ? o.icon : '✨',
    stat: STATS.includes(o.stat) ? o.stat : 'spi', tag: clip(o.tag, 140) || 'A week you made up yourself.', look,
    ranks: ranks.length === 5 ? ranks : null, missions, wild,
    lore: { short: clip(L.short, 16) || 'Lore', title: clip(L.title, 80) || 'The Story', read: Math.max(2, Math.min(8, Math.round(body.join(' ').split(' ').length / 200))), body, quiz, order }
  };
}
/* Drop quiz questions the checker could not confirm. A week keeps its lore only with 3 or more checked questions. */
export function applyCheck(week, res) {
  const okQ = (res && Array.isArray(res.quiz)) ? res.quiz : [];
  const quiz = week.lore.quiz.filter((q, i) => okQ[i] === true);
  const order = week.lore.order && res && res.order === true ? week.lore.order : null;
  if (quiz.length + (order ? 1 : 0) < 3) return { error: 'The fact check could not confirm enough of the lore. Try again or pick a nearby topic.' };
  const out = JSON.parse(JSON.stringify(week));
  out.lore.quiz = order ? quiz.concat([{ q: order.q, order: order.items }]) : quiz;
  delete out.lore.order;
  out.lore.ai = true; out.lore.checked = true; out.lore.dropped = week.lore.quiz.length - quiz.length + (week.lore.order && !order ? 1 : 0);
  return out;
}

/* ================= Talk to log ================= */
/* ctx lists what the player can log: { quests:[{i,n}], ev:[{i,t}], people:[{i,n}], reps:[{i,n}] } (i = id) */
export function logPrompt(text, ctx) {
  const list = (arr, key) => (arr || []).slice(0, 60).map(x => `${x.i}: ${clip(x[key], 60)}`).join('\n') || '(none)';
  return [
    { role: 'system', content: `You are the game master of a real-life game. The player tells you what they did. Turn it into actions, using only ids from the lists. Do not invent things they did not say. Reply with only JSON: {"actions":[...],"say":"<one short, warm sentence back, like a game master>"}.
Action types:
{"type":"quest","id":"<quest id>"} when they did one of today's quests
{"type":"event","id":"<mission id>"} when they did a mission of this week's event
{"type":"rep","id":"<rep id>"} for a social rep
{"type":"talk","id":"<person id>","how":"call|text|irl|help|meet","note":"<a few words>"} when they talked to, saw or helped one of the people
{"type":"water","n":<cups>} {"type":"steps","n":<steps>} {"type":"sleep","hours":<hours>} {"type":"mood","mood":<1-5>,"energy":<1-5>}
{"type":"todo","text":"<a task they still need to do>"}
{"type":"win","text":"<what they did, short>","stat":"<${STATS.join('|')}>","size":"small|medium|big"} for anything else they accomplished
Today's quests:
${list(ctx.quests, 'n')}
This week's event missions:
${list(ctx.ev, 't')}
Social reps:
${list(ctx.reps, 'n')}
People:
${list(ctx.people, 'n')}` },
    { role: 'user', content: clip(text, 800) }
  ];
}
export function sanitizeLog(o, ctx) {
  const ids = k => new Set((ctx[k] || []).map(x => String(x.i)));
  const Q = ids('quests'), E = ids('ev'), P = ids('people'), R = ids('reps');
  const out = [], seen = new Set();
  for (const a of (o && Array.isArray(o.actions) ? o.actions : []).slice(0, 20)) {
    if (!a || typeof a !== 'object') continue;
    let x = null;
    if (a.type === 'quest' && Q.has(String(a.id))) x = { type: 'quest', id: String(a.id) };
    else if (a.type === 'event' && E.has(String(a.id))) x = { type: 'event', id: String(a.id) };
    else if (a.type === 'rep' && R.has(String(a.id))) x = { type: 'rep', id: String(a.id) };
    else if (a.type === 'talk' && P.has(String(a.id))) x = { type: 'talk', id: String(a.id), how: ['call', 'text', 'irl', 'help', 'meet'].includes(a.how) ? a.how : 'text', note: clip(a.note, 80) };
    else if (a.type === 'water') { const n = Math.round(Number(a.n)); if (n >= 1 && n <= 12) x = { type: 'water', n }; }
    else if (a.type === 'steps') { const n = Math.round(Number(a.n)); if (n >= 100 && n <= 100000) x = { type: 'steps', n }; }
    else if (a.type === 'sleep') { const h = Number(a.hours); if (h >= 1 && h <= 16) x = { type: 'sleep', hours: Math.round(h * 10) / 10 }; }
    else if (a.type === 'mood') { const m = Math.round(Number(a.mood)), e = Math.round(Number(a.energy)); if (m >= 1 && m <= 5) x = { type: 'mood', mood: m, energy: e >= 1 && e <= 5 ? e : 3 }; }
    else if (a.type === 'todo') { const t = clip(a.text, 120); if (t) x = { type: 'todo', text: t }; }
    else if (a.type === 'win') { const t = clip(a.text, 120); if (t) x = { type: 'win', text: t, stat: STATS.includes(a.stat) ? a.stat : 'spi', size: ['small', 'medium', 'big'].includes(a.size) ? a.size : 'small' }; }
    if (!x) continue;
    const key = x.type + ':' + (x.id || x.text || '');
    if (['water', 'steps', 'sleep', 'mood'].includes(x.type) ? seen.has(x.type) : seen.has(key)) continue;
    seen.add(['water', 'steps', 'sleep', 'mood'].includes(x.type) ? x.type : key);
    out.push(x);
  }
  return { actions: out, say: clip(o && o.say, 160) };
}

/* ================= Weekly coach ================= */
export function coachPrompt(summary) {
  return [
    { role: 'system', content: 'You are a warm, honest coach inside a real-life game for a college student with ADHD. Read their week and reply with only JSON: {"title":"<4 to 7 word headline for the week>","wins":["<3 specific things that went well, with numbers when you have them>"],"pattern":"<one sentence about a pattern you notice, kind and concrete>","next":["<2 small, specific experiments for next week>"]}. No shame, no generic advice, no diagnosis, no more than 120 words in all. Talk to them as "you".' },
    { role: 'user', content: JSON.stringify(summary).slice(0, 6000) }
  ];
}
export function sanitizeCoach(o) {
  if (!o || typeof o !== 'object') return null;
  const wins = (Array.isArray(o.wins) ? o.wins : []).map(x => clip(x, 160)).filter(Boolean).slice(0, 3);
  const next = (Array.isArray(o.next) ? o.next : []).map(x => clip(x, 160)).filter(Boolean).slice(0, 2);
  const pattern = clip(o.pattern, 220);
  if (!wins.length && !pattern) return null;
  return { title: clip(o.title, 60) || 'Your week', wins, pattern, next };
}
