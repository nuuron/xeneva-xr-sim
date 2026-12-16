import * as THREE from 'three';
import { Text } from 'troika-three-text';
import { INK, RULES } from '../rules.js';

export const rad = THREE.MathUtils.degToRad, deg = THREE.MathUtils.radToDeg;
export const size = (d, dist) => 2 * dist * Math.tan(rad(d) / 2); // an angle at a distance, in metres
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (x, a, b) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const wrap = (a) => ((a % 360) + 540) % 360 - 180;
export const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
// critically damped spring with a little life in it
export class Spring { constructor(x = 0, k = 170, c = 22) { this.x = x; this.v = 0; this.to = x; this.k = k; this.c = c; } step(dt) { const n = Math.max(1, Math.ceil(dt / .008)), h = dt / n; for (let i = 0; i < n; i++) { this.v += ((this.to - this.x) * this.k - this.v * this.c) * h; this.x += this.v * h; } return this.x; } }

const FONT = { regular: '/fonts/hanken-grotesk-latin-400-normal.woff', medium: '/fonts/hanken-grotesk-latin-500-normal.woff', bold: '/fonts/hanken-grotesk-latin-600-normal.woff', num: '/fonts/b612-latin-400-normal.woff' };

// Light: strokes, marks and text. Adds to whatever is behind it.
export const light = (color = INK.white, opacity = 1) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false });

// Volume: a solid made of edge light. The body is black, so it is clear glass on the display, but it
// still hides the parts of the UI behind it. That is what makes an object read as 3D without a shadow.
export function volume(color = INK.white, { rim = 2.2, body = .1, key = .34 } = {}) {
  const m = new THREE.ShaderMaterial({
    transparent: true, uniforms: { c: { value: new THREE.Color(color) }, a: { value: 1 }, rim: { value: rim }, body: { value: body }, key: { value: key }, boost: { value: 0 } },
    vertexShader: 'varying vec3 n,v; varying vec3 wn; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); n=normalize(normalMatrix*normal); wn=normalize(mat3(modelMatrix)*normal); v=normalize(-p.xyz); gl_Position=projectionMatrix*p; }',
    fragmentShader: 'varying vec3 n,v; varying vec3 wn; uniform vec3 c; uniform float a,rim,body,key,boost; void main(){ float f=1.-abs(dot(normalize(n),normalize(v))); float k=max(dot(normalize(wn),normalize(vec3(-.35,.85,.4))),0.); vec3 o=c*(body+boost*.35+pow(f,rim)*.95+k*k*key); gl_FragColor=vec4(o*a,1.); }',
  });
  return m;
}

export const mesh = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); return m; };

export function text(str, d, dist, { color = INK.white, x = 'center', y = 'middle', weight = 'medium', max, align, lh = 1.28 } = {}) {
  const t = new Text(); t.text = str; t.font = FONT[weight]; t.fontSize = size(d, dist); t.anchorX = x; t.anchorY = y; t.lineHeight = lh; if (max) t.maxWidth = size(max, dist); if (align) t.textAlign = align;
  t.material = light(color); t.userData.deg = d; t.userData.dist = dist; t.letterSpacing = weight === 'num' ? -.01 : .004; t.sync(); return t;
}
export const say = (t, s) => { if (t.text !== s) { t.text = s; t.sync(); } };

export function roundRect(w, h, r) { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s; }
export const rectGeo = (w, h, r) => new THREE.ShapeGeometry(roundRect(w, h, Math.min(r, w / 2, h / 2)), 10);
export function outlineGeo(w, h, r, t) { const s = roundRect(w, h, Math.min(r, w / 2, h / 2)); s.holes.push(roundRect(w - 2 * t, h - 2 * t, Math.max(.0001, Math.min(r, w / 2, h / 2) - t))); return new THREE.ShapeGeometry(s, 12); }

// The old way, kept for comparison: an opaque Android-style window. On this display it is a milky grey slab.
export function slab(wDeg, hDeg, dist, title) {
  const g = new THREE.Group(), w = size(wDeg, dist), h = size(hDeg, dist), r = size(1, dist);
  const bg = mesh(rectGeo(w, h, r), new THREE.MeshBasicMaterial({ color: '#8f969b', toneMapped: false, fog: false, transparent: true })); bg.renderOrder = -1; g.add(bg);
  if (title) { const t = text(title, .62, dist, { x: 'left', color: '#ffffff' }); t.position.set(-w / 2 + r, h / 2 - size(.95, dist), .004); g.add(t); g.add(mesh(new THREE.PlaneGeometry(w, size(.05, dist)), light('#fff', .4), 0, h / 2 - size(1.8, dist), .003)); }
  g.userData = { w, h }; return g;
}

// position by angle: az right, el up, in degrees, facing the viewer at the group's origin
export function place(o, az, el, dist) { const a = rad(az), e = rad(el); o.position.set(Math.sin(a) * Math.cos(e) * dist, Math.sin(e) * dist, -Math.cos(a) * Math.cos(e) * dist); o.rotation.set(e, -a, 0, 'YXZ'); return o; }

