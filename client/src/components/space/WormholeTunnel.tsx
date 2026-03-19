import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function WormholeTunnel() {
  const groupRef = useRef<THREE.Group>(null);

  const tunnelParticles = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const p = new Float32Array(4000 * 3);
    for (let i = 0; i < 4000; i++) {
      const z = Math.random() * -650;
      const aa = Math.random() * Math.PI * 2;
      const rr = 17 + Math.random() * 12;
      p[i * 3] = Math.cos(aa) * rr;
      p[i * 3 + 1] = Math.sin(aa) * rr;
      p[i * 3 + 2] = z;
    }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    return g;
  }, []);

  useFrame((_, dt) => {
    groupRef.current?.children.forEach((ch, i) => {
      if ((ch as any).rotation) {
        (ch as THREE.Mesh).rotation.z += dt * (0.18 + i * 0.008);
      }
    });
  });

  return (
    <group ref={groupRef} position={[0, 0, -1860]}>
      {/* 60 rings with HSL color gradient */}
      {Array.from({ length: 60 }, (_, i) => {
        const rr = 24 + Math.sin(i * 0.2) * 9;
        const hue = (i / 60) * 0.5 + 0.55;
        const opacity = Math.max(0, 0.66 - i * 0.007);
        return (
          <mesh key={i} position={[0, 0, -i * 12]}>
            <ringGeometry args={[rr - 0.52, rr + 0.52, 80]} />
            <meshBasicMaterial
              color={new THREE.Color().setHSL(hue, 1.0, 0.62)}
              side={THREE.DoubleSide}
              transparent
              opacity={opacity}
            />
          </mesh>
        );
      })}
      {/* Tunnel particle stream */}
      <points geometry={tunnelParticles}>
        <pointsMaterial
          color={0x8822ff}
          size={0.42}
          transparent
          opacity={0.6}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}
