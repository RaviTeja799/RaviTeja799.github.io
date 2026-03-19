import { useEffect, useState, useRef } from 'react';

const LOAD_DURATION = 2200; // ms — scene init time

export function SpaceLoader() {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);
  const [pct, setPct] = useState(0);
  const startRef = useRef(Date.now());

  useEffect(() => {
    const tick = () => {
      const elapsed = Date.now() - startRef.current;
      const progress = Math.min((elapsed / LOAD_DURATION) * 100, 100);
      setPct(progress);
      if (progress < 100) {
        requestAnimationFrame(tick);
      } else {
        setTimeout(() => setFading(true), 300);
        setTimeout(() => setVisible(false), 1000);
      }
    };
    const raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  if (!visible) return null;

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 100,
        background: '#00000a',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        transition: 'opacity 0.8s ease',
        opacity: fading ? 0 : 1,
        pointerEvents: fading ? 'none' : 'auto',
      }}
    >
      {/* Spinning ring */}
      <svg width="80" height="80" viewBox="0 0 80 80" fill="none" style={{ marginBottom: 24 }}>
        <circle cx="40" cy="40" r="36" stroke="rgba(6,182,212,0.15)" strokeWidth="2" />
        <circle
          cx="40" cy="40"
          r="36"
          stroke="#06b6d4"
          strokeWidth="2"
          strokeDasharray={`${(pct / 100) * 226} 226`}
          strokeLinecap="round"
          style={{
            transformOrigin: '40px 40px',
            animation: 'spinLoader 1.5s linear infinite',
          }}
        />
      </svg>

      <style>{`
        @keyframes spinLoader {
          from { transform: rotate(-90deg); }
          to { transform: rotate(270deg); }
        }
      `}</style>

      <div style={{
        fontFamily: "'Orbitron', monospace",
        fontSize: '0.6rem',
        color: 'rgba(6,182,212,0.7)',
        letterSpacing: '0.25em',
        textTransform: 'uppercase',
        marginBottom: 8,
      }}>
        INITIALIZING TELEMETRY
      </div>
      <div style={{
        fontFamily: "'Orbitron', monospace",
        fontSize: '0.5rem',
        color: 'rgba(6,182,212,0.4)',
        letterSpacing: '0.15em',
      }}>
        {Math.floor(pct)}%
      </div>
    </div>
  );
}
