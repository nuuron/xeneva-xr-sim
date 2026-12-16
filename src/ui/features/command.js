import { THREE, INK, say, place, smooth, alpha, Spring, blip } from '../kit.js';
import { D, arc, icon, word, at, tint } from '../line.js';

// The command ring. Opened on nothing it holds the six verbs of the system. Opened while looking at
// something it holds what you can do to THAT. Second rings hold the choices, so nothing is ever a list.
export function mainItems(ctx) {
  const m = ctx.app.items.find((i) => i.type === 'music'), go = (label, icon, x, z) => ({ label, icon, run: () => ctx.do('goto', { x, z, label }) });
  return [
    { label: 'Navigate', icon: 'nav', sub: () => [go('Museum', 'museum', 36, -38.4), go('Café Tilia', 'cup', 6.6, -7), go('Bus 24', 'bus', -5.8, -10.5), go('Home', 'home', 8, 15.1)] },
    { label: 'Scan', icon: 'scan', run: () => ctx.do('scan') },
    { label: 'Camera', icon: 'camera', sub: () => [{ label: 'Photo', icon: 'camera', run: () => ctx.do('photo') }, { label: ctx.app.zoom ? 'Zoom off' : 'Zoom', icon: 'zoom', run: () => ctx.do('zoom') }, { label: ctx.app.rec ? 'Stop' : 'Record', icon: 'record', run: () => ctx.do('record') }, { label: 'Measure', icon: 'measure', run: () => ctx.do('measure') }] },
    { label: 'Timer', icon: 'timer', sub: () => [1, 3, 10, 25].map((n) => ({ label: `${n} min`, icon: 'timer', run: () => ctx.do('timer', { dur: n * 60 }) })) },
    { label: 'Audio', icon: 'media', sub: () => m ? [{ label: 'Louder', icon: 'up', stay: true, run: () => { m.vol = Math.min(1, m.vol + .1); } }, { label: 'Next', icon: 'next', run: () => ctx.do('next', m) }, { label: 'Quieter', icon: 'down', stay: true, run: () => { m.vol = Math.max(0, m.vol - .1); } }, { label: 'Close', icon: 'end', run: () => ctx.do('music') }] : [{ label: 'Play', icon: 'play', run: () => ctx.do('music') }, { label: 'Next', icon: 'next', run: () => ctx.do('music', { skip: 1 }) }] },
    { label: 'Comms', icon: 'comms', sub: () => ctx.app.call ? [{ label: ctx.app.call.muted ? 'Unmute' : 'Mute', icon: 'media', run: () => ctx.do('mute') }, { label: 'End call', icon: 'end', run: () => ctx.do('hangup') }] : [{ label: 'Call Riya', icon: 'call', run: () => ctx.do('dial', 'Riya') }, { label: 'Message Riya', icon: 'comms', run: () => ctx.do('dictate', 'Riya') }, { label: 'Message Dev', icon: 'comms', run: () => ctx.do('dictate', 'Dev') }, { label: 'Call Dev', icon: 'call', run: () => ctx.do('dial', 'Dev') }] },
  ];
}
// What the line at the bottom is about: a message or a call.
export function lineItems(ctx) {
  const c = ctx.app.call, w = ctx.app.message?.who;
  return c ? [{ label: c.muted ? 'Unmute' : 'Mute', icon: 'media', run: () => ctx.do('mute') }, { label: c.sharing ? 'Stop view' : 'Share view', icon: 'camera', run: () => ctx.do('shareview') }, { label: 'End', icon: 'end', run: () => ctx.do('hangup') }]
    : [{ label: 'Reply', icon: 'comms', run: () => ctx.do('dictate', w) }, { label: 'Call', icon: 'call', run: () => ctx.do('dial', w) }, { label: 'Later', icon: 'timer', run: () => ctx.do('later') }];
}
export function subjectItems(ctx, s) {
  return [
    { label: 'Go here', icon: 'nav', run: () => ctx.do('goto', { x: s.point.x, z: s.point.z, label: s.tag?.name || 'Mark' }) },
    { label: s.tag ? 'Ask' : 'Range', icon: s.tag ? 'ask' : 'zoom', run: () => s.tag ? ctx.do('ask', s.tag) : ctx.do('zoom', true) },
    { label: 'Measure', icon: 'measure', run: () => ctx.do('measure', s.point) },
    { label: 'Mark', icon: 'mark', run: () => ctx.do('mark', s) },
    { label: 'Send to Riya', icon: 'comms', run: () => ctx.do('share', s) },
    { label: 'Photo', icon: 'camera', run: () => ctx.do('photo') },
  ];
}

const OY = -2.4, R0 = 2.5; // sits below the middle so you can still see where you are going
function create(ctx) {
  const g = new THREE.Group(); ctx.headG.add(g); place(g, 0, OY, D); const s = new Spring(0, 320, 30), title = word('', .8, { weight: 'medium' }); g.add(title); let shown = null, parts = [], body = null;
  const over = () => { const x = ctx.cursor.x, y = ctx.cursor.y - (ctx.cursor.abs ? OY : 0), N = ctx.menu.items?.length; if (!N || Math.hypot(x, y) < 1.2) return -1; const a = Math.atan2(y, x) * 180 / Math.PI; return Math.round(((90 - a + 720) % 360) / (360 / N)) % N; };
  const build = (items) => { if (body) { body.traverse((o) => o.geometry?.dispose()); body.removeFromParent(); } body = new THREE.Group(); g.add(body); const N = items.length; parts = items.map((it, i) => { const c = 90 - i * 360 / N, h = 180 / N - 5, q = c * Math.PI / 180, on = arc(R0, c - h, c + h, INK.live, .16), ic = icon(it.icon, .5, INK.white, .09); at(ic, Math.cos(q) * 3.7, Math.sin(q) * 3.7); body.add(on, ic); return { on, ic, k: new Spring(0, 380, 32) }; }); };
  return { root: g, targets: [], mode: 'command', aim() { ctx.menu.sel = over(); }, update(dt) {
    const M = ctx.menu; s.to = M.open ? 1 : 0; s.step(dt); if (M.open && M.items && shown !== M.items) { shown = M.items; build(shown); } const b = over(); if (M.open && M.sel !== b) { M.sel = b; if (b >= 0) blip('hover'); }
    if (M.open) say(title, M.items[b]?.label || M.title || M.subject?.tag?.name || ''); parts.forEach((p, i) => { p.k.to = M.open && i === b ? 1 : 0; const k = p.k.step(dt); p.on.userData.a = k; tint(p.ic, k > .5 ? INK.live : INK.white); p.ic.traverse((o) => { o.userData.a = b < 0 || i === b ? 1 : .55; }); }); g.scale.setScalar(.92 + .08 * s.x); alpha(g, smooth(s.x, .05, .8));
  } };
}
export const command = { label: 'Command ring', note: 'Hold a pinch to open. Small, below the middle, and only the choice you are on is named.', create };
