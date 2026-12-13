# Till in Before the Rush

The approved 11461.png supplies the rig and still artwork. Till uses a single continuous view during app gestures. The runtime artwork and anchors are under `src/till/art`.

`director.js` picks arrivals, replies, and occasional gestures using the active screen and task. Critical screens stay quiet unless a user event calls for a response. `resident.js` moves one canvas and renderer between supported guide and help anchors. `stages.js` aligns the visible boundary with the actual card edge. `performances.js` sets which hands may reach over that boundary.

The scene loads its renderer when it first needs motion. The player only draws frames during a gesture and pauses when the scene leaves the viewport or the window is hidden. The approved still appears under the system reduced-motion preference or if the graphics context fails. Profile settings can quiet movement or hide Till. Help remains available in Learn and Quick.

Tapping Till opens an inline reply from the current task or selected step. The longer Ask Till explanation continues to use the guide’s existing help dialog and decision context.

The Home tube can play during a pause or send a note on demand. A frame describes the position of each prop and the condition of the tube, so the sleeve, capsule, and hand follow the same motion. Coffee and paper airplanes also appear during quiet moments on noncritical Learn screens. Ambient performances yield to interaction.

`arms.js` projects close reaches forward so elbows stay rounded and wrists remain attached. The renderer blends the outline around the elbow pivot. The Home tear uses one contour for its opening, the foreground folds, and Till’s hand contacts. The actor stays masked behind the opening until he climbs past it.

Operational copy lives in `src/data/guide.js`. The service worker precaches the hashed rig, still, and textures alongside the app. Its existing update cycle lets open shifts finish on their current build.

The pre-overhaul production revision is on `backup/pre-till-animation-overhaul-2026-11-26`.

## The connected workplace

The Home command surface sits above a cutaway of the handset. The approved opening stills cover the film and its fallback. Visit Till crops the same device artwork to frame Workstation, Dispatch, and Records. The workstation and recent file list read the current guide bookmark, actual check-offs, and sign-off state. Skipped branches do not add to the file tray. Resuming from the desk uses the same bookmark as Home and Ask Till.

Floor operations, accounting and records, and inventory and logistics identify the guide’s areas of work. They share the existing workspace art. Ask Till and the decision dialogs use the same dispatch indicator as the existing tube port, which changes when a note is sending or received. Field Notes carry the archives mark.

The optional desk view uses the fixed artwork and a short CSS shutter. Reduced motion opens it immediately. Visiting stations or the drawer does not write progress. The Home view animates a single filing cue when a new check-off returns from the guide. It shows a waiting-decision indicator only when the saved step requires an unanswered decision. The guide has no defined clock deadlines or connection to store systems, so the world reflects guide activity only.

## Behind the Glass production assets

The welcome clip hands off through its approved workstation still into the handset cutaway. The Home queue shows the next eligible guide task, and previewing it uses the existing task-reference navigation. Resume continues to use the saved bookmark in both Learn and Quick.

| Asset in `src/till/art` | Output dimensions | Use |
| --- | --- | --- |
| `till-welcome.mp4` and `till-workspace.webp` | 612 × 1088 | Approved arrival and fallback |
| `phone-interior.webp` | 1000 × 1250 | Current handset cutaway, reused for three in-device viewpoints |
| `poster.webp` | 240 × 650 | Exact approved Till cutout composited at the workstation |
| `dispatch-manifold.webp` | 960 × 210 | Transparent glass tube and copper fittings across decision dispatches |
| `dispatch-port.webp` | 300 × 231 | Transparent mechanical socket behind the existing operational emblems |

The dispatch plate, question, answer tiles, and guidance are rendered by the existing React components. The new cutaway uses one optimized environment plate and the approved character cutout. CSS positions the lamps and animates the short capsule, file, and welcome cues. The buttons, state labels, and recorded guide values stay in React. System reduced motion suppresses decorative movement.

New approved artwork can be imported from `src/till/art/command`, `workplace`, `transition`, `dispatch`, `records`, `emblems`, `lighting`, `resident`, and `visit` as each set lands. Keep registered masters and film references outside the offline asset bundle. Retain the current plates as references for camera matching and the existing films as motion fallbacks.

The handset view on Home uses the recovered environmental plate and approved Till poster. Its Workstation and Records reflect local bookmarks and guide check-offs. If the plate is unavailable, the approved workspace still or the plum surface keeps the guide and station controls usable.
