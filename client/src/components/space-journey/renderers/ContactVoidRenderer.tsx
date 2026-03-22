/**
 * Contact Void Renderer with GLSL Shader
 * 
 * Requirements: 3.10, 10.9
 * - Render as destination point with intense light and particle effects
 * - Position at approximately Z = -2050
 */

import * as THREE from 'three';

// Vertex shader for the central void core
const voidCoreVertexShader = `
  varying vec2 vUv;
  varying vec3 vPosition;
  varying vec3 vNormal;
  
  void main() {
    vUv = uv;
    vPosition = position;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Fragment shader for the central void core with intense light
const voidCoreFragmentShader = `
  uniform float uTime;
  uniform vec3 uColor;
  uniform vec3 uEmissiveColor;
  
  varying vec2 vUv;
  varying vec3 vPosition;
  varying vec3 vNormal;
  
  // Simplex noise function
  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec3 permute(vec3 x) { return mod289(((x*34.0)+1.0)*x); }
  
  float snoise(vec2 v) {
    const vec4 C = vec4(0.211324865405187, 0.366025403784439,
                        -0.577350269189626, 0.024390243902439);
    vec2 i  = floor(v + dot(v, C.yy));
    vec2 x0 = v -   i + dot(i, C.xx);
    vec2 i1;
    i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod289(i);
    vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0))
                            + i.x + vec3(0.0, i1.x, 1.0));
    vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy),
                            dot(x12.zw,x12.zw)), 0.0);
    m = m*m;
    m = m*m;
    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * (a0*a0 + h*h);
    vec3 g;
    g.x  = a0.x  * x0.x  + h.x  * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }
  
  void main() {
    // Calculate distance from center
    float dist = length(vPosition.xy);
    
    // Pulsing intensity
    float pulse = sin(uTime * 2.0) * 0.3 + 0.7;
    
    // Noise for organic energy patterns
    float noise = snoise(vUv * 3.0 + uTime * 0.5) * 0.5 + 0.5;
    
    // Energy waves emanating from center
    float waves = sin(dist * 10.0 - uTime * 3.0) * 0.5 + 0.5;
    
    // Combine effects
    float intensity = (noise * 0.4 + waves * 0.3 + 0.3) * pulse;
    
    // Edge glow
    float fresnel = pow(1.0 - abs(dot(vNormal, vec3(0.0, 0.0, 1.0))), 2.0);
    
    // Final color with intense emission
    vec3 color = mix(uColor, uEmissiveColor, intensity);
    color += uEmissiveColor * fresnel * 0.5;
    
    // Alpha based on intensity
    float alpha = intensity * 0.9 + fresnel * 0.3;
    
    gl_FragColor = vec4(color * intensity * 2.0, alpha);
  }
