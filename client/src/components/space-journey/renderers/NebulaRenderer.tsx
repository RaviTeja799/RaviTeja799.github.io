/**
 * Nebula Renderer
 * 
 * Requirements: 4.3
 * - Render 6 nebula regions with volumetric particle effects
 */

import * as THREE from 'three';

interface NebulaRegion {
  position: THREE.Vector3;
  color: THREE.Color;
  particleCount: number;
  radius: number;
}

interface NebulaRendererOptions {
  regionCount?: number;
  particlesPerRegion?: number;
  depth?: number;
  spread?: number;
  quality?: 'high' | 'medium' | 'low';
}

/**
 * NebulaRenderer - Creates volumetric nebula regions with particle effects
 * 
 * Features:
 * - 6 distinct nebula regions distributed along the journey
 * - Volumetric particle effects with varied colors
 * - Additive blending for ethereal glow effect
 * - Animated particles for dynamic movement
 * 
 * @returns THREE.Group containing all nebula regions
 */
export function createNebulaRenderer(options: NebulaRendererOptions = {}): THREE.Group {
  const {
    regionCount = 6,
    particlesPerRegion = 800,
    depth = 2500,
    spread = 3500,
    quality = 'high',
  } = options;

  // Adjust particle count based on quality
  const adjustedParticlesPerRegion = quality === 'high'
    ? particlesPerRegion
    : quality === 'medium'
      ? Math.floor(particlesPerRegion * 0.6)
      : Math.floor(particlesPerRegion * 0.3);

  // Nebula color palette - cosmic colors
  const colorPalette = [
    new THREE.Color(0x8b5cf6), // Violet
    new THREE.Color(0xec4899), // Pink
    new THREE.Color(0x3b82f6), // Blue
    new THREE.Color(0x06b6d4), // Cyan
    new THREE.Color(0x9333ea), // Purple
    new THREE.Color(0xf472b6), // Light pink
  ];

  // Define 6 nebula regions with positions along the journey
  const nebulaRegions: NebulaRegion[] = [
    { position: new THREE.Vector3(80, 20, -150), color: colorPalette[0], particleCount: adjustedParticlesPerRegion, radius: 120 },
    { position: new THREE.Vector3(-60, -15, -400), color: colorPalette[1], particleCount: adjustedParticlesPerRegion, radius: 100 },
    { position: new THREE.Vector3(50, 10, -700), color: colorPalette[2], particleCount: adjustedParticlesPerRegion, radius: 140 },
    { position: new THREE.Vector3(-70, 25, -1000), color: colorPalette[3], particleCount: adjustedParticlesPerRegion, radius: 110 },
    { position: new THREE.Vector3(40, -20, -1300), color: colorPalette[4], particleCount: adjustedParticlesPerRegion, radius: 130 },
    { position: new THREE.Vector3(-50, 15, -1600), color: colorPalette[5], particleCount: adjustedParticlesPerRegion, radius: 125 },
  ];

  // Create group to hold all nebula regions
  const nebulaGroup = new THREE.Group();
  nebulaGroup.name = 'NebulaGroup';

  // Store references for updates
  const regionData: Array<{
    particles: THREE.Points;
    geometry: THREE.BufferGeometry;
    material: THREE.PointsMaterial;
    basePositions: Float32Array;
    velocities: Float32Array;
  }> = [];

  // Create each nebula region
  nebulaRegions.forEach((region, regionIndex) => {
    const { position, color, particleCount, radius } = region;

    // Create geometry for this region's particles
    const geometry = new THREE.BufferGeometry();
    
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);
    const basePositions = new Float32Array(particleCount * 3);
    const velocities = new Float32Array(particleCount * 3);

    // Generate particles within the nebula region
    for (let i = 0; i < particleCount; i++) {
      // Spherical distribution with some randomness
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = Math.pow(Math.random(), 0.5) * radius;

      const x = position.x + r * Math.sin(phi) * Math.cos(theta);
      const y = position.y + r * Math.sin(phi) * Math.sin(theta);
      const z = position.z + r * Math.cos(phi);

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      // Store base positions for animation
      basePositions[i * 3] = x;
      basePositions[i * 3 + 1] = y;
      basePositions[i * 3 + 2] = z;

      // Random velocities for subtle movement
      velocities[i * 3] = (Math.random() - 0.5) * 0.3;
      velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.3;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.3;

      // Color variation - mix base color with slight variations
      const colorVariation = 0.15;
      const rVar = color.r + (Math.random() - 0.5) * colorVariation;
      const gVar = color.g + (Math.random() - 0.5) * colorVariation;
      const bVar = color.b + (Math.random() - 0.5) * colorVariation;

      colors[i * 3] = Math.max(0, Math.min(1, rVar));
      colors[i * 3 + 1] = Math.max(0, Math.min(1, gVar));
      colors[i * 3 + 2] = Math.max(0, Math.min(1, bVar));

      // Varied particle sizes for volumetric effect
      sizes[i] = 2 + Math.random() * 6;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    // Create material with additive blending for glow effect
    const material = new THREE.PointsMaterial({
      size: 4,
      vertexColors: true,
      transparent: true,
      opacity: 0.35,
      sizeAttenuation: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    // Create particles mesh
    const particles = new THREE.Points(geometry, material);
    particles.name = `NebulaRegion_${regionIndex}`;

    // Add to group
    nebulaGroup.add(particles);

    // Store for updates
    regionData.push({
      particles,
      geometry,
      material,
      basePositions,
      velocities,
    });
  });

  // Store references in userData
  (nebulaGroup as any).userData = {
    regionData,
    regionCount,
    particlesPerRegion: adjustedParticlesPerRegion,
  };

  return nebulaGroup;
}

/**
 * Update Nebula renderer with animated particle movement
 * @param nebulaGroup - The nebula group returned by createNebulaRenderer
 * @param deltaTime - Time since last frame in seconds
 */
export function updateNebulaRenderer(nebulaGroup: THREE.Group, deltaTime: number): void {
  const userData = (nebulaGroup as any).userData;
  if (!userData || !userData.regionData) return;

  const { regionData } = userData;

  // Animate each region
  regionData.forEach((region: { geometry: THREE.BufferGeometry; basePositions: Float32Array; velocities: number[] }) => {
    const { geometry, basePositions, velocities } = region;
    const positions = geometry.attributes.position.array as Float32Array;
    const particleCount = basePositions.length / 3;

    // Update particle positions with subtle movement
    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      
      // Apply velocity with time-based movement
      positions[i3] = basePositions[i3] + Math.sin(Date.now() * 0.0005 + i * 0.1) * velocities[i3] * 2;
      positions[i3 + 1] = basePositions[i3 + 1] + Math.cos(Date.now() * 0.0003 + i * 0.15) * velocities[i3 + 1] * 2;
      positions[i3 + 2] = basePositions[i3 + 2] + Math.sin(Date.now() * 0.0004 + i * 0.12) * velocities[i3 + 2] * 2;
    }

    geometry.attributes.position.needsUpdate = true;
  });
}

export default createNebulaRenderer;