# Progress Tracker

Update this file whenever the current phase, active feature, or implementation state changes.

## Current Phase

- Editor foundation and collaboration infrastructure

## Current Goal

- Keep the Trigger-backed design agent reliable when Gemini returns semantically valid but non-canonical canvas enum values.

## Completed

- Design system foundation: installed shadcn/ui with Button, Card, Dialog, Input, Tabs, Textarea, and ScrollArea primitives.
- Installed Lucide React and added the reusable `cn()` helper in `lib/utils.ts`.
- Configured the dark-only Ghost AI color tokens and Tailwind mappings in `app/globals.css`.
- Editor chrome: added a sidebar-aware navbar and a floating, animated project sidebar with My Projects and Shared empty states.
- Verified the existing shadcn dialog composition supports title, description, and footer actions using the configured dark color tokens; no dialog instance is needed in this feature unit.
- Clerk authentication: added the provider with the dark theme and Ghost AI CSS-variable appearance overrides, protected routing, minimal sign-in and sign-up pages, root redirects, and the editor user menu.
- Editor workspace: mount the navbar and project sidebar inside the protected `/editor` route so Clerk account settings and logout are available after sign-up.
- Editor home: added the empty workspace prompt and `New Project` CTA.
- Project dialogs: added create, rename, and destructive delete dialogs with live slug preview, autofocus, Enter submission, and local loading state.
- Mock project actions: added owned-project rename/delete controls, shared-project action hiding, create/rename/delete local updates, and mobile sidebar scrim dismissal.
- Documentation alignment: corrected the context methodology prompts and template-copy instructions, and aligned project and architecture storage guidance around Vercel Blob with Prisma URL references.
- Prisma foundation: added the Prisma 7 PostgreSQL multi-file schema, generated client output at `app/generated/prisma`, and a typed cached singleton in `lib/prisma.ts` with direct-driver and Accelerate URL branches.
- Environment configuration: consolidated the existing Clerk variables and a replaceable local PostgreSQL `DATABASE_URL` into the ignored `.env` file.
- Project APIs: added authenticated list/create/rename/delete route handlers backed by Prisma, with Clerk owner checks and consistent `401`, `403`, `404`, and `400` responses.
- Editor home wiring: replaced mock project state with server-loaded owned/shared projects, added API-backed create/rename/delete actions, room ID preview, project navigation, refresh behavior, and active-workspace redirect handling.
- Project list hierarchy refinement: removed internal CUID/room identifiers from project cards and replaced them with stable personal/shared workspace labels; identifiers remain available only in the creation preview where they have operational context.
- Workspace shell: added the server-protected `/editor/[roomId]` route, Clerk owner/collaborator access helper, access-denied state, project-aware navbar, active-room sidebar highlighting, canvas placeholder, and AI sidebar placeholder.
- Share dialog: added owner-managed collaborator listing, email invitations, removals, Clerk name/avatar enrichment with email fallback, read-only collaborator access, and temporary project-link copy feedback.
- Liveblocks setup: added typed Presence and UserMeta definitions, a cached server client, deterministic cursor colors, and the authenticated project-room token endpoint.
- Base collaborative canvas: replaced the workspace placeholder with a Liveblocks provider, room provider, suspense/error states, synced React Flow nodes and edges, cursors, minimap, loose connections, fit-to-view, and a dot-pattern background.
- Shape panel: added a bottom-center draggable shape toolbar, validated shape-and-size payloads, shared drop-created nodes with generated IDs and default data, and a basic bordered canvas-node renderer.
- Canvas shape rendering fix: the custom node renderer now uses persisted shape data for distinct rectangle, diamond, circle, pill, cylinder, and hexagon visuals.
- Node shape renderer and drag preview: added CSS rectangle, pill, and circle surfaces, scalable SVG diamond, cylinder, and hexagon surfaces, selected-state borders, and a cursor-attached ghost preview with drop/cancel cleanup.
- Connection UX refinement: configured smooth-step shared edges with muted arrowheads, a restrained cyan active connection line, and a larger invisible edge hit area.
- Node editing: added selected-node resize handles with an 80x48 minimum, a centered empty-label placeholder, inline textarea editing on double-click, live label updates, blur/Escape completion, and canvas interaction guards.
- Node color toolbar: added a selected-node floating toolbar with all predefined color pairs, active swatch states, text-color hover glows, interaction guards, and collaborative background/text color updates.
- Edge behavior: added the custom smooth-step canvas edge with rounded light strokes, arrowheads, dimmed/active hover states, wide interaction targets, four-sided node connections, and inline collaborative edge label editing.
- Connection handle correction: restored four-sided hover-revealed handles as small white dots with dark borders and ensured their stacking keeps them available for loose-mode connections.
- Canvas ergonomics: added the bottom-left zoom and history control bar, animated React Flow zoom actions, Liveblocks undo/redo state, editable-field-safe keyboard shortcuts, and removed the minimap.
- Connection handle routing fix: gave all four loose-mode handles stable side IDs and source semantics so drag direction is preserved and edges attach to the exact side used.
- Starter template library: added three predefined diagrams, a scrollable import modal with lightweight SVG previews, a navbar entry point, and collaborative canvas replacement with fit-to-view after import.
- Presence avatars and cursors: added room-only collaborator avatars with Clerk current-user separation, five-avatar overflow handling, shared cursor colors, and Liveblocks cursor broadcasting/rendering.
- AI sidebar shell: extracted the room sidebar into a controlled floating component with AI Architect and Specs tabs, local prompt UI, starter chips, and a static spec card.
- Canvas interaction fixes: edge labels now remain editable while edit mode is active, and the canvas supports Shift-drag partial selection plus Delete/Backspace removal for multiple nodes.
- Autosave correctness fix: debounced canvas snapshots now serialize through a save queue so stale in-flight requests cannot mark newer edits as saved in the active editor.
- User guide: added a navbar guide dialog covering project navigation, canvas editing, keyboard shortcuts, selection/deletion, templates, autosave, collaboration, and the current AI/Specs workspace state.
- User guide visual refinement: widened the guide dialog, added a responsive spacious card layout, improved section hierarchy, and added topic chips and keyboard-key styling.
- Trigger.dev setup: installed the latest matching v4.9.7 SDK, build package, and CLI, configured project `proj_ecmkvzvydrarvxewwujj`, added the `trigger/hello-world` smoke task, the `dev:trigger` script, local-state ignore rules, and setup documentation.
- Trigger task layout correction: moved the smoke task and design agent into the root `trigger/` directory required by the feature specifications, updated Trigger discovery, and updated all application and documentation references.
- Trigger CLI reliability fix: installed the matching CLI locally and use its `trigger` binary so development and login no longer depend on a corrupted `npx` cache directory.
- Design agent backend wiring: added the `TaskRun` Prisma model and migration, authenticated design-task trigger route, run-ownership token route, and minimal `design-agent` Trigger.dev task with prompt and room context echoing.
- Full design agent: added Gemini structured action planning, Liveblocks Flow mutations for all requested node/edge actions, shared AI status messages, ephemeral Ghost AI presence, prompt submission, and error cleanup.
- Shared AI presence state: added the typed `ai-status-feed`, validated feed messages, shared AI thinking state in the sidebar, generation-aware input controls, and thinking spinners in live cursor badges.
- Sidebar chat feed: added the room-scoped `ai-chat` feed, validated sender/role/content/timestamp messages, ordered rendering with sender and time, successful-send clearing, and inline send errors without triggering AI tasks.
- Design-agent frontend wiring: submits prompts through the existing design route, tracks scoped Trigger runs with `useRealtimeRun`, shows active status-feed progress, and publishes final or error AI messages to `ai-chat`.
- Design-agent start failure fix: applied the pending `20261211120000_add_task_runs` migration to the configured PostgreSQL database so design requests can persist run ownership and return their scoped realtime token.
- Design-agent start diagnostics: the design route now logs failed startup details server-side and returns the underlying development error instead of hiding every startup failure behind one generic message.
- Trigger credential validation: diagnosed the startup ByteString error as a masked non-ASCII `TRIGGER_SECRET_KEY` in `.env.local`; the design route now rejects malformed credentials with an actionable message before making the Trigger request.
- Gemini structured-output reliability fix: disabled provider-side schema transmission for the design agent because the nested action union exceeds Gemini's schema state limit; the AI SDK still validates the generated JSON locally.
- Gemini schema bypass hardening: switched the design agent to schema-free JSON output and explicit local Zod validation, ensuring the complex action schema is never sent to Gemini.
- Node 24/26 localStorage warning cleanup: run Next.js and Trigger.dev scripts with a project-local `--localstorage-file` so the experimental warning does not appear as a worker error.
- Spec UI integration: replaced the Specs placeholder with a compact project-spec metadata list, selected-spec Markdown preview dialog, and secure download actions in the AI sidebar; preview content is fetched through the existing download route and rendered with `marked`.
- Spec workspace completion: added the authenticated project-spec metadata list route, wired the Specs tab's Generate spec action to the current shared canvas and chat feed, subscribed to the scoped Trigger run, and refreshes saved specs after successful persistence.
- Specs and sharing fixes: opted download links out of Base UI native-button enforcement, normalized collaborator email matching across project lists and Liveblocks access, and made repeated mixed-case invites resolve to one collaborator record.
- Modern workspace and access controls: refreshed the dark workspace surfaces and contrast tokens, added owner-managed view/edit collaborator access, enforced read-only Liveblocks/API permissions, and disabled mutating canvas/AI controls for view-only members.

