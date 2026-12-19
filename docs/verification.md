# Skywake 6 · Replay and measurements

The offline file `Skywake-6.html` is 1,014,368 bytes. SHA-256 `a89676bafb2726ea49ad5c67d713e9ca735a74227411449cfc537e407cd4dd5c`. All examples are game command logs. Save a JSON file to disk and use **Saved voyages → Import save file**. Export your current voyage first because importing replaces the autosave.

## Three rounds with each crew

Import [Brass](../tests/fixtures/brass-rounds.json) and then [Silk](../tests/fixtures/silk-rounds.json). In each save, use **Strike** twelve times in Quick play without changing the target. Each of the four heroes acts three times. Follow Brin’s shield, Nix’s off-hand blade and the angle of Pip’s barrel. Compare the wind-up, contact and return in Illustrated. The logs end at draws 53 and 56 respectively. These saves also check the original encounter rules in a newer reader.

## Eight attack patterns to replay

These are format 10, revision 2 saves. Use **End turn** after each primary. The table lists one command per hero. Review the projected area in **Intel** before the first move and compare it with the outlined berths when the foe acts.

| Replay | Commands | What to watch |
| --- | --- | --- |
| [Coilwyrm stagger](../tests/fixtures/coilwyrm-stagger.json) | Block, Strike | Brin blocks Anchor bite at Helm 1. Draw across is still due at Prow. |
| [Lurewing stagger](../tests/fixtures/lurewing-stagger.json) | Strike, Strike | A missed Strike, Veil cast, a second hero’s response, then Return sweep and a push. |
| [Riveter stagger](../tests/fixtures/riveter-stagger.json) | Strike, Strike | Marking shot precedes Orris. Brace plates protects the recipients shown by shield icons. |
| [Stormheart stagger](../tests/fixtures/stormheart-stagger.json) | Strike, Block, Block | Brin takes the core from 16 to 3 HP. Watch the card and the core switch together from Surging to Fractured. Charge probe still targets Rigging 2 and the release still covers Rigging and Prow. |
| [Lurewing diagonal](../tests/fixtures/lurewing-shape.json) | Block, Block | The diagonal covers Helm 1 and Rigging 2. |
| [Riveter column](../tests/fixtures/riveter-shape.json) | Strike, Strike | Watch a missed diagonal followed by Bolt line up the left column. |
| [Coilwyrm column](../tests/fixtures/coilwyrm-shape.json) | Strike, Strike | Bolt line and Column snare are separate blows even though they cover the same column. |
| [Stormheart offset](../tests/fixtures/stormheart-shape.json) | Strike, Strike, Strike | The core changes defense after Orris acts. Offset pulse keeps the originally marked left column. |

Reimport **Coilwyrm stagger** twice. First, choose **Disrupt**, reload the page and resume before pressing End turn. Only the bite is cancelled. Strike as Orris and let Draw across resolve. Then try **Step → Rigging 1 → Strike** as Brin and Block as Orris. The vacated Helm berth shows CLEAR without a roll or a flinch.

## The seven original encounter saves

Use **End turn** after each primary. For a live comparison, repeat with **Battle graphics → Illustrated**. On a phone, use **Actions ↓** for talents and Disrupt.

| Import | Try this | Check |
| --- | --- | --- |
| [Constrict](../tests/fixtures/coilwyrm-constrict.json) | Brin uses Iron wake, Orris blocks. Reimport and use Disrupt instead. | Iron wake misses and B still attacks. Disrupt spends one Focus, shows a crossed ring and cancels B without a roll. |
| [Cover](../tests/fixtures/riveter-cover.json) | Pip uses Strip rivets then Strike. Block as Brin. | Cover clears. Rivet shot misses, then Keel sweep pushes. |
| [Decoy](../tests/fixtures/lurewing-decoy.json) | Yva uses Ground link then Arc chain. | Both foes link, decoys clear and the weapon move is unavailable this turn. |
| [Wreck lane](../tests/fixtures/room-route-choice.json) | Choose Wreck, reload and enter. | The published lineup is Lurewing, Riveter and Coilwyrm. |
| [Static wake](../tests/fixtures/stormheart-staticWake.json) | Strike as Tao then Brin. Pause before ending Brin’s turn. | At 29/47 the shell turns violet and evasion changes. Static wake still targets both Rigging berths. Block as Orris to watch cover and decoy resolve. |
| [Double surge](../tests/fixtures/stormheart-doubleSurge.json) | Strike as Orris then Block as Tao. | At 9/44 the core turns orange. Double surge still targets Helm and Rigging. |
| [Heartbreak](../tests/fixtures/stormheart-heartbreak.json) | Block twice. | The forecast and the attack both cover all eight berths. |

