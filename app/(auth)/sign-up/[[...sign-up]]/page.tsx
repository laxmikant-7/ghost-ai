import { SignUp } from "@clerk/nextjs";
import { Suspense } from "react";

const signInUrl = process.env.NEXT_PUBLIC_CLERK_SIGN_IN_URL ?? "/sign-in";

export default function SignUpPage() {
  return (
    <Suspense>
      <SignUp forceRedirectUrl="/editor" signInUrl={signInUrl} />
    </Suspense>
  );
}
