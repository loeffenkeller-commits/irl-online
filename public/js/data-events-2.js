/* IRL Online: weekly events, part two, and the Heart path (habits for finding a relationship). */
'use strict';

DATA.events.push(
  /* ---------------------------------------------------------------- CANVAS */
  {
    id: 'canvas', name: 'Week of Canvas', short: 'Canvas', icon: '🎨', stat: 'spi',
    tag: 'Make something nobody asked for. That is the point.',
    font: 'Rubik Wet Paint', fontSpec: 'Rubik+Wet+Paint',
    pal: { bg: '#0E0B15', bg2: '#251B3B', a: '#FF6B4A', b: '#4AC7FF', c: '#FFD93D', ink: '#FFF8EE' },
    ranks: ['Doodler', 'Sketcher', 'Artisan', 'Virtuoso', 'Old Master'],
    missions: [
      ['c', 'Blind Contour', 'Draw a friend\'s face without looking at the paper.'],
      ['c', 'Slow Look', 'Stand in front of one artwork for ten full minutes.'],
      ['c', 'Happy Accident', 'Paint with a technique you have never tried: watercolor, pour, splatter.'],
      ['c', 'Color Thief', 'Steal a color palette from nature and use it in something you make.'],
      ['c', 'Photo Essay', 'Tell a story in exactly five photos.'],
      ['c', 'Copy a Master', 'Recreate a famous painting with whatever you have at home.'],
      ['c', 'Sidewalk Gallery', 'Make chalk art outside for strangers to find.'],
      ['c', 'Zine Maker', 'Fold and fill an eight-page mini zine.'],
      ['c', 'Self-Portrait', 'Make a self-portrait in any medium.'],
      ['c', 'Gallery Night', 'Go to a gallery opening, an art walk or a museum.'],
      ['r', 'Sketchbook Seven', 'Draw something every day for seven days. Stick figures count.', 7],
      ['r', 'Mural Hunter', 'Find five murals and learn who painted one of them.'],
      ['r', 'Hands in Clay', 'Take a pottery or ceramics class.'],
      ['r', 'Cardboard Kingdom', 'Build a sculpture from cardboard or recycled stuff.'],
      ['r', 'Paint Night', 'Go to a paint-and-sip or a drop-in art class.'],
      ['r', 'Design for Real', 'Design a poster, logo or shirt and get it printed.'],
      ['r', 'Collab Canvas', 'Make one piece of art together with another person.'],
      ['e', 'Gift a Masterpiece', 'Make art for someone and give it to them framed.'],
      ['e', 'Learn a Craft', 'Learn the basics of calligraphy, embroidery, linocut or hand lettering.'],
      ['e', 'Show Your Work', 'Put your art where people see it: post it, pin it up, enter a local show.'],
      ['e', 'Go Big', 'Paint something huge: a big canvas, a door, a wall you have permission for.'],
      ['l', 'Open Studio', 'Finish seven pieces this week.', 7],
      ['l', 'First Sale', 'Sell or trade a piece of your art to a stranger.']
    ],
    wild: [
      ['c', 'One Line', 'Draw something without lifting the pen.'],
      ['c', 'Napkin Art', 'Doodle on today\'s receipt or napkin.'],
      ['c', 'Color of the Day', 'Wear, eat and photograph one color today.'],
      ['c', 'Curator', 'Rearrange your wall art like a museum curator.'],
      ['c', 'Five-Minute Portrait', 'Draw someone in five minutes.'],
      ['r', 'Shadow Art', 'Trace shadows on paper and turn them into creatures.'],
      ['c', 'Found Poem', 'Make a poem from words cut out of a magazine.']
    ],
    lore: {
      short: 'Van Gogh', title: 'Starry Night: the life of Vincent van Gogh', read: 4,
      body: [
        'Vincent van Gogh was born in the Netherlands in 1853. He tried being an art dealer, a teacher and a preacher before deciding, at 27, to become an artist. He was almost entirely self-taught.',
        'In 1886 he moved to Paris to live with his brother Theo, an art dealer who supported him for years. There he met the Impressionists, and his palette jumped from dark browns to bright color.',
        'In 1888 he moved to Arles, in the south of France, chasing the light. He painted his famous Sunflowers there and invited the painter Paul Gauguin to join him. The partnership ended badly after a mental health crisis.',
        'In 1889 he checked himself into an asylum in Saint-Rémy-de-Provence. From his window there he painted The Starry Night, along with about 150 other paintings in one year.',
        'He made about 860 oil paintings, most of them in the last two years of his life, and he was still little known when he died in 1890, at 37.',
        'His sister-in-law, Jo van Gogh-Bonger, spent decades showing his work and publishing his letters to Theo, which turned him into one of the most loved artists in history. The Van Gogh Museum opened in Amsterdam in 1973.'
      ],
      quiz: [
        { q: 'In which country was Van Gogh born?', a: ['The Netherlands', 'France', 'Belgium', 'Germany'], c: 0 },
        { q: 'Where did he paint The Starry Night?', a: ['At an asylum in Saint-Rémy', 'In a Paris apartment', 'In an Amsterdam studio', 'In a London gallery'], c: 0 },
        { q: 'Who championed his work after he died?', a: ['Jo van Gogh-Bonger, his sister-in-law', 'Paul Gauguin', 'Claude Monet', 'Pablo Picasso'], c: 0 },
        { q: 'About how many oil paintings did he make?', a: ['About 860', 'About 50', 'About 12', 'About 5,000'], c: 0 },
        { q: 'Put these in order, oldest first.', order: [['1853', 'Born in the Netherlands'], ['1886', 'Moves to Paris'], ['1888', 'Moves to Arles'], ['1889', 'Paints The Starry Night'], ['1973', 'The Van Gogh Museum opens']] }
      ]
    }
  },

  /* ---------------------------------------------------------------- PLAY */
  {
    id: 'play', name: 'Week of Play', short: 'Play', icon: '🕹️', stat: 'spi',
    tag: 'Remember fun? It remembers you.',
    font: 'Press Start 2P', fontSpec: 'Press+Start+2P',
    pal: { bg: '#0A0A1C', bg2: '#1A1A48', a: '#FF4D4D', b: '#FFD200', c: '#3BC1FF', ink: '#FFFFFF' },
    ranks: ['Player One', 'Challenger', 'Speedrunner', 'Boss Slayer', 'Hall of Famer'],
    missions: [
      ['c', 'Game Night', 'Host or join a board game night.'],
      ['c', 'Retro Run', 'Beat the first world of a game older than you.'],
      ['c', 'High Score', 'Go to an arcade and set a high score on something.'],
      ['c', 'New Rules', 'Learn a board or card game you have never played.'],
      ['c', 'Beat Your Time', 'Time yourself clearing a level, then beat that time.'],
      ['c', 'Puzzle Piece', 'Finish a jigsaw puzzle.'],
      ['c', 'Kid Again', 'Play on a swing set, a trampoline or a playground.'],
      ['c', 'Card Shark', 'Learn poker, spades or another card game properly.'],
      ['c', 'Mini Golf Major', 'Play a round of mini golf.'],
      ['c', 'Party Game', 'Play a party game with four or more people.'],
      ['r', 'Tabletop Quest', 'Play a tabletop RPG session. D&D counts.'],
      ['r', 'Bowling Night', 'Go bowling and try to break 100.'],
      ['r', 'Escape Artist', 'Beat an escape room.'],
      ['r', 'Enter a Tournament', 'Enter any tournament: game store night, chess club, trivia.'],
      ['r', 'Adrenaline Game', 'Laser tag, paintball, go-karts or axe throwing.'],
      ['r', 'Chess Climber', 'Play five chess games, online or in a park.', 5],
      ['r', 'Indie Darling', 'Play an award-winning indie game start to finish.'],
      ['e', 'Make a Game', 'Design a simple card game, board game or Scratch game and play it.'],
      ['e', 'Completionist', 'Hit 100% on a game you love, or on one world of it.'],
      ['e', 'Trivia Podium', 'Win a trivia night or finish in the top three.'],
      ['e', 'Game Jam', 'Make a playable game in a weekend.'],
      ['l', 'Gauntlet Week', 'Play a different kind of game every day for seven days.', 7],
      ['l', 'Host the Cup', 'Run a tournament for friends with brackets and a real trophy.']
    ],
    wild: [
      ['c', 'Best of Five', 'Win a best-of-five rock paper scissors match.'],
      ['c', 'Paper Pilot', 'Fold a paper plane that flies ten meters.'],
      ['c', 'Couch Co-op', 'Play a two-player game with someone in the same room.'],
      ['c', 'Juggle Try', 'Learn to juggle three things for five catches.'],
      ['c', 'Daily Puzzle', 'Solve today\'s crossword, sudoku or word game with no hints.'],
      ['r', 'Backyard Battle', 'Have a water balloon, snowball or foam dart fight.'],
      ['c', 'House Rules', 'Invent a house rule for a game and play with it.']
    ],
    lore: {
      short: 'Nintendo', title: 'From Playing Cards to Mario', read: 4,
      body: [
        'In 1889, Fusajiro Yamauchi founded Nintendo in Kyoto, Japan, to make hanafuda, colorful "flower card" playing cards.',
        'For decades it stayed a card company. In the 1960s it tried everything else, from instant rice to a taxi service, looking for its next life.',
        'The answer came from a maintenance engineer named Gunpei Yokoi. In 1966 he built a stretchy toy arm, the Ultra Hand, that sold over a million units and pulled Nintendo into toys. Later he spotted a bored commuter playing with a calculator on a train, and that sparked the Game & Watch handhelds of 1980.',
        'In 1981, a young artist named Shigeru Miyamoto designed Donkey Kong. Its hero was a carpenter called Jumpman. Jumpman became Mario.',
        'The Family Computer, or Famicom, launched in Japan in 1983 and arrived in America in 1985 as the Nintendo Entertainment System, reviving a home video game market that had crashed.',
        'Then came the Game Boy in 1989, with Tetris in the box, and the Wii in 2006, which got grandparents swinging virtual tennis rackets. Not bad for a card company.'
      ],
      quiz: [
        { q: 'What did Nintendo make when it was founded in 1889?', a: ['Playing cards', 'Wooden toys', 'Rice cookers', 'Bicycles'], c: 0 },
        { q: 'What was Mario called in Donkey Kong (1981)?', a: ['Jumpman', 'Mr. Video', 'Carpenter Joe', 'Luigi'], c: 0 },
        { q: 'What gave Gunpei Yokoi the idea for Game & Watch?', a: ['A commuter playing with a calculator on a train', 'A broken arcade machine', 'His son\'s homework', 'A wristwatch ad'], c: 0 },
        { q: 'In America, the Famicom was released as the...', a: ['Nintendo Entertainment System', 'Super Nintendo', 'Game Boy', 'Virtual Boy'], c: 0 },
        { q: 'Put these in order, oldest first.', order: [['1889', 'Nintendo is founded'], ['1966', 'The Ultra Hand'], ['1981', 'Donkey Kong'], ['1989', 'The Game Boy'], ['2006', 'The Wii']] }
      ]
    }
  },

  /* ---------------------------------------------------------------- COSMOS */
  {
    id: 'cosmos', name: 'Week of the Cosmos', short: 'Cosmos', icon: '🪐', stat: 'int',
    tag: 'Look up. It is the biggest show there is, and it is free.',
    font: 'Michroma', fontSpec: 'Michroma',
    pal: { bg: '#04050F', bg2: '#141A4A', a: '#B9A6FF', b: '#5EF0FF', c: '#FFB86B', ink: '#EEF0FF' },
    ranks: ['Stargazer', 'Navigator', 'Astronaut', 'Commander', 'Cosmic'],
    missions: [
      ['c', 'Planet Spotting', 'Find a planet in the night sky. Apps like Stellarium help.'],
      ['c', 'Moon Diary', 'Sketch or photograph the moon on three different nights.', 3],
      ['c', 'Space Station Flyover', 'Watch the International Space Station pass overhead (NASA\'s Spot the Station).'],
      ['c', 'Constellation Hunter', 'Find three constellations without help.', 3],
      ['c', 'Launch Watch', 'Watch a rocket launch live. A stream counts.'],
      ['c', 'Space Doc', 'Watch a full space documentary.'],
      ['c', 'Pocket Solar System', 'Make a scale model of the solar system with fruit or paper.'],
      ['c', 'Astronaut Snack', 'Try freeze-dried astronaut food.'],
      ['c', 'Picture of the Day', 'Read NASA\'s Astronomy Picture of the Day and learn what you are looking at.'],
      ['c', 'Myth of the Sky', 'Learn the myth behind a constellation and tell it to someone.'],
      ['r', 'Planetarium', 'Visit a planetarium.'],
      ['r', 'Telescope Night', 'Look through a real telescope. Astronomy clubs host free public nights.'],
      ['r', 'Meteor Watch', 'Watch for meteors for 30 minutes and count them.'],
      ['r', 'Star Trails', 'Take a long-exposure photo of the night sky.'],
      ['r', 'Rocket Science', 'Build and launch a model rocket or a water-bottle rocket.'],
      ['r', 'Sci-Fi Escape', 'Read half of a science fiction novel or a popular astronomy book.'],
      ['e', 'Star Party', 'Host a stargazing night for friends, with blankets and snacks.'],
      ['e', 'Space Center', 'Visit a space center, observatory or air and space museum.'],
      ['e', 'Dark Sky Trip', 'Drive somewhere dark enough to see the Milky Way.'],
      ['l', 'Launch Pilgrimage', 'See a real rocket launch in person.'],
      ['l', 'Seven Skies', 'Go outside and study the sky every night for seven nights.', 7]
    ],
    wild: [
      ['c', 'Moon Phase', 'Name tonight\'s moon phase.'],
      ['c', 'Galaxy Dessert', 'Make a galaxy-colored dessert.'],
      ['c', 'Where Is Voyager?', 'Look up how far Voyager 1 is from Earth right now.'],
      ['c', 'Planet Weight', 'Look up what you would weigh on Mars and on Jupiter.'],
      ['c', 'Sky App', 'Point a star map app at the sky and name three things.'],
      ['r', 'Sunrise on Mars', 'Find real photos of a sunrise on Mars and show someone.'],
      ['c', 'Wish on It', 'Find the first star tonight and make a wish.']
    ],
    lore: {
      short: 'Apollo 11', title: 'Tranquility Base: the Apollo 11 story', read: 4,
      body: [
        'On October 4, 1957, the Soviet Union launched Sputnik 1, the first artificial satellite. On April 12, 1961, Yuri Gagarin became the first human in space.',
        'On September 12, 1962, at Rice University, President John F. Kennedy told the country it would go to the Moon, not because it was easy, but because it was hard.',
        'Apollo 11 launched on July 16, 1969, on a Saturn V rocket with Neil Armstrong, Buzz Aldrin and Michael Collins.',
        'During the landing, the guidance computer flashed "1202" alarms because it was overloaded. Engineers on the ground judged it was safe to keep going. Armstrong then took manual control to fly past a field of boulders and set down with very little fuel left.',
        'On July 20, 1969, the lunar module Eagle landed in the Sea of Tranquility. Armstrong stepped out and called it one small step for man, one giant leap for mankind. Collins orbited alone above them in the command module Columbia.',
        'They splashed down safely in the Pacific on July 24. Only twelve people have ever walked on the Moon, all between 1969 and 1972.'
      ],
      quiz: [
        { q: 'What was the first artificial satellite?', a: ['Sputnik 1', 'Explorer 1', 'Vostok 1', 'Hubble'], c: 0 },
        { q: 'Who was the first human in space?', a: ['Yuri Gagarin', 'Neil Armstrong', 'Alan Shepard', 'John Glenn'], c: 0 },
        { q: 'What was Apollo 11\'s lunar module called?', a: ['Eagle', 'Columbia', 'Falcon', 'Odyssey'], c: 0 },
        { q: 'Which astronaut stayed in orbit while the others walked on the Moon?', a: ['Michael Collins', 'Buzz Aldrin', 'Jim Lovell', 'John Young'], c: 0 },
        { q: 'Put these in order, oldest first.', order: [['1957', 'Sputnik 1'], ['1961', 'Gagarin reaches space'], ['1962', 'Kennedy\'s Moon speech at Rice'], ['1969', 'Apollo 11 lands'], ['1972', 'The last Moon walk']] }
      ]
    }
  },

  /* ---------------------------------------------------------------- WATER */
  {
    id: 'water', name: 'Week of Water', short: 'Water', icon: '🌊', stat: 'str',
    tag: 'Most of the planet is water. Go say hello.',
    font: 'Syne', fontSpec: 'Syne:wght@800',
    pal: { bg: '#021019', bg2: '#073248', a: '#2EE6C9', b: '#4EA8FF', c: '#FFE29A', ink: '#E8FBFF' },
    ranks: ['Splasher', 'Swimmer', 'Diver', 'Navigator', 'Leviathan'],
    missions: [
      ['c', 'Swim Session', 'Go for a swim anywhere.'],
      ['c', 'Shoreline Stroll', 'Walk along a beach, lake or river at golden hour.'],
      ['c', 'Ocean Doc', 'Watch an ocean documentary.'],
      ['c', 'Water Sommelier', 'Taste-test four waters (tap, spring, sparkling, mineral) and rank them.'],
      ['c', 'Creature Spotter', 'Identify three fish or water creatures in the wild or at a market.', 3],
      ['c', 'Rain Listener', 'Listen to rain, real or recorded, for 15 minutes doing nothing else.'],
      ['c', 'Cold Finish', 'End a shower with 30 seconds of cold water.'],
      ['c', 'Sushi Scholar', 'Learn the names of five fish at a sushi counter.'],
      ['c', 'Shore Cleanup', 'Pick up trash at a beach, lake or river.'],
      ['r', 'Aquarium Visit', 'Visit an aquarium and find your favorite creature.'],
      ['r', 'Paddle Out', 'Kayak, canoe or paddleboard.'],
      ['r', 'Boat Day', 'Ride a ferry, a water taxi or any boat.'],
      ['r', 'Lake Day', 'Spend a whole afternoon at a lake.'],
      ['r', 'New Stroke', 'Learn a new swimming stroke or fix your freestyle.'],
      ['r', 'Snorkel', 'Snorkel anywhere with something to see.'],
      ['r', 'Hot Springs', 'Visit a hot spring, sauna or spa pool.'],
      ['e', 'Surf Lesson', 'Take a surf lesson.'],
      ['e', 'Try Scuba', 'Try a discover-scuba or pool dive session.'],
      ['e', 'Open Water', 'Swim in open water with a buddy.'],
      ['e', 'Waterfall Swim', 'Swim beneath a waterfall where it is safe.'],
      ['l', 'Sea Night', 'Spend a night by the water: beach camping or a waterfront stay.'],
      ['l', 'Certified', 'Start a scuba, lifeguard or sailing certification.']
    ],
    wild: [
      ['c', 'Skip Stones', 'Skip a stone four times.'],
      ['c', 'Puddle Jump', 'Jump in a puddle on purpose.'],
      ['c', 'Back Float', 'Float on your back for one full minute.'],
      ['c', 'Paper Boat', 'Fold a paper boat and sail it.'],
      ['c', 'Water First', 'Drink a glass of water before every meal today.'],
      ['r', 'Tide Check', 'Look up today\'s tide or river level and why it changes.'],
      ['c', 'Ocean Sounds', 'Fall asleep to ocean sounds.']
    ],
    lore: {
      short: 'The Deep', title: 'Challenger Deep: the race to the bottom', read: 4,
      body: [
        'The deepest known point on Earth is the Challenger Deep, in the Mariana Trench in the western Pacific, nearly 11 kilometers down. Drop Mount Everest in and its peak would still be about two kilometers underwater. The pressure there is more than a thousand times what you feel at the surface.',
        'It is named after HMS Challenger, a British ship whose 1872 to 1876 voyage practically invented the science of oceanography.',
        'On January 23, 1960, Swiss engineer Jacques Piccard and US Navy Lieutenant Don Walsh rode the bathyscaphe Trieste to the bottom. A window cracked on the way down. They spent about 20 minutes on the seafloor, in a cloud of silt they had stirred up.',
        'Nobody went back for 52 years. On March 26, 2012, filmmaker James Cameron made the first solo dive to the bottom in his sub, Deepsea Challenger.',
        'In 2019, explorer Victor Vescovo reached the deepest point of all five oceans in his submersible, Limiting Factor.',
        'In 2020, Kathy Sullivan, the first American woman to walk in space, dove to the Challenger Deep, making her the first person to do both.'
      ],
      quiz: [
        { q: 'The Challenger Deep lies in which trench?', a: ['The Mariana Trench', 'The Puerto Rico Trench', 'The Java Trench', 'The Tonga Trench'], c: 0 },
        { q: 'Who first reached the bottom in 1960?', a: ['Jacques Piccard and Don Walsh', 'Jacques Cousteau', 'James Cameron', 'Robert Ballard'], c: 0 },
        { q: 'What was their vessel called?', a: ['Trieste', 'Alvin', 'Nautilus', 'Calypso'], c: 0 },
        { q: 'Kathy Sullivan was the first person to...', a: ['Walk in space and reach the Challenger Deep', 'Swim across the Pacific', 'Sail alone around the world', 'Dive to the Titanic'], c: 0 },
        { q: 'Put these in order, oldest first.', order: [['1872', 'HMS Challenger sets sail'], ['1960', 'Trieste reaches the bottom'], ['2012', 'James Cameron\'s solo dive'], ['2019', 'Vescovo dives all five oceans'], ['2020', 'Kathy Sullivan\'s dive']] }
      ]
    }
  },

  /* ---------------------------------------------------------------- GOOD */
  {
    id: 'good', name: 'Week of Good', short: 'Good', icon: '🌻', stat: 'cha',
    tag: 'Leave every place a little better than you found it.',
    font: 'Grandstander', fontSpec: 'Grandstander:wght@800',
    pal: { bg: '#120F05', bg2: '#2E2808', a: '#FFCE3A', b: '#FF7E5F', c: '#9BE08F', ink: '#FFFBEA' },
    ranks: ['Neighbor', 'Helper', 'Good Samaritan', 'Pillar', 'Hero of the Block'],
    missions: [
      ['c', 'Pay It Forward', 'Pay for the order of the person behind you.'],
      ['c', 'Old Thank-You', 'Handwrite a thank-you to someone who helped you years ago.'],
      ['c', 'Big Tipper', 'Leave a generous tip with a kind note.'],
      ['c', 'Hello, Neighbor', 'Introduce yourself to a neighbor you have never met.'],
      ['c', 'Declutter and Donate', 'Donate a bag of clothes or things you do not use.'],
      ['c', 'Hype Someone', 'Publicly celebrate someone else\'s win.'],
      ['c', 'Five-Star Review', 'Write a glowing review for a small business you love.'],
      ['c', 'Pass It Down', 'Give someone the advice you wish you had gotten at their age.'],
      ['c', 'Story Time', 'Call an older relative and ask them for a story.'],
      ['c', 'Shelter Visit', 'Visit an animal shelter and walk or play with a dog.'],
      ['r', 'Volunteer Shift', 'Volunteer for a few hours: food bank, shelter, cleanup.'],
      ['r', 'Secret Agent', 'Do something kind for someone who will never know it was you.'],
      ['r', 'Care Package', 'Put together a care package for someone going through it.'],
      ['r', 'Skill Donation', 'Use a skill for free for someone who needs it: fix, teach, design.'],
      ['r', 'Lifeblood', 'Donate blood, if you are able to.'],
      ['r', 'Bake and Give', 'Bake something and give all of it away.'],
      ['r', 'Block Cleanup', 'Clean up a block, a park or a beach.'],
      ['e', 'Organizer', 'Organize a group good deed: a cleanup, a drive or a fundraiser.'],
      ['e', 'Kindness Day', 'Do five acts of kindness in a single day.', 5],
      ['e', 'Elder Hour', 'Spend real time with an older person, at a care home or in your family.'],
      ['e', 'Registry Hero', 'Join a bone marrow or organ donor registry, if you are eligible.'],
      ['l', 'Kindness Marathon', 'Do one meaningful kind act every day for seven days.', 7],
      ['l', 'Lifesaver', 'Get certified in CPR or first aid.']
    ],
    wild: [
      ['c', 'Door Holder', 'Hold the door for everyone today.'],
      ['c', 'Compliment Chain', 'Give three sincere compliments today.'],
      ['c', 'Plant Something', 'Plant a tree, a flower or an herb.'],
      ['c', 'Sticky Note', 'Leave an encouraging note somewhere public.'],
      ['r', 'Really Listen', 'Ask someone how they are really doing, and listen for ten minutes.'],
      ['c', 'Extra Can', 'Buy an extra item for a food donation bin.'],
      ['c', 'Thank the Unthanked', 'Thank a worker most people walk past.']
    ],
    lore: {
      short: 'Mister Rogers', title: 'Won\'t You Be My Neighbor', read: 4,
      body: [
        'Fred Rogers was an ordained Presbyterian minister, ordained in 1963, who believed television could be used to help children instead of just selling them things.',
        'Mister Rogers\' Neighborhood premiered nationally in 1968. Every episode he walked in, changed into a cardigan and sneakers, and talked to kids about real feelings. Many of those sweaters were knitted by his mother.',
        'In 1969, Congress was about to cut funding for public television. Rogers testified before Senator John Pastore, who had never heard of him. In about six minutes of calm talk about children\'s feelings, he won Pastore over, and the $20 million survived.',
        'He swam laps nearly every morning and liked that he weighed exactly 143 pounds: in his code, 143 meant "I love you," counting the letters in each word.',
        'The show ran until 2001, with close to 900 episodes. He received the Presidential Medal of Freedom in 2002 and died in 2003.',
        'His mother\'s advice for scary times still travels everywhere: look for the helpers. This week, be one.'
      ],
      quiz: [
        { q: 'What did Mister Rogers change into at the start of every episode?', a: ['A cardigan and sneakers', 'A suit and tie', 'A bathrobe and slippers', 'A lab coat'], c: 0 },
        { q: 'In 1969 he testified in Congress to save funding for...', a: ['Public television', 'Public schools', 'Libraries', 'National parks'], c: 0 },
        { q: 'What did 143 mean in his code?', a: ['I love you', 'Thank you', 'Be kind', 'Good night'], c: 0 },
        { q: 'Who knitted many of his famous sweaters?', a: ['His mother', 'His wife', 'A TV costume team', 'His neighbors'], c: 0 },
        { q: 'Put these in order, oldest first.', order: [['1963', 'Ordained as a minister'], ['1968', 'The show premieres nationally'], ['1969', 'The Senate testimony'], ['2001', 'The final episode'], ['2002', 'Presidential Medal of Freedom']] }
      ]
    }
  },

  /* ---------------------------------------------------------------- INK */
  {
    id: 'ink', name: 'Week of Ink', short: 'Ink', icon: '📜', stat: 'int',
    tag: 'Every book is a portal you can carry.',
    font: 'Cormorant Garamond', fontSpec: 'Cormorant+Garamond:ital,wght@1,700',
    pal: { bg: '#120D09', bg2: '#2E2015', a: '#E7C27D', b: '#C0603E', c: '#F4E4C1', ink: '#FBF3E4' },
    ranks: ['Reader', 'Bookworm', 'Scholar', 'Librarian', 'Sage'],
    missions: [
      ['c', 'Bookstore Wander', 'Visit an independent bookstore and buy something unexpected.'],
      ['c', 'Library Haul', 'Check out three books from the library.'],
      ['c', 'Poetry Out Loud', 'Read a poem out loud, slowly, twice.'],
      ['c', 'First Chapter', 'Read the first chapter of a classic you always meant to read.'],
      ['c', 'Audiobook Walk', 'Listen to an audiobook on a long walk.'],
      ['c', 'Margin Notes', 'Write in the margins of a book you own.'],
      ['c', 'Word Collector', 'Learn seven new words and use one in conversation.'],
      ['c', 'Read Aloud', 'Read to a kid, a friend or a pet.'],
      ['c', 'Short Stories', 'Read three short stories.', 3],
      ['c', 'Little Free Library', 'Leave a book in a Little Free Library and take one.'],
      ['r', 'Cover to Cover', 'Finish a whole book this week.'],
      ['r', 'Book Club', 'Go to a book club, or start one with a friend.'],
      ['r', 'Author Event', 'Attend an author talk, a reading or a poetry slam.'],
      ['r', 'Language Streak', 'Do language lessons on seven days.', 7],
      ['r', 'Short Story Writer', 'Write a 1,000-word short story.'],
      ['r', 'Deep Dive', 'Read three long articles on one topic and explain it to someone.'],
      ['r', 'Library Secrets', 'Use your library for something unusual: museum passes, tools, e-books.'],
      ['e', 'The Big One', 'Finish a book over 400 pages, or one you abandoned.'],
      ['e', 'Publish', 'Write something and publish it: a blog post, an essay, a review.'],
      ['e', 'Course Complete', 'Finish a module of a free online course.'],
      ['l', 'Three Books', 'Finish three books this week.', 3],
      ['l', 'Teach a Class', 'Teach something you learned to a group.']
    ],
    wild: [
      ['c', 'Opening Lines', 'Read the first page of five random books.'],
      ['c', 'Quote Keeper', 'Write down one sentence that stopped you.'],
      ['c', 'Dictionary Dive', 'Open a dictionary to a random page and learn a word.'],
      ['c', 'Pen Pal', 'Write a letter by hand to anyone.'],
      ['r', 'Banned Book', 'Read a few chapters of a book that was once banned.'],
      ['c', 'Reading Nook', 'Build a cozy reading corner.'],
      ['c', 'Recommend One', 'Recommend a book to someone, with a reason.']
    ],
    lore: {
      short: 'Printing', title: 'The Press That Changed Everything', read: 4,
      body: [
        'Long before Europe, China was printing with carved wooden blocks. The Diamond Sutra, printed in 868, is the oldest known printed book with a date on it.',
        'Around 1040, a Chinese craftsman named Bi Sheng invented movable type made of baked clay: individual characters that could be arranged, printed and reused.',
        'In 1377, Korean Buddhist monks printed the Jikji with movable metal type. It is the oldest surviving book printed that way.',
        'Around 1440, in Mainz, Germany, Johannes Gutenberg combined metal movable type, an oil-based ink and a screw press adapted from the ones used for wine and paper.',
        'His Bible, finished around 1455, was printed in about 180 copies. Forty-nine are known to survive. Gutenberg himself lost his workshop to his investor, Johann Fust, in a lawsuit.',
        'By 1500, presses across Europe had produced more than twenty million volumes. Ideas could now travel faster than any king could stop them.'
      ],
      quiz: [
        { q: 'What is the oldest known dated printed book?', a: ['The Diamond Sutra', 'The Gutenberg Bible', 'The Jikji', 'The Book of Kells'], c: 0 },
        { q: 'Bi Sheng\'s movable type (around 1040) was made of...', a: ['Baked clay', 'Wood', 'Metal', 'Stone'], c: 0 },
        { q: 'Gutenberg adapted his press from presses used for...', a: ['Wine and paper', 'Weaving cloth', 'Minting coins', 'Grinding grain'], c: 0 },
        { q: 'About how many Gutenberg Bibles survive?', a: ['49', '2', '500', '1,200'], c: 0 },
        { q: 'Put these in order, oldest first.', order: [['868', 'The Diamond Sutra'], ['~1040', 'Bi Sheng\'s clay movable type'], ['1377', 'The Jikji'], ['~1440', 'Gutenberg\'s press'], ['~1455', 'The Gutenberg Bible']] }
      ]
    }
  },

  /* ---------------------------------------------------------------- DISCOVERY */
  {
    id: 'lab', name: 'Week of Discovery', short: 'Discovery', icon: '🔬', stat: 'int',
    tag: 'Ask a question nobody around you can answer. Then answer it.',
    font: 'Instrument Serif', fontSpec: 'Instrument+Serif:ital@0;1',
    pal: { bg: '#060D12', bg2: '#0F2A3A', a: '#7DF9C1', b: '#FF9F43', c: '#C9B6FF', ink: '#ECF8FF' },
    ranks: ['Curious', 'Experimenter', 'Scientist', 'Researcher', 'Laureate'],
    missions: [
      ['c', 'Kitchen Chemistry', 'Do a kitchen experiment: a red-cabbage pH indicator, invisible ink or a baking-soda volcano.'],
      ['c', 'Tiny World', 'Look at something under a microscope. A phone clip-on lens counts.'],
      ['c', 'Citizen Scientist', 'Contribute to a real project on Zooniverse or iNaturalist.'],
      ['c', 'Myth Buster', 'Test a life hack or a myth and report the results.'],
      ['c', 'Lab Notebook', 'Run a mini experiment on yourself (caffeine, sleep, mood) and log it.'],
      ['c', 'Paper Reader', 'Read the abstract and conclusion of a real scientific paper.'],
      ['c', 'Why Chain', 'Ask "why" five times about something ordinary until you reach the edge of what you know.'],
      ['c', 'Sky Forecaster', 'Predict tomorrow\'s weather from the sky, then check.'],
      ['c', 'Science Pod', 'Listen to a full science podcast episode.'],
      ['r', 'Science Museum', 'Visit a science museum or center.'],
      ['r', 'Build a Circuit', 'Build a simple circuit, a lemon battery or a tiny motor.'],
      ['r', 'Lecture Hall', 'Attend a public lecture or watch a full university lecture.'],
      ['r', 'Fossil Hunt', 'Find a fossil, or visit a natural history museum.'],
      ['r', 'Grow Lab', 'Sprout seeds and log their growth every day.'],
      ['r', 'Explain It', 'Make a one-minute video explaining a science idea.'],
      ['e', 'Real Experiment', 'Design an experiment with a hypothesis, a control and data, then run it.'],
      ['e', 'Ask a Scientist', 'Email or talk to a working scientist about their research.'],
      ['e', 'Science Fair', 'Make something worthy of a science fair: a model, a demo or a poster.'],
      ['l', 'Seven-Day Study', 'Run a seven-day experiment on yourself and share the results.', 7],
      ['l', 'Discovery Day', 'Do five different experiments in a single day.', 5]
    ],
    wild: [
      ['c', 'Egg Drop', 'Design an egg drop that survives.'],
      ['c', 'Density Rainbow', 'Stack liquids into a density rainbow.'],
      ['c', 'Static Magic', 'Make static electricity do something surprising.'],
      ['c', 'Bug Census', 'Count every insect species you can find in ten minutes.'],
      ['c', 'Sundial', 'Make a sundial and tell the time with it.'],
      ['r', 'Bag Ice Cream', 'Make ice cream in a bag with salt and ice, and explain why it works.'],
      ['c', 'Fact Check', 'Look up a "fact" you have believed for years and see if it is true.']
    ],
    lore: {
      short: 'Marie Curie', title: 'Radiant: the life of Marie Curie', read: 4,
      body: [
        'Maria Skłodowska was born in Warsaw in 1867, when women could not attend university in Russian-ruled Poland. She studied at a secret, illegal school known as the Flying University.',
        'In 1891 she moved to Paris to study at the Sorbonne, living on so little that she sometimes fainted from hunger. There she met the physicist Pierre Curie, and they married in 1895.',
        'In 1898 the Curies discovered two new elements: polonium, named after her homeland, and radium. She coined the word "radioactivity."',
        'In 1903 she shared the Nobel Prize in Physics with Pierre and Henri Becquerel, becoming the first woman to win a Nobel. In 1911 she won a second Nobel, in Chemistry. She is still the only person to win Nobel Prizes in two different sciences.',
        'During World War I she built mobile X-ray units, nicknamed "petites Curies," and drove them toward the front to help surgeons find bullets and shrapnel.',
        'She died in 1934. Her notebooks are still radioactive today and are kept in lead-lined boxes.'
      ],
      quiz: [
        { q: 'Where was Marie Curie born?', a: ['Warsaw', 'Paris', 'Vienna', 'Berlin'], c: 0 },
        { q: 'Which element did she name after her homeland?', a: ['Polonium', 'Radium', 'Uranium', 'Francium'], c: 0 },
        { q: 'What makes her Nobel record unique?', a: ['She won in two different sciences', 'She was the youngest winner ever', 'She won three Nobels', 'She received the very first Nobel'], c: 0 },
        { q: 'What were the "petites Curies"?', a: ['Mobile X-ray units in World War I', 'Her two daughters\' nickname', 'Tiny lab mice', 'Glow-in-the-dark watches'], c: 0 },
        { q: 'Put these in order, oldest first.', order: [['1867', 'Born in Warsaw'], ['1891', 'Moves to Paris'], ['1898', 'Discovers polonium and radium'], ['1903', 'First Nobel Prize'], ['1911', 'Second Nobel Prize']] }
      ]
    }
  },

  /* ---------------------------------------------------------------- MAKING */
  {
    id: 'make', name: 'Week of Making', short: 'Making', icon: '🛠️', stat: 'dis',
    tag: 'Your hands are smarter than you think.',
    font: 'Bungee', fontSpec: 'Bungee',
    pal: { bg: '#110C06', bg2: '#2D1D0C', a: '#FF9A1F', b: '#3FA9F5', c: '#FFE7B3', ink: '#FFF5E8' },
    ranks: ['Apprentice', 'Builder', 'Craftsperson', 'Maker', 'Master Builder'],
    missions: [
      ['c', 'Fix It', 'Repair something broken instead of replacing it.'],
      ['c', 'Knot Master', 'Learn three useful knots.', 3],
      ['c', 'Needle and Thread', 'Sew on a button or patch a hole.'],
      ['c', 'Thousand Cranes', 'Fold an origami crane, or something harder.'],
      ['c', 'Upcycle', 'Turn trash into something useful.'],
      ['c', 'New Tool', 'Learn a tool you have never used: a drill, a sewing machine, a glue gun.'],
      ['c', 'Tiny Build', 'Build something small from LEGO, wood or cardboard.'],
      ['c', 'Candle Maker', 'Make a candle or a bar of soap.'],
      ['c', 'Dough From Scratch', 'Make dough from scratch: pasta, pizza or pretzels.'],
      ['c', 'Bike Mechanic', 'Fix a flat or adjust the brakes on a bike.'],
      ['r', 'Furniture Flip', 'Refinish, paint or rebuild a piece of furniture.'],
      ['r', 'Maker Space', 'Visit a maker space or community workshop.'],
      ['r', 'Woodshop', 'Make something from wood: a shelf, a box, a spoon.'],
      ['r', 'Wearable', 'Make or customize something you will actually wear.'],
      ['r', 'Workshop Class', 'Take a hands-on class: welding, glassblowing, leatherwork.'],
      ['r', 'Plant Builder', 'Build a planter, a terrarium or a raised bed.'],
      ['r', 'Handmade Gift', 'Make a gift instead of buying one.'],
      ['e', 'Build Something Big', 'Build a piece of furniture or a large project.'],
      ['e', 'Trade Skill', 'Do a real fix yourself: plumbing, electrical or car maintenance.'],
      ['e', 'Machine Made', 'Make something with a 3D printer, laser cutter or CNC.'],
      ['l', 'Seven Builds', 'Finish one build every day for seven days.', 7],
      ['l', 'Market Day', 'Make things and sell them at a market, online or to friends.']
    ],
    wild: [
      ['c', 'Plane Lab', 'Build three paper planes and find the best design.'],
      ['c', 'Zipper Fix', 'Fix a stuck or broken zipper.'],
      ['c', 'Tape Genius', 'Solve a problem with only tape and cardboard.'],
      ['c', 'Sharpen Up', 'Sharpen a knife or a pencil properly.'],
      ['c', 'Speed Build', 'Build anything in ten minutes.'],
      ['r', 'Label Everything', 'Label one chaotic drawer or shelf.'],
      ['c', 'Glue Rescue', 'Glue back together something you thought was done for.']
    ],
    lore: {
      short: 'LEGO', title: 'Play Well: the story of LEGO', read: 3,
      body: [
        'In 1932, during the Great Depression, a carpenter named Ole Kirk Christiansen began making wooden toys in Billund, Denmark.',
        'In 1934 he named the company LEGO, from the Danish words "leg godt," which mean "play well."',
        'In 1949 the company started making plastic bricks, called Automatic Binding Bricks.',
        'On January 28, 1958, LEGO patented the modern brick, with tubes inside that grip the studs below. That "stud and tube" design is why bricks made today still click into bricks from 1958.',
        'LEGOLAND opened in Billund in 1968, and the smiling minifigure arrived in 1978.',
        'Every build you finish this week runs on the same idea: small pieces, clicked together, become something big.'
      ],
      quiz: [
        { q: 'Where did LEGO begin?', a: ['Billund, Denmark', 'Stockholm, Sweden', 'Hamburg, Germany', 'Oslo, Norway'], c: 0 },
        { q: 'What does "leg godt" mean?', a: ['Play well', 'Build better', 'Little bricks', 'Good toy'], c: 0 },
        { q: 'What did the company first make its toys from?', a: ['Wood', 'Plastic', 'Tin', 'Cardboard'], c: 0 },
        { q: 'What was patented in 1958?', a: ['The stud-and-tube brick', 'The minifigure', 'LEGOLAND', 'The LEGO name'], c: 0 },
        { q: 'Put these in order, oldest first.', order: [['1932', 'Wooden toys in Billund'], ['1934', 'The name LEGO'], ['1949', 'The first plastic bricks'], ['1958', 'The stud-and-tube patent'], ['1978', 'The minifigure']] }
      ]
    }
  }
);

