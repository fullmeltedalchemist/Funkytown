# Bellwether Hollow mission roadmap

Before each release, audit new and changed features for a player goal, trigger, playable steps, failure and recovery, payoff, and a concrete acceptance check. Keep unimplemented ideas in the roadmap only when those details are specified. Record automated checks, rendered playtests, and live verification separately.

A checked item means the feature is implemented. Playtest and deployment verification are tracked separately in [the implementation checklist](IMPLEMENTATION_CHECKLIST.md).

The central question is who returned after the reservoir evacuation. People who came back remember private conversations they never heard. Mom kept the crossing open because some of the missing were still alive on the other side. The player learns the rules through objects, sounds and witnesses before deciding what to do about the arch.

## 1. The rescue that happens twice

**Hook.** A wagon slides toward the ford. A woman shouts to cut the tow rope. Her voice on the radio insists you pull harder and predicts your next move.

- [x] Stage the wagon and a breakable rescue load at the ford.
- [x] Add three approaches: grapple the wagon to a fixed anchor, reach the woman on foot, or retrieve the tow line from the high bank.
- [x] Make load damage affect the rescue aftermath. Every route still yields the conflicting radio call.
- [x] Give the woman a follow-up scene at camp and add the radio recording to Evidence.
- [x] Author a bent tow bracket and rolled rescue sling in Blender. Use the authored field receiver for the radio.
- [ ] Verify rope tension, approach timing, breakage, radio audibility and aim in uninterrupted rendered play on desktop and touch.

## 2. The Second Address

**Hook.** A ledger from Submerged Street lists one evacuee at two addresses. The occupant at the dry address remembers a private line from Mom's kitchen.

- [x] Unlock the occupied address from the salvaged ledger and place an authored cabin with its existing collision meshes.
- [x] Give players three ways to open the entry: a utility bluff, a grapple release at the eave, or following the resident to the porch.
- [x] Place a brass test ball and a sloped survey tray. Let the player watch the ball roll downhill first, then demonstrate the Echo pulling it uphill.
- [x] Let players carry the resulting evidence to a post office drop and preserve the chosen route in their bag.
- [x] Add the resident's private-memory contradiction as a required clue at the Blender-authored kitchen clock. The post office requires both clues.
- [x] Furnish both kitchens with the same Blender-authored cupboard, enamel kettle, low chair with a red-taped leg, and stopped clock.
- [ ] Assess whether the three door approaches need a distinct roof entry or late resident route after playtesting.
- [x] Offer an optional timed wagon getaway when the utility bluff is exposed. Reaching the road earns an early archive tip. Losing the getaway leaves both clues and the post office receipt route available.
- [ ] Play all three approaches and the handoff from a live save with desktop and touch controls.

## 3. Founders' Night

**Hook.** The parade closes Main Street while the original evacuation tapes are moved out of the archive.

- [x] First playable route from the post office dispatch board to the south-road archive truck and creek storehouse. Track the truck in the wagon or read the backup receipt and retrieve the original tape.
- [x] Load a Blender-authored archive truck through the GLB pipeline. The first pass uses a scripted truck path.
- [x] Stage a walkable parade float, spectator barriers and spectators. Give the moving archive truck physical collision.
- [x] Carry the bell float and two witnesses to the upper ford approach for a memorial stop. Stop for a player or parked wagon and ring the bell once when the stop begins.
- [x] Build an open-front, collidable archive loading bay around the grapple shutter and tape case.
- [x] Add the memorial bell float and a program that reveals why Cal’s name was omitted.
- [x] Move the memorial float in its staging lane with attached collision and spectators that turn to watch.
- [x] Give the bell float a repeating staging lane route with stops for players in its path. Add Inez’s eyewitness account, Wes’s route guidance, and follow-up dialogue after filing the tape.
- [x] Extend the memorial float route to a stop closer to the post office. Spectators acknowledge the stop and signal when the lane is blocked.
- [ ] Verify procession clearance, crowd activity and float timing in a rendered touch playthrough.
- [x] Offer a float-mounted recorder, a backstage bluff and a wagon pursuit. The recorder preserves the order in the Field Bag. The stagehand gives an off-the-record tip. A successful tail confirms the destination by observation.
- [x] Make the truck chase recoverable if contact is lost. The delivery receipt reveals the same destination.
- [x] Add a driveable fairground ramp, loose barrels and breakable roadside crates. The wagon retains cargo shift and strap behavior.
- [ ] Verify fairground landing, loose cargo and handbrake recovery on touch.
- [x] Authored tape case through the GLB pipeline. Grapple the loading cage open, carry or haul the case, and file it with the clerk. Restore the case if lost.
- [x] Author the float through the GLB pipeline with a walkable deck, side rails and rear steps.
- [ ] Validate the truck’s ground clearance and the parade route’s readability on touch.

