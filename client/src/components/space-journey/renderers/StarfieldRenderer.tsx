/**
 * Starfield Renderer
 * 
 * Requirements: 4.1, 4.2
 * - Generate 28,000+ background stars
 * - Varied sizes (0.13-0.55 units) and colors (white, blue, purple)
 */

import * as THREE from 'three';

interface StarfieldRendererOptions {
  starCount?: number;
  depth?: number;
  spread?: number;
  minSize?: number;
  maxSize?: number;
  quality?: 'high' | 'medium' | 'low';
}

/**
 * StarfieldRenderer - Creates a background starfield with thousands of stars
 * 
 * Features:
 * - 28,000+ stars distributed across journey depth
 * - Varied sizes (0.13 to 0.55 units)
 * - Three color variations: white, blue, purple
 * - Point-based rendering with size attenuation
 * 
 * @returns THREE.Group containing starfield points
 */
export function createStarfieldRenderer(options: StarfieldRendererOptions = {}): THREE.Group {
  const {
    starCount = 28000,
    depth = 3000,
    spread = 4000,
    minSize = 0.13,
    maxSize = 0.55,
    quality = 'high',
  } = options;

  // Adjust star count based on quality
  const adjustedStarCount = quality === 'high' 
    ? starCount 
    : quality === 'medium' 
      ? Math.floor(starCount * 0.6) 
      : Math.floor(starCount * 0.3);

  // Create geometry for stars
  const starGeometry = new THREE.BufferGeometry();
  
  const positions = new Float32Array(adjustedStarCount * 3);
  const colors = new Float32Array(adjustedStarCount * 3);
  const sizes = new Float32Array(adjustedStarCount);

  // Color palette: white, blue, purple
  const colorPalette = [
    new THREE.Color(0xffffff), // White
    new THREE.Color(0xaaddff), // Light blue
    new THREE.Color(0xccaaff), // Light purple
  ];

  // Generate star positions, colors, and sizes
  for (let i = 0; i < adjustedStarCount; i++) {
    // Distribute stars across the journey depth (negative Z)
    const x = (Math.random() - 0.5) * spread;
    const y = (Math.random() - 0.5) * spread;
    const z = -Math.random() * depth;

    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;

    // Random color from palette
    const color = colorPalette[Math.floor(Math.random() * colorPalette.length)];
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;

    // Star size between minSize and maxSize (0.13 to 0.55)
    sizes[i] = minSize + Math.random() * (maxSize - minSize);
  }

  starGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  starGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  starGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

  // Create material with vertex colors and size attenuation
  const starMaterial = new THREE.PointsMaterial({
    size: 1,
    vertexColors: true,
    transparent: true,
    opacity: 0.85,
    sizeAttenuation: true,
    blending: THREE.AdditiveBlending,
  });

  // Create points mesh
  const stars = new THREE.Points(starGeometry, starMaterial);
  stars.name = 'Starfield';

  // Create group to hold starfield
  const starfieldGroup = new THREE.Group();
  starfieldGroup.name = 'StarfieldGroup';
  starfieldGroup.add(stars);

  // Store references for potential updates
  (starfieldGroup as any).userData = {
    stars,
    starGeometry,
    starMaterial,
    starCount: adjustedStarCount,
  };

  return starfieldGroup;
}

/**
 * Update Starfield renderer (optional, for dynamic effects)
 * @param starfieldGroup - The starfield group returned by createStarfieldRenderer
 * @param deltaTime - Time since last frame in seconds
 */
export function updateStarfieldRenderer(starfieldGroup: THREE.Group, deltaTime: number): void {
  const userData = (starfieldGroup as any).userData;
  if (!userData || !userData.stars) return;

  // Subtle twinkle effect could be added here
  // For now, stars are static for performance
}

export default createStarfieldRenderer;