import { SignUp } from "@clerk/nextjs";
import { Suspense } from "react";

import { getClerkConfig } from "@/lib/clerk-config";

export default function SignUpPage() {
  const clerk = getClerkConfig();

  return (
    <Suspense>
      <SignUp
        forceRedirectUrl={clerk.afterSignUpUrl}
        signInUrl={clerk.signInUrl}
      />
    </Suspense>
  );
}
