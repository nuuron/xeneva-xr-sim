import * as THREE from 'three';
import { buildCity, route, NODES, STREETS } from './world/city.js';
import { makeSky, TIMES } from './world/sky.js';
import { makeMovers, person } from './world/movers.js';
import { Display } from './display.js';
import { Hand, Webcam } from './hand.js';
import { blip, sound, damp, wrap, clamp, rad, deg, smooth, INK, RULES, text, say, light, mesh, size, alpha, free } from './ui/kit.js';
import { heading } from './ui/features/heading.js'; import { routeF } from './ui/features/route.js'; import { messages } from './ui/features/messages.js'; import { menu, ITEMS } from './ui/features/menu.js'; import { things } from './ui/features/things.js'; import { see } from './ui/features/see.js'; import { warn } from './ui/features/warn.js';
import { edge } from './ui/features/edge.js'; import { captions } from './ui/features/captions.js'; import { outlineGeo } from './ui/kit.js'; import { runCompare } from './compare.js';
import { makeTour } from './tour.js'; import { makePanel } from './panel.js';

export const SLOTS = { heading, route: routeF, messages, menu, things, see, edge, captions, warn };
export const LOOKS = {
  xeneva: { label: 'Xeneva', note: 'Empty until you need it. Things live in the world, at the edge of sight, or over your palm.', set: { heading: 'skyline', route: 'guide', messages: 'bead', menu: 'palm', things: 'volumes', see: 'ask', warn: 'arc', edge: 'fold', captions: 'person' } },
  game: { label: 'Shooter', note: 'What games settled on: compass line, ground markers, subtitles, a pinch wheel.', set: { heading: 'strip', route: 'ground', messages: 'line', menu: 'ring', things: 'volumes', see: 'glance', warn: 'arc', edge: 'arrow', captions: 'subtitle' } },
  phone: { label: 'Phone', note: 'Android panels floating in the air. Here so you can see what we are avoiding.', set: { heading: 'minimap', route: 'card', messages: 'card', menu: 'grid', things: 'flat', see: 'all', warn: 'centre', edge: 'cut', captions: 'window' } },
};
const DEF = { look: 'xeneva', slots: { ...LOOKS.xeneva.set }, time: 'dusk', view: 'lens', sixdof: false, diag: 36, nits: 600, tint: .8, lag: 0, occlude: false, edge: true, uiOnly: false, sound: true };
const S = structuredClone(DEF); try { const o = location.search.includes('test') ? {} : JSON.parse(localStorage.xeneva || '{}'); Object.assign(S, o, { slots: { ...DEF.slots, ...o.slots } }); for (const k in SLOTS) if (!SLOTS[k].variants[S.slots[k]]) S.slots[k] = DEF.slots[k]; if (LOOKS[S.look]) S.slots = { ...LOOKS[S.look].set }; } catch {}
const TEST = location.search.includes('test'), save = () => { if (!TEST) try { localStorage.xeneva = JSON.stringify(S); } catch {} };

const canvas = document.getElementById('c'), view = document.getElementById('view');
const R = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.NoToneMapping;
const world = new THREE.Scene(), ui = new THREE.Scene(), eye = new THREE.PerspectiveCamera(60, 1, .04, 700), uiCam = new THREE.PerspectiveCamera(20, 16 / 9, .04, 700);
await Promise.all(['500', '600'].map((w) => document.fonts.load(`${w} 20px "Hanken Grotesk"`))).catch(() => {});
const city = buildCity(world), sky = makeSky(world, R, city), movers = makeMovers(world), display = new Display(R), hand = new Hand(world), webcam = new Webcam();
city.tags.push({ id: 'riya', name: 'Riya', kind: 'look', pos: new THREE.Vector3(7.5, 1.05, -8.24), w: .6, h: 1, facts: ['Waiting for you'] });
city.speaker = new THREE.Vector3(7.5, 1.62, 1.9); city.colliders.push([7.25, 1.65, 7.75, 2.15]);
const avatar = person(4); world.add(avatar);

