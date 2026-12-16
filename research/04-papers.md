# Academic evidence for gesture-driven UI on small-FOV optical see-through glasses

**Access:** [F] = numbers taken from the full text; for Borg, Shibata, MediaPipe and the arXiv HTML papers, through a page-extraction tool. [A] = abstract only. [S] = search-result excerpt only; verify before relying on it.
**Strength:** how far the finding transfers to INMO Air 3, not the quality of the paper. No study here used INMO hardware.
**"Inference"** is our extrapolation.

## Starting values

| Parameter | Value | Basis |
|---|---|---|
| Primary text, character width | 0.5-1.0° | Borg 2015 |
| Never go below (walking) | 0.3° character width | Borg 2015 |
| Static label floor | 22 arcmin (0.37°) capital height | FAA figure cited in Arefin 2022 (FAA source not opened) |
| Pointing | Head ray + pinch | Sultana 2026 |
| Target size | 3° or more; 2° absolute floor | Inference from tested range 1.1-10.7° |
| Hand zone | Elbow bent, hand 35 cm or less from body, between hip and shoulder, about 25 x 25 cm | Hincapié-Ramos 2014 |
| Dwell fallback | Start at 1.5 s for hand dwell | Value used in that study, not an optimum |
| UI depth | Match the optics' focal plane | Shibata 2011, Arefin 2022 |
| Colours | Saturated green text; no saturated red | Gabbard 2005 |

## 1. Glanceable AR, anchoring, notifications

