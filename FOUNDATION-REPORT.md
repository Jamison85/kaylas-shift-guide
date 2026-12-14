# Before the Rush · Foundation and Reliability

Phase 4 on `everything-connected`. The release blockers and acceptance criteria come from [PRODUCTION-AUDIT.md](PRODUCTION-AUDIT.md). The audit commit was `678dbec`. This phase addresses guide reliability and accessibility within the approved Behind the Glass experience.

## What changed

| Audit finding | Before | After |
| --- | --- | --- |
| 2.1 · Reference navigation | A Power Inventory lookup from Store Walk step 3 could file Inventory and replace the saved step. Reviewing a checked-off task could reopen sign-off. | Home’s Up next, Ask Till results, and earlier-task Back open a reference view. Step exploration and preview answers stay in that view. **Back to my place** returns focus to the active instruction. Browser Back and Forward traverse Home, execution, and reference without recording progress. |
| 2.2 · False completion | A lottery variance could produce **Lottery audit finalized**. The clean Safe Report path counted the skipped drawer check as complete. | **Check off in guide** saves a local record. A negative lottery answer stays **Unresolved**. A Safe Report mismatch opens the existing drawer check and returns to reconciliation after that check. The Safe Report stays unresolved until the employee rechecks the reports and records the changed result. Home reports check-offs, skips, and unresolved tasks separately. Records files actual guide check-offs. Reference views are marked **Reviewed** for the duration of the view. |
| 2.3 · Quick hid stop conditions | Yesterday’s Pending Day showed only a step title in Quick, with the stop condition and required check out of reach. | Quick opens on the current action and shows its instruction. Both modes retain notices, branch guidance, required checks and the existing escalation text. Critical context previously filed under field notes is inline in both modes. Learn retains supporting context and optional field notes. Employees can leave the Pending Day, drawer, tender, and End of Day checks unresolved. |
| 2.4 · Enlarged text and contacts | At 320 × 610 CSS px with 200% root text, the document expanded to 384 px and Continue ended at y649. The saved-contact accessible name failed axe’s visible-label check. | The task header and footer reflow. The dispatch scrolls independently of Continue, and the answer tiles stack when enlarged text needs more space. Dismissal returns focus to the opener, and submission focuses the resulting instruction. Reset returns focus to the Home heading. Saved call links use the visible name and number. |
| 2.5 · Optional art blocked offline use | A single cutaway WebP 404 prevented the worker from activating, leaving an empty cache and a broken offline reload. | The document and its required JS and CSS cache atomically. Art and fonts cache when available, and the cutaway falls back to the approved workspace still or plum surface. Home reports offline readiness and offers a retry if setup fails. Open clients retain their current release until they close. |

### Data and procedure decisions

- Existing day keys, prior-format progress, names, contact settings, Till preferences and saved steps remain readable. Older records are interpreted on read. A legacy drawer skip is inferred from the parent outcome and existing markers. An existing negative lottery or Safe Report answer is interpreted as unresolved even if the old guide filed it. Browsing and loading leave the original record intact.
- A fresh Safe Report mismatch opens the drawer procedure. If the drawer was already checked off, the guide opens it as a reference and preserves that earlier record. A guide outcome applies only on this device. The guide contains no integration that submits a Casey’s record.
- Approved instruction strings and thresholds are unchanged. Nine existing step explanations gained a presentation flag so their critical context appears in both modes. The role remains **Store GM**. A phone number stored under a former manager’s name stays with that key.
- The recovered artwork, Till character, welcome film, tube film, and dispatch styling remain in use. The worker uses Vite’s build manifest to find the operational entry and required stylesheet.

The progress model and browser navigation live in [guide-progress.js](src/data/guide-progress.js), [useGuideHistory.js](src/hooks/useGuideHistory.js), and [App.jsx](src/App.jsx). Workflow presentation is in [TaskFocus.jsx](src/components/TaskFocus.jsx) and [dispatch-plate.css](src/components/dispatch-plate.css). Offline setup and fallback are covered by [build-service-worker.mjs](scripts/build-service-worker.mjs), [useOfflineGuide.js](src/hooks/useOfflineGuide.js), and [UnderGlassScene.jsx](src/components/UnderGlassScene.jsx).

## Before and after

[Side-by-side screenshots](docs/foundation-evidence.jpg) compare the Phase 3 audit with the Phase 4 build. The accompanying evidence bundle contains the original phone captures, individual before and after screens, accessibility observations, PWA update results and run logs.

## Verification

| Check | Result |
| --- | --- |
| Production build | Passed with Node 24.22.3. The worker generated four core URLs and 33 best-effort offline resources. The package defines no lint or type-check command. |
| Playwright | 54 passed with Chromium 156. The 13 added tests also passed against the final build. They cover the five critical findings and the related history, legacy records, reset focus, contact naming, and retry cases. The existing suite still covers workflow decisions, the full clean shift offline, Till’s cinematics and fallbacks, first-run installation UI, and progress persistence. [Foundation regressions](tests/foundation.spec.js) |
| Simulated phone and accessibility checks | Tested 320 × 610, 360 × 760 and 412 × 892 CSS px with touch input. Health Inspection’s Yes and No paths, Escape, focus return, keyboard selection, forced colors, and 200% text passed. At 320 px the document stayed 320 px wide and Continue ended at y588. Axe 4.14.1 flagged zero violations across 12 sampled states. Contrast on some layered backgrounds needs manual review because axe could not resolve the effective background color. |
| Offline fault and update checks | A cutaway 404 left the fallback usable and the guide reopened offline. A missing core resource surfaced Retry and succeeded once the resource returned. The two-release check verified the old shell stayed active while open and the new release restored the precise bookmark and focus offline after activation. |
| Procedure and assets | Compared all 21 tasks and 139 steps against the audit source. Instruction text, thresholds, decisions, and contact data matched. The approved films, character, and art files matched the audited branch. `npm audit --omit=dev` reported zero known advisories at the time of testing. |

## Remaining issues and approvals

| Owner decision | Why it matters |
| --- | --- |
| Confirm how a discrepancy can be closed after escalation | The guide leaves a known negative lottery result unresolved and retains the Safe Report mismatch until a new answer is recorded. Confirm what Jamo wants recorded when a discrepancy is explained, escalated or approved and the reports still differ. Confirm the meaning of “more than a couple tickets” and the existing escalation boundary before changing any instruction. |
| Confirm the current Store 2593 management assignment and escalation chain | The guide uses Store GM. Verify Jamo’s and Richard’s roles and the current GM assignment before changing contact copy or proposing a number migration. |
| Confirm shared-device and shift-boundary expectations | The guide stores progress by local day and browser origin. Clearing site data, using a different installation or crossing midnight still affects what is available on the device. Simultaneous independent writes in two tabs were outside this verification. |
| Approve a supported-device pilot | Validate native install, Android system Back, text and display scaling, TalkBack, and iOS VoiceOver on hardware before drawing conclusions about the installed experience. Browser checks used a simulated phone and synthetic records. |
| Retain later-phase scope | Dispatch note history, broader Ask Till search improvements, artwork production, and major visual changes remain open from the audit. |

No merge or deployment was performed during Phase 4.
