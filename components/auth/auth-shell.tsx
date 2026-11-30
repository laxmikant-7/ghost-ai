import type { ReactNode } from "react";

interface AuthShellProps {
  children: ReactNode;
}

const features = [
  "Model systems on a shared canvas",
  "Invite collaborators into your workspace",
  "Turn designs into technical specifications",
];

export function AuthShell({ children }: AuthShellProps) {
  return (
    <main className="grid min-h-dvh bg-base lg:grid-cols-2">
      <section className="hidden border-r border-surface-border bg-surface px-12 py-10 lg:flex lg:flex-col lg:justify-between">
        <div className="flex items-center gap-3 text-copy-primary">
          <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-brand" />
          <span className="text-sm font-semibold tracking-wide">Ghost AI</span>
        </div>

        <div className="max-w-sm">
          <p className="text-sm font-medium text-brand">Welcome to Ghost AI</p>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-copy-primary">
            A shared workspace for system design.
          </h1>
          <p className="mt-4 text-base leading-7 text-copy-secondary">
            Turn ideas into collaborative architecture diagrams and durable technical specifications.
          </p>
          <ul className="mt-8 space-y-3 text-sm text-copy-muted">
            {features.map((feature) => (
              <li className="flex gap-3" key={feature}>
                <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                {feature}
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-copy-faint">Ghost AI</p>
      </section>

      <section className="flex min-h-dvh items-center justify-center px-4 py-8 sm:px-6">
        {children}
      </section>
    </main>
  );
}
