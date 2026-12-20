import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Check } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { safeJsonParse } from "@/lib/utils";
import { assetPath, getVisualForIndustry, getVisualForService } from "@/lib/visuals";
import { JsonLd } from "@/components/JsonLd";
import { LeadCaptureForm } from "@/components/LeadCaptureForm";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { SeoxSparkIcon } from "@/components/BrandMark";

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

  const visual = getVisualForIndustry(ind.slug);

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Industries", path: "/industries" },
    { name: ind.name, path: `/industries/${ind.slug}` },
  ];

  return (
    <div className="bg-white text-[#090B0E]">
      <JsonLd data={buildBreadcrumbJsonLd(crumbs)} />

      <PageHeroBanner
        crumbs={crumbs}
        eyebrow="Industry Practice"
        badge={ind.name}
        title={ind.headline}
        subtitle={ind.intro}
        image={visual.src}
        imageAlt={visual.alt}
        primaryCta={{ label: `Discuss ${ind.name} Growth`, href: "#enquire" }}
        secondaryCta={{ label: "Explore 24 Services", href: "/services" }}
      />

      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-[16px] bg-[#090B0E] p-7 text-white sm:p-9">
              <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-[#ADFF1C]">
                <SeoxSparkIcon className="h-3.5 w-3.5" />
                Sector Bottlenecks
              </span>
              <h2 className="mt-3 text-2xl font-bold tracking-[-0.025em] sm:text-3xl">
                Key {ind.name} Challenges.
              </h2>
              <ul className="mt-6 space-y-3">
                {challenges.map((c, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 rounded-[10px] border border-white/10 bg-white/[0.04] p-4 text-sm text-white/85"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#ADFF1C] font-mono text-[11px] font-bold text-[#090B0E]">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-[16px] border border-[#E5E7EB] bg-[#F4F4F4] p-7 sm:p-9">
              <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#BD3F3D]">
                ConnectKar Playbook
              </span>
              <h2 className="mt-3 text-2xl font-bold tracking-[-0.025em] text-[#090B0E] sm:text-3xl">
                How We Build Pipeline.
              </h2>
              <ul className="mt-6 space-y-3">
                {solutions.map((s, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 rounded-[10px] border border-[#E5E7EB] bg-white p-4 text-sm font-medium text-[#090B0E]"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#090B0E] text-[#ADFF1C]">
                      <Check className="h-3 w-3" />
                    </span>
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {services.length > 0 && (
        <section className="bg-[#F4F4F4] py-16 lg:py-20">
          <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
            <h2 className="text-2xl font-bold tracking-[-0.03em] text-[#090B0E] sm:text-3xl">
              Recommended Capabilities.
            </h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {services.map((s) => {
                const svcVisual = getVisualForService(s.slug);
                return (
                  <Link
                    key={s.id}
                    href={`/services/${s.slug}`}
                    className="seox-card-hover group overflow-hidden rounded-[14px] border border-[#E5E7EB] bg-white"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#090B0E]">
                      <Image
                        src={assetPath(svcVisual.src)}
                        alt={svcVisual.alt}
                        fill
                        sizes="(max-width: 768px) 100vw, 25vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <span className="absolute bottom-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#090B0E] transition-colors group-hover:bg-[#ADFF1C]">
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </div>
                    <div className="p-4">
                      <h3 className="font-bold text-[#090B0E] group-hover:text-[#BD3F3D]">
                        {s.shortTitle}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs text-[#4B5563]">{s.summary}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <section id="enquire" className="bg-[#ADFF1C] py-16 text-[#090B0E] lg:py-20">
        <div className="mx-auto grid max-w-[1320px] gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#090B0E] px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#ADFF1C]">
              {ind.name} Strategy Desk
            </span>
            <h2 className="mt-4 text-3xl font-bold tracking-[-0.03em] text-[#090B0E] sm:text-4xl">
              Discuss {ind.name} Growth With Our Team.
            </h2>
          </div>
          <div className="rounded-[16px] bg-white p-6 shadow-xl sm:p-8 lg:col-span-7">
            <LeadCaptureForm sourceLabel={`Industry Page: ${ind.name}`} />
          </div>
        </div>
      </section>
    </div>
  );
}
