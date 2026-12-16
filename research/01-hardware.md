# INMO Air 3 and XenevaOS: hardware constraints for UI and simulator

Researched 2026-12-16. Confidence tags: **[vendor]** INMO claim, **[review]** reviewer observation, **[press]** secondary report, **[code]** read in the repository, **[derived]** our arithmetic, **[inference]** our judgement.

## Read first

1. **Safety recall.** On 2026-09-24 the US CPSC recalled the Air 3: the left temple can overheat in extended use. There were 10 reports, including burning sensations at the face and left ear. The remedy is firmware V3.16; owners are told to stop using the glasses until repaired ([CPSC 26-797](https://cpsc.gov/Recalls/2026/INMO-International-Technology-Limited-Recalls-INMO-Air3-Smart-Glasses-Due-to-Risk-of-Serious-Injury-or-Death-from-Burn-Hazard)). What V3.16 changes is not public. A custom OS may replace that fix, so assume XenevaOS needs its own thermal limits before anyone wears it. [inference]
2. **No public evidence that XenevaOS runs on the Air 3.** v2.0 lists only Raspberry Pi 3/5 and QEMU ([releases](https://github.com/Xeneva/XenevaOS/releases)). I found no Qualcomm platform files by filename, and nothing on the Air 3's bootloader.

## 1. INMO Air 3

INMO's own spec pages were removed, rate-limited or now show another product, so vendor figures come from its press release and from press.

| Item | Value | Confidence |
|---|---|---|
| Panel | Sony 0.44" micro-OLED, one per eye | [press] [OLED-Info](https://oled-info.com/imno-air-3) |
| Optics | "Array" (geometric/reflective) waveguide, full colour | [press] pre-launch, same source; the [release](https://www.prnewswire.com/news-releases/inmo-announces-the-debut-of-inmo-air3-the-worlds-first-1080p-full-color-optical-waveguide-all-in-one-ar-glasses-302548091.html) says only "waveguide" |
| Resolution | 1920x1080 per eye | [press] [ARMdevices](https://armdevices.net/?p=138668) |
| FOV | 36° | [vendor] [release](https://www.prnewswire.com/news-releases/inmo-announces-the-debut-of-inmo-air3-the-worlds-first-1080p-full-color-optical-waveguide-all-in-one-ar-glasses-302548091.html); diagonal per [smhn](https://smhn.info/202512-inmo-air3-spec) |
| FOV H x V | **31.6° x 18.1°** | [derived] 16:9, rectilinear |
| Pixel density | **~59 PPD centre, ~61 average** | [derived]; ignores optical blur |
| Refresh | 60 or 120 Hz | [press] [ARMdevices](https://armdevices.net/?p=138668) |
| Brightness | 600 nits | [vendor] [release](https://www.prnewswire.com/news-releases/inmo-announces-the-debut-of-inmo-air3-the-worlds-first-1080p-full-color-optical-waveguide-all-in-one-ar-glasses-302548091.html); not stated whether this is to-eye |
| Virtual image | "150 inches at ~13 ft" | [vendor, via review] [Android Faithful](https://www.androidfaithful.com/inmo-air3-review-android-apps-on-your-face-but-the-battery-cant-keep-up/). **Inconsistent:** that needs ~51°. At 36°, 13 ft gives ~101" [derived] |
| SoC / memory | 8-core Snapdragon XR, 8 GB / 128 GB | [vendor] same release; [heise](https://heise.de/-11079986) notes the model is unspecified |
| Stock OS | Android 14 | [review] [Android Faithful](https://www.androidfaithful.com/inmo-air3-review-android-apps-on-your-face-but-the-battery-cant-keep-up/) |
| Weight | ~135 g | [press] [heise](https://heise.de/-11079986), [smhn](https://smhn.info/202512-inmo-air3-spec) |
| Battery | 660 mAh | [press] [heise](https://heise.de/-11079986) |
| Runtime | 60-90 min screen-on ([Android Faithful](https://www.androidfaithful.com/inmo-air3-review-android-apps-on-your-face-but-the-battery-cant-keep-up/)); 1.5-2 h estimate ([Gizmodo](https://gizmodo.com/inmo-air-3-ar-smart-glasses-review-avoided-at-all-costs-2000676765)) | [review] |
| Camera | One 16 MP, 120° ultra-wide reported | [press] [smhn](https://smhn.info/202512-inmo-air3-spec). **Video conflicts:** 4K60 ([heise](https://heise.de/-11079986)) vs 1080p maximum ([Android Faithful](https://www.androidfaithful.com/inmo-air3-review-android-apps-on-your-face-but-the-battery-cant-keep-up/)) |
| Sensors | Accelerometer, gyroscope, magnetometer, ambient light | [press] [ARMdevices](https://armdevices.net/?p=138668) |
| Head tracking | **Assume 3DoF** | [inference]; no source confirmed 6DoF. "3DoF" explicitly describes the [ring](https://oled-info.com/imno-air-3) |
| Hand tracking | "Basic" | [press] [smhn](https://smhn.info/202512-inmo-air3-spec); no quality data |
| Input | Ring, temple touch, pocket touchpad, buttons, voice | [press] [ARMdevices](https://armdevices.net/?p=138668), [heise](https://heise.de/-11079986) |
| Audio | 2 open-ear speakers, 4 microphones | [review] [Android Faithful](https://www.androidfaithful.com/inmo-air3-review-android-apps-on-your-face-but-the-battery-cant-keep-up/) |
| Eye tracking | None mentioned | Absence of evidence only |

**Not found:** lens transmittance, eyebox, IPD range, focal distance, distortion, contrast, camera latency, camera placement, motion-to-photon latency, exact SoC.

### Reviewer complaints

- **Fit and clipping.** Gizmodo's reviewer saw only about a third of the image in a natural position and had to slide the glasses down his nose; the image cannot be repositioned ([Gizmodo](https://gizmodo.com/inmo-air-3-ar-smart-glasses-review-avoided-at-all-costs-2000676765)).
- **Edge softness.** The centre is sharper than the edges ([Android Faithful](https://www.androidfaithful.com/inmo-air3-review-android-apps-on-your-face-but-the-battery-cant-keep-up/)).
- **Washout.** Contrast dropped in a sunny office ([Gizmodo](https://gizmodo.com/inmo-air-3-ar-smart-glasses-review-avoided-at-all-costs-2000676765)); video was unwatchable in sunlight ([Android Faithful](https://www.androidfaithful.com/inmo-air3-review-android-apps-on-your-face-but-the-battery-cant-keep-up/)).
- **Input.** The ring lagged, was imprecise, and cracked; touchpad taps needed repeating ([Gizmodo](https://gizmodo.com/inmo-air-3-ar-smart-glasses-review-avoided-at-all-costs-2000676765)). Android Faithful liked the ring but found every method poor for typing.
- **Stock UI.** Most Android apps are not designed for a floating display ([Android Faithful](https://www.androidfaithful.com/inmo-air3-review-android-apps-on-your-face-but-the-battery-cant-keep-up/)).
- **Heat: conflict.** Android Faithful felt little; the recall says otherwise. Trust the recall.

## 2. XenevaOS

- **Status.** From-scratch "Aurora" hybrid kernel, BSD-2-Clause, early development ([repo](https://github.com/Xeneva/XenevaOS)); ARM64 and x86_64 ([v2.0](https://github.com/Xeneva/XenevaOS/releases)). GitHub reports mainly C; the UI libraries are C++. [code]
- **Compositor.** DeodhaiXR is a CPU compositor: clients paint shared-memory buffers and submit damage rectangles. It targets 60 fps (16 ms), with NEON blending and cached blur ([guide](https://github.com/Xeneva/XenevaOS/blob/master/Docs/Development/DeodhaiXR-Guide.md), which documents a `fork` branch).
- **Spatial mode exists.** [`compose3d.h`](https://github.com/Xeneva/XenevaOS/blob/master/Process/DeodhaiXR/compose3d.h) places windows as textured quads around a **rotation-only camera**, with a screen-locked HUD layer. It renders at 90° horizontal FOV ([source](https://github.com/Xeneva/XenevaOS/blob/master/Process/DeodhaiXR/compose3d.cpp)), versus ~31.6° here, and draws an opaque panorama, which must be black on see-through optics. [code + inference]
- **GPU API.** I found no Vulkan or GLES client API in what I read. The documented GPU path is virtio-gpu in QEMU. An `OPENXR=1` build submits frames through OpenXR, currently as one flat desktop ([streaming doc](https://github.com/Xeneva/XenevaOS/blob/master/Docs/Development/Quest2Streaming.md)).
- **Cost.** 1080p takes ~50 ms/frame of guest CPU compose time vs ~8 ms at 640x480 (same doc). That is QEMU, not the Air 3, but full-screen redraw is a clear risk.
- **UI toolkit.** Chitralekha provides buttons, lists, sliders, text boxes, and box and border layouts ([source](https://github.com/Xeneva/XenevaOS/tree/master/Libs/Chitralekha)).
- **Fonts.** FreeType or stb_truetype chosen at compile time; HarfBuzz is included in the stb build ([`font.cpp`](https://github.com/Xeneva/XenevaOS/blob/master/Libs/Chitralekha/font.cpp)).
- **Hands.** [`handctl`](https://github.com/Xeneva/XenevaOS/tree/master/Process/handctl) tracks one hand from one camera using MediaPipe-derived models (21 landmarks). It maps point, pinch, middle-finger pinch, two-finger scroll and fist to mouse actions. It is tuned for a Pi 5 and mirrors the image, so it assumes a camera facing the user; a head-worn camera needs different mapping. [code + inference]

## 3. Implications

**Additive optics**

- Black is transparent; white should be used sparingly, and large bright fills look blotchy and cause discomfort ([Microsoft](https://learn.microsoft.com/en-us/windows/mixed-reality/design/color-light-and-materials)).
- Dark shadows, dimming scrims and true occlusion are therefore impossible. Show depth with outline, brightness, scale and parallax. [inference]
- Google advises dark surfaces, mostly white text, desaturated colour, and a tone difference of about 66-70. It also says to minimise lit pixels: green costs least power, blue most, and full white can trigger thermal mitigation ([Google](https://developer.android.com/design/ui/ai-glasses/guides/styles/color?hl=en)).
- Chitralekha's shadows and blurred "glass" windows will not read as intended. [inference]

**Small FOV**

- Anything outside 31.6° x 18.1° is cut off hard. Keep essentials central, avoid edge-anchored controls, and provide off-screen cues. [inference]

**Simulator model** [inference]

- `seen = T x world + L x ui` in linear light, per channel, with `L = 600 nits` as an optimistic ceiling. `T` is unknown: make it a slider (suggest 0.8, range 0.5-0.9) and label it an assumption.
- Add edge blur, a fit/eyebox crop, a 3DoF-only camera, and a lit-pixel power/heat meter.

**Hand tracking** [inference]

- One wide RGB camera makes 2D landmarks, pinch and coarse pointing feasible. Absolute depth is weak, so avoid precise 3D touch and treat tracking as intermittent.
- The camera's reported 120° view exceeds the display's, so hands can be tracked below the visible image.
- Continuous camera inference adds heat and drain to a recalled device with about an hour of runtime. Make ring or temple touch primary and hands opt-in.

## Verify on the physical unit first

Bootloader unlock; V3.16 thermal behaviour; transmittance; luminance at the eye; usable FOV per wearer; focal distance; SoC model; camera and IMU access.
