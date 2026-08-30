# ReadyRoom Codex Orchestration

ReadyRoom is a mobile-first structured listing and discovery platform for the Call of Duty: Mobile competitive community.

## Read order

Before implementing or modifying a feature, read:

1. `docs/PRODUCT.md`
2. `docs/ARCHITECTURE.md`
3. `skills/data-model/SKILL.md`
4. `skills/security/SKILL.md`
5. `skills/ui/SKILL.md`

Do not make architecture, data-model, permission, or UI decisions that conflict with these sources.

## Core product rule

ReadyRoom lets authenticated users publish and discover three categories of promotional posts:

```text
User
└── Post
    ├── Scrim Listing
    ├── Clan Promotion
    └── Tournament Promotion
```

The MVP supports unified and category-specific discovery, structured posting, search/filtering, public user profiles, authored posts, and saved posts.

## Organization boundary

ReadyRoom does not manage Clans, Teams, memberships, roles, rosters, or tournament organizations in the MVP.

Team names, Clan names, and organizer names are author-provided listing content. They are not managed entities and do not prove official representation.

Do not add organization dashboards, membership invitations, role permissions, Team administration, or verification unless explicitly approved.

## Scrim invariant

A Scrim listing contains one or more team snapshots. Each team contains one or more independently configured Scrim Slots.

```text
Scrim Listing
└── Scrim Teams
    ├── team identity and contact snapshot
    └── Scrim Slots
        ├── scheduled_at
        ├── category
        ├── ruleset
        └── details
```

Never move slot-owned fields to the listing level unless the product specification is intentionally revised.

## CODM server model

Initial values:

- Global
- Garena
- China
- Vietnam
- Korea

Server is separate from country or region.

## MVP exclusions

Do not add tournament hosting, brackets, scores, prize handling, payments, referees, rankings, ELO, chat, native mobile apps, organization management, or other major systems unless explicitly approved.

## Change discipline

When a feature changes the domain model:

1. Update `skills/data-model/SKILL.md`.
2. Update affected product, architecture, security, and UI notes.
3. Then implement migrations, types, validation, and code.

Never silently change the schema in code.

## Coding direction

Preferred stack:

- Next.js
- TypeScript
- Tailwind CSS
- Supabase PostgreSQL, Auth, and Storage
- Vercel

Use Route Handlers and/or Server Actions for controlled mutations. Resolve author identity from the authenticated session, validate payloads at runtime, and enforce ownership through the application layer, RLS, and database constraints.

## Security rules

- Enable RLS on exposed tables.
- Never expose privileged Supabase credentials to the browser.
- Never trust client-provided author IDs, ownership, or publication state.
- Only the author may manage their post and child records.
- Validate all mutation payloads.
- Do not concatenate raw SQL from user input.
- Do not imply official Clan, Team, or organizer representation.

See `skills/security/SKILL.md`.

## UI direction

ReadyRoom should feel like a deliberate competitive-community listing product, not a generic dashboard or AI-generated gaming template.

The interface must be mobile-first, social/discovery-oriented, readable, and aligned with the ReadyRoom blue identity. Avoid excessive cards, glow, glassmorphism, repeated labels, and decoration used merely to fill space.

See `skills/ui/SKILL.md`.

## Implementation rule

Before writing a feature, identify:

- actor
- post category
- author ownership
- allowed action
- required data
- validation and authorization rule
- UI entry point
- empty, loading, success, and error states

If these are unclear, keep behavior minimal and aligned with the listing-platform MVP.
