import { NextResponse } from "next/server";
import { sql } from "../../../lib/db";
import {
  ensureAdminAuthSchema,
  generateResetToken,
  getAuthenticatedAdmin,
  hashPassword,
  isSuperAdminEmail,
  sendResendEmail,
} from "../../../../lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAuthenticatedAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await ensureAdminAuthSchema();

  const users = await sql`
    SELECT id, email, name, role, (password_hash IS NOT NULL) as "hasPassword", created_at as "createdAt"
    FROM admins
    ORDER BY (CASE WHEN role = 'super_admin' THEN 0 ELSE 1 END), created_at ASC
  `;

  return NextResponse.json({
    success: true,
    currentUser: session,
    users,
  });
}

export async function POST(request: Request) {
  const session = await getAuthenticatedAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!session.isSuperAdmin) {
    return NextResponse.json(
      { error: "Forbidden: Only Super Admins can add admin users." },
      { status: 403 }
    );
  }

  try {
    await ensureAdminAuthSchema();
    const body = await request.json();
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const password = typeof body?.password === "string" ? body.password : "";

    if (!email || !email.includes("@")) {
      return NextResponse.json({ error: "Valid email address is required." }, { status: 400 });
    }

    if (password && password.length < 8) {
      return NextResponse.json(
        { error: "Initial password must be at least 8 characters." },
        { status: 400 }
      );
    }

    const role = isSuperAdminEmail(email) ? "super_admin" : "admin";
    const passwordHash = password ? hashPassword(password) : null;

    if (passwordHash) {
      await sql`
        INSERT INTO admins (email, name, role, password_hash)
        VALUES (${email}, ${name || null}, ${role}, ${passwordHash})
        ON CONFLICT (email) DO UPDATE
        SET name = COALESCE(EXCLUDED.name, admins.name),
            password_hash = EXCLUDED.password_hash
      `;
    } else {
      const { rawToken, tokenHash } = generateResetToken();
      await sql`
        INSERT INTO admins (email, name, role, reset_token_hash, reset_token_expires)
        VALUES (${email}, ${name || null}, ${role}, ${tokenHash}, NOW() + INTERVAL '24 hours')
        ON CONFLICT (email) DO UPDATE
        SET name = COALESCE(EXCLUDED.name, admins.name),
            reset_token_hash = EXCLUDED.reset_token_hash,
            reset_token_expires = EXCLUDED.reset_token_expires
      `;

      const origin =
        request.headers.get("origin") ||
        process.env.NEXT_PUBLIC_APP_URL ||
        "https://deflores-mu.vercel.app";
      const setupUrl = `${origin.replace(/\/$/, "")}/admin/login?resetToken=${encodeURIComponent(
        rawToken
      )}&email=${encodeURIComponent(email)}`;

      await sendResendEmail({
        to: email,
        subject: "De Flores Admin — Your Portal Access",
        html: `
          <div style="font-family: Georgia, serif; max-width: 520px; margin: 0 auto; padding: 32px 24px; background: #faf7f4; border: 1px solid #e5e0db; color: #1a1a1a;">
            <p style="font-family: sans-serif; font-size: 10px; letter-spacing: 0.25em; text-transform: uppercase; color: #8a8a8a; margin: 0 0 8px;">De Flores Haute Couture</p>
            <h2 style="font-size: 24px; font-weight: 400; margin: 0 0 16px;">Admin Invitation</h2>
            <p style="font-family: sans-serif; font-size: 14px; line-height: 1.6; color: #444;">
              You have been granted admin access to the De Flores Atelier Portal by ${session.email}. Click below to set your password.
            </p>
            <div style="margin: 28px 0;">
              <a href="${setupUrl}" style="display: inline-block; background: #1a1a1a; color: #ffffff; text-decoration: none; font-family: sans-serif; font-size: 11px; letter-spacing: 0.2em; text-transform: uppercase; padding: 14px 28px;">
                Set Your Password
              </a>
            </div>
          </div>
        `,
      });
    }

    await sql`
      INSERT INTO action_logs (actor_email, action_type, description)
      VALUES (${session.email}, 'ADMIN_USER_ADDED', ${`Added/updated admin user: ${email} (${role})`})
    `;

    return NextResponse.json({
      success: true,
      message: password
        ? `Admin user ${email} added with password.`
        : `Admin user ${email} added and setup email sent via Resend.`,
    });
  } catch (error: unknown) {
    console.error("Add Admin User Error:", error);
    return NextResponse.json({ error: "Failed to add admin user." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const session = await getAuthenticatedAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!session.isSuperAdmin) {
    return NextResponse.json(
      { error: "Forbidden: Only Super Admins can remove admin users." },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";

    if (!email) {
      return NextResponse.json({ error: "User email is required." }, { status: 400 });
    }

    if (isSuperAdminEmail(email)) {
      return NextResponse.json(
        { error: "Super Admin accounts cannot be deleted." },
        { status: 400 }
      );
    }

    await sql`DELETE FROM admins WHERE LOWER(email) = ${email}`;
    await sql`
      INSERT INTO action_logs (actor_email, action_type, description)
      VALUES (${session.email}, 'ADMIN_USER_REMOVED', ${`Removed admin user: ${email}`})
    `;

    return NextResponse.json({ success: true, message: `Removed admin user ${email}.` });
  } catch (error: unknown) {
    console.error("Delete Admin User Error:", error);
    return NextResponse.json({ error: "Failed to remove admin user." }, { status: 500 });
  }
}
