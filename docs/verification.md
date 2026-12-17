# Skywake 5 · Replay and measurements

The offline file `Skywake-5.html` is 899,866 bytes. SHA-256 `644493a49b532808a0fe4c21d882b55f61c856ea780ada4cfaa42c888a951242`. Both examples use the original version 5 command log. Importing replaces the autosave. Export your current voyage first.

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

## Live WebKit timing at 390 × 844 and 3× device scale

The same Playwright WebKit 27.2 touch sequence ran offline on an Apple M5, four fresh imports per graphics mode per build. Both 3D modes reported Apple GPU. Illustrated uses SVG. The viewport was emulated. The tests used the real browser clock with recording off.

Each pair compares `82483eb3ba42` → this build. Times are milliseconds. **Gap** is the median of each run’s longest interval between observed busy animation callbacks. **Worst** is the maximum across the four runs. Other columns are medians. **Frames** counts busy callbacks. **First**, **Damage** and **Unlock** start at the click confirming the dialog and end at the first observed busy callback, the first visible damage text and the first callback after input unlocks. They exclude physical touch recognition and display scanout. [Per-run results](webkit-pacing.csv) include frame p95.

| Mode | Move | Gap | Worst | Frames | First | Damage | Unlock |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 3D shadows | Step | 603 → 19 | 718 → 105 | 11 → 46 | 17.5 → 17.5 | — | 801 → 823 |
| 3D shadows | Rimeglass | 608.5 → 18.5 | 667 → 128 | 30.5 → 68 | 16.5 → 14 | 633 → 564 | 1120 → 1191 |
| 3D Light | Step | 588.5 → 19 | 810 → 25 | 12 → 46 | 16.5 → 13 | — | 801.5 → 818.5 |
| 3D Light | Rimeglass | 582 → 18.5 | 719 → 19 | 31.5 → 68 | 17.5 → 15 | 613 → 563 | 1122.5 → 1186.5 |
| Illustrated | Step | 614.5 → 18.5 | 653 → 19 | 10.5 → 46 | 19 → 13 | — | 795 → 791 |
| Illustrated | Rimeglass | 615.5 → 18 | 651 → 19 | 30 → 68 | 19 → 12.5 | 656.5 → 563.5 | 1117 → 1155.5 |

Removing the full-screen SVG noise filter addressed the repeatable pause after closing a dialog. A phase now advances at most 34 ms per callback so a delayed frame preserves the motion. There is a tradeoff on slow frames. One shadows run needed 2,553 ms to finish Rimeglass and one Step needed 1,004 ms. The longest gaps on those runs were 128 and 105 ms. The remaining 22 moves had gaps of at most 25 ms. These are short local samples. Hardware phones and sustained thermal load remain untested.

Reproduce from the repository root with the dependencies and WebKit installed. The old HTML is read directly from Git.

```sh
git show 82483eb3ba42:Skywake-5.html > before.html
GAME=before.html node tests/dialog-pacing.cjs
node tests/dialog-pacing.cjs
```

## Animation and regression checks

- Both fixture sequences passed on WebKit in all three modes at 390 × 844 and 3×. The shadows runs also passed for Lantern Pier on Chromium with ANGLE Metal at 1440 × 900 and Rocket Garden on WebKit at 320 × 568. The real-time WebKit shadows replay sampled 28 frames of B falling and 34 of A falling. Both incoming misses showed a dodge.
- In the controlled test with 16 ms ticks, damage text, HP, bars and foe recoil aligned on the same frame. Claw and Squall landed at 368 ms and Arc chain and Rimeglass at 528 ms after phase start. Travel now depends on distance. Iron wake landed at 672 ms on desktop and 624 ms on the small screen. Heavy hits pause for 48 ms and lethal hits for 66 ms.
- The motion tests sample 601 poses on each route. Brin, Nix and Kit cleared the nearest other crew position by at least 106 projected units, measured center to center. Drift during consecutive grounded samples was below 0.001 units. Step passed with all eight heroes on both layouts. The same enemy recoiled more than twice as far for 15 damage as for 5. The renderer uses procedural poses, swept projectile contacts and floor collisions for debris. Routes approximate body clearance and can overlap at the edges of a figure or weapon.
- Intel and Rolls measure at least 44 × 44 CSS pixels on the compact layouts. At 320 × 568 the opening Rocket Garden shortcuts end at y=543. The full action desk, supplies and roll history remain available by scrolling. Guarded inputs, keyboard use, Step cancellation, a mid-animation reload, reduced motion, WebGL loss and absent WebGL passed in both browsers.
- Twelve automated tests passed, including 120 seeded endings, legacy replay and malformed save rejection. The separate historical comparison matched 74 local saves across formats 1–5. In two live four-floor campaigns, all 212 commands matched the archived engine. Four-player Turn-based on Chromium at 320 × 568 won with 34 handoffs. Three-hero solo Quick play on WebKit at 390 × 844 also won.
- Browser inputs were automated. Screen-reader use and human judgments of feel remain unverified. The illustrated fallback retains simpler poses than the 3D renderer.
