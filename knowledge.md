# CodeVerse — Project Knowledge

## What this is
CodeVerse is a single-page React 19 + Vite app for learning to code. It is a full app, not a mockup: it has 20+ views (landing, dashboard, courses, learning paths, practice center, projects, MCQ arena, challenges, leaderboard, AI mentor, messages, parties, voice room, code coins, store, achievements, profile, progress, settings).

The landing view (`/` visually, `activeView === 'landing'`) is a scroll-driven Three.js + GSAP intro (`src/components/collision/CollisionExperience.jsx`). All other views render inside `Layout` (`src/components/Layout.tsx`) with a sidebar and top bar.

There is no URL router. Navigation is state-based: `activeView` in `CodeVerseContext` selects the page in `App.tsx` (`ViewRouter`).

## Commands
| Command | Purpose |
|---|---|
| `npm install` | Install dependencies |
| `npm run dev` | Vite dev server |
| `npm run build` | Build to `dist/` |
| `npm run preview` | Preview the production build |
| `npm start` | Express server (`server.js`) on port 28443, serves `dist/` and stub `/api/*` routes |

No test script and no lint script exist. `puppeteer-core` is installed for browser scripting, but no script uses it yet.

## Key files and directories
- `src/main.jsx` — entry point (loaded by `index.html`), mounts `src/App.tsx`.
- `src/App.tsx` — mounts `CodeVerseProvider`, renders `ViewRouter` from `activeView`.
- `src/context/CodeVerseContext.tsx` — central state, actions, and `localStorage` persistence (`STORAGE_KEY = 'codeverse_os_state_v1'`). `loadState()` merges persisted state with defaults and falls back if parse fails. Also holds toasts (`pushToast`/`dismissToast`).
- `src/data/seedData.ts` — initial state: user, IDE problems, achievements, courses, projects, etc.
- `src/data/curriculum.ts`, `courseContent.ts`, `learningPaths.ts`, `codePacks*.ts`, `topicQuizzes*.ts`, `courseTopics*.ts` — course, path, code, and quiz content.
- `src/pages/` — one file per view. `LandingPage.tsx` has no Layout; the rest render inside it.
- `src/components/landing/` — landing sections (Navigation, FeaturedPaths, PlatformFeatures, CommunitySection, CTASection, Footer).
- `src/components/collision/` — scroll intro: `CollisionExperience.jsx` (Canvas + ScrollTrigger), `textures.js` (procedural textures), `shaders.js` (GLSL), `CodeBackground.jsx`.
- `src/components/learning-paths/` — path card, detail, and module view.
- `src/components/Layout.tsx` — sidebar, top bar, global search.
- `src/components/Icon.tsx` — `ICON_MAP` for lucide icons; unknown names fall back to `Terminal`.
- `src/components/TechLogo.tsx` — technology logos (uses `devicon`).
- `src/components/OpenIDEWorkspace.tsx` — in-browser editor (Monaco) workspace.
- `src/components/CourseLessonView.tsx`, `Toast.tsx` — lesson view and toast container.
- `src/lib/utils.js` — `cn()` helper (clsx + tailwind-merge) and `CODEVERSE_COLORS`.
- `src/lib/execution.ts` — real code execution client (`runCode`).
- `src/lib/monacoEnvironment.ts` — Monaco worker setup.
- `src/types/codeverse.ts` — shared TypeScript types.
- `server.js` — Express server: stub `/api/*` routes, serves `dist/`, SPA fallback to `dist/index.html`.
- `dist/` — build output. Do not edit by hand.

## Data flow
- State lives in `CodeVerseContext` and persists to `localStorage` under `codeverse_os_state_v1`.
- Code Run/Submit uses `src/lib/execution.ts`. It calls the URL in `VITE_EXECUTION_API_URL` (optional `VITE_EXECUTION_API_KEY`). If the URL is not set, it returns `NOT_CONFIGURED` ("Execution provider not configured") instead of fake success. See `EXECUTION.md`.
- AI Mentor needs `GEMINI_API_KEY` (see `.env.example`).

## Styling and conventions
- Tailwind CSS v4 through `@tailwindcss/postcss`. `src/index.css` imports Tailwind and loads `tailwind.config.js` via `@config`. Keep both in sync when adding theme values.
- Theme colors: `dark #213843`, `teal #468D8B`, `slate #7483A8`, `warm #F6DAC0`, `amber #FEAF76`, `rust #DA6D58`. Prefer tokens over raw hex.
- Import alias `@` → `./src` (set in `vite.config.js`). Prefer `@/...` imports.
- React 19 functional components. Named exports for pages/sections; default exports where already used.
- Icons from `lucide-react` via `ICON_MAP` in `src/components/Icon.tsx`. Course `logo` values must exist in `ICON_MAP`.
- Animations use `gsap` (with `ScrollTrigger`) and `framer-motion`; 3D uses `@react-three/fiber`, `@react-three/drei`, `three`.

## Gotchas
- No React plugin in `vite.config.js`. JSX/TSX is compiled by esbuild (`loader: 'tsx'`). Do not assume Fast Refresh or full JSX transform features.
- Collision intro is fully scroll-driven and reversible. `prefers-reduce-motion` skips the pin and renders the static final state. Landing hero items use `data-cv-reveal` / `data-cv-delay` (hidden by CSS until final reveal).
- Global search in `Layout` searches `NAV_GROUPS`, catalog courses, learning paths, hub resources, external courses, problems, challenges, projects, and store items. Results are limited to 8.
- Course catalog is language-first: `CatalogCourse.language`, `topics`, and `logo`. Course progress tracks `lessonsCompleted`/`lessonsTotal` per language. External courses use a `topics` array and topic filters.
- `server.js` serves from `dist/`. Run `npm run build` before `npm start`.
- Reset demo data with the in-app "Reset workspace" option or by removing `codeverse_os_state_v1` from `localStorage`.