const me = { pos: new THREE.Vector3(6.7, 1.65, 21), yaw: 0, pitch: 0, v: new THREE.Vector3(), walked: 0 }, keys = new Set();
const headG = new THREE.Group(), bodyG = new THREE.Group(); ui.add(headG, bodyG);
const ctx = {
  ui, headG, bodyG, t: 0, calm: 1, quiet: 1, walking: 0, sixdof: S.sixdof, focus: null, nav: null, hazard: null, cursor: { x: 0, y: 0 }, menu: { open: false, sel: -1 }, gps: new THREE.Vector3(), eyeReal: me.pos, world: city,
  head: { pos: new THREE.Vector3(), quat: new THREE.Quaternion(), heading: 0, pitch: 0, turn: 0, fwd: new THREE.Vector3() }, lens: { hx: 15.8, hy: 9 },
  app: { route: null, message: null, call: null, items: [], seen: null, speech: null }, edgeFade: () => 1,
  clock: () => ({ day: '12:40', dusk: '17:52', night: '21:15' })[S.time],
  angleTo(o, az = 0) { const v = o.getWorldPosition(new THREE.Vector3()).sub(ctx.head.pos); if (az) v.applyAxisAngle(new THREE.Vector3(0, 1, 0), -rad(az)); return deg(v.angleTo(ctx.head.fwd)); },
  sideOf: () => 1, sees: (t) => t.seen !== false,
  marks() { const p = ctx.gps, mk = (id, label, color, x, z, keep) => ({ id, label, color, keep, dist: Math.hypot(x - p.x, z - p.z), heading: deg(Math.atan2(x - p.x, -(z - p.z))) }), a = []; if (ctx.app.route) a.push(mk('dest', 'Museum', INK.place, 36, -40, true)); a.push(mk('riya', 'Riya', INK.people, 7.5, -8.2)); return a; },
};

// ---------- features
const live = {};
function mount(slot) { const v = SLOTS[slot].variants[S.slots[slot]]; if (live[slot]) { live[slot].dispose?.(); (live[slot].roots || [live[slot].root]).filter(Boolean).forEach(free); } live[slot] = v.create(ctx); if (slot === 'menu') ctx.menu.open = false; }
function mountAll() { Object.keys(SLOTS).forEach(mount); }

