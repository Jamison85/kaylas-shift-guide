# Before the Rush · Till’s Evolution

Phase 5 on `everything-connected`, based on `a6291fd`. The operational baseline is the approved guide and Store 2593’s interim contact coverage. The implementation follows [PRODUCTION-AUDIT.md](PRODUCTION-AUDIT.md), [FOUNDATION-REPORT.md](FOUNDATION-REPORT.md), and the December 9 production art manifest.

## What changed

| Area | Before | Phase 5 |
| --- | --- | --- |
| Ask Till lookup | Search mainly found exact task or step titles. Phrasing such as “where do i see coupon tendr” returned no matches. | The local index searches step text, required context, field notes, locations, warnings, decision branches, checks, and escalation guidance. It recognizes short forms, common phrasing, and one-edit misspellings or transpositions. Results quote the guide and identify the task and type of source. |
| Troubleshooting | Four predefined issues and a generic next-step card. | **I’m stuck** recognizes 12 guide-backed issues. Choice-based checks cover reports, drawer and deposit discrepancies, lottery variance, register funding, inspections, pricing, tender, and End of Day. The check points to the approved instruction that matches what the employee sees. A miss offers the current step and Store 2593 contacts. |
| Shift context | Ask Till already preserved execution state, but it sat below the handset on Home. | Home places the primary action and Ask Till together above the handset. The task footer still opens help with the current step in context. Search, troubleshooting, and Records open read-only references. **Back to my place** restores the saved task, step and focus. Ask Till remains available with Till off. |
| Workstation | One generic room heading and a task bookmark. | Workstation reads the actual task, saved step number and instruction. Till’s lines respond to the start of a shift, a held place, a queued step, a file being checked off, or guide completion. Revisiting during the same Home visit varies the noncritical lines. Decisions and discrepancies use direct language. The existing character motions and quiet behavior carry through. |
| Dispatch | A delivered note disappeared from Dispatch as soon as the Home readout closed. | Dispatch shows six delivered tube notes from the current local day across navigation and reloads. Saved guide answers and a waiting decision have separate displays. Employees can resume a waiting step or open contextual troubleshooting. Dispatch retains no employee search text. |
| Records | The cabinet showed the most recent check-offs. | The filing cabinet shows distinct check-off, skip and unresolved counts. Unresolved entries open the relevant instruction as a reference. Skipped tasks are listed separately and do not enter the filing list. |

### Operational boundaries

The assistant retrieves or quotes approved source material. It neither generates operating instructions nor writes answers from a help interaction. Approved task definitions, thresholds, and contact content are byte-identical to the Phase 5 baseline. The only recorded results are guide events. Workstation, Dispatch and Records do not connect to Casey’s systems.

Tube history stores references to approved note lines and delivery times under the device’s local day key. The current list shows the six most recent delivered notes. Daily progress resets and the older rotating note counter retain their existing behavior. Previous-day note keys stay on the device and fall outside the current Dispatch view.

## Art and environment

- The recovered handset plate now keeps its 4:5 geometry on Home and in the station cameras. The approved Till cutout, lamps, capsule and slip are independent of the plate size. Station headings and controls remain available while the room and ledger scroll.
- The original workstation still covers plate loading and failure. The resident cutout and lamp effects wait for the room plate, so a slow decode never leaves Till floating against an empty background. The original opening film, tube film, approved character assets and Midnight Plum and Copper inspection dialog remain in use.
- The tube moves only during a send. A real guide check-off activates the filing route and lamp. The desk signals a waiting decision or unresolved check, and Dispatch and Records light their associated room views. Quiet and reduced-motion states keep the settled artwork and operational status available.
- The recovered art supplies a composite room and reusable metal trim. It still needs a registered glass lip and front chassis, a clean workstation and foreground shadow, a locked-camera handoff pair, independent pneumatic hardware and props, and room-specific lighting masks. Package 09 supplies final inlaid circuit paths. This phase delivers production instructions and reference alignment for those packages. [Art handoff and package specifications](docs/TILL-ART-HANDOFF.md) · [Registration composite](docs/till-art-registration.jpg)

## Visual evidence

[Before-and-after phone comparisons](docs/till-evolution-evidence.jpg)

Matched touch fixtures used the same bookmark, skipped drawer check, and unresolved lottery result. At 320, 360 and 412 CSS px, the bottom of Ask Till moved from approximately y620, y744 and y876 to y371, y357 and y365. The guide action remains above it. The Workstation picture measures approximately 0.80 wide per unit tall at all three widths. The previous station crop stretched that plate to approximately 1.10, 1.08 and 1.03.

The evidence bundle includes individual Home, Lookup, Workstation, Dispatch and Records captures at all three widths and the revised diagnostics.

## Verification

| Check | Result |
| --- | --- |
| Production build and dependencies | The Vite production build and generated offline worker passed. No dependencies or external services were added. |
| Regression suite | 60 Playwright tests passed. The six Phase 5 scenarios passed again after labeling the Records totals. They cover representative search and approved diagnostic sources, exact mobile resume, the help fallback with Till off, local note history and rollover, separate Records outcomes, and Dispatch focus and decision navigation. Existing tests cover the Phase 4 workflow, offline failure and recovery, cinematics, and reduced motion. [Phase 5 tests](tests/till-evolution.spec.js) |
| Browser and accessibility | Rendered Chromium with touch at 320 × 610, 360 × 720 and 412 × 915 CSS px. Verified no horizontal document overflow in the captured states. At 320 px with 200% text, station controls stayed in place while Records scrolled. Axe reported zero violations across 15 sampled states. Contrast on some layered materials still needs a manual review. |
| Source integrity | `src/data/guide.js`, the approved art tree and films, public assets, and dependency files matched `a6291fd` byte for byte. |

## Remaining limits and approvals

- **Operational approval.** Confirm how to record a discrepancy that has been escalated but still fails reconciliation. The current guide continues to display the unresolved state. Confirm any new process or thresholds in the approved guide before Till indexes them.
- **Knowledge review.** This is a bounded offline index. It does well with the tested phrasing and rejects unsupported queries through the fallback. It needs actual employee vocabulary and misreading examples before broadening typo tolerance or adding diagnostic paths.
- **Art approval.** Approve 01–03 together and provide the four original concept files or the identified full-size Till master if available. Confirm the registered proof before commissioning hardware, props and occlusion masks.
- **Device and retention approval.** Confirm whether today’s six deliveries are enough for the shared-store use case. Native Android and iOS installation, system navigation, sound, and assistive technology still need hardware review.

This phase is for working-branch review. Production and the recovery branch retain their existing revisions.
