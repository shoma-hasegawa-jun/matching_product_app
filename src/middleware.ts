import { clerkMiddleware } from "@clerk/nextjs/server";

export default clerkMiddleware((auth, req) => {
  // パブリックルートの設定
  const publicRoutes = [
    "/",
    "/sign-in(.*)",
    "/sign-up(.*)",
    "/api/webhook/clerk",
  ];

  const isPublicRoute = publicRoutes.some(route => 
    new RegExp(`^${route}$`).test(req.nextUrl.pathname)
  );

  if (isPublicRoute) {
    return;
  }

  // 認証が必要なルート
  auth.protect();
});

export const config = {
  matcher: ["/((?!.+\\.[\\w]+$|_next).*)", "/", "/(api|trpc)(.*)"],
}; 