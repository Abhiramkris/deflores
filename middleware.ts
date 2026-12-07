import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "deflores_haute_couture_secret_secure_key_123"
);

const ALLOWED_ORIGINS = new Set([
  "http://test.deflorescouture.com",
  "https://test.deflorescouture.com",
  "https://deflorescouture.com",
  "http://deflorescouture.com",
  "https://www.deflorescouture.com",
  "http://www.deflorescouture.com",
  "https://deflores-mu.vercel.app",
]);

function isOriginAllowed(origin: string | null): origin is string {
  if (!origin) return false;
  if (ALLOWED_ORIGINS.has(origin)) return true;
  return origin.startsWith("http://localhost:") || origin.startsWith("http://127.0.0.1:");
}

function applyCorsHeaders(response: NextResponse, origin: string | null): NextResponse {
  if (isOriginAllowed(origin)) {
    response.headers.set("Access-Control-Allow-Origin", origin);
    response.headers.set("Access-Control-Allow-Credentials", "true");
    response.headers.set("Vary", "Origin");
  } else {
    response.headers.set("Access-Control-Allow-Origin", "*");
  }
  response.headers.set("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
  response.headers.set("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With");
  response.headers.set("Access-Control-Max-Age", "86400");
  return response;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const origin = request.headers.get("origin");
  const isApiRoute = pathname.startsWith("/api");

  if (isApiRoute && request.method === "OPTIONS") {
    return applyCorsHeaders(new NextResponse(null, { status: 204 }), origin);
  }

  if (
    (pathname.startsWith("/admin") && pathname !== "/admin/login") ||
    (pathname.startsWith("/api/admin") && pathname !== "/api/auth/otp")
  ) {
    const tokenCookie = request.cookies.get("admin_token");

    if (!tokenCookie) {
      if (isApiRoute) {
        return applyCorsHeaders(NextResponse.json({ error: "Unauthorized" }, { status: 401 }), origin);
      }
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }

    try {
      await jwtVerify(tokenCookie.value, JWT_SECRET);
      const res = NextResponse.next();
      return isApiRoute ? applyCorsHeaders(res, origin) : res;
    } catch {
      if (isApiRoute) {
        return applyCorsHeaders(NextResponse.json({ error: "Invalid Session" }, { status: 401 }), origin);
      }
      const response = NextResponse.redirect(new URL("/admin/login", request.url));
      response.cookies.delete("admin_token");
      return response;
    }
  }

  const res = NextResponse.next();
  return isApiRoute ? applyCorsHeaders(res, origin) : res;
}

export const config = {
  matcher: ["/admin/:path*", "/api/((?!admin/upload|admin/cms/upload).*)"],
};
