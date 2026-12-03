# Funkytown implementation and release checklist

A checked item is confirmed live. Live source verification, automated gameplay coverage, and hands-on playtesting are separate. See [the mission roadmap](MISSION_ROADMAP.md) for planned work.

## Story and investigation

- [x] Prologue, woman on the bank, and first ranger conversation.
- [x] Rescue reconstruction: compare both stations, use a wagon, creek, or grapple approach, then recover the cut line. Verified in production source.
- [ ] Playtest all three marker-reconstruction approaches from start to finish in the browser. Automated coverage verifies the wagon, creek and grapple branches, prompt order and the recovered rope after reload.
- [ ] Deploy and complete a rendered playthrough of the new ford emergency before the woman/ranger conversation. The ford emergency is live. The hosted WebGL fixture passed the radio and high-bank intervention using set starting positions. Automated gameplay tests also cover grapple, on-foot and missed-wagon recovery. The uninterrupted rendered routes remain open.
- [x] Spillway: grapple the boom into its catch, balance the gates, and recover from a flooded ford by correcting the gate settings. Verified in production source.
- [ ] Playtest boom aiming, flooded ford, bank detour, and recovery end to end in the browser. Gameplay tests now verify boom targeting, high-bank guidance, gate correction, and intake recovery.
- [x] Search the intake and recover Cal’s jacket and dispatch cassette.
- [x] Lookout minigame: play two tracks and align siren and winch cues. Audio on phone still needs testing.
- [x] Broadcast or share privately: ending choice persists and changes the post office radio response. Production source verified.
- [ ] Playtest and tune the first 30 minutes.

## Backpack

- [x] Field Bag organizes Gear, Evidence, Cargo, and Keepsakes into separate sections. Verified in production source.
- [x] Earned spare pulley can be rigged at the spillway to secure the boom and speed flood drainage. Save restoration and production source verified.
- [x] Quick slots and world tools: flashlight, receiver batteries, and field camera. Production files verified.
- [ ] Playtest receiver fitting and field camera capture in the live game on desktop and mobile.
- [x] Evidence: compare Cal’s letter and dispatch tape at the lookout and log the discrepancy without consuming either original. Production source verified.
- [x] Postmaster discusses the timestamp in the dispatch ledger after the discrepancy is logged. Production source verified.
- [ ] Playtest both evidence comparison paths and add conversations with other villagers.
- [x] One-slot mail packing and bulky hand and wagon cargo are live. The wagon supports straps, loose-cargo motion and ejection.
- [ ] Expand job-specific packing, fragile load protection and multi-item choices.

## Villagers

- [ ] Playtest walking routes, activity stops, and work conversations for all villagers.
- [x] Post office: sort outbound mail by address, pack the correct item, and close the route at the dispatch ledger after both deliveries. Production source verified.
- [x] Postmaster walks between sorting, satchel loading, and creek advisory stops. The camp parcel diverts to an emergency drop while the ford is flooded. Production source verified.
- [ ] Playtest postmaster interactions and both camp parcel destinations in-game.
- [x] Ranger camp rounds: stops at the fire, rescue gear, and Cal’s marker. Dialogue reflects the current stop. Production deploy verified.
- [x] Ranger: visible gear repair with a handheld wrench. Verified in production source.
- [x] Ranger: distinct inspection animation at Cal’s marker on the rescue route. Production source verified.
- [x] Projectionist carries a reel to movie night, sets up the lamp, and discusses the restored reel. Production source verified.
- [x] Sheriff patrols town and heads to the lookout after tape alignment. Confrontation dialogue reflects the ending choice. Logic and production source verified.
- [x] Post office radio reacts to the flooded ford, reopening, and each ending choice. Production source verified.
- [x] Ranger reacts in person to ford flooding, drainage, and both ending choices. Production source verified.
- [ ] Playtest radio and ranger prompts. Add reactions for other villagers.

## Side quests

- [x] Last Delivery: the neighbor’s note offers a second way to learn the caretaker’s new address after delivering the Vale House letter. Production source verified.
- [ ] Playtest the full Last Delivery route with both the forwarding slip and neighbor clue.
- [x] The Line That Held: choose anchors, manage slack and tension, reset after failure, and earn the pulley and clue. Logic tests passed and production source verified.
- [ ] Playtest the in-world winch, stretcher haul, reward and zip-line ride on phone.
- [x] The Wrong Reel: scrub frame descriptions, mark damaged frames, undo cuts, and recover the west-bank reel as evidence. Puzzle logic and production source verified.
- [x] Illustrated film frames are live.
- [ ] Playtest the reel bench in-game.
- [x] Night at the Bait Shop: set bait, inspect pawprints, aim the camera, and wait for either the raccoon or the Echo. Timing logic and production source verified.
- [x] Animated camera outcomes are live.
- [ ] Playtest both bait shop outcomes in-game.