For a quick check of all eight class skills, import [Iron wake](../tests/fixtures/iron-wake.json) and [Encore](../tests/fixtures/encore.json). Choose Class and End turn four times in each. Both saves use format 9.

## Predict a full round at Rocket Garden

Import [Combat only · Siphon](../tests/fixtures/combat-only-siphon.json). This format 9 voyage has combat enabled and rooms disabled. Use **End turn** after each primary in Turn-based. To try Quick play, change the pace from the menu immediately after import.

1. Open **Intel**. B aims Claw at Helm 1. C covers both Prow berths with Crosswind. A will heal itself. The purple **!** marks Firework at Rigging 2.
2. Una starts with no Focus. Aim and Strike **A**. A has 15 HP. Pip targets **B**. Strike shows 5 damage after Plate. Hit B and check it has 19 HP and its Plate is gone.
3. As Yva, select **C** and Strike. As Kit, select **C** again and Strike. Let the queue finish before opening Rolls.
4. Claw misses. Crosswind rolls 69 against 86. Yva loses 4 HP and moves to Rigging 1. Una loses 5 HP and moves to Helm 2. A heals 6 to reach 21 HP without a roll. Firework misses. At draw 42, Pip, Yva, Kit and Una have **24, 17, 23 and 23 HP**. A, B and C have **21, 19 and 3 HP**. Reload to check the same outcome.

Reimport for each alternative. For the anchor case, after Una’s Aim use **Rimeglass** on A and protect Una in place of Strike. Repeat the other heroes’ actions. Intel should predict 2 damage to Una without a push. She stays at Prow 2 with 26 HP. For interruption, follow the original route through Pip. Give Yva Spark tea and use **Arc chain** on **B**. The arc hits A. Confirm that Siphon is cancelled. Finish Kit’s attack on C. A has 10 HP.

## Buy and trade between floors

1. Import [Trap pending](../tests/fixtures/trap-pending.json). The crew has 5 gold. Kit can win 6 gold at 90% or lose 2 HP. Select **Choose another room → Safe passage** for 3 guaranteed gold.
2. At 8 gold buy the **Storm rod** for 6. Open **Crew gear & trade**. The rod is selected. Choose **Yva** and equip it. The Spark fork returns to the stash.
3. Expand Yva’s worn slots, choose **Trade** beside the rod and pick **Kit**. Check **Storm rod → Kit** and **Wind bow → Yva**. Compare both heroes before selecting **Swap**.
4. Reload and resume. Check the equipped weapons, **2 gold**, a Coal knife and Spark fork in the stash, and no second purchase. No combat draws were spent. The count remains 15.

## Spend a charge once

Import [Shop purchased](../tests/fixtures/shop-purchased.json), a separate Quick play branch with 0 gold and one Spark Lantern. A reload must preserve the purchase. Continue to Glass Arcade, choose **Sharpen blades**, then use **Spark Lantern** on Kit. Kit reaches 2 Focus. Export and compare with [Artifact spent](../tests/fixtures/artifact-spent.json). Import that file and resume after reloading. The lantern is gone and the secondary is spent. Strike to reach the next player’s handoff.

## Check the four rows

The two columns contain berth 1 on the left and berth 2 on the right. From the top, the rows are Helm, Rigging, Prow and Hold. A red letter labels an enemy attack and a purple exclamation mark labels a trap. Select an open berth to compare Step destinations. The preview assumes the rest of the crew stays put. A later Squall can change who gets hit.

