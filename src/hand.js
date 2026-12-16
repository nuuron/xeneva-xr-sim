import { makeSkin } from './skin.js';
import * as THREE from 'three';

// One hand, 21 joints, MediaPipe order: 0 wrist, 1-4 thumb, 5-8 index, 9-12 middle, 13-16 ring, 17-20 little.
// The simulated hand and the webcam hand both end up here, so gestures are read the same way from either.
const FINGERS = [{ b: [-.028, .09, 0], s: [.043, .026, .022] }, { b: [-.007, .095, .002], s: [.047, .03, .023] }, { b: [.014, .09, .001], s: [.043, .028, .022] }, { b: [.033, .08, -.003], s: [.034, .021, .02] }];
const POSES = {
  // curls per finger (radians at each joint), spread, thumb tip target, wrist position and rotation in head space
  rest: { c: [[.5, .6, .4], [.6, .7, .4], [.7, .75, .4], [.75, .8, .4]], t: [-.05, .085, -.04], p: [.2, -.36, -.36], r: [-.5, .1, .25] },
  ready: { c: [[.62, .72, .35], [.5, .55, .3], [.6, .6, .35], [.7, .65, .4]], t: [-.056, .088, -.052], p: [.16, -.32, -.42], r: [-.35, .3, .42] },
  pinch: { c: [[.86, .98, .42], [.55, .6, .3], [.65, .65, .35], [.75, .7, .4]], t: null, p: [.15, -.235, -.45], r: [-.35, .3, .42] },
  palm: { c: [[.18, .2, .12], [.14, .18, .12], [.18, .22, .14], [.26, .26, .16]], t: [-.088, .07, -.022], p: [.02, -.2, -.36], r: [.95, Math.PI, 0] },
};
export class Hand {
  constructor(scene) {
    this.j = Array.from({ length: 21 }, () => new THREE.Vector3()); this.local = this.j.map((v) => v.clone()); this.root = new THREE.Group(); scene.add(this.root);
    this.R = [.027, .0185, .0148, .0122, .0098, .0128, .0104, .0094, .0082, .0132, .0107, .0096, .0084, .0126, .0101, .0091, .008, .0115, .009, .0081, .0072]; this.skin = makeSkin(); this.root.add(this.skin.mesh);
    this.cur = structuredClone({ ...POSES.rest, t: [...POSES.rest.t] }); this.pose = 'rest'; this.pinchAmt = 0; this.off = new THREE.Vector3(); this.grip = { pinch: false, palm: false, d: 1 };
  }
  // k: pose name; off: extra offset in head space so the hand can travel while pinching
  simulate(pose, dt, off) {
    const P = POSES[pose], k = 1 - Math.exp(-dt * (pose === 'pinch' ? 34 : 13)), C = this.cur, L = (a, b) => a + (b - a) * k;
    C.c.forEach((f, i) => f.forEach((_, n) => { f[n] = L(f[n], P.c[i][n]); })); for (let i = 0; i < 3; i++) { C.p[i] = L(C.p[i], P.p[i]); C.r[i] = L(C.r[i], P.r[i]); }
    this.pinchAmt = L(this.pinchAmt, pose === 'pinch' ? 1 : 0); this.off.lerp(off, k);
    const J = this.local; J[0].set(0, 0, 0);
    FINGERS.forEach((f, i) => { let a = 0; const n = 5 + i * 4; J[n].set(...f.b); for (let s = 0; s < 3; s++) { a += C.c[i][s]; J[n + s + 1].copy(J[n + s]).add(new THREE.Vector3((i - 1.3) * .004 * Math.cos(a), Math.cos(a) * f.s[s], -Math.sin(a) * f.s[s])); } });
    if (P.t) for (let i = 0; i < 3; i++) C.t[i] = L(C.t[i], P.t[i]);
    const tip = new THREE.Vector3(...C.t).lerp(J[8].clone().add(new THREE.Vector3(-.006, -.013, .004)), this.pinchAmt), base = new THREE.Vector3(-.026, .026, -.01), mid = base.clone().lerp(tip, .5).add(new THREE.Vector3(-.017, -.002, -.006));
    J[1].copy(base); J[4].copy(tip); J[2].copy(base).lerp(mid, .72); J[3].copy(mid).lerp(tip, .48);
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(C.r[0], C.r[1], C.r[2], 'YXZ'));
    J.forEach((v, i) => this.j[i].copy(v).applyQuaternion(q).add(new THREE.Vector3(...C.p)).add(this.off));
  }
  setJoints(pts) { pts.forEach((p, i) => this.j[i].copy(p)); }
  // Same reading for both sources. Distances are normalised by palm length so hand size and depth do not matter.
  read() {
    const j = this.j, L = j[0].distanceTo(j[9]) || 1, d = j[4].distanceTo(j[8]) / L; this.grip.d = d;
    this.grip.pinch = this.grip.pinch ? d < .42 : d < .27; // hysteresis, so it does not chatter
    const a = j[5].clone().sub(j[0]), b = j[17].clone().sub(j[0]), n = a.cross(b).normalize(), c = j[0].clone().add(j[5]).add(j[17]).divideScalar(3), eye = c.clone().negate().normalize();
    const ext = [8, 12, 16, 20].filter((t) => j[t].distanceTo(j[0]) > j[t - 2].distanceTo(j[0]) * 1.08).length;
    this.grip.facing = Math.abs(n.dot(eye)); this.grip.side = Math.sign(n.dot(eye)); this.grip.open = ext; this.grip.palm = this.grip.side * (this.right === false ? -1 : 1) > 0 && this.grip.facing > .5 && ext >= 3 && d > .6; this.grip.fist = ext === 0 && d > .3;
    return this.grip;
  }
  draw(pos, quat, visible) {
    this.root.visible = visible; if (!visible) return; this.root.position.copy(pos); this.root.quaternion.copy(quat); this.root.updateMatrixWorld(true); this.skin.set(this.j, this.R);
  }
}

