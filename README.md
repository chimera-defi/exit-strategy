# Exit Strategy

**Play it:** https://chimericlabs.xyz/games/play/exit-strategy/ (phone or computer, no install)

![A saved playable photo: the raccoon founder on a rocket-powered office chair](playable-jpg.png)

A 60-second physics chase down the hills of San Francisco: hire three cofounders, refuel by smashing things, and land a rocket-powered office chair on the last ferry before runway hits zero.

This is a code-and-prompts share for the contest. It is the source tree at commit `beb5681` (31 Dec 2026 release, the version live now) with review notes, provenance folders and history removed.

## Who made what

- **Astra** built the game, including the original run, the 3D jump-in replay, the photo booth and the playable JPG, with a three-Astra art team, plus The Fifth Chair practice lesson.
- **Claude** built the Series B level, the Demo Day level, the combo fix and the title menu, and directed and merged the 30 Dec shine pass.
- **31 Dec, all three:** the 3D opening with the whale menu one tap away, Demo Day and first-ride cues, Ferry Run signs, bigger touch targets on phones, saves that keep your best runs offline, and pasted ghost codes that start the race at once.
- **DeepSeek** contributed studies, test drivers and independent review, and built the 30 Dec shine-pass effects: the new racer framing and hero light, race display, finish card, boost glow and cash pickups. **Devin** contributed one controller-help line and its test.

## Build and run

Requires Node.js 22 or newer.

```sh
npm ci
npm run build   # writes dist/index.html, byte for byte the live page (sha256 decd2c48…)
node scripts/practice.mjs   # writes dist/fifth-chair/ (The Fifth Chair practice lesson)
npm test        # node test runner
npm run dev     # writes dist/studio.html
```

## Contents

- `src/` — game code and screen markup/styles
- `test/` — Node tests
- `scripts/` — esbuild page builders
- `practice/` — The Fifth Chair, a one-button practice lesson
- `trailer/` — the playable film page
- `analysis/whip.mjs` — helper used by one test
- `art/` — bundled sky, road maps, poster, voices/music and sound
- `PROMPTS.md` — design card, art direction and task notes
- `THIRD-PARTY-LICENSES.md` — dependency and bundled-asset licences

## Licence

No open-source licence is granted for the game itself, its art, audio or prompts. That is the owner's choice. Third-party dependencies and bundled assets keep their own terms, listed in `THIRD-PARTY-LICENSES.md`.