/* ================= Heart path: habits that make meeting someone more likely ================= */
DATA.heart = {
  ranks: [[0, 'Spark'], [10, 'Glow'], [25, 'Warm'], [45, 'Magnetic'], [70, 'Radiant'], [100, 'Main Character']],
  repGoal: 10,
  reps: [
    { id: 'talk', s: 'New person', icon: '💬', name: 'Talked to someone new' },
    { id: 'follow', s: 'Follow-ups', icon: '❓', name: 'Asked follow-up questions' },
    { id: 'compliment', s: 'Compliment', icon: '🌟', name: 'Gave a real compliment' },
    { id: 'yes', s: 'Said yes', icon: '✅', name: 'Said yes to an invite' },
    { id: 'out', s: 'Went out', icon: '📍', name: 'Went somewhere social' },
    { id: 'plan', s: 'Made plans', icon: '📅', name: 'Made plans with someone' },
    { id: 'date', s: 'Date', icon: '🌹', name: 'Went on a date' }
  ],
  chapters: [
    {
      id: 'glow', name: 'Main Character Energy', icon: '✨',
      blurb: 'Feel good in your own skin first. Confidence reads from across a room.',
      missions: [
        ['Fresh Cut', 'Get a haircut you actually like.'],
        ['Fit Check', 'Put together one outfit that makes you feel like a 10, and wear it out.'],
        ['Skin in the Game', 'Keep a simple skincare routine for seven days.'],
        ['Signature Scent', 'Find a scent you love and make it yours.'],
        ['Strong and Steady', 'Work out three times in one week.', 'Exercise lifts mood and energy, and both show.'],
        ['Beauty Sleep', 'Sleep seven or more hours on five nights in a row.', 'In a 2010 study, people rated photos of the same faces as less attractive after a night without sleep.'],
        ['Golden Hour Photos', 'Have a friend take natural photos of you outside in warm evening light.']
      ]
    },
    {
      id: 'around', name: 'Be Where People Are', icon: '📍',
      blurb: 'You cannot meet someone from your couch. Put yourself in the path of people.',
      missions: [
        ['Become a Regular', 'Go to the same café, class or gym at the same time four times.', 'The 1992 classroom study: people seen more often were rated more attractive.'],
        ['Join Something Weekly', 'Join a recurring group: a run club, rec league, choir or class.', 'Seeing the same people again and again is how most friendships and relationships start.'],
        ['Solo Outing', 'Go to an event alone. People approach someone alone more easily than a group.'],
        ['Say Yes Week', 'Say yes to every reasonable invite for a week.'],
        ['Host Something', 'Host a game night, potluck or watch party.'],
        ['Friend of a Friend', 'Ask a friend to bring someone new next time you hang out.'],
        ['Tell Your People', 'Tell three friends you are open to being set up.', 'Meeting online is now the most common way couples meet in the US, but friends and shared activities are still big ones.']
      ]
    },
    {
      id: 'talk', name: 'Conversation Craft', icon: '💬',
      blurb: 'Great conversation is a skill, and skills come from reps.',
      missions: [
        ['Follow-Up Master', 'In one conversation, ask three follow-up questions in a row.', 'In a 2017 Harvard speed-dating study, people who asked more follow-up questions got more second dates.'],
        ['Name Recall', 'Learn and use five new names this week.'],
        ['Story Bank', 'Write down five short stories from your life that you love telling.'],
        ['Compliment the Choice', 'Compliment a choice someone made, like their book or their jacket.'],
        ['Open Up', 'Share something real about yourself in a conversation.', 'Back-and-forth self-disclosure is what made the 36 Questions work.'],
        ['Better Small Talk', 'Swap "what do you do?" for "what was the best part of your week?"'],
        ['Listen Mode', 'Have a whole conversation where you talk less than half the time.']
      ]
    },
    {
      id: 'doors', name: 'Open Doors', icon: '🚪',
      blurb: 'Make it easy for the right person to find you, and be brave enough to ask.',
      missions: [
        ['Profile Pro', 'Build a dating profile with 4 to 6 recent photos (a clear smiling face, a full-length shot, one doing a hobby) and specific prompt answers.'],
        ['Thoughtful Openers', 'Send five messages that mention something specific in their profile.'],
        ['Take It Offline', 'After a good chat, suggest meeting up within a few days.'],
        ['Ask In Person', 'Ask someone out in person with a specific plan.'],
        ['Graceful No', 'Get a no, respond kindly, and keep your night going. Courage is the win.'],
        ['Speed Dating', 'Go to a speed dating or singles event.']
      ]
    },
    {
      id: 'dates', name: 'First Dates', icon: '🌹',
      blurb: 'A first date is just two people finding out if they like each other. Make it fun.',
      missions: [
        ['Activity Date', 'Plan a date where you do something together: mini golf, pottery, a market.', 'Shared, exciting activities raise attraction. That is the swaying-bridge study in real life.'],
        ['Fully Present', 'Show up on time with your phone away for the whole date.'],
        ['Curious Mode', 'Ask more questions than you answer.'],
        ['The Follow-Up', 'If you had fun, text the next day and say so plainly.'],
        ['Second Date', 'Get a second date.'],
        ['Remember the Details', 'Remember three details they shared and bring one up next time.']
      ]
    },
    {
      id: 'keep', name: 'Keep the Spark', icon: '🔥',
      blurb: 'For when it starts working. Good relationships are built from small, steady things.',
      missions: [
        ['Little Surprise', 'Surprise them with something they mentioned once.'],
        ['Meet the Friends', 'Introduce them to your friends, or meet theirs.'],
        ['First Together', 'Try something new that neither of you has done before.', 'Couples who do new, exciting things together report feeling more satisfied.'],
        ['Say It Out Loud', 'Tell them clearly what you like about them.'],
        ['36 Questions Night', 'Do all 36 Questions together.'],
        ['Keep Your Life', 'Keep your own hobbies and friends going while you date.']
      ]
    }
  ]
};

