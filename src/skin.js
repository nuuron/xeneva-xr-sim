import * as THREE from 'three';
// The hand is drawn as one smooth surface blended from its 21 joints, so it looks like skin, not sausages.
// Works the same for the simulated hand and for joints coming from the webcam.
export function makeSkin() {
  const J = Array.from({ length: 21 }, () => new THREE.Vector4());
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, uniforms: { J: { value: J }, sun: { value: new THREE.Vector3(0, 1, 0) }, sunC: { value: new THREE.Color() }, skyC: { value: new THREE.Color() }, gndC: { value: new THREE.Color() }, up: { value: new THREE.Vector3(0, 1, 0) }, ro: { value: new THREE.Vector3() }, mvp: { value: new THREE.Matrix4() }, arm: { value: new THREE.Vector3() } },
    vertexShader: 'varying vec3 p; void main(){ vec4 q=vec4(position,1.); p=(modelMatrix*q).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }',
    fragmentShader: `
      varying vec3 p; uniform vec4 J[21]; uniform vec3 sun,sunC,skyC,gndC,up,arm; uniform mat4 inv, mvp; uniform vec3 ro;
      float cap(vec3 q,vec4 a,vec4 b){ vec3 pa=q-a.xyz,ba=b.xyz-a.xyz; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); h=h; return length(pa-ba*h)-mix(a.w,b.w,h); }
      float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
      float finger(vec3 q,int i){ float d=cap(q,J[i],J[i+1]); d=smin(d,cap(q,J[i+1],J[i+2]),.004); return smin(d,cap(q,J[i+2],J[i+3]),.004); }
      vec4 fat(vec4 a,float k){ return vec4(a.xyz,a.w*k); }
      vec2 map(vec3 q){
        vec4 w=J[0]; vec3 c=(J[0].xyz+J[5].xyz+J[17].xyz)/3.;
        float palm=cap(q,fat(w,.74),fat(J[5],1.12)); palm=smin(palm,cap(q,fat(w,.8),fat(J[9],1.15)),.026); palm=smin(palm,cap(q,fat(w,.8),fat(J[13],1.12)),.026); palm=smin(palm,cap(q,fat(w,.74),fat(J[17],1.12)),.026);
        palm=smin(palm,cap(q,fat(J[5],.95),fat(J[17],.95)),.016);
        float th=cap(q,vec4(mix(w.xyz,J[1].xyz,.35),.0165),fat(J[2],1.12)); th=smin(th,cap(q,J[2],J[3]),.006); th=smin(th,cap(q,J[3],J[4]),.004); palm=smin(palm,th,.02);
        float f=min(min(finger(q,5),finger(q,9)),min(finger(q,13),finger(q,17))); float d=smin(palm,f,.0085);
        vec3 a=w.xyz+arm*.012, b=w.xyz+arm*.06; d=smin(d,cap(q,vec4(a,.0205),vec4(b,.0235)),.018);
        float s=cap(q,vec4(w.xyz+arm*.07,.036),vec4(w.xyz+arm*.36,.05)); float cut=dot(q-(w.xyz+arm*.062),-arm); s=max(s,cut)-.0015; return s<d?vec2(s,1.):vec2(d,0.); }
      vec3 nor(vec3 q){ vec2 e=vec2(.0006,0.); return normalize(vec3(map(q+e.xyy).x-map(q-e.xyy).x,map(q+e.yxy).x-map(q-e.yxy).x,map(q+e.yyx).x-map(q-e.yyx).x)); }
      void main(){
        vec3 rd=normalize(p-cameraPosition), o=ro; mat3 R=mat3(inv); rd=R*rd; float t=0.; vec3 c=(J[0].xyz+J[9].xyz)*.5; t=max(0.,dot(c-o,rd)-.42); vec2 h; bool hit=false;
        for(int i=0;i<64;i++){ h=map(o+rd*t); if(h.x<.0005){ hit=true; break; } t+=h.x*.9; if(t>1.6) break; } if(!hit) discard;
        vec3 q=o+rd*t,n=nor(q); float ao=clamp(map(q+n*.012).x/.012,0.,1.)*.55+.45; float sh=1.,s=.006; for(int i=0;i<14;i++){ float d=map(q+sun*s).x; sh=min(sh,9.*d/s); s+=clamp(d,.004,.03); if(sh<.02||s>.22) break; } sh=clamp(sh,0.,1.);
        float nl=dot(n,sun), hem=dot(n,up)*.5+.5, rim=pow(1.-max(dot(n,-rd),0.),3.); bool cloth=h.y>.5; vec3 alb=cloth?vec3(.052,.06,.07):vec3(.36,.215,.15);
        if(!cloth){ float tip=0.; for(int i=0;i<5;i++){ tip=max(tip,1.-smoothstep(.004,.02,distance(q,J[4+i*4].xyz))); } alb=mix(alb,vec3(.43,.235,.175),tip*.6); float k=0.; for(int i=0;i<4;i++){ k=max(k,1.-smoothstep(.003,.012,distance(q,J[6+i*4].xyz)-J[6+i*4].w*.6)); } alb*=1.-.1*k; }
        else { alb*=.86+.14*sin(dot(q-J[0].xyz,arm)*1500.); }
        vec3 lit=sunC*max(nl,0.)*sh+mix(gndC,skyC,hem)*ao; if(!cloth) lit+=sunC*vec3(.2,.055,.03)*smoothstep(-.45,.35,nl)*(1.-max(nl,0.))*mix(.4,1.,sh); vec3 col=alb*lit*.3183;
        vec3 hv=normalize(sun-rd); col+=sunC*sh*pow(max(dot(n,hv),0.),cloth?6.:38.)*(cloth?.002:.012)+skyC*rim*(cloth?.01:.018);
        gl_FragColor=vec4(col,1.); vec4 cp=mvp*vec4(q,1.); gl_FragDepth=clamp(cp.z/cp.w*.5+.5,0.,1.); }`.replace('uniform mat4 inv, mvp;', 'uniform mat4 inv; uniform mat4 mvp;'),
  });
  mat.uniforms.inv = { value: new THREE.Matrix4() };
  const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), mat); m.frustumCulled = false; const b = new THREE.Box3(), v = new THREE.Vector3(), nm = new THREE.Matrix3(), up = new THREE.Vector3(0, 1, 0);
  m.onBeforeRender = (r, s, cam) => { const U = mat.uniforms, root = m.parent; U.inv.value.copy(root.matrixWorld).invert(); U.ro.value.copy(cam.position).applyMatrix4(cam.parent ? U.inv.value : U.inv.value); U.mvp.value.copy(cam.projectionMatrix).multiply(cam.matrixWorldInverse).multiply(root.matrixWorld); nm.setFromMatrix4(U.inv.value); const L = s.userData.light; if (L) { U.sun.value.copy(L.dir).applyMatrix3(nm).normalize(); U.sunC.value.copy(L.sun); U.skyC.value.copy(L.sky); U.gndC.value.copy(L.gnd); } U.up.value.copy(up).applyMatrix3(nm).normalize(); mat.uniformsNeedUpdate = true; };
  return { mesh: m, set(j, radii) { b.makeEmpty(); j.forEach((p, i) => { J[i].set(p.x, p.y, p.z, radii[i]); b.expandByPoint(p); }); v.copy(j[0]).sub(j[9]).normalize(); mat.uniforms.arm.value.copy(v); b.expandByPoint(v.multiplyScalar(.4).add(j[0])); b.expandByScalar(.06); b.getCenter(m.position); b.getSize(m.scale); } };
}
