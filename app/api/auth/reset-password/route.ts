import { NextResponse } from "next/server";
import { sql } from "../../../lib/db";
import {
  checkRateLimit,
  ensureAdminAuthSchema,
  generateResetToken,
  getSafeAppOrigin,
  hashPassword,
  hashResetToken,
  sendResendEmail,
  timingSafeHashEquals,
} from "../../../../lib/auth";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    await ensureAdminAuthSchema();

    const body = await request.json();
    const action = typeof body?.action === "string" ? body.action : "request";
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";

    if (!checkRateLimit(`reset:${ip}:${action}`, 8, 15 * 60 * 1000)) {
      return NextResponse.json(
        { error: "Too many reset requests. Please try again later." },
        { status: 429 }
      );
    }

    if (!email) {
      return NextResponse.json({ error: "Email address is required." }, { status: 400 });
    }

    if (action === "request") {
      const rows = await sql`
        SELECT id, email FROM admins WHERE LOWER(email) = ${email} LIMIT 1
      `;

      if (rows.length > 0) {
        const { rawToken, tokenHash } = generateResetToken();
        const origin = getSafeAppOrigin(request);
        const resetUrl = `${origin.replace(/\/$/, "")}/admin/login?resetToken=${encodeURIComponent(
          rawToken
        )}&email=${encodeURIComponent(email)}`;

        await sql`
          UPDATE admins
          SET reset_token_hash = ${tokenHash},
              reset_token_expires = NOW() + INTERVAL '15 minutes'
          WHERE LOWER(email) = ${email}
        `;

        const emailResult = await sendResendEmail({
          to: email,
          subject: "De Flores Admin — Reset Your Password",
          html: `
            <div style="font-family: Georgia, serif; max-width: 520px; margin: 0 auto; padding: 32px 24px; background: #faf7f4; border: 1px solid #e5e0db; color: #1a1a1a;">
              <p style="font-family: sans-serif; font-size: 10px; letter-spacing: 0.25em; text-transform: uppercase; color: #8a8a8a; margin: 0 0 8px;">De Flores Haute Couture</p>
              <h2 style="font-size: 24px; font-weight: 400; margin: 0 0 16px;">Admin Password Reset</h2>
              <p style="font-family: sans-serif; font-size: 14px; line-height: 1.6; color: #444;">
                A password reset or setup was requested for <strong>${email}</strong>. This link expires in 15 minutes.
              </p>
              <div style="margin: 28px 0;">
                <a href="${resetUrl}" style="display: inline-block; background: #1a1a1a; color: #ffffff; text-decoration: none; font-family: sans-serif; font-size: 11px; letter-spacing: 0.2em; text-transform: uppercase; padding: 14px 28px;">
                  Set New Password
                </a>
              </div>
              <p style="font-family: sans-serif; font-size: 12px; color: #8a8a8a;">
                If you did not request this, you can safely ignore this email.
              </p>
            </div>
          `,
        });

        await sql`
          INSERT INTO action_logs (actor_email, action_type, description)
          VALUES (${email}, 'PASSWORD_RESET_REQUESTED', ${emailResult.sent ? "Reset email sent via Resend" : `Reset email not sent: ${emailResult.error}`})
        `;

        if (!emailResult.sent) {
          return NextResponse.json(
            {
              error:
                emailResult.error ||
                "Unable to send reset email. Ensure RESEND_API_KEY is configured.",
            },
            { status: 500 }
          );
        }
      }

      return NextResponse.json({
        success: true,
        message: "If an authorized admin account exists for that email, a password reset link has been sent.",
      });
    }

    if (action === "confirm") {
      const token = typeof body?.token === "string" ? body.token.trim() : "";
      const newPassword = typeof body?.newPassword === "string" ? body.newPassword : "";

      if (!token || newPassword.length < 8) {
        return NextResponse.json(
          { error: "Valid reset token and a password of at least 8 characters are required." },
          { status: 400 }
        );
      }

      const rows = await sql`
        SELECT id, email, reset_token_hash as "resetTokenHash", reset_token_expires as "resetTokenExpires"
        FROM admins
        WHERE LOWER(email) = ${email}
          AND reset_token_hash IS NOT NULL
          AND reset_token_expires > NOW()
        LIMIT 1
      `;

      if (rows.length === 0) {
        return NextResponse.json(
          { error: "Reset link is invalid or has expired." },
          { status: 400 }
        );
      }

      const admin = rows[0];
      const incomingHash = hashResetToken(token);

      if (!timingSafeHashEquals(incomingHash, String(admin.resetTokenHash))) {
        return NextResponse.json(
          { error: "Reset link is invalid or has expired." },
          { status: 400 }
        );
      }

      const passwordHash = hashPassword(newPassword);

      await sql`
        UPDATE admins
        SET password_hash = ${passwordHash},
            reset_token_hash = NULL,
            reset_token_expires = NULL,
            token_version = COALESCE(token_version, 1) + 1
        WHERE id = ${admin.id}
      `;

      await sql`
        INSERT INTO action_logs (actor_email, action_type, description)
        VALUES (${String(admin.email)}, 'PASSWORD_RESET_COMPLETED', 'Admin password updated and prior sessions invalidated')
      `;

      return NextResponse.json({
        success: true,
        message: "Password updated successfully. You can now sign in.",
      });
    }

    return NextResponse.json({ error: "Invalid action." }, { status: 400 });
  } catch (error: unknown) {
    console.error("Reset Password Error:", error);
    return NextResponse.json({ error: "Failed to process password reset." }, { status: 500 });
  }
}
