import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSiteUrl } from "@/lib/utils";
import { renderUrlSetXml } from "@/lib/seo";

export const revalidate = 3600;

export async function GET(
  _req: Request,
  context: { params: Promise<{ type: string }> }
) {
  const { type } = await context.params;
  const siteUrl = getSiteUrl();

  const activeRedirects = await prisma.redirectRule.findMany({
    where: { active: true },
    select: { fromPath: true },
  });
  const redirectedSet = new Set(activeRedirects.map((r) => r.fromPath));

  const filterEntry = (path: string) => !redirectedSet.has(path);

  let entries: Array<{ loc: string; lastmod?: Date; changefreq?: string; priority?: string }> = [];

  switch (type) {
    case "pages.xml": {
      const staticPaths = [
        { path: "/", priority: "1.0", changefreq: "weekly" },
        { path: "/about", priority: "0.8", changefreq: "monthly" },
        { path: "/services", priority: "0.9", changefreq: "weekly" },
        { path: "/work", priority: "0.8", changefreq: "weekly" },
        { path: "/case-studies", priority: "0.8", changefreq: "weekly" },
        { path: "/industries", priority: "0.8", changefreq: "monthly" },
        { path: "/locations", priority: "0.8", changefreq: "monthly" },
        { path: "/international", priority: "0.85", changefreq: "monthly" },
        { path: "/insights", priority: "0.9", changefreq: "daily" },
        { path: "/resources", priority: "0.8", changefreq: "weekly" },
        { path: "/resources/glossary", priority: "0.75", changefreq: "weekly" },
        { path: "/tools", priority: "0.8", changefreq: "monthly" },
        { path: "/tools/website-audit", priority: "0.8", changefreq: "monthly" },
        { path: "/tools/budget-estimator", priority: "0.8", changefreq: "monthly" },
        { path: "/tools/brief-generator", priority: "0.75", changefreq: "monthly" },
        { path: "/faqs", priority: "0.75", changefreq: "monthly" },
        { path: "/contact", priority: "0.8", changefreq: "monthly" },
        { path: "/request-proposal", priority: "0.8", changefreq: "monthly" },
        { path: "/book-consultation", priority: "0.8", changefreq: "monthly" },
        { path: "/privacy-policy", priority: "0.3", changefreq: "yearly" },
        { path: "/terms", priority: "0.3", changefreq: "yearly" },
        { path: "/cookie-policy", priority: "0.3", changefreq: "yearly" },
      ];
      entries = staticPaths
        .filter((p) => filterEntry(p.path))
        .map((p) => ({
          loc: `${siteUrl}${p.path === "/" ? "" : p.path}`,
          lastmod: new Date(),
          changefreq: p.changefreq,
          priority: p.priority,
        }));
      break;
    }

    case "services.xml": {
      const items = await prisma.service.findMany({
        where: { published: true, noindex: false },
        select: { slug: true, updatedAt: true },
      });
      entries = items
        .filter((i) => filterEntry(`/services/${i.slug}`))
        .map((i) => ({
          loc: `${siteUrl}/services/${i.slug}`,
          lastmod: i.updatedAt,
          changefreq: "weekly",
          priority: "0.9",
        }));
      break;
    }

    case "locations.xml": {
      const items = await prisma.location.findMany({
        where: { published: true, noindex: false },
        select: { slug: true, updatedAt: true },
      });
      entries = items
        .filter((i) => filterEntry(`/locations/${i.slug}`))
        .map((i) => ({
          loc: `${siteUrl}/locations/${i.slug}`,
          lastmod: i.updatedAt,
          changefreq: "monthly",
          priority: "0.85",
        }));
      break;
    }

    case "international.xml": {
      const items = await prisma.internationalMarket.findMany({
        where: { published: true, noindex: false },
        select: { slug: true, updatedAt: true },
      });
      entries = items
        .filter((i) => filterEntry(`/international/${i.slug}`))
        .map((i) => ({
          loc: `${siteUrl}/international/${i.slug}`,
          lastmod: i.updatedAt,
          changefreq: "monthly",
          priority: "0.85",
        }));
      break;
    }

    case "industries.xml": {
      const items = await prisma.industry.findMany({
        where: { published: true, noindex: false },
        select: { slug: true, updatedAt: true },
      });
      entries = items
        .filter((i) => filterEntry(`/industries/${i.slug}`))
        .map((i) => ({
          loc: `${siteUrl}/industries/${i.slug}`,
          lastmod: i.updatedAt,
          changefreq: "monthly",
          priority: "0.75",
        }));
      break;
    }

    case "blogs.xml": {
      const now = new Date();
      const items = await prisma.blogPost.findMany({
        where: {
          status: "PUBLISHED",
          noindex: false,
          OR: [{ publishedAt: null }, { publishedAt: { lte: now } }],
        },
        select: { slug: true, contentUpdatedAt: true },
      });
      entries = items
        .filter((i) => filterEntry(`/insights/${i.slug}`))
        .map((i) => ({
          loc: `${siteUrl}/insights/${i.slug}`,
          lastmod: i.contentUpdatedAt,
          changefreq: "weekly",
          priority: "0.8",
        }));
      break;
    }

    case "case-studies.xml": {
      const items = await prisma.caseStudy.findMany({
        where: { published: true, noindex: false },
        select: { slug: true, updatedAt: true },
      });
      entries = items
        .filter((i) => filterEntry(`/case-studies/${i.slug}`))
        .map((i) => ({
          loc: `${siteUrl}/case-studies/${i.slug}`,
          lastmod: i.updatedAt,
          changefreq: "monthly",
          priority: "0.8",
        }));
      break;
    }

    case "glossary.xml": {
      const items = await prisma.glossaryTerm.findMany({
        where: { published: true, noindex: false },
        select: { slug: true, updatedAt: true },
      });
      entries = items
        .filter((i) => filterEntry(`/resources/glossary/${i.slug}`))
        .map((i) => ({
          loc: `${siteUrl}/resources/glossary/${i.slug}`,
          lastmod: i.updatedAt,
          changefreq: "monthly",
          priority: "0.7",
        }));
      break;
    }

    default:
      return NextResponse.json({ error: "Unknown sitemap feed" }, { status: 404 });
  }

  const xml = renderUrlSetXml(entries);
  return new NextResponse(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=600",
    },
  });
}
