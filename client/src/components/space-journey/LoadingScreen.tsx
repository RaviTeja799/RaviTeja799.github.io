/**
 * LoadingScreen - Animated loading screen for the space journey portfolio
 * 
 * Requirements: 9.1, 9.2, 9.3
 * - Display animated spinner with "INITIALIZING TELEMETRY..." text
 * - Implement 1-second fade out after assets ready
 */

import { useState, useEffect } from 'react';

interface LoadingScreenProps {
  isReady: boolean;
}

export function LoadingScreen({ isReady }: LoadingScreenProps) {
  const [isVisible, setIsVisible] = useState(true);
  const [isFadingOut, setIsFadingOut] = useState(false);

  useEffect(() => {
    if (isReady && isVisible) {
      // Start fade out when assets are ready
      setIsFadingOut(true);
      
      // After 1 second fade out completes, hide the component
      const fadeTimeout = setTimeout(() => {
        setIsVisible(false);
      }, 1000);

      return () => clearTimeout(fadeTimeout);
    }
  }, [isReady, isVisible]);

  if (!isVisible) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-black transition-opacity duration-1000 ${
        isFadingOut ? 'opacity-0' : 'opacity-100'
      }`}
      style={{
        transition: 'opacity 1s ease-in-out',
      }}
      aria-live="polite"
      aria-busy="true"
    >
      {/* Animated Spinner */}
      <div className="relative w-20 h-20 mb-8">
        {/* Outer ring */}
        <div className="absolute inset-0 border-2 border-cyan-500/30 rounded-full" />
        
        {/* Spinning ring */}
        <div 
          className="absolute inset-0 border-2 border-transparent border-t-cyan-400 rounded-full animate-spin"
          style={{
            animationDuration: '1.5s',
            animationTimingFunction: 'linear',
          }}
        />
        
        {/* Inner spinning ring - counter direction */}
        <div 
          className="absolute inset-2 border-2 border-transparent border-b-cyan-300 rounded-full animate-spin"
          style={{
            animationDuration: '2s',
            animationTimingFunction: 'linear',
            animationDirection: 'reverse',
          }}
        />
        
        {/* Center dot */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse" />
        </div>
      </div>

      {/* Loading Text */}
      <div className="text-center">
        <p 
          className="text-cyan-400 font-mono text-sm tracking-[0.3em] animate-pulse"
          style={{
            textShadow: '0 0 10px rgba(34, 211, 238, 0.5), 0 0 20px rgba(34, 211, 238, 0.3)',
          }}
        >
          INITIALIZING TELEMETRY...
        </p>
      </div>

      {/* Decorative lines */}
      <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex items-center gap-4">
        <div className="w-16 h-px bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />
        <div className="w-1 h-1 bg-cyan-400 rounded-full animate-ping" />
        <div className="w-16 h-px bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />
      </div>
    </div>
  );
}

export default LoadingScreen;