export function alpha(root, a) {
  root.visible = a > .004; if (!root.visible) return;
  root.traverse((o) => { const m = o.material; if (!m) return; if (o.userData.a === undefined) o.userData.a = 1; const v = a * o.userData.a; if (m.uniforms?.a && m.uniforms.rim) m.uniforms.a.value = v; else { if (m.userData.o === undefined) m.userData.o = m.opacity; m.opacity = m.userData.o * v; } });
}
export function free(root) { root.traverse((o) => { o.geometry?.dispose?.(); if (o.dispose) o.dispose(); else [].concat(o.material || []).forEach((m) => m.dispose?.()); }); root.removeFromParent(); }

// glyphs: small solid objects, one per idea. All fit a unit sphere of radius 1.
const tube = (pts, r, closed) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), closed, 'catmullrom', .1), 60, r, 10, closed);
export function glyph(kind, color) {
  const g = new THREE.Group(), V = (o) => volume(color, o);
  if (kind === 'people') { g.add(mesh(new THREE.SphereGeometry(.36, 28, 20), V(), 0, .42, 0)); const b = mesh(new THREE.SphereGeometry(.72, 32, 16, 0, 7, 0, Math.PI / 2), V(), 0, -.72, 0); b.scale.set(1, .92, .72); g.add(b); }
  if (kind === 'place') { const p = mesh(new THREE.ConeGeometry(.5, .95, 36, 1).rotateX(Math.PI), V(), 0, -.36, 0); g.add(p, mesh(new THREE.SphereGeometry(.53, 32, 20), V(), 0, .34, 0)); }
  if (kind === 'time') { g.add(mesh(new THREE.TorusGeometry(.74, .11, 14, 48), V())); g.add(mesh(new THREE.CapsuleGeometry(.07, .4, 4, 10), V({ body: .5 }), 0, .23, 0)); const h = mesh(new THREE.CapsuleGeometry(.07, .28, 4, 10), V({ body: .5 }), .16, -.06, 0); h.rotation.z = 2; g.add(h); }
  if (kind === 'media') { const H = [.5, .95, 1.5, .8, .45]; H.forEach((h, i) => { const b = mesh(new THREE.CapsuleGeometry(.1, h * .72, 5, 12), V({ body: .22 }), -.64 + i * .32, 0, 0); g.add(b); }); g.userData.bars = g.children; }
  if (kind === 'look') { const t = mesh(new THREE.TorusGeometry(.66, .1, 14, 48), V()); t.scale.set(1.25, .8, 1); g.add(t, mesh(new THREE.SphereGeometry(.3, 24, 18), V({ body: .3 }))); }
  if (kind === 'clear') { for (const s of [-1, 1]) { const b = mesh(new THREE.CapsuleGeometry(.1, 1.15, 5, 12), V({ body: .25 })); b.rotation.z = s * Math.PI / 4; g.add(b); } }
  if (kind === 'sun') { g.add(mesh(new THREE.SphereGeometry(.45, 28, 20), V({ body: .3 }))); }
  return g;
}

// a small bust made of contour rings, used for live calls: a person, not a video window
export function bust(color) {
  const g = new THREE.Group(), prof = [[.0, 1.0], [.2, .985], [.33, .9], [.385, .76], [.385, .6], [.35, .45], [.27, .32], [.175, .24], [.165, .12], [.24, .04], [.5, -.06], [.72, -.18], [.82, -.36], [.85, -.6]].map(([x, y]) => new THREE.Vector2(x, y));
  const c = new THREE.SplineCurve(prof), m = volume(color, { rim: 1.5, body: .03, key: .2 }); m.fragmentShader = m.fragmentShader.replace('varying vec3 n,v;', 'varying vec3 n,v; varying float y;').replace('gl_FragColor=', 'float l=abs(fract(y*17.)-.5)*2.; float w=fwidth(y*17.)*2.; o*=.28+1.5*smoothstep(.55+w,.55-w,l); o*=smoothstep(-.62,-.1,y); gl_FragColor='); m.vertexShader = m.vertexShader.replace('varying vec3 n,v;', 'varying vec3 n,v; varying float y;').replace('{', '{ y=position.y;');
  const head = mesh(new THREE.LatheGeometry(c.getPoints(70), 48), m); head.scale.z = .78; g.add(head); return g;
}

// tiny earcons, so a pinch feels like it did something
let ac, vol = .05; export const sound = { on: true };
export function blip(kind) {
  if (!sound.on) return; try { ac ||= new AudioContext(); if (ac.state === 'suspended') ac.resume(); } catch { return; }
  const seq = { tap: [[1240, 0, .05]], hover: [[820, 0, .02]], open: [[620, 0, .08], [930, .05, .1]], close: [[700, 0, .07], [470, .05, .09]], arrive: [[660, 0, .16], [990, .12, .28]], warn: [[440, 0, .09], [440, .14, .09], [440, .28, .12]], done: [[880, 0, .12], [880, .18, .12], [1175, .36, .3]] }[kind] || [];
  for (const [f, at, d] of seq) { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = kind === 'warn' ? 'triangle' : 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(kind === 'hover' ? vol * .3 : vol, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + .02); }
}
export { INK, RULES, THREE, tube };
