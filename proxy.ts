import { clerkMiddleware } from "@clerk/nextjs/server";

const signInPath = process.env.NEXT_PUBLIC_CLERK_SIGN_IN_URL ?? "/sign-in";
const signUpPath = process.env.NEXT_PUBLIC_CLERK_SIGN_UP_URL ?? "/sign-up";

function isPublicAuthPath(pathname: string) {
  return (
    pathname === signInPath ||
    pathname.startsWith(`${signInPath}/`) ||
    pathname === signUpPath ||
    pathname.startsWith(`${signUpPath}/`)
  );
}

function isApiPath(pathname: string) {
  return pathname === "/api" || pathname.startsWith("/api/");
}

export default clerkMiddleware(async (auth, request) => {
  if (
    !isPublicAuthPath(request.nextUrl.pathname) &&
    !isApiPath(request.nextUrl.pathname)
  ) {
    await auth.protect();
  }
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
