/* IRL Online: eight more weeks (24 in all).
   Six are seasonal: they only turn up in their season, and when one is in season it is always one of
   Monday's three cards (season: { from, to } as MM-DD, wrapping the new year is fine).
   Two are for any time of year. Poster art for these lives in DATA.evArt below. */
'use strict';

DATA.events.push(
  /* ---------------------------------------------------------------- WINTER LIGHTS (Dec 1 to Jan 6) */
  {
    id: 'winter', name: 'Week of Winter Lights', short: 'Lights', icon: '🕯️', stat: 'spi', season: { from: '12-01', to: '01-06' },
    tag: 'The longest nights of the year, and everyone lights them up. Go find the glow.',
    font: 'Yeseva One', fontSpec: 'Yeseva+One', fs: 0.86,
    pal: { bg: '#07121F', bg2: '#123A4A', a: '#FFD37A', b: '#E2475A', c: '#8FE3D1', ink: '#F4FBFF' },
    ranks: ['Spark', 'Lamplighter', 'Glow Keeper', 'Lightbringer', 'Aurora'],
    missions: [
      ['c', 'Light Walk', 'Walk a street or neighborhood with holiday lights after dark.'],
      ['c', 'Cocoa Upgrade', 'Make hot chocolate from real chocolate, not a packet.'],
      ['c', 'Candle Hour', 'Spend one evening hour with only candlelight or string lights on. Phone face down.'],
      ['c', 'Window Glow', 'Put lights, a candle or a paper star in your window.'],
      ['c', 'Cozy Read', 'Read under a blanket with a warm drink for 30 minutes.'],
      ['c', 'Card by Hand', 'Write a real card or letter to someone and send it.', 2],
      ['c', 'Longest Night', 'On or near December 21, stay up to see the dark and note what time the sun set.'],
      ['c', 'Snow Day Spirit', 'Do something outside in the cold for 20 minutes on purpose.'],
      ['c', 'Song of the Season', 'Listen to a holiday or winter album from a tradition that is not yours.'],
      ['c', 'Gift for No Reason', 'Give someone a small gift you made or found, no occasion needed.'],
      ['c', 'Bake and Share', 'Bake something and give at least half of it away.'],
      ['c', 'Night Sky', 'Find the brightest star or planet in the winter sky with an app.'],
      ['r', 'Festival of Lights', 'Go to a public lights display, a light show or a tree lighting.'],
      ['r', 'Market Wander', 'Visit a winter market or holiday fair and try one food you have never had.'],
      ['r', 'Skate the Rink', 'Go ice skating, even badly.'],
      ['r', 'New Tradition', 'Learn how a winter holiday you do not celebrate is marked, then try one part of it with respect.'],
      ['r', 'Warm Someone Up', 'Donate a coat, gloves or blankets, or help at a winter drive.'],
      ['r', 'Fireside', 'Sit by a real fire: a fireplace, a fire pit or a campfire.'],
      ['r', 'Midnight Mug Club', 'Host friends for warm drinks and a movie.'],
      ['e', 'Light Hunt', 'Visit five different light displays in one week.', 5],
      ['e', 'Winter Lights Run', 'Run or walk a 5K at night, ideally one with lights.'],
      ['e', 'Sing It Out', 'Go caroling, join a sing-along, or perform a winter song for people.'],
      ['e', 'The Full Feast', 'Cook a big winter meal for at least four people.'],
      ['l', 'Chase the Aurora', 'Travel somewhere dark enough to try to see the northern lights, or a meteor shower.'],
      ['l', 'Twelve Lights', 'Light up twelve evenings in a row with something new each night.', 12]
    ],
    wild: [
      ['c', 'Paper Snowflake', 'Cut a paper snowflake and hang it somewhere people will see it.'],
      ['c', 'Hot Drink Tour', 'Order a warm drink you have never tried.'],
      ['c', 'Light a Stranger\'s Day', 'Hold a door, give a compliment, or leave a kind note in public.'],
      ['r', 'Sledding Run', 'Sled down a hill on anything that slides.'],
      ['c', 'Shadow Show', 'Make a shadow puppet show with a flashlight.'],
      ['r', 'Lantern Walk', 'Take an evening walk with a lantern or flashlight, no destination.'],
      ['c', 'Pinecone Find', 'Find a pinecone or evergreen branch and bring it home.']
    ],
    lore: {
      short: 'Lights', title: 'Why We Light Up the Longest Nights', read: 4,
      body: [
        'In the Northern Hemisphere, the winter solstice around December 21 is the longest night of the year. For thousands of years, people have answered that darkness with fire, candles and, eventually, electricity.',
        'Hanukkah, the Jewish festival of lights, lasts eight nights. Each night another candle is lit on the menorah, remembering the rededication of the Temple in Jerusalem. In Sweden, Saint Lucia\'s Day on December 13 is celebrated with a procession led by a girl wearing a crown of candles.',
        'Electric holiday lights began in 1882, when Edward H. Johnson, a partner of Thomas Edison, hand-wired 80 red, white and blue bulbs onto a Christmas tree in his New York home. Before that, people clipped real candles to branches, which was beautiful and dangerous.',
        'In 1912, New York lit a public "Tree of Light" in Madison Square Park, one of the first community trees in America. In 1923, President Calvin Coolidge lit the first National Christmas Tree in Washington, D.C.',
        'In 1931, construction workers building Rockefeller Center put up a small tree decorated with paper and cans. Two years later, in 1933, the first official tree lighting was held there, and it became a winter ritual watched by millions.',
        'So when you go hunting for lights this week, you are part of a very old habit: on the darkest nights, people make their own glow.'
      ],
      quiz: [
        { q: 'Who put the first electric lights on a Christmas tree, in 1882?', a: ['Edward H. Johnson', 'Nikola Tesla', 'Henry Ford', 'Alexander Graham Bell'], c: 0 },
        { q: 'How many nights does Hanukkah last?', a: ['Eight', 'Three', 'Twelve', 'Seven'], c: 0 },
        { q: 'Which president lit the first National Christmas Tree in 1923?', a: ['Calvin Coolidge', 'Woodrow Wilson', 'Herbert Hoover', 'Theodore Roosevelt'], c: 0 },
        { q: 'On Saint Lucia\'s Day in Sweden, what does Lucia wear on her head?', a: ['A crown of candles', 'A paper star', 'A wreath of holly', 'A golden mask'], c: 0 },
        { q: 'Put these in order, oldest first.', order: [['1882', 'Edward H. Johnson\'s electric tree'], ['1912', 'New York\'s Tree of Light'], ['1923', 'The first National Christmas Tree'], ['1931', 'Workers put up a tree at Rockefeller Center'], ['1933', 'The first official Rockefeller lighting']] }
      ]
    }
  },

  /* ---------------------------------------------------------------- FRESH STARTS (Jan 1 to Jan 21) */
  {
    id: 'newyear', name: 'Week of Fresh Starts', short: 'Fresh', icon: '🎆', stat: 'dis', season: { from: '01-01', to: '01-21' },
    tag: 'A clean page. Not resolutions, experiments. Try things and keep what works.',
    font: 'Unbounded', fontSpec: 'Unbounded:wght@800', fs: 0.62,
    pal: { bg: '#0B0B1E', bg2: '#2B1B4E', a: '#FFD86B', b: '#C9B6FF', c: '#FFFFFF', ink: '#FFF8E6' },
    ranks: ['New Page', 'Starter', 'Momentum', 'Reinvented', 'Year One'],
    missions: [
      ['c', 'The First Page', 'Write down three things you want more of this year. Not goals, feelings.'],
      ['c', 'Clean Slate', 'Clear one surface completely: a desk, a nightstand or a counter.'],
      ['c', 'Inbox Zero-ish', 'Archive or delete 100 emails or notifications.'],
      ['c', 'One Tiny Habit', 'Pick a habit so small it is silly, like one push-up, and do it every day this week.', 5],
      ['c', 'Last Year\'s Highlight Reel', 'Scroll last year\'s photos and pick your top 10.'],
      ['c', 'Future Letter', 'Write a letter to yourself to open next January.'],
      ['c', 'Calendar Claim', 'Put three fun things on your calendar for the next three months.'],
      ['c', 'Fresh Sheets Night', 'Clean sheets, early bedtime, phone outside the room.'],
      ['c', 'Delete One App', 'Delete the app you open most without meaning to, for a week.'],
      ['c', 'Sunrise Check', 'See one sunrise this week on purpose.'],
      ['c', 'New Route', 'Take a different way to class or work.'],
      ['c', 'Say Thank You', 'Thank three people for something from last year.', 3],
      ['r', 'Fresh Cut', 'Get a haircut or try a new style.'],
      ['r', 'First of Its Kind', 'Do something this week you have literally never done.'],
      ['r', 'Join Something', 'Show up to a club, class or group for the first time.'],
      ['r', 'Closet Reset', 'Donate a bag of clothes you have not worn in a year.'],
      ['r', 'Money Map', 'Write a one-page plan for your money this month.'],
      ['r', 'Move Like New', 'Try a workout class or sport you have never done.'],
      ['r', 'Reconnect', 'Message someone you lost touch with last year.'],
      ['e', 'The 5 AM Club, Once', 'Wake up at 5 am one day and use the quiet hours for something you care about.'],
      ['e', 'Room Remix', 'Rearrange your room so it feels brand new.'],
      ['e', 'Seven for Seven', 'Do your tiny habit and one new thing every day for seven days.', 7],
      ['e', 'Skill Sprint', 'Spend five hours this week learning one new skill from zero.', 5],
      ['l', 'Dawn to Dusk', 'Fill one whole day with things you have been putting off, from sunrise to sunset.'],
      ['l', 'Fresh Start Party', 'Host a gathering where everyone shares one experiment for the year.']
    ],
    wild: [
      ['c', 'Confetti Moment', 'Celebrate a tiny win today out loud.'],
      ['c', 'Fresh Playlist', 'Make a playlist called "this year" with ten songs.'],
      ['c', 'Clean Phone', 'Delete 200 photos you do not need.'],
      ['r', 'First Hike of the Year', 'Take a walk somewhere green for an hour.'],
      ['c', 'Word of the Year', 'Pick one word for the year and put it on your lock screen.'],
      ['r', 'New Dish', 'Cook a recipe you have never made before.'],
      ['c', 'Quiet Ten', 'Sit for ten minutes with no input. Just think.']
    ],
    lore: {
      short: 'New Year', title: 'Why the Year Starts on January 1', read: 4,
      body: [
        'About four thousand years ago, the ancient Babylonians held a new year festival in spring, when crops were planted. They made promises to their gods to pay debts and return borrowed things, an early version of resolutions.',
        'The Romans named January after Janus, a god with two faces, one looking back at the past and one looking forward. When Julius Caesar\'s new calendar took effect in 45 BC, January 1 became the first day of the year.',
        'Calendars drifted over the centuries. In 1582, Pope Gregory XIII introduced the Gregorian calendar most of the world uses today. Britain and its American colonies only switched in 1752, skipping eleven days that September to catch up.',
        'In New York, the first New Year\'s Eve party at Times Square was held in 1904, when The New York Times celebrated its new building there. The famous ball drop began on New Year\'s Eve 1907.',
        'Researchers Hengchen Dai, Katherine Milkman and Jason Riis named something many people feel: the fresh start effect. Dates that feel like a new beginning, such as January 1, a birthday or even a Monday, make people more likely to start working toward a goal.',
        'So use it. You do not need a perfect plan. You need a few small experiments while the page still feels new.'
      ],
      quiz: [
        { q: 'Which Roman god gave January its name?', a: ['Janus', 'Jupiter', 'Mars', 'Saturn'], c: 0 },
        { q: 'Whose calendar made January 1 the start of the year, in 45 BC?', a: ['Julius Caesar\'s', 'Augustus\'s', 'Pope Gregory\'s', 'Cleopatra\'s'], c: 0 },
        { q: 'When was the first ball drop in Times Square?', a: ['New Year\'s Eve 1907', 'New Year\'s Eve 1950', 'New Year\'s Eve 1899', 'New Year\'s Eve 1999'], c: 0 },
        { q: 'What do researchers call the motivation boost from dates like January 1?', a: ['The fresh start effect', 'The halo effect', 'The placebo effect', 'The Monday slump'], c: 0 },
        { q: 'Put these in order, oldest first.', order: [['45 BC', 'Julius Caesar\'s calendar takes effect'], ['1582', 'The Gregorian calendar'], ['1752', 'Britain and its colonies switch calendars'], ['1904', 'First Times Square New Year\'s Eve'], ['1907', 'The first ball drop']] }
      ]
    }
  },

  /* ---------------------------------------------------------------- BLOOM (Mar 20 to May 15) */
  {
    id: 'bloom', name: 'Week of Bloom', short: 'Bloom', icon: '🌸', stat: 'vit', season: { from: '03-20', to: '05-15' },
    tag: 'Everything outside is waking up. Go meet it.',
    font: 'Caprasimo', fontSpec: 'Caprasimo', fs: 0.92,
    pal: { bg: '#1B1222', bg2: '#4A2445', a: '#FFB7D2', b: '#9BE38D', c: '#FFF3B0', ink: '#FFF6FA' },
    ranks: ['Seedling', 'Sprout', 'In Bloom', 'Full Blossom', 'Grove Keeper'],
    missions: [
      ['c', 'First Blossom', 'Find and photograph the first flowering tree you see this week.'],
      ['c', 'Window Open', 'Open a window and let a room air out for an hour.'],
      ['c', 'Grow Something', 'Plant a seed in a cup, a pot or the ground.'],
      ['c', 'Flower Count', 'Spot five different kinds of flowers and look up their names.', 5],
      ['c', 'Picnic Lunch', 'Eat one lunch outside.'],
      ['c', 'Spring Clean One Thing', 'Deep-clean one thing you have been ignoring.'],
      ['c', 'Barefoot Minute', 'Stand barefoot on grass for one minute.'],
      ['c', 'Bird Ears', 'Listen for birdsong for five minutes and try an app that names the birds.'],
      ['c', 'Fresh Bouquet', 'Buy or pick a small bunch of flowers for your space.'],
      ['c', 'Rain Walk', 'Walk in a spring rain on purpose. Puddles allowed.'],
      ['c', 'Fresh Fruit', 'Try a fruit that is in season right now.'],
      ['c', 'Golden Hour', 'Spend the last hour of daylight outside.'],
      ['r', 'Garden Visit', 'Visit a botanical garden, an arboretum or a nursery.'],
      ['r', 'Hanami', 'Sit under flowering trees with a snack, the way people do in Japan.'],
      ['r', 'Market Morning', 'Go to a farmers market and buy something you will cook.'],
      ['r', 'Plant a Friend', 'Give someone a plant.'],
      ['r', 'Trail Day', 'Hike a trail you have never walked.'],
      ['r', 'Outdoor Sport', 'Play a sport outside: frisbee, catch, pickup soccer.'],
      ['r', 'Patio Meal', 'Eat at a place with outdoor seating.'],
      ['e', 'Volunteer in the Dirt', 'Help at a community garden, a park cleanup or a tree planting.'],
      ['e', 'Seven Green Days', 'Spend at least 30 minutes outside every day this week.', 7],
      ['e', 'Grow a Meal', 'Plant herbs or greens you can actually eat later.'],
      ['e', 'Sunrise to Blossoms', 'Watch a sunrise somewhere with flowering trees.'],
      ['l', 'Festival Pilgrimage', 'Travel to a cherry blossom, tulip or wildflower festival.'],
      ['l', 'Wildflower Hunter', 'Photograph 20 different wildflowers and name them all.', 20]
    ],
    wild: [
      ['c', 'Petal Mail', 'Press a flower in a book.'],
      ['c', 'Cloud Spotting', 'Lie down and find three shapes in the clouds.'],
      ['c', 'Seed Bomb', 'Scatter wildflower seeds somewhere they are welcome.'],
      ['r', 'Kite Day', 'Fly a kite.'],
      ['c', 'Spring Playlist', 'Make a playlist for walking outside.'],
      ['r', 'Bike Ride', 'Ride a bike somewhere green.'],
      ['c', 'Bug Safari', 'Find a ladybug, a bee or a butterfly and watch it for a minute.']
    ],
    lore: {
      short: 'Blossoms', title: 'How Washington Got Its Cherry Trees', read: 4,
      body: [
        'In Japan, people have gathered under flowering trees for more than a thousand years. The custom is called hanami, flower viewing: friends and families picnic beneath the blossoms while they last.',
        'In 1885, the writer Eliza Scidmore came home from Japan and first proposed planting cherry trees along the Potomac in Washington, D.C. For years, officials ignored her.',
        'Things changed with First Lady Helen Taft. Japan offered 2,000 trees, but when they arrived in 1910 they were infested with insects and disease, and they had to be burned. It was an awkward moment between two countries.',
        'Tokyo tried again. In 1912, its mayor, Yukio Ozaki, sent more than 3,000 healthy trees. On March 27, 1912, Helen Taft and Viscountess Chinda, the wife of Japan\'s ambassador, planted the first two near the Tidal Basin.',
        'The first Cherry Blossom Festival was held in 1935. In 1965, Japan gave 3,800 more Yoshino cherry trees, which were accepted by First Lady Lady Bird Johnson. Most of the famous trees today are Yoshino cherries.',
        'The blossoms only last about two weeks. That is the point of hanami: go now, because spring does not wait.'
      ],
      quiz: [
        { q: 'Which city sent Washington, D.C. its famous cherry trees in 1912?', a: ['Tokyo', 'Kyoto', 'Osaka', 'Seoul'], c: 0 },
        { q: 'Who planted the first tree with Viscountess Chinda in 1912?', a: ['Helen Taft', 'Eleanor Roosevelt', 'Edith Wilson', 'Lady Bird Johnson'], c: 0 },
        { q: 'What happened to the first shipment of trees in 1910?', a: ['It was burned because of pests and disease', 'It was lost at sea', 'It was planted in New York instead', 'It froze in a blizzard'], c: 0 },
        { q: 'What is the Japanese word for flower viewing?', a: ['Hanami', 'Ikebana', 'Origami', 'Bonsai'], c: 0 },
        { q: 'Put these in order, oldest first.', order: [['1885', 'Eliza Scidmore first proposes cherry trees'], ['1910', 'The first shipment is burned'], ['1912', 'The first trees are planted'], ['1935', 'The first Cherry Blossom Festival'], ['1965', 'Japan gives 3,800 more trees']] }
      ]
    }
  },

  /* ---------------------------------------------------------------- LONG DAYS (Jun 15 to Aug 31) */
  {
    id: 'summer', name: 'Week of Long Days', short: 'Summer', icon: '☀️', stat: 'str', season: { from: '06-15', to: '08-31' },
    tag: 'The most daylight of the year. Use every hour of it.',
    font: 'Shrikhand', fontSpec: 'Shrikhand', fs: 0.86,
    pal: { bg: '#1A0E05', bg2: '#7A2E12', a: '#FFC23D', b: '#FF6B4A', c: '#5FE0E8', ink: '#FFF7EC' },
    ranks: ['Sunburnt', 'Day Tripper', 'Golden Hour', 'Endless Summer', 'Solstice'],
    missions: [
      ['c', 'Sunrise Shift', 'Be outside for one sunrise this week.'],
      ['c', 'Popsicle Break', 'Have a frozen treat outside in the heat.'],
      ['c', 'Shade Read', 'Read under a tree for half an hour.'],
      ['c', 'Night Walk', 'Take a walk after dark when it finally cools down.'],
      ['c', 'Water Fight', 'Get into a water fight, a sprinkler or a splash pad.'],
      ['c', 'Grill Something', 'Cook something on a grill or over a fire.'],
      ['c', 'Fresh Lemonade', 'Make lemonade from real lemons.'],
      ['c', 'Summer Playlist', 'Make a playlist for a drive with the windows down.'],
      ['c', 'Sun Salute', 'Stretch or do yoga outside for ten minutes.'],
      ['c', 'Fruit Stand', 'Buy fruit from a stand or market and eat it the same day.'],
      ['c', 'Firefly Watch', 'Find fireflies, or the brightest star, on a warm evening.'],
      ['c', 'Sunset Count', 'Watch three sunsets this week.', 3],
      ['r', 'Swim Somewhere Real', 'Swim in a lake, a river, the ocean or a public pool.'],
      ['r', 'Day Trip', 'Go somewhere at least an hour away and back in one day.'],
      ['r', 'Outdoor Movie', 'Watch a movie outdoors, at a park screening or a drive-in.'],
      ['r', 'Ballgame', 'Go to a baseball game, a minor league one counts.'],
      ['r', 'Farm Pick', 'Pick your own berries, peaches or flowers at a farm.'],
      ['r', 'Bike to Breakfast', 'Ride a bike to breakfast somewhere.'],
      ['r', 'Fireworks', 'See fireworks or a light show.'],
      ['e', 'The Longest Day', 'On a day near the solstice, stay outside from sunrise to sunset.'],
      ['e', 'Camp Out', 'Sleep outside: a campsite, a backyard tent or a hammock.'],
      ['e', 'Summit', 'Hike to a summit or a high viewpoint.'],
      ['e', 'Seven Swims', 'Swim on seven different days.', 7],
      ['l', 'Road Trip', 'Take a road trip of 300 miles or more with friends.'],
      ['l', 'Midnight Sun', 'Be somewhere the sun barely sets, or stay up to watch the sun go down and come back up.']
    ],
    wild: [
      ['c', 'Ice Cream Flight', 'Try three ice cream flavors you have never had.'],
      ['c', 'Hammock Hour', 'Spend an hour in a hammock, or the next best thing.'],
      ['c', 'Chalk Art', 'Draw something with sidewalk chalk for strangers to find.'],
      ['r', 'Sunrise Swim', 'Swim before 8 am.'],
      ['c', 'Window Down', 'Drive or ride with the windows down to one full album.'],
      ['r', 'Backyard Games', 'Play cornhole, croquet or any lawn game.'],
      ['c', 'Watermelon', 'Eat watermelon outside. Seed-spitting contest optional.']
    ],
    lore: {
      short: 'Solstice', title: 'The Longest Days of the Year', read: 4,
      body: [
        'Earth spins on an axis tilted about 23.4 degrees. Around June 20 or 21, the Northern Hemisphere leans closest toward the Sun. That day, the June solstice, has the most daylight of the year.',
        'People have marked it for a very long time. At Stonehenge in England, the giant sarsen stones were raised around 2500 BC, and the monument lines up with the sunrise on the summer solstice. Thousands still gather there to watch it.',
        'Far north of the Arctic Circle, the sun does not set at all for weeks around the solstice. This is called the midnight sun. In Sweden, Midsummer is celebrated near the solstice with flower crowns, dancing around a maypole and long nights that never get dark.',
        'Summer is also when the United States began. The Continental Congress adopted the Declaration of Independence on July 4, 1776. John Adams wrote that the day should be celebrated with "illuminations", and on July 4, 1777, Philadelphia marked the first anniversary with fireworks.',
        'Congress made Independence Day a federal holiday in 1870. Summer has its legends in sport too: the first Tour de France was raced in July 1903.',
        'The long days are short-lived. After the solstice, the days slowly shrink again. Spend them while you have them.'
      ],
      quiz: [
        { q: 'About how many degrees is Earth\'s axis tilted?', a: ['23.4', '10', '45', '66'], c: 0 },
        { q: 'What does Stonehenge line up with on the summer solstice?', a: ['The sunrise', 'The full moon', 'The North Star', 'The sunset over the sea'], c: 0 },
        { q: 'Where can you see the midnight sun?', a: ['North of the Arctic Circle', 'At the equator', 'In any desert', 'On top of any mountain'], c: 0 },
        { q: 'When did Philadelphia celebrate the first anniversary of independence with fireworks?', a: ['July 4, 1777', 'July 4, 1776', 'July 4, 1800', 'July 4, 1870'], c: 0 },
        { q: 'Put these in order, oldest first.', order: [['2500 BC', 'Stonehenge\'s big stones are raised'], ['1776', 'The Declaration of Independence'], ['1777', 'The first July 4 fireworks'], ['1870', 'Independence Day becomes a federal holiday'], ['1903', 'The first Tour de France']] }
      ]
    }
  },

  /* ---------------------------------------------------------------- SPOOKY (Oct 1 to Oct 31) */
  {
    id: 'spooky', name: 'Week of Spooky', short: 'Spooky', icon: '🎃', stat: 'cha', season: { from: '10-01', to: '10-31' },
    tag: 'Long shadows, cold air, good scares. Lean all the way in.',
    font: 'Creepster', fontSpec: 'Creepster', fs: 1,
    pal: { bg: '#0D0A12', bg2: '#2A1638', a: '#FF8A1F', b: '#9BFF5C', c: '#C8B6FF', ink: '#F5EEFF' },
    ranks: ['Trick', 'Ghoul', 'Night Walker', 'Haunt Master', 'Pumpkin King'],
    missions: [
      ['c', 'Carve It', 'Carve or paint a pumpkin.'],
      ['c', 'Horror Classic', 'Watch a horror film from before 1980.'],
      ['c', 'Spooky Read', 'Read a short scary story, ideally by Edgar Allan Poe, out loud.'],
      ['c', 'Candle Story', 'Tell a ghost story in a dark room with one candle.'],
      ['c', 'Costume Piece', 'Make or thrift one costume piece.'],
      ['c', 'Leaf Pile', 'Jump into a leaf pile, or make one and jump in.'],
      ['c', 'Cider Run', 'Drink apple cider, hot or cold.'],
      ['c', 'Roast the Seeds', 'Roast pumpkin seeds with a seasoning you invent.'],
      ['c', 'Spooky Playlist', 'Make a playlist that would score a haunted house.'],
      ['c', 'Night Sounds', 'Sit outside after dark for ten minutes and just listen.'],
      ['c', 'Window Haunt', 'Decorate a window or door for the season.'],
      ['c', 'Monster Sketch', 'Draw a monster and give it a backstory.'],
      ['r', 'Haunted House', 'Go through a haunted house, a haunted trail or a corn maze.'],
      ['r', 'Pumpkin Patch', 'Pick your own pumpkin at a patch or farm.'],
      ['r', 'Ghost Tour', 'Take a ghost tour, or research the most haunted place in your town and visit it.'],
      ['r', 'Movie Marathon', 'Watch three scary movies with friends in one night.'],
      ['r', 'Cemetery Stroll', 'Walk an old cemetery respectfully in daylight and find the oldest stone.'],
      ['r', 'Bake a Treat', 'Bake something orange, black or pumpkin flavored and share it.'],
      ['r', 'Bonfire', 'Sit around a bonfire with friends.'],
      ['e', 'Full Costume', 'Wear a full costume out in public.'],
      ['e', 'Host the Haunt', 'Throw a spooky party with decorations and a theme.'],
      ['e', 'Five Frights', 'Watch five horror films from five different decades.', 5],
      ['e', 'Hand Out Treats', 'Hand out candy on Halloween, or help at a trunk-or-treat.'],
      ['l', 'Midnight Graveyard', 'Join an official nighttime cemetery or ghost tour.'],
      ['l', 'Scream Queen or King', 'Go to a horror convention, a Halloween parade or a big haunted attraction in costume.']
    ],
    wild: [
      ['c', 'Glow Stick Night', 'Use glow sticks to make something.'],
      ['c', 'Candy Swap', 'Trade a candy with someone.'],
      ['c', 'Spooky Selfie', 'Take a dramatic photo with a flashlight under your face.'],
      ['r', 'Apple Picking', 'Pick apples at an orchard.'],
      ['c', 'Fog Walk', 'Take a walk on a foggy or windy evening.'],
      ['c', 'Fake Blood Lab', 'Make fake blood from kitchen ingredients.'],
      ['r', 'Scary Soundtrack', 'Watch a horror film with the lights off and the sound up.']
    ],
    lore: {
      short: 'Halloween', title: 'From Samhain to Slasher Films', read: 4,
      body: [
        'About two thousand years ago, Celtic people in what is now Ireland, Britain and northern France celebrated Samhain around November 1. It marked the end of the harvest and the start of winter, and people believed the line between the living and the dead grew thin.',
        'In Ireland and Scotland, people carved faces into turnips and potatoes and lit them from inside to ward off spirits. When Irish immigrants came to America in the 1800s, they found pumpkins were bigger and easier to carve, and the jack-o\'-lantern changed forever.',
        'Modern horror has its own family tree. Mary Shelley published Frankenstein in 1818, a story she began during a stormy summer at Lake Geneva. In 1897, Bram Stoker published Dracula.',
        'Film made the monsters move. Nosferatu, an unofficial version of Dracula, shocked audiences in 1922. In 1931, Boris Karloff played the monster in the film Frankenstein, and his flat-headed look became the image everyone knows.',
        'In 1978, John Carpenter\'s Halloween turned the holiday itself into a horror story and helped start a whole era of slasher films.',
        'So when you carve a pumpkin or turn off the lights for a scary movie, you are joining a story that is very old and still being written.'
      ],
      quiz: [
        { q: 'What were the first jack-o\'-lanterns carved from in Ireland and Scotland?', a: ['Turnips and potatoes', 'Pumpkins', 'Watermelons', 'Coconuts'], c: 0 },
        { q: 'Who wrote Frankenstein?', a: ['Mary Shelley', 'Bram Stoker', 'Edgar Allan Poe', 'Shirley Jackson'], c: 0 },
        { q: 'Which ancient festival is a root of Halloween?', a: ['Samhain', 'Saturnalia', 'Beltane', 'Lupercalia'], c: 0 },
        { q: 'Who wrote Dracula, published in 1897?', a: ['Bram Stoker', 'Mary Shelley', 'H. P. Lovecraft', 'Oscar Wilde'], c: 0 },
        { q: 'Put these in order, oldest first.', order: [['1818', 'Frankenstein, the novel'], ['1897', 'Dracula, the novel'], ['1922', 'Nosferatu'], ['1931', 'Boris Karloff in Frankenstein'], ['1978', 'John Carpenter\'s Halloween']] }
      ]
    }
  },

  /* ---------------------------------------------------------------- HARVEST (Nov 1 to Nov 30) */
  {
    id: 'harvest', name: 'Week of Harvest', short: 'Harvest', icon: '🍂', stat: 'cha', season: { from: '11-01', to: '11-30' },
    tag: 'Gather people, share food, count what you have. Gratitude, but make it a game.',
    font: 'Rye', fontSpec: 'Rye', fs: 0.82,
    pal: { bg: '#1A0F07', bg2: '#4A2A12', a: '#E9A23B', b: '#C4532B', c: '#F3DDA6', ink: '#FFF4E3' },
    ranks: ['Gleaner', 'Gatherer', 'Host', 'Feastmaker', 'Harvest Lord'],
    missions: [
      ['c', 'Gratitude Three', 'Write down three specific things you are grateful for, every day this week.', 5],
      ['c', 'Thank-You Text', 'Send a real thank-you message to someone who helped you this year.'],
      ['c', 'Leaf Walk', 'Walk somewhere with fall colors and collect three different leaves.'],
      ['c', 'Soup Day', 'Make a pot of soup from scratch.'],
      ['c', 'Family Recipe', 'Ask a relative for a family recipe and the story behind it.'],
      ['c', 'Bake Bread', 'Bake bread, cornbread or biscuits.'],
      ['c', 'Fall Playlist', 'Make a playlist for a cold afternoon.'],
      ['c', 'Cozy Corner', 'Set up a reading corner with a blanket and a lamp.'],
      ['c', 'Cider Taste', 'Try apple cider or a seasonal drink you have not had.'],
      ['c', 'Sweater Weather', 'Wear your coziest outfit out of the house.'],
      ['c', 'Pie Slice', 'Eat a slice of pie made by someone you know, or by you.'],
      ['c', 'Old Photo Call', 'Find an old family photo and ask someone about it.'],
      ['r', 'Friendsgiving', 'Share a meal with friends where everyone brings a dish.'],
      ['r', 'Orchard or Farm', 'Visit a farm, an orchard or a harvest festival.'],
      ['r', 'Cook for Someone', 'Cook a full meal for someone else.'],
      ['r', 'Give a Can', 'Donate to a food bank or a food drive.'],
      ['r', 'Parade or Game', 'Watch a parade or a football game with people.'],
      ['r', 'Help the Host', 'Help someone else prepare a big meal.'],
      ['r', 'Gratitude Letter', 'Write a full letter of thanks and deliver it in person or read it aloud.'],
      ['e', 'Host the Feast', 'Host a dinner for six or more people.'],
      ['e', 'Serve a Meal', 'Volunteer to serve a meal at a shelter or a community dinner.'],
      ['e', 'Seven Thank-Yous', 'Thank seven different people in seven different ways.', 7],
      ['e', 'Pie from Scratch', 'Make a pie, crust included.'],
      ['l', 'The Whole Bird', 'Cook a whole turkey or a full holiday centerpiece dish.'],
      ['l', 'Gather Them All', 'Bring together people from three different parts of your life at one table.']
    ],
    wild: [
      ['c', 'Pumpkin Spice Anything', 'Try one pumpkin-spice thing, sincerely.'],
      ['c', 'Leaf Crown', 'Make something out of fallen leaves.'],
      ['c', 'Compliment Chain', 'Give three compliments today.'],
      ['r', 'Bonfire Night', 'Sit by a fire with a warm drink.'],
      ['c', 'Gratitude Wall', 'Write one thing you are thankful for on a sticky note and leave it somewhere.'],
      ['r', 'Board Game Night', 'Play a board game with family or friends.'],
      ['c', 'Squash Taste Test', 'Cook a squash you have never tried.']
    ],
    lore: {
      short: 'Harvest', title: 'The Long Story of a Harvest Feast', read: 4,
      body: [
        'Nearly every culture has a harvest celebration. Korea has Chuseok, Jewish families celebrate Sukkot, and in southern India people celebrate Pongal. The idea is the same: the work is done, so gather people and give thanks.',
        'In the fall of 1621, the English colonists at Plymouth held a harvest celebration. About 90 Wampanoag men, led by Massasoit, joined them, and the gathering lasted three days. It was later remembered as the first Thanksgiving.',
        'For a long time Thanksgiving was not a national holiday. The magazine editor Sarah Josepha Hale campaigned for it for 17 years, writing letters to presidents. In 1863, during the Civil War, Abraham Lincoln proclaimed a national Thanksgiving on the last Thursday of November.',
        'In 1924, Macy\'s held its first holiday parade in New York, with live animals borrowed from the Central Park Zoo. The giant balloons came a few years later.',
        'In 1939, President Franklin Roosevelt moved Thanksgiving a week earlier to give stores a longer shopping season, and many people called it "Franksgiving". In 1941, Congress settled it: Thanksgiving is the fourth Thursday of November.',
        'Whatever you celebrate this month, the harvest idea is worth stealing: notice what you have, and share it with people.'
      ],
      quiz: [
        { q: 'Who campaigned for 17 years to make Thanksgiving a national holiday?', a: ['Sarah Josepha Hale', 'Martha Washington', 'Harriet Beecher Stowe', 'Susan B. Anthony'], c: 0 },
        { q: 'Which president proclaimed a national Thanksgiving in 1863?', a: ['Abraham Lincoln', 'George Washington', 'Andrew Johnson', 'Ulysses S. Grant'], c: 0 },
        { q: 'When was the first Macy\'s holiday parade?', a: ['1924', '1863', '1950', '1901'], c: 0 },
        { q: 'Which nation\'s people joined the 1621 harvest celebration at Plymouth?', a: ['The Wampanoag', 'The Cherokee', 'The Lakota', 'The Navajo'], c: 0 },
        { q: 'Put these in order, oldest first.', order: [['1621', 'The harvest feast at Plymouth'], ['1863', 'Lincoln\'s Thanksgiving proclamation'], ['1924', 'The first Macy\'s parade'], ['1939', '"Franksgiving"'], ['1941', 'Congress fixes the fourth Thursday']] }
      ]
    }
  },

  /* ---------------------------------------------------------------- THRIFT (any time) */
  {
    id: 'thrift', name: 'Week of Thrift', short: 'Thrift', icon: '🪙', stat: 'dis',
    tag: 'Big fun, tiny budget. Treasure is hiding in plain sight.',
    font: 'Rubik Mono One', fontSpec: 'Rubik+Mono+One', fs: 0.6,
    pal: { bg: '#0E1410', bg2: '#22382A', a: '#B8F06A', b: '#F2B5D4', c: '#F7E7A1', ink: '#F4FFF0' },
    ranks: ['Penny', 'Bargain Hunter', 'Treasure Finder', 'Thrift Lord', 'Golden Hoard'],
    missions: [
      ['c', 'No-Spend Day', 'Spend zero dollars for a whole day.', 3],
      ['c', 'Pantry Chef', 'Cook a meal only from what is already in your kitchen.'],
      ['c', 'Free Fun Find', 'Find three free events in your town this month.'],
      ['c', 'Fix It', 'Repair something instead of replacing it: sew a button, glue a shoe.'],
      ['c', 'Library Haul', 'Borrow a book, a movie or a game from the library.'],
      ['c', 'Price Detective', 'Compare prices on one thing you buy often and find it cheaper.'],
      ['c', 'Sell One Thing', 'List one thing you do not use for sale.'],
      ['c', 'Coffee at Home', 'Make your own coffee or tea instead of buying it, all week.', 5],
      ['c', 'Subscription Purge', 'Cancel one subscription you forgot about.'],
      ['c', 'Leftover Remix', 'Turn leftovers into a completely different meal.'],
      ['c', 'Swap Shop', 'Trade something with a friend instead of buying.'],
      ['c', 'Round-Up', 'Put every coin or small amount you would have spent into savings this week.'],
      ['r', 'Thrift Treasure', 'Go thrifting and find one item you love for under $10.'],
      ['r', 'Five-Dollar Dinner', 'Feed two people a real dinner for under $5 each.'],
      ['r', 'Garage Sale Dawn', 'Go to a garage sale or a flea market early.'],
      ['r', 'Outfit Under $20', 'Put together a full outfit from secondhand pieces for under $20.'],
      ['r', 'Free Museum', 'Visit a free museum, gallery or campus exhibit.'],
      ['r', 'Upcycle', 'Turn something old into something new: a jar into a lamp, a shirt into a bag.'],
      ['r', 'Clothing Swap', 'Host or attend a clothing swap.'],
      ['e', 'Seven-Day Budget', 'Plan a seven-day budget on paper and stick to it.', 7],
      ['e', 'Closet Flip', 'Sell or donate a whole bag of clothes, then thrift just one great piece.'],
      ['e', 'Big Fix', 'Repair something big, like a bike, a chair or a jacket zipper, with a tutorial.'],
      ['e', 'Free Weekend', 'Have a full fun weekend that costs nothing.'],
      ['l', 'Vintage Score', 'Find something worth at least five times what you paid for it.'],
      ['l', 'Thrift Haul Host', 'Host a thrift challenge where friends each get $10 to dress someone else.']
    ],
    wild: [
      ['c', 'Penny Walk', 'At each corner, flip a coin to choose left or right. Walk 20 minutes.'],
      ['c', 'Free Sample', 'Get a free sample of something you have never tried.'],
      ['c', 'Found Art', 'Make art only from things you would throw away.'],
      ['r', 'Bargain Bin Book', 'Buy a used book for a dollar or two and start reading it.'],
      ['c', 'DIY Gift', 'Make a gift instead of buying one.'],
      ['c', 'Old Clothes, New Look', 'Style something you own in a way you never have.'],
      ['r', 'Dollar Date', 'Plan a fun outing for two that costs under $10.']
    ],
    lore: {
      short: 'Secondhand', title: 'How Secondhand Became Treasure', read: 4,
      body: [
        'In 1865, William Booth started a mission in the poor East End of London that would become the Salvation Army. Collecting and reselling donated goods became one of its ways to fund its work.',
        'In 1880, the Salvation Army came to the United States, landing in New York. Its thrift stores spread across the country.',
        'Saving money got its own invention in 1887, when Coca-Cola handed out tickets for a free glass of its new drink. It is often called the first coupon.',
        'In 1902, a minister in Boston named Edgar J. Helms started what became Goodwill. He collected used clothes and household goods, hired people who needed work to repair them, and sold them. The idea was "a hand up, not a handout."',
        'In 1995, Pierre Omidyar launched a website called AuctionWeb. It became eBay, and suddenly anyone could sell secondhand things to the whole world.',
        'Today thrifting is a hobby, a style and a way to waste less. Every great thrift find is a little treasure hunt, and every repair is one less thing in a landfill.'
      ],
      quiz: [
        { q: 'Who founded the Salvation Army?', a: ['William Booth', 'Edgar J. Helms', 'Charles Dickens', 'John Wesley'], c: 0 },
        { q: 'Which company handed out what is often called the first coupon, in 1887?', a: ['Coca-Cola', 'Pepsi', 'Kellogg\'s', 'Sears'], c: 0 },
        { q: 'In which city was Goodwill founded?', a: ['Boston', 'Chicago', 'London', 'San Francisco'], c: 0 },
        { q: 'What was eBay called when it launched in 1995?', a: ['AuctionWeb', 'BidHouse', 'SellIt', 'ShopNet'], c: 0 },
        { q: 'Put these in order, oldest first.', order: [['1865', 'William Booth starts his mission in London'], ['1880', 'The Salvation Army arrives in the US'], ['1887', 'Coca-Cola\'s free-glass coupon'], ['1902', 'Goodwill begins in Boston'], ['1995', 'AuctionWeb, later eBay']] }
      ]
    }
  },

  /* ---------------------------------------------------------------- ROOTS (any time) */
  {
    id: 'roots', name: 'Week of Roots', short: 'Roots', icon: '🌳', stat: 'cha',
    tag: 'Where you come from is a story. Go find the chapters nobody told you.',
    font: 'Abril Fatface', fontSpec: 'Abril+Fatface', fs: 0.9,
    pal: { bg: '#120D0A', bg2: '#3B2A1E', a: '#D9A066', b: '#7FB37A', c: '#EBD9B4', ink: '#FFF7EC' },
    ranks: ['Sapling', 'Storyteller', 'Branch', 'Keeper', 'Old Oak'],
    missions: [
      ['c', 'Ask One Question', 'Ask an older relative something you have never asked them.'],
      ['c', 'Name Story', 'Find out why you got your name, or what it means.'],
      ['c', 'Family Recipe', 'Cook a dish your family has made for generations.'],
      ['c', 'Old Photo', 'Find the oldest family photo you can and learn who is in it.'],
      ['c', 'Map It', 'Mark on a map every place your family has lived.'],
      ['c', 'Hometown History', 'Read the history of the town you grew up in.'],
      ['c', 'Song of Your People', 'Listen to music from where your family comes from.'],
      ['c', 'Language Taste', 'Learn ten words in a language your ancestors spoke.', 10],
      ['c', 'Tradition Check', 'Write down three traditions your family keeps and where they came from.'],
      ['c', 'Thank an Elder', 'Tell a grandparent or an elder what you learned from them.'],
      ['c', 'Your Own Timeline', 'Draw a timeline of your life so far with the ten biggest moments.'],
      ['c', 'Heirloom Hunt', 'Find an object that has been passed down and learn its story.'],
      ['r', 'The Interview', 'Record a 20-minute interview with a relative about their life.'],
      ['r', 'Cultural Museum', 'Visit a museum, a cultural center or a historical society.'],
      ['r', 'Neighborhood Roots', 'Visit a neighborhood connected to your family\'s history.'],
      ['r', 'Cook Together', 'Cook a family dish with a relative, side by side or on a video call.'],
      ['r', 'Family Tree Start', 'Build three generations of your family tree.'],
      ['r', 'Heritage Event', 'Go to a festival, service or event tied to your heritage.'],
      ['r', 'Grave and Gratitude', 'Visit where an ancestor is buried, or light a candle for them.'],
      ['e', 'Five Generations', 'Trace your family back five generations on any branch.'],
      ['e', 'Family Cookbook', 'Collect five family recipes with their stories into one document.', 5],
      ['e', 'Story Night', 'Gather family and have everyone tell one story about someone who came before.'],
      ['e', 'Archive Day', 'Scan or photograph 50 old family photos so they are safe.', 50],
      ['l', 'The Pilgrimage', 'Visit a town or country your family came from.'],
      ['l', 'Living History', 'Turn your interviews and photos into a short book or video and share it with family.']
    ],
    wild: [
      ['c', 'Ancestor Dish', 'Eat something your great-grandparents might have eaten.'],
      ['c', 'Old Letter', 'Read an old letter, card or diary from family.'],
      ['c', 'Surname Search', 'Look up the history of your last name.'],
      ['r', 'Elder Coffee', 'Have coffee or tea with the oldest person you know.'],
      ['c', 'Childhood Spot', 'Visit or look up a place from your childhood.'],
      ['c', 'Family Song', 'Learn a song your family sings or sang.'],
      ['r', 'Two-Way Story', 'Trade stories about grandparents with a friend.']
    ],
    lore: {
      short: 'Roots', title: 'How We Learned to Trace Our Roots', read: 4,
      body: [
        'In 1790, the United States took its first census. Officials on horseback counted about 3.9 million people. Those old census pages are still one of the best ways to find ancestors today.',
        'In 1892, Ellis Island opened in New York Harbor. Until it closed in 1954, about 12 million immigrants passed through it, and their names, ages and hometowns were written down. Many families can still find their arrival records.',
        'In 1953, James Watson and Francis Crick published the double-helix structure of DNA. Their work depended on an X-ray image made in the lab of Rosalind Franklin, whose contribution was not fully recognized until later.',
        'In 1976, Alex Haley published Roots, a book tracing his family back to a young man taken from Africa and enslaved in America. The 1977 TV miniseries became one of the most watched in American history and inspired millions of people to research their own families.',
        'In 2003, scientists finished the Human Genome Project, mapping the human genetic code. Since then, DNA tests have helped people find relatives they never knew existed.',
        'You do not need a lab or an archive to start. The best records are still the people around you. Ask them while you can.'
      ],
      quiz: [
        { q: 'When did Ellis Island open?', a: ['1892', '1790', '1920', '1954'], c: 0 },
        { q: 'Who wrote Roots?', a: ['Alex Haley', 'James Baldwin', 'Toni Morrison', 'Maya Angelou'], c: 0 },
        { q: 'Whose X-ray image was key to discovering the structure of DNA?', a: ['Rosalind Franklin\'s', 'Marie Curie\'s', 'Barbara McClintock\'s', 'Ada Lovelace\'s'], c: 0 },
        { q: 'In what year did the United States take its first census?', a: ['1790', '1776', '1850', '1900'], c: 0 },
        { q: 'Put these in order, oldest first.', order: [['1790', 'The first US census'], ['1892', 'Ellis Island opens'], ['1953', 'The DNA double helix is published'], ['1977', 'The Roots miniseries'], ['2003', 'The Human Genome Project is finished']] }
      ]
    }
  }
);

