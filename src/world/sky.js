import * as THREE from 'three';

// `white` is the luminance in nits of a sunlit white wall at each time of day. The lens model
// uses it to work out how bright the display looks next to the real world.
export const TIMES = {
  day: { label: 'Day', el: 46, az: 236, sun: 3.4, sunCol: '#fff1dc', hemi: 1.05, skyCol: '#cfe3f2', gndCol: '#a3937c', top: '#3f7fb8', mid: '#a9cbe0', hor: '#e3e8e4', glow: .5, fog: .0042, exp: .82, win: .05, lamp: 0, inside: 5, white: 3500 },
  dusk: { label: 'Late sun', el: 21, az: 199, sun: 4.4, sunCol: '#ffc27d', hemi: .8, skyCol: '#b9c8de', gndCol: '#a58468', top: '#476f9c', mid: '#b7bfc4', hor: '#f4cf9f', glow: 1, fog: .006, exp: .95, win: .55, lamp: .7, inside: 9, white: 700 },
  night: { label: 'Night', el: 38, az: 130, sun: .28, sunCol: '#a9c0e8', hemi: .2, skyCol: '#4e6488', gndCol: '#3a3238', top: '#0b1424', mid: '#1b2a41', hor: '#3d4250', glow: .05, fog: .008, exp: 1.05, win: 1.7, lamp: 6, inside: 12, white: 35 },
};

export function makeSky(scene, renderer, city) {
  const uni = { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunCol: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, glow: { value: 1 }, t: { value: 0 } };
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: uni,
    vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 d; uniform vec3 top,mid,hor,sunCol,sunDir; uniform float glow,t;
      float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*n(p); p=p*2.03+7.; a*=.5; } return s; }
      void main(){ vec3 v=normalize(d); float y=max(v.y,0.);
        vec3 c=mix(hor,mid,smoothstep(0.,.22,y)); c=mix(c,top,smoothstep(.15,.85,y));
        float s=max(dot(v,sunDir),0.); c+=sunCol*glow*(pow(s,8.)*.16+pow(s,64.)*.35+pow(s,1800.)*7.);
        vec2 p=v.xz/(y+.18)*1.5+t*.004; float k=smoothstep(.5,.82,fbm(p))*smoothstep(.02,.3,y);
        c=mix(c,mix(hor,vec3(1.),.45)*(.25+.75*min(1.,glow*2.)),k*.62); gl_FragColor=vec4(c,1.); }`,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 20), mat); dome.frustumCulled = false; scene.add(dome);
  const sun = new THREE.DirectionalLight(); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -.0004; sun.shadow.normalBias = .04;
  Object.assign(sun.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, near: 1, far: 190 }); scene.add(sun, sun.target);
  const hemi = new THREE.HemisphereLight(); scene.add(hemi);
  const room = new THREE.PointLight('#ffd9ad', 8, 13, 1.6); room.position.set(13.6, 2, 19); const kitchen = new THREE.PointLight('#ffe1bd', 5, 7, 1.7); kitchen.position.set(15.6, 2.3, 13.6); scene.add(room, kitchen);
  const bulbs = city.lamps.slice(0, 6).map((p) => { const l = new THREE.PointLight('#ffc98e', 0, 17, 1.7); l.position.copy(p); scene.add(l); return l; });
  const pm = new THREE.PMREMGenerator(renderer), envScene = new THREE.Scene(), envDome = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), mat); envScene.add(envDome);
  const envGround = new THREE.Mesh(new THREE.CircleGeometry(50, 24).rotateX(-Math.PI / 2).translate(0, -4, 0), new THREE.MeshBasicMaterial({ color: '#6b6258' })); envScene.add(envGround);
  scene.fog = new THREE.FogExp2('#fff', .005); let env = null; const dir = new THREE.Vector3();
  return {
    set(name) {
      const T = TIMES[name], e = THREE.MathUtils.degToRad(T.el), a = THREE.MathUtils.degToRad(T.az);
      dir.set(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e));
      uni.top.value.set(T.top); uni.mid.value.set(T.mid); uni.hor.value.set(T.hor); uni.sunCol.value.set(T.sunCol); uni.sunDir.value.copy(dir); uni.glow.value = T.glow;
      sun.color.set(T.sunCol); sun.intensity = T.sun; hemi.color.set(T.skyCol); hemi.groundColor.set(T.gndCol); hemi.intensity = T.hemi; scene.fog.color.set(T.hor).lerp(new THREE.Color(T.mid), .35); scene.fog.density = T.fog;
      scene.userData.light = { dir, sun: sun.color.clone().multiplyScalar(T.sun), sky: hemi.color.clone().multiplyScalar(T.hemi + (name === 'night' ? .25 : .35)), gnd: hemi.groundColor.clone().multiplyScalar(T.hemi + (name === 'night' ? .25 : .2)) };
      room.intensity = T.inside; kitchen.intensity = T.inside * .6; for (const l of bulbs) l.intensity = T.lamp * 3.4;
      city.M.glassLit.emissiveIntensity = T.win * .8; city.M.shopGlow.emissiveIntensity = T.win * .9 + .5; city.M.lamp.emissiveIntensity = T.lamp * .9 + .2;
      envGround.material.color.set('#6b6258').multiplyScalar(name === 'night' ? .12 : 1);
      env?.dispose(); env = pm.fromScene(envScene, 0, .1, 100); scene.environment = env.texture; scene.environmentIntensity = name === 'night' ? .5 : .42;
      return T;
    },
    update(t, p) { uni.t.value = t; dome.position.copy(p); sun.target.position.set(p.x, 0, p.z); sun.position.copy(sun.target.position).addScaledVector(dir, 95); },
  };
}
