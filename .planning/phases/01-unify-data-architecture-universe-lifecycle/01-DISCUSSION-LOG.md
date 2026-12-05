# Phase 1 — Discussion Log
**Phase:** 1 — Unify application data architecture and implement fully functional universe lifecycle
**Date:** 2026-11-26
**Mode:** default (interactive)

---

## Summary

User provided a comprehensive 14-section PRD covering the entire implementation. The codebase was scouted in full before questioning. 4 targeted implementation decisions were confirmed interactively. All 4 were the recommended options.

---

## Decisions Made

### 1. Compare Page Presets
**Question:** Compare.jsx has 3 hardcoded presets; 2 reference fake universe IDs. How should presets work?
**Options presented:**
- (Recommended) Remove fake presets 2 & 3 — only show universes that actually exist in state, dynamically built from real data
- Keep preset-style UI but generate presets from the 2 real seed universes only
- Remove presets entirely — Compare always starts with an empty selector the user fills

**Selected:** Remove fake presets 2 & 3 — only show universes that actually exist in state, dynamically built from real data

---

### 2. Dashboard Stats and Activity Feed
**Question:** Dashboard hardcodes 12+/48+/120+ stats and static activity feed. What should activity feed show?
**Options presented:**
- (Recommended) Real data only — stats from context.stats, activity feed shows last 3 universe creations/branches by timestamp
- Real stats + remove activity feed entirely (replace with something always accurate)
- Keep cosmetic inflated numbers as aspirational — only fix universe list cards to be real

**Selected:** Real data only — stats from context.stats, activity feed shows last 3 universe creations/branches by timestamp

---

### 3. Existing User Data Migration
**Question:** What about existing users who already have LocalStorage data from previous sessions?
**Options presented:**
- (Recommended) Leave existing user data untouched — seed only runs when localStorage has no universes at all
- Add a migration: if user has data but it contains the old fake preset IDs, clean those up silently
- Add a Settings option to 'Reset to demo universes' but never auto-migrate

**Selected:** Leave existing user data untouched — seed only runs when localStorage has no universes at all

---

### 4. Persistence Layer
**Question:** Keep LocalStorage or move to a real backend database?
**Options presented:**
- Keep LocalStorage — it already works, is idempotent, and matches AGENTS.md rule 10
- (Recommended) Keep LocalStorage for now — but make sure every page reads from it correctly, no in-memory arrays
- Move to a real backend DB (PostgreSQL/SQLite via Express server) — larger architectural change

**Selected:** Keep LocalStorage for now — but make sure every page reads from it correctly, no in-memory arrays

---

## Deferred Ideas

- Real database migration (PostgreSQL/SQLite) — deferred to future phase
- Auth and user accounts — explicitly out of scope (AGENTS.md / FEATURES.md)
- Cloud sync and sharing links — out of scope
- 3D multiverse visualization — out of scope
- PDF export — out of scope

---

## Agent Discretion Items

- Activity feed derivation algorithm: use `createdAt` for universe creation events, check `reality.parentEventId !== null` for branch events, check `reality.simulations.length > 0` for simulation events, ordered newest-first, capped at 3 entries, relative timestamps via `Intl.RelativeTimeFormat`.
- Stat number floor: display actual values when above illustrative minimum (2+/4+/2+). Never hardcode 12+/48+/120+ again.
- LocalStorage idempotency: `INITIALIZED_KEY = "parallel.initialized_v5"` guard already in place. Do not change the guard key.
