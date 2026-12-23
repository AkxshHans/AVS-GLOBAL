import * as THREE from "three";
const NOISE = /* glsl */ `
float hash(vec2 p){ vec3 p3=fract(vec3(p.xyx)*.1031); p3+=dot(p3,p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*noise(p); p=p*2.03+17.1; a*=.5; } return s; }
`;
const VERT = `varying vec3 vW; varying vec2 vUv; void main(){ vUv=uv; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;

export function makeWater(tex) {
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false,
    uniforms: { uTime: { value: 0 }, uOff: { value: 0 }, uOpacity: { value: 0 }, uMap: { value: tex } },
    vertexShader: VERT,
    fragmentShader: `
      precision highp float;
      uniform sampler2D uMap; uniform float uTime,uOff,uOpacity; varying vec3 vW;
      void main(){
        vec2 p=vW.xz; p.y-=uOff;
        vec2 w=0.004*vec2(sin(p.y*0.045+uTime*0.6),cos(p.x*0.05+uTime*0.5));
        vec2 uv1=vec2(p.x/302.,p.y/141.)+w;
        vec2 uv2=vec2(p.y/205.,-p.x/96.)+vec2(.37,.61)-w*1.3;
        vec3 a=texture2D(uMap,uv1).rgb, b=texture2D(uMap,uv2).rgb;
        vec3 c=(a*0.62+b*0.38)*vec3(1.35,1.06,1.1);
        gl_FragColor=vec4(c,uOpacity);
      }`,
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000), mat);
  m.rotation.x = -Math.PI / 2; m.position.y = -6; m.frustumCulled = false; m.renderOrder = -3;
  return m;
}

export function makeShipPlane(tex, w, h) {
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false,
    uniforms: { uMap: { value: tex }, uTime: { value: 0 }, uOpacity: { value: 1 }, uOff: { value: 0 } },
    vertexShader: VERT,
    fragmentShader: `
      precision highp float;
      uniform sampler2D uMap; uniform float uTime,uOpacity,uOff; varying vec2 vUv;
      ${NOISE}
      void main(){
        vec2 uv=vUv;
        float hull=smoothstep(0.412,0.43,uv.x)*(1.-smoothstep(0.575,0.592,uv.x))*smoothstep(0.06,0.1,1.-uv.y)*(1.-smoothstep(0.88,0.92,1.-uv.y));
        vec2 q=uv*vec2(70.,95.);
        vec2 d=vec2(noise(q+vec2(uTime*0.6,-uTime*0.9+uOff*2.))-.5, noise(q*1.3+vec2(-uTime*0.5,uTime*0.7)+7.)-.5);
        uv+=d*0.0045*(1.-hull);
        vec3 c=texture2D(uMap,uv).rgb;
        float tw=noise(q*1.7+vec2(uTime*1.2,uTime*0.8));
        c+=(1.-hull)*(tw-.5)*0.05;
        float a=smoothstep(0.,0.16,vUv.x)*smoothstep(0.,0.16,1.-vUv.x)*smoothstep(0.,0.1,vUv.y)*smoothstep(0.,0.1,1.-vUv.y);
        gl_FragColor=vec4(c,a*uOpacity);
      }`,
  });
  const g = new THREE.PlaneGeometry(w, h); g.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(g, mat); m.renderOrder = -2; m.frustumCulled = false; return m;
}
