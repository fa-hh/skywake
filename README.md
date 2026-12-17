# Skywake · The Drifting Isles

The sun has gone cold. A brass beetle carries its last sparks, and your airship is the only one that can reach it. Chart a route through the islands, recruit a crew and fight for a place on the deck.

**[Download Skywake 4.1](https://github.com/fa-hh/skywake/raw/refs/heads/main/Skywake-4.1.html)** · [Contributor guide](CONTRIBUTING.md) · [License](LICENSE)

Save the linked file as `Skywake-4.1.html` and open it in a browser with JavaScript enabled. If GitHub shows the [file page](Skywake-4.1.html), choose **Download raw file**. The game runs offline from that one file. It includes the art, fonts and sound.

![Four crewmates face three enemies on the Rocket Garden deck. Kit has the Cloud rook targeted and can move to a free berth before striking.](docs/deck.png)

## Your first voyage

1. Pick **New voyage** and try **The Last Light** in **Voyage** mode. Light two beacons and sail east to face Cinderhorn. For a shorter series of battles, pick **Night fair** on the title screen and climb four floors.
2. Select **Turn-based** to advance with **End turn**, or **Quick play** to advance automatically after a move or attack. Both use the same turn order.
3. Choose two to four of the eight heroes. In **Solo**, you control the crew. In **Pass & play**, each player takes one hero and passes the device when prompted.
4. On the chart, select an adjacent gold hex and choose **Sail**. At a battle, read the queue and open **Intel** to see where enemies will hit.
5. Select a foe to see your odds. Try **Step** to leave a threatened berth or **Aim** to improve your shot, then use **Strike**. A class skill costs two Focus. Strike and weapon moves cost none. Unspent Focus carries between fights.

Tap or click to play. With a keyboard, use Tab and Enter, arrow keys on the chart and Escape to close dialogs. On a Mac, Option-Tab may be needed. On small screens, **Actions ↓** and **↑ Deck** jump between the stage and controls. The game respects reduced motion. Sound is optional.

## Keep a voyage

The browser holds one autosave and one optional bookmark when local storage is available. Local files can have separate storage in different locations or browsers. Before moving the HTML, clearing site data or starting over, open **Save** or **Saved voyages** and choose **Export save file**.

To pick up on another device, open the game, choose **Saved voyages → Import save file**, select the JSON and confirm. Import replaces the autosave and leaves the bookmark alone. Version 4.1 reads save formats 1–5. A fight in an older save finishes under its previous rules.

## Build and test offline

Use Node.js 22 to work on the source. The build and tests use only Node's standard library. Run these commands from the repository root.

```sh
node scripts/build.cjs --check
node --test tests/game.test.cjs
```

The first command compares the committed HTML with a fresh build in memory and prints its SHA-256. Run `node scripts/build.cjs` to regenerate the file after edits. See [Contributing](CONTRIBUTING.md) for the source map and browser checks.

## Credits and reuse

The original game, code, writing, illustrations and documentation are available under the [MIT License](LICENSE). Cinzel and DM Sans carry their own [SIL Open Font Licenses](THIRD_PARTY_NOTICES.md). Keep the MIT notice with redistributions and preserve the embedded font notices.
