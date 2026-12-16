import { oneLine } from './quiet.js';
import { THREE, INK, RULES, text, say, light, mesh, place, size, smooth, alpha, glyph, bust, slab, outlineGeo, Spring, blip, wrap } from '../kit.js';

const REPLIES = ['On my way', '5 minutes'];
function pill(label, color, dist) { const g = new THREE.Group(), t = text(label, RULES.text, dist, { color }), w = size(label.length * .42 + 1.9, dist), h = size(2.1, dist); const o = mesh(outlineGeo(w, h, h / 2, size(.07, dist)), light(color, .75)); g.add(o, t); g.userData = { o, t, w, h, k: new Spring(0, 300, 26) }; return g; }
const hover = (p, on, dt) => { p.userData.k.to = on ? 1 : 0; const k = p.userData.k.step(dt); p.scale.setScalar(1 + k * .09); p.position.z = p.userData.z0 + k * size(.5, RULES.dist); p.userData.o.userData.a = .55 + k * .9; };

// ---- native: a bead at the edge of sight that opens when you look at it
function bead(ctx) {
  const D = RULES.dist, g = new THREE.Group(), AZ = () => ctx.lens.hx - 3.2, EL = -2.2; ctx.bodyG.add(g);
  const orb = new THREE.Group(), ic = glyph('people', INK.people); ic.scale.setScalar(size(1.5, D) / 2); const halo = mesh(new THREE.RingGeometry(size(1.18, D), size(1.26, D), 64), light(INK.people, .9)); orb.add(ic, halo); g.add(orb);
  const open = new THREE.Group(), name = text('', RULES.textMin + .08, D, { color: INK.people, x: 'right' }), body = text('', RULES.text + .08, D, { x: 'right', y: 'top', max: 12, align: 'right' }); name.position.set(-size(2, D), size(.75, D), 0); body.position.set(-size(2, D), size(.1, D), 0); open.add(name, body); g.add(open);
  const pills = REPLIES.map((r, i) => { const p = pill(r, INK.white, D); p.position.set(-size(i ? 11 : 4.6, D), -size(4, D), 0); p.userData.z0 = 0; open.add(p); return p; });
  const call = new THREE.Group(), face = bust(INK.people); face.scale.setScalar(.15); call.add(face); const cn = text('', RULES.textMin + .06, D, { color: INK.people, y: 'top' }), ct = text('', RULES.textMin + .02, D, { weight: 'num', y: 'top' }); call.add(cn, ct); ctx.bodyG.add(call);
  const slide = new Spring(0, 60, 13), opened = new Spring(0, 130, 20), live = new Spring(0, 70, 14); let look = 0, away = 0, shown = null;
  const M = () => ctx.app.message, ringing = () => ctx.app.call?.state === 'ringing';
  const targets = [
    { obj: orb, r: 1.6, on: () => slide.x > .8 && opened.x < .5, pinch: () => ringing() ? ctx.do('answer') : (M().open = true, blip('open')), label: () => ringing() ? 'Pinch to answer' : '' },
    ...pills.map((p, i) => ({ obj: p, r: 1.5, on: () => opened.x > .7 && !ctx.app.call, pinch: () => ctx.do('reply', REPLIES[i]), el: p })),
    { obj: call, r: 3.4, on: () => live.x > .7, pinch: () => ctx.do('hangup'), label: () => 'Pinch to end' },
  ];
  return {
    root: g, roots: [g, call], targets, update(dt) {
      const m = M(), c = ctx.app.call, want = (m && !m.done) || ringing(); slide.to = want ? 1 : 0; slide.step(dt); if (want) shown = ringing() ? { who: c.who, text: 'Calling you' } : m;
      place(g, AZ() + (1 - slide.x) * 8, EL, D); g.scale.setScalar(.7 + slide.x * .3); alpha(g, smooth(slide.x, .05, .7) * ctx.calm);
      const aim = ctx.angleTo(orb) < 5.5 || (m?.open && ctx.angleTo(open, -6) < 12); look = aim ? look + dt : 0; away = aim ? 0 : away + dt;
      if (m && !m.open && !c && look > RULES.glance && slide.x > .85) { m.open = true; blip('hover'); } if (m?.open && away > 1.6 && ctx.t - m.t > 3) { m.done = true; }
      if (m && !m.open && ctx.t - m.t > 14) m.done = true;
      opened.to = (m?.open && !m.done) ? 1 : ringing() ? .5 : 0; opened.step(dt); open.visible = opened.x > .02; if (shown) { say(name, shown.who); say(body, shown.sent ? `You: ${shown.sent}` : shown.text); }
      name.userData.a = smooth(opened.x, .1, .5); body.userData.a = smooth(opened.x, .2, .6); pills.forEach((p, i) => { p.visible = opened.x > .55 && !ctx.app.call && !shown?.sent; p.userData.o.userData.a = 1; hover(p, ctx.focus?.el === p, dt); p.userData.t.userData.a = smooth(opened.x, .6, .95); });
      ic.rotation.y = Math.sin(ctx.t * 1.1) * .5; const pulse = ringing() ? (ctx.t * 1.1) % 1 : 0; halo.scale.setScalar(1 + pulse * .55 + (1 - opened.x) * Math.sin(ctx.t * 2.4) * .025); halo.userData.a = ringing() ? 1 - pulse : .8;
      live.to = c?.state === 'live' ? 1 : 0; live.step(dt); place(call, ctx.lens.hx - 5.2, -2.6, D); call.scale.setScalar(.6 + live.x * .4); face.rotation.y = -.35 + Math.sin(ctx.t * .7) * .16; face.rotation.x = Math.sin(ctx.t * 1.3) * .05; cn.position.y = -size(3, D); ct.position.y = -size(3.9, D); if (c) { say(cn, c.who); const s = Math.max(0, Math.floor(ctx.t - (c.at || ctx.t))); say(ct, `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`); } alpha(call, smooth(live.x, .1, .9) * ctx.calm);
    },
  };
}

