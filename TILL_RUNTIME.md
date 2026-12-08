# Till in Before the Rush

The approved 11461.png supplies the rig and still artwork. Till uses a single continuous view during app gestures. The runtime artwork and anchors are under `src/till/art`.

`director.js` picks arrivals, replies, and occasional gestures using the active screen and task. Critical screens stay quiet unless a user event calls for a response. `resident.js` moves one canvas and renderer between the Home card, guide, and help. `stages.js` aligns the visible boundary with the actual card edge. `performances.js` sets which hands may reach over that boundary.

The scene loads its renderer when it first needs motion. The player only draws frames during a gesture and pauses when the scene leaves the viewport or the window is hidden. The approved still appears under the system reduced-motion preference or if the graphics context fails. Profile settings can quiet movement or hide Till. Help remains available in Learn and Quick.

Tapping Till opens an inline reply from the current task or selected step. The longer Ask Till explanation continues to use the guide’s existing help dialog and decision context.

The Home tube can play during a pause or send a note on demand. A frame describes the position of each prop and the condition of the tube, so the sleeve, capsule, and hand follow the same motion. Coffee and paper airplanes also appear during quiet moments on noncritical Learn screens. Ambient performances yield to interaction.

`arms.js` projects close reaches forward so elbows stay rounded and wrists remain attached. The renderer blends the outline around the elbow pivot. The Home tear uses one contour for its opening, the foreground folds, and Till’s hand contacts. The actor stays masked behind the opening until he climbs past it.

Operational copy lives in `src/data/guide.js`. The service worker precaches the hashed rig, still, and textures alongside the app. Its existing update cycle lets open shifts finish on their current build.

The pre-overhaul production revision is on `backup/pre-till-animation-overhaul-2026-11-26`.

## The connected workplace

Home uses the approved atrium and workstation art. The desk window shows the current guide bookmark, the most recently checked-off task, and the guide’s sign-off state. These are projections of the existing progress record. Skipped branches do not add to the file tray. Resuming from the desk uses the same bookmark as Home and Ask Till.

Floor operations, accounting and records, and inventory and logistics identify the guide’s areas of work. They share the existing workspace art. Ask Till and the decision dialogs use the same dispatch indicator as the existing tube port, which changes when a note is sending or received. Field Notes carry the archives mark.

The optional desk view uses a still and a short CSS shutter. Reduced motion opens it immediately. Neither opening the desk nor viewing its drawer changes guide data. The guide has no defined clock deadlines or connection to store systems, so the world reflects guide activity only.

## Behind the Glass production assets

The welcome clip hands off to its approved workstation still. Home and Visit Till use that same camera source. The Home queue shows the next eligible guide task, and previewing it uses the existing task-reference navigation. Resume continues to use the saved bookmark in both Learn and Quick.

| Asset in `src/till/art` | Output dimensions | Use |
| --- | --- | --- |
| `till-welcome.mp4` and `till-workspace.webp` | 612 × 1088 video and 720 × 1280 still | Approved arrival, Home workstation window, and Visit Till |
| `desk-conduit.webp` | 850 × 78 | Transparent copper and lamp assembly at the boundary between the room and the control surface |
| `dispatch-manifold.webp` | 960 × 210 | Transparent glass tube and copper fittings across decision dispatches |
| `dispatch-port.webp` | 300 × 231 | Transparent mechanical socket behind the existing operational emblems |
| `workstation-fittings.webp` | 900 × 527 | Transparent edge fittings shared by the Home and Visit Till windows |

The new hardware was generated from the concept references as separate image layers, cropped, and encoded as WebP with alpha. The dispatch plate, question, answer tiles, and guidance are rendered by the existing React components. There is no additional animation runtime. The conduit responds once to an actual dispatch, tube delivery, or welcome handoff. System reduced motion suppresses decorative movement.

A future physical expansion would need clean records and stockroom backgrounds with the same eye-level perspective and desk scale, plus isolated foreground machinery. A useful source format would be 1440 × 2560 for each vertical scene with subject-safe crops at both 412 × 915 and 320 × 610. Moving machine parts would need transparent frame sequences registered to the same scene coordinates. The current screens reuse the approved workstation for those departments.
