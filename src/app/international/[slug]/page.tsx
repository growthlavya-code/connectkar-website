import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Check, Clock } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { buildBreadcrumbJsonLd, buildFaqJsonLd, buildMetadata } from "@/lib/seo";
import { safeJsonParse } from "@/lib/utils";
import { assetPath, getVisualForService } from "@/lib/visuals";
import { JsonLd } from "@/components/JsonLd";
import { LeadCaptureForm } from "@/components/LeadCaptureForm";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { SeoxSparkIcon } from "@/components/BrandMark";

export const revalidate = 600;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const market = await prisma.internationalMarket.findUnique({ where: { slug } });
  if (!market || !market.published) return {};
  return buildMetadata({
    title: market.seoTitle,
    description: market.metaDescription,
    path: `/international/${market.slug}`,
    canonical: market.canonicalUrl || undefined,
    noindex: market.noindex,
  });
}

export default async function InternationalCountryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const market = await prisma.internationalMarket.findUnique({ where: { slug } });
  if (!market || !market.published) notFound();

  const valueProps = safeJsonParse<string[]>(market.valuePropsJson, []);
  const workflow = safeJsonParse<string[]>(market.workflowJson, []);
  const serviceSlugs = safeJsonParse<string[]>(market.servicesJson, []);
  const faqs = safeJsonParse<Array<{ question: string; answer: string }>>(market.faqsJson, []);

  const services = serviceSlugs.length
    ? await prisma.service.findMany({ where: { slug: { in: serviceSlugs }, published: true } })
    : [];

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "International", path: "/international" },
    { name: market.country, path: `/international/${market.slug}` },
  ];

  return (
    <div className="bg-white text-[#090B0E]">
      <JsonLd data={[buildBreadcrumbJsonLd(crumbs), buildFaqJsonLd(faqs)]} />

      <PageHeroBanner
        crumbs={crumbs}
        eyebrow={`${market.country} (${market.region})`}
        badge={`Billing: ${market.currency} / USD`}
        title={market.headline}
        subtitle={market.intro}
        image="/images/india-global.jpg"
        imageAlt={`ConnectKar AI-led marketing and outsourcing delivery for ${market.country}`}
        metaPills={[market.timezoneOverlap, "100% IP Ownership", "Senior English-Fluent Pods"]}
        primaryCta={{ label: `Book ${market.country} Call`, href: "#enquire" }}
        secondaryCta={{ label: "Estimate Budget", href: "/tools/budget-estimator" }}
      />

      {/* Delivery & Overlap Strip */}
      <div className="border-b border-[#E5E7EB] bg-[#F4F4F4] py-4">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center gap-3 px-5 text-xs font-medium text-[#090B0E] sm:px-8">
          <Clock className="h-4 w-4 text-[#BD3F3D]" />
          <strong>Delivery Model:</strong>
          <span className="text-[#4B5563]">{market.deliveryModel}</span>
        </div>
      </div>

      {/* Value Props vs Workflow */}
      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-[16px] bg-[#090B0E] p-7 text-white sm:p-9">
              <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-[#ADFF1C]">
                <SeoxSparkIcon className="h-3.5 w-3.5" />
                Partner Advantage
              </span>
              <h2 className="mt-3 text-2xl font-bold tracking-[-0.025em] sm:text-3xl">
                Why {market.country} Teams Choose Us.
              </h2>
              <ul className="mt-6 space-y-3">
                {valueProps.map((v, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 rounded-[10px] border border-white/10 bg-white/[0.04] p-4 text-sm text-white/90"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#ADFF1C] text-[#090B0E]">
                      <Check className="h-3 w-3" />
                    </span>
                    <span>{v}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-[16px] border border-[#E5E7EB] bg-[#F4F4F4] p-7 sm:p-9">
              <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#BD3F3D]">
                Remote Workflow
              </span>
              <h2 className="mt-3 text-2xl font-bold tracking-[-0.025em] text-[#090B0E] sm:text-3xl">
                How We Collaborate Weekly.
              </h2>
              <ol className="mt-6 space-y-3">
                {workflow.map((w, idx) => (
                  <li
                    key={idx}
                    className="flex items-center gap-4 rounded-[10px] border border-[#E5E7EB] bg-white px-5 py-4 text-sm font-medium text-[#090B0E]"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#ADFF1C] font-mono text-xs font-bold text-[#090B0E]">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span>{w}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* Image-First Popular Capabilities */}
      {services.length > 0 && (
        <section className="bg-[#F4F4F4] py-16 lg:py-20">
          <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
            <h2 className="text-2xl font-bold tracking-[-0.03em] text-[#090B0E] sm:text-3xl">
              Popular Capabilities For {market.country} Clients.
            </h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((svc) => {
                const visual = getVisualForService(svc.slug);
                return (
                  <Link
                    key={svc.id}
                    href={`/services/${svc.slug}`}
                    className="seox-card-hover group overflow-hidden rounded-[14px] border border-[#E5E7EB] bg-white"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#090B0E]">
                      <Image
                        src={assetPath(visual.src)}
                        alt={visual.alt}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <span className="absolute bottom-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#090B0E] transition-colors group-hover:bg-[#ADFF1C]">
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </div>
                    <div className="p-5">
                      <h3 className="text-lg font-bold text-[#090B0E] group-hover:text-[#BD3F3D]">
                        {svc.shortTitle}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-xs text-[#4B5563]">{svc.summary}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Electric Lime Country Consultation Band */}
      <section id="enquire" className="bg-[#ADFF1C] py-16 text-[#090B0E] lg:py-20">
        <div className="mx-auto grid max-w-[1320px] gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#090B0E] px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#ADFF1C]">
              {market.country} Desk
            </span>
            <h2 className="mt-4 text-3xl font-bold tracking-[-0.03em] text-[#090B0E] sm:text-4xl">
              Discuss Your {market.country} Or India Growth Plan.
            </h2>
          </div>
          <div className="rounded-[16px] bg-white p-6 shadow-xl sm:p-8 lg:col-span-7">
            <LeadCaptureForm
              sourceLabel={`International Page: ${market.country}`}
              defaultCountry={market.country}
              submitLabel={`Book ${market.country} Strategy Call`}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
