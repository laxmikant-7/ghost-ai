import { SignIn } from "@clerk/nextjs";
import { Suspense } from "react";

import { getClerkConfig } from "@/lib/clerk-config";

export default function SignInPage() {
  const clerk = getClerkConfig();

  return (
    <Suspense>
      <SignIn
        forceRedirectUrl={clerk.afterSignInUrl}
        signUpUrl={clerk.signUpUrl}
      />
    </Suspense>
  );
}
