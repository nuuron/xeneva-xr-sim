import { THREE, INK, light, mesh, size, text, RULES } from './kit.js';

// The drawing system for the Xeneva look: hairlines of constant angular width, cockpit numerals, one accent.
export const D = RULES.dist, HAIR = .075, BOLD = .15;
export const u = (d) => size(d, D); // degrees -> metres at the working distance

export function ribbon(pts, w, closed = false) {
  const n = pts.length, pos = [], idx = [], P = (i) => pts[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  for (let i = 0; i < n; i++) { const a = P(i - 1), b = P(i), c = P(i + 1); let x1 = b[0] - a[0], y1 = b[1] - a[1], x2 = c[0] - b[0], y2 = c[1] - b[1]; const l1 = Math.hypot(x1, y1), l2 = Math.hypot(x2, y2); if (l1 < 1e-9) { x1 = x2; y1 = y2; } if (l2 < 1e-9) { x2 = x1; y2 = y1; } const m1 = Math.hypot(x1, y1) || 1, m2 = Math.hypot(x2, y2) || 1; let nx = -(y1 / m1 + y2 / m2), ny = x1 / m1 + x2 / m2; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; const dot = Math.max(.35, nx * (-y1 / m1) + ny * (x1 / m1)), k = w / 2 / dot; pos.push(b[0] + nx * k, b[1] + ny * k, 0, b[0] - nx * k, b[1] - ny * k, 0); }
  for (let i = 0; i < (closed ? n : n - 1); i++) { const a = i * 2, b = ((i + 1) % n) * 2; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return g;
}
// everything below takes degrees
export const line = (pts, color = INK.white, w = HAIR, closed = false, o = 1) => mesh(ribbon(pts.map(([x, y]) => [u(x), u(y)]), u(w), closed), light(color, o));
export const arcPts = (r, a0, a1, n = 48, cx = 0, cy = 0) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
export const arc = (r, a0, a1, color, w = HAIR, o = 1) => line(arcPts(r, a0, a1, Math.max(6, Math.round(Math.abs(a1 - a0) / 5))), color, w, false, o);
export const circle = (r, color, w = HAIR, o = 1) => line(arcPts(r, 0, 360, 64).slice(0, 64), color, w, true, o);
export const word = (s, d = RULES.text, o = {}) => text(s, d, D, o);
export const num = (s, d = RULES.text, o = {}) => text(s, d, D, { weight: 'num', ...o });
export const at = (o, x, y, z = 0) => { o.position.set(u(x), u(y), z); return o; };
// a backing stroke in black: clears the UI behind it without darkening the world
export const corners = (w, h, L, color, t = HAIR) => { const g = new THREE.Group(); for (const [x, y] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) g.add(line([[x * w / 2 - x * L, y * h / 2], [x * w / 2, y * h / 2], [x * w / 2, y * h / 2 - y * L]], color, t)); return g; };

// Hairline icons on a 2 x 2 grid
const I = {
  comms: () => [[[-.9, .55], [.9, .55], [.9, -.4], [-.1, -.4], [-.5, -.85], [-.5, -.4], [-.9, -.4]], 'c', [[-.45, .22], [.45, .22]], [[-.45, -.07], [.15, -.07]]],
  nav: () => [[[0, .95], [.68, -.8], [0, -.42], [-.68, -.8]], 'c'],
  timer: () => [arcPts(.8, 0, 360, 40, 0, -.1).slice(0, 40), 'c', [[0, -.1], [0, .42]], [[-.25, .95], [.25, .95]]],
  media: () => [[[-.85, -.25], [-.85, .25]], [[-.43, -.6], [-.43, .6]], [[0, -.92], [0, .92]], [[.43, -.5], [.43, .5]], [[.85, -.22], [.85, .22]]],
  camera: () => [[[-.9, .5], [-.4, .5], [-.22, .78], [.22, .78], [.4, .5], [.9, .5], [.9, -.65], [-.9, -.65]], 'c', arcPts(.36, 0, 360, 28, 0, -.08).slice(0, 28), 'c'],
  scan: () => [arcPts(.3, 35, 145, 12, 0, -.65), arcPts(.8, 35, 145, 16, 0, -.65), arcPts(1.35, 35, 145, 20, 0, -.65)],
  mark: () => [[[0, .9], [.62, .28], [0, -.34], [-.62, .28]], 'c', [[0, -.34], [0, -.95]]],
  measure: () => [[[-.95, 0], [.95, 0]], [[-.95, -.38], [-.95, .38]], [[.95, -.38], [.95, .38]], [[-.32, -.16], [-.32, .16]], [[.32, -.16], [.32, .16]]],
  zoom: () => [arcPts(.6, 0, 360, 36, -.15, .15).slice(0, 36), 'c', [[.3, -.3], [.88, -.88]], [[-.42, .15], [.12, .15]], [[-.15, -.12], [-.15, .42]]],
  ask: () => [arcPts(.46, 170, -62, 20, 0, .42), [[.21, .02], [0, -.2], [0, -.42]], [[0, -.78], [0, -.9]]],
  call: () => [[[-.82, .62], [-.5, .9], [-.18, .42], [-.4, .16], [.16, -.4], [.42, -.18], [.9, -.5], [.62, -.82], [.2, -.8], [-.8, .2]], 'c'],
  end: () => [[[-.6, -.6], [.6, .6]], [[-.6, .6], [.6, -.6]]],
  play: () => [[[-.5, .72], [.75, 0], [-.5, -.72]], 'c'], next: () => [[[-.75, .6], [.2, 0], [-.75, -.6]], 'c', [[.6, .6], [.6, -.6]]],
  up: () => [[[-.6, 0], [.6, 0]], [[0, -.6], [0, .6]]], down: () => [[[-.6, 0], [.6, 0]]],
  record: () => [arcPts(.8, 0, 360, 40).slice(0, 40), 'c', arcPts(.28, 0, 360, 20).slice(0, 20), 'c'],
  bus: () => [[[-.7, .8], [.7, .8], [.7, -.55], [-.7, -.55]], 'c', [[-.7, .08], [.7, .08]], [[-.42, -.55], [-.42, -.85]], [[.42, -.55], [.42, -.85]]],
  home: () => [[[-.85, .05], [0, .82], [.85, .05]], [[-.6, .2], [-.6, -.75], [.6, -.75], [.6, .2]]],
  cup: () => [[[-.7, .45], [.4, .45], [.3, -.6], [-.6, -.6]], 'c', arcPts(.28, 80, -80, 12, .42, .02)], museum: () => [[[-.9, .32], [0, .85], [.9, .32]], 'c', [[-.55, .2], [-.55, -.55]], [[0, .2], [0, -.55]], [[.55, .2], [.55, -.55]], [[-.9, -.75], [.9, -.75]]],
};
export function icon(name, s = 1, color = INK.white, w = .1) { const g = new THREE.Group(), L = (I[name] || I.mark)(); L.forEach((p, i) => { if (p === 'c') return; g.add(line(p.map(([x, y]) => [x * s, y * s]), color, w, L[i + 1] === 'c')); }); return g; }
export const tint = (g, color) => g.traverse((o) => o.material?.color?.set(color));
