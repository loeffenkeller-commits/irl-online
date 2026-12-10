/* IRL Online: game content.
   Everything a player can do, earn, or unlock lives here.
   Edit freely: add quests, rename legends, change prices. */
'use strict';

const DATA = {};

/* ---------- Core stats ---------- */
DATA.stats = {
  str: { name: 'Strength',   short: 'STR', icon: '💪', color: '#FF7A59', blurb: 'Movement, training, steps' },
  vit: { name: 'Vitality',   short: 'VIT', icon: '❤️', color: '#4BE08A', blurb: 'Sleep, food, water, hygiene' },
  int: { name: 'Intellect',  short: 'INT', icon: '🧠', color: '#5CC8FF', blurb: 'Study, work, learning, building' },
  spi: { name: 'Spirit',     short: 'SPI', icon: '🔮', color: '#B48CFF', blurb: 'Mood, mindfulness, journaling' },
  cha: { name: 'Charisma',   short: 'CHA', icon: '🤝', color: '#FF86C8', blurb: 'Friends, family, kindness' },
  dis: { name: 'Discipline', short: 'DIS', icon: '🧹', color: '#2FE0C4', blurb: 'Chores, planning, admin, money' }
};
DATA.statOrder = ['str', 'vit', 'int', 'spi', 'cha', 'dis'];

/* ---------- Difficulty ---------- */
DATA.diff = {
  trivial: { name: 'Trivial', xp: 5,  w: 1, pips: 1 },
  easy:    { name: 'Easy',    xp: 10, w: 2, pips: 2 },
  medium:  { name: 'Medium',  xp: 20, w: 3, pips: 3 },
  hard:    { name: 'Hard',    xp: 35, w: 4, pips: 4 },
  epic:    { name: 'Epic',    xp: 60, w: 6, pips: 5 }
};
DATA.diffOrder = ['trivial', 'easy', 'medium', 'hard', 'epic'];

/* ---------- Time blocks ---------- */
DATA.blocks = {
  morning: { name: 'Morning', icon: '🌅' },
  day:     { name: 'Daytime', icon: '☀️' },
  evening: { name: 'Evening', icon: '🌆' },
  night:   { name: 'Night',   icon: '🌙' },
  anytime: { name: 'Anytime', icon: '✨' }
};
DATA.blockOrder = ['morning', 'day', 'evening', 'night', 'anytime'];

/* ---------- Quest library ----------
   freq: 'daily' (default) or 'weekly' with times per week.
   core: counts in Survival mode. tiny: the 2-minute version (half credit).
   auto: completes itself from trackers. effect: logs trackers when checked. */
