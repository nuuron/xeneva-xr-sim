import * as THREE from 'three';
import { rng, tex, Batch } from './util.js';

// Fixed test world. -z is north, +x is east. Units are metres.
// Nothing in here knows about the UI: the world stays put while the interface changes.

const std = (o, scale) => { const m = new THREE.MeshStandardMaterial({ roughness: 0.85, ...o }); if (scale) m.userData.scale = scale; return m; };

function speckle(c, w, h, r, n, a, dark = true) {
  for (let i = 0; i < n; i++) {
    c.fillStyle = `rgba(${dark ? '0,0,0' : '255,255,255'},${r() * a})`;
    const s = 1 + r() * 2.5; c.fillRect(r() * w, r() * h, s, s);
  }
}

// Rooms behind the glass: each window pane traces a ray into a small box room, so shops have depth as you walk past.
function rooms(mat, W, H, y0, kind) {
  mat.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 rP; varying vec3 rN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nrP=(modelMatrix*vec4(position,1.)).xyz; rN=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 rP; varying vec3 rN; float rh(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); }
      vec3 room(vec3 P,vec3 N){ vec3 v=normalize(P-cameraPosition); bool ax=abs(N.x)>.5; if(abs(N.y)>.5) return vec3(0.); vec3 d=ax?vec3(v.z,v.y,abs(v.x)):vec3(v.x,v.y,abs(v.z)); vec2 q=vec2(ax?P.z:P.x,P.y-${y0.toFixed(2)}); vec2 S=vec2(${W.toFixed(2)},${H.toFixed(2)}),id=floor(q/S),l=q-id*S; float D=${kind === 'shop' ? '4.2' : '3.4'}; id+=floor(P.xz/40.)*7.;
        vec2 t2=vec2((step(0.,d.x)*S.x-l.x)/(abs(d.x)<1e-4?1e-4:d.x),(step(0.,d.y)*S.y-l.y)/(abs(d.y)<1e-4?1e-4:d.y)); float tz=D/max(d.z,1e-3),t=min(min(t2.x,t2.y),tz); vec3 h=vec3(l,0.)+d*t; float r=rh(id),fall=1./(1.+.16*h.z*h.z); vec3 c;
        if(t==tz){ float row=floor(h.y/.42),col=floor(h.x*6.+rh(vec2(row,id.x))*4.),b=rh(vec2(col,row)+id); vec3 it=mix(vec3(.2,.1,.07),vec3(.5,.42,.3),b)*(.45+b*.7); float sh=step(.07,fract(h.y/.42)),fill=step(fract(h.y/.42),.45+.5*rh(vec2(col,row+9.))); ${kind === 'shop' ? "c=mix(vec3(.1,.07,.05),it,sh*fill*step(.35,h.y)*step(h.y,2.35)); if(h.y>2.35) c=vec3(.42,.34,.25);" : "c=mix(vec3(.55,.45,.34),vec3(.34,.3,.28),r); if(abs(h.x-S.x*.5)<.5&&abs(h.y-1.5)<.35) c*=.45;"} }
        else if(t==t2.y){ if(d.y>0.){ float g=smoothstep(.16,.1,abs(h.x-S.x*.5))*step(.35,fract(h.z*.55)); c=vec3(.4,.34,.27)+g*vec3(3.,2.5,1.8); } else c=vec3(.2,.13,.085); }
        else { ${kind === 'shop' ? 'float row=floor(h.y/.42),col=floor(h.z*6.+rh(vec2(row,id.x+3.))*4.),b=rh(vec2(col,row)+id+5.); vec3 it=mix(vec3(.15,.09,.07),vec3(.36,.31,.24),b)*(.45+b*.6); c=mix(vec3(.085,.06,.045),it,step(.07,fract(h.y/.42))*step(fract(h.y/.42),.45+.5*rh(vec2(col,row+9.)))*step(.35,h.y)*step(h.y,2.35)*step(.35,h.z)); if(h.y>2.35) c=vec3(.3,.25,.19);' : 'c=mix(vec3(.46,.37,.27),vec3(.3,.25,.2),smoothstep(0.,D,h.z));'} } ${kind === 'shop' ? 'float ctr=0.; { float tt=(1.5)/max(d.z,1e-3); vec3 k=vec3(l,0.)+d*tt; if(tt<t&&k.y<1.02&&k.y>0.&&abs(k.x-S.x*.5)<S.x*.36){ c=k.y>.95?vec3(.5,.4,.28):vec3(.13,.09,.065); fall=.75; } }' : 'if(l.x<S.x*(.2+.14*r)||l.x>S.x*(.8-.14*r)) c=vec3(.5,.42,.34)*(.75+.25*sin(l.x*60.));'}
        return c*fall*(.65+.6*r)*1.25; }`).replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance*=room(rP,rN);');
  }; mat.customProgramCacheKey = () => 'room' + kind; return mat;
}

function materials() {
  const r = rng(4);
  const asphalt = tex(512, 512, (c, w, h) => { c.fillStyle = '#4d5156'; c.fillRect(0, 0, w, h); speckle(c, w, h, r, 9000, .3); speckle(c, w, h, r, 5000, .14, false); });
  const paving = tex(512, 512, (c, w, h) => {
    c.fillStyle = '#8b8780'; c.fillRect(0, 0, w, h);
    const n = 4, s = w / n;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const l = 168 + r() * 26; c.fillStyle = `rgb(${l + 5},${l},${l - 8})`;
      c.fillRect(x * s + 2, y * s + 2, s - 4, s - 4);
    }
    speckle(c, w, h, r, 7000, .14);
  });
  const brick = (base) => tex(512, 512, (c, w, h) => {
    c.fillStyle = '#b5aa9c'; c.fillRect(0, 0, w, h);
    const bh = 32, bw = 85.333; const col = new THREE.Color(base), q = new THREE.Color();
    for (let y = 0; y < h / bh; y++) for (let x = -1; x < 7; x++) {
      q.copy(col).offsetHSL(0, (r() - .5) * .08, (r() - .5) * .08);
      c.fillStyle = `#${q.getHexString()}`; c.fillRect(x * bw + (y % 2) * bw / 2 + 2, y * bh + 2, bw - 4, bh - 4);
    }
    speckle(c, w, h, r, 6000, .15);
  });
  const plaster = (base) => tex(512, 512, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(${r() > .5 ? '0,0,0' : '255,255,255'},.018)`; c.beginPath(); c.ellipse(r() * w, r() * h, 30 + r() * 90, 20 + r() * 60, 0, 0, 7); c.fill(); }
    speckle(c, w, h, r, 4000, .06);
  });
  const wood = tex(512, 512, (c, w, h) => {
    for (let i = 0; i < 6; i++) {
      const l = 120 + r() * 34; c.fillStyle = `rgb(${l + 42},${l + 4},${l - 38})`; c.fillRect(i * w / 6, 0, w / 6 - 2, h);
      for (let k = 0; k < 26; k++) { c.fillStyle = `rgba(60,30,10,${r() * .13})`; c.fillRect(i * w / 6 + r() * w / 6, 0, 1 + r() * 2, h); }
    }
  });
  const grass = tex(512, 512, (c, w, h) => {
    c.fillStyle = '#6f8a4a'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { const l = r(); c.strokeStyle = `rgba(${70 + l * 80},${105 + l * 70},${45 + l * 30},.5)`; const x = r() * w, y = r() * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - .5) * 6, y - 4 - r() * 7); c.stroke(); }
  });
  const env = { envMapIntensity: .5 };
  return {
    asphalt: std({ map: asphalt, roughness: .95 }, 5), paving: std({ map: paving }, 2.4), kerb: std({ color: '#b9b4aa' }),
    paint: std({ color: '#e9e6dc' }), grass: std({ map: grass, roughness: 1 }, 3), gravel: std({ map: plaster('#c9b791') }, 4),
    brickA: std({ map: brick('#8a5a4a'), ...env }, 2), brickB: std({ map: brick('#a5826a'), ...env }, 2), brickC: std({ map: brick('#6d5a52'), ...env }, 2),
    plasterA: std({ map: plaster('#e4d8c0') }, 6), plasterB: std({ map: plaster('#c9d0cc') }, 6), plasterC: std({ map: plaster('#cbb5a0') }, 6), plasterD: std({ map: plaster('#a9b7bd') }, 6),
    trim: std({ color: '#efe9dc' }), dark: std({ color: '#2c3133', roughness: .6, metalness: .3 }), stone: std({ map: plaster('#d6d0c3') }, 5),
    glass: std({ color: '#5d7480', roughness: .12, metalness: .75, envMapIntensity: 1.5 }),
    glassLit: std({ color: '#5d7480', roughness: .12, metalness: .7, envMapIntensity: 1.4, emissive: '#ffd09a', emissiveIntensity: 0 }),
    shopGlow: std({ color: '#1c2326', roughness: .1, metalness: .55, envMapIntensity: .9, emissive: '#ffe0b8', emissiveIntensity: .25 }),
    wood: std({ map: wood, roughness: .6 }, 1.5), wall: std({ color: '#ece5d8' }), green: std({ color: '#2f5d50', roughness: .6 }), red: std({ color: '#7d4034', roughness: .7 }),
    blue: std({ color: '#35566f', roughness: .7 }), mustard: std({ color: '#8d7f63', roughness: .8 }), bark: std({ color: '#4f4a44', roughness: 1 }),
    steel: std({ color: '#b8bdbf', metalness: .9, roughness: .28 }), lamp: std({ color: '#fff3dc', emissive: '#ffd39a', emissiveIntensity: 0 }),
    screen: std({ color: '#15191b', roughness: .25 }), cloth: std({ color: '#8d9b95', roughness: 1 }), leafy: std({ color: '#4d7a46', roughness: 1 }),
  };
}

function facade(b, M, r, { face, x0, x1, plane, h, floors, ground = 4, win = 'tall', skipGround = false }) {
  // face: 'w','e','n','s' = direction the facade looks at. x0..x1 runs along the facade.
  const vertical = face === 'w' || face === 'e';
  const sgn = face === 'e' || face === 's' ? 1 : -1;
  const put = (mat, u, y, w, hh, depth, off) => {
    const c = plane + sgn * (off + depth / 2 - .0);
    vertical ? b.box(mat, c, y, u, depth, hh, w) : b.box(mat, u, y, c, w, hh, depth);
  };
  const L = x1 - x0, bays = Math.max(2, Math.round(L / 2.9)), bw = L / bays, fh = (h - ground - .6) / floors;
  const ww = win === 'wide' ? bw * .66 : bw * .42, wh = fh * (win === 'wide' ? .5 : .62);
  for (let f = 0; f < floors; f++) {
    const y = ground + f * fh + (fh - wh) * .45;
    for (let i = 0; i < bays; i++) {
      const u = x0 + (i + .5) * bw;
      put(r() < .4 ? M.glassLit : M.glass, u, y, ww, wh, .03, 0);
      put(M.trim, u, y - .1, ww + .3, .1, .16, 0); put(M.trim, u, y + wh, ww + .2, .09, .1, 0);
      put(M.trim, u - ww / 2 - .04, y, .08, wh, .09, 0); put(M.trim, u + ww / 2 + .04, y, .08, wh, .09, 0);
      put(M.trim, u, y, .05, wh, .06, 0); put(M.trim, u, y + wh * .62, ww, .05, .06, 0);
    }
  }
  put(M.trim, (x0 + x1) / 2, h - .35, L, .35, .35, 0); put(M.trim, (x0 + x1) / 2, ground - .25, L, .22, .18, 0);
  if (!skipGround) {
    const n = Math.max(1, Math.round(L / 5)), sw = L / n;
    for (let i = 0; i < n; i++) {
      const u = x0 + (i + .5) * sw;
      put(M.shopGlow, u - .5, .55, sw - 2, 2.4, .03, 0); put(M.dark, u - .5, .45, sw - 1.9, .1, .12, 0); put(M.dark, u - .5, 2.95, sw - 1.9, .1, .12, 0);
      for (let k = 0; k <= 3; k++) put(M.dark, u - .5 - (sw - 2) / 2 + k * (sw - 2) / 3, .5, .07, 2.5, .1, 0);
      put([M.green, M.red, M.blue][Math.floor(r() * 3)], u + sw / 2 - .75, 0, 1, 2.5, .08, 0);
      put(M.glass, u + sw / 2 - .75, 1.1, .6, 1.15, .02, .08);
    }
  }
}

function signTex(text, { bg, fg, font = '600 120px "Hanken Grotesk", sans-serif', w = 1024, h = 192 }) {
  return tex(w, h, (c) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.fillStyle = fg; c.font = font; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, w / 2, h / 2 + 6); }, { repeat: false });
}

export function buildCity(scene) {
  const M = materials(); rooms(M.shopGlow, 8.4, 3, .2, 'shop'); rooms(M.glassLit, 2.9, 3.3, 4, 'flat'); const b = new Batch(), r = rng(11), root = new THREE.Group();
  scene.add(root);
  const tags = [];
  const plane = (mat, w, h, x, y, z, ry = 0, rx = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0, 'YXZ'); root.add(m); m.receiveShadow = true; return m; };

  // ground
  b.box(M.asphalt, 0, -.3, 0, 150, .16, 220);
  const walk = (x0, x1, z0, z1, mat = M.paving) => { b.box(mat, (x0 + x1) / 2, -.14, (z0 + z1) / 2, x1 - x0, .14, z1 - z0); };
  walk(4.5, 75, -26, 75); walk(-75, -4.5, -26, 75); walk(4.5, 75, -110, -34); walk(-75, -4.5, -110, -34);
  for (const [x, z0, z1] of [[4.5, -26, 75], [-4.5, -26, 75], [4.5, -110, -34], [-4.5, -110, -34]]) b.box(M.kerb, x, -.14, (z0 + z1) / 2, .24, .16, z1 - z0);
  for (const [z, x0, x1] of [[-26, 4.5, 75], [-34, 4.5, 75], [-26, -75, -4.5], [-34, -75, -4.5]]) b.box(M.kerb, (x0 + x1) / 2, -.14, z, x1 - x0, .16, .24);
  for (let z = 72; z > -108; z -= 5) if (z > -20 || z < -39) b.box(M.paint, 0, -.137, z, .13, .006, 2.2);
  for (let x = -72; x < 72; x += 5) if (Math.abs(x) > 9 && (x < 18 || x > 26)) b.box(M.paint, x, -.137, -30, 2.2, .006, .13);
  for (let i = 0; i < 8; i++) { b.box(M.paint, -3.9 + i * 1.12, -.137, -23.4, .56, .006, 2.8); b.box(M.paint, 22, -.137, -33.4 + i * .97, 2.8, .006, .5); b.box(M.paint, -3.9 + i * 1.12, -.137, -36.6, .56, .006, 2.8); }

  // buildings: [x0,x1,z0,z1,h,mat,faces]
  const bld = (x0, x1, z0, z1, h, mat, faces, opt = {}) => {
    b.box(mat, (x0 + x1) / 2, opt.y || 0, (z0 + z1) / 2, x1 - x0, h - (opt.y || 0), z1 - z0, { collide: !opt.y });
    b.box(M.dark, (x0 + x1) / 2, h, (z0 + z1) / 2, x1 - x0 - 1, .4, z1 - z0 - 1);
    if (r() > .4) b.box(M.stone, (x0 + x1) / 2 + 2, h, (z0 + z1) / 2, 2.2, 2.2, 2.2);
    for (const f of faces) {
      const v = f === 'w' || f === 'e';
      facade(b, M, r, { face: f, x0: v ? z0 : x0, x1: v ? z1 : x1, plane: { w: x0, e: x1, n: z0, s: z1 }[f], h, floors: Math.round((h - 4) / 3.3), win: opt.win, skipGround: opt.skipGround });
    }
  };
  bld(8.5, 20, 44, 62, 15, M.brickA, ['w']); bld(8.5, 20, 26, 44, 18.5, M.plasterD, ['w'], { win: 'wide' });
  bld(8.5, 20, 12, 26, 14.5, M.brickB, ['w'], { y: 3.3, skipGround: true });
  bld(8.5, 20, 0, 12, 17.5, M.plasterC, ['w'], { skipGround: true }); bld(8.5, 20, -13, 0, 14, M.brickC, ['w'], { skipGround: true });
  bld(8.5, 20, -22, -13, 18, M.plasterA, ['w', 'n']);
  bld(20, 35, -22, -6, 14.5, M.brickA, ['n']); bld(35, 52, -22, -6, 19, M.plasterB, ['n'], { win: 'wide' }); bld(52, 70, -22, -6, 15, M.brickB, ['n']);
  bld(8.5, 24, -56, -38, 15, M.plasterB, ['w', 's', 'e']); bld(8.5, 22, -76, -56, 18.5, M.brickB, ['w']); bld(8.5, 22, -104, -76, 14, M.plasterC, ['w']);
  bld(48, 70, -56, -38, 17, M.brickC, ['s', 'w']);
  bld(-20, -8.5, 46, 62, 17, M.plasterB, ['e']); bld(-20, -8.5, 28, 46, 14, M.brickC, ['e']); bld(-20, -8.5, 12, 28, 18.5, M.plasterA, ['e'], { win: 'wide' });
  bld(-20, -8.5, -4, 12, 14.5, M.brickA, ['e']); bld(-20, -8.5, -22, -4, 18, M.plasterD, ['e', 'n']);
  bld(-38, -20, -22, -6, 14, M.plasterC, ['n']); bld(-70, -38, -22, -6, 18, M.brickB, ['n']);
  bld(-20, 20, 64, 76, 20, M.plasterC, ['n']); bld(-20, 20, -118, -106, 22, M.brickA, ['s']); bld(72, 84, -60, -4, 21, M.plasterD, ['w']); bld(-84, -72, -110, -4, 21, M.plasterA, ['e']);
  bld(-72, -8.5, -108, -92, 16, M.brickC, ['s']);

  // museum: the destination
  b.box(M.stone, 36, 0, -49, 22, 12, 14, { collide: true }); b.box(M.stone, 36, 0, -40.5, 22, .5, 4.5); b.box(M.stone, 36, 0, -38.2, 22, .25, .7);
  for (let i = 0; i < 6; i++) { const x = 27 + i * 3.6; b.cyl(M.stone, x, .5, -39.6, .48, .4, 7.4, 20); b.box(M.trim, x, 7.9, -39.6, 1.1, .3, 1.1); }
  b.box(M.trim, 36, 8.2, -40.6, 22.6, 1.5, 4.6); b.box(M.dark, 36, .5, -41.95, 3, 4.6, .1);
  for (const x of [30, 42]) b.box(M.glassLit, x, 1.8, -41.95, 2.4, 3.6, .1);
  plane(std({ map: signTex('MUSEUM OF LIGHT', { bg: '#efe9dc', fg: '#3a3d3c', font: '500 104px "Hanken Grotesk"' }) }), 10, 1.2, 36, 8.95, -38.28, 0);
  tags.push({ id: 'museum', name: 'Museum of Light', kind: 'place', pos: new THREE.Vector3(36, 3.2, -39), w: 4, h: 5.4, facts: ['Open until 20:00', 'Quiet right now'] });

  // park, north-west
  b.box(M.grass, -40, -.02, -64, 62, .04, 54); b.box(M.gravel, -30, 0, -62, 3, .03, 50); b.box(M.gravel, -40, 0, -56, 62, .032, 3);
  for (let x = -70; x < -10; x += 3) if (Math.abs(x + 30) > 2.4) { b.box(M.dark, x, 0, -38, .07, 1, .07); b.box(M.dark, x + 1.5, .85, -38, 3, .06, .05); b.box(M.dark, x + 1.5, .3, -38, 3, .04, .04); }

  // street furniture
  const lamps = [];
  for (const [x, z] of [[4.95, 34], [4.95, 8], [4.95, -16], [-4.95, 22], [-4.95, -6], [5.2, -42], [-5.2, -46], [16, -25.4], [34, -34.6]]) {
    b.cyl(M.dark, x, 0, z, .09, .05, 4.6); const dx = x > 0 ? (z === -25.4 || z === -34.6 ? 0 : .8) : -.8;
    b.box(M.dark, x + dx / 2, 4.55, z, Math.abs(dx) + .1, .07, .07); b.geo(M.lamp, new THREE.SphereGeometry(.19, 16, 12), x + dx, 4.4, z); lamps.push(new THREE.Vector3(x + dx, 4.25, z));
    b.colliders.push([x - .15, z - .15, x + .15, z + .15]);
  }
  const bench = (x, z, ry) => { const g = new THREE.Group(); for (const [w, y, zz, hh, d] of [[1.7, .42, 0, .05, .45], [1.7, .62, -.22, .3, .04]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), M.wood); m.position.set(0, y, zz); m.castShadow = true; g.add(m); } for (const s of [-.7, .7]) { const m = new THREE.Mesh(new THREE.BoxGeometry(.06, .42, .42), M.dark); m.position.set(s, .21, 0); g.add(m); } g.position.set(x, 0, z); g.rotation.y = ry; root.add(g); };
  bench(-6.2, 4, Math.PI / 2); bench(-27.4, -52, -Math.PI / 2); bench(-27.4, -64, -Math.PI / 2); bench(14, -36.8, 0);
  // bus shelter, west side
  b.box(M.dark, -6.4, 2.5, -13, 1.8, .1, 4.4); for (const z of [-15, -11]) b.box(M.dark, -7.2, 0, z, .08, 2.5, .08); b.box(M.glass, -7.25, .4, -13, .03, 2, 4);
  b.cyl(M.dark, -5.1, 0, -10, .05, .05, 2.8); plane(std({ map: signTex('24', { bg: '#35566f', fg: '#fff', w: 256, h: 256 }), side: 2 }), .5, .5, -5.04, 2.55, -10, Math.PI / 2);
  tags.push({ id: 'bus', name: 'Bus 24', kind: 'time', pos: new THREE.Vector3(-5.1, 2.5, -10), w: .6, h: .6, facts: ['4 min', 'then 13 min'] });

  // bookshop with the sign that needs translating
  b.box(M.shopGlow, 8.49, .5, 6.8, .06, 2.4, 7); b.box(M.dark, 8.46, 2.9, 6, .14, .12, 11); for (let i = 0; i < 6; i++) b.box(M.dark, 8.44, .4, 3.3 + i * 1.4, .1, 2.55, .08);
  b.box(M.blue, 8.45, 0, 1.6, .1, 2.6, 1.1); b.box(M.blue, 8.42, 0, 6.8, .16, .5, 7.1);
  plane(std({ map: signTex('古本と地図', { bg: '#23404f', fg: '#f3e7cf', font: '600 128px "Hiragino Mincho ProN", "Noto Serif JP", serif' }) }), 5.2, .95, 8.38, 3.45, 6.2, -Math.PI / 2);
b.box(M.dark, 7.75, 3.28, 4.2, 1.5, .04, .04); b.box(M.blue, 7.6, 2.62, 4.2, 1.3, .6, .07);
  for (const q of [1, -1]) plane(std({ map: signTex('古本と地図', { bg: '#23404f', fg: '#f3e7cf', w: 832, h: 384, font: '600 138px "Hiragino Mincho ProN", "Noto Serif JP", serif' }) }), 1.3, .6, 7.6, 2.92, 4.2 + q * .04, q > 0 ? 0 : Math.PI);
  tags.push({ id: 'sign', name: 'Used books & maps', kind: 'translate', pos: new THREE.Vector3(7.6, 2.92, 4.25), w: 1.3, h: .6, normal: 0, facts: ['Japanese'] });
  for (const z of [4, 9]) { b.box(M.wood, 7.75, 0, z, .8, .7, 1.5, { collide: true }); for (let i = 0; i < 11; i++) b.box([M.red, M.blue, M.mustard, M.green, M.trim][i % 5], 7.75, .7, z - .64 + i * .128, .42, .2 + (i % 3) * .03, .1); }

  // café
  b.box(M.shopGlow, 8.49, .5, -7.5, .06, 2.5, 9); b.box(M.green, 8.42, 0, -7.5, .16, .5, 9.2); for (let i = 0; i < 7; i++) b.box(M.green, 8.43, .4, -3 - i * 1.5, .14, 2.6, .12); b.box(M.green, 8.4, 3, -7, .2, .8, 11);
  plane(std({ map: signTex('Café Tilia', { bg: '#2f5d50', fg: '#f4ead6', font: '500 130px "Hanken Grotesk"' }) }), 4, .74, 8.28, 3.4, -7, -Math.PI / 2);
  { const g = new THREE.BoxGeometry(1.9, .05, 9); g.rotateZ(.32); g.translate(7.55, 2.72, -7.5); b.add(M.mustard, g); }
  for (const z of [-4.4, -7.4, -10.4]) {
    b.cyl(M.dark, 7.5, 0, z, .04, .04, .72); b.cyl(M.stone, 7.5, .72, z, .36, .36, .03, 28); b.cyl(M.trim, 7.42, .75, z + .1, .035, .045, .08); b.colliders.push([7.1, z - .4, 7.9, z + .4]);
    for (const s of [-1, 1]) { b.box(M.wood, 7.5, .44, z + s * .72, .42, .04, .42); b.box(M.wood, 7.5, .48, z + s * .92, .42, .42, .03); for (const a of [-.18, .18]) for (const c of [-.18, .18]) b.box(M.dark, 7.5 + a, 0, z + s * .72 + c, .03, .44, .03); }
  }
  tags.push({ id: 'cafe', name: 'Café Tilia', kind: 'place', pos: new THREE.Vector3(8.2, 3.4, -7), w: 4, h: .8, facts: ['Open until 18:30', '2 tables free'] });

  // studio flat: the indoor test space (x 8.5..19.8, z 12..26)
  b.box(M.wood, 14.2, -.01, 19, 11.3, .03, 14); b.box(M.wall, 14.2, 3.2, 19, 11.3, .1, 14);
  b.box(M.wall, 19.8, 0, 19, .2, 3.2, 14, { collide: true }); b.box(M.wall, 14.2, 0, 12.1, 11.3, 3.2, .2, { collide: true }); b.box(M.wall, 14.2, 0, 25.9, 11.3, 3.2, .2, { collide: true });
  b.box(M.brickB, 8.6, 0, 13.2, .25, 3.3, 2.4, { collide: true }); b.box(M.brickB, 8.6, 2.4, 15.1, .25, .9, 1.5); b.box(M.brickB, 8.6, 0, 16.6, .25, 3.3, 1.6, { collide: true });
  b.box(M.brickB, 8.6, 0, 20.4, .25, .8, 6, { collide: true }); b.box(M.brickB, 8.6, 2.7, 20.4, .25, .6, 6); b.box(M.brickB, 8.6, 0, 24.7, .25, 3.3, 2.6, { collide: true });
  for (const z of [17.45, 19.4, 21.4, 23.35]) b.box(M.dark, 8.6, .8, z, .1, 1.9, .06); b.box(M.dark, 8.6, .8, 20.4, .12, .07, 6); b.box(M.dark, 8.6, 2.65, 20.4, .12, .07, 6); b.box(M.green, 9.25, .02, 14.42, 1.2, 2.3, .05);
  // kitchen along z=12.2
  b.box(M.green, 15.6, 0, 12.6, 5.6, .86, .66, { collide: true }); b.box(M.stone, 15.6, .86, 12.6, 5.7, .05, .7); b.box(M.wood, 15.6, 1.75, 12.4, 5.6, .05, .34);
  for (let i = 0; i < 4; i++) b.box(M.steel, 13.5 + i * 1.4, .7, 12.945, .5, .02, .02);
  b.box(M.screen, 16.6, .91, 12.6, .64, .012, .54); b.cyl(M.steel, 16.6, .925, 12.6, .13, .135, .17, 28); b.box(M.dark, 16.85, 1.04, 12.6, .22, .025, .03);
  b.cyl(M.red, 14.9, .91, 12.6, .095, .07, .2, 24); b.geo(M.dark, new THREE.SphereGeometry(.018, 10, 8), 14.9, 1.12, 12.6); b.geo(M.dark, new THREE.TorusGeometry(.08, .011, 8, 20, Math.PI), 14.9, 1.09, 12.6);
  for (let i = 0; i < 9; i++) b.cyl([M.trim, M.mustard, M.blue][i % 3], 13.3 + i * .3, 1.8, 12.4, .05, .055, .12 + (i % 4) * .03, 16);
  tags.push({ id: 'pan', name: 'Pasta pot', kind: 'time', pos: new THREE.Vector3(16.6, 1.02, 12.6), w: .34, h: .24, facts: ['Boiling', 'Pinch to time it'] });
  // living side
  b.box(M.mustard, 17.5, .02, 21, 3.4, .012, 3.6); b.box(M.cloth, 18.9, .15, 21, .95, .3, 2.5, { collide: true }); b.box(M.cloth, 19.35, .15, 21, .25, .75, 2.5); for (const z of [19.75, 22.25]) b.box(M.cloth, 18.9, .15, z, .95, .5, .2);
  b.box(M.wood, 16.9, .34, 21, .7, .05, 1.2, { collide: true }); for (const a of [-.28, .28]) for (const c of [-.5, .5]) b.box(M.dark, 16.9 + a, 0, 21 + c, .04, .34, .04);
  b.box(M.wood, 11.4, .72, 25.3, 1.9, .045, .8, { collide: true }); for (const a of [-.88, .88]) for (const c of [-.33, .33]) b.box(M.dark, 11.4 + a, 0, 25.3 + c, .04, .72, .04);
  b.box(M.screen, 11.4, .98, 25.55, .86, .5, .03); b.box(M.dark, 11.4, .765, 25.58, .06, .24, .04); b.box(M.trim, 11.4, .766, 25.15, .4, .012, .14);
  b.box(M.wood, 11.4, .42, 24.5, .46, .05, .46); for (const a of [-.2, .2]) for (const c of [-.2, .2]) b.box(M.dark, 11.4 + a, 0, 24.5 + c, .03, .42, .03);
  for (let s = 0; s < 4; s++) { b.box(M.wood, 15.6, .4 + s * .52, 25.6, 2.4, .04, .32); let x = 14.45; while (x < 16.6) { const w = .025 + r() * .035; b.box([M.red, M.blue, M.mustard, M.green, M.trim, M.dark][Math.floor(r() * 6)], x, .44 + s * .52, 25.6, w, .22 + r() * .12, .2); x += w + .004 + (r() > .93 ? .2 : 0); } }
  b.cyl(M.dark, 13.6, 2.4, 19, .01, .01, .8); b.cyl(M.lamp, 13.6, 2.15, 19, .28, .1, .26, 28);
  b.cyl(M.plasterC, 10, 0, 23.9, .17, .22, .4, 24); tags.push({ id: 'plant', name: 'Rubber fig', kind: 'look', pos: new THREE.Vector3(10, 1.05, 23.9), w: .8, h: 1.2, facts: ['Water in 2 days', 'Likes this window'] });

  const solids = b.build(root);

  // trees: instanced leaves
  const leafGeo = new THREE.BufferGeometry(); leafGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, .1, .14, .03, 0, .3, 0, 0, 0, 0, 0, .3, 0, -.1, .14, .03], 3)); leafGeo.computeVertexNormals();
  const spots = [[5.05, 27, .8], [5.05, 12.5, .75], [5.05, -19, .7], [-5.5, 33, .85], [-5.5, 15, .8], [-5.5, -19, .7], [-5.5, 49, .8], [5.4, 48, .8], [-14, -44, 1.2], [-21, -51, 1.3], [-36, -48, 1.4], [-24, -70, 1.4], [-39, -66, 1.2], [-13, -60, 1.1], [-14, -76, 1.3], [-50, -52, 1.3], [-48, -74, 1.4], [-60, -62, 1.2], [26, -36, .7], [46, -36, .7], [-35, -82, 1.3], [10, 0, 0]];
  const per = 4200, lm = std({ color: '#ffffff', side: THREE.DoubleSide, roughness: .8 });
  const leaves = new THREE.InstancedMesh(leafGeo, lm, spots.length * per), o = new THREE.Object3D(), col = new THREE.Color(); let n = 0;
  const tb = new Batch();
  for (const [x, z, s] of spots) {
    if (!s) continue;
    const H = 4.2 * s + 1.2; tb.cyl(M.bark, x, 0, z, .17 * s, .09 * s, H, 9); b.colliders.push([x - .2, z - .2, x + .2, z + .2]);
    const blobs = Array.from({ length: 14 }, () => { const a = r() * 6.28, q = r() * 1.5 * s; return [x + Math.cos(a) * q, H + (r() - .25) * 2 * s, z + Math.sin(a) * q, (.55 + r() * .5) * s]; });
    const hue = .24 + r() * .05;
    for (let i = 0; i < per; i++) {
      const bl = blobs[i % 14], u = r() * 2 - 1, a = r() * 6.283, k = Math.sqrt(1 - u * u), rr = bl[3] * (.72 + r() * .34);
      o.position.set(bl[0] + k * Math.cos(a) * rr, bl[1] + u * rr * .8, bl[2] + k * Math.sin(a) * rr); o.rotation.set(r() * 6.28, r() * 6.28, r() * 6.28); o.scale.setScalar(.42 + r() * .42); o.updateMatrix();
      leaves.setMatrixAt(n, o.matrix); leaves.setColorAt(n, col.setHSL(hue + (r() - .5) * .03, .26 + r() * .1, .17 + (u + 1) * .07 + r() * .06)); n++;
    }
  }
  // house plant
  for (let i = 0; i < 46; i++) { const a = r() * 6.28, y = .5 + r() * .95, q = .08 + r() * .26; o.position.set(10 + Math.cos(a) * q, y, 23.9 + Math.sin(a) * q); o.rotation.set(.5 + r(), a, 0); o.scale.setScalar(.8 + r() * .5); o.updateMatrix(); leaves.setMatrixAt(n, o.matrix); leaves.setColorAt(n, col.setHSL(.33, .4, .2 + r() * .1)); n++; }
  leaves.count = n; leaves.castShadow = true; leaves.receiveShadow = true; leaves.frustumCulled = false; root.add(leaves); tb.cyl(M.bark, 10, .35, 23.9, .02, .012, 1); solids.push(...tb.build(root));

  return { root, M, tags, solids, colliders: b.colliders, lamps };
}

// Sidewalk graph for walking directions. crossings are the only way over a road.
export const NODES = { home: [6.6, 15.1], a: [6.2, 30], b: [6.2, -8], c: [6.4, -24], d: [22, -24], e: [22, -36.2], f: [36, -36.6], g: [6.4, -36.2], w1: [-6.2, 30], w2: [-6.2, -24], w3: [-6.2, -36.4], park: [-30, -38.5], bus: [-6.3, -12], s: [6.2, 55], flat: [10.4, 15.1] };
const EDGES = [['flat', 'home'], ['home', 'a'], ['home', 'b'], ['b', 'c'], ['c', 'd'], ['d', 'e'], ['e', 'f'], ['e', 'g'], ['c', 'w2'], ['g', 'w3'], ['w2', 'bus'], ['bus', 'w1'], ['w3', 'park'], ['a', 's']];
export const STREETS = { 'b>c': 'Tilia Street', 'c>d': 'Harbour Street', 'd>e': 'Crossing', 'e>f': 'Museum Walk' };

const nearest = (px, pz) => { let best = null; for (const [a, c] of EDGES) { const A = NODES[a], C = NODES[c], dx = C[0] - A[0], dz = C[1] - A[1], t = Math.max(0, Math.min(1, ((px - A[0]) * dx + (pz - A[1]) * dz) / (dx * dx + dz * dz))), x = A[0] + dx * t, z = A[1] + dz * t, d = Math.hypot(px - x, pz - z); if (!best || d < best.d) best = { d, x, z, a, c }; } return best; };
export function routeTo(px, pz, x, z) {
  const S = nearest(px, pz), E = nearest(x, z), tail = Math.hypot(x - E.x, z - E.z), end = tail > .8 ? [[E.x, E.z], [x, z]] : [[E.x, E.z]];
  if (S.a === E.a && S.c === E.c) return { pts: [[S.x, S.z], ...end], names: [null, null, null], length: Math.hypot(S.x - E.x, S.z - E.z) + tail };
  let best = null; for (const k of [E.a, E.c]) { const r = route(px, pz, k), l = r.length + Math.hypot(NODES[k][0] - E.x, NODES[k][1] - E.z) + tail; if (!best || l < best.length) best = { pts: [...r.pts, ...end], names: [...r.names, r.names.at(-1) === E.a ? E.c : E.a, null], length: l }; } return best;
}
export function route(px, pz, dest) {
  // start by projecting the walker onto the nearest edge, then Dijkstra
  let best = null;
  for (const [a, c] of EDGES) {
    const A = NODES[a], C = NODES[c], dx = C[0] - A[0], dz = C[1] - A[1], t = Math.max(0, Math.min(1, ((px - A[0]) * dx + (pz - A[1]) * dz) / (dx * dx + dz * dz)));
    const x = A[0] + dx * t, z = A[1] + dz * t, d = Math.hypot(px - x, pz - z); if (!best || d < best.d) best = { d, x, z, a, c };
  }
  const dist = {}, prev = {}, open = new Set(Object.keys(NODES)); for (const k of open) dist[k] = Infinity;
  for (const k of [best.a, best.c]) dist[k] = Math.hypot(NODES[k][0] - best.x, NODES[k][1] - best.z);
  while (open.size) { let u = null; for (const k of open) if (u === null || dist[k] < dist[u]) u = k; open.delete(u); if (u === dest) break; for (const [a, c] of EDGES) { const v = a === u ? c : c === u ? a : null; if (!v || !open.has(v)) continue; const d = dist[u] + Math.hypot(NODES[u][0] - NODES[v][0], NODES[u][1] - NODES[v][1]); if (d < dist[v]) { dist[v] = d; prev[v] = u; } } }
  const names = [dest]; while (prev[names[0]]) names.unshift(prev[names[0]]);
  return { pts: [[best.x, best.z], ...names.map((k) => NODES[k])], names: [null, ...names], length: dist[dest] + best.d };
}
