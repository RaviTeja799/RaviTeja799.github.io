/**
 * PostProcessingStack - Post-processing effects for the space journey
 * 
 * Requirements: 7.1, 7.2, 7.3, 7.4
 * - UnrealBloomPass (threshold 0.2, strength 1.2, radius 0.5)
 * - Custom vignette shader (darkness 0.3)
 * - Bloom visible on bright objects (stars, accretion disk, sun)
 * - Vignette darkens screen edges by approximately 30%
 */

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';

interface PostProcessingStackProps {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  enabled?: boolean;
}

// Custom Film Grain Shader for Cinematic Hyper-Realism
const FilmGrainShader = {
  uniforms: {
    tDiffuse: { value: null as THREE.Texture | null },
    time: { value: 0.0 },
    amount: { value: 0.08 }
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    precision highp float;
    uniform sampler2D tDiffuse;
    uniform float time;
    uniform float amount;
    varying vec2 vUv;
    float random(vec2 p) {
      vec2 K1 = vec2(
          23.14069263277926, // e^pi (Gelfond's constant)
           2.665144142690225 // 2^sqrt(2) (Gelfond-Schneider constant)
      );
      return fract(cos(dot(p, K1)) * 12345.6789);
    }
    void main() {
      vec4 color = texture2D(tDiffuse, vUv);
      vec2 uvRandom = vUv;
      uvRandom.y *= random(vec2(uvRandom.y, time));
      color.rgb += random(uvRandom) * amount - (amount / 2.0);
      gl_FragColor = color;
    }
  `
};

// Custom Vignette Shader
// Radial gradient from white (center) to cyan-tinted transparent (edges)
const VignetteShader = {
  uniforms: {
    tDiffuse: { value: null as THREE.Texture | null },
    darkness: { value: 0.3 }, // 30% darkening at edges
    offset: { value: 1.0 },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    precision highp float;
    uniform sampler2D tDiffuse;
    uniform float darkness;
    uniform float offset;
    varying vec2 vUv;

    void main() {
      vec4 texel = texture2D(tDiffuse, vUv);
      vec2 uv = (vUv - vec2(0.5)) * vec2(offset);
      
      // Calculate vignette intensity based on distance from center
      float vignette = 1.0 - dot(uv, uv);
      vignette = clamp(pow(vignette, darkness * 3.0), 0.0, 1.0);
      
      // Apply cyan tint to the darkened edges
      vec3 cyanTint = vec3(0.0, 0.8, 0.9);
      vec3 finalColor = mix(cyanTint * 0.3, texel.rgb, vignette);
      
      gl_FragColor = vec4(finalColor, texel.a);
    }
  `,
};

export function PostProcessingStack({
  renderer,
  scene,
  camera,
  enabled = true,
}: PostProcessingStackProps) {
  const composerRef = useRef<EffectComposer | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!enabled) return;

    // Get the canvas container
    const container = renderer.domElement.parentElement;
    if (!container) return;
    containerRef.current = container as HTMLDivElement;

    // Create effect composer
    const composer = new EffectComposer(renderer);
    composerRef.current = composer;

    // Add render pass
    const renderPass = new RenderPass(scene, camera);
    composer.addPass(renderPass);

    // Cinematic Bloom: higher radius, lower strength, higher threshold for softer glow
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      0.8,  // strength
      1.0,  // radius
      0.6   // threshold
    );
    composer.addPass(bloomPass);

    // Add film grain
    const filmGrainPass = new ShaderPass(FilmGrainShader);
    composer.addPass(filmGrainPass);

    // Add custom vignette shader (Requirement 7.2)
    const vignettePass = new ShaderPass(VignetteShader);
    composer.addPass(vignettePass);

    // Handle window resize
    const handleResize = () => {
      if (!composerRef.current) return;
      
      const width = containerRef.current?.clientWidth || window.innerWidth;
      const height = containerRef.current?.clientHeight || window.innerHeight;
      
      composerRef.current.setSize(width, height);
      
      // Update bloom pass resolution
      bloomPass.resolution.set(width, height);
    };

    window.addEventListener('resize', handleResize);

    // Store composer reference for external use
    (window as any).__spaceJourneyComposer = composer;
    (window as any).__spaceJourneyFilmGrain = filmGrainPass;

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      delete (window as any).__spaceJourneyComposer;
      delete (window as any).__spaceJourneyFilmGrain;
      
      composer.dispose();
      composerRef.current = null;
    };
  }, [renderer, scene, camera, enabled]);

  return null;
}

export default PostProcessingStack;