## 4. The rescue Mom left unfinished

**Hook.** The original records establish who may still be alive beyond the arch. The ranger witnessed a copy taking somebody's place.

- [x] Require the original evacuation tape and both witness accounts before committing to either arch ending. If the tape is missing, guide the player to the submerged ledger, the second address and the archive in order.
- [x] Explain why Mom closed the floodgate while leaving the Echo crossing open. Give Cal’s family a different response for each arch choice, with or without a successful rescue.
- [x] Unlock three extraction plans through the salvaged pump, the aligned rescue recording or guidance from Cal’s family. Each gives a different route and crossing window.
- [x] Carry Cal in a physical harness through the marked Echo crossing. Losing the harness or running out of time returns him to the shelter for another attempt.
- [x] After the extraction, reflect the arch choice in the returned man’s dialogue, the radio and both addresses.
- [x] Add a walk-in diner with a counter radio and Cal’s booth. The radio reflects the arch choice and the booth records the search or Cal’s return.
- [ ] Play the diner epilogue on desktop and touch and expand the interior art.
- [x] Author the extraction harness as a Blender GLB and place a colliding cabin as the reflected shelter.
- [x] Author a lantern-like crossing marker and a grey-sided alternate-side shelter with a walkable porch through the Blender GLB pipeline.

## Systems that serve these missions

