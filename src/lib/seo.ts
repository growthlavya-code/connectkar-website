import type { Metadata } from "next";
import { prisma } from "./prisma";
import { getSiteUrl } from "./utils";

export async function getSiteSettings() {
  const settings = await prisma.siteSettings.findUnique({ where: { id: "default" } });
  if (settings) return settings;
  return {
    id: "default",
    brandName: "ConnectKar",
    tagline: "Strategy. Creativity. Growth. Connected.",
    positioning: "Connecting brands with the right people, through the right strategy.",
    logoUrl: "",
    logoIsPlaceholder: true,
    primaryColor: "#111214",
    accentColor: "#D94326",
    contactEmail: "hello@connectkar.com",
    contactPhone: "+91 [UPDATE-IN-ADMIN]",
    whatsappNumber: "919999999999",
    registeredCity: "India — Remote & Hybrid Delivery",
    serviceDeliverySummary:
      "Serving Mumbai, Bengaluru, Chennai, Delhi NCR, Hyderabad, Pune, and international markets.",
    heroHeadline: "Strategy. Creativity. Growth. Connected.",
    heroSubheadline:
      "India-based marketing and creative services built for businesses that want to grow across markets.",
    heroPrimaryCta: "Book a Strategy Call",
    heroSecondaryCta: "View Our Work",
    conversionHeadline: "Let's Talk About Your Next Move.",
    ga4Id: "",
    gtmId: "",
    clarityId: "",
    googleAdsId: "",
    metaPixelId: "",
    linkedinPartnerId: "",
    gscVerification: "",
    bingVerification: "",
    indexNowKey: "",
    allowAiSearchCrawlers: true,
    allowAiTrainingCrawlers: false,
    enableLlmsTxt: true,
    robotsCustomRules: "",
    updatedAt: new Date(),
  };
}

export function buildMetadata(params: {
  title: string;
  description: string;
  path: string;
  canonical?: string;
  noindex?: boolean;
  ogImage?: string;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
}): Metadata {
  const siteUrl = getSiteUrl();
  const isStatic = process.env.STATIC_EXPORT === "true";
  const normalizedPath = params.path.startsWith("/") ? params.path : `/${params.path}`;
  const canonicalPath =
    normalizedPath === "/" ? "/" : isStatic ? `${normalizedPath}/` : normalizedPath;
  const canonicalUrl = params.canonical?.trim() || `${siteUrl}${canonicalPath === "/" ? "/" : canonicalPath}`;
  const ogImg =
    params.ogImage?.trim() ||
    (isStatic
      ? `${siteUrl}/images/hero-studio.jpg`
      : `${siteUrl}/api/og?title=${encodeURIComponent(params.title)}&subtitle=${encodeURIComponent("ConnectKar — Strategy. Creativity. Growth.")}`);

  return {
    title: params.title,
    description: params.description,
    alternates: {
      canonical: canonicalUrl,
    },
    robots: params.noindex
      ? { index: false, follow: false }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
          },
        },
    openGraph: {
      title: params.title,
      description: params.description,
      url: canonicalUrl,
      siteName: "ConnectKar",
      type: params.type || "website",
      publishedTime: params.publishedTime,
      modifiedTime: params.modifiedTime,
      images: [
        {
          url: ogImg,
          width: 1200,
          height: 630,
          alt: params.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: params.title,
      description: params.description,
      images: [ogImg],
    },
  };
}

export function buildOrganizationJsonLd(settings: {
  brandName: string;
  positioning: string;
  contactEmail: string;
}) {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": `${siteUrl}/#organization`,
    name: settings.brandName,
    url: siteUrl,
    description: settings.positioning,
    email: settings.contactEmail,
    areaServed: [
      { "@type": "Country", name: "India" },
      { "@type": "City", name: "Mumbai" },
      { "@type": "City", name: "Bengaluru" },
      { "@type": "City", name: "Chennai" },
      { "@type": "Country", name: "United States" },
      { "@type": "Country", name: "United Kingdom" },
      { "@type": "Country", name: "United Arab Emirates" },
    ],
    knowsAbout: [
      "Digital Marketing",
      "Brand Strategy",
      "Technical SEO",
      "Answer Engine Optimization",
      "Generative Engine Optimization",
      "Performance Marketing",
      "Next.js Web Development",
      "AI Marketing Automation",
    ],
  };
}

export function buildWebSiteJsonLd() {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    url: siteUrl,
    name: "ConnectKar",
    publisher: { "@id": `${siteUrl}/#organization` },
  };
}

export function buildBreadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: `${siteUrl}${item.path === "/" ? "" : item.path}`,
    })),
  };
}

export function buildFaqJsonLd(faqs: Array<{ question: string; answer: string }>) {
  if (!faqs.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.answer,
      },
    })),
  };
}

export function buildServiceJsonLd(params: {
  name: string;
  description: string;
  path: string;
  categoryName: string;
}) {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${siteUrl}${params.path}#service`,
    name: params.name,
    description: params.description,
    serviceType: params.categoryName,
    url: `${siteUrl}${params.path}`,
    provider: { "@id": `${siteUrl}/#organization` },
    areaServed: ["India", "United States", "United Kingdom", "United Arab Emirates", "Singapore"],
  };
}

export function buildArticleJsonLd(params: {
  title: string;
  description: string;
  path: string;
  image: string;
  authorName: string;
  publishedAt: Date;
  updatedAt: Date;
  wordCount: number;
}) {
  const siteUrl = getSiteUrl();
  const fullImage = params.image.startsWith("http") ? params.image : `${siteUrl}${params.image}`;
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${siteUrl}${params.path}#article`,
    headline: params.title,
    description: params.description,
    image: fullImage,
    url: `${siteUrl}${params.path}`,
    datePublished: params.publishedAt.toISOString(),
    dateModified: params.updatedAt.toISOString(),
    wordCount: params.wordCount,
    author: {
      "@type": "Person",
      name: params.authorName,
    },
    publisher: { "@id": `${siteUrl}/#organization` },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${siteUrl}${params.path}`,
    },
  };
}

export function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function renderUrlSetXml(
  entries: Array<{ loc: string; lastmod?: Date | string; changefreq?: string; priority?: string }>
): string {
  const items = entries
    .map((e) => {
      const lm = e.lastmod
        ? `<lastmod>${typeof e.lastmod === "string" ? e.lastmod : e.lastmod.toISOString()}</lastmod>`
        : "";
      const cf = e.changefreq ? `<changefreq>${e.changefreq}</changefreq>` : "";
      const pr = e.priority ? `<priority>${e.priority}</priority>` : "";
      return `  <url><loc>${escapeXml(e.loc)}</loc>${lm}${cf}${pr}</url>`;
    })
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</urlset>`;
}

export function renderSitemapIndexXml(sitemaps: Array<{ loc: string; lastmod?: Date }>): string {
  const items = sitemaps
    .map(
      (s) =>
        `  <sitemap><loc>${escapeXml(s.loc)}</loc>${
          s.lastmod ? `<lastmod>${s.lastmod.toISOString()}</lastmod>` : ""
        }</sitemap>`
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</sitemapindex>`;
}