class OneEuro { constructor(min = 1.4, beta = .5) { this.m = min; this.b = beta; } f(x, dt) { if (this.x === undefined) { this.x = x; this.d = 0; return x; } const al = (c) => 1 / (1 + 1 / (2 * Math.PI * c * dt)); this.d += al(1) * ((x - this.x) / dt - this.d); this.x += al(this.m + this.b * Math.abs(this.d) * 10) * (x - this.x); return this.x; } }

// Webcam -> joints. Stands in for the glasses' own camera. Video never leaves the page.
export class Webcam {
  constructor() { this.on = false; this.video = document.createElement('video'); this.video.playsInline = true; this.video.muted = true; this.f = Array.from({ length: 63 }, () => new OneEuro()); this.seen = 0; this.pts = Array.from({ length: 21 }, () => new THREE.Vector3()); }
  async start(status) {
    status('Asking for the camera'); this.stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480, facingMode: 'user' } }); this.video.srcObject = this.stream; await this.video.play();
    if (!this.lm) {
      status('Loading the hand model (about 8 MB, first time only)'); const { FilesetResolver, HandLandmarker } = await import('@mediapipe/tasks-vision'); const fs = await FilesetResolver.forVisionTasks('/wasm');
      this.lm = await HandLandmarker.createFromOptions(fs, { baseOptions: { modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task', delegate: 'GPU' }, runningMode: 'VIDEO', numHands: 1 });
    }
    this.on = true; status('Show one hand to the camera');
  }
  stop() { this.on = false; this.seen = 0; this.stream?.getTracks().forEach((t) => t.stop()); }
  step(now) {
    if (!this.on || this.video.currentTime === this.last || this.video.readyState < 2) return; const t0 = performance.now(), dt = Math.max(.008, (now - (this.t || now - 33)) / 1000); this.t = now; this.last = this.video.currentTime;
    const r = this.lm.detectForVideo(this.video, now); this.ms = performance.now() - t0; if (!r.landmarks?.length) return;
    this.seen = now; const im = r.landmarks[0], w = r.worldLandmarks[0], d = .44;
    // the person faces the webcam, so image left is their right: turn x and y over, keep z
    const cx = (.5 - im[9].x) * .62, cy = (.5 - im[9].y) * .42 - .02; this.cursor = { x: (.5 - im[8].x) * 2, y: (.5 - im[8].y) * 2 };
    // MediaPipe labels hands assuming a mirrored selfie image; ours is not mirrored
    this.right = r.handednesses?.[0]?.[0]?.categoryName === 'Left';
    w.forEach((p, i) => { const x = cx - (p.x - w[9].x), y = cy - (p.y - w[9].y), z = -d + (p.z - w[9].z); this.pts[i].set(this.f[i * 3].f(x, dt), this.f[i * 3 + 1].f(y, dt), this.f[i * 3 + 2].f(z, dt)); });
  }
  get tracking() { return this.on && performance.now() - this.seen < 250; }
}
