# Phase 1 — Context
**Phase:** 1 — Unify application data architecture and implement fully functional universe lifecycle
**Date:** 2026-11-26
**Status:** ready-for-planning

---

<domain>
Wire every page into one real data flow — same universes, same IDs, same state everywhere. Fix what is broken, replace hardcoded data with real records, make the full Create→Explore→Timeline→Branch→Compare→Simulate→Save journey work end-to-end. This is NOT a rebuild. Inspect and fix. Preserve the visual identity.
</domain>

---

<decisions>

## Persistence Layer
- **Keep LocalStorage** as the sole persistence layer. No database migration in Phase 1.
- Every page reads from `useUniverse()` context (which reads from `universeService.js`) — never from local component state or hardcoded arrays.
- `universeService.js` is the single source of truth. Its `SAMPLE_UNIVERSES` array (2 seeds with stable IDs) is the only authoritative demo data.

## Demo Universe Seeding
- **Exactly two demo universes** seeded at first-visit only (guard: `INITIALIZED_KEY = "parallel.initialized_v5"` already in place).
- Seeding is idempotent: restart does NOT generate duplicates — existing guard already implemented.
- **Leave existing user data untouched.** Seed only runs when `localStorage["parallel.universes"]` is null (completely absent).
- Do NOT add a silent auto-migration for users with existing data.
- Settings can expose a voluntary "Reset to demo universes" option but never auto-migrate.

## Hardcoded / Mock Data to Remove
- `Compare.jsx` → `DEFAULT_PRESETS` array contains 3 presets, 2 of which reference fake universe IDs (`uni-auto-path-03`, `uni-tech-ent-04`) that don't exist in the data layer. Remove presets 2 and 3. Rebuild the presets list dynamically from `useUniverse().universes` — only show universes that actually exist.
- `Dashboard.jsx` → Stats (`12+`, `48+`, `120+`) hardcoded regardless of real data. Replace with real values from `useUniverse().stats`. Use `stats.totalUniverses`, `stats.totalTimelines`, `stats.totalDecisions`. Show illustrative minimums only as a floor (never as a ceiling).
- `Dashboard.jsx` → Activity feed ("Explored a new branch 2h ago" etc.) is static. Replace with real activity derived from universe `createdAt` timestamps and `reality.simulations` / branch events, ordered newest-first, capped at 3 entries.
- Search the entire codebase for other hardcoded universe IDs and fake data arrays. Remove all of them from production flows.

## Compare Page Behavior
- Remove fake presets 2 and 3. Only show universes/realities that actually exist in context state.
- Build the preset/suggestion list dynamically from `useUniverse().universes`.
- If fewer than 2 realities exist in the selected universe, show an `EmptyState` prompting the user to generate a branch first.
- When the user changes the selected universe or realities, fetch fresh comparison data from the API.
- Cache comparison results in the universe object (`universe.comparisons[key]`) via `universeService.saveComparison()` — already implemented, use it.

## Dashboard Stats and Activity
- Stats come from real data only: `useUniverse().stats`.
- Activity feed shows last 3 events derived from actual universe data: universe creations (by `createdAt`), new branches (by `reality.parentEventId !== null`), simulations (by `reality.simulations.length > 0`).
- Each activity entry shows: dot icon + action label + relative timestamp (e.g., "2 hours ago" via `Intl.RelativeTimeFormat`).
- Fallback when no universes exist yet: replace activity feed with empty state card.

## Universe Creation Flow
- CreateUniverse already calls the real API and saves to context. Confirm:
  - Navigation after success: `navigate(/explore/${universe.id}, { state: { universe } })` — already correct.
  - On API failure: show `ErrorState` with retry. Never show hardcoded success.
  - Loading: use existing `ParallelLoader` with cosmic messages.
  - Idempotency: if user navigates back and retries, the existing `save()` path generates a new ID — acceptable.

## Explorer Page
- Already reads from `useUniverse()`. Falls back to `universes[0]` when no `:universeId` param — keep this behavior.
- Confirm all 5 view modes (perspective, tree, timeline, branch, comparison) render real universe data, not hardcoded node arrays.
- Detail panel "Explore This Reality" navigates to `/universe/${universeId}/reality/${realityId}` — verify this works.

