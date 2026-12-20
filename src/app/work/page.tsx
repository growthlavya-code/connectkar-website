import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { safeJsonParse } from "@/lib/utils";
import { assetPath } from "@/lib/visuals";
import { JsonLd } from "@/components/JsonLd";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { LimeCtaBand } from "@/components/LimeCtaBand";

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
    <div className="bg-white text-[#090B0E]">
      <JsonLd data={buildBreadcrumbJsonLd(crumbs)} />

      <PageHeroBanner
        crumbs={crumbs}
        eyebrow="Selected Work"
        badge={`${caseStudies.length} Case Studies`}
        title="Visual Proof. Commercial Architecture."
        subtitle="Real challenges, clear strategies, and verified deliverables — transparently marked where editorial templates await sign-off."
        image="/images/performance-studio.jpg"
        imageAlt="ConnectKar commercial portfolio and creative direction showcase"
        primaryCta={{ label: "Start Your Project", href: "/request-proposal" }}
        secondaryCta={{ label: "Explore 24 Services", href: "/services" }}
      />

      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {caseStudies.map((cs) => {
              const deliverables = safeJsonParse<string[]>(cs.deliverablesJson, []);
              return (
                <article
                  key={cs.id}
                  className="seox-card-hover group flex flex-col overflow-hidden rounded-[16px] bg-[#090B0E] text-white"
                >
                  <Link
                    href={`/case-studies/${cs.slug}`}
                    className="relative block aspect-[4/3] w-full overflow-hidden"
                  >
                    <Image
                      src={assetPath(cs.coverImage)}
                      alt={cs.coverImageAlt}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#090B0E] via-[#090B0E]/35 to-transparent" />
                    <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                      <span className="rounded-full bg-[#ADFF1C] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#090B0E]">
                        {cs.industry}
                      </span>
                      <span className="rounded-full border border-white/25 bg-black/50 px-2.5 py-0.5 font-mono text-[10px] uppercase text-white backdrop-blur-sm">
                        {cs.market}
                      </span>
                    </div>
                    {cs.isSamplePlaceholder && (
                      <span className="absolute bottom-3 left-4 rounded-full bg-amber-300/95 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#090B0E]">
                        Editorial Template
                      </span>
                    )}
                  </Link>

                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <h2 className="text-xl font-bold leading-snug tracking-[-0.02em] text-white">
                        <Link
                          href={`/case-studies/${cs.slug}`}
                          className="transition-colors hover:text-[#ADFF1C]"
                        >
                          {cs.title}
                        </Link>
                      </h2>
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {deliverables.slice(0, 3).map((d) => (
                          <span
                            key={d}
                            className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] text-white/80"
                          >
                            {d}
                          </span>
                        ))}
                      </div>
                    </div>

                    <Link
                      href={`/case-studies/${cs.slug}`}
                      className="mt-6 inline-flex items-center justify-between border-t border-white/10 pt-4 text-sm font-semibold text-[#ADFF1C] transition-opacity hover:opacity-85"
                    >
                      Inspect Case Study
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <LimeCtaBand
        title="Want Your Brand Featured Next?"
        subtitle="Let's architect your next launch, rebrand, or AI acquisition funnel."
        primaryLabel="Request a Proposal"
        primaryHref="/request-proposal"
        secondaryLabel="Book a Strategy Call"
        secondaryHref="/book-consultation"
      />
    </div>
  );
}
