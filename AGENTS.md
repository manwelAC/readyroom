# ReadyRoom — Codex Orchestration

ReadyRoom is a mobile-first competitive Call of Duty: Mobile community platform focused on discovery.

This file is the primary orchestration entry point for any coding agent working on the project.

## Read Order

Before implementing or modifying a feature, read these files in order:

1. `docs/PRODUCT.md`
2. `docs/ARCHITECTURE.md`
3. `skills/data-model/SKILL.md`
4. `skills/security/SKILL.md`
5. `skills/ui/SKILL.md`

Do not make architecture, data-model, permission, or UI decisions that conflict with these documents.

## Core Product Rule

ReadyRoom is initially a **listing and discovery platform** for the CODM competitive community.

The MVP supports:

- Scrim discovery and scrim posting
- Clan promotion
- Tournament promotion
- Clan and team identity
- Search and filtering
- User authentication
- Public profiles

ReadyRoom does **not** host tournaments in the MVP.

Do not add tournament brackets, score reporting, prize handling, payments, referee systems, rankings, ELO, chat, native mobile apps, or other major systems unless they are explicitly approved.

## Domain Hierarchy

The core identity hierarchy is:

```text
User
  ↓
Clan Membership
  ↓
Clan
  ↓
Team
```

Important:

- A Clan can have many Teams.
- A Clan can operate across multiple CODM servers.
- A Team belongs to one CODM server context.
- Scrim Posts are created for a Team, not directly for a Clan.
- Clan Promotions belong to a Clan.
- Tournament Promotions are independent promotional listings and are not necessarily owned by a Clan.

## Scrim Model

A Scrim Post contains one or more Scrim Slots.

```text
Scrim Post
└── Scrim Slots
    ├── scheduled_at
    ├── category
    ├── ruleset
    └── details
```

Each slot owns its own time, category, ruleset, and details.

Never move these fields to the post level unless the product specification is intentionally revised.

## CODM Server Model

Initial supported server/version values:

- Global
- Garena
- China
- Vietnam
- Korea

Server is not the same as country or region.

A Team may additionally carry region/country information for discovery and filtering.

## Change Discipline

When a requested feature changes the domain model:

1. Update `skills/data-model/SKILL.md`.
2. Update affected architecture notes.
3. Then implement migrations/types/code.

Never silently change the schema in code without updating the source-of-truth documentation.

## Coding Direction

Preferred stack:

- Next.js
- TypeScript
- Tailwind CSS
- Supabase
  - PostgreSQL
  - Auth
  - Storage
  - Realtime only when justified
- Vercel

Use Next.js Route Handlers and/or Server Actions for controlled mutations and business logic.

Supabase is the managed backend infrastructure, but application authorization must still be designed intentionally.

## Security Rules

- Row Level Security must be enabled for exposed Supabase tables.
- Never expose Supabase privileged/service-role credentials to the browser.
- Never trust client-provided ownership, role, clan, or team identifiers without server-side authorization.
- Validate all mutation payloads.
- Prefer explicit allowed operations over generic database access.
- Do not concatenate raw SQL from user input.

See `skills/security/SKILL.md`.

## UI Direction

ReadyRoom should feel like a deliberate competitive-community product, not a generic admin dashboard or AI-generated gaming template.

The interface must:

- be mobile-first
- use the ReadyRoom blue visual identity
- have clear hierarchy
- feel social/discovery-oriented
- avoid excessive cards
- avoid excessive glow
- avoid generic glassmorphism
- avoid filling every empty area with decoration
- use the ReadyRoom radar/room/community motif intentionally

See `skills/ui/SKILL.md`.

## Implementation Rule

Before writing code for a new feature, identify:

- actor
- owning entity
- allowed action
- required data
- authorization rule
- UI entry point
- empty/loading/error states

If any of those are unclear, do not invent product behavior. Keep the implementation minimal and aligned with the MVP.
