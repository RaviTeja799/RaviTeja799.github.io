import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

// 25-waypoint spline from byclaude.txt - camera flies BESIDE each body
const SPLINE_POINTS = [
  new THREE.Vector3(  0,  0,  120),
  new THREE.Vector3( 70,  0,   80),
  new THREE.Vector3( 70,  0,  -20),
  new THREE.Vector3( 30,  2, -120),
  new THREE.Vector3(-60,  3, -230),
  new THREE.Vector3(-60,  3, -300),
  new THREE.Vector3(-20,  1, -400),
  new THREE.Vector3( 75, -2, -510),
  new THREE.Vector3( 75, -2, -600),
  new THREE.Vector3( 25, -1, -700),
  new THREE.Vector3(  0,  0, -790),
  new THREE.Vector3(  0,-50, -870),
  new THREE.Vector3(  0,  0, -960),
  new THREE.Vector3(-82,  4,-1060),
  new THREE.Vector3(-82,  4,-1150),
  new THREE.Vector3(-30,  2,-1260),
  new THREE.Vector3( 65,  0,-1330),
  new THREE.Vector3( 65,  0,-1420),
  new THREE.Vector3( 20,  1,-1520),
  new THREE.Vector3(  0, -5,-1620),
  new THREE.Vector3(-15,-10,-1720),
  new THREE.Vector3(  0,  0,-1840),
  new THREE.Vector3(  0,  0,-1920),
  new THREE.Vector3(  0,  0,-2080),
  new THREE.Vector3(  0,  0,-2200),
];

const camSpline = new THREE.CatmullRomCurve3(SPLINE_POINTS, false, 'catmullrom', 0.5);

// Body positions for lookback targeting
const LOOKBACKS = [
  { pos: new THREE.Vector3( 30,  0,     0), nearZ:   -20, range: 140 },
  { pos: new THREE.Vector3(-28,  3,  -280), nearZ:  -300, range: 120 },
  { pos: new THREE.Vector3( 38, -4,  -560), nearZ:  -600, range: 160 },
  { pos: new THREE.Vector3(  0,  0,  -850), nearZ:  -870, range: 130 },
  { pos: new THREE.Vector3(-42,  5, -1120), nearZ: -1150, range: 160 },
  { pos: new THREE.Vector3( 36,  0, -1380), nearZ: -1420, range: 140 },
  { pos: new THREE.Vector3(  0,-10, -1620), nearZ: -1670, range: 200 },
];

function getLookAt(camZ: number, baseForward: THREE.Vector3): THREE.Vector3 {
  let target = baseForward.clone();
  let maxW = 0;
  for (const lb of LOOKBACKS) {
    const d = Math.abs(camZ - lb.nearZ);
    if (d > lb.range) continue;
    const w = 1.0 - d / lb.range;
    const smoothW = w * w * (3 - 2 * w);
    if (smoothW > maxW) {
      maxW = smoothW;
      target = target.clone().lerp(lb.pos, smoothW);
    }
  }
  return target;
}

interface CameraRigProps {
  scrollRef: React.MutableRefObject<number>;
}

export function CameraRig({ scrollRef }: CameraRigProps) {
  const { camera } = useThree();
  const csX = useRef(0);
  const csY = useRef(0);
  const csZ = useRef(120);
  const lookX = useRef(0);
  const lookY = useRef(0);
  const lookZ = useRef(-60);

  useFrame(() => {
    const safe = Math.max(0, Math.min(scrollRef.current, 0.9999));
    const splinePos = new THREE.Vector3();
    camSpline.getPoint(safe, splinePos);

    // Smooth follow (lag = cinematic glide)
    csX.current += (splinePos.x - csX.current) * 0.055;
    csY.current += (splinePos.y - csY.current) * 0.055;
    csZ.current += (splinePos.z - csZ.current) * 0.055;
    camera.position.set(csX.current, csY.current, csZ.current);

    // LookAt — body-centered approach with smooth blend
    const tang = new THREE.Vector3();
    camSpline.getTangent(Math.max(0, Math.min(safe + 0.005, 1)), tang);
    const baseForward = new THREE.Vector3(
      csX.current + tang.x * 80,
      csY.current + tang.y * 80,
      csZ.current + tang.z * 80
    );
    const targetLook = getLookAt(csZ.current, baseForward);

    lookX.current += (targetLook.x - lookX.current) * 0.045;
    lookY.current += (targetLook.y - lookY.current) * 0.045;
    lookZ.current += (targetLook.z - lookZ.current) * 0.045;
    camera.lookAt(lookX.current, lookY.current, lookZ.current);
  });

  return null;
}
