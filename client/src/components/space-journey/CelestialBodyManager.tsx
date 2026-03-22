/**
 * CelestialBodyManager - Manages all 9 celestial bodies with positions, radii, and visibility
 * 
 * Requirements: 3.1, 10.1-10.9
 * - 9 Celestial Bodies: Earth, Moon, Sun, Solar System, Red Giant, Black Hole, Milky Way, Wormhole Tunnel, Contact Void
 * - Body visibility based on scroll ranges
 */

import { useRef, useMemo, useEffect } from 'react';
import * as THREE from 'three';
import { createEarthRenderer, updateEarthRenderer } from './renderers/EarthRenderer';
import { createMoonRenderer, updateMoonRenderer } from './renderers/MoonRenderer';
import { createSunRenderer, updateSunRenderer } from './renderers/SunRenderer';
import { createSolarSystemRenderer, updateSolarSystemRenderer } from './renderers/SolarSystemRenderer';
import { createRedGiantRenderer, updateRedGiantRenderer } from './renderers/RedGiantRenderer';
import { createBlackHoleRenderer, updateBlackHoleRenderer } from './renderers/BlackHoleRenderer';
import { createMilkyWayRenderer, updateMilkyWayRenderer } from './renderers/MilkyWayRenderer';
import { createWormholeRenderer, updateWormholeRenderer } from './renderers/WormholeRenderer';
import { createContactVoidRenderer, updateContactVoidRenderer } from './renderers/ContactVoidRenderer';

export interface CelestialBodyConfig {
  name: string;
  position: THREE.Vector3;
  radius: number;
  scrollStart: number;
  scrollEnd: number;
  type: 'planet' | 'star' | 'system' | 'galaxy' | 'anomaly';
  color?: string;
  emissive?: string;
  orbitalRadius?: number;
  eventHorizonRadius?: number;
  galaxyRadius?: number;
}

/**
 * Celestial body configurations matching Requirements 10.1-10.9
 */
export const CELESTIAL_BODIES: CelestialBodyConfig[] = [
  {
    name: 'Earth',
    position: new THREE.Vector3(30, 0, 0),
    radius: 22,
    scrollStart: 0.0,
    scrollEnd: 0.15,
    type: 'planet',
    color: '#4a90d9',
    emissive: '#1a4a7a',
  },
  {
    name: 'Moon',
    position: new THREE.Vector3(-28, 3, -280),
    radius: 16,
    scrollStart: 0.0,
    scrollEnd: 0.15,
    type: 'planet',
    color: '#888888',
    emissive: '#444444',
  },
  {
    name: 'Sun',
    position: new THREE.Vector3(38, -4, -560),
    radius: 28,
    scrollStart: 0.15,
    scrollEnd: 0.30,
    type: 'star',
    color: '#ffcc00',
    emissive: '#ff8800',
  },
  {
    name: 'Solar System',
    position: new THREE.Vector3(0, 0, -850),
    radius: 155,
    orbitalRadius: 155,
    scrollStart: 0.30,
    scrollEnd: 0.45,
    type: 'system',
    color: '#ffdd88',
    emissive: '#ffaa44',
  },
  {
    name: 'Red Giant',
    position: new THREE.Vector3(-42, 5, -1120),
    radius: 42,
    scrollStart: 0.45,
    scrollEnd: 0.60,
    type: 'star',
    color: '#ff6644',
    emissive: '#cc3322',
  },
  {
    name: 'Black Hole',
    position: new THREE.Vector3(36, 0, -1380),
    radius: 11,
    eventHorizonRadius: 11,
    scrollStart: 0.60,
    scrollEnd: 0.75,
    type: 'anomaly',
    color: '#000000',
    emissive: '#220033',
  },
  {
    name: 'Milky Way',
    position: new THREE.Vector3(0, -10, -1620),
    radius: 185,
    galaxyRadius: 185,
    scrollStart: 0.75,
    scrollEnd: 0.85,
    type: 'galaxy',
    color: '#aaccff',
    emissive: '#6688cc',
  },
  {
    name: 'Wormhole Tunnel',
    position: new THREE.Vector3(0, 0, -1860),
    radius: 80,
    scrollStart: 0.85,
    scrollEnd: 0.95,
    type: 'anomaly',
    color: '#00ffcc',
    emissive: '#00aa88',
  },
  {
    name: 'Contact Void',
    position: new THREE.Vector3(0, 0, -2050),
    radius: 60,
    scrollStart: 0.95,
    scrollEnd: 1.0,
    type: 'anomaly',
    color: '#ffffff',
    emissive: '#aaffff',
  },
];

