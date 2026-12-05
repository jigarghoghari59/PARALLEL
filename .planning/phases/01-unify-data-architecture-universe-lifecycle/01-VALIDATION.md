---
phase: 1
slug: unify-data-architecture-universe-lifecycle
status: verified
nyquist_compliant: true
wave_0_complete: true
created: 2026-11-26
---

# Phase 1 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Node.js built-in test runner (`node --test`) |
| **Config file** | `package.json` |
| **Quick run command** | `node --test tests/data-architecture.test.mjs` |
| **Full suite command** | `node --test tests/data-architecture.test.mjs && npm run build` |
| **Estimated runtime** | ~3 seconds |

---

## Sampling Rate

- **After every task commit:** Run `node --test tests/data-architecture.test.mjs`
- **After every plan wave:** Run `node --test tests/data-architecture.test.mjs && npm run build`
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 5 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 1-01-01 | 01 | 1 | Single Source of Truth / Idempotent Seeding | Data duplication / loss | Idempotent storage initialization | unit | `node --test tests/data-architecture.test.mjs` | ✅ | ✅ green |
| 1-01-02 | 01 | 1 | Dynamic Activity & Stats Derivation | Mock data display | Derived real metrics from universe state | unit | `node --test tests/data-architecture.test.mjs` | ✅ | ✅ green |
| 1-02-01 | 02 | 2 | Dashboard Component & Live Metrics | Broken UI / hardcoded counts | Reads stats and activity from UniverseContext | unit | `npm run build` | ✅ | ✅ green |
| 1-02-02 | 02 | 2 | Compare Page Dynamic Realities | Phantom universe references | Only uses realities present in active universes | unit | `npm run build` | ✅ | ✅ green |
| 1-03-01 | 03 | 3 | CreateUniverse -> Explorer Navigation | State loss after creation | Universe passes to Explorer and persists | unit | `npm run build` | ✅ | ✅ green |
| 1-03-02 | 03 | 3 | TimelineDetails Event Branching | Broken parent-child link | ParentRealityId & parentEventId preserved | unit | `node --test tests/data-architecture.test.mjs` | ✅ | ✅ green |
| 1-04-01 | 04 | 4 | Saved Page CRUD & Speculative Disclaimers | Stale records / Missing disclaimers | Delete/Bookmark syncs with context; disclaimer on all AI pages | unit | `npm run build` | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [x] `tests/data-architecture.test.mjs` — automated test harness for seeding, CRUD, dynamic activity derivation, and parent-child link integrity.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Visual Theme & Dark Aesthetic | Pure black #050505, sage #C8E9A9, purple #9678C9 | Visual perception & styling | Verify across all screens in browser |
| Cosmic Loading Animation | ParallelLoader smoothly cycles cosmic messages | Visual motion review | Observe generation loading states in CreateUniverse and BranchModal |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
