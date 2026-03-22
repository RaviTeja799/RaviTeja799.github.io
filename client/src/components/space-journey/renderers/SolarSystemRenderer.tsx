/**
 * Solar System Renderer
 * 
 * Requirements: 3.5, 10.4
 * - Render central star with orbiting planets and ring systems
 * - Position: (0, 0, -850), orbital radius: 155
 */

import * as THREE from 'three';

interface SolarSystemRendererOptions {
  position?: THREE.Vector3;
  orbitalRadius?: number;
  quality?: 'high' | 'medium' | 'low';
}

/**
 * SolarSystemRenderer - Creates a mini solar system with central star, orbiting planets, and rings
 * 
 * Features:
 * - Central star with animated glow
 * - Multiple orbiting planets at different distances
 * - Ring system around one of the planets
 * - Orbital animation
 * 
 * @returns THREE.Group containing central star, planets, and rings
 */
export function createSolarSystemRenderer(options: SolarSystemRendererOptions = {}): THREE.Group {
  const {
    position = new THREE.Vector3(0, 0, -850),
    orbitalRadius = 155,
    quality = 'high',
  } = options;

  // Determine detail level based on quality
  const detail = quality === 'high' ? 64 : quality === 'medium' ? 32 : 16;
  const planetCount = quality === 'high' ? 6 : quality === 'medium' ? 4 : 3;

  // Create group to hold all solar system elements
  const solarSystemGroup = new THREE.Group();
  solarSystemGroup.name = 'SolarSystem';
  solarSystemGroup.position.copy(position);

  // Central star (mini sun)
  const starRadius = orbitalRadius * 0.15;
  const starGeometry = new THREE.SphereGeometry(starRadius, detail, detail);
  const starMaterial = new THREE.MeshBasicMaterial({
    color: 0xffdd88,
  });
  const centralStar = new THREE.Mesh(starGeometry, starMaterial);
  centralStar.name = 'CentralStar';
  solarSystemGroup.add(centralStar);

  // Star glow
  const starGlowGeometry = new THREE.SphereGeometry(starRadius * 1.5, detail, detail);
  const starGlowMaterial = new THREE.MeshBasicMaterial({
    color: 0xffaa44,
    transparent: true,
    opacity: 0.3,
    side: THREE.BackSide,
  });
  const starGlow = new THREE.Mesh(starGlowGeometry, starGlowMaterial);
  starGlow.name = 'StarGlow';
  solarSystemGroup.add(starGlow);

  // Planet configurations
  const planetConfigs = [
    { radius: starRadius * 0.25, distance: orbitalRadius * 0.35, color: 0x888888, name: 'Mercury' },
    { radius: starRadius * 0.4, distance: orbitalRadius * 0.5, color: 0xd4a574, name: 'Venus' },
    { radius: starRadius * 0.45, distance: orbitalRadius * 0.65, color: 0x4a90d9, name: 'Earth' },
    { radius: starRadius * 0.35, distance: orbitalRadius * 0.8, color: 0xc1440e, name: 'Mars' },
    { radius: starRadius * 0.9, distance: orbitalRadius * 1.1, color: 0xd4a574, name: 'Jupiter', hasRings: true },
    { radius: starRadius * 0.75, distance: orbitalRadius * 1.35, color: 0xe8d4a8, name: 'Saturn', hasRings: true },
  ];

  // Create planets
  const planets: THREE.Mesh[] = [];
  const orbits: THREE.Object3D[] = [];

  for (let i = 0; i < Math.min(planetCount, planetConfigs.length); i++) {
    const config = planetConfigs[i];
    
    // Planet geometry
    const planetGeometry = new THREE.SphereGeometry(config.radius, detail, detail);
    const planetMaterial = new THREE.MeshStandardMaterial({
      color: config.color,
      roughness: 0.8,
      metalness: 0.1,
    });
    const planet = new THREE.Mesh(planetGeometry, planetMaterial);
    planet.name = config.name;
    
    // Initial position
    const angle = (i / planetCount) * Math.PI * 2;
    planet.position.x = Math.cos(angle) * config.distance;
    planet.position.z = Math.sin(angle) * config.distance;
    
    planets.push(planet);
    solarSystemGroup.add(planet);

    // Orbital ring (orbit path visualization)
    const orbitGeometry = new THREE.RingGeometry(config.distance - 0.5, config.distance + 0.5, 64);
    const orbitMaterial = new THREE.MeshBasicMaterial({
      color: 0x445566,
      transparent: true,
      opacity: 0.2,
      side: THREE.DoubleSide,
    });
    const orbit = new THREE.Mesh(orbitGeometry, orbitMaterial);
    orbit.rotation.x = Math.PI / 2;
    orbit.name = `${config.name}Orbit`;
    orbits.push(orbit);
    solarSystemGroup.add(orbit);

    // Add rings to gas giants
    if (config.hasRings) {
      const ringGeometry = new THREE.RingGeometry(
        config.radius * 1.4,
        config.radius * 2.2,
        detail
      );
      const ringMaterial = new THREE.MeshBasicMaterial({
        color: 0xccaa88,
        transparent: true,
        opacity: 0.6,
        side: THREE.DoubleSide,
      });
      const ring = new THREE.Mesh(ringGeometry, ringMaterial);
      ring.rotation.x = Math.PI / 2.5;
      ring.name = `${config.name}Rings`;
      planet.add(ring);
    }
  }

  // Store references for animation
  (solarSystemGroup as any).userData = {
    centralStar,
    starGlow,
    planets,
    orbits,
    planetConfigs: planetConfigs.slice(0, planetCount),
    orbitalRadius,
  };

  return solarSystemGroup;
}

/**
 * Update Solar System renderer (call in animation loop)
 * @param solarSystemGroup - The solar system group returned by createSolarSystemRenderer
 * @param deltaTime - Time since last frame in seconds
 */
export function updateSolarSystemRenderer(solarSystemGroup: THREE.Group, deltaTime: number): void {
  const userData = (solarSystemGroup as any).userData;
  if (!userData) return;

  const { planets, planetConfigs, centralStar, starGlow } = userData;

  // Animate planets orbiting
  const orbitSpeed = 0.3;
  planets.forEach((planet: THREE.Mesh, index: number) => {
    const config = planetConfigs[index];
    const currentAngle = Math.atan2(planet.position.z, planet.position.x);
    const newAngle = currentAngle + deltaTime * orbitSpeed * (1 / (index + 1)); // Inner planets orbit faster
    
    planet.position.x = Math.cos(newAngle) * config.distance;
    planet.position.z = Math.sin(newAngle) * config.distance;
    
    // Rotate planet on its axis
    planet.rotation.y += deltaTime * 0.5;
  });

  // Animate central star pulsation
  if (centralStar && starGlow) {
    const pulse = 1 + Math.sin(Date.now() * 0.002) * 0.05;
    starGlow.scale.setScalar(pulse);
  }
}

export default createSolarSystemRenderer;