import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { LimeCtaBand } from "@/components/LimeCtaBand";

export const revalidate = 600;

export async function generateMetadata() {
  return buildMetadata({
    title: "Emerging Marketing & AI Search Glossary | ConnectKar",
    description:
      "Understand GEO, AEO, LLMO, Agentic AI, Semantic SEO, Entity SEO, First-Party Data, Marketing Mix Modeling, and Dark Social with practical business examples.",
    path: "/resources/glossary",
  });
}

export default async function GlossaryPage() {
  const terms = await prisma.glossaryTerm.findMany({
    where: { published: true },
    orderBy: { term: "asc" },
  });

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Resources", path: "/resources" },
    { name: "Marketing Glossary", path: "/resources/glossary" },
  ];

  return (
    <div className="bg-white text-[#090B0E]">
      <JsonLd data={buildBreadcrumbJsonLd(crumbs)} />

      <PageHeroBanner
        crumbs={crumbs}
        eyebrow="Emerging Marketing Glossary"
        badge={`${terms.length} Terms`}
        title="AI Search, Modern SEO & Growth Glossary."
        subtitle="High-signal definitions, real business applications, and examples — zero thin filler."
        image="/images/geo-search.jpg"
        imageAlt="Optical precision lenses representing clear AI search definitions"
        primaryCta={{ label: "Explore AI Search Hub", href: "/services/ai-search-optimization-geo-aeo" }}
        secondaryCta={{ label: "Run Website Audit", href: "/tools/website-audit" }}
      />

      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {terms.map((t, idx) => (
              <Link
                key={t.id}
                href={`/resources/glossary/${t.slug}`}
                className="seox-card-hover group flex flex-col justify-between rounded-[14px] border border-[#E5E7EB] bg-[#F4F4F4] p-6 transition-colors hover:border-[#090B0E] hover:bg-white"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-[#090B0E] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#ADFF1C]">
                      {t.category}
                    </span>
                    <span className="font-mono text-xs text-[#64748B]">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h2 className="mt-4 text-xl font-bold tracking-[-0.02em] text-[#090B0E] group-hover:text-[#BD3F3D]">
                    {t.term}
                  </h2>
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#4B5563]">
                    {t.shortDefinition}
                  </p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1 text-xs font-bold text-[#090B0E]">
                  Read Definition
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <LimeCtaBand />
    </div>
  );
}
