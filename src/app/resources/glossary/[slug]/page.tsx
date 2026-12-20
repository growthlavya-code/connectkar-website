import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Check } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { safeJsonParse } from "@/lib/utils";
import { JsonLd } from "@/components/JsonLd";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { LimeCtaBand } from "@/components/LimeCtaBand";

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
    <article className="bg-white text-[#090B0E]">
      <JsonLd data={buildBreadcrumbJsonLd(crumbs)} />

      <PageHeroBanner
        crumbs={crumbs}
        eyebrow={`${term.category} • Glossary`}
        badge="Direct Answer"
        title={`What Is ${term.term}?`}
        subtitle={term.shortDefinition}
        primaryCta={{ label: "Browse All Terms", href: "/resources/glossary" }}
        secondaryCta={{ label: "Book Strategy Call", href: "/book-consultation" }}
      />

      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-[1040px] space-y-8 px-5 sm:px-8">
          <div className="rounded-[14px] border border-[#E5E7EB] bg-[#F4F4F4] p-7 sm:p-8">
            <h2 className="text-2xl font-bold tracking-[-0.025em] text-[#090B0E]">
              Detailed Explanation
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#3D4C5E]">{term.explanation}</p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {apps.length > 0 && (
              <div className="rounded-[14px] bg-[#090B0E] p-7 text-white">
                <h2 className="font-mono text-xs uppercase tracking-wider text-[#ADFF1C]">
                  Business Applications
                </h2>
                <ul className="mt-4 space-y-3 text-sm text-white/85">
                  {apps.map((a, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#ADFF1C]" />
                      <span>{a}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {examples.length > 0 && (
              <div className="rounded-[14px] border border-[#E5E7EB] bg-[#F4F4F4] p-7">
                <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-[#BD3F3D]">
                  Practical Examples
                </h2>
                <div className="mt-4 space-y-3">
                  {examples.map((ex, i) => (
                    <div
                      key={i}
                      className="rounded-[10px] border border-[#E5E7EB] bg-white p-4 text-sm text-[#090B0E]"
                    >
                      {ex}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {services.length > 0 && (
            <div className="pt-4">
              <h2 className="text-xl font-bold text-[#090B0E]">Related ConnectKar Services</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {services.map((s) => (
                  <Link
                    key={s.id}
                    href={`/services/${s.slug}`}
                    className="seox-card-hover group rounded-[12px] border border-[#E5E7EB] bg-white p-5 hover:border-[#090B0E]"
                  >
                    <div className="flex items-center justify-between font-bold text-[#090B0E] group-hover:text-[#BD3F3D]">
                      <span>{s.shortTitle}</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </div>
                    <p className="mt-1.5 text-xs text-[#4B5563]">{s.summary}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <LimeCtaBand />
    </article>
  );
}
