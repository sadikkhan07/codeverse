# CodeVerse — Project Knowledge

## What this is
A React + Vite single-page site called **CodeVerse**. It has two routes:
- `/` — `src/pages/LandingPage.jsx`: a scroll-driven landing page that uses a Three.js / GSAP "two Earths collide and reveal the CodeVerse planet" intro (`src/components/collision/CollisionExperience.jsx`) plus landing sections in `src/components/landing/`.
- `/dashboard` — `src/pages/DashboardPage.jsx`: dashboard UI mockup with `src/components/dashboard/Sidebar.jsx`. Uses hard-coded sample user data; comments say Convex/Clerk integration is planned but not present.
- Any other path redirects to `/` (`src/App.jsx`).

Entry point is `main.jsx` at the repo root (loaded by `index.html`), which mounts `src/App.jsx`.

## Commands
- Install: `npm install`
- Dev server: `npm run dev` (alias `npm start`) — Vite
- Build: `npm run build` (outputs to `dist/`)
- Preview build: `npm run preview`
- No test script and no lint script exist. `puppeteer-core` is in devDependencies for browser scripting, but no script uses it yet.

## Architecture
- `src/pages/` — route pages.
- `src/components/landing/` — landing page sections (Navigation, FeaturedPaths, PlatformFeatures, CommunitySection, CTASection, Footer).
- `src/components/collision/` — the GSAP ScrollTrigger + React Three Fiber collision intro.
  - `CollisionExperience.jsx` is the file imported by `LandingPage.jsx`. It pins a full-screen Canvas for the scroll-driven sequence (two Earths → collision flash/shockwave → GPU particles → viewport obstruction → clear → new world → hero/nav reveal).
  - `textures.js` generates procedural canvas textures (Earth albedo/bump/roughness/clouds, new world maps, nebula, glow) and disposes them on unmount.
  - `shaders.js` holds GLSL for particles, cloud billboards, shards, atmosphere, shockwave, stars and the new-world ring.
  - `_original.jsx`, `_fixed.jsx`, `_working.jsx` are older full backup copies (not imported).
- `src/components/threed/` — reusable Three.js pieces (CodeVerseStructure, InteractiveObject, OrbitalRings, ParticleSystem). Not currently imported by pages — check before assuming they are used.
- `src/components/dashboard/` — dashboard sidebar.
- `src/lib/utils.js` — `cn()` helper (clsx + tailwind-merge) and `CODEVERSE_COLORS` palette.
- `src/index.css` — Tailwind v4 entry, imports `../tailwind.config.js` via `@config`, and has base/component layers (glass-panel, reduced-motion rules).

## Styling and conventions
- Tailwind CSS v4 through `@tailwindcss/postcss` (configured in `postcss.config.js` and `tailwind.config.js`).
- Custom theme colors: `dark #213843`, `teal #468D8B`, `slate #7483A8`, `warm #F6DAC0`, `amber #FEAF76`, `rust #DA6D58`. Use these tokens instead of raw hex when possible.
- Import alias `@` → `./src` (set in `vite.config.js`). Prefer `@/...` imports, matching existing files.
- Components use JSX with named exports for pages/sections (`export function X` / `export default` as appropriate) and functional React 19 style.
- Icons come from `lucide-react`; animations use `gsap` (with `ScrollTrigger`); 3D uses `@react-three/fiber` + `@react-three/drei` + `three`.

## Gotchas
- `vite.config.js` has **no React plugin** (`@vitejs/plugin-react` is not installed). It relies on `esbuild: { loader: 'jsx' }` and Vite's default JSX handling. Automatic JSX runtime works through Vite's esbuild config; if Fast Refresh or full JSX transform features are needed, a plugin would have to be added. Do not assume Fast Refresh works.
- The collision sequence is fully scroll-driven (`ScrollTrigger` pin + scrub) and reversible. Its progress drives shader uniforms and DOM overlays; `prefers-reduced-motion` skips the pin and renders the static final state.
- `LandingPage.jsx` wraps the existing hero `<Section>` as `CollisionExperience` children; hero items use `data-cv-reveal` / `data-cv-delay` (hidden by CSS until the final reveal) and `Navigation` is rendered in a fixed wrapper controlled by the cinematic progress.
- Stray scratch files in the repo root are not part of the app: `collision_part1.txt`, `shockwave_test.txt`, `code-verse-dashboard-demo.html`. Do not treat them as source of truth.
- The collision intro uses `gsap.registerPlugin(ScrollTrigger)` at module load; scroll-driven phases are documented in the header comment of `CollisionExperience.jsx`.
- `src/index.css` imports Tailwind v4 and also loads `tailwind.config.js` with `@config`; keep both in sync when adding theme values.
- `dist/` is a build output and should not be edited by hand.
- `.agents/types/` holds type stubs for tool definitions; they are not app code.
