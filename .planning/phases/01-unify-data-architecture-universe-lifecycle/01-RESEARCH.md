# Phase 1: Unify application data architecture and implement fully functional universe lifecycle - Research

**Researched:** 2026-11-26
**Domain:** React client-side state management, LocalStorage synchronization, and Express/Gemini API integration
**Confidence:** HIGH

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- **Keep LocalStorage** as the sole persistence layer in Phase 1. No backend database migration in Phase 1.
- Every page reads and writes through `useUniverse()` from `UniverseContext.jsx` (which wraps `universeService.js`). No component should keep detached mock data arrays or duplicate storage keys.
- **Exactly two demo universes** seeded at first-visit only (`SAMPLE_UNIVERSES` in `universeService.js` guarded by `INITIALIZED_KEY = "parallel.initialized_v5"`). Idempotent seeding: restarting the app never duplicates demo seeds.
- **Leave existing user data untouched**: seed only executes when `localStorage.getItem("parallel.universes") === null`.
- **Remove all fake presets and hardcoded data**:
  - In `Compare.jsx`, remove fake presets referencing `uni-auto-path-03` and `uni-tech-ent-04`. Build the comparison preset/selection list dynamically from existing universes in `UniverseContext`.
  - In `Dashboard.jsx`, replace hardcoded stats (`12+`, `48+`, `120+`) with actual values computed in `UniverseContext` (`stats.totalUniverses`, `stats.totalTimelines`, `stats.totalDecisions`).
  - In `Dashboard.jsx`, replace static activity feed with actual recent events derived from universe timestamps and actions (`createdAt`, branches, simulations).
- **Navigation & Continuity**:
  - CreateUniverse -> Explorer (`navigate(/explore/${universe.id})`).
  - Explorer -> Timeline (`navigate(/universe/${universeId}/reality/${realityId})`).
  - Timeline -> BranchModal -> calls `POST /api/universe/branch` -> updates universe via `addReality()` -> updates context -> closes modal -> shows toast.
  - Explorer detail panel -> "Explore This Reality" -> navigates to timeline.
  - Saved -> all 4 actions work (Explore, Bookmark, Delete with confirmation modal, Search/filter).
- **Speculative Fiction Note**: Mandatory on every AI-rendered screen (Explorer, Timeline, Compare, Simulate). Exact text: *"All universes, timelines, and outcomes are AI-generated speculative fiction and do not guarantee future predictions."*
- **Design system preservation**: Near-black (`#050505`), sage accent (`#C8E9A9`), purple (`#9678C9` for alternative reality badges only). Every button must work with error/empty/loading states.

### the agent's Discretion
- Implementation of dynamic activity feed derivation algorithm (sorting universe `createdAt`, reality branch dates, simulation logs, capped at 3 entries).
- Error boundaries and inline not-found states for invalid universe/reality IDs.
- Structure of unit tests using Node.js built-in test runner (`node --test`).

### Deferred Ideas (OUT OF SCOPE)
- Real database migration (PostgreSQL/SQLite via server)
- User authentication and cloud accounts
- Cloud sync, sharing links, PDF export, 3D multiverse rendering
</user_constraints>

<architectural_responsibility_map>
## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Universe Persistence (CRUD) | Browser (LocalStorage) | Frontend State (`universeService.js`) | Single source of truth across browser refreshes |
| Shared Application State | Frontend React Context | `UniverseContext.jsx` | Subscribes components to storage changes, triggers re-renders on mutations |
| Universe AI Generation | API/Backend (`server/index.js`) | Gemini 2.5 Flash / Zod | Keeps Gemini API key server-side only; validates AI JSON before client receipt |
| Branch Generation | API/Backend | Gemini / Zod | Parent-child relationship validation and chronological continuation |
| Real-time Comparison Computation | API/Backend | `server/routes/universeRoutes.js` | Evaluates multi-reality scoring; cached client-side in universe record |
| Day Simulation Computation | API/Backend | `server/routes/universeRoutes.js` | Generates chronological day log; cached in reality record |
| Dashboard Metrics & Feed | Browser/Client | `UniverseContext` stats memo | Zero-latency dynamic calculations without server round-trip |
</architectural_responsibility_map>

