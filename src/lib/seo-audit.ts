import { prisma } from "./prisma";

export interface SeoAuditIssue {
  severity: "ERROR" | "IMPROVEMENT" | "EXTERNAL_CHECK";
  category: string;
  path: string;
  message: string;
}

export async function runInternalSeoAudit() {
  const [services, locations, markets, posts, caseStudies, glossary, media, redirects, clusters] =
    await Promise.all([
      prisma.service.findMany(),
      prisma.location.findMany(),
      prisma.internationalMarket.findMany(),
      prisma.blogPost.findMany(),
      prisma.caseStudy.findMany(),
      prisma.glossaryTerm.findMany(),
      prisma.mediaAsset.findMany(),
      prisma.redirectRule.findMany({ where: { active: true } }),
      prisma.seoKeywordCluster.findMany(),
    ]);

  const issues: SeoAuditIssue[] = [];
  const titleMap = new Map<string, string[]>();
  const descMap = new Map<string, string[]>();

  const registerPage = (path: string, title: string, desc: string, published: boolean, noindex: boolean) => {
    if (!published) return;
    if (!title || title.trim().length < 15) {
      issues.push({
        severity: "ERROR",
        category: "Metadata",
        path,
        message: "Missing or overly short SEO title (< 15 chars).",
      });
    } else if (title.length > 65) {
      issues.push({
        severity: "IMPROVEMENT",
        category: "Metadata",
        path,
        message: `SEO title is ${title.length} characters (recommended <= 60–65).`,
      });
    }

    if (!desc || desc.trim().length < 50) {
      issues.push({
        severity: "ERROR",
        category: "Metadata",
        path,
        message: "Missing or overly short meta description (< 50 chars).",
      });
    } else if (desc.length > 165) {
      issues.push({
        severity: "IMPROVEMENT",
        category: "Metadata",
        path,
        message: `Meta description is ${desc.length} characters (recommended <= 155–160).`,
      });
    }

    if (noindex) {
      issues.push({
        severity: "IMPROVEMENT",
        category: "Indexability",
        path,
        message: "Published page is marked noindex. Confirm this is intentional.",
      });
    }

    const normTitle = title.trim().toLowerCase();
    if (normTitle) {
      titleMap.set(normTitle, [...(titleMap.get(normTitle) || []), path]);
    }
    const normDesc = desc.trim().toLowerCase();
    if (normDesc) {
      descMap.set(normDesc, [...(descMap.get(normDesc) || []), path]);
    }
  };

  services.forEach((s) =>
    registerPage(`/services/${s.slug}`, s.seoTitle, s.metaDescription, s.published, s.noindex)
  );
  locations.forEach((l) =>
    registerPage(`/locations/${l.slug}`, l.seoTitle, l.metaDescription, l.published, l.noindex)
  );
  markets.forEach((m) =>
    registerPage(`/international/${m.slug}`, m.seoTitle, m.metaDescription, m.published, m.noindex)
  );
  posts.forEach((p) =>
    registerPage(`/insights/${p.slug}`, p.seoTitle, p.metaDescription, p.status === "PUBLISHED", p.noindex)
  );
  caseStudies.forEach((c) =>
    registerPage(`/case-studies/${c.slug}`, c.seoTitle, c.metaDescription, c.published, c.noindex)
  );
  glossary.forEach((g) =>
    registerPage(`/resources/glossary/${g.slug}`, g.seoTitle, g.metaDescription, g.published, g.noindex)
  );

  for (const [title, paths] of titleMap.entries()) {
    if (paths.length > 1) {
      issues.push({
        severity: "ERROR",
        category: "Duplicate Metadata",
        path: paths.join(", "),
        message: `Duplicate SEO title detected across ${paths.length} URLs: "${title.slice(0, 60)}"`,
      });
    }
  }

  for (const [desc, paths] of descMap.entries()) {
    if (paths.length > 1) {
      issues.push({
        severity: "ERROR",
        category: "Duplicate Metadata",
        path: paths.join(", "),
        message: `Duplicate meta description detected across ${paths.length} URLs: "${desc.slice(0, 60)}"`,
      });
    }
  }

  // Missing ALT text check
  for (const m of media) {
    if (!m.altText.trim()) {
      issues.push({
        severity: "ERROR",
        category: "Accessibility & Visual SEO",
        path: m.url,
        message: `Media asset "${m.filename}" is missing descriptive ALT text.`,
      });
    }
  }

  // Redirect loop & chain check
  const redirectMap = new Map(redirects.map((r) => [r.fromPath, r.toPath]));
  for (const r of redirects) {
    if (r.fromPath === r.toPath) {
      issues.push({
        severity: "ERROR",
        category: "Redirects",
        path: r.fromPath,
        message: "Self-referencing redirect loop detected.",
      });
    } else if (redirectMap.has(r.toPath)) {
      issues.push({
        severity: "IMPROVEMENT",
        category: "Redirects",
        path: `${r.fromPath} -> ${r.toPath}`,
        message: "Multi-hop redirect chain detected. Point directly to the final destination URL.",
      });
    }
  }

  // Placeholder / verification audit reminders
  const sampleCases = caseStudies.filter((c) => c.published && c.isSamplePlaceholder);
  if (sampleCases.length > 0) {
    issues.push({
      severity: "IMPROVEMENT",
      category: "E-E-A-T & Verification",
      path: "/case-studies",
      message: `${sampleCases.length} published case study template(s) are still marked as sample placeholders. Replace with verified engagements before public launch.`,
    });
  }

  const unvalidatedClusters = clusters.filter((c) => c.validationStatus === "SEED_UNVALIDATED");
  if (unvalidatedClusters.length > 0) {
    issues.push({
      severity: "EXTERNAL_CHECK",
      category: "Keyword Validation",
      path: "/admin/seo",
      message: `${unvalidatedClusters.length} keyword clusters are initial seed candidates. Validate search volumes in Google Keyword Planner and Search Console.`,
    });
  }

  issues.push(
    {
      severity: "EXTERNAL_CHECK",
      category: "Search Console Indexing",
      path: "/sitemap.xml",
      message: "Verify actual indexed URL count and crawl errors directly inside Google Search Console and Bing Webmaster Tools (sitemap inclusion does not guarantee indexation).",
    },
    {
      severity: "EXTERNAL_CHECK",
      category: "Real-User Core Web Vitals",
      path: "/",
      message: "Evaluate live CrUX field LCP/INP/CLS in PageSpeed Insights after production deployment.",
    }
  );

  const errorCount = issues.filter((i) => i.severity === "ERROR").length;
  const improvementCount = issues.filter((i) => i.severity === "IMPROVEMENT").length;
  const score = Math.max(0, 100 - errorCount * 12 - improvementCount * 3);

  return {
    score,
    counts: {
      services: services.filter((s) => s.published && !s.noindex).length,
      locations: locations.filter((l) => l.published && !l.noindex).length,
      international: markets.filter((m) => m.published && !m.noindex).length,
      blogs: posts.filter((p) => p.status === "PUBLISHED" && !p.noindex).length,
      caseStudies: caseStudies.filter((c) => c.published && !c.noindex).length,
      glossary: glossary.filter((g) => g.published && !g.noindex).length,
      redirects: redirects.length,
      errors: errorCount,
      improvements: improvementCount,
    },
    issues,
  };
}
