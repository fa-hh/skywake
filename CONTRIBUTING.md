# Contributing to Skywake

For a bug report, include the game version, browser, screen size, mode, turn style and the shortest sequence of actions that reproduces the problem. A fresh test voyage is ideal. Public reports and screenshots should be free of personal data.

## Make a change

Fork the project and clone its full history for the replay tests. Create a branch, then edit the source. Use Node.js 22 for the commands below. Install the dependencies from the lockfile.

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

Open `Skywake-7.html` directly in a browser to play your changes. Send a pull request with the relevant source, tests and regenerated HTML. Explain how to try it, what you checked and any known limits. Include a small and a large viewport capture for layout changes.

## Where things live

| Files under `src/` | Purpose |
| --- | --- |
| `deck/index.ts`, `deck/shop.ts`, `deck/planks.ts` | WebGL lifecycle, instanced geometry, lighting and deck |
| `deck/crew.ts`, `deck/foes.ts` | Original joint hierarchies, held props and facial geometry |
| `deck/cues.ts` | Renderer input checks for actor and target slots, action types, incoming hits and contact time |
| `deck/character.ts` | Shared breathing, weight shifts, cadence and foot plants for both renderers |
| `deck/motion.ts`, `deck/effects.ts`, `deck/physics.ts` | Authored poses, springs, ballistics, swept collision and particle response |
| `engine.js` | Stories, world map, original rules, action log and save replay |
| `roles.js`, `early-loot.js` | Combat roles, gear bonuses and early battle rewards |
| `tactics.js`, `initiative.js` | Night fair, equipment, Focus, shared queue, stations, weapons and research |
| `fair-combat.js`, `fair-rooms.js` | Combat revision, Plate, pair hints and receipts, fair choices, stock, artifacts and separate room randomness |
| `voyage-six.js` | Encounter selector, lane offers, intent snapshots, boss defenses and setup actions |
| `deck/tempest.ts`, `menagerie.js` | Jointed 3D and Illustrated enemies, bestiary, interrupt and support effects |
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

### Replay contract

| Format | Rules selected on replay |
| --- | --- |
| 1–4 | Historical actions before each upgrade marker, with a pending fight allowed to finish under its earlier rules. |
| 5–6 | Classic deck and ratings. Format 6 records the first Step into Hold. |
| 7 | First Hold index (−1 if unused) and class revision 1. Prior Aim, enemy and landing rules. |
| 9 | Class revision 1 at `data[7]`. Combat and rooms have independent selectors at `data[8]` and `data[9]`. |
| 10 | Format 9 fields plus the encounter revision at `data[10]`. Revision 1 keeps single slots. New games use `voyageSix` revision 2 with shaped and staggered attacks. Keep `expedition` available for historical replays. |
| 11 | Encounter revision 2 plus the economy selector at `data[11]`. Replay revision 1 without a Wreck charge. Revision 2 grants up to 2 Focus per standing hero on either early Wreck departure. Keep the final Beacon gift separate. |
| 12 | Format 11 plus planner revision 1 at `data[12]`. Only Save weights upgrades the voyage. Replay `turnWeights` before subsequent ordinary orders. Auto never arms on load. |
| 13 | Imported voyages keep initiative revision 1 at `data[13]`. Field 12 is 0 for manual defaults or 1 for saved weights. Use the independent initiative draw in `src/tempo.js`. It must never advance the combat dice. |
| 14 | `rolesVoyage` sets combat roles revision 1 at `data[14]`. Keep the original equal-weight draws for these crews. |
| 15 | Only new starts use `lootVoyage`. It adds early loot revision 1 at `data[15]`. Rebuild the first two victories’ offers during replay, including items sent to the stash. |

Use the [early loot checks](docs/loot75/README.md) to compare the three offline builds. Keep the slot order and one draw per item. Within a slot, useful unseen items have weight 12 and useful repeats have weight 3. Items already in the stash or offering no stat or perk improvement have weight 1. This rule ends after the second victory. Route gifts and stall stock use their own rules.

Use `node tests/roles-replays.cjs` to check all nine [role fixtures](tests/roles) in both renderers. Run `node tests/roles-loot.cjs` to reproduce the **format 14 baseline** for one crew, route and policy. The report counts repeats within a voyage and checks each pending reward after a reload. For the combat comparison use `node tests/roles-matrix.cjs ../matched.jsonl 96`, then compare with `node tests/roles-legacy.cjs ../previous.html` using the previous release as the second file.

Run `node tests/compact.cjs` offline after building. Set `MEDIA` to an output directory for captures. It imports the four files under `tests/initiative` in Chromium and WebKit, exercises both renderers with keys and taps, and checks the deck, Tripwire dismissal, handoffs and resumed rolls. Compare Kit’s Cinder Coil with the committed result, then follow Tao into his extra turn. In the Rush fixture, Block with all three heroes to leave the previously announced attack intact. Brin takes 1 from B’s Rush at Prow 1.

Run `node tests/crossing.cjs` to replay Brin’s Step to Hold 1 and Iron wake at both compact widths. The first pass records click, contact and unlock on the HTML. A separate comparison renderer toggles geometry at identical poses to estimate how much of Pip is hidden at 10 ms intervals. It checks the central silhouette independently from the outer equipment. `MEDIA` keeps the video, timestamps and samples for inspection.

Run `node tests/planner-fit.cjs` to rotate the open planner, check the board and threat near the 480 and 600 px boundaries, and verify focus after dismissing hints. Run `node tests/planner-panel.cjs` for touch, mouse and keyboard checks of focus on close, weight saving and Auto in solo and co-op. Set `MEDIA` to a directory to capture the viewports.

