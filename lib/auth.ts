import crypto from "crypto";
import { cookies } from "next/headers";
import { sql } from "../app/lib/db";
import { ADMIN_COOKIE_NAME, verifySessionToken, AdminSessionPayload } from "./jwt";

export const SUPER_ADMIN_EMAILS = new Set([
  "info@deflorescouture.com",
  "kabhiram67@gmail.com",
]);

const TRUSTED_APP_ORIGINS = new Set([
  "https://deflores-mu.vercel.app",
  "https://deflorescouture.com",
  "https://www.deflorescouture.com",
  "https://test.deflorescouture.com",
]);

export function getSafeAppOrigin(request: Request): string {
  const origin = request.headers.get("origin");
  if (origin) {
    if (TRUSTED_APP_ORIGINS.has(origin)) return origin;
    if (
      process.env.NODE_ENV !== "production" &&
      (origin.startsWith("http://localhost:") || origin.startsWith("http://127.0.0.1:"))
    ) {
      return origin;
    }
  }
  return process.env.NEXT_PUBLIC_APP_URL || "https://deflores-mu.vercel.app";
}

const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimit(
  key: string,
  maxAttempts = 10,
  windowMs = 15 * 60 * 1000
): boolean {
  const now = Date.now();
  const entry = rateLimitStore.get(key);
  if (!entry || now > entry.resetAt) {
    rateLimitStore.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxAttempts) {
    return false;
  }
  entry.count += 1;
  return true;
}

export function isSuperAdminEmail(email: string): boolean {
  return SUPER_ADMIN_EMAILS.has(email.trim().toLowerCase());
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string | null | undefined): boolean {
  if (!storedHash || !storedHash.includes(":")) return false;
  const [salt, expectedHex] = storedHash.split(":");
  if (!salt || !expectedHex) return false;
  const derivedBuffer = crypto.scryptSync(password, salt, 64);
  const expectedBuffer = Buffer.from(expectedHex, "hex");
  if (derivedBuffer.length !== expectedBuffer.length) return false;
  return crypto.timingSafeEqual(derivedBuffer, expectedBuffer);
}

export function generateResetToken(): { rawToken: string; tokenHash: string } {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashResetToken(rawToken);
  return { rawToken, tokenHash };
}

export function hashResetToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

export function timingSafeHashEquals(aHex: string, bHex: string): boolean {
  const aBuf = Buffer.from(aHex, "hex");
  const bBuf = Buffer.from(bHex, "hex");
  if (aBuf.length === 0 || aBuf.length !== bBuf.length) return false;
  return crypto.timingSafeEqual(aBuf, bBuf);
}

let schemaInitialized = false;

export async function ensureAdminAuthSchema() {
  if (schemaInitialized) return;
  await sql`ALTER TABLE admins ADD COLUMN IF NOT EXISTS role VARCHAR(20) NOT NULL DEFAULT 'admin'`;
  await sql`ALTER TABLE admins ADD COLUMN IF NOT EXISTS name VARCHAR(120)`;
  await sql`ALTER TABLE admins ADD COLUMN IF NOT EXISTS password_hash TEXT`;
  await sql`ALTER TABLE admins ADD COLUMN IF NOT EXISTS reset_token_hash TEXT`;
  await sql`ALTER TABLE admins ADD COLUMN IF NOT EXISTS reset_token_expires TIMESTAMP WITH TIME ZONE`;
  await sql`ALTER TABLE admins ADD COLUMN IF NOT EXISTS token_version INTEGER NOT NULL DEFAULT 1`;
  for (const superEmail of SUPER_ADMIN_EMAILS) {
    await sql`
      INSERT INTO admins (email, role)
      VALUES (${superEmail}, 'super_admin')
      ON CONFLICT (email) DO UPDATE SET role = 'super_admin'
    `;
  }
  schemaInitialized = true;
}

export async function getAuthenticatedAdmin(): Promise<
  (AdminSessionPayload & { isSuperAdmin: boolean }) | null
> {
  const cookieStore = await cookies();
  const tokenCookie = cookieStore.get(ADMIN_COOKIE_NAME);
  if (!tokenCookie) return null;

  try {
    const payload = await verifySessionToken(tokenCookie.value);
    const rows = await sql`
      SELECT email, role, token_version as "tokenVersion"
      FROM admins
      WHERE LOWER(email) = ${payload.email.toLowerCase()}
      LIMIT 1
    `;
    if (rows.length === 0) return null;
    const dbUser = rows[0];
    if (Number(dbUser.tokenVersion || 1) !== payload.tokenVersion) {
      return null;
    }
    const effectiveRole: "super_admin" | "admin" = isSuperAdminEmail(payload.email)
      ? "super_admin"
      : dbUser.role === "super_admin"
      ? "super_admin"
      : "admin";
    return {
      email: String(dbUser.email),
      role: effectiveRole,
      tokenVersion: Number(dbUser.tokenVersion || 1),
      isSuperAdmin: effectiveRole === "super_admin",
    };
  } catch {
    return null;
  }
}

export async function sendResendEmail(params: {
  to: string;
  subject: string;
  html: string;
}): Promise<{ sent: boolean; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || !apiKey.trim()) {
    return { sent: false, error: "RESEND_API_KEY is not configured in environment variables." };
  }

  const fromAddress =
    process.env.RESEND_FROM_EMAIL || "De Flores Haute Couture <onboarding@resend.dev>";

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey.trim()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: fromAddress,
      to: [params.to],
      subject: params.subject,
      html: params.html,
    }),
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    return { sent: false, error: errBody?.message || `Resend API error (${res.status})` };
  }

  return { sent: true };
}
