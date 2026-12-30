# Take the Chair

A playable cut of Exit Strategy. Stop the film and choose **Drive now** to take the controls. **Save JPG** puts the inputs in the actual frame. Open that picture in the game's photo booth using **More → Race a ghost → Load JPG**. The player decodes a race from the inputs and judges the finish.

On the website, **Copy link to frame** lets a friend land on the same moment without transferring a file. Try [the ferry handoff](https://chimericlabs.xyz/games/play/take-the-chair/#frame=616) and click the green **Drive** button inside the film. Hold the lightning bolt or Space through the jump.

Each shot starts at a simulation tick on one of the three runs in `stills/`. At 30 frames per second, an ordinary chase covers four physics ticks per film frame. A slow-motion landing covers two. The last shot follows the friend’s drive from the pier. A victory pose takes you back to the approach, when you can still change the result.

## Build

In the Exit Strategy root, with the project dependencies and FFmpeg including libwebp installed, run

```sh
npm run build
node scripts/trailer.mjs /path/to/Exit-Strategy.mp4 dist/index.html
```

The 1080p master and 720p web film share the same 862 frames at 30 fps. Frame links and playable photos use these timings from `cuts.mjs`. Another edit needs its own timeline. Serve `dist/trailer/index.html` and `dist/trailer/Exit-Strategy.mp4` together under `/games/play/take-the-chair/`. The MP4 host supports byte ranges so visitors can seek straight to a shared frame. A request for bytes 12222222–12222322 of the web film returns 206 and those 101 bytes. The page loads the same origin's `../exit-strategy/` game when a viewer jumps in. The generated `Take-the-Chair.html` includes the movie and game for offline use.

The three race tapes, cover, city, characters, dialogue, score and effects come from this game. The trailer uses Barlow Condensed under the SIL Open Font License. Font and game notices travel with the respective builds.
