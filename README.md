# best-card-game-20261218-0000

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/keigorou1999-arch-ai/best-card-game-20261218-0000/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/keigorou1999-arch-ai/best-card-game-20261218-0000/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Exact Postage** is a duel of postage stamps for one player against Mr. Ottoline Pike, Postmaster of the Owlpen sorting office. You both stick stamps on one shared letter. Make the total exactly the postage and the letter is sent: Pike loses that letter's reward in standing (+2 if your last stamp is from the letter's route series). Go over and you lose the excess. A stamp of the same series as the one below it counts double. Each series has a Refund stamp worth −3. Instead of playing, you can hold: bin one stamp, draw one, and pay 1 standing. If both players hold in a row, the letter is withdrawn. Pike keeps two of his five stamps face up, so you can see which remainders he can seal. Both players start with 12 standing, and the first to reach 0 loses.

- Four series, each with its own colour, corner shape and engraved picture: Heron (blue ▲), Lighthouse (red ●), Fern (green ■), Comet (ochre ★). Values 1–9 plus a −3 Refund, 40 stamps in all.
- Twelve letters, from Wexmoor (15 postage, 3 standing) to Marrowby (31 postage, 5 standing).
- Hover over a stamp to see what it would do: *Seals! Pike −6*, *Over by 2: you −2*, or *Leaves 5 — Pike shows it!*
- Mouse, or keys: 1–5 / ← → to choose a stamp, Enter to stick it, H to hold, Esc to cancel, M to mute.
- Plain ES modules on a canvas, with no library, no asset files and no network requests. Every picture is drawn in code and every sound is synthesised with Web Audio.

## Run it

```sh
node serve.ts                                   # then open http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes the hand-in (game/, screenshots/, dossier.json)
```

The screenshots are the game's own scenes: `?shot=table`, `?shot=title`, `?shot=win` and `?shot=loss` replay a seeded match under the real rules.

---

<sub>Entered on [make.fun](https://make.fun/?ref=az2f4pjc&utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