// ---------- actions
let uid = 1; const ray = new THREE.Raycaster();
const surface = (dir, far) => { ray.set(me.pos, dir); ray.far = far; return ray.intersectObjects(city.solids.filter((m) => !m.isInstancedMesh), false)[0]; };
const toUI = (p) => p.clone().sub(me.pos).add(ctx.head.pos); // real-world point -> tracked space
function spot(tag) { const d = ctx.head.fwd.clone(), h = tag ? null : surface(d, 3.4); if (tag) return toUI(tag.pos.clone().add(new THREE.Vector3(0, tag.h / 2 + .03, 0))); if (h && h.face.normal.y > .6) return toUI(h.point); const f = new THREE.Vector3(d.x, 0, d.z).normalize(); const side = ctx.app.items.length % 2 ? -.3 : .3; return toUI(me.pos.clone().addScaledVector(f, 1.9).add(new THREE.Vector3(-f.z * side, -.2 + Math.max(-.3, d.y), f.x * side))); }
const TEXTS = ['Got us a table outside', 'Bring the blue book?', 'No rush, coffee is good here']; let tn = 0;
function act(a, x) {
  const A = ctx.app;
  switch (a) {
    case 'message': A.message = { who: 'Riya', text: TEXTS[tn++ % 3], t: ctx.t }; blip('arrive'); break;
    case 'reply': if (A.message) { A.message.sent = x; A.message.t = ctx.t; blip('tap'); const m = A.message; setTimeout(() => { m.done = true; }, 1900); } break;
    case 'call': A.call = { who: 'Dev', state: 'ringing', since: ctx.t }; if (A.message) A.message.done = true; blip('arrive'); break;
    case 'answer': if (A.call) { A.call.state = 'live'; A.call.at = ctx.t; blip('open'); } break;
    case 'dial': A.call = { who: 'Dev', state: 'live', at: ctx.t }; blip('open'); break;
    case 'hangup': A.call = null; blip('close'); break;
    case 'route': A.route = A.route ? null : { label: 'Museum of Light' }; blip(A.route ? 'open' : 'close'); navAt = 0; break;
    case 'timer': A.items.push({ id: uid++, type: 'timer', pos: spot(x?.tag), from: me.pos.clone(), t0: ctx.t, dur: x?.dur || 180 }); blip('open'); break;
    case 'music': { const m = A.items.find((i) => i.type === 'music'); if (m) A.items.splice(A.items.indexOf(m), 1); else A.items.push({ id: uid++, type: 'music', pos: spot(), from: me.pos.clone(), playing: true, vol: .6 }); blip(m ? 'close' : 'open'); break; }
    case 'speak': A.speech = { who: 'Shopkeeper', from: 'Japanese', t: ctx.t, lines: ['Welcome, have a look around', 'The old maps are upstairs', 'Everything on this table is half price'] }; break;
    case 'photo': { flash = 1; blip('tap'); A.items.push({ id: uid++, type: 'photo', shot: display.capture(T.exp * .82), pos: spot(), from: me.pos.clone() }); if (A.items.filter((i) => i.type === 'photo').length > 4) { const o = A.items.find((i) => i.type === 'photo'); A.items.splice(A.items.indexOf(o), 1); } break; }
    case 'thing': if (x.type === 'photo') { A.items.splice(A.items.indexOf(x), 1); blip('close'); } else if (x.type === 'music') { x.playing = !x.playing; blip('tap'); } else if (ctx.t - x.t0 >= x.dur) { A.items.splice(A.items.indexOf(x), 1); blip('close'); } else blip('tap'); break;
    case 'bike': movers.startBike(me.pos); break;
    case 'clear': Object.assign(A, { route: null, message: null, call: null, items: [], seen: null, speech: null }); ctx.menu.open = false; blip('close'); break;
    case 'menu': ctx.menu.open = x ?? !ctx.menu.open; ctx.cursor.x = ctx.cursor.y = 0; ctx.menu.sel = -1; blip(ctx.menu.open ? 'open' : 'close'); break;
    case 'pick': { const i = ctx.menu.sel; ctx.menu.open = false; if (i < 0) { blip('close'); break; } const id = S.slots.menu === 'grid' ? ['people', 'place', 'time', 'media'][i] : ITEMS[i]?.id; act({ people: 'dial', place: 'route', time: 'timer', media: 'music' }[id] || 'clear'); break; }
  }
  panel?.sync();
}
ctx.do = act;

// ---------- pinch: the same press/release whether it came from the mouse, the F key or the webcam
const press = { down: false, t: 0, target: null, dist: 1, drag: null, opened: false };
function pinchDown() { if (press.down) return; Object.assign(press, { down: true, t: ctx.t, target: ctx.focus, drag: null, opened: false }); }
function pinchUp() {
  if (!press.down) return; press.down = false; const held = ctx.t - press.t;
  if (press.drag) { press.drag.held = false; press.drag.from = me.pos.clone(); press.drag = null; blip('tap'); return; }
  if (ctx.menu.open) return act('pick'); if (press.target && held < .6) { press.target.pinch?.(); panel.sync(); }
}
function holding() {
  if (!press.down) return; const held = ctx.t - press.t;
  if (!press.drag && press.target?.drag && held > .28) { press.drag = press.target.drag; press.drag.held = true; press.dist = clamp(press.drag.pos.distanceTo(ctx.head.pos), .6, 5); blip('hover'); }
  if (!press.drag && !press.target && !ctx.menu.open && held > .28 && live.menu.mode === 'ring' && !looking) { act('menu', true); press.opened = true; }
  if (press.drag) { const h = surface(ctx.head.fwd, 5); press.drag.pos.lerp(h ? toUI(h.point.addScaledVector(h.face.normal, h.face.normal.y > .6 ? 0 : .14)) : ctx.head.pos.clone().addScaledVector(ctx.head.fwd, press.dist), .35); }
}