interface CelestialBodyManagerProps {
  scene: THREE.Scene;
  scrollProgress: number;
  quality?: 'high' | 'medium' | 'low';
  onUpdateRef?: (updateFn: (deltaTime: number) => void) => void;
}

/**
 * CelestialBodyManager - Manages rendering and visibility of all celestial bodies
 */
export function CelestialBodyManager({ 
  scene, 
  scrollProgress, 
  quality = 'high',
  onUpdateRef
}: CelestialBodyManagerProps) {
  const bodiesRef = useRef<Map<string, THREE.Object3D>>(new Map());
  const groupRef = useRef<THREE.Group | null>(null);

  // Register update callback for animation loop
  useEffect(() => {
    if (!onUpdateRef) return;

    const updateBodies = (deltaTime: number) => {
      bodiesRef.current.forEach((obj, name) => {
        if (name === 'Earth' && obj instanceof THREE.Group) {
          updateEarthRenderer(obj, deltaTime);
        } else if (name === 'Moon' && obj instanceof THREE.Group) {
          updateMoonRenderer(obj, deltaTime);
        } else if (name === 'Sun' && obj instanceof THREE.Group) {
          updateSunRenderer(obj, deltaTime);
        } else if (name === 'Solar System' && obj instanceof THREE.Group) {
          updateSolarSystemRenderer(obj, deltaTime);
        } else if (name === 'Red Giant' && obj instanceof THREE.Group) {
          updateRedGiantRenderer(obj, deltaTime);
        } else if (name === 'Black Hole' && obj instanceof THREE.Group) {
          updateBlackHoleRenderer(obj, deltaTime);
        } else if (name === 'Milky Way' && obj instanceof THREE.Group) {
          updateMilkyWayRenderer(obj, deltaTime);
        } else if (name === 'Wormhole Tunnel' && obj instanceof THREE.Group) {
          updateWormholeRenderer(obj, deltaTime);
        } else if (name === 'Contact Void' && obj instanceof THREE.Group) {
          updateContactVoidRenderer(obj, deltaTime);
        }
      });
    };

    onUpdateRef(updateBodies);
  }, [onUpdateRef]);

  // Create celestial bodies on mount
  useEffect(() => {
    if (!scene) return;

    // Create group for all celestial bodies
    const group = new THREE.Group();
    group.name = 'celestialBodies';
    scene.add(group);
    groupRef.current = group;
    
    console.log('Creating celestial bodies...');

    // Create each celestial body
    CELESTIAL_BODIES.forEach((config) => {
      const mesh = createCelestialBody(config, quality);
      if (mesh) {
        group.add(mesh);
        bodiesRef.current.set(config.name, mesh);
        console.log(`Added celestial body: ${config.name} at position`, config.position, 'visible:', mesh.visible);
      } else {
        console.warn(`Failed to create celestial body: ${config.name}`);
      }
    });
    
    console.log(`Total celestial bodies created: ${bodiesRef.current.size}`);
    console.log('Scene children count:', scene.children.length);
    console.log('Scene children:', scene.children.map(c => `${c.name || c.type} at (${c.position.x.toFixed(1)}, ${c.position.y.toFixed(1)}, ${c.position.z.toFixed(1)})`));

    return () => {
      // Cleanup
      bodiesRef.current.forEach((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (obj.material instanceof THREE.Material) {
            obj.material.dispose();
          }
        } else if (obj instanceof THREE.Group) {
          // Handle groups like Earth and Moon (multiple meshes with materials)
          obj.traverse((child) => {
            if (child instanceof THREE.Mesh) {
              child.geometry.dispose();
              if (child.material instanceof THREE.Material) {
                child.material.dispose();
              }
            }
          });
        }
      });
      bodiesRef.current.clear();
      if (groupRef.current) {
        scene.remove(groupRef.current);
      }
    };
  }, [scene, quality]);

  // Update visibility based on scroll progress
  useEffect(() => {
    bodiesRef.current.forEach((mesh, name) => {
      const config = CELESTIAL_BODIES.find((b) => b.name === name);
      if (!config) return;

      // Calculate visibility based on scroll range
      const isVisible = isBodyVisible(scrollProgress, config.scrollStart, config.scrollEnd);
      
      // Smooth opacity transition
      mesh.visible = isVisible;
      
      // Scale effect for proximity
      if (isVisible) {
        const proximityScale = calculateProximityScale(scrollProgress, config.scrollStart, config.scrollEnd);
        mesh.scale.setScalar(proximityScale);
      }
      
      // Debug log for first body
      if (name === 'Earth' && scrollProgress < 0.2) {
        console.log(`Earth visibility: ${isVisible}, scrollProgress: ${scrollProgress}, position: (${mesh.position.x}, ${mesh.position.y}, ${mesh.position.z}), scale: ${mesh.scale.x}`);
      }
    });
  }, [scrollProgress]);

  return null;
}

