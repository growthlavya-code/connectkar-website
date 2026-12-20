import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { WebsiteAuditClient } from "@/components/WebsiteAuditClient";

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
    <div className="mx-auto max-w-[1160px] px-5 py-14 sm:px-8 lg:py-20">
      <JsonLd data={buildBreadcrumbJsonLd(crumbs)} />
      <Breadcrumbs items={crumbs} />

      <div className="mb-10 max-w-3xl">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#BD3F3D]">
          Live Diagnostic Scanner
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-[-0.035em] text-[#090B0E] sm:text-5xl">
          Website Marketing, Technical SEO &amp; AI Readiness Audit
        </h1>
        <p className="mt-4 text-base text-[#3D4C5E]">
          Enter a public website URL to run automated checks on rendered metadata, headings,
          structured data, mobile tags, security headers, and robots.txt AI crawler access.
        </p>
      </div>

      <WebsiteAuditClient />
    </div>
  );
}
