# Skywake 5 asset inventory

The SVG shapes, character parts, poses, scenery, story text, interface and gameplay logic were created for Skywake. The browser synthesizes sound with Web Audio oscillators. `docs/deck.png` is a capture of the game. The character and enemy rigs, weapons, poses and deck fixtures in `src/deck/` are original procedural geometry and motion created for this edition. The contact shadow is a generated radial texture. No model files, external image packs, recordings or third-party animation clips are required.

## Renderer

The playable file includes [Three.js 0.187.0](https://www.npmjs.com/package/three/v/0.187.0) under its [MIT license](https://github.com/mrdoob/three.js/blob/r187/LICENSE). The build copies the complete license from the installed package into the HTML alongside the Skywake license. TypeScript, esbuild and Playwright are development tools.

## Fonts

The following Latin WOFF2 files are unmodified copies from the named Fontsource releases. The source packages store them under `files/`. Each directory below includes the package's original copyright and SIL Open Font License 1.1. The build embeds the same fonts and license text in the HTML. The MIT license for the game does not cover the font software.

| Family and authors | Source | Files and license |
| --- | --- | --- |
| [Cinzel](https://github.com/NDISCOVER/Cinzel) · The Cinzel Project Authors | [@fontsource/cinzel 5.3.1](https://www.npmjs.com/package/@fontsource/cinzel/v/5.3.1) | [Latin normal 600 and 800](vendor/fonts/cinzel/) · [OFL 1.1](vendor/fonts/cinzel/LICENSE) |
| [DM Sans](https://github.com/googlefonts/dm-fonts) · The DM Sans Project Authors | [@fontsource/dm-sans 5.3.1](https://www.npmjs.com/package/@fontsource/dm-sans/v/5.3.1) | [Latin normal 500 and 700](vendor/fonts/dm-sans/) · [OFL 1.1](vendor/fonts/dm-sans/LICENSE) |
