/**
 * Milky Way Renderer - Spiral Galaxy with 35,000 Star Particles
 * 
 * Requirements: 3.8, 10.7
 * - Render spiral galaxy with 35,000 star particles
 * - Implement color gradient
 * - Position: (0, -10, -1620), galaxy radius: 185
 */

import * as THREE from 'three';

// Shader for the galactic core
const milkyWayCoreVertexShader = `
  varying vec2 vUv;
  varying vec3 vPosition;
  
  void main() {
    vUv = uv;
    vPosition = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const milkyWayCoreFragmentShader = `
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vPosition;
  
  // Noise function for core turbulence
  float noise(vec2 p) {
    return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
  }
  
  float smoothNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    
    float a = noise(i);
    float b = noise(i + vec2(1.0, 0.0));
    float c = noise(i + vec2(0.0, 1.0));
    float d = noise(i + vec2(1.0, 1.0));
    
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }
  
  float fbm(vec2 p) {
    float value = 0.0;
    float amplitude = 0.5;
    for (int i = 0; i < 4; i++) {
      value += amplitude * smoothNoise(p);
      p *= 2.0;
      amplitude *= 0.5;
    }
    return value;
  }
  
  void main() {
    vec2 center = vUv - 0.5;
    float dist = length(center);
    
    // Core glow - bright white/yellow center
    vec3 coreColor = vec3(1.0, 0.95, 0.8);
    vec3 midColor = vec3(1.0, 0.8, 0.5);
    vec3 outerColor = vec3(0.8, 0.6, 0.3);
    
    // Radial gradient
    float coreFalloff = 1.0 - smoothstep(0.0, 0.15, dist);
    float midFalloff = 1.0 - smoothstep(0.1, 0.35, dist);
    float outerFalloff = 1.0 - smoothstep(0.2, 0.5, dist);
    
    vec3 color = coreColor * coreFalloff + midColor * midFalloff * 0.6 + outerColor * outerFalloff * 0.3;
    
    // Add turbulence
    float turbulence = fbm(vUv * 8.0 + uTime * 0.02);
    color += turbulence * 0.15;
    
    // Fade at edges
    float alpha = 1.0 - smoothstep(0.3, 0.5, dist);
    
    gl_FragColor = vec4(color, alpha * 0.8);
  }