// ---------- mouse and keys
let looking = false, dragPx = 0, ptr = null; const turn = (dx, dy, k) => { tour.stop(); me.yaw -= dx * k; me.pitch = clamp(me.pitch - dy * k, -1.35, 1.35); };
canvas.addEventListener('pointerdown', (e) => { canvas.focus(); canvas.setPointerCapture(e.pointerId); ptr = e.pointerId; dragPx = 0; looking = false; if (e.button === 0) pinchDown(); });
canvas.addEventListener('pointermove', (e) => {
  const z = deg(Math.atan(Math.tan(rad(eye.fov / 2)) * 2 / canvas.clientHeight));
  if (ctx.menu.open) { ctx.cursor.x = clamp(ctx.cursor.x + e.movementX * z, -13, 13); ctx.cursor.y = clamp(ctx.cursor.y - e.movementY * z, -7.5, 7.5); return; }
  if (ptr === null) return; dragPx += Math.abs(e.movementX) + Math.abs(e.movementY); if (dragPx > 5 && !press.drag) { looking = true; if (press.target && !press.target.drag) press.target = null; } turn(e.movementX, e.movementY, rad(z) * 1.15);
});
const up = () => { if (ptr === null) return; ptr = null; if (looking && !press.drag && !ctx.menu.open) press.down = false; else pinchUp(); looking = false; }; canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
canvas.addEventListener('wheel', (e) => { e.preventDefault(); if (ctx.focus?.wheel) ctx.focus.wheel(-Math.sign(e.deltaY)); else if (S.view === 'outside') out.r = clamp(out.r * (1 + Math.sign(e.deltaY) * .08), 2, 22); }, { passive: false });
const typing = (e) => /INPUT|SELECT|TEXTAREA/.test(e.target.tagName);
addEventListener('keydown', (e) => { if (typing(e) || e.metaKey || e.ctrlKey) return; const k = e.key.toLowerCase(); if ('wasd'.includes(k) || k.startsWith('arrow')) { tour.stop(); keys.add(k); e.preventDefault(); } if (k === 'shift') keys.add(k); if (e.repeat) return; if (k === 'q') act('menu'); if (k === 'f') pinchDown(); if (k === 'e') ringNext(); if (k === 'enter' && (e.target === canvas || e.target === document.body)) { if (ctx.menu.open) act('pick'); else { ctx.focus?.pinch?.(); panel.sync(); } } if (k === 'escape') { tour.stop(); if (ctx.menu.open) act('menu', false); } });
addEventListener('keyup', (e) => { const k = e.key.toLowerCase(); keys.delete(k); if (k === 'f') pinchUp(); }); addEventListener('blur', () => keys.clear());

// ---------- settings
let T = TIMES.dusk, panel, navAt = 0; const out = { r: 6 };
function set(k, v) { S[k] = v; if (k === 'look') { S.slots = { ...LOOKS[v].set }; mountAll(); } if (k === 'time') T = sky.set(v); if (k === 'sixdof') { ctx.sixdof = v; ctx.head.pos.copy(me.pos); ctx.app.items.forEach((i) => { i.from = me.pos.clone(); }); } if (k === 'sound') sound.on = v; if (k === 'diag') { lensFrom(v); mountAll(); } save(); panel?.sync(); }
function setSlot(slot, v) { S.slots[slot] = v; S.look = Object.keys(LOOKS).find((l) => Object.entries(LOOKS[l].set).every(([a, b]) => S.slots[a] === b)) || 'mix'; mount(slot); save(); panel?.sync(); }
let lensT; function lensFrom(d) { lensT = Display.fov(d); ctx.lens.hx = deg(Math.atan(lensT.tx)); ctx.lens.hy = deg(Math.atan(lensT.ty)); uiCam.fov = ctx.lens.hy * 2; uiCam.updateProjectionMatrix(); }
async function setCam(on, status) { const v = document.getElementById('cam'); if (!on) { webcam.stop(); v.hidden = true; return false; } try { await webcam.start(status); v.srcObject = webcam.stream; v.play(); v.hidden = false; return true; } catch (e) { webcam.stop(); status(e.name === 'NotAllowedError' ? 'The camera is blocked here. Open localhost:5180 in Chrome, then allow the camera.' : `Could not start hand tracking: ${e.message}`); return false; } }

