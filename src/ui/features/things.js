import { D, u, line, arc, arcPts, circle, corners, num, word, at, HAIR } from '../line.js';
import { drawSpan } from './tools.js';
import { THREE, INK, RULES, text, say, light, mesh, place, size, smooth, alpha, volume, Spring, slab, outlineGeo, clamp, rad, blip } from '../kit.js';

// Running tasks are objects you put somewhere, not windows. With rotation-only tracking they cannot stay
// put when you walk, so they fold down to a small copy at the lower edge instead of sliding through walls.
const left = (i, t) => Math.max(0, i.dur - (t - i.t0)), mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

function timerObj() {
  const g = new THREE.Group(), N = 36, posts = [], geo = new THREE.CapsuleGeometry(.0042, .03, 4, 10).translate(0, .02, 0); for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, m = mesh(geo, volume(INK.time, { body: .3 }), Math.sin(a) * .1, 0, -Math.cos(a) * .1); g.add(m); posts.push(m); }
  const t = text('', RULES.hero, 2, { weight: 'num', color: INK.white, y: 'bottom' }), face = new THREE.Group(); face.add(t); face.position.y = .075; g.add(face, mesh(new THREE.TorusGeometry(.1, .0015, 8, 90).rotateX(Math.PI / 2), light(INK.time, .5)));
  return { g, face, t, update(ctx, i) { const L = left(i, ctx.t), k = L / i.dur, dn = L <= 0; posts.forEach((p, n) => { const a = clamp(k * N - n); p.scale.y = dn ? .35 + .65 * Math.abs(Math.sin(ctx.t * 5 + n * .35)) : .12 + .88 * a; p.material.uniforms.boost.value = dn ? .6 : a > 0 && a < 1 ? 1 : 0; p.userData.a = dn ? 1 : .3 + .7 * Math.min(1, a * 3); }); say(t, dn ? 'Done' : mmss(L)); } };
}
function musicObj() {
  const g = new THREE.Group(), N = 48, bars = [], geo = new THREE.BoxGeometry(.0052, 1, .0052).translate(0, .5, 0); for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, m = mesh(geo, volume(INK.media, { body: .34 }), Math.sin(a) * .1, 0, -Math.cos(a) * .1); m.rotation.y = -a; g.add(m); bars.push(m); } g.add(mesh(new THREE.TorusGeometry(.066, .0018, 8, 80).rotateX(Math.PI / 2), light(INK.media, .6)), mesh(new THREE.SphereGeometry(.012, 20, 14), volume(INK.media, { body: .5 }), 0, .012, 0));
  const face = new THREE.Group(), t = text('Slow Tide', RULES.title, 2, { color: INK.white, y: 'bottom' }), b = text('', RULES.textMin + .06, 2, { color: INK.media, y: 'bottom' }); t.position.y = size(1.05, 2); face.add(t, b); face.position.y = .1; g.add(face);
  return { g, face, t, update(ctx, i) { i.amp = (i.amp ?? 1) + ((i.playing ? 1 : 0) - (i.amp ?? 1)) * .08; bars.forEach((m, n) => { const w = .35 + .3 * Math.sin(ctx.t * 3.1 + n * .52) + .22 * Math.sin(ctx.t * 5.3 - n * .9) + .18 * Math.sin(ctx.t * 8.1 + n * 1.7); m.scale.y = .004 + Math.max(0, w) * .06 * i.amp * (.3 + i.vol * 1.1); m.userData.a = n / N < i.vol ? 1 : .28; }); say(b, i.playing ? `Nadi Quartet   ${Math.round(i.vol * 100)}%` : 'Paused'); } };
}
function photoObj(i) { // a print of what the lens camera saw, taken from the simulated world
  const g = new THREE.Group(), face = new THREE.Group(), w = .3, h = w * 9 / 16, m = mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: i.shot.texture, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false })), o = mesh(outlineGeo(w + .012, h + .012, .008, .0022), light(INK.white, .9)), t = text('', .1, 2); m.userData.a = .9; const card = new THREE.Group(); card.add(m, o); face.add(card, t); g.add(face);
  return { g, face, t, update(ctx) { card.rotation.y = Math.sin(ctx.t * .8) * .1; } };
}
function flat(i) { const g = new THREE.Group(), s = slab(13, 9.4, 2, i.type === 'timer' ? 'Clock' : 'Music'), t = text('', 2, 2, { weight: 'num', color: '#fff' }), b = text('', .66, 2, { color: '#fff' }); t.position.set(0, -size(.6, 2), .01); b.position.set(0, -size(3, 2), .01); s.add(t, b); const face = new THREE.Group(); s.position.y = .16; face.add(s); g.add(face); if (i.type !== 'timer') t.fontSize = size(1.2, 2); return { g, face, t, update(ctx, q) { if (q.type === 'timer') { const L = left(q, ctx.t); say(t, L ? mmss(L) : 'Done'); say(b, 'Pause      Reset'); } else { say(t, 'Slow Tide'); say(b, q.playing ? `Playing   ${Math.round(q.vol * 100)}%` : 'Paused'); } } }; }

