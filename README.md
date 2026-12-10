# IRL Online

**Your real life, played like an MMORPG.** Every real thing you do (drinking water, going to class, doing laundry, texting a friend) is a quest that pays XP, gold and loot. Your day gets a grade. Your habits build a life rating with ranks from Iron to Legend, and Future Sight shows where you are headed if you keep going, coast, or stop.

Built for an ADHD brain: instant rewards, visible time, tiny first steps, no shame when you fall off. You respawn.

No ads, no microtransactions, no tracking. Open source and yours.

---

## What's in the game

| | |
|---|---|
| **Weekly events** | Every Monday you pick one of three face-down cards, and it becomes your week: Film, Flavor, Silicon, Self, Spark, the Wild, Sound, the City, Canvas, Play, the Cosmos, Water, Good, Ink, Discovery or Making. Each week has its own poster art, typeface and colors, 20+ missions from quick hits to legend-tier asks, a scratch-card wildcard every day, and a lore story with a timeline quiz (NVIDIA, the birth of hip-hop, Apollo 11, Bob Ross and more). 100% clears the week, the ladder runs to Mythic at 1000%, and there is more on offer than anyone can finish. Cards come in Standard, Foil, Prismatic and Mythic editions that multiply rewards, and finished missions can hit a jackpot. Your Passport collects every week you played, with your notes. |
| **Heart path** | Its own page for meeting someone: six chapters from Main Character Energy to Keep the Spark, social reps you log in one tap with a weekly goal, a Charm rank, research notes on why each habit works, and four Heart habits you can add to your routine. |
| **Daily score and grade** | Every day is scored 0 to 100 from your routine (65%) and your vitals: sleep, water, steps, meals (35%). Grades go F, D, C, B, A, S, S+. Score 50 or more to **clear the day**. |
| **Life rating and ranks** | A running average of your daily scores: Iron, Bronze, Silver, Gold, Platinum, Diamond, Master, Legend. |
| **Future Sight** | Your rating history plus four futures: Peak, Current pace, Realistic, and If you stop. A what-if slider shows where any daily average would take you. |
| **Town days** | Weekends by default. The game pauses: no streak loss, no rating change. You can still play, shop and open chests, and you bank **Rested XP** that doubles your XP the next day. |
| **Quests** | A routine you build from 73 library quests (by time of day, with tiny versions and if-then plans), one-off quests with steps, weekly quests, schedule blocks, daily bounties. |
| **Stats** | Strength, Vitality, Intellect, Spirit, Charisma, Discipline. Each levels from its own quests. |
| **Loot** | Critical hits, combos, drops in six rarities with a pity timer, chests, a daily spin wheel, login rewards, eggs that hatch into pets with bonuses. |
| **Hero legends** | 12 original hero archetypes like The Night Warden (martial arts, study, bedtime) and The Steward (laundry, tidy, outfits). Each awards Bronze, Silver, Gold and Mythic trophies. |
| **Bosses** | A weekly boss whose HP your XP chips away, plus project bosses for big things like finals or applications. |
| **Season pass** | A free 30-tier track every month. |
| **Skill tree** | 14 perks across Fortune, Discipline and Spirit, one point per level. |
| **Party** | The people you talk to: notes, facts to remember, gift ideas, birthdays, bond levels, and reminders before a bond fades. |
| **Codex** | Notes, journal, a brain-dump inbox you sort into quests or notes. |
| **Wardrobe** | Outfit loadouts with photos, tomorrow's outfit planner, and a laundry station with wash and dry timers. |
| **Schedule** | Your weekly timetable. Import it from a photo (AI), pasted text, or a calendar `.ics` file. |
| **Goals** | Goals with deadlines become timelines with an ideal pace line, checkpoints and on-pace XP bonuses. |
| **Toolkit** | Brain dump, task shattering, a 2-minute "just start", box breathing, 5-4-3-2-1 grounding, HALT check, if-then plans, thought reframes, 3 good things, a dopamine menu, a self-compassion break, WOOP and a weekly review. |
| **Emails** | Morning briefing, evening debrief, and a Sunday weekly report, built to look clean in Gmail on a phone. |
| **Trackers** | Water, steps, sleep, meals, mood and energy, calories, protein, caffeine, plus any custom tracker you add. |

## Why it's built this way

