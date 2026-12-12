# Ghost AI — Architecture and Workflow Reference

This document is the visual and request/response companion to
[`report.md`](./report.md). It focuses on how data moves through the application
and what each boundary sends or returns.

## 1. System architecture

```mermaid
flowchart TB
  User[User browser]
  Clerk[Clerk Auth]
  Next[Next.js 16 App Router]
  Proxy[proxy.ts]
  Routes[Route handlers]
  Access[Project access service]
  Prisma[Prisma 7]
  Postgres[(PostgreSQL)]
  LiveAuth[Liveblocks auth route]
  Live[Liveblocks room]
  Flow[React Flow canvas]
  Trigger[Trigger.dev worker]
  Design[design-agent]
  Spec[generate-spec]
  Gemini[Google Gemini]
  Blob[(Private Vercel Blob)]

  User --> Clerk
  User --> Next
  Next --> Proxy
  Proxy --> Routes
  Routes --> Access
  Access --> Prisma
  Prisma --> Postgres
  Routes --> LiveAuth
  LiveAuth --> Access
  LiveAuth --> Live
  Live <--> Flow
  Routes --> Trigger
  Trigger --> Design
  Trigger --> Spec
  Design --> Gemini
  Spec --> Gemini
  Design <--> Live
  Design --> Blob
  Spec --> Blob
  Routes --> Blob
```

### Responsibility boundaries

| Boundary | Owns | Does not own |
| --- | --- | --- |
| Browser/client | Interaction, local display state, realtime subscriptions | Authorization decisions or private credentials |
| Clerk | Identity and authentication | Project membership |
| `proxy.ts` | Route-level request protection | Fine-grained project permissions |
| API routes | Input validation, authorization, short persistence, task start | Long-running model execution |
| Project access service | Owner/member/view/edit decisions | UI rendering |
| PostgreSQL/Prisma | Durable metadata and relationships | Realtime cursors/presence |
| Liveblocks | Shared room state, presence, chat/status | Durable ownership records |
| Trigger.dev | Durable background execution and run lifecycle | Browser rendering |
| Gemini | Natural-language generation | Direct database or canvas access |
| Vercel Blob | Private large artifacts | Relational access control metadata |

## 2. Authentication and request protection

```mermaid
flowchart TD
  Request[Incoming request] --> Middleware{Protected path?}
  Middleware -- No --> Public[Continue to public route]
  Middleware -- Yes --> Session{Valid Clerk session?}
  Session -- No --> Redirect[Redirect to sign-in / 401 API]
  Session -- Yes --> Handler[Next.js page or API handler]
  Handler --> Identity[Get current Clerk identity]
  Identity --> ProjectCheck{Project access required?}
  ProjectCheck -- No --> Continue[Continue]
  ProjectCheck -- Yes --> Membership[Resolve owner/collaborator membership]
  Membership --> Capability{Required capability}
  Capability -- View --> Read[Read operation]
  Capability -- Edit --> Mutate[Mutation / AI operation]
  Capability -- Owner --> Manage[Sharing / rename / delete]
  Capability -- Denied --> Forbidden[403 response]
```

The UI may hide or disable controls, but the API and Liveblocks session are the
actual security boundary. A view collaborator cannot become an editor by changing
browser state.

## 3. Project lifecycle

```mermaid
stateDiagram-v2
  [*] --> NoProject
  NoProject --> Creating: POST /api/projects
  Creating --> Workspace: 201 + project ID
  Workspace --> Saving: Canvas changes
  Saving --> Workspace: PUT canvas succeeds
  Workspace --> Shared: Owner adds collaborator
  Shared --> Workspace: Member opens project
  Workspace --> Archived: Owner deletes project
  Archived --> [*]
```

### Create project

```http
POST /api/projects
Content-Type: application/json
Cookie: Clerk session cookie

{"name":"Payments Architecture","description":"Checkout platform"}
```

```json
HTTP/1.1 201 Created
{
  "project": {
    "id": "cm_project123",
    "name": "Payments Architecture",
    "description": "Checkout platform",
    "status": "DRAFT",
    "createdAt": "2026-12-12T08:00:00.000Z",
    "updatedAt": "2026-12-12T08:00:00.000Z"
  }
}
```

### List, rename, and delete

```http
GET /api/projects
```

```json
HTTP/1.1 200 OK
{"projects":[{"id":"cm_project123","name":"Payments Architecture"}]}
```

```http
PATCH /api/projects/cm_project123
Content-Type: application/json

{"name":"Payments Platform Architecture"}
```

