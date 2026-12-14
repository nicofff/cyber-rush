# Cyber Rush 3D

[Play locally](http://localhost:4173/) · [Stage select](http://localhost:4173/?stage=select&role=natsec) · [Published 2D game](https://nicofff.github.io/cyber-rush/)

It's Friday at 4:59. The IT manager gets a ransom note. The CTO gets 99+ [Slack](https://slack.com/) notifications. The national security advisor finds out on live TV. All three have the same disaster recovery plan.

Six months earlier, you put three one-way tickets to Fiji behind glass. Watch the case snap shut or skip straight to the office. If your device prefers reduced motion, the opening scenes show their final frames immediately.

Open [index.html](index.html) directly or run `npm start` with [Node.js](https://nodejs.org/) and open [Cyber Rush](http://localhost:4173/). The engine and fonts ship with the game, so playing and running the browser tests require no package installation. The local server listens on the loopback interface. Set `PORT` to use a different port.

## The 3D experiment

The game uses [Three.js](https://threejs.org/) and [WebGL 2](https://developer.mozilla.org/en-US/docs/Web/API/WebGL2RenderingContext) to draw animated characters, scenery, vehicles and props. The camera follows you from above in the office and terminal, moves ringside for the boss fights and follows the car on the freeway. The map, controls and timing rules stay the same. Dialogue and the HUD use a separate 2D layer.

Try the [office](http://localhost:4173/?stage=office&role=cto&seed=463), [freeway](http://localhost:4173/?stage=drive&role=natsec&seed=463) or [airport](http://localhost:4173/?stage=checkin&role=natsec&seed=463) on seed 463. Browsers without WebGL 2 automatically use the original art. Add `classic=1` to a URL to [compare the same airport in 2D](http://localhost:4173/?stage=checkin&role=natsec&seed=463&classic=1). The two editions keep separate best times.

## Choose a crisis

| Scenario | Office | Drive | Home | Airport |
| --- | --- | --- | --- | --- |
| IT manager | The Boss | Commuters and occasional patrols | Get everyone and the essentials | Three working kiosks and a short trip to the gate |
| SaaS CTO | CISO → Executive floor → CEO | Merging traffic, roadworks, outages and more patrols | The kid unpacks gear until you find the console | Two working kiosks, tour groups and a longer concourse |
| National security advisor | Army Chief → Command center → Defense Secretary → West Wing → President | Craters, wrecks, debris and evacuating police | Blackouts, a flashlight and rearranged bags | One working kiosk, revised TSA instructions and a last-minute gate change |

Choose a mode above the scenarios with the mouse or Left and Right. Use Up and Down to select a role. Enter confirms. Enter or a tap advances the opening scenes and skips the island ending. Esc pauses, M toggles sound, and **R immediately restarts the same route**. Touch devices have on-screen controls. Landscape gives the game more room.

## Play

- **Office and terminal.** Move in any direction with WASD or the arrow keys. On the minimap, gold marks your position and green marks your objectives. The compass points directly toward the nearest objective. Check the map for walls and alternate paths. Every aisle has a detour.
- **Dash.** Space dashes past coworkers and travelers in the direction you’re moving. Wait for the gold marker under someone’s feet to earn an instant recharge. Chain perfect dashes less than three seconds apart. A near miss while recharging shaves 0.55 seconds off the cooldown.
- **Coworkers.** Sidestep the pink line when Sales shouts “QUICK QUESTION!” and let them crash into a desk or a coworker. On harder routes the intern predicts where you’re headed and HR guards a gap. Change direction when the gold square appears. In Chaos the executive assistant calls the crowd to your last position.
- **Office props.** On Hard and Chaos, run into a chair to send it rolling or cross a door to slam it behind you. Free coffee and a working printer draw coworkers away. Everyone with a heart above their head is too distracted to stop you.
- **Between bosses.** Each office wing has its own floor plan. Later wings have a denser crowd of faster coworkers who spot you from farther away. Duck around a corner to break their line of sight.
- **Boss rush.** Tap Space to jab. Hold Down through every hit of a combo. Tap Up when the dodge cue appears. On a counter, release your guard and tap Space for four damage. The CISO only takes counters. Interrupt a fake-out with a jab when prompted. The Defense Secretary and President guard ordinary jabs.
- **Driving.** Tap Left or Right to change lanes. Hold Up to boost. Hold Down as you cross a red light with a patrol. Arrows beside a car signal a merge. The second drive is longer and busier.
- **Packing.** Click people and gear or use the arrows and Space. During a blackout, move the flashlight with the mouse or arrow keys. On touchscreens tap once to inspect a dark tile and again to pack it.
- **Airport.** Watch the marked crossings. Let a tour pass, dash through a boarding wave or slip past a traveler checking their phone. Pink stripes warn of a luggage cart. On Hard and Chaos, green walkways move toward the far end of the terminal and pink ones run backward. Pick a working kiosk, then follow the map to TSA. After the tray challenge, the map switches to the departures side. A last-minute gate change on Chaos can send you back across the concourse.

## Race the clock

The clock starts on the first office movement or dash. Mistakes cost time. Pauses and cutscenes are excluded. The boss rush split includes every fight and the chases between them. The TSA split includes the walk from the kiosk and the tray challenge. The game saves your time as soon as you board.

- [Random](http://localhost:4173/) picks a fresh route each run. R retries the current route. Run Again rolls a new one.
- [Daily](http://localhost:4173/?daily=1) uses the same UTC date as a seed for everyone. Pick the same role to race the same layout.
- [Seed](http://localhost:4173/?seed=463) accepts an integer from 0 through 4294967295. Copy the seed link from a result or give a friend the number and role. A localhost link requires a local copy of the game.

Best times live in this browser and are grouped by role. Random runs share a record. Each date and each fixed seed has its own records. The HUD shows your last split difference against your fastest complete run and updates it if you fall behind during the next leg. Best leg times are tracked independently across completed runs. A star marks a new leg record. The experimental routes keep separate records. Existing bests appear under “Classic course”. Older CTO and advisor times appear separately under “Back-to-back bosses” in their original categories. The earliest version's times appear under “Original course” in Random.

## Stage select

Press **J** or choose **Stage Select** on the title or pause screen. Choose a role and seed, then a scene, wing, boss or stage. During a run, the picker starts on your current stage and seed. Esc returns to the paused action without changing the run. Selecting a jump starts practice and disables score saving. R retries the original jump with the same seed. Choose Main Menu and start a run to race for records again.

[Open stage select](http://localhost:4173/?stage=select) or bookmark a jump such as [CTO check-in](http://localhost:4173/?stage=checkin&role=cto&seed=463) or [NatSec gate rush](http://localhost:4173/?stage=gate&role=natsec&seed=463). The URL updates when you select a stage. Practice recreates the seeded layouts and packed gear. Airport jumps start with a fresh crowd clock and the walk to TSA begins at a working kiosk.

## Browser tests

With the local server running, open any of these URLs in the [T3 Code browser](https://t3.codes/). No console setup is required.

- [Quick check](http://localhost:4173/?test=fast) plays all three scenarios with a simulated clock.
- [2D fallback check](http://localhost:4173/?test=fast&classic=1) plays all three scenarios with the original renderer.
- [Watch the playthrough](http://localhost:4173/?test=watch) renders the same runs at accelerated speed. Let the driver control the game until the report appears.
- [Layout sweep](http://localhost:4173/?test=soak) plays 60 runs across seeds 457 through 516.
- [Replay a seed](http://localhost:4173/?test=watch&seed=463) runs the same seed in all three scenarios.
- [Check today's route](http://localhost:4173/?test=fast&daily=1) tests the daily challenge.

The [test driver](test.js) reads game state to steer, sends keyboard and pointer events, and runs the normal frame updates. It checks the opening, pause and retry, boss lineups and attack patterns, road hazards, packing, airport continuity, security requests, endings, splits, and personal bests. The pilot finds routes on the generated floor plans and times dashes to clear every office and airport leg without a crowd collision penalty. The tests also check that each marked aisle is open, each has a detour and the gates are only accessible after TSA. Test scores stay in memory. Inspect `window.testResults` in the browser for the status, run data, and any failure stack. Automated runs check completion and game rules. Human playtesting is still needed to judge the difficulty.

## Publishing

Pushes to `main` run the [Pages workflow](.github/workflows/pages.yml). Run `npm run build` to create the same static site locally in `_site/`. The [build script](scripts/build-site.mjs) versions the scripts and stylesheet together. Artwork and fonts keep stable URLs so players can load later scenes even if a deployment happens during a run.

## Art and fonts

The 3D sets are built in code. After changing engine imports or dependencies, run `npm ci` and `npm run bundle:3d`, then commit the generated [engine bundle](engine.js) and font files. The [bundler](scripts/build-engine.mjs) includes the [Three.js license](https://github.com/mrdoob/three.js/blob/r180/LICENSE) and copies [Archivo Black](https://fonts.google.com/specimen/Archivo+Black) with its [license](assets/archivo-black-LICENSE.txt).

The 2D edition uses full-resolution [WebP](https://developers.google.com/speed/webp) backgrounds. Only the title image loads at startup. After changing a source PNG, run `npm run encode-art` with [cwebp](https://developers.google.com/speed/webp/docs/cwebp) installed and commit the updated WebP files. The deployment uses the encoded files directly.

The [art notes](assets/prompts.md) include the background prompts. [Press Start 2P](https://fonts.google.com/specimen/Press+Start+2P) and [VT323](https://fonts.google.com/specimen/VT323) are bundled locally with their [Press Start 2P license](assets/press-LICENSE.txt) and [VT323 license](assets/vt323-LICENSE.txt).
