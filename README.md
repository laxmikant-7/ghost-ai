# Ghost AI

Ghost AI is a collaborative architecture workspace. Users create projects,
draw software architecture on a React Flow canvas, invite collaborators with
view/edit access, ask an AI agent to update the canvas, and generate downloadable
technical specifications.

The complete interview-ready project guide is in [`report.md`](./report.md), and
the visual request/response reference is in [`workflows.md`](./workflows.md).

This application is built with Next.js, TypeScript, Clerk, Prisma/PostgreSQL,
Liveblocks, React Flow, Trigger.dev, Google Gemini, and Vercel Blob.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

# ghost-ai

## Production deployment

The local `.env.local` file is ignored and must never be committed. Configure the
following variables in the production deployment environment:

```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_your_production_key
CLERK_SECRET_KEY=sk_live_your_production_key
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/editor
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/editor
NEXT_PUBLIC_CLERK_AFTER_SIGN_OUT_URL=/sign-in
CLERK_REQUIRE_LIVE_KEYS=true
```

Create the live keys in the Clerk production instance and add the deployed
application URL to Clerk's allowed origins and redirect settings. The app rejects
test keys whenever `CLERK_REQUIRE_LIVE_KEYS=true`; Vercel production builds also
print a warning when test keys are configured. Set that flag in the Production
environment so a development Clerk instance cannot serve real users accidentally.
Copy `.env.example` as a starting point for local setup.

## Trigger.dev

Trigger.dev is configured for durable background tasks in the `trigger/` directory.
The worker contains the `design-agent` and `generate-spec` tasks used by the
application.

1. The project is configured for project reference `proj_ecmkvzvydrarvxewwujj`.
2. Add a Development API key to `.env.local`:

```env
TRIGGER_SECRET_KEY=tr_dev_sk_your_development_key
```

The local Next.js app and `npm run dev:trigger` worker must use a `tr_dev_` key
together. A `tr_prod_` key sends runs to Trigger.dev production, where the local
worker cannot receive them; the app now reports this configuration error instead
of leaving the AI panel in a permanent loading state.

Use the complete ASCII key from Trigger.dev. Do not paste a dashboard-masked value
containing `…` or another typographic placeholder; that value cannot be sent as an
HTTP header.

3. Authenticate the CLI once:

```bash
npm exec -- trigger login
```

4. Run the Next.js app and Trigger.dev worker in separate terminals:

```bash
npm run dev
npm run dev:trigger
```

The worker should register `design-agent` and `generate-spec` in the development
dashboard. See [`report.md`](./report.md) for the system design, API contract,
data model, workflows, deployment notes, and interview questions.
