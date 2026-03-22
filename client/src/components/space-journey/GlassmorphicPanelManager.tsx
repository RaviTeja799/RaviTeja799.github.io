/**
 * GlassmorphicPanelManager - Controls panel visibility based on scroll thresholds
 * 
 * Requirements: 5.4, 5.5, 5.6, 5.7, 5.8, 5.9
 * - Hero: 0.0-0.1
 * - About: 0.12-0.22
 * - Skills: 0.28-0.38
 * - Projects: 0.45-0.71
 * - Contact: 0.90-1.0
 * 
 * Implements fade in/out transitions
 */

import { useMemo, useCallback, ReactNode } from 'react';
import {
  GlassmorphicPanel,
  GlassmorphicPanelHeader,
  GlassmorphicPanelTitle,
  GlassmorphicPanelContent,
} from '@/components/ui/glassmorphic-panel';

export interface PanelConfig {
  id: string;
  scrollStart: number;
  scrollEnd: number;
  transitionIn?: number;  // Fade in duration (as scroll progress delta)
  transitionOut?: number; // Fade out duration (as scroll progress delta)
}

export interface GlassmorphicPanelManagerProps {
  scrollProgress: number; // 0-1 from ScrollManager
  children?: ReactNode;
  // Panel content renderers
  renderHero?: () => ReactNode;
  renderAbout?: () => ReactNode;
  renderSkills?: () => ReactNode;
  renderProjects?: () => ReactNode;
  renderContact?: () => ReactNode;
}

// Default panel visibility configuration per requirements
export const DEFAULT_PANEL_CONFIG: PanelConfig[] = [
  { id: 'hero', scrollStart: 0.0, scrollEnd: 0.1, transitionIn: 0.02, transitionOut: 0.02 },
  { id: 'about', scrollStart: 0.12, scrollEnd: 0.22, transitionIn: 0.02, transitionOut: 0.02 },
  { id: 'skills', scrollStart: 0.28, scrollEnd: 0.38, transitionIn: 0.02, transitionOut: 0.02 },
  { id: 'projects', scrollStart: 0.45, scrollEnd: 0.71, transitionIn: 0.02, transitionOut: 0.02 },
  { id: 'contact', scrollStart: 0.90, scrollEnd: 1.0, transitionIn: 0.02, transitionOut: 0.02 },
];

/**
 * Calculate panel opacity based on scroll progress and visibility range
 * Implements smooth fade in/out transitions
 */
function calculatePanelOpacity(
  scrollProgress: number,
  config: PanelConfig
): number {
  const { scrollStart, scrollEnd, transitionIn = 0.02, transitionOut = 0.02 } = config;
  
  // Panel is outside its visibility range
  if (scrollProgress < scrollStart || scrollProgress > scrollEnd) {
    return 0;
  }
  
  // Calculate fade-in phase
  const fadeInStart = scrollStart;
  const fadeInEnd = scrollStart + transitionIn;
  
  if (scrollProgress >= fadeInStart && scrollProgress <= fadeInEnd) {
    // Fade in: interpolate from 0 to 1
    const fadeProgress = (scrollProgress - fadeInStart) / (fadeInEnd - fadeInStart);
    return Math.min(1, Math.max(0, fadeProgress));
  }
  
  // Calculate fade-out phase
  const fadeOutStart = scrollEnd - transitionOut;
  const fadeOutEnd = scrollEnd;
  
  if (scrollProgress >= fadeOutStart && scrollProgress <= scrollEnd) {
    // Fade out: interpolate from 1 to 0
    const fadeProgress = (scrollProgress - fadeOutStart) / (fadeOutEnd - fadeOutStart);
    return Math.min(1, Math.max(0, 1 - fadeProgress));
  }
  
  // Panel is fully visible in the middle
  return 1;
}

/**
 * Get the currently active panel based on scroll progress
 */
function getActivePanel(scrollProgress: number): string | null {
  for (const config of DEFAULT_PANEL_CONFIG) {
    if (scrollProgress >= config.scrollStart && scrollProgress <= config.scrollEnd) {
      return config.id;
    }
  }
  return null;
}

