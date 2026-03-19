# Hyperrealistic 3D Space Journey Portfolio Revamp

## Phase 1: Planning
- [x] Review existing codebase
- [x] Analyze `bygoogle.html` scroll-driven architecture
- [x] Analyze [byclaude.txt](file:///home/raviteja/Projects/RaviTeja799.github.io/byclaude.txt) flyby physics + GLSL shaders
- [x] Study all visual reference images
- [x] Draft implementation plan (v1)
- [x] Revise plan incorporating byclaude.txt architecture
- [/] Get user approval on revised plan

## Phase 2: Setup
- [ ] Install dependencies (three, R3F, drei, postprocessing, gsap)
- [ ] Download NASA 4K texture assets
- [ ] Add Orbitron + Space Grotesk fonts, HUD CSS

## Phase 3: 3D Scene (14 new files)
- [ ] `SpaceScene.tsx` — R3F Canvas + post-processing
- [ ] `CameraRig.tsx` — 25-point spline + smoothstep lookAt
- [ ] `Earth.tsx` — GLSL shader + 4K textures + atmosphere
- [ ] `Moon.tsx` — crater shader + bump map
- [ ] `Sun.tsx` — lava shader + 4-layer corona + particles
- [ ] `SolarSystem.tsx` — 8 planets + rings + asteroid belt
- [ ] `RedGiant.tsx` — fbm convection shader + pulsing
- [ ] `BlackHole.tsx` — accretion disk shader + lensing rings
- [ ] `Galaxy.tsx` — 35k spiral particles + core glow
- [ ] `WormholeTunnel.tsx` — 60 HSL rings + tunnel particles
- [ ] `Nebulae.tsx` — 6 scattered nebula clusters
- [ ] `Starfield.tsx` — 28k stars in 3 layers

## Phase 4: UI Overlay + HUD
- [ ] `SpaceUIOverlay.tsx` — glassmorphic section panels
- [ ] `SpaceHUD.tsx` — telemetry, reticle, nav dots, warp bloom, body labels
- [ ] `SpaceLoader.tsx` — progress-bar loader
- [ ] `useScrollProgress.ts` — GSAP ScrollTrigger hook

## Phase 5: Integration
- [ ] Rewrite [Portfolio.tsx](file:///home/raviteja/Projects/RaviTeja799.github.io/client/src/pages/Portfolio.tsx)
- [ ] Update [App.tsx](file:///home/raviteja/Projects/RaviTeja799.github.io/client/src/App.tsx), [index.css](file:///home/raviteja/Projects/RaviTeja799.github.io/client/src/index.css), [index.html](file:///home/raviteja/Projects/RaviTeja799.github.io/client/index.html)

## Phase 6: Verification
- [ ] TypeScript check + production build
- [ ] Browser scroll journey test
- [ ] Route verification
