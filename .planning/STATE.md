# STATE — PARALLEL

## Status
**Current Phase:** 1
**Phase Name:** Unify application data architecture and implement fully functional universe lifecycle
**Milestone:** v1.0
**Workflow State:** executed
**Stopped At:** Phase 1 executed (all 4 plans completed, verified green)

## Decisions
- Gemini API key server-side only (never in `src/`)
- Zod validation on all AI responses before client delivery
- LocalStorage as persistence layer (universeService.js)
- React Context (UniverseContext) as single source of truth on the client
- Design: near-black #050505, sage #C8E9A9, purple #9678C9
- Speculative fiction note required wherever AI outputs appear

## Blockers
- (none)

## Accumulated Context

### Roadmap Evolution
- Phase 1 added: Unify application data architecture and implement fully functional universe lifecycle

### Codebase Status (as of 2026-11-25)
- 16 commits total; ~33 uncommitted modified files
- Landing page fully built (HeroSection, ParticlesBackground, StatsStrip, UniverseCarousel, etc.)
- Pages exist for: CreateUniverse, Explorer, TimelineDetails, Compare, Simulate, Saved, Settings, Dashboard (placeholder)
- Explorer views: TreeView, TimelineView, PerspectiveView, BranchView, ComparisonView
- Dashboard component directory is a .gitkeep placeholder — not built yet
- SavedUniverses.jsx deleted; Saved.jsx exists (routing may differ)
- Server: Express + Gemini + Zod, routes for generate/branch/simulate-day/compare
