import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Check } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { safeJsonParse } from "@/lib/utils";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { LeadCaptureForm } from "@/components/LeadCaptureForm";

export const revalidate = 600;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const ind = await prisma.industry.findUnique({ where: { slug } });
  if (!ind || !ind.published) return {};
  return buildMetadata({
    title: ind.seoTitle,
    description: ind.metaDescription,
    path: `/industries/${ind.slug}`,
    noindex: ind.noindex,
  });
}

export default async function IndustryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const ind = await prisma.industry.findUnique({ where: { slug } });
  if (!ind || !ind.published) notFound();

  const challenges = safeJsonParse<string[]>(ind.challengesJson, []);
  const solutions = safeJsonParse<string[]>(ind.solutionsJson, []);
  const serviceSlugs = safeJsonParse<string[]>(ind.servicesJson, []);
  const services = serviceSlugs.length
    ? await prisma.service.findMany({ where: { slug: { in: serviceSlugs }, published: true } })
    : [];

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Industries", path: "/industries" },
    { name: ind.name, path: `/industries/${ind.slug}` },
  ];

  return (
    <div className="mx-auto max-w-[1360px] px-5 py-14 sm:px-8 lg:py-20">
      <JsonLd data={buildBreadcrumbJsonLd(crumbs)} />
      <Breadcrumbs items={crumbs} />

      <div className="max-w-3xl border-b border-[#E5E3DC] pb-12">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#D94326]">
          Industry Practice
        </p>
        <h1 className="mt-4 text-4xl font-semibold tracking-[-0.035em] text-[#111214] sm:text-5xl">
          {ind.headline}
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-[#52565E]">{ind.intro}</p>
      </div>

      <div className="grid gap-10 border-b border-[#E5E3DC] py-14 lg:grid-cols-2">
        <div>
          <h2 className="text-2xl font-semibold text-[#111214]">Key Growth Challenges</h2>
          <ul className="mt-5 space-y-3 text-sm text-[#52565E]">
            {challenges.map((c, idx) => (
              <li key={idx} className="border-l-2 border-[#D94326] bg-white p-4">
                {c}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-2xl font-semibold text-[#111214]">ConnectKar Approach</h2>
          <ul className="mt-5 space-y-3 text-sm text-[#111214]">
            {solutions.map((s, idx) => (
              <li key={idx} className="flex items-start gap-3 border border-[#E5E3DC] bg-white p-4">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0F4C45]" />
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {services.length > 0 && (
        <div className="border-b border-[#E5E3DC] py-14">
          <h2 className="text-2xl font-semibold text-[#111214]">Recommended Capabilities</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {services.map((s) => (
              <Link
                key={s.id}
                href={`/services/${s.slug}`}
                className="group border border-[#E5E3DC] bg-white p-5 hover:border-[#111214]"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-[#111214] group-hover:text-[#D94326]">
                    {s.shortTitle}
                  </h3>
                  <ArrowUpRight className="h-4 w-4 text-[#9CA0A8]" />
                </div>
                <p className="mt-2 text-xs text-[#52565E]">{s.summary}</p>
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="grid gap-10 pt-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 className="text-3xl font-semibold text-[#111214]">
            Discuss {ind.name} growth with our team.
          </h2>
        </div>
        <div className="lg:col-span-7">
          <LeadCaptureForm sourceLabel={`Industry Page: ${ind.name}`} />
        </div>
      </div>
    </div>
  );
}
