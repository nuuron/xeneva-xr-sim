import { THREE, INK, say, light, mesh, place, smooth, wrap, alpha, Spring, blip, damp } from '../kit.js';
import { D, u, line, arc, word, num, at, ribbon, HAIR } from '../line.js';
// The Xeneva look. The street belongs to the person wearing the glasses. Three rules:
//  1. The view is empty until something happens or you ask.
//  2. One thing at a time. ctx.stage names the one thing allowed to show right now.
//  3. All words go on a single line at the bottom edge, then leave.
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`, range = (d) => `${d < 10 ? Math.max(1, Math.round(d)) : Math.round(d / 5) * 5} m`;

// ---------- the line
function voice(ctx) {
  const t = word('', .84, { y: 'bottom' }), s = new Spring(0, 150, 25); ctx.headG.add(t); let key = '', dim = 1;
  const pick = () => { // [who or what, the rest, colour, strength]
    const A = ctx.app, now = ctx.t;
    if (ctx.hazard) return ['Bike behind you', '', INK.alert, 1]; if (ctx.menu.open) return null;
    if (A.dictation) return [A.dictation.to, A.dictation.shown || 'Listening', INK.live, 1];
    if (A.call) return A.call.state === 'ringing' ? [A.call.who, 'is calling', INK.live, 1] : [A.call.who, (A.call.sharing ? 'sees your view  ' : A.call.muted ? 'muted  ' : '') + mmss(now - A.call.at), INK.live, now - A.call.at < 4 ? 1 : .5];
    const m = A.message; if (m && !m.done) return m.sent ? ['Sent', m.sent, INK.live, .8] : [m.who, m.text, INK.live, 1];
    if (A.measure) return ['', A.measure.a ? 'Pinch the other end' : 'Pinch one end', INK.white, .8];
    for (const i of A.items) if (i.type === 'timer' && !i.paused) { const L = i.dur - (now - i.t0); if (L <= 0) return ['Timer', 'done', INK.live, 1]; if (L < 10 || now - i.t0 < 3 || ctx.level > 1) return ['Timer', mmss(L), INK.live, 1]; }
    const g = A.seen && ctx.world.tags.find((q) => q.id === A.seen); if (g && g.kind !== 'translate') return [g.name, g.facts[0] || '', INK.live, 1];
    const a = A.items.find((i) => i.type === 'music'); if (a && now - (a.shown ??= now) < 3) return ['Playing', ctx.trackName(a), INK.live, 1];
    const n = ctx.nav; if (n && ctx.stage === 'nav') { const c = n.corner; if (c && c.dist < 16) return [c.turn < 0 ? 'Left' : 'Right', range(c.dist), INK.live, 1]; if (!c && n.length < 16) return [A.route.label, range(n.length), INK.live, 1]; if (now - (A.route.t ??= now) < 4 || ctx.level > 1) return [A.route.label, `${Math.max(1, Math.round(n.length / 80))} min`, INK.live, 1]; }
    return null;
  };
  return { root: t, targets: [], update(dt) {
    const A = ctx.app, m = A.message; if (m && !m.done && !m.sent && !ctx.menu.open && ctx.t - m.t > 8) m.done = true; A.items = A.items.filter((i) => !(i.type === 'timer' && ctx.t - i.t0 > i.dur + 8));
    const p = pick(); s.to = p ? 1 : 0; s.step(dt); if (p) { const str = [p[0], p[1]].filter(Boolean).join('  '), k = p[0] + p[2]; if (k !== key) { key = k; t.colorRanges = p[0] ? { 0: p[2], [p[0].length]: INK.white } : null; t.text = ''; } say(t, str); dim = damp(dim, p[3], 5, dt); }
    place(t, 0, -ctx.lens.hy + .4, D); alpha(t, smooth(s.x, .05, .9) * dim);
  } };
}
export const oneLine = { label: 'One line', note: 'Every message, call, timer and direction uses one line at the bottom edge, then leaves. Pinch while it shows to act on it.', create: voice };

// ---------- heading: only while you turn
function heading(ctx) {
  const root = new THREE.Group(), R = .34, W = 5.2, ticks = []; ctx.headG.add(root); for (let h = 0; h < 360; h += 10) { const c = h % 90 === 0, m = c ? num('NESW'[h / 90], .7, { y: 'top' }) : line([[0, 0], [0, -.3]], INK.white, HAIR); root.add(m); ticks.push({ m, h, c }); } const d = line([[-.24, .42], [.24, .42], [0, 0]], INK.live, .09, true); root.add(d); let a = 0, hold = 0;
  return { root, targets: [], update(dt) { hold = ctx.head.turn > 22 ? 1.1 : hold - dt; const on = ctx.stage === 'nav' && (ctx.level > 1 || hold > 0); a = damp(a, on ? 1 : 0, on ? 8 : 3, dt); const y = ctx.lens.hy - 1.1, f = (x) => 1 - smooth(Math.abs(x), W * .5, W); for (const t of ticks) { const x = wrap(t.h - ctx.head.heading) * R, v = f(x); t.m.visible = v > .01; if (v > .01) { place(t.m, x, y, D); t.m.userData.a = v * (t.c ? 1 : .55); } } d.visible = !!ctx.nav; const k = ctx.marks().find((q) => q.keep); if (k) place(d, Math.max(-W, Math.min(W, wrap(k.heading - ctx.head.heading) * R)), y + .15, D); alpha(root, a * ctx.calm); } };
}
export const quietHeading = { label: 'On turning', note: 'A short compass line at the top. It appears while you turn your head and goes when you stop.', create: heading };

// ---------- directions: a few marks on the pavement
function path(ctx) {
  const root = new THREE.Group(), N = 5, V = Array.from({ length: N }, () => { const m = mesh(ribbon([[-.2, -.1], [0, .1], [.2, -.1]], .055).rotateX(-Math.PI / 2), light(INK.live)); root.add(m); return m; }); ctx.ui.add(root); let a = 0;
  return { root, targets: [], update(dt) {
    const n = ctx.nav; a = damp(a, n && ctx.stage === 'nav' ? 1 : 0, 5, dt); alpha(root, a * ctx.calm); if (!n) return; const o = n.pts[0], P = n.pts.map(([x, z]) => [x - o[0] + ctx.head.pos.x, z - o[1] + ctx.head.pos.z]), y = ctx.head.pos.y - 1.62, step = 2.4, ph = step - (((n.total || n.length) - n.length) % step);
    V.forEach((m, k) => { let s = 4 + k * step + ph, i = 0; const seg = () => Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); while (i < P.length - 2 && s > seg()) { s -= seg(); i++; } const dx = P[i + 1][0] - P[i][0], dz = P[i + 1][1] - P[i][1], L = Math.hypot(dx, dz) || 1, t = s / L, far = 4 + k * step + ph; m.visible = t <= 1; m.position.set(P[i][0] + dx * t, y, P[i][1] + dz * t); m.rotation.y = Math.atan2(-dx, -dz); m.scale.set(1, 1, 1 + far * .06); m.userData.a = .85 * smooth(far, 4, 6.2) * (1 - smooth(far, 13, 18.5)); });
  } };
}
export const quietRoute = { label: 'Pavement marks', note: 'Five small marks on the pavement ahead. Words appear only near a turn.', create: path };

// ---------- seeing: nothing until you ask
function see(ctx) {
  const root = new THREE.Group(); ctx.ui.add(root); const near = (t) => t.pos.distanceTo(ctx.eyeReal), V = ctx.world.tags.map((tag) => { const g = new THREE.Group(), n = word(tag.name, tag.kind === 'translate' ? 1 : .74, { y: 'bottom' }), un = line([[-.5, 0], [.5, 0]], INK.live, .1); at(n, 0, .3); g.add(n, un); root.add(g); return { tag, g, s: new Spring(0, 200, 27) }; });
  return { root, targets: V.map((w) => ({ obj: w.g, r: 1, tag: w.tag, weak: true, on: () => ctx.stage !== 'comms' && ctx.sees(w.tag) && near(w.tag) < (w.tag.w > 1 ? 30 : 14), size: () => Math.min(3.5, Math.atan(Math.max(w.tag.w, w.tag.h) / 2 / near(w.tag)) * 57.3), pinch: () => ctx.do('ask', w.tag) })), update(dt) {
    const A = ctx.app, sc = A.scan ? ctx.t - A.scan : -1, cur = V.find((w) => w.tag.id === A.seen); if (cur) { A.seenFor = (A.seenFor || 0) + dt; if (A.seenFor > 6 || ctx.angleTo(cur.g) > 14) A.seen = null; } else A.seenFor = 0; if (sc > 4.5) A.scan = 0;
    const took = [], order = sc > .3 ? V.filter((w) => ctx.sees(w.tag) && near(w.tag) < 45).sort((a, b) => near(a.tag) - near(b.tag)) : [], show = new Set(); for (const w of order) { const p = ctx.toUI(w.tag.pos), x = ctx.azOf(p), y = ctx.elOf(p); if (show.size < 3 && Math.abs(x) < ctx.lens.hx - 4 && !took.some((q) => Math.abs(q[0] - x) < 7 && Math.abs(q[1] - y) < 1.8)) { took.push([x, y]); show.add(w); } }
    for (const w of V) { const on = ctx.stage === 'see' && (show.has(w) || (w === cur && w.tag.kind === 'translate')); w.s.to = on ? 1 : 0; w.s.step(dt); const p = ctx.toUI(w.tag.pos), d = p.distanceTo(ctx.head.pos); w.g.position.copy(p); if (w.tag.kind === 'translate') w.g.position.y -= w.tag.h / 2 + u(1.6) * d / D; w.g.quaternion.copy(ctx.head.quat); w.g.scale.setScalar(d / D); alpha(w.g, smooth(w.s.x, .05, .9) * ctx.calm); }
  } };
}
export const quietSee = { label: 'When asked', note: 'Nothing is labelled until you pinch it or scan. A scan names three things at most.', create: see };

// ---------- warning
function warn(ctx) {
  const g = new THREE.Group(), q = arc(7, 62, 118, INK.alert, .24), s = new Spring(0, 260, 28); g.add(q); ctx.headG.add(g); place(g, 0, 0, D);
  return { root: g, targets: [], update(dt) { const h = ctx.hazard; s.to = h ? 1 : 0; s.step(dt); if (h) g.rotation.z = -wrap(h.heading - ctx.head.heading) * Math.PI / 180; alpha(g, smooth(s.x, .05, .8) * (.65 + .35 * Math.sin(ctx.t * 12))); } };
}
export const quietWarn = { label: 'One arc', note: 'One red arc on the side the danger comes from. Everything else goes away.', create: warn };

// ---------- status: hidden, except that recording always shows
function status(ctx) {
  const t = num('', .66), rec = mesh(new THREE.CircleGeometry(u(.2), 20), light(INK.alert)); ctx.headG.add(t, rec); let a = 0;
  return { root: t, roots: [t, rec], targets: [], update(dt) { a = damp(a, ctx.menu.open || (ctx.level > 1 && ctx.stage === 'nav') ? 1 : 0, 6, dt); say(t, ctx.clock()); place(t, ctx.lens.hx - 1.8, ctx.lens.hy - 1, D); place(rec, -ctx.lens.hx + 1, ctx.lens.hy - 1, D); alpha(t, a * .8); alpha(rec, ctx.app.rec ? 1 : 0); } };
}
export const statusF = { name: 'Status', variants: { hidden: { label: 'With the ring', note: 'The time shows when you open the ring. A red dot always shows while recording.', create: status }, off: { label: 'Off', note: 'No status shown.', create: () => ({ targets: [], update() {} }) } } };
