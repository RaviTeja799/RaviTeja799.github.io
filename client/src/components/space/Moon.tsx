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

const MFrag = `varying vec3 vN; varying vec2 vUv; ${HASH}
void main(){
  vec3 sun=normalize(vec3(.9,.3,.5)); float d=max(dot(vN,sun),.06);
  float n=fbm(vUv*5.5);
  vec3 base=vec3(.30,.28,.26)+vec3(n*.20);
  for(int ci=0;ci<14;ci++){
    vec2 cc=vec2(H(vec2(float(ci),.3)),H(vec2(float(ci),1.3)));
    float r=.018+H(vec2(float(ci),2.3))*.055, dd=length(vUv-cc);
    base=mix(base,base*.48,smoothstep(r,r*.58,dd)*.65);
    base+=smoothstep(r*1.4,r,dd)*smoothstep(r*.55,r*1.4,dd)*.14;}
  gl_FragColor=vec4(base*d,1.);}`;

const MOON_POS = new THREE.Vector3(-28, 3, -280);

export function Moon() {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame(() => {
    if (meshRef.current) meshRef.current.rotation.y += 0.0002;
  });

  return (
    <group position={MOON_POS}>
      <mesh ref={meshRef}>
        <sphereGeometry args={[16, 60, 60]} />
        <shaderMaterial vertexShader={BV} fragmentShader={MFrag} />
      </mesh>
      <mesh>
        <sphereGeometry args={[19, 16, 16]} />
        <meshBasicMaterial color={0x888888} transparent opacity={0.055} side={THREE.BackSide} />
      </mesh>
    </group>
  );
}
