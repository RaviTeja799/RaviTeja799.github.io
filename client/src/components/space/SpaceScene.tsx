import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import { useEffect, useRef } from 'react';
import { CameraRig } from './CameraRig';
import { Earth } from './Earth';
import { Moon } from './Moon';
import { Sun } from './Sun';
import { SolarSystem } from './SolarSystem';
import { RedGiant } from './RedGiant';
import { BlackHole } from './BlackHole';
import { Galaxy } from './Galaxy';
import { WormholeTunnel } from './WormholeTunnel';
import { Nebulae } from './Nebulae';
import { Starfield } from './Starfield';

// Fog that updates per-sector based on scroll progress
const SECTOR_FOG: Record<string, number> = {
  earth: 0.00020, moon: 0.00038, sun: 0.00022, solar: 0.00016,
  rg: 0.00055, bh: 0.00078, galaxy: 0.00032, tunnel: 0.00088, contact: 0.00018,
};

const SECS = [
  { n: 'earth',   r: [0.00, 0.12] },
  { n: 'moon',    r: [0.12, 0.24] },
  { n: 'sun',     r: [0.24, 0.38] },
  { n: 'solar',   r: [0.38, 0.50] },
  { n: 'rg',      r: [0.50, 0.63] },
  { n: 'bh',      r: [0.63, 0.75] },
  { n: 'galaxy',  r: [0.75, 0.88] },
  { n: 'tunnel',  r: [0.88, 0.94] },
  { n: 'contact', r: [0.94, 1.00] },
];

function getSec(p: number) {
  for (const s of SECS) if (p >= s.r[0] && p < s.r[1]) return s.n;
  return 'contact';
}

function FogController({ scrollRef }: { scrollRef: React.MutableRefObject<number> }) {
  const { scene } = useThree();
  useEffect(() => {
    scene.fog = new THREE.FogExp2('#00000a', 0.00020);
  }, [scene]);
  useFrame(() => {
    const fog = scene.fog as THREE.FogExp2;
    if (!fog) return;
    const target = SECTOR_FOG[getSec(scrollRef.current)] ?? 0.0003;
    fog.density += (target - fog.density) * 0.012;
  });
  return null;
}

interface SpaceSceneProps {
  scrollRef: React.MutableRefObject<number>;
}

export function SpaceScene({ scrollRef }: SpaceSceneProps) {
  return (
    <Canvas
      style={{ position: 'fixed', inset: 0, zIndex: 0 }}
      camera={{ position: [0, 0, 120], fov: 58, near: 0.5, far: 8000 }}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.05,
      }}
      onCreated={({ gl }) => {
        gl.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      }}
    >
      <color attach="background" args={['#00000a']} />
      <ambientLight intensity={0.03} />
      <directionalLight position={[1.4, 0.5, 0.9]} intensity={1.2} />

      <FogController scrollRef={scrollRef} />
      <CameraRig scrollRef={scrollRef} />

      <Starfield />
      <Nebulae />
      <Earth />
      <Moon />
      <Sun />
      <SolarSystem />
      <RedGiant />
      <BlackHole />
      <Galaxy />
      <WormholeTunnel />

      <EffectComposer>
        <Bloom
          mipmapBlur
          luminanceThreshold={0.4}
          luminanceSmoothing={0.9}
          intensity={1.8}
        />
        <Vignette eskil={false} offset={0.2} darkness={0.7} />
      </EffectComposer>
    </Canvas>
  );
}
