# Exit Strategy — design card and prompts

Cleaned from `shared/exit/ART.md` and the task notes, plus the poster prompt in `art/Poster.md`.

## Design card (ART.md)

### EXIT STRATEGY

The board says cut burn. You bolt two fire extinguishers to an office chair and take the entire company downhill. Rescue your cofounders, whip the conga line through a plate glass shortcut and launch it aboard the last acquisition ferry.

One instant should sell it. The founder glances over her shoulder, the extinguisher pins pop, and the window explodes outwards. A ribbon of wet San Francisco asphalt falls to a sunlit bay beyond a thicket of cables, awnings, balconies and traffic. Comedy played straight through a real chase camera. Fresh, animated and tactile. Think hand painted accents on real material surfaces, accurate scale, shaped silhouettes, movie light.

### Shared stage

Three 0.180.0, `import * as THREE from 'three'`. Standard ES modules. One metre per unit. Right handed, +Y up, +X screen right, down the hill is -Z. Distance `s = -z`. Initial travel is north. World zero at the start. Use sRGB hex colours, sRGB albedo maps, linear data maps. Daylight, warm sun from camera left and slightly ahead, cool fill, ACES, reflections. I own lights, fog, camera, sky, roads, pavement, props, effects and film. Supply meshes and textures with original or reusable provenance. Relative imports within your folder. Inline compact assets or import as data URLs via esbuild.

### City — `city/index.js`

Export **createBlock({index,side,start,end,ground,style,seed})** returning a THREE.Group in WORLD coordinates. side = -1 left, +1 right. Street wall at x = side * 13, extending away from street. Windows face the centre. Build from s=start to s=end, lengths 48m (block interval 64 m and 16 m intersection gap). ground(s) gives absolute y of road surface, add 0.16 for pavement. Descends as much as 22% on hills. Terrace the shops, base down to meet downhill sidewalk. I will provide side streets and sidewalks. style is 'mission', 'painted', 'financial' or 'wharf'. index starts at 0, seed integer. I can leave out either side of a block for special shortcuts. Please group and batch for about ten simultaneously visible sides, aim 10 draw calls or fewer per side. Share textures, cache the expensive preparation, geometry and material as appropriate. Please send a prototype early.

### Riders — `ride/index.js`

Export **createRider({index,seed})** returning **{root,update}**. root is a THREE.Group, at wheel contact height y=0, centred on chair stem, facing -Z. Index 0 is our star, 1..5 other hires, imaginative colour and accessory choices. Large theatrical scale, about 1.15 m wide and 1.9 m tall with tail for readability. Give the hero a silhouette seen from behind. I handle heading, roll and slope on root. update({time,dt,speed,steer,boost,air,look,hit}) animates the child parts. Seconds, m/s, steer -1 left to +1 right, other parameters 0..1. Look 1 = glance BACK toward chasing viewer. Please return an optional nozzles array of two THREE.Object3D sockets as a third field and let me know when ready. I handle jets. Keep the hero detailed and other hires economical.

### Handoff

Each owner works in this directory's named subfolder. Use your own project sandbox to test. Send the ready path, revision, example and sharpest objection. I will send the first combined camera shots so all three of us can judge it.

### Streets of San Francisco (city notes)

Owner: city team. See the design card for the course. A building is drawn in local elevation coordinates. Pretend you're standing across the street facing the building straight on. +X right, +Y up, +Z toward you. Street wall z=0. One unit = 1m. x=0 at the centre, available width b.w. Ground y=0 at the shop door. b.base negative means lowest point to cover on this steeply terraced site. The street artist handles the world transform, slope at each x, floor shadow and gable sides. Box heights measured about their centre. Positive yaw rotates +z toward +x.
`b.box(x,y,z,w,h,d,hex,yaw=0,roll=0)`, `b.face([[x,y,z],...],hex)`, `b.rod([x,y,z],[x,y,z],radius,hex,sides=5)`, `b.window(x,y,z,w,h,trim,yaw=0,split=2)`, `b.ground(x)`, `b.r()`, `b.pick(array)`, `b.i`, `b.floors`. Keep assets original. No real brands or named people.

### From the sidewalks of San Francisco (crowd cast)

An original comic world by the Astra game team. The uphill side of a 22% grade is just at the edge of frame. Our cast spot the founder in an office chair and react a little before they pass. Silhouette first. The actor faces local +Z, +X is to the viewer's right, +Y up, origin at pavement. One metre per unit. Adults 1.8 to 2.34m, large readable heads (0.8..1.1m wide), minimum 0.1m thick limbs. Bold animation, thoughtful appealing gestures and sincere faces. The main-road quartet was drawn for stretches of 2.6 m along the sidewalk, with ±0.89 m of depth across it. Each of the six Free Ride stages has a longer clear run. The peacock, sea lion and festival lion spread over 3.4 to 3.64 m along their promenade. The depth of each act lies across world X, between the 29.22–33.25 m and 50.75–54.1 m curbs, mirrored on the west avenue. A raccoon with an extraordinary ringed tail is already the star; these are new friends.

