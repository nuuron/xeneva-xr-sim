import { THREE, INK, RULES, text, say, light, mesh, place, size, smooth, wrap, alpha, glyph, slab } from '../kit.js';
import { quietHeading } from './quiet.js';
import { mapTexture, MAP } from './map.js';

const D = 6, NAMES = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
const tickGeo = (w, h) => new THREE.PlaneGeometry(size(w, D), size(h, D)).translate(0, size(h, D) / 2, 0);

function scale(ctx, { every, ratio, width, el, locked }) {
  const root = new THREE.Group(), ticks = [], names = [], marks = new Map();
  for (let h = 0; h < 360; h += every) { const major = h % 45 === 0; const m = mesh(tickGeo(major ? .1 : .07, major ? .62 : .3), light(INK.white)); root.add(m); ticks.push({ m, h, major }); if (major) { const t = text(NAMES[h / 45], .74, D, { weight: 'bold', y: 'bottom' }); root.add(t); names.push({ t, h }); } }
  const caret = mesh(new THREE.CircleGeometry(size(.24, D), 3).rotateZ(-Math.PI / 2), light(INK.white)); root.add(caret);
  const fade = (x) => 1 - smooth(Math.abs(x), width * .55, width);
  return {
    root, update(dt) {
      const H = ctx.head.heading, put = (o, rel, e) => locked ? place(o, rel * ratio, e, D) : place(o, H + rel, e, D);
      root.position.copy(locked ? new THREE.Vector3() : ctx.head.pos);
      const pass = (o, h, k, e, a = 1) => { const rel = wrap(h - H), v = fade(rel * ratio) * a; o.visible = v > .01; if (o.visible) { put(o, rel, e); o.material.opacity = v * k; } };
      for (const t of ticks) pass(t.m, t.h, t.major ? .95 : .5, el); for (const n of names) { pass(n.t, n.h, .95, el + .72); }
      caret.visible = locked; if (locked) place(caret, 0, el - .4, D);
      const seen = new Set();
      for (const k of ctx.marks()) {
        seen.add(k.id); let e = marks.get(k.id); if (!e) { e = { g: new THREE.Group(), t: text('', RULES.textMin + .06, D, { color: k.color, y: 'top' }) }; const d = mesh(new THREE.SphereGeometry(size(.34, D) / 1, 18, 12), light(k.color)); d.scale.set(.62, .62, .1); e.d = d; e.g.add(d); root.add(e.g, e.t); marks.set(k.id, e); }
        let rel = wrap(k.heading - H); const lim = width * .93 / ratio, off = Math.abs(rel) > lim; if (off && (k.keep || locked)) rel = Math.sign(rel) * lim; const show = !off || k.keep || locked;
        e.g.visible = show; if (show) { put(e.g, rel, el - .05); } e.g.scale.setScalar(off ? .7 : 1); const close = Math.abs(rel * ratio) < 4.5 && !off; e.t.visible = show && close; if (e.t.visible) { say(e.t, `${k.label}  ${k.dist < 1000 ? Math.round(k.dist / 5) * 5 + ' m' : ''}`); put(e.t, rel, el - .62); }
      }
      for (const [id, e] of marks) if (!seen.has(id)) { e.g.removeFromParent(); e.t.removeFromParent(); e.t.dispose(); marks.delete(id); }
    },
  };
}

export const heading = {
  name: 'Heading', variants: {
    tape: quietHeading,
    skyline: {
      label: 'Skyline', note: 'Compass points hang in the real directions, just above eye level. Look up a touch to read it; look down and it is gone.',
      create(ctx) { const s = scale(ctx, { every: 5, ratio: 1, width: ctx.lens.hx - .6, el: 6.3, locked: false }); ctx.ui.add(s.root); let a = 0; return { root: s.root, targets: [], update(dt) { s.update(dt); const want = Math.max(smooth(ctx.head.turn, 12, 40), smooth(ctx.head.pitch, 1.5, 5), ctx.app.route ? .75 : .34) * ctx.calm * ctx.quiet; a += (want - a) * Math.min(1, dt * 3.5); alphaTop(s.root, a); } }; },
    },
    strip: {
      label: 'Top strip', note: 'The shooter compass: one line across the top, 100° squeezed into the display. Always there.',
      create(ctx) { const s = scale(ctx, { every: 15, ratio: .25, width: 12.5, el: 6.6, locked: true }); ctx.headG.add(s.root); return { root: s.root, targets: [], update(dt) { s.update(dt); alphaTop(s.root, ctx.calm * (ctx.menu.open ? ctx.quiet : 1)); } }; },
    },
    minimap: {
      label: 'Corner minimap', note: 'Game minimap. Good for picking a route, but it sits on the view all the time and pulls the eyes down.',
      create(ctx) {
        const g = new THREE.Group(), R = size(6.4, 2) / 2, map = mapTexture(), m = mesh(new THREE.CircleGeometry(R, 48), new THREE.MeshBasicMaterial({ map, transparent: true, toneMapped: false, fog: false })); g.add(m, mesh(new THREE.RingGeometry(R * .97, R, 64), light('#fff', .8), 0, 0, .002)); const me = mesh(new THREE.CircleGeometry(R * .09, 3).rotateZ(Math.PI / 2), light(INK.place), 0, 0, .004); g.add(me);
        const line = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(36), 3)), new THREE.LineBasicMaterial({ color: INK.place, transparent: true })); line.frustumCulled = false; g.add(line); ctx.headG.add(g);
        const span = 70; map.center.set(.5, .5); map.repeat.set(span / MAP, span / MAP);
        return { root: g, targets: [], update() { place(g, -ctx.lens.hx + 4.2, -ctx.lens.hy + 4, 2); const p = ctx.gps, h = THREE.MathUtils.degToRad(ctx.head.heading); map.rotation = -h; map.offset.set(p.x / MAP, -p.z / MAP); const a = line.geometry.attributes.position; line.visible = !!ctx.nav; if (ctx.nav) { const P = ctx.nav.pts.slice(0, 12); P.forEach(([x, z], i) => { const dx = (x - p.x) / span * 2 * R, dz = (z - p.z) / span * 2 * R; let X = dx * Math.cos(h) + dz * Math.sin(h), Y = -(-dx * Math.sin(h) + dz * Math.cos(h)); const L = Math.hypot(X, Y); if (L > R) { X *= R / L; Y *= R / L; } a.setXYZ(i, X, Y, .003); }); line.geometry.setDrawRange(0, P.length); a.needsUpdate = true; } alpha(g, ctx.calm); } };
      },
    },
    off: { label: 'Off', note: 'No heading shown.', create: () => ({ targets: [], update() {} }) },
  },
};
// scale elements already set their own opacity each frame, so multiply on top of it
function alphaTop(root, a) { root.traverse((o) => { if (o.material?.opacity !== undefined && o.visible) { if (o.userData.lit) o.material.opacity = a; else if (o.parent === root) o.material.opacity = Math.min(o.material.opacity, 1) * a; else { o.material.opacity = a; } } }); }