DATA.library = [
  // Morning
  { id: 'wake', name: 'Wake up on time', icon: '⏰', stat: 'vit', diff: 'easy', block: 'morning', core: true, tags: ['wake'], tiny: 'Sit up and put your feet on the floor' },
  { id: 'water_am', name: 'Drink a glass of water', icon: '💧', stat: 'vit', diff: 'trivial', block: 'morning', core: true, effect: { water: 1 } },
  { id: 'meds_am', name: 'Take morning meds or vitamins', icon: '💊', stat: 'vit', diff: 'trivial', block: 'morning', core: true, tags: ['meds'] },
  { id: 'bed_make', name: 'Make your bed', icon: '🛏️', stat: 'dis', diff: 'trivial', block: 'morning', tags: ['tidy'], tiny: 'Just pull the blanket up' },
  { id: 'teeth_am', name: 'Brush your teeth', icon: '🪥', stat: 'vit', diff: 'trivial', block: 'morning', core: true },
  { id: 'shower', name: 'Shower', icon: '🚿', stat: 'vit', diff: 'easy', block: 'morning', core: true, tiny: 'Wash your face and put on deodorant' },
  { id: 'skincare_am', name: 'Skincare', icon: '🧴', stat: 'vit', diff: 'trivial', block: 'morning' },
  { id: 'breakfast', name: 'Eat breakfast', icon: '🍳', stat: 'vit', diff: 'easy', block: 'morning', core: true, effect: { meal: 'breakfast' }, tiny: 'Grab a banana or a protein bar' },
  { id: 'dress', name: 'Get dressed', icon: '👕', stat: 'dis', diff: 'trivial', block: 'morning', core: true, tags: ['dress'] },
  { id: 'sunlight', name: 'Get 5 minutes of daylight', icon: '☀️', stat: 'spi', diff: 'easy', block: 'morning', tags: ['outdoor'], tiny: 'Open the blinds and stand by the window' },
  { id: 'plan_day', name: "Look over today's quests", icon: '🗺️', stat: 'dis', diff: 'trivial', block: 'morning', tags: ['plan'] },
  { id: 'stretch_am', name: 'Stretch for 5 minutes', icon: '🤸', stat: 'str', diff: 'easy', block: 'morning', tags: ['mobility'], tiny: 'One big stretch for 30 seconds' },
  { id: 'meditate', name: 'Meditate for 5 minutes', icon: '🧘', stat: 'spi', diff: 'easy', block: 'morning', tags: ['meditate'], tiny: 'Three slow breaths' },
  { id: 'journal_am', name: 'Set an intention for the day', icon: '📝', stat: 'spi', diff: 'easy', block: 'morning', tags: ['journal'] },

  // Daytime
  { id: 'class', name: 'Go to class', icon: '🎓', stat: 'int', diff: 'medium', block: 'day', tags: ['class', 'ontime'] },
  { id: 'work', name: 'Start work on time', icon: '💼', stat: 'int', diff: 'medium', block: 'day', tags: ['ontime'] },
  { id: 'study', name: 'Study block (25 min)', icon: '📚', stat: 'int', diff: 'medium', block: 'day', tags: ['study'], tiny: 'Open your notes and read one page' },
  { id: 'deep_work', name: 'Deep work block (50 min)', icon: '🧠', stat: 'int', diff: 'hard', block: 'day', tags: ['ship'], tiny: 'Work on it for 10 minutes' },
  { id: 'review_notes', name: "Review today's notes (10 min)", icon: '🗂️', stat: 'int', diff: 'easy', block: 'day', tags: ['study'] },
  { id: 'assignments', name: 'Check assignments and due dates', icon: '📅', stat: 'dis', diff: 'easy', block: 'day', tags: ['plan'] },
  { id: 'lunch', name: 'Eat lunch', icon: '🥪', stat: 'vit', diff: 'easy', block: 'day', core: true, effect: { meal: 'lunch' } },
  { id: 'walk', name: 'Walk for 15 minutes', icon: '🚶', stat: 'str', diff: 'easy', block: 'day', tags: ['cardio', 'outdoor'], tiny: 'Walk to the end of the block and back' },
  { id: 'workout', name: 'Workout', icon: '🏋️', stat: 'str', diff: 'hard', block: 'day', tags: ['strength'], tiny: '10 squats right now' },
  { id: 'bjj', name: 'Martial arts or BJJ class', icon: '🥋', stat: 'str', diff: 'hard', block: 'day', tags: ['combat'] },
  { id: 'run', name: 'Run or cardio session', icon: '🏃', stat: 'str', diff: 'medium', block: 'day', tags: ['cardio', 'run'], tiny: 'Jog for 5 minutes' },
  { id: 'climb', name: 'Climbing, parkour or agility work', icon: '🧗', stat: 'str', diff: 'hard', block: 'day', tags: ['agility'] },
  { id: 'read', name: 'Read for 20 minutes', icon: '📖', stat: 'int', diff: 'easy', block: 'anytime', tags: ['read'], tiny: 'Read two pages' },
  { id: 'skill', name: 'Practice a skill (20 min)', icon: '🎯', stat: 'int', diff: 'medium', block: 'anytime', tags: ['learn'] },
  { id: 'code', name: 'Build on a project', icon: '💻', stat: 'int', diff: 'medium', block: 'anytime', tags: ['ship'], tiny: 'Open the project and fix one tiny thing' },
  { id: 'inbox', name: 'Inbox triage (10 min)', icon: '📥', stat: 'dis', diff: 'easy', block: 'day', tags: ['admin'], tiny: 'Reply to one message' },
  { id: 'fruit', name: 'Eat a fruit or vegetable', icon: '🍎', stat: 'vit', diff: 'trivial', block: 'anytime' },
  { id: 'leave_on_time', name: 'Leave the house on time', icon: '🚪', stat: 'dis', diff: 'easy', block: 'morning', tags: ['ontime'] },
  { id: 'office_hours', name: 'Office hours or a help session', icon: '🙋', stat: 'int', diff: 'medium', block: 'day', tags: ['study'] },
  { id: 'lesson_prep', name: 'Prep for your students or meetings', icon: '🧑‍🏫', stat: 'int', diff: 'medium', block: 'day', tags: ['ship'] },
  { id: 'grading', name: 'Grade or review work (30 min)', icon: '✍️', stat: 'int', diff: 'hard', block: 'day', tags: ['ship'] },
  { id: 'protein', name: 'Hit your protein target', icon: '🥩', stat: 'vit', diff: 'medium', block: 'anytime', auto: 'protein' },
  { id: 'water_goal', name: 'Hit your water goal', icon: '💦', stat: 'vit', diff: 'medium', block: 'anytime', auto: 'water' },
  { id: 'steps_goal', name: 'Hit your step goal', icon: '👟', stat: 'str', diff: 'medium', block: 'anytime', auto: 'steps' },

  // Evening
  { id: 'dinner', name: 'Eat dinner', icon: '🍝', stat: 'vit', diff: 'easy', block: 'evening', core: true, effect: { meal: 'dinner' } },
  { id: 'cook', name: 'Cook a meal at home', icon: '🧑‍🍳', stat: 'vit', diff: 'medium', block: 'evening', tags: ['cook'] },
  { id: 'tidy', name: '10-minute tidy', icon: '🧹', stat: 'dis', diff: 'easy', block: 'evening', tags: ['tidy'], tiny: 'Put away five things' },
  { id: 'dishes', name: 'Do the dishes', icon: '🍽️', stat: 'dis', diff: 'easy', block: 'evening', tags: ['tidy'], tiny: 'Wash five dishes' },
  { id: 'outfit', name: "Lay out tomorrow's outfit", icon: '👔', stat: 'dis', diff: 'trivial', block: 'evening', tags: ['outfit'] },
  { id: 'pack_bag', name: 'Pack your bag for tomorrow', icon: '🎒', stat: 'dis', diff: 'trivial', block: 'evening', tags: ['prep'] },
  { id: 'plan_tomorrow', name: "Pick tomorrow's top 3", icon: '🎯', stat: 'dis', diff: 'easy', block: 'evening', tags: ['plan'] },
  { id: 'reach_out', name: 'Text or call someone', icon: '💬', stat: 'cha', diff: 'easy', block: 'evening', tags: ['social'] },
  { id: 'gratitude', name: 'Write 3 good things', icon: '🙏', stat: 'spi', diff: 'easy', block: 'night', tags: ['journal', 'gratitude'] },
  { id: 'journal_pm', name: 'Journal for 5 minutes', icon: '📓', stat: 'spi', diff: 'easy', block: 'evening', tags: ['journal'], tiny: 'Write one sentence about today' },
  { id: 'learn_lang', name: 'Language practice', icon: '🗣️', stat: 'int', diff: 'easy', block: 'anytime', tags: ['learn'] },

  // Night
  { id: 'teeth_pm', name: 'Brush your teeth (night)', icon: '🪥', stat: 'vit', diff: 'trivial', block: 'night', core: true },
  { id: 'meds_pm', name: 'Take evening meds', icon: '💊', stat: 'vit', diff: 'trivial', block: 'night', core: true, tags: ['meds'] },
  { id: 'skincare_pm', name: 'Night skincare', icon: '🧴', stat: 'vit', diff: 'trivial', block: 'night' },
  { id: 'charge_phone', name: 'Phone on the charger, away from bed', icon: '🔌', stat: 'vit', diff: 'easy', block: 'night', tags: ['sleep-hygiene'] },
  { id: 'screens_off', name: 'Screens off 30 min before bed', icon: '📵', stat: 'spi', diff: 'medium', block: 'night', tags: ['sleep-hygiene'] },
  { id: 'bed_on_time', name: 'In bed by bedtime', icon: '🌙', stat: 'vit', diff: 'medium', block: 'night', core: true, tags: ['bedtime'], tiny: 'Lights off within 30 minutes of bedtime' },

  // Weekly
  { id: 'laundry', name: 'Laundry (wash, dry, fold, put away)', icon: '🧺', stat: 'dis', diff: 'hard', block: 'anytime', freq: 'weekly', times: 1, tags: ['laundry'], tiny: 'Start one load' },
  { id: 'sheets', name: 'Change your bedsheets', icon: '🛏️', stat: 'dis', diff: 'medium', block: 'anytime', freq: 'weekly', times: 1, tags: ['tidy'] },
  { id: 'groceries', name: 'Grocery run', icon: '🛒', stat: 'dis', diff: 'medium', block: 'anytime', freq: 'weekly', times: 1, tags: ['groceries'] },
  { id: 'meal_prep', name: 'Meal prep', icon: '🥡', stat: 'vit', diff: 'hard', block: 'anytime', freq: 'weekly', times: 1, tags: ['meal-prep', 'cook'] },
  { id: 'bathroom', name: 'Clean the bathroom', icon: '🧽', stat: 'dis', diff: 'medium', block: 'anytime', freq: 'weekly', times: 1, tags: ['tidy'] },
  { id: 'vacuum', name: 'Vacuum or deep-clean your room', icon: '🧹', stat: 'dis', diff: 'medium', block: 'anytime', freq: 'weekly', times: 1, tags: ['tidy'] },
  { id: 'trash', name: 'Take out trash and recycling', icon: '🗑️', stat: 'dis', diff: 'easy', block: 'anytime', freq: 'weekly', times: 2, tags: ['tidy'] },
  { id: 'budget', name: 'Budget check (10 min)', icon: '💳', stat: 'dis', diff: 'easy', block: 'anytime', freq: 'weekly', times: 1, tags: ['money'] },
  { id: 'review_week', name: 'Weekly review at the campfire', icon: '🔥', stat: 'dis', diff: 'medium', block: 'anytime', freq: 'weekly', times: 1, tags: ['plan', 'review'] },
  { id: 'call_family', name: 'Call family', icon: '☎️', stat: 'cha', diff: 'medium', block: 'anytime', freq: 'weekly', times: 1, tags: ['call-family'] },
  { id: 'hangout', name: 'Hang out with friends', icon: '🎉', stat: 'cha', diff: 'medium', block: 'anytime', freq: 'weekly', times: 1, tags: ['social'] },
  { id: 'good_deed', name: 'Do something kind for someone', icon: '🤝', stat: 'cha', diff: 'medium', block: 'anytime', freq: 'weekly', times: 2, tags: ['good-deed'] },
  { id: 'plants', name: 'Water the plants', icon: '🪴', stat: 'dis', diff: 'trivial', block: 'anytime', freq: 'weekly', times: 2 },
  { id: 'nature', name: 'Get outside in nature (30+ min)', icon: '🌲', stat: 'spi', diff: 'medium', block: 'anytime', freq: 'weekly', times: 1, tags: ['outdoor'] },
  { id: 'new_place', name: 'Go somewhere new', icon: '🧭', stat: 'spi', diff: 'medium', block: 'anytime', freq: 'weekly', times: 1, tags: ['explore'] },
  { id: 'strength_wk', name: 'Strength training session', icon: '🏋️', stat: 'str', diff: 'hard', block: 'anytime', freq: 'weekly', times: 3, tags: ['strength'] },
  { id: 'bjj_wk', name: 'Martial arts class', icon: '🥋', stat: 'str', diff: 'hard', block: 'anytime', freq: 'weekly', times: 2, tags: ['combat'] },
  { id: 'long_run', name: 'Long run or ride', icon: '🚴', stat: 'str', diff: 'hard', block: 'anytime', freq: 'weekly', times: 1, tags: ['cardio', 'run'] }
];
DATA.libById = Object.fromEntries(DATA.library.map(q => [q.id, q]));

