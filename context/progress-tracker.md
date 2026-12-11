# Progress Tracker

Update this file whenever the current phase, active feature, or implementation state changes.

## Current Phase

- Editor foundation

## Current Goal

- Build the editor workspace inside the protected `/editor` route.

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

## In Progress

- None.

## Next Up

- Build the collaborative canvas inside the project workspace.

## Open Questions

- `NEXT_PUBLIC_CLERK_SIGN_IN_URL` and `NEXT_PUBLIC_CLERK_SIGN_UP_URL` are not currently configured. The auth routes safely fall back to `/sign-in` and `/sign-up`; add the existing deployment values when they become available.
- Project data and dialog mutations are intentionally mock-only for this feature unit; API and persistence integration are deferred.

## Architecture Decisions

- UI primitives are generated with the shadcn CLI and remain unmodified after generation.
- The application is dark-only: all shadcn semantic variables resolve to the Ghost AI dark token set, and the root HTML element always carries the `dark` class.
- Clerk protects non-auth routes in `proxy.ts`; sign-in and sign-up URLs resolve from the existing Clerk URL variables when available, otherwise their local route paths are used.
- Project dialogs use a dedicated client hook for dialog, form, and loading state; mock projects remain local until the project API feature is implemented.
- Generated canvas snapshots and Markdown specs are stored in Vercel Blob; PostgreSQL stores metadata and the corresponding blob URL references.
- Prisma 7 is the selected ORM runtime; the database connection is read from `DATABASE_URL` by `prisma.config.ts` and `lib/prisma.ts`.

## Session Notes

- ESLint and TypeScript validation pass after the design-system installation.
- ESLint and TypeScript validation pass after adding the editor navbar and project sidebar.
- ESLint, TypeScript, and the production build pass after the Clerk authentication implementation.
- ESLint, TypeScript, and the production build pass after mounting the Clerk user menu in the protected editor workspace.
- ESLint, TypeScript, and diff checks pass after implementing project dialogs and sidebar actions. The production build is blocked in this environment by the existing `next/font` Google Fonts fetch failing offline.
- Targeted ESLint, TypeScript, and diff checks pass after fixing project-list scrolling, slug validation, methodology guidance, and artifact-storage documentation. Mobile visual verification was blocked because `/editor` redirects to Clerk sign-in.
- Prisma contract emission, ESLint, TypeScript, and diff checks pass after fixing the Prisma 8 schema-path initialization and generated-file imports. `DATABASE_URL` still needs to be supplied before database connectivity or migrations can be verified.
- Prisma schema validation, client generation, ESLint, TypeScript, and the initial migration pass for the project models. The migration was applied successfully to the configured PostgreSQL database.
