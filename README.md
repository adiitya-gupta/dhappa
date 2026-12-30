# Dhappa

**"Kal se pakka" ends today.**

Friends keep saying "from tomorrow, for sure", and the plan dies in the group chat. Dhappa finds the hour when everyone is free, picks something small, and checks that you really met.

"Dhappa!" is what you shout when you tag someone in hide and seek.

**Live app:** https://dhappa.pages.dev (no login, opens in any browser, and "Install app" on the first screen puts it on your home screen)

**Report with screenshots:** [docs/Dhappa_Report.pdf](docs/Dhappa_Report.pdf)

## Run it on your computer
You need [Node.js](https://nodejs.org) 22 or newer. Double-click `start.bat`, or:

```
npm install
npm start
```

Open http://localhost:8787. One command runs both the app and its server. Open it in two browsers to see friends update live.

## Put it online
Run `npx wrangler login` once, then `npm run deploy`. You need a free [Cloudflare](https://dash.cloudflare.com/sign-up) account. It publishes two parts: the server (`dhappa-server`), and the app at a short `pages.dev` address, which passes every `/api` call to the server.

## Modules
| Module | What it does |
|---|---|
| **First steps** | A 4-step checklist, one hint per tab, a "?" on every tab, and a guided sample |
| **My week** | Mark your busy hours once. Friends see free or busy, never why |
| **Chal?** | Suggests the best common hour and an easy activity. One tap asks everyone |
| **Meet number** | The first to arrive shows a 3-digit number, and friends type it in |
| **Toli** | A live group of up to 8 friends, a map of shared free time, and every meet-up so far |
| **Bahana of the Week** | Share an excuse, vote for the best one, and the winner brings the chai |
| **Dhappa and comeback** | Tag a friend who has gone quiet. Coming back earns the most |
| **Plan B and skip predictor** | A tiny option for a bad day, shown when you're likely to skip |
| **Play** | Chidiya Ud, Statue and Ludo Run, played with your body |
| **Me** | How fast you come back, 4 weeks, food without counting, 12 simple moves |

## Code map
| Folder | What is inside |
|---|---|
| `shared` | `meet.ts` finds the common hour, `toli.ts` holds the group rules, `bahana.ts` holds the weekly vote. Used by both the app and the server |
| `worker` | The server: one live room per toli |
| `pages` | The short web address, which connects the app to the server |
| `src/core` | App logic: plans, predictor, reading Hinglish, saved data, connection, the phone's Back button, install |
| `src/ui` | Screens |
| `src/art` | Drawings made in code |
| `tests` | Checks for the logic |

## How the server works
It is a Cloudflare Worker. Each toli is its own small room (a Durable Object) with its own storage. Phones keep one live connection (WebSocket) and get changes straight away. There is no login: joining gives your phone a secret key, and the server keeps only a hash of it. The app works offline and sends missed days when it reconnects. A room unused for 90 days is deleted.

## How it picks a time (`shared/meet.ts`)
A week is seven numbers, with one on/off switch per hour. For each hour in the next 7 days, it lists who is free and adds up each person's chance of turning up. That chance comes from their own past plans at that time of day, mixed with a starting guess while there is little history. Later days lose a little. The highest total wins, and the card says why.

## The AI, all on your phone
- **Skip predictor** (`src/core/predict.ts`): logistic regression trained on your own days. In a simulation of 150 made-up people, its error was 0.216, against 0.247 for guessing each person's average.
- **Reading reasons** (`src/core/classify.ts`): a Naive Bayes text model. It understood 28 of 32 new English and Hinglish sentences. Health words use a fixed list and always lead to rest.

## Privacy and limits
Friends see your name, look, free hours, days moved and game scores. They see a bahana only if you share it, and words about illness or pain are never shared. Food and predictions stay on your phone. Meet-ups are checked with a number, but friends could still share it by message. Solo activity is self-reported. There are no push notifications, so plans and dhappas can be sent on WhatsApp, and "Remind me" adds the plan to the phone's calendar. General fitness tips, not medical advice.

## Credits
React, Zustand, Vite, vite-plugin-pwa, Vitest (MIT), Wrangler (MIT or Apache-2.0). Plus Jakarta Sans (SIL Open Font License). Characters, icons and sounds were made in code for this project.
