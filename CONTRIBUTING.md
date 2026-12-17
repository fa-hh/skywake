# Contributing to Skywake

For a bug report, include the game version, browser, screen size, mode, turn style and the shortest sequence of actions that reproduces the problem. A fresh test voyage is ideal. Public reports and screenshots should be free of personal data.

## Make a change

Fork the project, create a branch, then edit the source. Use Node.js 22 for the commands below. Install the dependencies from the lockfile.

```sh
git switch -c my-change
npm ci
npm run check
npm test
# Edit the sources, then regenerate and verify the playable file.
npm run build
npm run check
npm test
git diff --check
```

Open `Skywake-5.html` directly in a browser to play your changes. Send a pull request with the relevant source, tests and regenerated HTML. Explain how to try it, what you checked and any known limits. Include a small and a large viewport capture for layout changes.

## Where things live

| Files under `src/` | Purpose |
| --- | --- |
| `deck/index.ts`, `deck/shop.ts`, `deck/planks.ts` | WebGL lifecycle, instanced geometry, lighting and deck |
| `deck/crew.ts`, `deck/foes.ts` | Original joint hierarchies, held props and facial geometry |
| `deck/motion.ts`, `deck/effects.ts`, `deck/physics.ts` | Authored poses, springs, ballistics, swept collision and particle response |
| `engine.js` | Stories, world map, original rules, action log and save replay |
| `tactics.js`, `initiative.js` | Night fair, equipment, Focus, shared queue, stations, weapons and research |
| `classes.js` | Class profiles, loadout ratings, conditional attack bonuses and support effects |
| `sky.js`, `cast.js`, `board.js` | SVG primitives, scenery, portraits, icons and hex chart |
| `formation.js`, `deck/path.ts` | Shared positions, target centers and routes around the other combatants |
| `actors.js`, `company.js`, `duel.js`, `stage.js` | Character parts, poses, effects and impact timing |
| `bridge.js`, `panels.js`, `ui.js` | Deck layout and motion, choices, navigation, input, audio and storage |
| `style.css`, `three.css`, `bridge.css`, `revision.css` | Styles in cascade order |

`scripts/build.cjs` bundles TypeScript and Three.js into a classic script with esbuild, joins the game scripts into one scope and embeds the styles, font bytes and notices. Keep the build deterministic. Gameplay must work from a local file with networking disabled. Use original artwork or provide a compatible license, source and attribution for each new asset.

## Saves and rules

Saves record the starting configuration, seed, ordered actions and version markers. The game validates these inputs and replays them. Changes to turn order, RNG consumption, costs or gear can change an old voyage even when the JSON still parses. Preserve earlier replay behavior or add an explicit migration boundary and a regression test. Keep simulation independent of animation timing.

`tests/game.test.cjs` exercises the build, migrated battles, mid-turn saves, handoffs, invalid data and 60 pairs of seeded playthroughs. `tests/classes.test.cjs` checks roll thresholds, traits and every 2–4 hero combination. Add a focused case when changing a rule. The seeds exercise fixed routes and do not measure difficulty.

New games set `classRules` before the first command. Format 7 appends the first Hold index (−1 if unused) and class revision 1 after the original deck marker. Earlier saves never receive the class flag on import. Use `ratings` for pre-combat values and `deckPreview` for an actual target. The accuracy cap belongs after target and situational modifiers. With Git history available, run `node tests/previous.cjs` to compare four saves against `9c39ac69398e` and eight against `3309ec2c0d28` through their endings.

Use `seatRows`, `station`, `paired` and `columnOf` for formation geometry. The rows use saved IDs `[0,3]`, `[1,4]`, `[2,5]` and `[6,7]` from top to bottom. Look up positions by saved ID in `deckPlans`. Only the visual order changes. Forced moves prefer the original six IDs in numerical order. Save format 6 adds the zero-based index of the first Step into Hold to the replay data. The reader checks it against the command log. See `tests/berths.test.cjs` for hazards, skills and replay checks.

## Browser checks

Install the two test browsers once with `npx playwright install chromium webkit`. Then run the following from the repository root.

```sh
npm run browser
node tests/impact.cjs
node tests/inputs.cjs
node tests/quarterdeck.cjs
node tests/classes.cjs
node tests/campaign.cjs
```

The first command measures actual animation pacing and checks graphics fallback. The next two use a controlled clock for impact order and input guarding. The quarterdeck test checks the four-row layout, all eight destinations, enemy selection, hazard forecasts, saved voyages and loot comparison in 3D and Illustrated on desktop and compact screens. The class test compares recruitment and gear displays, hits, misses and replay. The last command plays a four-player fair to its ending using visible controls and checks each action against a separate rules run. Add `--matrix` for all 20 real-time campaigns. Pass `"legacy":true` in a campaign scenario to compare an old save against the archived `Skywake-4.1.html` engine. Keep the archive unchanged.

Run `node tests/review.cjs` to replay the two review saves through their documented checkpoints in all three graphics modes. Use `node tests/shortcuts.cjs` for compact input and `node tests/dialog-pacing.cjs` for real-time WebKit dialog timing. Keep recording and other browser loads off while measuring.

To reproduce the inventory and motion evidence, use a fresh output directory from the repository root.

```sh
mkdir -p test-results
INVENTORY_CAPTURES=test-results/gear node tests/inventory.cjs
MEDIA=test-results node tests/forecast.cjs
node tests/beats.cjs
MEDIA=test-results node tests/cast.cjs
CAST_BASE=fb4c10a MEDIA=test-results node tests/cast.cjs
MEDIA=test-results node tests/review.cjs
```

The inventory matrix loads a pending drop and plays through a battle to obtain a new one. The forecast check uses touch at 320 × 568. The beats test drives simulated animation frames through both replays, including two separate stalls. The cast script renders the actual Three.js rigs, with an optional earlier revision for comparison. Setting `MEDIA` on the review script records the desktop Pier and compact Garden runs. Use `GAME=path/to/build.html` to play the same sequence against a different offline build.

Read [the verification notes](docs/verification.md) for the exact replay and measurement definitions.


- Disconnect from the network and open the HTML from disk. Check the console and network panel. Start a voyage and a Night fair run.
- Try both turn styles. Use two heroes in pass-and-play and verify the handoff after consecutive hero turns. Export after a secondary action, reimport and finish the turn. Check the target, HP, Focus and rolls.
- On a narrow viewport such as 320 × 568, select each foe, read the odds and reach the actions. Compare a drop, stash it, equip it between fights and reload. Repeat on desktop using the keyboard.
- Check reduced motion and regular animation. An extra tap during an attack should not spend a second action. Reloading should retain the committed result.
