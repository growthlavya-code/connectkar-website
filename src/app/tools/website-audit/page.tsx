import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { WebsiteAuditClient } from "@/components/WebsiteAuditClient";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { LimeCtaBand } from "@/components/LimeCtaBand";

export const revalidate = 600;

export async function generateMetadata() {
  return buildMetadata({
    title: "Free Website Marketing & AI Search Audit Tool | ConnectKar",
    description:
      "Inspect your public website for technical SEO, metadata, JSON-LD structured data, accessibility ALT tags, and AI search crawler policies.",
    path: "/tools/website-audit",
  });
}

export default function WebsiteAuditPage() {
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "AI Tools", path: "/tools" },
    { name: "Website Marketing Audit", path: "/tools/website-audit" },
  ];

  return (
    <div className="bg-white text-[#090B0E]">
      <JsonLd data={buildBreadcrumbJsonLd(crumbs)} />

      <PageHeroBanner
        crumbs={crumbs}
        eyebrow="Live Diagnostic Scanner"
        badge="SEO + AEO + GEO"
        title="Website Marketing & AI Readiness Audit."
        subtitle="Check metadata, H1 hierarchy, JSON-LD schema, security headers, and AI crawler policies in seconds."
        image="/images/geo-search.jpg"
        imageAlt="Optical precision lenses representing technical SEO and AI search auditing"
      />

      <section className="bg-[#F4F4F4] py-14 lg:py-20">
        <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
          <WebsiteAuditClient />
        </div>
      </section>

      <LimeCtaBand
        title="Want A Deep Human Technical SEO & GEO Audit?"
        subtitle="Our engineering and search team will walk you through every high-impact fix."
      />
    </div>
  );
}
