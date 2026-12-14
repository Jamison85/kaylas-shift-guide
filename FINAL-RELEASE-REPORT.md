# Before the Rush · Final production qualification

**NO-GO for production. Ready for Jamo’s physical-device pilot.** The production decision requires a successful installed Android run and explicit release authorization. The release candidate is `0d0d1ae6d6baf57ba45493f940c8e21b802bc8bf` on `everything-connected`, qualified from the frozen Phase 6C revision `8e25fe2714ae98ab91d779820bf9246d221cce9d`. The commit that adds this report contains only documentation. Production `main` remains at `38796e085223598596c92d4eb83cb9369e91e335`.

## Defects corrected

| Finding | Evidence and repair |
| --- | --- |
| Rapid touches could record work the opener never checked off. | At 320, 360 and 412 CSS px, three touches in one sequence checked off Receipt Bags, Price Server and Pending Day. The next task’s button appeared at the same position. The action now accepts only the first click in the browser’s multi-click sequence. Replayed at all three widths, the same gesture checked off Receipt Bags only. A separate tap and keyboard activation still recorded the next task. [Fix and regression](https://github.com/Jamison85/kaylas-shift-guide/commit/5f113035aed5caf6825bbddf8e8e3ecc284d9f93) |
| A completed drawer mismatch check could become a skip. | A complete Quick-mode mismatch run showed 20 checks and one skip after all 21 tasks had been checked. The legacy reader had treated an absent skips list as an older record. New check-offs now persist an explicit skips list, including when empty. Existing legacy records retain their original decoding. [Fix and regression](https://github.com/Jamison85/kaylas-shift-guide/commit/0d0d1ae6d6baf57ba45493f940c8e21b802bc8bf) |

## Functional and mobile results

| Check | Result |
| --- | --- |
| Regression suite | Both unthrottled runs passed all 62 Playwright tests on Chromium 156 with two workers, in 3.4 and 3.0 minutes. The frozen Phase 6C baseline passed its original 60 tests before the two new regressions were added. |
| Guide content and decision matrix | All 126 task views, 834 step interactions and 72 decision paths passed at 320, 360 and 412 CSS px. That covers all 21 tasks and 139 steps in Learn and Quick, both answers across six decisions, 54 required-context checks, 24 field-note opens, rejected drafts, skipped routing and unresolved exceptions. The matrix reported zero page errors. |
| Complete shifts | The offline Learn clean path finished with 20 check-offs, one skip and zero unresolved items. The Quick mismatch path completed all 21 tasks with no skips after a drawer check, return to the Safe Report and a fresh comparison. The Safe Report stayed unresolved until that comparison. Completion labels the tally **Saved on this device**. Read-only references and Ask Till preserved the active checkpoint, answers and check-offs. |
| Till and guide helpers | The regression suite passed contextual search and troubleshooting, no-match fallback, note history after reload and rollover, Workstation resume, Dispatch decisions, and Records categories. It also covers saved-contact name and number, first-run installation, cutaway and WebGL fallbacks, mute, Skip and backgrounding. |
| Fault handling | Corrupt storage, legacy records, failed writes, cache retry, missing optional art, and browser Back/Forward passed. A failed write stayed in memory with a warning and persisted on a successful edit. Five Health Inspection drafts were dismissed without altering the bookmark or answer record. A simulated audio denial retried muted, then backgrounding and repeated presses left one delivered note after reload. Under 300 ms latency and 760 kbps downstream, the observed cold load reached Home in 4.6 seconds and offline readiness in 6.4 seconds. The guide and help opened offline afterward. |
| Phone and accessibility | Chromium 156 touch emulation used 320 × 610, 360 × 720, 393 × 873, 412 × 915 and 432 × 960 CSS px. All 53 sampled layouts fit horizontally. Axe found zero violations in 52 checks. The Home task and help hit areas were at least 44 CSS px tall and Ask Till ended at y354–375 in those fixtures. Verified keyboard dialog focus and return, Health Inspection touch submission at 200%, forced colors, reduced motion and Till off. Phase 6C’s 11 measured color pairs span 6.02:1–11.50:1 on the same stylesheet. Native assistive technology remains part of the pilot. |

### Intermittent offline test

The first Phase 6C three-worker run reached the dispenser decision with Continue available and exhausted Playwright’s 30-second whole-test budget. The repeat with two workers passed. In Phase 7 the frozen Phase 6C source passed all 60 tests. On the corrected candidate, running the same offline regression with 10× simulated CPU slowdown and a diagnostic-only 90-second budget reproduced the slow point. Health Inspection checked off at 28.7 seconds, Gas Dispenser Inspection at 32.5 seconds and the final task at 43.1 seconds. The test passed with the longer diagnostic budget, including cached fonts, the final tally and the return to Home. This isolates a test-budget problem under compute pressure. Normal test settings were kept. Keep two workers on this two-CPU environment and separately investigate any delay observed on the phone.

## Release integrity

- The task definitions and contact instructions match the approved `a6291fd` source byte for byte. Compared with currently deployed `38796e0`, the authorized changes include nine flags that expose existing required context in Quick, the temporary Store 2593 contact coverage and two escalation passages naming Jamo first. The lottery boundary of 0 tickets/$0 and the existing “more than a couple tickets or more than $20” threshold match. No threshold or operating instructions changed in Phase 7.
- Two independent Node 20.20.2 `npm ci` builds produced byte-identical output. Candidate worker cache `before-rush-a15b9f50f3b3` has four core and 33 best-effort resources. The worker SHA-256 is `b012d3bc2fad5559c653372e4db008b53779a87517bcd0bd8bce6d569e2fffd1`. `npm audit` reported zero known advisories with and without development dependencies. The package defines no lint or type-check command.
- The 40-file static output was scanned for test fixtures, debug markers, source maps, environment files and credential markers. No matches were found. Five unreferenced legacy icon aliases remain in the existing optional cache list, totaling 109,952 bytes. Their cleanup was deferred under the freeze. Test code stays in source control.
- The staging host serves the candidate on a separate origin. The tested update waited for the former client to close before activating. A failed update retained the working release. The new worker restored the exact saved bookmark offline and preserved the unrelated cache. The reverse switch also preserved the original local record and reopened offline.
- The live production `index.html` and `sw.js` matched the exact `38796e0` rollback build byte for byte. The `Before-the-Rush-Rollback-38796e0.zip` SHA-256 is `58659c88d88d0d9f8a9e828042b988ef6def3b98a6e6b9c636c7c3486344e009`. Production files were read for verification. The production branch, recovery branch and live site were left at their existing revisions.

## Android pilot access

Use [the isolated staging URL](https://67f511d72a148191aa7c49aa8e0d3a5c--3000--preview.chatgpt.site/kaylas-shift-guide/) from the same signed-in Codex or ChatGPT account that owns this Cloud environment. The local staging listener returned the exact candidate worker and the video yielded HTTP 206 for a byte-range request. An unauthenticated request to the hosted URL returned 401. Access depends on the account session and the Cloud runtime. The hosted owner session and the phone still need Jamo’s confirmation.

If the link displays a permission error, use the provided **Before-the-Rush-Android-Pilot.zip** on a trusted computer. Extract it and run `python3 serve-pilot.py` or `py -3 serve-pilot.py` on Windows. With the Android phone connected through USB debugging and recognized by `adb devices`, run `adb reverse tcp:8765 tcp:8765`. Open `http://127.0.0.1:8765/kaylas-shift-guide/` in Chrome on the phone. This loopback address allows the service worker. Use Chrome’s Add to Home screen option. End the pilot with `adb reverse --remove tcp:8765` and stop the computer’s server. The archive’s server, manifest and offline reload were verified in Chromium. The USB hop requires the physical phone.

### Physical-device checklist

1. Open the pilot in Android Chrome using a pilot profile. Confirm that the morning guide launches, install it, wait for **Offline guide ready**, and relaunch using the home-screen icon. Check portrait safe areas and both gesture and system Back.
2. In Learn and Quick, start work, expand a step, switch apps and return after a screen lock. Reload from the installed app. Resume should restore the exact task and step. Ask Till and a reference lookup must return to the same position.
3. Try two rapid taps on **Check off in guide** during sample work. Only one task should be recorded. Dismiss and reopen an unanswered Health Inspection decision, then test Yes and No on separate sample runs. The explicit Continue action should commit the answer and return focus to the result.
4. Test a zero and a negative lottery variance and walk the Safe Report mismatch path in the sample guide. Confirm unresolved, checked-off and skipped statuses agree between Home, Records and completion. Use the actual Casey’s systems separately during real operations.
5. After offline readiness, enable airplane mode with Wi-Fi off, close and reopen the installed app, resume, and check Ask Till. Verify the missing video still leaves the guide and tube note available. Reconnect between tests.
6. Test Android font and display enlargement, TalkBack focus and announcement order, reduced motion and Till off. Use one hand to reach Resume, Ask Till, Back and Continue. Confirm the keyboard, gesture bar and Chrome controls leave the primary action reachable.
7. In normal motion, test the opening Skip, explicit tube audio with volume on and off, and background during delivery. Inspect the resulting single note in Dispatch. Note the model, Android and Chrome versions and record any slow trace or reproducible defect before signing off.

## Open decisions and limits

- Confirm that the interim coverage still applies at launch. Store 2593 has no GM in the approved guide, Jamo is the first call, Allison is second and Adria is additional support. Confirm any change before editing escalation instructions. Saved former-manager numbers stay with their original keys.
- Confirm what a guide record should show after a discrepancy is escalated and still does not reconcile. The current operational branch remains unresolved. Clarify the existing “more than a couple tickets” language with the store owner before any future procedure change.
- Installed Android behavior, hardware playback and assistive technology need the pilot. iOS hardware and simultaneous editing across tabs or phones are outside this run. Records are local to the browser origin and day. The registered handset and workstation art are deferred.

## Deployment and rollback after approval

1. Obtain explicit release authorization and record the Android pilot result. Verify that `everything-connected` still resolves to the qualified runtime plus this documentation. Compare the rebuilt worker and core hashes with the evidence before publishing.
2. Review the branch diff against `main` and use the existing GitHub Pages workflow after the approved merge. It runs from `main` and uses Node 20 with `npm ci`. Record the Pages run, deployed commit, service-worker SHA and smoke results on a clean browser and an installed browser. Retain the last working build and this ready candidate artifact.
3. If a release breaks essential guide work, pause its use for the affected tasks. Prefer a corrective release that keeps the qualified progress and exception repairs. If an emergency rollback to `38796e0` is approved, restore the verified prior artifact or revert the release through the authorized Pages workflow. The older release retains stored data but has the previously documented reference and exception limitations. Communicate those limits before employees resume guide work.
4. Verify the live worker and core hashes, close all open app windows to let the restored worker activate, and reopen online before the offline smoke test. Preserve stored progress and do not instruct employees to clear site data. The isolated rollback rehearsal preserved the local bookmark.

The phase stops for Jamo’s physical-device review and release authorization.
