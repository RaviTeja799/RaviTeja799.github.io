import { useMemo } from 'react';
import * as THREE from 'three';

const NEBULAE = [
  [60, 25, -150, 0x7c3aed, 85],
  [-55, 18, -430, 0x06b6d4, 75],
  [55, -20, -1000, 0xf97316, 65],
  [-65, 28, -1300, 0x7c3aed, 75],
  [45, -12, -1720, 0x06b6d4, 110],
  [0, 6, -2000, 0x7c3aed, 95],
] as const;

export function Nebulae() {
  const nebulaClouds = useMemo(() =>
    NEBULAE.map(([x, y, z, color, spread]) => {
      const g = new THREE.BufferGeometry();
      const p = new Float32Array(600 * 3);
      for (let i = 0; i < 600; i++) {
        p[i * 3] = (Math.random() - 0.5) * spread + x;
        p[i * 3 + 1] = (Math.random() - 0.5) * spread * 0.4 + y;
        p[i * 3 + 2] = (Math.random() - 0.5) * spread * 0.38 + z;
      }
      g.setAttribute('position', new THREE.BufferAttribute(p, 3));
      return { geometry: g, color };
    }), []);

  return (
    <>
      {nebulaClouds.map(({ geometry, color }, i) => (
        <points key={i} geometry={geometry}>
          <pointsMaterial
            color={color}
            size={2.0}
            transparent
            opacity={0.1}
            blending={THREE.AdditiveBlending}
          />
        </points>
      ))}
    </>
  );
}
