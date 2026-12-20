import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { BriefGeneratorClient } from "@/components/BriefGeneratorClient";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { LimeCtaBand } from "@/components/LimeCtaBand";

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
    <div className="bg-white text-[#090B0E]">
      <JsonLd data={buildBreadcrumbJsonLd(crumbs)} />

      <PageHeroBanner
        crumbs={crumbs}
        eyebrow="Structured Discovery"
        badge="CRM-Connected"
        title="AI Project Brief Generator."
        subtitle="Compile your goals, markets, and services into an executive brief ready for internal sharing or direct submission."
        image="/images/ai-agents.jpg"
        imageAlt="ConnectKar AI project brief generator visual"
      />

      <section className="bg-[#F4F4F4] py-14 lg:py-20">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <BriefGeneratorClient />
        </div>
      </section>

      <LimeCtaBand />
    </div>
  );
}
