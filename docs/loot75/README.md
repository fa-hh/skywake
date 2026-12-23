# Skywake 7.5.0 · Early rewards

[Download the offline game](../../Skywake-7.html?raw=1) and start a new voyage. The first two victories favor gear that improves a stat or adds a perk for at least one hero. Items go into the comparison screen as usual. A second copy can still equip a teammate.

**Only new voyages start in format 15.** Open the version button to see [the rules for a fresh crew](390-version.png), or compare them with [a format 14 autosave](320-previous.png). Importing an older voyage preserves its loot draws. Players sharing a format 15 file need 7.5.0 or a compatible later reader.

## Try the checkpoints

Export your current voyage first. Use **Saved voyages → Import save file** to load each JSON. These are four-player, local, Turn-based saves.

1. [Duplicate Echo pin](../../tests/early-loot/useful-duplicate.json) · [Kit](320-owner.png) already has a pin. Select [Pip](320-teammate.png) to see **Gain Echo pin**. It restores up to 6 HP on a skill hit and grants 1 Focus on a finishing Strike, so the raw ratings can stay unchanged. Equip Pip, reload and continue. Both heroes should wear a pin and the Storm rod should be next. [Desktop comparison](1376-teammate.png).
2. [Supply stall and Wreck lane](../../tests/early-loot/wreck-gift-preview.json) · Buy [Hull plate](320-stall.png) for 6 gold and reload. The balance should be 2. Verify the [Storm rod promise](390-wreck.png), take Wreck lane and check the stash after reload. The route adds one rod.
3. [Co-op handoff](../../tests/early-loot/handoff.json) · Reload at the handoff, continue, press Ready and reload again. The incoming player should keep the turn. Choose **Plan turn → Edit weights** to check the format.

## Matched runs

Each row uses the same 96 seeds, Tactical policy and Turn-based mode across three releases. A repeat is a battle drop already offered on that voyage, including a stashed one. The early count covers the first two victories. Route digits select the first or second option at successive forks.

| Crew and route | Early repeats in 7.3.3 and 7.4.0 | Early repeats in 7.5.0 | Early equips in 7.4.0 → 7.5.0 |
| --- | ---: | ---: | ---: |
| Kit, Pip, Tao, Una · 011 | 35 / 384 | 13 / 384 | 384 → 384 |
| Kit, Pip, Tao, Una · 000 | 35 / 384 | 13 / 384 | 384 → 384 |
| Nix, Yva · 100 | 61 / 480 | 23 / 480 | 471 → 470 |
| Brin, Orris, Una · 011 | 35 / 384 | 13 / 384 | 384 → 384 |

On the first row, 19 seeds improved and none worsened. All 13 repeats equipped a second teammate and survived reload. Seed `2026536672` gave an Echo pin in place of a second Briar ring. Over the whole voyage the repeat count fell from 344 to 331 of 960 offers. Each run still repeated an item. Mean primary turns stayed at 46.56.

The two earlier releases had identical drop orders in all 384 pairs. The first victory and every battle after the second still matched 7.4.0 in all 384 comparisons. Results can vary by crew. For Nix and Yva, seed `2709666895` replaced Hull plate with a second Scout coat that the policy stashed. All 1,152 scripted voyages won. Human difficulty and preferences remain open.

## Reproduce the checks

Use the full Git history, Node.js and the Playwright browsers. The comparison reads the three built HTML files and reloads every pending reward. The [summary](summary.jsonl) uses `candidate` for 7.5.0. The complete results file has SHA-256 `3dc0c3c4a22ef85a7ebb145ad71ebaaaba6dc72396db4c084801e74f53b3bb74`.

```sh
npm ci
npm run build
npm run check
npm test
git show dc4a8d139452:Skywake-7.html > ../skywake-733.html
git show 9ac5bc2f4320:Skywake-7.html > ../skywake-740.html
MORE_CREWS=1 RESULTS=../drops.jsonl node tests/early-loot-matrix.cjs ../skywake-733.html ../skywake-740.html
node tests/roles-legacy.cjs ../skywake-740.html
node tests/archive-seven.cjs
node tests/early-loot-browser.cjs
node tests/classes.cjs
node tests/roles-browser.cjs
node tests/roles-replays.cjs
node tests/fair-roll.cjs
```

The 107 unit tests cover both turn styles, including reloads with a stashed offer and rejected revision markers. The direct 7.4.0 comparison matched replay state and exported bytes for 102 imports, including 25 format 14 files, and 5,869 continued actions. Formats 1–7 and 9–14 were exercised. Format 8 remains unsupported.

The offline browser checks used Chromium at 1376 × 733 and emulated WebKit at 390 × 844 and 320 × 568. Set `MEDIA` to a capture directory for `early-loot-browser.cjs` to save viewport screenshots. The checks include version labels, reloads, a stall purchase, a route grant, the two Echo pin recipients and a co-op handoff. No physical phone was tested.

The integration build at `ae6938089d8b` reproduced SHA-256 `4410601171793a7d8983deb62c12751359a41fabca22cf87f27f263003eddb0d` before versioning. The only change to its HTML for release was the build version literal. The released file is 4,124,089 bytes with SHA-256 `dc1164f8cddabbc2c592568ecd47c7550b3d68272c3e1630ae9e8d9e4461c52e`.
