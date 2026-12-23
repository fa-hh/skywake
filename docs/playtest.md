# A repeatable Skywake playtest

## Skywake 7

Build with `npm ci`, `npm run build`, `npm run check` and `npm test`. Run `node tests/archive-seven.cjs` to compare 31 published saves through their endings with the Skywake 6 HTML and exercise all eight routes with 2–4 crew in solo and local co-op. Keep the two archived rule versions distinct.

With Playwright Chromium and WebKit installed, run the following from the repository root.

```sh
node tests/lookout.cjs
node tests/helm.cjs
node tests/defense.cjs
node tests/voyage-seven-browser.cjs
SAVES=tests/departures node tests/seven-sails.cjs
node tests/seven-sails.cjs --routes
```

Use `REDUCED=1` for reduced motion or `MEDIA=out RECORD=1` to capture a visible run. The browser check imports portable saves, issues visible controls, verifies each action and resumes from a reload. Check the renderer and look at the captured frames. A suspended host invalidates real-time measurements.

- Load **disrupt-one-beat**, use Disrupt and reload. The other beat stays locked and the crew has paid for one interrupt. Strike stays available. In **center-empty-focus**, Center spends the primary and restores 2 Focus. Reload, then end the turn.
- In **wreck-gear-before-battle**, take Wreck lane and open the awarded gear at the landing. Equip it or move it to another hero and reload. Check the total item count. Compare the examples below before equipping.
- Load **finale-two-charts** and **finale-two-salvages**. Inspect both choices. Compare **finale-wheel-entered** and **finale-beacon-entered** against your own playthrough. Check the final journal route and ending after a reload.

### First voyage with Mica

Run `MEDIA=out/lookout node tests/lookout.cjs` to capture the offline game in Chromium and WebKit at 320×568, 390×844 and 1376×733. The script uses isolated browser contexts. Touch runs use normal motion and keyboard runs request reduced motion. The compact profiles emulate a phone on desktop.

| Pick a voyage | Read Focus on the landing | Read the first threat |
| --- | --- | --- |
| ![Mica points to The Tidekeeper](tidekeeper/320-lookout-step1.png) | ![Mica explains the gold diamonds on the crew cards](tidekeeper/320-lookout-landing.png) | ![The board and shortcuts fit below the pointer to Intel](tidekeeper/320-lookout-step4.png) |

1. Start with a fresh browser profile. Check the pointer on **The Tidekeeper**, change turn style and follow the other pointers to **Choose crew**, **Visit the fair** and **Intel**. Try Solo and Pass & play. Switch one hero and verify that the list of names changes. A crew of one cannot set sail.
2. Read the diamonds on the landing, dismiss the Focus tip, save a bookmark and reload. Choose **Continue**. The Focus tip stays dismissed. Enter the fair. On a short phone, check that Intel, the next threat, the characters and the attack shortcuts are visible together.
3. Open **Intel**, dismiss the forecast tip and close the dialog. Strike and reload. Verify the same roll and turn. Use **End turn** in Turn-based mode and accept the handoff in local co-op.
4. Disable **Hints**, return to the main menu and replay the tutorial. The four pointers still work. Take a different action in practice, exit and resume. Check the original autosave and then load the bookmark. Use **Field guide → Show all hints again** to restore dismissed tips.

Repeat with Tab and Enter (Option-Tab where needed). Skip a step, reload and verify that no pointer returns without a replay. Also try blocking local storage. In that case the game warns you, preferences last for the session and you can export a voyage manually.

### Check the Wreck reward

Export the active game before importing each save. Check the crew in the order Kit, Yva, Tao, Una. The turn queue rotates with the current player. The two early Wreck departures can charge each standing hero up to 3 Focus. Light the beacon uses its own rules at the final fork.

| Save | Before → after choosing Wreck | Captures |
| --- | --- | --- |
| [First fork](../tests/departures/wreck-gear-before-battle.json) | 1/1/1/0 → 3/3/3/2. One Brightsteel and +8 crew Focus. Compare [the landing save](../tests/departures/wreck-after-departure.json). | WebKit 320×568 [preview](tidekeeper/320-first-promise.png) · [landing](tidekeeper/320-first-arrived.png) |
| [Second fork](../tests/departures/wreck-at-cap.json) | 2/2/3/1 → 3/3/3/3. Two Spark tea and +4 crew Focus. | Chromium 1376×733 [preview](tidekeeper/1376-cap-promise.png) · [landing](tidekeeper/1376-cap-arrived.png) |
| [Revision 1](../tests/voyages/wreck-gear-before-battle.json) | 1/1/1/0 → 1/1/1/0. One Brightsteel. | WebKit 390×844 [preview](tidekeeper/390-rev1-promise.png) · [landing](tidekeeper/390-rev1-arrived.png) |

