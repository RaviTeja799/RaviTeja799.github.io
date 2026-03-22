import { Switch, Route } from "wouter";
import { useState, useEffect, useRef } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SpaceJourneyCanvas } from "@/components/space-journey/SpaceJourneyCanvas";
import SpaceBackground from "@/components/SpaceBackground";
import Portfolio from "@/pages/Portfolio";
import ProjectDetail from "@/pages/ProjectDetail";
import BadgesPage from "@/pages/BadgesPage";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Portfolio} />
      <Route path="/projects/:projectId" component={ProjectDetail} />
      <Route path="/badges" component={BadgesPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [scrollProgress, setScrollProgress] = useState(0);
  const dampedProgressRef = useRef(0);
  const tickingRef = useRef(false);

  // Handle scroll with damping for smooth SpaceJourneyCanvas animation
  useEffect(() => {
    const calculateProgress = () => {
      const scrollY = window.scrollY;
      const documentHeight = document.documentElement.scrollHeight;
      const windowHeight = window.innerHeight;
      const maxScroll = documentHeight - windowHeight;
      
      // Linear mapping from 0 (top) to 1 (bottom)
      const rawProgress = maxScroll > 0 ? Math.min(Math.max(scrollY / maxScroll, 0), 1) : 0;

      // Apply damping for smooth interpolation (damping factor 0.05)
      dampedProgressRef.current += (rawProgress - dampedProgressRef.current) * 0.05;
      
      setScrollProgress(dampedProgressRef.current);
      tickingRef.current = false;
    };

    const handleScroll = () => {
      if (!tickingRef.current) {
        window.requestAnimationFrame(calculateProgress);
        tickingRef.current = true;
      }
    };

    const handleResize = () => {
      calculateProgress();
    };

    // Initial calculation
    calculateProgress();

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
        <TooltipProvider>
          {/* Space Journey 3D Canvas - Persistent background for all routes */}
          <SpaceJourneyCanvas enabled={true} scrollProgress={scrollProgress} />
          <SpaceBackground />
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
