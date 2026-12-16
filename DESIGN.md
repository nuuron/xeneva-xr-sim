# Design rules for the Xeneva XR interface

Short version of the four reports in `research`. Read those for links and how strong each finding is; many were seen only as abstracts or search excerpts, and are marked there. Lines marked (ours) are our own judgement, to be tested.

**The rule above the rest: the main view stays clear.** Only something the person opened on purpose (the ring, zoom, measure, translation) may enter the middle. Everything that arrives by itself stays at the edge, one thing at a time, then leaves.

1. **The display starts empty.** Moving UI to the edge does not stop it distracting people, so the fix is to show less. Centre stays clear while walking (ours).
2. **Black is glass.** The display only adds light. No shadows, dark panels or frosted glass. Objects are drawn with edge light and parallax.
3. **Head aims, pinch confirms.** In one seated study of 20 people head aim plus pinch had 5.8% errors, against 17 to 25% for pointing by hand. Errors rose sharply in a moving vehicle, so the ring or temple touchpad must do everything a pinch does.
4. **Text 0.6° or larger, targets 3° (2° at the very least).** The Air 3 fits about 31.6° x 18.1°.
5. **Four choices at once.** Eight is the ceiling for flick menus.
6. **Assume the glasses know where you look, not where you walk.** Directions use a guide light that needs only a heading. Objects fold to the corner when you walk away.
7. **Nothing you must aim at is stuck to your head.** A button fixed to the head can never be reached by turning the head. It follows loosely instead.
8. **People, places, time and media each have a colour and a shape.** Apps are not the unit (ours).
9. **Warnings point.** An arc shows the direction, and everything else dims (ours, from shooter damage indicators).
10. **Night needs very low brightness.** Pilots complained about bright green symbology in the dark.

11. **Nothing is cut in half.** On a display this small, objects constantly cross the edge. Keep them out of the world unless the person placed them there (ours).
12. **One line for words.** Messages, calls, timers and turns share one line at the bottom edge. A pinch while it shows acts on it (ours).
13. **Words belong to the speaker.** Translated speech sits under the face you are looking at, not at the bottom of the display (ours).

## Measurement, v0.3

The same scripted 16 second walk through each interface, using **Compare all four** at 36°, late sun. Average share of the display lit:

| Interface | Whole view | Middle 10° | Worst moment, middle |
|---|---|---|---|
| Xeneva | 0.4% | 0.0% | 0.6% |
| v0.2 | 2.5% | 4.1% | 7.6% |
| Shooter | 3.0% | 3.0% | 7.8% |
| Phone | 50% | 60% | 75% |

Xeneva covers less partly because it shows less: a running timer, for example, is hidden until its last 10 seconds. The phone layout is our own imitation of Android panels. Covering less does not prove an interface is easier to use: that needs people.

A denser cockpit-style draft (heading tape, gates, brackets, data blocks, labelled ring) was built during v0.3 and dropped: each part was small, but together they crowded the view.

## What games taught us

| Element | Verdict |
|---|---|
| Top compass line | Good for heading. Not proven better than a minimap for finding a route. |
| Line or marker in the world | In one study 21.6 s per waypoint against 56.4 s with a compass placed in the world. Best for routes. |
| Minimap | Performs well, but costs view and pulls the eyes down. Only on request. |
| Ping | Best idea to steal: look at a thing, pinch, then act on it. |
| Wrist display | Slow and easily missed. Never for anything urgent. |

## Still unknown

True focal distance, whether 6DoF is available, lens transmittance, where a relaxed hand sits in the camera's view, and how long messages should wait. Measure these on the device before fixing any numbers.
