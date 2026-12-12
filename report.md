# Ghost AI — Project Report

This is the interview-ready technical guide for Ghost AI, describing the
implementation in this repository as of December 2026. It contains no secrets.
For visual block diagrams and concrete request/response examples, see
[`workflows.md`](./workflows.md).

## 1. Executive summary

Ghost AI is a collaborative architecture workspace. Users create projects, draw
software architecture on a React Flow canvas, invite collaborators with view or
edit access, ask an AI agent to update the canvas, and generate downloadable
technical specifications.

The system separates fast browser interaction, short authenticated server
operations, and durable background AI work. Request handlers validate and
authorize; Trigger.dev performs long-running model work; Liveblocks distributes
realtime state; PostgreSQL and private Blob storage persist durable data.

## 2. Problem statement

Architecture work is often split across a diagramming tool, chat, and documents.
That makes diagrams and explanations drift apart, makes controlled collaboration
difficult, and makes technical hand-off repetitive. Ghost AI keeps the diagram,
conversation, collaboration permissions, AI activity, and generated specification
in one project workspace.

## 3. Product capabilities

- Clerk authentication and protected editor routes.
- Project creation, listing, renaming, and deletion.
- React Flow canvas with custom shapes, colors, edges, templates, shortcuts,
  controls, presence, and autosave.
- Liveblocks realtime collaboration, presence, cursors, AI status, and shared chat.
- Owner-managed collaborator invitations with `view` or `edit` access.
- AI canvas design generation from natural language.
- AI Markdown specification generation from the current graph and chat context.
- Private Vercel Blob storage for snapshots and generated specifications.
- Project-scoped specification downloads.
- Production branding, environment-aware Clerk checks, and Trigger configuration
  diagnostics.

## 4. Technology stack and purpose

| Tool | Purpose | Reason |
| --- | --- | --- |
| Next.js 16 App Router | Pages, layouts, server components, route handlers | Full-stack boundaries in one deployable app |
| React 19 | Interactive editor and reusable components | Stateful UI composition |
| TypeScript strict mode | Contracts across browser, API, DB, and workers | Compile-time safety |
| Tailwind CSS | Token-based styling and layout | Consistent, fast UI composition |
| Base UI/shadcn-style primitives | Buttons, dialogs, cards, fields, tabs, scroll areas | Accessible consistent interactions |
| Clerk | Authentication and user identity | Managed identity and production auth lifecycle |
| PostgreSQL | Durable project/access/task/spec metadata | Relational constraints and indexes |
| Prisma 7 | Typed database client and migrations | Explicit schema and safe queries |
| Liveblocks | Realtime rooms, presence, shared state, chat/status | Collaboration primitives |
| React Flow | Diagram canvas and graph interactions | Nodes, edges, viewport, and custom rendering |
| Trigger.dev 4 | Durable asynchronous tasks | Retries, run identity, and work outside request timeouts |
| Vercel AI SDK + Google provider | Gemini integration | Provider abstraction and generation utilities |
| Google Gemini | Design action plans and Markdown specifications | Natural-language design assistance |
| Vercel Blob | Private canvas/spec artifacts | Large content outside relational rows |
| Vercel | Web deployment | Natural Next.js hosting target |
| npm and GitHub | Reproducible scripts and source history | Local development, review, and deployment source |

## 5. Folder structure

```text
ghost-ai/
├── app/
│   ├── (auth)/                         # Clerk sign-in/sign-up pages
│   ├── api/                            # Authenticated route handlers
│   │   ├── ai/design/                  # Start design agent and run token
│   │   ├── ai/spec/                    # Start spec agent and run token
│   │   ├── liveblocks-auth/            # Realtime room authorization
│   │   └── projects/                   # Project/canvas/access/spec APIs
│   ├── editor/                         # Editor home and project workspace
│   ├── generated/prisma/               # Generated client; do not edit
│   ├── globals.css                     # Design tokens and global styles
│   ├── icon.svg / apple-icon.svg       # Browser branding
│   ├── layout.tsx                      # Metadata and global providers
│   └── page.tsx                        # Auth-aware root redirect
├── components/
│   ├── auth/                           # Authentication shell
│   ├── editor/                         # Workspace, canvas, AI, share, specs UI
│   └── ui/                             # Reusable interaction primitives
├── context/                            # Product, architecture, UI, and workflow docs
├── hooks/                              # Autosave, project actions, shortcuts
├── lib/
│   ├── ai/spec-generation.ts           # Shared spec schemas/contracts
│   ├── config/clerk.ts                 # Clerk environment/config guard
│   ├── config/trigger.ts               # Trigger key/runtime validation
│   ├── projects/access.ts              # Identity and view/edit authorization
│   ├── projects/collaborators.ts       # Collaborator query/enrichment
│   ├── projects/data.ts                # Project list query/service
│   ├── liveblocks.ts                   # Server Liveblocks client
│   ├── prisma.ts                       # Lazy cached Prisma singleton
│   └── utils.ts                         # Shared UI utilities
├── prisma/                             # Schema and applied migrations
├── trigger/                            # design-agent and generate-spec tasks
├── types/                              # Canvas, Liveblocks, and task contracts
├── proxy.ts                            # Clerk request protection
├── trigger.config.ts                   # Worker and task-secret sync config
├── .env.example                        # Safe environment template
├── README.md                           # Quick-start guide
└── report.md                           # This technical report
```

