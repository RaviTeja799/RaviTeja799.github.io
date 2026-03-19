import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const HASH = `
  float H(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float SN(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);
    return mix(mix(H(i),H(i+vec2(1,0)),u.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),u.x),u.y);}`;

// Interstellar-style accretion disk with warm gold/orange tones
const AccFrag = `varying vec2 vUv; uniform float t; ${HASH}
void main(){
  vec2 c=vec2(.5); float r=length(vUv-c)*2.;
  float ang=atan(vUv.y-c.y,vUv.x-c.x);
  float sp=fract(ang/6.2832+r*3.8-t*.65);
  float n=SN(vec2(r*15.,ang*6.+t*2.8)),n2=SN(vec2(r*9.,ang*4.-t*1.6));
  // Warm gold/orange palette (Interstellar style, not blue)
  vec3 hot=vec3(1.0,0.97,0.72);
  vec3 warm=vec3(1.0,0.55,0.08);
  vec3 deep=vec3(0.6,0.08,0.0);
  vec3 col=mix(mix(hot,warm,smoothstep(.0,.52,r)),deep,smoothstep(.52,1.,r));
  col+=vec3(sp*.28*(1.-r)+n*.16);
  col+=vec3(n2*.12,n2*.04,0.)*(1.-r);
  float al=(1.-smoothstep(.80,1.,r))*smoothstep(.25,.37,r)*(.62+n*.38);
  gl_FragColor=vec4(col,al);}`;

const AccVert = `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;

const BH_POS = new THREE.Vector3(36, 0, -1380);

export function BlackHole() {
  const diskMatRef = useRef<THREE.ShaderMaterial>(null);

  useFrame(({ clock }) => {
    if (diskMatRef.current) diskMatRef.current.uniforms.t.value = clock.getElapsedTime();
  });

  return (
    <group position={BH_POS}>
      {/* Main accretion disk - horizontal flat disk */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[150, 150]} />
        <shaderMaterial
          ref={diskMatRef}
          vertexShader={AccVert}
          fragmentShader={AccFrag}
          uniforms={{ t: { value: 0 } }}
          transparent
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Black void core */}
      <mesh>
        <sphereGeometry args={[11, 30, 30]} />
        <meshBasicMaterial color={0x000000} />
      </mesh>

      {/* Ultra-bright photon ring at event horizon */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[11, 12.5, 120]} />
        <meshBasicMaterial
          color={0xffeeaa}
          side={THREE.DoubleSide}
          transparent
          opacity={0.9}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Interstellar-style gravitational lensing rings
          Light bends OVER the top and UNDER the bottom of the event horizon.
          Multiple rings at varied tilt angles simulate warped photon paths */}
      {Array.from({ length: 12 }, (_, i) => {
        const tilt = (i / 12) * Math.PI; // 0 → PI across all angles
        const hue = 0.06 + i * 0.008; // warm gold shifting slightly
        const lr = 12.5 + i * 4.2;
        const opacity = 0.32 - i * 0.018;
        return (
          <mesh
            key={i}
            rotation={[tilt * 0.22, i * 0.17, 0]}
          >
            <ringGeometry args={[lr - 0.55, lr + 0.55, 80]} />
            <meshBasicMaterial
              color={new THREE.Color().setHSL(hue, 1.0, 0.56 + i * 0.016)}
              side={THREE.DoubleSide}
              transparent
              opacity={opacity}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        );
      })}

      {/* Top lensing arc - light wrapping OVER the black sphere */}
      <mesh rotation={[0.15, 0, 0]}>
        <ringGeometry args={[13, 15.5, 120, 1, 0, Math.PI]} />
        <meshBasicMaterial
          color={0xffd070}
          side={THREE.DoubleSide}
          transparent
          opacity={0.55}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Bottom lensing arc - light wrapping UNDER the black sphere */}
      <mesh rotation={[-0.15, 0, Math.PI]}>
        <ringGeometry args={[13, 15.5, 120, 1, 0, Math.PI]} />
        <meshBasicMaterial
          color={0xffd070}
          side={THREE.DoubleSide}
          transparent
          opacity={0.55}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
