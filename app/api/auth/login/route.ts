import { NextResponse } from "next/server";
import { sql } from "../../../lib/db";
import {
  checkRateLimit,
  ensureAdminAuthSchema,
  isSuperAdminEmail,
  verifyPassword,
} from "../../../../lib/auth";
import { ADMIN_COOKIE_NAME, signSessionToken } from "../../../../lib/jwt";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    await ensureAdminAuthSchema();

    const body = await request.json();
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body?.password === "string" ? body.password : "";
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";

    if (!checkRateLimit(`login:${ip}:${email}`, 10, 15 * 60 * 1000)) {
      return NextResponse.json(
        { error: "Too many login attempts. Please try again in 15 minutes." },
        { status: 429 }
      );
    }

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const rows = await sql`
      SELECT id, email, role, password_hash as "passwordHash", token_version as "tokenVersion"
      FROM admins
      WHERE LOWER(email) = ${email}
      LIMIT 1
    `;

    if (rows.length === 0) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const admin = rows[0];

    if (!admin.passwordHash) {
      return NextResponse.json(
        {
          error:
            "No password is set for this account yet. Use 'Forgot / Set Password' to receive a secure setup link via email.",
        },
        { status: 401 }
      );
    }

    const isValid = verifyPassword(password, String(admin.passwordHash));
    if (!isValid) {
      await sql`
        INSERT INTO action_logs (actor_email, action_type, description)
        VALUES (${email}, 'ADMIN_LOGIN_FAILED', 'Invalid password attempt')
      `;
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const role: "super_admin" | "admin" = isSuperAdminEmail(email)
      ? "super_admin"
      : admin.role === "super_admin"
      ? "super_admin"
      : "admin";
    const tokenVersion = Number(admin.tokenVersion || 1);

    const token = await signSessionToken({
      email: String(admin.email),
      role,
      tokenVersion,
    });

    await sql`
      INSERT INTO action_logs (actor_email, action_type, description)
      VALUES (${String(admin.email)}, 'ADMIN_LOGIN', ${`Admin signed in (${role})`})
    `;

    const response = NextResponse.json({
      success: true,
      email: String(admin.email),
      role,
      isSuperAdmin: role === "super_admin",
    });

    response.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24,
    });

    return response;
  } catch (error: unknown) {
    console.error("Login Error:", error);
    return NextResponse.json(
      { error: "Authentication service error." },
      { status: 500 }
    );
  }
}
