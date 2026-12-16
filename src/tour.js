import * as THREE from 'three';
const cap = document.getElementById('cap'), txt = cap.querySelector('p');
// A hands-off walk through the interface. Any key or drag stops it and leaves you where you are.
export function makeTour(sim) {
  const { ctx, me, act } = sim; let i = -1, at = 0, tgt = null, look = null, keep = null; const T = {};
  const lookAt = (x, y, z) => { look = () => { const d = new THREE.Vector3(x, y, z).sub(me.pos); return [Math.atan2(-d.x, -d.z), Math.atan2(d.y, Math.hypot(d.x, d.z))]; }; };
  const ahead = (h = 0, p = 0) => { look = () => [-h * Math.PI / 180, p * Math.PI / 180]; };
  const aimRing = (n, N, t, from = .5, dur = .5) => { const k = Math.max(0, Math.min(1, (t - from) / dur)), a = (90 - n * 360 / N) * Math.PI / 180; ctx.cursor.x = Math.cos(a) * 4 * k; ctx.cursor.y = Math.sin(a) * 3.6 * k; };
  const once = (key, t, when, fn) => { if (t >= when && mem[key] !== i) { mem[key] = i; fn(); } }, mem = {};
  const place = (x, z) => { me.pos.set(x, 1.65, z); me.yaw = me.pitch = 0; sim.body.yaw = sim.body.pitch = 0; ctx.head.pos.copy(me.pos); };
  const steps = [
    [4, 'Walking. Nothing is on the glass.', () => { sim.set('look', 'xeneva'); sim.set('detail', 1); sim.set('view', 'lens'); act('clear'); place(6.7, 23); ahead(); tgt = [6.7, 19]; }],
    [4, 'Hold a pinch for the ring. It sits low, and only your choice is named.', () => act('menu', true), (t) => aimRing(t < 2.6 ? Math.floor(t / .45) % 6 : 0, 6, 1, 0, .01)],
    [2, 'Navigate, then Museum.', () => act('pick'), (t) => aimRing(0, 4, t, .7, .4)],
    [7, 'Small marks on the pavement show the way. Words come back near a turn.', () => { act('pick'); tgt = [6.7, 9.5]; }],
    [4, 'A message is one line at the bottom edge.', () => act('message')],
    [2.4, 'Pinch to reply.', () => { act('menu', true); ctx.menu.items = sim.lineItems(ctx); }, (t) => aimRing(0, 3, t, .6, .3)],
    [5.4, 'Speak, then pinch to send.', () => act('pick'), (t) => once('send', t, 3, () => act('send'))],
    [4, 'Look at a sign and pinch to read it.', () => { tgt = null; if (ctx.app.message) ctx.app.message.done = true; place(6.7, 11); lookAt(7.6, 2.8, 4.25); }, (t) => once('sign', t, 1.2, () => { ctx.app.seen = 'sign'; })],
    [6.2, 'Speech is translated under the face you are looking at.', () => { ctx.app.seen = null; tgt = [6.5, 5.4]; lookAt(7.4, 1.5, 1.9); act('speak'); }],
    [5.8, 'Danger takes over: one red arc on its side, and everything else goes.', () => { ctx.app.speech = null; ahead(); tgt = [6.6, .4]; act('bike'); }],
    [4.5, 'The same street with phone panels.', () => { sim.set('look', 'phone'); ahead(); act('message'); if (!ctx.app.route) act('route'); act('timer', { dur: 180 }); }],
    [4.5, 'And ours.', () => { sim.set('look', 'xeneva'); ctx.app.items.length = 0; if (ctx.app.message) ctx.app.message.t = ctx.t - 4; }],
  ];
  Object.assign(T, {
    walk: null,
    start() { i = -1; next(); }, stop() { if (i < 0) return; i = -1; T.walk = null; cap.hidden = true; document.getElementById('keys').hidden = false; sim.sync?.(); },
    update(dt) {
      if (i < 0) return; at += dt; const [dur, , , run] = steps[i]; run?.(at); if (i < 0) return; if (look) { const [y, p] = look(), k = 1 - Math.exp(-dt * 3.2); let d = y - me.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); me.yaw += d * k; me.pitch += (p - me.pitch) * k; }
      T.walk = null; if (tgt) { const dx = tgt[0] - me.pos.x, dz = tgt[1] - me.pos.z, d = Math.hypot(dx, dz); if (d > .15) T.walk = new THREE.Vector3(dx / d, 0, dz / d).multiplyScalar(Math.min(1.5, d * 1.6)); } if (at > dur) next();
    },
  });
  Object.defineProperty(T, 'on', { get: () => i >= 0 });
  function next() { i++; at = 0; if (i >= steps.length) { T.stop(); return; } cap.hidden = false; document.getElementById('keys').hidden = true; txt.textContent = steps[i][1]; steps[i][2](); sim.sync?.(); }
  T.jump = (n) => { i = n - 1; next(); }; T.steps = steps; document.getElementById('skip').onclick = () => T.stop(); return T;
}
