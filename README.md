# Skywake 7 · The Tidekeeper

The Moonbell Fair travels on a sky whale. Tonight her clock has swallowed the last hour of night. Climb aboard, chart a route through four battles and decide what to do with the stolen hour. The three earlier stories are under **Island voyages**.

**[Download Skywake 7.5.0](Skywake-7.html?raw=1)** · [Contributor guide](CONTRIBUTING.md) · [License](LICENSE)

Save the linked file as `Skywake-7.html` and open it in a browser with JavaScript enabled. If GitHub shows the [file page](Skywake-7.html), choose **Download raw file**. The game runs offline from that one file. It includes the art, fonts and sound.

**First time aboard?** Follow Mica, the ship’s puffin lookout. Choose **The Tidekeeper → Choose crew → Visit the fair → Enter the fair**. On the battle deck open **Intel** to see where the next attack will land. Pick a foe and try **Strike**. You can skip Mica’s four pointers and keep playing at any time.

**Replay tutorial** on the main menu brings Mica back. If you have an autosave, the replay runs in practice mode. Choose **Exit** and then **Continue** to get back to your saved crew. Practice progress disappears when you leave or reload. With no autosave, the guided game is your first real voyage.

Choose **Got it** to dismiss one tip or switch **Hints** off on the main menu or in the game menu. **Field guide → Show all hints again** brings back the explanations. The browser remembers these preferences separately from your save files when local storage is available.

![Tao faces Stormheart, Riveter and Lurewing at the Midnight Wheel. Static wake threatens Rigging and Bell toll covers the whole crew.](docs/deck.png)

## Early rewards in 7.5.0

Start a new voyage to try the revised drops. Your first two battle victories favor gear the crew hasn't seen yet that improves a stat or adds a perk. A second copy can still help a teammate. Try the [Echo pin save](tests/early-loot/useful-duplicate.json) and compare Kit, who already wears one, with Pip, who has an empty accessory slot.

**Only new voyages start in format 15.** Earlier saves keep their original drops, even if you load one before the first battle. Keep 7.5.0 or a newer compatible build to open a format 15 save. See the [replay guide and results](docs/loot75/README.md).

## Meet the crew

The first route through the fair now carries a promise. Listen to the two crewmates at the fork. The one you back will return at the next port and at the end, even if you change course.

Brin raises a shield, Orris carries an orrery, Nix turns a reverse blade and Pip checks a boiler gauge. Look for Kit’s striped tail and hooked cutter, Yva’s wing spots, Tao’s fur mantle and Una’s feathered cap.

## Controls and movement

Press **?** for the [key list](docs/shortcuts.md). Use **I** to see threats, **S** to choose a Step, **1** to Strike and **E** to end a turn. In pass-and-play, release the previous key before the next player presses **R**. Phones have a menu bar above the deck and action buttons below it.

Watch Brin plant behind his shield, then try Nix’s low crossing stride or Una’s skip. The same movement cues play in 3D and Illustrated. Turn on reduced motion in your device settings to skip the animation. Choose **v7.5.0** on the title screen or **Game menu → What’s new** to check your crew’s save format and rules.

Compare [all eight combat roles and starting odds](docs/classes.md). Try the [Wind bow drop](tests/roles/wind-bow-drop.json) or [Vent cycle](tests/roles/ventCycle.json) from **Saved voyages**. In the latter, open **Intel** to see the four locked berths, then use Step or ward before Stormheart discharges.

## The deck in 3D

The game uses WebGL 2 for the battlefield. Choose **Game menu → Battle graphics** to switch between full shadows, lighter 3D and the illustrated deck. The illustrated view also takes over automatically when the browser cannot create or keep a WebGL 2 context. The island chart and portraits retain their illustrated style.

To try a crowded encounter, save [Stormheart at the Midnight Wheel](tests/fixtures/stormheart-staticWake.json) to disk, then use **Saves → Import save file**. Export your current voyage first. See the [replay guide](docs/verification.md) for the enemy counters and a shop replay.

