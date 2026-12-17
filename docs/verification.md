# Skywake 5 · Replay and measurements

The offline file `Skywake-5.html` is 919,003 bytes. SHA-256 `ef3ea05e06b6909ab500841c7a2af66e74ff32cd9da7fbd96887bc85dacbe695`. All examples are game command logs. Save a JSON file to disk and use **Saved voyages → Import save file**. Export your current voyage first because importing replaces the autosave.

## Try the class rules

Use the [class comparison and replay guide](classes.md) for two format 7 saves. [Static](../tests/fixtures/static.json) demonstrates Yva’s live accuracy and linked-target damage. [Overload](../tests/fixtures/overload.json) shows what the Storm rod changes for each recipient. New games use these rules immediately. The following four earlier saves intentionally keep classic ratings.

## Try both Hold berths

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

- `npm run check` verifies types and compares a fresh build with the shipped HTML. All 22 tests in `npm test` passed. These include the 120 seeded story and fair endings, 5,449 rolls at the threshold or just above it, protection, class conditions, legacy saves and invalid markers.
- Every 2–4 hero subset played the Night fair in both turn styles on seeds 13, 41 and 97 with different hero orders. All 462 pairs matched on rolls, handoffs, party, loot and outcome. The fixed strategy won all 924 runs. This checks consistency and provides little evidence about difficulty for human players.
- `node tests/previous.cjs` reads the pre-class game from commit `9c39ac69398e`. All 370 subsequent actions across the four legacy fixtures matched state and save bytes through victory. A separate local comparison matched 78 historical imports across formats 1–6, including those four fixtures.
- `node tests/classes.cjs` ran offline on Chromium at 1440 × 900 using ANGLE Metal and WebKit at 390 × 844 and 320 × 568 using Apple GPU at 3× device scale. The test starts encounters from seeded commands and uses the rendered controls. It checked the displayed thresholds, roll receipts and outcomes for 144 attacks across all eight classes, three primaries, two outcomes and three viewports. It also checked recruitment, switching heroes before equipping, gear bonuses, Overload, reload after Aim and a reverse swap from the stash.
- `node tests/quarterdeck.cjs` passed 48 destination, hazard preview and reload checks in 3D and Illustrated and 27 synthetic matching-slot combinations per size. The class and position checks use reduced motion. The compact keyboard, rapid input, mid-animation reload, 3D fallback, WebGL loss and graphics switch tests also passed.
- With a controlled 16 ms clock, damage, HP and recoil aligned. Rimeglass landed at 528 ms after phase start and Iron wake at 704 ms on desktop and 624 ms on the small screen. In six live Rimeglass samples from `npm run browser`, click to first instanced draw took 12–17 ms, damage text appeared after 561–588 ms and unlock took 1,144–1,201 ms. The frame interval p95 was 16.7–18 ms. Three intervals exceeded 33 ms in the 390-wide WebKit sample.

## Real-time campaigns

These two Night fair routes cover all eight heroes. The four-player Turn-based run at 320 × 568 won with 157 game actions and 37 handoffs. The solo Quick play run at 390 × 844 won with 80 actions. Both matched a separate simulation after each command. Run from the repository root with the browsers installed as described in [Contributing](../CONTRIBUTING.md).

```sh
node tests/campaign.cjs '{"width":320,"height":568,"config":[0,3,1,13,5,4,0,2],"pace":1,"quality":"lit"}' '{"width":390,"height":844,"config":[0,3,0,13,1,3,6,7],"pace":0,"quality":"lit","browser":"webkit"}'
```

All browser interactions were automated on an Apple M5. Phone viewports emulate touch. Physical devices, thermal load and screen readers remain untested. The historical [WebKit data](webkit-pacing.csv) belongs to the [earlier renderer comparison](https://github.com/fa-hh/skywake/blob/b84491e77a88450b36971844adbc43ac19dd4620/docs/verification.md).
