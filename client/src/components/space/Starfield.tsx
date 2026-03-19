import { useMemo } from 'react';
import * as THREE from 'three';

function makeStarField(n: number, spread: number, size: number, color: number) {
  const g = new THREE.BufferGeometry();
  const p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    p[i * 3] = (Math.random() - 0.5) * spread;
    p[i * 3 + 1] = (Math.random() - 0.5) * spread;
    p[i * 3 + 2] = (Math.random() - 0.5) * spread - 900;
  }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  return { geometry: g, color, size };
}

export function Starfield() {
  const layers = useMemo(() => [
    makeStarField(5000, 5000, 0.55, 0xe8f4ff),
    makeStarField(9000, 7000, 0.28, 0xc8deff),
    makeStarField(14000, 9000, 0.13, 0xa0b8e0),
  ], []);

  return (
    <>
      {layers.map(({ geometry, color, size }, i) => (
        <points key={i} geometry={geometry}>
          <pointsMaterial color={color} size={size} transparent opacity={0.88} sizeAttenuation />
        </points>
      ))}
    </>
  );
}