/* ---------- Lifestyle classes (presets) ---------- */
DATA.classes = {
  scholar: {
    name: 'Scholar', icon: '🎓', sub: 'College student',
    desc: 'Classes, study blocks, assignments, campus life.',
    quests: ['wake', 'water_am', 'meds_am', 'bed_make', 'teeth_am', 'shower', 'breakfast', 'dress', 'plan_day', 'class', 'study', 'lunch', 'walk', 'review_notes', 'assignments', 'water_goal', 'dinner', 'tidy', 'outfit', 'pack_bag', 'reach_out', 'teeth_pm', 'charge_phone', 'bed_on_time', 'laundry', 'groceries', 'call_family', 'review_week', 'strength_wk', 'vacuum']
  },
  professional: {
    name: 'Professional', icon: '💼', sub: 'Working full time',
    desc: 'Commute, deep work, meetings, life admin.',
    quests: ['wake', 'water_am', 'bed_make', 'teeth_am', 'shower', 'breakfast', 'dress', 'plan_day', 'leave_on_time', 'deep_work', 'inbox', 'lunch', 'walk', 'water_goal', 'dinner', 'tidy', 'outfit', 'plan_tomorrow', 'teeth_pm', 'screens_off', 'bed_on_time', 'laundry', 'groceries', 'meal_prep', 'budget', 'review_week', 'hangout', 'strength_wk']
  },
  hybrid: {
    name: 'Hybrid', icon: '⚖️', sub: 'School plus a job',
    desc: 'Juggling classes, shifts, teaching or a side gig.',
    quests: ['wake', 'water_am', 'meds_am', 'teeth_am', 'shower', 'breakfast', 'dress', 'plan_day', 'class', 'study', 'work', 'lesson_prep', 'lunch', 'assignments', 'water_goal', 'dinner', 'tidy', 'outfit', 'pack_bag', 'teeth_pm', 'charge_phone', 'bed_on_time', 'laundry', 'groceries', 'budget', 'review_week', 'call_family']
  },
  creator: {
    name: 'Creator', icon: '🎨', sub: 'Freelance or building your own thing',
    desc: 'Make things, ship things, handle the admin.',
    quests: ['wake', 'water_am', 'teeth_am', 'shower', 'breakfast', 'dress', 'sunlight', 'plan_day', 'code', 'deep_work', 'inbox', 'lunch', 'walk', 'water_goal', 'dinner', 'tidy', 'journal_pm', 'outfit', 'teeth_pm', 'bed_on_time', 'laundry', 'groceries', 'budget', 'review_week', 'nature']
  },
  survivor: {
    name: 'Reset', icon: '🛟', sub: 'Rough patch, just the basics',
    desc: 'Eat, drink water, wash, sleep. Small wins count big.',
    quests: ['wake', 'water_am', 'meds_am', 'teeth_am', 'breakfast', 'lunch', 'dinner', 'sunlight', 'teeth_pm', 'bed_on_time', 'laundry', 'groceries']
  },
  custom: {
    name: 'Custom', icon: '✏️', sub: 'Start nearly blank',
    desc: 'Only the basics. Build your own routine.',
    quests: ['wake', 'water_am', 'teeth_am', 'breakfast', 'lunch', 'dinner', 'teeth_pm', 'bed_on_time']
  }
};
DATA.classOrder = ['scholar', 'professional', 'hybrid', 'creator', 'survivor', 'custom'];

/* ---------- Daily bounties (3 random per day) ---------- */
DATA.bounties = [
  { id: 'b_water', text: 'Drink a full glass of water right now', icon: '💧', stat: 'vit', xp: 15, effect: { water: 1 } },
  { id: 'b_outside', text: 'Step outside for 2 minutes', icon: '🌤️', stat: 'spi', xp: 15, tags: ['outdoor'] },
  { id: 'b_text', text: "Text someone you haven't talked to in a while", icon: '💌', stat: 'cha', xp: 20, tags: ['social'] },
  { id: 'b_putaway', text: 'Put 5 things back where they belong', icon: '📦', stat: 'dis', xp: 15, tags: ['tidy'] },
  { id: 'b_squats', text: 'Do 10 squats or push-ups', icon: '💪', stat: 'str', xp: 15 },
  { id: 'b_stretch', text: 'Stretch for 2 minutes', icon: '🤸', stat: 'str', xp: 10 },
  { id: 'b_surface', text: 'Clear one surface (desk, counter, nightstand)', icon: '🧽', stat: 'dis', xp: 20, tags: ['tidy'] },
  { id: 'b_avoid', text: "Reply to one message you've been avoiding", icon: '📨', stat: 'dis', xp: 25, tags: ['dreaded'] },
  { id: 'b_fruit', text: 'Eat a piece of fruit', icon: '🍌', stat: 'vit', xp: 10 },
  { id: 'b_read5', text: 'Read 5 pages of anything', icon: '📖', stat: 'int', xp: 15, tags: ['read'] },
  { id: 'b_grat', text: "Write down 3 things you're grateful for", icon: '🙏', stat: 'spi', xp: 15, tags: ['journal'] },
  { id: 'b_compliment', text: 'Give someone a real compliment', icon: '🌟', stat: 'cha', xp: 15, tags: ['kindness'] },
  { id: 'b_stairs', text: 'Take the stairs once', icon: '🪜', stat: 'str', xp: 10 },
  { id: 'b_unsub', text: 'Unsubscribe from 3 junk emails', icon: '✂️', stat: 'dis', xp: 15, tags: ['admin'] },
  { id: 'b_downloads', text: 'Clean out your downloads folder', icon: '🗂️', stat: 'dis', xp: 15, tags: ['admin'] },
  { id: 'b_breathe', text: 'Do one minute of slow breathing', icon: '🫁', stat: 'spi', xp: 10, tags: ['breathe'] },
  { id: 'b_photo', text: 'Take a photo of something beautiful', icon: '📸', stat: 'spi', xp: 20, photo: true },
  { id: 'b_dishes', text: 'Wash 5 dishes', icon: '🍽️', stat: 'dis', xp: 15, tags: ['tidy'] },
  { id: 'b_walk10', text: 'Walk for 10 minutes', icon: '🚶', stat: 'str', xp: 20, tags: ['cardio', 'outdoor'] },
  { id: 'b_bottle', text: 'Refill your water bottle', icon: '🚰', stat: 'vit', xp: 10 },
  { id: 'b_calendar', text: 'Check your calendar for the next 3 days', icon: '📅', stat: 'dis', xp: 15, tags: ['plan'] },
  { id: 'b_phoneaway', text: 'Put your phone in another room for 25 minutes', icon: '📵', stat: 'int', xp: 25 },
  { id: 'b_learn', text: 'Learn one new thing and write it down', icon: '💡', stat: 'int', xp: 15, tags: ['learn'] },
  { id: 'b_appreciate', text: 'Tell someone you appreciate them', icon: '❤️', stat: 'cha', xp: 20, tags: ['kindness'] },
  { id: 'b_outfit', text: "Pick tomorrow's outfit", icon: '👕', stat: 'dis', xp: 10, tags: ['outfit'] },
  { id: 'b_bed', text: 'Make your bed (or remake it)', icon: '🛏️', stat: 'dis', xp: 10 },
  { id: 'b_5min', text: "Work for 5 minutes on something you've been putting off", icon: '⏳', stat: 'dis', xp: 30, tags: ['dreaded'] },
  { id: 'b_dance', text: 'Dance to one full song', icon: '🕺', stat: 'spi', xp: 15 },
  { id: 'b_floss', text: 'Floss', icon: '🦷', stat: 'vit', xp: 10 },
  { id: 'b_silence', text: 'Sit in silence for 2 minutes', icon: '🤫', stat: 'spi', xp: 10, tags: ['meditate'] },
  { id: 'b_ask', text: 'Ask someone a real question about their day', icon: '🗨️', stat: 'cha', xp: 15, tags: ['social'] },
  { id: 'b_toss', text: "Throw away 3 things you don't need", icon: '🗑️', stat: 'dis', xp: 15, tags: ['tidy'] },
  { id: 'b_cook', text: 'Cook something simple instead of ordering', icon: '🍳', stat: 'vit', xp: 25, tags: ['cook'] },
  { id: 'b_dump', text: 'Do a 5-minute brain dump', icon: '🧠', stat: 'spi', xp: 15 },
  { id: 'b_charge', text: 'Charge all your devices', icon: '🔋', stat: 'dis', xp: 10 },
  { id: 'b_early', text: 'Go to bed 15 minutes earlier tonight', icon: '🌙', stat: 'vit', xp: 20 },
  { id: 'b_hobby', text: 'Spend 10 minutes on a hobby', icon: '🎸', stat: 'spi', xp: 15 },
  { id: 'b_sky', text: 'Look at the sky for one minute', icon: '☁️', stat: 'spi', xp: 10, tags: ['outdoor'] },
  { id: 'b_drawer', text: 'Organize one drawer', icon: '🗄️', stat: 'dis', xp: 20, tags: ['tidy'] },
  { id: 'b_thanks', text: 'Send a thank-you message', icon: '✉️', stat: 'cha', xp: 15, tags: ['kindness'] },
  { id: 'b_notes', text: 'Review your notes from today', icon: '🗒️', stat: 'int', xp: 15, tags: ['study'] },
  { id: 'b_practice', text: 'Practice something for 10 minutes', icon: '🎯', stat: 'int', xp: 20, tags: ['learn'] },
  { id: 'b_plant', text: 'Water a plant (or yourself)', icon: '🪴', stat: 'vit', xp: 10, effect: { water: 1 } }
];

/* ---------- Hero legends (original archetypes) ----------
   Objective tags are summed from completed quests. 'a|b' adds both. */