## Timeline Details
- Read universe by `universeId` param from `useUniverse()`. Read reality by `realityId` from `universe.realities`.
- Display events from `reality.events[]`, sorted by `event.order` or `event.year` ascending.
- Branch-from-event: opens `BranchModal`. On submit: calls `POST /api/universe/branch`, saves result via `useUniverse().addReality()`, updates context, closes modal, shows toast.
- Error in branch generation: show `ErrorState` inside the modal with a retry button.

## Saved Page
- `Saved.jsx` exists, `SavedUniverses.jsx` was deleted, `App.jsx` already routes to `Saved.jsx` for `/saved` and `/archive` — no routing change needed.
- Verify all 4 operations work: explore (navigate), bookmark (toggle), delete (remove with confirmation modal), search/filter (client-side filter on context state).
- Keep changes synchronized: all operations go through `useUniverse()` which calls `sync()`.

## Settings Page
- Make existing functional settings actually persist (via `settingsService.js`).
- Remove/hide any non-functional controls.
- "Reset to demo universes" is acceptable to add here (calls `universeService.resetToSample()`).
- Do not redesign or add new settings that are not already in the page.

## Navigation and Routing
- All routes in `App.jsx` are correct. Do not change routing structure.
- Deep links must load correct records: each page reads from context using URL params.
- Refresh must not break state: `UniverseProvider` re-reads from LocalStorage on mount — already implemented.
- 404/not-found for invalid IDs: each page must show `NotFound`-style error state when `universe` or `reality` is `null` after context lookup.

## Error Handling Standard
- API errors → show `ErrorState` component with friendly message + retry button. Never swallow silently.
- Missing record (universe/reality not found by ID) → show inline error state ("This universe could not be found") with a "Back to Dashboard" button.
- LocalStorage full/blocked → `universeService` already handles this via `notifyError()`. Context surfaces the toast.
- Network failures → `apiClient.js` already maps error codes to friendly messages. Use them.

## Loading States
- Use `ParallelLoader` for full-page or full-section AI generation (CreateUniverse, Branch, Simulate, Compare).
- Use `Spinner` for inline button loading states.
- Never show a blank page while data loads. Use skeleton placeholders if needed.

## Speculative Fiction Note
- **Mandatory** on every page that shows AI-generated output: Explorer detail panel, Timeline events, Compare results, Simulate entries.
- Exact copy: "All universes, timelines, and outcomes are AI-generated speculative fiction and do not guarantee future predictions."
- Style: 11px, `text-muted/70`, centered, bottom of content area.

## Visual Identity — Do Not Change
- Near-black `#050505`, sage `#C8E9A9`, purple `#9678C9` (alternate-reality badges only).
- All new components must use existing CSS custom properties from `tokens.css`.
- No new dependencies. `lucide-react`, `recharts`, `framer-motion`, `@xyflow/react` already installed.
- Match existing component API: `Button`, `Card`, `Badge`, `Modal`, `EmptyState`, `ErrorState`, `ParallelLoader`, `Toast`, `Spinner`.

## What is NOT in Phase 1 scope
- Auth, cloud sync, sharing links, PDF export, 3D multiverse, collaboration.
- Moving to a real database (backend DB migration is a future phase).
- Redesigning any existing page or visual pattern.
- Adding new features beyond those described in `docs/FEATURES.md`.

</decisions>

---

