import { useEffect, useRef } from 'react';
import type { PortfolioData } from '@shared/schema';

// Panel visibility thresholds aligned with camera flyby positions
const PANELS = [
  { id: 'panel-hero',         r: [0.00, 0.09] },
  { id: 'panel-about',        r: [0.12, 0.24] },
  { id: 'panel-education',    r: [0.24, 0.38] },
  { id: 'panel-skills',       r: [0.38, 0.50] },
  { id: 'panel-projects',     r: [0.50, 0.63] },
  { id: 'panel-achievements', r: [0.63, 0.75] },
  { id: 'panel-contact',      r: [0.94, 1.00] },
];

interface SpaceUIOverlayProps {
  scrollRef: React.MutableRefObject<number>;
  data: PortfolioData;
}

export function SpaceUIOverlay({ scrollRef, data }: SpaceUIOverlayProps) {
  const rafRef = useRef<number>();

  useEffect(() => {
    const tick = () => {
      const p = scrollRef.current;
      PANELS.forEach(({ id, r }) => {
        const el = document.getElementById(id);
        if (el) el.style.opacity = (p >= r[0] && p <= r[1]) ? '1' : '0';
      });
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [scrollRef]);

  const gline = (color = '#06b6d4') => (
    <div style={{ height: '1px', background: `linear-gradient(90deg,transparent,${color},transparent)`, margin: '0.85rem 0', opacity: 0.3 }} />
  );

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 10, pointerEvents: 'none' }}>

      {/* ── HERO ─────────────────────────────────────────────── */}
      <div
        id="panel-hero"
        style={{
          position: 'absolute', top: '50%', left: '50%',
          transform: 'translate(-50%, -50%)',
          textAlign: 'center', width: '84%', maxWidth: 660,
          opacity: 0, transition: 'opacity 0.75s ease',
          pointerEvents: 'none',
        }}
      >
        <div style={{ fontFamily: "'Orbitron',monospace", fontSize: '0.52rem', color: 'rgba(6,182,212,.55)', letterSpacing: '0.22em', marginBottom: '0.9rem' }}>
          MISSION: PORTFOLIO-INF // INITIALIZING
        </div>
        <h1 className="space-title" style={{ fontSize: 'clamp(2.2rem,6vw,5rem)' }}>
          {data.name}
        </h1>
        <p className="space-subtitle" style={{ fontSize: 'clamp(.76rem,1.4vw,.92rem)', marginTop: '0.6rem' }}>
          {data.title} &nbsp;·&nbsp; GVPCE &nbsp;·&nbsp; 2027
        </p>
        {gline()}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '1.5rem', flexWrap: 'wrap', pointerEvents: 'auto' }}>
          <a href={`mailto:${data.contact.email}`} className="space-link">✉ Email</a>
          <a href={`https://${data.contact.linkedin}`} target="_blank" rel="noopener" className="space-link">LinkedIn</a>
          <a href={`https://${data.contact.github}`} target="_blank" rel="noopener" className="space-link">GitHub</a>
          <a href={`https://${data.contact.twitter}`} target="_blank" rel="noopener" className="space-link">Twitter</a>
        </div>
        <div style={{ marginTop: '1.2rem', fontFamily: "'Orbitron',monospace", fontSize: '0.55rem', color: 'rgba(6,182,212,.45)', letterSpacing: '0.16em' }}>
          SCROLL DOWN TO LEAVE EARTH
        </div>
      </div>

      {/* ── ABOUT ─────────────────────────────────────────────── */}
      <div
        id="panel-about"
        className="space-panel"
        style={{ top: '50%', left: '7%', transform: 'translateY(-50%)', maxWidth: 400, padding: '24px 28px' }}
      >
        <div style={{ fontFamily: "'Orbitron',monospace", fontSize: '0.52rem', color: 'rgba(124,58,237,.85)', letterSpacing: '.18em', marginBottom: '.6rem' }}>// ABOUT</div>
        <div style={{ fontFamily: "'Orbitron',monospace", fontWeight: 700, fontSize: 'clamp(1rem,2vw,1.55rem)', color: '#e8f4ff', letterSpacing: '.11em', marginBottom: '.8rem' }}>
          ABOUT <span style={{ color: '#06b6d4' }}>.exe</span>
        </div>
        {gline()}
        <p style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: '0.86rem', color: 'rgba(232,244,255,.55)', lineHeight: 1.9 }}>
          {data.about.slice(0, 280)}…
        </p>
        <div style={{ marginTop: '.9rem', display: 'flex', flexWrap: 'wrap', gap: 4 }}>
          <span className="tech-chip" style={{ color: '#7c3aed', borderColor: 'rgba(124,58,237,.25)' }}>B.Tech @ GVPCE</span>
          <span className="tech-chip" style={{ color: '#f97316', borderColor: 'rgba(249,115,22,.25)' }}>Google Ambassador</span>
          <span className="tech-chip">AI/ML Enthusiast</span>
        </div>
      </div>

      {/* ── EDUCATION ─────────────────────────────────────────── */}
      <div
        id="panel-education"
        className="space-panel"
        style={{ top: '50%', right: '7%', transform: 'translateY(-50%)', maxWidth: 380, padding: '24px 28px' }}
      >
        <div style={{ fontFamily: "'Orbitron',monospace", fontSize: '0.52rem', color: 'rgba(6,182,212,.85)', letterSpacing: '.18em', marginBottom: '.6rem' }}>// EDUCATION</div>
        <div style={{ fontFamily: "'Orbitron',monospace", fontWeight: 700, fontSize: 'clamp(.95rem,1.8vw,1.45rem)', color: '#e8f4ff', letterSpacing: '.1em', marginBottom: '.8rem' }}>
          ACADEMIC <span style={{ color: '#06b6d4' }}>.log</span>
        </div>
        {gline()}
        {data.education.map((edu) => (
          <div key={edu.id} style={{ marginBottom: '1rem' }}>
            <div style={{ fontFamily: "'Orbitron',monospace", fontSize: '0.62rem', color: '#06b6d4', letterSpacing: '.08em', marginBottom: 4 }}>{edu.period}</div>
            <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: '0.82rem', color: '#e8f4ff', fontWeight: 600, marginBottom: 2 }}>{edu.degree}</div>
            <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: '0.72rem', color: 'rgba(232,244,255,.45)' }}>{edu.institution}</div>
          </div>
        ))}
      </div>

      {/* ── SKILLS ────────────────────────────────────────────── */}
      <div
        id="panel-skills"
        className="space-panel"
        style={{ top: '50%', right: '7%', transform: 'translateY(-50%)', maxWidth: 380, padding: '24px 28px', textAlign: 'right' }}
      >
        <div style={{ fontFamily: "'Orbitron',monospace", fontSize: '0.52rem', color: 'rgba(124,58,237,.85)', letterSpacing: '.18em', marginBottom: '.6rem', textAlign: 'right' }}>// SKILLS</div>
        <div style={{ fontFamily: "'Orbitron',monospace", fontWeight: 700, fontSize: 'clamp(.95rem,1.8vw,1.45rem)', color: '#e8f4ff', letterSpacing: '.1em', marginBottom: '.8rem' }}>
          SKILL <span style={{ color: '#06b6d4' }}>.sys</span>
        </div>
        {gline()}
        {data.skills.map((cat) => (
          <div key={cat.category} style={{ marginBottom: '0.9rem' }}>
            <div style={{ fontFamily: "'Orbitron',monospace", fontSize: '0.5rem', color: 'rgba(6,182,212,.65)', letterSpacing: '.12em', marginBottom: 5 }}>{cat.category.toUpperCase()}</div>
            <div>{cat.items.map(s => <span key={s} className="tech-chip">{s}</span>)}</div>
          </div>
        ))}
      </div>

      {/* ── PROJECTS ──────────────────────────────────────────── */}
      <div
        id="panel-projects"
        className="space-panel"
        style={{ top: '50%', left: '50%', transform: 'translate(-50%, -50%)', maxWidth: 520, padding: '24px 28px', textAlign: 'center', pointerEvents: 'auto' }}
      >
        <div style={{ fontFamily: "'Orbitron',monospace", fontSize: '0.52rem', color: 'rgba(249,115,22,.85)', letterSpacing: '.18em', marginBottom: '.6rem' }}>// PROJECTS</div>
        <div style={{ fontFamily: "'Orbitron',monospace", fontWeight: 700, fontSize: 'clamp(.95rem,1.8vw,1.45rem)', color: '#f97316', letterSpacing: '.1em', marginBottom: '.8rem' }}>
          PROJECT <span style={{ color: '#e8f4ff' }}>.log</span>
        </div>
        <div style={{ height: '1px', background: 'linear-gradient(90deg,transparent,#f97316,transparent)', margin: '.85rem 0', opacity: 0.3 }} />
        {data.projects.slice(0, 3).map((proj) => (
          <div key={proj.id} style={{ background: 'rgba(0,0,10,.48)', border: '1px solid rgba(6,182,212,.11)', borderRadius: 4, padding: '10px 13px', margin: '5px 0', textAlign: 'left' }}>
            <div style={{ fontFamily: "'Orbitron',monospace", fontSize: '.65rem', color: '#f97316', letterSpacing: '.09em', marginBottom: 4 }}>{proj.title}</div>
            <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: '.73rem', color: 'rgba(232,244,255,.45)' }}>{proj.description[0]}</div>
            <div style={{ marginTop: 6 }}>
              {proj.techStack.slice(0, 4).map(t => <span key={t} className="tech-chip">{t}</span>)}
            </div>
          </div>
        ))}
      </div>

      {/* ── ACHIEVEMENTS ──────────────────────────────────────── */}
      <div
        id="panel-achievements"
        className="space-panel"
        style={{ top: '50%', left: '7%', transform: 'translateY(-50%)', maxWidth: 400, padding: '24px 28px' }}
      >
        <div style={{ fontFamily: "'Orbitron',monospace", fontSize: '0.52rem', color: 'rgba(6,182,212,.85)', letterSpacing: '.18em', marginBottom: '.6rem' }}>// ACHIEVEMENTS</div>
        <div style={{ fontFamily: "'Orbitron',monospace", fontWeight: 700, fontSize: 'clamp(.95rem,1.8vw,1.45rem)', color: '#e8f4ff', letterSpacing: '.1em', marginBottom: '.8rem' }}>
          MISSION <span style={{ color: '#06b6d4' }}>.rec</span>
        </div>
        {gline()}
        {data.achievements.slice(0, 5).map((ach) => (
          <div key={ach.id} style={{ marginBottom: '0.8rem' }}>
            <div style={{ fontFamily: "'Orbitron',monospace", fontSize: '0.6rem', color: '#06b6d4', marginBottom: 2 }}>+ {ach.title}</div>
            <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: '0.73rem', color: 'rgba(232,244,255,.45)' }}>{ach.description}</div>
          </div>
        ))}
      </div>

      {/* ── CONTACT ───────────────────────────────────────────── */}
      <div
        id="panel-contact"
        style={{
          position: 'absolute', top: '50%', left: '50%',
          transform: 'translate(-50%, -50%)',
          textAlign: 'center', maxWidth: 420,
          opacity: 0, transition: 'opacity 0.75s ease',
          pointerEvents: 'auto',
        }}
      >
        <div style={{ fontFamily: "'Orbitron',monospace", fontSize: '0.5rem', color: 'rgba(6,182,212,.4)', letterSpacing: '.18em' }}>// FINAL COORDINATES</div>
        <h2 className="space-title" style={{ fontSize: 'clamp(1.4rem,4vw,2.8rem)', marginTop: '0.5rem' }}>LET'S CONNECT</h2>
        {gline()}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, marginTop: '0.8rem' }}>
          <a href={`mailto:${data.contact.email}`} className="space-link">
            <span style={{ color: '#06b6d4' }}>+</span> {data.contact.email}
          </a>
          <a href={`https://${data.contact.github}`} target="_blank" rel="noopener" className="space-link">
            <span style={{ color: '#7c3aed' }}>+</span> {data.contact.github}
          </a>
          <a href={`https://${data.contact.linkedin}`} target="_blank" rel="noopener" className="space-link">
            <span style={{ color: '#1d4ed8' }}>+</span> {data.contact.linkedin}
          </a>
        </div>
        <div style={{ marginTop: '2rem', fontFamily: "'Orbitron',monospace", fontSize: '.44rem', color: 'rgba(232,244,255,.08)', letterSpacing: '.16em' }}>
          END TRANSMISSION
        </div>
      </div>

    </div>
  );
}