DATA.tiers = [
  { name: 'Bronze', color: '#D08A4E', gems: 10, chest: 'chest_rare' },
  { name: 'Silver', color: '#C9D3E6', gems: 25, chest: 'chest_epic' },
  { name: 'Gold',   color: '#FFC94A', gems: 60, chest: 'chest_legendary' },
  { name: 'Mythic', color: '#FF5C9A', gems: 150, chest: 'chest_mythic' }
];
DATA.legends = [
  { id: 'warden', name: 'The Night Warden', emblem: '🌙', color: '#7C8CFF',
    lore: 'A vigilante who trained in the dark until discipline became armor. Fights hard, thinks sharp, guards the night.',
    objectives: [
      { label: 'Combat training sessions', tag: 'combat', t: [3, 12, 36, 100] },
      { label: 'Detective work: study or reading', tag: 'study|read', t: [5, 20, 60, 150] },
      { label: 'Night patrols: in bed on time', tag: 'bedtime', t: [3, 14, 45, 120] }
    ], starter: ['bjj_wk', 'study', 'bed_on_time'] },
  { id: 'hometown', name: 'The Hometown Hero', emblem: '🏘️', color: '#FF8A5B',
    lore: 'Juggles school, work and rent, and still shows up for the neighborhood. Quick on their feet.',
    objectives: [
      { label: 'Good deeds and kindness', tag: 'good-deed|kindness', t: [3, 12, 40, 100] },
      { label: 'Work shipped', tag: 'ship|todo', t: [10, 40, 120, 300] },
      { label: 'Agility and cardio sessions', tag: 'agility|cardio', t: [3, 12, 40, 100] }
    ], starter: ['good_deed', 'walk', 'assignments'] },
  { id: 'storm', name: 'The Stormrunner', emblem: '⚡', color: '#FFD23F',
    lore: 'Fastest legs in the realm and never, ever late.',
    objectives: [
      { label: 'Runs and cardio', tag: 'run|cardio', t: [3, 15, 50, 120] },
      { label: 'On-time arrivals', tag: 'ontime', t: [5, 20, 60, 150] },
      { label: 'Step-goal days', tag: 'steps-day', t: [3, 15, 50, 150] }
    ], starter: ['run', 'leave_on_time', 'steps_goal'] },
  { id: 'titan', name: 'The Titan', emblem: '🗿', color: '#FF6B5A',
    lore: 'Strength is not a gift. It is a habit stacked a thousand times.',
    objectives: [
      { label: 'Strength sessions', tag: 'strength', t: [3, 15, 50, 150] },
      { label: 'Protein-goal days', tag: 'protein-day', t: [3, 15, 50, 150] },
      { label: 'Any training session', tag: 'strength|combat|cardio|agility', t: [10, 40, 120, 300] }
    ], starter: ['strength_wk', 'protein'] },
  { id: 'architect', name: 'The Architect', emblem: '🛠️', color: '#5CC8FF',
    lore: 'A genius inventor who knows that ideas are worth nothing until they ship.',
    objectives: [
      { label: 'Focus runs (10+ min)', tag: 'focus', t: [5, 25, 80, 200] },
      { label: 'Bosses defeated', tag: 'boss', t: [1, 3, 10, 25] },
      { label: 'Build sessions', tag: 'ship', t: [5, 20, 60, 150] }
    ], starter: ['code', 'deep_work'] },
  { id: 'arcanist', name: 'The Arcanist', emblem: '📜', color: '#B07CFF',
    lore: 'Studies the oldest magic there is: actually learning things.',
    objectives: [
      { label: 'Study sessions', tag: 'study', t: [5, 25, 80, 250] },
      { label: 'Reading sessions', tag: 'read', t: [5, 20, 60, 150] },
      { label: 'Skill practice', tag: 'learn', t: [3, 15, 50, 120] }
    ], starter: ['study', 'read', 'skill'] },
  { id: 'monk', name: 'The Iron Monk', emblem: '🪷', color: '#4BE08A',
    lore: 'Calm mind, steady body, unbreakable sleep schedule.',
    objectives: [
      { label: 'Meditation and breathing', tag: 'meditate|breathe', t: [5, 25, 80, 200] },
      { label: 'Journal entries', tag: 'journal', t: [5, 25, 80, 200] },
      { label: 'Nights at your sleep target', tag: 'sleep-day', t: [5, 25, 80, 200] }
    ], starter: ['meditate', 'journal_pm', 'screens_off'] },
  { id: 'paladin', name: 'The Paladin', emblem: '🛡️', color: '#FFC94A',
    lore: 'Sworn to protect their people. Shows up, calls back, remembers birthdays.',
    objectives: [
      { label: 'People interactions logged', tag: 'social', t: [5, 25, 80, 200] },
      { label: 'Family calls', tag: 'call-family', t: [2, 10, 30, 80] },
      { label: 'Acts of kindness', tag: 'kindness|good-deed', t: [3, 12, 40, 100] }
    ], starter: ['reach_out', 'call_family', 'good_deed'] },
  { id: 'alchemist', name: 'The Alchemist', emblem: '🧪', color: '#2FE0C4',
    lore: 'Turns groceries into power-ups and tap water into vitality.',
    objectives: [
      { label: 'Home-cooked meals', tag: 'cook', t: [3, 15, 50, 150] },
      { label: 'Water-goal days', tag: 'water-day', t: [5, 20, 60, 150] },
      { label: 'Grocery and prep runs', tag: 'groceries|meal-prep', t: [1, 5, 15, 40] }
    ], starter: ['cook', 'water_goal', 'groceries'] },
  { id: 'phoenix', name: 'The Phoenix', emblem: '🔥', color: '#FF5C7A',
    lore: 'Falls. Burns. Respawns brighter. This legend is earned by coming back.',
    objectives: [
      { label: 'Comebacks after a rough patch', tag: 'comeback', t: [1, 3, 10, 25] },
      { label: 'Dreaded quests done anyway', tag: 'dreaded', t: [3, 12, 40, 100] },
      { label: 'Survival-mode days cleared', tag: 'survival-day', t: [1, 5, 15, 40] }
    ], starter: [] },
  { id: 'ranger', name: 'The Ranger', emblem: '🧭', color: '#8BD450',
    lore: 'The map is bigger than your room. Go see it.',
    objectives: [
      { label: 'Outdoor sessions', tag: 'outdoor', t: [3, 15, 50, 150] },
      { label: 'New places explored', tag: 'explore', t: [1, 5, 15, 40] },
      { label: 'Photos captured', tag: 'photo', t: [3, 15, 50, 150] }
    ], starter: ['sunlight', 'nature', 'new_place'] },
  { id: 'steward', name: 'The Steward', emblem: '🗝️', color: '#E0B0FF',
    lore: 'Master of the home realm. Laundry fears them.',
    objectives: [
      { label: 'Laundry cycles finished', tag: 'laundry', t: [2, 8, 25, 60] },
      { label: 'Tidy sessions', tag: 'tidy', t: [5, 20, 60, 150] },
      { label: 'Outfits laid out the night before', tag: 'outfit', t: [5, 20, 60, 150] }
    ], starter: ['laundry', 'tidy', 'outfit'] }
];

/* ---------- Rarity ---------- */
DATA.rarity = {
  common:    { name: 'Common',    color: '#A6A2CF', w: 55 },
  uncommon:  { name: 'Uncommon',  color: '#4BE08A', w: 27 },
  rare:      { name: 'Rare',      color: '#4FA3FF', w: 12 },
  epic:      { name: 'Epic',      color: '#B07CFF', w: 4.5 },
  legendary: { name: 'Legendary', color: '#FF9F43', w: 1.3 },
  mythic:    { name: 'Mythic',    color: '#FF5C9A', w: 0.2 }
};
DATA.rarityOrder = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic'];

