/**
 * Portfolio - Main portfolio page with Space Journey 3D experience
 * 
 * Requirements: 1.1, 5.4-5.9
 * - 1000vh scroll container
 * - SpaceJourneyCanvas as main background
 * - GlassmorphicPanelManager for panel visibility based on scroll thresholds
 */

import { useState, useCallback, useEffect, useRef } from 'react';
import { GlassmorphicPanelManager } from '@/components/space-journey/GlassmorphicPanelManager';
import {
  GlassmorphicPanel,
  GlassmorphicPanelHeader,
  GlassmorphicPanelTitle,
  GlassmorphicPanelContent,
  GlassmorphicPanelFooter,
} from '@/components/ui/glassmorphic-panel';
import { portfolioData } from '@/data/portfolio-data';
import { DownloadResumeButton } from '@/components/DownloadResumeButton';
import { Mail, Github, Linkedin } from 'lucide-react';

export default function Portfolio() {
  const [scrollProgress, setScrollProgress] = useState(0);
  const dampedProgressRef = useRef(0);
  const tickingRef = useRef(false);

  // Handle scroll with damping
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

  // Panel content renderers
  const renderHero = useCallback(() => (
    <GlassmorphicPanelHeader>
      <GlassmorphicPanelTitle className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl">
        {portfolioData.name}
      </GlassmorphicPanelTitle>
      <div className="flex items-center justify-center gap-4 py-2">
        <div className="h-px w-12 bg-cyan-500/30" />
        <p className="text-xl md:text-2xl text-cyan-200/80 uppercase tracking-widest">
          {portfolioData.title}
        </p>
        <div className="h-px w-12 bg-cyan-500/30" />
      </div>
      <GlassmorphicPanelContent>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <a
            href={`mailto:${portfolioData.contact.email}`}
            className="flex items-center gap-2 text-cyan-200/70 hover:text-cyan-400 transition-colors px-3 py-2"
            aria-label="Email"
          >
            <Mail className="w-4 h-4" />
            <span>{portfolioData.contact.email}</span>
          </a>
          <a
            href={`https://${portfolioData.contact.linkedin}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-cyan-200/70 hover:text-cyan-400 transition-colors px-3 py-2"
            aria-label="LinkedIn"
          >
            <Linkedin className="w-4 h-4" />
            <span>LinkedIn</span>
          </a>
          <a
            href={`https://${portfolioData.contact.github}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-cyan-200/70 hover:text-cyan-400 transition-colors px-3 py-2"
            aria-label="GitHub"
          >
            <Github className="w-4 h-4" />
            <span>GitHub</span>
          </a>
        </div>
        <div className="flex justify-center mt-4">
          <DownloadResumeButton variant="outline" size="lg" />
        </div>
      </GlassmorphicPanelContent>
    </GlassmorphicPanelHeader>
  ), []);

  const renderAbout = useCallback(() => (
    <GlassmorphicPanelHeader>
      <GlassmorphicPanelTitle>About Me</GlassmorphicPanelTitle>
      <GlassmorphicPanelContent>
        <p className="text-cyan-100/80 leading-relaxed">
          {portfolioData.about}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {portfolioData.contact.location && (
            <span className="text-sm text-cyan-300/60">
              📍 {portfolioData.contact.location}
            </span>
          )}
        </div>
      </GlassmorphicPanelContent>
    </GlassmorphicPanelHeader>
  ), []);

  const renderSkills = useCallback(() => (
    <GlassmorphicPanelHeader>
      <GlassmorphicPanelTitle>Skills</GlassmorphicPanelTitle>
      <GlassmorphicPanelContent>
        <div className="flex flex-wrap gap-2">
          {portfolioData.skills.flatMap((skill, index) => 
            skill.items.map((item, itemIndex) => (
              <span
                key={`${index}-${itemIndex}`}
                className="px-3 py-1 rounded-full text-sm bg-cyan-500/10 border border-cyan-500/20 text-cyan-200"
              >
                {item}
              </span>
            ))
          )}
        </div>
        {portfolioData.coursework && portfolioData.coursework.length > 0 && (
          <div className="mt-4">
            <p className="text-sm text-cyan-300/60 mb-2">Relevant Coursework:</p>
            <div className="flex flex-wrap gap-2">
              {portfolioData.coursework.map((course, index) => (
                <span
                  key={index}
                  className="px-2 py-1 rounded text-xs bg-cyan-500/5 border border-cyan-500/10 text-cyan-200/60"
                >
                  {course}
                </span>
              ))}
            </div>
          </div>
        )}
      </GlassmorphicPanelContent>
    </GlassmorphicPanelHeader>
  ), []);

  const renderProjects = useCallback(() => (
    <GlassmorphicPanelHeader>
      <GlassmorphicPanelTitle>Projects</GlassmorphicPanelTitle>
      <GlassmorphicPanelContent>
        <div className="grid gap-4 sm:grid-cols-2">
          {portfolioData.projects.slice(0, 6).map((project, index) => (
            <a
              key={index}
              href={project.demoUrl || project.repoUrl || '#'}
              target="_blank"
              rel="noopener noreferrer"
              className="block p-4 rounded-lg bg-cyan-500/5 border border-cyan-500/10 hover:bg-cyan-500/10 hover:border-cyan-500/30 transition-all group"
            >
              <h4 className="font-semibold text-cyan-100 group-hover:text-cyan-300 transition-colors">
                {project.title}
              </h4>
              <p className="text-sm text-cyan-200/60 mt-1 line-clamp-2">
                {project.description}
              </p>
              <div className="flex flex-wrap gap-1 mt-2">
                {project.techStack.slice(0, 4).map((tech, i) => (
                  <span
                    key={i}
                    className="text-xs px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-200/70"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </a>
          ))}
        </div>
      </GlassmorphicPanelContent>
    </GlassmorphicPanelHeader>
  ), []);

  const renderContact = useCallback(() => (
    <GlassmorphicPanelHeader>
      <GlassmorphicPanelTitle>Get In Touch</GlassmorphicPanelTitle>
      <GlassmorphicPanelContent>
        <p className="text-cyan-100/80 mb-4">
          Feel free to reach out for collaborations, questions, or just to say hello!
        </p>
        <div className="flex flex-col gap-3">
          <a
            href={`mailto:${portfolioData.contact.email}`}
            className="flex items-center gap-3 text-cyan-200/70 hover:text-cyan-400 transition-colors"
          >
            <Mail className="w-5 h-5" />
            <span>{portfolioData.contact.email}</span>
          </a>
          <div className="flex gap-4 mt-2">
            <a
              href={`https://${portfolioData.contact.linkedin}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-cyan-200/70 hover:text-cyan-400 transition-colors"
            >
              <Linkedin className="w-5 h-5" />
              <span>LinkedIn</span>
            </a>
            <a
              href={`https://${portfolioData.contact.github}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-cyan-200/70 hover:text-cyan-400 transition-colors"
            >
              <Github className="w-5 h-5" />
              <span>GitHub</span>
            </a>
          </div>
        </div>
      </GlassmorphicPanelContent>
      <GlassmorphicPanelFooter>
        <div className="w-full text-center">
          <DownloadResumeButton variant="outline" size="lg" />
        </div>
      </GlassmorphicPanelFooter>
    </GlassmorphicPanelHeader>
  ), []);

  return (
    <div className="relative">
      {/* Scroll container with 1000vh height */}
      <div style={{ height: '1000vh', width: '100%', position: 'relative' }}>
        {/* Glassmorphic panels overlay */}
        <GlassmorphicPanelManager
          scrollProgress={scrollProgress}
          renderHero={renderHero}
          renderAbout={renderAbout}
          renderSkills={renderSkills}
          renderProjects={renderProjects}
          renderContact={renderContact}
        />
      </div>
    </div>
  );
}