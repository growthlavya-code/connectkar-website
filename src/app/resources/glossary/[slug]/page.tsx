import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { safeJsonParse } from "@/lib/utils";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";

export const revalidate = 600;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const term = await prisma.glossaryTerm.findUnique({ where: { slug } });
  if (!term || !term.published) return {};
  return buildMetadata({
    title: term.seoTitle,
    description: term.metaDescription,
    path: `/resources/glossary/${term.slug}`,
    noindex: term.noindex,
  });
}

export default async function GlossaryTermPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const term = await prisma.glossaryTerm.findUnique({ where: { slug } });
  if (!term || !term.published) notFound();

  const apps = safeJsonParse<string[]>(term.businessApplicationsJson, []);
  const examples = safeJsonParse<string[]>(term.examplesJson, []);
  const serviceSlugs = safeJsonParse<string[]>(term.relatedServicesJson, []);
  const services = serviceSlugs.length
    ? await prisma.service.findMany({ where: { slug: { in: serviceSlugs }, published: true } })
    : [];

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Glossary", path: "/resources/glossary" },
    { name: term.term, path: `/resources/glossary/${term.slug}` },
  ];

  return (
    <article className="mx-auto max-w-[1000px] px-5 py-14 sm:px-8 lg:py-20">
      <JsonLd data={buildBreadcrumbJsonLd(crumbs)} />
      <Breadcrumbs items={crumbs} />

      <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#0F4C45]">
        {term.category} • Glossary Definition
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-[#090B0E] sm:text-5xl">
        What is {term.term}?
      </h1>

      <div className="mt-6 border-l-4 border-[#090B0E] bg-white p-6 text-base font-medium leading-relaxed text-[#090B0E]">
        {term.shortDefinition}
      </div>

      <section className="mt-10 space-y-6">
        <h2 className="text-2xl font-semibold text-[#090B0E]">Detailed Explanation</h2>
        <p className="text-base leading-relaxed text-[#3D4C5E]">{term.explanation}</p>

        {apps.length > 0 && (
          <div className="pt-4">
            <h2 className="text-xl font-semibold text-[#090B0E]">Business Applications</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-[#3D4C5E]">
              {apps.map((a, i) => (
                <li key={i}>{a}</li>
              ))}
            </ul>
          </div>
        )}

        {examples.length > 0 && (
          <div className="pt-4">
            <h2 className="text-xl font-semibold text-[#090B0E]">Practical Example</h2>
            <div className="mt-3 space-y-3">
              {examples.map((ex, i) => (
                <div key={i} className="border border-[#E5E7EB] bg-white p-5 text-sm text-[#090B0E]">
                  {ex}
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {services.length > 0 && (
        <section className="mt-12 border-t border-[#E5E7EB] pt-10">
          <h2 className="font-mono text-xs uppercase tracking-wider text-[#64748B]">
            Related ConnectKar Services
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {services.map((s) => (
              <Link
                key={s.id}
                href={`/services/${s.slug}`}
                className="group border border-[#E5E7EB] bg-white p-5 hover:border-[#090B0E]"
              >
                <div className="flex items-center justify-between font-semibold text-[#090B0E] group-hover:text-[#BD3F3D]">
                  <span>{s.shortTitle}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </div>
                <p className="mt-1.5 text-xs text-[#3D4C5E]">{s.summary}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