## Chance events

- [x] Runaway crate chase, grapple recovery, and current-changing grate jam. Production source verified.
- [x] Ranger detours to inspect the jammed grate. Production source verified.
- [ ] Playtest crate recovery and the ranger’s detour in-game.
- [x] Stalled patrol truck: alternating recovery inputs, ridge turnout, radio log, and unattended tow. Logic and production source verified.
- [x] Wrong-bank voice: trace to the bend, verify with the ranger, or log and compare the call. Logic and production source verified.
- [x] Chance events use story and location triggers, with a voice cooldown, unattended tow, and persistent grate jam until cleared. Required story clues remain independent.
- [ ] Playtest all chance event triggers, optional paths, and consequences in the live game.


## Published features and remaining playtests

- [x] In-world rescue winch, selectable anchors, slack control, shelf failure, and a braked zip-line ride. Automated simulation covers the clutch, shelf, clean haul, and landing.
- [x] Camp scattergun pickup, weapon switching, signal lantern placement and recall.
- [x] Carry a bulky crate, secure it to the wagon, drive and unload from the rear. The automated Submerged Street route verifies wagon loading and unloading.
- [x] Grapple the envelope from the Vale House eave and recover Mom’s missing journal insert.
- [ ] Playtest scattergun pickup, weapon switching, lantern use, and the Vale House eave recovery on desktop and touch.
- [ ] Inspect the supported tuning stations, relay dishes, spillway post, and keepsakes in the browser. Continue the remaining scene-wide floating-prop sweep.
- [ ] Playtest the first Chapters 2–4 route from a Chapter 1 save: emergency ledger, colored spillway gauges, Echo porch latch, and both arch endings. Expanded chapter environments and investigations remain open.
- [ ] Playtest the camp pantry, skillet timing, mess station, hand pump, portable canteen, and the ranger supper/cache quest on phone.
- [ ] Verify the creek firefly encounter in the rendered game.

## Creek supply props and pump mystery

- [ ] Verify jug glass, visible fill, the red fuel can, and the transfer pump on desktop and mobile. All three are authored Blender exports loaded via the GLB manifest.
- [ ] Carry, throw, shoot, and wagon-haul the new props in the rendered game. Rapier tests cover thrown and shot jugs, splash creation, and a shot fuel can.
- [ ] Play the water handoff and fuel delivery, follow the delayed start across the ford, and check the optional clue against the Chapter 2 ledger.

## Submerged Street

- [ ] Drive into the western pond basin, load each salvage option, and unload it at the high-bank station. The drain unlocks after recovering the original Echo recording.
- [ ] Verify the warning bell, returning water, flooded cargo loss and retreat to the ramp. Automated checks cover the clock and player recovery.
- [ ] Check that pump salvage extends later runs, water salvage opens the canteen refill, and the ledger is recorded in the bag.

## The Second Address and field equipment

- [x] Release `e85c8cb` published to the existing Funkytown site. All 16 changed production files matched the release. Thirteen automated checks passed, including production file checks.
- [x] The salvaged ledger unlocks the dry address. Entry by bluff, grapple latch or following the resident. The post office requires the stopped-clock observation and both runs of the brass-ball experiment.
- [x] Published the powered wagon winch, tow line, cargo straps, flare pistol, contact mic and cottontails. The clock, tray, flare pistol and cottontail use authored GLB models.
- [ ] Drive the optional Second Address getaway on desktop and touch. Check the archive tip on success and post office receipt fallback after a timeout. Automated coverage verifies checkpoint order, vehicle requirement and clue preservation.
- [ ] Complete all three rendered Second Address routes and the post office handoff on desktop and touch. Check hints, aim targets, clue-order flexibility and save/reload before and after filing.
- [ ] Playtest flare aiming, tow-line rigging, winching, straps, mic and hunting on real iPhone and iPad.
- [ ] Complete the world-wide pass for floating props, collision, grounded furniture and authored replacements. Include porch steps, interiors, the new ranch house, creek racks and Submerged Street.
- [ ] Verify the entire opening-to-Second-Address route from a clean save. Check all three salvage deliveries, both ending paths, touch audio, objective readability and first-30-minute pacing.

### Published Second Address playtest fixes

