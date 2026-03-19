import { useMemo } from 'react';
import * as THREE from 'three';

const GAL_POS = new THREE.Vector3(0, -10, -1620);

export function Galaxy() {
  const { positions, colors } = useMemo(() => {
    const cnt = 35000;
    const pos = new Float32Array(cnt * 3);
    const col = new Float32Array(cnt * 3);
    for (let i = 0; i < cnt; i++) {
      const arm = Math.floor(Math.random() * 4);
      const aA = (arm / 4) * Math.PI * 2;
      const r = Math.pow(Math.random(), 0.5) * 185;
      const sc = (1 - Math.pow(r / 185, 0.7)) * 0.55;
      const a = aA + r * 0.026 + (Math.random() - 0.5) * sc * 2.8;
      pos[i * 3] = Math.cos(a) * r + (Math.random() - 0.5) * 26;
      pos[i * 3 + 1] = (Math.random() - 0.5) * (4.5 - r * 0.018);
      pos[i * 3 + 2] = Math.sin(a) * r + (Math.random() - 0.5) * 26;
      const c = new THREE.Color().setHSL(0.58 + (r / 185) * 0.14, 0.88, 0.68 + (1 - r / 185) * 0.22);
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    return { positions: pos, colors: col };
  }, []);

  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return g;
  }, [positions, colors]);

  return (
    <group position={GAL_POS} rotation={[Math.PI * 0.15, 0, 0.2]}>
      <points geometry={geometry}>
        <pointsMaterial vertexColors size={0.5} transparent opacity={0.84} sizeAttenuation />
      </points>
      {/* Galactic core glow */}
      <mesh>
        <sphereGeometry args={[10, 18, 18]} />
        <meshBasicMaterial color={0xffeebb} transparent opacity={0.5} />
      </mesh>
      <mesh>
        <sphereGeometry args={[20, 18, 18]} />
        <meshBasicMaterial color={0xffaa44} transparent opacity={0.16} side={THREE.BackSide} />
      </mesh>
    </group>
  );
}
