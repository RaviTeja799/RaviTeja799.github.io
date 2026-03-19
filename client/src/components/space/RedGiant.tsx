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

const RFrag = `varying vec3 vN; varying vec2 vUv; uniform float t; ${HASH}
void main(){
  vec2 uv=vUv*2.5+vec2(t*.034,t*.021);
  float n=fbm(uv),n2=fbm(uv*2.1+vec2(n*1.4,n*1.4));
  vec3 col=mix(vec3(.6,.07,.0),vec3(1.,.34,.02),smoothstep(.25,.62,n2));
  col=mix(col,vec3(1.,.88,.28),smoothstep(.62,.92,n2));
  col*=(.85+.15*sin(t*1.6+n*8.5));
  col=mix(col,vec3(1.,.55,.1),pow(1.-dot(vN,vec3(0,0,1)),2.5)*.34);
  col+=smoothstep(.78,.96,n2)*vec3(1.,.95,.7)*.28;
  gl_FragColor=vec4(col,1.);}`;

const RG_POS = new THREE.Vector3(-42, 5, -1120);

export function RedGiant() {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (matRef.current) matRef.current.uniforms.t.value = t;
    if (meshRef.current) meshRef.current.scale.setScalar(1 + Math.sin(t * 1.5) * 0.022);
  });

  return (
    <group position={RG_POS}>
      <mesh ref={meshRef}>
        <sphereGeometry args={[42, 58, 58]} />
        <shaderMaterial ref={matRef} vertexShader={BV} fragmentShader={RFrag} uniforms={{ t: { value: 0 } }} />
      </mesh>
      {[{ r: 58, c: 0xff2200, o: 0.15 }, { r: 78, c: 0xff6600, o: 0.075 }, { r: 100, c: 0xff9900, o: 0.035 }].map(({ r, c, o }, i) => (
        <mesh key={i}>
          <sphereGeometry args={[r, 16, 16]} />
          <meshBasicMaterial color={c} transparent opacity={o} side={THREE.BackSide} />
        </mesh>
      ))}
    </group>
  );
}
