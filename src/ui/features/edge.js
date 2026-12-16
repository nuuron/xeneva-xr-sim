import { line, num } from '../line.js';
import { THREE, INK, RULES, text, say, light, mesh, place, size, smooth, alpha, volume, deg } from '../kit.js';

// What happens when an object leaves a display this small. Most systems let the glass cut it in half.
const COL = { timer: INK.time, music: INK.media, photo: INK.white, mark: INK.live, measure: INK.live };
const NAME = { timer: 'Timer', music: 'Audio', photo: 'Photo', mark: 'Mark' };
const angles = (ctx, pos) => { const v = pos.clone().sub(ctx.head.pos).applyQuaternion(ctx.head.quat.clone().invert()); return [deg(Math.atan2(v.x, -v.z)), deg(Math.atan2(v.y, Math.hypot(v.x, v.z)))]; };

function marks(mode) {
  return (ctx) => {
    const D = RULES.dist, root = new THREE.Group(); ctx.headG.add(root); const pool = Array.from({ length: 3 }, () => { const g = new THREE.Group(), o = mesh(new THREE.SphereGeometry(size(.42, D), 20, 14), volume(INK.white, { body: .35 })), tri = mesh(new THREE.CircleGeometry(size(.42, D), 3), light(INK.white)), t = text('', RULES.textMin + .04, D, { weight: 'num' }); g.add(o, tri, t); root.add(g); return { g, o, tri, t, a: 0 }; });
    if (mode === 'fold') ctx.edgeFade = (p) => { const [x, y] = angles(ctx, p); return smooth(Math.min(ctx.lens.hx - Math.abs(x), ctx.lens.hy - Math.abs(y)), -.2, 2.4); };
    return { root, targets: [], update(dt) {
      const L = ctx.lens, list = ctx.app.items.filter((i) => i.type !== 'measure' && (ctx.sixdof || !(i.walked > 1.3))).map((i) => { const [x, y] = angles(ctx, i.pos); return { i, x, y, out: Math.max(Math.abs(x) - L.hx, Math.abs(y) - L.hy) }; }).filter((q) => q.out > (mode === 'fold' ? -1.4 : 0)).sort((a, b) => a.out - b.out).slice(0, mode === 'fold' ? 2 : 3);
      pool.forEach((p, n) => {
        const q = list[n], want = q ? 1 : 0; p.a += (want - p.a) * Math.min(1, dt * 9); if (q) {
          const k = Math.min((L.hx - 1.5) / Math.max(.01, Math.abs(q.x)), (L.hy - 1.4) / Math.max(.01, Math.abs(q.y)), 1), x = q.x * k, y = q.y * k, dir = Math.atan2(q.y, q.x), col = COL[q.i.type]; place(p.g, x, y, D); p.o.material.uniforms.c.value.set(col); p.tri.material.color.set(col); p.t.material.color.set(col);
          p.tri.position.set(Math.cos(dir) * size(.85, D), Math.sin(dir) * size(.85, D), 0); p.tri.rotation.z = dir; const left = q.i.type === 'timer' ? Math.max(0, q.i.dur - (ctx.t - q.i.t0)) : null, show = mode === 'arrow' || (left !== null && left < 60); p.t.visible = show; if (show) say(p.t, left !== null ? `${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, '0')}` : `${Math.round(q.i.pos.distanceTo(ctx.head.pos))} m`); p.t.position.set(-Math.sign(q.x || 1) * size(2, D), 0, 0); p.o.rotation.y = ctx.t;
        } alpha(p.g, p.a * ctx.calm * (mode === 'fold' ? ctx.quiet * .9 : 1));
      });
    }, dispose() { ctx.edgeFade = () => 1; } };
  };
}
function carets(ctx) { // hairline caret with a name, only for things that have left the glass
  const root = new THREE.Group(); ctx.headG.add(root); ctx.edgeFade = (p) => { const [x, y] = angles(ctx, p); return smooth(Math.min(ctx.lens.hx - Math.abs(x), ctx.lens.hy - Math.abs(y)), -.2, 2.4); }; const pool = [0, 1, 2].map(() => { const g = new THREE.Group(), c = line([[-.3, .5], [.12, 0], [-.3, -.5]], INK.white, .12), t = num('', .64); g.add(c, t); root.add(g); return { g, c, t, a: 0 }; });
  return { root, targets: [], update(dt) { const L = ctx.lens, list = ctx.app.items.filter((i) => i.type !== 'measure' && (ctx.sixdof || !(i.walked > 1.3))).map((i) => { const [x, y] = angles(ctx, i.pos); return { i, x, y, out: Math.max(Math.abs(x) - L.hx, Math.abs(y) - L.hy) }; }).filter((q) => q.out > -1.2).sort((a, b) => a.out - b.out).slice(0, 3); const used = []; pool.forEach((p, n) => { const q = list[n]; p.a += ((q ? 1 : 0) - p.a) * Math.min(1, dt * 9); if (q) { const k = Math.min((L.hx - 1) / Math.max(.01, Math.abs(q.x)), (L.hy - 2.6) / Math.max(.01, Math.abs(q.y)), 1), x = q.x * k; let y = q.y * k; while (used.some((v) => Math.sign(v[0]) === Math.sign(x) && Math.abs(v[1] - y) < 1.1)) y -= 1.15; used.push([x, y]); const dir = Math.atan2(q.y, q.x), s = Math.sign(q.x) || 1; place(p.g, x, y, RULES.dist); p.c.rotation.z = Math.abs(q.x) > L.hx ? (s > 0 ? 0 : Math.PI) : dir; const left = q.i.type === 'timer' ? Math.max(0, q.i.dur - (ctx.t - q.i.t0)) : null; say(p.t, left !== null ? `${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, '0')}` : q.i.label || NAME[q.i.type]); p.t.anchorX = s > 0 ? 'right' : 'left'; p.t.position.x = -s * size(.65, RULES.dist); } alpha(p.g, p.a * ctx.calm * ctx.quiet * (ctx.level > 1 ? 1 : 0)); }); }, dispose() { ctx.edgeFade = () => 1; } };
}
export const edge = { name: 'Edges', variants: {
  caret: { label: 'Named caret', note: 'What has left the glass keeps a thin caret and a name on the side it went.', create: carets },
  fold: { label: 'Fold to a bead', note: 'An object shrinks into a small bead as it reaches the edge, pointing to where it still is. Nothing is ever cut in half.', create: marks('fold') },
  arrow: { label: 'Arrows', note: 'Off-screen arrows with a distance, the way shooters track objectives.', create: marks('arrow') },
  cut: { label: 'Cut off', note: 'Objects are sliced by the edge of the glass and then forgotten. What most glasses do today.', create: () => ({ targets: [], update() {} }) },
} };