**Glanceable beats the phone.** Davari, Lu, Bowman, IEEE VR 2022, N=36 [F]. Solo access took 2.83 s on context-aware AR against 7.31 s on a phone. [PDF](https://wordpress.cs.vt.edu/3digroup/wp-content/uploads/sites/141/2022/03/validatePaper.pdf)
Strength: good; lab study.
Rule: keep information peripheral and reachable by a glance; fade it in social settings.

**Head-glance and eye-glance were preferred over gaze-summon.** Lu et al., IEEE VR 2020 [S]. [IEEE](https://ieeexplore.ieee.org/document/9089433/authors)
Rule: without eye-tracking, put secondary panels just outside the view and reveal them by head turn.

**Anchoring while walking.** HoloLens 2, N=26 [F, partial]. Harder task: head 1.38 s, hand 1.43 s, torso 1.60 s. Hand had the highest workload. Content was a sphere, not text. [arXiv](https://arxiv.org/html/2502.20944v3)

**Stabilised content is easier to fixate.** Manakhov et al., CHI 2024, N=36, VR headset [F]. Rigid head-lock: 283 ms acquisition. Delayed head-follow, path-fixed and world-fixed: 258 ms on average. Precision (lower is better): path/world 0.83°, delayed 1.01°, rigid 1.21°. [PDF](https://eprints.lancs.ac.uk/222891/1/CHI_24-Gaze_On_The_Go.pdf)
Strength: good direction, but VR.

Together: keep content in view, but do not lock it rigidly.
Rule: short status in a head-referenced frame with smoothing; panels path- or body-fixed; world-fixed only for content tied to a place.

**Notification position.**
- Walking, bottom beat top on noticeability and comprehension for icons and text; body-fixed text improved comprehension and walking. [S]. [Springer](https://link.springer.com/article/10.1007/s10055-022-00693-9)
- Simulated driving: middle- and bottom-centre noticed fastest; top and peripheral more comfortable; middle-right the best balance. Matthies 2016 [S]. [PDF](https://www-igd.igd.fraunhofer.de/files/media/biblio/2016/2016_matthies_positioning_glass_investigating_display_positions.pdf)
- Outdoor cycling, N=20: bottom scored higher for safety and noticeability, **but notifications caused attentional tunnelling wherever they were placed** [S]. [Record](https://api.crossref.org/works/10.1145%2F3773071)
- Monocular text display: offset 8.7-23.7° toward the ear, vertically centred [A, N not stated]. Weak for a binocular device. [arXiv](https://arxiv.org/abs/2505.09047)

Rule: urgent at bottom-centre, ordinary at middle-right. Placement does not fix tunnelling, so suppress non-urgent items during movement.
Gap: I found no usable number for notification *timing*.

**Reading while walking.** Rzayev et al. 2018, N=24 [S]: walking reduced reading performance and raised workload, and enlarging text did not compensate because it added scrolling. [PDF](https://teaching.vda.univie.ac.at/hci/20s/materials/Lit-Tests/LT2-Rzayev2018.pdf)
Rule: when walking, show fewer words, not just bigger ones.

## 2. Legibility

**Text size.** Borg et al., PLOS ONE 2015, 11 analysed [F]. Head-fixed while walking: 0.5° and 1.0° character widths read as well as earth-fixed text. Thresholds rose considerably at 0.3° and dramatically at 0.2°. 5° was also worse. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC4460068/)
Strength: best available number; small sample.

**Style and colour.** Gabbard et al., IEEE VR 2005, N=18, 7,776 trials, real OST display [F]. Blue text on a white billboard was fastest, saturated green second, saturated red worst. Colour-adaptive styles did no better than static green. The authors warn that billboards hide the real world. [PDF](https://ed-swan.github.io/publications/papers/2005_Gabbard-etal_Text-Drawing-Styles_IEEE-VR.pdf)
Strength: strong design, old hardware, large text (about 1.45° tall).
Rule: bright text, no panel by default; a filled light panel with blue text only for critical messages.

**Additive blending.** Black is transparent, so dark panels, shadows and black outlines do nothing. Backgrounds shift perceived colour [S]. [PDF](https://ed-swan.github.io/publications/papers/2010_Gabbard-etal_Color-Blending_IEEE-VR.pdf)
Rule: never carry meaning by hue alone; pair it with shape or text.

**Polarity** is unsettled. One treadmill study favoured positive polarity at 32 pt [S]; points do not convert to degrees. [Article](https://informahealthcare.com/doi/full/10.1080/10447318.2022.2154891)

## 3. Depth

**Zone of comfort.** Shibata et al. 2011, N=23, 14 and 24 across three experiments [F, partial]. In dioptres, focal = m x vergence + T. Near limit: m=1.035, T=-0.626. Far limit: m=1.129, T=0.442. The authors call the estimate arguable. At far focal distances, content *behind* the focal plane was the more uncomfortable direction. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC3369815)

Our calculation:

| Focal plane | Nearest comfortable content | Farthest |
|---|---|---|
| 2 m | about 0.9 m | about 20 m |
| 4 m | about 1.2 m | infinity |

Strength: good, but not tested on glasses.
Rule: **measure or obtain the Air 3 focal distance**, put all reading UI there, and never render sustained content closer than about 1 m. Do not draw stereo UI on the hand; use the hand only as input.

**Switching between real and virtual.** Arefin et al., TVCG 2022, N=24, haploscope [F]. Switching context raised eye fatigue without hurting performance. Larger focal switches hurt both. One-eye viewing was worse than two. Reading before the eye had refocused cost further performance. [PDF](https://par.nsf.gov/servlets/purl/10390191)
An earlier one-eye study did find a performance cost [S]. [BibTeX](https://web.cse.msstate.edu/~swan/publications/TVCG18-cs.bib)
Strength: strong, but participants averaged 22.9 years.
Rule: avoid tasks that compare a near object with the display.

## 4. Off-screen targets

- Halo and Wedge on headsets: AR search 3.92 s with 32.91° direction error; VR 2.25 s with 21.85°. More objects slowed search but did not change direction error. MobileHCI 2018 [A, N not stated]. [CWI](https://ir.cwi.nl/pub/28132)
- EyeSee360 beat adapted Arrow, Halo and Wedge on direction error [S]. [OFFIS](https://www.offis.de/offis/publikation/eyesee360-designing-a-visualization-technique-for-out-of-view-objects-in-head-mounted-augmented-reality.html)
- Narrow-FOV AR: audio-tactile guidance was slower than EyeSee360, with a similar hit rate [S]. [PubMed](https://pubmed.ncbi.nlm.nih.gov/32941150)

Strength: moderate.
Rule (inference): one target gets an edge arrow plus a sound; an EyeSee360-style radar appears only on demand, because it fills a small view.
Gap: SidebARs and the attention funnel were not reviewed.

## 5. Gestures

**Head + pinch is the best no-eye-tracking option.** Sultana et al., GI 2026, N=20, seated, all confirmed by pinch, targets 1.1° to 10.7° [F]. [PDF](https://cs.uwaterloo.ca/~dvogel/gi2026/papers/1023a.pdf)

| Pointer | Time | Error | Throughput |
|---|---|---|---|
| Head | 1.43 s | 5.8% | 2.41 bits/s |
| Eye | 1.55 s | 14.3% | 2.53 |
| Arm | 2.38 s | 17.6% | 1.48 |
| Wrist | 2.43 s | 16.9% | 1.47 |
| Finger | 2.93 s | 24.6% | 1.21 |

Head was ranked first by 12 of 20. Some reported neck strain with near targets.

**It degrades under motion.** Vehicle study, N=24, Varjo XR-3, 4.25° targets [F, partial]. Head + pinch error was 8.8% stationary and 21.5% moving; hand ray 15.0% and 20.4%. [arXiv](https://arxiv.org/html/2502.16656v1)
Strength: good, but both used headset-grade hand tracking.
Rule: head ray + pinch, targets 3° or more, snapping to the nearest target.

**Arm fatigue.** Hincapié-Ramos et al., CHI 2014, N=12 per experiment [F]. Lowest endurance use was a bent arm at the centre plane (15.55%). A 25x25 cm area used less than 35x35 cm but gave more errors. Click was best; swipe was worst and error-prone; dwell (1.5 s) had the fewest errors. Put items low. [PDF](https://perso.lisn.upsaclay.fr/anab/teaching/evaluation/papers/consumed-endurance.pdf)
Strength: strong, small samples.
**Risk:** the restful hand zone may sit below the camera's view.

**Ergonomics for AR glasses.** 10 physical therapists, qualitative [F, partial]: elbow-anchored, chest level, about ±30°, no cross-body sweeps or overhead reach. [arXiv](https://arxiv.org/html/2603.13565v1)

**Marking menus.** Lim and Kristensson, MobileHCI 2019, HoloLens, N=24 novices [F, partial]. Discrete menus: 6.11 s per trial with marks, 8.16 s with loops. [PDF](https://www.pokristensson.com/pubs/LimEtAlMobileHCI2019.pdf)
Rule: marks suit a shortcut layer, not the main navigation.

**Microgestures.** Evidence favours lower fatigue than ray + pinch, but in VR text editing [S]. [arXiv](https://arxiv.org/html/2504.04198v2) I found no result for thumb-to-index input seen by a single glasses camera.
Rule: experimental only.

**Dwell and Midas touch.** Dwell is fast but prone to accidental activation [S]. [PDF](https://www.rz.unibw-muenchen.de/usable-security-and-privacy/publikationen/pdf/pfeuffer2020vrst.pdf)
Rule: looking highlights, pinch commits, destructive actions need a second step.

**Single RGB camera tracking.**
- MediaPipe paper [F]: error 13.4% of palm size; full model 16.1 ms on Pixel 3, 11.1 ms on Galaxy S20. Model time only. [ar5iv](https://ar5iv.labs.arxiv.org/html/2006.10214)
- Reimer et al. 2023: modified MediaPipe tracker, median error under 1.75 cm within 75 cm [S]. [Frontiers](https://www.frontiersin.org/journals/virtual-reality/articles/10.3389/frvir.2023.1169313/epub)

Strength: moderate.
Rule: centimetre-level error rules out touching small virtual buttons. Define pinch as thumb-index distance divided by palm size, with separate close and open thresholds and a few frames of confirmation (inference; tune on recordings).

**Gaps:** no citable number found for palm-anchored menu timing or social acceptability.

## 6. Motion and latency

- **Jitter.** Wilmott et al., ISMAR 2022 [A]: more visible at greater viewing distance, less visible against bright backgrounds, and sometimes visible below one pixel. Threshold values not obtained. [PDF link, not opened](https://research.facebook.com/file/636244774649451/Perceptibility-of-Jitter-in-Augmented-Reality-Head-Mounted-Displays.pdf)
- **Latency.** Commercial headsets typically run at 30-60 ms [S]. [arXiv](https://arxiv.org/pdf/2603.15796) In see-through AR the real world has no lag, so delay shows as swimming. By our calculation, 50 ms at a 50°/s head turn is a 2.5° slip.
- **One Euro filter.** Casiez et al., CHI 2012 [S]: set beta 0 and mincutoff 1 Hz; lower mincutoff until slow jitter goes; raise beta until fast lag goes. [Authors' page](https://cristal.univ-lille.fr/~casiez/1euro)
- **Lazy-follow.** Manakhov (section 1) supports delayed over rigid follow. The best delay is unknown; tune it.

Rule: default to smoothed head-follow, keep world-locked content sparse and loosely attached (a label, not an outline), and filter the pointer separately from the pinch signal so clicks are not delayed.

## Test on the device first

1. Focal distance and real FOV (then convert degrees to pixels).
2. Whether the camera sees a low, bent-arm hand.
3. Pinch errors while walking and in low light.
4. Camera-to-display delay.
5. Text at 0.4-1.0° outdoors.