- [x] First flare pistol, contact microphone and wagon ratchet straps. A flare is a physical projectile with a temporary light. The mic can contrast an operating pump with the silent Echo relay. Loose cargo can shift in turns and leave the rack in a hard impact.
- [x] Two-hook tow line. A real rope joint connects a movable prop or wagon to a second object or an anchor on a solid surface.
- [x] Powered wagon winch. When a tow line is attached to the wagon, Rig toggles reeling from the driver's seat.
- [x] Add the slingshot, lever rifle and contact sample recording and playback.
- [x] Build a camera crawler operated from the Foxglove workshop controller.
- [x] Baseline physical props: carryable glass water jugs, splash and shards, explosive fuel cans with nearby reactions, and cargo that can shift or be strapped down.
- [x] Give full and empty jugs different mass, flotation and break effects. Both drift in the current.
- [ ] Extend buoyancy, balance, friction and break thresholds across boards, tires and lanterns. Verify lodging against gates.
- [x] Build the Foxglove workbench and raised inspection channel with a movable tray and stool.
- [x] Add an interactive hanging runner at Cal’s booth and persistent wet bootprints on level surfaces.
- [ ] Verify the booth runner interaction and wet-to-dry prints in the rendered game.
- [x] Recover a dropped spanner, gate key, truck plate and fishing lure with the Field Kit magnet.
- [x] Drive the workshop crawler under a door, climb a steel ramp, lift the latch, and thread a pull line through the pipe.
- [x] After the archive log or receipt is recovered, ask the clerk about dispatch 07-C. Drive the crawler through the storehouse floor vent, keep right on the dry strip and follow the cable left to pull the latch. Floodwater stops the crawler and returns control to the player. Reconnect at the vent to retry. A roof ring and manual release provide a second route.
- [x] Enter the service door and play the relay recording. June matches its timestamp with Mercer’s signed order if the original survived. With the receipt, Ed identifies his call sign and confirms the dispatch, while the authorization remains unresolved. Verify both entry routes, power loss and recall, testimony, and the open door after reload.
- [ ] Verify the crawler camera, vent clearance and roof landing in rendered desktop and touch playthroughs.
- [x] Give flares a lookout acknowledgement, a drifting light on water and the ability to reveal Echo tracks.
- [x] Add quiet pebble distractions and breakable targets. The lever rifle can ring the distant bell, drop a counterweight and hit existing hunting targets. Preserve the scattergun’s close-range spread.
- [x] Add a portable stove, kettle and water filter for camp away from Foxglove.
- [x] Lock the climbing harness mid-grapple to work a raised latch or attach a tow line. Earn bolt cutters from the crawler repair and use them as a ground-level alternative at the chained workshop gate.
- [x] Add a movable mill brake sled that can be cleared by hand or rigged to the wagon. Identify the recovered time slip with June.
- [ ] Verify the mill winch in a rendered playthrough. Rig the sled to the wagon, reel until the rim clears, and carry the slip to June. Check the clue survives reload.
- [x] Lower-road wagon recovery. After the ford rescue, talk to Ed near the two yellow stakes. Rig his tow eye to the camp wagon. Park beyond the stakes and use Rig from the seat to winch, or drive uphill to tow. The line brightens under tension. Release the line and ask Ed for another attempt if the load slips or gets stuck. Clearing the ditch opens the gravel cut and earns a flood dispatch slip. Compare it with June’s ledger for Ed’s account of the lamps he followed.
- [x] Simulate both recovery methods on the actual terrain mesh. Verify the start gate, release and reset, closure removal, persistent open road, and June’s follow-up.
- [ ] Verify the tow-eye sightline, shortcut driving clearance and diner ledger prompt in a rendered desktop and touch playthrough.
- [x] Archive window lowering. After filing the evacuation tape, speak to the clerk beside the creek storehouse. Rig the case to the overhead brass eye, operate the hand winch to swing it clear, and use the winch again to hold or resume payout. Release the line once the padded cart supports the case, then open it. A hard drop breaks the seal. Ask the clerk for the duplicate receipt to identify the dispatch. June and Ed respond to the evidence recovered.
- [x] Simulate normal aiming, rigging, payout, a mid-descent hold, landing, early release damage, both dialogue outcomes, and save reload.
- [ ] Verify archive window sightlines and loading cart clearance in a rendered desktop and touch playthrough.
- [ ] Add mission-specific wagon packing, padding for fragile evidence and multi-item choices. Tune gravel drift, body lean, ditch bounce, prop impacts and forgiving recovery. Preserve optional foot routes where appropriate.
- [ ] Add persistent quest-object recovery, and use sleeping bodies, nearby activation and bounded debris to keep mobile play responsive.
- [x] Authored cottontails that flee, can be shot and yield meat for the existing skillet and sharing loop.
- [x] Add creek birds that flush together when approached or distracted by a nearby sound.
- [x] Add a boar that charges and knocks light props aside.
- [x] Add ordinary cottontail tracks and a bait station that uses camp ingredients. Share a hot plate with June’s relief crew.
- [x] Read three patches of boar rooting east of the creek. The deeper furrows warn about the charge lane. Watch the boar from the west survey stake once it returns to its feeding patch.
- [x] Give the cottontail trail a separate meat-bait hook alongside pantry bait. At Foxglove, use the stockpot to combine one meat portion and one pantry pack. At nine seconds the broth is ready and at twenty-one it scorches. Clear the pot and bring fresh ingredients to retry. Share a finished pot with June to unlock a recipe that extends the stew’s sprint boost.
- [x] Verify the overlook sits outside charge range, meat bait draws a cottontail without spending pantry stock, scorched stew can be retried, and June’s stew reward works after the regular hot plate has already been delivered.
- [ ] Check rooting visibility, station prompts, and the stockpot’s amber cue in a rendered desktop and touch playthrough.
- [x] First Echo cottontail. Observe it or shoot it to learn what it does. It yields a clue and no meat.
- [x] Add separate evidence for photographing the Echo cottontail and flare-lit tracks.
- [x] Add an Echo deer whose hoofprints stop while its call continues beyond the bend.
- [x] Follow the Echo deer prints to the last impression, then use the contact mic on the east survey housing. Compare the audible call with the silent housing and ask the ranger how to verify a physical signal. The last print and the comparison persist on reload.'"
- [x] Add the midnight cook-off with two independently timed skillets, an adjustable draft and a meal stamina reward.
- [x] Add a distress call that changes banks when answered. Compare two Mic samples with June and hear the corrected dispatch.
- [x] The runaway bait cooler unlocks after the ford rescue. Start it at the bait rack, catch it on foot or rig the tow line, then return it to the rack by hand or unload it from the wagon. If it drifts away, restart at the rack. Returning it unlocks dedicated cottontail bait at the pantry.
- [ ] Confirm cooler drift, both recovery approaches, rack handoff and reward on desktop and touch.
- [x] Build The Road That Loops. The wagon returns to the chalked mile marker until you compare the mark and find the eastern verge.
- [x] Record the flooded-house knock by contact mic and unlock the dry-house resident’s account.
- [x] Add a thrown-prop strike on the survey plate and a roof service ledge as alternate ways to discover the flooded-house knock.
- [x] Add aim-based contact recording and a placeable speaker with spatial playback, a light cue and wildlife response.
- [ ] Check spatial audio and visual cues on a phone.
- [x] After the arch decision, start at Cal’s diner booth, collect his family’s statement and the dry-house resident’s account, then file both at the post office radio. Four reports reflect both arch choices and whether a survivor returned. A later rescue on the hold route opens an amended report.
- [x] Show the sheriff the date discrepancy after the Chapter 1 disclosure choice. He signs a correction for the public ledger or the ranger’s family file. The public correction also appears on the final radio report.

