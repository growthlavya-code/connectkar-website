import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Instrument_Serif, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { prisma } from "@/lib/prisma";
import { buildOrganizationJsonLd, buildWebSiteJsonLd, getSiteSettings } from "@/lib/seo";
import { getSiteUrl } from "@/lib/utils";
import { JsonLd } from "@/components/JsonLd";
import { SiteHeader, NavServiceGroup } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { EditorialCursor } from "@/components/MotionPrimitives";
import { AiConsultantWidget } from "@/components/AiConsultantWidget";
import { AnalyticsScripts } from "@/components/AnalyticsScripts";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const instrument = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const siteUrl = getSiteUrl();
  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: `${settings.brandName} | Marketing, Branding, SEO & AI Growth Agency in India`,
      template: `%s`,
    },
    description: settings.positioning,
    verification: {
      google: settings.gscVerification || undefined,
      other: settings.bingVerification ? { "msvalidate.01": settings.bingVerification } : undefined,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [settings, categories] = await Promise.all([
    getSiteSettings(),
    prisma.serviceCategory.findMany({
      where: { active: true },
      orderBy: { sortOrder: "asc" },
      include: {
        services: {
          where: { published: true },
          orderBy: { sortOrder: "asc" },
          select: { slug: true, shortTitle: true, capabilityStatus: true },
        },
      },
    }),
  ]);

  const serviceGroups: NavServiceGroup[] = categories
    .filter((c) => c.services.length > 0)
    .map((c) => ({
      categoryName: c.name,
      pillar: c.pillar,
      items: c.services,
    }));

  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${instrument.variable} ${jetbrains.variable}`}
    >
      <body className="min-h-screen bg-[#FAF9F6] text-[#111214] antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-[#111214] focus:px-4 focus:py-2 focus:text-white"
        >
          Skip to main content
        </a>
        <JsonLd data={[buildOrganizationJsonLd(settings), buildWebSiteJsonLd()]} />
        <EditorialCursor />
        <SiteHeader
          brandName={settings.brandName}
          logoUrl={settings.logoUrl}
          serviceGroups={serviceGroups}
        />
        <main id="main-content">{children}</main>
        <SiteFooter settings={settings} />
        <AiConsultantWidget />
        <AnalyticsScripts
          ga4Id={settings.ga4Id}
          gtmId={settings.gtmId}
          clarityId={settings.clarityId}
        />
      </body>
    </html>
  );
}