/* ---------- Items ---------- */
DATA.items = {
  freeze:      { name: 'Streak Freeze', icon: '🧊', rarity: 'rare', price: 250, desc: "Protects your streak once. Used automatically on a day that doesn't clear.", flavor: 'Time stops. Your streak survives.' },
  potion_xp:   { name: 'XP Potion', icon: '🧪', rarity: 'uncommon', price: 200, use: true, desc: 'Double XP for 60 minutes.', flavor: 'Tastes like ambition.' },
  elixir_luck: { name: 'Luck Elixir', icon: '🍀', rarity: 'rare', price: 300, use: true, desc: '+15% crit chance and +15% loot chance for 60 minutes.', flavor: 'Four leaves, zero doubts.' },
  rest_token:  { name: 'Rest Token', icon: '🏕️', rarity: 'epic', price: 450, use: true, desc: 'Turns today into a Town Day: streak and rating pause. For sick days, hard days, any day.', flavor: 'Even heroes sleep in.' },
  reroll:      { name: 'Reroll Scroll', icon: '📜', rarity: 'common', price: 40, use: true, desc: "Rerolls today's bounties.", flavor: 'New day, new deal.' },
  treat:       { name: 'Pet Treat', icon: '🍖', rarity: 'common', price: 60, use: true, desc: '+60 XP for your active pet.', flavor: 'Very good boy energy.' },
  spin_ticket: { name: 'Spin Ticket', icon: '🎟️', rarity: 'rare', price: 0, gemPrice: 8, use: true, desc: 'One extra spin of the daily wheel.', flavor: 'Round and round it goes.' },
  chest_common:    { name: 'Common Chest', icon: '🎁', rarity: 'common', chest: true, desc: 'A little something.' },
  chest_uncommon:  { name: 'Uncommon Chest', icon: '🎁', rarity: 'uncommon', chest: true, desc: 'Two rolls of loot.' },
  chest_rare:      { name: 'Rare Chest', icon: '🎁', rarity: 'rare', chest: true, desc: 'Two rolls, one guaranteed rare.' },
  chest_epic:      { name: 'Epic Chest', icon: '🎁', rarity: 'epic', chest: true, gemPrice: 30, desc: 'Three rolls, one guaranteed epic, plus gems.' },
  chest_legendary: { name: 'Legendary Chest', icon: '🎁', rarity: 'legendary', chest: true, gemPrice: 90, desc: 'Three rolls, one guaranteed legendary, plus gems.' },
  chest_mythic:    { name: 'Mythic Chest', icon: '🎁', rarity: 'mythic', chest: true, desc: 'Four rolls, one guaranteed mythic, plus a pile of gems.' },
  egg_common:    { name: 'Common Egg', icon: '🥚', rarity: 'common', egg: true, need: 8, desc: 'Hatches after 8 quests.' },
  egg_rare:      { name: 'Rare Egg', icon: '🥚', rarity: 'rare', egg: true, need: 15, desc: 'Hatches after 15 quests.' },
  egg_epic:      { name: 'Epic Egg', icon: '🥚', rarity: 'epic', egg: true, need: 25, desc: 'Hatches after 25 quests.' },
  egg_legendary: { name: 'Legendary Egg', icon: '🥚', rarity: 'legendary', egg: true, need: 40, desc: 'Hatches after 40 quests.' }
};
DATA.shopItems = ['potion_xp', 'freeze', 'elixir_luck', 'rest_token', 'reroll', 'treat', 'spin_ticket', 'chest_epic', 'chest_legendary'];

/* Loot drops by rarity: [kind, weight, args] */
DATA.loot = {
  common:    [['gold', 60, [10, 30]], ['item', 15, 'reroll'], ['item', 15, 'treat'], ['item', 10, 'chest_common']],
  uncommon:  [['gold', 40, [30, 80]], ['item', 22, 'potion_xp'], ['item', 18, 'chest_uncommon'], ['item', 10, 'egg_common'], ['item', 10, 'treat']],
  rare:      [['gold', 25, [80, 200]], ['item', 20, 'freeze'], ['item', 15, 'elixir_luck'], ['item', 18, 'chest_rare'], ['item', 10, 'egg_rare'], ['gems', 12, [4, 8]]],
  epic:      [['item', 30, 'chest_epic'], ['gems', 25, [12, 20]], ['item', 20, 'egg_epic'], ['item', 15, 'rest_token'], ['cosmetic', 10, 'epic']],
  legendary: [['item', 40, 'chest_legendary'], ['item', 25, 'egg_legendary'], ['gems', 20, [35, 50]], ['cosmetic', 15, 'legendary']],
  mythic:    [['item', 50, 'chest_mythic'], ['gems', 30, [90, 120]], ['cosmetic', 20, 'mythic']]
};

/* ---------- Pets ---------- */
DATA.pets = [
  { id: 'frog', name: 'Lucky Frog', icon: '🐸', rarity: 'common', bonus: 'crit', v: 2 },
  { id: 'bee', name: 'Busy Bee', icon: '🐝', rarity: 'common', bonus: 'gold', v: 5 },
  { id: 'turtle', name: 'Sage Turtle', icon: '🐢', rarity: 'common', bonus: 'xp', v: 3 },
  { id: 'sloth', name: 'Chill Sloth', icon: '🦥', rarity: 'common', bonus: 'xp', v: 3 },
  { id: 'duck', name: 'Pond Duck', icon: '🦆', rarity: 'common', bonus: 'loot', v: 2 },
  { id: 'fox', name: 'Ember Fox', icon: '🦊', rarity: 'rare', bonus: 'gold', v: 8 },
  { id: 'owl', name: 'Night Owl', icon: '🦉', rarity: 'rare', bonus: 'xp', v: 5 },
  { id: 'wolf', name: 'Moon Wolf', icon: '🐺', rarity: 'rare', bonus: 'crit', v: 4 },
  { id: 'octo', name: 'Ink Octopus', icon: '🐙', rarity: 'rare', bonus: 'loot', v: 4 },
  { id: 'penguin', name: 'Snow Penguin', icon: '🐧', rarity: 'rare', bonus: 'xp', v: 5 },
  { id: 'eagle', name: 'Storm Eagle', icon: '🦅', rarity: 'epic', bonus: 'crit', v: 6 },
  { id: 'panther', name: 'Shadow Panther', icon: '🐆', rarity: 'epic', bonus: 'xp', v: 8 },
  { id: 'dolphin', name: 'Coral Dolphin', icon: '🐬', rarity: 'epic', bonus: 'loot', v: 6 },
  { id: 'peacock', name: 'Prism Peacock', icon: '🦚', rarity: 'epic', bonus: 'gold', v: 12 },
  { id: 'drake', name: 'Elder Drake', icon: '🐉', rarity: 'legendary', bonus: 'xp', v: 12 },
  { id: 'whale', name: 'Star Whale', icon: '🐋', rarity: 'legendary', bonus: 'loot', v: 10 },
  { id: 'lion', name: 'Sun Lion', icon: '🦁', rarity: 'legendary', bonus: 'gold', v: 18 }
];
DATA.petBonusName = { xp: 'XP', gold: 'gold', crit: 'crit chance', loot: 'loot chance' };

/* ---------- Cosmetics ---------- */
DATA.themes = {
  twilight: { name: 'Twilight', price: 0, swatch: ['#0F0D24', '#FFC94A', '#5CC8FF'] },
  daybreak: { name: 'Daybreak', price: 300, swatch: ['#F4F2FB', '#7C4DFF', '#FF8A3D'] },
  ember:    { name: 'Ember', price: 500, swatch: ['#1E0D0B', '#FF8A3D', '#FFC94A'] },
  abyss:    { name: 'Abyss', price: 500, swatch: ['#06141C', '#2FE0C4', '#5CC8FF'] },
  verdant:  { name: 'Verdant', price: 500, swatch: ['#0A1710', '#8BD450', '#FFC94A'] },
  royal:    { name: 'Royal', gemPrice: 40, swatch: ['#160A24', '#E0B0FF', '#FFC94A'] },
  sakura:   { name: 'Sakura', gemPrice: 40, swatch: ['#1F0E1A', '#FF86C8', '#FFD6E8'] },
  mono:     { name: 'Mono', price: 300, swatch: ['#0C0C0E', '#FFFFFF', '#9A9AA5'] }
};
DATA.frames = {
  basic:  { name: 'Basic', price: 0, rarity: 'common' },
  bronze: { name: 'Bronze', price: 200, rarity: 'uncommon' },
  silver: { name: 'Silver', price: 400, rarity: 'rare' },
  gold:   { name: 'Gold', price: 800, rarity: 'epic' },
  frost:  { name: 'Frost', gemPrice: 30, rarity: 'epic' },
  flame:  { name: 'Flame', gemPrice: 30, rarity: 'epic' },
  prism:  { name: 'Prism', gemPrice: 60, rarity: 'legendary' },
  void:   { name: 'Void', gemPrice: 100, rarity: 'mythic' }
};
DATA.cosmeticDrops = {
  epic: [['frame', 'frost'], ['frame', 'flame'], ['theme', 'ember'], ['theme', 'abyss'], ['theme', 'verdant']],
  legendary: [['frame', 'prism'], ['theme', 'royal'], ['theme', 'sakura'], ['frame', 'gold']],
  mythic: [['frame', 'void'], ['frame', 'prism'], ['theme', 'royal']]
};

