import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";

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
    <div className="mx-auto max-w-[1360px] px-5 py-14 sm:px-8 lg:py-20">
      <JsonLd data={buildBreadcrumbJsonLd(crumbs)} />
      <Breadcrumbs items={crumbs} />

      <div className="max-w-3xl">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#D94326]">
          Emerging Marketing Resource Center
        </p>
        <h1 className="mt-4 text-4xl font-semibold tracking-[-0.035em] text-[#111214] sm:text-5xl">
          AI Search, Modern SEO &amp; Growth Marketing Glossary
        </h1>
        <p className="mt-4 text-base text-[#52565E]">
          Selectively curated, high-signal definitions explaining each concept, business
          application, and real example—managed dynamically in ConnectKar&apos;s CMS.
        </p>
      </div>

      <div className="mt-14 grid gap-6 md:grid-cols-2">
        {terms.map((t) => (
          <Link
            key={t.id}
            href={`/resources/glossary/${t.slug}`}
            className="group border border-[#E5E3DC] bg-white p-7 hover:border-[#111214]"
          >
            <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-[#767B84]">
              <span className="text-[#0F4C45]">{t.category}</span>
              <ArrowUpRight className="h-4 w-4 group-hover:text-[#D94326]" />
            </div>
            <h2 className="mt-3 text-xl font-semibold text-[#111214] group-hover:text-[#D94326]">
              {t.term}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#52565E]">{t.shortDefinition}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
