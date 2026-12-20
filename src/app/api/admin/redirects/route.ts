import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { recordAuditLog, requireAdminPermission } from "@/lib/auth";

export async function GET() {
  try {
    await requireAdminPermission("dashboard:view");
    const redirects = await prisma.redirectRule.findMany({ orderBy: { createdAt: "desc" } });
    return NextResponse.json({ redirects });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    return NextResponse.json({ error: "Failed to load redirects" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await requireAdminPermission("seo:manage");
    const body = await req.json();
    const fromPath = String(body.fromPath || "").trim();
    const toPath = String(body.toPath || "").trim();
    const statusCode = Number(body.statusCode) || 301;

    if (!fromPath.startsWith("/") || !toPath.startsWith("/")) {
      return NextResponse.json({ error: "Paths must start with '/'" }, { status: 400 });
    }
    if (fromPath === toPath) {
      return NextResponse.json({ error: "Redirect loop prevented: source and target cannot match." }, { status: 400 });
    }

    const reverse = await prisma.redirectRule.findUnique({ where: { fromPath: toPath } });
    if (reverse && reverse.toPath === fromPath) {
      return NextResponse.json({ error: "Redirect loop detected against an existing rule." }, { status: 400 });
    }

    const rule = await prisma.redirectRule.upsert({
      where: { fromPath },
      update: { toPath, statusCode, active: true, note: body.note || "" },
      create: { fromPath, toPath, statusCode, active: true, note: body.note || "" },
    });

    await recordAuditLog({
      session,
      action: "CREATE",
      entityType: "REDIRECT",
      entityId: rule.id,
      summary: `Set ${statusCode} redirect ${fromPath} -> ${toPath}`,
    });

    return NextResponse.json({ redirect: rule }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (msg === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Failed to create redirect" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await requireAdminPermission("seo:manage");
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });
    await prisma.redirectRule.delete({ where: { id } });
    await recordAuditLog({
      session,
      action: "DELETE",
      entityType: "REDIRECT",
      entityId: id,
      summary: `Deleted redirect rule ${id}`,
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (msg === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Delete failed" }, { status: 500 });
  }
}
