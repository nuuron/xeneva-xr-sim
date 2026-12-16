import { quietWarn } from './quiet.js';
import { THREE, INK, RULES, text, say, light, mesh, place, size, smooth, wrap, alpha, Spring, slab } from '../kit.js';
const arcGeo = (R, t, span) => { const g = new THREE.RingGeometry(R, R + t, 48, 1, Math.PI / 2 - span / 2, span); return g; };
function arc(ctx) {
  const D = RULES.dist, g = new THREE.Group(); ctx.headG.add(g); place(g, 0, 0, D); const bars = [0, 1, 2].map((i) => { const m = mesh(arcGeo(size(7 + i * .62, D), size(.34, D), .95 - i * .16), light(INK.warn)); g.add(m); return m; }), t = text('', RULES.text, D, { color: INK.warn, weight: 'bold' }); ctx.headG.add(t); const s = new Spring(0, 200, 24);
  return { root: g, roots: [g, t], targets: [], update(dt) { const h = ctx.hazard; s.to = h ? 1 : 0; s.step(dt); if (h) { const a = wrap(h.heading - ctx.head.heading); g.rotation.z = -THREE.MathUtils.degToRad(a); const near = 1 - smooth(h.dist, 4, 22); bars.forEach((b, i) => { b.userData.a = i === 0 ? 1 : smooth(near, .22 * i, .3 * i + .2); b.scale.setScalar(1 + Math.sin(ctx.t * 12) * .012 * near); }); say(t, `Bike  ${Math.round(h.dist)} m`); const r = THREE.MathUtils.degToRad(a); place(t, Math.sin(r) * 5.3 * 1.25, Math.cos(r) * 5.3, D); } alpha(g, smooth(s.x, .05, .8)); alpha(t, smooth(s.x, .05, .8)); } };
}
function centre(ctx) {
  const D = RULES.dist, g = slab(19, 7.5, D, 'Safety alert'), t = text('', 1.15, D, { color: '#fff', weight: 'bold' }), b = text('Check your surroundings', .7, D, { color: '#fff' }); t.position.set(0, size(.2, D), .01); b.position.set(0, -size(1.7, D), .01); g.add(t, b); ctx.headG.add(g); place(g, 0, 0, D); const s = new Spring(0, 200, 24);
  return { root: g, targets: [], update(dt) { s.to = ctx.hazard ? 1 : 0; s.step(dt); if (ctx.hazard) say(t, `Bicycle approaching  ${Math.round(ctx.hazard.dist)} m`); alpha(g, smooth(s.x, .05, .8)); } };
}
export const warn = { name: 'Warnings', variants: {
  threat: quietWarn,
  arc: { label: 'Direction arc', note: 'The damage indicator from shooters: it points at what is coming and thickens as it closes. Everything else steps aside.', create: arc },
  centre: { label: 'Centre alert', note: 'Tells you there is danger by covering the place you need to look.', create: centre },
} };
