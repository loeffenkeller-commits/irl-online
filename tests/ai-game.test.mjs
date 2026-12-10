// The AI game master: checks on what the AI sends back, and the three Worker endpoints with a fake AI.
import { sanitizeWeek, applyCheck, sanitizeLog, sanitizeCoach, LOOKS } from '../src/ai-game.js';
const W = (await import('../src/worker.js')).default;
let fails = 0;
const ok = (c, m) => { if (c) console.log('ok  ', m); else { fails++; console.log('FAIL:', m); } };

const mk = (r, i) => ({ r, t: `${r.toUpperCase()} mission ${i}`, d: `Do the ${r} thing number ${i} somewhere fun.`, n: i === 0 ? 3 : 1 });
const goodWeek = () => ({
  name: 'Week of Ramen', short: 'Ramen', icon: '🍜', stat: 'vit', tag: 'Slurp your way across town.', look: 'flavor',
  ranks: ['Noodle Novice', 'Broth Fan', 'Slurp Pro', 'Ramen Ronin', 'Tonkotsu Titan'],
  missions: [...Array(13)].map((_, i) => mk('c', i)).concat([...Array(7)].map((_, i) => mk('r', i)), [...Array(4)].map((_, i) => mk('e', i)), [...Array(2)].map((_, i) => mk('l', i))),
  wild: [...Array(7)].map((_, i) => ({ r: i % 2 ? 'r' : 'c', t: 'Wild ' + i, d: 'Something surprising number ' + i + '.' })),
  lore: { short: 'Noodles', title: 'How Ramen Went Global', body: ['Ramen came to Japan from China in the late 1800s and was sold from carts in port cities like Yokohama.', 'In 1958 Momofuku Ando invented instant ramen, Chicken Ramen, in Osaka.', 'In 1971 Ando introduced Cup Noodles, and instant ramen spread worldwide.', 'Today there are regional styles such as Sapporo miso and Hakata tonkotsu.'],
    quiz: [{ q: 'Who invented instant ramen?', a: ['Momofuku Ando', 'Hideo Kojima', 'Akio Morita', 'Soichiro Honda'] }, { q: 'When was Chicken Ramen invented?', a: ['1958', '1945', '1971', '1989'] }, { q: 'What came in 1971?', a: ['Cup Noodles', 'Pocky', 'Sushi trains', 'Bento boxes'] }, { q: 'Hakata is famous for which style?', a: ['Tonkotsu', 'Miso', 'Shio', 'Shoyu'] }],
    order: { q: 'Put these in order, oldest first.', items: [['1880s', 'Ramen carts in Yokohama'], ['1958', 'Chicken Ramen'], ['1971', 'Cup Noodles'], ['1994', 'Ramen museum opens'], ['2010s', 'Ramen boom abroad']] } }
});

// ---- custom week checks ----
let w = sanitizeWeek(goodWeek());
ok(!w.error && w.name === 'Week of Ramen' && w.look === 'flavor' && w.stat === 'vit', 'a good week passes the checks');
ok(w.missions.length === 25 && w.missions.filter(m => m[0] === 'c').length === 12, 'missions are trimmed to 12 quick, 7, 4 and 2');
ok(w.missions[0].length === 4 && w.missions[0][3] === 3 && w.missions[1].length === 3, 'counts are kept only when above one');
ok(w.wild.length === 7 && w.lore.quiz.length === 4 && w.lore.order && w.lore.order.items.length === 5, 'wildcards, quiz and timeline kept');
ok(w.lore.quiz.every(q => q.c === 0), 'the correct answer is first, like the built-in weeks');
ok(sanitizeWeek(Object.assign(goodWeek(), { name: 'week of ramen' })).name === 'Week of Ramen', '"Week of" is not doubled and the name is capitalized');
ok(sanitizeWeek(Object.assign(goodWeek(), { look: 'nonsense', stat: 'luck', icon: 'not an emoji' })).look === 'wild', 'an unknown look falls back safely');
const fb = sanitizeWeek(Object.assign(goodWeek(), { stat: 'luck', icon: 'abc' }));
ok(fb.stat === 'spi' && fb.icon === '✨', 'an unknown stat or a non-emoji icon falls back');
ok(/rather not/.test(sanitizeWeek({ error: 'pick another topic' }).error), 'a refused topic says so');
ok(sanitizeWeek(Object.assign(goodWeek(), { missions: goodWeek().missions.slice(0, 6) })).error, 'too few missions is an error');
const unsorted = goodWeek(); unsorted.lore.order.items.reverse();
ok(sanitizeWeek(unsorted).lore.order === null, 'a timeline out of order is dropped');
const dup = goodWeek(); dup.lore.quiz[0].a = ['A', 'a', 'B', 'C'];
ok(sanitizeWeek(dup).lore.quiz.length === 3, 'a question with repeated answers is dropped');
const long = goodWeek(); long.missions[0].t = 'x'.repeat(500);
ok(sanitizeWeek(long).missions[0][1].length <= 40, 'long text is trimmed');
ok(Object.keys(LOOKS).length === 16, 'all 16 looks are offered');

