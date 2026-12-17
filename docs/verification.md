# Skywake 5 · Replay and measurements

The offline file `Skywake-5.html` is 908,135 bytes. SHA-256 `69cd4d66d6d2950244886de78a5442d87da927e82d7b42aaf243025263aa9e41`. All examples are game command logs. Save a JSON file to disk and use **Saved voyages → Import save file**. Export your current voyage first because importing replaces the autosave.

## Try both new berths

Import [Hold mid-turn](../tests/fixtures/hold-midturn.json). Brin is in Hold 1 and Orris in Hold 2. Orris has spent his secondary on Step. Try **Starfall** against A, then **End turn**. Nix goes next. Reload and resume to check that the formation, turn and rolls are preserved. Switch to **Illustrated** from **Game menu → Battle graphics** to see the same positions.

Hold reduces trap damage by 4 in either row. The original six berths keep their IDs and the same priority for forced moves. This save uses format 6 because it contains a Step into Hold. Older builds cannot read it.

## Compare a drop without committing

Import [Storm rod](../tests/fixtures/storm-rod.json), a format 5 save with two pending drops. The comparison opens on Pip. Choose **Orris** and compare the Frost sling with the Storm rod. Base class damage goes from 8 to 12, gear hit chance goes from 90% to 86%, and Stormwire replaces Rimeglass. Choose **Nix** to see that Stormwire stays. Press Escape, reopen **Compare gear** and choose **Orris** before equipping.

The Frost sling moves to the shared stash. A second comparison opens for the armor slot. Stash that drop and reload. The two stashed items should each appear once, with the Storm rod on Orris.

## Replay Lantern Pier

1. Import [Lantern Pier](../tests/fixtures/lantern-pier.json). Use Brin’s **Strike** on A, then end the turn. Use Orris’s **Starfall** on A and end the turn for Claw.
2. As Nix, select B, **Aim**, **Strike** and end the turn. As Pip, use **Cinder Coil** on B and end the turn.
3. Watch Squall and Tripwire miss. Scorch takes B down. As Brin, use **Riposte**, which misses on this seed, then **Iron wake** on A. The last fall finishes before the two-drop reward. The crew should have **31, 27, 26 and 30 HP** at draw 10.

## Replay Rocket Garden

1. Download [the three-enemy save](../tests/fixtures/rocket-garden.json). Open the HTML directly. Export any current autosave before importing the fixture under **Saved voyages**.
2. As Kit, target **C · Cloud rook**. Choose **Aim**, then **Rimeglass** and protect **Yva**. C should have 13 HP. End the turn.
3. As Yva, serve **Spark tea** to Yva. Leave **A · Reef phantom** selected and use **Arc chain**. A, B and C should have **11, 19 and 8 HP**. End the turn for Crush.
4. As Tao, choose **Step → Rigging 1**. Confirm and use **Strike**. End the turn. As Una, use **Strike** and end the turn to see Claw, Squall, forced movement and Firework.

The fixture uses save format 5 and has SHA-256 `a36afeb645611af42b25f2e2daa6ffbe8111ad90da0cd772ef9460b7eab38387`. It starts at draw 26 and reaches draw 35 after this sequence.

The final foe HP values are **11, 2 and 8**. The crew has **24, 15, 17 and 17 HP**. To see Kit’s run past Una instead, reimport Rocket Garden and select C, then Strike.

## What was checked

- `npm run check` verifies the TypeScript and compares a fresh build with the shipped HTML. The 17 tests in `npm test` cover 120 seeded endings, legacy histories, invalid saves, both rows of Hold against each floor’s trap, targeting, forced movement and allied effects. A separate local comparison matched state and re-export bytes for 74 historical saves across formats 1–5 against the archived engine.
- `node tests/quarterdeck.cjs` uses offline Chromium at 1440 × 900 with ANGLE Metal and WebKit at 390 × 844 and 320 × 568 with Apple GPU at 3× device scale. The test sets up reachable battles from commands, selects each of the eight destinations on screen in both 3D and Illustrated, confirms Step and reloads. It also imports both examples above, changes recipients before equipping, handles Escape, keyboard input, stash and reload, and checks 27 synthetic matching-slot layouts per viewport. The position and comparison checks use reduced motion.
- The 3D motion tests sample 601 poses per route. Brin, Nix and Kit kept at least 106 projected units of center-to-center clearance on the three measured attacks. Support foot drift between consecutive planted samples stayed below 0.001 world units. The tests cover all eight heroes stepping on both layouts and compare the final pose for strikes, class skills and weapon moves with idle. Weapons and effects can cross adjacent berths during an attack.
- In the controlled test with 16 ms ticks, damage text, HP, bars and recoil aligned. Rimeglass hit at 528 ms after phase start. Iron wake hit at 704 ms on desktop and 624 ms at 320 × 568. Travel time depends on distance.
- In one real-time Rimeglass sample per viewport in each engine, `npm run browser` measured 10–17 ms from the confirmation click to the first instanced draw, 555–565 ms to damage text and 1,143–1,182 ms to unlock. Frame p95 ranged from 16.7 to 18 ms. These are short local M5 browser samples and exclude touch recognition and display scanout. The test also checks A/B/C selection, odds, WebGL loss, unavailable WebGL, changing graphics, reload and handoff.
- The input guard tests cover 37 actions per browser including mid-animation reloads and reduced motion. One development run timed out looking for Resume. Repeats passed. The keyboard test also caught a deferred focus change after restore. It passed three consecutive runs in both engines after the fix.
- Two real-time Night fair runs won on floor four. Turn-based with four players at 320 × 568 in Chromium took 145 game actions and 34 handoffs. Solo Quick play at 390 × 844 in WebKit took 67 actions. On these routes through the original stations, each saved action, draw count, phase, turn, HP and Focus matched the 4.1 engine.

Run both campaigns after installing the browsers as described in [Contributing](../CONTRIBUTING.md).

```sh
node tests/campaign.cjs '{"width":320,"height":568,"config":[0,3,1,13,4,5,6,7],"pace":1,"quality":"lit"}' '{"width":390,"height":844,"config":[0,3,0,13,0,2,7],"pace":0,"quality":"lit","browser":"webkit"}'
```

The mobile viewports emulate touch in Playwright. Physical phones, sustained thermal load, screen readers and human judgments of feel remain unverified. Illustrated uses simpler joint animation. See the [previous revision’s WebKit measurements](https://github.com/fa-hh/skywake/blob/b84491e77a88450b36971844adbc43ac19dd4620/docs/verification.md) for the historical data in [webkit-pacing.csv](webkit-pacing.csv).
