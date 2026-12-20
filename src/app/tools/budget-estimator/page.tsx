import { prisma } from "@/lib/prisma";
import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { BudgetEstimatorClient } from "@/components/BudgetEstimatorClient";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { LimeCtaBand } from "@/components/LimeCtaBand";

export const revalidate = 600;

export async function generateMetadata() {
  return buildMetadata({
    title: "Interactive Marketing Budget Estimator (INR & USD) | ConnectKar",
    description:
      "Estimate indicative monthly marketing retainers in INR or USD across SEO, AI Search Optimization, Performance Marketing, Branding, and Next.js Web Engineering.",
    path: "/tools/budget-estimator",
  });
}

export default async function BudgetEstimatorPage() {
  const rules = await prisma.budgetRule.findMany({
    where: { active: true },
    orderBy: { sortOrder: "asc" },
  });

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "AI Tools", path: "/tools" },
    { name: "Budget Estimator", path: "/tools/budget-estimator" },
  ];

  return (
    <div className="bg-white text-[#090B0E]">
      <JsonLd data={buildBreadcrumbJsonLd(crumbs)} />

      <PageHeroBanner
        crumbs={crumbs}
        eyebrow="Indicative Investment Planner"
        badge="INR & USD"
        title="Marketing Budget Estimator."
        subtitle="Transparent monthly ranges driven by ConnectKar's admin-approved pricing rules."
        image="/images/performance-studio.jpg"
        imageAlt="Minimalist podiums representing clear investment planning"
      />

      <section className="bg-[#F4F4F4] py-14 lg:py-20">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <BudgetEstimatorClient rules={rules} />
        </div>
      </section>

      <LimeCtaBand
        title="Need A Custom Proposal With Exact Milestones?"
        subtitle="Share your target channels and we'll prepare a scoped roadmap."
        primaryLabel="Request a Proposal"
        primaryHref="/request-proposal"
        secondaryLabel="Book a Strategy Call"
        secondaryHref="/book-consultation"
      />
    </div>
  );
}