## Choose a crew

Start a new game and choose **Compare all** to see the eight classes together. Tao can open reliably against a fresh target. Nix trades accuracy for damage and gains 12 points to hit after Step. Yva can turn a link from Aim into extra damage. The [class guide](docs/classes.md) covers every hero, including two short replays for gear and research.

Open the diamond for **Crew gear**. Select a hero to see their starting values, equipment boosts, class trait and research. During battle the active hero’s sheet also shows damage and odds against the selected foe. New drops compare with the recipient’s matching slot.

The crew deck has **two columns and four rows**. Each row is a station. Berth 1 is on the left and berth 2 on the right. Select a **+** to see which attacks and traps would reach you before confirming **Step**. Fang jab hits one berth. Constrict threatens both berths in a row.

Letters on berths identify the attacking foe. A purple **!** marks a trap. On a phone, the line above the deck names the next enemy attack and the trap destination. **Intel** gives the full order, odds and expected damage if the crew stays put.

| Row from the top | Left | Right | Bonus for either berth |
| --- | --- | --- | --- |
| Helm | Helm 1 | Helm 2 | Take 2 less damage per hit |
| Rigging | Rigging 1 | Rigging 2 | Gain 10 percentage points to hit |
| Prow | Prow 1 | Prow 2 | Deal 2 more damage |
| Hold | Hold 1 | Hold 2 | Take 4 less trap damage |

## Your first voyage

1. Pick **The Tidekeeper** for the guided Night fair story and climb four floors. To explore the islands instead, choose **Island voyages** and try **The Last Light** in **Voyage** mode. Light two beacons and sail east to face Cinderhorn.
2. Select **Turn-based** to advance with **End turn**, or **Quick play** to advance automatically after a move or attack. Both use the same turn order.
3. Choose two to four of the eight heroes. In **Solo**, you control the crew. In **Pass & play**, each player takes one hero and passes the device when prompted.
4. On the chart, select an adjacent gold hex and choose **Sail**. At a battle, read the queue and open **Intel** to see where enemies will hit.
5. Select a foe to see your odds. Try **Step** to leave a threatened berth or **Aim** to improve your shot, then use **Strike**. A class skill costs two Focus. Strike and weapon moves cost none. Unspent Focus carries between fights.
6. When an enemy drops gear, the comparison opens after battle. Choose a hero to compare the item with what they wear in that slot. **Equip** puts the old item in the stash. **Stash** keeps the drop for later. Escape closes the comparison without spending the drop. Choose **Compare gear** to reopen it.

Tap or click to play. With a keyboard, use Tab and Enter, arrow keys on the chart and Escape to close dialogs. On a Mac, Option-Tab may be needed. On small screens, tap the shortcuts below the battlefield for common moves and **End turn**. Tap **Actions** or press **D** for the full list and supplies. Intel, Plan turn and combat pickers open beside or below the deck. Use **×** or Escape to close them even after scrolling. The Ready bar passes control to the next player without hiding the battle. The game respects reduced motion. Sound is optional.

## Plan a turn

In a Tidekeeper battle, **Plan turn** (**P**) previews the selected foe before spending any actions. Compare attacking now with the Aim success and miss forecasts. Aim uses a secondary even when it misses. Check damage on hit, Class Focus costs, Gear cooldown and the effects shown for the selected target.

**Edit weights** sets action selection for the active hero. Aim is a percentage before an attacking primary. The other numbers are weights shared among currently legal primaries. Zero excludes an action. **Suggest** is read-only until you choose **Use suggestion**. **Auto for this hero** plays eligible moves until you take control, use a manual action, reach a co-op handoff or reload. Your existing End turn and Ready controls remain in charge of progression.

Saving weights keeps format 15 on new voyages and format 14 on crews from 7.4.0. Saving weights on an imported format 11 voyage upgrades it to format 12. Export your format 11 file before saving weights if you want to keep both. Previewing a turn leaves the format unchanged.