### Why the modularization matters

The shared server code is now organized by responsibility: provider configuration
under `lib/config`, project authorization/query services under `lib/projects`, and
AI contracts under `lib/ai`. Prisma and Liveblocks remain stable infrastructure
entry points because they are used by both the web app and Trigger worker.

The old flat files (`lib/project-access.ts`, `lib/project-data.ts`,
`lib/project-collaborators.ts`, `lib/spec-generation.ts`, `lib/clerk-config.ts`,
and `lib/trigger-config.ts`) are compatibility facades containing re-exports only.
This preserves existing imports without duplicating business logic or changing
runtime behavior.

## 6. Architecture

```mermaid
flowchart LR
  Browser[Browser workspace] --> Clerk[Clerk identity]
  Browser --> API[Next.js route handlers]
  Browser <--> LB[Liveblocks room]
  API --> Access[Project access service]
  Access --> DB[(PostgreSQL / Prisma)]
  API --> Blob[(Private Vercel Blob)]
  API --> Trigger[Trigger.dev]
  Trigger --> Gemini[Google Gemini]
  Trigger <--> LB
  Trigger --> DB
  Trigger --> Blob
```

### Request boundary

Protected routes resolve Clerk identity, parse unknown input, resolve membership,
check the required capability, perform one narrow operation, and return a stable
response. The client never decides whether a user is allowed to edit; the API and
Liveblocks authorization are the security boundaries.

### Storage model

```text
PostgreSQL: project metadata, owner, collaborators, task runs, spec metadata
Vercel Blob: canvas/{projectId}.json and specs/{projectId}/{specId}.md
Liveblocks: realtime room state, presence, cursors, AI feed, shared chat
```

The database stores private Blob URLs rather than large canvas or Markdown
payloads. This keeps relational queries small and artifacts independently scalable.

## 7. Data model

### Project

`Project` has a CUID ID, Clerk `ownerId`, name, description, DRAFT/ARCHIVED
status, optional private canvas Blob URL, timestamps, and relations to
collaborators, specs, and task runs.

### ProjectCollaborator

Stores `projectId`, normalized email, and `VIEW`/`EDIT` access. A unique
project/email constraint prevents duplicate membership. Owner-only routes manage it.

### TaskRun

Stores unique Trigger `runId`, `projectId`, initiating `userId`, and creation time.
It prevents cross-user task-token access and associates asynchronous work with a
project.

### ProjectSpec

Stores project-scoped spec metadata (`id`, `projectId`, Blob `filePath`, timestamp).
The Markdown itself remains in private Blob storage.

## 8. Authentication and permissions

| Capability | Owner | Edit collaborator | View collaborator |
| --- | ---: | ---: | ---: |
| Open project and read | Yes | Yes | Yes |
| Edit canvas/autosave | Yes | Yes | No |
| Run design/spec AI | Yes | Yes | No |
| Manage collaborators | Yes | No | No |
| Rename/delete project | Yes | No | No |

`lib/projects/access.ts` resolves the current Clerk identity and returns owner,
membership, and `canEdit` information. API routes and Liveblocks authorization
use the same decision. Email matching is case-insensitive, and collaborator
updates are scoped by both project and collaborator ID.

## 9. End-to-end workflows

### Sign in and open a project

1. Clerk handles sign-in/sign-up.
2. `proxy.ts` protects application routes and permits auth/root behavior.
3. The root redirects authenticated users to `/editor` and anonymous users to sign-in.
4. `/editor` lists the user's owned projects.
5. `/editor/{projectId}` requests a Liveblocks session after membership validation.
6. Owners/editors receive `*:write`; viewers receive `*:read`.

### Create and autosave a canvas

1. The project dialog calls `POST /api/projects`.
2. PostgreSQL creates the project and the browser opens its editor route.
3. React Flow renders nodes and edges in the Liveblocks room.
4. `useCanvasAutosave` waits 750 ms after a change, serializes `{nodes, edges}`,
   and queues saves so an older request cannot overwrite a newer snapshot.
