import { command } from './command.js';
import { THREE, INK, RULES, text, say, light, mesh, place, size, smooth, alpha, glyph, Spring, slab, rad, blip } from '../kit.js';

// Four things, not a grid of apps. Four is the default the marking-menu research supports; eight is the ceiling.
export const ITEMS = [{ id: 'people', label: 'Call Dev', color: INK.people }, { id: 'place', label: 'Museum', color: INK.place }, { id: 'time', label: 'Timer', color: INK.time }, { id: 'media', label: 'Music', color: INK.media }];

function palm(ctx) {
  const D = RULES.dist, g = new THREE.Group(); ctx.headG.add(g); const s = new Spring(0, 210, 22), X = [-9.6, -3.2, 3.2, 9.6];
  const it = ITEMS.map((i, n) => { const o = new THREE.Group(), q = glyph(i.id, i.color), t = text(i.label, RULES.text, D, { color: i.color, y: 'top' }); q.scale.setScalar(size(2.9, D) / 2); t.position.y = -size(2.1, D); o.add(q, t); g.add(o); return { ...i, o, q, t, k: new Spring(0, 260, 22), d: new Spring(0, 150 - n * 14, 17) }; });
  const clock = text('', RULES.title, D, { weight: 'num' }), sub = text('', RULES.textMin, D, { color: INK.dim }); g.add(clock, sub);
  return { root: g, targets: [], mode: 'palm', update(dt) { const on = ctx.menu.open; s.to = on ? 1 : 0; s.step(dt); let best = 0; it.forEach((i, n) => { if (Math.abs(X[n] - ctx.cursor.x) < Math.abs(X[best] - ctx.cursor.x)) best = n; }); if (on && best !== ctx.menu.sel) { ctx.menu.sel = best; blip('hover'); }
    it.forEach((i, n) => { i.d.to = on ? 1 : 0; i.d.step(dt); i.k.to = on && n === best ? 1 : 0; const k = i.k.step(dt), arc = -(X[n] ** 2) * .014; place(i.o, X[n] * (.35 + .65 * i.d.x), -2 + arc - (1 - i.d.x) * 9 + k * .8, D); i.o.scale.setScalar((.35 + .65 * i.d.x) * (1 + k * .26)); i.q.rotation.y = ctx.t * .5 * k + Math.sin(ctx.t * .9 + n) * .28; i.q.traverse((m) => { if (m.material?.uniforms) m.material.uniforms.boost.value = k * .5; }); i.t.userData.a = smooth(k, .2, .9); });
    say(clock, ctx.clock()); say(sub, 'Battery 64%'); place(clock, 0, 4.6, D); place(sub, 0, 3.3, D); alpha(g, smooth(s.x, .05, .8)); } };
}
function ring(ctx) {
  const D = RULES.dist, g = new THREE.Group(); ctx.headG.add(g); place(g, 0, 0, D); const s = new Spring(0, 300, 25), dirs = [[0, 1], [1, 0], [0, -1], [-1, 0]], R = 4.7;
  const it = ITEMS.map((i, n) => { const o = new THREE.Group(), q = glyph(i.id, i.color), t = text(i.label, RULES.text, D, { color: i.color, x: n === 1 ? 'left' : n === 3 ? 'right' : 'center', y: n === 0 ? 'bottom' : n === 2 ? 'top' : 'middle' }); t.position.set(dirs[n][0] * size(1.9, D), dirs[n][1] * size(1.5, D), 0); q.scale.setScalar(size(2, D) / 2); o.add(q, t); g.add(o); return { o, q, t, k: new Spring(0, 320, 24) }; });
  const dot = mesh(new THREE.SphereGeometry(size(.3, D), 18, 12), light(INK.white)), stem = mesh(new THREE.PlaneGeometry(1, size(.1, D)).translate(.5, 0, 0), light(INK.white, .8)); g.add(dot, stem);
  return { root: g, targets: [], mode: 'ring', update(dt) { const on = ctx.menu.open, c = ctx.cursor, L = Math.hypot(c.x, c.y); s.to = on ? 1 : 0; s.step(dt); let b = -1; if (L > 1.7) b = Math.abs(c.x) > Math.abs(c.y) ? (c.x > 0 ? 1 : 3) : (c.y > 0 ? 0 : 2); if (on && ctx.menu.sel !== b) { ctx.menu.sel = b; if (b >= 0) blip('hover'); } it.forEach((i, n) => { i.k.to = on && n === b ? 1 : 0; const k = i.k.step(dt), r = size(R * s.x + k * .7, D); i.o.position.set(dirs[n][0] * r * 1.25, dirs[n][1] * r * .93, k * .05); i.o.scale.setScalar(s.x * (1 + k * .3)); i.q.rotation.y = Math.sin(ctx.t + n) * .3; i.t.userData.a = b < 0 ? .75 : n === b ? 1 : .25; }); const q = Math.min(L, R - 1.2) / (L || 1); dot.position.set(size(c.x * q, D), size(c.y * q, D), .01); stem.scale.x = Math.max(.001, dot.position.length()); stem.rotation.z = Math.atan2(c.y, c.x); alpha(g, smooth(s.x, .05, .7)); } };
}
function grid(ctx) {
  const D = RULES.dist, g = slab(25, 15, D, 'Apps'), N = ['Phone', 'Maps', 'Clock', 'Music', 'Mail', 'Photos', 'Settings', 'Files', 'Browser', 'Notes', 'Camera', 'Store'], C = ['#5dc27d', '#5a9be0', '#e0b050', '#c070d8', '#e0675a', '#68c9c4', '#b8bcc0', '#7f8fe0', '#e08a4a', '#e6d060', '#9aa0a5', '#54b0b8'];
  const it = N.map((n, i) => { const o = new THREE.Group(), x = -9 + (i % 4) * 6, y = 2.9 - Math.floor(i / 4) * 4.1; o.add(mesh(new THREE.CircleGeometry(size(1.15, D), 32), new THREE.MeshBasicMaterial({ color: C[i], transparent: true, toneMapped: false, fog: false }))); const t = text(n, .55, D, { color: '#fff' }); t.position.set(0, -size(1.65, D), .004); o.add(t); o.position.set(size(x, D), size(y, D), .01); g.add(o); return { o, x, y, k: new Spring(0, 300, 26) }; });
  const cur = mesh(new THREE.RingGeometry(size(.22, D), size(.34, D), 24), light('#fff'), 0, 0, .02); g.add(cur); ctx.headG.add(g); const s = new Spring(0, 160, 24); place(g, 0, 0, D);
  return { root: g, targets: [], mode: 'grid', update(dt) { const on = ctx.menu.open; s.to = on ? 1 : 0; s.step(dt); let b = 0, bd = 99; it.forEach((i, n) => { const d = Math.hypot(i.x - ctx.cursor.x, i.y - ctx.cursor.y); if (d < bd) { bd = d; b = n; } }); if (on) ctx.menu.sel = bd < 3 ? b : -1; it.forEach((i, n) => { i.k.to = n === ctx.menu.sel ? 1 : 0; i.o.scale.setScalar(1 + i.k.step(dt) * .18); }); cur.position.set(size(ctx.cursor.x, D), size(ctx.cursor.y, D), .02); g.scale.setScalar(.9 + s.x * .1); alpha(g, smooth(s.x, .1, .9)); } };
}
export const menu = { name: 'Menu', variants: {
  command,
  palm: { label: 'Palm', note: 'Turn your palm up and four objects rise over it. Drop the hand and they are gone.', create: palm },
  ring: { label: 'Pinch ring', note: 'Pinch, flick, let go. Four directions, so after a week you stop looking at it.', create: ring },
  grid: { label: 'App grid', note: 'The phone home screen in the air. Twelve small targets and nothing visible behind it.', create: grid },
} };
