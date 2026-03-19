import { useEffect, useRef, useCallback } from 'react';

const SECS = [
  { n: 'earth',   r: [0.00, 0.12], hl: '// EARTH',        hs: 'SOL SYSTEM' },
  { n: 'moon',    r: [0.12, 0.24], hl: '// MOON',          hs: 'LUNAR ORBIT' },
  { n: 'sun',     r: [0.24, 0.38], hl: '// OUR SUN',       hs: 'SOL SYSTEM' },
  { n: 'solar',   r: [0.38, 0.50], hl: '// SOLAR SYSTEM',  hs: 'OUTER PLANETS' },
  { n: 'rg',      r: [0.50, 0.63], hl: '// BETELGEUSE',    hs: 'ORION ARM' },
  { n: 'bh',      r: [0.63, 0.75], hl: '// BLACK HOLE',    hs: 'EVENT HORIZON' },
  { n: 'galaxy',  r: [0.75, 0.88], hl: '// MILKY WAY',     hs: 'GALACTIC CORE' },
  { n: 'tunnel',  r: [0.88, 0.94], hl: '// MULTIVERSE',    hs: 'VOID' },
  { n: 'contact', r: [0.94, 1.00], hl: '// CONTACT',       hs: 'END' },
];

const WARP_PTS = [0.12, 0.24, 0.38, 0.50, 0.63, 0.75, 0.88, 0.94];

const BODY_LABELS = [
  { label: 'EARTH',        zMin: 40,    zMax: -130 },
  { label: 'MOON',         zMin: -180,  zMax: -380 },
  { label: 'OUR SUN',      zMin: -430,  zMax: -700 },
  { label: 'SOLAR SYSTEM', zMin: -760,  zMax: -980 },
  { label: 'BETELGEUSE',   zMin: -1010, zMax: -1270 },
  { label: 'BLACK HOLE',   zMin: -1280, zMax: -1530 },
  { label: 'MILKY WAY',    zMin: -1530, zMax: -1820 },
];

const NAV_ITEMS = [
  { label: 'EARTH',      p: 0.00 },
  { label: 'MOON',       p: 0.13 },
  { label: 'SUN',        p: 0.26 },
  { label: 'SOLAR SYS',  p: 0.39 },
  { label: 'RED GIANT',  p: 0.52 },
  { label: 'BLACK HOLE', p: 0.65 },
  { label: 'MILKY WAY',  p: 0.78 },
  { label: 'CONTACT',    p: 0.92 },
];

function getSec(p: number) {
  for (const s of SECS) if (p >= s.r[0] && p < s.r[1]) return s;
  return SECS[SECS.length - 1];
}

interface SpaceHUDProps {
  scrollRef: React.MutableRefObject<number>;
  cameraZRef?: React.MutableRefObject<number>;
}