## In Progress

- None.

## Next Up

- Validate live spec generation with the configured Trigger.dev, Gemini, Liveblocks, and Vercel Blob credentials.

## Open Questions

- `NEXT_PUBLIC_CLERK_SIGN_IN_URL` and `NEXT_PUBLIC_CLERK_SIGN_UP_URL` are not currently configured. The auth routes safely fall back to `/sign-in` and `/sign-up`; add the existing deployment values when they become available.
- Project data and dialog mutations are intentionally mock-only for this feature unit; API and persistence integration are deferred.
- `LIVEBLOCKS_SECRET_KEY` must be provided in the runtime environment before the Liveblocks auth endpoint can issue room tokens.
- `TRIGGER_SECRET_KEY` must be the complete ASCII Development API key in `.env.local` when application code starts Trigger.dev runs; masked values containing `…` are invalid, and the Trigger.dev CLI must be authenticated before the worker can register tasks.
- Live end-to-end spec generation still depends on valid Trigger.dev, Gemini, Liveblocks, PostgreSQL, and Vercel Blob runtime credentials.

## Architecture Decisions

- UI primitives are generated with the shadcn CLI and remain unmodified after generation.
- The application is dark-only: all shadcn semantic variables resolve to the Ghost AI dark token set, and the root HTML element always carries the `dark` class.
- Clerk protects non-auth routes in `proxy.ts`; sign-in and sign-up URLs resolve from the existing Clerk URL variables when available, otherwise their local route paths are used.
- Project dialogs use a dedicated client hook for dialog, form, and loading state; mock projects remain local until the project API feature is implemented.
- Generated canvas snapshots and Markdown specs are stored in Vercel Blob; PostgreSQL stores metadata and the corresponding blob URL references.
- Prisma 7 is the selected ORM runtime; the database connection is read from `DATABASE_URL` by `prisma.config.ts` and `lib/prisma.ts`.
- Project API route handlers use the Clerk `userId` as `Project.ownerId`; authenticated non-owners receive `403` for mutations.
- API requests pass through Clerk middleware without redirect protection so route handlers can return API-appropriate `401` responses.
- The editor home loads project lists in the server page; client code is limited to dialog mutations, navigation, and refreshes.
- Project IDs are used as workspace route and future Liveblocks room identifiers; room previews use a slugified name with a short unique suffix.
- Workspace access is resolved server-side from the Clerk user ID and normalized primary email against project ownership or collaborator email, including collaborator access level.
- The workspace page remains server-side; `CollaborativeCanvas` is the client boundary for Liveblocks and React Flow, receiving the project room ID as a serializable prop.
- Shape drops use React Flow screen-to-canvas coordinate conversion and the Liveblocks Flow node-add change, so new nodes are shared room state.
- Collaborator records remain email-based; Clerk Backend API data enriches display names and avatars without introducing a local user table.
- Liveblocks room IDs are project IDs. Rooms are private by default; verified owners and edit collaborators receive write access while view collaborators receive read access.
- Share invite/remove mutations require project ownership server-side; collaborator sessions can only read the collaborator list.
- Shape previews reuse the canvas shape surface, render at the dropped node's default dimensions, and use a transparent native drag image so the cursor-attached overlay is the only visible preview.
- Node resizing uses React Flow dimension changes with an 80x48 minimum; label editing emits collaborative node replacement changes through the existing Liveblocks flow handler.
- Node colors remain represented by the existing `CanvasNodeData.color` key; the renderer derives each node's paired background and text colors from `NODE_COLORS`, while toolbar changes use the existing collaborative node replacement flow.
- Canvas edges use the existing `CanvasEdge` type with a serializable string `label`; the custom renderer positions labels from `getSmoothStepPath`, and label changes use collaborative `EdgeReplaceChange` updates without server calls.
- Canvas multi-selection uses React Flow's Shift selection key with partial overlap semantics; both Delete and Backspace use the existing collaborative deletion handler.
- Canvas ergonomics controls call the existing React Flow instance with short animations, while undo/redo remains backed by the existing Liveblocks room history hooks.
- Loose-mode node connections use uniquely identified source handles on all four sides; React Flow uses the starting handle as the edge source and the exact destination handle for attachment.
- Presence UI is mounted inside the Liveblocks-backed room canvas only; the shared editor navbar and editor home remain unchanged.
- Shared presence uses `cursor` and `thinking`; cursor coordinates are stored in React Flow canvas space and rendered through `ViewportPortal` for pan and zoom alignment.
- The AI sidebar remains parent-controlled through `isAiSidebarOpen`; collaborative chat and AI status use Liveblocks feeds, while the Specs tab fetches project-spec metadata through its API and retrieves Markdown preview/download content through the authenticated project/spec route.
- Trigger.dev tasks live under `trigger/`, and `trigger.config.ts` targets that directory and the configured project reference directly; API secrets remain environment-only.
- The design agent uses `@liveblocks/react-flow/node` for server-side mutations against the same `flow` storage key used by the client, and publishes validated messages to the `ai-status-feed` alongside `ghost-ai` ephemeral presence.
- The Liveblocks room provider wraps the workspace canvas and AI sidebar together so feed messages and AI presence are consumed from the same collaborative room.
- Sidebar chat uses a dedicated `ai-chat` feed; `ai-status-feed` remains reserved for AI progress messages and is never mixed with user chat data.
- The design route returns a run-scoped public token with the run ID so the client can subscribe directly to that run without exposing Trigger credentials.

