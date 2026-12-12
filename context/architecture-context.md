# Architecture Context

## Stack

| Layer            | Technology              | Role                                                           |
| ---------------- | ----------------------- | -------------------------------------------------------------- |
| Framework        | Next.js 16 + TypeScript | Full-stack app with server/client boundaries                   |
| UI               | Tailwind + shadcn/ui    | Component composition and styling                              |
| Auth             | Clerk                   | User identity and route protection                             |
| Database         | Prisma 7 + PostgreSQL  | Relational metadata: projects, collaborators, specs, task runs |
| Canvas           | Liveblocks + React Flow | Real-time collaborative canvas, presence, and cursors          |
| Background tasks | Trigger.dev             | Durable AI generation workflows                                |
| Artifact storage | Vercel Blob             | Canvas snapshots and generated Markdown specs                  |

## System Boundaries

- `app/api` — Authenticated request handlers: input validation, ownership checks, task triggering, and persistence.
- `trigger` — Long-running background jobs: AI design generation and spec generation.
- `lib` — Shared server/domain modules. Configuration lives in `lib/config`, project
  access and query services live in `lib/projects`, AI contracts live in `lib/ai`,
  and infrastructure entry points such as Prisma and Liveblocks remain at the
  root of `lib`. Small root files re-export moved modules to preserve compatibility
  with existing imports.
- `components` — UI composition: canvas surfaces, sidebars, dialogs, and interactive elements.
- `prisma` — Database schema and generated client output.
- `data` — Legacy local directory. Not used for new artifacts.

### Shared module boundaries

- `lib/config` — environment validation and provider configuration (Clerk and Trigger).
- `lib/projects/access.ts` — identity, project membership, and view/edit authorization.
- `lib/projects/data.ts` — project list queries and project summary contracts.
- `lib/projects/collaborators.ts` — collaborator queries and enriched collaborator data.
- `lib/ai/spec-generation.ts` — request/task schemas shared by routes and Trigger tasks.
- `lib/prisma.ts` — lazy Prisma singleton for web requests and Trigger indexing compatibility.
- `lib/liveblocks.ts` — server Liveblocks client and room authorization support.

The root compatibility facades (`lib/project-access.ts`, `lib/project-data.ts`,
`lib/project-collaborators.ts`, `lib/spec-generation.ts`, `lib/clerk-config.ts`,
and `lib/trigger-config.ts`) intentionally contain re-exports only. New code should
import from the domain path; the facades avoid a breaking change for older callers.

## Storage Model

- **Database**: metadata, ownership, relationships, and task run records.
- **Vercel Blob**: generated artifacts — canvas snapshots at `canvas/{projectId}.json` and specs at `specs/{projectId}/{specId}.md`.
- Project records, spec records, and task run records belong in PostgreSQL.
- Canvas content and Markdown output are stored in and retrieved from Vercel Blob.
- The blob URL is stored in the database (`canvasJsonPath`, `filePath`) as the reference to the artifact.
- Prisma uses the PostgreSQL driver adapter for direct connections, with a cached singleton exported from `lib/prisma.ts`.

## Auth and Collaboration Model

- Every project has a single owner (Clerk user ID).
- Projects can include additional collaborators with `view` or `edit` access; existing collaborators default to `edit`.
- Only authenticated users can access protected routes.
- Owners can manage collaborator access. Only owners and edit collaborators can mutate project resources; view collaborators are read-only.
- Liveblocks room tokens are issued only after verifying project membership.

## Starter System Designs

- Prebuilt templates are static canvas snapshots stored in the codebase.
- Templates are loaded into the active Liveblocks room when a user imports one.
- Import can occur on canvas creation or from within the editor at any time.
- Template data follows the same node/edge schema as user-created canvas content.
- Templates do not require a separate database record; they are resolved by template ID at import time.

## AI Generation Model

### Design Generation

- Input: user prompt, project context, and current canvas state.
- Execution: durable background task via Trigger.dev.
- Output: structured node and edge updates written into the shared Liveblocks room.

### Spec Generation

- Input: current canvas graph and project context.
- Execution: durable background task via Trigger.dev.
- Output: Markdown technical spec saved to Vercel Blob and linked to the project in the database by its blob URL.

## Invariants

1. Request handlers do not run long-lived AI work — that belongs in background tasks.
2. Metadata and large generated artifacts are stored in separate layers.
3. Auth and ownership are enforced at every mutation boundary.
4. Client components are used only where browser interactivity or real-time state requires them.
5. The canvas schema must remain consistent between user-created content and imported templates.
