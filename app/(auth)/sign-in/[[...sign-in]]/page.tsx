import { SignIn } from "@clerk/nextjs";
import { Suspense } from "react";

import { getClerkConfig } from "@/lib/config/clerk";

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
