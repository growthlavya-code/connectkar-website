import type { MetadataRoute } from "next";
import { getSiteSettings } from "@/lib/seo";
import { getSiteUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const settings = await getSiteSettings();
  const siteUrl = getSiteUrl();

  const rules: MetadataRoute.Robots["rules"] = [
    {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/admin/", "/api/", "/login"],
    },
    {
      userAgent: "Googlebot",
      allow: "/",
      disallow: ["/admin", "/api/"],
    },
    {
      userAgent: "Bingbot",
      allow: "/",
      disallow: ["/admin", "/api/"],
    },
    {
      userAgent: "OAI-SearchBot",
      allow: settings.allowAiSearchCrawlers ? "/" : undefined,
      disallow: settings.allowAiSearchCrawlers ? ["/admin", "/api/"] : "/",
    },
    {
      userAgent: "PerplexityBot",
      allow: settings.allowAiSearchCrawlers ? "/" : undefined,
      disallow: settings.allowAiSearchCrawlers ? ["/admin", "/api/"] : "/",
    },
    {
      userAgent: "GPTBot",
      allow: settings.allowAiTrainingCrawlers ? "/" : undefined,
      disallow: settings.allowAiTrainingCrawlers ? ["/admin", "/api/"] : "/",
    },
    {
      userAgent: "ClaudeBot",
      allow: settings.allowAiTrainingCrawlers ? "/" : undefined,
      disallow: settings.allowAiTrainingCrawlers ? ["/admin", "/api/"] : "/",
    },
  ];

  return {
    rules,
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