Write `export function dog(kit,variant)` or as briefed, returning a pose function. Helpers: `root`, `joint`, `egg`, `box`, `tube`, `bell`, `spike`, `ring`, `bar`. Pose input: `{time,phase,look,shock,beat,blink,flash,toss,wheel,lean,speed,free}`. Keep about 55–80 shape instances per featured character where practical. Keep assets original.

## Going Public / the morning bell (BELL.md)

Pip keeps five chairs together through a street sprint, a water chase under Captain Blue and a flight over the bridge. The entire company rings the opening bell by flying straight at its clapper. A rival VC in a shark helicopter is trying to take us private before we can.

I own game physics, race timing, light trails, HUD, route, integration and awards. The art team owns the airship and bell, and the tiny transforming wings and boats for the five followers. Reuse the existing chair and WebGL conventions. Both deliveries use Three.js 0.180 ESM.

### Airship

Please deliver `shared/exit/bell/index.js` with named export `createBell({night})`. It returns `{root,update}`. Night is the existing `{value}` uniform at 0 daylight or 1 evening. I add root to the game scene, centered at the tip of the bell striker, +Y up, camera on positive Z moving toward negative Z. I handle its slow lateral motion, world y and z. A proposed hit point is x=0, s=1466, y=SEA+76. The bridge is about 60 metres beyond and 33 m below the goal. The airship presents a bold side profile against the sky from the incoming camera. Navy and coral with gold, cream, and teal details suit this city. Repeat the shark teeth and tail-fin motif, with your own flourishes.

`update({time,ring})` uses seconds on the race clock. ring is -1 before the strike or seconds since impact, starting at 0. I add effects at the strike. Make the bell react fully in the following 4 seconds. The center of a big gold clapper is local (0,0,0). It is designed to be struck and knocked away from the riders. The rest of the aperture out to 10 m in X and 8 m in Y around that center is for the passing chairs and wings. A ring of bulbs or two strips of bunting spelling out the target could also be great. The cinematic camera passes just to one side of the clapper before revealing the pilot.

An airship roughly 65–85 m long and 15–19 m tall fits. The primary approach camera is at (0,-7,79) looking toward (0,6,0), fov 59 landscape and 72 portrait. We also pass at (13,-2,18) looking toward (0,4,0). Share ideas as it develops. I can adjust the finish to fit the design.

### Five flying seats

Please deliver `shared/exit/outrider/index.js` with named export `createOutrider({index,night})` for each hire (index 1 through 5) returning `{root,update}`. I put root at local origin inside each hire's chair, before its 0.88 scale. The chair faces negative Z as usual. `update({time,water,wing,bank,speed})` takes seconds, two 0…1 deploy amounts, signed -1…1 banking and speed m/s. Water and wing can overlap for 0.6 seconds as the floats fold up on ascent. You manage visibility of the equipment. I manage visibility and pose of the underlying chair and tow sleeves. A low ring around the swivel at chair y=0.413 connects tow lines to these seats.

In the air and afloat, the local origin will be 0.43 m above the waves or the formation's flight path. Spacing about 2.45 metres nose to nose in tandem, then up to 4 m sideways and 3.2 m back per row in the air. A span of roughly 3.2 m deployed makes their paper wings clear and keeps Pip prominent. Water speed up to 40 m/s and air speed up to 55 m/s. I'd love a distinct bit of color for each silhouette. I handle trailing spray and contrails. Use your eye for the rest.

## Free Ride (CRUISE.md)

Build `cruise/index.js` plus any needed siblings. I import this next to `src/sim.js` and `src/course.js` in `src/cruise`. You can import the latter as `../course.js`. You can test against copies in your project. You own motion, collision with buildings via the street outline, orbit and follow camera. I own the DOM, input device mapping, traffic and game prop contacts, effects, new side street art and free ride scavenger hunt.

Export `startCruise(g)` which mutates a `fresh(seed,true)` from `sim.js`. Begin on the main street at s=26 looking downhill, with a little rolling momentum. Export `cruiseStep(g,input)` which advances `g.tick`, `g.time` and `g.lead` including yaw, v positive going forward, vx in world X, air time, pitch, lean and hit decay. Maintain `g.steer` (normalized), `g.boost` (0..1), `g.boosting`, `g.braking`, `g.drift` and `g.fuel`. Steps are fixed 1/120. I call contacts against this state right after each step. I'll use a new set of events for Free Ride, and maintain any positions or reset through your `startCruise`. Export `cruiseCamera(camera,g,dt,{azimuth,elevation,wide})` used every frame. azimuth in radians is additional orbit angle relative to the chair, 0 means chasing behind. elevation is delta radians from your good default, positive lifts the camera. dt=0 for hard cuts.