5. `PUT /api/projects/{id}/canvas` validates the snapshot and overwrites the
   private Blob object; PostgreSQL stores its URL.

### Share with view/edit access

1. The owner submits email and access in Share.
2. The owner-only collaborator route performs a scoped case-insensitive upsert.
3. A matching Clerk user opens the project.
4. Membership is checked on every API request and room session.
5. Viewers can read but cannot autosave, run AI, or manage sharing.

### Generate an AI design

1. The AI sidebar sends prompt and room/project IDs to `POST /api/ai/design`.
2. The route validates, checks edit access, triggers `design-agent`, persists a
   `TaskRun`, and returns HTTP 202 with a run ID/token.
3. Trigger reads the current room graph and conversation context.
4. Gemini returns an action plan. Local repair, alias normalization, and Zod
   validation run before any mutation.
5. Safe add/move/resize/update/delete node and add/delete edge actions are applied.
6. The task writes AI status and a run-tagged completion/failure message to the
   shared Liveblocks feed.
7. The browser renders realtime progress. A delayed fallback only writes a result
   if an older worker did not write the exact run message, preventing duplicates.

### Generate and download a specification

1. Specs submits graph and chat context to `POST /api/ai/spec`.
2. The route validates and requires edit access, creates a `TaskRun`, and returns
   HTTP 202.
3. `generate-spec` asks Gemini for Markdown, uploads a private Blob at
   `specs/{projectId}/{specId}.md`, and persists `ProjectSpec` metadata.
4. The Specs tab lists metadata and downloads through a project-scoped stream route.

## 10. API reference

Protected routes require Clerk authentication. Errors use an appropriate status
and generally return `{ error: string }`.

| Method and route | Purpose | Required access | Success |
| --- | --- | --- | --- |
| `GET /api/projects` | List owned projects | Authenticated owner | `200 { projects }` |
| `POST /api/projects` | Create project | Authenticated user | `201 { project }` |
| `PATCH /api/projects/{id}` | Rename | Owner | `200 { project }` |
| `DELETE /api/projects/{id}` | Delete and cascade metadata | Owner | `200 { success: true }` |
| `POST /api/ai/design` | Start design agent | Owner/edit | `202 { publicToken, runId }` |
| `POST /api/ai/design/token` | Reissue design token | Run owner | `200 { token }` |
| `POST /api/ai/spec` | Start spec agent | Owner/edit | `202 { runId }` |
| `POST /api/ai/spec/token` | Reissue spec token | Run owner | `200 { token }` |
| `POST /api/liveblocks-auth` | Authorize room | Project member | Liveblocks session |
| `GET /api/projects/{id}/canvas` | Read snapshot | Project member | Snapshot JSON |
| `PUT /api/projects/{id}/canvas` | Save snapshot | Owner/edit | `200 { canvasJsonPath }` |
| `GET /api/projects/{id}/collaborators` | List collaborators | Project member | `{ collaborators, canManage }` |
| `POST /api/projects/{id}/collaborators` | Add/upsert collaborator | Owner | `201 { collaborator }` |
| `PATCH /api/projects/{id}/collaborators/{cid}` | Change access | Owner | `200 { collaborator }` |
| `DELETE /api/projects/{id}/collaborators/{cid}` | Remove collaborator | Owner | `200 { success: true }` |
| `GET /api/projects/{id}/specs` | List spec metadata | Project member | `{ specs }` |
| `GET /api/projects/{id}/specs/{sid}/download` | Stream Markdown | Project member | Download response |

Common statuses are `400` invalid input, `401` unauthenticated, `403` denied,
`404` missing resource, `500` service failure, and `202` accepted asynchronous work.

## 11. AI reliability design

The design agent uses a constrained action union: add, move, resize, update, or
delete nodes, and add or delete edges. Existing IDs and graph relationships are
resolved before mutation. Coordinates and dimensions are clamped. Model aliases
such as `rounded`/`gray` are mapped to supported values; unknown colors/shapes
fall back safely to canonical values.

The implementation does not trust provider-side JSON parsing alone. It repairs
common malformed JSON locally, coerces safe numeric values, performs one bounded
model repair pass, and then validates the result. Invalid output never reaches
Liveblocks. The task publishes a terminal failure state rather than leaving the
UI in an indefinite loading state.

Specs use a typed Zod request contract, a bounded context prompt, plain Markdown
output, private Blob upload, and project-linked metadata. Run IDs provide token
ownership and duplicate-message protection.

## 12. UI and client organization