- Import [Bell toll](../tests/fixtures/bell-toll.json). Brin has 27 HP. Choose Hold 1 or Hold 2. Either shows a 90% chance of 1 trap damage after Hold absorbs 4. Confirm Step and open **Intel**. Strike and end the turn with each of the four heroes. The trap lands and Brin has 26 HP. Reimport to try the other berth.
- Import [Wire cutters](../tests/fixtures/wire-cutters.json). Pip can disarm the same trap by stepping. Preview Hold 1 and close the dialog to leave the trap armed. Confirm that Step and reload. The disarm persists.
- Import [Rocket Garden](../tests/fixtures/rocket-garden.json). Select A, B and C by their models or their HP cards. Kit’s Strike odds should be 99%, 100% and 96%. Switch to Illustrated and repeat.

## Try the class rules

Use the [class comparison and replay guide](classes.md) for two format 7 saves. [Static](../tests/fixtures/static.json) demonstrates Yva’s live accuracy and linked-target damage. [Overload](../tests/fixtures/overload.json) shows what the Storm rod changes for each recipient. New games keep these classes with the revised Aim and enemy rules. The following four earlier saves intentionally keep classic ratings.

## Try both Hold berths

Import [Hold mid-turn](../tests/fixtures/hold-midturn.json). Brin is in Hold 1 and Orris in Hold 2. Orris has spent his secondary on Step. Try **Starfall** against A, then **End turn**. Nix goes next. Reload and resume to check that the formation, turn and rolls are preserved. Switch to **Illustrated** from **Game menu → Battle graphics** to see the same positions.

Hold reduces trap damage by 4 in either column. The original six berths keep their IDs and the same priority for forced moves. This save uses format 6 because it contains a Step into Hold. Older builds cannot read it.

## Compare a drop without committing

Import [Storm rod](../tests/fixtures/storm-rod.json), a format 5 save with two pending drops. The comparison opens on Pip. Choose **Orris** and compare the Frost sling with the Storm rod. Base class damage goes from 8 to 12, gear hit chance goes from 90% to 86%, and Stormwire replaces Rimeglass. Choose **Nix** to see that Stormwire stays. Press Escape, reopen **Compare gear** and choose **Orris** before equipping.

The Frost sling moves to the shared stash. A second comparison opens for the armor slot. Stash that drop and reload. The two stashed items should each appear once, with the Storm rod on Orris.

## Trade with a pending drop

Import [Overload](../tests/fixtures/overload.json). The Storm rod opens on Nix. On a phone choose **Hero stats**. Select Yva and check that Static, Arc chain, Overload, the Wind bow, empty armor and Briar ring replace Nix’s details. The pending drop stays the Storm rod. Choose **Compare drop** to go back on a phone.

In **Crew gear & trade**, trade Yva’s Wind bow with Kit. Check both destinations and each hero’s changes. Cancel to leave the crew untouched, or confirm to exchange the two weapons without taking the Storm rod. A confirmed transfer is one replay command. Use this build or later to open saves containing that new command. Earlier command histories still load unchanged.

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

## Check the forecasts on a phone

Reimport Rocket Garden. A threatens Helm with Crush, B threatens Prow 1 with Claw and C threatens Rigging with Squall. The purple **!** means Firework at Prow 2. Open **Intel**, close it, then select Rigging 1. The Step preview shows C at 86% for 5 damage after Kit’s armor. Confirm Step and reopen Intel. Kit now appears under Squall instead of Crush. Helm is still marked because another hero could move there before A acts.

## Repeat the checks

See [the playtest workflow](playtest.md) for recording, input timing and independent review. The [earlier motion measurements](https://github.com/fa-hh/skywake/blob/b826358c0b51328688fc1b68d75b8379e6345ebc/docs/verification.md#check-motion-and-timing) belong to the pre-integration build. Compare live runs on the same machine and keep controlled clocks separate.
