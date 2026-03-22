/**
 * Wormhole Tunnel Renderer with GLSL Shader
 * 
 * Requirements: 3.9, 10.8
 * - Render concentric rings with particle streams
 * - Center at (0, 0, -1860)
 */

import * as THREE from 'three';

// Vertex shader for wormhole rings
const wormholeRingVertexShader = `
  varying vec2 vUv;
  varying vec3 vPosition;
  varying float vRadius;
  
  void main() {
    vUv = uv;
    vPosition = position;
    vRadius = length(position.xy);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Fragment shader for wormhole rings with energy effect
const wormholeRingFragmentShader = `
  uniform float uTime;
  uniform float uRingIndex;
  uniform float uTotalRings;
  uniform vec3 uColor;
  
  varying vec2 vUv;
  varying vec3 vPosition;
  varying float vRadius;
  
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
    // Calculate angle around the ring
    float angle = atan(vPosition.y, vPosition.x);
    
    // Animated energy flow along the ring
    float energyFlow = sin(angle * 8.0 - uTime * 3.0 + uRingIndex * 0.5) * 0.5 + 0.5;
    
    // Noise for organic energy patterns
    float noise = snoise(vec2(angle * 2.0 + uTime * 0.5, uRingIndex * 0.3)) * 0.5 + 0.5;
    
    // Combine effects
    float intensity = energyFlow * 0.6 + noise * 0.4;
    
    // Pulsing effect
    float pulse = sin(uTime * 2.0 + uRingIndex) * 0.2 + 0.8;
    
    // Color variation based on ring index
    vec3 color = uColor;
    color += vec3(0.2, 0.1, 0.0) * (uRingIndex / uTotalRings);
    
    // Edge glow
    float edgeGlow = smoothstep(0.0, 0.3, vUv.x) * smoothstep(1.0, 0.7, vUv.x);
    
    // Final color with alpha
    float alpha = intensity * pulse * edgeGlow * 0.8;
    
    gl_FragColor = vec4(color * intensity * 1.5, alpha);
  }
