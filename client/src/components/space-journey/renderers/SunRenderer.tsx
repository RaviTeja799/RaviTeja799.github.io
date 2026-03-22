/**
 * Sun Renderer with GLSL Shader
 * 
 * Requirements: 3.4, 10.3
 * - Animated plasma, corona glow, solar flare particles
 * - Position: (38, -4, -560), radius: 28
 */

import * as THREE from 'three';
import {
  sunVertexShader,
  sunFragmentShader,
  sunCoronaVertexShader,
  sunCoronaFragmentShader,
} from '../shaders/sun';

interface SunRendererOptions {
  position?: THREE.Vector3;
  radius?: number;
  quality?: 'high' | 'medium' | 'low';
}

/**
 * SunRenderer - Creates Sun with procedural GLSL shaders
 * 
 * Features:
 * - Animated plasma surface with turbulent patterns
 * - Solar flares that rotate and pulse
 * - Corona glow with Fresnel effect
 * - Pulsating brightness
 * 
 * @returns THREE.Group containing Sun mesh, corona, and flare particles
 */
export function createSunRenderer(options: SunRendererOptions = {}): THREE.Group {
  const {
    position = new THREE.Vector3(38, -4, -560),
    radius = 28,
    quality = 'high',
  } = options;

  // Determine detail level based on quality
  const detail = quality === 'high' ? 128 : quality === 'medium' ? 64 : 32;

  // Create group to hold all Sun elements
  const sunGroup = new THREE.Group();
  sunGroup.name = 'Sun';
  sunGroup.position.copy(position);

  // Sun surface material with custom shader
  const sunMaterial = new THREE.ShaderMaterial({
    vertexShader: sunVertexShader,
    fragmentShader: sunFragmentShader,
    uniforms: {
      uTime: { value: 0 },
    },
  });

  // Sun mesh
  const sunGeometry = new THREE.SphereGeometry(radius, detail, detail);
  const sunMesh = new THREE.Mesh(sunGeometry, sunMaterial);
  sunMesh.name = 'SunSurface';
  sunGroup.add(sunMesh);

  // Corona material (outer glow)
  const coronaMaterial = new THREE.ShaderMaterial({
    vertexShader: sunCoronaVertexShader,
    fragmentShader: sunCoronaFragmentShader,
    uniforms: {
      uTime: { value: 0 },
    },
    transparent: true,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  // Corona mesh (larger than sun surface)
  const coronaGeometry = new THREE.SphereGeometry(radius * 1.4, detail, detail);
  const coronaMesh = new THREE.Mesh(coronaGeometry, coronaMaterial);
  coronaMesh.name = 'SunCorona';
  sunGroup.add(coronaMesh);

  // Inner corona layer for more intense glow
  const innerCoronaMaterial = new THREE.ShaderMaterial({
    vertexShader: sunCoronaVertexShader,
    fragmentShader: sunCoronaFragmentShader,
    uniforms: {
      uTime: { value: 0 },
    },
    transparent: true,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const innerCoronaGeometry = new THREE.SphereGeometry(radius * 1.2, detail, detail);
  const innerCoronaMesh = new THREE.Mesh(innerCoronaGeometry, innerCoronaMaterial);
  innerCoronaMesh.name = 'SunInnerCorona';
  sunGroup.add(innerCoronaMesh);

  // Solar flare particles
  const flareCount = quality === 'high' ? 80 : quality === 'medium' ? 50 : 30;
  const flareGeometry = new THREE.BufferGeometry();
  const flarePositions = new Float32Array(flareCount * 3);
  const flareSizes = new Float32Array(flareCount);
  const flareColors = new Float32Array(flareCount * 3);

  for (let i = 0; i < flareCount; i++) {
    // Random position on sphere surface
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const r = radius * (1.05 + Math.random() * 0.4);

    flarePositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    flarePositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    flarePositions[i * 3 + 2] = r * Math.cos(phi);

    // Vary sizes
    flareSizes[i] = 0.5 + Math.random() * 1.5;

    // Flare colors (yellow to orange to red)
    const colorMix = Math.random();
    if (colorMix < 0.4) {
      // Yellow
      flareColors[i * 3] = 1.0;
      flareColors[i * 3 + 1] = 0.95;
      flareColors[i * 3 + 2] = 0.5;
    } else if (colorMix < 0.7) {
      // Orange
      flareColors[i * 3] = 1.0;
      flareColors[i * 3 + 1] = 0.7;
      flareColors[i * 3 + 2] = 0.2;
    } else {
      // Red-orange
      flareColors[i * 3] = 1.0;
      flareColors[i * 3 + 1] = 0.4;
      flareColors[i * 3 + 2] = 0.1;
    }
  }

  flareGeometry.setAttribute('position', new THREE.BufferAttribute(flarePositions, 3));
  flareGeometry.setAttribute('size', new THREE.BufferAttribute(flareSizes, 1));
  flareGeometry.setAttribute('color', new THREE.BufferAttribute(flareColors, 3));

  // Flare material with custom shader for point sprites
  const flareMaterial = new THREE.PointsMaterial({
    size: 1.2,
    vertexColors: true,
    transparent: true,
    opacity: 0.8,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  });

  const flareParticles = new THREE.Points(flareGeometry, flareMaterial);
  flareParticles.name = 'SunFlares';
  sunGroup.add(flareParticles);

  // Store references for animation
  (sunGroup as any).userData = {
    sunMesh,
    coronaMesh,
    innerCoronaMesh,
    flareParticles,
    sunMaterial,
    coronaMaterial,
    innerCoronaMaterial,
    flareGeometry,
  };

  return sunGroup;
}

/**
 * Update Sun renderer (call in animation loop)
 * @param sunGroup - The Sun group returned by createSunRenderer
 * @param deltaTime - Time since last frame in seconds
 */
export function updateSunRenderer(sunGroup: THREE.Group, deltaTime: number): void {
  const userData = (sunGroup as any).userData;
  if (!userData) return;

  const { sunMaterial, coronaMaterial, innerCoronaMaterial, flareParticles, flareGeometry } = userData;

  // Update time uniform for animated effects
  if (sunMaterial.uniforms) {
    sunMaterial.uniforms.uTime.value += deltaTime;
  }
  if (coronaMaterial.uniforms) {
    coronaMaterial.uniforms.uTime.value += deltaTime;
  }
  if (innerCoronaMaterial.uniforms) {
    innerCoronaMaterial.uniforms.uTime.value += deltaTime;
  }

  // Animate flare particles
  if (flareGeometry) {
    const positions = flareGeometry.attributes.position.array as Float32Array;
    const count = positions.length / 3;

    for (let i = 0; i < count; i++) {
      // Get current position
      const x = positions[i * 3];
      const y = positions[i * 3 + 1];
      const z = positions[i * 3 + 2];

      // Calculate distance from center
      const dist = Math.sqrt(x * x + y * y + z * z);
      const normalizedDist = dist / 28; // Normalize by sun radius

      // Animate outward movement with pulsation
      const pulse = Math.sin((i * 0.5) + sunMaterial.uniforms.uTime.value * 2) * 0.02;
      const newDist = normalizedDist + pulse;

      // Re-normalize position
      if (dist > 0) {
        positions[i * 3] = (x / dist) * newDist * 28;
        positions[i * 3 + 1] = (y / dist) * newDist * 28;
        positions[i * 3 + 2] = (z / dist) * newDist * 28;
      }
    }

    flareGeometry.attributes.position.needsUpdate = true;
  }

  // Rotate flare particles slowly
  if (flareParticles) {
    flareParticles.rotation.y += deltaTime * 0.1;
    flareParticles.rotation.x += deltaTime * 0.05;
  }
}

export default createSunRenderer;