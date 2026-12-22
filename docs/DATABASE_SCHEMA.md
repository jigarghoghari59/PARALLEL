# DATABASE SCHEMA & MIGRATION STRATEGY

> Source of truth for PARALLEL's Supabase (PostgreSQL) database introduced in Phase 2.
> Aligned with [ARCHITECTURE.md](ARCHITECTURE.md), `BackEnd/controllers/universeController.js`, `BackEnd/schemas/index.js`, and `FrontEnd/src/services/universeService.js`.

---

## 1. Entity–Relationship Diagram

```mermaid
erDiagram
    profiles ||--o{ universes : "owns"
    profiles ||--o{ simulations : "owns"
    profiles ||--o{ comparisons : "creates"
    profiles ||--o{ saved_universes : "bookmarks"
    profiles ||--o{ usage_events : "triggers"

    universes ||--o{ realities : "contains"
    universes ||--o{ comparisons : "scopes"
    universes ||--o{ saved_universes : "is bookmarked in"
    universes ||--o{ usage_events : "optional context"

    realities ||--o{ timeline_events : "has"
    realities ||--o{ simulations : "has"
    realities ||--o{ realities : "branches into (parent_reality_id)"
    timeline_events ||--o{ realities : "branch point (parent_event_id)"

    profiles {
        uuid id PK "mirrors auth.users.id"
        text display_name
        text avatar_url
        jsonb preferences "replaces parallel.settings"
        timestamptz created_at
        timestamptz updated_at
    }

    universes {
        text id PK "uni-<8-char>"
        uuid user_id FK "-> profiles.id"
        text client_source_id "planned for idempotent import"
        text title
        text original_decision
        text path_text
        text category "Career | Education | Relationships | Location | Lifestyle | Personal"
        text status "original | alternative"
        text badge_color "sage | purple"
        int duration_years "1..50"
        text image
        timestamptz created_at
        timestamptz updated_at
    }

    realities {
        text id PK "real-<8-char>"
        text universe_id FK "-> universes.id"
        text parent_reality_id FK "nullable -> realities.id"
        text parent_event_id FK "nullable -> timeline_events.id"
        text name
        text type "original | alternative"
        text summary
        text career
        text industry
        text location
        text_arr skills
        text_arr opportunities
        text_arr challenges
        text outcome
        text image
        timestamptz created_at
    }

    timeline_events {
        text id PK "evt-<8-char>"
        text reality_id FK "-> realities.id"
        int sort_order "maps to order"
        int year "1900..2200"
        int age "nullable 0..130"
        text title
        text description
        text category
        text_arr skills
        text_arr opportunities
        text_arr challenges
        text consequences
        timestamptz created_at
    }

    simulations {
        text id PK "sim-<8-char>"
        uuid user_id FK "-> profiles.id"
        text reality_id FK "-> realities.id"
        text day_label
        jsonb overview "career, location, lifestyle, happiness, quote?, highlights[]"
        jsonb entries "timed daily entries[]"
        timestamptz generated_at
    }

    comparisons {
        text id PK "cmp-<8-char>"
        text universe_id FK "-> universes.id"
        uuid user_id FK "-> profiles.id"
        text pair_key "server-derived sorted reality_ids joined by ':'"
        text_arr reality_ids "2..3 reality IDs"
        jsonb realities_data "scores + summaries"
        text_arr takeaways
        text final_summary
        text quick_insights
        text disclaimer
        timestamptz cached_at
    }

    saved_universes {
        uuid user_id PK_FK "-> profiles.id"
        text universe_id PK_FK "-> universes.id"
        timestamptz saved_at
    }

    usage_events {
        uuid id PK
        uuid user_id FK "-> profiles.id"
        text universe_id FK "nullable -> universes.id"
        text event_type "generate | branch | simulate | compare"
        text status "ok | error | rate_limited"
        int tokens_used "nullable"
        jsonb metadata
        timestamptz created_at
    }
```

---

## 2. Table Summary & Key Design Decisions

| Table | Primary Key | Cascade Behavior | Notes |
|---|---|---|---|
| `profiles` | `uuid` (`auth.users.id`) | `ON DELETE CASCADE` from `auth.users` | Auto-created by `handle_new_user()` trigger on signup. |
| `universes` | `text` (`uni-...`) | `ON DELETE CASCADE` from `profiles` | Matches backend `makeId("uni")` format. |
| `realities` | `text` (`real-...`) | `ON DELETE CASCADE` from `universes`; `SET NULL` on parent links | Circular FK `parent_event_id` added via `ALTER TABLE` after `timeline_events`. |
| `timeline_events` | `text` (`evt-...`) | `ON DELETE CASCADE` from `realities` | Indexed by `(reality_id, sort_order ASC)`. |
| `simulations` | `text` (`sim-...`) | `ON DELETE CASCADE` from `realities` & `profiles` | Includes `user_id` for direct RLS ownership checks. |
| `comparisons` | `text` (`cmp-...`) | `ON DELETE CASCADE` from `universes` & `profiles` | Unique constraint on `(universe_id, pair_key)`. |
| `saved_universes` | `(user_id, universe_id)` | `ON DELETE CASCADE` from both | Composite PK prevents duplicate bookmarks (`23505`). |
| `usage_events` | `uuid` | `ON DELETE CASCADE` from `profiles`; `SET NULL` from `universes` | Append-only AI quota/usage log; server writes via `service_role`. |

---

## 3. Integrity Rules (Defense in Depth)

Single-row RLS alone cannot enforce cross-table ownership invariants. Both the **backend** (before calling Gemini or writing) and **PostgreSQL triggers** enforce these rules:

