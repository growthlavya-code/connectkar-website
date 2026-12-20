import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { recordAuditLog, requireAdminPermission } from "@/lib/auth";
import { slugify } from "@/lib/utils";

export async function GET() {
  try {
    await requireAdminPermission("dashboard:view");
    const [categories, services] = await Promise.all([
      prisma.serviceCategory.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.service.findMany({ include: { category: true }, orderBy: { sortOrder: "asc" } }),
    ]);
    return NextResponse.json({ categories, services });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    return NextResponse.json({ error: "Failed to load services" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await requireAdminPermission("services:manage");
    const body = await req.json();

    if (body.entity === "category") {
      const cat = await prisma.serviceCategory.create({
        data: {
          slug: slugify(body.slug || body.name),
          name: body.name,
          pillar: body.pillar || "CORE",
          description: body.description || "",
          sortOrder: Number(body.sortOrder) || 99,
        },
      });
      return NextResponse.json({ category: cat }, { status: 201 });
    }

    const title = String(body.title || "").trim();
    if (!title || !body.categoryId) {
      return NextResponse.json({ error: "Title and categoryId are required" }, { status: 400 });
    }

    const slug = slugify(body.slug || title);
    const created = await prisma.service.create({
      data: {
        slug,
        title,
        shortTitle: body.shortTitle || title,
        categoryId: body.categoryId,
        capabilityStatus: body.capabilityStatus || "CONFIRMED",
        summary: body.summary || "",
        heroIntro: body.heroIntro || body.summary || "",
        problemsJson: JSON.stringify(body.problems || []),
        deliverablesJson: JSON.stringify(body.deliverables || []),
        processJson: JSON.stringify(body.process || []),
        differentiatorsJson: JSON.stringify(body.differentiators || []),
        industriesJson: JSON.stringify(body.industries || []),
        faqsJson: JSON.stringify(body.faqs || []),
        relatedSlugsJson: JSON.stringify(body.relatedSlugs || []),
        featured: Boolean(body.featured),
        published: body.published !== false,
        noindex: Boolean(body.noindex),
        seoTitle: body.seoTitle || `${title} | ConnectKar`,
        metaDescription: body.metaDescription || body.summary || title,
        primaryKeyword: body.primaryKeyword || "",
        sortOrder: Number(body.sortOrder) || 50,
      },
    });

    await recordAuditLog({
      session,
      action: "CREATE",
      entityType: "SERVICE",
      entityId: created.id,
      summary: `Created service "${created.title}" (${created.capabilityStatus})`,
    });

    revalidatePath("/");
    revalidatePath("/services");
    revalidatePath(`/services/${created.slug}`);
    revalidatePath("/sitemaps/services.xml");

    return NextResponse.json({ service: created }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (msg === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Failed to create service" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await requireAdminPermission("services:manage");
    const body = await req.json();
    const { id } = body;
    if (!id) return NextResponse.json({ error: "Service ID required" }, { status: 400 });

    const existing = await prisma.service.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: "Service not found" }, { status: 404 });

    const nextSlug = body.slug ? slugify(body.slug) : existing.slug;
    if (nextSlug !== existing.slug && existing.published) {
      await prisma.redirectRule.upsert({
        where: { fromPath: `/services/${existing.slug}` },
        update: { toPath: `/services/${nextSlug}`, active: true },
        create: {
          fromPath: `/services/${existing.slug}`,
          toPath: `/services/${nextSlug}`,
          statusCode: 301,
          active: true,
          note: `Auto-redirect for service slug change`,
        },
      });
    }

    const updated = await prisma.service.update({
      where: { id },
      data: {
        slug: nextSlug,
        title: body.title ?? existing.title,
        shortTitle: body.shortTitle ?? existing.shortTitle,
        categoryId: body.categoryId ?? existing.categoryId,
        capabilityStatus: body.capabilityStatus ?? existing.capabilityStatus,
        summary: body.summary ?? existing.summary,
        heroIntro: body.heroIntro ?? existing.heroIntro,
        ...(body.problems ? { problemsJson: JSON.stringify(body.problems) } : {}),
        ...(body.deliverables ? { deliverablesJson: JSON.stringify(body.deliverables) } : {}),
        ...(body.process ? { processJson: JSON.stringify(body.process) } : {}),
        ...(body.differentiators ? { differentiatorsJson: JSON.stringify(body.differentiators) } : {}),
        ...(body.faqs ? { faqsJson: JSON.stringify(body.faqs) } : {}),
        featured: body.featured !== undefined ? Boolean(body.featured) : existing.featured,
        published: body.published !== undefined ? Boolean(body.published) : existing.published,
        noindex: body.noindex !== undefined ? Boolean(body.noindex) : existing.noindex,
        seoTitle: body.seoTitle ?? existing.seoTitle,
        metaDescription: body.metaDescription ?? existing.metaDescription,
        canonicalUrl: body.canonicalUrl ?? existing.canonicalUrl,
        primaryKeyword: body.primaryKeyword ?? existing.primaryKeyword,
      },
    });

    await recordAuditLog({
      session,
      action: "UPDATE",
      entityType: "SERVICE",
      entityId: id,
      summary: `Updated service "${updated.title}"`,
    });

    revalidatePath("/");
    revalidatePath("/services");
    revalidatePath(`/services/${updated.slug}`);
    revalidatePath("/sitemaps/services.xml");

    return NextResponse.json({ service: updated });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (msg === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}