- [x] Fixed missing mission-awarded Keepsakes in the Field Bag, including the salvaged ledger.
- [x] Saved the chosen entrance so the unlocked door and its dialogue survive a reload.
- [x] Moved the experiment interaction onto the receiver stand so the moving ball cannot obstruct the second run.
- [x] Automated Rapier route uses actual aiming and interaction to inspect the clock, run both tests and file the result. The test stages the approach to the post office separately.
- [x] Scripted WebGL touch run passed from a seeded salvaged-ledger save. It verified visible ledger, bluff entry, clock, both ball runs, and the post office handoff with normal Use taps.
- [ ] Complete an uninterrupted, real-device playthrough. The browser fixture positions the player at the porch, room, and post office.

### Published Founders’ Night routes

- [ ] Verify the new creek loading bay in the rendered game. The existing gameplay test loads its authored colliders and exercises the shutter and physical tape handoff.

- [x] Automated Rapier test verifies the Second Address unlock, following the truck with normal wagon physics, the missed-tail receipt fallback, and recovery of the original tape.
- [x] The storehouse now requires a grapple release and a physical case handoff. Automated tests aim and grapple the ring, carry the case on foot across town, file it, and recover a lost case.
- [x] Production release `e183810` matched all ten changed game files. The hosted touch-browser check passed the getaway handoff, receipt, float recorder, shutter grapple and case pickup.
- [ ] Play the full drive and case handoff on a real device.
- [ ] Play the parade recorder, backstage bluff, and wagon pursuit in the rendered game. Verify truck impacts, the new ranger and family briefing, and the full extraction aftermath. Gameplay tests cover boarding the float, collecting its recording, the stagehand lead, the pursuit, and the receipt fallback.

- [x] Interaction sensors no longer block walking. The Founders’ Night return test carries the case past the receipt stand on the direct approach.

### Echo extraction

- [ ] Play all three extraction routes, the timeout and retry, the harness handoff and both post-rescue arch endings in the rendered game. Physics tests carry the harness through all three routes and verify each handoff and timeout recovery. The address interactions have automated checks for both endings.

### Fairground, field kit and the looping road

- [ ] Drive the fairground ramp in the rendered game with both strapped and loose cargo. Verify touch braking and landing. Automated gameplay drives the ramp and checks barrel movement.

- [ ] Verify the slingshot, lever rifle, practice targets and pebble distractions in the rendered game. Automated collision tests cover both weapons, a breakable crate, the long-range bell and the dropped counterweight.
- [ ] Verify the Field Kit Speaker, contact recording and playback, and the flooded-house witness lead on desktop and touch.
- [ ] Play The Road That Loops end to end with the rendered HUD and touch steering. Automated gameplay drives both the loop and verge using actual wagon physics.
- [ ] Verify empty and full jugs, flares in the current, the lookout acknowledgement, and the Echo track and cottontail photographs. Automated gameplay covers jug flotation, the signal and photo records.

### Touch HUD and gadget controls

- [x] Draft implementation groups utilities into a field kit. Primary actions use accessible icons, with Fire/Throw switching by carry state and the prompt placed at the reticle.
- [x] Tool selection closes the panel, suppresses movement/look while open and preserves keyboard shortcuts. Field Bag is scrollable on touch.
- [x] The hosted touch check passed the Field Kit, lantern, weapon selection and canteen controls.
- [ ] Review the layout on real iPhone and iPad in portrait and landscape.
- [ ] Continue in-world prop, animation and interaction polish. This pass covers HUD and inputs.

### Game audio lifecycle

- [ ] Verify footsteps, water steps, wagon motor and tape playback on desktop and touch. Check that phone lock, app switching and leaving the page silence all game audio. Automated checks cover visibility, page lifecycle and focus events.

- [ ] Verify magnetic pickup at the four world locations on desktop and touch. Automated physics tests pull all four finds into the bag and check that they stay recovered on reload.

### Workshop and portable camp

- [ ] Verify the workshop camera, gate, latch, pull line and movable props in the rendered game on desktop and touch. Automated tests drive the crawler through the workshop and verify the repaired door on reload.
- [ ] Verify portable camp placement, stove timing, packing and creek filtration on desktop and touch. Automated tests cover cooking at the portable stove, packing, and the filter condition.

- [ ] Verify the climbing harness and both service-gate approaches on desktop and touch. Automated tests cover lock and release, latch height, cutter unlock, and the gate state after reload.


## Grouped closeout

A completed row below means its implementation and automated checks are in the release source. Rendered and device checks stay open until exercised.

### World and collision

