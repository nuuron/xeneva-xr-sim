import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { rng } from './util.js';

const m = (c, o) => new THREE.MeshStandardMaterial({ color: c, roughness: .85, ...o });
const skins = ['#7a5743', '#a88468', '#5d4435', '#bd9c85'].map((c) => m(c, { roughness: .7 })), hairs = ['#1d1917', '#2c2420', '#3b3531'].map((c) => m(c, { roughness: .95 })), coats = ['#2e3a44', '#4a4a48', '#6b6a5f', '#8a8578', '#262a30', '#54463f', '#3f4a42'].map((c) => m(c)), trousers = ['#23272d', '#3a3835', '#454c54'].map((c) => m(c)), eyeM = m('#3d2f28', { roughness: .5 }), lipM = m('#7d5546', { roughness: .6 }), shoe = m('#171616', { roughness: .5 }), bagM = m('#2b2623', { roughness: .6 });
const lathe = (p, n = 24) => new THREE.LatheGeometry(new THREE.SplineCurve(p.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(44), n);
// profiles run bottom to top so the faces point outwards
const G = {
  coat: lathe([[0, -.2], [.168, -.2], [.172, -.12], [.15, .06], [.145, .2], [.165, .36], [.178, .46], [.165, .535], [.105, .585], [.055, .6], [0, .6]]), short: lathe([[0, -.04], [.155, -.04], [.152, .06], [.145, .2], [.165, .36], [.178, .46], [.165, .535], [.105, .585], [.055, .6], [0, .6]]),
  head: lathe([[0, -.135], [.03, -.132], [.058, -.1], [.074, -.045], [.08, .02], [.077, .07], [.058, .112], [.03, .13], [0, .134]]), neck: new THREE.CylinderGeometry(.046, .056, .13, 14), jaw: new THREE.SphereGeometry(.05, 14, 10),
  hair: new THREE.SphereGeometry(1, 24, 16, 0, 6.3, 0, 1.62), crown: new THREE.SphereGeometry(1, 24, 12, 0, 6.3, 0, 1.18), nose: new THREE.SphereGeometry(.013, 10, 8).scale(.8, 1.5, 1.1), ear: new THREE.SphereGeometry(.018, 10, 8).scale(.4, 1, .7), eye: new THREE.SphereGeometry(.009, 10, 8).scale(1.25, .55, .6), lip: new THREE.CapsuleGeometry(.0045, .026, 3, 8).rotateZ(Math.PI / 2), bun: new THREE.SphereGeometry(.042, 14, 10), longh: new THREE.CapsuleGeometry(.07, .13, 6, 14),
  thigh: lathe([[0, -.45], [.052, -.45], [.056, -.4], [.066, -.22], [.08, -.06], [.078, .02], [0, .05]], 16), shin: lathe([[0, -.42], [.042, -.42], [.045, -.36], [.056, -.14], [.054, -.02], [.04, .03], [0, .04]], 16), foot: new THREE.CapsuleGeometry(.04, .15, 6, 12).rotateX(Math.PI / 2).scale(1, .82, 1).translate(0, -.43, .055),
  upper: lathe([[0, -.29], [.04, -.29], [.044, -.2], [.052, -.06], [.05, .01], [.03, .04], [0, .045]], 14), fore: lathe([[0, -.235], [.033, -.235], [.038, -.14], [.043, -.02], [.03, .03], [0, .035]], 14), palm: new THREE.CapsuleGeometry(.026, .07, 5, 10).scale(.75, 1, 1.15).translate(0, -.29, 0), bag: new RoundedBoxGeometry(.3, .4, .15, 4, .05), tote: new RoundedBoxGeometry(.07, .26, .3, 3, .02),
};
export function person(i, seated = false) {
  const g = new THREE.Group(), pick = (a, k) => a[((k % a.length) + a.length) % a.length], add = (geo, mat, x, y, z, p = g) => { const q = new THREE.Mesh(geo, mat); q.position.set(x, y, z); q.castShadow = true; q.receiveShadow = true; p.add(q); return q; };
  const coat = pick(coats, i * 3 + 1), leg = pick(trousers, i + 1), skin = pick(skins, i), up = new THREE.Group(); up.position.y = .9; g.add(up);
  const t = add(i % 2 && !seated ? G.coat : G.short, coat, 0, 0, 0, up); t.scale.set(1.12, 1, .7); const hp = add(G.short, leg, 0, -.07, 0, up); hp.scale.set(.96, .3, .6); add(G.neck, skin, 0, .62, .004, up); const hd = add(G.head, skin, 0, .775, .012, up); hd.scale.set(.92, 1, 1.1); const jw = add(G.jaw, skin, 0, .705, .034, up); jw.scale.set(.9, .8, .95); const hr = add(G.hair, pick(hairs, i), 0, .79, -.008, up); hr.scale.set(.084, .122, .1); hr.rotation.x = -.34; hr.position.y = .793; hr.position.z = -.002; add(G.nose, skin, 0, .762, .102, up); add(G.lip, lipM, 0, .722, .085, up); [-1, 1].forEach((s) => { add(G.ear, skin, s * .075, .768, .004, up); add(G.eye, eyeM, s * .028, .782, .09, up); }); add(G.crown, pick(hairs, i), 0, .781, .016, up).scale.set(.082, .136, .096); if (i % 3 === 1) add(G.bun, pick(hairs, i), 0, .85, -.085, up); if (i % 3 === 0) { const l = add(G.longh, pick(hairs, i), 0, .7, -.045, up); l.scale.set(1, 1, .55); }
  const K = [], El = [], L = [-1, 1].map((s) => { const l = add(G.thigh, leg, s * .082, .9, 0), k = add(G.shin, leg, 0, -.45, 0, l); add(G.foot, shoe, 0, 0, 0, k); K.push(k); return l; }), A = [-1, 1].map((s) => { const a = add(G.upper, coat, s * .192, .505, 0, up), e = add(G.fore, coat, 0, -.285, 0, a); add(G.palm, skin, 0, 0, 0, e); a.rotation.z = s * .09; e.rotation.x = -.25; El.push(e); return a; });
  if (!seated && i % 4 === 1) add(G.bag, bagM, 0, .33, -.18, up); if (!seated && i % 4 === 2) add(G.tote, bagM, .24, -.02, 0, up);
  if (seated) { g.position.y = -.4; L.forEach((l, n) => { l.rotation.x = -1.5 + n * .06; K[n].rotation.x = 1.45; }); A.forEach((a, n) => { a.rotation.x = -.55; El[n].rotation.x = -1.05; }); up.rotation.x = .06; }
  g.scale.setScalar(.95 + ((i * 37) % 11) * .01); g.userData = { L, A, K, El, up, ph: i * 1.7 };
  return g;
}
// one cycle covers two steps; knees bend on the forward swing and the body rises over the standing leg
const stride = (g, dist) => { const u = g.userData, p = dist * 4.15 + u.ph; u.L.forEach((l, i) => { const q = p + i * Math.PI; l.rotation.x = -Math.sin(q) * .42 - .04; u.K[i].rotation.x = .08 + Math.max(0, Math.cos(q + .35)) ** 1.5 * .95; }); u.A.forEach((a, i) => { const s = Math.sin(p + i * Math.PI); a.rotation.x = s * .32; u.El[i].rotation.x = -.28 - Math.max(0, -s) * .3; }); u.up.rotation.y = Math.sin(p) * .06; u.up.rotation.x = .035; g.position.y = Math.abs(Math.cos(p)) * .022 - .03; };

function car(i) {
  const g = new THREE.Group(), body = m(['#b9bdbc', '#2b3a45', '#5c2f2a', '#8f9294', '#1f2326', '#d3d1ca'][i % 6], { metalness: .35, roughness: .32, envMapIntensity: 1.6 }), glass = m('#1b2427', { metalness: .6, roughness: .12, envMapIntensity: 1.6 });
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
  const p = person(5); p.position.set(0, .03, -.17); p.userData.up.rotation.x = .5; p.userData.A.forEach((a, n) => { a.rotation.x = -1.5; p.userData.El[n].rotation.x = -.2; }); g.add(p); g.userData = { p, wheels }; g.visible = false; return g;
}

export function makeMovers(scene) {
  const r = rng(21), walkers = [], cars = [];
  for (let i = 0; i < 11; i++) { const g = person(i), east = i % 2 === 0; g.userData.lane = (east ? 1 : -1) * (5.75 + r() * .95); g.position.set(g.userData.lane, 0, i === 0 || i === 4 ? 2 - i * 3 : 54 - r() * 74); if (east && g.position.z > 4 && g.position.z < 24) g.position.z += 26; g.userData.dir = east ? (i % 4 ? 1 : -1) : r() > .5 ? 1 : -1; g.userData.v = 1 + r() * .5; g.userData.d = 0; scene.add(g); walkers.push(g); }
  for (let i = 0; i < 6; i++) { const g = car(i), ns = i < 4; g.userData.ns = ns; g.userData.dir = i % 2 ? 1 : -1; g.userData.s = -60 + i * 27; g.userData.v = 8; scene.add(g); cars.push(g); }
  const riya = person(3, true); riya.position.set(7.5, -.4, -8.24); scene.add(riya);
  const keeper = person(7); keeper.position.set(7.5, 0, 1.9); keeper.rotation.y = -.5; scene.add(keeper);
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
      keeper.userData.A[1].rotation.x = -.42 + Math.sin(t * 2.2) * .1; keeper.userData.El[1].rotation.x = -1.15 + Math.sin(t * 2.9) * .25; keeper.userData.A[0].rotation.x = -.06;
      if (hazard.active) { hazard.t += dt; bk.position.z -= hazard.v * dt; bk.rotation.y = Math.PI; for (const w of bk.userData.wheels) w.rotation.x += hazard.v * dt / .33; const a = hazard.t * 5; const q = bk.userData.p.userData; q.L.forEach((l, i) => { const s = Math.sin(a + i * 3.14); l.rotation.x = -.95 + s * .38; q.K[i].rotation.x = 1.15 - s * .5; }); if (bk.position.z < p.z - 16) { hazard.active = false; bk.visible = false; } }
    },
  };
}
