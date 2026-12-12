interface ClerkConfig {
  afterSignInUrl: string;
  afterSignOutUrl: string;
  afterSignUpUrl: string;
  publishableKey: string;
  signInUrl: string;
  signInPath: string;
  signUpUrl: string;
  signUpPath: string;
}

function getRequiredEnv(name: string) {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new Error(`Missing required Clerk environment variable: ${name}`);
  }

  return value;
}

function getPath(value: string, fallback: string) {
  try {
    const path = new URL(value, "http://localhost").pathname;
    return path || fallback;
  } catch {
    return fallback;
  }
}

export function getClerkConfig(): ClerkConfig {
  const publishableKey = getRequiredEnv("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY");
  const secretKey = getRequiredEnv("CLERK_SECRET_KEY");
  const signInUrl = process.env.NEXT_PUBLIC_CLERK_SIGN_IN_URL?.trim() || "/sign-in";
  const signUpUrl = process.env.NEXT_PUBLIC_CLERK_SIGN_UP_URL?.trim() || "/sign-up";
  const signInPath = getPath(signInUrl, "/sign-in");
  const signUpPath = getPath(signUpUrl, "/sign-up");

  const requiresLiveKeys =
    process.env.CLERK_REQUIRE_LIVE_KEYS === "true" ||
    process.env.VERCEL_ENV === "production";

  if (requiresLiveKeys) {
    if (!publishableKey.startsWith("pk_live_") || !secretKey.startsWith("sk_live_")) {
      throw new Error(
        "Production Clerk requires live keys. Configure pk_live_ and sk_live_ credentials from the Clerk production instance, or use test keys only in local development.",
      );
    }
  }

  return {
    afterSignInUrl: process.env.NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL?.trim() || "/editor",
    afterSignOutUrl: process.env.NEXT_PUBLIC_CLERK_AFTER_SIGN_OUT_URL?.trim() || signInPath,
    afterSignUpUrl: process.env.NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL?.trim() || "/editor",
    publishableKey,
    signInPath,
    signInUrl,
    signUpPath,
    signUpUrl,
  };
}
