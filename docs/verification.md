# Skywake 5 · Replay and measurements

The standalone file `Skywake-5.html` is 890,785 bytes. SHA-256 `67146ed740af157d74c8226edb8ae7b21a1b9f5e5977df7e5edb23346746469a`.

## Replay Rocket Garden

1. Download [the three-enemy save](../tests/fixtures/rocket-garden.json). Open the HTML directly. Export any current autosave before importing the fixture under **Saved voyages**.
2. As Kit, target **C · Cloud rook**. Choose **Aim**, then **Rimeglass** and protect **Yva**. C should have 13 HP. End the turn.
3. As Yva, serve **Spark tea** to Yva. Leave **A · Reef phantom** selected and use **Arc chain**. A, B and C should have **11, 19 and 8 HP**. End the turn for Crush.
4. As Tao, choose **Step → Rigging 1**. Confirm and use **Strike**. End the turn. As Una, use **Strike** and end the turn to see Claw, Squall, forced movement and Firework.

The fixture uses save format 5 and has SHA-256 `a36afeb645611af42b25f2e2daa6ffbe8111ad90da0cd772ef9460b7eab38387`. It starts at draw 26 and reaches draw 35 after this sequence.

## Live timing

Measured on an Apple M5 with Chromium 159 reporting ANGLE Metal and WebKit 27.2 reporting Apple GPU. The compact sizes are emulated touch viewports on the same computer. Each row covers five three-target Arc chain casts with the default graphics, no recording and no clock overrides. Run `REPEATS=5 npm run browser` with the test browsers installed.

All times are milliseconds. Input measures the browser click event to the first instanced WebGL draw call. It excludes touch recognition before click and display latency after submission. Contact is the first observed frame with damage text. Unlock is the first observed frame after the busy flag clears. These three columns use medians. Frame p95 pools requestAnimationFrame intervals while the action is busy. The last column counts intervals longer than 33.34 ms.

| Browser | Viewport | Input | Contact | Unlock | Frame p95 | Long intervals |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Chromium | 1440 × 900 | 12.5 | 562.1 | 1095.8 | 16.8 | 10 / 275 |
| Chromium | 320 × 568 | 11.1 | 560.8 | 1094.1 | 16.7 | 0 / 320 |
| Chromium | 390 × 844 | 10.6 | 560.2 | 1093.5 | 16.7 | 0 / 320 |
| WebKit | 1440 × 900 | 11 | 563 | 1117 | 18 | 8 / 268 |
| WebKit | 320 × 568 | 15 | 565 | 1117 | 17 | 0 / 320 |
| WebKit | 390 × 844 | 16 | 564 | 1114 | 18 | 2 / 312 |

One desktop Chromium Arc chain input took 69.6 ms. Five further casts measured 12.4–13.8 ms. Light mode reduced the sampled desktop render from 33 draw calls to 23, but a separate five-cast Light run saw a 66.6 ms frame p95 for the enemy Crush response. Graphics cost and scheduling both affect pacing. These short runs do not establish sustained phone performance.

## Controlled timing and correctness

- With 16 ms clock increments, impact text, affected HP and bar changes first appeared together at 368 ms for 720 ms phases and 528 ms for 1,040 ms phases. Recoil was checked on struck foes. These times start at the first animation frame. A miss does not apply damage.
- 37 guarded animation cases per browser exercised rapid inputs, eight class moves, three elements, Step, sailing, reduced motion and reload during playback. Both engines continued after simulated WebGL absence and after context loss during Aim.
- The 20 real-time playthroughs in `node tests/campaign.cjs --matrix` reached winning endings with 2,212 committed commands, 86 battles and 290 pass-and-play handoffs. Each command was compared to the archived 4.1 engine in the same turn style. The route and seed are fixed. The separate rules suite covers 120 endings.
- The renderer owns the camera, joint poses and temporary effects. Ballistic flight uses a swept sphere contact check. Debris uses a deck-plane collision and restitution. Combat outcomes come from the original action log. There is no general rigid-body or ragdoll simulation.
- Browser checks used automated input. Real phones, sustained thermal performance, screen readers and human assessments of feel remain unverified.