```json
HTTP/1.1 200 OK
{"project":{"id":"cm_project123","name":"Payments Platform Architecture"}}
```

```http
DELETE /api/projects/cm_project123
```

```json
HTTP/1.1 200 OK
{"success":true}
```

Only the project owner may rename or delete. Deleting a project cascades its
collaborator, task-run, and specification metadata according to the Prisma schema.

## 4. Opening a collaborative workspace

```mermaid
sequenceDiagram
  participant B as Browser
  participant C as Clerk
  participant A as Liveblocks auth API
  participant P as Access service
  participant D as PostgreSQL
  participant L as Liveblocks
  participant R as React Flow

  B->>C: Existing authenticated session
  B->>A: POST { roomId }
  A->>C: Resolve current user
  A->>P: Resolve project access
  P->>D: Find owner or collaborator
  D-->>P: Access record
  P-->>A: canEdit true/false
  A->>L: Authorize room with *:write or *:read
  L-->>A: Session authorization
  A-->>B: Liveblocks session body
  B->>R: Mount shared canvas
  R<-->L: Nodes, edges, presence, cursors
```

### Liveblocks authorization request/response

```http
POST /api/liveblocks-auth
Content-Type: application/json

{"roomId":"cm_project123"}
```

For an editor, the route authorizes a Liveblocks session with `*:write`; for a
viewer it authorizes `*:read`. The response is the Liveblocks SDK session body,
not an application-defined project JSON object. Typical failures are:

```json
HTTP/1.1 401 Unauthorized
{"error":"Unauthorized"}
```

```json
HTTP/1.1 403 Forbidden
{"error":"You do not have access to this project."}
```

## 5. Canvas editing and autosave

```mermaid
sequenceDiagram
  participant U as User
  participant F as React Flow
  participant L as Liveblocks
  participant H as useCanvasAutosave
  participant API as Canvas API
  participant B as Private Blob
  participant DB as PostgreSQL

  U->>F: Drag/create/update node
  F->>L: Update shared nodes/edges
  L-->>F: Realtime state to collaborators
  F->>H: New graph snapshot
  H->>H: Debounce 750 ms
  H->>API: PUT { nodes, edges }
  API->>API: Authenticate, validate, check canEdit
  API->>B: Overwrite canvas/{projectId}.json
  B-->>API: Private Blob URL
  API->>DB: Save canvasJsonPath
  API-->>H: 200 { canvasJsonPath }
  H-->>F: Status saved
```

### Canvas request/response

```http
PUT /api/projects/cm_project123/canvas
Content-Type: application/json

{
  "nodes":[
    {"id":"api","type":"rectangle","position":{"x":120,"y":80},"data":{"label":"API"}}
  ],
  "edges":[]
}
```

```json
HTTP/1.1 200 OK
{"canvasJsonPath":"https://blob.example/canvas/cm_project123.json"}
```

The client queues saves and associates each request with a version. A slower old
request cannot mark a newer snapshot as saved.

### Canvas read

```http
GET /api/projects/cm_project123/canvas
```

```json
HTTP/1.1 200 OK
{
  "nodes":[{"id":"api","type":"rectangle","position":{"x":120,"y":80},"data":{"label":"API"}}],
  "edges":[]
}
```

No canvas URL is exposed to an unauthorized user. Missing snapshots return 404.

## 6. Sharing and access management

```mermaid
sequenceDiagram
  participant O as Owner browser
  participant API as Collaborator API
  participant C as Clerk API
  participant DB as PostgreSQL
  participant V as Collaborator browser

  O->>API: POST email + access
  API->>API: Authenticate and verify owner
  API->>DB: Case-insensitive project/email upsert
  DB-->>API: Membership
  API->>C: Enrich user profile when listing
  API-->>O: Collaborator summary
  V->>API: Open project / request room
  API->>DB: Resolve matching membership
  DB-->>API: VIEW or EDIT
  API-->>V: Read-only or writable room session
```

### Add collaborator

```http
POST /api/projects/cm_project123/collaborators
Content-Type: application/json

{"email":"designer@example.com","access":"view"}
```

```json
HTTP/1.1 201 Created
{
  "collaborator": {
    "id":"cm_member123",
    "email":"designer@example.com",
    "access":"VIEW",
    "createdAt":"2026-12-12T08:10:00.000Z"
  }
}
```

### List collaborators

```http
GET /api/projects/cm_project123/collaborators
```

```json
HTTP/1.1 200 OK
{
  "canManage":true,
  "collaborators":[
    {"id":"cm_member123","email":"designer@example.com","access":"VIEW","name":"Designer"}
  ]
}
```

