# AGENTS.md — CodeVerse

> Compact instruction file to help future OpenCode sessions avoid mistakes and ramp up quickly.

## Quickstart

| Command | Description |
|---|---|
| `npm install` | Install dependencies |
| `npm run dev` (or `npm start`) | Start Vite dev server at http://localhost:3000 |
| `npm run build` | Build to `dist/` |
| `npm run preview` | Preview the production build |

## Architecture

### Key directories

- `src/pages/` — 21 route pages (LandingPage, DashboardPage, AchievementsPage, AiMentorPage, etc.)
- `src/components/landing/` — landing page sections (Navigation, FeaturedPaths, CTASection, etc.)
- `src/components/collision/` — GSAP ScrollTrigger + React Three Fiber collision intro
  - `CollisionExperience.jsx` — full-screen Canvas pinned to scroll; drives shader uniforms and DOM overlays
  - `textures.js` — procedural canvas textures; disposes on unmount
  - `shaders.js` — GLSL for particles, clouds, shards, atmosphere, shockwave, stars, ring
  - `CodeBackground.jsx` — background shader component
- `src/context/CodeVerseContext.tsx` — React context with localStorage persistence (`STORAGE_KEY = 'codeverse_os_state_v1'`)
- `src/data/seedData.ts` — initial state: `INITIAL_USER`, `INITIAL_IDE_PROBLEMS`, `INITIAL_ACHIEVEMENTS`, `INITIAL_COURSES`, etc.
- `src/lib/utils.js` — `cn()` helper (clsx + tailwind-merge) and `CODEVERSE_COLORS` palette
- `src/index.css` — Tailwind v4 entry; imports `tailwind.config.js` via `@config`; base/component layers (glass-panel, reduced-motion rules)
- `src/App.tsx` — mounts `CodeVerseProvider`; renders `ViewRouter` based on `activeView`
- `server.js` — Express server serving `dist/` with SPA fallback (all non-file routes → `index.html`)
- `dist/` — **build output; do not edit by hand**

### Data flow

- `CodeVerseContext` persists state to `localStorage` under key `codeverse_os_state_v1`
- `loadState()` merges persisted state with defaults from `seedData`; falls back to defaults if parse fails
- State includes: user profile, IDE problems, code drafts, achievements, projects, courses, catalog courses, learning paths, external courses, mentor messages, goals, threads, parties, voice thread, scratchpad, ledger, notifications, settings
- Navigation driven by `activeView` state; switches between 20+ views (landing, dashboard, practice-center, projects, etc.)
- `pushToast` stores toasts in context state; auto-dismisses after 3600ms; manual dismiss via `dismissToast(id)`
- `runProblemTests` marks all test cases `PASS` and toasts success
- `submitProblemSolution` marks problem solved, updates XP/coins/ledger/achievements, navigates to practice-center

## Conventions

### Styling

- Tailwind CSS v4 through `@tailwindcss/postcss` (configured in `postcss.config.js` and `tailwind.config.js`)
- Keep both `src/index.css` and `tailwind.config.js` in sync when adding theme values
- Custom theme colors: `dark #213843`, `teal #468D8B`, `slate #7483A8`, `warm #F6DAC0`, `amber #FEAF76`, `rust #DA6D58` — prefer tokens over raw hex
- Use `@/...` import alias (set in `vite.config.js`) — maps to `./src`

### Components & code

- Components are React 19 functional style with named exports (pages/sections) or default exports
- Icons from `lucide-react`; mapped in `src/components/Icon.tsx` ICON_MAP
- Animations use `gsap` (with `ScrollTrigger`); 3D uses `@react-three/fiber` + `@react-three/drei` + `three`
- **No React plugin in `vite.config.js`** — relies on `esbuild: { loader: 'tsx' }` and Vite's default JSX handling. Do not assume Fast Refresh works; if JSX transform features are needed, a plugin must be added.
- GSAP ScrollTrigger pin is fully scroll-driven and reversible; its progress drives shader uniforms and DOM overlays
- `prefers-reduce-motion` skips the ScrollTrigger pin and renders the static final state
- `LandingPage.jsx` wraps hero sections as `CollisionExperience` children; hero items use `data-cv-reveal` / `data-cv-delay` (hidden by CSS until the final reveal)
- Navigation is rendered in a fixed wrapper controlled by cinematic progress

