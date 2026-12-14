# Before the Rush · Phase 8A Till motion checkpoint

The Phase 8A checkpoint is on `till-motion-pass`, branched from `everything-connected` at `02e517d146c64c8d8d73bc99f999a06eacedf59e`. The motion implementation is commit `24cb524023becbd78f109042f6c13704a4fc3caa`.

## Recovery findings

I checked the available checkouts, untracked files, worktrees, local and remote refs, recent GitHub pull requests, stashes, reflogs and unreachable Git objects. I found no previous Phase 8A implementation to recover. The one unreachable commit was an earlier production audit. The `visual-production-pass` worktree’s extra commit was already saved on the recovery branch.

The available implementation stopped at a still Till inside `UnderGlassScene`. Home and the three station cameras already shared that component. The room effects moved, and `TillStage` already drove the character elsewhere in the guide. I used that resident, canvas, director, performance library and approved art to complete the missing connection.

## Completed integration

- Home, Workstation, Dispatch and Records now use the existing `TillStage` through `UnderGlassScene`. Each camera asks for an existing performance. Home and Dispatch use a watch check, Workstation handles reports, and Records reads a clipboard. The same resident canvas moves between cameras.
- Till is framed behind the writing surface, receiver and records rails using pixels from the recovered plate. The new placement uses the same standing artwork and rig. Reduced motion, Quiet, a hidden page or scene, and WebGL failure use the existing still behavior. Till off still removes the character surfaces and leaves Ask Till available.
- Home pauses cutaway playback while the welcome or tube presentation owns the scene, while a dialog is in front, or while the note readout is visible. The welcome, bank tube, note storage and guide controls retain their existing paths.

## Verification

| Check | Result |
| --- | --- |
| Production build | Passed. The offline worker built with four core and 33 best-effort resources. |
| Animation regression | The focused test confirmed the exact same live canvas in Home, Workstation, Dispatch and Records, the switch to the poster under reduced motion, focus restoration and Ask Till access. The existing reduced-motion launch test also passed. |
| Rendered mobile checks | Chromium touch emulation at 320 × 610 and 412 × 915 CSS pixels showed a painted canvas in all four camera views. The WebGL-denied check kept the approved poster and the guide action available. Physical Android playback remains untested. |
| Full regression | All 63 Playwright tests passed with two workers, including the full shift offline and both Phase 7 record fixes. |

## Preserved branches

- `everything-connected` retains `5f113035aed5caf6825bbddf8e8e3ecc284d9f93`, which protects check-offs from rapid taps, and `0d0d1ae6d6baf57ba45493f940c8e21b802bc8bf`, which preserves completed drawer checks after reconciliation. Both are ancestors of `till-motion-pass`.
- `till-unofficial-mailbag` remains at `57f994e1b9cc5306e3a8e971e8fba4674cc6d735`. I verified 100 new messages and 40 retained legacy messages in that separate branch.
- The checkpoint ends at branch review. Production remains on its existing revision.