### Change or remove access

```http
PATCH /api/projects/cm_project123/collaborators/cm_member123
Content-Type: application/json

{"access":"edit"}
```

```json
HTTP/1.1 200 OK
{"collaborator":{"id":"cm_member123","email":"designer@example.com","access":"EDIT"}}
```

```http
DELETE /api/projects/cm_project123/collaborators/cm_member123
```

```json
HTTP/1.1 200 OK
{"success":true}
```

Only owners can create, change, or remove collaborators. A member can list the
project's collaborators but receives `canManage: false` when not the owner.

## 7. AI design workflow

```mermaid
sequenceDiagram
  participant B as AI sidebar
  participant API as Design API
  participant DB as PostgreSQL
  participant T as Trigger.dev
  participant G as Gemini
  participant L as Liveblocks
  participant C as Collaborators

  B->>API: POST prompt + roomId + projectId
  API->>API: Validate prompt and edit access
  API->>T: Trigger design-agent
  T-->>API: runId
  API->>DB: Create TaskRun(userId, projectId, runId)
  API-->>B: 202 publicToken + runId
  T->>L: Read graph and chat context
  T->>L: Publish working status
  T->>G: Generate action-plan JSON
  G-->>T: Model text
  T->>T: Repair, normalize, validate
  alt Valid action plan
    T->>L: Apply safe node/edge actions
    T->>L: Publish completed status and run-tagged message
  else Invalid or provider failure
    T->>L: Publish failed status and run-tagged message
  end
  L-->>B: Realtime status, chat, and graph
  L-->>C: Same shared result
```

### Start design request

```http
POST /api/ai/design
Content-Type: application/json

{
  "prompt":"Create a payment checkout architecture with an API gateway, auth service, payment provider, and database.",
  "roomId":"cm_project123",
  "projectId":"cm_project123"
}
```

```json
HTTP/1.1 202 Accepted
{
  "publicToken":"trigger-scoped-public-token",
  "runId":"run_abc123"
}
```

The token is scoped to read this run's public updates. It is not a replacement
for authentication and is never returned until the authenticated user owns the
persisted `TaskRun` context.

### Design failure examples

```json
HTTP/1.1 400 Bad Request
{"error":"Prompt, roomId, and projectId are required."}
```

```json
HTTP/1.1 403 Forbidden
{"error":"You need edit access to run the design agent."}
```

```json
HTTP/1.1 500 Internal Server Error
{"error":"AI design is not configured for this environment."}
```

### Reissue design token

```http
POST /api/ai/design/token
Content-Type: application/json

{"runId":"run_abc123"}
```

```json
HTTP/1.1 200 OK
{"token":"trigger-scoped-public-token"}
```

The server first verifies the run belongs to the authenticated initiating user.

## 8. AI specification workflow

```mermaid
sequenceDiagram
  participant B as Specs tab
  participant API as Spec API
  participant DB as PostgreSQL
  participant T as Trigger.dev
  participant G as Gemini
  participant Blob as Private Blob
  participant L as Liveblocks

  B->>API: POST roomId + nodes + edges + chatHistory
  API->>API: Validate schema and edit access
  API->>T: Trigger generate-spec
  T-->>API: runId
  API->>DB: Create TaskRun
  API-->>B: 202 { runId }
  T->>L: Publish generating status
  T->>G: Generate technical Markdown
  G-->>T: Markdown
  T->>Blob: Upload specs/{projectId}/{specId}.md
  Blob-->>T: Private file URL
  T->>DB: Upsert ProjectSpec metadata
  T->>L: Publish completed status
  L-->>B: Realtime completion
```

### Start specification request

```http
POST /api/ai/spec
Content-Type: application/json

{
  "roomId":"cm_project123",
  "nodes":[
    {"id":"api","type":"rectangle","position":{"x":120,"y":80},"data":{"label":"API Gateway"}}
  ],
  "edges":[],
  "chatHistory":[
    {"role":"user","content":"Use a secure payment flow."}
  ]
}
```

```json
HTTP/1.1 202 Accepted
{"runId":"run_spec123"}
```

### Reissue specification token

```http
POST /api/ai/spec/token
Content-Type: application/json

{"runId":"run_spec123"}
```

```json
HTTP/1.1 200 OK
{"token":"trigger-scoped-public-token"}
```

## 9. Specification listing and download

```http
GET /api/projects/cm_project123/specs
```