<research_summary>
## Summary

Phase 1 focuses on eliminating architectural fragmentation in PARALLEL. Currently, the application has complete visual components and pages, but individual pages (notably `Compare.jsx` and `Dashboard.jsx`) contain hardcoded mock constants (such as fake universe IDs `uni-auto-path-03` and static strings `"12+"`). Furthermore, state updates between pages are inconsistently wired, causing user actions on one page to not be reflected everywhere.

The solution is to standardize on `UniverseContext` as the reactive facade over `universeService.js`. When any page calls `create()`, `addReality()`, `remove()`, `toggleBookmark()`, `saveComparison()`, or `addSimulation()`, `universeService` writes atomically to LocalStorage and triggers `sync()`, which updates the context state and notifies all subscriber components simultaneously.

By replacing hardcoded presets in `Compare.jsx` with dynamic universe selectors, deriving `Dashboard.jsx` stats and activities directly from the active universe collection, and wiring `TimelineDetails.jsx` and `BranchModal.jsx` to the actual `addReality()` pipeline, the entire product achieves seamless end-to-end data integrity.
</research_summary>

<standard_stack>
## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| React | ^19.2.8 | UI component framework | Already in project |
| React Router DOM | ^7.18.5 | Client routing and navigation | Handles deep links (`/explore/:universeId`, `/universe/:universeId/reality/:realityId`) |
| LocalStorage | Web API | Client persistence layer | Fast, synchronous, persists across refreshes without external database setup |
| Recharts | ^3.10.1 | Data visualization | Used on Compare page for comparative radar/bar metrics |
| Lucide React | ^1.69.0 | Icon library | Used across all cards, navigation, and modal actions |
| Zod | ^4.6.7 (server) | Schema validation | Validates all Gemini responses before returning to client |
| Node.js Test Runner | Built-in (v24) | Automated unit/integration tests | Zero dependency, fast execution via `node --test` |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| Framer Motion | ^14.9.1 | UI transitions & modal animations | Page and modal enter/exit transitions |
| GSAP | ^3.15.1 | Kinetic typography & laser effects | Dashboard hero animations |
</standard_stack>

<architecture_patterns>
## Architecture Patterns

### Reactive State & Storage Synchronization
```
Page Action (e.g. CreateUniverse / BranchModal / Saved delete)
   │
   ▼
UniverseContext Action (create / addReality / remove / saveComparison)
   │
   ▼
universeService method (save / addReality / remove / saveComparison)
   │
   ├─► Atomic JSON write to localStorage["parallel.universes"]
   │
   ▼
UniverseContext.sync()
   │
   ├─► setUniverses(universeService.getAll())
   ├─► stats recalculation (totalUniverses, totalTimelines, totalDecisions)
   │
   ▼
Re-render across all mounted components:
   ├─► Dashboard (stats, quick access cards, activity feed)
   ├─► Explorer (universe picker, react-flow graph nodes)
   ├─► Compare (dynamic reality selectors, comparison radar)
   └─► Saved (grid, bookmark counts, search results)
```

### Dynamic Activity Feed Derivation Pattern
Instead of hardcoding a static activity array, compute recent activities from the stored universes:
```javascript
export function deriveRecentActivities(universes) {
  const activities = [];

  universes.forEach((u) => {
    // 1. Universe creation
    activities.push({
      id: `act-create-${u.id}`,
      type: "create",
      title: `Created universe: "${u.originalDecision}"`,
      timestamp: u.createdAt || Date.now(),
      universeId: u.id,
    });

    // 2. Child branch creation
    (u.realities || []).forEach((r) => {
      if (r.parentRealityId && r.parentEventId) {
        activities.push({
          id: `act-branch-${r.id}`,
          type: "branch",
          title: `Branched reality: "${r.name}"`,
          timestamp: r.createdAt || u.createdAt || Date.now(),
          universeId: u.id,
          realityId: r.id,
        });
      }

      // 3. Life simulations
      (r.simulations || []).forEach((s) => {
        activities.push({
          id: `act-sim-${s.id}`,
          type: "simulate",
          title: `Simulated a day in "${r.name}"`,
          timestamp: s.generatedAt || Date.now(),
          universeId: u.id,
          realityId: r.id,
        });
      });
    });
  });

  return activities
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, 3);
}
```