// ---- instrument versions: drawn in hairlines, upright, facing you
export const TRACKS = [['Slow Tide', 'Nadi Quartet', 214], ['Glass Hours', 'Ira Sen', 187], ['Low Orbit', 'Kestrel', 241]];
function fieldTimer() {
  const g = new THREE.Group(), face = new THREE.Group(), dial = new THREE.Group(), ticks = []; for (let i = 0; i < 60; i++) { const a = (90 - i * 6) * Math.PI / 180, L = i % 15 ? i % 5 ? .28 : .42 : .62, m = line([[Math.cos(a) * 3, Math.sin(a) * 3], [Math.cos(a) * (3 - L), Math.sin(a) * (3 - L)]], INK.white, HAIR); dial.add(m); ticks.push(m); }
  const hand = line([[0, 2.05], [0, 3.3]], INK.live, .14), t = num('', 1.3), lab = word('', .62, { color: INK.dim }); at(lab, 0, -1.25); dial.add(hand, t, lab); face.add(dial); dial.position.y = u(3.4); g.add(face, mesh(new THREE.RingGeometry(.028, .031, 40).rotateX(-Math.PI / 2), light(INK.white, .6)));
  return { g, face, t, update(ctx, i) { const L = left(i, ctx.t), k = L / i.dur, dn = L <= 0; ticks.forEach((m, n) => { const on = n / 60 <= k; m.userData.a = dn ? .3 + .7 * Math.abs(Math.sin(ctx.t * 4)) : on ? 1 : .2; m.material.color.set(dn ? INK.live : INK.white); }); hand.rotation.z = -k * Math.PI * 2; say(t, dn ? 'Done' : mmss(L)); say(lab, dn ? 'Pinch to clear' : i.paused ? 'Paused' : `${Math.round(i.dur / 60)} min`); } };
}
function fieldAudio() {
  const g = new THREE.Group(), face = new THREE.Group(), p = new THREE.Group(), N = 44, bars = Array.from({ length: N }, (_, i) => at(line([[0, 0], [0, 1.5]], INK.white, .09), -5.4 + i * 10.8 / (N - 1), 0)), t = word('', .95, { x: 'left', y: 'bottom' }), a = word('', .66, { x: 'left', y: 'bottom', color: INK.dim }), tm = num('', .66, { x: 'right', y: 'bottom' }); at(t, -5.4, 2.9); at(a, -5.4, 1.9); at(tm, 5.4, 1.9); p.add(...bars, t, a, tm); p.position.y = u(1); face.add(p); g.add(face);
  return { g, face, t, update(ctx, i) { const T = TRACKS[i.track || 0]; i.at = (i.at || 0) + (i.playing ? ctx.dt : 0); if (i.at > T[2]) { i.at = 0; i.track = ((i.track || 0) + 1) % TRACKS.length; } i.amp = (i.amp ?? 1) + ((i.playing ? 1 : 0) - (i.amp ?? 1)) * .1; const pr = i.at / T[2]; bars.forEach((m, n) => { const e = .28 + .5 * Math.abs(Math.sin(n * 1.7 + (i.track || 0) * 3) * Math.cos(n * .61)), w = e * (.55 + .45 * Math.sin(ctx.t * 6 + n * .8)); m.scale.y = .05 + (e * (1 - i.amp) * .5 + w * i.amp) * (.35 + i.vol * .75); const on = n / N < pr; m.material.color.set(on ? INK.live : INK.white); m.userData.a = on ? 1 : .55; }); say(t, T[0]); say(a, i.playing ? T[1] : 'Paused'); say(tm, `${mmss(i.at)}  ${Math.round(i.vol * 100)}%`); } };
}
function markObj() {
  const g = new THREE.Group(), face = new THREE.Group(), d = line([[0, .5], [.5, 0], [0, -.5], [-.5, 0]], INK.live, .12, true), st = line([[0, -.5], [0, -2.6]], INK.live, HAIR, false, .7), n = word('', .78, { x: 'left', y: 'bottom' }), r = num('', .66, { x: 'left', y: 'top', color: INK.live }), in1 = new THREE.Group(); at(n, .95, .02); at(r, .95, -.12); in1.add(d, st, n, r); in1.position.y = u(2.6); face.add(in1); g.add(face); return { g, face, t: n, update(ctx, i) { const look = ctx.angleTo(g) < 4 ? 1 : 0; n.userData.a = r.userData.a = look; say(n, i.label); const q = Math.hypot(i.real.x - ctx.gps.x, i.real.z - ctx.gps.z); say(r, `${q < 10 ? q.toFixed(1) : Math.round(q)} m`); } };
}
function spanObj() { const g = new THREE.Group(), face = new THREE.Group(), seg = mesh(new THREE.CylinderGeometry(1, 1, 1, 6).translate(0, .5, 0), light(INK.live)), ds = [0, 1].map(() => mesh(new THREE.SphereGeometry(1, 12, 8), light(INK.white))), t = num('', 1, { y: 'bottom' }); g.add(face, seg, ...ds, t); return { g, face, t, free: true, update(ctx, i) { const a = ctx.toUI(i.a), b = ctx.toUI(i.b); face.position.copy(a).lerp(b, .5); drawSpan(ctx, { seg, ds, t }, a, b); } }; }

