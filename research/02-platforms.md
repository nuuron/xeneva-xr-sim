# XR platform UI: what works, what fails (Dec 2026)

**Evidence key.** Unmarked = page fetched and read through an extraction tool. **[S]** = search summary only, page not opened. **[D]** = my derivation. **[J]** = my design judgement. No video was watched; Apple sessions were read from their transcript pages.

## 1. The canvas

INMO Air 3: [36° FOV, 1920×1080 per eye, up to 600 nits, 60/120 Hz, ring and temple touchpad](https://armdevices.net/?p=138668). One INMO page reportedly says 30°, and the product page reportedly describes 3DoF hovering **[S]**. Focal distance was not found anywhere.

**[D]**, assuming 36° is the diagonal of a 16:9 image:

- About 31.6° × 18.1°, roughly 61 px/degree.
- About 57 × 32 cm at 1 m.
- 0.6° text is about 36 px. A 2° target is about 120 px.
- With 2° targets and 1° gaps, the ceiling is 10 × 6 targets. Comfortable use is far fewer.

**Measure first:** true FOV, focal distance, 6DoF availability. Depth and anchoring decisions depend on them.

## 2. Numbers

| Topic | Value | Source |
|---|---|---|
| Gaze target | 60 pt, spacing included | [Apple](https://developer.apple.com/videos/play/wwdc2023/10073/) |
| Button | 44 pt visual + 8 pt margin; 16 pt between stacked buttons | [Apple](https://developer.apple.com/videos/play/wwdc2023/10076/) |
| Ray/gaze target | ≥1° (3.5 cm at 2 m) | [HoloLens](https://learn.microsoft.com/en-us/windows/mixed-reality/design/interactable-object) |
| Touch target | ≥2° (1.6 cm at 45 cm) | same |
| Any target | ≥2°, gaps ≥1° | [Snap](https://developers.snap.com/spectacles/best-practices/design-for-spectacles/positioning-sizing-content) |
| "Best" button at 110 cm | 6 cm (about 3.1° **[D]**) | same |
| Touch target | 22 mm, about 3° at 0.42 m | [Meta](https://developers.meta.com/horizon/design/accessibility/) **[S]** |
| Android XR target | 56 dp recommended; 48 dp visual | [Google](https://developer.android.com/design/ui/xr/guides/visual-design) |
| Minimum text, glasses | about 0.6° | [Google](https://design.google/library/transparent-screens) |
| Text at 2 m | 0.35–0.4° minimum; 0.6–0.75° comfortable | [HoloLens](https://learn.microsoft.com/en-us/windows/mixed-reality/design/typography) |
| Comfortable depth | 1.25–5 m; fade at 40 cm, clip at 30 cm | [HoloLens](https://learn.microsoft.com/en-us/windows/mixed-reality/design/comfort) (2 m focal) |
| Focal plane | 0.74 m; near limit 0.37 m | [Magic Leap 2](https://developer-docs.magicleap.cloud/docs/guides/best-practices/comfort-content-placement/) |
| Focal plane | 1 m | [Spectacles](https://developers.snap.com/spectacles/best-practices/design-for-spectacles/introduction-to-spatial-design) |
| Panel spawn | 1.75 m, centre 5° below eye level, inside central 41° | [Android XR](https://developer.android.com/design/ui/xr/guides/spatial-ui) |
| Depth to avoid | 0.5–0.8 m (neither touch nor ray) | [Meta](https://developers.meta.com/vr/design/hands-ui-best-practices/) **[S]** |
| Resting gaze | 10–20° below horizon; avoid >10° up, >60° down, >45° neck turn | [HoloLens](https://learn.microsoft.com/en-us/windows/mixed-reality/design/comfort) |
| No-head-turn area | 30° × 30°; eyes move up to 15° before the head | [Magic Leap](https://developer-docs.magicleap.cloud/docs/guides/best-practices/comfort-content-placement/) |
| Hand menu | 3 buttons, one column, 13 cm above palm on the ulnar side | [HoloLens](https://learn.microsoft.com/en-us/windows/mixed-reality/design/hand-menu) |
| Notification entrance | about 2 s (500 ms was missed) | [Google](https://design.google/library/transparent-screens) |
| Input feedback | near-instant, no figure given | same |
| Frame rate | ≥60 fps | [HoloLens](https://learn.microsoft.com/en-us/windows/mixed-reality/design/comfort) |

**Gaps in the numbers:** no dwell time was found in the pages read. Apple gives points, not degrees, in these sessions.

## 3. Platforms

**visionOS. Works:** [eyes target, hands commit from a resting position; interactive content stays at one depth; modals keep the original distance; hover feedback everywhere](https://developer.apple.com/videos/play/wwdc2023/10073/). [Depth is subtle, text stays flat, and moving content fades out then back in](https://developer.apple.com/videos/play/wwdc2023/10072/). Ornaments [overlap the window edge by 20 pt](https://developer.apple.com/videos/play/wwdc2023/10076/). visionOS 26 widgets are its most spatial idea: they [lock to real surfaces, can look recessed into a wall, and change detail at two proximity levels](https://developer.apple.com/videos/play/wwdc2025/255/).

**Fails:** [when gaze misses there is no way to "look harder", tracking weakens at the periphery, and eyes move on before the hand finishes](https://skarredghost.com/2024/02/08/apple-vision-pro-ux-interface/). Stratechery found gaze [not precise enough for window management](https://stratechery.com/2024/the-apple-vision-pro/) **[S]**. Glass relies on an opaque passthrough display; an additive waveguide cannot darken or blur the world **[J]**.

**Android XR, headset and wired glasses. Works:** angular units (dmm), [orbiters at 20 dp, six elevation levels](https://developer.android.com/design/ui/xr/guides/spatial-ui). **Fails:**

- Spatial UI is [available only in Full Space](https://developer.android.com/design/ui/xr/guides/spatial-ui), so Home Space remains flat panels.
- Engadget says Google seems to be ["just gunning to put Android on your face"](https://www.engadget.com/ar-vr/samsungs-galaxy-xr-doesnt-give-me-much-hope-for-android-xr-110000129.html).
- On XREAL Aura (70° see-through), Engadget reports [little effort to reshape Android for mixed reality, frequent app crashes, unreliable pinch, and tiring pointing without eye tracking; the reviewer preferred the puck trackpad](https://www.engadget.com/2320945/xreal-aura-review/). This is the closest warning for our project.
- Counterpoint: 9to5Google [liked resizing Android apps](https://9to5google.com/2025/10/31/samsung-galaxy-xr-review/) **[S]**. Flat apps are useful as compatibility, weak as identity.

**Glimmer (display glasses). Works:** the best additive-display guidance found. [Dark surfaces with bright content avoid halation; desaturated colours survive; bold, widely spaced type reads well; dark shadows suggest occlusion](https://design.google/library/transparent-screens). UI is [anchored to the bottom of the frame, with rounded corners](https://developer.android.com/design/ui/ai-glasses/guides/styles/overview), and [appears only when needed](https://developer.android.com/design/ui/ai-glasses/guides/foundations/design-principles). **Limit:** it is a glanceable HUD language, not a spatial one **[J]**.

**Meta Ray-Ban Display. Works:** [near-100% band accuracy with the hand at the side or in a pocket; readable in sunlight](https://uploadvr.com/meta-ray-ban-display-review). **Fails (same review):** one-eye display causing eyestrain within seconds, 1–2 s wake, "just too much" UI, many sequential gestures, and loads of over 10 s without progress feedback.

**Meta Horizon OS:** useful [touch and ray distance bands](https://developers.meta.com/vr/design/hands-ui-best-practices/) **[S]**. Its UI was not reviewed in depth.

**Snap Spectacles. Works:** [3D forms for buttons, 2D for text; tiles move forward when targeted; pinch buttons squish progressively; the palm UI flexes to hint at poking](https://developers.snap.com/spectacles/best-practices/design-for-spectacles/ui-design). This is the strongest example of form teaching input. **Fails:** no independent review was read. Display area shrinks to [13 × 24 cm at 35 cm](https://developers.snap.com/spectacles/best-practices/design-for-spectacles/positioning-sizing-content), so near UI clips quickly.

**HoloLens 2 / MRTK. Works:** [flat palm plus gaze prevents false hand-menu activation; the menu world-locks when the hand drops](https://learn.microsoft.com/en-us/windows/mixed-reality/design/hand-menu); a [fingertip ring that shrinks to a dot on contact](https://learn.microsoft.com/en-us/windows/mixed-reality/design/interactable-object). Against clipping: [show large objects small first, attach controls to their object, use world-grounded direction cues](https://learn.microsoft.com/en-us/windows/mixed-reality/design/holographic-frame). **Fails:** [rigid head-locking causes discomfort](https://learn.microsoft.com/en-us/windows/mixed-reality/design/comfort), and [tag-along that keeps moving after the head stops can nauseate](https://learn.microsoft.com/en-us/windows/mixed-reality/design/billboarding-and-tag-along). Overlapping hands break tracking.

**Magic Leap 2.** [Notifications use a lazy tether at 0.9 m, home menu at 1.1 m; avoid FOV corners](https://developer-docs.magicleap.cloud/docs/guides/best-practices/comfort-content-placement/).

**Even Realities G2. Works:** [60 Hz scrolling, light frame, notifications readable in the eyeline](https://engadget.com/2288658/even-realities-g2-smart-glasses-review). **Fails:** the ring has four inputs and confuses taps, swipes and long presses. INMO also uses a ring, so test this early.

## 4. Video

- Read as transcripts: the four Apple sessions linked above (spatial input, spatial UI, spatial principles, widgets).
- Description only: Google's [Design best practices for display AI Glasses](https://www.youtube.com/watch?v=yguMp7x1YAk) covers Glimmer and glanceable UI.
- Title only: [Build your first AI glasses app with Glimmer & Projected](https://www.youtube.com/watch?v=-Li4Sdvvm1o).
- No relevant GDC or Snap OS talk surfaced in two searches.

## 5. Adopt [J]

1. Specify everything in degrees: targets 2° minimum and 3° preferred, gaps 1°, body text 0.6° minimum.
2. One interaction depth near the measured focal plane. Use small relative depth for hierarchy.
3. Solid 3D controls whose shape teaches the gesture; flat text.
4. Light on black: bright edges and content, no large lit panels.
5. Lazy body-locked follow that settles when the head stops.
6. Controls attached to objects, not toolbars.
7. Detail that changes with distance and attention.
8. Three-item palm menu gated by flat palm plus gaze, with a ring equivalent.
9. Slow arrivals (about 2 s), immediate input response.
10. Hands-down input as the default; raised hands for short moments.

## 6. Reject [J]

1. Android windows as the home metaphor. Keep them in a compatibility container.
2. Frosted glass, dim-the-room effects, and black drop shadows expected to darken the world.
3. Rigid head-locked UI.
4. Panels that fill or cross the frame edge.
5. Eye-and-pinch assumptions without verified eye tracking.
6. Long mid-air sessions and menus over the palm centre.
7. Extruded text, bright fills, thin type.
8. Deep menus needing many sequential gestures.

## 7. Five gaps to own [J]

These are inferences from the sources read, not proof that nobody has tried.

1. **Frame-aware UI.** Guidance says avoid edges; none read offers a system where objects fold, compress or leave a trace as they near a 36° boundary.
2. **An additive-native 3D material.** Glimmer is additive but HUD-like; visionOS is dimensional but depends on glass. A volumetric material built from emitted light, edge and parallax is open.
3. **Objects instead of apps.** A home made of live things (a timer, a route, a person) with attached controls, and Android apps as a fallback.
4. **One input grammar across ring, hand, head and voice,** with graceful recovery when targeting misses. Reviewers fault recovery on visionOS, Aura and G2.
5. **A glance-to-spatial continuum.** One object that moves from peripheral cue, to glance, to full 3D, to resting on a real surface. Current systems mostly pick HUD or windows.

## 8. Main uncertainties

- INMO focal distance, true FOV, 3DoF or 6DoF, and hand-tracking quality. Gaps 1 and 2 survive 3DoF; surface anchoring does not.
- Comfort distances come from devices with different focal planes. Do not copy them directly.
- Reviews are individual opinions, not usability studies.