/**
 * GlassmorphicPanelManager - Manages visibility of glassmorphic panels based on scroll
 * 
 * Features:
 * - Panel visibility based on scroll thresholds (Requirements 5.4-5.9)
 * - Smooth fade in/out transitions
 * - Supports custom panel content via render props
 */
export function GlassmorphicPanelManager({
  scrollProgress,
  renderHero,
  renderAbout,
  renderSkills,
  renderProjects,
  renderContact,
}: GlassmorphicPanelManagerProps) {
  // Calculate opacity for each panel
  const panelOpacities = useMemo(() => {
    const opacities: Record<string, number> = {};
    
    for (const config of DEFAULT_PANEL_CONFIG) {
      opacities[config.id] = calculatePanelOpacity(scrollProgress, config);
    }
    
    return opacities;
  }, [scrollProgress]);

  // Get active panel for potential highlighting
  const activePanel = useMemo(() => getActivePanel(scrollProgress), [scrollProgress]);

  // Render functions for each panel type
  const renderPanelContent = useCallback((panelId: string): ReactNode => {
    switch (panelId) {
      case 'hero':
        return renderHero?.();
      case 'about':
        return renderAbout?.();
      case 'skills':
        return renderSkills?.();
      case 'projects':
        return renderProjects?.();
      case 'contact':
        return renderContact?.();
      default:
        return null;
    }
  }, [renderHero, renderAbout, renderSkills, renderProjects, renderContact]);

  return (
    <div
      className="fixed inset-0 pointer-events-none z-50"
      style={{
        // Container doesn't capture events, panels do
      }}
    >
      {/* Hero Panel */}
      {renderHero && panelOpacities.hero > 0 && (
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-4xl px-4 pointer-events-auto"
          style={{
            opacity: panelOpacities.hero,
            transition: 'opacity 0.15s ease-out',
          }}
        >
          <GlassmorphicPanel className="text-center">
            {renderHero()}
          </GlassmorphicPanel>
        </div>
      )}

      {/* About Panel */}
      {renderAbout && panelOpacities.about > 0 && (
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-4xl px-4 pointer-events-auto"
          style={{
            opacity: panelOpacities.about,
            transition: 'opacity 0.15s ease-out',
          }}
        >
          <GlassmorphicPanel>
            {renderAbout()}
          </GlassmorphicPanel>
        </div>
      )}

      {/* Skills Panel */}
      {renderSkills && panelOpacities.skills > 0 && (
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-4xl px-4 pointer-events-auto"
          style={{
            opacity: panelOpacities.skills,
            transition: 'opacity 0.15s ease-out',
          }}
        >
          <GlassmorphicPanel>
            {renderSkills()}
          </GlassmorphicPanel>
        </div>
      )}

      {/* Projects Panel */}
      {renderProjects && panelOpacities.projects > 0 && (
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-5xl px-4 pointer-events-auto"
          style={{
            opacity: panelOpacities.projects,
            transition: 'opacity 0.15s ease-out',
          }}
        >
          <GlassmorphicPanel>
            {renderProjects()}
          </GlassmorphicPanel>
        </div>
      )}

      {/* Contact Panel */}
      {renderContact && panelOpacities.contact > 0 && (
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl px-4 pointer-events-auto"
          style={{
            opacity: panelOpacities.contact,
            transition: 'opacity 0.15s ease-out',
          }}
        >
          <GlassmorphicPanel>
            {renderContact()}
          </GlassmorphicPanel>
        </div>
      )}
    </div>
  );
}

/**
 * Hook to calculate panel visibility state
 * Useful for other components that need to know panel visibility
 */
export function usePanelVisibility(scrollProgress: number) {
  return useMemo(() => {
    const visibility: Record<string, boolean> = {};
    
    for (const config of DEFAULT_PANEL_CONFIG) {
      visibility[config.id] = calculatePanelOpacity(scrollProgress, config) > 0;
    }
    
    return {
      visibility,
      activePanel: getActivePanel(scrollProgress),
      opacities: DEFAULT_PANEL_CONFIG.reduce((acc, config) => {
        acc[config.id] = calculatePanelOpacity(scrollProgress, config);
        return acc;
      }, {} as Record<string, number>),
    };
  }, [scrollProgress]);
}

export default GlassmorphicPanelManager;