<canonical_refs>
- `docs/FEATURES.md` — page list, feature detail, out-of-scope items (authoritative scope boundary)
- `docs/ARCHITECTURE.md` — data model, API endpoints, folder structure
- `docs/AI_INTEGRATION.md` — Gemini prompt rules, output shapes, reliability pipeline
- `docs/DESIGN_SYSTEM.md` — visual rules, color palette, typography
- `src/tokens.css` — full CSS custom property set (spacing, color, typography, easing, z-index)
- `src/services/universeService.js` — single source of truth for data; `SAMPLE_UNIVERSES` is the seed
- `src/context/UniverseContext.jsx` — shared state management; all pages must use `useUniverse()`
- `src/services/apiClient.js` — API layer, error mapping, all API calls go through `api.*`
- `src/App.jsx` — route definitions (do not change)
- `AGENTS.md` — hard rules (API key server-side only, Zod validation, speculative fiction note, every button must work)
- `.planning/ROADMAP.md` — phase scope boundary
- `.planning/STATE.md` — decisions and codebase status snapshot
- `.planning/phases/01-unify-data-architecture-universe-lifecycle/01-UI-SPEC.md` — full visual contract for all Phase 1 pages
</canonical_refs>

---

<code_context>
## Reusable Assets

### Services (use as-is)
- `src/services/universeService.js` — full CRUD: `getAll()`, `getById()`, `save()`, `update()`, `remove()`, `addReality()`, `toggleBookmark()`, `saveComparison()`, `addSimulation()`, `resetToSample()`. Do NOT duplicate this logic.
- `src/services/apiClient.js` — `api.generateUniverse()`, `api.branchReality()`, `api.simulateDay()`, `api.compareRealities()`. All error codes mapped.
- `src/services/settingsService.js` — user profile and settings persistence.

### Context (use as-is)
- `src/context/UniverseContext.jsx` — `useUniverse()` returns: `{ universes, create, update, addReality, remove, toggleBookmark, getComparison, saveComparison, addSimulation, stats, refresh, showToast }`. All pages must import this. Do NOT use local state for universe data.

### Components (extend, do not rebuild)
- `src/components/common/Button.jsx` — 6 variants: `primary`, `secondary`, `glass`, `ghost`, `danger`, `purple`
- `src/components/common/Card.jsx` — `hover`, `glow` props
- `src/components/common/Modal.jsx` — `maxWidth` prop
- `src/components/common/EmptyState.jsx` — `icon`, `heading`, `body`, `cta` props
- `src/components/common/ErrorState.jsx` — `message`, `onRetry` props
- `src/components/common/ParallelLoader.jsx` — full-page loader with cosmic messages
- `src/components/common/Toast.jsx` — managed by `UniverseContext`
- `src/components/timeline/BranchModal.jsx` — extend this, do not rebuild

### Existing Pages (fix, do not rebuild)
- `src/pages/CreateUniverse.jsx` — 604 lines, mostly correct. Fix: ensure post-creation navigation passes universe ID.
- `src/pages/Explorer.jsx` — reads from context. Fix: verify all 5 view modes use real data.
- `src/pages/Dashboard.jsx` — fix hardcoded stats and static activity feed only.
- `src/pages/Compare.jsx` — fix: remove fake presets, build dynamically from context.
- `src/pages/Simulate.jsx` — verify: reads reality from context via URL params.
- `src/pages/Saved.jsx` — verify: all 4 ops (explore, bookmark, delete, search) work.
- `src/pages/TimelineDetails.jsx` — fix: ensure events display, branch modal works.

### Key Patterns
- Stats: `const { stats } = useUniverse()` → `stats.totalUniverses`, `stats.totalTimelines`, `stats.totalDecisions`
- Comparison caching key: `[...realityIds].sort().join(":")` → stored in `universe.comparisons[key]`
- Activity derived: filter `universes` by `createdAt` desc, check `realities` for `parentEventId !== null` (branch), check `reality.simulations.length > 0` (simulation)
- Relative time: use `Intl.RelativeTimeFormat('en', { numeric: 'auto' })` — no new dependency
- Speculative fiction note: `<p className="text-[11px] text-muted/70 text-center mt-6">All universes, timelines, and outcomes are AI-generated speculative fiction and do not guarantee future predictions.</p>`
</code_context>

---

<deferred>
- Real database migration (PostgreSQL/SQLite) — future phase
- Auth and user accounts — explicitly out of scope (AGENTS.md / FEATURES.md)
- Cloud sync, sharing links — out of scope
- 3D multiverse visualization — out of scope
- PDF export — out of scope
- Settings: advanced preferences beyond name/theme — not in scope for Phase 1
</deferred>
