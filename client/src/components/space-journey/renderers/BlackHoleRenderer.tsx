/**
 * Black Hole Renderer with GLSL Shader
 * 
 * Requirements: 3.7, 10.6
 * - Accretion disk with gravitational lensing effect
 * - Event horizon rendering
 * - Position: (36, 0, -1380), event horizon radius: 11
 */

import * as THREE from 'three';
import {
  blackHoleVertexShader,
  blackHoleFragmentShader,
  accretionDiskVertexShader,
  accretionDiskFragmentShader,
  lensingRingVertexShader,
  lensingRingFragmentShader,
} from '../shaders/blackHole';

interface BlackHoleRendererOptions {
  position?: THREE.Vector3;
  eventHorizonRadius?: number;
  quality?: 'high' | 'medium' | 'low';
}

/**
 * BlackHoleRenderer - Creates Black Hole with procedural GLSL shaders
 * 
 * Features:
 * - Event horizon (pure black sphere)
 * - Accretion disk with animated rotation and turbulence
 * - Gravitational lensing ring (photon sphere)
 * - Doppler beaming effect (brighter on approaching side)
 * 
 * @returns THREE.Group containing Black Hole mesh, accretion disk, and lensing effects
 */
export function createBlackHoleRenderer(options: BlackHoleRendererOptions = {}): THREE.Group {
  const {
    position = new THREE.Vector3(36, 0, -1380),
    eventHorizonRadius = 11,
    quality = 'high',
  } = options;

  // Determine detail level based on quality
  const diskDetail = quality === 'high' ? 128 : quality === 'medium' ? 64 : 32;
  const horizonDetail = quality === 'high' ? 64 : quality === 'medium' ? 32 : 16;

  // Create group to hold all Black Hole elements
  const blackHoleGroup = new THREE.Group();
  blackHoleGroup.name = 'BlackHole';
  blackHoleGroup.position.copy(position);

  // === Event Horizon (Pure Black Sphere) ===
  const eventHorizonMaterial = new THREE.ShaderMaterial({
    vertexShader: blackHoleVertexShader,
    fragmentShader: blackHoleFragmentShader,
    uniforms: {
      uTime: { value: 0 },
    },
  });

  const eventHorizonGeometry = new THREE.SphereGeometry(eventHorizonRadius, horizonDetail, horizonDetail);
  const eventHorizonMesh = new THREE.Mesh(eventHorizonGeometry, eventHorizonMaterial);
  eventHorizonMesh.name = 'EventHorizon';
  blackHoleGroup.add(eventHorizonMesh);

  // === Accretion Disk ===
  const innerRadius = eventHorizonRadius * 1.5;
  const outerRadius = eventHorizonRadius * 4;

  const accretionDiskMaterial = new THREE.ShaderMaterial({
    vertexShader: accretionDiskVertexShader,
    fragmentShader: accretionDiskFragmentShader,
    uniforms: {
      uTime: { value: 0 },
      uInnerRadius: { value: innerRadius },
      uOuterRadius: { value: outerRadius },
    },
    transparent: true,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  // Create disk geometry (ring shape)
  const accretionDiskGeometry = new THREE.RingGeometry(innerRadius, outerRadius, diskDetail, 1);
  const accretionDiskMesh = new THREE.Mesh(accretionDiskGeometry, accretionDiskMaterial);
  accretionDiskMesh.name = 'AccretionDisk';
  accretionDiskMesh.rotation.x = -Math.PI / 2;
  blackHoleGroup.add(accretionDiskMesh);

  // === Secondary Accretion Disk Layer (for depth) ===
  const accretionDisk2Material = new THREE.ShaderMaterial({
    vertexShader: accretionDiskVertexShader,
    fragmentShader: accretionDiskFragmentShader,
    uniforms: {
      uTime: { value: 0 },
      uInnerRadius: { value: innerRadius * 0.9 },
      uOuterRadius: { value: outerRadius * 0.85 },
    },
    transparent: true,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const accretionDisk2Geometry = new THREE.RingGeometry(innerRadius * 0.9, outerRadius * 0.85, diskDetail, 1);
  const accretionDisk2Mesh = new THREE.Mesh(accretionDisk2Geometry, accretionDisk2Material);
  accretionDisk2Mesh.name = 'AccretionDisk2';
  accretionDisk2Mesh.rotation.x = -Math.PI / 2;
  accretionDisk2Mesh.position.y = 0.5;
  blackHoleGroup.add(accretionDisk2Mesh);

  // === Gravitational Lensing Ring (Photon Sphere) ===
  const lensingRingMaterial = new THREE.ShaderMaterial({
    vertexShader: lensingRingVertexShader,
    fragmentShader: lensingRingFragmentShader,
    uniforms: {
      uTime: { value: 0 },
      uEventHorizonRadius: { value: eventHorizonRadius },
    },
    transparent: true,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const lensingRingGeometry = new THREE.RingGeometry(
    eventHorizonRadius * 1.2,
    eventHorizonRadius * 1.5,
    diskDetail,
    1
  );
  const lensingRingMesh = new THREE.Mesh(lensingRingGeometry, lensingRingMaterial);
  lensingRingMesh.name = 'LensingRing';
  lensingRingMesh.rotation.x = -Math.PI / 2;
  blackHoleGroup.add(lensingRingMesh);

  // === Outer Glow Effect ===
  const glowGeometry = new THREE.SphereGeometry(eventHorizonRadius * 2.5, 32, 32);
  const glowMaterial = new THREE.MeshBasicMaterial({
    color: 0xff6600,
    transparent: true,
    opacity: 0.15,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const glowMesh = new THREE.Mesh(glowGeometry, glowMaterial);
  glowMesh.name = 'OuterGlow';
  blackHoleGroup.add(glowMesh);

  // === Particle Jets (optional high-quality feature) ===
  const jetParticleCount = quality === 'high' ? 100 : quality === 'medium' ? 50 : 0;
  if (jetParticleCount > 0) {
    const jetGeometry = new THREE.BufferGeometry();
    const jetPositions = new Float32Array(jetParticleCount * 3);
    const jetColors = new Float32Array(jetParticleCount * 3);
    const jetSizes = new Float32Array(jetParticleCount);

    for (let i = 0; i < jetParticleCount; i++) {
      // Jets along the rotation axis (up and down)
      const isTop = i < jetParticleCount / 2;
      const jetIndex = isTop ? i : i - jetParticleCount / 2;
      
      // Height along the jet
      const height = (jetIndex / (jetParticleCount / 2)) * eventHorizonRadius * 3;
      const spread = (jetIndex / (jetParticleCount / 2)) * eventHorizonRadius * 0.5;
      
      // Random spread in XZ plane
      const angle = Math.random() * Math.PI * 2;
      const radius = Math.random() * spread;
      
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const y = isTop ? height : -height;
      
      jetPositions[i * 3] = x;
      jetPositions[i * 3 + 1] = y;
      jetPositions[i * 3 + 2] = z;
      
      // Colors - blue-white for relativistic jets
      jetColors[i * 3] = 0.6 + Math.random() * 0.4;
      jetColors[i * 3 + 1] = 0.7 + Math.random() * 0.3;
      jetColors[i * 3 + 2] = 1.0;
      
      jetSizes[i] = 0.3 + Math.random() * 0.5;
    }

    jetGeometry.setAttribute('position', new THREE.BufferAttribute(jetPositions, 3));
    jetGeometry.setAttribute('color', new THREE.BufferAttribute(jetColors, 3));
    jetGeometry.setAttribute('size', new THREE.BufferAttribute(jetSizes, 1));

    const jetMaterial = new THREE.PointsMaterial({
      size: 0.8,
      vertexColors: true,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });

    const jetParticles = new THREE.Points(jetGeometry, jetMaterial);
    jetParticles.name = 'JetParticles';
    blackHoleGroup.add(jetParticles);

    // Store jet reference for animation
    (blackHoleGroup as any).userData.jetParticles = jetParticles;
    (blackHoleGroup as any).userData.jetGeometry = jetGeometry;
  }

  // Store references for animation
  (blackHoleGroup as any).userData = {
    ...(blackHoleGroup as any).userData,
    eventHorizonMesh,
    accretionDiskMesh,
    accretionDisk2Mesh,
    lensingRingMesh,
    glowMesh,
    eventHorizonMaterial,
    accretionDiskMaterial,
    accretionDisk2Material,
    lensingRingMaterial,
    glowMaterial,
    eventHorizonRadius,
    innerRadius,
    outerRadius,
  };

  return blackHoleGroup;
}

/**
 * Update Black Hole renderer (call in animation loop)
 * @param blackHoleGroup - The Black Hole group returned by createBlackHoleRenderer
 * @param deltaTime - Time since last frame in seconds
 */
export function updateBlackHoleRenderer(blackHoleGroup: THREE.Group, deltaTime: number): void {
  const userData = (blackHoleGroup as any).userData;
  if (!userData) return;

  const {
    eventHorizonMaterial,
    accretionDiskMaterial,
    accretionDisk2Material,
    lensingRingMaterial,
    jetParticles,
    jetGeometry,
  } = userData;

  // Update time uniform for animated effects
  if (eventHorizonMaterial?.uniforms) {
    eventHorizonMaterial.uniforms.uTime.value += deltaTime;
  }
  if (accretionDiskMaterial?.uniforms) {
    accretionDiskMaterial.uniforms.uTime.value += deltaTime;
  }
  if (accretionDisk2Material?.uniforms) {
    accretionDisk2Material.uniforms.uTime.value += deltaTime;
  }
  if (lensingRingMaterial?.uniforms) {
    lensingRingMaterial.uniforms.uTime.value += deltaTime;
  }

  // Animate jet particles
  if (jetGeometry && jetParticles) {
    const positions = jetGeometry.attributes.position.array as Float32Array;
    const count = positions.length / 3;
    const { eventHorizonRadius } = userData;

    for (let i = 0; i < count; i++) {
      const isTop = i < count / 2;
      const jetIndex = isTop ? i : i - count / 2;
      
      // Move particles along the jet
      const speed = 15 * deltaTime;
      const direction = isTop ? 1 : -1;
      
      // Current Y position
      let y = positions[i * 3 + 1];
      y += speed * direction;
      
      // Reset when too far
      const maxHeight = eventHorizonRadius * 3;
      if (Math.abs(y) > maxHeight) {
        y = isTop ? -maxHeight : maxHeight;
        
        // Randomize XZ position on reset
        const angle = Math.random() * Math.PI * 2;
        const radius = Math.random() * eventHorizonRadius * 0.3;
        positions[i * 3] = Math.cos(angle) * radius;
        positions[i * 3 + 2] = Math.sin(angle) * radius;
      }
      
      positions[i * 3 + 1] = y;
    }

    jetGeometry.attributes.position.needsUpdate = true;
  }

  // Slow rotation of the entire group for subtle effect
  blackHoleGroup.rotation.y += deltaTime * 0.05;
}

export default createBlackHoleRenderer;