`;

interface MilkyWayRendererOptions {
  position?: THREE.Vector3;
  galaxyRadius?: number;
  starCount?: number;
  quality?: 'high' | 'medium' | 'low';
}

/**
 * MilkyWayRenderer - Creates spiral galaxy with 35,000 star particles
 * 
 * Features:
 * - Logarithmic spiral arm distribution
 * - Color gradient from center (white/yellow) to edges (blue/purple)
 * - Animated core with turbulence
 * - 35,000 star particles (adjustable by quality)
 * 
 * @returns THREE.Group containing Milky Way galaxy
 */
export function createMilkyWayRenderer(options: MilkyWayRendererOptions = {}): THREE.Group {
  const {
    position = new THREE.Vector3(0, -10, -1620),
    galaxyRadius = 185,
    starCount = 35000,
    quality = 'high',
  } = options;

  // Adjust star count based on quality
  const adjustedStarCount = quality === 'high' ? starCount : quality === 'medium' ? 20000 : 10000;

  // Create group to hold all Milky Way elements
  const milkyWayGroup = new THREE.Group();
  milkyWayGroup.name = 'MilkyWay';
  milkyWayGroup.position.copy(position);

  // === Galactic Core ===
  const coreMaterial = new THREE.ShaderMaterial({
    vertexShader: milkyWayCoreVertexShader,
    fragmentShader: milkyWayCoreFragmentShader,
    uniforms: {
      uTime: { value: 0 },
    },
    transparent: true,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const coreGeometry = new THREE.PlaneGeometry(galaxyRadius * 0.4, galaxyRadius * 0.4);
  const coreMesh = new THREE.Mesh(coreGeometry, coreMaterial);
  coreMesh.name = 'GalacticCore';
  coreMesh.rotation.x = -Math.PI / 2;
  milkyWayGroup.add(coreMesh);

  // === Star Particles in Spiral Arms ===
  const starGeometry = new THREE.BufferGeometry();
  const starPositions = new Float32Array(adjustedStarCount * 3);
  const starColors = new Float32Array(adjustedStarCount * 3);
  const starSizes = new Float32Array(adjustedStarCount);

  // Spiral parameters
  const numArms = 4; // Milky Way has 4 major spiral arms
  const spiralTightness = 0.3; // How tight the spiral is
  const armSpread = 0.5; // Random spread within arms
  const coreRadius = galaxyRadius * 0.15; // Central bulge radius

  for (let i = 0; i < adjustedStarCount; i++) {
    // Determine if star is in core or spiral arm
    const isCore = Math.random() < 0.25;
    
    let x: number, y: number, z: number;
    let colorR: number, colorG: number, colorB: number;
    let size: number;

    if (isCore) {
      // Stars in the central bulge
      const coreAngle = Math.random() * Math.PI * 2;
      const coreDist = Math.random() * coreRadius;
      
      x = Math.cos(coreAngle) * coreDist;
      z = Math.sin(coreAngle) * coreDist;
      y = (Math.random() - 0.5) * coreRadius * 0.3;
      
      // Core colors - white to yellow
      const colorMix = Math.random();
      if (colorMix < 0.5) {
        colorR = 1.0;
        colorG = 0.95 + Math.random() * 0.05;
        colorB = 0.8 + Math.random() * 0.2;
      } else {
        colorR = 1.0;
        colorG = 0.85 + Math.random() * 0.15;
        colorB = 0.6 + Math.random() * 0.3;
      }
      
      size = 0.3 + Math.random() * 0.5;
    } else {
      // Stars in spiral arms
      const armIndex = Math.floor(Math.random() * numArms);
      const armOffset = (armIndex / numArms) * Math.PI * 2;
      
      // Distance from center (more stars closer to center)
      const distanceFactor = Math.pow(Math.random(), 0.7);
      const maxArmLength = galaxyRadius * (0.8 + Math.random() * 0.2);
      const distance = coreRadius + distanceFactor * (maxArmLength - coreRadius);
      
      // Logarithmic spiral: theta = (1/b) * ln(r/a)
      const theta = (1 / spiralTightness) * Math.log(distance / (coreRadius * 0.5)) + armOffset;
      
      // Add some randomness to position within arm
      const spread = (Math.random() - 0.5) * armSpread * distance;
      const spreadAngle = theta + (Math.random() - 0.5) * 0.5;
      
      x = Math.cos(theta) * distance + Math.cos(spreadAngle) * spread;
      z = Math.sin(theta) * distance + Math.sin(spreadAngle) * spread;
      y = (Math.random() - 0.5) * galaxyRadius * 0.1 * (1 - distanceFactor * 0.5);
      
      // Color gradient based on distance from center
      const distanceRatio = (distance - coreRadius) / (maxArmLength - coreRadius);
      
      if (distanceRatio < 0.3) {
        // Inner region - white/yellow
        colorR = 1.0;
        colorG = 0.9 + Math.random() * 0.1;
        colorB = 0.7 + Math.random() * 0.3;
      } else if (distanceRatio < 0.6) {
        // Middle region - yellow/orange
        colorR = 1.0;
        colorG = 0.7 + Math.random() * 0.2;
        colorB = 0.4 + Math.random() * 0.3;
      } else {
        // Outer region - blue/purple (younger stars)
        const blueMix = Math.random();
        if (blueMix < 0.6) {
          // Blue stars
          colorR = 0.6 + Math.random() * 0.3;
          colorG = 0.7 + Math.random() * 0.3;
          colorB = 1.0;
        } else {
          // Purple/pink stars
          colorR = 0.8 + Math.random() * 0.2;
          colorG = 0.5 + Math.random() * 0.3;
          colorB = 0.9 + Math.random() * 0.1;
        }
      }
      
      // Size varies - larger near center
      size = (0.2 + (1 - distanceRatio) * 0.4) * (0.5 + Math.random() * 0.5);
    }

    starPositions[i * 3] = x;
    starPositions[i * 3 + 1] = y;
    starPositions[i * 3 + 2] = z;

    starColors[i * 3] = colorR;
    starColors[i * 3 + 1] = colorG;
    starColors[i * 3 + 2] = colorB;

    starSizes[i] = size;
  }

  starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  starGeometry.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
  starGeometry.setAttribute('size', new THREE.BufferAttribute(starSizes, 1));

  // Star material with additive blending for glow effect
  const starMaterial = new THREE.PointsMaterial({
    size: 0.8,
    vertexColors: true,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  });

  const starParticles = new THREE.Points(starGeometry, starMaterial);
  starParticles.name = 'SpiralStars';
  milkyWayGroup.add(starParticles);

  // === Secondary Dimmer Stars (for depth) ===
  const dimStarCount = Math.floor(adjustedStarCount * 0.3);
  const dimStarGeometry = new THREE.BufferGeometry();
  const dimStarPositions = new Float32Array(dimStarCount * 3);
  const dimStarColors = new Float32Array(dimStarCount * 3);
  const dimStarSizes = new Float32Array(dimStarCount);

  for (let i = 0; i < dimStarCount; i++) {
    const armIndex = Math.floor(Math.random() * numArms);
    const armOffset = (armIndex / numArms) * Math.PI * 2;
    
    const distanceFactor = Math.random();
    const distance = coreRadius + distanceFactor * galaxyRadius * 0.9;
    const theta = (1 / spiralTightness) * Math.log(distance / (coreRadius * 0.5)) + armOffset;
    
    const spread = (Math.random() - 0.5) * armSpread * distance * 1.5;
    const spreadAngle = theta + (Math.random() - 0.5) * 0.8;
    
    dimStarPositions[i * 3] = Math.cos(theta) * distance + Math.cos(spreadAngle) * spread;
    dimStarPositions[i * 3 + 1] = (Math.random() - 0.5) * galaxyRadius * 0.15;
    dimStarPositions[i * 3 + 2] = Math.sin(theta) * distance + Math.sin(spreadAngle) * spread;

    // Dimmer colors - more blue/purple
    const colorChoice = Math.random();
    if (colorChoice < 0.4) {
      dimStarColors[i * 3] = 0.7 + Math.random() * 0.3;
      dimStarColors[i * 3 + 1] = 0.8 + Math.random() * 0.2;
      dimStarColors[i * 3 + 2] = 1.0;
    } else if (colorChoice < 0.7) {
      dimStarColors[i * 3] = 0.9 + Math.random() * 0.1;
      dimStarColors[i * 3 + 1] = 0.9 + Math.random() * 0.1;
      dimStarColors[i * 3 + 2] = 1.0;
    } else {
      dimStarColors[i * 3] = 1.0;
      dimStarColors[i * 3 + 1] = 0.8 + Math.random() * 0.2;
      dimStarColors[i * 3 + 2] = 0.9 + Math.random() * 0.1;
    }

    dimStarSizes[i] = 0.15 + Math.random() * 0.2;
  }

  dimStarGeometry.setAttribute('position', new THREE.BufferAttribute(dimStarPositions, 3));
  dimStarGeometry.setAttribute('color', new THREE.BufferAttribute(dimStarColors, 3));
  dimStarGeometry.setAttribute('size', new THREE.BufferAttribute(dimStarSizes, 1));

  const dimStarMaterial = new THREE.PointsMaterial({
    size: 0.4,
    vertexColors: true,
    transparent: true,
    opacity: 0.4,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  });

  const dimStarParticles = new THREE.Points(dimStarGeometry, dimStarMaterial);
  dimStarParticles.name = 'DimStars';
  milkyWayGroup.add(dimStarParticles);

  // === Dust Lane (dark nebula) ===
  const dustLaneCount = quality === 'high' ? 800 : quality === 'medium' ? 500 : 300;
  const dustGeometry = new THREE.BufferGeometry();
  const dustPositions = new Float32Array(dustLaneCount * 3);
  const dustColors = new Float32Array(dustLaneCount * 3);

  for (let i = 0; i < dustLaneCount; i++) {
    // Create dust lanes along spiral arms
    const armIndex = Math.floor(Math.random() * 2); // 2 main dust lanes
    const armOffset = armIndex * Math.PI;
    
    const distanceFactor = 0.3 + Math.random() * 0.5;
    const distance = coreRadius + distanceFactor * galaxyRadius * 0.7;
    const theta = (1 / spiralTightness) * Math.log(distance / (coreRadius * 0.5)) + armOffset;
    
    // Dust is offset from the bright arm
    const dustOffset = (Math.random() - 0.5) * galaxyRadius * 0.15;
    
    dustPositions[i * 3] = Math.cos(theta) * distance + dustOffset;
    dustPositions[i * 3 + 1] = (Math.random() - 0.5) * 5;
    dustPositions[i * 3 + 2] = Math.sin(theta) * distance + dustOffset;

    // Dark brown/dark blue colors
    dustColors[i * 3] = 0.1 + Math.random() * 0.15;
    dustColors[i * 3 + 1] = 0.1 + Math.random() * 0.1;
    dustColors[i * 3 + 2] = 0.2 + Math.random() * 0.2;
  }

  dustGeometry.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
  dustGeometry.setAttribute('color', new THREE.BufferAttribute(dustColors, 3));

  const dustMaterial = new THREE.PointsMaterial({
    size: 1.5,
    vertexColors: true,
    transparent: true,
    opacity: 0.3,
    blending: THREE.NormalBlending,
    depthWrite: true,
    sizeAttenuation: true,
  });

  const dustParticles = new THREE.Points(dustGeometry, dustMaterial);
  dustParticles.name = 'DustLanes';
  milkyWayGroup.add(dustParticles);

  // Store references for animation
  (milkyWayGroup as any).userData = {
    coreMesh,
    coreMaterial,
    starParticles,
    starGeometry,
    dimStarParticles,
    dimStarGeometry,
    dustParticles,
    dustGeometry,
    galaxyRadius,
    adjustedStarCount,
  };

  return milkyWayGroup;
}

/**
 * Update Milky Way renderer (call in animation loop)
 * @param milkyWayGroup - The Milky Way group returned by createMilkyWayRenderer
 * @param deltaTime - Time since last frame in seconds
 */
export function updateMilkyWayRenderer(milkyWayGroup: THREE.Group, deltaTime: number): void {
  const userData = (milkyWayGroup as any).userData;
  if (!userData) return;

  const { 
    coreMaterial, 
    starParticles, 
    dimStarParticles,
    starGeometry,
    dimStarGeometry 
  } = userData;

  // Update time uniform for animated core effects
  if (coreMaterial.uniforms) {
    coreMaterial.uniforms.uTime.value += deltaTime;
  }

  // Slow rotation of the entire galaxy
  milkyWayGroup.rotation.y += deltaTime * 0.02;

  // Subtle animation of star positions (twinkling effect via size)
  if (starGeometry) {
    const sizes = starGeometry.attributes.size.array as Float32Array;
    const count = sizes.length;
    
    for (let i = 0; i < Math.min(count, 500); i++) {
      // Randomly vary some star sizes for twinkling
      const idx = Math.floor(Math.random() * count);
      const baseSize = 0.3 + (idx % 10) * 0.05;
      sizes[idx] = baseSize * (0.8 + Math.sin(Date.now() * 0.001 + idx) * 0.2);
    }
    
    starGeometry.attributes.size.needsUpdate = true;
  }

  // Dim stars also twinkle
  if (dimStarGeometry) {
    const dimSizes = dimStarGeometry.attributes.size.array as Float32Array;
    const count = dimSizes.length;
    
    for (let i = 0; i < Math.min(count, 200); i++) {
      const idx = Math.floor(Math.random() * count);
      const baseSize = 0.15 + (idx % 5) * 0.02;
      dimSizes[idx] = baseSize * (0.7 + Math.sin(Date.now() * 0.0015 + idx) * 0.3);
    }
    
    dimStarGeometry.attributes.size.needsUpdate = true;
  }
}

export default createMilkyWayRenderer;