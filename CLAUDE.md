# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Personal portfolio website built with React + TypeScript. The site showcases projects, achievements, certifications, education, and provides a contact form. It features a space-themed animated background using Three.js and React Three Fiber, with a dark/light theme toggle.

## Commands

```bash
npm run dev        # Start development server
npm run build      # Build for production (outputs to ./dist)
npm run preview    # Preview production build locally
npm run deploy     # Build and deploy to GitHub Pages
npm run check      # Run TypeScript type checking
```

## Architecture

- **Frontend**: React 18 with TypeScript, Vite as build tool
- **Routing**: wouter (lightweight routing library)
- **Styling**: Tailwind CSS with custom color tokens in `tailwind.config.ts`
- **UI Components**: Radix UI primitives (shadcn/ui style components in `client/src/components/ui/`)
- **Theme**: next-themes for dark/light mode switching
- **Animation**: Framer Motion for UI transitions, React Three Fiber + drei + postprocessing for the space background effect
- **Data**: Portfolio content is hardcoded in `client/src/data/portfolio-data.ts`

## Path Aliases

Configured in `vite.config.ts`:
- `@` → `client/src`
- `@shared` → `shared/`
- `@assets` → `attached_assets/`

## Key Files

- `client/src/App.tsx` - Main app with router, theme provider, and query client setup
- `client/src/pages/` - Route pages: Portfolio, ProjectDetail, BadgesPage, NotFound
- `client/src/components/` - Page sections: Hero, About, Projects, Skills, Education, Achievements, Contact, etc.
- `client/src/components/SpaceJourneyCanvas.tsx` - 3D space background with particles and nebula effects
- `client/src/data/portfolio-data.ts` - All portfolio content (projects, skills, education, badges, etc.)

## Deployment

Automatic deployment to GitHub Pages via GitHub Actions workflow in `.github/workflows/deploy.yml`. Pushes to main branch trigger a build and deploy to the `gh-pages` branch.

## Notes

- No test framework is configured in this project
- The `server/` directory contains Express setup but is not actively used (static build serves directly)
- EmailJS is configured for the contact form (requires public keys in environment)