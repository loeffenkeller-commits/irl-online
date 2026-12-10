/* IRL Online: weekly events. Every Monday you draw a themed week with far more missions than anyone
   can finish. 100% clears the week; 1000% is legendary. Missions: [rarity, title, what to do, count].
   Rarity: c common, r rare, e epic, l legendary. Wildcards are revealed one per day by scratching. */
'use strict';

DATA.evRarity = {
  c: { name: 'Common', pts: 20, xp: 15, loot: 'common', diff: 'easy' },
  r: { name: 'Rare', pts: 40, xp: 30, loot: 'rare', diff: 'medium' },
  e: { name: 'Epic', pts: 80, xp: 60, loot: 'epic', diff: 'hard' },
  l: { name: 'Legendary', pts: 150, xp: 100, loot: 'legendary', diff: 'epic' }
};
DATA.evTiers = [
  { pct: 100, name: 'Bronze', color: '#D9904F', gems: 10, chest: 'chest_rare' },
  { pct: 250, name: 'Silver', color: '#CBD5E8', gems: 20, chest: 'chest_epic' },
  { pct: 500, name: 'Gold', color: '#FFC94A', gems: 40, chest: 'chest_epic' },
  { pct: 750, name: 'Platinum', color: '#9FE7FF', gems: 70, chest: 'chest_legendary' },
  { pct: 1000, name: 'Mythic', color: '#FF5C9A', gems: 150, chest: 'chest_mythic' }
];
// A saga is one week played for two. Its second chapter opens two more medals past Mythic.
DATA.evSagaTiers = [
  { pct: 1500, name: 'Saga', color: '#7FE3FF', gems: 120, chest: 'chest_legendary', rank: 'Saga Hero' },
  { pct: 2000, name: 'Epic Saga', color: '#FF7AE0', gems: 200, chest: 'chest_mythic', rank: 'Saga Legend' }
];
DATA.evEditions = {
  standard: { name: 'Standard', w: 70, mult: 1, blurb: 'The classic print.' },
  foil: { name: 'Foil', w: 22, mult: 1.25, blurb: '+25% XP and gems all week.' },
  prism: { name: 'Prismatic', w: 7, mult: 1.5, blurb: '+50% XP and gems all week.' },
  mythic: { name: 'Mythic', w: 1, mult: 2, blurb: 'One in a hundred. Double XP and gems all week.' }
};

