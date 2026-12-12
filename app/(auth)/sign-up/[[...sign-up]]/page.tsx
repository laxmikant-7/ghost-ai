import { SignUp } from "@clerk/nextjs";
import { Suspense } from "react";

import { getClerkConfig } from "@/lib/config/clerk";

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