`;

// Vertex shader for particle streams
const particleStreamVertexShader = `
  attribute float aSize;
  attribute float aSpeed;
  attribute float aOffset;
  
  uniform float uTime;
  uniform float uTunnelLength;
  
  varying float vAlpha;
  varying vec3 vColor;
  
  void main() {
    // Calculate position along the tunnel
    float z = mod(position.z + uTime * aSpeed + aOffset, uTunnelLength) - uTunnelLength * 0.5;
    
    // Spiral motion
    float angle = atan(position.y, position.x) + uTime * 0.5 * aSpeed;
    float radius = length(position.xy);
    
    vec3 newPosition = vec3(
      cos(angle) * radius,
      sin(angle) * radius,
      z
    );
    
    // Calculate alpha based on position in tunnel (fade at ends)
    float zNorm = (z + uTunnelLength * 0.5) / uTunnelLength;
    vAlpha = smoothstep(0.0, 0.2, zNorm) * smoothstep(1.0, 0.8, zNorm);
    
    // Color based on speed
    vColor = mix(vec3(0.0, 1.0, 0.8), vec3(0.5, 0.0, 1.0), aSpeed);
    
    vec4 mvPosition = modelViewMatrix * vec4(newPosition, 1.0);
    gl_PointSize = aSize * (300.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

// Fragment shader for particle streams
const particleStreamFragmentShader = `
  varying float vAlpha;
  varying vec3 vColor;
  
  void main() {
    // Circular particle shape
    vec2 center = gl_PointCoord - vec2(0.5);
    float dist = length(center);
    if (dist > 0.5) discard;
    
    // Soft edge
    float alpha = smoothstep(0.5, 0.2, dist) * vAlpha;
    
    // Glow effect
    vec3 color = vColor + vec3(0.3) * (1.0 - dist * 2.0);
    
    gl_FragColor = vec4(color, alpha * 0.8);
  }
`;

interface WormholeRendererOptions {
  position?: THREE.Vector3;
  tunnelRadius?: number;
  tunnelLength?: number;
  ringCount?: number;
  particleCount?: number;
  quality?: 'high' | 'medium' | 'low';
}

/**
 * WormholeRenderer - Creates Wormhole Tunnel with concentric rings and particle streams
 * 
 * Features:
 * - Multiple concentric energy rings
 * - Animated particle streams flowing through the tunnel
 * - GLSL shaders for energy effects
 * - Pulsing and rotating animations
 * 
 * @returns THREE.Group containing wormhole tunnel with rings and particles
 */
export function createWormholeRenderer(options: WormholeRendererOptions = {}): THREE.Group {
  const {
    position = new THREE.Vector3(0, 0, -1860),
    tunnelRadius = 80,
    tunnelLength = 400,
    ringCount = 8,
    particleCount = 3000,
    quality = 'high',
  } = options;

  // Determine detail level based on quality
  const ringDetail = quality === 'high' ? 128 : quality === 'medium' ? 64 : 32;
  const particleQuality = quality === 'high' ? particleCount : quality === 'medium' ? particleCount * 0.6 : particleCount * 0.3;

  // Create group to hold all wormhole elements
  const wormholeGroup = new THREE.Group();
  wormholeGroup.name = 'Wormhole';
  wormholeGroup.position.copy(position);

  // === Concentric Energy Rings ===
  const rings: THREE.Mesh[] = [];
  const ringMaterials: THREE.ShaderMaterial[] = [];

  for (let i = 0; i < ringCount; i++) {
    const ringRadius = tunnelRadius * (0.3 + (i / ringCount) * 0.7);
    const ringWidth = tunnelRadius * 0.08;

    // Create ring geometry
    const ringGeometry = new THREE.RingGeometry(
      ringRadius - ringWidth / 2,
      ringRadius + ringWidth / 2,
      ringDetail,
      1
    );

    // Create shader material for the ring
    const ringMaterial = new THREE.ShaderMaterial({
      vertexShader: wormholeRingVertexShader,
      fragmentShader: wormholeRingFragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uRingIndex: { value: i },
        uTotalRings: { value: ringCount },
        uColor: { value: new THREE.Color(0x00ffcc) },
      },
      transparent: true,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const ringMesh = new THREE.Mesh(ringGeometry, ringMaterial);
    ringMesh.name = `Ring_${i}`;
    ringMesh.rotation.x = Math.PI / 2;
    
    // Position rings along the tunnel length
    const zOffset = (i / ringCount - 0.5) * tunnelLength * 0.5;
    ringMesh.position.z = zOffset;

    wormholeGroup.add(ringMesh);
    rings.push(ringMesh);
    ringMaterials.push(ringMaterial);
  }

  // === Particle Streams ===
  const particleGeometry = new THREE.BufferGeometry();
  const positions = new Float32Array(particleQuality * 3);
  const sizes = new Float32Array(particleQuality);
  const speeds = new Float32Array(particleQuality);
  const offsets = new Float32Array(particleQuality);

  for (let i = 0; i < particleQuality; i++) {
    // Distribute particles in a cylindrical volume
    const angle = Math.random() * Math.PI * 2;
    const radius = Math.random() * tunnelRadius * 0.9;
    
    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = Math.sin(angle) * radius;
    positions[i * 3 + 2] = (Math.random() - 0.5) * tunnelLength;
    
    // Random size
    sizes[i] = 0.5 + Math.random() * 1.5;
    
    // Random speed (affects animation)
    speeds[i] = 0.3 + Math.random() * 0.7;
    
    // Random offset for variety
    offsets[i] = Math.random() * tunnelLength;
  }

  particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  particleGeometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  particleGeometry.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));
  particleGeometry.setAttribute('aOffset', new THREE.BufferAttribute(offsets, 1));

  const particleMaterial = new THREE.ShaderMaterial({
    vertexShader: particleStreamVertexShader,
    fragmentShader: particleStreamFragmentShader,
    uniforms: {
      uTime: { value: 0 },
      uTunnelLength: { value: tunnelLength },
    },
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const particleSystem = new THREE.Points(particleGeometry, particleMaterial);
  particleSystem.name = 'ParticleStreams';
  wormholeGroup.add(particleSystem);

  // === Central Energy Core ===
  const coreGeometry = new THREE.CylinderGeometry(
    tunnelRadius * 0.15,
    tunnelRadius * 0.15,
    tunnelLength,
    32,
    1,
    true
  );
  
  const coreMaterial = new THREE.MeshBasicMaterial({
    color: 0x00ffcc,
    transparent: true,
    opacity: 0.1,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  
  const coreMesh = new THREE.Mesh(coreGeometry, coreMaterial);
  coreMesh.name = 'EnergyCore';
  coreMesh.rotation.x = Math.PI / 2;
  wormholeGroup.add(coreMesh);

  // === Outer Glow Shell ===
  const glowGeometry = new THREE.CylinderGeometry(
    tunnelRadius * 1.2,
    tunnelRadius * 1.2,
    tunnelLength * 1.1,
    32,
    1,
    true
  );
  
  const glowMaterial = new THREE.MeshBasicMaterial({
    color: 0x00aa88,
    transparent: true,
    opacity: 0.05,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  
  const glowMesh = new THREE.Mesh(glowGeometry, glowMaterial);
  glowMesh.name = 'OuterGlow';
  glowMesh.rotation.x = Math.PI / 2;
  wormholeGroup.add(glowMesh);

  // Store references for animation
  (wormholeGroup as any).userData = {
    rings,
    ringMaterials,
    particleSystem,
    particleGeometry,
    particleMaterial,
    coreMesh,
    glowMesh,
    tunnelLength,
    ringCount,
  };

  return wormholeGroup;
}

/**
 * Update Wormhole renderer (call in animation loop)
 * @param wormholeGroup - The wormhole group returned by createWormholeRenderer
 * @param deltaTime - Time since last frame in seconds
 */
export function updateWormholeRenderer(wormholeGroup: THREE.Group, deltaTime: number): void {
  const userData = (wormholeGroup as any).userData;
  if (!userData) return;

  const { ringMaterials, particleMaterial, rings } = userData;

  // Update time uniform for all ring materials
  ringMaterials.forEach((material: THREE.ShaderMaterial) => {
    if (material?.uniforms?.uTime) {
      material.uniforms.uTime.value += deltaTime;
    }
  });

  // Update particle system time
  if (particleMaterial?.uniforms?.uTime) {
    particleMaterial.uniforms.uTime.value += deltaTime;
  }

  // Rotate rings slowly
  rings.forEach((ring: THREE.Mesh, index: number) => {
    ring.rotation.z += deltaTime * 0.1 * (index % 2 === 0 ? 1 : -1);
  });

  // Subtle pulsing of the entire group
  const pulse = Math.sin((userData.ringMaterials[0]?.uniforms?.uTime?.value || 0) * 0.5) * 0.02;
  wormholeGroup.scale.setScalar(1 + pulse);
}

export default createWormholeRenderer;