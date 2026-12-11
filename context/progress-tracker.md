# Progress Tracker

Update this file whenever the current phase, active feature, or implementation state changes.

## Current Phase

- Editor foundation and collaboration infrastructure

## Current Goal

- Implement canvas autosave and saved-state loading for collaborative project workspaces.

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
- Trigger.dev setup: installed the matching v4.9.7 SDK and build package, added environment-driven project configuration, a `hello-world` smoke task, the `dev:trigger` script, local-state ignore rules, and setup documentation.
- Trigger CLI reliability fix: installed the matching CLI locally and use its `trigger` binary so development and login no longer depend on a corrupted `npx` cache directory.

## In Progress

- None.

## Next Up

- Await the next feature specification.

## Open Questions

- `NEXT_PUBLIC_CLERK_SIGN_IN_URL` and `NEXT_PUBLIC_CLERK_SIGN_UP_URL` are not currently configured. The auth routes safely fall back to `/sign-in` and `/sign-up`; add the existing deployment values when they become available.
- Project data and dialog mutations are intentionally mock-only for this feature unit; API and persistence integration are deferred.
- `LIVEBLOCKS_SECRET_KEY` must be provided in the runtime environment before the Liveblocks auth endpoint can issue room tokens.
- `TRIGGER_PROJECT_REF` and `TRIGGER_SECRET_KEY` must be provided in `.env.local`, and the Trigger.dev CLI must be authenticated before the worker can register tasks.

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
- Workspace access is resolved server-side from the Clerk user ID and primary email against project ownership or collaborator email.
- The workspace page remains server-side; `CollaborativeCanvas` is the client boundary for Liveblocks and React Flow, receiving the project room ID as a serializable prop.
- Shape drops use React Flow screen-to-canvas coordinate conversion and the Liveblocks Flow node-add change, so new nodes are shared room state.
- Collaborator records remain email-based; Clerk Backend API data enriches display names and avatars without introducing a local user table.
- Liveblocks room IDs are project IDs. Rooms are private by default, and the authenticated endpoint grants a verified project member write access for that room.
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
- The AI sidebar remains parent-controlled through `isAiSidebarOpen`; its chat and spec content are local UI-only state until backend workflows are implemented.
- Trigger.dev tasks live under `trigger/`, while `trigger.config.ts` reads the project reference from `TRIGGER_PROJECT_REF` so no cloud project identifier is committed to source.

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
- Trigger.dev setup validation: TypeScript, ESLint, production build, and the pinned CLI help smoke check pass; cloud registration remains blocked until the user supplies Trigger.dev project credentials and completes CLI login.