Input for each step is `{steer,gas,boost,brake}`. steer from -1 left to 1 right, gas from -1 reverse to +1 drive, boost / brake booleans. WASD drive, Space boost, Shift brake. On touch I will provide virtual stick for gas + steer and surface drag to orbit. Feel free to make rolling uphill and turning in place forgiving. The racer's collecting and ferry are separate. Make this fun to turn / zoom around, coast, hit ramps, stop, reverse and explore.

Same world and coordinate system as ART.md. Street centres at x=0 and x=±42 with travel on `abs(x)<=11.65` and `33.25<=abs(x)<=50.75`. Main street s=12..1065. Outside avenues s=57..1031. All 16 cross streets drivable, centre s=64*k with k=1..16 and `abs(s-64*k)<=6.75`. Slopes across all roads same `ground(s)`. The main street has our known jumps from `course.js` and a .16 curb beyond `abs(x)=9.7` excluding crossings. The new avenues will be at `ground(s)` flat cross profile. Buildings and decor occupy the rest. The street is open to the sky. I will provide artwork for boundaries / ends. I can position Pip via start+assignment directly if we need a photo shot or teleport. Let me know if you have a better idea.

Deliver a ready path, 1 short motion test, any guidance. Continue to lead the chair art too.

## Whale investor (BREACH.md)

The art team owns an original humpback and its animation. I own the encounter in the new hydrofoil bay. The visual punchline is a whale balancing a miniature replica of the last ferry on his head like a sailor cap. The real ferry remains parked in the background. The whale breaches from right to left, tossing the tiny boat and catching it, before the splashdown. Make the spout and spray beautiful and make a flying shadow read on the water. Give it a very readable face and flukes. Our gliding raccoon can sail underneath him.

Please deliver a directory in `shared/exit/whale` which can drop into `src/whale`. I'll import `createWhale` from `./whale/index.js`. Three r180 and shared art, metal, course functions are next door. Aim for play and scrubbing, with start to end driven by one deterministic phase. The bay is surrounded by lit arches and bridge lights and is usually played at night. The game loop calls this API.

```js
const whale=createWhale({night:env.night})
// night is {value:0} for day or {value:1} for night
scene.add(whale.root)
whale.root.position.set(x,SEA,-s)
whale.root.rotation.y=facing
whale.update({u,time})
```

All transforms local to the root. Local water level y=0, camera toward -Z, whale leaps across the frame toward -X. I place the root in the middle of the jump and steer the camera. u is 0 through 1 over 5.2 seconds. Please leave the root transform for me. Give it a visible call in the water ahead, forewarned via foam, flukes, bubbles etc. Around u=.1 he surfaces at x=+24, then the whole whale travels across the sea. At u=.5 the middle is at x=0, z=0 with clear air from y=0 to at least y=7, and splashdown starts near x=-24 around u=.85. The view looks down the Z axis from 44–72 m back, and the player might reach Z zero at his apex. I'll reward a player who threads the jump. Aim for a 23–31 metre long whale, with an arc that can be read from 100+ m and the foreground. The timings and shadow can bend to your artistic judgment, send me a note of the bounds when ready. I hide the whole root between encounters.

Preview 1280 and 390 wide at night on the water. Please send me the editable source head and best views when ready, plus credits for the assets.

## Captain Blue (whale README)

Drop the eight production modules into the bay's whale directory beside the other actors, with Three r180 available. The road owns its transform, time and visibility. `createWhale({night:env.night})` returns `{root,update}`; call `update({u,time})`. The phase `u` runs from 0 to 1 across 5.2 seconds. `time` is the world clock in seconds. The silhouette surfaces in the launch spray, moving left. The twin chimneys leave the crown at .277 and return at .700. The blast breaks into a pearl shower. A body-length shadow and the two rings track the water-level view. At the middle of the jump, about 10.7 m of air separates the lowest flipper from the lake. A fixed world clock and phase reproduce the same pose.

The splash shaders draw on the existing opaque water at local y=0. A slight lift of the camera as the spout opens keeps the whole miniature ferry in the shot. Use `node --test breach.test.mjs cap.test.mjs` to check the flight, boat seating and replay.

Credit: original models, rig, ornament, effects and motion by the Astra game team. The Little Acqui-Hire is a hand-built miniature inspired by the game's own last ferry. All surfaces and spray are generated here. The renderer is Three.js, distributed under its MIT licence.

