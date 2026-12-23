# Skywake 7.4.0 · independent playtest

Draft PR #1 · 7a844e44215f93cd2f83f9645defa68abfa6d34f
Offline Skywake-7.html · 4,122,456 bytes · SHA-256 c7e81019873d31e75997ecfd984686ca8a5edc63b3694558b770da1340ff7180

Open the downloaded HTML locally. Choose The Tidekeeper and recruit a fresh crew for combat roles revision 1 (format 14). The crew sheet is the supplied Nano Banana 3 artwork. The 3D and Illustrated rigs animate independently of the portraits. Compare Brin’s hand at the shield grip, Tao’s arrow nock and drawing hand, and the orb on Yva’s weapon. The pose captures use a controlled clock. The four split-screen clips use real-time browser recordings at 25 fps, cut between heroes with no speed change. The older 7.3.3 deck is on the left. Desktop clips crop to the board. The 390 px WebKit clips show the full screen. Rendering and recorder stalls can shift the two halves. Those clips use identical older saves for visual comparison. All four runs used the same eight starting saves. After each Step and Class action, the browser save matched the rules engine.

## Side-by-side footage

| Viewport | Full 3D | Illustrated |
| --- | --- | --- |
| Chromium 1376 × 900 | [Desktop 3D](film/1376-lit.mp4?raw=1) | [Desktop Illustrated](film/1376-flat.mp4?raw=1) |
| WebKit 390 × 844 at 3× | [Phone 3D](film/390-lit.mp4?raw=1) | [Phone Illustrated](film/390-flat.mp4?raw=1) |

The clips run in recruitment order, Brin, Orris, Nix, Pip, Kit, Yva, Tao and Una. See the [crew at 1376 px](1376-roster.png), [390 px](390-roster.png) and [320 px](320-roster-6.png), the [desktop](1376-battle.png) and [compact](320-battle.png) battle decks, and the [3D](cast.png) and [Illustrated](illustrated.png) cast sheets. The [class guide](../classes.md) includes stills of Brin, Tao and Yva.

## Play the nine checkpoints

Export your own voyage first. Use **Saves → Import save file** to load the JSON saves in [tests/roles](../../tests/roles). For the videos, open a save in [clip-starts](clip-starts), Step to Hold 1 and use Class. In a pending handoff, press Ready. Use Strike and End turn to advance to the marked attack. Match Intel with the outlined berths and the damage cards. Berths below are zero-based, two per row from Helm to Hold. The times are from the start of the named attack in a 10 ms controlled-clock test.

| Save | Announced berths | Contact | Total |
| --- | --- | --- | --- |
| pincerCoil | 0, 2, 5 | 410 ms | 820 ms |
| seamShot | 0, 4 | 330 ms | 660 ms |
| lowPass | 0 | 340 ms | 680 ms |
| ventCycle | 0, 2, 4, 7 | 440 ms | 880 ms |

Load aim-spent and spent-primary, reload, continue and try Strike or End turn respectively. Reload handoff and pass the device. Load wind-bow-drop and choose the first recipient. Strike should gain 10 percentage points. Equip and reload. Load night-fair-ending for a completed voyage. All nine checkpoints passed in both renderers in Chromium at desktop width and WebKit at 320 px.

## Story and loot

For 011, choose the first option followed by two second options. Una’s glass roll returns in [A Beacon of Our Own](webkit-011-ending.png). Reverse those choices for 100. Yva’s wreck bell returns in [The Still Wheel](webkit-100-ending.png). Both callbacks survived reload on desktop and compact screens. The all-first and all-second routes also passed.

With Kit, Pip, Tao and Una on 011, seed 2652955069 opened with Echo pin and Storm rod. Seed 1014590326 opened with Fireproof mail and Echo pin. Across 96 seeds the first drops had 26 distinct ordered combinations. The full sequences all differed. Ten drops from nine possible items meant at least one repeat in every run. The same item had already appeared on that run for 344 of 960 drops. All 960 pending rewards survived save and reload.

## Verification and limits

A clean rebuild, type checks and 104 tests passed. The GitHub file matched the rebuild. The 77 legacy continuations covered formats 1–7 and 9–13 over 3,710 commands. Format 8 remains unsupported. Old voyages retain their rules. Save comparisons also cover Auto, overrides, pass-and-play and reduced motion.

The clean integrated checkout reproduced the isolated combat patch’s matched simulation output byte for byte (SHA-256 4329797aa5569c890ca423f4229df7dfc0863b4c88b16c2d2bdf91060710eecc). The two policies won all 4,608 simulated voyages. These results show how the probabilities changed. Human difficulty is still open.

Run npm ci, npm run build, npm run check and npm test in a clean checkout. Use the Playwright setup in CONTRIBUTING.md. Run node tests/fair-roll.cjs, node tests/roles-replays.cjs, node tests/roles-browser.cjs, node tests/roles-loot.cjs and node tests/roles-matrix.cjs matched.jsonl 96. For the unrecorded profile, set BASELINE to the 7.3.3 HTML at dc4a8d139452 and run node tests/finale-profile.cjs.

The profile covers one warm-up and five identical Strikes in each setting with video off on Apple M5. The [raw profile](profile.csv) reports requestAnimationFrame intervals and median times from issuing the command to the first callback, resolved impact and unlock in milliseconds. “long” counts intervals over 33.3 ms. Desktop used Chromium with Metal, phones used WebKit at 3× in emulation on the same Mac. Full 3D submitted about 5% fewer triangles at impact. Baseline intervals were noisy, particularly desktop Illustrated and landscape 3D. A physical phone, battery tests and broader hardware coverage remain outstanding.

Integration by Worker Max · gpt-6.3-astra · ultra effort.
