import * as THREE from 'three';
const cap = document.getElementById('cap'), txt = cap.querySelector('p');
// A hands-off walk through the interface. Any key or drag stops it and leaves you where you are.
export function makeTour(sim) {
  const { ctx, me, act } = sim; let i = -1, at = 0, tgt = null, look = null, keep = null; const T = {};
  const lookAt = (x, y, z) => { look = () => { const d = new THREE.Vector3(x, y, z).sub(me.pos); return [Math.atan2(-d.x, -d.z), Math.atan2(d.y, Math.hypot(d.x, d.z))]; }; };
  const ahead = (h = 0, p = 0) => { look = () => [-h * Math.PI / 180, p * Math.PI / 180]; };
  const steps = [
    [3.6, 'This is what you see through the glasses. Nothing is on, because nothing is needed.', () => { sim.set('look', 'xeneva'); sim.set('view', 'lens'); act('clear'); me.pos.set(6.7, 1.65, 23); me.yaw = 0; me.pitch = 0; ctx.head.pos.copy(me.pos); ahead(); }],
    [2.6, 'Turn your palm up. Four things rise over it.', () => act('menu', true), (t) => { ctx.cursor.x = t < 1.1 ? -9 : -9 + Math.min(1, (t - 1.1) / .7) * 6; }],
    [1, 'Pinch the pin to go to the museum.', () => {}, () => { ctx.cursor.x = -3.2; }],
    [6.5, 'A light walks ahead of you. No map, no panel, eyes on the street.', () => { act('pick'); tgt = [6.7, 13]; }],
    [2.4, 'A message. Riya arrives at the edge of your sight.', () => act('message')],
    [3.4, 'Turn your head to it and it opens.', () => ahead(12.5, -2)],
    [2.2, 'Look away and it leaves. No swiping.', () => { act('reply', 'On my way'); }],
    [2.6, 'Look at a sign you cannot read.', () => { ahead(); tgt = [6.7, 11]; lookAt(7.6, 2.86, 4.25); }],
    [3.6, 'Pinch. The translation sits under the real sign.', () => { ctx.app.seen = 'sign'; }],
    [6.4, 'The shopkeeper speaks Japanese. The words sit under the face you are looking at.', () => { ctx.app.seen = null; tgt = [6.5, 5.4]; lookAt(7.4, 1.5, 1.9); act('speak'); }],
    [6, 'A bike behind you. The arc shows where, and everything else steps aside.', () => { ctx.app.speech = null; ahead(); tgt = [6.6, .2]; act('bike'); }],
    [4.5, 'A timer is an object you put down, not an app.', () => { tgt = null; ahead(0, -3); act('timer', { dur: 180 }); }],
    [3, 'Look away and it folds into a bead at the edge. Nothing is cut in half.', () => ahead(-24, -2)],
    [4, 'Walk off and it folds down to the corner.', () => { ahead(); tgt = [6.7, -3.6]; }],
    [5.5, 'A call is a person standing beside you, not a video window.', () => { act('dial'); ahead(5, -1); }],
    [4.2, 'Take a photo and it hangs in the air as a print.', () => { act('hangup'); ahead(); setTimeout(() => T.on && act('photo'), 900); }],
    [5.5, 'Now the same things done the phone way.', () => { act('hangup'); sim.set('look', 'phone'); ahead(); act('message'); ctx.app.route ||= { label: 'Museum of Light' }; }],
    [4.5, 'And ours again. Same information, and you can see the street.', () => { sim.set('look', 'xeneva'); if (ctx.app.message) ctx.app.message.done = true; }],
  ];
  Object.assign(T, {
    walk: null,
    start() { i = -1; next(); }, stop() { if (i < 0) return; i = -1; T.walk = null; cap.hidden = true; sim.sync?.(); },
    update(dt) {
      if (i < 0) return; at += dt; const [dur, , , run] = steps[i]; run?.(at); if (look) { const [y, p] = look(), k = 1 - Math.exp(-dt * 3.2); let d = y - me.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); me.yaw += d * k; me.pitch += (p - me.pitch) * k; }
      T.walk = null; if (tgt) { const dx = tgt[0] - me.pos.x, dz = tgt[1] - me.pos.z, d = Math.hypot(dx, dz); if (d > .15) T.walk = new THREE.Vector3(dx / d, 0, dz / d).multiplyScalar(Math.min(1.5, d * 1.6)); } if (at > dur) next();
    },
  });
  Object.defineProperty(T, 'on', { get: () => i >= 0 });
  function next() { i++; at = 0; if (i >= steps.length) { T.stop(); return; } cap.hidden = false; txt.textContent = steps[i][1]; steps[i][2](); sim.sync?.(); }
  T.jump = (n) => { i = n - 1; next(); }; T.steps = steps; document.getElementById('skip').onclick = () => T.stop(); return T;
}
