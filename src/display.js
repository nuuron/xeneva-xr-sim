import * as THREE from 'three';

// Optical see-through display model.
//  - The world reaches the eye through the lens (transmittance).
//  - The display can only ADD light. Black pixels are clear glass; nothing can be darkened.
//  - Light exists only inside the display's field of view; everything past its edge is cut off.
//  - How bright the UI looks depends on display nits relative to the luminance of the scene.
const VS = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';

export class Display {
  constructor(renderer) {
    this.r = renderer;
    const rt = (type, samples, mip) => new THREE.WebGLRenderTarget(4, 4, { type, samples, generateMipmaps: !!mip, minFilter: mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter });
    this.world = rt(THREE.HalfFloatType, 4); this.ui = rt(THREE.HalfFloatType, 4, true); this.probe = new THREE.WebGLRenderTarget(96, 54, { type: THREE.UnsignedByteType }); this.buf = new Uint8Array(96 * 54 * 4);
    this.u = { w: { value: this.world.texture }, i: { value: this.ui.texture }, k: { value: new THREE.Vector2(1, 1) }, off: { value: 0 }, T: { value: .8 }, gain: { value: 1 }, exp: { value: 1 }, clip: { value: 1 }, edge: { value: 1 }, only: { value: 0 }, px: { value: new THREE.Vector2(1, 1) } };
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: this.u, vertexShader: VS, fragmentShader: `
      varying vec2 vUv; uniform sampler2D w,i; uniform vec2 k,px; uniform float T,gain,exp,clip,edge,only;
      vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
      vec3 srgb(vec3 c){ return mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c)); }
      void main(){
        vec3 world=aces(texture2D(w,vUv).rgb*exp*.82)*T*(1.-only);
        vec2 n=(vUv*2.-1.)/k, q=n*.5+.5; vec3 light=vec3(0.);
        float inside=clip>.5?smoothstep(1.,.985,abs(n.x))*smoothstep(1.,.975,abs(n.y)):1.;
        if(inside>0.){ light=texture2D(i,q).rgb; light+=textureLod(i,q,3.5).rgb*.05+textureLod(i,q,5.5).rgb*.04; light*=inside; }
        vec3 c=world+light*gain;
        if(clip>.5&&edge>.5){ vec2 a=abs(n), d=(1.-a)/px; float corner=step(.93,a.x)*step(.88,a.y)*step(a.x,1.)*step(a.y,1.); float ln=max(step(d.x,1.5),step(d.y,1.5)); c=mix(c,vec3(1.),corner*ln*.5); }
        gl_FragColor=vec4(srgb(clamp(c,0.,1.)),1.); }` }));
    this.scene = new THREE.Scene(); this.scene.add(this.quad); this.cam = new THREE.Camera();
    this.pm = new THREE.Mesh(this.quad.geometry, new THREE.ShaderMaterial({ depthTest: false, uniforms: { i: { value: this.ui.texture } }, vertexShader: VS, fragmentShader: 'varying vec2 vUv; uniform sampler2D i; void main(){ vec3 c=textureLod(i,vUv,2.).rgb; gl_FragColor=vec4(sqrt(clamp(c,0.,1.)),1.); }' })); this.ps = new THREE.Scene(); this.ps.add(this.pm);
    this.black = new THREE.MeshBasicMaterial({ color: 0 }); this.metrics = { lit: 0, centre: 0, power: 0 };
  }
  // lens field of view from a 16:9 diagonal
  static fov(diag) { const t = Math.tan(THREE.MathUtils.degToRad(diag) / 2), k = Math.hypot(16, 9); return { tx: t * 16 / k, ty: t * 9 / k }; }
  resize(w, h, dpr) { this.W = Math.round(w * dpr); this.H = Math.round(h * dpr); this.world.setSize(this.W, this.H); }
  render({ world, ui, eye, uiCam, lens, outside, occlude, T, exposure, gain, edge, uiOnly, resX }) {
    const r = this.r, u = this.u, ty = Math.tan(THREE.MathUtils.degToRad(eye.fov) / 2), tx = ty * eye.aspect;
    const kx = outside ? 1 : lens.tx / tx, ky = outside ? 1 : lens.ty / ty;
    const w = Math.max(64, Math.round(outside ? this.W : Math.min(resX, this.W * kx * 1.4) / 2) * 2), h = outside ? this.H : Math.round(w * lens.ty / lens.tx);
    const uw = outside ? this.W : w; if (this.ui.width !== uw || this.ui.height !== h) this.ui.setSize(uw, h);
    r.setRenderTarget(this.world); r.setClearColor(0, 1); r.clear(); r.render(world, eye);
    r.setRenderTarget(this.ui); r.setClearColor(0, 1); r.clear();
    if (occlude) { const bg = world.overrideMaterial, sh = r.shadowMap.autoUpdate; world.overrideMaterial = this.black; r.shadowMap.autoUpdate = false; r.autoClear = false; r.render(world, uiCam); world.overrideMaterial = bg; r.shadowMap.autoUpdate = sh; }
    r.autoClear = false; r.render(ui, uiCam); r.autoClear = true;
    u.k.value.set(kx, ky); u.px.value.set(2 / (this.W * kx), 2 / (this.H * ky)); u.T.value = T; u.gain.value = gain; u.exp.value = exposure; u.clip.value = outside ? 0 : 1; u.edge.value = edge ? 1 : 0; u.only.value = uiOnly ? 1 : 0;
    r.setRenderTarget(null); r.render(this.scene, this.cam);
  }
  // The camera on the glasses: keeps the real scene inside the frame, without any UI on it.
  capture(exposure) {
    const rt = new THREE.WebGLRenderTarget(640, 360, { type: THREE.HalfFloatType });
    this.cap ||= new THREE.Mesh(this.quad.geometry, new THREE.ShaderMaterial({ depthTest: false, uniforms: { w: this.u.w, k: this.u.k, e: { value: 1 } }, vertexShader: VS, fragmentShader: 'varying vec2 vUv; uniform sampler2D w; uniform vec2 k; uniform float e; void main(){ vec3 x=texture2D(w,(vUv-.5)*min(k,vec2(1.))+.5).rgb*e; gl_FragColor=vec4(clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.),1.); }' }));
    this.cap.material.uniforms.e.value = exposure; const s = new THREE.Scene(); s.add(this.cap); this.r.setRenderTarget(rt); this.r.render(s, this.cam); this.r.setRenderTarget(null); return rt;
  }
  // Reads back a small copy of the UI image: how much of the view is lit, and how much of the middle.
  async measure(lens) {
    if (this.busy) return; this.busy = true;
    try {
      this.r.setRenderTarget(this.probe); this.r.render(this.ps, this.cam); this.r.setRenderTarget(null);
      await this.r.readRenderTargetPixelsAsync(this.probe, 0, 0, 96, 54, this.buf);
      let lit = 0, c = 0, cn = 0, pw = 0; const rad = Math.tan(THREE.MathUtils.degToRad(5));
      for (let y = 0; y < 54; y++) for (let x = 0; x < 96; x++) {
        const i = (y * 96 + x) * 4, R = (this.buf[i] / 255) ** 2, G = (this.buf[i + 1] / 255) ** 2, B = (this.buf[i + 2] / 255) ** 2, l = .2126 * R + .7152 * G + .0722 * B;
        pw += (R + G + B) / 3; const on = l > .03; if (on) lit++; if (Math.hypot(((x + .5) / 48 - 1) * lens.tx, ((y + .5) / 27 - 1) * lens.ty) < rad) { cn++; if (on) c++; }
      }
      this.metrics = { lit: lit / 5184, centre: c / Math.max(1, cn), power: pw / 5184 };
    } finally { this.busy = false; }
  }
}
