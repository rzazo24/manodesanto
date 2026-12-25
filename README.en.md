# Mano de Santo

[Español](README.md) · **English**

*Shake well before killing.*

[![A blue apothecary’s bottle labelled “Mano de Santo. Shake well before killing”](public/compartir-en.jpg)](https://manodesanto.vercel.app/en/)

A daily deduction game, in Spanish and English. An apothecary’s shop in Madrid, 1890: every day a corpse turns up, along with three suspects, three poisons and three places. Find out who did it, with what and where.

**[Play at manodesanto.vercel.app/en](https://manodesanto.vercel.app/en/)**. The first case comes out on 1 January 2027; until then, you can practise with the tutorial and three practice cases.

*Mano de santo*, literally “a saint’s hand”, is what Spanish speakers call a remedy that works wonders. Here, results vary.

## How to play

- Each suspect goes with a different poison and a different place. Only one of them is guilty.
- There are four clues and a coroner’s report. Use them to fill in the grid: ✗ to rule out, ✓ to confirm.
- Everything can be deduced and nothing is guesswork: each case has exactly one solution and never forces you to try your luck.
- The case is the same for everybody and changes at midnight, Madrid time.
- The game can be played in Spanish or English: switch languages on the cover.
- It runs in the browser, with no account. Your progress and streak are saved on your own device.

![The half-filled grid, with ✗ and ✓, next to the four clues and the coroner’s report](docs/captura-en.png)

*A test case, half solved.*

## Installing it

It is a web app (PWA): you can install it on a phone or a computer without going through any app store. It opens in its own window and, after the first visit, works offline.

- **Android and desktop (Chrome or Edge):** the “Install” button on the cover.
- **iPhone and iPad:** in Safari, **Share → Add to Home Screen**. The app keeps its own streak, separate from Safari’s, so it is best to pick one and stick to it.

## Under the hood

Vite and TypeScript, with no backend and no runtime dependencies. The code, its comments and the project notes are in Spanish.

- **Generator:** it builds each case from the date and a seed. It throws out any case with redundant clues, any that gives the culprit away too soon and any that looks too much like the previous day’s.
- **Two independent checks:** one tries every combination to confirm that there is only one solution; the other solves the case step by step, as a person would. Those steps become the final explanation.
- **Two languages:** the case is generated in Spanish and retold in English, with the same facts and the same solution.
- **Tests:** they go through 1,000 consecutive days, and also check that the English clues say the same as the Spanish ones.

The logic is in [`src/logica`](src/logica) and the interface in [`src/ui`](src/ui).

## On your computer

Tested with Node 24.

```sh
git clone https://github.com/rzazo24/manodesanto.git
cd manodesanto
npm install
npm run dev
```

Before opening day you will see the waiting notice. To play a particular day, add the date to the address: `http://localhost:5173/?dia=2027-01-01`.

| Command | What it does |
| --- | --- |
| `npm test` | Runs all the tests |
| `npm run casos -- 2027-01-01 3` | Prints three test cases in Spanish, with solution and steps |
| `npm run build` | Builds the site into `dist/` |

The cases you see locally are test cases: the ones on the website come from a seed that is not in the repository, so there are no solutions here to spoil. To build the site you need a seed of your own, any text will do, in `.env.local`:

```
VITE_SEMILLA=any-text
```

## Credits and licence

All texts and characters are original; any resemblance to real deceased persons is bad luck.

The project is released under the [MIT licence](LICENSE). The typefaces have their own: they are Abril Fatface, Old Standard TT and Sofia Sans Extra Condensed, under the OFL (in [`public/fuentes`](public/fuentes)).
