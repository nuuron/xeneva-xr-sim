import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function tex(w, h, draw, { repeat = true, srgb = true } = {}) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// Collects boxes and other static geometry per material, then merges them.
// UVs are in metres (divided by the material's userData.scale) so textures never stretch.
export class Batch {
  constructor() { this.map = new Map(); this.colliders = []; }
  add(mat, geo) {
    geo = geo.index ? geo.toNonIndexed() : geo;
    for (const k of Object.keys(geo.attributes)) if (!['position', 'normal', 'uv'].includes(k)) geo.deleteAttribute(k);
    if (!geo.attributes.uv) geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2));
    if (!this.map.has(mat)) this.map.set(mat, []);
    this.map.get(mat).push(geo);
    return geo;
  }
  // x,y,z is the centre of the base
  box(mat, x, y, z, w, h, d, { collide = false, keepUV = false } = {}) {
    const g = new THREE.BoxGeometry(w, h, d);
    g.translate(x, y + h / 2, z);
    if (!keepUV) {
      const s = mat.userData.scale || 1, p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
      for (let i = 0; i < p.count; i++) {
        const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i));
        if (ay > 0.5) uv.setXY(i, p.getX(i) / s, p.getZ(i) / s);
        else if (ax > 0.5) uv.setXY(i, p.getZ(i) / s, p.getY(i) / s);
        else uv.setXY(i, p.getX(i) / s, p.getY(i) / s);
      }
    }
    this.add(mat, g);
    if (collide) this.colliders.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2]);
  }
  cyl(mat, x, y, z, r0, r1, h, seg = 12) {
    const g = new THREE.CylinderGeometry(r1, r0, h, seg);
    g.translate(x, y + h / 2, z);
    this.add(mat, g);
  }
  geo(mat, geo, x, y, z, ry = 0) {
    const g = geo.clone();
    if (ry) g.rotateY(ry);
    g.translate(x, y, z);
    this.add(mat, g);
  }
  build(parent) {
    const out = [];
    for (const [mat, list] of this.map) {
      const m = new THREE.Mesh(mergeGeometries(list), mat);
      m.castShadow = !mat.userData.noCast; m.receiveShadow = true;
      parent.add(m); out.push(m);
    }
    return out;
  }
}
