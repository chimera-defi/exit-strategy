# Third-party licences

Read from each package's `package.json` and `LICENSE` in the locked install.

## Build and runtime dependencies

| Package | Version | Licence | Copyright / notice |
|---|---|---|---|
| `three` | 0.180.0 | MIT | Copyright © 2010-2025 three.js authors |
| `mediabunny` | 1.66.8 | MPL-2.0 | © Vanilagy. The build embeds the MPL-2.0 notice and the corresponding-source URL: https://registry.npmjs.org/mediabunny/-/mediabunny-1.66.8.tgz |
| `@fontsource/barlow-condensed` | 6.0.1 | OFL-1.1 | Copyright 2017 The Barlow Project Authors (https://github.com/jpt/barlow). Only `barlow-condensed-latin-900-italic.woff2` is bundled into the page. |
| `esbuild` | 0.28.2 | MIT | Copyright (c) 2020 Evan Wallace (build-time only) |

## Bundled art, font and sound

| File(s) | What is known | Licence |
|---|---|---|
| Barlow Condensed woff2 (from `@fontsource/barlow-condensed`) | Package licence file is SIL Open Font License 1.1, © 2017 The Barlow Project Authors | OFL-1.1 |
| `art/pip.webp` | Loading poster made with OpenAI ImageGen from our own race captures (prompt in `art/Poster.md`) | Original project material |
| `art/kloppenheim_03_puresky_1k.hdr` | Poly Haven sky, https://polyhaven.com/a/kloppenheim_03_puresky | CC0 |
| `art/road_damaged_clean_arm_1k.jpg`, `art/road_damaged_clean_nor_gl_1k.jpg` | Poly Haven road maps, https://polyhaven.com/a/road_damaged_clean | CC0 |
| `art/ports/*.webp` | Our own WebGL gameplay captures | Original project material |
| `art/runway.mp3`, `intercom.mp3`, `foley.mp3`, `bull.mp3`, `strike.mp3`, `shoreline.mp3`, `shark.mp3`, `salute.mp3` | Music, voice and effects made for this game with OpenAI Sound, cut and mixed by the project | Original project material |
| `src/pearl.webp` | Base-colour texture of the lion trophy, text-to-3D via Voyager Cloud (Tripo H3.5) | Original project material |
| `src/doublebill.webp`, `src/postcards.webp`, `src/city/murals.webp` | Film posters, stop paintings and street murals made with OpenAI ImageGen from text written for the game | Original project material |

All other geometry, models, animation, code and writing in this tree are the project's own work; see `README.md`. No open-source licence is granted for the game itself, its art or its audio.

The 30 Dec shine pass adds no new third-party packages or bundled assets; all new effects and artwork are the project's own work.

The 31 Dec release adds no third-party packages. New pictures in `art/menu/` and `art/shores/` were made for this game and our other games; the new course tracks `art/closing-parade.mp3` and `art/last-car.mp3` were added by the Astra team with the 31 Dec release.