DATA.events = [
  /* ---------------------------------------------------------------- FILM */
  {
    id: 'film', name: 'Week of Film', short: 'Film', icon: '🎬', stat: 'spi',
    tag: 'Lights down, phone away. Let a story take you somewhere.',
    font: 'Limelight', fontSpec: 'Limelight',
    pal: { bg: '#140A0B', bg2: '#3A0D16', a: '#F0B44C', b: '#D3203B', c: '#FFE3A3', ink: '#FFF4E2' },
    ranks: ['Ticket Holder', 'Film Buff', 'Critic', 'Cinephile', 'Auteur'],
    missions: [
      ['c', 'Opening Credits', 'Watch a full movie start to finish with your phone in another room.'],
      ['c', 'Wrong Decade', 'Watch a film that came out before you were born.'],
      ['c', 'Subtitles On', 'Watch a film in a language you do not speak.'],
      ['c', 'Golden Oldie', 'Watch a black-and-white film.'],
      ['c', 'Silent Treatment', 'Watch a silent film. Chaplin, Keaton and Méliès all count.'],
      ['c', 'Short Story', 'Watch three short films under 20 minutes each.', 3],
      ['c', 'Hidden in Plain Sight', 'Rewatch a favorite and spot three details you never noticed.'],
      ['c', 'Trailer Roulette', 'Watch five trailers for films you have never heard of, then watch the winner.'],
      ['c', 'Behind the Curtain', 'Watch a making-of or behind-the-scenes documentary.'],
      ['c', 'Snack Architect', 'Build a snack that matches the movie you are watching.'],
      ['c', 'Pocket Critic', 'Write a three-sentence review of every film you watch this week.'],
      ['r', 'Big Screen Energy', 'See a movie in a real theater.'],
      ['r', 'Matinee Solo', 'Go to the movies alone, on purpose, and enjoy every minute.'],
      ['r', 'Director Deep Cut', 'Pick a director and watch two of their films.', 2],
      ['r', 'Animation Atlas', 'Watch animated films from three different countries.', 3],
      ['r', 'The Remake Trial', 'Watch an original and its remake, then crown a winner.', 2],
      ['r', 'After Credits', 'Watch a movie with someone and talk about it for 15 minutes after.'],
      ['r', 'Location Scout', 'Visit a place where a movie or show was filmed.'],
      ['r', 'One-Take Wonder', 'Shoot a 60-second story on your phone in a single take.'],
      ['e', 'Festival Pass', 'Attend a film festival screening, an indie theater or a campus film society.'],
      ['e', 'Five Flags', 'Watch films from five different countries.', 5],
      ['e', 'The Marathon', 'Watch an entire trilogy in one day.'],
      ['e', 'Auteur Mode', 'Write, shoot and edit a two-minute short film, then show it to someone.'],
      ['l', 'Midnight Premiere', 'Catch a late-night or opening-night screening, and dress for the occasion.'],
      ['l', 'Seven Decades', 'Watch seven films this week, each from a different decade.', 7]
    ],
    wild: [
      ['c', 'Blind Date with a Movie', 'Let a friend pick a movie for you, sight unseen.'],
      ['c', 'Genre Swap', 'Watch a genre you always skip.'],
      ['c', 'Poster Child', 'Recreate a famous movie poster in a photo.'],
      ['c', 'Popcorn Lab', 'Make popcorn from scratch with a seasoning you have never tried.'],
      ['r', 'New Ending', 'Write a better ending for a film you saw this week.'],
      ['r', 'Backyard Drive-In', 'Project a movie onto a wall or a sheet outside.'],
      ['c', 'Quote Drop', 'Work a movie quote into a real conversation today.']
    ],
    lore: {
      short: 'Cinema', title: 'How the Movies Were Born', read: 4,
      body: [
        'In December 1895, in the basement of the Grand Café in Paris, Auguste and Louis Lumière charged admission to watch moving pictures on a screen. Their Cinématographe was a camera, printer and projector in one box, and each film lasted under a minute: workers leaving a factory, a baby eating breakfast, a train pulling into a station.',
        'A stage magician named Georges Méliès was in the audience and realized the camera could do tricks. In 1902 he made A Trip to the Moon, where a rocket lands smack in the eye of the man in the moon. He worked out stop tricks, double exposures and painted sets, and basically invented special effects.',
        'For three decades, movies had music played live in the theater but no recorded voices. In 1927, The Jazz Singer became the first feature-length film with synchronized dialogue scenes. Within a few years, silent films had nearly vanished.',
        'Color arrived in waves. Three-strip Technicolor made The Wizard of Oz (1939) famous for its jump from sepia Kansas into a blazing color Oz.',
        'In 1977, Star Wars rewrote what a blockbuster could be, with effects from George Lucas\'s new company, Industrial Light & Magic. Then in 1995, Pixar\'s Toy Story became the first feature film made entirely with computer animation.',
        'Every film you watch this week stands on that chain: a café basement, a magician, a singing voice, a burst of color, a galaxy far away and a cowboy doll.'
      ],
      quiz: [
        { q: 'Where did the Lumière brothers hold their famous paid screening in 1895?', a: ['A café in Paris', 'A theater in London', 'A fairground in Berlin', 'A church in Lyon'], c: 0 },
        { q: 'Which famous image comes from A Trip to the Moon (1902)?', a: ['A rocket stuck in the moon\'s eye', 'A train bursting through a wall', 'A giant ape on a tower', 'A robot dancing in a city'], c: 0 },
        { q: 'Why is The Jazz Singer (1927) famous?', a: ['First feature film with synchronized dialogue', 'First color feature film', 'First film shown to a paying audience', 'First animated feature'], c: 0 },
        { q: 'Which 1995 film was the first feature made entirely with computer animation?', a: ['Toy Story', 'Shrek', 'Jurassic Park', 'A Bug\'s Life'], c: 0 },
        { q: 'Put these in order, oldest first.', order: [['1895', 'The Lumières\' paid screening in Paris'], ['1902', 'A Trip to the Moon'], ['1927', 'The Jazz Singer'], ['1939', 'The Wizard of Oz in Technicolor'], ['1995', 'Toy Story']] }
      ]
    }
  },

  /* ---------------------------------------------------------------- FLAVOR */
  {
    id: 'flavor', name: 'Week of Flavor', short: 'Flavor', icon: '🍜', stat: 'vit',
    tag: 'Eat your way around the world without leaving your zip code.',
    font: 'Fraunces', fontSpec: 'Fraunces:ital,opsz,wght@1,9..144,800',
    pal: { bg: '#1B0D06', bg2: '#45190A', a: '#FF8A3D', b: '#FFD166', c: '#7BD389', ink: '#FFF1E2' },
    ranks: ['Taster', 'Regular', 'Food Scout', 'Gourmand', 'Flavor Legend'],
    missions: [
      ['c', 'Passport Plate', 'Eat a cuisine you have never tried before.'],
      ['c', 'Hole in the Wall', 'Eat at a tiny place with no real website and great reviews.'],
      ['c', 'Chef\'s Choice', 'Ask the server what they would order, and order exactly that.'],
      ['c', 'Street Food Hunter', 'Eat from a food truck you have never tried.'],
      ['c', 'Breakfast Abroad', 'Eat a breakfast from another country: congee, shakshuka, chilaquiles, a full English.'],
      ['c', 'Spice Ladder', 'Order one level spicier than you are comfortable with.'],
      ['c', 'Mystery Aisle', 'Buy something at an international grocery that you cannot name, and cook with it.'],
      ['c', 'Family Recipe', 'Ask someone for a family recipe and make it.'],
      ['c', 'Knife Skills', 'Learn to dice an onion like a chef, then do it for real.'],
      ['c', 'Blind Taste Test', 'Blind taste three versions of one thing (salsas, chocolates, colas) and rank them.'],
      ['c', 'Dessert Diplomacy', 'Try a dessert from a country you have never eaten from.'],
      ['r', 'Curry Crawl', 'Try three different Indian restaurants and order something new at each.', 3],
      ['r', 'Dumpling Diplomacy', 'Eat dumplings from three cuisines: gyoza, pierogi, momo, empanadas, xiaolongbao.', 3],
      ['r', 'Noodle Quest', 'Eat ramen, pho and one noodle dish you have never heard of.', 3],
      ['r', 'Cook the Map', 'Cook a full dish from a cuisine you have never cooked.'],
      ['r', 'Bread Maker', 'Bake bread from scratch. Flatbread counts.'],
      ['r', 'Table for One', 'Have a sit-down dinner alone somewhere nice, with no phone.'],
      ['r', 'The Regular', 'Go back to a new spot twice in one week and get remembered.'],
      ['e', 'Cooking Class', 'Take a cooking class, in person or live online.'],
      ['e', 'Chef Decides', 'Let a chef choose your whole meal: omakase, a tasting menu or the chef\'s special.'],
      ['e', 'Five Continents', 'Eat food from five different continents this week.', 5],
      ['e', 'From Scratch Feast', 'Cook a three-course meal from scratch for someone.'],
      ['e', 'Supper Club', 'Host a dinner where every guest brings a dish from their roots.'],
      ['l', 'The Grand Tour', 'Eat at seven restaurants of seven different cuisines this week.', 7],
      ['l', 'Pilgrimage Plate', 'Eat at a nationally famous, award-winning or Michelin-listed restaurant.']
    ],
    wild: [
      ['c', 'Menu Roulette', 'Close your eyes, point at the menu and order that.'],
      ['c', 'Mystery Fruit', 'Buy and eat a fruit you have never tasted.'],
      ['c', 'Hot Sauce Flight', 'Taste three hot sauces side by side and rank them.'],
      ['c', 'Surprise Brunch', 'Make brunch for someone who is not expecting it.'],
      ['r', 'Quick Pickle', 'Start a quick pickle or a ferment.'],
      ['c', 'Order Like a Local', 'Learn your order in the cuisine\'s language and use it.'],
      ['c', 'Spice Detective', 'Smell five spices blind and guess them.']
    ],
    lore: {
      short: 'Ramen', title: 'The Ramen Chronicle', read: 4,
      body: [
        'Ramen came to Japan from China. In the late 1800s, cooks in port-city Chinatowns like Yokohama\'s served wheat noodles in broth, a dish people called shina soba, or "Chinese soba."',
        'In 1910, a shop called Rairaiken opened in Tokyo\'s Asakusa district with cooks recruited from Yokohama\'s Chinatown. It is credited as Japan\'s first dedicated ramen shop, and on busy days it served thousands of bowls.',
        'After World War II, food shortages and cheap imported wheat flour helped ramen stalls spread across the country. Every region grew its own style: miso in Sapporo, pork-bone tonkotsu in Hakata, soy-sauce shoyu in Tokyo.',
        'In 1958, Momofuku Ando, working in a shed behind his house in Osaka, invented the first instant noodles: Chicken Ramen, a flash-fried noodle block that cooked with nothing but hot water. In 1971 he followed it with Cup Noodles, a meal in its own cup.',
        'In 1994 the Shin-Yokohama Ramen Museum opened as the world\'s first ramen-themed amusement park, a replica of old Tokyo streets full of famous shops. In 2020 it even brought Rairaiken back to life.',
        'Ramen has been to space too: in 2005, Nissin made "Space Ram," a vacuum-packed ramen for a Japanese astronaut on the Space Shuttle.'
      ],
      quiz: [
        { q: 'Ramen first came to Japan from which country?', a: ['China', 'Korea', 'Thailand', 'Mongolia'], c: 0 },
        { q: 'Who invented instant noodles in 1958?', a: ['Momofuku Ando', 'Kikunae Ikeda', 'Masaharu Morimoto', 'Jiro Ono'], c: 0 },
        { q: 'What launched in 1971?', a: ['Cup Noodles', 'Pocky', 'Sapporo Ichiban', 'Hot Pockets'], c: 0 },
        { q: 'Rairaiken, credited as Japan\'s first ramen shop, opened in which city?', a: ['Tokyo', 'Osaka', 'Sapporo', 'Fukuoka'], c: 0 },
        { q: 'Put these in order, oldest first.', order: [['1910', 'Rairaiken opens in Asakusa'], ['1958', 'Chicken Ramen, the first instant noodles'], ['1971', 'Cup Noodles launches'], ['1994', 'The Shin-Yokohama Ramen Museum opens'], ['2005', 'Space Ram goes to space']] }
      ]
    }
  },

  /* ---------------------------------------------------------------- SILICON */
  {
    id: 'silicon', name: 'Week of Silicon', short: 'Silicon', icon: '💾', stat: 'int',
    tag: 'Understand the machines that are rewriting the world.',
    font: 'Major Mono Display', fontSpec: 'Major+Mono+Display',
    pal: { bg: '#040A06', bg2: '#0A2412', a: '#7CFF6B', b: '#22E5FF', c: '#E8FF8A', ink: '#E6FFE9' },
    ranks: ['User', 'Tinkerer', 'Hacker', 'Architect', 'Silicon Sage'],
    missions: [
      ['c', 'Under the Hood', 'Open a computer case or watch a full teardown, and name every part.'],
      ['c', 'Command Line Hero', 'Do something useful in a terminal that you would normally click for.'],
      ['c', 'Prompt Crafter', 'Use an AI tool to build something small and real: a script, a plan, a song.'],
      ['c', 'Shortcut Sorcerer', 'Learn ten new keyboard shortcuts and use them all day.'],
      ['c', 'Robot Butler', 'Automate one boring task with a rule, a phone shortcut or a script.'],
      ['c', 'Explain the Internet', 'Explain out loud, to someone, how a web page gets to their phone.'],
      ['c', 'Tech Archaeology', 'Use a machine older than you: a typewriter, a film camera, an old console.'],
      ['c', 'Fortress Mode', 'Turn on two-factor login for your three most important accounts.'],
      ['c', 'Clean Machine', 'Clear your desktop, downloads folder and phone home screen.'],
      ['c', 'Docs Diver', 'Read the docs of a tool you use daily and find three features you never knew.'],
      ['c', 'Spec Sleuth', 'Find out exactly which chip is in your phone and what it can do.'],
      ['r', 'Ship It', 'Build and publish a tiny website, app or bot. GitHub Pages counts.'],
      ['r', 'Hardware Hands', 'Solder something, upgrade a part, or wire up an Arduino or Raspberry Pi.'],
      ['r', 'Open Source Citizen', 'Open a helpful issue or pull request on an open source project.'],
      ['r', 'Keynote Night', 'Watch a full tech keynote or conference talk and summarize it in five bullets.'],
      ['r', 'New Language', 'Learn the basics of a new programming language and write something in it.'],
      ['r', 'Repair Café', 'Fix a broken device instead of replacing it.'],
      ['r', 'Bug Hunter', 'Find a real bug in an app or website and report it clearly.'],
      ['e', 'Hackathon Spirit', 'Build a working project in one five-hour session.'],
      ['e', 'Local Brain', 'Run an AI model on your own computer, offline.'],
      ['e', 'Machine Museum', 'Visit a computer, science or tech museum, a maker space or a lab tour.'],
      ['e', 'Teach the Stack', 'Teach someone a tech skill you learned this week.'],
      ['l', '48-Hour Founder', 'Take an idea from zero to a live product that someone else uses, in 48 hours.'],
      ['l', 'Triple Ship', 'Ship three separate small projects this week.', 3]
    ],
    wild: [
      ['c', 'Quiz Me, Machine', 'Have an AI quiz you on something you are learning.'],
      ['c', 'One-Tap Saver', 'Build a phone shortcut that saves you a tap every day.'],
      ['c', 'Retro Run', 'Play a 1980s game on an emulator or the real hardware.'],
      ['c', 'Grayscale Evening', 'Switch every screen to grayscale for one evening.'],
      ['r', 'Pocket Server', 'Host something from your own computer, even just for a minute.'],
      ['c', 'Benchmark', 'Run a benchmark on your computer and learn what the numbers mean.'],
      ['c', 'Password Purge', 'Replace your three oldest passwords.']
    ],
    lore: {
      short: 'NVIDIA', title: 'The Green Machine: the story of NVIDIA', read: 5,
      body: [
        'In 1993, three engineers, Jensen Huang, Chris Malachowsky and Curtis Priem, planned a company over coffee at a Denny\'s in San Jose, California. Their bet: personal computers would need a dedicated chip just for 3D graphics, and video games would pay for it.',
        'Their first chip, the NV1 (1995), drew 3D shapes with curved surfaces just as the rest of the industry standardized on triangles. It flopped. NVIDIA laid off half its staff, and by the time its next chip shipped in 1997 the company was down to about one month of payroll.',
        'That chip, the RIVA 128, saved them. NVIDIA shipped its millionth RIVA 128 in January 1998. In January 1999 the company went public, and later that year it launched the GeForce 256 and marketed it as "the world\'s first GPU," a term that stuck. It also built the graphics chip for Microsoft\'s first Xbox.',
        'The move most people missed came in 2006: CUDA, a way for programmers to use the thousands of tiny cores on a graphics card for any kind of math, not just pixels.',
        'In 2012, a neural network called AlexNet, trained on two GeForce GTX 580 cards by Alex Krizhevsky, Ilya Sutskever and Geoffrey Hinton, crushed the ImageNet image-recognition contest. Deep learning took off, and GPUs became the engines of AI. In 2016, Jensen hand-delivered the first DGX-1 AI supercomputer to OpenAI.',
        'When ChatGPT arrived in late 2022, demand for NVIDIA\'s data-center chips exploded. In 2023 NVIDIA passed a $1 trillion market value, and in June 2024 it briefly became the most valuable company in the world. Its CEO still wears the same black leather jacket on stage.'
      ],
      quiz: [
        { q: 'Where did NVIDIA\'s founders famously plan the company in 1993?', a: ['A Denny\'s', 'A garage in Palo Alto', 'The Stanford library', 'An IHOP'], c: 0 },
        { q: 'Why did NVIDIA\'s first chip, the NV1, struggle?', a: ['It drew 3D with curved surfaces while the industry chose triangles', 'It only worked on Macs', 'It cost more than a car', 'It overheated and melted'], c: 0 },
        { q: 'What did NVIDIA call the GeForce 256 in 1999?', a: ['The world\'s first GPU', 'The world\'s first CPU', 'The first AI chip', 'The first game console'], c: 0 },
        { q: 'Which 2012 neural network, trained on two GeForce cards, kicked off the deep learning boom?', a: ['AlexNet', 'Deep Blue', 'AlphaGo', 'GPT-1'], c: 0 },
        { q: 'Put these in order, oldest first.', order: [['1993', 'NVIDIA is founded'], ['1997', 'The RIVA 128 saves the company'], ['2006', 'CUDA opens GPUs to any kind of math'], ['2012', 'AlexNet wins ImageNet'], ['2023', 'NVIDIA passes a $1 trillion value']] }
      ]
    }
  },

  /* ---------------------------------------------------------------- SELF */
  {
    id: 'self', name: 'Week of Self', short: 'Self', icon: '🌿', stat: 'spi',
    tag: 'A whole week of being on your own side.',
    font: 'DM Serif Display', fontSpec: 'DM+Serif+Display:ital@0;1',
    pal: { bg: '#0D1512', bg2: '#1E3329', a: '#F5C6A0', b: '#9ED8B5', c: '#FFE9B8', ink: '#F7F1E8' },
    ranks: ['Breather', 'Grounded', 'Rested', 'Restored', 'Sovereign'],
    missions: [
      ['c', 'Nice to Me', 'Do something nice for yourself that you would normally only do for someone else.'],
      ['c', 'Mood Lighting', 'Change the color of a light at home (the bathroom LED counts) and notice how it feels.'],
      ['c', 'Album Ritual', 'Listen to a new album in its entirety, in order, doing nothing else.'],
      ['c', 'Sunrise Witness', 'Watch a sunrise from first light to full sun.'],
      ['c', 'Sunset Ticket', 'Watch a sunset from somewhere with a view.'],
      ['c', 'Slow Soak', 'Take a long bath or shower with music and zero rush.'],
      ['c', 'Fresh Sheets Night', 'Wash your sheets, shower, and get into a freshly made bed.'],
      ['c', 'Letter to Future You', 'Write a letter to yourself to open one year from today.'],
      ['c', 'Unplugged Hour', 'Spend an hour with no screens doing something you love.'],
      ['c', 'Plant Parent', 'Bring home a plant and give it a name.'],
      ['c', 'Main Outfit', 'Wear your favorite outfit on an ordinary day.'],
      ['c', 'Three Good Things', 'Write down three good things before bed on three nights.', 3],
      ['r', 'Bench Tour', 'Visit three different parks and sit on a bench for five minutes at each. No phone.', 3],
      ['r', 'Spa Night', 'Do a full spa night at home: mask, candles, music, slow everything.'],
      ['r', 'Treat Yourself', 'Book the massage, haircut or treatment you have been putting off.'],
      ['r', 'Digital Sunset', 'Put your phone to bed by 9 pm on three nights.', 3],
      ['r', 'Wander Walk', 'Walk for 45 minutes with no destination, no podcast and no plan.'],
      ['r', 'Corner Glow-Up', 'Rearrange or upgrade one corner of your room until it feels new.'],
      ['r', 'Body Class', 'Try a yoga, stretching or breathwork class.'],
      ['r', 'Comfort Cook', 'Cook your ultimate comfort meal, slowly, with good music on.'],
      ['e', 'Sanctuary', 'Turn one space at home into your favorite place to be: light, smell, sound.'],
      ['e', 'Solo Adventure Day', 'Spend a whole day doing exactly what you want, alone.'],
      ['e', 'Quiet Mornings', 'Spend the first hour of three mornings on yourself before any screen.', 3],
      ['l', 'Overnight Escape', 'Spend a night somewhere new: a cabin, a campsite or a small hotel in a nearby town.'],
      ['l', 'Reset Week', 'Phone off by 10 pm, outside every day and a real breakfast, for seven days.', 7]
    ],
    wild: [
      ['c', 'Joy Snack', 'Buy yourself a small treat you would normally skip.'],
      ['c', 'Best-Self Playlist', 'Make a playlist that sounds like you on your best day.'],
      ['c', 'Cloud Watch', 'Lie down outside and watch clouds for ten minutes.'],
      ['c', 'Candle Hour', 'Turn off the lights and do something by candlelight.'],
      ['c', 'Mirror Truths', 'Say three true, kind things about yourself out loud.'],
      ['c', 'Childhood Comfort', 'Rewatch or reread something that made you happy as a kid.'],
      ['r', 'Hot Drink Ceremony', 'Make a hot drink the slow way and drink it with nothing else to do.']
    ],
    lore: {
      short: 'Bob Ross', title: 'Happy Little Trees: the story of Bob Ross', read: 4,
      body: [
        'Before he was television\'s calmest painter, Bob Ross spent 20 years in the US Air Force, much of it in Alaska, where he rose to master sergeant. The job meant being the one who yelled. He promised himself that if he ever left, he would never raise his voice again.',
        'Alaska gave him the snowy peaks that fill his paintings. He studied the "wet-on-wet" method with TV painter Bill Alexander, a way of painting into wet paint so a whole landscape can be finished in about half an hour.',
        'He retired from the Air Force in 1981. His famous perm was a money saver: he got it so he would not have to pay for haircuts, then kept it because it became his trademark.',
        'The Joy of Painting premiered on public television in January 1983 and ran for 31 seasons and 403 episodes, until 1994. He often painted each piece three times: one before the show as a guide, one on camera, and one afterward for his books.',
        'Bob Ross died in 1995, at 52. Twenty years later, in 2015, Twitch streamed a marathon of every episode and millions of new fans discovered him.',
        'His core idea is the point of this whole week: mistakes are just happy accidents.'
      ],
      quiz: [
        { q: 'Before painting on TV, Bob Ross served 20 years in the...', a: ['Air Force', 'Navy', 'Army', 'Coast Guard'], c: 0 },
        { q: 'Where was he stationed, giving him all those mountains?', a: ['Alaska', 'Colorado', 'Montana', 'Germany'], c: 0 },
        { q: 'Why did he get the famous perm?', a: ['To save money on haircuts', 'He lost a bet', 'A TV producer insisted', 'It was an Air Force rule'], c: 0 },
        { q: 'How many episodes of The Joy of Painting were made?', a: ['403', '120', '250', '1,000'], c: 0 },
        { q: 'Put these in order, oldest first.', order: [['1981', 'Retires from the Air Force'], ['1983', 'The Joy of Painting premieres'], ['1994', 'The final season airs'], ['1995', 'Bob Ross dies at 52'], ['2015', 'A Twitch marathon finds a new generation']] }
      ]
    }
  },

  /* ---------------------------------------------------------------- SPARK */
  {
    id: 'spark', name: 'Week of Spark', short: 'Spark', icon: '💘', stat: 'cha',
    tag: 'Put yourself where the good stories start.',
    font: 'Playfair Display', fontSpec: 'Playfair+Display:ital,wght@1,700;1,900',
    pal: { bg: '#170610', bg2: '#3B0B25', a: '#FF5C8A', b: '#FFB38A', c: '#FFE0EA', ink: '#FFEFF4' },
    ranks: ['Open Book', 'Warmed Up', 'Magnetic', 'Charmer', 'Main Character'],
    missions: [
      ['c', 'Say Yes', 'Say yes to an invitation you would normally decline.'],
      ['c', 'Third Place', 'Spend an hour at a café, bookstore or gym where the same people come back.'],
      ['c', 'Name Game', 'Learn three new people\'s names and use them.', 3],
      ['c', 'Follow-Up Pro', 'In three conversations, ask two follow-up questions about what they just said.', 3],
      ['c', 'Compliment the Choice', 'Give three genuine compliments about choices people made: a jacket, a book, a song.', 3],
      ['c', 'Profile Glow-Up', 'Refresh your dating profile with a recent photo and a specific, playful prompt answer.'],
      ['c', 'Golden Hour Shoot', 'Have a friend take 20 natural photos of you outside at golden hour.'],
      ['c', 'Fresh Cut', 'Get a haircut or grooming upgrade that makes you feel sharp.'],
      ['c', 'Signature Scent', 'Find a scent you love and wear it all week.'],
      ['c', 'Tell Your People', 'Tell two friends you are open to being set up.', 2],
      ['r', 'Group Hang', 'Join a group activity with strangers: run club, trivia, climbing, a dance class.'],
      ['r', 'The Opener', 'Start a real conversation, in person, with someone you find interesting.'],
      ['r', 'Send the Text', 'Message the person you have been meaning to ask out or reconnect with.'],
      ['r', '36 Questions, Set One', 'Do the first set of the 36 Questions with someone, friend or date.'],
      ['r', 'Dance Floor', 'Go dancing. Dancing badly counts.'],
      ['r', 'Host Mode', 'Host a small hangout and invite someone you would like to know better.'],
      ['r', 'Thoughtful Openers', 'Send five dating-app messages that mention something specific in their profile.', 5],
      ['e', 'Ask Them Out', 'Ask someone on a date with a specific plan, day and time. Either answer is a win.'],
      ['e', 'Adventure Date', 'Go on a date that involves doing something new together.'],
      ['e', 'Speed Round', 'Go to a speed dating or singles event.'],
      ['e', 'Graceful No', 'Hear a no, say "no worries, have a great night," and mean it. That takes guts.'],
      ['l', 'Three Dates', 'Go on three dates this week.', 3],
      ['l', 'Main Character Night', 'Go out solo, talk to five new people, and leave with a plan to see someone again.']
    ],
    wild: [
      ['c', 'Smile Rep', 'Make friendly eye contact and smile at five people today.'],
      ['c', 'Story Bank', 'Write down three stories from your life you love telling.'],
      ['c', 'Dress Up Day', 'Dress one level nicer than the occasion.'],
      ['c', 'Counter Chat', 'Have a real two-minute conversation with a barista or cashier.'],
      ['c', 'Playlist Gift', 'Make someone a playlist.'],
      ['r', 'Plan the Perfect Date', 'Write out your dream first date, then book one piece of it.'],
      ['c', 'Wingman Hour', 'Introduce two people you know who should meet.']
    ],
    lore: {
      short: 'Attraction', title: 'The Science of Spark', read: 5,
      body: [
        'In 1974, psychologists Donald Dutton and Arthur Aron sent a woman to interview men in Vancouver, some on the swaying Capilano Suspension Bridge and some on a low, sturdy bridge. She gave each man her number. Far more men from the scary bridge called her. Excitement can spill over into attraction, which is why adventurous dates work.',
        'In 1992, Richard Moreland and Scott Beach had women sit in a college lecture 0, 5, 10 or 15 times without talking to anyone. At the end, students rated the women who had come more often as more attractive. Simply being seen again and again makes people like you more, so become a regular somewhere.',
        'In 1997, Arthur Aron and his colleagues published "The Experimental Generation of Interpersonal Closeness." Pairs of strangers took turns answering 36 questions in three sets, each more personal than the last, for about 45 minutes. They ended up feeling far closer than pairs who only made small talk. The secret was escalating, back-and-forth self-disclosure.',
        'The study went viral in 2015 when writer Mandy Len Catron described trying the questions in The New York Times\' Modern Love column, and falling in love.',
        'In 2017, Harvard researchers studied speed dates and found that people who asked more follow-up questions, the ones that build on what the other person just said, were more likely to get second dates.',
        'The playbook: do exciting things, show up where the same people gather, open up a little at a time, and stay curious.'
      ],
      quiz: [
        { q: 'In the 1974 bridge study, who called the interviewer more?', a: ['Men she met on the scary suspension bridge', 'Men she met on the sturdy bridge', 'Both groups equally', 'Nobody called'], c: 0 },
        { q: 'What did the 1992 classroom study show?', a: ['People seen more often were rated more attractive', 'Talking a lot made people less attractive', 'Sitting in front made people more attractive', 'Classrooms kill romance'], c: 0 },
        { q: 'How are the 36 questions arranged?', a: ['Three sets that get more personal', 'Random order', 'All deeply personal from the start', 'Yes-or-no questions'], c: 0 },
        { q: 'In the 2017 speed-dating research, what predicted more second dates?', a: ['Asking more follow-up questions', 'Talking more about yourself', 'Telling more jokes', 'Ending conversations early'], c: 0 },
        { q: 'Put these in order, oldest first.', order: [['1974', 'The suspension bridge study'], ['1992', 'The classroom exposure study'], ['1997', 'The 36 questions are published'], ['2015', 'The Modern Love essay goes viral'], ['2017', 'The follow-up question study']] }
      ]
    }
  },

  /* ---------------------------------------------------------------- WILD */
  {
    id: 'wild', name: 'Week of the Wild', short: 'Wild', icon: '🏔️', stat: 'str',
    tag: 'Trade the ceiling for the sky.',
    font: 'Alfa Slab One', fontSpec: 'Alfa+Slab+One',
    pal: { bg: '#08130D', bg2: '#183424', a: '#F0A83C', b: '#7DBA84', c: '#CFE8D2', ink: '#F4EFE2' },
    ranks: ['Day Tripper', 'Trail Rat', 'Ranger', 'Wayfinder', 'Wild Legend'],
    missions: [
      ['c', 'New Trailhead', 'Hike a trail you have never been on.'],
      ['c', 'Barefoot Minute', 'Stand barefoot on grass, sand or dirt for five minutes.'],
      ['c', 'Star Count', 'Find a spot away from city lights and count the stars you can see.'],
      ['c', 'Leaf Detective', 'Identify five trees or plants with an app like Seek or iNaturalist.', 5],
      ['c', 'Bird Nerd', 'Identify three birds by sight or song. The Merlin app counts.', 3],
      ['c', 'Picnic Protocol', 'Have a real picnic: blanket, real food, no rush.'],
      ['c', 'Follow the Water', 'Find a creek or river and follow it for a while.'],
      ['c', 'Rain Walk', 'Go for a walk in the rain on purpose.'],
      ['c', 'Leave It Better', 'Pick up a bag of trash on a trail or in a park.'],
      ['c', 'Old-School Navigator', 'Find your way somewhere new with a paper map or a compass.'],
      ['r', 'Park Passport', 'Visit three parks you have never been to.', 3],
      ['r', 'Waterfall Chaser', 'Find and visit a waterfall.'],
      ['r', 'Summit Badge', 'Climb to the top of a hill or mountain with a view.'],
      ['r', 'Dawn Patrol', 'Start a hike before 7 am.'],
      ['r', 'Hammock Hour', 'Hang a hammock somewhere beautiful and stay for an hour.'],
      ['r', 'Wild Swim', 'Swim in a lake, river or ocean, where it is safe and allowed.'],
      ['r', 'Campfire Story', 'Sit by a fire and tell a story.'],
      ['e', 'Under Canvas', 'Sleep outside: a tent, a hammock or the backyard all count.'],
      ['e', 'Ten-Mile Day', 'Hike ten miles in a single day.'],
      ['e', 'Big Parks', 'Visit two state or national parks this week.', 2],
      ['e', 'Trail Chef', 'Cook a meal outdoors on a camp stove or fire.'],
      ['l', 'Peak Week', 'Get out on a trail every day for seven days.', 7],
      ['l', 'Backcountry', 'Do an overnight backpacking trip.']
    ],
    wild: [
      ['c', 'Cloud Atlas', 'Name three types of clouds you see today.'],
      ['c', 'Moon Check', 'Find the moon tonight and name its phase.'],
      ['c', 'Sit Spot', 'Sit still outside for 15 minutes and list every sound.'],
      ['c', 'Golden Hour Shot', 'Take one great photo at golden hour.'],
      ['c', 'Trail Mix Lab', 'Make your own trail mix and eat it outside.'],
      ['r', 'Night Hike', 'Take a short, safe walk after dark with a headlamp.'],
      ['c', 'Pocket Treasure', 'Find a cool rock, leaf or feather (only where taking one is allowed).']
    ],
    lore: {
      short: 'National Parks', title: 'America\'s Best Idea', read: 4,
      body: [
        'In 1864, in the middle of the Civil War, President Abraham Lincoln signed the Yosemite Grant, protecting Yosemite Valley and its giant sequoias for public use.',
        'In 1872, President Ulysses S. Grant signed the law creating Yellowstone, the first national park in the world.',
        'Naturalist John Muir walked, climbed and wrote his way across the Sierra Nevada, and in 1892 he helped found the Sierra Club. In 1903 he took President Theodore Roosevelt camping in Yosemite. They slept under the stars and talked about saving wild places.',
        'Roosevelt then used a new law, the Antiquities Act of 1906, to protect places like Devils Tower and the Grand Canyon.',
        'In 1916, President Woodrow Wilson signed the act that created the National Park Service to care for all these places.',
        'Writer Wallace Stegner later called the national parks the best idea America ever had. Today there are more than 60 of them, plus thousands of state parks waiting for your boots.'
      ],
      quiz: [
        { q: 'Which was the world\'s first national park?', a: ['Yellowstone', 'Yosemite', 'Grand Canyon', 'Acadia'], c: 0 },
        { q: 'Who signed the 1864 Yosemite Grant?', a: ['Abraham Lincoln', 'Ulysses S. Grant', 'Theodore Roosevelt', 'Woodrow Wilson'], c: 0 },
        { q: 'Who took Theodore Roosevelt camping in Yosemite in 1903?', a: ['John Muir', 'Ansel Adams', 'Henry David Thoreau', 'Meriwether Lewis'], c: 0 },
        { q: 'What did the 1916 act signed by Woodrow Wilson create?', a: ['The National Park Service', 'Yellowstone', 'The Sierra Club', 'Earth Day'], c: 0 },
        { q: 'Put these in order, oldest first.', order: [['1864', 'The Yosemite Grant'], ['1872', 'Yellowstone becomes a national park'], ['1892', 'The Sierra Club is founded'], ['1903', 'Roosevelt and Muir camp in Yosemite'], ['1916', 'The National Park Service is created']] }
      ]
    }
  },

  /* ---------------------------------------------------------------- SOUND */
  {
    id: 'sound', name: 'Week of Sound', short: 'Sound', icon: '🎧', stat: 'spi',
    tag: 'Find the songs you will still play in ten years.',
    font: 'Monoton', fontSpec: 'Monoton',
    pal: { bg: '#0A0514', bg2: '#22103D', a: '#FF3DCB', b: '#3DF5FF', c: '#FFE45C', ink: '#F8EFFF' },
    ranks: ['Listener', 'Crate Digger', 'Selector', 'Tastemaker', 'Headliner'],
    missions: [
      ['c', 'Front to Back', 'Listen to a classic album in full, in order, with good headphones.'],
      ['c', 'Genre Roulette', 'Spend a day listening only to a genre you know nothing about.'],
      ['c', 'Crate Digger', 'Find a song with fewer than 10,000 plays that you love.'],
      ['c', 'Sample Detective', 'Find and listen to the songs your favorite track sampled.'],
      ['c', 'Birth Year Mix', 'Make a playlist of the biggest hits from the year you were born.'],
      ['c', 'Concert Film', 'Watch a full concert film or live session.'],
      ['c', 'Full Voice', 'Sing an entire song out loud, start to finish. The car counts.'],
      ['c', 'One Melody', 'Learn to play one recognizable melody on any instrument.'],
      ['c', 'Three Moods', 'Make three playlists: morning, late night, main character.', 3],
      ['c', 'Aux Swap', 'Trade three songs with a friend and actually listen to theirs.'],
      ['r', 'Live and Loud', 'See live music: a concert, an open mic or a band at a bar.'],
      ['r', 'Record Store Day', 'Visit a record store and leave with something.'],
      ['r', 'Beat Maker', 'Make a beat in GarageBand, BandLab or any free app.'],
      ['r', 'Karaoke Hero', 'Sing karaoke in public.'],
      ['r', 'Around the World', 'Listen to music from five countries in five languages.', 5],
      ['r', 'Music Doc', 'Watch a documentary about a musician or a music scene.'],
      ['r', 'Open Mic Night', 'Go to an open mic. Getting up there yourself is legendary.'],
      ['e', 'Write a Song', 'Write a full song, verse, chorus, verse, and record a voice memo.'],
      ['e', 'Festival Mode', 'Go to a festival, street fair or day party with live sets.'],
      ['e', 'First Lesson', 'Take a real lesson on an instrument.'],
      ['e', 'Concert Solo', 'Go to a concert alone.'],
      ['l', 'Take the Stage', 'Perform in front of people: an open mic, a karaoke stage or busking.'],
      ['l', 'Three Nights Live', 'See live music on three different nights this week.', 3]
    ],
    wild: [
      ['c', 'Hum Hunt', 'Find a song stuck in your head by humming it into a search.'],
      ['c', 'Solo Dance Break', 'Dance alone to one full song like nobody is watching.'],
      ['c', 'Shuffle Oracle', 'Ask a question, hit shuffle, and take the answer.'],
      ['c', 'Life-Changer', 'Ask someone which song changed their life, and listen to it.'],
      ['c', 'Shower Set', 'Perform a full three-song set in the shower.'],
      ['c', 'Sound Walk', 'Record 30 seconds of your city\'s sounds.'],
      ['r', 'Liner Notes', 'Read everything about an album\'s making while it plays.']
    ],
    lore: {
      short: 'Hip-Hop', title: '1520 Sedgwick Avenue: the birth of hip-hop', read: 4,
      body: [
        'On August 11, 1973, in the rec room of an apartment building at 1520 Sedgwick Avenue in the Bronx, an 18-year-old DJ named Clive Campbell, known as DJ Kool Herc, played a back-to-school party thrown by his sister Cindy.',
        'Herc noticed the dancers went wild during the drum breaks. With two copies of the same record on two turntables, he looped the break again and again. Those dancers became the first b-boys and b-girls.',
        'Others built on it. Afrika Bambaataa founded the Universal Zulu Nation to pull kids away from gangs and toward music and dance. Grand Wizzard Theodore is credited with inventing the scratch, and Grandmaster Flash turned DJing into a precise art.',
        'In 1979, the Sugarhill Gang\'s "Rapper\'s Delight" became one of the first rap singles to hit the Billboard Top 40. In 1982, Grandmaster Flash and the Furious Five released "The Message," proof that rap could tell hard truths about city life.',
        'In 1986, Run-DMC\'s Raising Hell became the first hip-hop album to go platinum and then multi-platinum, and their version of "Walk This Way" with Aerosmith pulled rap onto rock radio.',
        'In 2018, Kendrick Lamar\'s DAMN. won the Pulitzer Prize for Music, the first winner outside classical and jazz. In 2023, hip-hop celebrated its 50th birthday, counted from that party in the Bronx.'
      ],
      quiz: [
        { q: 'Who DJed the 1973 party known as the birth of hip-hop?', a: ['DJ Kool Herc', 'Grandmaster Flash', 'Afrika Bambaataa', 'Dr. Dre'], c: 0 },
        { q: 'In which New York borough was that party?', a: ['The Bronx', 'Brooklyn', 'Queens', 'Manhattan'], c: 0 },
        { q: 'What did Herc loop with two turntables?', a: ['The drum breaks', 'The vocals', 'The intros', 'The choruses'], c: 0 },
        { q: 'What did Kendrick Lamar\'s DAMN. win in 2018?', a: ['The Pulitzer Prize for Music', 'The Nobel Prize', 'An Oscar', 'A Tony Award'], c: 0 },
        { q: 'Put these in order, oldest first.', order: [['1973', 'The party at 1520 Sedgwick Avenue'], ['1979', '"Rapper\'s Delight"'], ['1982', '"The Message"'], ['1986', 'Raising Hell goes platinum'], ['2018', 'DAMN. wins the Pulitzer']] }
      ]
    }
  },

  /* ---------------------------------------------------------------- CITY */
  {
    id: 'city', name: 'Week of the City', short: 'City', icon: '🚇', stat: 'cha',
    tag: 'Be a tourist in your own town.',
    font: 'Anton', fontSpec: 'Anton',
    pal: { bg: '#0A0C11', bg2: '#1A2232', a: '#FFD23F', b: '#FF4F3D', c: '#5AD1FF', ink: '#F3F5F9' },
    ranks: ['Local', 'Explorer', 'Navigator', 'Urbanist', 'City Legend'],
    missions: [
      ['c', 'Tourist Mode', 'Do the top tourist attraction in your city that you have never done.'],
      ['c', 'Transit Rider', 'Take public transit somewhere you would usually drive.'],
      ['c', 'New Neighborhood', 'Spend an hour in a neighborhood you have never walked.'],
      ['c', 'Mural Safari', 'Find and photograph five murals.', 5],
      ['c', 'Rooftop View', 'See your city from the highest point you can reach.'],
      ['c', 'Library Card', 'Visit your public library and get (or use) a card.'],
      ['c', 'Street Name Story', 'Find out the story behind your street\'s or town\'s name.'],
      ['c', 'Free Event', 'Go to a free event: a lecture, a gallery opening, a festival.'],
      ['c', 'Coffee Crawl', 'Try three independent coffee shops.', 3],
      ['c', 'Lunch Like a Local', 'Eat where the workers eat: a diner, deli or taqueria.'],
      ['c', 'Hidden Door', 'Find a speakeasy, a secret garden or an unmarked spot.'],
      ['r', 'Museum Day', 'Visit a museum you have never been to.'],
      ['r', 'Walking Tour', 'Take a guided walking tour. Free tours count.'],
      ['r', 'Night Shift', 'Explore after 10 pm: a night market, a late diner, the skyline.'],
      ['r', 'Town Hall', 'Attend a public meeting or a community event.'],
      ['r', 'City Wakes Up', 'Be out at 6 am and watch the city start its day.'],
      ['r', 'Give Back Local', 'Volunteer at a community garden, food bank or cleanup.'],
      ['r', 'Market Morning', 'Shop a farmers market or flea market.'],
      ['e', 'End of the Line', 'Ride a train or bus line to its last stop and explore.'],
      ['e', 'Day Trip', 'Visit a nearby town you have never been to.'],
      ['e', 'Hotel Tourist', 'Spend a night in a different neighborhood or a nearby town.'],
      ['l', 'Five Neighborhoods', 'Visit five different neighborhoods in a single day.', 5],
      ['l', 'Edge to Edge', 'Walk or bike from one edge of your city to the other.']
    ],
    wild: [
      ['c', 'Sky Elevator', 'Ride the tallest elevator you can find.'],
      ['c', 'Busker Bonus', 'Tip a street performer and watch their whole set.'],
      ['c', 'Bench Plaque', 'Find a memorial bench and read its plaque.'],
      ['c', 'Postcard Home', 'Send someone a postcard of your own city.'],
      ['c', 'Wrong Turn', 'Take a turn you never take and see where it goes.'],
      ['r', 'Local Legend', 'Ask a longtime local about the city\'s best-kept secret, then go.'],
      ['c', 'Window Seat', 'Ride a full loop of a bus route just to look out the window.']
    ],
    lore: {
      short: 'Subways', title: 'Underground: the story of the subway', read: 4,
      body: [
        'On January 10, 1863, London opened the Metropolitan Railway, the world\'s first underground railway. Steam locomotives pulled gas-lit wooden carriages through shallow tunnels between Paddington and Farringdon.',
        'Steam underground meant smoke, so engineers kept digging. In 1890, the City and South London Railway opened as the first deep-level "tube" line with electric trains.',
        'Then the idea spread. Budapest opened continental Europe\'s first underground line in 1896. Boston\'s Tremont Street Subway opened in 1897, the first in the United States. Paris opened its Métro in 1900, with Art Nouveau entrances that still stand.',
        'New York\'s subway opened on October 27, 1904, and grew into one of the largest systems on Earth, running 24 hours a day.',
        'Tokyo\'s Ginza Line opened in 1927 as Asia\'s first subway. Moscow\'s metro, opened in 1935, built stations like palaces, with chandeliers, marble and mosaics.',
        'Next time you ride, remember: you are moving through a 160-year-old idea that made modern cities possible.'
      ],
      quiz: [
        { q: 'Which city opened the world\'s first underground railway in 1863?', a: ['London', 'Paris', 'New York', 'Budapest'], c: 0 },
        { q: 'What pulled the very first underground trains?', a: ['Steam locomotives', 'Electric motors', 'Horses', 'Cable winches'], c: 0 },
        { q: 'Boston\'s Tremont Street Subway (1897) was the first subway in...', a: ['The United States', 'The world', 'Canada', 'South America'], c: 0 },
        { q: 'Which city\'s metro is famous for palace-like stations with chandeliers?', a: ['Moscow', 'Rome', 'Chicago', 'Sydney'], c: 0 },
        { q: 'Put these in order, oldest first.', order: [['1863', 'London\'s Metropolitan Railway'], ['1896', 'Budapest\'s first line'], ['1897', 'Boston\'s Tremont Street Subway'], ['1904', 'The New York City subway'], ['1927', 'Tokyo\'s Ginza Line']] }
      ]
    }
  }
];
