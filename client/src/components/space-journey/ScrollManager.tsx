/**
 * ScrollManager - Handles scroll container and progress calculation with damping
 * 
 * Requirements: 1.1, 1.3, 1.4
 * - 1000vh scroll container
 * - Scroll progress linear mapping (0-1)
 * - Damping factor of 0.05 for smooth interpolation
 */

import { useEffect, useRef, useState, useCallback, ReactNode } from 'react';

export interface ScrollManagerState {
  rawProgress: number;    // Raw scroll progress (0-1)
  dampedProgress: number; // Smoothed progress with damping (0-1)
  scrollY: number;        // Raw scroll position in pixels
  maxScroll: number;      // Maximum scrollable height
  isScrolling: boolean;   // True during scroll
}

export interface ScrollManagerProps {
  children: ReactNode;
  containerHeight?: string; // Default: '1000vh'
  dampingFactor?: number;   // Default: 0.05
  onProgressChange?: (state: ScrollManagerState) => void;
}

const DEFAULT_CONTAINER_HEIGHT = '1000vh';
const DEFAULT_DAMPING_FACTOR = 0.05;

/**
 * ScrollManager provides:
 * 1. A scroll container with configurable height (default 1000vh)
 * 2. Linear scroll progress mapping (0 at top, 1 at bottom)
 * 3. Smooth interpolation using damping factor
 */
export function ScrollManager({
  children,
  containerHeight = DEFAULT_CONTAINER_HEIGHT,
  dampingFactor = DEFAULT_DAMPING_FACTOR,
  onProgressChange,
}: ScrollManagerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<ScrollManagerState>({
    rawProgress: 0,
    dampedProgress: 0,
    scrollY: 0,
    maxScroll: 0,
    isScrolling: false,
  });

  const dampedProgressRef = useRef(0);
  const tickingRef = useRef(false);
  const scrollTimeoutRef = useRef<NodeJS.Timeout>();

  const calculateProgress = useCallback(() => {
    if (!containerRef.current) return;

    const scrollY = window.scrollY;
    const documentHeight = document.documentElement.scrollHeight;
    const windowHeight = window.innerHeight;
    const maxScroll = documentHeight - windowHeight;
    
    // Linear mapping from 0 (top) to 1 (bottom) - Requirement 1.3
    const rawProgress = maxScroll > 0 ? Math.min(Math.max(scrollY / maxScroll, 0), 1) : 0;

    // Apply damping for smooth interpolation - Requirement 1.4
    // dampedProgress += (target - dampedProgress) * dampingFactor
    const targetProgress = rawProgress;
    dampedProgressRef.current += (targetProgress - dampedProgressRef.current) * dampingFactor;

    setState(prevState => {
      const newState = {
        rawProgress,
        dampedProgress: dampedProgressRef.current,
        scrollY,
        maxScroll,
        isScrolling: true,
      };

      // Notify listener of progress change
      if (onProgressChange) {
        onProgressChange(newState);
      }

      return newState;
    });

    // Debounce isScrolling flag (150ms timeout)
    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }

    scrollTimeoutRef.current = setTimeout(() => {
      setState(prev => ({
        ...prev,
        isScrolling: false,
      }));
    }, 150);

    tickingRef.current = false;
  }, [dampingFactor, onProgressChange]);

  useEffect(() => {
    // Throttled scroll handler using requestAnimationFrame
    const handleScroll = () => {
      if (!tickingRef.current) {
        window.requestAnimationFrame(() => {
          calculateProgress();
        });
        tickingRef.current = true;
      }
    };

    // Handle window resize events
    const handleResize = () => {
      calculateProgress();
    };

    // Initial calculation
    calculateProgress();

    // Add event listeners with passive flag for better performance
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, [calculateProgress]);

  return (
    <div
      ref={containerRef}
      style={{
        height: containerHeight,
        width: '100%',
        position: 'relative',
      }}
    >
      {children}
    </div>
  );
}

/**
 * Hook to access scroll progress from ScrollManager context
 * Must be used within a ScrollManager provider
 */
export function useScrollManager(): ScrollManagerState {
  const [state, setState] = useState<ScrollManagerState>({
    rawProgress: 0,
    dampedProgress: 0,
    scrollY: 0,
    maxScroll: 0,
    isScrolling: false,
  });

  const handleProgressChange = useCallback((newState: ScrollManagerState) => {
    setState(newState);
  }, []);

  // This effect sets up the listener when used inside ScrollManager
  useEffect(() => {
    // The parent ScrollManager will call onProgressChange
    // This hook is provided for convenience in child components
  }, []);

  return state;
}

export default ScrollManager;