/**
 * Check if a celestial body should be visible based on scroll progress
 */
export function isBodyVisible(
  progress: number,
  scrollStart: number,
  scrollEnd: number
): boolean {
  // Add larger buffer for smooth transitions and ensure visibility at start
  const buffer = 0.05;
  return progress >= scrollStart - buffer && progress <= scrollEnd + buffer;
}

/**
 * Calculate scale based on proximity to the center of the scroll range
 */
export function calculateProximityScale(
  progress: number,
  scrollStart: number,
  scrollEnd: number
): number {
  const center = (scrollStart + scrollEnd) / 2;
  const maxDistance = (scrollEnd - scrollStart) / 2;
  const distance = Math.abs(progress - center);
  
  // Scale from 0.8 to 1.2 based on proximity
  const normalizedDistance = distance / maxDistance;
  return 1.2 - normalizedDistance * 0.4;
}

/**
 * Create a celestial body mesh based on configuration
 */
function createCelestialBody(
  config: CelestialBodyConfig,
  quality: 'high' | 'medium' | 'low'
): THREE.Object3D | null {
  const { name, position, radius, type, color, emissive } = config;

  // Special handling for Earth - use GLSL shader renderer
  if (name === 'Earth') {
    return createEarthRenderer({ position, radius, quality });
  }

  // Special handling for Moon - use GLSL shader renderer
  if (name === 'Moon') {
    return createMoonRenderer({ position, radius, quality });
  }

  // Special handling for Sun - use GLSL shader renderer
  if (name === 'Sun') {
    return createSunRenderer({ position, radius, quality });
  }

  // Special handling for Solar System - use custom renderer with orbiting planets and rings
  if (name === 'Solar System') {
    return createSolarSystemRenderer({ position, orbitalRadius: config.orbitalRadius || 155, quality });
  }

  // Special handling for Red Giant - use GLSL shader renderer
  if (name === 'Red Giant') {
    return createRedGiantRenderer({ position, radius, quality });
  }

  // Special handling for Black Hole - use GLSL shader renderer with accretion disk
  if (name === 'Black Hole') {
    return createBlackHoleRenderer({ position, eventHorizonRadius: config.eventHorizonRadius || radius, quality });
  }

  // Special handling for Milky Way - use spiral galaxy renderer with 35,000 stars
  if (name === 'Milky Way') {
    return createMilkyWayRenderer({ position, galaxyRadius: config.galaxyRadius || radius, quality });
  }

  // Special handling for Wormhole Tunnel - use concentric rings with particle streams
  if (name === 'Wormhole Tunnel') {
    return createWormholeRenderer({ position, tunnelRadius: radius, quality });
  }

  // Special handling for Contact Void - use destination renderer with intense light and particles
  if (name === 'Contact Void') {
    return createContactVoidRenderer({ position, radius, quality });
  }

  // Determine geometry detail based on quality
  const detail = quality === 'high' ? 64 : quality === 'medium' ? 32 : 16;
  
  let geometry: THREE.BufferGeometry;
  
  switch (type) {
    case 'star':
      // Stars use icosahedron for more interesting shape
      geometry = new THREE.IcosahedronGeometry(radius, detail > 32 ? 3 : 2);
      break;
    case 'system':
      // Solar system uses torus for orbital rings
      geometry = new THREE.TorusGeometry(radius, radius * 0.1, 16, 100);
      break;
    case 'galaxy':
      // Galaxy uses flat disk
      geometry = new THREE.CylinderGeometry(radius, radius, radius * 0.05, detail);
      break;
    case 'anomaly':
      // Anomalies use sphere
      geometry = new THREE.SphereGeometry(radius, detail, detail);
      break;
    default:
      // Planets use sphere
      geometry = new THREE.SphereGeometry(radius, detail, detail);
  }

  // Create material based on body type
  const material = createBodyMaterial(type, color, emissive);

  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.copy(position);
  mesh.name = name;

  // Add type-specific enhancements
  if (type === 'star') {
    // Add glow effect for stars
    addStarGlow(mesh, radius, emissive || color || '#ffffff');
  } else if (type === 'galaxy') {
    // Rotate galaxy to be flat
    mesh.rotation.x = Math.PI / 2;
  }

  return mesh;
}

