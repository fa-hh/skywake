# Skywake 7.4 · Choosing a crew

Start a new voyage to use the roles below. Odds are the recruitment values with starter gear. Check **Plan turn** again when the target, available cover, crew health or your position changes. A point adds one percentage point to the displayed chance before the cap.

See the crew picker on [desktop](crew74/1376-roster.png) and [a small screen](crew74/320-roster-6.png). On deck, look for [Brin behind the shield](crew74/1376-lit-Brin-class.png), [Tao moving with a nocked arrow](crew74/390-lit-Tao-step.png) and [Yva casting in Illustrated mode](crew74/390-flat-Yva-class.png).

| Hero | Strike | Class | Gear | When to commit |
| --- | ---: | ---: | ---: | --- |
| Brin | 77% | 76% | 77% | An ally under threat gives Iron wake 8 points or adds 3 ward to an effective Block. |
| Orris | 82% | 81% | 84% | Another wounded, standing ally gives Starfall 10 points. |
| Nix | 76% | 73% | 74% | Step for 16 points, then use Twin fangs on a weakened foe. |
| Pip | 77% | 78% | 77% | Flux or completed cover gives 8 points. Flux bomb bypasses cover. |
| Kit | 79% | 78% | 79% | An active special gives Class 12 points. A live trap can give 8. |
| Yva | 77% | 80% | 75% | Link before Class or Gear for 8 points. |
| Tao | 86% | 77% | 88% | Start with Strike against a fresh foe, or use Quarry from Rigging for 8 points. |
| Una | 80% | 77% | 82% | Reprise gains 10 points when another hero falls or drops below 2 Focus. Revivals restore 12 HP. |

Try the [Wind bow drop](../tests/roles/wind-bow-drop.json) with Nix. The bow adds 10 points to Strike and Gear. Brightsteel adds 3 damage but costs 4 points. The Storm rod adds 4 Class damage and 8 Class points but takes 5 points from Strike and Gear.

## Earlier voyage ratings through format 13

Start a **New voyage** or **Night fair** and choose **Compare all** at recruitment. Each cell under Strike or Class shows direct damage and base hit chance. The two Guard numbers are damage stopped per enemy hit and per trap hit. They apply before any equipment, position or temporary ward.

| Hero · class | HP | Strike | Class | Guard | Trait and trade-off |
| --- | ---: | ---: | ---: | ---: | --- |
| Brin · Vanguard | 36 | 5 · 82% | 9 · 79% | 2 / 0 | **Breakwater** adds 2 to Strike from Helm. Staying there protects Brin but gives up Rigging’s accuracy boost. |
| Orris · Seer | 27 | 5 · 90% | 8 · 94% | 0 / 0 | **Daybreak** heals another wounded, standing hero by up to 3 HP on a Strike hit. Lowest HP has priority unless Brin intercepted for Orris in a new voyage. Orris needs protection in return. |
| Nix · Duelist | 26 | 6 · 86% | 15 · 76% | 0 / 0 | **Footwork** adds 12 percentage points to the next attack this turn after Step. Twin fangs hits hard but has the lowest starting accuracy. |
| Pip · Artificer | 30 | 5 · 84% | 10 · 85% | 1 / 2 | **Tinker** adds 2 to a weapon move’s direct hit. Scorch and arc damage stay fixed. Weapon moves skip the following round. |
| Kit · Saboteur | 30 | 5 · 88% | 8 · 81% | 0 / 4 | **Trip switch** guarantees Snip and adds 3 to Strike that turn. Snip removes the armed trap that Hot fuse would otherwise exploit. |
| Yva · Stormcaller | 26 | 5 · 80% | 8 · 87% | 0 / 0 | **Static** adds 3 direct damage against linked foes. Aim or an earlier link sets up the bonus. Unassisted Strike has the lowest starting accuracy. |
| Tao · Tracker | 28 | 6 · 96% | 11 · 89% | 0 / 1 | **First blood** adds 2 to Strike against a full-health foe. Tao makes a reliable opener but loses the bonus after the first wound. |
| Una · Bard | 32 | 5 · 89% | 8 · 86% | 1 / 0 | **Chorus** gives the crew 2 protection against the next foe this round on a Strike hit. It keeps stronger wards and expires at round end. |