// ---- fact check ----
let c = applyCheck(w, { quiz: [true, false, true, true], order: true });
ok(!c.error && c.lore.quiz.length === 4 && c.lore.quiz[3].order && c.lore.ai && c.lore.checked && c.lore.dropped === 1, 'an unconfirmed question is dropped, the timeline becomes the last question');
c = applyCheck(w, { quiz: [true, false, false, true], order: false });
ok(c.error, 'too little confirmed lore is an error');
ok(applyCheck(w, null).error, 'no answer from the checker is an error');

// ---- talk to log ----
const ctx = { quests: [{ i: 'q1', n: 'Drink a glass of water' }, { i: 'q2', n: 'Go to the gym' }], ev: [{ i: 'ramen.3', t: 'Broth Hunter' }], people: [{ i: 'p_mom', n: 'Mom' }], reps: [{ i: 'talk', n: 'Talked to someone new' }] };
const L = sanitizeLog({ actions: [
  { type: 'quest', id: 'q2' }, { type: 'quest', id: 'q999' }, { type: 'quest', id: 'q2' },
  { type: 'water', n: 2 }, { type: 'water', n: 3 }, { type: 'steps', n: 50 }, { type: 'talk', id: 'p_mom', note: 'called her' },
  { type: 'event', id: 'ramen.3' }, { type: 'rep', id: 'talk' }, { type: 'mood', mood: 4, energy: 9 },
  { type: 'win', text: 'Fixed my bike', stat: 'luck', size: 'huge' }, { type: 'hack', id: 'x' }, { type: 'todo', text: 'Buy noodles' }
], say: 'Nice run today.' }, ctx);
const types = L.actions.map(a => a.type + (a.id ? ':' + a.id : '')).join(',');
ok(types === 'quest:q2,water,talk:p_mom,event:ramen.3,rep:talk,mood,win,todo', 'only real ids and known actions survive: ' + types);
ok(L.actions.find(a => a.type === 'water').n === 2 && L.actions.find(a => a.type === 'mood').energy === 3, 'first water wins; a bad energy falls back to 3');
ok(L.actions.find(a => a.type === 'win').stat === 'spi' && L.actions.find(a => a.type === 'win').size === 'small', 'a win with a bad stat or size falls back');
ok(L.say === 'Nice run today.' && sanitizeLog(null, ctx).actions.length === 0, 'the reply line is kept; nothing becomes no actions');

// ---- coach ----
const co = sanitizeCoach({ title: 'A comeback week', wins: ['5 of 7 days cleared', 'Gym 3 times', 'Called Mom', 'extra'], pattern: 'Mornings go better after an early bedtime.', next: ['Lay out gym clothes the night before', 'Try a 10 pm phone dock', 'extra'] });
ok(co && co.wins.length === 3 && co.next.length === 2 && co.title === 'A comeback week', 'coach recap is trimmed to 3 wins and 2 experiments');
ok(sanitizeCoach({}) === null, 'an empty recap is refused');

// ---- endpoints with a fake AI ----
let checkReply = { quiz: [true, true, true, true], order: true };
const env = { AI: { run: async (model, input) => {
  const sys = input.messages[0].content;
  if (/fact checker/.test(sys)) return { response: JSON.stringify(checkReply) };
  if (/themed "week"/.test(sys)) return { response: 'Here you go:\n```json\n' + JSON.stringify(goodWeek()) + '\n```' };
  if (/game master of a real-life game/.test(sys)) return { response: JSON.stringify({ actions: [{ type: 'quest', id: 'q1' }, { type: 'water', n: 2 }], say: 'Hydrated hero.' }) };
  if (/coach/.test(sys)) return { response: JSON.stringify({ title: 'Solid week', wins: ['a', 'b', 'c'], pattern: 'p', next: ['x', 'y'] }) };
  return { response: '' };
} } };
const call = async (path, body) => W.fetch(new Request('https://x.workers.dev' + path, { method: 'POST', body: JSON.stringify(body), headers: { 'Content-Type': 'application/json', 'X-Save-Code': 'TestCodeTestCodeTestCode' } }), env, { waitUntil() {} });
let r = await (await call('/api/ai/week', { topic: 'ramen' })).json();
ok(r.ok && r.week.name === 'Week of Ramen' && r.week.lore.checked && r.week.lore.quiz.length === 5, 'custom week endpoint: made, checked, quiz of 5');
checkReply = { quiz: [false, false, false, true], order: false };
r = await (await call('/api/ai/week', { topic: 'ramen' })).json();
ok(!r.ok && /fact check/.test(r.error), 'custom week endpoint refuses lore the checker cannot confirm');
r = await (await call('/api/ai/log', { text: 'drank two waters', ctx })).json();
ok(r.ok && r.actions.length === 2 && r.say === 'Hydrated hero.', 'talk-to-log endpoint returns checked actions');
r = await (await call('/api/ai/coach', { summary: { days: 7 } })).json();
ok(r.ok && r.coach.wins.length === 3, 'coach endpoint returns a recap');
ok((await call('/api/ai/week', { topic: '' })).status === 400, 'an empty topic is refused');
const noAI = await W.fetch(new Request('https://x.workers.dev/api/ai/log', { method: 'POST', body: '{"text":"hi"}', headers: { 'X-Save-Code': 'TestCodeTestCodeTestCode' } }), {}, { waitUntil() {} });
ok(noAI.status === 501, 'without Workers AI the app is told so');

console.log(fails ? fails + ' FAILURES' : 'AI GAME MASTER OK');
process.exit(fails ? 1 : 0);