// ---------- reticle: shown only when something nearby can be pinched
const ret = new THREE.Group(), dot = mesh(new THREE.CircleGeometry(size(.16, 2), 20), light(INK.white)), hint = text('', RULES.textMin + .04, 2, { y: 'top' }); hint.position.y = -size(1.5, 2); ret.add(dot, hint); ret.position.z = -2; headG.add(ret); let retA = 0;

// ring or temple touchpad: E steps through what can be picked, Enter picks it. No hand in the air, no aiming.
let ringT = null, ringAt = 0, ringYaw = 0, flash = 0;
function ringNext() {
  if (ctx.menu.open) { const n = (ctx.menu.sel + 1 + 4) % 4, m = live.menu.mode; if (m === 'palm') ctx.cursor.x = [-9.6, -3.2, 3.2, 9.6][n]; else if (m === 'ring') [ctx.cursor.x, ctx.cursor.y] = [[0, 4], [4, 0], [0, -4], [-4, 0]][n]; else [ctx.cursor.x, ctx.cursor.y] = [-9 + n * 6, 2.9]; return; }
  const c = Object.values(live).flatMap((f) => f.targets).filter((t) => t.on() && !t.global && ctx.angleTo(t.obj) < ctx.lens.hx); if (!c.length) return act('menu', true); ringT = c[(c.indexOf(ringT) + 1) % c.length]; ringAt = ctx.t; ringYaw = me.yaw; blip('hover');
}
const shutter = mesh(outlineGeo(size(27, 2), size(15, 2), size(.6, 2), size(.12, 2)), light(INK.white), 0, 0, -2); headG.add(shutter);
function focus() {
  if (ringT && (!ringT.on() || ctx.t - ringAt > 5 || Math.abs(me.yaw - ringYaw) > .12)) ringT = null;
  if (ringT && !ctx.menu.open && !press.drag) { ctx.focus = ringT; ctx.near = 0; return; }
  let best = null, bs = 99, near = 99; const p = new THREE.Vector3();
  if (!ctx.menu.open) for (const f of Object.values(live)) for (const t of f.targets) { if (!t.on()) continue; if (t.global) { if (bs === 99) { best = t; } continue; } t.obj.getWorldPosition(p).sub(ctx.head.pos); const a = deg(p.angleTo(ctx.head.fwd)) - (t.size ? t.size() : t.r), s = a + (t.weak ? 1.2 : 0); near = Math.min(near, a); if (a < RULES.lookTol && s < bs) { bs = s; best = t; } }
  if (press.drag) return; if (best !== ctx.focus && best && !best.global && !best.weak) blip('hover'); ctx.focus = best; ctx.near = near;
}

// ---------- frame
const hist = [], clock = new THREE.Clock(), E = new THREE.Euler(0, 0, 0, 'YXZ'); let body = { yaw: 0, pitch: 0 }, seeI = 0, palmT = 0, lostT = 0, fistT = 0, palmX = 0, mAt = 0, fps = 60;
function collide(p) { const r = .24; for (const [a, b, c, d] of city.colliders) if (p.x > a - r && p.x < c + r && p.z > b - r && p.z < d + r) { const q = [p.x - (a - r), c + r - p.x, p.z - (b - r), d + r - p.z], m = Math.min(...q), i = q.indexOf(m); if (i === 0) p.x = a - r; if (i === 1) p.x = c + r; if (i === 2) p.z = b - r; if (i === 3) p.z = d + r; } p.x = clamp(p.x, -70, 70); p.z = clamp(p.z, -90, 61); }

