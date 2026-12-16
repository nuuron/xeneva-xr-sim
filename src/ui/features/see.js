import { quietSee } from './quiet.js';
import { THREE, INK, RULES, text, say, light, mesh, size, smooth, alpha, Spring, slab, blip, rad } from '../kit.js';
const COL = { place: INK.place, time: INK.time, look: INK.white, translate: INK.white };
const D0 = 2; // label geometry is authored at 2 m, then scaled with distance so its angle stays put

function corners(color) { const g = new THREE.Group(), L = size(1, D0), T = size(.09, D0), q = []; for (const [x, y] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) { const c = new THREE.Group(); c.add(mesh(new THREE.PlaneGeometry(L, T), light(color), -x * L / 2, 0), mesh(new THREE.PlaneGeometry(T, L), light(color), 0, -y * L / 2)); g.add(c); q.push([c, x, y]); } return { g, set(w, h) { q.forEach(([c, x, y]) => c.position.set(x * w / 2, y * h / 2, 0)); } }; }

function tagView(ctx, tag, { always }) {
  const color = COL[tag.kind], g = new THREE.Group(), br = corners(color), info = new THREE.Group(), title = text(tag.name, RULES.title, D0, { x: 'left', color }), sub = text(tag.facts.join('\n'), RULES.text, D0, { x: 'left', y: 'top', lh: 1.45 }), ln = mesh(new THREE.PlaneGeometry(size(1.6, D0), size(.07, D0)), light(color)); title.position.set(size(2, D0), 0, 0); sub.position.set(size(2, D0), -size(.95, D0), 0); ln.position.x = size(.8, D0); info.add(title, sub, ln); g.add(br.g, info);
  const under = tag.kind === 'translate' ? text(tag.name, 1, 1, { color: INK.white, weight: 'bold' }) : null; if (under) { under.fontSize = tag.h * .52; g.add(under); }
  const a = new Spring(0, 160, 24), b = new Spring(0, 150, 22), v = new THREE.Vector3(); ctx.ui.add(g);
  return { g, a, b, tag, update(dt, look, open) {
    a.to = look ? 1 : 0; b.to = open ? 1 : 0; a.step(dt); b.step(dt); v.copy(tag.pos); if (!ctx.sixdof) v.sub(ctx.eyeReal).add(ctx.head.pos); g.position.copy(v); const d = v.distanceTo(ctx.head.pos), k = d / D0; g.rotation.y = under ? tag.normal : Math.atan2(ctx.head.pos.x - v.x, ctx.head.pos.z - v.z);
    br.g.scale.setScalar(k); const pad = size(1, D0) * (1 + (1 - a.x) * 1.4); br.set(Math.max(tag.w / k, size(2, D0)) + pad, Math.max(tag.h / k, size(1.4, D0)) + pad); br.g.traverse((o) => { if (o.material) o.userData.a = always ? .8 : a.x * (1 - b.x * .45); });
    if (under) { info.visible = false; under.position.set(0, -tag.h * .5 - Math.max(tag.h * .5, size(.9, d)), .06); under.fontSize = Math.max(tag.h * .5, size(RULES.title, d)); under.userData.a = Math.max(b.x, always ? 1 : 0); }
    else { info.scale.setScalar(k); const side = ctx.sideOf(v); info.position.set(Math.max(tag.w / k, size(2, D0)) / 2 + size(.6, D0), Math.min(tag.h / k / 2, size(1.6, D0)), .02); title.userData.a = sub.userData.a = ln.userData.a = always ? 1 : b.x; }
    alpha(g, ctx.calm);
  }, free() { g.traverse((o) => o.dispose?.()); g.removeFromParent(); } };
}
const usable = (ctx, t) => { const d = t.pos.distanceTo(ctx.eyeReal); return d < (t.w > 1 ? 34 : 16) && ctx.sees(t); };

function make(mode) {
  return (ctx) => {
    const views = ctx.world.tags.map((t) => tagView(ctx, t, { always: mode === 'all' })), root = new THREE.Group(); ctx.ui.add(root); let dwell = 0, cur = null;
    const targets = views.map((w) => ({ obj: w.g, r: 1, tag: w.tag, weak: true, on: () => mode !== 'all' && usable(ctx, w.tag), size: () => Math.min(6, THREE.MathUtils.radToDeg(Math.atan(Math.max(w.tag.w, w.tag.h) / 2 / w.tag.pos.distanceTo(ctx.eyeReal)))), pinch: () => { ctx.app.seen = ctx.app.seen === w.tag.id ? null : w.tag.id; blip('open'); if (ctx.app.seen && w.tag.id === 'pan') { ctx.do('timer', { tag: w.tag }); ctx.app.seen = null; } } }));
    return { root, roots: [root, ...views.map((w) => w.g)], targets, update(dt) {
      const f = ctx.focus?.tag; dwell = f && f === cur ? dwell + dt : 0; cur = f; if (mode === 'glance' && f && dwell > .9) ctx.app.seen = f.id; if (ctx.app.seen) { const w = views.find((q) => q.tag.id === ctx.app.seen); if (w && ctx.angleTo(w.g) > 17) ctx.app.seen = null; if (mode === 'glance' && !f && w && ctx.angleTo(w.g) > 8) ctx.app.seen = null; }
      for (const w of views) { const ok = usable(ctx, w.tag); if (mode === 'all') { w.update(dt, ok, ok); w.g.visible &&= ok; } else w.update(dt, ok && (f === w.tag && dwell > .18 || ctx.app.seen === w.tag.id), ok && ctx.app.seen === w.tag.id); }
    }, dispose() { views.forEach((w) => w.free()); } };
  };
}
export const see = { name: 'Seeing', variants: {
  designator: quietSee,
  ask: { label: 'Look, then pinch', note: 'Brackets mean “I can tell you about this”. Nothing is said until you pinch. Borrowed from the ping in team shooters.', create: make('ask') },
  glance: { label: 'Look and wait', note: 'Hold your look for a second and it answers. No hands, more accidents.', create: make('glance') },
  all: { label: 'Label everything', note: 'Every object talks at once. The film version of AR.', create: make('all') },
} };