Reload at the landing and check that the receipt, Focus and stash are unchanged. Keep `tests/voyages` as revision 1 fixtures. The historical comparison in `npm test` needs Git history including `601e7744bcc3`.

## Check repeated attacks and staggered turns

Use a full Git checkout for the historical comparisons. After building and testing, run the following against the offline HTML. The recording command runs both renderers at regular speed on desktop Chromium and compact WebKit. Set `WIDTH=320` or `WIDTH=1376` for one viewport. Set `STYLE=lit` or `STYLE=flat` for one renderer.

```sh
node tests/enemy-sequences-browser.cjs
node tests/sequence-frames.cjs
CASE=riveter-stagger WIDTH=320 STYLE=lit MEDIA=out/solo node tests/rounds.cjs
MEDIA=out/rounds RECORD=1 node tests/rounds.cjs
```

The frame simulation uses controlled timestamps at 15, 30 and 60 Hz with a separate 250 ms stall case. The third command runs one encounter on a live clock without recording. The [replay guide](verification.md) gives the commands for each save. Look for changes in footing, weapon height and recovery on three consecutive rounds. On a hit, the first number and the HP change should share a frame. A blocked blow shows zero and leaves HP alone. The recording log lists the active forecast, recipients, contact and clip offsets. Times use the browser clock and include frame scheduling. Expect recording overhead and small differences from nominal animation lengths.

Repeat Coilwyrm with the first bite disrupted. Reload and verify the second threat is still live. When Stormheart changes defense after Strike, compare both saved outlines to Intel before ending the turn. Use **Battle graphics → Illustrated** and repeat. Recheck with reduced motion for identical rolls and no wait.

## Check the original live encounters

Start from the [seven replays](verification.md). The first command checks presentation with ordinary imports. The second records the same commands and the two cast saves. Both use a live browser clock. Capture overhead affects pacing. Treat the controlled frame tests separately.

```sh
SIX=1 MEDIA=out/stills node tests/highlights.cjs
SIX=1 CAST=1 RECORD=1 MEDIA=out/video node tests/highlights.cjs
node tests/voyage-six-browser.cjs
node tests/talents.cjs
node tests/phase-reload.cjs
node tests/voyage-six-matrix.cjs out/results.csv 256 2
node tests/voyage-six-matrix.cjs out/prior.csv 256 1
node tests/campaign.cjs '{"width":320,"height":568,"config":[0,3,1,13,4,5,6,7],"pace":1,"quality":"lit","browser":"chromium","motion":"reduced","six":true,"route":1}'
```

Record the selected berth IDs and current defense before and after each threshold. The combat payload owns the scheduled area. Recomputing it from the new color at impact changes a forecast the player acted on. In reduced motion, check the updated card, Intel, log and save instead of waiting for a visual cue.

The matrix uses six crews, two lanes and three policies on each seed. For a shorter comparison, replace 256 with 64 in both commands. That run gave the following results on 768 voyages per policy and revision.

| Policy | Revision 1 wins | Revision 2 wins | Mean remaining HP, revision 1 → 2 |
| --- | ---: | ---: | ---: |
| Aim then Strike | 708 | 634 | 46.59% → 36.90% |
| Basic | 768 | 768 | 93.58% → 91.70% |
| Counters | 768 | 768 | 90.59% → 89.87% |

The Aim then Strike script relies on two actions even when a new enemy response would help. Investigate how often people switch tactics when they see the first forecast. The basic and counter policies both reached the win ceiling. Compare primaries spent, HP and interrupts before drawing conclusions about a counter. These are scripted strategies with different draw sequences once inputs diverge.

## Choose a question

Write down the change, how a player would notice it and what must stay identical. For example, can someone predict which heroes Crosswind will push, protect one and explain the result? Pin the base and candidate by commit and HTML SHA-256. Use the same input sequence, crew, seed, browser, viewport and graphics setting for both. Compare a new rule to its expected outcome on the candidate. Only compare builds on saves both readers support.

Begin with one fight or transaction. Record the first command that differs. Add a focused replay test, make one change, then rerun the case before testing the full route. Keep changes to combat, rooms and presentation in reviewable commits.