/**
 * Create appropriate material for celestial body type
 */
function createBodyMaterial(
  type: string,
  color?: string,
  emissive?: string
): THREE.Material {
  const baseColor = new THREE.Color(color || '#ffffff');
  const emissiveColor = new THREE.Color(emissive || '#000000');

  switch (type) {
    case 'star':
      return new THREE.MeshStandardMaterial({
        color: baseColor,
        emissive: emissiveColor,
        emissiveIntensity: 2,
        roughness: 0.3,
        metalness: 0.1,
      });
    case 'anomaly':
      return new THREE.MeshStandardMaterial({
        color: baseColor,
        emissive: emissiveColor,
        emissiveIntensity: 1.5,
        roughness: 0.1,
        metalness: 0.9,
        transparent: true,
        opacity: 0.9,
      });
    default:
      return new THREE.MeshStandardMaterial({
        color: baseColor,
        emissive: emissiveColor,
        emissiveIntensity: 0.3,
        roughness: 0.7,
        metalness: 0.2,
      });
  }
}

/**
 * Add glow effect for stars
 */
function addStarGlow(mesh: THREE.Mesh, radius: number, color: string): void {
  const glowGeometry = new THREE.SphereGeometry(radius * 1.3, 32, 32);
  const glowMaterial = new THREE.MeshBasicMaterial({
    color: new THREE.Color(color),
    transparent: true,
    opacity: 0.3,
    side: THREE.BackSide,
  });
  const glow = new THREE.Mesh(glowGeometry, glowMaterial);
  mesh.add(glow);
}

/**
 * Get celestial body by name
 */
export function getCelestialBody(name: string): CelestialBodyConfig | undefined {
  return CELESTIAL_BODIES.find((body) => body.name === name);
}

/**
 * Get celestial body at current scroll position
 */
export function getCurrentCelestialBody(progress: number): CelestialBodyConfig | undefined {
  return CELESTIAL_BODIES.find(
    (body) => progress >= body.scrollStart && progress <= body.scrollEnd
  );
}

/**
 * Get distance from camera to a celestial body
 */
export function getDistanceToBody(
  cameraPosition: THREE.Vector3,
  bodyName: string
): number {
  const body = getCelestialBody(bodyName);
  if (!body) return Infinity;
  return cameraPosition.distanceTo(body.position);
}

export default CelestialBodyManager;