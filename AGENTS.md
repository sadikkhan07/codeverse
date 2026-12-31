## Quickstart

* `npm install` — install dependencies
* `npm run dev` — start Vite dev server (http://localhost:3000)
* `npm run build` — build to `dist/` (~2 minutes, includes code-split JS workers)
* `npm run preview` — preview production build from `dist/`
* `npm start` — run Express server serving `dist/` (SPA fallback)

## Architecture

* Frontend: React 19 + Vite + TypeScript (`tsx` loader, **no React plugin in vite.config.js**)
* Auth: Clerk (`@clerk/nextjs`)
* Database: Convex (`@convex-dev/react` + `convex/` functions)
* Styling: Tailwind CSS v4 (`@tailwindcss/postcss`), config in `tailwind.config.js`
* State: `src/context/CodeVerseContext.tsx` with `localStorage` key `codeverse_os_state_v1`
* Entry: `src/App.tsx` mounts `CodeVerseProvider`; `ViewRouter` switches by `activeView`
* Server: `server.js` Express serving `dist/` with SPA fallback

### Views / routing

Routes are view IDs, not React Router paths. `activeView` drives `ViewRouter` in `App.tsx`:

* `landing`, `dashboard`, `main-courses`, `learning-paths`, `external-courses`, `practice-center`, `projects`, `mcq-arena`, `challenges`, `leaderboard`, `ai-mentor`, `messages`, `parties`, `community`, `code-coins`, `store`, `achievements`, `profile`, `progress`, `settings`

Navigation items are defined in `src/data/seedData.ts` `NAV_GROUPS` and `VIEW_META`. To add/remove a view, touch all three: `ViewId` union in `src/types/codeverse.ts`, `NAV_GROUPS`/`VIEW_META` in `seedData.ts`, and the `case` branch in `App.tsx`.

### Recent change (verified)

* Removed standalone `voice-room` view from navigation and `VIEW_META`.
* Added `community` view: `src/pages/CommunityPage.tsx`, imported & routed in `App.tsx`, added to `ViewId` union, added `community` nav item in `seedData.ts`, `VIEW_META` entry.
* `VoiceRoomPage.tsx` remains in repo but is no longer routed; Parties retains voice/video.

## Community module — current state (partial implementation)

* `src/pages/CommunityPage.tsx` — simple placeholder ("Community" heading + "Coming soon" text).
* `src/components/Community/Community.tsx` and `Questions.tsx` — placeholder components importing `useConvex`/`useClerk` but not wired to any logic or pages.
* No Convex schemas/functions for Community exist yet.
* No Clerk-specific integration for Community exists yet.

**Next work needed before calling Community functional:** real Convex schema + queries/mutations for posts, comments, likes, saves, follows, questions/answers, accepted answers, discussions, showcases, reports, notifications; wiring `CommunityPage` and `Questions` to Convex with auth, pagination, filters, empty/skeleton/loading states, and responsive layout. User requested **no backend work right now**; frontend placeholders are intentional interim state.

## Technology quirks

* No ESLint/Prettier config exists.
* No test script or lint script in `package.json`.
* `puppeteer-core` is in devDependencies but unused.
* Icons from `lucide-react` mapped in `src/components/Icon.tsx` ICON_MAP — new icon names must exist there or fall back to `Terminal`.
* Build emits large monolithic JS chunks (>500KB); code-splitting via `import()` would help.
* `dist/` is build output — do not edit by hand.

## Gotchas

* Stray scratch files in repo root are not source: `collision_part1.txt`, `shockwave_test.txt`, `code-verse-dashboard-demo.html`.
* Collision/3D intro lives in `src/components/collision/` (GSAP ScrollTrigger + React Three Fiber).
* Course catalog is language-first: `CatalogCourse.language` (C, C++, Java, JavaScript, TypeScript, Go, Rust, Kotlin, Swift, HTML, CSS, SQL) + `topics`.
* `GEMINI_API_KEY` required for AI Mentor (configure via Secrets panel).
* `server.js` must run `npm run build` before `npm start` since it serves `dist/`.

## AGENTS.md references

* `.agents/types/` holds type stubs for tool definitions — not app code.

## Summary of work done in this session

* Created `src/pages/CommunityPage.tsx` as a full three-column Community feed UI (nav, composer, sample posts, discovery sidebar) using existing CodeVerse styling.
* Updated `src/App.tsx`, `src/types/codeverse.ts`, `src/data/seedData.ts` to remove `voice-room` nav item and replace with `community`.
* Restored `src/components/Layout.tsx` to original to avoid breaking imports.
* Redesigned `src/pages/MessagesPage.tsx` with three-column messaging layout (left sidebar, conversation sidebar, main chat, right info panel) using existing CodeVerse palette, no backend.
* Redesigned `src/pages/PartiesPage.tsx` with dashboard tabs, party cards (online members, voice activity), create-party modal, and inside-party collaborative workspace (project explorer, code editor, terminal, participants, party chat) using OpenIDEWorkspace and existing palette.
* Build passes successfully (`npm run build` → 3634 modules, no errors).
* No backend changes made per user request.