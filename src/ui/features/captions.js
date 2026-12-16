import { THREE, INK, RULES, text, say, light, mesh, place, size, smooth, alpha, Spring, slab, deg } from '../kit.js';

// Translated speech. ctx.app.speech = { who, from, lines, t }. Words arrive at speaking pace.
const PACE = 3.1, HOLD = 1.5;
export function spoken(s, t) { let at = t - s.t; for (const l of s.lines) { const n = l.split(' '), d = n.length / PACE + HOLD; if (at < d) return n.slice(0, Math.max(1, Math.ceil(at * PACE))).join(' '); at -= d; } return null; }
const run = (ctx) => { const s = ctx.app.speech; if (!s) return null; const w = spoken(s, ctx.t); if (w === null) ctx.app.speech = null; return w; };

function person(ctx) {
  const D = RULES.dist, g = new THREE.Group(), t = text('', RULES.text + .08, D, { max: 13, y: 'top', align: 'center' }), from = text('', RULES.textMin, D, { color: INK.people, y: 'bottom' }), waves = [0, 1, 2].map(() => { const m = mesh(new THREE.RingGeometry(size(1, D), size(1.07, D), 40, 1, -.5, 1), light(INK.people)); g.add(m); return m; }); g.add(t, from); ctx.ui.add(g); const s = new Spring(0, 130, 20), q = new THREE.Vector3(); let side = 1;
  return { root: g, targets: [], update(dt) {
    const w = run(ctx), sp = ctx.world.speaker; s.to = w ? 1 : 0; s.step(dt); if (w) { say(t, w); say(from, ctx.oneLine ? '' : `From ${ctx.app.speech.from}`); }
    // below the chin, held inside the glass when the speaker is partly out of view
    q.copy(sp).sub(ctx.eyeReal).applyQuaternion(ctx.head.quat.clone().invert()); const d = q.length(), x = deg(Math.atan2(q.x, -q.z)), y = deg(Math.atan2(q.y, Math.hypot(q.x, q.z))), L = ctx.lens, r = deg(Math.atan(.17 / d)), cx = THREE.MathUtils.clamp(x, -L.hx + 7.4, L.hx - 7.4), cy = THREE.MathUtils.clamp(y - r - 1.6, -L.hy + 3, L.hy - 2.4), h = new THREE.Group(); place(h, cx, cy, D); g.position.copy(h.position).applyQuaternion(ctx.head.quat).add(ctx.head.pos); g.quaternion.copy(ctx.head.quat).multiply(h.quaternion);
    t.position.y = -size(.1, D); from.position.y = size(.3, D); side = x > cx + .5 ? 1 : x < cx - .5 ? -1 : side; waves.forEach((m, i) => { const k = (ctx.t * 1.2 + i / 3) % 1; m.position.set(side * size(7, D) * .86, -size(.5, D), 0); m.rotation.z = side > 0 ? 0 : Math.PI; m.scale.setScalar(.5 + k * .7); m.userData.a = (1 - k) * .8 * (Math.abs(x) > L.hx ? 1 : 0); });
    alpha(g, smooth(s.x, .05, .8) * ctx.calm);
  } };
}
function subtitle(ctx) { const D = RULES.dist, t = text('', RULES.text + .08, D, { max: 26, align: 'center', y: 'bottom' }); ctx.headG.add(t); const s = new Spring(0, 130, 20); return { root: t, targets: [], update(dt) { const w = run(ctx); s.to = w ? 1 : 0; s.step(dt); if (w) say(t, w); place(t, 0, -ctx.lens.hy + 1.1, D); alpha(t, smooth(s.x, .05, .8) * ctx.calm); } }; }
function windowed(ctx) { const D = RULES.dist, g = slab(22, 8, D, 'Translate'), t = text('', RULES.text, D, { max: 20, x: 'left', y: 'top', color: '#fff' }); t.position.set(-size(10, D), size(1.4, D), .01); g.add(t); ctx.headG.add(g); const s = new Spring(0, 130, 20); return { root: g, targets: [], update(dt) { const w = run(ctx); s.to = w ? 1 : 0; s.step(dt); if (w) say(t, w); place(g, 0, -4.2, D); alpha(g, smooth(s.x, .05, .8) * ctx.calm); } }; }
export const captions = { name: 'Captions', variants: {
  person: { label: 'By the speaker', note: 'Words sit under the face of whoever is talking, so you keep looking at them. Ripples point to a speaker you cannot see.', create: person },
  subtitle: { label: 'Subtitles', note: 'Bottom of the display, like a film. Your eyes leave the person to read.', create: subtitle },
  window: { label: 'Translate window', note: 'A translation app open between you and the person.', create: windowed },
} };