Try [Yva’s successful Aim](tests/plans/yva-0-before-aim.json) and [her missed Aim](tests/plans/yva-8-before-aim.json). Choose **Plan turn → Suggest → Use suggestion**. Watch how Strike changes from 75% for 5 damage to 85% for 8 when the link lands.

## Recover Focus

Land a Strike without spending a secondary to gain 1 Focus once per hero per fight. **Center** spends your primary for up to 2 Focus, or 1 after a secondary. Neither option takes you above 3. Block protects against one damaging enemy move. It restores no Focus. On phones the next attack and trap stay above the orders as you scroll.

## Read the enemy queue

Choose **Field guide → Sky bestiary** to rehearse a wind-up. Press **Release** to see how the move finishes. In a new voyage, **Disrupt** spends your secondary and 1 Focus to stop one channeled move. The crew can do this once per round. Your primary loses 2 damage and Class and Center are unavailable that turn. Format 10 retains its original primary cost. On phones, **Actions ↓** opens the full list, including your [class talent](docs/classes.md#talents).

On new voyages, **Intel** lists each standing actor’s chance at the round’s one extra turn. Faster actors have higher odds. A + in the queue marks the winner. The extra slot follows the regular turns and comes before any trap. If a foe wins it, its Rush locks one berth at the start of the round. The extra turn strip names that berth and a gold letter with a + marks it on deck. Defeating the foe cancels the Rush.

**Plan turn** shows damage after resistance for the selected foe, plus the chance of hostile effects on a hit. Cinder Coil deals Ember damage and can Scorch. Nix’s Twin fangs deals Piercing damage. **Intel** shows incoming damage after the crew’s resistance and defenses, and the chance to Bind or Shove on damage. An anchored hero prevents Shove. A successful Bind weakens attacks from the affected berth through the next round.

- **Coilwyrm** tightens its neck before Constrict. Step out or stop all the damage. Otherwise attacks from that row lose 2 damage through the next round.
- **Riveter** raises its hammers to build cover. It absorbs 3 damage from one direct hit. Prow, Flux and Quarry bypass it.
- **Lurewing** folds its wings to cast a decoy. Reveal it with a link, Quarry or arc damage. Keel sweep pushes heroes who take damage.
- **Stormheart** keeps its announced targets even if its defense changes mid-round. Blue means a shell, violet means extra evasion and orange means no passive protection. Check the shape in Intel. Offset pulse can target a column, alternate columns by row or leave only one row safe.

**When an enemy appears twice**, the first beat follows your opening hero. Your other heroes get to act before the second beat. Block covers one damaging slot. Disrupt cuts only the selected foe’s next special. After a successful Step, **CLEAR** marks an empty zone. **DODGE** marks a failed enemy roll. A crossed ring and **BREAK** mean the cast was interrupted.

Try [Coilwyrm’s two beats](tests/fixtures/coilwyrm-stagger.json). Block the bite, then decide whether Orris should Step out of Prow before Draw across. Reimport to try Disrupt or Step as Brin. The [replay guide](docs/verification.md) covers the other patterns.

### Enemies on imported voyages

- **Coalback** starts each round with Plate. Its first direct hit takes 3 less damage. Attack from Prow or set up Flux or Quarry to bypass it.
- **Cloud rook** aims Crosswind at a fixed row. Step out before it acts. Damage pushes survivors to open berths unless they are anchored. Rimeglass can protect a teammate.
- **Reef phantom** can spend its turn healing up to 6 HP after the heroes act. Hit the phantom with Short fuse, defeat it or deal arc damage to it. Try targeting a different foe with Yva’s Arc chain so the arc reaches the phantom.

## Between Night fair floors

Choose one room after each of the first three floors. **Safe passage** pays 3 gold. **Trap room** risks HP for 6 gold and shows each runner’s odds and possible loss. **Bonus room** restores up to 8 HP to one wounded hero. **Artifact room** offers a free single-use artifact if the crew has space.

The supply stall then offers one purchase. Buy gear for the shared stash, or carry one artifact. Spend a secondary action in battle to protect a hero from pushes for the round with **Windward Seal**, or restore up to 2 Focus with **Spark Lantern**. The seal still lets damage through. Reloading keeps the stock, purchase and spent charge.

In new voyages, compare the lineups and collect the posted reward before the next battle. **Lookout lane** gives a chart. At the first two forks, **Wreck lane** gives salvage and up to 2 Focus to each standing hero, capped at 3. It adds 2 total enemy HP per hero. Equip or trade new gear at the landing.

- **Quiet the wheel** reduces Stormheart’s HP by 4 per chart and starts with 3 ward plus 2 per chart.
- **Light the beacon** grants each standing hero up to 1 Focus. Salvage twice to raise the gift to 2. Compare each hero’s gain before departure. Both endings are always open.

Try [two charts](tests/departures/finale-two-charts.json) or [two salvages](tests/departures/finale-two-salvages.json) to compare the same crew at the fork. See [the revision 2 replay saves](tests/departures) and [the original revision 1 saves](tests/voyages).

## Keep a voyage

The browser holds one autosave and one optional bookmark when local storage is available. Local files can have separate storage in different locations or browsers. Before moving the HTML, clearing site data or starting over, open **Save** or **Saved voyages** and choose **Export save file**.

To pick up on another device, open the game, choose **Saves → Import save file**, select the JSON and confirm. Import replaces the autosave and leaves the bookmark alone. Auto starts off on import and reload. Keep the previous HTML alongside a backup export before upgrading.

This build reads formats 1–7 and 9–15. Format 8 is unsupported.

- An imported fight from formats 1–4 finishes under its original rules. Formats 1–6 keep classic ratings. Format 7 keeps individual classes and the previous combat rules.
- Format 9 preserves its own combat and room rules. Format 10 retains its costs, patterns and post-fight route rewards. Format 11 revision 1 keeps its original rewards. Saving action weights switches a format 11 log to format 12.
- Format 13 retains its initiative, resistance, gear and attack rules. Format 14 keeps combat roles revision 1 and the original drop selection. Format 15 adds early loot revision 1.

New Night fair runs include rooms. Stories and earlier combat-only fair saves keep their original routes. Use a reader that supports your save's rules and actions, including direct trades.

## Trade gear

From a drop, select the recipient to see the comparison and current loadout. On narrow screens choose **Hero stats**, then **Compare drop** to return. Open **Crew gear & trade**, expand the worn slots and choose **Trade** beside the item. Choose a teammate to see who receives each piece. Previewing and cancelling cost nothing. Confirming moves the item or swaps the two worn pieces in one command. An unclaimed drop stays pending.

Inventory hit ratings include all bonuses before evasion and situational effects. The final chance shown in battle caps at 100%. Older saves import normally. After a confirmed trade, open that save with a build supporting direct trades.

## Artwork

The eight recruitment portraits use one [crew concept sheet](src/art/crew.jpeg) generated for Skywake with Google Gemini Nano Banana 3. The original JPEG retains its embedded content credentials. The battle models use procedural meshes, SVG parts and joint animation.

## Build from source

Use Node.js 22 to work on the source. Install the pinned dependencies once. After installation, the build and rules tests work offline.

```sh
npm ci
npm run check
npm test
```

The check type-checks the renderer, compares the committed HTML with a fresh build in memory and prints its SHA-256. Run `npm run build` to regenerate the file after edits. See [Contributing](CONTRIBUTING.md) for the source map and [playtest workflow](docs/playtest.md).

## Credits and reuse

The original game, code, writing, illustrations and documentation are available under the [MIT License](LICENSE). The file embeds the Three.js MIT notice. Cinzel and DM Sans carry their own [SIL Open Font Licenses](THIRD_PARTY_NOTICES.md). Keep the MIT notice with redistributions and preserve the embedded font notices.