export function SpaceHUD({ scrollRef, cameraZRef }: SpaceHUDProps) {
  const hlRef = useRef<HTMLDivElement>(null);
  const hcoRef = useRef<HTMLDivElement>(null);
  const hvRef = useRef<HTMLDivElement>(null);
  const hsRef = useRef<HTMLDivElement>(null);
  const htRef = useRef<HTMLDivElement>(null);
  const hstRef = useRef<HTMLDivElement>(null);
  const bodyLabelRef = useRef<HTMLDivElement>(null);
  const bloomRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const navDotsRef = useRef<(HTMLDivElement | null)[]>([]);

  const prevP = useRef(0);
  const lastLabel = useRef('');
  const startTime = useRef(Date.now());
  const rafRef = useRef<number>();

  const tick = useCallback(() => {
    const p = scrollRef.current;
    const sec = getSec(p);
    const camZ = cameraZRef?.current ?? 0;
    const T = (Date.now() - startTime.current) / 1000;

    if (hlRef.current) hlRef.current.textContent = sec.hl;
    if (hsRef.current) hsRef.current.textContent = sec.hs;

    const vel = Math.abs(p - prevP.current) * 18000;
    if (hvRef.current) hvRef.current.textContent = `VEL: ${Math.min(vel, 99999).toFixed(0)} km/s`;
    if (hcoRef.current) hcoRef.current.textContent = `DIST: ${(Math.abs(camZ) / 150).toFixed(2)} AU`;

    const e = Math.floor(T);
    if (htRef.current) {
      htRef.current.textContent = `T+ ${String(Math.floor(e / 3600)).padStart(2, '0')}:${String(Math.floor((e % 3600) / 60)).padStart(2, '0')}:${String(e % 60).padStart(2, '0')}`;
    }

    const statuses = ['SYSTEMS NOMINAL', 'ENGINES ONLINE', 'SCANNING AHEAD', 'SHIELDS ACTIVE'];
    if (hstRef.current) hstRef.current.textContent = statuses[Math.floor(T * 0.12) % 4];

    // Body label
    let lbl = '';
    for (const b of BODY_LABELS) {
      if (camZ <= b.zMin && camZ >= b.zMax) { lbl = b.label; break; }
    }
    if (lbl !== lastLabel.current && bodyLabelRef.current) {
      bodyLabelRef.current.style.opacity = '0';
      const next = lbl;
      setTimeout(() => {
        if (bodyLabelRef.current) {
          bodyLabelRef.current.textContent = next;
          bodyLabelRef.current.style.opacity = next ? '1' : '0';
        }
      }, 280);
      lastLabel.current = lbl;
    }

    // Warp bloom flash at transitions
    if (bloomRef.current) {
      bloomRef.current.style.opacity = WARP_PTS.some(w => Math.abs(p - w) < 0.012) ? '0.32' : '0';
    }

    // Nav dots
    navDotsRef.current.forEach((dot, i) => {
      if (!dot) return;
      const tp = NAV_ITEMS[i].p;
      const np = i < NAV_ITEMS.length - 1 ? NAV_ITEMS[i + 1].p : 1;
      dot.classList.toggle('active', p >= tp && p < np);
    });

    // Scroll hint
    if (hintRef.current) {
      hintRef.current.style.opacity = p > 0.02 ? String(Math.max(0, 1 - p * 22)) : '1';
    }

    prevP.current = p;
    rafRef.current = requestAnimationFrame(tick);
  }, [scrollRef, cameraZRef]);

  useEffect(() => {
    rafRef.current = requestAnimationFrame(tick);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [tick]);

  const scrollToProgress = (p: number) => {
    const maxScroll = document.body.scrollHeight - window.innerHeight;
    window.scrollTo({ top: p * maxScroll, behavior: 'smooth' });
  };

  return (
    <>
      {/* HUD corners */}
      <div style={{ position: 'fixed', inset: 0, zIndex: 15, pointerEvents: 'none', fontFamily: "'Orbitron', monospace" }}>
        <div className="hud-corner tl">
          <div>MISSION: PORTFOLIO-INF</div>
          <div ref={hlRef}>// EARTH</div>
          <div ref={hcoRef}>DIST: 0.00 AU</div>
        </div>
        <div className="hud-corner tr">
          <div>RAVI TEJA // CS-ENG</div>
          <div ref={hvRef}>VEL: 0 km/s</div>
          <div ref={hsRef}>SECTOR: SOL</div>
        </div>
        <div className="hud-corner bl" ref={hstRef}>SYSTEMS NOMINAL</div>
        <div className="hud-corner br">
          <div ref={htRef}>T+ 00:00:00</div>
          <div>SCROLL TO TRAVEL</div>
        </div>

        {/* SVG Reticle */}
        <svg className="hud-reticle" viewBox="0 0 66 66" fill="none">
          <circle cx="33" cy="33" r="31" stroke="#06b6d4" strokeWidth=".45" opacity=".5"/>
          <circle cx="33" cy="33" r="3.5" stroke="#06b6d4" strokeWidth=".9"/>
          <circle cx="33" cy="33" r="15" stroke="#06b6d4" strokeWidth=".35" strokeDasharray="2.5 4.5"/>
          <line x1="33" y1="0" x2="33" y2="13" stroke="#06b6d4" strokeWidth=".6"/>
          <line x1="33" y1="53" x2="33" y2="66" stroke="#06b6d4" strokeWidth=".6"/>
          <line x1="0" y1="33" x2="13" y2="33" stroke="#06b6d4" strokeWidth=".6"/>
          <line x1="53" y1="33" x2="66" y2="33" stroke="#06b6d4" strokeWidth=".6"/>
          <path d="M2 10L2 2L10 2" stroke="#06b6d4" strokeWidth=".9" fill="none"/>
          <path d="M56 2L64 2L64 10" stroke="#06b6d4" strokeWidth=".9" fill="none"/>
          <path d="M2 56L2 64L10 64" stroke="#06b6d4" strokeWidth=".9" fill="none"/>
          <path d="M56 64L64 64L64 56" stroke="#06b6d4" strokeWidth=".9" fill="none"/>
        </svg>
      </div>

      {/* Body label */}
      <div className="hud-body-label" ref={bodyLabelRef} />

      {/* Warp bloom */}
      <div
        ref={bloomRef}
        className="warp-bloom"
        style={{ zIndex: 20 }}
      />

      {/* Nav dots (right sidebar) */}
      <div className="nav-dots-container">
        {NAV_ITEMS.map((item, i) => (
          <div
            key={i}
            ref={el => (navDotsRef.current[i] = el)}
            className="nav-dot"
            data-label={item.label}
            onClick={() => scrollToProgress(item.p)}
            style={{ pointerEvents: 'auto' }}
          />
        ))}
      </div>

      {/* Scroll hint */}
      <div className="scroll-hint" ref={hintRef}>
        <div className="scroll-hint-text">SCROLL TO LEAVE EARTH</div>
        <div className="scroll-hint-line" />
      </div>
    </>
  );
}
