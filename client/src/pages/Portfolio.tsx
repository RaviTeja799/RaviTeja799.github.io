import { useScrollProgress } from '@/hooks/useScrollProgress';
import { SpaceScene } from '@/components/space/SpaceScene';
import { SpaceHUD } from '@/components/space/SpaceHUD';
import { SpaceUIOverlay } from '@/components/space/SpaceUIOverlay';
import { SpaceLoader } from '@/components/space/SpaceLoader';
import { portfolioData } from '@/data/portfolio-data';

export default function Portfolio() {
  const scrollRef = useScrollProgress();

  return (
    <>
      {/* Loading screen */}
      <SpaceLoader />

      {/* 3D WebGL canvas — fixed, z=0 */}
      <SpaceScene scrollRef={scrollRef} />

      {/* Dummy scroll container — drives GSAP scroll progress */}
      <div id="scroll-container" style={{ height: '1000vh', position: 'relative', zIndex: 1, pointerEvents: 'none' }} />

      {/* Diegetic HUD — telemetry, reticle, nav dots, warp bloom */}
      <SpaceHUD scrollRef={scrollRef} />

      {/* Portfolio section panels — fade in/out with scroll */}
      <SpaceUIOverlay scrollRef={scrollRef} data={portfolioData} />
    </>
  );
}
