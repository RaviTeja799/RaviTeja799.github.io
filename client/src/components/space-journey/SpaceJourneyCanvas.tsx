/**
 * SpaceJourneyCanvas - Three.js based 3D canvas for the space journey portfolio
 * 
 * Requirements: 8.2, 8.3, 8.4, 8.5
 * - WebGL 2.0 renderer
 * - Pixel ratio capped at 2.0
 * - ACESFilmic tone mapping with exposure 1.05
 * - Fog density 0.00022
 */

import { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { CameraController } from './CameraController';
import { CelestialBodyManager } from './CelestialBodyManager';
import { PostProcessingStack } from './PostProcessingStack';
import { createStarfieldRenderer } from './renderers/StarfieldRenderer';
import { LoadingScreen } from './LoadingScreen';

interface SpaceJourneyCanvasProps {
  enabled?: boolean;
  scrollProgress?: number; // 0-1 scroll progress from ScrollManager
}

export function SpaceJourneyCanvas({ enabled = true, scrollProgress = 0 }: SpaceJourneyCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const animationFrameRef = useRef<number>(0);
  const updateBodiesRef = useRef<((deltaTime: number) => void) | null>(null);
  const scrollProgressRef = useRef(scrollProgress);
  useEffect(() => {
    scrollProgressRef.current = scrollProgress;
  }, [scrollProgress]);
  const [isReady, setIsReady] = useState(false);
  const [isContextLost, setIsContextLost] = useState(false);
  const isContextLostRef = useRef(false);

  useEffect(() => {
    if (!enabled || !containerRef.current) return;

    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    // Create scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // Set fog density to 0.00022 (Requirement 8.4)
    scene.fog = new THREE.FogExp2(0x000000, 0.00022);

    // Create camera
    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 10000);
    camera.position.set(0, 0, 200);
    cameraRef.current = camera;

    // Create WebGL 2.0 renderer with required configurations
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      alpha: true,
    });

    // Set WebGL context attributes for WebGL 2.0
    const canvas = renderer.domElement;
    const context = canvas.getContext('webgl2', {
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
      premultipliedAlpha: false,
    });

    if (!context) {
      console.warn('WebGL 2.0 not available, falling back to WebGL 1.0');
    }

    // Pixel ratio capped at 2.0 (Requirement 8.2)
    const pixelRatio = Math.min(window.devicePixelRatio, 2.0);
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height);

    // Configure tone mapping (Requirement 8.3)
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    // Set output color space
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    // Append canvas to container
    container.appendChild(canvas);
    rendererRef.current = renderer;

    // WebGL context loss handling (Requirement 8.1)
    const handleContextLost = (event: Event) => {
      event.preventDefault();
      isContextLostRef.current = true;
      setIsContextLost(true);
      cancelAnimationFrame(animationFrameRef.current);
      console.warn('WebGL context lost');
    };

    const handleContextRestored = () => {
      console.log('WebGL context restored, reinitializing...');
      
      // Reinitialize renderer settings
      if (rendererRef.current) {
        const pixelRatio = Math.min(window.devicePixelRatio, 2.0);
        rendererRef.current.setPixelRatio(pixelRatio);
        rendererRef.current.setSize(width, height);
        rendererRef.current.toneMapping = THREE.ACESFilmicToneMapping;
        rendererRef.current.toneMappingExposure = 1.05;
        rendererRef.current.outputColorSpace = THREE.SRGBColorSpace;
      }

      // Reinitialize camera
      if (cameraRef.current) {
        cameraRef.current.aspect = width / height;
        cameraRef.current.updateProjectionMatrix();
      }

      // Restart animation loop
      isContextLostRef.current = false;
      setIsContextLost(false);
      
      let lastTime = performance.now();
      const animate = () => {
        animationFrameRef.current = requestAnimationFrame(animate);

        const currentTime = performance.now();
        const deltaTime = (currentTime - lastTime) / 1000;
        lastTime = currentTime;

        if (cameraRef.current) {
          cameraRef.current.rotation.z += 0.0002;
        }

        if (updateBodiesRef.current) {
          updateBodiesRef.current(deltaTime);
        }

        if (rendererRef.current && sceneRef.current && cameraRef.current) {
          rendererRef.current.render(sceneRef.current, cameraRef.current);
        }
      };
      animate();
    };

    canvas.addEventListener('webglcontextlost', handleContextLost);
    canvas.addEventListener('webglcontextrestored', handleContextRestored);

    // Add starfield using StarfieldRenderer
    const starfieldGroup = createStarfieldRenderer({ quality: 'high' });
    scene.add(starfieldGroup);

    // Add Warp Streaks (Odyssey Inspired)
    const WARP_COUNT = 100;
    const warpPositions = new Float32Array(WARP_COUNT * 3);
    for (let i = 0; i < WARP_COUNT; i++) {
      const theta = Math.random() * Math.PI * 2;
      const r = 0.5 + Math.random() * 2.5;
      warpPositions[i * 3]     = Math.cos(theta) * r;
      warpPositions[i * 3 + 1] = Math.sin(theta) * r;
      warpPositions[i * 3 + 2] = -Math.random() * 20;
    }
    const warpGeo = new THREE.BufferGeometry();
    warpGeo.setAttribute('position', new THREE.BufferAttribute(warpPositions, 3));
    const warpMat = new THREE.PointsMaterial({
      color: 0xaaddff,
      size: 0.05,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const warpPoints = new THREE.Points(warpGeo, warpMat);
    scene.add(warpPoints);
    
    // Cinematic Lighting: Dark space, high-contrast directional light (Sun)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.02); // Barely visible ambient for deep space
    scene.add(ambientLight);
    
    // Main star/sun directional light, casting sharp shadows
    const directionalLight = new THREE.DirectionalLight(0xffffff, 2.5); // Intense
    directionalLight.position.set(100, 20, 100);
    scene.add(directionalLight);

    // Add celestial bodies using CelestialBodyManager
    // The CelestialBodyManager component handles this via React

    // Animation loop
    let lastTime = performance.now();
    const animate = () => {
      animationFrameRef.current = requestAnimationFrame(animate);

      const currentTime = performance.now();
      const deltaTime = (currentTime - lastTime) / 1000;
      lastTime = currentTime;

      // Rotate camera slightly for dynamic effect
      if (cameraRef.current) {
        cameraRef.current.rotation.z += 0.0002;
      }

      // Calculate approximate scroll speed for warp effect
      const currentProgress = scrollProgressRef.current;
      const progressDelta = Math.abs(currentProgress - (window as any)._lastProgress || currentProgress);
      (window as any)._lastProgress = currentProgress;
      
      // Map scroll speed to opacity (0 to 0.5)
      const targetOpacity = Math.min(progressDelta * 50, 0.5);
      warpMat.opacity += (targetOpacity - warpMat.opacity) * 0.1;

      // Update animated celestial bodies (Earth, Moon, Sun)
      if (updateBodiesRef.current) {
        updateBodiesRef.current(deltaTime);
      }

      // Dynamic Fog Color Interpolation (Odyssey Inspired)
      const FOG_COLORS = [
        new THREE.Color(0x000510),  // Earth - deep space blue-black
        new THREE.Color(0x00020a),  // Sun - very dark
        new THREE.Color(0x0a0100),  // Red Giant - dark red
        new THREE.Color(0x010001),  // Black hole - near-black
        new THREE.Color(0x00010d),  // Galaxy - dark indigo
        new THREE.Color(0x000005),  // Contact - pure void
      ];
      
      const progressT = Math.max(0, Math.min(1, scrollProgressRef.current));
      const section = Math.min(Math.floor(progressT * (FOG_COLORS.length - 1)), FOG_COLORS.length - 2);
      const alphaVal = (progressT * (FOG_COLORS.length - 1)) - section;
      const targetFogColor = new THREE.Color().lerpColors(FOG_COLORS[section], FOG_COLORS[section + 1], alphaVal);
      
      if (scene.fog) {
        (scene.fog as THREE.FogExp2).color.lerp(targetFogColor, 0.05);
        scene.background = (scene.fog as THREE.FogExp2).color;
      }

      // Use composer if available (post-processing), otherwise direct render
      const composer = (window as any).__spaceJourneyComposer;
      if (composer) {
        const filmGrain = (window as any).__spaceJourneyFilmGrain;
        if (filmGrain) {
          filmGrain.uniforms.time.value = performance.now() / 1000;
        }
        composer.render();
      } else {
        renderer.render(scene, camera);
      }
    };

    animate();
    setIsReady(true);

    // Handle window resize
    const handleResize = () => {
      if (!containerRef.current || !cameraRef.current || !rendererRef.current) return;

      const newWidth = containerRef.current.clientWidth;
      const newHeight = containerRef.current.clientHeight;

      cameraRef.current.aspect = newWidth / newHeight;
      cameraRef.current.updateProjectionMatrix();

      rendererRef.current.setSize(newWidth, newHeight);
    };

    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameRef.current);
      
      // Remove WebGL context loss event listeners
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);

      if (rendererRef.current) {
        rendererRef.current.dispose();
        container.removeChild(rendererRef.current.domElement);
        rendererRef.current = null;
      }

      sceneRef.current = null;
      cameraRef.current = null;
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-0"
      style={{
        width: '100%',
        height: '100vh',
      }}
      aria-hidden="true"
    >
      {/* WebGL Context Loss Overlay - shows when WebGL context is lost */}
      {isContextLost && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(0, 0, 0, 0.85)',
            zIndex: 100,
          }}
        >
          <div
            style={{
              color: '#00ffff',
              fontFamily: '"Orbitron", "Rajdhani", monospace',
              fontSize: '1.5rem',
              textAlign: 'center',
              textShadow: '0 0 10px #00ffff, 0 0 20px #00ffff',
              animation: 'pulse 1.5s ease-in-out infinite',
            }}
          >
            RECONNECTING...
          </div>
        </div>
      )}

      {/* Loading Screen - shows while assets initialize */}
      <LoadingScreen isReady={isReady && !isContextLost} />
      
      {isReady && cameraRef.current && sceneRef.current && rendererRef.current && (
        <>
          <CameraController 
            camera={cameraRef.current} 
            progress={scrollProgress} 
            enabled={enabled}
          />
          <CelestialBodyManager 
            scene={sceneRef.current} 
            scrollProgress={scrollProgress}
            onUpdateRef={(updateFn) => { updateBodiesRef.current = updateFn; }}
          />
          <PostProcessingStack
            renderer={rendererRef.current}
            scene={sceneRef.current}
            camera={cameraRef.current}
            enabled={true}
          />
        </>
      )}
    </div>
  );
}

export default SpaceJourneyCanvas;