- **Point of performance.** Russell Barkley describes ADHD as a problem of *doing* what you know rather than *knowing* what to do. So the game puts reminders, timers, the next quest and rewards right where the action happens: the focus card at the top of Today (one next quest, one big Done button), visible focus timers, instant XP. Everything else on Today folds into drawers that remember whether you left them open. ([source](https://www.simplypsychology.org/adhd-future-blindness.html))
- **If-then plans.** Any routine quest can carry an implementation intention ("If I finish dinner, then I lay out my outfit"). Research by Gawrilow and Gollwitzer found if-then plans improved executive function in children with ADHD. ([source](https://www.socmot.uni-konstanz.de/node/96))
- **CBT for adult ADHD.** The toolkit borrows from the core modules of Safren's CBT program: organizing and planning, reducing distractibility, adaptive thinking. ([source](https://chadd.org/attention-article/mastering-your-adult-adhd/))
- **Fresh starts.** Mondays and the 1st of the month give +15% XP, because temporal landmarks make people more likely to start on their goals. ([source](https://pmc.ncbi.nlm.nih.gov/articles/PMC4839284))
- **No shame spirals.** Survival mode for rough days, streak freezes, tiny versions worth half credit, a Hard Mode buff that pays *more* XP when your energy is low, a recap screen for things you forgot to log, and a Respawn bonus when you come back after a break.

IRL Online is a game, not treatment. If you're struggling, talk to a professional.

---

## Deploy it (about 5 minutes, all in the browser)

You only need the GitHub website and the Cloudflare dashboard. Nothing to install.

### 1. Connect the repo to Cloudflare

1. Open the [Cloudflare dashboard](https://dash.cloudflare.com) and go to **Workers & Pages**.
2. Click **Create**, then **Import a repository** (Workers), and pick **irl-online** from GitHub.
3. Leave the build settings as they are. The deploy command is `npx wrangler deploy`.
4. Click **Deploy**.

That's it. `wrangler.jsonc` already sets up everything: the app, cloud saves (Durable Objects), Workers AI and the email timer. Your game is live at `https://irl-online.<your-subdomain>.workers.dev`. Every push to `main` redeploys it.

### 2. Put it on your phone

- **iPhone:** open the URL in Safari, tap **Share**, then **Add to Home Screen**.
- **Android:** open it in Chrome, tap the menu, then **Install app**.

It opens full screen like a real app and works offline.

### 3. Turn on emails (optional)

1. Sign up at [resend.com](https://resend.com) **with the Gmail address you want the emails sent to**.
2. In Resend, go to **API Keys**, then **Create API Key**, and copy it.
3. In Cloudflare, open your **irl-online** Worker, then **Settings**, then **Variables and Secrets**, then **Add**. Pick type **Secret**, name it `RESEND_API_KEY`, paste the key, and deploy.
4. In the app, open **Settings** (gear icon), then **Cloud sync and email**. Turn on **Sync across devices** and **Send me emails**, enter the same email address, pick your morning and evening times, and tap **Send test**.

Resend's free test sender (`onboarding@resend.dev`) can only email the address you signed up with, which is exactly what you want here. To send from your own domain, verify it in Resend and add a variable `EMAIL_FROM` like `IRL Online <game@yourdomain.com>`.

### 4. Use it on more than one device (optional)

In **Settings**, under **Cloud sync and email**, tap **Show sign-in QR**. Point your phone's camera at the code and tap the link, and your save opens there. On iPhone the Home Screen app keeps its own storage, so if it opens to a new game, tap **I already have a save**, then **Scan QR code**. You can also copy the **save code** and paste it under **Sign in to an existing save**. Treat the QR and the code like a password.

The camera scanner uses [jsQR](https://github.com/cozmo/jsQR) (Apache-2.0, license in `public/vendor/jsQR-LICENSE.txt`). The QR codes themselves are drawn by `public/js/qr.js`, which has no dependencies.

---

## How it works under the hood

```
public/                 The app (no build step, plain HTML, CSS and JavaScript)
  index.html
  css/app.css           Design system and every screen's styles
  fonts/                Big Shoulders Display and Silkscreen (Open Font License), hosted with the app
  js/data.js            Game content: quests, legends, items, perks, pets, bosses, tips
  js/core.js            Game engine: scoring, XP, loot, streaks, rollover, projections
  js/fx.js              Sounds (synthesized, no audio files), haptics, particles
  js/charts.js          Hand-built SVG charts
  js/ui.js              HUD, navigation, sheets, celebrations
  js/view-*.js          The five screens plus Settings and onboarding
  js/email.js           Email templates (shared by the app and the Worker)
  js/app.js             Boot, events, reminders, cloud sync
  js/data-events*.js    The 24 weekly events (6 seasonal) and the Heart path content
  js/data-dates.js      Date ideas for the Heart path
  js/events.js          Weekly event and Heart path engine
  js/view-events.js     Event screens, poster art, draw, scratch cards, lore quizzes
  js/qr.js              QR code maker for the sign-in code (loaded on demand)
  vendor/jsQR.js        QR scanner library (loaded only when you scan)
  js/crash.js           Catches errors and reports them (see below)
  js/phone.js           Push notifications, Apple Health Shortcut, photo sync
  js/gm.js              The AI game master: tell the game, custom weeks, weekly coach
  js/wrapped.js         Monthly and yearly Wrapped
  js/backups.js         Restore points
  sw.js                 Offline support
src/worker.js           Cloudflare Worker: saves, emails, AI, crash logs, push, Health, photos
src/webpush.js          Push message encryption and signing (no libraries)
src/push-rules.js       Which reminders are due, checked every 15 minutes
src/ai-game.js          AI game master prompts, and strict checks on everything the AI sends back
tests/                  Automatic tests (run on GitHub on every push)
wrangler.jsonc          Cloudflare config
```

- **Local-first.** Everything saves instantly to your device, so every tap is instant. Cloud sync is optional and happens in the background.
- **Photos** are kept on each device (IndexedDB). With sync on, they are also copied to your Worker so your other devices show them. Turn that off in Settings with *Sync photos too*.
- **Day rollover** happens at 4 am by default, so late nights count for the right day. You can change it in Settings.
- **AI features** use Cloudflare Workers AI's free daily allowance: reading a schedule from a photo, and breaking a task into steps. Without AI, task shattering falls back to built-in templates.

## Make it yours

Everything is editable on the GitHub website. Open a file, click the pencil, commit, and Cloudflare redeploys.

- **Add quests, legends, items, rewards or tips:** `public/js/data.js`
- **Change scoring or XP math:** `public/js/core.js` (look for `computeScore` and `award`)
- **Change colors or fonts:** the top of `public/css/app.css`. Themes only change colors; type, spacing and corner sizes are shared.

After you push a change, reload the app twice. The first reload fetches the new files in the background, and the second one shows them.

## Phone features

- **Push notifications** (Settings → Notifications). Reminders arrive even when the app is closed: quest times, a morning plan, streak at risk in the evening, and the weekly event (Monday draw, wildcard before it expires, the last day). Quiet hours, and never more than two at once. Nothing to set up in Cloudflare: the Worker makes its own push keys the first time. On iPhone this needs iOS 16.4 or newer and the app added to your Home Screen (Share → Add to Home Screen), then turned on from there.
- **Apple Health** (Settings → Apple Health). An iPhone Shortcut sends your steps, sleep and workouts to the Worker every evening; the app picks them up and pays XP the same as logging by hand. The app shows the exact steps to build the Shortcut.
- **Photo sync.** See above.

## Weekly events, seasons and sagas

- **24 weeks.** Six are seasonal and only show up in their season: Winter Lights (December), Fresh Starts (early January), Bloom (spring), Long Days (summer), Spooky (October) and Harvest (November). When one is in season it is always one of Monday's three cards, marked SEASON.
- **Sagas.** Love this week? On the event page, turn it into a two-week saga: next Monday you skip the draw, every mission resets so you can do it again, your percent carries over, and two extra medals open at 1500% and 2000%.
- **Heart path.** Anyone in your Party marked Crush, Dating or Partner shows up on the Heart path, and logging a date or plans with them counts as a Heart rep. The date idea generator filters by cost and vibe and saves ideas as quests.
- **Wrapped.** Stats → Wrapped plays your month or year as a story (XP, days cleared, best run, top quest, events, people) and ends on a card you can save or share. Today offers last month's Wrapped on the first three days of each month.
- **Emails** now include this week's event progress, and the Sunday report includes your weekly coach recap.
- **Restore points** (Settings → Your data). Each device keeps a copy of your save from the start of each of the last 7 days. With sync on, your Worker also keeps the save from before each day's first sync for 10 days, plus 5 you make by hand. Restoring keeps your current game as a restore point too, so it can be undone.

## The AI game master

Uses Workers AI on your Worker (free daily allowance, already set up by `wrangler.jsonc`).

- **Tell the game** (the + button). Say what you did in plain words: "drank two waters, went to the gym, called Mom". It becomes quests, water, wins, social reps and event missions, and you tick what is right before anything counts. Without AI it still matches quest names, water, steps and sleep.
- **Make your own week** (on the Monday draw, or in the Passport). Describe a week in a few words and get 25 missions, 7 wildcards, a lore story and a quiz. A second AI pass fact-checks the quiz and drops what it cannot confirm, and the lore is labeled as AI-written. If this week is already drawn, it becomes one of next Monday's cards.
- **Weekly coach** (Stats, and Today on Sunday evening and Monday). Three wins, one pattern and two small experiments for next week. Without AI it is made from your numbers.

## Tests and crash reports

- **Tests run on every push.** GitHub runs the whole test suite in the cloud (the **Actions** tab of the repo). A green check next to a commit means the game engine, the Worker, offline reloads, QR sign-in, weekly events and crash reports all still work. A red X means something broke; open it to see which check failed. Screenshots from the run are attached to it.
- **Crash reports.** If the app hits an error on any of your devices, it is saved on that device (**Settings → About → Recent errors**) and written to the Cloudflare logs (**Workers & Pages → irl-online → Logs**). Only the error message, the screen, the app version and the browser name are sent.

## License

MIT. See `LICENSE`.
