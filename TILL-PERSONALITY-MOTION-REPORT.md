# Before the Rush · Phase 8B Till Personality Motion

## Candidate and scope

The `till-personality-motion` branch starts at the Phase 8A checkpoint `b03c4b5a698dbbba42df4a5d41b65c25aae3cac7`. It includes the two pending Phase 7 guide fixes, `5f11303` for repeat taps and `0d0d1ae` for Safe Report reconciliation. The released `a4d009e` and the working branch share the Phase 6C visual system at `8e25fe2`. The mailbag was available and its patch was carried over as `7dc27b2` from `57f994e`. This gives the candidate 100 new fictional notes and keeps the 40 prior entries readable in saved history.

The pass uses the approved rig, room artwork, stage, shared canvas and prop treatments. It adds no animation files, network requests, dependencies or costs. The guide content, thresholds, navigation, opening film and explicitly requested bank-tube delivery continue through their existing paths.

## Behaviors by location

Weights are relative within a scene after the recent-motion and rare-motion filters. The first arrival still plays once per scene in each app session.

| View | First arrival | Ordinary ambient pool | Rare ambient | Minimum idle before ordinary playback |
| --- | --- | --- | --- | --- |
| Home | Check watch | Scan the room (6), sip coffee (5), adjust glasses (4), straighten reports (3), stretch (3), deadpan pause (2) | Brief doze and recovery (1) | 6.2 seconds |
| Visit Till → Workstation | Straighten reports | Take notes (5), compare a receipt (5), straighten reports (4), sip coffee (4), adjust glasses (3), stretch (2), follow a line on the page (2) | — | 7.8 seconds |
| Visit Till → Dispatch | Check watch | Look toward the receiver (6), scan the room (4), check the watch (4), write a note (4), read the clipboard (3) | Launch the existing paper airplane (1) | 6.5 seconds |
| Visit Till → Records | Read clipboard | Read the clipboard (6), organize reports (5), take notes (4), adjust glasses (3), weary sigh (2) | Brief doze and recovery (1) | 8.5 seconds |

The next ambient clip excludes the three most recently played gestures across the shared resident. Ambient starts are spaced 10.5–15 seconds apart. The plane and doze enter the draw only after 18 seconds without interaction and share a 75-second cooldown once either starts drawing. These timers and the recent history are session-local. Input cancels ambient motion and starts a new idle period. The existing visibility, reduced-motion and Quiet gates still apply. Till off removes the character and keeps help usable.

The coffee clip now raises the existing mug to lip level. The 3.4-second doze uses the current rig's head, torso, eyelids and brow for a nod, short pause and wake-up blink. The airplane is a visual gag from the clip library. It creates no dispatch record, and the paperwork gestures never change the guide.

## Verification

| Check | Result |
| --- | --- |
| Production build | Passed. Vite compiled the app and generated the service worker with four core and 33 best-effort resources. |
| Full regression suite | All 66 Playwright tests passed in 2.6 minutes with two workers and Chromium 156. The suite covered the new weighted selection, recent-motion filter, rare-motion gate, doze recovery and coffee interruption. It also passed both Phase 7 progress regressions, the full-shift offline run, the decision paths, phone accessibility checks and old and new tube-note delivery. |
| Rendered phone checks | Chromium touch emulation at 320 × 610 showed Home's coffee sip. At 360 × 800, Home showed the glasses adjustment, Workstation compared a receipt and Records dozed and returned to rest. At 412 × 915, Home showed the shoulder stretch and Dispatch launched the airplane. All four canvases painted, the test layouts fit horizontally and sampled ambient clips left local guide and dispatch storage unchanged. |
| Preferences and fallback | Switching Records to reduced motion restored the approved still. Quiet kept the still through an ambient interval. Till off removed the resident. Denied WebGL kept the poster and Ask Till usable. |

Workspace captures and browser output are in `/workspace/shared/till-personality-motion/`. `phone-motion-review.jpg` collects the four station captures.

## Limits and readiness

- The existing 15-second leave-and-return belongs to the older front-glass entrance and uses a different camera. It stays out of the station rotation. A station-specific exit and a Dennis-triggered gesture are deferred.
- The airplane exits at the left edge of the tight Dispatch crop. Native Android performance and installed-device animation were outside this browser run.
- Ready to combine with the pending `till-motion-pass` update after review. That branch is an ancestor of the candidate and the candidate already includes the mailbag. This phase ends at branch review.
