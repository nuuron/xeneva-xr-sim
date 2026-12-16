import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { rng } from './util.js';

const m = (c, o) => new THREE.MeshStandardMaterial({ color: c, roughness: .85, ...o });
const skins = ['#8a5a3c', '#c58c66', '#6d4630', '#e0b08c'].map((c) => m(c)), hairs = ['#231b17', '#3b2a20', '#8b8378'].map((c) => m(c)), coats = ['#3d5a6b', '#b5653f', '#6e7f5a', '#cfc4ae', '#474a52', '#92485a', '#c99a3f'].map((c) => m(c)), trousers = ['#2b3038', '#4d4a44', '#5c6670'].map((c) => m(c)), shoe = m('#1f1e1d');
const G = { torso: new THREE.LatheGeometry(new THREE.SplineCurve([[0,.4],[.07,.385],[.15,.34],[.178,.25],[.168,.08],[.16,-.08],[.178,-.26],[.186,-.36],[.17,-.385],[0,-.38]].map(([x,y])=>new THREE.Vector2(x,y))).getPoints(40).reverse(), 26), hip: new THREE.CapsuleGeometry(.15, .08, 6, 14), head: new THREE.SphereGeometry(.105, 20, 16), hair: new THREE.SphereGeometry(.116, 20, 12, 0, 6.3, 0, 1.75), leg: new THREE.CapsuleGeometry(.068, .66, 4, 10).translate(0, -.4, 0), arm: new THREE.CapsuleGeometry(.045, .48, 6, 12).translate(0, -.26, 0), shoe: new THREE.CapsuleGeometry(.05, .13, 4, 8).rotateX(Math.PI / 2).translate(0, -.82, .05), neck: new THREE.CylinderGeometry(.045, .05, .1, 10) };

export function person(i, seated = false) {
  const g = new THREE.Group(), pick = (a, k) => a[k % a.length], add = (geo, mat, x, y, z, p = g) => { const q = new THREE.Mesh(geo, mat); q.position.set(x, y, z); q.castShadow = true; p.add(q); return q; };
  const coat = pick(coats, i * 3 + 1), leg = pick(trousers, i);
  const t = add(G.torso, coat, 0, 1.15, 0); t.scale.set(1.14, 1, .74); const h = add(G.hip, leg, 0, .84, 0); h.scale.set(.85, .6, .55);
  add(G.neck, pick(skins, i), 0, 1.52, 0); const hd = add(G.head, pick(skins, i), 0, 1.64, .01); hd.scale.set(.88, 1.15, 1); const hr = add(G.hair, pick(hairs, i), 0, 1.66, -.012); hr.scale.set(.9, 1.08, 1);
  const L = [-1, 1].map((s) => { const l = add(G.leg, leg, s * .085, .9, 0); add(G.shoe, shoe, 0, 0, 0, l); return l; }), A = [-1, 1].map((s) => { const a = add(G.arm, coat, s * .2, 1.42, 0); a.rotation.z = s * .07; const hd2 = add(G.head, pick(skins, i), 0, -.56, 0, a); hd2.scale.set(.36, .6, .42); return a; });
  if (seated) { g.position.y = -.4; for (const l of L) { l.rotation.x = -1.35; } A[1].rotation.x = -1; A[0].rotation.x = -.6; }
  g.userData = { L, A, ph: i * 1.7 };
  return g;
}
const stride = (g, dist) => { const a = Math.sin(dist * 4.2 + g.userData.ph) * .46; const { L, A } = g.userData; L[0].rotation.x = a; L[1].rotation.x = -a; A[0].rotation.x = -a * .8; A[1].rotation.x = a * .8; g.position.y = Math.abs(Math.cos(dist * 4.2 + g.userData.ph)) * .022 - .01; };