- **`validate_reality_parent_links` (`public.realities`)**
  - A reality cannot be its own parent.
  - `parent_reality_id` must belong to the same `universe_id`.
  - `parent_event_id` requires `parent_reality_id` and must belong to that `parent_reality_id`.
- **`validate_comparison_realities` (`public.comparisons`)**
  - `universe_id` must exist and belong to `comparisons.user_id`.
  - Every ID in `reality_ids` must be unique and belong to that `universe_id`.

---

## 4. Row Level Security (RLS) & Role Grants

RLS is enabled on all 8 tables. Every policy targets `TO authenticated`:

| Table | Policy Name | Allowed Operations | Ownership Scope |
|---|---|---|---|
| `profiles` | `Users manage own profile` | `ALL` | `id = auth.uid()` |
| `universes` | `Users manage own universes` | `ALL` | `user_id = auth.uid()` |
| `realities` | `Users access realities they own` | `ALL` | parent `universes.user_id = auth.uid()` |
| `timeline_events` | `Users access their timeline events` | `ALL` | `realities -> universes.user_id = auth.uid()` |
| `simulations` | `Users manage own simulations` | `ALL` | `user_id = auth.uid()` + parent reality ownership check |
| `comparisons` | `Users manage own comparisons` | `ALL` | `user_id = auth.uid()` + parent universe ownership check |
| `saved_universes` | `Users manage own bookmarks` | `ALL` | `user_id = auth.uid()` + target universe ownership check |
| `usage_events` | `Users view own usage` | `SELECT` only | `user_id = auth.uid()` (writes are server-side via `service_role`) |

### Role-level grants
- `service_role`: full privileges on all `public` tables/sequences (server-side only, never exposed to client).
- `authenticated`: `SELECT, INSERT, UPDATE, DELETE` on the 7 user tables; `SELECT` only on `usage_events`.
- `anon`: revoked on all 8 tables.

---

## 5. Backend Integration Architecture

### Environment variables (server-side only — no `VITE_` prefix)
- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SECRET_KEY` *(bypasses RLS; strictly server-side)*

### Clients
- `BackEnd/services/supabaseService.js` — exports `supabaseAdmin` (privileged client for trusted admin/server-managed tasks like `usage_events` inserts).
- `BackEnd/services/supabaseUserClient.js` — exports `createUserSupabaseClient(accessToken)` (carries the verified user JWT so RLS applies on all normal CRUD).

### Repository layer (`BackEnd/repositories/`)
Every repository function accepts `supabase` as its first argument so authenticated routes pass the user-scoped client:
- `universeRepository.js` — `createUniverse`, `getUniverses`, `getUniverseById`, `updateUniverse`, `deleteUniverse`
- `realityRepository.js` — `createReality`, `createRealities`, `getRealitiesByUniverse`, `getRealityById`, `getRealitiesByIdsInUniverse`, `deleteReality`
- `timelineRepository.js` — `createTimelineEvent`, `createTimelineEvents`, `getEventsByReality`, `getEventById`, `deleteEventsByReality`
- `simulationRepository.js` — `createSimulation`, `getSimulationsByReality`, `getSimulationById`, `deleteSimulation`

---

## 6. LocalStorage → Supabase Migration Strategy (Phase 3+)

Existing client storage uses `parallel.universes`, `parallel.universes.backup`, and `parallel.settings`.

1. **Read & validate** local records with Zod; report any malformed entries.
2. **Classify demo vs. user-created:**
   - Known demo IDs from `SAMPLE_UNIVERSES`: `uni-computer-eng-01`, `uni-tech-ent-02` (unchecked by default).
   - All other valid records default to checked.
3. **Backup first:** auto-snapshot to `parallel.universes.pre_migration_backup` and provide a JSON download before importing.
4. **Idempotent multi-user import:**
   - Add `universes.client_source_id text` with `UNIQUE (user_id, client_source_id)`.
   - Generate fresh IDs on import with an in-memory `oldId -> newId` map so different users importing demo data never collide and retrying a failed import never creates duplicates.
5. **Topological insertion order:**
   1. `universes` (attach `user_id = req.user.id`, `client_source_id`)
   2. `realities` — Pass 1 (`parent_reality_id = null`, `parent_event_id = null`)
   3. `timeline_events` (mapped `reality_id`, `sort_order`)
   4. `realities` — Pass 2 (update branched realities with mapped `parent_reality_id` & `parent_event_id`)
   5. `simulations` (mapped `reality_id`, `user_id = req.user.id`)
   6. `comparisons` (mapped `reality_ids`, server-derived `pair_key`)
   7. `saved_universes` (where `bookmarked === true`)
   8. `profiles.preferences` (merge `parallel.settings`)
6. **Verify & retain:** compare server-returned counts against the local snapshot, record `parallel.migration.v1`, and **keep local data** until the user explicitly clears it.

---

## 7. Verification Status (Phase 2)

Verified against live Supabase with two temporary Auth users (deleted after run) via user-scoped clients and repositories: **13 / 13 passed**

- Profile auto-created on signup
- Universe create, list (isolated per user), invalid ID (`null`), update, delete (cascades to realities, events, simulations, bookmarks)
- Reality branch preserves `parent_reality_id` & `parent_event_id`
- Cross-reality `parent_event_id` rejected (`23514`)
- Timeline scoped by RLS (User A sees `1`, User B sees `0`)
- Bookmark insert & duplicate prevention (`23505`)
- Cross-user universe read/update/bookmark rejected (`null` / `42501`)
- `usage_events` insert blocked for authenticated users (`42501`)

> Next step (Phase 3): add Supabase Auth middleware to Express and wire `BackEnd/routes/universeRoutes.js` to persist through the repository layer.
