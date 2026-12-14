# Before the Rush · Premium Visual Production

Phase 6 on `everything-connected`, compared with `10054930`. This pass uses the approved Midnight Plum and Copper decision as the reference for the wider product. The operational content, offline behavior and Till work from the previous phases were the starting point.

[Visual comparison gallery](docs/VISUAL-GALLERY.md) · [Registered artwork request](docs/VISUAL-ARTWORK-REQUEST.md)

## Visual changes

| Screen or interaction | What changed |
| --- | --- |
| Installation and first name setup | Installation and onboarding now share the app’s imprint, warm paper and copper controls. Browser continuation is an explicit full-width option. Offline status sits adjacent to the form where it can be read during first use. |
| Home | One progress line combines the track, task count and outcomes. The warm task plaque and Ask Till remain above the handset. The more compact brand header and simpler action cue give the current task more room. With Till off, Home opens directly on the same work controls. |
| Learn, Quick and reference | Task headers, checklists, notices and the lower action rail share the same paper and enamel hierarchy. The expanded step uses a warm paper highlight. Learn emphasizes **Next step** while there are steps left. Quick keeps check-off prominent. **Back to my place** remains the main action in reference mode. |
| Ask Till and profile | Ask Till uses a compact enamel header and retains its close control while results scroll. The saved-step return and assistance options use the same paper and control treatments as the guide. Profile separates movement settings from editing a name and keeps reset visually secondary. |
| Workstation, Dispatch and Records | Each station puts its live information or action above the room. The camera stays in the same physical handset as the selected station changes. Records groups guide outcomes once and puts unresolved work above the art. Dispatch retains its dark receiver treatment alongside saved answers and paper notes. |
| Decisions, exceptions and field notes | The approved decision frame and its radio behavior remain the benchmark. Reset, inline decisions, warnings, and archival notes use related colors and edges. Operational warnings retain their text and state cues. |
| Completion and recovery | A shorter completion heading makes room for the locally checked-off totals, Till’s closing line, and **Back home**. Failed offline setup has a labeled surface with the existing retry action. The guide remains reachable while retry is offered. |

## Till’s environment

The Home cutaway stage keeps the 4:5 artwork proportional and gives the room more height on short phones below the guide actions. Workstation, Dispatch and Records use deliberate crops of the same physical plate. The recovered glass lip and desk plane are separate registered masks using the original art pixels. Till passes behind the counter plane, and the front glass sits above the mechanism. Lighting and small junction accents respond to saved decisions, note delivery, and guide filing. These are local guide events.

The original welcome and tube films, frame references, and Till runtime assets are intact. The existing reveal now settles the glass layer during the welcome dissolve. Quiet, reduced-motion and image-failure states retain their usable still or interface. The new layering uses the existing cutaway WebP in cache.

The recovered plate has lighting and geometry baked into it. A complete replacement still requires packages 01–03 together, with the clean cutaway, an aligned room and shadow, and a matched opening pullback. The package also specifies receiver occlusion, independent props, mattes and circuit anchors. [Consolidated art brief and references](docs/VISUAL-ARTWORK-REQUEST.md) · [Registration composite](docs/till-art-registration.jpg)

## Visual review

Captured 70 matched standard states per revision across the three phone widths. The set includes first run, installation help, profile and reset, fresh and bookmarked Home, Learn and Quick, field notes, Ask Till, reference recovery, the three stations, decision and exception states, completion, Till off, and failed offline setup. Supplemental scenes show the approved films, settled artwork, missing-handset fallback, and enlarged station controls.

On the matched 320 px Home fixture, Resume ended at y287 and Ask Till at y341, compared with y314 and y371 at the baseline. Both stayed above the room and inside the initial 610 px viewport. Larger widths follow the same order. The enlarged station menu switches to full-width rows, and Ask Till removes the decorative portrait when the enlarged type needs the space. Empty Records can receive keyboard focus so the panel can be scrolled even when it has no action links.

## Verification

| Check | Result |
| --- | --- |
| Production build and regression | The production build passed with four critical offline URLs and 33 optional resources. All 60 Playwright tests passed on the final source, covering the original procedures, saved progress, route recovery, offline behavior, Ask Till, and approved cinematics. The isolated run cleared three timeouts from the run that shared resources with screenshot capture. |
| First and experienced opener | Replayed install and name setup with an Android user agent. The experienced fixture resumed the same Tender Totals bookmark, used Ask Till and Records, and returned to work without a progress write. Reviewed captured states at 320 × 610, 360 × 720 and 412 × 915 CSS px. The guide action and help stayed in reach without using the room or the optional controls. |
| Accessibility and layout | Axe reported zero violations in 32 main sampled states and two targeted enlarged-text checks. Reflow checks cover the decision at 200% text and touch submission. Enlarged Records and Ask Till had no horizontal overflow. Nine representative foreground/background checks ranged from 5.75:1 to 12.74:1. Axe flagged layered backgrounds for manual contrast review, and the device review remains open. |
| Image loading and motion | Reviewed both original clips, skip paths, the still at arrival, the missing handset image fallback, reduced motion and Till off. The offline core remains independent of optional art. |
| Procedure, preference and dependency integrity | Compared the guide and knowledge data, hooks, art tree, public assets and dependencies with `10054930`. All matched byte for byte. |

The screenshot archive includes a browser-readable `gallery.html`, paired captures and the verification logs. The Git gallery shows representative pairs.

## Visual approval and remaining work

- Approve the material hierarchy, compact Home, and control-first station layouts before final production testing.
- Approve the registered camera set 01–03 together before commissioning the detailed foregrounds and hardware. The available reference set still lacks the four original concept source files and the separate `11461.png` master. The approved Till runtime art and film frames are available.
- Complete native installation, browser chrome and safe-area checks, screen reader testing, audio playback on hardware, and actual one-handed use after visual sign-off. Browser emulation covered touch, text enlargement and the requested sizes.
- Review the treatment of escalated discrepancies as an operational decision. The current guide retains the approved thresholds and cannot close an unresolved discrepancy through visual presentation.

This phase stops at working-branch review before production testing.