/* Heart habits you can add to your routine in one tap */
DATA.library.push(
  { id: 'heart_new', name: 'Talk to someone new', icon: '💬', stat: 'cha', diff: 'medium', block: 'day', tags: ['social', 'heart'], tiny: 'Say hi and ask one question' },
  { id: 'heart_out', name: 'Go somewhere people gather', icon: '📍', stat: 'cha', diff: 'medium', block: 'evening', freq: 'weekly', times: 3, tags: ['social', 'heart'], tiny: 'Spend 20 minutes in a café instead of at home' },
  { id: 'heart_groom', name: 'Look after your look', icon: '🪞', stat: 'vit', diff: 'easy', block: 'morning', tags: ['heart'], tiny: 'Skincare and one thing you like about your outfit' },
  { id: 'heart_plans', name: 'Make plans with someone', icon: '📅', stat: 'cha', diff: 'medium', block: 'anytime', freq: 'weekly', times: 2, tags: ['social', 'heart'], tiny: 'Text one person a specific plan' }
);
DATA.libById = Object.fromEntries(DATA.library.map(q => [q.id, q]));

/* Achievements for events and the Heart path */
DATA.achievements.push(
  { id: 'ev_first', name: 'Week One', icon: '🎴', desc: 'Draw your first weekly event.', gems: 5, test: (S) => (S.counters.evDraws || 0) >= 1 },
  { id: 'ev_clear', name: 'Cleared', icon: '🥉', desc: 'Reach 100% in a weekly event.', gems: 10, test: (S) => (S.counters.evBestPct || 0) >= 100 },
  { id: 'ev_gold', name: 'Gold Week', icon: '🥇', desc: 'Reach 500% in a weekly event.', gems: 25, test: (S) => (S.counters.evBestPct || 0) >= 500 },
  { id: 'ev_mythic', name: 'Mythic Week', icon: '👑', desc: 'Reach 1000% in a weekly event.', gems: 100, test: (S) => (S.counters.evBestPct || 0) >= 1000 },
  { id: 'ev_lore3', name: 'Lorekeeper', icon: '📖', desc: 'Pass three lore quizzes.', gems: 15, test: (S) => Object.keys((S.events && S.events.lore) || {}).length >= 3 },
  { id: 'ev_collect8', name: 'Collector', icon: '🗂️', desc: 'Play eight different weekly events.', gems: 40, test: (S) => Object.keys((S.events && S.events.seen) || {}).length >= 8 },
  { id: 'ev_foil', name: 'Shiny', icon: '✨', desc: 'Draw a Foil or better edition.', gems: 10, test: (S) => (S.counters.evShiny || 0) >= 1 },
  { id: 'heart_first', name: 'Open Heart', icon: '💗', desc: 'Complete your first Heart path mission.', gems: 5, test: (S) => (S.counters.heartMissions || 0) >= 1 },
  { id: 'heart_reps', name: 'Social Butterfly', icon: '🦋', desc: 'Log 50 social reps.', gems: 25, test: (S) => (S.counters.heartReps || 0) >= 50 }
);
