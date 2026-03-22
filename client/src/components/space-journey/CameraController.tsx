/**
 * CameraController - Spline-based camera movement with flyby physics
 * 
 * Requirements: 1.2, 2.1, 2.2, 2.3, 2.4
 * - CatmullRomCurve3 spline with 25 waypoints
 * - Camera position interpolation along spline
 * - Flyby physics: minimum distance (body_radius + 30) from each body
 * - LookAt target interpolation toward/away from bodies
 */

import { useEffect, useRef, useMemo } from 'react';
import * as THREE from 'three';

export interface CelestialBodyConfig {
  name: string;
  position: THREE.Vector3;
  radius: number;
  scrollStart: number;
  scrollEnd: number;
}

export interface CameraControllerProps {
  camera: THREE.PerspectiveCamera | null;
  progress: number; // 0-1 scroll progress
  enabled?: boolean;
}

// Celestial body configurations per spec
export const CELESTIAL_BODIES: CelestialBodyConfig[] = [
  { name: 'Earth', position: new THREE.Vector3(30, 0, 0), radius: 22, scrollStart: 0.0, scrollEnd: 0.15 },
  { name: 'Moon', position: new THREE.Vector3(-28, 3, -280), radius: 16, scrollStart: 0.0, scrollEnd: 0.15 },
  { name: 'Sun', position: new THREE.Vector3(38, -4, -560), radius: 28, scrollStart: 0.15, scrollEnd: 0.30 },
  { name: 'Solar System', position: new THREE.Vector3(0, 0, -850), radius: 155, scrollStart: 0.30, scrollEnd: 0.45 },
  { name: 'Red Giant', position: new THREE.Vector3(-42, 5, -1120), radius: 42, scrollStart: 0.45, scrollEnd: 0.60 },
  { name: 'Black Hole', position: new THREE.Vector3(36, 0, -1380), radius: 11, scrollStart: 0.60, scrollEnd: 0.75 },
  { name: 'Milky Way', position: new THREE.Vector3(0, -10, -1620), radius: 185, scrollStart: 0.75, scrollEnd: 0.85 },
  { name: 'Wormhole Tunnel', position: new THREE.Vector3(0, 0, -1860), radius: 50, scrollStart: 0.85, scrollEnd: 0.95 },
  { name: 'Contact Void', position: new THREE.Vector3(0, 0, -2050), radius: 100, scrollStart: 0.95, scrollEnd: 1.0 },
];

// Minimum distance from body center (body_radius + 30)
const MIN_DISTANCE_OFFSET = 30;

// LookAt interpolation threshold
const LOOKAT_THRESHOLD = 100;

/**
 * Generate 25 waypoints for the camera spline
 * Ensures minimum distance from each celestial body
 */
function generateSplineWaypoints(): THREE.Vector3[] {
  const waypoints: THREE.Vector3[] = [];
  const totalDepth = 2250; // From Z=200 to Z=-2050
  const numPoints = 25;
  
  for (let i = 0; i < numPoints; i++) {
    const t = i / (numPoints - 1);
    const baseZ = 200 - t * totalDepth;
    
    // Calculate base X position (slight curve through space)
    const baseX = Math.sin(t * Math.PI * 0.5) * 40 - 20;
    
    // Calculate base Y position (gentle wave)
    const baseY = Math.sin(t * Math.PI * 2) * 10;
    
    let point = new THREE.Vector3(baseX, baseY, baseZ);
    
    // Ensure minimum distance from each celestial body
    for (const body of CELESTIAL_BODIES) {
      const minDist = body.radius + MIN_DISTANCE_OFFSET;
      const toBody = point.clone().sub(body.position);
      const dist = toBody.length();
      
      if (dist < minDist) {
        // Push point away from body
        toBody.normalize().multiplyScalar(minDist);
        point = body.position.clone().add(toBody);
      }
    }
    
    waypoints.push(point);
  }
  
  return waypoints;
}

/**
 * Get the LookAt target based on current camera position and bodies
 * Interpolates toward body center when within threshold
 */
function getLookAtTarget(
  cameraPos: THREE.Vector3,
  progress: number
): THREE.Vector3 {
  // Find the body that should be in view based on scroll progress
  let targetBody: CelestialBodyConfig | null = null;
  
  for (const body of CELESTIAL_BODIES) {
    // Check if this body is in the current scroll range
    if (progress >= body.scrollStart - 0.05 && progress <= body.scrollEnd + 0.05) {
      targetBody = body;
      break;
    }
  }
  
  if (targetBody) {
    // Look at the body
    return targetBody.position.clone();
  }
  
  // Default: look at the next waypoint ahead
  return new THREE.Vector3(cameraPos.x, cameraPos.y, cameraPos.z - 100);
}

/**
 * CameraController manages spline-based camera movement
 */
export function CameraController({
  camera,
  progress,
  enabled = true,
}: CameraControllerProps) {
  const splineRef = useRef<THREE.CatmullRomCurve3 | null>(null);
  const lookAtRef = useRef(new THREE.Vector3(0, 0, 0));
  const progressRef = useRef(progress);
  
  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);
  
  // Generate spline waypoints once
  const waypoints = useMemo(() => generateSplineWaypoints(), []);
  
  // Create spline
  useEffect(() => {
    if (waypoints.length > 0) {
      splineRef.current = new THREE.CatmullRomCurve3(waypoints, false, 'centripetal', 0.5);
    }
  }, [waypoints]);
  
  // Update camera position and lookAt based on progress with cinematic drift
  useEffect(() => {
    if (!enabled || !camera || !splineRef.current) return;
    
    let animationFrameId: number;
    
    const animate = () => {
      const spline = splineRef.current;
      if (!spline) return;

      const currentProgress = progressRef.current;

      // Get position on spline (0-1 progress)
      const position = spline.getPointAt(currentProgress);
      
      // Calculate cinematic handheld drift
      const time = performance.now() * 0.0005;
      const driftX = Math.sin(time * 0.8) * 1.5 + Math.sin(time * 1.5) * 0.5;
      const driftY = Math.cos(time * 0.7) * 1.5 + Math.sin(time * 1.3) * 0.5;
      
      // Update camera position
      camera.position.set(
        position.x + driftX,
        position.y + driftY,
        position.z
      );
      
      // Calculate target lookAt
      const target = getLookAtTarget(position, currentProgress);
      
      // Add slight lookAt drift for organic framing
      target.x += Math.cos(time * 0.5) * 1.0;
      target.y += Math.sin(time * 0.6) * 1.0;
      
      // Smooth lookAt interpolation
      lookAtRef.current.lerp(target, 0.05);
      camera.lookAt(lookAtRef.current);
      
      animationFrameId = requestAnimationFrame(animate);
    };
    
    animate();
    
    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [camera, progress, enabled]);
  
  return null;
}

export default CameraController;