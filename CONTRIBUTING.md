# Contributing to Skywake

For a bug report, include the game version, browser, screen size, mode, turn style and the shortest sequence of actions that reproduces the problem. A fresh test voyage is ideal. Public reports and screenshots should be free of personal data.

## Make a change

Fork the project, create a branch, then edit the source. Use Node.js 22 for the commands below. The repository includes all build inputs.

```sh
git switch -c my-change
node scripts/build.cjs --check
node --test tests/game.test.cjs
# Edit the sources, then regenerate and verify the playable file.
node scripts/build.cjs
node scripts/build.cjs --check
node --test tests/game.test.cjs
git diff --check
```

Open `Skywake-4.1.html` directly in a browser to play your changes. Send a pull request with the relevant source, tests and regenerated HTML. Explain how to try it, what you checked and any known limits. Include a small and a large viewport capture for layout changes.

## Where things live

| Files under `src/` | Purpose |
| --- | --- |
| `engine.js` | Stories, world map, original rules, action log and save replay |
| `tactics.js`, `initiative.js` | Night fair, equipment, Focus, shared queue, stations, weapons and research |
| `sky.js`, `cast.js`, `board.js` | SVG primitives, scenery, portraits, icons and hex chart |
| `actors.js`, `company.js`, `duel.js`, `stage.js` | Character parts, poses, effects and impact timing |
| `bridge.js`, `panels.js`, `ui.js` | Deck layout and motion, choices, navigation, input, audio and storage |
| `style.css`, `three.css`, `bridge.css`, `revision.css` | Styles in cascade order |

`scripts/build.cjs` joins classic scripts into one scope and embeds the styles, font bytes and notices. Keep the build deterministic. Gameplay must work from a local file with networking disabled. Use original artwork or provide a compatible license, source and attribution for each new asset.

## Saves and rules

Saves record the starting configuration, seed, ordered actions and version markers. The game validates these inputs and replays them. Changes to turn order, RNG consumption, costs or gear can change an old voyage even when the JSON still parses. Preserve earlier replay behavior or add an explicit migration boundary and a regression test. Keep simulation independent of animation timing.

`tests/game.test.cjs` exercises the build, migrated battles, mid-turn saves, handoffs, invalid data and 60 pairs of seeded playthroughs. Add a focused case when changing a rule. The seeds exercise fixed routes and do not measure difficulty.

## Browser checks

- Disconnect from the network and open the HTML from disk. Check the console and network panel. Start a voyage and a Night fair run.
- Try both turn styles. Use two heroes in pass-and-play and verify the handoff after consecutive hero turns. Export after a secondary action, reimport and finish the turn. Check the target, HP, Focus and rolls.
- On a narrow viewport such as 320 × 568, select each foe, read the odds and reach the actions. Compare a drop, stash it, equip it between fights and reload. Repeat on desktop using the keyboard.
- Check reduced motion and regular animation. An extra tap during an attack should not spend a second action. Reloading should retain the committed result.