/* ---------- Perks (skill tree) ---------- */
DATA.perks = [
  { id: 'golden', branch: 'Fortune', name: 'Golden Touch', icon: '🪙', max: 3, lvl: 1, desc: r => `+${5 * r}% gold from everything` },
  { id: 'lucky', branch: 'Fortune', name: 'Lucky Star', icon: '⭐', max: 3, lvl: 3, desc: r => `+${2 * r}% critical hit chance` },
  { id: 'hunter', branch: 'Fortune', name: 'Treasure Hunter', icon: '🗺️', max: 3, lvl: 5, desc: r => `+${3 * r}% loot drop chance` },
  { id: 'merchant', branch: 'Fortune', name: 'Merchant', icon: '⚖️', max: 1, lvl: 8, desc: () => '10% off everything in the shop' },
  { id: 'combo', branch: 'Discipline', name: 'Combo Master', icon: '🔗', max: 2, lvl: 2, desc: r => `Combo window +${5 * r} minutes` },
  { id: 'earlybird', branch: 'Discipline', name: 'Early Bird', icon: '🐓', max: 1, lvl: 4, desc: () => '+15% XP on morning quests' },
  { id: 'nightwatch', branch: 'Discipline', name: 'Night Watch', icon: '🌒', max: 1, lvl: 4, desc: () => '+15% XP on evening and night quests' },
  { id: 'ironwill', branch: 'Discipline', name: 'Iron Will', icon: '🧊', max: 1, lvl: 6, desc: () => 'A free Streak Freeze at the start of every month' },
  { id: 'slayer', branch: 'Discipline', name: 'Boss Slayer', icon: '⚔️', max: 2, lvl: 7, desc: r => `+${10 * r}% damage to bosses` },
  { id: 'scholar', branch: 'Spirit', name: 'Scholar', icon: '🎓', max: 2, lvl: 2, desc: r => `+${15 * r}% Intellect XP` },
  { id: 'butterfly', branch: 'Spirit', name: 'Social Butterfly', icon: '🦋', max: 2, lvl: 3, desc: r => `+${15 * r}% Charisma XP` },
  { id: 'secondwind', branch: 'Spirit', name: 'Second Wind', icon: '🌬️', max: 1, lvl: 5, desc: () => 'Respawn bonus is 3x XP instead of 2x' },
  { id: 'hardmode', branch: 'Spirit', name: 'Hard Mode Hero', icon: '🪫', max: 1, lvl: 6, desc: () => 'Low-energy bonus goes from +25% to +50% XP' },
  { id: 'zen', branch: 'Spirit', name: 'Zen', icon: '☯️', max: 1, lvl: 9, desc: () => 'Debuffs are half as strong' }
];
DATA.perkBranches = ['Fortune', 'Discipline', 'Spirit'];

/* ---------- Ranks (life rating 0 to 1000) ---------- */
DATA.ranks = [
  { name: 'Iron',     min: 0,   color: '#8C8AA8', div: [0, 100, 200] },
  { name: 'Bronze',   min: 300, color: '#D08A4E', div: [300, 350, 400] },
  { name: 'Silver',   min: 450, color: '#C9D3E6', div: [450, 500, 550] },
  { name: 'Gold',     min: 600, color: '#FFC94A', div: [600, 640, 680] },
  { name: 'Platinum', min: 720, color: '#5FE3D0', div: [720, 753, 787] },
  { name: 'Diamond',  min: 820, color: '#6FB6FF', div: [820, 847, 874] },
  { name: 'Master',   min: 900, color: '#B07CFF', div: [900] },
  { name: 'Legend',   min: 950, color: '#FF5C9A', div: [950] }
];

/* ---------- Grades ---------- */
DATA.grades = [
  { g: 'S+', min: 100, color: '#FF5C9A', word: 'Overdrive' },
  { g: 'S',  min: 90,  color: '#FFC94A', word: 'Legendary day' },
  { g: 'A',  min: 80,  color: '#4BE08A', word: 'Great day' },
  { g: 'B',  min: 70,  color: '#5CC8FF', word: 'Solid day' },
  { g: 'C',  min: 55,  color: '#B48CFF', word: 'Cleared' },
  { g: 'D',  min: 40,  color: '#FF9F43', word: 'Rough day' },
  { g: 'F',  min: 0,   color: '#FF5C7A', word: 'Not cleared yet' }
];

/* ---------- Weekly bosses ---------- */
DATA.bosses = [
  { id: 'hydra', name: 'The Procrastination Hydra', icon: '🐉', flavor: 'Cut off one "later" and two more grow back.' },
  { id: 'leviathan', name: 'Doomscroll Leviathan', icon: '🐋', flavor: 'It swallows hours whole. Feed it nothing.' },
  { id: 'golem', name: 'The Laundry Golem', icon: '🗿', flavor: 'Made entirely of clean clothes nobody folded.' },
  { id: 'snooze', name: 'Sir Snooze-a-Lot', icon: '😴', flavor: 'An armored knight who strikes at 7:00, 7:09 and 7:18.' },
  { id: 'kraken', name: 'The Inbox Kraken', icon: '🐙', flavor: 'Every tentacle is an unread message.' },
  { id: 'wraith', name: 'The Clutter Wraith', icon: '👻', flavor: 'Haunts every flat surface in your home.' },
  { id: 'sphinx', name: 'The Time-Blind Sphinx', icon: '⏳', flavor: '"It will only take five minutes," it whispers.' },
  { id: 'titan', name: 'The Overwhelm Titan', icon: '⛰️', flavor: 'Looks unbeatable. Falls one small step at a time.' },
  { id: 'later', name: 'Lord Later', icon: '🕰️', flavor: 'Rules the kingdom of Tomorrow. Tomorrow never comes.' },
  { id: 'basilisk', name: 'Analysis Paralysis Basilisk', icon: '🦎', flavor: 'One look at all the options and you freeze.' },
  { id: 'specter', name: 'The Sunday Scaries Specter', icon: '🌫️', flavor: 'Feeds on unplanned Mondays.' },
  { id: 'gremlin', name: 'The Snack Gremlin', icon: '👺', flavor: 'Replaces meals with chips when nobody is watching.' }
];

/* ---------- Season names ---------- */
DATA.seasons = ['Renewal', 'Embers', 'Bloom', 'Rain', 'Growth', 'Sun', 'Fire', 'Gold', 'Harvest', 'Shadows', 'Mist', 'Frost'];

/* ---------- Avatars ---------- */
DATA.avatars = ['🦊', '🐺', '🦁', '🐯', '🐻', '🐼', '🐸', '🐙', '🦉', '🦅', '🐉', '🦄', '👾', '🤖', '🥷', '🧙', '🧝', '🧛', '🧜', '🦸', '🦹', '🧑‍🚀', '🧑‍💻', '🧑‍🎓', '👑', '⚔️', '🛡️', '🔥', '⚡', '🌙', '⭐', '💎', '🎮', '🧠', '🌊', '🍀'];

/* ---------- Spin wheel ---------- */
DATA.wheel = [
  { label: '25 gold', icon: '🪙', w: 26, kind: 'gold', v: 25, color: '#3A3480' },
  { label: 'XP Potion', icon: '🧪', w: 14, kind: 'item', v: 'potion_xp', color: '#2C6B4B' },
  { label: '50 gold', icon: '🪙', w: 22, kind: 'gold', v: 50, color: '#4A3F9A' },
  { label: 'Chest', icon: '🎁', w: 14, kind: 'item', v: 'chest_uncommon', color: '#255C8F' },
  { label: '100 gold', icon: '💰', w: 10, kind: 'gold', v: 100, color: '#5B4AB8' },
  { label: '10 gems', icon: '💎', w: 7, kind: 'gems', v: 10, color: '#6B3FA0' },
  { label: 'Freeze', icon: '🧊', w: 5, kind: 'item', v: 'freeze', color: '#1F6F8B' },
  { label: 'Jackpot', icon: '👑', w: 2, kind: 'jackpot', v: 'chest_epic', color: '#B8860B' }
];

/* ---------- Login calendar (7-day cycle) ---------- */
DATA.loginRewards = [
  { kind: 'gold', v: 25 }, { kind: 'gold', v: 50 }, { kind: 'item', v: 'potion_xp' }, { kind: 'gold', v: 75 },
  { kind: 'item', v: 'chest_uncommon' }, { kind: 'gems', v: 10 }, { kind: 'item', v: 'chest_rare' }
];

/* ---------- Default real-life rewards (token economy) ---------- */
DATA.defaultRewards = [
  { name: 'Guilt-free gaming hour', icon: '🎮', cost: 120 },
  { name: 'One episode of a show', icon: '📺', cost: 60 },
  { name: 'Boba or a fancy coffee', icon: '🧋', cost: 150 },
  { name: 'Order takeout', icon: '🍕', cost: 400 },
  { name: 'Sleep in on a free day', icon: '😴', cost: 200 },
  { name: 'Buy that thing on your list', icon: '🛍️', cost: 1500 }
];

