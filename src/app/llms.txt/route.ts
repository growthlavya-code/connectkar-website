import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSiteSettings } from "@/lib/seo";
import { getSiteUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET() {
  const settings = await getSiteSettings();
  if (!settings.enableLlmsTxt) {
    return new NextResponse("llms.txt is currently disabled in Website Settings.", { status: 404 });
  }

  const siteUrl = getSiteUrl();
  const [services, locations, markets, posts] = await Promise.all([
    prisma.service.findMany({ where: { published: true, noindex: false }, orderBy: { sortOrder: "asc" } }),
    prisma.location.findMany({ where: { published: true, noindex: false }, orderBy: { sortOrder: "asc" } }),
    prisma.internationalMarket.findMany({ where: { published: true, noindex: false }, orderBy: { sortOrder: "asc" } }),
    prisma.blogPost.findMany({
      where: { status: "PUBLISHED", noindex: false },
      orderBy: { publishedAt: "desc" },
      take: 10,
    }),
  ]);

  const lines = [
    `# ${settings.brandName}`,
    "",
    `> ${settings.positioning}`,
    "",
    `Website: ${siteUrl}`,
    `Contact: ${settings.contactEmail}`,
    `Delivery Model: ${settings.serviceDeliverySummary}`,
    "",
    "## Confirmed & Pilot Services",
    ...services.map((s) => `- [${s.title}](${siteUrl}/services/${s.slug}) (${s.capabilityStatus}): ${s.summary}`),
    "",
    "## India Markets Served (Remote & Hybrid)",
    ...locations.map((l) => `- [${l.city}, ${l.state}](${siteUrl}/locations/${l.slug}) — ${l.serviceModel} delivery`),
    "",
    "## International Client Markets",
    ...markets.map((m) => `- [${m.country}](${siteUrl}/international/${m.slug}) — ${m.timezoneOverlap}`),
    "",
    "## Recent Editorial Guides",
    ...posts.map((p) => `- [${p.title}](${siteUrl}/insights/${p.slug}): ${p.excerpt}`),
    "",
    "Note: This file summarizes verified public company information. It is optional and complements standard HTML, XML sitemaps, and JSON-LD structured data.",
  ];

  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600",
    },
  });
}
