/**
 * CenterReticle - Center screen reticle with crosshairs and circular elements
 * 
 * Requirements: 6.6
 * - Render a center reticle with crosshairs and circular elements
 */

import { useEffect, useRef } from 'react';

interface CenterReticleProps {
  visible?: boolean;
  animated?: boolean;
}

/**
 * CenterReticle component - renders crosshairs and circular elements at screen center
 */
export function CenterReticle({ 
  visible = true, 
  animated = true 
}: CenterReticleProps) {
  const animationRef = useRef<number>(0);
  
  useEffect(() => {
    if (!animated) return;
    
    // Subtle rotation animation for the outer ring
    const animate = () => {
      animationRef.current = (animationRef.current + 0.5) % 360;
    };
    
    const intervalId = setInterval(animate, 50);
    
    return () => {
      clearInterval(intervalId);
    };
  }, [animated]);
  
  if (!visible) return null;
  
  const reticleStyle: React.CSSProperties = {
    position: 'fixed',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    pointerEvents: 'none',
    zIndex: 60,
  };
  
  const lineStyle: React.CSSProperties = {
    position: 'absolute',
    backgroundColor: 'rgba(0, 255, 255, 0.8)',
    boxShadow: '0 0 8px rgba(0, 255, 255, 0.8), 0 0 16px rgba(0, 255, 255, 0.4)',
  };
  
  const circleStyle: React.CSSProperties = {
    position: 'absolute',
    border: '1px solid rgba(0, 255, 255, 0.6)',
    borderRadius: '50%',
    boxShadow: '0 0 8px rgba(0, 255, 255, 0.4), inset 0 0 8px rgba(0, 255, 255, 0.1)',
  };
  
  return (
    <div style={reticleStyle}>
      {/* Outer rotating ring */}
      <div
        style={{
          ...circleStyle,
          width: '80px',
          height: '80px',
          top: '-40px',
          left: '-40px',
          border: '1px solid rgba(0, 255, 255, 0.4)',
          animation: animated ? 'spin 20s linear infinite' : 'none',
        }}
        className="center-reticle-outer"
      />
      
      {/* Middle circle */}
      <div
        style={{
          ...circleStyle,
          width: '50px',
          height: '50px',
          top: '-25px',
          left: '-25px',
          border: '1px solid rgba(0, 255, 255, 0.5)',
        }}
      />
      
      {/* Inner circle */}
      <div
        style={{
          ...circleStyle,
          width: '24px',
          height: '24px',
          top: '-12px',
          left: '-12px',
          border: '1px solid rgba(0, 255, 255, 0.7)',
        }}
      />
      
      {/* Center dot */}
      <div
        style={{
          position: 'absolute',
          width: '4px',
          height: '4px',
          top: '-2px',
          left: '-2px',
          backgroundColor: 'rgba(0, 255, 255, 1)',
          borderRadius: '50%',
          boxShadow: '0 0 10px #00ffff, 0 0 20px rgba(0, 255, 255, 0.8)',
        }}
      />
      
      {/* Horizontal line - left */}
      <div
        style={{
          ...lineStyle,
          width: '20px',
          height: '1px',
          top: '0',
          left: '-60px',
        }}
      />
      
      {/* Horizontal line - right */}
      <div
        style={{
          ...lineStyle,
          width: '20px',
          height: '1px',
          top: '0',
          right: '-60px',
        }}
      />
      
      {/* Vertical line - top */}
      <div
        style={{
          ...lineStyle,
          width: '1px',
          height: '20px',
          top: '-60px',
          left: '0',
        }}
      />
      
      {/* Vertical line - bottom */}
      <div
        style={{
          ...lineStyle,
          width: '1px',
          height: '20px',
          bottom: '-60px',
          left: '0',
        }}
      />
      
      {/* Tick marks - horizontal */}
      <div
        style={{
          ...lineStyle,
          width: '1px',
          height: '6px',
          top: '0',
          left: '-35px',
          opacity: 0.6,
        }}
      />
      <div
        style={{
          ...lineStyle,
          width: '1px',
          height: '6px',
          top: '0',
          left: '35px',
          opacity: 0.6,
        }}
      />
      
      {/* Tick marks - vertical */}
      <div
        style={{
          ...lineStyle,
          width: '6px',
          height: '1px',
          top: '-35px',
          left: '0',
          opacity: 0.6,
        }}
      />
      <div
        style={{
          ...lineStyle,
          width: '6px',
          height: '1px',
          top: '35px',
          left: '0',
          opacity: 0.6,
        }}
      />
      
      {/* Corner brackets */}
      {[
        { top: '-28px', left: '-28px', rotate: 0 },
        { top: '-28px', left: '18px', rotate: 90 },
        { top: '18px', left: '18px', rotate: 180 },
        { top: '18px', left: '-28px', rotate: 270 },
      ].map((bracket, index) => (
        <div
          key={index}
          style={{
            position: 'absolute',
            top: bracket.top,
            left: bracket.left,
            width: '10px',
            height: '10px',
            borderColor: 'rgba(0, 255, 255, 0.7)',
            borderStyle: 'solid',
            borderWidth: '1px 0 0 1px',
            transform: `rotate(${bracket.rotate}deg)`,
            boxShadow: '0 0 4px rgba(0, 255, 255, 0.5)',
          }}
        />
      ))}
      
      {/* CSS animation for rotation */}
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .center-reticle-outer {
          transform-origin: center center;
        }
      `}</style>
    </div>
  );
}

export default CenterReticle;