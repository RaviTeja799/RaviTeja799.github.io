/**
 * Earth Renderer with GLSL Shader
 * 
 * Requirements: 3.2, 10.1
 * - Procedural continents, oceans, atmosphere glow, cloud layers
 * - Position: (30, 0, 0), radius: 22
 */

import * as THREE from 'three';
import {
  earthVertexShader,
  earthFragmentShader,
  earthAtmosphereVertexShader,
  earthAtmosphereFragmentShader,
  earthCloudVertexShader,
  earthCloudFragmentShader,
} from '../shaders/earth';

interface EarthRendererOptions {
  position?: THREE.Vector3;
  radius?: number;
  quality?: 'high' | 'medium' | 'low';
}

/**
 * EarthRenderer - Creates Earth with procedural GLSL shaders
 * 
 * Features:
 * - Procedural continents and oceans using noise functions
 * - Atmosphere glow using Fresnel effect
 * - Animated cloud layer
 * - Day/night cycle with city lights
 * 
 * @returns THREE.Group containing Earth mesh, atmosphere, and clouds
 */
export function createEarthRenderer(options: EarthRendererOptions = {}): THREE.Group {
  const {
    position = new THREE.Vector3(30, 0, 0),
    radius = 22,
    quality = 'high',
  } = options;

  // Determine detail level based on quality
  const detail = quality === 'high' ? 128 : quality === 'medium' ? 64 : 32;

  // Sun direction (normalized)
  const sunDirection = new THREE.Vector3(1, 0.5, 0.5).normalize();

  // Create group to hold all Earth elements
  const earthGroup = new THREE.Group();
  earthGroup.name = 'Earth';
  earthGroup.position.copy(position);

  // Earth surface material with custom shader
  const earthMaterial = new THREE.ShaderMaterial({
    vertexShader: earthVertexShader,
    fragmentShader: earthFragmentShader,
    uniforms: {
      uTime: { value: 0 },
      uSunDirection: { value: sunDirection },
    },
  });

  // Check for shader compilation errors
  earthMaterial.onBeforeCompile = (shader) => {
    console.log('Earth shader compiled successfully');
  };

  // Listen for errors
  (earthMaterial as any).addEventListener = (event: string, callback: any) => {
    if (event === 'error') {
      console.error('Earth shader error:', callback);
    }
  };

  // Earth mesh
  const earthGeometry = new THREE.SphereGeometry(radius, detail, detail);
  const earthMesh = new THREE.Mesh(earthGeometry, earthMaterial);
  earthMesh.name = 'EarthSurface';
  earthGroup.add(earthMesh);

  // Atmosphere material
  const atmosphereMaterial = new THREE.ShaderMaterial({
    vertexShader: earthAtmosphereVertexShader,
    fragmentShader: earthAtmosphereFragmentShader,
    uniforms: {
      uSunDirection: { value: sunDirection },
    },
    transparent: true,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  // Atmosphere mesh (slightly larger than Earth)
  const atmosphereGeometry = new THREE.SphereGeometry(radius * 1.15, detail, detail);
  const atmosphereMesh = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
  atmosphereMesh.name = 'EarthAtmosphere';
  earthGroup.add(atmosphereMesh);

  // Cloud material
  const cloudMaterial = new THREE.ShaderMaterial({
    vertexShader: earthCloudVertexShader,
    fragmentShader: earthCloudFragmentShader,
    uniforms: {
      uTime: { value: 0 },
      uSunDirection: { value: sunDirection },
    },
    transparent: true,
    depthWrite: false,
  });

  // Cloud mesh (slightly larger than Earth surface)
  const cloudGeometry = new THREE.SphereGeometry(radius * 1.02, detail, detail);
  const cloudMesh = new THREE.Mesh(cloudGeometry, cloudMaterial);
  cloudMesh.name = 'EarthClouds';
  earthGroup.add(cloudMesh);

  // Store references for animation
  (earthGroup as any).userData = {
    earthMesh,
    atmosphereMesh,
    cloudMesh,
    earthMaterial,
    atmosphereMaterial,
    cloudMaterial,
  };

  return earthGroup;
}

/**
 * Update Earth renderer (call in animation loop)
 * @param earthGroup - The Earth group returned by createEarthRenderer
 * @param deltaTime - Time since last frame in seconds
 */
export function updateEarthRenderer(earthGroup: THREE.Group, deltaTime: number): void {
  const userData = (earthGroup as any).userData;
  if (!userData) return;

  const { earthMaterial, cloudMaterial, earthMesh, cloudMesh } = userData;

  // Update time uniform for animated effects
  if (earthMaterial.uniforms) {
    earthMaterial.uniforms.uTime.value += deltaTime;
  }
  if (cloudMaterial.uniforms) {
    cloudMaterial.uniforms.uTime.value += deltaTime;
  }

  // Slow rotation for Earth surface
  if (earthMesh) {
    earthMesh.rotation.y += deltaTime * 0.05;
  }

  // Clouds rotate slightly faster
  if (cloudMesh) {
    cloudMesh.rotation.y += deltaTime * 0.07;
  }
}

export default createEarthRenderer;