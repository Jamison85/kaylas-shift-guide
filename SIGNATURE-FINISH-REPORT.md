# Before the Rush · Signature finish

Phase 6C on `everything-connected`, compared with `b5994734bdc8e99afa70e81d873d8bb1bf5925e6`. The approved Health Inspection decision set the standard for the material and type choices.

[Visual comparison gallery](docs/SIGNATURE-FINISH-GALLERY.md) · [Mini art handoff](docs/SIGNATURE-FINISH-ART-HANDOFF.md)

## What changed

| Problem | Implementation and evidence |
| --- | --- |
| The room looked inset behind a card | The raised Home controls now seat into a short copper and plum chassis. The room continues immediately below that seam. A narrow reflected edge and inset shadows give Home and the stations the same front pane. The pane remains present when the original opening dissolves into the room. At 320 CSS px, the cutaway plate widened from 202 px to 270 px while keeping its 4:5 geometry. The narrowest measured fixture wraps the task title and moves Resume and Ask Till down by 20 px. Both remain above the room, with Ask Till ending at y361 in the 610 px viewport. The 360 and 412 px action positions matched baseline. |
| Till stood out from the room | Reduced the cutout scale and moved him behind the writing surface. The recovered counter pixels occlude the lower body. A separate soft shadow and a warmer exposure treatment bring the existing pose into the desk lighting. The shadow is gated on successful image loads. Approved art, face, uniform and proportions remain intact. |
| Stations looked like the same view | Workstation now frames the desk and monitor around the bookmarked guide file. Dispatch moves to the gauges and receiver, with its existing manifold marking the dark green comms header. Records looks up to the filing shelf and uses a paper tally with distinct skipped and unresolved treatments. The station controls keep one persistent room, and the labels fit at 320 px. At 200% text, the station menu and Records tally read as rows. |
| Help, reference, exceptions and recovery had inconsistent emphasis | Ask Till has the same thin copper bezel as the stations, with the held-place action still first. **Reference checklist** makes read-only context visible alongside the instructions, with **Back to my place** in the existing action rail. The lottery exception takes more of the available width, putting more approved guidance above the footer. Recovery gives **Retry offline setup** a defined touch surface while the guide remains usable. The Health Inspection decision retains its approved dispatch, radios and procedure. |
| Completion buried the outcome in a sentence | A closing seal and enamel heading mark the end of the morning guide. A paper ledger shows checked-off, skipped and unresolved totals separately and identifies the record as saved on this device. Till gets a short sign-off and **Back home** is the main action. At 200% text the title wraps between words and the ledger reads in rows. The offline end-to-end test now checks the real skipped-drawer count at sign-off. |

Changes live in `UnderGlassScene`, `under-glass.css`, `TillWorld`, `till-world.css`, `AskTill`, `TaskFocus` and the shared screen styles. Guide content, thresholds, Till’s search data, routes, stored progress, dependencies and public assets were compared against the starting revision. The guide data, hooks, Till source tree and films, public assets, offline build script and dependencies matched byte for byte.

## Artwork delivered and still required

The runtime now has a finished **composite treatment** using the recovered plate, the actual counter pixels, the approved Till cutout and approved copper trim. The shared frame, localized camera crops, shadow, color and glass effects are in CSS. The two original films and the loading and 404 fallbacks remain available. No new source bitmap shipped.

Packages **01–03** still need registered masters. The present room has the rails and lighting baked in, which limits face-to-desk light matching and the opening alignment. The handoff specifies a clean handset plate and front layers, aligned workstation and true contact mattes, and an O7-matched opening pair. The mini package includes the actual rendered camera composite, approved ending frame, recovered plate and character reference. [Art handoff and export specifications](docs/SIGNATURE-FINISH-ART-HANDOFF.md)

## Verification

| Check | Result |
| --- | --- |
| Production build | Passed on Node 24.22.3. The generated worker contains four core and 33 best-effort offline resources. |
| Regression | All 60 Playwright tests passed in the two-worker run. The first run passed 59 and timed out at the 30-second limit during the full-shift offline walkthrough. That walkthrough passed on the second full run. Both logs are in the evidence archive. Coverage includes approved guide branches, bookmarks and references, saved notes, offline reload and recovery, keyboard focus, and both films. |
| Matched browser evidence | Captured 76 states per revision with Chromium 156 touch emulation at 320 × 610, 360 × 720 and 412 × 915 CSS px. Includes Home, both guide modes, help, all stations, the Health Inspection decision, exception, completion with and without a skip, Till off, and failed offline setup. All 76 after states had zero horizontal overflow. Supplemental captures include the original film and settled handoff, the optional cutaway 404 and enlarged station/help views. |
| Accessibility and reach | Axe reported zero violations in 38 sampled states. At 200% text the inspection dialog continued on touch, the Records and Ask Till panes reflowed, and the completion heading did not split any word. Eleven checked foreground/background pairs measured 6.02:1 to 11.50:1. Layered materials flagged by Axe received a visual review. Primary Home and help controls stayed within the initial viewport at all three widths. |
| Fallbacks | Both films still skip. The guide opened offline with the cutaway image returning 404. Reduced motion and Till off keep the guide and Ask Till accessible. |

## For Jamo’s review

- Approve the denser Home glass, the separate desk, receiver and archive views, and the quieter completion ledger.
- Approve the 01–03 registered camera brief as one art delivery. Runtime review can proceed with the recovered composite while those masters are produced.
- Installed Android safe areas, native text scaling, screen readers, sound, and physical one-handed use still need hardware review. This phase used browser emulation.

This is the working-branch review checkpoint before any merge or deployment.