## A salute at the last pier (finale README)

The film camera catches low palms behind the ferry crew as it swings around the deck. A line of fire moves along the bridge, stars open in front of its cables, then gold branches fall past the towers. The water mirrors the shells from the current eye. Each burst sends a ring across the bay.

```js
import {bridgeSalute} from './finale/index.js'

const salute = bridgeSalute(scene, night) // once for this Three scene
salute(secondsSinceWin, reducedMotion)    // before each render, after choosing a view
```

Pass a negative time before the win. The reveal ends at seven seconds. The time can come from the win, the replay clock or a manual launch in flight. A held still at 2.185 seconds gives reduced-motion players a photograph without launches or flicker. The glider camera at 3.162 seconds has the widest set of colours. For the crew photo try 2.1 to 2.35 seconds.

The two transparent layers reuse the game's `night` uniform. The sky makes one draw with eight-segment ribbons and the water makes one draw on the existing sea plane. Geometry is refreshed in tenths of a second and the shader supplies continuous motion. Testing in Node requires Three 0.180.0. Run `batch node --test salute.test.mjs` with that dependency in reach.

## Opening poster prompt (art/Poster.md)

The built-in OpenAI image generator painted the loading illustration from the actual title screen and the first boosted vehicle flip in Exit Strategy. The browser build uses a 1672 by 941 WebP copy. All characters, vehicles and scenery in the playable world are rendered in 3D.

Use case: style-transfer. Asset type: full-bleed, horizontal illustrated loading poster for our original game, like a gorgeous painted action-comedy arcade cabinet. Repaint our two attached in-engine images into a single iconic key art illustration. The first is the character identity and costume to match. The second shows our San Francisco street, office chair, twin red fire extinguishers, and sunset light. Omit all UI, lettering and typography. Make an original exhilarating low-angle airborne shot, looking UPHILL, of our exuberant raccoon entrepreneur Pip having just burst out of his startup office window. He is hurtling downhill at us, comfortably seated on an unmistakable fast purple-black wheeled office chair, feet kicking forward showing his orange-red sneaker soles, five-spoke caster wheels seen from below. A pair of small red soda-sized fire extinguishers strapped to its sides leave two streaming sky blue exhaust plumes behind the chair. Match his little charcoal and cream raccoon face, dark eye mask, round brown eyes, large ears, swept tuft of dark hair, bright orange quilted puffer vest, white shirt, gold-striped navy tie, joyful mischievous grin and raccoon ringed tail. His tie flies over a shoulder, paws on the arm rests. Put his face at 67% of frame width and 36% of frame height, and his fully visible chair at 62%, 64%. A few sharp pieces of safety glass catch the light; crumpled pitch papers and a spilled paper coffee cup suspended in the air. Behind him a San Francisco hill lined in jewel-like painted wooden houses and crisscrossing trolley wires; far on the left the faint orange bridge and a dark strip of bay water. Twilight teal sky fading to a vermilion horizon. Keep the leftmost third low detail dark midnight indigo open sky and shadow for a title printed later in code. The scene must flow naturally behind that space. Emphasize extreme foreshortening, directional graphic speed shapes, a strong readable dark silhouette rimmed by peach sunset sunlight. Hand-painted gouache, confident expressive ink and dry brush, subtle tooth of screenprint on pulp paper, bold darks, spot red and butter yellow. Saturated but not fluorescent. This is a polished vintage West Coast movie one-sheet painted by an illustrator. Full bleed 16:9 wide. One raccoon, one complete wheeled office chair. No text, logo, wordmark, writing, HUD, watermark or border, no game screenshot, no photorealism.

## 30 Dec shine pass

The final 30 Dec polish pass added the new racer framing with a hero key, rim and close chase light; the race display with message lane, rolling valuation and hot combo tag; the finish card with a close fireworks volley, cropped team photo and readable Whale Ride link; soft billboard glows for the boost and pickups; and chunky spinning gold-coin cash pickups with warm road glow.

DeepSeek built the effects. Claude directed and merged the pass.

## 31 Dec release notes

What changed since the 30 Dec snapshot:

- The game opens on the 3D street, and a Menu button leads to the whale menu. Play goes straight into the race.
- Demo Day is easier to learn: 3 of 8 gongs, a wider sling, on-screen hold and release cues with direction, and lifted release steering that carries briefly. Recorded runs stay on their original course.
- First-ride signs and cues match the real controls, Captain Blue explains boost, gold ring, reward and retry, and Ferry Run has pickup, aim and landing guides.
- Phones get bigger touch targets and clearer spacing around the thumb controls.
- Offline scores are kept on the device, and the game says when one was not saved.
- A pasted ghost code starts its race or takeover at once, and the ghost distance stays readable on narrow screens.
