# Skywake 5 · Replay and measurements

The offline file `Skywake-5.html` is 922,404 bytes. SHA-256 `3187b528e7047d0930e3e52f0edc14ecb7e05a661f96c5054e0b3cdb6d019652`. All examples are game command logs. Save a JSON file to disk and use **Saved voyages → Import save file**. Export your current voyage first because importing replaces the autosave.

## Check the four rows

The two columns contain berth 1 on the left and berth 2 on the right. From the top, the rows are Helm, Rigging, Prow and Hold. A red letter labels an enemy attack and a purple exclamation mark labels a trap. Select an open berth to compare Step destinations. The preview assumes the rest of the crew stays put. A later Squall can change who gets hit.

- Import [Bell toll](../tests/fixtures/bell-toll.json). Brin has 27 HP. Choose Hold 1 or Hold 2. Either shows a 90% chance of 1 trap damage after Hold absorbs 4. Confirm Step and open **Intel**. Strike and end the turn with each of the four heroes. The trap lands and Brin has 26 HP. Reimport to try the other berth.
- Import [Wire cutters](../tests/fixtures/wire-cutters.json). Pip can disarm the same trap by stepping. Preview Hold 1 and close the dialog to leave the trap armed. Confirm that Step and reload. The disarm persists.
- Import [Rocket Garden](../tests/fixtures/rocket-garden.json). Select A, B and C by their models or their HP cards. Kit’s Strike odds should be 99%, 100% and 96%. Switch to Illustrated and repeat.

## Try the class rules

Use the [class comparison and replay guide](classes.md) for two format 7 saves. [Static](../tests/fixtures/static.json) demonstrates Yva’s live accuracy and linked-target damage. [Overload](../tests/fixtures/overload.json) shows what the Storm rod changes for each recipient. New games use these rules immediately. The following four earlier saves intentionally keep classic ratings.

## Try both Hold berths

Import [Hold mid-turn](../tests/fixtures/hold-midturn.json). Brin is in Hold 1 and Orris in Hold 2. Orris has spent his secondary on Step. Try **Starfall** against A, then **End turn**. Nix goes next. Reload and resume to check that the formation, turn and rolls are preserved. Switch to **Illustrated** from **Game menu → Battle graphics** to see the same positions.

Hold reduces trap damage by 4 in either column. The original six berths keep their IDs and the same priority for forced moves. This save uses format 6 because it contains a Step into Hold. Older builds cannot read it.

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

## Checks on this revision

Use [the contributor guide](../CONTRIBUTING.md) to install the test dependencies. The committed HTML opens directly. The browser tests disable network access.

- `npm run check` checked types and verified an identical rebuild. All 23 `npm test` cases passed. These include the seeded campaign and class comparisons, all four traps on both Hold berths, single and sweeping attacks, blocked routes around other crew and replay validation. The path test sampled 121 points per move for all 2,296 routes per layout with two to four heroes and three enemies. The minimum projected distance to another crew center was 106.66 deck units on compact screens and 106.69 on desktop.
- `node tests/previous.cjs` compared 570 actions across eight saves through victory with `3309ec2c0d28`. Game state and exported bytes matched after each command. Four legacy continuations also matched the earlier `9c39ac69398e` build through 370 actions.
- `node tests/quarterdeck.cjs` used Chromium at 1376 × 733 and 1440 × 900 and WebKit at 320 × 568 and 390 × 844. It checked the actual screen coordinates, all 64 Step choices across those sizes and both renderers, previews, confirmation, reload and targeting by model and HP card. It also checked the two trap examples above, formats 1–7, mid-turn continuation, dismissal, switching recipients, equipping and stashing. This matrix used reduced motion.
- `node tests/classes.cjs` compared 144 displayed odds and roll results. `node tests/shortcuts.cjs` checked compact touch targets, keyboard input, cancellation and repeated input during combat. `node tests/inputs.cjs` checked 37 guarded animation actions in each browser, including mid-animation reload.
- `node tests/impact.cjs` checked impact, HP changes and recoil with a controlled 16 ms clock. Rimeglass landed at 528 ms and Iron wake at 624 ms in these samples. Wall-clock performance varies by device.
- `npm run browser` checked missing WebGL 2, context loss and graphics switching, then reloaded and advanced play in both browsers. In six live Rimeglass samples, the first instanced draw followed the click by 10.6–18 ms, the damage number appeared after 561–565 ms and input unlocked after 1,144–1,186 ms. Each sample had a 95th percentile frame interval of 16.7–18 ms. These measurements cover the page and renderer, excluding physical touch and display latency.
- `node tests/review.cjs` replayed Lantern Pier and Rocket Garden in real time in all three graphics modes at 390 × 844. Lantern Pier also passed in full 3D at 1440 × 900 and Rocket Garden at 320 × 568. All eight runs matched the checkpoints above.

These runs used Playwright on an Apple M5. Compact viewports used touch emulation with 3× device scale in the formation matrix. No physical phone, screen reader or sustained thermal testing was performed. [Earlier measurements and campaign examples](https://github.com/fa-hh/skywake/blob/3309ec2c0d286d917f8132442100d06f247945d3/docs/verification.md) describe their own revisions.
