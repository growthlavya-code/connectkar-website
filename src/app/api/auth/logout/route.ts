import { NextResponse } from "next/server";
import { getAdminSession, recordAuditLog, SESSION_COOKIE } from "@/lib/auth";

export async function POST() {
  const session = await getAdminSession();
  if (session) {
    await recordAuditLog({
      session,
      action: "LOGOUT",
      entityType: "USER",
      entityId: session.userId,
      summary: `${session.email} signed out`,
    });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, "", { path: "/", maxAge: 0 });
  return res;
}

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ authenticated: false, user: null }, { status: 401 });
  }
  return NextResponse.json({ authenticated: true, user: session });
}