function car(i) {
  const g = new THREE.Group(), body = m(['#c9cdcb', '#2f4f63', '#8f3a2e', '#d6b25e', '#31363a', '#e6e2d8'][i % 6], { metalness: .35, roughness: .32, envMapIntensity: 1.6 }), glass = m('#1b2427', { metalness: .6, roughness: .12, envMapIntensity: 1.6 });
  const s = new THREE.Shape(); s.moveTo(-2.05, .32); s.lineTo(-2.1, .78); s.quadraticCurveTo(-2.05, .92, -1.7, .95); s.lineTo(-1.05, .99); s.lineTo(1.35, .99); s.quadraticCurveTo(2, .92, 2.12, .66); s.lineTo(2.12, .32); s.closePath();
  const c = new THREE.Shape(); c.moveTo(-1.75, .95); c.quadraticCurveTo(-1.35, 1.46, -.85, 1.48); c.lineTo(.2, 1.48); c.quadraticCurveTo(.7, 1.42, 1.25, .96); c.closePath();
  const ex = (sh, w, mat) => { const geo = new THREE.ExtrudeGeometry(sh, { depth: w, bevelThickness: .1, bevelSize: .06, bevelSegments: 4, curveSegments: 10 }); geo.translate(0, 0, -w / 2); const q = new THREE.Mesh(geo, mat); q.rotation.y = -Math.PI / 2; q.castShadow = true; g.add(q); return q; };
  ex(s, 1.56, body); ex(c, 1.26, glass); const roof = new THREE.Mesh(new RoundedBoxGeometry(1.28, .07, 1.35, 3, .03), body); roof.position.set(0, 1.53, -.3); g.add(roof);
  const tyre = m('#191a1b'), rim = m('#a9adad', { metalness: .8, roughness: .3 }), wheels = [];
  for (const x of [-.8, .8]) for (const z of [-1.28, 1.32]) { const w = new THREE.Group(); const a = new THREE.Mesh(new THREE.CylinderGeometry(.33, .33, .2, 22).rotateZ(Math.PI / 2), tyre), b = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .21, 6).rotateZ(Math.PI / 2), rim); w.add(a, b); w.position.set(x, .33, z); g.add(w); wheels.push(w); }
  const hl = m('#fff', { emissive: '#fff2d8', emissiveIntensity: 1.6 }), tl = m('#7d1a12', { emissive: '#ff2b15', emissiveIntensity: .9 });
  for (const x of [-.6, .6]) { const a = new THREE.Mesh(new RoundedBoxGeometry(.34, .12, .06, 2, .03), hl); a.position.set(x, .72, 2.19); const b = new THREE.Mesh(new RoundedBoxGeometry(.36, .1, .06, 2, .03), tl); b.position.set(x, .8, -2.15); g.add(a, b); }
  g.userData.wheels = wheels; return g;
}

function bike() {
  const g = new THREE.Group(), fr = m('#b5472e', { metalness: .3, roughness: .4 }), ty = m('#1b1b1b'), wheels = [];
  const tube = (a, b, r = .018) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), q = new THREE.Mesh(new THREE.CylinderGeometry(r, r, A.distanceTo(B), 8), fr); q.position.copy(A).lerp(B, .5); q.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); g.add(q); };
  for (const z of [-.5, .52]) { const w = new THREE.Mesh(new THREE.TorusGeometry(.33, .02, 8, 28).rotateY(Math.PI / 2), ty); w.position.set(0, .34, z); g.add(w); wheels.push(w); }
  tube([0, .34, -.5], [0, .85, -.18]); tube([0, .34, .52], [0, 1.02, .34]); tube([0, .8, -.2], [0, .85, .38]); tube([0, .3, 0], [0, .85, .38]); tube([0, .3, 0], [0, .8, -.2]); tube([-.26, 1.04, .3], [.26, 1.04, .3]);
  const p = person(5); p.position.set(0, -.02, -.16); p.rotation.x = .34; p.userData.A.forEach((a) => { a.rotation.x = -1.35; }); g.add(p); g.userData = { p, wheels }; g.visible = false; return g;
}