## Session Notes

- ESLint and TypeScript validation pass after the design-system installation.
- ESLint and TypeScript validation pass after adding the editor navbar and project sidebar.
- ESLint, TypeScript, and the production build pass after the Clerk authentication implementation.
- ESLint, TypeScript, and the production build pass after mounting the Clerk user menu in the protected editor workspace.
- ESLint, TypeScript, and diff checks pass after implementing project dialogs and sidebar actions. The production build is blocked in this environment by the existing `next/font` Google Fonts fetch failing offline.
- Targeted ESLint, TypeScript, and diff checks pass after fixing project-list scrolling, slug validation, methodology guidance, and artifact-storage documentation. Mobile visual verification was blocked because `/editor` redirects to Clerk sign-in.
- Prisma contract emission, ESLint, TypeScript, and diff checks pass after fixing the Prisma 8 schema-path initialization and generated-file imports. `DATABASE_URL` still needs to be supplied before database connectivity or migrations can be verified.
- Prisma schema validation, client generation, ESLint, TypeScript, and the initial migration pass for the project models. The migration was applied successfully to the configured PostgreSQL database.
- Project API ESLint and TypeScript validation pass. The production build remains blocked by the existing offline Google Fonts fetch in `next/font`, unrelated to the API routes.
- Editor home wiring ESLint, TypeScript, and diff checks pass. The production build remains blocked by the existing offline Google Fonts fetch in `next/font`.
- Workspace shell ESLint, TypeScript, and diff checks pass. The production build remains blocked by the existing offline Google Fonts fetch in `next/font`.
- Workspace access rendering now places Clerk request-time identity lookup behind a `Suspense` boundary with a route loading fallback for Next.js Cache Components.
- Share dialog and collaborator API ESLint, TypeScript, and diff checks pass. The production build remains blocked by the existing offline Google Fonts fetch in `next/font`.
- Share dialog usability: grouped invite and access sections, added explicit collaborator actions, owner/view-only context, collaborator counts, clearer loading/empty/error states, and responsive controls.
- Workspace visual refresh: aligned the project workspace shell with the reference layout using a three-column rounded panel design, grid canvas background, compact project navbar actions, cyan primary buttons, and a structured AI Copilot placeholder.
- Workspace navbar refinement: removed the redundant panel toggle glyph from the AI button while preserving its toggle behavior.
- PostgreSQL SSL configuration: made `sslmode=verify-full` explicit in local environment URLs to avoid the upcoming `pg` SSL-mode alias warning.
- Liveblocks setup validation: ESLint, TypeScript, and the production build pass with network access; the sandbox-only build attempt remains blocked by the existing Google Fonts fetch.
- Base collaborative canvas validation: ESLint, TypeScript, diff checks, and the production build pass with network access.
- Shape panel validation: ESLint, TypeScript, diff checks, and the production build pass with network access.
- Liveblocks auth payload fix: aligned the endpoint with the installed client’s `{ room }` request field while retaining `{ roomId }` compatibility.
- Canvas shape rendering validation: ESLint and TypeScript pass after adding palette-backed CSS and inline SVG shape surfaces.
- Node shape and drag preview validation: ESLint, TypeScript, diff checks, and the production build pass after adding selected-state borders, scalable SVGs, and drag preview cleanup.
- Connection UX validation: ESLint and TypeScript pass after configuring React Flow smooth-step edge and connection-line styling.
- Project sidebar toggle fix: corrected the workspace-mode closed state so the left project panel is removed from the desktop layout when toggled closed.
- Node editing validation: ESLint, TypeScript, and the production build pass after adding collaborative resize and inline label editing behavior.
- Node color toolbar validation: ESLint, TypeScript, and the production build pass after adding selected-node palette controls and collaborative color updates.
- Edge behavior validation: ESLint, TypeScript, and the production build pass after adding custom edge routing, interaction styling, and collaborative inline labels.
- Connection handle correction validation: ESLint, TypeScript, and the production build pass after restoring hover visibility, dark borders, and handle stacking.
- Canvas ergonomics validation: ESLint, TypeScript, and the production build pass after adding the control bar, keyboard shortcuts, Liveblocks history controls, and minimap removal.
- Connection handle routing validation: diff checks, ESLint, TypeScript, and the production build pass after correcting direction, side attachment, and multi-side handle selection.
- Starter template validation: ESLint, TypeScript, and the production build pass after adding the static template library, SVG previews, navbar entry point, and collaborative replacement flow.
- Presence validation: ESLint, TypeScript, and the production build pass after adding room-only participant avatars, Clerk user separation, and Liveblocks cursors.
- AI sidebar validation: ESLint, TypeScript, and the production build pass after extracting the controlled sidebar and adding the requested chat/spec shell.
- Canvas autosave: reused `Project.canvasJsonPath`, installed `@vercel/blob`, added authenticated Blob-backed canvas save/load routes, added debounced autosave with saving/saved/error status, hydrated empty rooms from saved snapshots without replacing active room content, and added the navbar save indicator.
- Canvas autosave validation: ESLint and TypeScript pass, and the production build passes after removing Next.js 16 Cache Components-incompatible route segment exports from the Blob route.
- Canvas interaction and autosave correction validation: TypeScript and production build pass; ESLint reports only the existing `no-img-element` warning in the presence avatar component.
- User guide validation: TypeScript and production build pass; ESLint reports only the existing `no-img-element` warning in the presence avatar component.
- User guide visual refinement validation: TypeScript and production build pass; ESLint reports only the existing `no-img-element` warning in the presence avatar component.
- Trigger.dev setup validation: TypeScript, ESLint, production build, package-version checks, and the local CLI smoke check pass; dashboard registration remains pending the user’s CLI login.
- Design agent backend validation: Prisma schema validation and client generation pass, TypeScript and ESLint pass, the production build lists both new API routes, Trigger CLI task discovery is available, and the configured PostgreSQL database reports all migrations applied.
- Full design agent validation: TypeScript, ESLint, production build, and Trigger CLI task discovery pass; the existing presence avatar warning remains the only lint warning, and live Gemini/Liveblocks execution requires the configured runtime credentials and connected services.
- Trigger source-layout validation: root `trigger/` now contains `design-agent.ts` and `hello-world.ts`; the API type import, Trigger config, README, and architecture notes all point to the same task directory.
- Trigger tooling validation: ignored generated `.trigger/**` bundles from ESLint; TypeScript, ESLint, and the production build pass, while Trigger worker startup is blocked only by the existing CLI authentication connection error.
- Shared AI presence validation: TypeScript and the production build pass; ESLint reports only the existing presence avatar `<img>` warning.
- Sidebar chat validation: TypeScript, ESLint, and the production build pass; the existing presence avatar `<img>` warning remains the only lint warning.
- Design-agent frontend validation: TypeScript, ESLint, and the production build pass; the existing presence avatar `<img>` warning remains the only lint warning.
- Design-agent startup diagnosis: the generic sidebar error was caused by the unapplied `TaskRun` migration after the Trigger run was created; the migration is now applied and the API exposes development diagnostics for future startup failures.
- Trigger credential diagnosis: the reported ByteString failure came from a non-ASCII masked placeholder in `TRIGGER_SECRET_KEY`; validation now explains that the complete ASCII Development API key is required.
- Gemini model compatibility fix: updated the design agent from retired `gemini-2.5-flash` to `gemini-3.5-flash-lite`, which is supported for new Gemini API users.
- Gemini schema failure diagnosis: the worker was healthy and the task started successfully, but Gemini rejected the provider-generated action schema before model generation; the design agent now uses JSON mode with local `Output.object` validation and an explicit JSON contract in its prompt.
- Gemini schema retry diagnosis: the earlier `structuredOutputs: false` change could still leave the AI SDK object-output path involved; schema-free `Output.json()` plus local validation now removes provider schema generation entirely.
- Local development warning validation: the Node `--localstorage-file` flag successfully removes the repeated localStorage warning from the Next.js and Trigger.js command paths.
- Spec generation validation: TypeScript, ESLint, and the production build pass; the existing presence avatar `<img>` warning remains the only lint warning, and Trigger worker startup remains blocked by the existing CLI authentication connection error.
- Spec generation backend: added room-authorized `POST /api/ai/spec`, persisted `TaskRun` ownership tracking, one-hour `POST /api/ai/spec/token` access tokens, and the Zod-validated Gemini-backed `generate-spec` task with realtime metadata and plain Markdown output.
- Spec persistence and download: added the `ProjectSpec` Prisma metadata model and migration, private Blob upload at `specs/{projectId}/{specId}.md`, and an authenticated project/spec-scoped Markdown attachment route.
- Spec persistence validation: Prisma schema validation, client generation, migration deployment, TypeScript, ESLint, and the production build pass; the existing presence avatar `<img>` warning remains the only lint warning.
- Spec UI integration validation: targeted TypeScript and ESLint checks plus the production build pass; the project-spec metadata list endpoint is now available for the Specs tab.
- Specs and collaborator access fix validation: TypeScript, ESLint, and the production build pass after correcting Base UI download-link semantics and case-insensitive collaborator access matching; the existing presence avatar `<img>` warning remains the only lint warning.
- Modern UI and collaborator access validation: Prisma migration deployment, TypeScript, ESLint, and the production build pass; the existing presence avatar `<img>` warning remains the only lint warning.
- Workspace viewport fix: changed the editor shell to an exact dynamic viewport height and clipped only the outer workspace/header overflow so internal sidebar and dialog scrolling remains available.
- Design-agent action-plan normalization: mapped Gemini aliases such as `rounded` and `gray` to the supported canvas `pill` and `neutral` values before strict validation, added exact-enum prompt guidance, and retained actionable validation diagnostics.
- Design-agent normalization validation: targeted ESLint, TypeScript, and the production build pass after reproducing the failing e-commerce plan shape.
- Design-agent enum fallback hardening: canonicalized common semantic color aliases such as `yellow`, `amber`, `fuchsia`, and `indigo`, and safely fallback unknown model color/shape strings to `neutral`/`rectangle` while retaining strict structural validation.
- Design-agent fallback validation: ESLint, TypeScript, and the production build pass after reproducing a second unsupported-color failure from the local worker.
- Design-agent action discriminator fix: normalized Gemini action-type aliases (`createNode`, snake_case forms, create/delete/connect shorthand, and common field aliases) into the canonical action union before validation; the model prompt now explicitly requires the canonical `type` discriminator, and incomplete/unsafe actions remain rejected before Liveblocks mutation.
- Design-agent malformed JSON recovery: removed AI SDK provider-side `Output.json()` parsing so malformed Gemini text is recoverable locally, repaired the observed stray-quote numeric JSON corruption and common formatting issues, coerced numeric coordinates/sizes before validation, and added one bounded model repair pass before any canvas mutation.
- Branding and Clerk production readiness: added Ghost AI SVG browser and Apple icons, explicit metadata icon links, environment-driven Clerk redirect URLs, and a shared Clerk configuration guard that allows test keys locally, warns on Vercel production builds, and rejects test credentials when `CLERK_REQUIRE_LIVE_KEYS=true`; added a safe `.env.example` and deployment guidance without committing secrets.
- Vercel Clerk build fix: changed the production-key guard from an unconditional `VERCEL_ENV=production` build failure to a single actionable warning; explicit `CLERK_REQUIRE_LIVE_KEYS=true` still fails fast, while the Vercel-equivalent production build completes successfully.
- Vercel entry-route fix: allowed the public root route through Clerk middleware so `app/page.tsx` can perform its authenticated redirect to `/editor` or `/sign-in`; this prevents the deployment root from being rewritten as a signed-out 404.
- Development AI run fix: detected that a production Trigger key cannot be consumed by the local development worker; centralized environment-aware Trigger key validation for design/spec routes and updated the AI sidebar to stop treating realtime subscription errors as an active run.
- Trigger pending-version diagnosis: confirmed the production design run is accepted by the API but remains `PENDING_VERSION` with no task trace because the `design-agent` task has not been deployed to the active Trigger production environment; the AI UI now reports this state instead of showing an indefinite spinner.
- Trigger production indexing fix: changed spec-task Prisma loading to a lazy import and made the shared Prisma singleton initialize on first database operation, so Trigger production can index/register all task files without requiring `DATABASE_URL` during deployment while application requests still validate the database configuration when used.
- Trigger production runtime configuration: added an allowlisted `syncEnvVars` build extension for the task-only Blob, database, Google AI, and Liveblocks secrets so production task runs receive the credentials they need without syncing Clerk or Trigger credentials.
- Design completion chat delivery: moved AI success and failure messages into the Trigger design task's Liveblocks chat-feed write path so completion messages persist for the room and are visible to all collaborators; the client now only finalizes run state.
- Design completion migration fallback: tagged AI result messages with their Trigger run ID and retained a delayed client fallback that only writes when the shared task message was not received, preventing duplicates while older workers are being replaced.
- Modular server boundaries: moved configuration, project access/query/collaborator services, and spec-generation contracts into domain folders under `lib/`; retained root re-export facades for compatibility. TypeScript, ESLint, and the production build pass.
- Responsive workspace refinement: added mobile-first navigation and overlay panels, narrow-screen panel defaults, touch-friendly tap-to-add canvas shapes, responsive dialogs/specs/share layouts, and safe canvas-control spacing. TypeScript, ESLint, and the production build pass.
