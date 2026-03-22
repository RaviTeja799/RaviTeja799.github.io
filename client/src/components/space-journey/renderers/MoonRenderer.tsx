/**
 * Moon Renderer with GLSL Shader
 * 
 * Requirements: 3.3, 10.2
 * - Procedural craters and surface noise
 * - Position: (-28, 3, -280), radius: 16
 */

import * as THREE from 'three';
import { moonVertexShader, moonFragmentShader } from '../shaders/moon';

interface MoonRendererOptions {
  position?: THREE.Vector3;
  radius?: number;
  quality?: 'high' | 'medium' | 'low';
}

/**
 * MoonRenderer - Creates Moon with procedural GLSL shaders
 * 
 * Features:
 * - Procedural craters at multiple scales (large, medium, small)
 * - Surface noise for terrain variation
 * - Crater rim highlights
 * - Subtle shadow tinting
 * 
 * @returns THREE.Group containing Moon mesh
 */
export function createMoonRenderer(options: MoonRendererOptions = {}): THREE.Group {
  const {
    position = new THREE.Vector3(-28, 3, -280),
    radius = 16,
    quality = 'high',
  } = options;

  // Determine detail level based on quality
  const detail = quality === 'high' ? 128 : quality === 'medium' ? 64 : 32;

  // Create group to hold all Moon elements
  const moonGroup = new THREE.Group();
  moonGroup.name = 'Moon';
  moonGroup.position.copy(position);

  // Moon surface material with custom shader
  const moonMaterial = new THREE.ShaderMaterial({
    vertexShader: moonVertexShader,
    fragmentShader: moonFragmentShader,
    uniforms: {
      uTime: { value: 0 },
    },
  });

  // Moon mesh
  const moonGeometry = new THREE.SphereGeometry(radius, detail, detail);
  const moonMesh = new THREE.Mesh(moonGeometry, moonMaterial);
  moonMesh.name = 'MoonSurface';
  moonGroup.add(moonMesh);

  // Store references for animation
  (moonGroup as any).userData = {
    moonMesh,
    moonMaterial,
  };

  return moonGroup;
}

/**
 * Update Moon renderer (call in animation loop)
 * @param moonGroup - The Moon group returned by createMoonRenderer
 * @param deltaTime - Time since last frame in seconds
 */
export function updateMoonRenderer(moonGroup: THREE.Group, deltaTime: number): void {
  const userData = (moonGroup as any).userData;
  if (!userData) return;

  const { moonMaterial, moonMesh } = userData;

  // Update time uniform for animated effects
  if (moonMaterial.uniforms) {
    moonMaterial.uniforms.uTime.value += deltaTime;
  }

  // Slow rotation for Moon (slower than Earth - ~27 days for full rotation)
  if (moonMesh) {
    moonMesh.rotation.y += deltaTime * 0.01;
  }
}

export default createMoonRenderer;