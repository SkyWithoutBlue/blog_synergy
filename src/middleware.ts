export { default as middleware } from "next-auth/middleware";

export const config = {
  matcher: [
    "/posts/:path*",
    "/feed",
    // protect only mutating APIs, not auth/register
    "/api/posts/:path*",
    "/api/follow/:path*",
    "/api/comments/:path*",
    "/api/access/:path*",
  ],
};