```json
HTTP/1.1 200 OK
{
  "specs":[
    {
      "id":"cm_spec123",
      "createdAt":"2026-12-12T08:20:00.000Z",
      "filename":"project-spec-cm_spec123.md"
    }
  ]
}
```

```http
GET /api/projects/cm_project123/specs/cm_spec123/download
```

```http
HTTP/1.1 200 OK
Content-Type: text/markdown; charset=utf-8
Content-Disposition: attachment; filename="project-spec-cm_spec123.md"

# Payments Architecture

...private generated Markdown...
```

The route verifies both `projectId` and `specId`, checks project membership, and
streams only the matching private Blob object.

## 10. Error and status matrix

| Status | Meaning | Typical cause |
| ---: | --- | --- |
| `200` | Synchronous operation completed | Read/update/delete/token/download |
| `201` | Resource created | Project or collaborator creation |
| `202` | Background task accepted | Design/spec generation started |
| `400` | Invalid request | Malformed JSON, missing fields, invalid graph |
| `401` | Unauthenticated | Missing or invalid Clerk session |
| `403` | Authenticated but denied | No membership, view-only mutation, non-owner management |
| `404` | Resource absent | Project, collaborator, spec, or Blob not found |
| `500` | Server/provider failure | Database, Blob, Trigger, Liveblocks, or configuration failure |

AI tasks additionally publish terminal states to the shared feed so the browser
does not need to infer completion from a network timeout.

## 11. Deployment and runtime workflow

```mermaid
flowchart LR
  Git[GitHub main] --> Vercel[Vercel web deployment]
  Git --> TriggerDeploy[Trigger CLI deployment]
  Vercel --> EnvV[Vercel environment variables]
  TriggerDeploy --> EnvT[Trigger production secrets]
  Vercel --> API[AI API routes]
  API --> ProdT[Active Trigger worker]
  ProdT --> Gemini[Google Gemini]
  ProdT --> Live[Liveblocks]
  ProdT --> DB[(PostgreSQL)]
  ProdT --> Blob[(Vercel Blob)]
```

### Local development

```text
Terminal 1: npm run dev
Terminal 2: npm run dev:trigger
```

The app and local worker must use a Trigger Development key. A production key
cannot be consumed by the local worker. The scripts provide
`.trigger/localstorage.json` to avoid Node's repeated localStorage warning.

### Production checklist

1. Configure live Clerk keys and redirect/origin settings.
2. Configure PostgreSQL, Liveblocks, Blob, Gemini, and Trigger values.
3. Ensure Trigger production has `design-agent` and `generate-spec` registered.
4. Synchronize the four task runtime secrets: Blob, database, Gemini, and
   Liveblocks secrets. Do not synchronize Clerk or Trigger API keys as task secrets.
5. Deploy the Next.js app to Vercel.
6. Deploy the Trigger worker after the organization deployment limit permits it.
7. Smoke-test sign-in, project creation, view/edit sharing, canvas save, AI design,
   spec generation, and Markdown download.

## 12. Debugging decision tree

```mermaid
flowchart TD
  Start[AI action does not complete] --> API{Did API return 202?}
  API -- No --> APIError[Inspect Clerk, access, validation, Trigger config]
  API -- Yes --> Run{Is a Trigger run registered?}
  Run -- No --> Worker[Check task deployment/version and environment]
  Run -- Yes --> State{What is task state?}
  State -- PENDING_VERSION --> Deploy[Deploy task to active environment]
  State -- Failed --> Logs[Inspect task error and provider credentials]
  State -- Running --> Realtime{Is Liveblocks status visible?}
  Realtime -- No --> LiveCheck[Check room auth and Liveblocks secret]
  Realtime -- Yes --> Model{Did model output validate?}
  Model -- No --> Parse[Inspect repair/normalization diagnostics]
  Model -- Yes --> Canvas[Inspect graph mutation and autosave]
```

For a generic request failure, check in this order: browser Network response,
Vercel function log, Trigger run/task version, provider credentials, Liveblocks
room authorization, and finally database/Blob persistence.

## 13. Security checklist

- Never commit `.env.local`, production keys, or Trigger public tokens.
- Validate unknown JSON at every API boundary.
- Resolve authorization on the server for every project mutation.
- Scope collaborator updates, task runs, specs, and Blob downloads to a project.
- Give Liveblocks viewers read scopes only.
- Do not expose private Blob URLs to unauthorized clients.
- Keep AI mutation capabilities constrained to the validated action union.
- Use live Clerk keys and `CLERK_REQUIRE_LIVE_KEYS=true` in production.
