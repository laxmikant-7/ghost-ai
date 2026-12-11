This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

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

## Trigger.dev

Trigger.dev is configured for durable background tasks in the `trigger/` directory.
The repository includes a `hello-world` smoke task so the worker setup can be checked
before adding the AI generation and specification workflows.

1. Create or select a Trigger.dev project and copy its project reference.
2. Add the project reference and a Development API key to `.env.local`:

```env
TRIGGER_PROJECT_REF=proj_your_project_reference
TRIGGER_SECRET_KEY=tr_dev_sk_your_development_key
```

3. Authenticate the CLI once:

```bash
npx trigger.dev@4.8.10 login
```

4. Run the Next.js app and Trigger.dev worker in separate terminals:

```bash
npm run dev
npm run dev:trigger
```

The worker should register `hello-world` in the Trigger.dev development dashboard.