/* ---------- ADHD-friendly tips (shown at home and in emails) ---------- */
DATA.tips = [
  "Make it visible. If it isn't written down, your brain treats it like it doesn't exist. Your quest log is your external memory.",
  'Make time visible. Start a focus run so you can literally watch time pass.',
  'Write an if-then plan: "If it is 9 pm, then I lay out my outfit." The trigger does the remembering for you.',
  'Shrink the first step until it feels silly. "Open the laptop" counts as starting.',
  "Done lists beat to-do lists on hard days. Scroll your wins before you scroll what's left.",
  'Every Monday and every 1st of the month is a fresh start. Use it. The past week is behind you.',
  'Pair a boring quest with something you like: a podcast with the dishes, music with the laundry.',
  'Body doubling works. Do the task next to a friend, on a call, or with your pet in a focus run.',
  'Prep tonight whatever slows you down tomorrow: outfit, bag, keys, water bottle.',
  'Stuck? Run a HALT check: are you hungry, angry, lonely or tired? Fix that first.',
  "Missed a day? Don't make it two. Respawning is always allowed.",
  'Rewards work best right away. Clear the day, then claim something from the shop.',
  'Out of sight, out of mind. Put things where you will trip over them.',
  'If it takes less than two minutes, do it now and take the XP.',
  'Interest, novelty, challenge and urgency drive an ADHD brain. Turn the boring thing into a bounty or a boss.',
  'Guess how long a task will take, then time it. Time blindness gets better with practice.',
  'Be kind to yourself. Shame drains energy. Self-compassion refills it.',
  'Sleep is a multiplier on every stat. Protect bedtime like a raid time.',
  'One tab, one task. Close what you are not using.',
  "Name tomorrow's top 3 before bed so tomorrow-you doesn't have to decide.",
  'Plans that live in your head fail. Plans that live in your quest log get done.',
  'Break the big quest into steps small enough that the first one takes five minutes.',
  'Low energy day? Turn on survival mode. Basics count, and that is enough.',
  'Celebrate the small win out loud. Your brain learns from the celebration.'
];

/* ---------- Dopamine menu defaults ---------- */
DATA.dopamineMenu = {
  appetizers: ['Dance to one song', 'Step outside for 2 minutes', 'Splash cold water on your face', 'Big stretch', 'Text a friend something funny', 'Make a fancy drink'],
  entrees: ['Walk with a good playlist', 'Gym session', 'Cook something new', 'Play an instrument', 'Call a friend', 'Work on a creative project'],
  sides: ['Podcast or audiobook', 'Lo-fi playlist', 'Body-double video', 'Fidget toy', 'Work standing up', 'Favorite snack nearby'],
  desserts: ['Social media (set a timer)', 'YouTube (set a timer)', 'Video games (set a timer)', 'Online window shopping']
};

/* ---------- People ---------- */
DATA.relations = ['Friend', 'Close friend', 'Family', 'Crush', 'Dating', 'Partner', 'Classmate', 'Coworker', 'Mentor', 'Student', 'Roommate', 'Teammate', 'Neighbor', 'Other'];
DATA.interactionTypes = {
  text: { name: 'Texted', icon: '💬', xp: 8 },
  call: { name: 'Called', icon: '📞', xp: 15 },
  irl:  { name: 'Hung out', icon: '🫂', xp: 25 },
  help: { name: 'Helped them', icon: '🤝', xp: 25 },
  meet: { name: 'Met them', icon: '👋', xp: 12 }
};

/* ---------- Toolkit (therapy-informed tools) ---------- */
DATA.tools = [
  { id: 'dump', name: 'Brain dump', icon: '🧠', stat: 'spi', desc: 'Empty your head into the inbox. Sort it later.', why: 'Working memory is limited. Writing things down frees it up.' },
  { id: 'shatter', name: 'Shatter a quest', icon: '🔨', stat: 'dis', desc: 'Break a big scary task into tiny steps.', why: 'Small first steps lower the activation energy to start.' },
  { id: 'launch', name: 'Just start (2 min)', icon: '🚀', stat: 'dis', desc: 'Pick the smallest step and do it for two minutes.', why: 'Starting is the hardest part. Momentum does the rest.' },
  { id: 'breathe', name: 'Box breathing', icon: '🫁', stat: 'spi', desc: 'Breathe in 4, hold 4, out 4, hold 4. One minute.', why: 'Slow breathing calms your nervous system.' },
  { id: 'ground', name: '5-4-3-2-1 grounding', icon: '🖐️', stat: 'spi', desc: 'Name what you see, hear and feel to come back to now.', why: 'Grounding pulls attention out of spirals and into the present.' },
  { id: 'halt', name: 'HALT check', icon: '🛑', stat: 'spi', desc: 'Hungry, angry, lonely or tired? Fix the real problem first.', why: 'Basic needs quietly drain executive function.' },
  { id: 'ifthen', name: 'If-then plan', icon: '🔀', stat: 'dis', desc: 'Pick a trigger and an action: "If X, then I will Y."', why: 'If-then plans hand the remembering off to a cue.' },
  { id: 'reframe', name: 'Reframe a thought', icon: '🔄', stat: 'spi', desc: 'Catch a harsh thought, check the evidence, write a fairer one.', why: 'Adaptive thinking is a core skill in CBT for adult ADHD.' },
  { id: 'grateful', name: '3 good things', icon: '🙏', stat: 'spi', desc: 'Write three things that went well and why.', why: 'Noticing wins trains your attention toward them.' },
  { id: 'menu', name: 'Dopamine menu', icon: '🍱', stat: 'spi', desc: 'Your personal menu of healthy boosts.', why: 'Choosing from a menu beats defaulting to the phone.' },
  { id: 'kind', name: 'Self-compassion break', icon: '🫶', stat: 'spi', desc: 'A 60-second script for when you feel behind.', why: 'Self-compassion predicts bouncing back better than self-criticism.' },
  { id: 'woop', name: 'WOOP a goal', icon: '🎯', stat: 'dis', desc: 'Wish, Outcome, Obstacle, Plan.', why: 'Picturing the obstacle and planning for it beats positive thinking alone.' },
  { id: 'campfire', name: 'Weekly campfire', icon: '🔥', stat: 'dis', desc: 'Review the week, plan the next one.', why: 'A weekly reset keeps your systems from drifting.' }
];

/* ---------- Achievements ----------
   test(S, X) where X = derived helpers. gems = reward. */
