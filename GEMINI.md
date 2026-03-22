# GEMINI.md - Project Context & Instructions

## Project Overview
This is a high-end, interactive personal portfolio for **Ravi Teja Bhagavatula**, featuring a unique "Space Journey" 3D experience. The project is a React-based single-page application (SPA) with complex scroll-driven animations and 3D rendering.

- **Primary Technologies**: React 18, TypeScript, Vite, Three.js (@react-three/fiber), Tailwind CSS, Radix UI, Wouter.
- **Key Feature**: A persistent 3D space background that transitions through different celestial stages (Earth, Sun, Betelgeuse, Nebula, Black Hole, Galaxies) as the user scrolls through the 1000vh main page.
- **Architecture**:
    - `client/`: Frontend source code.
    - `server/`: Express backend (boilerplate/future-proofing, currently static deployment via GitHub Pages).
    - `shared/`: Shared TypeScript schemas and types.
    - `client/src/components/space-journey/`: Core logic for the 3D experience.
    - `client/src/data/portfolio-data.ts`: Centralized data store for portfolio content.

## Building and Running

### Development
```bash
# Install dependencies
npm install

# Start development server (Vite + Express)
npm run dev
```

### Production & Deployment
```bash
# Build the project
npm run build

# Type check
npm run check

# Deploy to GitHub Pages
npm run deploy
```

### Environment Variables
The project uses standard Vite environment variables. For contact form functionality, EmailJS keys are required (refer to `client/src/components/ContactForm.tsx`).

## Development Conventions

### 1. Scroll-Driven Animations
The main portfolio page (`client/src/pages/Portfolio.tsx`) is a `1000vh` container. Scroll progress (0 to 1) is tracked in `App.tsx` and passed to the 3D canvas and UI managers.
- **Damping**: Scroll progress is damped (interpolated) for smoothness.
- **Panel Visibility**: `GlassmorphicPanelManager` controls which UI section is visible based on specific scroll thresholds defined in its configuration.

### 2. 3D Experience (Space Journey)
- **Stages**: Defined in `client/src/components/space-journey/config.ts`. Each stage has a `scrollStart` and `scrollEnd`.
- **Renderers**: Each stage has a specific renderer in `client/src/components/space-journey/renderers/`.
- **Shaders**: Custom GLSL shaders are used for celestial bodies (Sun, Earth, etc.) located in `client/src/components/space-journey/shaders/`.

### 3. Data Management
- Do not hardcode content in components. Update `client/src/data/portfolio-data.ts` to change bio, projects, skills, or contact info.
- Project details are handled by `ProjectDetail.tsx` using the `projectId` from the route.

### 4. UI Standards
- **Glassmorphism**: Use the custom components in `client/src/components/ui/glassmorphic-panel.tsx` to maintain the space theme aesthetic.
- **Theming**: The project supports Dark/Light modes via `next-themes`, but the 3D experience is optimized for Dark mode.

### 5. Backend & Database
- While the current deployment is static (GitHub Pages), the project includes a Drizzle ORM and Express setup. 
- `shared/schema.ts` defines the data models.
- `server/storage.ts` contains the storage interface.
- Avoid introducing breaking changes to the `server/` directory as it may be used for future full-stack transitions.
