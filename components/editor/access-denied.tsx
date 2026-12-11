import { LockKeyhole } from "lucide-react";
import Link from "next/link";

export function AccessDenied() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-base px-6">
      <div className="max-w-md text-center">
        <LockKeyhole aria-hidden="true" className="mx-auto mb-4 h-8 w-8 text-copy-muted" />
        <h1 className="text-xl font-semibold text-copy-primary">Access denied</h1>
        <p className="mt-2 text-sm text-copy-muted">
          You do not have access to this project, or it no longer exists.
        </p>
        <Link
          className="mt-6 inline-flex text-sm font-medium text-brand underline-offset-4 hover:underline"
          href="/editor"
        >
          Back to projects
        </Link>
      </div>
    </main>
  );
}