DATA.achievements = [
  // Getting started
  { id: 'first_quest', name: 'First Blood', icon: '🗡️', desc: 'Complete your first quest.', gems: 5, test: (S) => S.counters.quests >= 1 },
  { id: 'first_win', name: 'Off-Script', icon: '🏅', desc: 'Log a win that was not on the list.', gems: 5, test: (S) => S.counters.wins >= 1 },
  { id: 'first_chest', name: 'Treasure!', icon: '🎁', desc: 'Open your first chest.', gems: 5, test: (S) => S.counters.chests >= 1 },
  { id: 'first_spin', name: 'Wheel of Fortune', icon: '🎡', desc: 'Spin the daily wheel.', gems: 5, test: (S) => S.counters.spins >= 1 },
  { id: 'first_friend', name: 'Party Up', icon: '🫂', desc: 'Add someone to your party.', gems: 5, test: (S) => S.people.length >= 1 },
  { id: 'first_photo', name: 'Screenshot Mode', icon: '📸', desc: 'Take your first photo.', gems: 5, test: (S) => S.counters.photos >= 1 },
  { id: 'first_focus', name: 'Dungeon Diver', icon: '🕯️', desc: 'Finish a focus run.', gems: 5, test: (S) => S.counters.focusRuns >= 1 },
  { id: 'first_boss', name: 'Boss Down', icon: '☠️', desc: 'Defeat a boss.', gems: 15, test: (S) => S.counters.bosses >= 1 },
  // Levels
  { id: 'lvl5', name: 'Getting Somewhere', icon: '5️⃣', desc: 'Reach level 5.', gems: 10, test: (S, X) => X.level >= 5 },
  { id: 'lvl10', name: 'Double Digits', icon: '🔟', desc: 'Reach level 10.', gems: 20, test: (S, X) => X.level >= 10 },
  { id: 'lvl25', name: 'Veteran', icon: '🎖️', desc: 'Reach level 25.', gems: 40, test: (S, X) => X.level >= 25 },
  { id: 'lvl50', name: 'Main Character', icon: '👑', desc: 'Reach level 50.', gems: 100, test: (S, X) => X.level >= 50 },
  // Consistency
  { id: 'streak3', name: 'Warming Up', icon: '🔥', desc: 'Clear 3 days in a row.', gems: 5, test: (S) => S.hero.bestStreak >= 3 },
  { id: 'streak7', name: 'One Whole Week', icon: '📆', desc: 'Clear 7 days in a row.', gems: 15, test: (S) => S.hero.bestStreak >= 7 },
  { id: 'streak14', name: 'Fortnight Knight', icon: '🛡️', desc: 'Clear 14 days in a row.', gems: 25, test: (S) => S.hero.bestStreak >= 14 },
  { id: 'streak30', name: 'Unbreakable', icon: '💎', desc: 'Clear 30 days in a row.', gems: 60, test: (S) => S.hero.bestStreak >= 30 },
  { id: 'streak100', name: 'Mythic Consistency', icon: '🌌', desc: 'Clear 100 days in a row.', gems: 200, test: (S) => S.hero.bestStreak >= 100 },
  { id: 'grade_s', name: 'S-Rank', icon: '🌟', desc: 'Finish a day with an S.', gems: 10, test: (S) => S.counters.sDays >= 1 },
  { id: 'grade_s10', name: 'S-Rank Regular', icon: '✨', desc: 'Earn 10 S days.', gems: 40, test: (S) => S.counters.sDays >= 10 },
  { id: 'grade_splus', name: 'Overdrive', icon: '🚀', desc: 'Break 100 on a single day.', gems: 25, test: (S) => S.counters.splusDays >= 1 },
  { id: 'comeback', name: 'Respawned', icon: '🔄', desc: 'Come back after missing days.', gems: 15, test: (S) => (S.tags.comeback || 0) >= 1 },
  { id: 'early10', name: 'Early Bird', icon: '🐓', desc: 'Finish your morning routine before 10 am, 10 times.', gems: 20, test: (S) => S.counters.earlyMornings >= 10 },
  { id: 'night10', name: 'Night Owl Tamed', icon: '🦉', desc: 'Get in bed on time 10 times.', gems: 20, test: (S) => (S.tags.bedtime || 0) >= 10 },
  // Vitality
  { id: 'water100', name: 'Hydration Station', icon: '💧', desc: 'Drink 100 cups of water.', gems: 10, test: (S) => S.counters.water >= 100 },
  { id: 'water1000', name: 'Ocean Within', icon: '🌊', desc: 'Drink 1,000 cups of water.', gems: 50, test: (S) => S.counters.water >= 1000 },
  { id: 'steps10k', name: '10K Club', icon: '👟', desc: 'Log a 10,000-step day.', gems: 10, test: (S) => S.counters.best10k >= 1 },
  { id: 'steps1m', name: 'Million Stepper', icon: '🗺️', desc: 'Walk 1,000,000 steps total.', gems: 60, test: (S) => S.counters.steps >= 1000000 },
  { id: 'sleep7', name: 'Well Rested', icon: '😴', desc: 'Hit your sleep target 7 times.', gems: 15, test: (S) => (S.tags['sleep-day'] || 0) >= 7 },
  { id: 'chef10', name: 'Home Chef', icon: '🧑‍🍳', desc: 'Cook 10 meals at home.', gems: 15, test: (S) => (S.tags.cook || 0) >= 10 },
  // Mind
  { id: 'focus10h', name: 'Deep Diver', icon: '🤿', desc: 'Spend 10 hours in focus runs.', gems: 25, test: (S) => S.counters.focusMin >= 600 },
  { id: 'focus100h', name: 'Flow State', icon: '🌀', desc: 'Spend 100 hours in focus runs.', gems: 100, test: (S) => S.counters.focusMin >= 6000 },
  { id: 'reader', name: 'Bookworm', icon: '📚', desc: 'Log 10 reading sessions.', gems: 10, test: (S) => (S.tags.read || 0) >= 10 },
  { id: 'journal30', name: 'Chronicler', icon: '📜', desc: 'Write 30 journal entries.', gems: 25, test: (S) => (S.tags.journal || 0) >= 30 },
  { id: 'tools10', name: 'Toolsmith', icon: '🧰', desc: 'Use the toolkit 10 times.', gems: 15, test: (S) => S.counters.tools >= 10 },
  { id: 'timesense', name: 'Time Lord', icon: '⌛', desc: 'Estimate a task within 20%, 5 times.', gems: 20, test: (S) => S.counters.timeSense >= 5 },
  // Social
  { id: 'social10', name: 'Socialite', icon: '💬', desc: 'Log 10 interactions with people.', gems: 10, test: (S) => S.counters.interactions >= 10 },
  { id: 'social100', name: 'Guild Leader', icon: '🏰', desc: 'Log 100 interactions with people.', gems: 50, test: (S) => S.counters.interactions >= 100 },
  { id: 'party10', name: 'Full Raid Group', icon: '👥', desc: 'Have 10 people in your party.', gems: 15, test: (S) => S.people.length >= 10 },
  // Order
  { id: 'laundry5', name: 'Spin Cycle', icon: '🧺', desc: 'Finish laundry 5 times.', gems: 15, test: (S) => (S.tags.laundry || 0) >= 5 },
  { id: 'outfit7', name: 'Dressed for Success', icon: '👔', desc: 'Lay out your outfit 7 times.', gems: 10, test: (S) => (S.tags.outfit || 0) >= 7 },
  { id: 'todo50', name: 'Quest Machine', icon: '⚙️', desc: 'Complete 50 one-off quests.', gems: 25, test: (S) => S.counters.todos >= 50 },
  { id: 'inbox0', name: 'Inbox Zero', icon: '📭', desc: 'Sort 10 brain-dump items into place.', gems: 15, test: (S) => S.counters.triaged >= 10 },
  { id: 'quests500', name: 'Grinder', icon: '⛏️', desc: 'Complete 500 quests.', gems: 60, test: (S) => S.counters.quests >= 500 },
  // Collection
  { id: 'pet1', name: 'Tamer', icon: '🐣', desc: 'Hatch your first pet.', gems: 10, test: (S) => S.pets.length >= 1 },
  { id: 'pet5', name: 'Menagerie', icon: '🐾', desc: 'Collect 5 different pets.', gems: 30, test: (S) => new Set(S.pets.map(p => p.species)).size >= 5 },
  { id: 'petleg', name: 'Dragon Rider', icon: '🐉', desc: 'Hatch a legendary pet.', gems: 50, test: (S) => S.pets.some(p => (DATA.pets.find(d => d.id === p.species) || {}).rarity === 'legendary') },
  { id: 'chest50', name: 'Loot Goblin', icon: '💰', desc: 'Open 50 chests.', gems: 30, test: (S) => S.counters.chests >= 50 },
  { id: 'crit25', name: 'Critical Thinker', icon: '💥', desc: 'Land 25 critical hits.', gems: 15, test: (S) => S.counters.crits >= 25 },
  { id: 'combo10', name: 'Combo Breaker', icon: '🔗', desc: 'Hit a 10x combo.', gems: 25, test: (S) => S.counters.bestCombo >= 10 },
  { id: 'jackpot', name: 'Jackpot', icon: '👑', desc: 'Hit the jackpot on the wheel.', gems: 20, test: (S) => S.counters.jackpots >= 1 },
  { id: 'gold10k', name: 'Dragon Hoard', icon: '🏦', desc: 'Earn 10,000 gold in total.', gems: 40, test: (S) => S.counters.goldEarned >= 10000 },
  { id: 'reward10', name: 'Treat Yourself', icon: '🍰', desc: 'Claim 10 real-life rewards.', gems: 15, test: (S) => S.counters.rewards >= 10 },
  { id: 'bounty10', name: 'Bounty Hunter', icon: '🎯', desc: 'Clear all 3 bounties on 10 days.', gems: 25, test: (S) => S.counters.fullBounties >= 10 },
  { id: 'legend1', name: 'Legendary', icon: '🏆', desc: 'Earn a bronze trophy in any legend.', gems: 10, test: (S) => Object.values(S.trophies).some(t => t >= 1) },
  { id: 'legend_gold', name: 'Gilded', icon: '🥇', desc: 'Earn a gold trophy in any legend.', gems: 60, test: (S) => Object.values(S.trophies).some(t => t >= 3) },
  { id: 'season30', name: 'Season Champion', icon: '🏟️', desc: 'Reach tier 30 of a season.', gems: 50, test: (S) => S.counters.seasonMax >= 30 }
];

/* ---------- Common emoji for custom quests ---------- */
DATA.questIcons = ['⭐', '✅', '📌', '📚', '💻', '🏋️', '🏃', '🧹', '🧺', '🛒', '🍳', '💧', '💊', '🪥', '🛏️', '📞', '💬', '✉️', '📝', '🎯', '🎨', '🎸', '🧘', '🌳', '🚗', '💳', '🗓️', '🧠', '🔧', '🐶', '🪴', '🎮', '📸', '🎓', '💼', '🥋', '🚿', '🍎', '☕', '🔥'];
