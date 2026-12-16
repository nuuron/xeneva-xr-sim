# Xeneva XR simulator

Runs on a laptop in the browser. Nothing is installed on the glasses.

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
git clone https://github.com/nuuron/xeneva-xr-sim.git
```

```bash
cd xeneva-xr-sim
```

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:5180 and press **Play demo**.

Drag to look, WASD to walk (Shift to run), click to pinch, hold a click on an object to move it, scroll on an object to change it, Q for the menu. E and Enter stand in for the ring: step, then pick.

For real hand tracking, open the page in Chrome and choose **Hand and ring**, then **Use my real hand**. The hand model is downloaded from Google the first time. Video stays on your computer.

## Adding or changing UI

The world (`src/world`) never changes. Each part of the interface is one file in `src/ui/features` with several variants. To try an idea, add a variant to that file: it appears under "Swap single parts" by itself.

- `src/rules.js` sizes, distances, timings and colours
- `src/ui/kit.js` text, light, solid objects, angles
- `src/display.js` the see-through display model
- `src/hand.js` the hand, gesture reading and webcam tracking
- `src/tour.js` the demo script

"Copy this setup" (under Glasses) copies the current settings as text, to paste into a conversation.

## What is assumed

Display size (36°), 1920x1080 and 600 nits are published figures. Lens transmittance (80%), rotation-only tracking and the 2 m UI distance are assumptions until measured on the device. Scene brightness is approximate. The view is flat, so it cannot show eye strain or stereo depth.
