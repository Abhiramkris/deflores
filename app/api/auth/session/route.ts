import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "../../../../lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAuthenticatedAdmin();
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  return NextResponse.json({
    authenticated: true,
    email: session.email,
    role: session.role,
    isSuperAdmin: session.isSuperAdmin,
  });
}