## Talents

In a new voyage these moves compete with Step, Aim and the other secondaries. A class skill is still a primary. On a phone choose **Actions ↓** to read the cost before committing.

| Hero | Talent | Why use it | Cost or limit |
| --- | --- | --- | --- |
| Brin | Shelter | Add 4 crew ward against the next damaging foe | −2 primary damage |
| Orris | Foretell | Another hero gains 12 points to hit this foe, useful before Lunge | Expires after next round |
| Nix | Lunge | Move to a free berth and add 4 primary damage | −8 points to hit, no Step traits |
| Pip | Strip rivets | Clear cover and prime a +3 Flux hit | 1 Focus |
| Kit | Cut the line | Interrupt a special without spending the primary | −3 primary damage |
| Yva | Ground link | Link two enemies for Stormwire and clear their decoys | No weapon move this turn |
| Tao | Pin the quarry | Add 4 to a teammate’s next hit after existing Quarry | 1 Focus, expires after next round |
| Una | Hold a note | Transfer 1 Focus to a teammate below the cap | Una gives up 1 Focus |

## From a rating to a roll

A weapon move uses the hero’s Strike accuracy plus 2 points for Frost, minus 2 for Storm or unchanged for Ember. Equipment adds its hit bonus to each primary attack. Gear ratings can exceed 100 before combat adjustments.

Coilwyrm subtracts 0 points, Riveter 1, Lurewing 5 and Stormheart 3. Surging costs another 5 points until linked. On earlier voyages Coalback subtracts 0 points, Cloud rook 6 and Reef phantom 3. Bosses subtract another 4. A successful Aim in a new voyage adds 10 points against the selected foe and links it. Format-7 voyages still use +20 hit and +2 damage. Rigging adds 10 points and Nix can earn 12 from Footwork. The game caps the result at 100 after those adjustments. The roll succeeds at or below the percentage on the action. Aim, Riposte and Snip have independent odds.

Open **Crew gear** with the diamond. Base includes the selected weapon type and unconditional class effects. Boost includes items and crew upgrades. The live target panel includes position, target, setup and research conditions. Worn armor reduces both enemy and trap damage. Block fatigue bypasses protection.

## Four combinations to try

| Pair | Setup | Follow-up |
| --- | --- | --- |
| Brin and Orris | With Watchkeeper, Step beside Orris before a Claw aimed at Orris. | After Brin intercepts, Daybreak prioritizes wounded Brin. |
| Tao and Nix | Apply Quarry with Tao’s class skill or a successful Aim with Hunter’s eye. | Each of the next two hits gets +4. Nix can add Twin fangs against a target below half HP. |
| Pip and Yva | Pip’s class hit leaves two Flux charges. With Primer a Strike hit sets up one. | Flux gives +3 to the next hit per charge. Link two foes and use Stormwire to arc to the other. |
| Kit and Una | Snip an armed trap. | A Reprise hit gives the other heroes 1 Focus each, up to their cap. It also works without Snip. |

New voyages show these combinations in battle. The setup hints describe the effects that can overlap. They do not award an extra copy of a bonus.

## Two short replays

Export your own voyage before importing a fixture from **Saved voyages**.

- [Static](../tests/fixtures/static.json) puts Yva against B with a Wind bow. Strike starts at 80%, increases to 88% from equipment and falls to 85% against Reef phantom. Aim rolls 25/92. Reload and resume if desired. Strike now shows 13 damage at 100% and rolls 14/100. The 13 includes 8 equipped damage, 2 from Aim and 3 from Static.
- [Overload](../tests/fixtures/overload.json) opens the Storm rod comparison. Choose Yva. Arc chain goes from 11 to 14 damage. Gear accuracy falls from 90% to 78% and Rimeglass becomes Stormwire. Overload raises the arc against a second linked foe from 6 to 12. Equip, reload and inspect the Wind bow in the stash to see the reverse changes.

These replays use format 7. An imported voyage keeps the class and combat rules represented in its original file. Start a fresh voyage for the new Aim values and enemy tells.