`project-workspace.tsx` composes the shell; `editor-navbar.tsx` handles navigation;
`collaborative-canvas.tsx` owns Liveblocks/React Flow; canvas node/edge/controls,
templates, and presence components isolate diagram concerns; `ai-sidebar.tsx`
owns AI Architect/Specs and realtime task state; `share-dialog.tsx` owns access
UI; and `specs-tab.tsx` lists/downloads artifacts. `hooks/` contains reusable
browser behavior. `components/ui/` contains primitives, not business logic.

Global visual tokens live in `app/globals.css`. The workspace uses a dynamic
viewport height and clips only the outer shell while preserving intentional panel
and dialog scrolling.

## 13. Environment, commands, and deployment

Use `.env.example` as the safe checklist. Configure Clerk, PostgreSQL, Liveblocks,
Vercel Blob, Gemini, and Trigger values separately for local, Vercel, and Trigger
environments. Never commit `.env.local`, `.trigger`, generated Prisma files, or
masked/partial dashboard secrets.

```bash
npm install
npm run dev
npm run dev:trigger
npm run lint
npm run build
npx prisma validate
npx prisma generate
```

The app scripts provide Node's local-storage file to Next and Trigger commands,
preventing the repeated development localStorage warning. Production Clerk uses
`pk_live_`/`sk_live_` keys and `CLERK_REQUIRE_LIVE_KEYS=true`.

The web application is structured for Vercel and the repository is connected to
GitHub. The latest Trigger production secret-synchronization deployment was
blocked by the Trigger organization deployment limit; after that external limit
resets, redeploy the worker so production uses the newest task runtime behavior.

## 14. Verification

For this modularization and documentation pass:

- `tsc --noEmit` passed.
- `npm run lint` passed with the existing `@next/next/no-img-element` warning in
  the presence avatar component.
- `npm run build` passed with Next.js 16.4.6/Turbopack and all application routes.
- Existing Prisma and Trigger task discovery checks remain part of the project
  validation history.

There is no dedicated unit/e2e suite yet. The next highest-value tests are an API
authorization matrix and a browser smoke flow for create/share/view/edit/design/
spec/download.

## 15. Interview-ready questions and answers

### Why Next.js App Router?

It gives server components for data-first pages, route handlers for APIs,
layouts/loading states for the workspace, and explicit client components only for
hooks, browser interactivity, and realtime state.

### Why asynchronous AI tasks?

Model calls and graph mutation can exceed an HTTP lifecycle. Trigger provides an
independent execution boundary, retries, run identity, and realtime status. The
API stays fast and predictable.

### Why both Liveblocks and PostgreSQL?

Liveblocks handles transient shared realtime state and presence; PostgreSQL is the
durable source for ownership, access, task ownership, and artifact metadata.

### How is view-only access enforced?

The server checks membership and `canEdit` before every mutation. Liveblocks gives
viewers read scopes. UI disabling is helpful feedback, but API and room checks are
the security guarantee.

### How is cross-user task access prevented?

Every Trigger run is stored with project and initiating user. Token routes require
that ownership before issuing a scoped public token.

### What happens when Gemini returns invalid JSON?

Bounded local repair and canonicalization run first, then strict validation. An
invalid plan is rejected before shared-state mutation and surfaced as a terminal
failure.

### How are duplicate completion messages prevented?

The worker writes a run-tagged shared message. The client fallback checks for that
same run ID before writing, supporting older workers without duplication.

### What are the scaling considerations?

Long work is offloaded, indexed metadata stays in PostgreSQL, and large artifacts
stay in Blob. Future improvements include pagination, AI rate limits, task
observability, retention policies, and automated end-to-end tests.

### What tradeoff was made in the refactor?

This was intentionally a compatibility-preserving refactor rather than a risky
rewrite. Domain modules were introduced where coupling was highest while old flat
imports remain valid through re-export facades.

## 16. Known limitations and next steps

- Retry Trigger production deployment after the organization limit resets.
- Replace the existing presence avatar `<img>` warning with an image/avatar
  primitive when convenient.
- Add API tests for owner/edit/view authorization and cross-project isolation.
- Add browser smoke tests for collaboration and AI workflows.
- Add AI rate limiting, usage budgets, and structured production observability.
- Add pagination and retention policies for task runs and generated specs.

## 17. Glossary

- **Canvas snapshot**: JSON serialization of current nodes and edges.
- **Liveblocks room**: Realtime collaborative scope for one project.
- **TaskRun**: Database record connecting a user/project to a Trigger run.
- **Design action plan**: Validated list of node/edge mutations from Gemini.
- **Blob URL**: Private artifact reference stored in PostgreSQL metadata.
- **View access**: Read-only project membership.
- **Edit access**: Membership allowed to mutate canvas and start AI workflows.
- **Compatibility facade**: Old-path module that re-exports a moved implementation.
