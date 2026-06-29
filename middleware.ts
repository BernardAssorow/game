// middleware.ts
import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;

    // Admin role protection
    if (path.startsWith("/admin") && token?.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/auth?error=AccessDenied", req.url));
    }
    
    // Seller/Provider/Admin protection
    if (path.startsWith("/seller") && 
        token?.role !== "SELLER" && 
        token?.role !== "PROVIDER" && 
        token?.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/auth?error=AccessDenied", req.url));
    }
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
);

export const config = {
  matcher: ["/admin/:path*", "/seller/:path*", "/orders/:path*", "/chat/:path*"],
};
