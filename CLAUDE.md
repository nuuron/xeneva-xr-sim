# Xeneva XR simulator

Browser simulator for designing the XR-native interface of XenevaOS, aimed at INMO Air 3 glasses. It runs on a laptop. Do not try to build for or flash the glasses from here.

Run: `npm install`, then `npm run dev`, then http://localhost:5180. Add `?test` to the URL to run without saving settings. `window.sim` drives it from the console (`sim.act('message')`, `sim.set('view','outside')`, `sim.setSlot('route','thread')`, `sim.tour.jump(5)`).

- **The main view stays clear.** Nothing that arrives by itself may enter the middle, and only one thing shows at a time (`ctx.stage` in `src/main.js`). Before adding anything to the Xeneva look, ask what it replaces.
- The Xeneva look is `src/ui/features/quiet.js` and `command.js`. v0.2, Shooter and Phone are kept for comparison.
- Replying by voice is simulated: the words are scripted, no speech recognition runs.
- The 3D world (`src/world`) stays fixed. Only the UI changes.
- Each UI part is a file in `src/ui/features` with several variants. Add a variant there and it shows up in the panel.
- Sizes are angles, not pixels. Limits are in `src/rules.js`.
- The display only adds light: black is transparent, and dark panels or shadows cannot exist.
- The **Compare all four** button (`src/compare.js`) measures how much of the view each interface covers. Run it after changing a layout.
- `DESIGN.md` has the rules and open questions; `research/` has the evidence behind them.
