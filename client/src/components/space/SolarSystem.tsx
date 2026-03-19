import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const SOL_POS = new THREE.Vector3(0, 0, -850);

const PLANET_DEFS = [
  { r: 1.1, orb: 20,  speed: 0.82, color: 0xaaaaaa },
  { r: 1.9, orb: 30,  speed: 0.60, color: 0xddcc88 },
  { r: 2.0, orb: 42,  speed: 0.40, color: 0x3a7acc },
  { r: 1.5, orb: 54,  speed: 0.28, color: 0xcc5533 },
  { r: 6.0, orb: 80,  speed: 0.12, color: 0xddbb88 },
  { r: 5.0, orb: 104, speed: 0.075, color: 0xeeccaa, ring: true },
  { r: 3.8, orb: 130, speed: 0.045, color: 0x88aacc },
  { r: 3.5, orb: 155, speed: 0.028, color: 0x4466cc },
];

export function SolarSystem() {
  const groupRef = useRef<THREE.Group>(null);
  const anglesRef = useRef<number[]>(PLANET_DEFS.map(() => Math.random() * Math.PI * 2));
  const planetRefs = useRef<(THREE.Mesh | null)[]>([]);

  const asteroidBelt = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const p = new Float32Array(2200 * 3);
    for (let i = 0; i < 2200; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 65 + (Math.random() - 0.5) * 10;
      p[i * 3] = Math.cos(a) * r;
      p[i * 3 + 1] = (Math.random() - 0.5) * 3;
      p[i * 3 + 2] = Math.sin(a) * r;
    }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    return g;
  }, []);

  useFrame(({ clock }, dt) => {
    const camZ = 0; // approximate
    const solDist = Math.abs(camZ - SOL_POS.z);
    const solTilt = Math.max(0, 1 - solDist / 180) * 1.15;
    if (groupRef.current) groupRef.current.rotation.x = solTilt;

    PLANET_DEFS.forEach((pd, i) => {
      anglesRef.current[i] += pd.speed * dt * 0.055;
      const mesh = planetRefs.current[i];
      if (mesh) {
        mesh.position.x = Math.cos(anglesRef.current[i]) * pd.orb;
        mesh.position.z = Math.sin(anglesRef.current[i]) * pd.orb;
        mesh.rotation.y += dt * 0.16;
      }
    });
  });

  return (
    <group ref={groupRef} position={SOL_POS}>
      {/* Central star */}
      <mesh>
        <sphereGeometry args={[7, 22, 22]} />
        <meshBasicMaterial color={0xffee44} />
      </mesh>
      {[{ r: 11, c: 0xffcc00, o: 0.25 }, { r: 16, c: 0xff8800, o: 0.14 }, { r: 22, c: 0xff4400, o: 0.07 }].map(({ r, c, o }, i) => (
        <mesh key={i}>
          <sphereGeometry args={[r, 14, 14]} />
          <meshBasicMaterial color={c} transparent opacity={o} side={THREE.BackSide} />
        </mesh>
      ))}

      {/* Planets + orbital rings */}
      {PLANET_DEFS.map((pd, i) => (
        <group key={i}>
          <mesh ref={el => (planetRefs.current[i] = el)}>
            <sphereGeometry args={[pd.r, 16, 16]} />
            <meshBasicMaterial color={pd.color} />
            {pd.ring && (
              <mesh rotation={[Math.PI / 3, 0, 0]}>
                <ringGeometry args={[pd.r * 1.5, pd.r * 2.4, 60]} />
                <meshBasicMaterial color={0xddcc99} side={THREE.DoubleSide} transparent opacity={0.62} />
              </mesh>
            )}
          </mesh>
          {/* Orbit ring */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[pd.orb - 0.2, pd.orb + 0.2, 90]} />
            <meshBasicMaterial color={0x1e3a5f} side={THREE.DoubleSide} transparent opacity={0.38} />
          </mesh>
        </group>
      ))}

      {/* Asteroid belt */}
      <points geometry={asteroidBelt}>
        <pointsMaterial color={0x887766} size={0.38} />
      </points>
    </group>
  );
}
