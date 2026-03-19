import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const BV = `varying vec3 vN; varying vec2 vUv;
  void main(){ vN=normalize(normalMatrix*normal); vUv=uv;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;

const HASH = `
  float H(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float SN(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);
    return mix(mix(H(i),H(i+vec2(1,0)),u.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),u.x),u.y);}
  float fbm(vec2 p){float v=0.,a=.5;
    for(int i=0;i<5;i++){v+=a*SN(p);p*=2.;a*=.5;} return v;}`;

const EFrag = `varying vec3 vN; varying vec2 vUv; uniform float t; ${HASH}
void main(){
  vec3 sun=normalize(vec3(1.4,.5,.9));
  float d=max(dot(vN,sun),.0);
  vec2 uv=vUv*3.5+vec2(t*.007,0.);
  float n=fbm(uv), land=smoothstep(.46,.52,n);
  vec3 oc=mix(vec3(.04,.18,.55),vec3(.08,.38,.68),smoothstep(.42,.46,n));
  vec3 lc=mix(vec3(.08,.22,.06)+vec3(n*.1),vec3(.50,.36,.16),smoothstep(.56,.68,n));
  vec3 col=mix(oc,lc,land);
  col=mix(col,vec3(.94,.97,1.),smoothstep(.80,.96,abs(vUv.y-.5)*2.));
  col=mix(col,vec3(.93,.95,.99),smoothstep(.60,.74,fbm(uv*1.7+vec2(t*.01,t*.005)))*.78);
  col*=(.05+d*.95);
  col+=land*(1.-smoothstep(0.,.25,d))*vec3(.9,.75,.35)*.28;
  gl_FragColor=vec4(col,1.);}`;

const aFrag = `varying vec3 vN;void main(){float i=pow(.60-dot(vN,vec3(0,0,1)),2.);gl_FragColor=vec4(.12,.48,1.,i*.78);}`;

const EARTH_POS = new THREE.Vector3(30, 0, 0);

export function Earth() {
  const earthRef = useRef<THREE.Mesh>(null);
  const matRef = useRef<THREE.ShaderMaterial>(null);

  useFrame(({ clock }) => {
    if (matRef.current) matRef.current.uniforms.t.value = clock.getElapsedTime();
    if (earthRef.current) earthRef.current.rotation.y += 0.00072;
  });

  return (
    <group position={EARTH_POS}>
      {/* Earth sphere with procedural GLSL shader */}
      <mesh ref={earthRef}>
        <sphereGeometry args={[22, 80, 80]} />
        <shaderMaterial
          ref={matRef}
          vertexShader={BV}
          fragmentShader={EFrag}
          uniforms={{ t: { value: 0 } }}
        />
      </mesh>
      {/* Atmosphere glow */}
      <mesh>
        <sphereGeometry args={[25.5, 32, 32]} />
        <shaderMaterial
          vertexShader={BV}
          fragmentShader={aFrag}
          transparent
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      {/* Outer halo */}
      <mesh>
        <sphereGeometry args={[32, 18, 18]} />
        <meshBasicMaterial
          color={0x1144ee}
          transparent
          opacity={0.06}
          side={THREE.BackSide}
        />
      </mesh>
    </group>
  );
}
