# Progress Tracker

Update this file whenever the current phase, active feature, or implementation state changes.

## Current Phase

- Authentication

## Current Goal

- Add Clerk authentication, auth pages, route protection, and the editor user menu.

## Completed

- Design system foundation: installed shadcn/ui with Button, Card, Dialog, Input, Tabs, Textarea, and ScrollArea primitives.
- Installed Lucide React and added the reusable `cn()` helper in `lib/utils.ts`.
- Configured the dark-only Ghost AI color tokens and Tailwind mappings in `app/globals.css`.
- Editor chrome: added a sidebar-aware navbar and a floating, animated project sidebar with My Projects and Shared empty states.
- Verified the existing shadcn dialog composition supports title, description, and footer actions using the configured dark color tokens; no dialog instance is needed in this feature unit.
- Clerk authentication: added the provider with the dark theme and Ghost AI CSS-variable appearance overrides, protected routing, minimal sign-in and sign-up pages, root redirects, and the editor user menu.
- Editor workspace: mount the navbar and project sidebar inside the protected `/editor` route so Clerk account settings and logout are available after sign-up.

## In Progress

- None.

## Next Up

- Build the editor workspace inside the protected `/editor` route.

## Open Questions

- `NEXT_PUBLIC_CLERK_SIGN_IN_URL` and `NEXT_PUBLIC_CLERK_SIGN_UP_URL` are not currently configured. The auth routes safely fall back to `/sign-in` and `/sign-up`; add the existing deployment values when they become available.

## Architecture Decisions

- UI primitives are generated with the shadcn CLI and remain unmodified after generation.
- The application is dark-only: all shadcn semantic variables resolve to the Ghost AI dark token set, and the root HTML element always carries the `dark` class.
- Clerk protects non-auth routes in `proxy.ts`; sign-in and sign-up URLs resolve from the existing Clerk URL variables when available, otherwise their local route paths are used.

## Session Notes

- ESLint and TypeScript validation pass after the design-system installation.
- ESLint and TypeScript validation pass after adding the editor navbar and project sidebar.
- ESLint, TypeScript, and the production build pass after the Clerk authentication implementation.
- ESLint, TypeScript, and the production build pass after mounting the Clerk user menu in the protected editor workspace.
