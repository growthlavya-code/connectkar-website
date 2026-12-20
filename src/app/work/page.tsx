import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { safeJsonParse } from "@/lib/utils";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";

export const revalidate = 600;

export async function generateMetadata() {
  return buildMetadata({
    title: "Our Work & Case Studies | ConnectKar",
    description:
      "Explore ConnectKar's strategic marketing, brand identity, technical SEO, and digital launch case studies across India and global markets.",
    path: "/work",
  });
}

export default async function WorkPage() {
  const caseStudies = await prisma.caseStudy.findMany({
    where: { published: true },
    orderBy: { createdAt: "desc" },
  });

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Our Work", path: "/work" },
  ];

  return (
    <div className="mx-auto max-w-[1360px] px-5 py-14 sm:px-8 lg:py-20">
      <JsonLd data={buildBreadcrumbJsonLd(crumbs)} />
      <Breadcrumbs items={crumbs} />

      <div className="max-w-3xl">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#BD3F3D]">
          Selected Work
        </p>
        <h1 className="mt-4 text-4xl font-semibold tracking-[-0.035em] text-[#090B0E] sm:text-6xl">
          Editorial case studies focused on real commercial challenges.
        </h1>
        <p className="mt-4 text-base text-[#3D4C5E]">
          Every project is documented across challenge, strategy, creative execution, and verified
          deliverables—with clear labeling whenever an editorial template awaits final client
          sign-off.
        </p>
      </div>

      <div className="mt-14 space-y-10">
        {caseStudies.map((cs) => {
          const deliverables = safeJsonParse<string[]>(cs.deliverablesJson, []);
          return (
            <article
              key={cs.id}
              className="grid gap-8 border border-[#E5E7EB] bg-white p-6 sm:p-8 lg:grid-cols-12 lg:items-center"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EAE7DF] lg:col-span-5">
                <Image
                  src={cs.coverImage}
                  alt={cs.coverImageAlt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover"
                />
              </div>
              <div className="lg:col-span-7">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#64748B]">
                  <span>{cs.industry}</span>
                  <span>•</span>
                  <span>{cs.market}</span>
                  {cs.isSamplePlaceholder && (
                    <span className="border border-amber-300 bg-amber-50 px-2 py-0.5 text-amber-900">
                      Editorial Template — Replace in Admin
                    </span>
                  )}
                </div>
                <h2 className="mt-3 text-2xl font-semibold tracking-[-0.025em] text-[#090B0E] sm:text-3xl">
                  <Link href={`/case-studies/${cs.slug}`} className="hover:text-[#BD3F3D]">
                    {cs.title}
                  </Link>
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#3D4C5E]">{cs.challenge}</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {deliverables.map((d) => (
                    <span
                      key={d}
                      className="border border-[#E5E7EB] bg-[#F4F4F4] px-2.5 py-1 text-xs text-[#3D4C5E]"
                    >
                      {d}
                    </span>
                  ))}
                </div>
                <Link
                  href={`/case-studies/${cs.slug}`}
                  className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#090B0E] hover:text-[#BD3F3D]"
                >
                  Inspect Full Case Study
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
