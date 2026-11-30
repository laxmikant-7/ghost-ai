import { SignIn } from "@clerk/nextjs";
import { Suspense } from "react";

const signUpUrl = process.env.NEXT_PUBLIC_CLERK_SIGN_UP_URL ?? "/sign-up";

export default function SignInPage() {
  return (
    <Suspense>
      <SignIn forceRedirectUrl="/editor" signUpUrl={signUpUrl} />
    </Suspense>
  );
}
