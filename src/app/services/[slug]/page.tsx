import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Check, Sparkles } from "lucide-react";
import { prisma } from "@/lib/prisma";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildMetadata,
  buildServiceJsonLd,
} from "@/lib/seo";
import { safeJsonParse } from "@/lib/utils";
import { assetPath, getVisualForService } from "@/lib/visuals";
import { JsonLd } from "@/components/JsonLd";
import { LeadCaptureForm } from "@/components/LeadCaptureForm";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { SeoxSparkIcon } from "@/components/BrandMark";

export const revalidate = 600;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = await prisma.service.findUnique({ where: { slug } });
  if (!service || !service.published) return {};
  return buildMetadata({
    title: service.seoTitle,
    description: service.metaDescription,
    path: `/services/${service.slug}`,
    canonical: service.canonicalUrl || undefined,
    noindex: service.noindex,
    ogImage: service.ogImage || undefined,
  });
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = await prisma.service.findUnique({
    where: { slug },
    include: { category: true },
  });

  if (!service || !service.published) {
    notFound();
  }

  const problems = safeJsonParse<string[]>(service.problemsJson, []);
  const deliverables = safeJsonParse<string[]>(service.deliverablesJson, []);
  const processSteps = safeJsonParse<string[]>(service.processJson, []);
  const differentiators = safeJsonParse<string[]>(service.differentiatorsJson, []);
  const industries = safeJsonParse<string[]>(service.industriesJson, []);
  const faqs = safeJsonParse<Array<{ question: string; answer: string }>>(service.faqsJson, []);
  const relatedSlugs = safeJsonParse<string[]>(service.relatedSlugsJson, []);

  const [relatedServices, relatedCases] = await Promise.all([
    relatedSlugs.length
      ? prisma.service.findMany({
          where: { slug: { in: relatedSlugs }, published: true },
        })
      : prisma.service.findMany({
          where: { published: true, NOT: { id: service.id } },
          take: 3,
        }),
    prisma.caseStudy.findMany({
      where: { published: true },
      take: 2,
    }),
  ]);

  const visual = getVisualForService(service.slug);

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Services", path: "/services" },
    { name: service.shortTitle, path: `/services/${service.slug}` },
  ];

  return (
    <div className="bg-white text-[#090B0E]">
      <JsonLd
        data={[
          buildBreadcrumbJsonLd(crumbs),
          buildServiceJsonLd({
            name: service.title,
            description: service.summary,
            path: `/services/${service.slug}`,
            categoryName: service.category.name,
          }),
          buildFaqJsonLd(faqs),
        ]}
      />

      <PageHeroBanner
        crumbs={crumbs}
        eyebrow={service.category.name}
        badge={service.capabilityStatus}
        title={service.title}
        subtitle={service.heroIntro}
        image={visual.src}
        imageAlt={visual.alt}
        metaPills={industries.slice(0, 4)}
        primaryCta={{ label: "Book a Strategy Call", href: "#enquire" }}
        secondaryCta={{ label: "Estimate Budget", href: "/tools/budget-estimator" }}
      />

      {/* Challenges vs Confirmed Deliverables — High-Contrast Visual Split */}
      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-[16px] bg-[#090B0E] p-7 text-white sm:p-9">
              <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-[#ADFF1C]">
                <SeoxSparkIcon className="h-3.5 w-3.5" />
                Problems Solved
              </span>
              <h2 className="mt-3 text-2xl font-bold tracking-[-0.025em] sm:text-3xl">
                Where Growth Stalls Today.
              </h2>
              <ul className="mt-6 space-y-3">
                {problems.map((p, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 rounded-[10px] border border-white/10 bg-white/[0.04] p-4 text-sm text-white/85"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#ADFF1C] font-mono text-[11px] font-bold text-[#090B0E]">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-[16px] border border-[#E5E7EB] bg-[#F4F4F4] p-7 sm:p-9">
              <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#090B0E]">
                <Sparkles className="h-3.5 w-3.5 text-[#BD3F3D]" />
                Confirmed Deliverables
              </span>
              <h2 className="mt-3 text-2xl font-bold tracking-[-0.025em] text-[#090B0E] sm:text-3xl">
                What ConnectKar Ships.
              </h2>
              <ul className="mt-6 space-y-3">
                {deliverables.map((d, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 rounded-[10px] border border-[#E5E7EB] bg-white p-4 text-sm font-medium text-[#090B0E]"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#090B0E] text-[#ADFF1C]">
                      <Check className="h-3 w-3" />
                    </span>
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Numbered Process Strip + Differentiators */}
      <section className="bg-[#F4F4F4] py-16 lg:py-20">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="mb-8">
            <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-[#BD3F3D]">
              <SeoxSparkIcon className="h-3.5 w-3.5" />
              Execution Roadmap
            </span>
            <h2 className="mt-2 text-2xl font-bold tracking-[-0.03em] text-[#090B0E] sm:text-4xl">
              Step-By-Step Delivery.
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {processSteps.map((step, idx) => (
              <div
                key={idx}
                className="flex flex-col justify-between rounded-[14px] border border-[#E5E7EB] bg-white p-6"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#ADFF1C] font-mono text-xs font-bold text-[#090B0E]">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <p className="mt-5 text-base font-semibold leading-snug text-[#090B0E]">{step}</p>
              </div>
            ))}
          </div>

          {differentiators.length > 0 && (
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {differentiators.map((diff, idx) => (
                <div
                  key={idx}
                  className="rounded-[12px] border border-white/10 bg-[#090B0E] p-5 text-sm leading-relaxed text-white/85"
                >
                  <span className="mb-2 block font-mono text-[11px] uppercase tracking-wider text-[#ADFF1C]">
                    ConnectKar Edge 0{idx + 1}
                  </span>
                  {diff}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Visual Case Studies */}
      {relatedCases.length > 0 && (
        <section className="py-16 lg:py-20">
          <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
            <div className="mb-8 flex items-end justify-between">
              <div>
                <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#BD3F3D]">
                  Selected Work
                </span>
                <h2 className="mt-2 text-2xl font-bold tracking-[-0.03em] text-[#090B0E] sm:text-3xl">
                  Strategy In Action.
                </h2>
              </div>
              <Link href="/case-studies" className="seox-btn-dark px-5 py-2.5 text-xs">
                All Work <ArrowUpRight className="h-3.5 w-3.5 text-[#ADFF1C]" />
              </Link>
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              {relatedCases.map((cs) => (
                <Link
                  key={cs.id}
                  href={`/case-studies/${cs.slug}`}
                  className="seox-card-hover group relative block aspect-[16/10] overflow-hidden rounded-[14px] bg-[#090B0E]"
                >
                  <Image
                    src={assetPath(cs.coverImage)}
                    alt={cs.coverImageAlt}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#090B0E] via-[#090B0E]/45 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                    <span className="rounded-full bg-[#ADFF1C] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#090B0E]">
                      {cs.industry} • {cs.market}
                    </span>
                    <h3 className="mt-3 text-xl font-bold tracking-[-0.02em] text-white group-hover:text-[#ADFF1C]">
                      {cs.title}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* AEO FAQs */}
      {faqs.length > 0 && (
        <section className="bg-[#F4F4F4] py-16 lg:py-20">
          <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
            <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#BD3F3D]">
              Direct Answers
            </span>
            <h2 className="mt-2 text-2xl font-bold tracking-[-0.03em] text-[#090B0E] sm:text-3xl">
              {service.shortTitle} FAQs.
            </h2>
            <div className="mt-8 grid gap-4 md:grid-cols-2">
              {faqs.map((f, idx) => (
                <div
                  key={idx}
                  className="rounded-[12px] border border-[#E5E7EB] bg-white p-6"
                >
                  <h3 className="text-base font-bold text-[#090B0E]">{f.question}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#4B5563]">{f.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Visual Related Services */}
      {relatedServices.length > 0 && (
        <section className="py-16">
          <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
            <h2 className="text-xl font-bold tracking-[-0.02em] text-[#090B0E]">
              Complementary Capabilities
            </h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-3">
              {relatedServices.map((rel) => {
                const relVisual = getVisualForService(rel.slug);
                return (
                  <Link
                    key={rel.id}
                    href={`/services/${rel.slug}`}
                    className="seox-card-hover group overflow-hidden rounded-[12px] border border-[#E5E7EB] bg-white"
                  >
                    <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#090B0E]">
                      <Image
                        src={assetPath(relVisual.src)}
                        alt={relVisual.alt}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="flex items-center justify-between p-4">
                      <span className="font-bold text-[#090B0E] group-hover:text-[#BD3F3D]">
                        {rel.shortTitle}
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-[#6B7280]" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Electric Lime Conversion Section */}
      <section id="enquire" className="bg-[#ADFF1C] py-16 text-[#090B0E] lg:py-20">
        <div className="mx-auto grid max-w-[1320px] gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#090B0E] px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#ADFF1C]">
              Direct Strategy Desk
            </span>
            <h2 className="mt-4 text-3xl font-bold tracking-[-0.03em] text-[#090B0E] sm:text-4xl">
              Scope {service.shortTitle} For Your Growth Pipeline.
            </h2>
            <p className="mt-3 text-sm font-medium leading-relaxed text-[#090B0E]/80">
              Share your website URL and target market. We come to the first call with real
              technical and creative observations.
            </p>
          </div>
          <div className="rounded-[16px] bg-white p-6 shadow-xl sm:p-8 lg:col-span-7">
            <LeadCaptureForm
              sourceLabel={`Service Page: ${service.shortTitle}`}
              defaultService={service.shortTitle}
              submitLabel={`Request ${service.shortTitle} Consultation`}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
