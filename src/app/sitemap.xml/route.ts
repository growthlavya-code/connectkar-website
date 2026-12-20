import { NextResponse } from "next/server";
import { getSiteUrl } from "@/lib/utils";
import { renderSitemapIndexXml } from "@/lib/seo";

export const revalidate = 3600;

export async function GET() {
  const siteUrl = getSiteUrl();
  const now = new Date();
  const types = [
    "pages.xml",
    "services.xml",
    "locations.xml",
    "international.xml",
    "industries.xml",
    "blogs.xml",
    "case-studies.xml",
    "glossary.xml",
  ];

  const xml = renderSitemapIndexXml(
    types.map((t) => ({
      loc: `${siteUrl}/sitemaps/${t}`,
      lastmod: now,
    }))
  );

  return new NextResponse(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=600",
    },
  });
}