export function makeMovers(scene) {
  const r = rng(21), walkers = [], cars = [];
  for (let i = 0; i < 11; i++) { const g = person(i), east = i % 2 === 0; g.userData.lane = (east ? 1 : -1) * (5.75 + r() * .95); g.position.set(g.userData.lane, 0, i === 0 || i === 4 ? 2 - i * 3 : 54 - r() * 74); if (east && g.position.z > 4 && g.position.z < 24) g.position.z += 26; g.userData.dir = east ? (i % 4 ? 1 : -1) : r() > .5 ? 1 : -1; g.userData.v = 1 + r() * .5; g.userData.d = 0; scene.add(g); walkers.push(g); }
  for (let i = 0; i < 6; i++) { const g = car(i), ns = i < 4; g.userData.ns = ns; g.userData.dir = i % 2 ? 1 : -1; g.userData.s = -60 + i * 27; g.userData.v = 8; scene.add(g); cars.push(g); }
  const riya = person(3, true); riya.position.set(7.5, -.4, -8.24); scene.add(riya);
  const keeper = person(6); keeper.position.set(7.5, 0, 1.9); keeper.rotation.y = -.5; scene.add(keeper);
  const bk = bike(); scene.add(bk); const hazard = { active: false, pos: bk.position, v: 5.2, t: 0 };
  // signals
  const sig = { ns: [], ew: [] };
  const lens = (c) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0 });
  for (const [x, z, ry, k] of [[4.9, -22.6, 0, 'ns'], [-4.9, -37.4, Math.PI, 'ns'], [18.6, -25.5, -Math.PI / 2, 'ew'], [25.4, -34.5, Math.PI / 2, 'ew']]) {
    const g = new THREE.Group(), pole = new THREE.Mesh(new THREE.CylinderGeometry(.06, .07, 3.2, 10), m('#2c3133')); pole.position.y = 1.6; const box = new THREE.Mesh(new RoundedBoxGeometry(.3, .86, .24, 3, .05), m('#1d2022')); box.position.y = 3.3; g.add(pole, box);
    const L = ['#ff4a30', '#ffc23c', '#3fe08a'].map((c, i) => { const q = new THREE.Mesh(new THREE.SphereGeometry(.085, 14, 10), lens(c)); q.position.set(0, 3.57 - i * .27, .1); g.add(q); return q.material; }); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); sig[k].push(L);
  }
  return {
    riya, keeper, hazard, walkers, cars,
    startBike(p) { hazard.active = true; hazard.t = 0; bk.visible = true; hazard.x = p.x > 0 ? Math.max(4.95, p.x - 1.05) : Math.min(-4.95, p.x + 1.05); bk.position.set(hazard.x, 0, p.z + 24); },
    update(dt, t, p) {
      const ph = t % 26, st = { ns: ph < 13 ? 2 : ph < 15 ? 1 : 0, ew: ph >= 16 && ph < 24 ? 2 : ph >= 24 ? 1 : 0 };
      for (const k of ['ns', 'ew']) for (const L of sig[k]) L.forEach((q, i) => { q.emissiveIntensity = i === st[k] ? 2.2 : .04; });
      for (const w of walkers) {
        const u = w.userData, dz = p.z - w.position.z, near = Math.abs(dz) < 4 && Math.abs(p.x - u.lane) < 1.1, tx = near ? p.x + (u.lane > p.x ? 1 : -1) * 1.2 : u.lane;
        w.position.x += (tx - w.position.x) * Math.min(1, dt * 2.5); w.position.z += u.dir * u.v * dt; u.d += u.v * dt; stride(w, u.d); w.rotation.y = u.dir > 0 ? 0 : Math.PI;
        if (w.position.z > 56) u.dir = -1; if (w.position.z < -20) u.dir = 1;
      }
      for (const c of cars) {
        const u = c.userData; let gap = 60;
        for (const o of cars) if (o !== c && o.userData.ns === u.ns && o.userData.dir === u.dir) { let d = (o.userData.s - u.s) * u.dir; if (d < 0) d += u.ns ? 170 : 140; gap = Math.min(gap, d - 6.5); }
        const stop = u.ns ? (u.dir < 0 ? -21 : -39) : (u.dir > 0 ? 17 : 27), ds = (stop - u.s) * u.dir; if (st[u.ns ? 'ns' : 'ew'] !== 2 && ds > 0 && ds < 40) gap = Math.min(gap, ds - 2.4);
        const along = u.ns ? p.z : p.x, side = u.ns ? Math.abs(p.x - -u.dir * 2.3) : Math.abs(p.z - (-30 + u.dir * 2)); if (side < 2.1) { const d = (along - u.s) * u.dir; if (d > 0 && d < 30) gap = Math.min(gap, d - 4.2); }
        const want = Math.max(0, Math.min(8, gap * .62)); u.v += Math.max(-9 * dt, Math.min(2.4 * dt, want - u.v)); if (gap < .15) u.v = 0;
        u.s += u.dir * u.v * dt; const lim = u.ns ? [-104, 62] : [-70, 70]; if (u.s > lim[1]) u.s = lim[0]; if (u.s < lim[0]) u.s = lim[1];
        u.ns ? c.position.set(-u.dir * 2.3, -.14, u.s) : c.position.set(u.s, -.14, -30 + u.dir * 2); c.rotation.y = u.ns ? (u.dir > 0 ? 0 : Math.PI) : (u.dir > 0 ? Math.PI / 2 : -Math.PI / 2);
        for (const w of u.wheels) w.rotation.x += u.v * dt / .33;
      }
      keeper.userData.A[1].rotation.x = -.5 + Math.sin(t * 2.2) * .12; keeper.userData.A[0].rotation.x = -.1;
      if (hazard.active) { hazard.t += dt; bk.position.z -= hazard.v * dt; bk.rotation.y = Math.PI; for (const w of bk.userData.wheels) w.rotation.x += hazard.v * dt / .33; const a = hazard.t * 5; bk.userData.p.userData.L.forEach((l, i) => { l.rotation.x = -.75 + Math.sin(a + i * 3.14) * .42; }); if (bk.position.z < p.z - 16) { hazard.active = false; bk.visible = false; } }
    },
  };
}