function tick(dt) {
  ctx.t += dt; tour.update(dt);
  const f = (keys.has('w') || keys.has('arrowup')) - (keys.has('s') || keys.has('arrowdown')), s = (keys.has('d') || keys.has('arrowright')) - (keys.has('a') || keys.has('arrowleft')), sp = keys.has('shift') ? 3.6 : 1.5, want = new THREE.Vector3(s, 0, -f); if (want.lengthSq()) want.normalize().multiplyScalar(sp).applyAxisAngle(new THREE.Vector3(0, 1, 0), me.yaw); if (tour.walk) want.copy(tour.walk);
  me.v.x = damp(me.v.x, want.x, 9, dt); me.v.z = damp(me.v.z, want.z, 9, dt); const bx = me.pos.x, bz = me.pos.z; me.pos.x += me.v.x * dt; me.pos.z += me.v.z * dt; collide(me.pos); const step = Math.hypot(me.pos.x - bx, me.pos.z - bz), v = step / Math.max(dt, 1e-4); me.walked += step; ctx.walking = damp(ctx.walking, clamp(v / 1.3), 4, dt);
  const road = Math.abs(me.pos.x) < 4.4 || (me.pos.z < -26.1 && me.pos.z > -33.9); me.pos.y = damp(me.pos.y, 1.65 - (road ? .14 : 0) + Math.sin(me.walked * 4.4) * .014 * ctx.walking, 14, dt);
  E.set(me.pitch, me.yaw, 0); eye.position.copy(me.pos); eye.quaternion.setFromEuler(E);
  // tracked pose: optional lag, and position only when 6DoF is on
  hist.push({ t: ctx.t, p: me.pos.clone(), y: me.yaw, x: me.pitch }); while (hist.length > 2 && hist[1].t < ctx.t - S.lag / 1000) hist.shift(); const h = S.lag ? hist[0] : hist[hist.length - 1], H = ctx.head; if (ctx.sixdof) H.pos.copy(h.p); E.set(h.x, h.y, 0); H.quat.setFromEuler(E); H.fwd.set(0, 0, -1).applyQuaternion(H.quat); const nh = wrap(-deg(h.y)); H.turn = damp(H.turn, Math.abs(wrap(nh - H.heading)) / Math.max(dt, .001), 6, dt); H.heading = nh; H.pitch = deg(h.x);
  headG.position.copy(H.pos); headG.quaternion.copy(H.quat); const lazy = (c, w, dz) => { const d = wrap(w - c); return Math.abs(d) > dz ? c + (d - Math.sign(d) * dz) * Math.min(1, dt * 7) : c; }; body.yaw = lazy(body.yaw, deg(h.y), 17); body.pitch = lazy(body.pitch, H.pitch, 10); bodyG.position.copy(H.pos); E.set(rad(body.pitch), rad(body.yaw), 0); bodyG.quaternion.setFromEuler(E);
  // coarse positioning when there is no 6DoF: a slow wander of about two metres
  ctx.gps.copy(me.pos); if (!ctx.sixdof) { ctx.gps.x += Math.sin(ctx.t * .13) * 1.5 + Math.sin(ctx.t * .31) * .6; ctx.gps.z += Math.cos(ctx.t * .11) * 1.8; }
  navAt -= dt; if (!ctx.app.route) ctx.nav = null; else if (navAt <= 0 || !ctx.nav) { navAt = .2; const n = route(ctx.gps.x, ctx.gps.z, 'f'); let d = 0, c = null; for (let i = 1; i < n.pts.length - 1 && !c; i++) { const [a, b, e] = [n.pts[i - 1], n.pts[i], n.pts[i + 1]]; d += Math.hypot(b[0] - a[0], b[1] - a[1]); const t = wrap(deg(Math.atan2(e[0] - b[0], -(e[1] - b[1])) - Math.atan2(b[0] - a[0], -(b[1] - a[1])))); if (Math.abs(t) > 35 && d > 1.2) c = { x: b[0], z: b[1], dist: d, turn: t, street: STREETS[`${n.names[i]}>${n.names[i + 1]}`] || 'the path' }; } n.corner = c; ctx.nav = n; if (n.length < 4) { act('route'); blip('done'); } }
  const hz = movers.hazard; ctx.hazard = null; if (hz.active) { const dx = hz.pos.x - me.pos.x, dz = hz.pos.z - me.pos.z, d = Math.hypot(dx, dz); if (d < 23 && dz > -5) { ctx.hazard = { dist: d, heading: deg(Math.atan2(dx, -dz)) }; if (!hz.said) { blip('warn'); hz.said = true; } } } else hz.said = false;
  ctx.calm = damp(ctx.calm, ctx.hazard && S.slots.warn === 'arc' ? .1 : 1, ctx.hazard ? 12 : 3, dt); const busy = ctx.menu.open || ctx.app.seen || ctx.focus?.item || (ctx.app.message?.open && !ctx.app.message.done); ctx.quiet = damp(ctx.quiet, busy ? .12 : 1, 6, dt); for (const i of ctx.app.items) if (i.type === 'timer' && !i.rang && ctx.t - i.t0 >= i.dur) { i.rang = true; blip('done'); }
  if (Math.floor(ctx.t * 12) !== seeI) { seeI = Math.floor(ctx.t * 12); const t = city.tags[seeI % city.tags.length], d = t.pos.distanceTo(me.pos); if (d < 36) { const b = surface(t.pos.clone().sub(me.pos).normalize(), d - .5); t.seen = !b; } else t.seen = false; }
  // hands
  webcam.step(performance.now()); const tr = webcam.tracking; if (tr) { hand.right = webcam.right; hand.setJoints(webcam.pts); const was = hand.grip.pinch, g = hand.read(); if (g.pinch && !was) pinchDown(); if (!g.pinch && was) pinchUp(); palmT = g.palm ? palmT + dt : 0; lostT = g.palm || g.pinch ? 0 : lostT + dt; if (palmT > .25 && !ctx.menu.open) { act('menu', true); palmX = hand.j[9].x; press.cam = true; } if (ctx.menu.open && press.cam) { if (!g.pinch) ctx.cursor.x = clamp((hand.j[9].x - palmX) * 110, -13, 13); if (lostT > .45) { act('menu', false); press.cam = false; } } fistT = g.fist ? fistT + dt : 0; if (fistT > .8) { fistT = -99; act('clear'); } if (!g.fist && fistT < 0) fistT = 0; }
  else { if (hand.grip.pinch && webcam.on) { hand.grip.pinch = false; pinchUp(); } const pose = press.down && !looking ? 'pinch' : ctx.menu.open ? (live.menu.mode === 'palm' ? 'palm' : 'ready') : ctx.focus && !ctx.focus.global ? 'ready' : 'rest'; hand.simulate(pose, dt, new THREE.Vector3(ctx.menu.open ? ctx.cursor.x * .002 : 0, ctx.menu.open && live.menu.mode !== 'palm' ? ctx.cursor.y * .002 : 0, 0)); }
  holding(); headG.updateMatrixWorld(true); bodyG.updateMatrixWorld(true); for (const k in live) live[k].update(dt); ui.updateMatrixWorld(true); focus();
  const F = ctx.focus; retA = damp(retA, !ctx.menu.open && !ctx.hazard && (F && !F.global || ctx.near < 4) ? (F ? 1 : .4) : 0, 11, dt); say(hint, F?.label?.() || ''); dot.scale.setScalar(F ? 1.35 - hand.pinchAmt * .6 : 1); alpha(ret, retA * ctx.calm);
  flash = Math.max(0, flash - dt * 2.2); shutter.scale.setScalar(.82 + flash * .18); alpha(shutter, smooth(flash, 0, .6));
  movers.update(dt, ctx.t, me.pos); sky.update(ctx.t, me.pos);
}
function draw() {
  const o = S.view === 'outside'; const ty = lensT.ty, asp = eye.aspect; let fov = S.view === 'eye' ? 58 : 2 * deg(Math.atan(Math.max(ty * 1.17, lensT.tx / asp * 1.08))); let cam = eye;
  eye.fov = Math.min(100, fov); let uc = uiCam; uiCam.position.copy(ctx.head.pos); uiCam.quaternion.copy(ctx.head.quat); uiCam.aspect = 16 / 9; uiCam.updateProjectionMatrix();
  hand.draw(me.pos, eye.quaternion, true); avatar.visible = o;
  if (o) { let p, clear = 0; for (const s of [-.75, .75, -.3, .3, -1.4, 1.4]) { const dir = new THREE.Vector3(Math.sin(me.yaw + s), .3, Math.cos(me.yaw + s)).normalize(), hit = surface(dir, out.r), L = hit ? hit.distance - .3 : out.r; if (L > clear + .5) { clear = L; p = me.pos.clone().addScaledVector(dir, L); } if (!hit) break; } out.p ? out.p.lerp(p, .12) : (out.p = p.clone()); p = out.p; avatar.position.set(me.pos.x, 0, me.pos.z); avatar.rotation.y = me.yaw + Math.PI; eye.fov = 48; eye.position.copy(p); eye.lookAt(me.pos.clone().add(new THREE.Vector3(-Math.sin(me.yaw) * 2, -.3, -Math.cos(me.yaw) * 2))); uc = eye.clone(); uc.position.add(ctx.head.pos).sub(me.pos); frus.position.copy(ctx.head.pos); frus.quaternion.copy(ctx.head.quat); frus.scale.set(lensT.tx * 2.2, lensT.ty * 2.2, 2.2); } frus.visible = o; cam.updateProjectionMatrix(); if (uc !== uiCam) { uc.updateProjectionMatrix(); uc.updateMatrixWorld(); }
  const gain = Math.min(S.time === 'night' ? .6 : 1, S.nits / (T.white * S.tint)) * S.tint ** .35; // dims itself at night
  display.render({ world, ui, eye, uiCam: uc, lens: lensT, outside: o, occlude: S.occlude, T: S.tint ** .35, exposure: T.exp, gain: o ? 1 : gain, edge: S.edge && !o, uiOnly: S.uiOnly, resX: 1920 });
}
const frus = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 1, 1, -1, 0, 0, 0, -1, 1, -1, 0, 0, 0, 1, -1, -1, 0, 0, 0, -1, -1, -1, 1, 1, -1, -1, 1, -1, -1, 1, -1, -1, -1, -1, -1, -1, -1, 1, -1, -1, 1, -1, -1, 1, 1, -1], 3)), new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: .5 })); ui.add(frus);