## Reproduce the build

Use Node.js 22, Git history for the earlier builds and a WebGL 2 capable browser for the 3D checks. Install dependencies and browsers while online. Run from the project root.

```sh
git rev-parse HEAD
npm ci
npx playwright install chromium webkit
npm run build
npm run check
git diff --exit-code -- Skywake-6.html
npm test
node tests/previous.cjs
node tests/fair-rooms.cjs
MEDIA=test-results/matrix node tests/integration.cjs
node tests/campaign.cjs
```

Open the file from disk with networking disabled. Export any valued autosave first. Use **Saved voyages → Import save file** and confirm each import. Keep an untouched copy of each input. Follow [the replay guide](verification.md) for precise actions and expected results.

| Question | Save or test | Evidence |
| --- | --- | --- |
| Can a player predict the incoming turn? | `combat-only-siphon.json` | Intel, berth markers, Plate, the two pushes, actual heal and cancelled heal |
| Does equipment survive a room? | `trap-pending.json` | Both owners before confirmation, gold, stash and equipped slots after reload |
| Does an artifact fire only once? | `shop-purchased.json`, `artifact-spent.json` | Purchase unavailable, unchanged draws, Kit’s Focus and pass screen |
| Do old moves and trades survive? | `overload.json`, `lantern-pier.json`, `rocket-garden.json` | Compare recipient, drop, queue, rolls, positions and export after each command |
| Does a complete run work? | `tests/campaign.cjs` | Four-player handoffs and a visible ending. Use `--matrix` for the longer campaign set. |

Run at 1376 × 733 and 320 × 568. Include touch with a compact viewport, keyboard navigation, both turn styles, both renderers and reduced motion. Check a missed attack, full block, chained hit and defeat. Verify that every highlighted target and action is reachable. Try disabling WebGL 2, losing the context mid-turn and reloading after a secondary. The [contributor guide](../CONTRIBUTING.md) lists the separate checks.

## Record and measure separately

```sh
RECORD=1 MEDIA=test-results/film node tests/integration.cjs
node tests/beats.cjs
node tests/impact.cjs
npm run browser
```

The first command records live desktop Turn-based and compact Quick play in 3D. It reimports a second fixture between combat and the stall. Inspect frames during transitions as well as screenshots at rest. The next two commands use a controlled clock for impact, recovery and release. Keep those results distinct from real-time performance.

Run the last command alone with capture off. Record the active renderer, browser version, hardware, CSS size and device pixel ratio. Compare input to first submitted draw, input to unlock, frame interval p95 and longest gap on matching routes. Include 390 × 844 WebKit at 3× when investigating phone regressions. For bursts across several actions, compare with a blank canvas under the same load, then repeat without other browser workloads. A submitted draw is a proxy for response. A recorder’s frame rate cannot establish frame pacing on a device.

## Watch a small group play

Plan six short consented sessions with a mix of newcomers and experienced players. Include phone users and a pair sharing a screen where possible. Alternate which build is first. Use equivalent tasks on shared features. Test the new room only on a compatible build.

Ask the player to predict an attack, move a threatened hero, describe what landed, trade a weapon and explain the room they would choose. Avoid naming the correct button. Note first correct action time, accurate predictions, wrong taps, requests for help and confidence from 1 to 5. Record no identifying information. A useful starting goal is five of six completing each task unaided, with no lost items, duplicate purchases or unreadable saves. Treat observations as leads for another test. Six sessions cannot establish population balance.

## Optional editor workflow

An editor is optional. For Cursor, start with a plan in an isolated worktree of the authorized checkout. Give it only the pinned commit, two synthetic fixtures, relevant source paths and the expected outcomes. Keep private saves and credentials outside the worktree. Request one bounded diff and the failing test first. Review the entire diff, including the generated HTML, and rerun the commands locally. The same steps work in VS Code, a terminal with Codex or a manual Git workflow. Keep common constraints in the repository guides so every contributor can run the same checks.

## Freeze the candidate

Give an independent reviewer the exact commit, standalone HTML, hash, saves, real-time clips, reproduction steps and remaining limits. Keep the pull request in draft during feedback. For each blocker, preserve the shortest failing replay and retest that case on the next pinned build. After owner approval, publish a tagged release with a quick start, compatibility notes and known issues. Keep the prior HTML and a pre-upgrade save for recovery. A reader that predates a command may reject newer exports.