function line(ctx) { // subtitle style
  const D = RULES.dist, g = new THREE.Group(), who = text('', RULES.text, D, { color: INK.people, x: 'right', weight: 'bold' }), t = text('', RULES.text, D, { x: 'left' }); g.add(who, t); ctx.headG.add(g); const s = new Spring(0, 80, 17);
  return { root: g, targets: [{ obj: g, r: 2.5, global: true, on: () => s.x > .7, pinch: () => ctx.app.call ? ctx.do(ctx.app.call.state === 'ringing' ? 'answer' : 'hangup') : ctx.do('reply', REPLIES[0]), label: () => '' }], update(dt) { const m = ctx.app.message, c = ctx.app.call; if (m && ctx.t - m.t > 7) m.done = true; s.to = c || (m && !m.done) ? 1 : 0; s.step(dt); if (c) { say(who, c.who); say(t, c.state === 'ringing' ? 'is calling. Pinch to answer' : `On call ${Math.floor(ctx.t - c.at)} s`); } else if (m) { say(who, m.who); say(t, m.sent ? `You: ${m.sent}` : m.text); } place(g, 0, -ctx.lens.hy + 1.5 - (1 - s.x) * 1.5, D); who.position.x = -size(6.6, D); t.position.x = -size(5.9, D); alpha(g, smooth(s.x, .1, .9) * ctx.calm); } };
}
function card(ctx) { // Android heads-up
  const D = RULES.dist, g = slab(21, 7.4, D, 'Messages   now'), a = text('', .85, D, { x: 'left', color: '#fff', weight: 'bold' }), b = text('', .78, D, { x: 'left', color: '#fff', max: 19 }); a.position.set(-size(9.5, D), size(.75, D), .01); b.position.set(-size(9.5, D), -size(.6, D), .01); g.add(a, b);
  const btn = REPLIES.map((r, i) => { const p = pill(r, '#fff', D); p.position.set(size(-6 + i * 8, D), -size(2.4, D), .01); p.userData.z0 = .01; g.add(p); return p; }); ctx.bodyG.add(g); const s = new Spring(0, 120, 20);
  return { root: g, targets: btn.map((p, i) => ({ obj: p, r: 1.4, el: p, on: () => s.x > .8, pinch: () => ctx.app.call ? ctx.do(i ? 'hangup' : ctx.app.call.state === 'ringing' ? 'answer' : 'hangup') : ctx.do('reply', REPLIES[i]) })), update(dt) { const m = ctx.app.message, c = ctx.app.call; if (m && ctx.t - m.t > 9) m.done = true; s.to = c || (m && !m.done) ? 1 : 0; s.step(dt); if (c || m) { say(a, (c || m).who); say(b, c ? (c.state === 'ringing' ? 'Incoming call' : 'On call') : m.sent ? `You: ${m.sent}` : m.text); btn.forEach((p, i) => { say(p.userData.t, c ? ['Answer', 'Decline'][i] : REPLIES[i]); hover(p, ctx.focus?.el === p, dt); }); } place(g, 0, 3.4 + (1 - s.x) * 6, D); alpha(g, smooth(s.x, .1, .9) * ctx.calm); } };
}
export const messages = { name: 'People', variants: {
  comms: oneLine,
  bead: { label: 'Bead', note: 'A person arrives at the edge of sight. Turn to it and the message opens; ignore it and it leaves. A call becomes a figure made of light.', create: bead },
  line: { label: 'One line', note: 'Subtitle style, bottom centre. Easy to read while walking, harder to ignore.', create: line },
  card: { label: 'Pop-up card', note: 'The Android heads-up notification. It lands on whatever you were looking at.', create: card },
} };
