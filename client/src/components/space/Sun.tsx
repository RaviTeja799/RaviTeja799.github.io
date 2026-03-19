import { useRef, useMemo } from 'react';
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

const SFrag = `varying vec3 vN; varying vec2 vUv; uniform float t; ${HASH}
void main(){
  vec2 uv=vUv*2.8+vec2(t*.024,t*.014);
  float n=fbm(uv),n2=fbm(uv*2.2+vec2(n,n));
  vec3 col=mix(vec3(.88,.22,.0),vec3(1.,.52,.04),smoothstep(.25,.6,n2));
  col=mix(col,vec3(1.,.97,.55),smoothstep(.6,.9,n2));
  col*=(.85+.15*sin(t*2.1+n*8.));
  float c=1.-length(vUv-.5)*2.15; col+=vec3(1.,.97,.55)*max(c,0.)*.32;
  gl_FragColor=vec4(col,1.);}`;

const SUN_POS = new THREE.Vector3(38, -4, -560);

export function Sun() {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const meshRef = useRef<THREE.Mesh>(null);

  const coronaParticles = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const p = new Float32Array(2000 * 3);
    for (let i = 0; i < 2000; i++) {
      const t = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      const r = 30 + Math.random() * 42;
      p[i * 3] = Math.sin(ph) * Math.cos(t) * r;
      p[i * 3 + 1] = Math.sin(ph) * Math.sin(t) * r;
      p[i * 3 + 2] = Math.cos(ph) * r;
    }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    return g;
  }, []);

  useFrame(({ clock }) => {
    if (matRef.current) matRef.current.uniforms.t.value = clock.getElapsedTime();
    if (meshRef.current) meshRef.current.rotation.y += 0.00032;
  });

  return (
    <group position={SUN_POS}>
      <mesh ref={meshRef}>
        <sphereGeometry args={[28, 52, 52]} />
        <shaderMaterial
          ref={matRef}
          vertexShader={BV}
          fragmentShader={SFrag}
          uniforms={{ t: { value: 0 } }}
        />
      </mesh>
      {/* Multi-layer corona glow */}
      {[
        { r: 38, c: 0xffcc00, o: 0.22 },
        { r: 52, c: 0xff8800, o: 0.12 },
        { r: 68, c: 0xff4400, o: 0.06 },
        { r: 88, c: 0xff2200, o: 0.03 },
      ].map(({ r, c, o }, i) => (
        <mesh key={i}>
          <sphereGeometry args={[r, 16, 16]} />
          <meshBasicMaterial color={c} transparent opacity={o} side={THREE.BackSide} />
        </mesh>
      ))}
      {/* Corona particle cloud */}
      <points geometry={coronaParticles}>
        <pointsMaterial
          color={0xffaa00}
          size={1.0}
          transparent
          opacity={0.42}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}