DATA.achievements.push(
  { id: 'ev_season', name: 'In Season', icon: '🍂', desc: 'Play a seasonal week.', gems: 10, test: (S) => Object.keys((S.events && S.events.seen) || {}).some(id => ['winter', 'newyear', 'bloom', 'summer', 'spooky', 'harvest'].includes(id)) },
  { id: 'ev_custom', name: 'Game Designer', icon: '✨', desc: 'Play a week you made with the AI game master.', gems: 15, test: (S) => ((S.events && S.events.customs) || []).some(t => S.events.seen[t.id]) },
  { id: 'ev_saga', name: 'Saga', icon: '🔁', desc: 'Finish a two-week saga.', gems: 25, test: (S) => ((S.events && S.events.history) || []).some(h => h.saga) }
);

/* ---------- poster art for these weeks (used by evArtSvg in view-events.js) ---------- */
DATA.evArt = {
  winter(r) {
    let s = '';
    for (let i = 0; i < 60; i++) s += `<circle cx="${(r() * 400) | 0}" cy="${(r() * 240) | 0}" r="${(0.8 + r() * 2.2).toFixed(1)}" class="fi drift" opacity="${(0.25 + r() * 0.5).toFixed(2)}" style="animation-delay:-${(r() * 9).toFixed(1)}s"/>`;
    s += '<path d="M-10 70 Q100 110 200 78 T410 86" fill="none" class="si" stroke-width="1.5" opacity=".5"/>';
    for (let i = 0; i < 16; i++) { const x = 6 + i * 26, y = 74 + Math.sin(i * 0.9) * 10 + (i % 2) * 6; s += `<circle cx="${x}" cy="${y.toFixed(1)}" r="5" class="${['fa', 'fb', 'fc'][i % 3]} tw" style="animation-delay:${(i % 4) * 0.4}s"/>`; }
    s += '<path d="M300 236 L340 140 L380 236 Z" class="fc" opacity=".35"/><path d="M312 200 L340 120 L368 200 Z" class="fc" opacity=".55"/><path d="M322 162 L340 104 L358 162 Z" class="fc" opacity=".8"/>';
    s += '<circle cx="340" cy="100" r="6" class="fa pulse"/>';
    return s;
  },
  newyear(r) {
    let s = '';
    const burst = (cx, cy, n, R, cls) => { let o = ''; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; o += `<line x1="${cx}" y1="${cy}" x2="${(cx + Math.cos(a) * R).toFixed(1)}" y2="${(cy + Math.sin(a) * R).toFixed(1)}" class="${cls}" stroke-width="2.4" stroke-linecap="round"/><circle cx="${(cx + Math.cos(a) * (R + 6)).toFixed(1)}" cy="${(cy + Math.sin(a) * (R + 6)).toFixed(1)}" r="2.2" class="fi tw" style="animation-delay:${(i % 5) * 0.3}s"/>`; } return `<g class="pulse">${o}</g>`; };
    s += burst(300, 70, 18, 44, 'sa') + burst(360, 150, 14, 28, 'sb') + burst(230, 40, 12, 22, 'sc');
    for (let i = 0; i < 40; i++) { const x = (r() * 400) | 0, y = (r() * 240) | 0; s += `<g class="drift" style="animation-delay:-${(r() * 9).toFixed(1)}s"><rect x="${x}" y="${y}" width="5" height="9" rx="1" class="${['fa', 'fb', 'fc'][i % 3]}" opacity=".7" transform="rotate(${(r() * 90) | 0} ${x} ${y})"/></g>`; }
    return s;
  },
  bloom(r) {
    let s = '<path d="M-20 240 Q60 120 150 150 T330 60" fill="none" class="sc" stroke-width="7" stroke-linecap="round" opacity=".45"/>';
    const flower = (x, y, R, cls) => { let o = ''; for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; o += `<circle cx="${(x + Math.cos(a) * R).toFixed(1)}" cy="${(y + Math.sin(a) * R).toFixed(1)}" r="${R}" class="${cls}" opacity=".9"/>`; } return o + `<circle cx="${x}" cy="${y}" r="${(R * 0.6).toFixed(1)}" class="fc"/>`; };
    for (let i = 0; i < 9; i++) s += `<g class="sway" style="animation-delay:-${i}s">${flower(150 + r() * 250, 30 + r() * 150, 6 + r() * 7, i % 3 ? 'fa' : 'fi')}</g>`;
    for (let i = 0; i < 26; i++) s += `<ellipse cx="${(r() * 400) | 0}" cy="${(r() * 240) | 0}" rx="4" ry="2.4" class="fa drift2" opacity=".7" style="animation-delay:-${(r() * 6).toFixed(1)}s"/>`;
    return s;
  },
  summer(r) {
    let s = '<circle cx="300" cy="96" r="70" class="fa"/><circle cx="300" cy="96" r="92" class="fa pulse" opacity=".18"/>';
    for (let i = 0; i < 5; i++) s += `<rect x="-10" y="${150 + i * 14}" width="420" height="5" rx="2.5" class="fb" opacity="${(0.75 - i * 0.12).toFixed(2)}"/>`;
    s += '<path d="M0 214 Q50 200 100 214 T200 214 T300 214 T400 214 V240 H0 Z" class="fc" opacity=".85"/>';
    s += '<path d="M40 200 L56 122 M56 122 q-30 4 -44 22 M56 122 q24 -14 44 -6 M56 122 q-6 -26 -26 -38 M56 122 q18 -22 40 -24" fill="none" class="si" stroke-width="3.4" stroke-linecap="round" opacity=".8"/>';
    return s;
  },
  spooky(r) {
    let s = '<circle cx="306" cy="74" r="50" class="fc" opacity=".85"/><circle cx="324" cy="64" r="44" class="fg2" opacity=".5"/>';
    s += '<path d="M0 240 V196 L40 188 L40 150 L70 132 L100 150 L100 188 L150 180 L150 160 L180 140 L210 160 L210 200 L400 210 V240 Z" class="fg"/>';
    for (let i = 0; i < 3; i++) { const x = 60 + i * 90; s += `<path d="M${x} 112 q12 -10 24 0 q12 -10 24 0" fill="none" class="si" stroke-width="2.4" opacity=".7" transform="translate(${(r() * 30) | 0},${(r() * 30) | 0})"/>`; }
    s += '<ellipse cx="320" cy="206" rx="30" ry="24" class="fa"/><path d="M308 200 l6 6 l-10 0 Z M326 200 l6 6 l-10 0 Z M306 214 q14 8 28 0" class="fg"/><rect x="316" y="178" width="6" height="8" class="fb"/>';
    for (let i = 0; i < 14; i++) s += `<circle cx="${(r() * 400) | 0}" cy="${(r() * 120) | 0}" r="1.4" class="fb tw" style="animation-delay:${(r() * 3).toFixed(2)}s"/>`;
    return s;
  },
  harvest(r) {
    let s = '<rect x="-10" y="176" width="420" height="80" class="fb" opacity=".35"/>';
    for (let i = 0; i < 7; i++) { const x = 40 + i * 52, h = 70 + (i % 3) * 14; s += `<path d="M${x} 230 L${x} ${230 - h}" class="sa" stroke-width="4"/><ellipse cx="${x}" cy="${230 - h}" rx="7" ry="16" class="fa"/><path d="M${x} ${238 - h} l-12 -12 M${x} ${244 - h} l12 -12" class="sa" stroke-width="3" stroke-linecap="round"/>`; }
    for (let i = 0; i < 22; i++) s += `<path d="M0 0 q6 -10 12 0 q-6 10 -12 0" transform="translate(${(r() * 400) | 0} ${(r() * 160) | 0}) rotate(${(r() * 360) | 0})" class="${i % 2 ? 'fa' : 'fc'} drift" opacity=".75" style="animation-delay:-${(r() * 9).toFixed(1)}s"/>`;
    s += '<circle cx="330" cy="64" r="34" class="fc" opacity=".6"/>';
    return s;
  },
  thrift(r) {
    let s = '';
    for (let i = 0; i < 9; i++) { const x = 220 + (i % 3) * 52, y = 40 + Math.floor(i / 3) * 52; s += `<g class="sway" style="animation-delay:-${i * 0.7}s"><circle cx="${x}" cy="${y}" r="20" class="${['fa', 'fb', 'fc'][i % 3]}"/><circle cx="${x}" cy="${y}" r="13" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="2"/></g>`; }
    s += '<path d="M20 200 L80 140 L150 140 L150 210 L20 210 Z" class="fa" opacity=".45"/><circle cx="56" cy="168" r="6" class="fg"/>';
    s += '<path d="M60 150 Q20 100 70 70" fill="none" class="si" stroke-width="2.4" stroke-dasharray="4 5" opacity=".7"/>';
    return s;
  },
  roots(r) {
    let s = '<circle cx="200" cy="80" r="76" class="fb" opacity=".55"/><circle cx="160" cy="70" r="46" class="fb" opacity=".6"/><circle cx="250" cy="64" r="52" class="fb" opacity=".5"/>';
    s += '<path d="M190 240 L194 120 Q196 100 186 86 M196 130 Q220 110 236 96" fill="none" class="sa" stroke-width="12" stroke-linecap="round"/>';
    const root = (x1, y1, dx, dy) => `<path d="M${x1} ${y1} q${dx / 2} ${dy / 3} ${dx} ${dy}" fill="none" class="sa" stroke-width="3" stroke-linecap="round" opacity=".7"/>`;
    for (let i = 0; i < 9; i++) s += root(194, 214, (r() - 0.5) * 260, 20 + r() * 26);
    for (let i = 0; i < 16; i++) s += `<circle cx="${(120 + r() * 170) | 0}" cy="${(16 + r() * 120) | 0}" r="3" class="fc tw" style="animation-delay:${(r() * 3).toFixed(2)}s"/>`;
    return s;
  }
};