### Course Structure — Language-First & Topic-Driven

The course catalog now uses a language-first taxonomy:

- `CatalogCourse.language` — one of: `C`, `C++`, `Java`, `JavaScript`, `TypeScript`, `Go`, `Rust`, `Kotlin`, `Swift`, `HTML`, `CSS`, `SQL`
- `CatalogCourse.topics` — array of `CourseTopic` values (e.g., `'reactivity'`, `'concurrency'`, `'memory-safety'`, `'docker'`, `'graphql'`)
- `CatalogCourse.logo` — lucide-react icon name displayed on course cards
- Language filter tabs in `MainCoursesPage.tsx` replace the old category tabs; selecting a language filters courses by that language and resets topic selection
- Topic tags appear per course card showing the first 3 topics for that language; clicking a topic filter in the sidebar filters courses by that topic
- Course progress tracks `lessonsCompleted`/`lessonsTotal` per language

External courses use a similar topic structure:

- `ExternalCourse.topics` — array of `CourseTopic` values (e.g., `'distributed'`, `'docker'`, `'dsa'`, `'fullstack'`)
- Topic-based filtering in the sidebar alongside status filters
- Topic tags displayed on each course card (first 3 topics)

### Search

- Global search in Layout uses `NAV_GROUPS`, `catalogCourses`, `learningPaths`, `HUB_RESOURCES`, `externalCourses`, `problems`, `challenges`, `projects`, `STORE_ITEMS`
- Search results limited to 8 total, sliced from combined scored lists
- `MainCoursesPage.tsx` search now filters by language and topic in addition to title/description

### Gotchas & caveats

- **No test script and no lint script exist.** `puppeteer-core` is in devDependencies for browser scripting, but no script uses it yet.
- **No ESLint/Prettier config** in the repo — adopt team conventions or add config before committing.
- **`GEMINI_API_KEY`** is required for AI Mentor functionality (see `.env.example`). Configure via the Secrets panel in the AI Studio UI.
- **Express server** in `server.js` serves from `dist/` — ensure `npm run build` runs before `npm start`.
- **Stray scratch files** in the repo root are **not** part of the app: `collision_part1.txt`, `shockwave_test.txt`, `code-verse-dashboard-demo.html`. Do not treat them as source of truth.
- **`dist/`** is a build output and should not be edited by hand.
- **`.agents/types/`** holds type stubs for tool definitions; they are not app code.
- Course `logo` field uses lucide-react icon names; ensure any new icons added to `CatalogCourse.logo` exist in `src/components/Icon.tsx` ICON_MAP or the component will fall back to `Terminal`.

## Tips

- **Vite dev server**: `npm run dev` watches file changes and uses HMR. No React plugin — changes to `.tsx` files refresh via esbuild.
- **Building**: `npm run build` outputs to `dist/`. The Express server serves from `dist/`.
- **Resetting demo data**: In the app, use the `Reset workspace` option (or `localStorage.removeItem('codeverse_os_state_v1')`) to restore initial state.
- **Sidebar**: Starts expanded (`compactSidebarDefault: false` in initial settings). Toggle via the sidebar button or `setSidebarCompact`.
- **Language filter**: In Main Courses, use the language tabs at the top to switch between C, Python, Rust, Go, JavaScript, TypeScript, etc. Topics appear as pill-shaped filters below the language tabs.
- **Topic filter**: After selecting a language, select a topic to see only courses that cover that topic (e.g., select JavaScript + 'hooks' to see React-focused courses).