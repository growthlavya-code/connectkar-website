import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { ALL_STAFF_ROLES, hashPassword, recordAuditLog, requireAdminPermission } from "@/lib/auth";
import { getSiteSettings } from "@/lib/seo";

export async function GET() {
  try {
    await requireAdminPermission("dashboard:view");
    const [settings, users, budgetRules, media, aiLogs, audits, auditLogs] = await Promise.all([
      getSiteSettings(),
      prisma.user.findMany({
        select: { id: true, name: true, email: true, role: true, active: true, lastLoginAt: true, createdAt: true },
        orderBy: { createdAt: "asc" },
      }),
      prisma.budgetRule.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.aiInteractionLog.findMany({ orderBy: { createdAt: "desc" }, take: 40 }),
      prisma.websiteAuditRun.findMany({ orderBy: { createdAt: "desc" }, take: 25 }),
      prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 40 }),
    ]);

    return NextResponse.json({
      settings,
      users,
      roles: ALL_STAFF_ROLES,
      budgetRules,
      media,
      aiLogs,
      audits,
      auditLogs,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    return NextResponse.json({ error: "Failed to load settings" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();

    if (body.kind === "site_settings") {
      const session = await requireAdminPermission("settings:manage");
      const s = body.settings;
      const updated = await prisma.siteSettings.update({
        where: { id: "default" },
        data: {
          brandName: s.brandName,
          tagline: s.tagline,
          positioning: s.positioning,
          logoUrl: s.logoUrl,
          logoIsPlaceholder: Boolean(s.logoIsPlaceholder),
          contactEmail: s.contactEmail,
          contactPhone: s.contactPhone,
          whatsappNumber: s.whatsappNumber,
          registeredCity: s.registeredCity,
          serviceDeliverySummary: s.serviceDeliverySummary,
          heroHeadline: s.heroHeadline,
          heroSubheadline: s.heroSubheadline,
          heroPrimaryCta: s.heroPrimaryCta,
          heroSecondaryCta: s.heroSecondaryCta,
          conversionHeadline: s.conversionHeadline,
          ga4Id: s.ga4Id,
          gtmId: s.gtmId,
          clarityId: s.clarityId,
          googleAdsId: s.googleAdsId,
          metaPixelId: s.metaPixelId,
          linkedinPartnerId: s.linkedinPartnerId,
          gscVerification: s.gscVerification,
          bingVerification: s.bingVerification,
          indexNowKey: s.indexNowKey,
        },
      });
      await recordAuditLog({
        session,
        action: "UPDATE",
        entityType: "SITE_SETTINGS",
        summary: "Updated global website brand, contact, or analytics settings",
      });
      revalidatePath("/");
      return NextResponse.json({ settings: updated });
    }

    if (body.kind === "budget_rule") {
      const session = await requireAdminPermission("ai:manage");
      const updated = await prisma.budgetRule.update({
        where: { id: body.id },
        data: {
          minMonthlyInr: Number(body.minMonthlyInr),
          maxMonthlyInr: Number(body.maxMonthlyInr),
          minMonthlyUsd: Number(body.minMonthlyUsd),
          maxMonthlyUsd: Number(body.maxMonthlyUsd),
          active: Boolean(body.active),
        },
      });
      await recordAuditLog({
        session,
        action: "UPDATE",
        entityType: "BUDGET_RULE",
        entityId: updated.id,
        summary: `Updated indicative budget range for ${updated.serviceName}`,
      });
      revalidatePath("/tools/budget-estimator");
      return NextResponse.json({ rule: updated });
    }

    if (body.kind === "media_alt") {
      const session = await requireAdminPermission("seo:manage");
      const updated = await prisma.mediaAsset.update({
        where: { id: body.id },
        data: { altText: body.altText, caption: body.caption || "" },
      });
      await recordAuditLog({
        session,
        action: "UPDATE",
        entityType: "MEDIA_ASSET",
        entityId: updated.id,
        summary: `Updated ALT text for ${updated.filename}`,
      });
      return NextResponse.json({ asset: updated });
    }

    return NextResponse.json({ error: "Invalid settings kind" }, { status: 400 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (msg === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Settings update failed" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (body.kind === "create_user") {
      const session = await requireAdminPermission("users:manage");
      const hash = await hashPassword(body.password || "ConnectKar@2026");
      const user = await prisma.user.create({
        data: {
          name: body.name,
          email: String(body.email).toLowerCase().trim(),
          passwordHash: hash,
          role: body.role || "CONTENT_WRITER",
          active: true,
        },
        select: { id: true, name: true, email: true, role: true, active: true },
      });
      await recordAuditLog({
        session,
        action: "CREATE",
        entityType: "USER",
        entityId: user.id,
        summary: `Created staff user ${user.email} (${user.role})`,
      });
      return NextResponse.json({ user }, { status: 201 });
    }

    if (body.kind === "create_media") {
      const session = await requireAdminPermission("blog:write");
      const asset = await prisma.mediaAsset.create({
        data: {
          filename: body.filename,
          url: body.url,
          altText: body.altText || "",
          caption: body.caption || "",
          folder: body.folder || "general",
          uploadedBy: session.email,
        },
      });
      return NextResponse.json({ asset }, { status: 201 });
    }

    return NextResponse.json({ error: "Invalid kind" }, { status: 400 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (msg === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Creation failed" }, { status: 500 });
  }
}
