import { prisma } from "@/lib/prisma";
import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { BudgetEstimatorClient } from "@/components/BudgetEstimatorClient";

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
    <div className="mx-auto max-w-[1360px] px-5 py-14 sm:px-8 lg:py-20">
      <JsonLd data={buildBreadcrumbJsonLd(crumbs)} />
      <Breadcrumbs items={crumbs} />

      <div className="mb-10 max-w-3xl">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#D94326]">
          Indicative Investment Planner
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-[-0.035em] text-[#111214] sm:text-5xl">
          Marketing Budget Estimator
        </h1>
        <p className="mt-4 text-base text-[#52565E]">
          Explore transparent indicative investment ranges managed from ConnectKar&apos;s approved
          pricing rules—for Indian growth companies and international partners.
        </p>
      </div>

      <BudgetEstimatorClient rules={rules} />
    </div>
  );
}