`;

// Vertex shader for energy rings
const energyRingVertexShader = `
  varying vec2 vUv;
  varying float vRadius;
  
  void main() {
    vUv = uv;
    vRadius = length(position.xy);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Fragment shader for energy rings
const energyRingFragmentShader = `
  uniform float uTime;
  uniform float uRingIndex;
  uniform float uTotalRings;
  uniform vec3 uColor;
  
  varying vec2 vUv;
  varying float vRadius;
  
  void main() {
    // Calculate angle
    float angle = atan(vUv.y - 0.5, vUv.x - 0.5);
    
    // Animated energy flow
    float energyFlow = sin(angle * 6.0 - uTime * 4.0 + uRingIndex) * 0.5 + 0.5;
    
    // Pulsing
    float pulse = sin(uTime * 3.0 + uRingIndex * 0.5) * 0.3 + 0.7;
    
    // Ring opacity variation
    float alpha = energyFlow * pulse * 0.8;
    
    // Color with variation based on ring index
    vec3 color = uColor + vec3(0.2, 0.1, 0.3) * (uRingIndex / uTotalRings);
    
    gl_FragColor = vec4(color * 1.5, alpha);
  }
`;

// Vertex shader for celebration particles
const celebrationParticleVertexShader = `
  attribute float aSize;
  attribute float aSpeed;
  attribute float aOffset;
  attribute vec3 aColor;
  
  uniform float uTime;
  uniform float uRadius;
  
  varying float vAlpha;
  varying vec3 vColor;
  
  void main() {
    // Calculate position in a spherical shell
    float angle1 = aOffset * 6.28318;
    float angle2 = aOffset * 3.14159;
    float radius = uRadius * (0.8 + aOffset * 0.4);
    
    // Animate outward from center
    float progress = mod(uTime * aSpeed + aOffset, 1.0);
    float currentRadius = radius * (0.2 + progress * 0.8);
    
    vec3 pos = vec3(
      sin(angle1) * cos(angle2) * currentRadius,
      sin(angle2) * currentRadius,
      cos(angle1) * cos(angle2) * currentRadius
    );
    
    // Add some turbulence
    pos.x += sin(uTime * 2.0 + aOffset * 10.0) * 2.0;
    pos.y += cos(uTime * 1.5 + aOffset * 8.0) * 2.0;
    
    // Alpha fades in and out
    vAlpha = sin(progress * 3.14159) * 0.8;
    vColor = aColor;
    
    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = aSize * (200.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

// Fragment shader for celebration particles
const celebrationParticleFragmentShader = `
  varying float vAlpha;
  varying vec3 vColor;
  
  void main() {
    // Circular particle
    vec2 center = gl_PointCoord - vec2(0.5);
    float dist = length(center);
    if (dist > 0.5) discard;
    
    // Soft glow
    float alpha = smoothstep(0.5, 0.0, dist) * vAlpha;
    vec3 color = vColor + vec3(0.5) * (1.0 - dist * 2.0);
    
    gl_FragColor = vec4(color, alpha);
  }
`;

interface ContactVoidRendererOptions {
  position?: THREE.Vector3;
  radius?: number;
  particleCount?: number;
  quality?: 'high' | 'medium' | 'low';
}

/**
 * ContactVoidRenderer - Creates Contact Void destination with intense light and particle effects
 * 
 * Features:
 * - Central void core with pulsing energy
 * - Concentric energy rings emanating outward
 * - Celebration particles flowing outward
 * - Intense light and glow effects
 * 
 * @returns THREE.Group containing Contact Void with core, rings, and particles
 */
export function createContactVoidRenderer(options: ContactVoidRendererOptions = {}): THREE.Group {
  const {
    position = new THREE.Vector3(0, 0, -2050),
    radius = 60,
    particleCount = 5000,
    quality = 'high',
  } = options;

  // Determine detail level based on quality
  const coreDetail = quality === 'high' ? 128 : quality === 'medium' ? 64 : 32;
  const ringDetail = quality === 'high' ? 128 : quality === 'medium' ? 64 : 32;
  const particleQuality = quality === 'high' ? particleCount : quality === 'medium' ? particleCount * 0.6 : particleCount * 0.3;

  // Create group to hold all Contact Void elements
  const voidGroup = new THREE.Group();
  voidGroup.name = 'ContactVoid';
  voidGroup.position.copy(position);

  // === Central Void Core ===
  const coreGeometry = new THREE.SphereGeometry(radius * 0.4, coreDetail, coreDetail);
  const coreMaterial = new THREE.ShaderMaterial({
    vertexShader: voidCoreVertexShader,
    fragmentShader: voidCoreFragmentShader,
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(0xffffff) },
      uEmissiveColor: { value: new THREE.Color(0xaaffff) },
    },
    transparent: true,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const coreMesh = new THREE.Mesh(coreGeometry, coreMaterial);
  coreMesh.name = 'VoidCore';
  voidGroup.add(coreMesh);

  // === Inner Glow Sphere ===
  const innerGlowGeometry = new THREE.SphereGeometry(radius * 0.6, coreDetail, coreDetail);
  const innerGlowMaterial = new THREE.ShaderMaterial({
    vertexShader: voidCoreVertexShader,
    fragmentShader: voidCoreFragmentShader,
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(0x88ffff) },
      uEmissiveColor: { value: new THREE.Color(0xffffff) },
    },
    transparent: true,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const innerGlowMesh = new THREE.Mesh(innerGlowGeometry, innerGlowMaterial);
  innerGlowMesh.name = 'InnerGlow';
  voidGroup.add(innerGlowMesh);

  // === Outer Glow Sphere ===
  const outerGlowGeometry = new THREE.SphereGeometry(radius * 1.2, coreDetail, coreDetail);
  const outerGlowMaterial = new THREE.ShaderMaterial({
    vertexShader: voidCoreVertexShader,
    fragmentShader: voidCoreFragmentShader,
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(0x44aaff) },
      uEmissiveColor: { value: new THREE.Color(0x88ccff) },
    },
    transparent: true,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const outerGlowMesh = new THREE.Mesh(outerGlowGeometry, outerGlowMaterial);
  outerGlowMesh.name = 'OuterGlow';
  voidGroup.add(outerGlowMesh);

  // === Energy Rings ===
  const ringCount = 6;
  const rings: THREE.Mesh[] = [];
  const ringMaterials: THREE.ShaderMaterial[] = [];

  for (let i = 0; i < ringCount; i++) {
    const ringRadius = radius * (0.5 + (i / ringCount) * 0.8);
    const ringGeometry = new THREE.RingGeometry(
      ringRadius - radius * 0.05,
      ringRadius + radius * 0.05,
      ringDetail,
      1
    );

    const ringMaterial = new THREE.ShaderMaterial({
      vertexShader: energyRingVertexShader,
      fragmentShader: energyRingFragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uRingIndex: { value: i },
        uTotalRings: { value: ringCount },
        uColor: { value: new THREE.Color(0xaaffff) },
      },
      transparent: true,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const ringMesh = new THREE.Mesh(ringGeometry, ringMaterial);
    ringMesh.name = `EnergyRing_${i}`;
    ringMesh.rotation.x = Math.PI / 2;

    voidGroup.add(ringMesh);
    rings.push(ringMesh);
    ringMaterials.push(ringMaterial);
  }

  // === Celebration Particles ===
  const particleGeometry = new THREE.BufferGeometry();
  const positions = new Float32Array(particleQuality * 3);
  const sizes = new Float32Array(particleQuality);
  const speeds = new Float32Array(particleQuality);
  const offsets = new Float32Array(particleQuality);
  const colors = new Float32Array(particleQuality * 3);

  // Color palette for celebration particles
  const colorPalette = [
    new THREE.Color(0xffffff),  // White
    new THREE.Color(0xaaffff),  // Cyan
    new THREE.Color(0xffaaff),  // Pink
    new THREE.Color(0xffffaa),  // Yellow
    new THREE.Color(0xaaaaff),  // Purple
  ];

  for (let i = 0; i < particleQuality; i++) {
    // Initial positions (will be animated in shader)
    positions[i * 3] = 0;
    positions[i * 3 + 1] = 0;
    positions[i * 3 + 2] = 0;

    // Random size
    sizes[i] = 1.0 + Math.random() * 2.0;

    // Random speed
    speeds[i] = 0.2 + Math.random() * 0.5;

    // Random offset for variety
    offsets[i] = Math.random();

    // Random color from palette
    const color = colorPalette[Math.floor(Math.random() * colorPalette.length)];
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
  }

  particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  particleGeometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  particleGeometry.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));
  particleGeometry.setAttribute('aOffset', new THREE.BufferAttribute(offsets, 1));
  particleGeometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));

  const particleMaterial = new THREE.ShaderMaterial({
    vertexShader: celebrationParticleVertexShader,
    fragmentShader: celebrationParticleFragmentShader,
    uniforms: {
      uTime: { value: 0 },
      uRadius: { value: radius * 1.5 },
    },
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const particleSystem = new THREE.Points(particleGeometry, particleMaterial);
  particleSystem.name = 'CelebrationParticles';
  voidGroup.add(particleSystem);

  // === Light Beams ===
  const beamCount = 8;
  const beams: THREE.Mesh[] = [];

  for (let i = 0; i < beamCount; i++) {
    const beamGeometry = new THREE.CylinderGeometry(
      radius * 0.02,
      radius * 0.08,
      radius * 2,
      8,
      1,
      true
    );

    const beamMaterial = new THREE.MeshBasicMaterial({
      color: 0xaaffff,
      transparent: true,
      opacity: 0.3,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const beamMesh = new THREE.Mesh(beamGeometry, beamMaterial);
    beamMesh.name = `LightBeam_${i}`;

    // Position beams in a circle
    const angle = (i / beamCount) * Math.PI * 2;
    beamMesh.position.x = Math.cos(angle) * radius * 0.3;
    beamMesh.position.z = Math.sin(angle) * radius * 0.3;
    beamMesh.rotation.x = Math.PI / 2;
    beamMesh.rotation.z = angle;

    voidGroup.add(beamMesh);
    beams.push(beamMesh);
  }

  // === Central Point Light ===
  const pointLight = new THREE.PointLight(0xaaffff, 3, radius * 5);
  pointLight.name = 'VoidLight';
  voidGroup.add(pointLight);

  // Store references for animation
  (voidGroup as any).userData = {
    coreMesh,
    coreMaterial,
    innerGlowMesh,
    innerGlowMaterial,
    outerGlowMesh,
    outerGlowMaterial,
    rings,
    ringMaterials,
    particleSystem,
    particleGeometry,
    particleMaterial,
    beams,
    pointLight,
    radius,
    ringCount,
  };

  return voidGroup;
}

/**
 * Update Contact Void renderer (call in animation loop)
 * @param voidGroup - The Contact Void group returned by createContactVoidRenderer
 * @param deltaTime - Time since last frame in seconds
 */
export function updateContactVoidRenderer(voidGroup: THREE.Group, deltaTime: number): void {
  const userData = (voidGroup as any).userData;
  if (!userData) return;

  const {
    coreMaterial,
    innerGlowMaterial,
    outerGlowMaterial,
    ringMaterials,
    particleMaterial,
    beams,
    pointLight,
  } = userData;

  // Update time uniform for all animated elements
  if (coreMaterial?.uniforms?.uTime) {
    coreMaterial.uniforms.uTime.value += deltaTime;
  }
  if (innerGlowMaterial?.uniforms?.uTime) {
    innerGlowMaterial.uniforms.uTime.value += deltaTime;
  }
  if (outerGlowMaterial?.uniforms?.uTime) {
    outerGlowMaterial.uniforms.uTime.value += deltaTime;
  }

  // Update ring materials
  ringMaterials.forEach((material: THREE.ShaderMaterial) => {
    if (material?.uniforms?.uTime) {
      material.uniforms.uTime.value += deltaTime;
    }
  });

  // Update particle system time
  if (particleMaterial?.uniforms?.uTime) {
    particleMaterial.uniforms.uTime.value += deltaTime;
  }

  // Animate light intensity
  if (pointLight) {
    const pulse = Math.sin((coreMaterial?.uniforms?.uTime?.value || 0) * 2) * 0.5 + 2.5;
    pointLight.intensity = pulse;
  }

  // Rotate beams slowly
  beams.forEach((beam: THREE.Mesh, index: number) => {
    beam.rotation.z += deltaTime * 0.2 * (index % 2 === 0 ? 1 : -1);
  });

  // Subtle pulsing of the entire group
  const pulse = Math.sin((coreMaterial?.uniforms?.uTime?.value || 0) * 0.5) * 0.03;
  voidGroup.scale.setScalar(1 + pulse);
}

export default createContactVoidRenderer;