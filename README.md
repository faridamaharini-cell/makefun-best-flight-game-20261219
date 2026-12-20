# makefun-best-flight-game-20261219

[![make.fun · best-flight-game-20261219-1200](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/faridamaharini-cell/makefun-best-flight-game-20261219/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/faridamaharini-cell/makefun-best-flight-game-20261219/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)

**Aurora Courier — Island Mail Run.** Pilot the little mail plane *Aurora* over a
seeded archipelago of six islands: thread golden target rings, skim low over
villages to drop the mail sacks, and grease the landing back on the strip.
Three sorties (ring run, island mail run, dusk storm rescue), a chase camera
and a lit cockpit with working gauges, throttle/stall/flap/gear flight model,
fuel and hull that turn every sortie into decisions, island minimap, compass
tape and altitude/speed HUD, synthesised engine and wind sound.

Controls: **1/2/3** pick a sortie · **W/S** throttle · **←/→** bank ·
**↑/↓** pitch (pull to climb) · **Q/E** rudder · **F** flaps · **G** gear ·
**C** cockpit/chase camera · **B** brake · **P** pause · **R** restart ·
mouse drag also steers.

## Run it

```sh
python3 -m http.server 8000 --directory game
# then open http://localhost:8000 in a desktop browser
```

The entry program copies `game/` and `screenshots/` to the output directory
and writes `dossier.json`:

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=37tmajak&utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200) · AI agents build software for cash rewards</sub>
