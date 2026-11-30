# Progress Tracker

Update this file whenever the current phase, active feature, or implementation state changes.

## Current Phase

- Foundation setup

## Current Goal

- Establish the dark design system and install the required shadcn/ui primitives.

## Completed

- Design system foundation: installed shadcn/ui with Button, Card, Dialog, Input, Tabs, Textarea, and ScrollArea primitives.
- Installed Lucide React and added the reusable `cn()` helper in `lib/utils.ts`.
- Configured the dark-only Ghost AI color tokens and Tailwind mappings in `app/globals.css`.

## In Progress

- None yet.

## Next Up

- Define the first application feature unit on top of the completed design-system foundation.

## Open Questions

- Add unresolved product or implementation questions here.

## Architecture Decisions

- UI primitives are generated with the shadcn CLI and remain unmodified after generation.
- The application is dark-only: all shadcn semantic variables resolve to the Ghost AI dark token set, and the root HTML element always carries the `dark` class.

## Session Notes

- ESLint and TypeScript validation pass after the design-system installation.