Use `node tests/plan-compat.cjs` in a full checkout to compare formats 11 and 12 with the pre-planner release. Run `node tests/turn-plan-browser.cjs` to check availability, typing, confirmation, overrides and handoffs. Run `node tests/plan-replays.cjs` for six Yva checkpoints in both graphics modes. Seed 0 links A, then rolls 20 against 85 for 8 damage. Seed 8 misses Aim, then rolls 31 against 75 for 5 damage. In both, reload after Aim and try the same Strike manually.

The reader rejects format 8. Format 9 uses `[1,0]` for stories and earlier combat-only fairs and `[1,1]` for new fairs. Never infer rooms from the mode alone. Unpack sets the rules **before** replaying commands. A trap roll and the stall stock use separate seed and floor streams, leaving battle draws intact. Persist a purchase, charge use or pending choice through the command log. Reject impossible selector combinations even on a valid checksum.

A direct trade records one `transfer` with `slot * 16 + source * 4 + destination`. It changes neither the voyage rules nor the pending drop. Readers predating trades cannot replay that command, even in an older format. Run `node tests/previous.cjs` in a full Git checkout to compare continuations against `9c39ac69398e`, `3309ec2c0d28` and pre-integration trades against `b826358c0b51`.

Compare format 9 to `e8802fb556dc` through an ending. Compare nine revision 1 saves to `22698e73179a`. Regenerate the eight revision 2 saves with `node tests/enemy-sequence-replays.cjs tests/fixtures` and the seven original format 10 fixtures with `node tests/voyage-six-fixtures.cjs tests/fixtures`. Check [the playtest steps](docs/playtest.md) before changing any thresholds.

Keep the forecast, telegraph and contact on the same `intentId`. Two slots can share a caster and resolve on opposite sides of a save. Use `variant` for motion, the scheduled area for the warning and `struck` or `targets` for actual recipients. Watchkeeper can intercept a single hit. Empty areas spend no roll. Repeated poses come from replaying the commands, independent of graphics, time and the combat random stream.

Use `ratings` for pre-combat values and `deckPreview` for an actual target. The accuracy cap belongs after target and situational modifiers.

Use `seatRows`, `station`, `paired` and `columnOf` for formation geometry. The rows use saved IDs `[0,3]`, `[1,4]`, `[2,5]` and `[6,7]` from top to bottom. Look up positions by saved ID in `deckPlans`. Only the visual order changes. Forced moves prefer the original six IDs in numerical order. Save format 6 adds the zero-based index of the first Step into Hold to the replay data. The reader checks it against the command log. See `tests/berths.test.cjs` for hazards, skills and replay checks.

## Controls and movement

Keep the bindings in `src/ui.js` and [the shortcut list](docs/shortcuts.md) together. Run `node tests/controls.cjs` to compare the live guide with the table and test input locks, typing and handoffs. Run `node tests/lookout.cjs` for the tutorial and practice saves. Use a fresh browser profile when testing first-use tips.

For a real-time comparison, set `MEDIA` to an empty output folder and run `node tests/stride.cjs`. Set `GAME` to a previous compatible HTML file and repeat with a second folder. Each JSON trace records the time since input, the active phase, its scheduled duration, the damage marker and the 3D draw count per animation callback. Check the packed saves match before comparing. Set `RECORD=1` for separate video passes. Use the unrecorded runs to compare frame intervals.

## Replay the crew changes

- Run `node tests/fair-roll.cjs` to play both endings and the two mixed routes. At the first fork, back the glass roll or wreck bell. Reload at the next port and check the same crewmate keeps their promise even after the opposite final choice.
- Run `node tests/cast-timing.cjs` to compare eight Step and Class sequences in Chromium and WebKit. It advances a controlled clock in 40 ms increments and checks both normal and reduced motion against the same saves. Run `node tests/sequence-frames.cjs` for enemy beats with simulated stalls.
- For live frame times, save the earlier HTML outside this checkout. Run `BASELINE=../previous.html node tests/finale-profile.cjs`. Each browser plays the same [four-hero finale](tests/finale-profile.json) in each graphics mode, alternating build order. The first strike warms up the renderer. The next five supply frame intervals, counts above 33.3 ms and median command-to-frame, contact and unlock times in milliseconds. Use an otherwise idle machine. Recording and browser emulation can both distort the result.
- Recheck input and readability on a physical phone before drawing conclusions about mobile performance. Test a clean launch, a handoff, a saved target and the return from a hit. Record the graphics mode, browser, phone and build checksum alongside results.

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

Run `node tests/fair-rooms.cjs` for the room and artifact controls. Run `node tests/integration.cjs` for the warning and trade matrix. See [the playtest workflow](docs/playtest.md) for recording, optional Cursor use and review, and [the verification notes](docs/verification.md) for exact actions and expected results.

## Manual checks

- Disconnect from the network and open the HTML from disk. Check the console and network panel. Start a voyage and a Night fair run.
- Try both turn styles. Use two heroes in pass-and-play and verify the handoff after consecutive hero turns. Export after a secondary action, reimport and finish the turn. Check the target, HP, Focus and rolls.
- On a narrow viewport such as 320 × 568, select each foe, read the odds and reach the actions. Compare a drop, stash it, equip it between fights and reload. Repeat on desktop using the keyboard.
- Check reduced motion and regular animation. An extra tap during an attack should not spend a second action. Reloading should retain the committed result.


## The Tidekeeper

Keep the published Skywake 6 HTML intact for compatibility tests. Regenerate only Skywake 7. The economy in `src/voyage-seven.js` is selected by format 11, separately from the attack revision. The story and route preview in `src/tide-story.js` use the same route ledger as the final fight. The two renderers share the joint cues in `src/deck/signals.ts`. Check [the playtest workflow](docs/playtest.md) before submitting changes.