### Relative Time Formatting (No Dependencies)
```javascript
export function formatRelativeTime(timestamp) {
  const diffInSeconds = Math.floor((Date.now() - timestamp) / 1000);
  if (diffInSeconds < 60) return "Just now";
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours}h ago`;
  const diffInDays = Math.floor(diffInHours / 24);
  return `${diffInDays}d ago`;
}
```
</architecture_patterns>

<dont_hand_roll>
## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| LocalStorage serialization & backup | Ad-hoc window.localStorage in pages | `universeService.js` | Contains corruption handling, backup key fallback, error notification |
| ID generation | Incremental integers or Math.random() alone | `u-${Date.now()}-${Math.random().toString(36).substr(2, 5)}` | Prevents ID collision when creating universes/realities in quick succession |
| Relative time calculations | Moment.js / Day.js | Simple 10-line helper or `Intl.RelativeTimeFormat` | Zero external bundle bloat |
| Comparison matrix caching | Component state | `universe.comparisons[key]` | Avoids duplicate expensive Gemini API calls on repeated reality comparisons |
</dont_hand_roll>

<common_pitfalls>
## Common Pitfalls

### Pitfall 1: URL Parameter and State Desynchronization
**What goes wrong:** Visiting `/explore/non-existent-id` crashes the React Flow view or renders an empty canvas without feedback.
**How to avoid:** Validate `universeId` against `useUniverse().universes`. If not found, either fall back gracefully to `universes[0]` with an informative notification or render `ErrorState` with "Universe not found — Back to Dashboard".

### Pitfall 2: Compare Page Presets Pointing to Phantom Realities
**What goes wrong:** User clicks a preset button on `/compare`, triggering an API call with IDs that do not exist in the user's LocalStorage.
**How to avoid:** Discard all hardcoded preset constants (`uni-auto-path-03`, `uni-tech-ent-04`). Generate comparison candidate options dynamically from real realities present in `universes`.

### Pitfall 3: Broken Parent-Child Links in Branching
**What goes wrong:** When user branches from an event in `TimelineDetails`, the new reality is missing `parentRealityId` or `parentEventId`, breaking tree rendering.
**How to avoid:** Ensure `BranchModal` passes the exact `parentRealityId` and `parentEventId` to the backend/service and updates the universe structure via `addReality()`.

### Pitfall 4: Missing Speculative Fiction Notice
**What goes wrong:** AI outputs presented as predictions, violating AGENTS.md rule 4.
**How to avoid:** Add the standardized speculative fiction disclaimer component to the bottom of `Explorer`, `TimelineDetails`, `Compare`, and `Simulate`.
</common_pitfalls>

<validation_architecture>
## Validation Architecture

### Automated Verification via Node.js Test Runner
We will add a dedicated suite in `tests/data-architecture.test.mjs` executable via:
```bash
node --test tests/data-architecture.test.mjs
```
The test suite validates:
1. **Idempotent Seeding**: Calling `universeService.getAll()` seeds exactly 2 universes on empty storage and never duplicates them on subsequent calls.
2. **Persistence Integrity**: CRUD operations (`save`, `update`, `remove`, `addReality`, `saveComparison`, `addSimulation`) mutate state and persist correctly to storage.
3. **Parent-Child Link Preservation**: Branching assigns correct `parentRealityId` and `parentEventId`.
4. **Dynamic Activity Derivation**: Correctly derives recent activities ordered by descending timestamp.
5. **No Phantom Presets**: Verify that presets generated for the comparison engine only reference valid IDs from existing universes.
6. **Build Verification**: `npm run build` succeeds with zero errors.
</validation_architecture>