function make(isFlat) {
  return (ctx) => {
    const root = new THREE.Group(), dock = new THREE.Group(), map = new Map(); ctx.ui.add(root); ctx.headG.add(dock);
    const f = { root, roots: [root, dock], targets: [], update(dt) {
      for (const i of ctx.app.items) if (!map.has(i.id) && !(isFlat === 'field' && ['timer', 'music', 'photo'].includes(i.type))) { const v = i.type === 'mark' ? markObj() : i.type === 'measure' ? spanObj() : isFlat === 'field' && i.type !== 'photo' ? (i.type === 'timer' ? fieldTimer() : fieldAudio()) : i.type === 'photo' ? photoObj(i) : isFlat ? flat(i) : i.type === 'timer' ? timerObj() : musicObj(); root.add(v.g); const e = { v, s: new Spring(0, 170, 17), h: new Spring(0, 220, 22), target: null }; e.target = { obj: v.face, r: 2.6, item: i, on: () => e.s.x > .6, drag: i.type === 'measure' || i.type === 'mark' ? null : i, pinch: () => ctx.do('thing', i), wheel: (d) => { if (i.type === 'music') i.vol = clamp(i.vol + d * .05); else if (i.type === 'timer') i.dur = Math.max(5, i.dur + d * 10); blip('hover'); }, label: () => i.held || isFlat === 'field' && i.type !== 'photo' ? '' : i.type === 'mark' || i.type === 'measure' ? 'Pinch to remove' : i.type === 'photo' ? 'Pinch to put away' : i.type === 'timer' ? (left(i, ctx.t) ? 'Hold to move' : 'Pinch to clear') : (i.playing ? 'Pinch to pause' : 'Pinch to play') };
        // the miniature used when position tracking is missing and you have walked off
        const mini = new THREE.Group(), o = isFlat === 'field' ? new THREE.Group().add(line(arcPts(.55, 90, -180), INK.white, .1)) : mesh(new THREE.TorusGeometry(size(.5, 2), size(.1, 2), 10, 36), volume(i.type === 'timer' ? INK.time : i.type === 'photo' ? INK.white : INK.media, { body: .3 })), mt = text('', RULES.text, 2, { x: 'left', weight: 'num' }); mt.position.x = size(1, 2); mini.add(o, mt); dock.add(mini); e.mini = mini; e.mt = mt; f.targets.push(e.target); map.set(i.id, e); }
      let slot = 0;
      for (const [id, e] of map) {
        const i = ctx.app.items.find((q) => q.id === id), v = e.v; e.s.to = i ? 1 : 0; e.s.step(dt); if (!i) { if (e.s.x < .02) { v.g.traverse((q) => q.dispose?.()); v.g.removeFromParent(); e.mini.removeFromParent(); f.targets = f.targets.filter((t) => t !== e.target); map.delete(id); } else v.g.scale.setScalar(Math.max(.001, e.s.x)); continue; }
        if (i.type === 'mark') i.pos.copy(i.real).sub(ctx.gps).add(ctx.head.pos); i.walked = ctx.sixdof || i.type === 'mark' ? 0 : Math.hypot(ctx.eyeReal.x - i.from.x, ctx.eyeReal.z - i.from.z); const away = ctx.sixdof || isFlat === true ? 0 : smooth(i.walked, 1, 1.8); e.h.to = ctx.focus === e.target ? 1 : 0; e.h.step(dt);
        if (v.free) { v.update(ctx, i); e.target.r = 2; e.target.on = () => away < .5 && !ctx.app.measure; alpha(v.g, ctx.calm * (1 - away) * e.s.x); e.mini.visible = false; continue; }
        v.g.position.copy(i.pos); const d = Math.max(.35, i.pos.distanceTo(ctx.head.pos)), big = Math.max(1, d * .42); v.g.scale.setScalar(Math.max(.001, e.s.x) * (1 + e.h.x * .07) * Math.min(big, 3.2) * (i.held ? 1.06 : 1)); v.face.position.y = (isFlat ? 0 : i.type === 'mark' ? 0 : .085); const fk = d / 2 / Math.min(big, 3.2); v.face.scale.setScalar(fk); v.face.rotation.y = Math.atan2(ctx.head.pos.x - i.pos.x, ctx.head.pos.z - i.pos.z); v.update(ctx, i); alpha(v.g, ctx.calm * (i.held ? 1 : ctx.edgeFade(i.pos)) * (1 - away) * smooth(d, RULES.nearFade * .6, RULES.nearFade) * smooth(e.s.x, 0, .5)); e.target.r = THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(Math.atan(.13 * Math.min(big, 3.2) / d)), 1.5, 5); e.target.on = () => e.s.x > .6 && away < .5;
        place(e.mini, -ctx.lens.hx + 2 + slot * 6, -ctx.lens.hy + 1.6, 2); if (away > .01) slot++; say(e.mt, i.type === 'timer' ? (left(i, ctx.t) ? mmss(left(i, ctx.t)) : 'Done') : i.type === 'photo' ? 'Photo' : TRACKS[i.track || 0][0]); if (isFlat !== 'field') e.mini.children[0].rotation.y = ctx.t; alpha(e.mini, away * ctx.calm);
      }
    } }; return f;
  };
}
export const things = { name: 'Things', variants: {
  instruments: { label: 'Marks only', note: 'Only marks and measurements stand in the world. Timers and audio run out of sight.', create: make('field') },
  volumes: { label: 'Objects', note: 'Timers and music are small solids you set down on real surfaces. Posts sink as time runs out.', create: make(false) },
  flat: { label: 'Flat windows', note: 'The same tasks as Android panels hanging in the room.', create: make(true) },
} };