- [x] Align the spillway post, valve, and flow emitter to one terrain reference. Ground the camp lanterns from their model bounds.
- [x] Add diner footings where the floor clears the terrain. Fit wall shelves with collision and visible brackets, and add the counter coffee urn.
- [x] Add terrain-derived, colliding plinths beneath raised porch posts and stairs on the ranger cabin and reused town and salvage house models.
- [x] Leave a bounded trail of bootprints when walking from creek or floodwater onto level ground. Marks persist after reload.
- [x] Match creek rack legs and the cut-rope stand to solid geometry, seat restocked jugs and cans from their model bounds, extend the downhill archive-bay footing, and make the dry-house grapple target pass-through.
- [ ] Check the visible feet, floors, and collision through Vale House, Foxglove, the dry house, creek racks, loading bay and Submerged Street in one rendered route. Fix any remaining gaps and replace prominent placeholder art with authored models.

### Audio

- [x] Generate and wire the ford exchange, porch tape, ranger and family briefing, both arch bulletins and Tower Two using the offline clip pipeline. Keep captions and foreground cancellation.
- [ ] Check audible startup, relative levels, phone lock, navigation, and reactivation. Compare voice and subtitles in a rendered session.

### Wagon and prop physics

- [x] Fit one bulky load or two compact loads in a padded rack. Strap both loads together. Unload one at a time. Keep salvage and tow checks aware of both slots.
- [x] Add low-speed traction on steep slopes, stronger lateral grip under braking, and separate buoyancy for boards, tires, and lanterns. Limit temporary solid debris to 60 active pieces.
- [x] Add separate touch brake and drift controls. Braking takes priority over held throttle, and wagon exits ignore non-solid triggers.
- [x] Raise the wagon chase camera above the roof when a solid obstacle closes in behind it. Non-solid prompts do not shorten the camera view.
- [ ] Verify lodging at gates, loaded body lean, gravel and ditch recovery on touch, and persistence or task-specific replacement for recoverable key props across a continuous playthrough.

### Town and story

- [x] Add June’s coffee-urn conversation with relay and arch-choice reactions.
- [x] Fit the diner shelves, counter and booth with hollow ceramic mugs authored in Blender. Let the player flick the hanging booth runner and see it settle.
- [x] Recover a lost mill time slip at the wheel. After June identifies it, ask Inez which bell she rang and record the answer alongside her evacuation statement.
- [x] Keep the east-marker observation across reload, prioritize the opening rescue in the guide, and distinguish releasing the Second Address test ball from watching it roll.
- [x] Walk Inez and Wes alongside the memorial float to a longer route and a bell stop on the upper ford approach. Pause and resume for foot traffic or a parked wagon, and update Wes’s memorial dialogue after the tape is filed.
- [x] Show each extraction plan’s time and marker count, warn once near expiry, and point the player to the ranger after the last marker.
- [x] Add the Storm Gate investigation after Second Address, with a physical wagon winch route, a timed crawler route, a Blender-authored cork key, a resident handoff and a corrected diner ledger. Recover the key on another drain if it floods.
- [ ] Finish the remaining diner art, verify the crowd along the full procession, and add follow-ups for villagers who still repeat earlier dialogue.

### Flood Watch Three

- [x] Extend the moving distress call into a watch-station lead after June compares the two relay samples. Move the camp radio clear of the caretaker’s mail drop so both interactions can be aimed at independently.
- [x] Add a raised crossing above the east creek, a physical hinged bridge with a winch and brake, and a grapple route to the watch-room landing.
- [x] Load the cedar watch room and bound log through the Blender GLB pipeline. Exclude forest props from the access route and support the raised deck on terrain.
- [x] Recover the last watch log, compare it with June’s corrected Storm Gate ledger, and preserve the finding in the Field Bag.
- [x] Include Watch Three in later open-arch radio check-ins and a family copy after sealing the arch.
- [x] Hosted Chromium touch emulation verifies relay samples, June's lead, the grapple landing, bridge lowering, log recovery and corrected-ledger comparison from set starting positions. GitHub Actions run 47022941730 passed; the full local suite passed 52 tests.
- [ ] Complete a continuous rendered route from the original distress call through both station approaches and both ending follow-ups.

### Verification

- [x] Hosted Chromium with software WebGL reaches the fresh-save objective on desktop and touch. The positioned desktop fixture starts the Submerged Street drain and resolves the ford rescue at the high-bank tow stand.
- [x] In hosted Chromium touch emulation, hold the movement stick forward while a second finger brakes, suspend and resume audio with visibility and page lifecycle events, and complete the Second Address bluff, both brass-ball trials, and the post office handoff from set positions.
- [x] Automated winch checks cover a shelf strike, a successful haul, braking on the zip line and reaching its landing.
- [ ] Reach both arch endings continuously from fresh saves. Exercise retries and alternate routes for the ford, zip line, Second Address, procession, crawler, archive winch, cooler, and far-bank lamp. Verify in portrait and landscape, including the audio lifecycle.
