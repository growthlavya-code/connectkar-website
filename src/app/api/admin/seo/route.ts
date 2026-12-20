import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { recordAuditLog, requireAdminPermission } from "@/lib/auth";
import { runInternalSeoAudit } from "@/lib/seo-audit";
import { getSiteSettings } from "@/lib/seo";
import { getSiteUrl } from "@/lib/utils";

export async function GET() {
  try {
    await requireAdminPermission("dashboard:view");
    const [audit, clusters, settings, services, locations, markets, posts] = await Promise.all([
      runInternalSeoAudit(),
      prisma.seoKeywordCluster.findMany({ orderBy: { createdAt: "desc" } }),
      getSiteSettings(),
      prisma.service.findMany({
        select: { id: true, slug: true, title: true, seoTitle: true, metaDescription: true, noindex: true, published: true },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.location.findMany({
        select: { id: true, slug: true, city: true, seoTitle: true, metaDescription: true, noindex: true, published: true },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.internationalMarket.findMany({
        select: { id: true, slug: true, country: true, seoTitle: true, metaDescription: true, noindex: true, published: true },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.blogPost.findMany({
        select: { id: true, slug: true, title: true, seoTitle: true, metaDescription: true, noindex: true, status: true },
        orderBy: { updatedAt: "desc" },
      }),
    ]);

    const siteUrl = getSiteUrl();
    const sitemaps = [
      { name: "Sitemap Index", path: "/sitemap.xml", count: 8 },
      { name: "Core Pages", path: "/sitemaps/pages.xml", count: 22 },
      { name: "Services", path: "/sitemaps/services.xml", count: audit.counts.services },
      { name: "Locations", path: "/sitemaps/locations.xml", count: audit.counts.locations },
      { name: "International", path: "/sitemaps/international.xml", count: audit.counts.international },
      { name: "Insights & Blog", path: "/sitemaps/blogs.xml", count: audit.counts.blogs },
      { name: "Case Studies", path: "/sitemaps/case-studies.xml", count: audit.counts.caseStudies },
      { name: "Glossary", path: "/sitemaps/glossary.xml", count: audit.counts.glossary },
    ];

    return NextResponse.json({
      audit,
      clusters,
      siteUrl,
      sitemaps,
      crawlerPolicy: {
        allowAiSearchCrawlers: settings.allowAiSearchCrawlers,
        allowAiTrainingCrawlers: settings.allowAiTrainingCrawlers,
        enableLlmsTxt: settings.enableLlmsTxt,
        indexNowKey: settings.indexNowKey,
      },
      editablePages: [
        ...services.map((s) => ({ type: "service", id: s.id, path: `/services/${s.slug}`, label: s.title, seoTitle: s.seoTitle, metaDescription: s.metaDescription, noindex: s.noindex })),
        ...locations.map((l) => ({ type: "location", id: l.id, path: `/locations/${l.slug}`, label: l.city, seoTitle: l.seoTitle, metaDescription: l.metaDescription, noindex: l.noindex })),
        ...markets.map((m) => ({ type: "international", id: m.id, path: `/international/${m.slug}`, label: m.country, seoTitle: m.seoTitle, metaDescription: m.metaDescription, noindex: m.noindex })),
        ...posts.map((p) => ({ type: "blog", id: p.id, path: `/insights/${p.slug}`, label: p.title, seoTitle: p.seoTitle, metaDescription: p.metaDescription, noindex: p.noindex })),
      ],
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    return NextResponse.json({ error: "Failed to run SEO audit" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await requireAdminPermission("seo:manage");
    const body = await req.json();

    if (body.action === "revalidate_sitemaps") {
      const paths = [
        "/sitemap.xml",
        "/sitemaps/pages.xml",
        "/sitemaps/services.xml",
        "/sitemaps/locations.xml",
        "/sitemaps/international.xml",
        "/sitemaps/industries.xml",
        "/sitemaps/blogs.xml",
        "/sitemaps/case-studies.xml",
        "/sitemaps/glossary.xml",
      ];
      paths.forEach((p) => revalidatePath(p));
      await recordAuditLog({
        session,
        action: "REVALIDATE",
        entityType: "SITEMAP",
        summary: "Manually refreshed all XML sitemap caches",
      });
      return NextResponse.json({ ok: true, refreshedAt: new Date().toISOString() });
    }

    if (body.action === "create_cluster") {
      const cluster = await prisma.seoKeywordCluster.create({
        data: {
          name: body.name,
          market: body.market || "INDIA",
          intent: body.intent || "COMMERCIAL",
          targetUrl: body.targetUrl || "/",
          primaryKeyword: body.primaryKeyword || "",
          keywordsJson: JSON.stringify(body.keywords || []),
          validationStatus: body.validationStatus || "SEED_UNVALIDATED",
          notes: body.notes || "",
        },
      });
      return NextResponse.json({ cluster }, { status: 201 });
    }

    if (body.action === "bulk_update_meta") {
      const { type, id, seoTitle, metaDescription, noindex } = body;
      if (type === "service") {
        await prisma.service.update({ where: { id }, data: { seoTitle, metaDescription, noindex: Boolean(noindex) } });
        revalidatePath("/sitemaps/services.xml");
      } else if (type === "location") {
        await prisma.location.update({ where: { id }, data: { seoTitle, metaDescription, noindex: Boolean(noindex) } });
        revalidatePath("/sitemaps/locations.xml");
      } else if (type === "international") {
        await prisma.internationalMarket.update({ where: { id }, data: { seoTitle, metaDescription, noindex: Boolean(noindex) } });
        revalidatePath("/sitemaps/international.xml");
      } else if (type === "blog") {
        await prisma.blogPost.update({ where: { id }, data: { seoTitle, metaDescription, noindex: Boolean(noindex) } });
        revalidatePath("/sitemaps/blogs.xml");
      }
      await recordAuditLog({
        session,
        action: "UPDATE",
        entityType: "SEO_META",
        entityId: id,
        summary: `Updated SEO metadata for ${type} (${id})`,
      });
      return NextResponse.json({ ok: true });
    }

    if (body.action === "update_crawler_policy") {
      await requireAdminPermission("seo:global");
      const updated = await prisma.siteSettings.update({
        where: { id: "default" },
        data: {
          allowAiSearchCrawlers: Boolean(body.allowAiSearchCrawlers),
          allowAiTrainingCrawlers: Boolean(body.allowAiTrainingCrawlers),
          enableLlmsTxt: Boolean(body.enableLlmsTxt),
        },
      });
      revalidatePath("/robots.txt");
      revalidatePath("/llms.txt");
      return NextResponse.json({ settings: updated });
    }

    return NextResponse.json({ error: "Unknown SEO action" }, { status: 400 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (msg === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "SEO operation failed" }, { status: 500 });
  }
}
