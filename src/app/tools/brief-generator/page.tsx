import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { BriefGeneratorClient } from "@/components/BriefGeneratorClient";

export const revalidate = 600;

export async function generateMetadata() {
  return buildMetadata({
    title: "AI Project Brief Generator | ConnectKar",
    description:
      "Generate a clean, structured marketing, branding, SEO, or Next.js project brief and submit it directly to ConnectKar with your approval.",
    path: "/tools/brief-generator",
  });
}

export default function BriefGeneratorPage() {
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "AI Tools", path: "/tools" },
    { name: "Project Brief Generator", path: "/tools/brief-generator" },
  ];

  return (
    <div className="mx-auto max-w-[1360px] px-5 py-14 sm:px-8 lg:py-20">
      <JsonLd data={buildBreadcrumbJsonLd(crumbs)} />
      <Breadcrumbs items={crumbs} />

      <div className="mb-10 max-w-3xl">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#BD3F3D]">
          Structured Discovery
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-[-0.035em] text-[#090B0E] sm:text-5xl">
          AI Project Brief Generator
        </h1>
        <p className="mt-4 text-base text-[#3D4C5E]">
          Assemble your commercial goals, target markets, and capability priorities into a clean
          brief you can share internally or submit directly to our strategists.
        </p>
      </div>

      <BriefGeneratorClient />
    </div>
  );
}
