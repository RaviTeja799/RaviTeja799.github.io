/**
 * NavigationDots - Side navigation with scroll progress indicators
 * 
 * Requirements: 6.7, 6.8
 * - Render 9 navigation dots on right side
 * - Highlight based on scroll progress
 * - Show celestial body names on hover
 */

import { useState, useCallback } from 'react';

export interface NavigationDotsProps {
  scrollProgress: number; // 0-1 scroll progress
  onDotClick?: (index: number) => void;
}

// Celestial body names corresponding to scroll ranges
const CELESTIAL_BODIES = [
  { name: 'Earth', scrollStart: 0.0, scrollEnd: 0.15 },
  { name: 'Moon', scrollStart: 0.0, scrollEnd: 0.15 },
  { name: 'Sun', scrollStart: 0.15, scrollEnd: 0.30 },
  { name: 'Solar System', scrollStart: 0.30, scrollEnd: 0.45 },
  { name: 'Red Giant', scrollStart: 0.45, scrollEnd: 0.60 },
  { name: 'Black Hole', scrollStart: 0.60, scrollEnd: 0.75 },
  { name: 'Milky Way', scrollStart: 0.75, scrollEnd: 0.85 },
  { name: 'Wormhole Tunnel', scrollStart: 0.85, scrollEnd: 0.95 },
  { name: 'Contact Void', scrollStart: 0.95, scrollEnd: 1.0 },
];

// Unique celestial body names for the 9 dots
const NAV_DOTS = [
  { name: 'Earth', scrollStart: 0.0, scrollEnd: 0.15 },
  { name: 'Moon', scrollStart: 0.0, scrollEnd: 0.15 },
  { name: 'Sun', scrollStart: 0.15, scrollEnd: 0.30 },
  { name: 'Solar System', scrollStart: 0.30, scrollEnd: 0.45 },
  { name: 'Red Giant', scrollStart: 0.45, scrollEnd: 0.60 },
  { name: 'Black Hole', scrollStart: 0.60, scrollEnd: 0.75 },
  { name: 'Milky Way', scrollStart: 0.75, scrollEnd: 0.85 },
  { name: 'Wormhole Tunnel', scrollStart: 0.85, scrollEnd: 0.95 },
  { name: 'Contact Void', scrollStart: 0.95, scrollEnd: 1.0 },
];

/**
 * Get the active dot index based on scroll progress
 */
function getActiveDotIndex(progress: number): number {
  for (let i = NAV_DOTS.length - 1; i >= 0; i--) {
    if (progress >= NAV_DOTS[i].scrollStart) {
      return i;
    }
  }
  return 0;
}

/**
 * NavigationDots component
 */
export function NavigationDots({ 
  scrollProgress, 
  onDotClick 
}: NavigationDotsProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const activeIndex = getActiveDotIndex(scrollProgress);

  const handleDotClick = useCallback((index: number) => {
    if (onDotClick) {
      onDotClick(index);
    }
  }, [onDotClick]);

  return (
    <div 
      className="fixed right-6 top-1/2 -translate-y-1/2 z-50 flex flex-col items-center gap-3"
      style={{ 
        fontFamily: '"Orbitron", "Rajdhani", "Courier New", monospace',
        pointerEvents: 'auto',
      }}
    >
      {NAV_DOTS.map((dot, index) => {
        const isActive = index === activeIndex;
        const isHovered = index === hoveredIndex;
        
        return (
          <div
            key={dot.name}
            className="relative flex items-center justify-end"
            onMouseEnter={() => setHoveredIndex(index)}
            onMouseLeave={() => setHoveredIndex(null)}
            onClick={() => handleDotClick(index)}
            style={{ cursor: 'pointer' }}
          >
            {/* Tooltip with celestial body name */}
            <div
              className="absolute right-8 px-2 py-1 rounded text-xs whitespace-nowrap transition-all duration-200"
              style={{
                opacity: isHovered ? 1 : 0,
                transform: isHovered ? 'translateX(0)' : 'translateX(10px)',
                backgroundColor: 'rgba(0, 20, 40, 0.9)',
                backdropFilter: 'blur(8px)',
                border: '1px solid rgba(0, 255, 255, 0.3)',
                color: isActive ? '#00ffff' : '#88ccff',
                textShadow: isActive ? '0 0 10px #00ffff' : '0 0 5px #88ccff',
                pointerEvents: 'none',
              }}
            >
              {dot.name}
            </div>
            
            {/* Navigation dot */}
            <div
              className="rounded-full transition-all duration-300"
              style={{
                width: isActive ? '14px' : '10px',
                height: isActive ? '14px' : '10px',
                backgroundColor: isActive ? '#00ffff' : 'rgba(0, 255, 255, 0.3)',
                boxShadow: isActive 
                  ? '0 0 15px #00ffff, 0 0 30px rgba(0, 255, 255, 0.5)' 
                  : '0 0 5px rgba(0, 255, 255, 0.3)',
                border: isActive 
                  ? '2px solid #00ffff' 
                  : '1px solid rgba(0, 255, 255, 0.3)',
                transform: isActive ? 'scale(1.2)' : 'scale(1)',
              }}
            />
          </div>
        );
      })}
      
      {/* Connection line */}
      <div 
        className="absolute left-1/2 -translate-x-1/2 w-px h-full -z-10"
        style={{
          background: 'linear-gradient(to bottom, transparent, rgba(0, 255, 255, 0.3) 20%, rgba(0, 255, 255, 0.3) 80%, transparent)',
        }}
      />
    </div>
  );
}

export default NavigationDots;