/**
 * Red Giant Renderer with GLSL Shader
 * 
 * Requirements: 3.6, 10.5
 * - Pulsating surface and outer atmosphere layers
 * - Position: (-42, 5, -1120), radius: 42
 */

import * as THREE from 'three';
import {
  redGiantVertexShader,
  redGiantFragmentShader,
  redGiantAtmosphereVertexShader,
  redGiantAtmosphereFragmentShader,
} from '../shaders/redGiant';

interface RedGiantRendererOptions {
  position?: THREE.Vector3;
  radius?: number;
  quality?: 'high' | 'medium' | 'low';
}

/**
 * RedGiantRenderer - Creates Red Giant with procedural GLSL shaders
 * 
 * Features:
 * - Pulsating surface with turbulent convection cells
 * - Outer atmosphere glow with Fresnel effect
 * - Animated granulation pattern
 * - Red-orange color gradient from core to edge
 * 
 * @returns THREE.Group containing Red Giant mesh and atmosphere layers
 */
export function createRedGiantRenderer(options: RedGiantRendererOptions = {}): THREE.Group {
  const {
    position = new THREE.Vector3(-42, 5, -1120),
    radius = 42,
    quality = 'high',
  } = options;

  // Determine detail level based on quality
  const detail = quality === 'high' ? 128 : quality === 'medium' ? 64 : 32;

  // Create group to hold all Red Giant elements
  const redGiantGroup = new THREE.Group();
  redGiantGroup.name = 'RedGiant';
  redGiantGroup.position.copy(position);

  // Red Giant surface material with custom shader
  const surfaceMaterial = new THREE.ShaderMaterial({
    vertexShader: redGiantVertexShader,
    fragmentShader: redGiantFragmentShader,
    uniforms: {
      uTime: { value: 0 },
    },
  });

  // Red Giant surface mesh
  const surfaceGeometry = new THREE.SphereGeometry(radius, detail, detail);
  const surfaceMesh = new THREE.Mesh(surfaceGeometry, surfaceMaterial);
  surfaceMesh.name = 'RedGiantSurface';
  redGiantGroup.add(surfaceMesh);

  // Outer atmosphere material (outer glow)
  const atmosphereMaterial = new THREE.ShaderMaterial({
    vertexShader: redGiantAtmosphereVertexShader,
    fragmentShader: redGiantAtmosphereFragmentShader,
    uniforms: {
      uTime: { value: 0 },
    },
    transparent: true,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  // Outer atmosphere mesh (larger than surface)
  const atmosphereGeometry = new THREE.SphereGeometry(radius * 1.35, detail, detail);
  const atmosphereMesh = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
  atmosphereMesh.name = 'RedGiantAtmosphere';
  redGiantGroup.add(atmosphereMesh);

  // Inner atmosphere layer for more intense glow
  const innerAtmosphereMaterial = new THREE.ShaderMaterial({
    vertexShader: redGiantAtmosphereVertexShader,
    fragmentShader: redGiantAtmosphereFragmentShader,
    uniforms: {
      uTime: { value: 0 },
    },
    transparent: true,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const innerAtmosphereGeometry = new THREE.SphereGeometry(radius * 1.15, detail, detail);
  const innerAtmosphereMesh = new THREE.Mesh(innerAtmosphereGeometry, innerAtmosphereMaterial);
  innerAtmosphereMesh.name = 'RedGiantInnerAtmosphere';
  redGiantGroup.add(innerAtmosphereMesh);

  // Surface particle effects (ejected material)
  const particleCount = quality === 'high' ? 60 : quality === 'medium' ? 40 : 20;
  const particleGeometry = new THREE.BufferGeometry();
  const particlePositions = new Float32Array(particleCount * 3);
  const particleSizes = new Float32Array(particleCount);
  const particleColors = new Float32Array(particleCount * 3);

  for (let i = 0; i < particleCount; i++) {
    // Random position on sphere surface with some extension outward
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const r = radius * (1.02 + Math.random() * 0.35);

    particlePositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    particlePositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    particlePositions[i * 3 + 2] = r * Math.cos(phi);

    // Vary sizes
    particleSizes[i] = 0.4 + Math.random() * 1.2;

    // Particle colors (red to orange to yellow)
    const colorMix = Math.random();
    if (colorMix < 0.3) {
      // Red
      particleColors[i * 3] = 1.0;
      particleColors[i * 3 + 1] = 0.3;
      particleColors[i * 3 + 2] = 0.1;
    } else if (colorMix < 0.6) {
      // Orange
      particleColors[i * 3] = 1.0;
      particleColors[i * 3 + 1] = 0.5;
      particleColors[i * 3 + 2] = 0.15;
    } else if (colorMix < 0.85) {
      // Orange-yellow
      particleColors[i * 3] = 1.0;
      particleColors[i * 3 + 1] = 0.7;
      particleColors[i * 3 + 2] = 0.3;
    } else {
      // Yellow-white (hot)
      particleColors[i * 3] = 1.0;
      particleColors[i * 3 + 1] = 0.85;
      particleColors[i * 3 + 2] = 0.5;
    }
  }

  particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
  particleGeometry.setAttribute('size', new THREE.BufferAttribute(particleSizes, 1));
  particleGeometry.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));

  // Particle material with custom shader for point sprites
  const particleMaterial = new THREE.PointsMaterial({
    size: 1.0,
    vertexColors: true,
    transparent: true,
    opacity: 0.7,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  });

  const particles = new THREE.Points(particleGeometry, particleMaterial);
  particles.name = 'RedGiantParticles';
  redGiantGroup.add(particles);

  // Store references for animation
  (redGiantGroup as any).userData = {
    surfaceMesh,
    atmosphereMesh,
    innerAtmosphereMesh,
    particles,
    surfaceMaterial,
    atmosphereMaterial,
    innerAtmosphereMaterial,
    particleGeometry,
    radius,
  };

  return redGiantGroup;
}

/**
 * Update Red Giant renderer (call in animation loop)
 * @param redGiantGroup - The Red Giant group returned by createRedGiantRenderer
 * @param deltaTime - Time since last frame in seconds
 */
export function updateRedGiantRenderer(redGiantGroup: THREE.Group, deltaTime: number): void {
  const userData = (redGiantGroup as any).userData;
  if (!userData) return;

  const { 
    surfaceMaterial, 
    atmosphereMaterial, 
    innerAtmosphereMaterial, 
    particles, 
    particleGeometry,
    radius 
  } = userData;

  // Update time uniform for animated effects
  if (surfaceMaterial.uniforms) {
    surfaceMaterial.uniforms.uTime.value += deltaTime;
  }
  if (atmosphereMaterial.uniforms) {
    atmosphereMaterial.uniforms.uTime.value += deltaTime;
  }
  if (innerAtmosphereMaterial.uniforms) {
    innerAtmosphereMaterial.uniforms.uTime.value += deltaTime;
  }

  // Animate surface particles
  if (particleGeometry) {
    const positions = particleGeometry.attributes.position.array as Float32Array;
    const count = positions.length / 3;

    for (let i = 0; i < count; i++) {
      // Get current position
      const x = positions[i * 3];
      const y = positions[i * 3 + 1];
      const z = positions[i * 3 + 2];

      // Calculate distance from center
      const dist = Math.sqrt(x * x + y * y + z * z);
      const normalizedDist = dist / radius;

      // Animate outward movement with pulsation
      const pulse = Math.sin((i * 0.4) + surfaceMaterial.uniforms.uTime.value * 1.5) * 0.015;
      const newDist = normalizedDist + pulse;

      // Re-normalize position
      if (dist > 0) {
        positions[i * 3] = (x / dist) * newDist * radius;
        positions[i * 3 + 1] = (y / dist) * newDist * radius;
        positions[i * 3 + 2] = (z / dist) * newDist * radius;
      }
    }

    particleGeometry.attributes.position.needsUpdate = true;
  }

  // Rotate particles slowly
  if (particles) {
    particles.rotation.y += deltaTime * 0.08;
    particles.rotation.x += deltaTime * 0.04;
  }
}

export default createRedGiantRenderer;