- [x] Bring the restored reel and date discrepancy to the projectionist after the first disclosure choice. When the lamp is lit, view the dated frame. The public report lists the print or Cal’s family receives it privately. A missed screening can be retried next time the lamp lights.

## Crossing aftermath

- [x] On the sealed route, the postmaster gives the player a family copy of the filed report. Deliver it to Cal’s sister at camp. Her handoff and the radio acknowledge the delivery.
- [x] On the open route, collect the spare check-in lamp from the far-bank gear rack and carry it to the bracket. A lost or misplaced lamp can be reset or reissued. The lamp and updated radio report persist.
- [x] After filing a report with no survivor, ask the ranger what the tape establishes and record that identity remains unresolved. If the survivor returns later, file the amended report, collect his sketch, inspect the dry-house clock, and compare the sketch against the original porch tape. Corroborate the crossing without equating private memories with identity.
- [ ] Verify the postgame handoffs and lamp visibility in an uninterrupted rendered desktop and touch playthrough.

### Storm Gate

- [x] After filing Second Address, talk to the dry-house resident about the key Cal borrowed. Drain Submerged Street and visit the annex beside the low house.
- [x] Winch the wedged timber toward the ramp or drive the crawler along the dry edge of the sump to the release. Recover the cork key from the shelf and deliver it to the resident. If the water takes it, drain the street again.
- [x] Ask June to compare the resident’s identification with the relief-porch entry. The corrected ledger separates the low-house check from the safe-bank roll call, and June’s later dialogue reflects the arch choice.


### Flood Watch Three

- [x] Follow the two relay observations to June. She identifies Flood Watch Three and marks the east-bank station.
- [x] Reach the watch room using the bridge winch or brass service ring. The winch lowers a hinged physical deck, creating a permanent raised foot route between the banks.
- [x] Recover Watch Three’s last log and compare its separate relief-porch and low-house entries with June’s Storm Gate correction. Later radio and family dialogue carries the discovery into both arch choices.
- [ ] Verify both approaches and their follow-up conversations in a continuous rendered playthrough.