function resize() { const w = view.clientWidth, h = view.clientHeight, d = Math.min(devicePixelRatio, 2) * (w * h > 1.3e6 ? .8 : 1); R.setPixelRatio(d); R.setSize(w, h, false); eye.aspect = w / h; display.resize(w, h, d); }
new ResizeObserver(resize).observe(view);
const sim = { S, ctx, me, act, set, setSlot, setCam, display, hand, webcam, live, LOOKS, SLOTS, body, cap: null, tick, draw, get fps() { return fps; } }; window.sim = sim;
const tour = makeTour(sim); sim.tour = tour; panel = makePanel(sim, DEF);
lensFrom(S.diag); ctx.head.pos.copy(me.pos); sound.on = S.sound; T = sky.set(S.time); mountAll(); resize();
sim.compare = (say) => runCompare(sim, lensT, (on) => { sim.paused = on; hist.length = 0; navAt = 0; mAt = 0; }, say);
R.setAnimationLoop(() => { if (sim.paused) { clock.getDelta(); return; } const raw = clock.getDelta(), dt = Math.min(.05, raw); fps += (1 / Math.max(raw, .001) - fps) * .05; tick(dt); draw(); if (ctx.t - mAt > .4 && S.view !== 'outside') { mAt = ctx.t; display.measure(lensT).then(() => panel.meters()); } });
